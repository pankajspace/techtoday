/* ==========================================================================
   TechToday - Computer Networking Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before networking-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const { VIZ, cellsHTML, barsHTML, svgHTML, nodeHTML, edgeHTML, boxHTML, capHTML, bandHTML,
        pathHTML, dataGridHTML, arrowHTML } = api;

/* ---- 1. Encapsulation ---- */

VIZ["encapsulation"] = {
    title: "Encapsulation - one click becomes a frame on the wire",
    legend: [["lg-act", "header being added"], ["lg-done", "already wrapped"], ["lg-out", "being stripped"], ["lg-idle", "other layers"]],
    build() {
        const W = 660;
        const H = 296;
        const LAYERS = [
            ["4. Application", "HTTP"],
            ["3. Transport", "TCP"],
            ["2. Network", "IP"],
            ["1. Link", "Ethernet"],
        ];
        const ROWS = [
            [["GET /index.html", 300, 250]],
            [["TCP", 246, 54], ["GET /index.html", 300, 250]],
            [["IP", 192, 54], ["TCP", 246, 54], ["GET /index.html", 300, 250]],
            [["Eth", 138, 54], ["IP", 192, 54], ["TCP", 246, 54], ["GET /index.html", 300, 250], ["FCS", 550, 40]],
        ];
        const isNew = (i, j) => j === 0 || (i === 3 && j === 4);

        const draw = ({ act, strip }) => {
            let s = "";
            LAYERS.forEach((layer, i) => {
                const y = 26 + i * 62;
                s += capHTML(14, y + 16, layer[0], "start");
                s += capHTML(14, y + 32, layer[1], "start");
                ROWS[i].forEach((seg, j) => {
                    let cls = "n-idle";
                    if (i === act) cls = isNew(i, j) ? (strip ? "n-out" : "n-act") : "n-done";
                    s += boxHTML(seg[1], y, seg[2], 40, seg[0], cls);
                });
            });
            return svgHTML(W, H, s);
        };

        return [
            {
                stage: draw({ act: 0 }),
                note: "The browser has 250 bytes of text to send: <code>GET /index.html</code> plus headers. At this layer there is no network at all - just a message the two applications agree on.",
            },
            {
                stage: draw({ act: 1 }),
                note: "TCP prepends a <strong>20-byte header</strong>: source port, destination port, sequence number, ACK number, flags, window. It says <em>which conversation</em> the bytes belong to and <em>where in the stream</em> they sit.",
            },
            {
                stage: draw({ act: 2 }),
                note: "IP prepends its own 20-byte header: <code>src 10.0.0.7</code>, <code>dst 93.184.216.34</code>, TTL, protocol=6. IP knows nothing about ports or streams - only <em>which machine</em>, and only well enough to pick the next hop.",
            },
            {
                stage: draw({ act: 3 }),
                note: "Ethernet wraps the lot with the MAC addresses of <em>this hop only</em> - your NIC and your router's LAN port - plus a 4-byte checksum trailer. Total overhead so far: <code>54 bytes</code> around 250 bytes of payload.",
            },
            {
                stage: draw({ act: 3 }),
                note: "That frame goes onto the wire. Every router along the way rewrites the <strong>Ethernet</strong> layer and leaves the IP, TCP and HTTP layers untouched. The outermost wrapper is local; the inner ones are end to end.",
            },
            {
                stage: draw({ act: 3, strip: true }),
                note: "At the destination NIC the process runs in reverse. Ethernet checks the FCS, sees its own MAC in the destination field, strips the frame and hands the payload up because the type field says <code>0x0800 = IPv4</code>.",
            },
            {
                stage: draw({ act: 2, strip: true }),
                note: "IP checks that the destination address is really its own, strips its header, and looks at the protocol field - <code>6</code> means hand this to TCP.",
            },
            {
                stage: draw({ act: 1, strip: true }),
                note: "TCP finds the socket that matches the four-tuple <code>(src ip, src port, dst ip, dst port)</code>, puts the bytes in sequence order, and wakes whichever process is blocked in <code>recv()</code>.",
            },
            {
                stage: draw({ act: 0 }),
                note: "The server application reads exactly the 250 bytes the browser wrote. <strong>Each layer only ever talks to its opposite number</strong> - that is the whole point of layering, and why you can swap Wi-Fi for fibre without changing a line of HTTP.",
            },
        ];
    },
};

/* ---- 2. ARP ---- */

const LAN_W = 660;
const LAN_H = 292;

const lanHTML = (st, extra = "") => {
    let s = pathHTML("M156 48 H212 V132 H268", st.eA || "e-idle");
    s += pathHTML("M156 244 H212 V168 H268", st.eB || "e-idle");
    s += pathHTML("M504 48 H448 V132 H392", st.eC || "e-idle");
    s += pathHTML("M504 244 H448 V168 H392", st.eD || "e-idle");
    s += boxHTML(268, 118, 124, 64, "switch", st.sw || "n-idle");
    s += boxHTML(24, 26, 132, 44, "A", st.A || "n-idle", "10.0.0.7  aa:07");
    s += boxHTML(24, 222, 132, 44, "B", st.B || "n-idle", "10.0.0.8  bb:08");
    s += boxHTML(504, 26, 132, 44, "C", st.C || "n-idle", "10.0.0.9  cc:09");
    s += boxHTML(504, 222, 132, 44, "D", st.D || "n-idle", "10.0.0.10  dd:10");
    s += capHTML(214, 128, "port 1", "end");
    s += capHTML(214, 178, "port 2", "end");
    s += capHTML(446, 128, "port 3", "start");
    s += capHTML(446, 178, "port 4", "start");
    return svgHTML(LAN_W, LAN_H, s + extra);
};

VIZ["arp"] = {
    title: "ARP - turning an IP address into a MAC address",
    legend: [["lg-act", "sending / active link"], ["lg-done", "answered"], ["lg-out", "ignores the frame"], ["lg-idle", "quiet"]],
    build() {
        const cache = (rows, marks) =>
            dataGridHTML([["ARP cache", "IP", "MAC", "age"], ...rows], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
        const EMPTY = [["on A", "none yet", "-", "-"]];
        const RESOLVED = (age) => [["on A", "10.0.0.9", "cc:09", age]];

        return [
            {
                stage: lanHTML({ A: "n-act" }) + cache(EMPTY, head),
                note: "A wants to send an IP packet to <code>10.0.0.9</code>. Same subnet, so no router is involved - but the NIC cannot address anything by IP. It needs a <strong>MAC address</strong>, and it has none.",
            },
            {
                stage: lanHTML({ A: "n-act", eA: "e-act", sw: "n-act" }) + cache(EMPTY, head),
                note: "A builds an ARP request: <em>\"who has 10.0.0.9? tell 10.0.0.7\"</em>, and addresses the frame to <code>ff:ff:ff:ff:ff:ff</code> - the broadcast MAC. That is a question shouted at the entire segment.",
            },
            {
                stage: lanHTML({ A: "n-done", eA: "e-done", sw: "n-act", eB: "e-act", eC: "e-act", eD: "e-act", B: "n-act", C: "n-act", D: "n-act" }) + cache(EMPTY, head),
                note: "The switch has no choice with a broadcast: it floods the frame out of <em>every</em> port except the one it arrived on. Every machine on the segment is interrupted and has to look at it.",
            },
            {
                stage: lanHTML({ A: "n-done", eA: "e-done", sw: "n-done", eB: "e-done", eC: "e-done", eD: "e-done", B: "n-out", C: "n-act", D: "n-out" }) + cache(EMPTY, head),
                note: "B and D compare the target IP with their own, see no match and drop it. Only C matches - and while it is here it also records that <code>10.0.0.7</code> lives at <code>aa:07</code>. ARP is chatty but self-populating.",
            },
            {
                stage: lanHTML({ C: "n-act", eC: "e-act", sw: "n-act" }) + cache(EMPTY, head),
                note: "C replies - but as a <strong>unicast</strong>, straight back to <code>aa:07</code>. The answer does not need to be broadcast because C now knows exactly where A is.",
            },
            {
                stage: lanHTML({ C: "n-done", eC: "e-done", sw: "n-done", eA: "e-act", A: "n-act" }) + cache(RESOLVED("0s"), { ...head, "1,1": "is-act", "1,2": "is-act" }),
                note: "A caches the mapping. On Linux, <code>ip neigh</code> shows this table; entries live for minutes, not hours, so a machine that changes NIC is found again quickly.",
            },
            {
                stage: lanHTML({ A: "n-act", eA: "e-done", sw: "n-done", eC: "e-done", C: "n-done" }) + cache(RESOLVED("3s"), { ...head, "1,1": "is-done", "1,2": "is-done" }),
                note: "Only <em>now</em> does the real packet move, and every later packet skips all of this. <strong>ARP is the cost of the first packet to a new neighbour</strong> - one broadcast, one reply, then silence.",
            },
            {
                stage: lanHTML({ A: "n-done", eA: "e-done", sw: "n-done", eC: "e-done", C: "n-done" }) + cache([["on A", "10.0.0.9", "cc:09", "3s"], ["on A", "10.0.0.1", "ee:01", "12s"]], { ...head, "1,1": "is-done", "1,2": "is-done", "2,1": "is-done", "2,2": "is-done" }),
                note: "Two consequences worth remembering. ARP has <strong>no authentication</strong>, so anyone on the segment can claim any IP (ARP spoofing). And for an address <em>outside</em> the subnet, A ARPs for the <strong>router</strong>, not the destination - the second row here.",
            },
        ];
    },
};

/* ---- 3. Switch learning ---- */

VIZ["switching"] = {
    title: "How a switch learns where everyone is",
    legend: [["lg-act", "frame travelling here"], ["lg-done", "learned / delivered"], ["lg-out", "flooded needlessly"], ["lg-idle", "idle port"]],
    build() {
        const cam = (rows, marks) =>
            dataGridHTML([["MAC table", "MAC", "port"], ...rows], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };
        const EMPTY = [["entry", "none yet", "-"]];

        return [
            {
                stage: lanHTML({ sw: "n-idle" }) + cam(EMPTY, head),
                note: "A switch boots knowing nothing. Its <strong>MAC address table</strong> (the CAM table) is empty, so it cannot yet forward anything intelligently.",
            },
            {
                stage: lanHTML({ A: "n-act", eA: "e-act", sw: "n-act" }) + cam(EMPTY, head),
                note: "A sends a frame to C's MAC. It arrives on <strong>port 1</strong>. The switch does two independent things with it - learn, then forward.",
            },
            {
                stage: lanHTML({ A: "n-done", eA: "e-done", sw: "n-act" }) + cam([["learn", "aa:07", "1"]], { ...head, "1,1": "is-act", "1,2": "is-act" }),
                note: "<strong>Learning</strong> uses the <em>source</em> address: whoever sent this frame is reachable through port 1. The switch never needs to be configured - it deduces the topology from ordinary traffic.",
            },
            {
                stage: lanHTML({ A: "n-done", eA: "e-done", sw: "n-act", eB: "e-act", eC: "e-act", eD: "e-act", B: "n-out", C: "n-act", D: "n-out" }) + cam([["learn", "aa:07", "1"]], { ...head, "1,1": "is-done", "1,2": "is-done" }),
                note: "<strong>Forwarding</strong> uses the <em>destination</em> address - and <code>cc:09</code> is not in the table yet. An unknown unicast is <strong>flooded</strong> out of every other port, exactly like a broadcast. B and D drop it.",
            },
            {
                stage: lanHTML({ C: "n-act", eC: "e-act", sw: "n-act" }) + cam([["learn", "aa:07", "1"]], { ...head, "1,1": "is-done", "1,2": "is-done" }),
                note: "C replies. This frame arrives on <strong>port 3</strong>, so the switch learns the other half of the pair.",
            },
            {
                stage: lanHTML({ C: "n-done", eC: "e-done", sw: "n-done", eA: "e-act", A: "n-act" }) + cam([["entry", "aa:07", "1"], ["learn", "cc:09", "3"]], { ...head, "1,1": "is-done", "1,2": "is-done", "2,1": "is-act", "2,2": "is-act" }),
                note: "And because <code>aa:07</code> <em>is</em> now known, the reply is sent out of port 1 only. B and D never see it.",
            },
            {
                stage: lanHTML({ A: "n-act", eA: "e-act", sw: "n-done", eC: "e-act", C: "n-done", B: "n-idle", D: "n-idle" }) + cam([["entry", "aa:07", "1"], ["entry", "cc:09", "3"]], { ...head, "1,1": "is-done", "1,2": "is-done", "2,1": "is-done", "2,2": "is-done" }),
                note: "From here the conversation is <strong>switched</strong>, not flooded: a private path between ports 1 and 3 at full line rate, while B and D can talk to each other simultaneously. That is the difference between a switch and the old shared hub.",
            },
            {
                stage: lanHTML({ sw: "n-out", eA: "e-act", eB: "e-act", eC: "e-act", eD: "e-act", A: "n-out", B: "n-out", C: "n-out", D: "n-out" }) + cam([["entry", "aa:07", "1"], ["entry", "cc:09", "3"]], { ...head, "1,1": "is-done", "1,2": "is-done", "2,1": "is-done", "2,2": "is-done" }),
                note: "The failure mode: <strong>broadcasts are never learned away</strong>. ARP, DHCP and mDNS reach every port forever, which is why one flat LAN does not scale and why we cut it into VLANs and subnets. A loop between two switches turns this into a broadcast storm that melts the segment.",
            },
        ];
    },
};

/* ---- 4. Subnetting ---- */

const bits = (n, width = 8) => n.toString(2).padStart(width, "0");
const octets = (v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
const dotted = (v) => octets(v).join(".");

VIZ["subnetting"] = {
    title: "Reading a CIDR prefix",
    legend: [["lg-cmp", "network bits"], ["lg-act", "host bits"], ["lg-done", "computed result"], ["lg-idle", "given"]],
    options: [
        { value: "26", label: "Reading a /26 prefix" },
        { value: "24", label: "Reading a /24 prefix" },
        { value: "20", label: "Reading a /20 prefix" },
    ],
    build(option) {
        const prefix = Number(option || "26");
        const ipVal = (192 << 24) | (168 << 16) | (10 << 8) | 130;
        const maskVal = prefix === 0 ? 0 : (-1 << (32 - prefix)) >>> 0;
        const netVal = (ipVal & maskVal) >>> 0;
        const bcastVal = (netVal | (~maskVal >>> 0)) >>> 0;
        const hostBits = 32 - prefix;
        const usable = Math.pow(2, hostBits) - 2;

        const row = (label, value, note) => [label, ...octets(value).map((o) => bits(o)), note];
        const head = {};
        for (let c = 0; c < 6; c++) head[`0,${c}`] = "is-head";

        const table = (rows, marks) =>
            dataGridHTML(
                [["bits", "octet 1", "octet 2", "octet 3", "octet 4", "dotted"], ...rows],
                { ...head, ...marks }
            );
        const labelCol = (n) => {
            const m = {};
            for (let r = 1; r <= n; r++) m[`${r},0`] = "is-head";
            return m;
        };

        const frames = [];
        frames.push({
            stage: table([row("address", ipVal, dotted(ipVal))], labelCol(1)),
            note: `The address <code>${dotted(ipVal)}/${prefix}</code> is just <strong>32 bits</strong>. The dots are a human convenience - the machine never sees them, it sees this row of bits.`,
        });
        frames.push({
            stage: table(
                [row("address", ipVal, dotted(ipVal)), row("mask /" + prefix, maskVal, dotted(maskVal))],
                { ...labelCol(2), "2,1": "is-cmp", "2,2": "is-cmp", "2,3": "is-cmp", "2,4": "is-cmp" }
            ),
            note: `The prefix <code>/${prefix}</code> means <strong>the first ${prefix} bits are the network</strong>. Written out as a mask that is <code>${dotted(maskVal)}</code>. The 1s and the 0s never interleave - a mask is always a run of 1s followed by a run of 0s.`,
        });
        frames.push({
            stage: table(
                [row("address", ipVal, dotted(ipVal)), row("mask /" + prefix, maskVal, dotted(maskVal)), row("network", netVal, dotted(netVal))],
                { ...labelCol(3), "3,1": "is-done", "3,2": "is-done", "3,3": "is-done", "3,4": "is-done" }
            ),
            note: `<strong>Network address = address AND mask</strong>: keep the network bits, zero every host bit. Result <code>${dotted(netVal)}</code>. This is the single test a router performs, millions of times a second.`,
        });
        frames.push({
            stage: table(
                [row("address", ipVal, dotted(ipVal)), row("mask /" + prefix, maskVal, dotted(maskVal)), row("network", netVal, dotted(netVal)), row("broadcast", bcastVal, dotted(bcastVal))],
                { ...labelCol(4), "3,4": "is-done", "4,4": "is-act" }
            ),
            note: `<strong>Broadcast = network OR inverted mask</strong>: set every host bit to 1, giving <code>${dotted(bcastVal)}</code>. A packet sent here reaches every host in the subnet, so it cannot be given to any single machine.`,
        });
        frames.push({
            stage: table(
                [row("network", netVal, dotted(netVal)), row("first host", (netVal + 1) >>> 0, dotted((netVal + 1) >>> 0)), row("last host", (bcastVal - 1) >>> 0, dotted((bcastVal - 1) >>> 0)), row("broadcast", bcastVal, dotted(bcastVal))],
                { ...labelCol(4), "1,5": "is-cmp", "2,5": "is-act", "3,5": "is-act", "4,5": "is-cmp" }
            ),
            note: `So the usable range is <code>${dotted((netVal + 1) >>> 0)} - ${dotted((bcastVal - 1) >>> 0)}</code>. One address is lost at each end: <strong>${hostBits} host bits give 2^${hostBits} = ${Math.pow(2, hostBits)} addresses, ${usable} of them usable</strong>.`,
        });
        frames.push({
            stage: table(
                [row("network", netVal, dotted(netVal)), row("mask /" + prefix, maskVal, dotted(maskVal))],
                { ...labelCol(2), "2,4": "is-cmp" }
            ),
            note: `The arithmetic that matters in interviews: <strong>every extra prefix bit halves the subnet</strong>. /24 = 254 hosts, /25 = 126, /26 = 62, /27 = 30, /28 = 14, /29 = 6, /30 = 2. Memorise that ladder and you never need a calculator.`,
        });
        frames.push({
            stage: table(
                [
                    row("subnet A /" + (prefix + 2), netVal, dotted(netVal) + "/" + (prefix + 2)),
                    row("subnet B /" + (prefix + 2), (netVal + Math.pow(2, hostBits - 2)) >>> 0, dotted((netVal + Math.pow(2, hostBits - 2)) >>> 0) + "/" + (prefix + 2)),
                    row("subnet C /" + (prefix + 2), (netVal + 2 * Math.pow(2, hostBits - 2)) >>> 0, dotted((netVal + 2 * Math.pow(2, hostBits - 2)) >>> 0) + "/" + (prefix + 2)),
                    row("subnet D /" + (prefix + 2), (netVal + 3 * Math.pow(2, hostBits - 2)) >>> 0, dotted((netVal + 3 * Math.pow(2, hostBits - 2)) >>> 0) + "/" + (prefix + 2)),
                ],
                { ...labelCol(4), "1,4": "is-act", "2,4": "is-act", "3,4": "is-act", "4,4": "is-act" }
            ),
            note: `Borrowing <strong>2 more bits</strong> splits <code>/${prefix}</code> into four <code>/${prefix + 2}</code> blocks - which is exactly what you do when you carve a VPC into public and private subnets per availability zone. Nothing else changes; you just moved the boundary right.`,
        });
        return frames;
    },
};

/* ---- 5. Routing ---- */

const NET_NODES = {
    A: { x: 56, y: 140, r: 28, label: "A", sub: "10.0.0.7" },
    R1: { x: 176, y: 140, r: 26, label: "R1", sub: "your router" },
    R2: { x: 300, y: 68, r: 26, label: "R2", sub: "ISP core" },
    R3: { x: 300, y: 212, r: 26, label: "R3", sub: "peer" },
    R4: { x: 424, y: 140, r: 26, label: "R4", sub: "edge" },
    S: { x: 566, y: 140, r: 28, label: "S", sub: "93.184.216.34" },
};
const NET_EDGES = [["A", "R1"], ["R1", "R2"], ["R1", "R3"], ["R2", "R4"], ["R3", "R4"], ["R4", "S"]];

const netHTML = (states = {}, edgeStates = {}, caption = "") => {
    let s = "";
    NET_EDGES.forEach(([a, b]) => {
        const na = NET_NODES[a];
        const nb = NET_NODES[b];
        s += edgeHTML(na.x, na.y, nb.x, nb.y, edgeStates[`${a}-${b}`] || "e-idle");
    });
    Object.entries(NET_NODES).forEach(([id, n]) => {
        s += nodeHTML(n.x, n.y, n.label, states[id] || "n-idle", n.r, n.sub);
    });
    if (caption) s += capHTML(330, 24, caption);
    return svgHTML(660, 276, s);
};

VIZ["routing"] = {
    title: "Hop by hop - how a packet finds a machine it has never met",
    legend: [["lg-act", "holding the packet"], ["lg-done", "already forwarded"], ["lg-idle", "not on the path"]],
    build() {
        const table = (rows, marks) =>
            dataGridHTML([["R1 routing table", "destination", "prefix", "next hop"], ...rows.map((r) => [r[0] || "route", ...r.slice(1)])], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
        const rows = [
            ["", "10.0.0.0", "/24", "on-link (LAN)"],
            ["", "93.184.0.0", "/16", "R3"],
            ["", "93.184.216.0", "/24", "R2"],
            ["", "0.0.0.0", "/0", "R2 (default)"],
        ];
        const pick = (i) => {
            const m = { ...head };
            for (let r = 1; r <= 4; r++) m[`${r},0`] = "is-head";
            if (i !== undefined) { m[`${i},1`] = "is-act"; m[`${i},2`] = "is-act"; m[`${i},3`] = "is-act"; }
            return m;
        };

        return [
            {
                stage: netHTML({ A: "n-act" }, {}, "TTL 64") + table(rows, pick()),
                note: "A wants to reach <code>93.184.216.34</code>. It masks that against its own <code>/24</code>, sees a different network, and concludes: <strong>not local - send it to the default gateway</strong>. That is the only routing decision an ordinary host ever makes.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-act" }, { "A-R1": "e-act" }, "TTL 64") + table(rows, pick()),
                note: "The frame arrives at R1. R1 throws away the Ethernet header, looks at the IP destination, and consults its table. Note what it does <em>not</em> have: any knowledge of the route beyond the next hop.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-act" }, { "A-R1": "e-done" }, "TTL 64") + table(rows, pick(3)),
                note: "Three entries match. <code>0.0.0.0/0</code> matches everything, so it is always a candidate - which is why every host has a default route.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-act" }, { "A-R1": "e-done" }, "TTL 64") + table(rows, pick(2)),
                note: "<strong>Longest prefix match wins.</strong> <code>/24</code> beats <code>/16</code> beats <code>/0</code>, so the packet goes to R2 - regardless of the order the rows appear in. More specific always overrides more general.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R2: "n-act" }, { "A-R1": "e-done", "R1-R2": "e-act" }, "TTL 63") + table(rows, pick(2)),
                note: "R1 decrements <strong>TTL to 63</strong>, recomputes the header checksum, wraps the packet in a <em>brand new</em> Ethernet frame for the R1-R2 link, and sends it. The IP and TCP headers are untouched.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R2: "n-done", R4: "n-act" }, { "A-R1": "e-done", "R1-R2": "e-done", "R2-R4": "e-act" }, "TTL 62") + table(rows, pick(2)),
                note: "R2 repeats the identical algorithm with its own table. Nobody plans the whole route; each hop only knows the next one. <strong>Routing is a distributed algorithm with no coordinator.</strong>",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R2: "n-done", R4: "n-done", S: "n-act" }, { "A-R1": "e-done", "R1-R2": "e-done", "R2-R4": "e-done", "R4-S": "e-act" }, "TTL 61") + table(rows, pick(2)),
                note: "R4 sees the destination on a directly connected network, ARPs for it, and delivers. Four hops, four Ethernet rewrites, one unchanged IP header.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-out", R3: "n-out" }, { "A-R1": "e-done", "R1-R3": "e-act" }, "TTL 1 - discarded") + table(rows, pick(1)),
                note: "The safety net: if two routers ever disagree and pass a packet back and forth, <strong>TTL hits zero</strong> and the packet is destroyed. The router sends back an ICMP <em>time exceeded</em> - which is precisely the mechanism <code>traceroute</code> abuses to map the path.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R3: "n-act", R4: "n-idle" }, { "A-R1": "e-done", "R1-R3": "e-act" }, "same packet, different day") + table(rows, pick(1)),
                note: "Last idea: the path is <strong>not fixed</strong>. If R2 goes down, the protocols withdraw the <code>/24</code> and the very next packet leaves via R3. Two packets of the same TCP connection can take different routes - which is exactly why reordering exists and why TCP must number its bytes.",
            },
        ];
    },
};

/* ---- 6. NAT ---- */

VIZ["nat"] = {
    title: "NAT - many private hosts behind one public address",
    legend: [["lg-act", "packet here now"], ["lg-done", "translated"], ["lg-idle", "waiting"]],
    build() {
        const W = 660;
        const H = 300;
        const draw = (st, hdr) => {
            let s = bandHTML(14, 40, 240, 224, "PRIVATE  10.0.0.0/24");
            s += bandHTML(410, 40, 236, 224, "PUBLIC INTERNET");
            s += boxHTML(36, 78, 190, 44, "laptop", st.A || "n-idle", "10.0.0.7:51514");
            s += boxHTML(36, 172, 190, 44, "phone", st.B || "n-idle", "10.0.0.8:51514");
            s += boxHTML(274, 118, 116, 66, "NAT", st.N || "n-idle", "203.0.113.5");
            s += boxHTML(436, 118, 190, 44, "web server", st.S || "n-idle", "93.184.216.34:443");
            s += pathHTML("M226 100 H250 V140 H274", st.eA || "e-idle");
            s += pathHTML("M226 194 H250 V162 H274", st.eB || "e-idle");
            s += pathHTML("M390 140 H436", st.eS || "e-idle");
            if (hdr) s += capHTML(330, 274, hdr);
            return svgHTML(W, H, s);
        };
        const table = (rows, marks) =>
            dataGridHTML([["NAT table", "inside", "outside", "destination"], ...rows.map((r) => [r[0] || "entry", ...r.slice(1)])], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
        const lab = (n) => { const m = { ...head }; for (let r = 1; r <= n; r++) m[`${r},0`] = "is-head"; return m; };

        return [
            {
                stage: draw({ A: "n-act" }, "src 10.0.0.7:51514  ->  dst 93.184.216.34:443") + table([["", "none yet", "-", "-"]], lab(1)),
                note: "The laptop sends a packet with its <strong>private</strong> source address. That address is not routable on the internet - every home network in the world reuses <code>10.0.0.0/8</code> or <code>192.168.0.0/16</code>, so no reply could ever find its way back.",
            },
            {
                stage: draw({ A: "n-done", eA: "e-act", N: "n-act" }, "src 10.0.0.7:51514  ->  dst 93.184.216.34:443") + table([["", "10.0.0.7:51514", "203.0.113.5:40001", "93.184.216.34:443"]], { ...lab(1), "1,1": "is-act", "1,2": "is-act" }),
                note: "The NAT router rewrites the source to <strong>its own public address and a spare port</strong>, and writes the swap into a table. This is really <em>NAPT</em> - port translation - which is why one public IP can serve a whole household.",
            },
            {
                stage: draw({ A: "n-done", eA: "e-done", N: "n-done", eS: "e-act", S: "n-act" }, "src 203.0.113.5:40001  ->  dst 93.184.216.34:443") + table([["", "10.0.0.7:51514", "203.0.113.5:40001", "93.184.216.34:443"]], { ...lab(1), "1,2": "is-done" }),
                note: "The server sees only <code>203.0.113.5:40001</code>. It has no idea a private network exists, and it replies to that address. <strong>NAT works because the reply is symmetric.</strong>",
            },
            {
                stage: draw({ N: "n-act", eS: "e-act", S: "n-done" }, "src 93.184.216.34:443  ->  dst 203.0.113.5:40001") + table([["", "10.0.0.7:51514", "203.0.113.5:40001", "93.184.216.34:443"]], { ...lab(1), "1,2": "is-act" }),
                note: "The reply arrives at the router. Port <code>40001</code> is the only clue about who asked - the router looks it up in the table.",
            },
            {
                stage: draw({ N: "n-done", eA: "e-act", A: "n-act" }, "src 93.184.216.34:443  ->  dst 10.0.0.7:51514") + table([["", "10.0.0.7:51514", "203.0.113.5:40001", "93.184.216.34:443"]], { ...lab(1), "1,1": "is-done" }),
                note: "Destination rewritten back to <code>10.0.0.7:51514</code>, delivered. The laptop never learns any of this happened.",
            },
            {
                stage: draw({ B: "n-act", eB: "e-act", N: "n-act" }, "src 10.0.0.8:51514  ->  dst 93.184.216.34:443") + table([["", "10.0.0.7:51514", "203.0.113.5:40001", "93.184.216.34:443"], ["", "10.0.0.8:51514", "203.0.113.5:40002", "93.184.216.34:443"]], { ...lab(2), "2,1": "is-act", "2,2": "is-act" }),
                note: "Now the phone dials the same server <em>from the same source port</em>. No conflict: the router simply picks a different outside port. The pair <code>(public ip, public port)</code> is what keeps the flows apart.",
            },
            {
                stage: draw({ S: "n-act", eS: "e-act", N: "n-out" }, "src 93.184.216.34  ->  dst 203.0.113.5:9999   DROPPED") + table([["", "10.0.0.7:51514", "203.0.113.5:40001", "93.184.216.34:443"], ["", "10.0.0.8:51514", "203.0.113.5:40002", "93.184.216.34:443"]], lab(2)),
                note: "The consequence people feel: an <strong>unsolicited inbound packet has no table entry</strong>, so it is dropped. That is a free firewall - and the reason you cannot run a server at home without port forwarding, and why peer-to-peer needs STUN, TURN and hole punching.",
            },
            {
                stage: draw({ A: "n-idle", B: "n-idle", N: "n-idle" }, "entries expire: TCP ~2h idle, UDP ~30s idle") + table([["", "expired", "-", "-"]], lab(1)),
                note: "Entries are <strong>soft state</strong> and time out. A long-idle TCP connection silently loses its mapping and then hangs - which is exactly why TCP keep-alives, and application-level pings on WebSockets, exist.",
            },
        ];
    },
};

/* ---- 7. DHCP ---- */

const seqHTML = (W, H, lanes, msgs, marks = []) => {
    let s = "";
    lanes.forEach((ln) => {
        s += `<line x1="${ln.x}" y1="80" x2="${ln.x}" y2="${H - 10}" class="e-idle" stroke-dasharray="4 6"/>`;
        s += boxHTML(ln.x - 84, 14, 168, 40, ln.label, ln.state || "n-idle", ln.sub || "");
    });
    msgs.forEach((m) => {
        const x1 = lanes[m.from].x;
        const x2 = lanes[m.to].x;
        const dir = x2 > x1 ? 1 : -1;
        s += arrowHTML(x1 + 4 * dir, m.y, x2 - 6 * dir, m.y, m.state || "e-idle", m.text);
    });
    marks.forEach((k) => {
        s += capHTML(k.x, k.y, k.text, k.anchor || "middle");
    });
    return svgHTML(W, H, s);
};

VIZ["dhcp"] = {
    title: "DHCP - how a machine gets an address before it has one",
    legend: [["lg-act", "this step"], ["lg-done", "completed"], ["lg-out", "not answering"], ["lg-idle", "not yet"]],
    build() {
        const W = 660;
        const H = 300;
        const lanes = (c, s, addr = "0.0.0.0", srv = "10.0.0.1") => [
            { x: 130, label: "new laptop", sub: addr, state: c || "n-idle" },
            { x: 530, label: "DHCP server", sub: srv, state: s || "n-idle" },
        ];
        const M = [
            { from: 0, to: 1, y: 120, text: "DISCOVER  (broadcast)" },
            { from: 1, to: 0, y: 172, text: "OFFER  10.0.0.42" },
            { from: 0, to: 1, y: 224, text: "REQUEST  10.0.0.42" },
            { from: 1, to: 0, y: 272, text: "ACK  lease 24h" },
        ];
        const upTo = (n, actIdx) => M.slice(0, n).map((m, i) => ({ ...m, state: i === actIdx ? "e-act" : "e-done" }));

        return [
            {
                stage: seqHTML(W, H, lanes("n-act"), [], [{ x: 130, y: 104, text: "I have no address at all" }, { x: 530, y: 104, text: "owns a pool of free addresses" }]),
                note: "A machine joining a network has a chicken-and-egg problem: it needs an IP address to talk, and it must talk to get one. Its address is <code>0.0.0.0</code> and it does not know where the server is. DHCP solves it with <strong>broadcast</strong>.",
            },
            {
                stage: seqHTML(W, H, lanes("n-act"), upTo(1, 0), [{ x: 130, y: 104, text: "src 0.0.0.0  dst 255.255.255.255" }]),
                note: "<strong>DISCOVER</strong> - sent from <code>0.0.0.0</code> to the broadcast address <code>255.255.255.255</code> on UDP port 67, so every machine on the segment sees it. Only a DHCP server is listening on that port.",
            },
            {
                stage: seqHTML(W, H, lanes("n-done", "n-act"), upTo(1, -1), [{ x: 530, y: 104, text: "10.0.0.42 is free: hold it" }]),
                note: "The server looks in its pool, finds <code>10.0.0.42</code> free and <strong>holds it</strong> for this laptop's MAC address, so nobody else is offered the same address in the meantime.",
            },
            {
                stage: seqHTML(W, H, lanes("n-done", "n-act"), upTo(2, 1), [{ x: 530, y: 104, text: "mask /24, gw 10.0.0.1, DNS, 24h" }]),
                note: "<strong>OFFER</strong> - the server proposes <code>10.0.0.42</code> plus everything else the client needs: subnet mask, default gateway, DNS servers, lease time. Most of what you think of as \"network settings\" arrives in this one message.",
            },
            {
                stage: seqHTML(W, H, lanes("n-act", "n-done"), upTo(3, 2), [{ x: 130, y: 104, text: "accepts one offer" }]),
                note: "<strong>REQUEST</strong> - also broadcast, and deliberately so: it tells any <em>other</em> DHCP server that its offer was declined, so it can return that address to the pool.",
            },
            {
                stage: seqHTML(W, H, lanes("n-done", "n-act"), upTo(4, 3), [{ x: 530, y: 104, text: "commits the lease" }]),
                note: "<strong>ACK</strong> - the lease is committed for <code>24h</code>. Four messages: <strong>D-O-R-A</strong>. Only now may the laptop start using the address.",
            },
            {
                stage: seqHTML(W, H, lanes("n-done", "n-done", "10.0.0.42/24"), upTo(4, -1), [{ x: 130, y: 104, text: "gw 10.0.0.1, DNS set, lease 24h" }, { x: 530, y: 104, text: "lease table updated" }]),
                note: "The laptop configures itself: address <code>10.0.0.42/24</code>, gateway <code>10.0.0.1</code>, DNS servers. The server records the lease against the laptop's MAC address. From here on the laptop can talk like any other host.",
            },
            {
                stage: seqHTML(W, H, lanes("n-act", "n-done", "10.0.0.42/24"), [
                    { from: 0, to: 1, y: 130, text: "REQUEST  renew 10.0.0.42  (unicast)", state: "e-act" },
                    { from: 1, to: 0, y: 190, text: "ACK  lease 24h again", state: "e-act" },
                ], [{ x: 330, y: 236, text: "12h later = 50% of the lease - no broadcast needed now" }]),
                note: "The address is <em>borrowed</em>, not owned. At 50% of the lease (<code>12h</code> of <code>24h</code>) the laptop quietly renews: a <strong>unicast</strong> REQUEST straight to <code>10.0.0.1</code>, answered by a fresh ACK. If the laptop leaves and never renews, the address goes back to the pool.",
            },
            {
                stage: seqHTML(W, H, lanes("n-act", "n-out", "169.254.17.9  (self-assigned)", "down or unreachable"), [
                    { from: 0, to: 1, y: 120, text: "DISCOVER  ---  no answer", state: "e-idle" },
                    { from: 0, to: 1, y: 170, text: "DISCOVER  ---  no answer", state: "e-idle" },
                    { from: 0, to: 1, y: 220, text: "DISCOVER  ---  no answer", state: "e-idle" },
                ], [{ x: 330, y: 262, text: "the laptop gives up and picks 169.254.x.x by itself" }]),
                note: "The failure case. If <strong>nobody answers the DISCOVER</strong>, the laptop retries, then assigns itself a link-local address from <code>169.254.0.0/16</code> (APIPA). It has no gateway and no DNS, so it reaches nothing useful. Seeing <code>169.254.x.x</code> means: go and check the DHCP path.",
            },
            {
                stage: seqHTML(W, H, lanes("n-done", "n-done", "10.0.0.42/24"), upTo(4, -1), [{ x: 130, y: 104, text: "borrowed 24h, renewed at 12h" }, { x: 530, y: 104, text: "servers get a reservation" }]),
                note: "<b>Conclusion.</b> DHCP breaks the chicken-and-egg with broadcast: DISCOVER, OFFER, REQUEST, ACK, and the laptop has an address, mask, gateway and DNS. The address is a lease, so it can change between reboots - which is why servers get <strong>reservations</strong> or static addresses - and <code>169.254.x.x</code> always means the DHCP exchange failed.",
            },
        ];
    },
};

/* ---- 8. Ports and sockets ---- */

VIZ["sockets"] = {
    title: "One port, many connections - the four-tuple",
    legend: [["lg-act", "new or active"], ["lg-cmp", "row the kernel matches"], ["lg-done", "established"], ["lg-out", "refused"], ["lg-idle", "not yet"]],
    build() {
        const W = 660;
        const H = 268;
        /* n = clients already accepted, act = index drawn as active,
           pend = index whose SYN has arrived but accept() has not returned yet */
        const draw = (n, act, pend = -1) => {
            let s = boxHTML(252, 20, 156, 44, "server :443", n === 0 && pend < 0 ? "n-act" : "n-done", "one listening socket");
            const ys = [110, 168, 226];
            const clients = ["client A  1.2.3.4:51514", "client B  5.6.7.8:44120", "client A  1.2.3.4:51520"];
            clients.forEach((c, i) => {
                const shown = i < n;
                const live = i === act || i === pend;
                s += boxHTML(30, ys[i] - 20, 210, 40, c, live ? "n-act" : shown ? "n-done" : "n-idle");
                s += pathHTML(`M240 ${ys[i]} H330 V64`, live ? "e-act" : shown ? "e-done" : "e-idle");
                s += boxHTML(420, ys[i] - 20, 210, 40, shown ? `fd ${4 + i}` : "-", !shown ? "n-idle" : i === act ? "n-act" : "n-done", shown ? "ESTABLISHED" : i === pend ? "handshake in the kernel" : "");
            });
            return svgHTML(W, H, s);
        };
        const table = (rows, marks) =>
            dataGridHTML([["socket table", "local", "remote", "state"], ...rows.map((r) => [r[0] || "socket", ...r.slice(1)])], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
        const lab = (n) => { const m = { ...head }; for (let r = 1; r <= n; r++) m[`${r},0`] = "is-head"; return m; };
        const R = [
            ["listen", "0.0.0.0:443", "*:*", "LISTEN"],
            ["", "9.9.9.9:443", "1.2.3.4:51514", "ESTABLISHED"],
            ["", "9.9.9.9:443", "5.6.7.8:44120", "ESTABLISHED"],
            ["", "9.9.9.9:443", "1.2.3.4:51520", "ESTABLISHED"],
        ];
        const refused = svgHTML(W, 112,
            boxHTML(30, 26, 210, 40, "client C  7.7.7.7:40000", "n-act") +
            arrowHTML(246, 38, 414, 38, "e-act", "SYN  to 9.9.9.9:8080") +
            arrowHTML(414, 56, 246, 56, "e-idle") +
            capHTML(330, 76, "RST  =  connection refused") +
            boxHTML(420, 26, 210, 40, "9.9.9.9:8080", "n-out", "no socket in LISTEN here")
        );

        return [
            {
                stage: draw(0) + table([R[0]], lab(1)),
                note: "A server calls <code>bind()</code> then <code>listen()</code> on port 443. That creates <strong>one</strong> socket, and it is not a connection - it is a queue for arriving handshakes. Its remote side is <code>*:*</code>: anyone.",
            },
            {
                stage: draw(0, -1, 0) + table([R[0]], { ...lab(1), "1,1": "is-cmp", "1,2": "is-cmp", "1,3": "is-cmp" }),
                note: "Client A sends a SYN from <code>1.2.3.4:51514</code>. The kernel looks for a socket with exactly that four-tuple and finds none, so it falls back to the <strong>LISTEN</strong> row, whose remote <code>*:*</code> matches anyone. The kernel completes the handshake by itself and puts the new connection in the queue.",
            },
            {
                stage: draw(1, 0) + table([R[0], R[1]], { ...lab(2), "2,2": "is-act" }),
                note: "<code>accept()</code> takes the connection out of the queue and returns a <em>new</em> file descriptor, <code>fd 4</code>. The listening socket is untouched and still on port 443 - two sockets now share that port number.",
            },
            {
                stage: draw(2, 1) + table([R[0], R[1], R[2]], { ...lab(3), "3,2": "is-act" }),
                note: "A second client connects to the same port and gets <code>fd 5</code>. No conflict: the kernel demultiplexes on the <strong>four-tuple</strong> <code>(src ip, src port, dst ip, dst port)</code>, and the remote address differs.",
            },
            {
                stage: draw(3, 2) + table(R, { ...lab(4), "4,2": "is-act" }),
                note: "Even the <em>same client</em> can open a second connection - it just picks a different ephemeral source port, <code>51520</code> instead of <code>51514</code>. Only one of the four fields has to differ for the tuple to be unique.",
            },
            {
                stage: draw(3, 1) + table(R, { ...lab(4), "3,1": "is-cmp", "3,2": "is-cmp", "3,3": "is-cmp" }),
                note: "Now a data packet arrives: source <code>5.6.7.8:44120</code>, destination <code>9.9.9.9:443</code>. The kernel looks up the full four-tuple, finds exactly one row, and puts the bytes in the buffer of <code>fd 5</code>. The other two sockets on port 443 never see them.",
            },
            {
                stage: draw(3, -1) + table(R, { ...lab(4), "2,1": "is-cmp", "3,1": "is-cmp", "4,1": "is-cmp" }),
                note: "The same local <code>9.9.9.9:443</code> appears three times, and it could appear a million times. So \"how many connections can a server take on port 443?\" has nothing to do with ports: it is bounded by memory and file descriptors, not by 65535. <strong>The client is the one that runs out of ports</strong> - roughly 28,000 ephemeral ports per destination pair on Linux.",
            },
            {
                stage: refused + table([["listen", "0.0.0.0:443", "*:*", "LISTEN"], ["listen", "127.0.0.1:8080", "*:*", "LISTEN"], ["", "9.9.9.9:443", "1.2.3.4:51514", "ESTABLISHED"]], { ...lab(3), "2,1": "is-act" }),
                note: "The failure case. A SYN arrives for <code>9.9.9.9:8080</code>. The only listener on 8080 is bound to <code>127.0.0.1</code>, which means this machine only, so no row matches and the kernel answers with a reset: <strong>connection refused</strong>. <code>0.0.0.0</code> would have meant every interface. This is the single most common container networking mistake.",
            },
            {
                stage: draw(3, -1) + table(R, { ...lab(4), "1,3": "is-done", "2,3": "is-done", "3,3": "is-done", "4,3": "is-done" }),
                note: "<b>Conclusion.</b> A port is not a connection. The kernel finds the socket by the full four-tuple, so one listening port serves any number of clients; the limits are memory and file descriptors on the server and ephemeral ports on the client. This table is what <code>ss -tanp</code> prints, and \"connection refused\" asks one question of it: <strong>is anything in LISTEN on that address and port?</strong>",
            },
        ];
    },
};

/* ---- 9. UDP vs TCP ---- */

VIZ["udp-vs-tcp"] = {
    title: "The same five messages, two transports",
    legend: [["lg-act", "in flight / just arrived"], ["lg-done", "delivered"], ["lg-cmp", "out of order"], ["lg-idle", "lost or not sent yet"]],
    options: [
        { value: "udp", label: "Five messages over UDP" },
        { value: "tcp", label: "Five messages over TCP" },
    ],
    build(option) {
        const mode = option || "udp";
        const W = 660;
        const H = 300;
        const lanes = [
            { x: 130, label: "sender", sub: mode === "udp" ? "sendto()" : "send()" },
            { x: 530, label: "receiver", sub: mode === "udp" ? "recvfrom()" : "recv()" },
        ];
        const app = (items, marks) => dataGridHTML([["what the app reads", ...items]], marks);
        const frames = [];

        if (mode === "udp") {
            const head = { "0,0": "is-head" };
            const ys = [108, 144, 180, 216, 252];
            /* datagrams in ARRIVAL order: 2 and 3 swap on the way, 4 never arrives */
            const order = ["datagram 1", "datagram 3", "datagram 2", "datagram 4  ---  lost", "datagram 5"];
            const arrived = (n, act = []) => order.slice(0, n).map((text, i) => ({ from: 0, to: 1, y: ys[i], text, state: i === 3 ? "e-idle" : act.includes(i) ? "e-act" : "e-done" }));

            frames.push({
                stage: seqHTML(W, H, lanes, [], [{ x: 330, y: 140, text: "no handshake - there is nothing to set up" }, { x: 330, y: 166, text: "5 messages waiting to go:  1  2  3  4  5" }]) + app(["nothing yet"], head),
                note: "The sender has five small messages. UDP has <strong>no setup</strong>: no handshake, no connection, no state on either side. The very first packet already carries data.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [{ from: 0, to: 1, y: ys[0], text: "datagram 1", state: "e-act" }]) + app(["1"], { ...head, "0,1": "is-act" }),
                note: "One <code>sendto()</code> becomes exactly one datagram on the wire, and it is delivered <strong>whole or not at all</strong>. Message 1 arrives and one <code>recvfrom()</code> returns exactly message 1 - boundaries are kept.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [
                    { from: 0, to: 1, y: ys[0], text: "datagram 1", state: "e-done" },
                    { from: 0, to: 1, y: ys[1], text: "datagram 2", state: "e-act" },
                    { from: 0, to: 1, y: ys[2], text: "datagram 3", state: "e-act" },
                ], [{ x: 330, y: 222, text: "no ACK came back for 1 - and none is expected" }]) + app(["1"], { ...head, "0,1": "is-done" }),
                note: "The sender does not wait for anything. It pushes 2 and 3 as fast as the NIC accepts them - there is no window, no ACK, no round trip to pay for. It also has no idea whether 1 arrived.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, arrived(3, [1, 2]), [{ x: 330, y: 222, text: "2 and 3 took different routes - 3 got there first" }]) + app(["1", "3", "2"], { ...head, "0,1": "is-done", "0,2": "is-cmp", "0,3": "is-cmp" }),
                note: "2 and 3 took different routes and arrive <strong>swapped</strong>. UDP hands them up in arrival order: the app reads <code>1, 3, 2</code>. If order matters to you, you must number the messages yourself.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, arrived(4), [{ x: 330, y: 238, text: "dropped by a full router queue" }]) + app(["1", "3", "2"], { ...head, "0,1": "is-done", "0,2": "is-done", "0,3": "is-done" }),
                note: "A router queue fills and drops number 4. <strong>Nobody is told.</strong> Not the sender, not the receiver, not the application - the packet simply never existed as far as either end knows.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, arrived(5, [4])) + app(["1", "3", "2", "5"], { ...head, "0,1": "is-done", "0,2": "is-done", "0,3": "is-done", "0,4": "is-act" }),
                note: "Datagram 5 arrives and is handed up at once: the app reads <code>1, 3, 2, 5</code>. UDP did not wait for 4 because UDP does not know a 4 was ever sent. No stall, no gap report.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, arrived(5)) + dataGridHTML([["what the app reads", "1", "3", "2", "5"], ["app's own numbering says", "ok", "early", "late", "4 missing"]], { ...head, "1,0": "is-head", "0,1": "is-done", "0,2": "is-done", "0,3": "is-done", "0,4": "is-done", "1,2": "is-cmp", "1,3": "is-cmp", "1,4": "is-act" }),
                note: "So the application does the work itself: it puts its own sequence number inside every message. Now it can see that 3 came early and that 4 never came, and <strong>it decides what to do</strong>. A voice call skips 4 (late audio is useless), DNS just asks again, QUIC resends it.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [
                    { from: 0, to: 1, y: 130, text: "5 sent, 0 round trips of setup", state: "e-done" },
                    { from: 0, to: 1, y: 190, text: "4 arrived, 2 of them swapped", state: "e-done" },
                ]) + app(["1", "3", "2", "5"], { ...head, "0,1": "is-done", "0,2": "is-done", "0,3": "is-done", "0,4": "is-done" }),
                note: "<b>Conclusion.</b> <strong>UDP = IP plus ports plus a checksum</strong>: 8 bytes of header, no setup and no promises. 4 of 5 messages arrived, out of order, with zero delay. You take it when late data is worthless (voice, video, games), when you have one small request and reply (DNS), or when you intend to build your own reliability (QUIC).",
            });
        } else {
            const hs = (states) => ["SYN", "SYN + ACK", "ACK"].map((text, i) => ({ from: i === 1 ? 1 : 0, to: i === 1 ? 0 : 1, y: 106 + i * 36, text, state: states[i] }));
            const blocked = { "0,0": "is-head", "0,1": "is-done", "0,2": "is-done", "0,3": "is-done", "0,4": "is-empty" };

            frames.push({
                stage: seqHTML(W, H, lanes, hs(["e-act", "e-idle", "e-idle"])) + app(["nothing yet"], { "0,0": "is-head" }),
                note: "TCP will not carry a single byte until both ends agree to talk. The sender starts with a <strong>SYN</strong>; the five messages wait.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, hs(["e-done", "e-done", "e-done"]), [{ x: 330, y: 222, text: "connection established: 1 round trip spent, 0 bytes delivered" }]) + app(["nothing yet"], { "0,0": "is-head" }),
                note: "SYN, SYN + ACK, ACK. You pay <strong>one full round trip</strong> before any data moves - the price of everything that follows. Both kernels now hold sequence numbers, buffers and timers for this connection.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [...hs(["e-done", "e-done", "e-done"]), { from: 0, to: 1, y: 220, text: "seq 1  bytes 1-3", state: "e-act" }]) + app(["1", "2", "3"], { "0,0": "is-head", "0,1": "is-act", "0,2": "is-act", "0,3": "is-act" }),
                note: "Now data flows - and it is a <strong>byte stream</strong>, not messages. Three application writes may arrive as one segment, or one write may be split across two. TCP preserves bytes, never boundaries.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [
                    { from: 0, to: 1, y: 110, text: "seq 1-3", state: "e-done" },
                    { from: 1, to: 0, y: 160, text: "ACK 4", state: "e-act" },
                ], [{ x: 330, y: 206, text: "ACK 4 = I have everything below 4, send 4 next" }]) + app(["1", "2", "3"], { "0,0": "is-head", "0,1": "is-done", "0,2": "is-done", "0,3": "is-done" }),
                note: "The receiver answers <code>ACK 4</code>: \"I have everything below 4, send 4 next\". Unlike UDP, the sender now <strong>knows</strong> that 1-3 arrived and can forget them.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [
                    { from: 0, to: 1, y: 106, text: "seq 1-3", state: "e-done" },
                    { from: 1, to: 0, y: 142, text: "ACK 4", state: "e-done" },
                    { from: 0, to: 1, y: 182, text: "seq 4  ---  lost", state: "e-idle" },
                    { from: 0, to: 1, y: 250, text: "seq 5", state: "e-act" },
                ], [{ x: 330, y: 204, text: "segment 4 dropped by a full queue" }]) + app(["1", "2", "3", "blocked"], blocked),
                note: "Segment 4 is lost. Segment 5 <em>arrives</em> - but TCP will not hand it up, because the app must see bytes in order. This is <strong>head-of-line blocking</strong>, and it is the price of the ordering guarantee.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [
                    { from: 0, to: 1, y: 120, text: "seq 5  (kept in the receive buffer)", state: "e-done" },
                    { from: 1, to: 0, y: 176, text: "dup ACK 4", state: "e-act" },
                ], [{ x: 330, y: 222, text: "the receiver holds 5 but can only say: still need 4" }]) + app(["1", "2", "3", "blocked"], blocked),
                note: "The receiver keeps 5 in its buffer and answers with <code>ACK 4</code> again - a <strong>duplicate ACK</strong>: \"something arrived, but I am still waiting for 4\". The sender has just learned that there is a hole.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [
                    { from: 1, to: 0, y: 120, text: "dup ACK 4", state: "e-done" },
                    { from: 0, to: 1, y: 176, text: "retransmit seq 4", state: "e-act" },
                ], [{ x: 330, y: 222, text: "triggered by 3 duplicate ACKs, or by the timer" }]) + app(["1", "2", "3", "blocked"], blocked),
                note: "The sender resends 4. Two things can trigger this: <strong>three duplicate ACKs</strong> (fast, about one round trip) or, when too little data follows the loss as here, the <strong>retransmission timer</strong>. Either way, the application knows nothing about any of it.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [
                    { from: 0, to: 1, y: 140, text: "seq 4 arrives", state: "e-done" },
                    { from: 1, to: 0, y: 200, text: "ACK 6", state: "e-done" },
                ]) + app(["1", "2", "3", "4", "5"], { "0,0": "is-head", "0,1": "is-done", "0,2": "is-done", "0,3": "is-done", "0,4": "is-act", "0,5": "is-act" }),
                note: "4 arrives, and 4 <em>and</em> 5 are released together; one <code>ACK 6</code> covers both. <strong>The application saw a perfect, ordered stream</strong> and never learned there was loss - only that there was a pause.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [
                    { from: 0, to: 1, y: 130, text: "FIN", state: "e-done" },
                    { from: 1, to: 0, y: 170, text: "ACK", state: "e-done" },
                    { from: 1, to: 0, y: 210, text: "FIN", state: "e-done" },
                    { from: 0, to: 1, y: 250, text: "ACK", state: "e-done" },
                ]) + app(["1", "2", "3", "4", "5"], { "0,0": "is-head", "0,1": "is-done", "0,2": "is-done", "0,3": "is-done", "0,4": "is-done", "0,5": "is-done" }),
                note: "<b>Conclusion.</b> The connection is closed in each direction separately, and the kernel did all the work. Compare the two runs: <strong>UDP delivered 4 of 5 in the wrong order, instantly; TCP delivered 5 of 5 in order, with a setup round trip and a stall.</strong> Neither is better - they are different trades against latency.",
            });
        }
        return frames;
    },
};

/* ---- 10. TCP handshake and teardown ---- */

VIZ["tcp-handshake"] = {
    title: "Three-way handshake, data, four-way close",
    legend: [["lg-act", "this segment"], ["lg-done", "already sent"], ["lg-idle", "not yet"]],
    build() {
        const W = 660;
        const H = 460;
        const M = [
            { from: 0, to: 1, y: 108, text: "SYN  seq=x" },
            { from: 1, to: 0, y: 152, text: "SYN+ACK  seq=y ack=x+1" },
            { from: 0, to: 1, y: 196, text: "ACK  ack=y+1" },
            { from: 0, to: 1, y: 250, text: "GET /  (data, seq=x+1)" },
            { from: 1, to: 0, y: 294, text: "200 OK  (data + ACK)" },
            { from: 0, to: 1, y: 344, text: "FIN" },
            { from: 1, to: 0, y: 378, text: "ACK" },
            { from: 1, to: 0, y: 412, text: "FIN" },
            { from: 0, to: 1, y: 446, text: "ACK" },
        ];
        const upTo = (n) => M.slice(0, n).map((m, i) => ({ ...m, state: i === n - 1 ? "e-act" : "e-done" }));
        const lanes = (c, s) => [
            { x: 130, label: "client", sub: c, state: "n-idle" },
            { x: 530, label: "server", sub: s, state: "n-idle" },
        ];

        return [
            {
                stage: seqHTML(W, H, lanes("CLOSED", "LISTEN"), []),
                note: "The server is in <strong>LISTEN</strong>; the client has nothing at all. A TCP connection is not a wire - it is <em>agreed state in two kernels</em>, and the handshake is how they agree.",
            },
            {
                stage: seqHTML(W, H, lanes("SYN_SENT", "LISTEN"), upTo(1)),
                note: "<strong>SYN</strong> carries the client's randomly chosen initial sequence number <code>x</code>. Random, not zero, so an old or forged segment cannot be injected into a new connection.",
            },
            {
                stage: seqHTML(W, H, lanes("SYN_SENT", "SYN_RCVD"), upTo(2)),
                note: "<strong>SYN+ACK</strong> does two jobs at once: it acknowledges <code>x+1</code> and announces the server's own <code>y</code>. Both directions are being set up, because TCP is full duplex - two independent byte streams in one connection.",
            },
            {
                stage: seqHTML(W, H, lanes("ESTABLISHED", "SYN_RCVD"), upTo(3)),
                note: "<strong>ACK</strong> completes it. The client is ESTABLISHED here; the server becomes ESTABLISHED when this arrives, and <em>only then</em> does <code>accept()</code> return.",
            },
            {
                stage: seqHTML(W, H, lanes("ESTABLISHED", "ESTABLISHED"), upTo(4), [{ x: 330, y: 228, text: "1 RTT already spent before this byte moved" }]),
                note: "Only now can data flow. That is the tax: <strong>one full round trip before the first byte</strong>, plus another one or two if TLS follows. On a 80 ms path, a request that transfers 2 KB still takes 240 ms.",
            },
            {
                stage: seqHTML(W, H, lanes("ESTABLISHED", "ESTABLISHED"), upTo(5)),
                note: "The response comes back, and its ACK rides along in the same segment - <strong>piggybacking</strong>. Pure ACKs are avoided when there is data to carry them.",
            },
            {
                stage: seqHTML(W, H, lanes("FIN_WAIT_1", "ESTABLISHED"), upTo(6)),
                note: "Closing takes four segments because each direction closes separately. The client's <strong>FIN</strong> means \"I have no more data\" - not \"stop talking\".",
            },
            {
                stage: seqHTML(W, H, lanes("FIN_WAIT_2", "CLOSE_WAIT"), upTo(7)),
                note: "The server ACKs and enters <strong>CLOSE_WAIT</strong>. It may keep sending for as long as it likes. A pile of sockets stuck in CLOSE_WAIT is a famous bug signature: <em>the application forgot to call close()</em>.",
            },
            {
                stage: seqHTML(W, H, lanes("TIME_WAIT", "LAST_ACK"), upTo(8)),
                note: "When the server is finished it sends its own <strong>FIN</strong>. Now both directions are shut.",
            },
            {
                stage: seqHTML(W, H, lanes("TIME_WAIT  (2 x MSL)", "CLOSED"), upTo(9), [{ x: 130, y: 92, text: "waits ~60s before releasing the tuple" }]),
                note: "The final ACK closes the server immediately, but the client sits in <strong>TIME_WAIT</strong> for about 60 seconds. It is holding the four-tuple hostage so a delayed duplicate cannot land in a brand-new connection reusing the same ports.",
            },
            {
                stage: seqHTML(W, H, lanes("CLOSED", "CLOSED"), M.map((m) => ({ ...m, state: "e-done" }))),
                note: "Whoever closes first pays the TIME_WAIT. That is why a load generator - or a proxy that opens a fresh connection per request - exhausts local ports long before the server breaks a sweat, and why <strong>connection reuse (keep-alive) is the single biggest easy win</strong> in client performance.",
            },
        ];
    },
};

/* ---- 11. Reliability and retransmission ---- */

VIZ["tcp-retransmission"] = {
    title: "How TCP notices a segment is missing",
    legend: [["lg-act", "this segment"], ["lg-done", "acknowledged"], ["lg-out", "lost"], ["lg-idle", "waiting"]],
    options: [
        { value: "fast", label: "Recovery by fast retransmit" },
        { value: "rto", label: "Recovery by timeout (RTO)" },
    ],
    build(option) {
        const mode = option || "fast";
        const W = 660;
        const H = 340;
        const lanes = (c, s) => [
            { x: 130, label: "sender", sub: c },
            { x: 530, label: "receiver", sub: s },
        ];
        const f = [];

        if (mode === "fast") {
            f.push({
                stage: seqHTML(W, H, lanes("5 segments in flight", "expects seq 1000"), [1000, 2000, 3000, 4000, 5000].map((n, i) => ({ from: 0, to: 1, y: 110 + i * 44, text: `seq ${n}`, state: "e-act" }))),
                note: "Five segments of 1000 bytes go out back to back. TCP numbers <strong>bytes, not packets</strong>: <code>seq 2000</code> means \"this segment starts at byte 2000 of the stream\".",
            });
            f.push({
                stage: seqHTML(W, H, lanes("4 still unacknowledged", "got 1000-1999"), [
                    { from: 0, to: 1, y: 120, text: "seq 1000", state: "e-done" },
                    { from: 1, to: 0, y: 180, text: "ACK 2000", state: "e-act" },
                ], [{ x: 330, y: 226, text: "ACK 2000 = I have every byte below 2000" }]),
                note: "<code>seq 1000</code> arrives and the receiver answers <code>ACK 2000</code>. The ACK is <strong>cumulative</strong>: it means \"I have everything below 2000, send me 2000 next\".",
            });
            f.push({
                stage: seqHTML(W, H, lanes("knows nothing yet", "expects seq 2000"), [
                    { from: 0, to: 1, y: 120, text: "seq 1000", state: "e-done" },
                    { from: 0, to: 1, y: 180, text: "seq 2000  ---  lost", state: "e-idle" },
                ], [{ x: 330, y: 226, text: "queue overflow at a router - segment 2000 vanishes" }]),
                note: "Meanwhile <code>seq 2000</code> is dropped by a full queue somewhere in the middle of the network. Nobody reports it: the router just discards the packet, and the sender carries on.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("dupACK count = 1", "hole at 2000, holds 3000"), [
                    { from: 0, to: 1, y: 120, text: "seq 3000", state: "e-done" },
                    { from: 1, to: 0, y: 180, text: "dup ACK 2000  (1)", state: "e-act" },
                ], [{ x: 330, y: 226, text: "3000 is kept, but the ACK cannot move past the hole" }]),
                note: "<code>seq 3000</code> arrives. The receiver keeps it, but it cannot acknowledge it - the cumulative ACK is stuck at the hole. So it repeats <code>ACK 2000</code>. A <strong>duplicate ACK means \"something got through, but not the thing I need\"</strong>.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("dupACK count = 3", "hole at 2000, holds 3000-5999"), [
                    { from: 0, to: 1, y: 110, text: "seq 4000", state: "e-done" },
                    { from: 1, to: 0, y: 154, text: "dup ACK 2000  (2)", state: "e-act" },
                    { from: 0, to: 1, y: 198, text: "seq 5000", state: "e-done" },
                    { from: 1, to: 0, y: 242, text: "dup ACK 2000  (3)", state: "e-act" },
                ]),
                note: "4000 and 5000 arrive too, and each one produces one more <code>ACK 2000</code>. The sender has now counted <strong>three duplicates</strong> of the same ACK.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("3 duplicates: act now", "hole at 2000"), [
                    { from: 1, to: 0, y: 120, text: "dup ACK 2000  (1)", state: "e-done" },
                    { from: 1, to: 0, y: 160, text: "dup ACK 2000  (2)", state: "e-done" },
                    { from: 1, to: 0, y: 200, text: "dup ACK 2000  (3)", state: "e-act" },
                ], [{ x: 330, y: 244, text: "three duplicates = strong evidence of loss, not reordering" }]),
                note: "Why three? One or two duplicates usually just mean <em>reordering</em>. Three is the compromise: sensitive enough to react in well under a timeout, conservative enough not to retransmit healthy data.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("fast retransmit, window halved", "hole at 2000"), [
                    { from: 0, to: 1, y: 150, text: "retransmit seq 2000", state: "e-act" },
                ], [{ x: 330, y: 196, text: "sent immediately - no timer involved" }]),
                note: "<strong>Fast retransmit</strong>: resend the missing segment at once, without waiting for the retransmission timer. The sender also halves its congestion window, because loss is treated as a signal that the path is full.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("recovered", "stream complete to 5999"), [
                    { from: 0, to: 1, y: 130, text: "seq 2000", state: "e-done" },
                    { from: 1, to: 0, y: 190, text: "ACK 6000", state: "e-act" },
                ], [{ x: 330, y: 236, text: "one ACK covers 2000, 3000, 4000 and 5000" }]),
                note: "The hole is filled and the ACK jumps straight from <code>2000</code> to <code>6000</code> - one ACK covering everything that was buffered. The whole recovery cost about <strong>one round trip</strong>.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("resends only the gap", "lists what it holds"), [
                    { from: 1, to: 0, y: 130, text: "ACK 2000  +  SACK 3000-5999", state: "e-done" },
                    { from: 0, to: 1, y: 190, text: "resend 2000-2999 only", state: "e-done" },
                ], [{ x: 330, y: 236, text: "without SACK a naive sender would resend 2000 to 5999" }]),
                note: "<b>Conclusion.</b> Number every byte, acknowledge cumulatively, and treat three duplicate ACKs as proof of a hole: the lost segment is resent in about one round trip, with no timer. With <strong>SACK</strong> (always on today) each duplicate ACK also lists the blocks the receiver already holds, so the sender only ever resends the true gap.",
            });
        } else {
            f.push({
                stage: seqHTML(W, H, lanes("RTT ~ 50ms, RTO 250ms", "expects seq 1000"), [
                    { from: 0, to: 1, y: 130, text: "seq 1000", state: "e-act" },
                ], [{ x: 330, y: 176, text: "the last segment of a request - nothing follows it" }]),
                note: "Now the sender has only one segment outstanding - the last of a request, say. As it sends <code>seq 1000</code> it starts a timer, the <strong>retransmission timeout</strong> (RTO), here <code>250ms</code> on a path with a <code>50ms</code> round trip.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("timer running: 250ms", "expects seq 1000"), [
                    { from: 0, to: 1, y: 130, text: "seq 1000  ---  lost", state: "e-idle" },
                ], [{ x: 330, y: 176, text: "nothing else in flight to trigger duplicate ACKs" }]),
                note: "The segment is lost. Because nothing follows it, the receiver gets nothing at all, so <strong>no duplicate ACKs can ever arrive</strong>. Fast retransmit is useless here; only the timer can save the connection.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("waiting... 250ms", "silent"), [], [{ x: 330, y: 150, text: "RTO = smoothed RTT + 4 x RTT variance" }, { x: 330, y: 176, text: "measured continuously from every ACK" }]),
                note: "The timeout is derived from the measured round-trip time, not a constant: <code>RTO = SRTT + 4 x RTTVAR</code>. A jittery path gets a longer timer; a stable LAN gets a short one. Linux keeps the margin above the round trip at 200 ms or more.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("RTO fired at 250ms", "silent"), [
                    { from: 0, to: 1, y: 140, text: "retransmit seq 1000", state: "e-act" },
                ], [{ x: 330, y: 186, text: "cwnd collapses to 1 segment, slow start restarts" }]),
                note: "When the timer fires the reaction is brutal: retransmit, and drop the congestion window <strong>all the way back to one segment</strong>. A timeout is treated as evidence that the sender's whole model of the path was wrong.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("RTO doubled -> 500ms", "silent"), [
                    { from: 0, to: 1, y: 120, text: "retransmit  ---  lost again", state: "e-idle" },
                ], [{ x: 330, y: 168, text: "backoff: 250ms, 500ms, 1s, 2s, 4s ..." }]),
                note: "If that is lost too, the timer <strong>doubles</strong>. Exponential backoff protects a network that is already in trouble from being hammered - but it is why a brief outage can leave a connection frozen for seconds after the network is healthy again.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("RTO fired again at 750ms", "silent"), [
                    { from: 0, to: 1, y: 140, text: "retransmit seq 1000  (2nd try)", state: "e-act" },
                ], [{ x: 330, y: 186, text: "250ms + 500ms = 750ms after the first send" }]),
                note: "The second timer fires <code>500ms</code> later, so the third copy of <code>seq 1000</code> leaves <code>750ms</code> after the first one. This time the network lets it through.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("recovered, cwnd 1 segment", "got 1000-1999"), [
                    { from: 0, to: 1, y: 130, text: "retransmit seq 1000", state: "e-done" },
                    { from: 1, to: 0, y: 190, text: "ACK 2000", state: "e-act" },
                ], [{ x: 330, y: 236, text: "answered after about 800ms instead of 50ms" }]),
                note: "<code>ACK 2000</code> finally comes back about <code>800ms</code> after the first send - sixteen times the normal <code>50ms</code> round trip. And the sender restarts from a window of one segment, so the next few round trips are slow as well.",
            });
            f.push({
                stage: dataGridHTML([
                    ["recovery", "fast retransmit", "timeout (RTO)"],
                    ["noticed by", "3 dup ACKs", "the timer"],
                    ["wait", "~1 RTT (50ms)", "250ms or more"],
                    ["window", "halved", "1 segment"],
                ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,0": "is-head", "2,0": "is-head", "3,0": "is-head", "1,1": "is-done", "2,1": "is-done", "3,1": "is-done", "1,2": "is-act", "2,2": "is-act", "3,2": "is-act" }),
                note: "<b>Conclusion.</b> This is the difference you feel in production. Fast retransmit costs about <strong>one RTT</strong>; an RTO costs <strong>hundreds of milliseconds</strong> and destroys throughput. It is the usual explanation for a p99 latency of almost exactly ~200 ms or ~1 s while p50 is 5 ms.",
            });
        }
        return f;
    },
};

/* ---- 12. Flow control / sliding window ---- */

VIZ["tcp-window"] = {
    title: "Flow control - the receiver sets the pace",
    legend: [["lg-done", "acknowledged"], ["lg-act", "in flight"], ["lg-cmp", "may send now"], ["lg-idle", "blocked by the window"]],
    build() {
        const stream = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        const paint = (acked, inflight, winEnd) => {
            const marks = {};
            const tags = {};
            stream.forEach((_, i) => {
                if (i < acked) marks[i] = "is-done";
                else if (i < acked + inflight) marks[i] = "is-active";
                else if (i < winEnd) marks[i] = "is-window";
                else marks[i] = "is-dim";
            });
            if (acked < stream.length) tags[acked] = "snd.una";
            if (acked + inflight < stream.length) tags[acked + inflight] = "snd.nxt";
            if (winEnd < stream.length) tags[winEnd] = "win end";
            return cellsHTML(stream, marks, tags);
        };
        const buf = (used, cap, label) =>
            dataGridHTML([[label, ...Array.from({ length: cap }, (_, i) => (i < used ? "data" : ""))]], {
                "0,0": "is-head",
                ...Object.fromEntries(Array.from({ length: cap }, (_, i) => [`0,${i + 1}`, i < used ? "is-act" : "is-empty"])),
            });

        return [
            {
                stage: paint(0, 0, 6) + buf(0, 6, "receive buffer  (rwnd = 6)"),
                note: "The receiver advertises a <strong>window</strong> in every ACK: \"I have room for 6 more segments\". This has nothing to do with the network - it is purely about the receiver's own buffer.",
            },
            {
                stage: paint(0, 4, 6) + buf(0, 6, "receive buffer  (rwnd = 6)"),
                note: "The sender may have up to 6 unacknowledged segments outstanding. It sends 4. Everything past the window end is <strong>blocked</strong> even though the application has already written it.",
            },
            {
                stage: paint(2, 2, 8) + buf(2, 6, "receive buffer  (rwnd = 4)"),
                note: "Two segments arrive and are acknowledged, so the window <strong>slides</strong> right - the sender may now use bytes further along the stream. But the application has not read them yet, so the receiver's free space has <em>shrunk</em> to 4.",
            },
            {
                stage: paint(4, 2, 8) + buf(4, 6, "receive buffer  (rwnd = 2)"),
                note: "The application is slow - a database write, a GC pause, a blocked thread. Data keeps arriving and piling up. Every ACK now carries a <strong>smaller</strong> window: the receiver is applying the brakes without any explicit \"slow down\" message.",
            },
            {
                stage: paint(6, 0, 6) + buf(6, 6, "receive buffer  (rwnd = 0)  FULL"),
                note: "<strong>Zero window.</strong> The sender must stop dead, even if the network is completely idle. On the sending side <code>send()</code> now blocks (or returns <code>EAGAIN</code>) - which is how backpressure reaches your application code.",
            },
            {
                stage: paint(6, 1, 6) + buf(6, 6, "receive buffer  (rwnd = 0)  FULL"),
                note: "The sender periodically transmits a <strong>window probe</strong> - one byte - because if the window-opening ACK were lost, both sides would wait forever. Reliability protocols are full of these anti-deadlock pokes.",
            },
            {
                stage: paint(6, 0, 12) + buf(2, 6, "receive buffer  (rwnd = 4)"),
                note: "The application finally reads. Space frees, the receiver sends a <strong>window update</strong>, and the sender resumes. In <code>ss -ti</code> this whole story is visible as a growing <code>Recv-Q</code> on one side and <code>Send-Q</code> on the other.",
            },
            {
                stage: paint(9, 3, 12) + buf(1, 6, "receive buffer  (rwnd = 5)"),
                note: "Two windows govern every TCP sender: <strong>rwnd</strong> (what the receiver can absorb) and <strong>cwnd</strong> (what the network can absorb). The sender may have <code>min(rwnd, cwnd)</code> bytes in flight - and knowing which one is the binding constraint is most of TCP performance work.",
            },
            {
                stage: paint(12, 0, 12) + buf(0, 6, "receive buffer  drained"),
                note: "Finally: throughput is <code>window / RTT</code>. On a 100 ms path a 64 KB window caps you at about <strong>5 Mbit/s no matter how fat the pipe is</strong>. That is why window scaling exists - and why a long-distance transfer that refuses to go faster is usually a window problem, not a bandwidth problem.",
            },
        ];
    },
};

/* ---- 13. Congestion control ---- */

VIZ["congestion-control"] = {
    title: "Congestion control - finding the edge without falling off",
    legend: [["lg-act", "this round trip"], ["lg-done", "history"], ["lg-out", "loss detected"], ["lg-cmp", "probing"]],
    options: [
        { value: "reno", label: "Loss-based control (Reno, CUBIC)" },
        { value: "bbr", label: "Model-based control (BBR)" },
    ],
    build(option) {
        const mode = option || "reno";
        const series =
            mode === "reno"
                ? [1, 2, 4, 8, 16, 32, 64, 32, 33, 34, 35, 36, 18, 19, 20, 21]
                : [1, 2, 4, 8, 16, 32, 42, 40, 40, 50, 40, 40, 40, 50];
        const lossAt = mode === "reno" ? [6, 11] : [];
        const notes =
            mode === "reno"
                ? [
                    "A new connection knows <strong>nothing</strong> about the path. It refuses to guess, and starts small: one segment here, to keep the picture simple. Real systems start with ten.",
                    "Every acknowledged round trip <strong>doubles</strong> the window. This is <em>slow start</em> - a terrible name, because it is exponential growth.",
                    "Four segments. At this rate a fat pipe is filled in a handful of round trips, which is exactly the point: probing must be fast or short connections never reach full speed.",
                    "Eight. Notice the cost of an RTT here - on a 100 ms link, six round trips of probing is 600 ms before you are anywhere near line rate.",
                    "Sixteen. The sender is still climbing blind; nothing has pushed back yet.",
                    "Thirty-two. Somewhere ahead, a router queue is beginning to fill with the excess.",
                    "Sixty-four - and a segment is <strong>dropped</strong>. That drop is the network's only feedback signal. Loss is not a failure here; it is the measurement.",
                    "The sender <strong>halves</strong> the window and enters congestion avoidance. Multiplicative decrease: back off hard, because the cost of overshooting is a collapsed queue for everybody.",
                    "Now growth is <strong>additive</strong> - roughly one segment per round trip instead of doubling. This is AIMD, and it is what makes independent TCP flows converge on a fair share.",
                    "Still climbing, one at a time. The sender is cautiously feeling for the edge it just found.",
                    "Approaching the previous ceiling.",
                    "And loss again - the pattern repeats forever. Plot cwnd over time and you get the famous <strong>sawtooth</strong>.",
                    "Halved again. Note what the sawtooth means: a loss-based sender <em>deliberately</em> keeps the bottleneck queue full, because it only learns the limit by exceeding it.",
                    "Climbing again.",
                    "This is why one lost packet on a high-speed long-distance link is so expensive: recovering a large window one segment per RTT takes thousands of round trips.",
                    "<strong>CUBIC</strong> - the Linux default - keeps this shape but replaces the straight line with a cubic curve that races back toward the previous maximum, then flattens near it. Same idea, much better on fast, long paths.",
                ]
                : [
                    "BBR starts the same way - it must still discover the path from nothing.",
                    "Doubling while it measures two things on every ACK: the <strong>delivery rate</strong> and the <strong>minimum RTT</strong>.",
                    "Four. Delivery rate is still rising with the window, so the pipe is not full yet.",
                    "Eight. RTT is flat, which means no queue has formed anywhere.",
                    "Sixteen. Still no queueing delay - keep going.",
                    "Thirty-two, and now the delivery rate <strong>stops rising</strong> while RTT starts to climb. That is the bottleneck: extra packets are going into a queue, not into throughput.",
                    "BBR does not wait for loss. It sets the sending rate to the measured bandwidth and <strong>drains the queue it just built</strong>.",
                    "Cruising at <code>bandwidth x minRTT</code> - the bandwidth-delay product. Full utilisation with an almost <strong>empty</strong> bottleneck queue, so latency stays low.",
                    "Steady state. A loss-based sender would still be climbing until something broke.",
                    "Periodically it <strong>probes</strong>: send 25% faster for one round trip to see whether more bandwidth has appeared.",
                    "If the delivery rate did not improve, the extra was queued - so back off to the measured rate and drain again.",
                    "Cruise. The point of the whole design: <strong>loss and congestion are not the same thing</strong>. A wireless link loses packets when nothing is congested; a deep buffer congests badly while losing nothing.",
                    "That second case is <strong>bufferbloat</strong>: an over-large router buffer absorbs everything, so a loss-based sender keeps pushing and adds hundreds of milliseconds of pure queueing delay to every flow sharing that link.",
                    "The trade-off is real - BBR can be unfair to loss-based flows on a shared bottleneck. Choose it for long, lossy, high-bandwidth paths; measure before you switch.",
                ];

        return series.map((_, i) => {
            const shown = series.slice(0, i + 1);
            const marks = {};
            shown.forEach((__, j) => {
                if (lossAt.includes(j)) marks[j] = "is-out";
                else if (j === i) marks[j] = "is-act";
                else marks[j] = "is-done";
            });
            if (mode === "bbr" && (i === 9 || i === 13)) marks[i] = "is-cmp";
            return {
                stage: barsHTML(shown, marks) + `<div class="viz-caption">congestion window (segments) per round trip - RTT ${i + 1}</div>`,
                note: notes[i],
            };
        });
    },
};

/* ---- 14. MTU and fragmentation ---- */

VIZ["ip-fragmentation"] = {
    title: "MTU - what happens to a packet that does not fit",
    legend: [["lg-act", "being cut"], ["lg-done", "fits the link"], ["lg-out", "dropped"], ["lg-idle", "untouched"]],
    build() {
        const W = 660;
        const H = 250;
        const draw = (segs, note) => {
            let s = capHTML(20, 32, "sender  MTU 9000 (jumbo LAN)", "start");
            s += capHTML(640, 32, "next link  MTU 1500", "end");
            s += pathHTML("M20 60 H640", "e-idle");
            segs.forEach((sg) => {
                s += boxHTML(sg[0], sg[1], sg[2], 38, sg[3], sg[4] || "n-idle", sg[5] || "");
            });
            if (note) s += capHTML(330, 236, note);
            return svgHTML(W, H, s);
        };
        const table = (rows, marks) =>
            dataGridHTML([["fragments", "id", "offset", "more?", "payload"], ...rows.map((r) => [r[0] || "frag", ...r.slice(1)])], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "0,4": "is-head" };
        const lab = (n) => { const m = { ...head }; for (let r = 1; r <= n; r++) m[`${r},0`] = "is-head"; return m; };

        return [
            {
                stage: draw([[60, 90, 540, "IP datagram - 4000 bytes", "n-act"]]) + table([["", "-", "-", "-", "3980 bytes"]], lab(1)),
                note: "Every link has a <strong>maximum transmission unit</strong> - the biggest frame it will carry. Ethernet's is 1500 bytes. Our 4000-byte datagram is legal for IP but far too big for the next hop.",
            },
            {
                stage: draw([[60, 90, 540, "4000 bytes", "n-out"]], "1500-byte limit ahead") + table([["", "-", "-", "-", "3980 bytes"]], lab(1)),
                note: "The router has two options and no third: <strong>fragment it, or drop it</strong>. Which one depends on a single bit in the IP header.",
            },
            {
                stage: draw([
                    [60, 78, 176, "frag 1", "n-done", "offset 0"],
                    [242, 78, 176, "frag 2", "n-done", "offset 185"],
                    [424, 78, 176, "frag 3", "n-done", "offset 370"],
                ]) + table([
                    ["", "0x1a2b", "0", "yes", "1480 bytes"],
                    ["", "0x1a2b", "185", "yes", "1480 bytes"],
                    ["", "0x1a2b", "370", "no", "1020 bytes"],
                ], { ...lab(3), "1,2": "is-act", "2,2": "is-act", "3,2": "is-act" }),
                note: "Fragmenting: three packets sharing one <strong>identification</strong> value, each carrying a byte <strong>offset</strong> (counted in 8-byte units - hence 185, not 1480), and the last one clearing the <em>more fragments</em> flag so the receiver knows where the datagram ends.",
            },
            {
                stage: draw([
                    [60, 78, 176, "frag 1", "n-done"],
                    [242, 78, 176, "frag 2", "n-out"],
                    [424, 78, 176, "frag 3", "n-done"],
                ], "one fragment lost = whole datagram lost") + table([
                    ["", "0x1a2b", "0", "yes", "arrived"],
                    ["", "0x1a2b", "185", "yes", "LOST"],
                    ["", "0x1a2b", "370", "no", "arrived"],
                ], { ...lab(3), "2,4": "is-act" }),
                note: "Why fragmentation is disliked: <strong>reassembly is all or nothing</strong>. Lose one fragment and the other two are discarded after a timer, so a 1% packet loss rate becomes a 3% datagram loss rate. Reassembly also happens only at the <em>final destination</em>, and it burns memory there.",
            },
            {
                stage: draw([[60, 90, 540, "4000 bytes   DF = 1", "n-out"]], "router drops it and reports back") + table([["ICMP", "type 3 code 4", "-", "-", "next-hop MTU = 1500"]], lab(1)),
                note: "So modern senders set the <strong>don't fragment</strong> bit. The router now drops the packet and returns ICMP <em>fragmentation needed</em>, helpfully naming the MTU it can handle. IPv6 removed router fragmentation entirely - this is the only mechanism there.",
            },
            {
                stage: draw([
                    [60, 78, 176, "1500", "n-done"],
                    [242, 78, 176, "1500", "n-done"],
                    [424, 78, 176, "1020", "n-done"],
                ], "sender re-segments at the transport layer") + table([["TCP", "MSS clamped", "-", "-", "1460-byte segments"]], lab(1)),
                note: "<strong>Path MTU discovery</strong>: the sender shrinks its segments and re-sends. TCP does this naturally because it can choose its own segment size - which is why TCP mostly avoids fragmentation altogether by negotiating an MSS during the handshake.",
            },
            {
                stage: draw([[60, 90, 540, "4000 bytes   DF = 1", "n-out"]], "ICMP blocked by a firewall - silence") + table([["", "no reply", "-", "-", "connection hangs"]], lab(1)),
                note: "And the classic failure: a firewall that blocks all ICMP. The packet is dropped, the notification never arrives, and the sender retries the same oversized packet forever. Symptom: <strong>the handshake succeeds and small requests work, but any large response hangs</strong> - an <em>MTU black hole</em>. Suspect it whenever a VPN or tunnel is involved, since each layer of encapsulation steals more bytes.",
            },
        ];
    },
};

/* ---- 15. Traceroute ---- */

VIZ["traceroute"] = {
    title: "Traceroute - mapping a path you cannot see",
    legend: [["lg-act", "probe reaches here"], ["lg-done", "already mapped"], ["lg-out", "TTL expired here"], ["lg-idle", "unknown"]],
    build() {
        const hops = (n, marks) =>
            dataGridHTML([["traceroute", "hop", "router", "rtt"], ...n.map((r) => [r[0] || "probe", ...r.slice(1)])], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
        const lab = (n) => { const m = { ...head }; for (let r = 1; r <= n; r++) m[`${r},0`] = "is-head"; return m; };
        const ROWS = [
            ["", "1", "R1  10.0.0.1", "0.9 ms"],
            ["", "2", "R2  62.115.4.1", "11 ms"],
            ["", "3", "R4  213.155.2.9", "84 ms"],
            ["", "4", "S   93.184.216.34", "86 ms"],
        ];

        return [
            {
                stage: netHTML({ A: "n-act" }, {}, "probe 1 - TTL = 1") + hops([["", "1", "?", "?"]], lab(1)),
                note: "Traceroute has no special protocol. It sends an ordinary packet with the <strong>TTL deliberately set to 1</strong> - engineered to die at the first hop.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-out" }, { "A-R1": "e-act" }, "TTL 1 -> 0 at R1") + hops([ROWS[0]], { ...lab(1), "1,2": "is-act", "1,3": "is-act" }),
                note: "R1 decrements TTL to zero, discards the packet, and - as the standard requires - sends back <strong>ICMP time exceeded</strong>. That reply reveals R1's address and the round-trip time to it.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R2: "n-out" }, { "A-R1": "e-done", "R1-R2": "e-act" }, "probe 2 - TTL = 2") + hops([ROWS[0], ROWS[1]], { ...lab(2), "2,2": "is-act", "2,3": "is-act" }),
                note: "Now TTL = 2. It survives R1, dies at R2, and R2 identifies itself the same way. <strong>Increment and repeat</strong> - that is the entire algorithm.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R2: "n-done", R4: "n-out" }, { "A-R1": "e-done", "R1-R2": "e-done", "R2-R4": "e-act" }, "probe 3 - TTL = 3") + hops([ROWS[0], ROWS[1], ROWS[2]], { ...lab(3), "3,2": "is-act", "3,3": "is-act" }),
                note: "Hop 3 shows the jump from 11 ms to 84 ms. That step is the long-haul link - probably a submarine cable. <strong>Look for the step, not the absolute numbers.</strong>",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R2: "n-done", R4: "n-done", S: "n-act" }, { "A-R1": "e-done", "R1-R2": "e-done", "R2-R4": "e-done", "R4-S": "e-act" }, "probe 4 - reaches the destination") + hops(ROWS, { ...lab(4), "4,2": "is-done", "4,3": "is-done" }),
                note: "The destination is different: it does not report <em>time exceeded</em> but <em>port unreachable</em> (or an echo reply), and traceroute stops. Four hops mapped without any cooperation from the network.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R2: "n-done", R3: "n-idle", R4: "n-done", S: "n-done" }, { "A-R1": "e-done", "R1-R2": "e-done", "R2-R4": "e-done", "R4-S": "e-done" }, "read the output carefully") + hops([ROWS[0], ROWS[1], ["", "3", "* * *", "no reply"], ROWS[3]], { ...lab(4), "3,2": "is-empty", "3,3": "is-empty" }),
                note: "Two things people misread. <code>* * *</code> does <strong>not</strong> mean the packet was lost - most routers simply rate-limit or suppress ICMP, and traffic passes straight through them. And a high RTT at one hop does not mean that hop is slow: it means <em>the router was slow to answer a low-priority ICMP</em>. Only a rise that <strong>persists to the end</strong> is real latency.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R2: "n-done", R3: "n-act", R4: "n-done", S: "n-done" }, { "A-R1": "e-done", "R1-R2": "e-done", "R1-R3": "e-act", "R3-R4": "e-act", "R4-S": "e-done" }, "different probe, different path") + hops([ROWS[0], ROWS[1], ["", "3", "R3 (ECMP sibling)", "83 ms"], ROWS[3]], { ...lab(4), "3,2": "is-act" }),
                note: "Finally, <strong>the path is not a single path</strong>. With ECMP, each probe may be hashed onto a different parallel link, so consecutive hops can belong to different routes. Use <code>mtr</code> for a continuous view and <code>traceroute -T</code> to follow the same port your application actually uses - firewalls often treat UDP probes differently from real traffic.",
            },
        ];
    },
};

/* ---- 16. DNS resolution ---- */

VIZ["dns-resolution"] = {
    title: "Resolving www.example.com from nothing",
    legend: [["lg-act", "question in flight"], ["lg-done", "answered"], ["lg-idle", "not consulted"]],
    build() {
        const W = 660;
        const H = 274;
        const draw = (st) => {
            let s = boxHTML(16, 116, 150, 46, "browser", st.b || "n-idle", "stub resolver");
            s += boxHTML(216, 116, 160, 46, "resolver", st.r || "n-idle", "8.8.8.8 - recursive");
            s += boxHTML(462, 18, 182, 40, "root  .", st.root || "n-idle", "13 anycast clusters");
            s += boxHTML(462, 118, 182, 40, "TLD  .com", st.tld || "n-idle", "Verisign");
            s += boxHTML(462, 216, 182, 40, "ns1.example.com", st.auth || "n-idle", "authoritative");
            s += arrowHTML(166, 139, 212, 139, st.e0 || "e-idle");
            s += arrowHTML(376, 128, 458, 44, st.e1 || "e-idle");
            s += arrowHTML(376, 139, 458, 138, st.e2 || "e-idle");
            s += arrowHTML(376, 150, 458, 232, st.e3 || "e-idle");
            return svgHTML(W, H, s);
        };
        const cache = (rows, marks) => dataGridHTML([["resolver cache", "name", "type", "answer", "TTL"], ...rows.map((r) => [r[0] || "entry", ...r.slice(1)])], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "0,4": "is-head" };
        const lab = (n) => { const m = { ...head }; for (let r = 1; r <= n; r++) m[`${r},0`] = "is-head"; return m; };

        return [
            {
                stage: draw({ b: "n-act" }) + cache([["", "cold", "-", "-", "-"]], lab(1)),
                note: "Nothing on the internet routes on names. Before a single packet can be sent, <code>www.example.com</code> must become an IP address - and the browser itself is not going to do the work.",
            },
            {
                stage: draw({ b: "n-done", e0: "e-act", r: "n-act" }) + cache([["", "cold", "-", "-", "-"]], lab(1)),
                note: "The <strong>stub resolver</strong> asks one question of one server and expects a complete answer. All the hard work is delegated to the <strong>recursive resolver</strong> - your ISP's, or 8.8.8.8, or 1.1.1.1. This is one UDP packet on port 53.",
            },
            {
                stage: draw({ r: "n-act", e1: "e-act", root: "n-act" }) + cache([["", "cold", "-", "-", "-"]], lab(1)),
                note: "The resolver starts at the <strong>root</strong>. The root does not know <code>www.example.com</code> and never will - it knows only who is responsible for <code>.com</code>. DNS is a <em>referral</em> system, not a directory.",
            },
            {
                stage: draw({ r: "n-act", root: "n-done", e1: "e-done", e2: "e-act", tld: "n-act" }) + cache([["", ".com", "NS", "a.gtld-servers.net", "172800"]], { ...lab(1), "1,3": "is-act" }),
                note: "Referral to the <code>.com</code> nameservers, cached for two days. The resolver asks again - and gets another referral, this time to the nameservers for <code>example.com</code> itself.",
            },
            {
                stage: draw({ r: "n-act", root: "n-done", tld: "n-done", e1: "e-done", e2: "e-done", e3: "e-act", auth: "n-act" }) + cache([["", ".com", "NS", "a.gtld-servers.net", "172800"], ["", "example.com", "NS", "ns1.example.com", "86400"]], { ...lab(2), "2,3": "is-act" }),
                note: "Third question, to the <strong>authoritative</strong> server - the only machine in the world that actually holds the record. Whoever controls this server controls the name.",
            },
            {
                stage: draw({ r: "n-done", auth: "n-done", e3: "e-done", e0: "e-act", b: "n-act" }) + cache([["", ".com", "NS", "a.gtld-servers.net", "172800"], ["", "example.com", "NS", "ns1.example.com", "86400"], ["", "www.example.com", "A", "93.184.216.34", "300"]], { ...lab(3), "3,3": "is-act", "3,4": "is-act" }),
                note: "<code>A 93.184.216.34</code>, TTL 300. Four queries, then the answer goes back to the browser. Only now does anything in the earlier animations - ARP, TCP, TLS - begin.",
            },
            {
                stage: draw({ b: "n-act", e0: "e-act", r: "n-done" }) + cache([["", "www.example.com", "A", "93.184.216.34", "241"]], { ...lab(1), "1,3": "is-done" }),
                note: "The next person to ask gets it from cache in <strong>under a millisecond</strong> - and there are caches at every level: the browser, the OS, the resolver. This is why DNS at internet scale works at all with so few authoritative servers.",
            },
            {
                stage: draw({ b: "n-act", e0: "e-act", r: "n-act" }) + cache([["", "www.example.com", "A", "93.184.216.34", "0  EXPIRED"]], { ...lab(1), "1,4": "is-empty" }),
                note: "<strong>TTL is a promise you cannot take back.</strong> Once handed out, a record lives in caches you do not control for its full TTL. That is why you lower TTL to 60 s <em>days before</em> a migration, not on the day.",
            },
            {
                stage: draw({ b: "n-done", r: "n-done", root: "n-done", tld: "n-done", auth: "n-done", e0: "e-done", e1: "e-done", e2: "e-done", e3: "e-done" }) + cache([
                    ["", "example.com", "A", "93.184.216.34", "300"],
                    ["", "example.com", "MX", "mail.example.com", "3600"],
                    ["", "www", "CNAME", "example.com", "300"],
                    ["", "example.com", "TXT", "v=spf1 ...", "3600"],
                ], lab(4)),
                note: "The record types you will actually meet: <strong>A</strong>/<strong>AAAA</strong> (address), <strong>CNAME</strong> (alias - and it cannot coexist with other records at the same name, which is why the apex of a domain needs ALIAS/ANAME instead), <strong>MX</strong> (mail), <strong>TXT</strong> (SPF, DKIM, domain verification), <strong>NS</strong> (delegation). And when something is broken, <code>dig +trace</code> replays exactly the walk you just watched.",
            },
        ];
    },
};

/* ---- 17. HTTP versions ---- */

VIZ["http-versions"] = {
    title: "Three requests, three generations of HTTP",
    legend: [["lg-act", "in flight"], ["lg-done", "delivered"], ["lg-out", "blocked / lost"], ["lg-idle", "queued"]],
    options: [
        { value: "h1", label: "Three requests over HTTP/1.1" },
        { value: "h2", label: "Three requests over HTTP/2" },
        { value: "h3", label: "Three requests over HTTP/3" },
    ],
    build(option) {
        const v = option || "h1";
        const W = 660;
        const H = 320;
        const lanes = (sub) => [
            { x: 130, label: "browser", sub },
            { x: 530, label: "server", sub: v === "h3" ? "QUIC over UDP" : "TCP" },
        ];
        const f = [];

        if (v === "h1") {
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [], [{ x: 330, y: 140, text: "3 files wanted:  index.html   style.css   app.js" }, { x: 330, y: 166, text: "rule: one request in flight per connection" }]),
                note: "The browser needs three files from one server and has one open connection. HTTP/1.1 messages are plain text with no labels on them, so the rule is: <strong>one request in flight per connection</strong>.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 0, to: 1, y: 110, text: "GET /index.html", state: "e-act" },
                ], [{ x: 330, y: 150, text: "requests 2 and 3 cannot start yet" }]),
                note: "The first request goes out. The other two sit in a queue in the browser, doing nothing.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 0, to: 1, y: 110, text: "GET /index.html", state: "e-done" },
                    { from: 1, to: 0, y: 160, text: "200 OK  (14 KB)", state: "e-act" },
                ], [{ x: 330, y: 200, text: "still waiting..." }]),
                note: "The response must complete before anything else can be asked for. Messages are delimited by <code>Content-Length</code> or chunked encoding - there is no framing that would let two responses interleave.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 0, to: 1, y: 110, text: "GET /index.html", state: "e-done" },
                    { from: 1, to: 0, y: 150, text: "200 OK  (14 KB)", state: "e-done" },
                    { from: 0, to: 1, y: 200, text: "GET /style.css", state: "e-act" },
                ], [{ x: 330, y: 240, text: "app.js is still in the queue" }]),
                note: "Only when the first response is finished does the second request go out. <code>/app.js</code> is still queued: it has already waited one full round trip, and it must wait for another.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 0, to: 1, y: 110, text: "GET /style.css", state: "e-done" },
                    { from: 1, to: 0, y: 150, text: "200 OK", state: "e-done" },
                    { from: 0, to: 1, y: 200, text: "GET /app.js", state: "e-act" },
                    { from: 1, to: 0, y: 240, text: "200 OK", state: "e-idle" },
                ], [{ x: 330, y: 282, text: "serialised: 3 round trips minimum" }]),
                note: "The third request finally leaves. Three assets = <strong>three round trips</strong>, one after the other, and a page with 80 assets is a disaster.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 0, to: 1, y: 110, text: "GET /index.html", state: "e-done" },
                    { from: 1, to: 0, y: 160, text: "200 OK  ---  server needs 2 s", state: "e-idle" },
                ], [{ x: 330, y: 204, text: "style.css and app.js are tiny, but they wait 2 s too" }]),
                note: "The failure case. If the first response is slow - say the server needs <code>2 s</code> to build it - everything queued behind it waits <code>2 s</code> as well, however small. This is <strong>head-of-line blocking at the HTTP layer</strong>.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("6 connections"), [
                    { from: 0, to: 1, y: 110, text: "GET /index.html   (conn 1)", state: "e-act" },
                    { from: 0, to: 1, y: 160, text: "GET /style.css    (conn 2)", state: "e-act" },
                    { from: 0, to: 1, y: 210, text: "GET /app.js       (conn 3)", state: "e-act" },
                ], [{ x: 330, y: 254, text: "6 handshakes, 6 congestion windows, 6 sets of buffers" }]),
                note: "The workaround browsers actually use: <strong>open six connections per host</strong>. It works, but every connection repeats the TCP and TLS handshake and starts its own slow start - and six flows compete with each other for the same bottleneck.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("6 connections"), [
                    { from: 0, to: 1, y: 130, text: "sharding: img1.cdn, img2.cdn ...", state: "e-done" },
                    { from: 0, to: 1, y: 190, text: "sprites, concatenated bundles, inlined CSS", state: "e-done" },
                ], [{ x: 330, y: 236, text: "every trick works around: one request at a time" }]),
                note: "<b>Conclusion.</b> HTTP/1.1 carries one request at a time per connection, so one slow response blocks everything behind it. Every HTTP/1.1 performance trick you have heard of - <strong>six connections, domain sharding, sprite sheets, giant bundles, inlining</strong> - exists to work around this one limitation. On HTTP/2 most of them are actively harmful.",
            });
        } else if (v === "h2") {
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [], [{ x: 330, y: 140, text: "3 files wanted:  index.html   style.css   app.js" }, { x: 330, y: 166, text: "every frame carries a stream ID:  1,  3,  5" }]),
                note: "Same three files, one connection. HTTP/2 replaces text with <strong>binary frames</strong>, and every frame is stamped with a <strong>stream ID</strong>, so both ends can tell which request a frame belongs to.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 0, to: 1, y: 104, text: "HEADERS  stream 1  GET /index.html", state: "e-act" },
                    { from: 0, to: 1, y: 144, text: "HEADERS  stream 3  GET /style.css", state: "e-act" },
                    { from: 0, to: 1, y: 184, text: "HEADERS  stream 5  GET /app.js", state: "e-act" },
                ], [{ x: 330, y: 226, text: "nothing waits in a queue" }]),
                note: "All three requests leave immediately on <em>one</em> connection - this is <strong>multiplexing</strong>. Stream <code>1</code> is the page, <code>3</code> the CSS, <code>5</code> the script.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 1, to: 0, y: 104, text: "DATA  stream 3  (style.css, complete)", state: "e-act" },
                    { from: 1, to: 0, y: 144, text: "DATA  stream 1  (index.html, part 1)", state: "e-act" },
                ], [{ x: 330, y: 186, text: "the small file did not wait for the big one" }]),
                note: "The server answers in whatever order it is ready. The small CSS on stream <code>3</code> comes back first, complete, while the big page on stream <code>1</code> has only started.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 1, to: 0, y: 104, text: "DATA  stream 3", state: "e-done" },
                    { from: 1, to: 0, y: 144, text: "DATA  stream 1", state: "e-done" },
                    { from: 1, to: 0, y: 184, text: "DATA  stream 5", state: "e-done" },
                    { from: 1, to: 0, y: 224, text: "DATA  stream 1", state: "e-act" },
                ], [{ x: 330, y: 266, text: "frames of different streams are interleaved" }]),
                note: "Responses come back <strong>interleaved</strong>: stream <code>3</code>, a piece of <code>1</code>, stream <code>5</code>, another piece of <code>1</code>. A slow API call no longer blocks a small file behind it, and the browser can signal priorities.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 0, to: 1, y: 120, text: "HEADERS  (HPACK compressed)", state: "e-done" },
                    { from: 0, to: 1, y: 180, text: "~30 bytes instead of ~800", state: "e-done" },
                ]),
                note: "Headers are compressed with <strong>HPACK</strong>, which keeps a shared table of previously sent header fields. Repeated cookies and user-agent strings stop being resent on every request - a huge win on mobile uplinks.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 TCP connection"), [
                    { from: 1, to: 0, y: 110, text: "DATA stream 1  ---  packet lost", state: "e-idle" },
                    { from: 1, to: 0, y: 160, text: "DATA stream 3  (arrived, but held)", state: "e-done" },
                    { from: 1, to: 0, y: 210, text: "DATA stream 5  (arrived, but held)", state: "e-done" },
                ], [{ x: 330, y: 254, text: "TCP holds ALL streams until the gap is repaired" }]),
                note: "But one problem survived. All streams share <strong>one TCP connection</strong>, and TCP delivers bytes strictly in order. One lost packet stalls <em>every</em> stream, even the ones whose data already arrived.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 TCP connection"), [
                    { from: 1, to: 0, y: 120, text: "retransmit: DATA stream 1", state: "e-act" },
                ], [{ x: 330, y: 166, text: "about 1 round trip later the gap is filled" }, { x: 330, y: 192, text: "only now does TCP hand over streams 1, 3 and 5" }]),
                note: "TCP resends the lost packet. Only when it arrives does the kernel release the bytes of streams <code>1</code>, <code>3</code> and <code>5</code> to the browser - all three paid for a loss that touched one of them.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 TCP connection"), [
                    { from: 0, to: 1, y: 130, text: "1 connection, 3 streams side by side", state: "e-done" },
                    { from: 1, to: 0, y: 190, text: "1 lost packet = all 3 streams wait", state: "e-idle" },
                ], [{ x: 330, y: 236, text: "blocking left HTTP and moved down into TCP" }]),
                note: "<b>Conclusion.</b> HTTP/2 removes blocking at the HTTP layer: binary frames with stream IDs let many requests share one connection, and HPACK shrinks the headers. But all streams still ride one ordered TCP byte stream, so <strong>head-of-line blocking moved from HTTP down into TCP</strong>. On a lossy mobile link, HTTP/2 can be slower than six HTTP/1.1 connections.",
            });
        } else {
            f.push({
                stage: seqHTML(W, H, lanes("QUIC"), [], [{ x: 330, y: 140, text: "QUIC = a reliable, encrypted transport built on UDP" }, { x: 330, y: 166, text: "it runs in user space, inside the browser and the server" }]),
                note: "HTTP/3 keeps the streams of HTTP/2 but swaps what is underneath: instead of TCP it runs over <strong>QUIC</strong>, a reliable, encrypted transport built on top of UDP, in user space, inside the browser and the server.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("QUIC"), [
                    { from: 0, to: 1, y: 110, text: "Initial: QUIC + TLS 1.3 together", state: "e-act" },
                    { from: 1, to: 0, y: 160, text: "handshake complete", state: "e-act" },
                    { from: 0, to: 1, y: 210, text: "GET /index.html", state: "e-act" },
                ], [{ x: 330, y: 254, text: "1 RTT to first byte - or 0 RTT on a repeat visit" }]),
                note: "Transport setup and TLS are merged into <strong>one</strong> round trip instead of two or three. On a repeat visit the browser can even send the request with the very first packet.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("QUIC"), [
                    { from: 0, to: 1, y: 110, text: "stream 0  GET /index.html", state: "e-act" },
                    { from: 0, to: 1, y: 160, text: "stream 4  GET /style.css", state: "e-act" },
                    { from: 0, to: 1, y: 210, text: "stream 8  GET /app.js", state: "e-act" },
                ], [{ x: 330, y: 254, text: "each request gets its own QUIC stream" }]),
                note: "All three requests go out at once, each on its own QUIC stream (QUIC numbers them <code>0</code>, <code>4</code>, <code>8</code>). So far this looks just like HTTP/2 multiplexing.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("QUIC"), [
                    { from: 1, to: 0, y: 110, text: "stream 0  ---  packet lost", state: "e-idle" },
                    { from: 1, to: 0, y: 160, text: "stream 4  delivered", state: "e-done" },
                    { from: 1, to: 0, y: 210, text: "stream 8  delivered", state: "e-done" },
                ], [{ x: 330, y: 254, text: "only stream 0 waits for the retransmission" }]),
                note: "The headline fix: QUIC tracks loss and ordering <strong>per stream</strong>. A lost packet stalls only the stream it belonged to; the others are delivered to the application immediately.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("QUIC"), [
                    { from: 1, to: 0, y: 120, text: "retransmit: stream 0 data", state: "e-act" },
                ], [{ x: 330, y: 166, text: "style.css and app.js are already in use by the page" }, { x: 330, y: 192, text: "index.html alone paid for the loss" }]),
                note: "QUIC resends the missing data for stream <code>0</code> and only that stream had to wait. Compare with HTTP/2, where the same loss froze all three. Head-of-line blocking is genuinely gone.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("connection ID 0x9f2a"), [
                    { from: 0, to: 1, y: 120, text: "Wi-Fi:  10.0.0.7:51514", state: "e-done" },
                    { from: 0, to: 1, y: 190, text: "LTE:    100.64.3.9:44120  - same connection", state: "e-act" },
                ], [{ x: 330, y: 240, text: "identified by connection ID, not by the four-tuple" }]),
                note: "<strong>Connection migration.</strong> A QUIC connection is identified by a connection ID carried in each packet, not by IP and port - so walking out of Wi-Fi range does not kill the download. TCP could never do this.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("QUIC"), [
                    { from: 0, to: 1, y: 130, text: "everything encrypted, including most of the header", state: "e-done" },
                    { from: 1, to: 0, y: 190, text: "middleboxes cannot inspect or 'optimise' it", state: "e-done" },
                ], [{ x: 330, y: 236, text: "some networks block or throttle UDP" }]),
                note: "The costs are real: UDP is sometimes blocked or throttled, per-packet CPU is higher than kernel TCP, and network operators lose the visibility they used to have.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("tries HTTP/3 next time"), [
                    { from: 1, to: 0, y: 120, text: "Alt-Svc: h3=\":443\"   (sent over HTTP/2)", state: "e-done" },
                    { from: 0, to: 1, y: 180, text: "next visit: HTTP/3 over UDP port 443", state: "e-act" },
                ], [{ x: 330, y: 226, text: "UDP blocked?  fall back to HTTP/2 over TCP" }]),
                note: "<b>Conclusion.</b> HTTP/3 moves the streams onto QUIC, which tracks loss per stream, merges the transport and TLS handshakes into one round trip, and survives a change of network. Because UDP does not work everywhere, the deployment strategy in practice is: <strong>advertise HTTP/3 via <code>Alt-Svc</code> and let clients fall back</strong> to HTTP/2.",
            });
        }
        return f;
    },
};

/* ---- 18. TLS ---- */

VIZ["tls-handshake"] = {
    title: "TLS 1.3 - what happens before the first byte of HTTP",
    legend: [["lg-act", "this step"], ["lg-done", "completed"], ["lg-idle", "not yet"]],
    build() {
        const W = 660;
        const H = 330;
        const lanes = (c, s) => [
            { x: 130, label: "client", sub: c },
            { x: 530, label: "server", sub: s },
        ];
        const M = [
            { from: 0, to: 1, y: 112, text: "ClientHello + key share" },
            { from: 1, to: 0, y: 164, text: "ServerHello + key share" },
            { from: 1, to: 0, y: 210, text: "Certificate + signature  (encrypted)" },
            { from: 0, to: 1, y: 258, text: "Finished" },
            { from: 0, to: 1, y: 304, text: "GET /  (encrypted)" },
        ];
        const upTo = (n) => M.slice(0, n).map((m, i) => ({ ...m, state: i === n - 1 ? "e-act" : "e-done" }));

        return [
            {
                stage: seqHTML(W, H, lanes("TCP established", "TCP established"), []),
                note: "TCP is connected, but everything so far is plain text on the wire. TLS provides three separate things - <strong>confidentiality</strong>, <strong>integrity</strong>, and <strong>identity</strong> - and the third is the one people forget.",
            },
            {
                stage: seqHTML(W, H, lanes("sends a key share", ""), upTo(1)),
                note: "<strong>ClientHello</strong>: supported versions and cipher suites, the SNI (which hostname it wants - sent in the clear, which is how one IP can host many sites), and a <strong>Diffie-Hellman key share</strong>. TLS 1.3 guesses the algorithm and sends the key material immediately to save a round trip.",
            },
            {
                stage: seqHTML(W, H, lanes("", "picks the cipher"), upTo(2)),
                note: "<strong>ServerHello</strong> returns the server's own key share. Both sides now independently compute the same shared secret. Crucially the secret <em>itself</em> never crosses the wire, and it is thrown away afterwards - that is <strong>forward secrecy</strong>: recording the traffic today and stealing the private key tomorrow does not decrypt it.",
            },
            {
                stage: seqHTML(W, H, lanes("verifies the chain", "proves identity"), upTo(3)),
                note: "The <strong>certificate</strong> arrives - already encrypted, in TLS 1.3. The client checks that the name matches, the dates are valid, the chain reaches a trusted root, and that the server has signed the handshake with the matching private key. <strong>Encryption without this step is worthless</strong> - you would have a private conversation with an attacker.",
            },
            {
                stage: seqHTML(W, H, lanes("Finished", "Finished"), upTo(4)),
                note: "<strong>Finished</strong> is a MAC over the entire transcript. If anyone tampered with a single byte of the handshake - stripping a cipher, downgrading a version - the two transcripts differ and the connection dies here.",
            },
            {
                stage: seqHTML(W, H, lanes("ESTABLISHED + encrypted", "ESTABLISHED + encrypted"), upTo(5), [{ x: 330, y: 88, text: "1 RTT of TLS on top of 1 RTT of TCP" }]),
                note: "Only now does HTTP begin. Budget: <strong>TLS 1.3 costs one round trip</strong> (TLS 1.2 cost two). On a 100 ms path that is the difference between 200 ms and 300 ms before the first request is even seen.",
            },
            {
                stage: seqHTML(W, H, lanes("resumption ticket", "accepts early data"), [
                    { from: 0, to: 1, y: 130, text: "ClientHello + PSK + GET /  (0-RTT)", state: "e-act" },
                    { from: 1, to: 0, y: 200, text: "200 OK", state: "e-act" },
                ]),
                note: "<strong>Session resumption</strong> uses a ticket from a previous visit to skip straight to data - <strong>0-RTT</strong>. The catch is that early data is <em>replayable</em> by an attacker, so it must only be used for idempotent requests. Never for a POST.",
            },
            {
                stage: seqHTML(W, H, lanes("mutual TLS", "verifies client cert"), [
                    { from: 1, to: 0, y: 120, text: "CertificateRequest", state: "e-done" },
                    { from: 0, to: 1, y: 180, text: "client Certificate + signature", state: "e-act" },
                    { from: 1, to: 0, y: 240, text: "Finished", state: "e-done" },
                ]),
                note: "Two extras worth knowing. <strong>mTLS</strong> makes the client prove identity too - the basis of service-to-service auth in a service mesh. And <strong>TLS termination</strong> at a load balancer means the traffic behind it is plaintext unless you re-encrypt: a padlock in the browser says nothing about your internal network.",
            },
        ];
    },
};

/* ---- 19. Load balancing ---- */

VIZ["load-balancing"] = {
    title: "Spreading requests across backends",
    legend: [["lg-act", "chosen backend"], ["lg-done", "healthy"], ["lg-out", "failing health checks"], ["lg-idle", "idle"]],
    options: [
        { value: "rr", label: "Balancing by round robin" },
        { value: "least", label: "Balancing by least connections" },
        { value: "hash", label: "Balancing by consistent hash" },
    ],
    build(option) {
        const mode = option || "rr";
        const W = 660;
        const H = 290;
        const draw = (pick, loads, down, reqLabel, caption) => {
            const picked = [].concat(pick);
            let s = boxHTML(16, 118, 140, 46, "clients", "n-done", reqLabel);
            s += boxHTML(232, 118, 150, 46, "load balancer", "n-act", mode === "rr" ? "round robin" : mode === "least" ? "least connections" : "hash(client ip)");
            const ys = [26, 118, 210];
            ["backend 1", "backend 2", "backend 3"].forEach((b, i) => {
                const st = down === i ? "n-out" : picked.includes(i) ? "n-act" : "n-done";
                s += boxHTML(462, ys[i], 182, 46, b, st, down === i ? "health check failed" : `${loads[i]} active connections`);
                s += pathHTML(`M382 141 H422 V${ys[i] + 23} H462`, down === i ? "e-idle" : picked.includes(i) ? "e-act" : "e-done");
            });
            s += arrowHTML(156, 141, 228, 141, "e-act");
            if (caption) s += capHTML(220, 22, caption);
            return svgHTML(W, H, s);
        };
        const f = [];
        const step = (pick, loads, down, reqLabel, caption, note) => f.push({ stage: draw(pick, loads, down, reqLabel, caption), note });

        if (mode === "rr") {
            step(-1, [0, 0, 0], -1, "waiting", "counter = 0", "<strong>Round robin</strong>: the load balancer keeps one counter and hands each new request to the next backend in turn. It needs to know nothing about how busy a backend is.");
            step(0, [1, 0, 0], -1, "request 1", "counter 0 picks backend 1", "Request 1 goes to <code>backend 1</code> and the counter moves on.");
            step(1, [1, 1, 0], -1, "request 2", "counter 1 picks backend 2", "Request 2 goes to <code>backend 2</code>. No lookups and no measuring, so there is very little that can go wrong.");
            step(2, [1, 1, 1], -1, "request 3", "counter 2 picks backend 3", "Request 3 goes to <code>backend 3</code>. Each backend now has <code>1</code> request: perfectly even <em>by count</em>.");
            step(0, [2, 1, 1], -1, "request 4", "counter wraps back to backend 1", "The counter wraps, so request 4 goes to <code>backend 1</code> again. When every request costs about the same, this is all you need.");
            step(0, [4, 0, 1], -1, "mixed costs", "slow requests pile up on backend 1", "The flaw: <strong>even by count is not even by load</strong>. Suppose <code>backend 1</code> keeps getting the slow report exports. It holds <code>4</code> requests while <code>backend 2</code> has <code>0</code>, and it still gets every third new one.");
            step(-1, [4, 1, 0], 2, "health check", "backend 3 is removed from the pool", "<code>backend 3</code> fails its <strong>health check</strong> and is taken out of the pool. A good check calls a real endpoint, not just an open port.");
            step([0, 1], [5, 2, 0], 2, "new requests", "only backends 1 and 2 take turns", "New requests now alternate between the two survivors. Clients keep getting answers without knowing that a backend is gone.");
            step([0, 1], [6, 3, 0], 2, "same traffic", "each survivor: 1/3 of traffic becomes 1/2", "But size for it: each survivor now takes <code>1/2</code> of the traffic instead of <code>1/3</code>, which is <strong>50% more load</strong>. A pool running at <code>70%</code> would need <code>105%</code> and fall over.");
            step(-1, [1, 1, 1], -1, "steady state", "backend 3 healthy again", "<b>Conclusion.</b> Round robin is the right default when requests cost about the same. It is blind to slow requests, and health checks plus spare capacity are what keep you up when a backend dies.");
        } else if (mode === "least") {
            step(-1, [0, 0, 0], -1, "waiting", "rule: send to the smallest count", "<strong>Least connections</strong>: the load balancer counts how many requests each backend is handling right now and sends the next one to the smallest number. Ties go to the first.");
            step(0, [1, 0, 0], -1, "request 1", "counts 0,0,0: a tie, pick backend 1", "All three are at <code>0</code>, so request 1 goes to <code>backend 1</code>. It turns out to be a slow one.");
            step(1, [1, 1, 0], -1, "request 2", "counts 1,0,0: pick backend 2", "<code>backend 2</code> and <code>backend 3</code> are tied at <code>0</code>, so request 2 goes to <code>backend 2</code>.");
            step(2, [1, 1, 1], -1, "request 3", "counts 1,1,0: pick backend 3", "<code>backend 3</code> has the smallest count, so it gets request 3.");
            step(-1, [1, 0, 0], -1, "replies sent", "requests 2 and 3 finish, 1 is still running", "Requests 2 and 3 were quick and their counts drop back to <code>0</code>. Request 1 is still running, so <code>backend 1</code> stays at <code>1</code>.");
            step(1, [1, 1, 0], -1, "request 4", "counts 1,0,0: pick backend 2", "Request 4 skips the busy <code>backend 1</code> and goes to <code>backend 2</code>.");
            step(2, [1, 1, 1], -1, "request 5", "counts 1,1,0: pick backend 3", "Request 5 goes to <code>backend 3</code>. A strict round robin would by now have given <code>backend 1</code> a second request on top of its slow one. The count is a live measure of how busy a backend is.");
            step(-1, [6, 5, 0], -1, "busy period", "backend 3 restarts with 0 connections", "A catch: <code>backend 3</code> restarts during a busy period. It comes back with <code>0</code> connections while the others hold <code>6</code> and <code>5</code>, and its caches are cold.");
            step(2, [6, 5, 5], -1, "next 5 requests", "all 5 go to the cold backend 3", "Because it has the smallest count, <code>backend 3</code> gets the next <code>5</code> requests in a row, just when it is slowest. <strong>Slow-start</strong> in the load balancer raises its share gradually instead.");
            step(-1, [2, 2, 2], -1, "steady state", "counts even out again", "<b>Conclusion.</b> Use least connections when request cost varies a lot (APIs, uploads, database queries), so slow backends stop attracting work. Turn on slow-start so a fresh backend is not flooded.");
        } else {
            step(-1, [0, 0, 0], -1, "waiting", "ring 0-99: backend 1 at 20, 2 at 50, 3 at 80", "<strong>Consistent hashing</strong>: backends and keys are placed on a circle numbered <code>0-99</code> here. Each key goes to the <strong>next backend clockwise</strong>. The key can be a client IP, a cookie or a cache key.");
            step(1, [0, 1, 0], -1, "1.2.3.4", "hash 35: next point is 50 (backend 2)", "Client <code>1.2.3.4</code> hashes to <code>35</code>. The next backend clockwise is <code>backend 2</code> at <code>50</code>.");
            step(1, [0, 2, 0], -1, "1.2.3.4 again", "hash is 35 again: backend 2 again", "The same key gives the same hash, so it reaches the <em>same</em> backend and finds its session or cache there. This is <strong>session affinity</strong>.");
            step(2, [0, 2, 1], -1, "5.6.7.8", "hash 64: next point is 80 (backend 3)", "Client <code>5.6.7.8</code> hashes to <code>64</code> and lands on <code>backend 3</code>.");
            step(0, [2, 2, 1], -1, "two more clients", "hashes 93 and 14: both reach 20 (backend 1)", "Hash <code>93</code> is past the last point, so it wraps around to <code>backend 1</code> at <code>20</code>. Hash <code>14</code> goes there too. One heavy client or one big NAT could still overload a single backend.");
            step(-1, [2, 0, 1], 1, "backend 2 dies", "point 50 is removed from the ring", "<code>backend 2</code> fails and its point leaves the ring. The points for <code>backend 1</code> and <code>backend 3</code> do not move.");
            step(2, [2, 0, 3], 1, "1.2.3.4", "hash 35: next point is now 80 (backend 3)", "Only the key that lived on <code>backend 2</code> moves: hash <code>35</code> now reaches <code>backend 3</code>. The other <code>3</code> keys stay put, so their caches still work.");
            step([0, 2], [2, 0, 3], 1, "naive hash % n", "% 3 becomes % 2: hashes 64, 93, 14 move", "Compare with <code>hash % n</code>: going from <code>3</code> to <code>2</code> backends moves <code>3</code> of our <code>4</code> keys, including two that were not on the dead one. Across a cache fleet that means a flood of misses.");
            step([0, 2], [3, 0, 2], 1, "virtual nodes", "many ring points per backend", "With one point each, all of the dead backend's keys fall on one neighbour. Giving every backend <strong>many points</strong> on the ring spreads them over all the survivors.");
            step(-1, [3, 0, 2], 1, "steady state", "only the lost backend's keys moved", "<b>Conclusion.</b> Consistent hashing keeps a key on the same backend and moves only a small share when the pool changes. The price: pinned users make drains and deploys harder, so prefer stateless backends with sessions in Redis.");
        }
        return f;
    },
};

/* ---- 20. CDN ---- */

VIZ["cdn"] = {
    title: "Why a CDN is mostly about distance",
    legend: [["lg-act", "serving this request"], ["lg-done", "cached / warm"], ["lg-out", "cache miss"], ["lg-idle", "idle"]],
    build() {
        const W = 660;
        const H = 280;
        const draw = (st, caption) => {
            let s = boxHTML(16, 40, 140, 44, "user in Sydney", st.u1 || "n-idle");
            s += boxHTML(16, 180, 140, 44, "user in Berlin", st.u2 || "n-idle");
            s += boxHTML(224, 40, 160, 44, "edge  Sydney", st.e1 || "n-idle", "2 ms away");
            s += boxHTML(224, 180, 160, 44, "edge  Frankfurt", st.e2 || "n-idle", "5 ms away");
            s += boxHTML(462, 110, 176, 46, "origin  Virginia", st.o || "n-idle", "200 ms from Sydney");
            s += arrowHTML(156, 62, 220, 62, st.a1 || "e-idle");
            s += arrowHTML(156, 202, 220, 202, st.a2 || "e-idle");
            s += pathHTML("M384 62 H424 V128 H462", st.b1 || "e-idle");
            s += pathHTML("M384 202 H424 V140 H462", st.b2 || "e-idle");
            if (caption) s += capHTML(330, 264, caption);
            return svgHTML(W, H, s);
        };

        return [
            {
                stage: draw({ u1: "n-act", o: "n-idle" }, "without a CDN: 200 ms each way"),
                note: "Light in fibre travels about 200 km per millisecond, and real paths are far from straight. Sydney to Virginia is roughly <strong>200 ms round trip</strong> - a hard physical floor no amount of server tuning can beat.",
            },
            {
                stage: draw({ u1: "n-act", a1: "e-act", e1: "n-out" }, "first request: cache MISS"),
                note: "With a CDN, DNS or anycast routes the user to the <strong>nearest edge</strong> - 2 ms away. The edge has never seen this object, so it is a <strong>miss</strong>.",
            },
            {
                stage: draw({ u1: "n-done", a1: "e-done", e1: "n-act", b1: "e-act", o: "n-act" }, "edge fetches once from origin"),
                note: "The edge fetches from origin over an already-warm, long-lived, tuned connection. The user pays the long trip <em>this once</em>.",
            },
            {
                stage: draw({ u1: "n-act", a1: "e-act", e1: "n-done", o: "n-done" }, "cached at the edge for its TTL"),
                note: "The response is stored according to <code>Cache-Control: public, max-age=31536000</code>. Now the object lives 2 ms from the user.",
            },
            {
                stage: draw({ u2: "n-act", a2: "e-act", e2: "n-out", b2: "e-act", o: "n-done" }, "Berlin: separate edge, separate cache"),
                note: "A user in Berlin hits a <em>different</em> edge with its own cache, so the first request there misses too. A CDN is many independent caches, not one - which is why cache hit ratio matters far more than raw edge count.",
            },
            {
                stage: draw({ u1: "n-act", u2: "n-act", a1: "e-act", a2: "e-act", e1: "n-done", e2: "n-done", o: "n-idle" }, "steady state: origin sees almost nothing"),
                note: "In steady state the origin serves a trickle. Two wins at once: <strong>latency</strong> collapses because TCP and TLS handshakes now terminate metres away, and <strong>origin load</strong> collapses because a 95% hit ratio means 20x fewer requests reach it.",
            },
            {
                stage: draw({ u1: "n-act", a1: "e-act", e1: "n-out", b1: "e-act", o: "n-act" }, "invalidation: the hard part"),
                note: "The hard problem is <strong>invalidation</strong>. A purge must reach every edge, and until it does some users see stale content. The standard escape is <strong>content hashing in the filename</strong> - <code>app.9f2a1c.js</code> - so a new deploy is a new URL and old objects can be cached forever without ever needing a purge.",
            },
            {
                stage: draw({ u1: "n-done", u2: "n-done", e1: "n-done", e2: "n-done", o: "n-done", a1: "e-done", a2: "e-done" }, "dynamic content benefits too"),
                note: "Even uncacheable, personalised responses gain: the client's TCP and TLS handshakes complete at the nearby edge, and the edge-to-origin leg reuses a persistent connection. <strong>You save the round trips, not the bytes</strong> - often the larger half of page load time.",
            },
        ];
    },
};

/* ---- 21. BGP ---- */

VIZ["bgp"] = {
    title: "BGP - how the internet learns where a prefix lives",
    legend: [["lg-act", "announcing now"], ["lg-done", "route installed"], ["lg-out", "route withdrawn"], ["lg-idle", "no route yet"]],
    build() {
        const W = 660;
        const H = 260;
        const AS = [
            { x: 74, y: 130, label: "AS 64500", sub: "your ISP" },
            { x: 250, y: 60, label: "AS 3356", sub: "transit" },
            { x: 250, y: 200, label: "AS 1299", sub: "transit" },
            { x: 430, y: 130, label: "AS 2914", sub: "transit" },
            { x: 590, y: 130, label: "AS 15133", sub: "holds 93.184.216.0/24" },
        ];
        const E = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
        const draw = (st, es, caption) => {
            let s = "";
            E.forEach(([a, b], i) => {
                s += edgeHTML(AS[a].x, AS[a].y, AS[b].x, AS[b].y, es[i] || "e-idle");
            });
            AS.forEach((n, i) => {
                s += nodeHTML(n.x, n.y, n.label, st[i] || "n-idle", 34, n.sub);
            });
            if (caption) s += capHTML(330, 22, caption);
            return svgHTML(W, H, s);
        };
        const table = (rows, marks) => dataGridHTML([["AS 64500 best path", "prefix", "AS path", "chosen"], ...rows.map((r) => [r[0] || "route", ...r.slice(1)])], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
        const lab = (n) => { const m = { ...head }; for (let r = 1; r <= n; r++) m[`${r},0`] = "is-head"; return m; };

        return [
            {
                stage: draw({ 4: "n-act" }, {}, "AS 15133 announces its own prefix") + table([["", "-", "-", "-"]], lab(1)),
                note: "The internet is about 75,000 <strong>autonomous systems</strong> - independently run networks. Routing between them is not a shortest-path calculation; it is an <strong>announcement</strong>: \"I can reach <code>93.184.216.0/24</code>\".",
            },
            {
                stage: draw({ 4: "n-done", 3: "n-act" }, { 4: "e-act" }, "path: 15133") + table([["", "-", "-", "-"]], lab(1)),
                note: "AS 2914 receives it, and before passing it on it <strong>prepends its own AS number</strong>. The route now carries the list of networks it has traversed.",
            },
            {
                stage: draw({ 4: "n-done", 3: "n-done", 1: "n-act", 2: "n-act" }, { 4: "e-done", 2: "e-act", 3: "e-act" }, "path: 2914 15133") + table([["", "-", "-", "-"]], lab(1)),
                note: "Both transit providers learn it and propagate it further. That accumulating <strong>AS path</strong> is also the loop-prevention mechanism: an AS that sees its own number in the path discards the route immediately.",
            },
            {
                stage: draw({ 4: "n-done", 3: "n-done", 1: "n-done", 2: "n-done", 0: "n-act" }, { 4: "e-done", 2: "e-done", 3: "e-done", 0: "e-act", 1: "e-act" }, "two candidate paths arrive") + table([
                    ["", "93.184.216.0/24", "3356 2914 15133", "?"],
                    ["", "93.184.216.0/24", "1299 2914 15133", "?"],
                ], lab(2)),
                note: "Your ISP now has <strong>two</strong> ways to reach the prefix. It must pick one - and the choice is not about speed.",
            },
            {
                stage: draw({ 4: "n-done", 3: "n-done", 1: "n-act", 2: "n-idle", 0: "n-done" }, { 4: "e-done", 2: "e-done", 0: "e-done", 1: "e-idle", 3: "e-done" }, "best path installed via AS 3356") + table([
                    ["", "93.184.216.0/24", "3356 2914 15133", "yes"],
                    ["", "93.184.216.0/24", "1299 2914 15133", "backup"],
                ], { ...lab(2), "1,2": "is-act", "1,3": "is-act" }),
                note: "Selection order in practice: <strong>local preference</strong> first (a business decision - prefer the cheaper transit), then <strong>shortest AS path</strong>, then a chain of tie-breakers. <strong>BGP optimises for money and policy, not latency</strong> - which is why a packet from London to Paris can go via New York.",
            },
            {
                stage: draw({ 4: "n-done", 3: "n-done", 1: "n-out", 2: "n-act", 0: "n-act" }, { 4: "e-done", 2: "e-done", 0: "e-idle", 1: "e-act", 3: "e-done" }, "AS 3356 link fails - route withdrawn") + table([
                    ["", "93.184.216.0/24", "3356 2914 15133", "withdrawn"],
                    ["", "93.184.216.0/24", "1299 2914 15133", "yes"],
                ], { ...lab(2), "2,3": "is-act" }),
                note: "When the link fails, a <strong>withdrawal</strong> propagates and the backup path takes over. Convergence is measured in <em>tens of seconds to minutes</em>, not milliseconds - the internet heals slowly and visibly.",
            },
            {
                stage: draw({ 4: "n-out", 3: "n-out", 1: "n-out", 2: "n-out", 0: "n-out" }, { 0: "e-act", 1: "e-act", 2: "e-act", 3: "e-act", 4: "e-act" }, "a wrong announcement is believed") + table([
                    ["", "93.184.216.0/25", "64999", "MORE SPECIFIC - wins"],
                ], { ...lab(1), "1,2": "is-act" }),
                note: "The uncomfortable part: <strong>BGP is built on trust</strong>. Announce a more specific prefix than the real owner and, thanks to longest-prefix match, the internet sends you their traffic. That is a BGP hijack - and it has taken large services offline more than once. RPKI signing is the fix, and it is still only partially deployed.",
            },
        ];
    },
};

/* ---- 22. The whole journey ---- */

VIZ["packet-journey"] = {
    title: "Typing a URL - the whole stack in one timeline",
    legend: [["lg-act", "happening now"], ["lg-done", "finished"], ["lg-idle", "not started"]],
    build() {
        const W = 660;
        const H = 300;
        const STEPS = [
            ["DNS lookup", 40, "cache miss - 4 queries"],
            ["ARP for the gateway", 10, "first packet only"],
            ["TCP handshake", 80, "1 RTT"],
            ["TLS 1.3 handshake", 80, "1 RTT"],
            ["HTTP request sent", 40, "half an RTT"],
            ["server thinks", 60, "app + database"],
            ["response transfers", 90, "slow start limits it"],
            ["render + subresources", 120, "more connections, more RTTs"],
        ];
        const total = STEPS.reduce((a, s) => a + s[1], 0);
        const draw = (act) => {
            let s = capHTML(20, 24, "time ->", "start");
            let x = 20;
            STEPS.forEach((st, i) => {
                const w = Math.round((st[1] / total) * 600);
                const cls = i < act ? "n-done" : i === act ? "n-act" : "n-idle";
                s += `<rect x="${x}" y="36" width="${w - 3}" height="30" rx="5" class="${cls}" stroke-width="2"/>`;
                x += w;
            });
            if (act >= 0) {
                s += boxHTML(120, 110, 420, 48, STEPS[act][0], "n-act", STEPS[act][2]);
                s += capHTML(330, 200, `${STEPS[act][1]} ms of the ${total} ms budget`);
                s += capHTML(330, 226, `elapsed: ${STEPS.slice(0, act + 1).reduce((a, st) => a + st[1], 0)} ms`);
            }
            return svgHTML(W, H, s);
        };
        const NOTES = [
            "<strong>DNS.</strong> Before anything else, the name must become an address - possibly four queries up the delegation chain. On a cache hit this is free; on a miss it can be 100 ms, and it happens before a single byte of your site is requested.",
            "<strong>ARP.</strong> The IP address is outside our subnet, so the packet must go to the default gateway - and the machine needs the gateway's MAC address. One broadcast, one reply, then cached for minutes.",
            "<strong>TCP.</strong> SYN, SYN-ACK, ACK. A full round trip spent purely on agreeing that a connection exists. Every extra host you connect to pays this again.",
            "<strong>TLS.</strong> One more round trip to agree keys and verify the certificate. This is where 0-RTT resumption and connection reuse earn their keep.",
            "<strong>HTTP.</strong> Finally the request goes out - a few hundred bytes, after roughly 200 ms of pure setup. This is why <em>latency, not bandwidth, dominates</em> small requests.",
            "<strong>Server time.</strong> The only part your application code controls, and usually the only part anyone measures. Notice how small a share of the total it is.",
            "<strong>Transfer.</strong> The response cannot use the full pipe immediately - <strong>slow start</strong> means the first ~14 KB goes out in one round trip, the next ~28 KB in the second. Keeping the critical response under 14 KB is a real optimisation.",
            "<strong>Render.</strong> Parsing HTML uncovers CSS, JS and images - and each new host repeats DNS, TCP and TLS. This is why HTTP/2 multiplexing, connection reuse and a CDN change page load far more than making the server 20% faster.",
        ];
        return STEPS.map((_, i) => ({ stage: draw(i), note: NOTES[i] })).concat([
            {
                stage: draw(STEPS.length - 1),
                note: "Read the whole bar at once: <strong>server processing is a fraction of it</strong>. Setup round trips, DNS, and transfer ramp-up dominate. Every serious web performance technique - keep-alive, HTTP/2, TLS resumption, CDNs, preconnect, HTTP/3 - attacks the <em>round trips</em>, not the compute.",
            },
        ]);
    },
};

/* ---- 23. The accept queue ---- */

VIZ["accept-queue"] = {
    title: "The two queues behind listen()",
    legend: [["lg-act", "just changed"], ["lg-done", "waiting for accept()"], ["lg-out", "dropped"], ["lg-idle", "empty slot"]],
    build() {
        const SLOTS = 4;
        const W = 660;
        const frames = [];
        let queue = [];
        const snap = (note, { fresh = "", syn = "", app = "app: accept()", busy = false, dropped = "" } = {}) => {
            let s = bandHTML(10, 10, 480, 160, "KERNEL - completes handshakes without asking your program");
            s += boxHTML(28, 62, 110, 44, syn || "-", syn ? "n-act" : "n-idle", "SYN queue");
            for (let i = 0; i < SLOTS; i++) {
                const c = queue[i];
                s += boxHTML(190 + i * 70, 62, 60, 44, c || "", c ? (c === fresh ? "n-act" : "n-done") : "n-idle");
            }
            s += capHTML(325, 126, `accept queue: ${queue.length} of ${SLOTS}`);
            s += arrowHTML(142, 84, 184, 84, syn ? "e-act" : "e-idle");
            s += boxHTML(520, 62, 126, 44, app, busy ? "n-out" : "n-idle", busy ? "blocked" : "your code");
            if (dropped) s += boxHTML(190, 182, 270, 34, `${dropped}: no room, dropped`, "n-out");
            frames.push({ stage: svgHTML(W, 226, s), note });
        };

        snap("Your program called <code>listen()</code> with a backlog of 4. From here on the kernel does the handshakes by itself. Your code only collects the finished connections.");
        snap("Client <code>c1</code> sends a SYN. It is half-open, so it waits in the <strong>SYN queue</strong> for the final ACK.", { syn: "c1" });
        queue.push("c1");
        snap("The ACK arrives. <code>c1</code> is now <strong>fully established</strong> and moves to the accept queue. The client believes it is connected, and it is right.", { fresh: "c1" });
        queue.shift();
        snap("Your program calls <code>accept()</code> and takes <code>c1</code>. A healthy server keeps this queue almost empty.", { app: "got c1" });
        snap("Now your program gets stuck: a slow query, a garbage collection, a blocked event loop. It stops calling <code>accept()</code>.", { app: "slow query", busy: true });
        for (const c of ["c2", "c3", "c4", "c5"]) {
            queue.push(c);
            snap(c === "c5"
                ? "<code>c5</code> takes the last slot. <code>ss -lnt</code> now shows <code>Recv-Q</code> equal to <code>Send-Q</code>, the unmistakable sign of trouble."
                : `<code>${c}</code> connects and waits. The CPU is idle and the log is silent, because your code has not seen this connection yet.`,
            { fresh: c, app: "slow query", busy: true });
        }
        snap("<code>c6</code> completes its handshake but there is nowhere to put it. Linux drops it, the client retries after a second or more, and the user sees a <strong>random timeout</strong>. Only the counter <code>ListenOverflows</code> records it.", { app: "slow query", busy: true, dropped: "c6" });
        queue = [];
        snap("<strong>Result:</strong> connections were lost before your program knew that they existed. A longer backlog delays this moment; only calling <code>accept()</code> promptly prevents it.");
        return frames;
    },
};

/* ---- 24. HTTP caching ---- */

VIZ["http-cache"] = {
    title: "One file, requested five times",
    legend: [["lg-act", "active now"], ["lg-done", "answered from here"], ["lg-idle", "not involved"]],
    build() {
        const W = 660;
        const draw = (st) => {
            let s = boxHTML(16, 40, 130, 48, "page", "n-idle", "asks for app.css");
            s += boxHTML(240, 40, 150, 48, st.cache || "empty", st.cs || "n-idle", "browser cache");
            s += boxHTML(504, 40, 140, 48, st.server || "origin", st.ss || "n-idle", "100 ms away");
            s += arrowHTML(150, 64, 234, 64, "e-act");
            if (st.req) s += arrowHTML(396, 54, 498, 54, "e-act", st.req);
            if (st.res) {
                s += arrowHTML(498, 76, 396, 76, "e-act");
                s += capHTML(447, 96, st.res);
            }
            s += capHTML(330, 140, st.cost);
            return svgHTML(W, 160, s);
        };
        return [
            {
                stage: draw({ cs: "n-act", ss: "n-act", server: "v1", req: "GET", res: "200 + 50 KB", cost: "cost: 1 round trip + 50 KB" }),
                note: "<strong>First visit.</strong> The cache is empty, so the request goes to the origin. The reply carries <code>Cache-Control: max-age=60</code> and <code>ETag: \"v1\"</code>.",
            },
            {
                stage: draw({ cache: "v1, fresh", cs: "n-done", cost: "cost: nothing at all" }),
                note: "<strong>10 seconds later.</strong> The copy is younger than 60 seconds, so it is <strong>fresh</strong> and is used immediately. No packet leaves the machine. Nothing is faster than this.",
            },
            {
                stage: draw({ cache: "v1, stale", cs: "n-act", ss: "n-act", server: "v1", req: "If-None-Match v1", res: "304, no body", cost: "cost: 1 round trip + 0 KB" }),
                note: "<strong>90 seconds later.</strong> The copy is stale, which does not mean wrong. The browser asks: \"I have <code>v1</code>, is it still good?\" The origin answers <code>304 Not Modified</code>, and the copy is fresh for another 60 seconds.",
            },
            {
                stage: draw({ cache: "v2", cs: "n-act", ss: "n-act", server: "v2", req: "If-None-Match v1", res: "200 + 50 KB", cost: "cost: 1 round trip + 50 KB" }),
                note: "<strong>After a deploy.</strong> The same question gets a different answer. The tags do not match, so the new file is sent in full and replaces the old one.",
            },
            {
                stage: draw({ cache: "app.9f2a1c.css", cs: "n-done", cost: "cost: nothing, for a year" }),
                note: "<strong>With a hashed file name.</strong> <code>app.9f2a1c.css</code> can never change, so it is cached for a year and never checked. A deploy uses a new name, and there is nothing to invalidate.",
            },
            {
                stage: draw({ cache: "freshness first", cs: "n-done", cost: "best: no request  -  good: 304  -  worst: 200" }),
                note: "<strong>Result:</strong> freshness saves the whole round trip, while validation saves only the bytes. Use long lifetimes with hashed names for assets, and validation for the HTML that refers to them.",
            },
        ];
    },
};

/* ---- 25. A VPN tunnel ---- */

VIZ["vpn-tunnel"] = {
    title: "A packet inside a packet",
    legend: [["lg-act", "added or removed now"], ["lg-done", "encrypted"], ["lg-cmp", "readable on the wire"]],
    build() {
        const W = 660;
        const draw = (layers, where, size) => {
            let x = 20;
            let s = capHTML(20, 22, where, "start");
            layers.forEach(([label, w, state, sub]) => {
                s += boxHTML(x, 40, w, 50, label, state, sub);
                x += w + 6;
            });
            s += capHTML(20, 136, size, "start");
            return svgHTML(W, 150, s);
        };
        return [
            {
                stage: draw([["IP to 10.0.0.8", 150, "n-cmp", "20 B"], ["TCP", 70, "n-cmp", "20 B"], ["your data", 150, "n-cmp", "up to 1380 B"]], "on your laptop, before the tunnel", "1420 bytes: the most this tunnel will accept"),
                note: "Your program connects to <code>10.0.0.8</code>, a private server at work. The routing table sends that range to a virtual interface, <code>wg0</code>. So far this is an ordinary packet.",
            },
            {
                stage: draw([["header", 90, "n-act", "32 B with tag"], ["IP to 10.0.0.8", 150, "n-done", "encrypted"], ["TCP", 70, "n-done", "encrypted"], ["your data", 150, "n-done", "encrypted"]], "inside the VPN software", "1452 bytes: the original packet is now opaque"),
                note: "The VPN encrypts the <strong>whole packet</strong>, headers included. The private address, the port and the data all become unreadable bytes, sealed so that any change is detected.",
            },
            {
                stage: draw([["IP to 203.0.113.9", 160, "n-act", "20 B"], ["UDP", 60, "n-act", "8 B"], ["encrypted packet", 230, "n-done", "1452 B"]], "leaving your laptop", "1480 bytes: fits a normal 1500-byte link"),
                note: "A new outer packet is wrapped around it, addressed to the VPN server's <strong>public</strong> address. Any router can carry this. It has no idea that there is another packet inside.",
            },
            {
                stage: draw([["IP to 203.0.113.9", 160, "n-cmp", "visible"], ["UDP", 60, "n-cmp", "visible"], ["?", 230, "n-done", "unreadable"]], "what the cafe Wi-Fi sees", "only: you, the VPN server, sizes and timing"),
                note: "An observer on the path learns that you talk to a VPN server, and how much. Not which site, not which port, and nothing of the contents.",
            },
            {
                stage: draw([["IP to 10.0.0.8", 150, "n-cmp", "20 B"], ["TCP", 70, "n-cmp", "20 B"], ["your data", 150, "n-cmp", "readable again"]], "after the VPN server unwraps it", "1420 bytes, travelling on the private network"),
                note: "The server removes the outer headers, decrypts, checks the seal and forwards the original packet. <strong>From here on the VPN protects nothing</strong>, which is why you still want TLS inside it.",
            },
            {
                stage: draw([["outer 28", 90, "n-act", "IP + UDP"], ["VPN 32", 90, "n-act", "header + tag"], ["inner packet 1420", 260, "n-done", "tunnel MTU"], ["spare 20", 90, "n-idle", "IPv6 outer"]], "the budget of one 1500-byte frame", "28 + 32 + 1420 + 20 = 1500"),
                note: "<strong>Result:</strong> a tunnel is just encapsulation once more, with encryption in the middle. Every wrapper takes bytes from the inside, and that is why VPNs and MTU problems go together.",
            },
        ];
    },
};

/* ---- Layers: swap one, keep the rest ---- */

VIZ["layer-swap"] = {
    title: "Replace one layer, keep the others",
    legend: [["lg-act", "working or changing now"], ["lg-done", "done, unchanged"], ["lg-out", "rule broken here"], ["lg-idle", "waiting"]],
    build() {
        const NAMES = ["app", "transport", "network", "link"];
        const BASE = ["HTTP/1.1", "TCP", "IPv4", "Ethernet"];
        const draw = ({ a = [], b = [], wire = "e-idle", peer = -1, cap = "", names = BASE, box = null }) => {
            let s = capHTML(110, 18, "your laptop") + capHTML(550, 18, "server");
            NAMES.forEach((layer, i) => {
                const y = 30 + i * 56;
                s += boxHTML(30, y, 160, 38, names[i], a[i] || "n-idle");
                s += boxHTML(470, y, 160, 38, names[i], b[i] || "n-idle");
                s += capHTML(204, y + 23, layer, "start");
                if (i === peer) s += pathHTML(`M286 ${y + 19} H462`, "e-act") + capHTML(374, y + 11, "same layer talks");
            });
            s += pathHTML("M110 236 V264 H550 V236", wire) + capHTML(330, 256, names[3] === "Wi-Fi" ? "radio" : "copper wire");
            if (box) s += boxHTML(270, 128, 130, 38, box, "n-out");
            return svgHTML(660, 298, s + capHTML(330, 288, cap));
        };
        const all = ["n-done", "n-done", "n-done", "n-done"];
        const WIFI = ["HTTP/1.1", "TCP", "IPv4", "Wi-Fi"];
        const V6 = ["HTTP/1.1", "TCP", "IPv6", "Wi-Fi"];
        const H3 = ["HTTP/3", "QUIC + UDP", "IPv6", "Wi-Fi"];
        return [
            {
                stage: draw({ cap: "each layer has one job and uses only the layer below" }),
                note: "Two machines, four layers each. The program wants to say <code>GET /</code> to a program on the server. Each layer solves one difficulty and asks the layer below to carry the result.",
            },
            {
                stage: draw({ a: ["n-act", "n-act", "n-act", "n-act"], cap: "on the laptop the message goes down" }),
                note: "<strong>Down the stack.</strong> HTTP gives the request to TCP, TCP gives a segment to IPv4, IPv4 gives a packet to Ethernet. Each layer adds only what it needs.",
            },
            {
                stage: draw({ a: all, wire: "e-act", b: ["n-idle", "n-idle", "n-idle", "n-act"], cap: "only the bottom layer touches the wire" }),
                note: "Only the <strong>link layer</strong> touches the medium. Ethernet moves the frame across the wire and checks for corruption. It does not know the frame holds a web request.",
            },
            {
                stage: draw({ a: all, b: ["n-act", "n-act", "n-act", "n-done"], cap: "on the server the message goes up" }),
                note: "<strong>Up the stack.</strong> Each layer on the server removes what its twin added and passes the rest up, until HTTP reads <code>GET /</code>.",
            },
            {
                stage: draw({ a: all, b: all, peer: 1, cap: "TCP talks to TCP, using the layers below as a service" }),
                note: "<strong>The guarantee.</strong> Layer N on one machine only talks to layer N on the other. TCP reads what TCP wrote and never needs to know whether Ethernet or anything else carried it.",
            },
            {
                stage: draw({ names: WIFI, a: ["n-done", "n-done", "n-done", "n-act"], b: ["n-done", "n-done", "n-done", "n-act"], wire: "e-act", cap: "swap 1: the link layer changes" }),
                note: "<strong>Swap 1.</strong> The cable is replaced by <code>Wi-Fi</code>. Signalling and sharing now work in a completely different way, but <code>IPv4</code>, <code>TCP</code> and <code>HTTP</code> are not rewritten.",
            },
            {
                stage: draw({ names: V6, a: ["n-done", "n-done", "n-act", "n-done"], b: ["n-done", "n-done", "n-act", "n-done"], cap: "swap 2: the network layer changes" }),
                note: "<strong>Swap 2.</strong> <code>IPv4</code> is replaced by <code>IPv6</code>. The addresses grow from 32 to 128 bits. HTTP carries on unchanged and Wi-Fi just carries the new packets.",
            },
            {
                stage: draw({ names: H3, a: ["n-act", "n-act", "n-done", "n-done"], b: ["n-act", "n-act", "n-done", "n-done"], cap: "swap 3: the top two layers change together" }),
                note: "<strong>Swap 3.</strong> <code>HTTP/3</code> runs on <code>QUIC</code> inside <code>UDP</code>. A transport inside a transport bends the tidy model, yet IPv6 and Wi-Fi do not notice.",
            },
            {
                stage: draw({ names: WIFI, a: all, b: all, box: "NAT box", cap: "a device in the middle reads and rewrites ports" }),
                note: "<strong>Where it breaks.</strong> On an ordinary IPv4 network, a NAT box is a network device, yet it rewrites transport ports. Layering is a model, not a law, and a surprising middlebox is often where the bug is.",
            },
            {
                stage: draw({ names: H3, a: all, b: all, cap: "fixed interfaces, changing insides" }),
                note: "<b>Conclusion.</b> Layers exist so each part can change on its own. The interface between layers stays fixed while the implementation below or above it is replaced.",
            },
        ];
    },
};

/* ---- Bandwidth-delay product ---- */

VIZ["bdp-window"] = {
    title: "Window size on a 100 Mbit/s link with 80 ms RTT",
    legend: [["lg-act", "data in flight"], ["lg-done", "ACKs coming back"], ["lg-out", "link sitting idle"], ["lg-idle", "empty"]],
    build() {
        const draw = (data, ack, t, win, status, state = "n-idle") => {
            let s = capHTML(20, 20, "t = " + t, "start") + capHTML(640, 20, "window = " + win, "end");
            s += boxHTML(14, 62, 92, 56, "sender", "n-idle") + boxHTML(554, 62, 92, 56, "receiver", "n-idle");
            for (let i = 0; i < 8; i++) {
                const x = 122 + i * 53;
                s += boxHTML(x, 48, 46, 34, "", data.includes(i) ? "n-act" : "n-idle");
                s += boxHTML(x, 100, 46, 34, "", ack.includes(i) ? "n-done" : "n-idle");
            }
            s += capHTML(330, 40, "data → (40 ms one way)") + capHTML(330, 150, "← ACKs (40 ms back)");
            s += boxHTML(130, 166, 400, 36, status, state);
            return svgHTML(660, 212, s);
        };
        const ALL = [0, 1, 2, 3, 4, 5, 6, 7];
        return [
            {
                stage: draw([], [], "0 ms", "64 KB", "nothing sent yet"),
                note: "A link carries <code>100 Mbit/s</code> and the round trip is <code>80 ms</code>. The sender may have at most one <strong>window</strong> of <code>64 KB</code> unacknowledged. Each slot is 5 ms of travel.",
            },
            {
                stage: draw([0], [], "5 ms", "64 KB", "window used up: sender must stop", "n-out"),
                note: "At 100 Mbit/s, <code>64 KB</code> takes only about <code>5 ms</code> to send. The window is now full of unacknowledged bytes, so the sender has to stop.",
            },
            {
                stage: draw([4], [], "25 ms", "64 KB", "idle, waiting for an ACK", "n-out"),
                note: "The small block is travelling down the pipe. The rest of the link is empty. More bandwidth would not help here, because the sender is not using what it already has.",
            },
            {
                stage: draw([], [7], "45 ms", "64 KB", "idle, waiting for an ACK", "n-out"),
                note: "The data has reached the receiver, <code>40 ms</code> after it was sent. The ACK has only now started the trip back.",
            },
            {
                stage: draw([0], [], "85 ms", "64 KB", "ACK arrived at 80 ms: next 64 KB", "n-act"),
                note: "The ACK reaches the sender at about <code>80 ms</code> and opens the window. Another 5 ms of sending, then another wait. This repeats for the whole transfer.",
            },
            {
                stage: draw([0], [], "every 80 ms", "64 KB", "64 KB / 80 ms = 6.5 Mbit/s", "n-out"),
                note: "<strong>Throughput = window ÷ RTT</strong> = <code>64 KB ÷ 80 ms</code> = <code>6.5 Mbit/s</code>. That is under 7% of the link.",
            },
            {
                stage: draw(ALL, ALL, "steady state", "1 MB", "BDP = 100 Mbit/s x 80 ms = 1 MB", "n-act"),
                note: "How much must be in flight to keep the pipe busy? <strong>BDP = bandwidth × RTT</strong> = <code>100 Mbit/s × 0.08 s</code> = 8 Mbit, which is <code>1 MB</code>.",
            },
            {
                stage: draw([0, 1, 2, 3], [], "20 ms", "1 MB", "still sending", "n-act"),
                note: "Start again with a <code>1 MB</code> window. The sender keeps going long after 5 ms because the window is not used up yet, and data fills the pipe.",
            },
            {
                stage: draw(ALL, [4, 5, 6, 7], "60 ms", "1 MB", "still sending, ACKs on the way", "n-act"),
                note: "The first bytes arrived at <code>40 ms</code> and their ACKs are heading back. The sender is still sending, so the data direction is full.",
            },
            {
                stage: draw(ALL, ALL, "80 ms onward", "1 MB", "never idle: 100 Mbit/s", "n-done"),
                note: "<b>Conclusion.</b> The first ACK arrives just as the window would run out, so the sender never stops. A window smaller than the BDP leaves the link idle; compute the BDP first when a transfer will not speed up.",
            },
        ];
    },
};

/* ---- Wi-Fi: listen, back off, send, acknowledge ---- */

VIZ["wifi-csma-ca"] = {
    title: "Wi-Fi sharing the air: CSMA/CA",
    legend: [["lg-act", "transmitting"], ["lg-done", "delivered"], ["lg-out", "waiting or lost"], ["lg-idle", "quiet"]],
    build() {
        const draw = (a, b, ap, eA, eB, ta, tb, air) => {
            let s = boxHTML(24, 40, 150, 46, "laptop A", a, ta);
            s += boxHTML(486, 40, 150, 46, "laptop B", b, tb);
            s += boxHTML(255, 150, 150, 46, "access point", ap);
            s += pathHTML("M99 108 V173 H247", eA) + pathHTML("M561 108 V173 H413", eB);
            s += capHTML(330, 30, air);
            return svgHTML(660, 220, s);
        };
        return [
            {
                stage: draw("n-idle", "n-idle", "n-act", "e-idle", "e-idle", "has a frame", "has a frame", "air: busy, someone else is sending"),
                note: "Laptops A and B each have a frame for the access point. A radio cannot listen while it transmits, so it cannot detect a collision. It must try to <strong>avoid</strong> one.",
            },
            {
                stage: draw("n-out", "n-out", "n-idle", "e-idle", "e-idle", "listening", "listening", "air: just became quiet"),
                note: "<strong>Listen first.</strong> Both wait until the channel is quiet. If both sent the moment it cleared, they would collide, so each picks a random wait.",
            },
            {
                stage: draw("n-out", "n-out", "n-idle", "e-idle", "e-idle", "backoff 3", "backoff 7", "air: quiet, both count down"),
                note: "<strong>Random backoff.</strong> A picks <code>3</code> slots and B picks <code>7</code>. Each counts down only while the air is quiet.",
            },
            {
                stage: draw("n-act", "n-out", "n-act", "e-act", "e-idle", "backoff 0: send", "frozen at 4", "air: A is sending"),
                note: "A reaches <code>0</code> first and sends. B hears the air become busy and <strong>freezes</strong> its counter at <code>4</code>.",
            },
            {
                stage: draw("n-done", "n-out", "n-act", "e-done", "e-idle", "got the ACK", "frozen at 4", "air: access point sends ACK"),
                note: "<strong>Acknowledge.</strong> The access point replies with an ACK. That reply is A's only proof that the frame arrived.",
            },
            {
                stage: draw("n-idle", "n-act", "n-act", "e-idle", "e-act", "nothing to send", "4, 3, 2, 1, 0: send", "air: B is sending"),
                note: "The air is quiet again, so B resumes from <code>4</code> instead of picking a new number. It reaches <code>0</code> and sends. Waiting turns are fairly kept.",
            },
            {
                stage: draw("n-act", "n-act", "n-out", "e-act", "e-act", "new frame: send", "new frame: send", "air: two frames overlap"),
                note: "<strong>Hidden node.</strong> Later both have a new frame. Suppose they sit on opposite sides of the access point and cannot hear each other. Both find the air quiet, both send, and the signals collide at the access point.",
            },
            {
                stage: draw("n-out", "n-out", "n-idle", "e-idle", "e-idle", "no ACK: backoff 11", "no ACK: backoff 2", "air: quiet, no ACK arrived"),
                note: "No ACK means \"send it again\". Both choose a new random wait from a <strong>larger range</strong>, here <code>11</code> and <code>2</code>, so they are unlikely to collide twice.",
            },
            {
                stage: draw("n-out", "n-done", "n-act", "e-idle", "e-done", "waiting", "got the ACK", "air: B sends again, ACK received"),
                note: "B's shorter wait ends first, its frame gets through and is acknowledged. A follows later. The application never sees the collision, only extra <strong>delay</strong>.",
            },
            {
                stage: draw("n-done", "n-done", "n-done", "e-done", "e-done", "delivered", "delivered", "air: shared, one sender at a time"),
                note: "<b>Conclusion.</b> Wi-Fi listens, waits a random time, sends and expects an ACK. Loss is often hidden as delay, and every station shares the same air, so test on a cable when the network feels slow.",
            },
        ];
    },
};

/* ---- NAT64 and DNS64 ---- */

VIZ["nat64"] = {
    title: "IPv6-only phone, IPv4-only server: DNS64 + NAT64",
    legend: [["lg-act", "this step"], ["lg-done", "completed"], ["lg-out", "cannot help"], ["lg-idle", "not yet"]],
    build() {
        const draw = (st, hops, lines) => {
            let s = boxHTML(20, 20, 160, 44, "phone", st.p || "n-idle", "2001:db8::10");
            s += boxHTML(250, 20, 160, 44, "DNS64", st.d || "n-idle", "resolver");
            s += boxHTML(250, 138, 160, 44, "NAT64", st.n || "n-idle", "203.0.113.5");
            s += boxHTML(480, 138, 160, 44, "server", st.s || "n-idle", "93.184.216.34");
            s += pathHTML("M180 42 H244", hops.pd || "e-idle");
            s += pathHTML("M100 82 V160 H244", hops.pn || "e-idle");
            s += pathHTML("M410 160 H474", hops.ns || "e-idle");
            lines.forEach((t, i) => (s += capHTML(330, 222 + i * 18, t)));
            return svgHTML(660, 250, s);
        };
        return [
            {
                stage: draw({ p: "n-act" }, {}, ["the phone has only an IPv6 address", "the server has only an IPv4 address"]),
                note: "The phone speaks only IPv6 and <code>example.com</code> has only the IPv4 address <code>93.184.216.34</code>. They cannot talk to each other directly.",
            },
            {
                stage: draw({ p: "n-done", d: "n-act" }, { pd: "e-act" }, ["query: AAAA example.com ?"]),
                note: "The phone asks its resolver for an <code>AAAA</code> record, which is an IPv6 address for the name.",
            },
            {
                stage: draw({ p: "n-done", d: "n-out" }, { pd: "e-done" }, ["AAAA record: none", "A record: 93.184.216.34"]),
                note: "DNS64 looks it up and finds <strong>no AAAA</strong> record, only an <code>A</code> record. A plain resolver would stop here and the phone could not connect.",
            },
            {
                stage: draw({ p: "n-done", d: "n-act" }, { pd: "e-done" }, ["64:ff9b::  +  5d.b8.d8.22", "= 64:ff9b::5db8:d822"]),
                note: "DNS64 <strong>builds</strong> an address: the prefix <code>64:ff9b::/96</code> followed by the 32 bits of <code>93.184.216.34</code>, which are <code>5d b8 d8 22</code> in hex.",
            },
            {
                stage: draw({ p: "n-act", d: "n-done" }, { pd: "e-act" }, ["answer: 64:ff9b::5db8:d822"]),
                note: "The phone receives <code>64:ff9b::5db8:d822</code>. To the phone it looks like any other IPv6 address.",
            },
            {
                stage: draw({ p: "n-done", d: "n-done", n: "n-act" }, { pd: "e-done", pn: "e-act" }, ["IPv6: 2001:db8::10 → 64:ff9b::5db8:d822"]),
                note: "The phone sends an ordinary IPv6 packet. The network routes the <code>64:ff9b::/96</code> prefix to the <strong>NAT64 gateway</strong>.",
            },
            {
                stage: draw({ p: "n-done", d: "n-done", n: "n-act", s: "n-act" }, { pd: "e-done", pn: "e-done", ns: "e-act" }, ["IPv4: 203.0.113.5 → 93.184.216.34", "gateway remembers: 2001:db8::10 asked for this"]),
                note: "The gateway reads the IPv4 address from the last 32 bits, sends an IPv4 packet from its own address and <strong>remembers the mapping</strong>.",
            },
            {
                stage: draw({ p: "n-done", d: "n-done", n: "n-act", s: "n-done" }, { pd: "e-done", pn: "e-done", ns: "e-act" }, ["reply: 93.184.216.34 → 203.0.113.5"]),
                note: "The server answers to <code>203.0.113.5</code> in plain IPv4. It never learns that the client uses IPv6.",
            },
            {
                stage: draw({ p: "n-act", d: "n-done", n: "n-done", s: "n-done" }, { pd: "e-done", pn: "e-act", ns: "e-done" }, ["IPv6: 64:ff9b::5db8:d822 → 2001:db8::10"]),
                note: "The gateway looks up the mapping, turns the reply back into IPv6 and delivers it to the phone.",
            },
            {
                stage: draw({ p: "n-done", d: "n-done", n: "n-done", s: "n-done" }, { pd: "e-done", pn: "e-done", ns: "e-done" }, ["DNS64 invents the address, NAT64 translates packets", "an app with a literal IPv4 address skips DNS: needs 464XLAT"]),
                note: "<b>Conclusion.</b> DNS64 gives the phone an IPv6 address that hides the IPv4 one, and NAT64 translates both directions. Apps that use a literal IPv4 address never ask DNS, which is why 464XLAT exists.",
            },
        ];
    },
};

/* ---- OSPF: flood, build the map, run Dijkstra ---- */

VIZ["ospf-flood-spf"] = {
    title: "OSPF: flood the links, then compute the paths",
    legend: [["lg-act", "working now"], ["lg-done", "complete or chosen"], ["lg-idle", "not yet"]],
    build() {
        const POS = { R1: [80, 150], R2: [200, 50], R3: [460, 50], R4: [580, 150] };
        const LINKS = [["R1", "R2", 1, 118, 94], ["R2", "R3", 1, 330, 38], ["R3", "R4", 1, 542, 94], ["R1", "R4", 10, 330, 140]];
        const draw = ({ n = {}, e = {}, sub = {}, lines = [] }) => {
            let s = "";
            LINKS.forEach(([a, b, cost, x, y]) => {
                const st = e[a + b] || "e-idle";
                const line = edgeHTML(POS[a][0], POS[a][1], POS[b][0], POS[b][1], st === "e-out" ? "e-idle" : st);
                s += st === "e-out" ? line.replace("/>", ' stroke-dasharray="4 6"/>') : line;
                s += capHTML(x, y, st === "e-out" ? "link down" : "cost " + cost);
            });
            Object.entries(POS).forEach(([name, [x, y]]) => (s += nodeHTML(x, y, name, n[name] || "n-idle", 22, sub[name] || "")));
            lines.forEach((t, i) => (s += capHTML(330, 222 + i * 19, t)));
            return svgHTML(660, 272, s);
        };
        const all = (v) => ({ R1: v, R2: v, R3: v, R4: v });
        const ring = (v) => ({ R1R2: v, R2R3: v, R3R4: v, R1R4: v });
        const tree = { R1R2: "e-done", R2R3: "e-done", R3R4: "e-done" };
        return [
            {
                stage: draw({ lines: ["R1 knows only its own links: R2 (cost 1), R4 (cost 10)"] }),
                note: "Four routers, four links. At the start each router knows only the links that touch it. R1 has no idea that R3 exists.",
            },
            {
                stage: draw({ n: all("n-act"), lines: ["R1 says: R2 = 1, R4 = 10  |  R2 says: R1 = 1, R3 = 1", "R3 says: R2 = 1, R4 = 1  |  R4 says: R3 = 1, R1 = 10"] }),
                note: "Each router writes a short description of <strong>its own links</strong> and their costs. It does not send a routing table, only facts it can see for itself.",
            },
            {
                stage: draw({ n: all("n-act"), e: ring("e-act"), sub: all("has 3 of 4"), lines: ["R1 now has the descriptions of R1, R2 and R4"] }),
                note: "<strong>Flooding, hop 1.</strong> Every router sends its description to its neighbours. R1 hears from <code>R2</code> and <code>R4</code>, but not yet from <code>R3</code>, which is two hops away.",
            },
            {
                stage: draw({ n: all("n-done"), e: ring("e-act"), sub: all("has 4 of 4"), lines: ["every router holds the same four descriptions", "this is the link-state database"] }),
                note: "<strong>Flooding, hop 2.</strong> Neighbours pass on what they received, unchanged. Now all four routers hold the <strong>same map</strong> of the network.",
            },
            {
                stage: draw({ n: { R1: "n-done", R2: "n-act", R4: "n-act" }, e: { R1R2: "e-act", R1R4: "e-act" }, sub: { R1: "0", R2: "1", R4: "10?" }, lines: ["R1 runs Dijkstra with itself as the start", "seen so far: R2 = 1, R4 = 10"] }),
                note: "<strong>Dijkstra at R1.</strong> R1 starts at cost <code>0</code> and looks at its neighbours: <code>R2 = 1</code> and <code>R4 = 10</code>. The cheapest one, R2, is now final.",
            },
            {
                stage: draw({ n: { R1: "n-done", R2: "n-done", R3: "n-act", R4: "n-act" }, e: { R1R2: "e-done", R2R3: "e-act" }, sub: { R1: "0", R2: "1", R3: "2", R4: "10?" }, lines: ["through R2: R3 = 1 + 1 = 2"] }),
                note: "From R2 it can reach R3 for <code>1 + 1 = 2</code>. That is cheaper than anything else waiting, so R3 becomes final next.",
            },
            {
                stage: draw({ n: all("n-done"), e: tree, sub: { R1: "0", R2: "1", R3: "2", R4: "3" }, lines: ["through R3: R4 = 2 + 1 = 3, which beats 10", "R1 sends traffic for R4 to R2"] }),
                note: "Through R3, the cost to R4 is <code>3</code>, so the direct link of cost <code>10</code> is dropped. The result is R1's shortest-path tree: the next hop to R4 is <code>R2</code>.",
            },
            {
                stage: draw({ n: { R2: "n-act", R3: "n-act" }, e: { R2R3: "e-out", R1R2: "e-act", R3R4: "e-act", R1R4: "e-act" }, lines: ["R2 says: R1 = 1  |  R3 says: R4 = 1", "the news is flooded at once"] }),
                note: "<strong>The R2-R3 link fails.</strong> R2 and R3 notice it and flood new descriptions right away. No router waits for a 30 second timer.",
            },
            {
                stage: draw({ n: all("n-done"), e: { R2R3: "e-out", R1R2: "e-done", R1R4: "e-done", R3R4: "e-done" }, sub: { R1: "0", R2: "1", R3: "11", R4: "10" }, lines: ["R1 runs Dijkstra again on the new map", "R4 = 10 (direct), R3 = 10 + 1 = 11"] }),
                note: "Every router updates its database and recomputes. R1 now reaches <code>R4</code> over the slow direct link and <code>R3</code> through R4. There is no counting upwards, because nobody relies on a neighbour's claim of distance.",
            },
            {
                stage: draw({ n: all("n-done"), e: { R2R3: "e-out", R1R2: "e-done", R1R4: "e-done", R3R4: "e-done" }, lines: ["RIP shares distances; OSPF shares the map", "each router computes its own paths"] }),
                note: "<b>Conclusion.</b> OSPF floods facts about links, so all routers build the same map and each runs Dijkstra on it. A failure is fixed by flooding the change and computing again.",
            },
        ];
    },
};

/* ---- Circuit breaker ---- */

VIZ["circuit-breaker"] = {
    title: "A circuit breaker: stop calling a sick service",
    legend: [["lg-act", "calling now"], ["lg-done", "healthy"], ["lg-out", "failing or blocked"], ["lg-idle", "not involved"]],
    build() {
        const draw = ({ state = "CLOSED", bs = "n-done", ss = "n-done", cs = "n-idle", left = "e-act", right = "e-act", health = "healthy", lines = [] }) => {
            let s = boxHTML(20, 30, 150, 50, "your service", cs, "the caller");
            s += boxHTML(255, 30, 150, 50, state, bs, "circuit breaker");
            s += boxHTML(490, 30, 150, 50, "payments", ss, health);
            s += arrowHTML(172, 55, 251, 55, left);
            if (right) s += arrowHTML(407, 55, 486, 55, right);
            lines.forEach((t, i) => (s += capHTML(330, 130 + i * 19, t)));
            return svgHTML(660, 180, s);
        };
        return [
            {
                stage: draw({ lines: ["failures in a row: 0 of 5", "timeout per call: 1 s"] }),
                note: "The breaker sits between your code and the <code>payments</code> service. <strong>Closed</strong> means calls pass through. In this example it gives up after <code>5</code> failures in a row.",
            },
            {
                stage: draw({ cs: "n-act", ss: "n-out", health: "hanging", lines: ["failures in a row: 1 of 5", "this call waited the full 1 s"] }),
                note: "The service gets sick and stops answering. A call waits for its whole <code>1 s</code> timeout and fails. The breaker counts it.",
            },
            {
                stage: draw({ cs: "n-act", ss: "n-out", health: "hanging", lines: ["failures in a row: 4 of 5", "more and more threads are waiting"] }),
                note: "Failures pile up. Each caller holds a thread for a full second, so your own service starts to slow down too. This is how a small failure spreads.",
            },
            {
                stage: draw({ state: "OPEN", bs: "n-out", ss: "n-out", health: "hanging", right: "e-idle", lines: ["failures in a row: 5 of 5", "open for 30 s"] }),
                note: "The fifth failure <strong>opens</strong> the breaker. For the next <code>30 s</code> it will not send any call to the service.",
            },
            {
                stage: draw({ state: "OPEN", bs: "n-out", cs: "n-act", ss: "n-idle", health: "no calls reach it", right: "", lines: ["answer: error at once, about 0 ms", "no thread waits"] }),
                note: "New calls <strong>fail immediately</strong> at the breaker. Your code can show a friendly message or use a fallback, and its threads stay free.",
            },
            {
                stage: draw({ state: "OPEN", bs: "n-out", ss: "n-act", health: "restarting", right: "", left: "e-idle", lines: ["15 s of the 30 s have passed", "the sick service gets no extra load"] }),
                note: "Meanwhile the sick service gets <strong>room to recover</strong>. Without the breaker it would still be receiving calls and retries.",
            },
            {
                stage: draw({ state: "HALF-OPEN", bs: "n-act", cs: "n-act", ss: "n-act", health: "still sick", lines: ["30 s are over", "exactly one trial call is let through"] }),
                note: "After the wait the breaker is <strong>half-open</strong>: it lets one trial call through to test the service. Everyone else still fails at once.",
            },
            {
                stage: draw({ state: "OPEN", bs: "n-out", ss: "n-out", health: "still sick", right: "e-idle", lines: ["trial failed", "open for another 30 s"] }),
                note: "The trial call fails, so the breaker opens again for another <code>30 s</code>. Only one request was spent to find out.",
            },
            {
                stage: draw({ cs: "n-done", health: "healthy again", left: "e-done", right: "e-done", lines: ["next trial succeeded", "failures in a row: 0 of 5"] }),
                note: "The next trial succeeds. The breaker <strong>closes</strong>, resets the counter and normal traffic flows again, with no person involved.",
            },
            {
                stage: draw({ health: "healthy", lines: ["closed → open → half-open → closed", "fail fast while sick, test before trusting again"] }),
                note: "<b>Conclusion.</b> A circuit breaker turns slow failures into fast ones. It protects the caller's threads and gives the failing service time to recover.",
            },
        ];
    },
};

/* ---- Security group and network ACL: the path of a reply ---- */

VIZ["sg-vs-nacl-walk"] = {
    title: "Why the reply gets blocked on the way out",
    legend: [["lg-act", "checking now"], ["lg-done", "allowed"], ["lg-out", "blocked"], ["lg-idle", "not reached"]],
    build() {
        const draw = ({ c = "n-idle", a = "n-idle", g = "n-idle", v = "n-idle", e1 = "e-idle", e2 = "e-idle", e3 = "e-idle", back = false, out = "no rule", memo = "empty", pkt = "" }) => {
            let s = bandHTML(178, 8, 470, 116, "subnet");
            s += boxHTML(16, 46, 130, 44, "client", c, "198.51.100.7");
            s += boxHTML(194, 46, 130, 44, "network ACL", a, "no memory");
            s += boxHTML(350, 46, 130, 44, "security group", g, "remembers");
            s += boxHTML(506, 46, 130, 44, "server", v, "10.0.1.5:443");
            [[148, 190, e1], [326, 346, e2], [482, 502, e3]].forEach(([x1, x2, st]) => {
                s += back ? arrowHTML(x2, 68, x1, 68, st) : arrowHTML(x1, 68, x2, 68, st);
            });
            s += capHTML(330, 148, pkt);
            s += capHTML(330, 176, "network ACL: in allow 443  |  out " + out);
            s += capHTML(330, 195, "security group: in allow 443  |  remembered: " + memo);
            return svgHTML(660, 208, s);
        };
        const REQ = "request: from port 51000 to port 443";
        const RES = "reply (SYN-ACK): from port 443 to port 51000";
        return [
            {
                stage: draw({ pkt: "a client wants to open a connection to port 443" }),
                note: "A request must pass two filters: the <strong>network ACL</strong> at the edge of the subnet, then the <strong>security group</strong> on the instance. Both allow inbound <code>443</code>. Nobody wrote an outbound rule in the ACL.",
            },
            {
                stage: draw({ c: "n-act", a: "n-act", e1: "e-act", pkt: REQ }),
                note: "The request reaches the network ACL. Its inbound rule for destination port <code>443</code> matches, so it passes.",
            },
            {
                stage: draw({ c: "n-done", a: "n-done", g: "n-act", e1: "e-done", e2: "e-act", memo: "51000 ↔ 443", pkt: REQ }),
                note: "The security group allows it too, and because it is <strong>stateful</strong> it writes down the connection: client port <code>51000</code>, server port <code>443</code>.",
            },
            {
                stage: draw({ a: "n-done", g: "n-done", v: "n-act", e1: "e-done", e2: "e-done", e3: "e-act", memo: "51000 ↔ 443", pkt: REQ }),
                note: "The server receives it and answers. The reply goes <em>to</em> the client's temporary port <code>51000</code>, not to port 443.",
            },
            {
                stage: draw({ v: "n-done", g: "n-act", back: true, e3: "e-act", memo: "51000 ↔ 443", pkt: RES }),
                note: "On the way out the security group finds this connection in its memory. The reply is allowed with <strong>no outbound rule needed</strong> for it.",
            },
            {
                stage: draw({ v: "n-done", g: "n-done", a: "n-out", back: true, e3: "e-done", e2: "e-act", memo: "51000 ↔ 443", pkt: RES }),
                note: "The network ACL is <strong>stateless</strong>. It does not remember the request. It checks the reply as a new packet to port <code>51000</code>, finds no outbound rule and drops it.",
            },
            {
                stage: draw({ c: "n-out", a: "n-out", back: true, memo: "51000 ↔ 443", pkt: "the client waits, retries and then times out" }),
                note: "The client never gets the reply, so the connection attempt <strong>times out</strong>. The server saw the request arrive, which makes this confusing to debug.",
            },
            {
                stage: draw({ a: "n-act", out: "allow 1024-65535", pkt: "fix: add an outbound ACL rule for the client's ports" }),
                note: "<strong>The fix.</strong> Add an outbound ACL rule for the temporary ports <code>1024-65535</code>. Clients pick a different one for each connection, so the whole range is needed.",
            },
            {
                stage: draw({ c: "n-done", a: "n-done", g: "n-done", v: "n-done", back: true, e1: "e-act", e2: "e-done", e3: "e-done", out: "allow 1024-65535", memo: "51000 ↔ 443", pkt: RES }),
                note: "The client tries again. This time the reply passes the security group by memory and the network ACL by the new rule, and reaches port <code>51000</code>.",
            },
            {
                stage: draw({ c: "n-done", a: "n-done", g: "n-done", v: "n-done", out: "allow 1024-65535", pkt: "stateful: one rule  |  stateless: a rule for each direction" }),
                note: "<b>Conclusion.</b> A security group needs a rule only for who starts the conversation. A network ACL needs a rule for <strong>both directions</strong>, including the temporary return ports.",
            },
        ];
    },
};

/* ---- Climb the layers ---- */

VIZ["climb-the-layers"] = {
    title: "Finding a fault: climb the layers",
    legend: [["lg-act", "testing now"], ["lg-done", "works"], ["lg-out", "fails"], ["lg-idle", "not tested"]],
    build() {
        const NAMES = ["link", "address", "gateway", "name", "port", "TLS", "HTTP"];
        const draw = (ok, at, state, lines) => {
            let s = "";
            NAMES.forEach((name, i) => {
                const st = i < ok ? "n-done" : i === at ? state : "n-idle";
                s += boxHTML(19 + i * 90, 24, 82, 42, name, st);
            });
            lines.forEach((t, i) => (s += capHTML(330, 100 + i * 20, t)));
            return svgHTML(660, 150, s);
        };
        return [
            {
                stage: draw(0, -1, "n-idle", ["your app cannot reach https://api.example.com", "it fails only from the new server, every time"]),
                note: "First say exactly what fails, and for whom. The same request works from your laptop and fails from one new server. That difference is the clue. Now test from the bottom up, on that server.",
            },
            {
                stage: draw(0, 0, "n-act", ["ip link", "eth0 is UP"]),
                note: "<strong>Link.</strong> <code>ip link</code> shows that the network interface is up. This layer works.",
            },
            {
                stage: draw(1, 1, "n-act", ["ip addr", "10.0.1.20/24"]),
                note: "<strong>Address.</strong> The server has <code>10.0.1.20/24</code>, not a <code>169.254.x.x</code> address. DHCP or the static setup worked.",
            },
            {
                stage: draw(2, 2, "n-act", ["ping 10.0.1.1", "replies arrive"]),
                note: "<strong>Gateway.</strong> The router <code>10.0.1.1</code> answers, so packets can leave the local network.",
            },
            {
                stage: draw(3, 3, "n-act", ["dig api.example.com", "answer: 203.0.113.10"]),
                note: "<strong>Name.</strong> DNS returns <code>203.0.113.10</code>, the same answer your laptop gets. The problem is not DNS.",
            },
            {
                stage: draw(4, 4, "n-out", ["nc -vz 203.0.113.10 443", "connection timed out"]),
                note: "<strong>Port.</strong> The TCP connection to <code>443</code> times out. This is the first failing layer, so stop climbing. TLS and HTTP cannot work until this does.",
            },
            {
                stage: draw(4, 4, "n-out", ["tcpdump at both ends", "the SYN leaves the server but never reaches the API side"]),
                note: "<strong>Capture at both ends.</strong> The <code>SYN</code> leaves but does not arrive. A timeout and a lost packet point at something in between that drops it silently.",
            },
            {
                stage: draw(4, 4, "n-act", ["what changed? the new server is in a new subnet", "the firewall does not allow 10.0.1.0/24 out: add the rule"]),
                note: "<strong>Ask what changed.</strong> The new server sits in a new subnet, and the outbound firewall rule lists only the old ones. Add the rule and test the same layer again.",
            },
            {
                stage: draw(7, -1, "n-idle", ["curl -v https://api.example.com", "TCP connects, the certificate is valid, the reply is 200"]),
                note: "The port now connects. Climb the rest: <code>curl -v</code> shows that <strong>TLS</strong> and <strong>HTTP</strong> work too. The original failing request succeeds.",
            },
            {
                stage: draw(7, -1, "n-idle", ["test from the bottom up", "stop at the first layer that fails"]),
                note: "<b>Conclusion.</b> Narrow the problem first, climb one layer at a time and stop at the first failure. Then capture at both ends and ask what changed.",
            },
        ];
    },
};

/* ---- Case study: the far-away checkout ---- */

VIZ["case-sydney-checkout"] = {
    title: "A checkout from Sydney, with an edge in front",
    legend: [["lg-act", "working now"], ["lg-done", "done"], ["lg-out", "lost"], ["lg-idle", "waiting"]],
    build() {
        const draw = ({ b = "n-idle", e = "n-idle", o = "n-idle", l = "", r = "", lb = false, rb = false, ls = "e-act", rs = "e-act", ms, info }) => {
            let s = boxHTML(20, 40, 140, 48, "browser", b, "Sydney");
            s += boxHTML(260, 40, 140, 48, "edge", e, "Sydney, 10 ms");
            s += boxHTML(500, 40, 140, 48, "origin", o, "Frankfurt, 280 ms");
            if (l) s += (lb ? arrowHTML(254, 64, 166, 64, ls) : arrowHTML(166, 64, 254, 64, ls)) + capHTML(210, 112, l);
            if (r) s += (rb ? arrowHTML(494, 64, 406, 64, rs) : arrowHTML(406, 64, 494, 64, rs)) + capHTML(450, 112, r);
            s += capHTML(330, 148, info) + capHTML(330, 172, "time waited: " + ms);
            return svgHTML(660, 188, s);
        };
        return [
            { stage: draw({ b: "n-act", ms: "0 ms", info: "Mia opens the checkout page" }),
              note: "Mia is in Sydney. The shop's server, the <b>origin</b>, is in Frankfurt. One round trip there takes about <code>280 ms</code>. An <b>edge</b> server in Sydney is <code>10 ms</code> away." },
            { stage: draw({ b: "n-act", e: "n-act", l: "TCP", ms: "10 ms", info: "the handshake ends at the edge" }),
              note: "The browser opens a TCP connection to the edge. This costs one short round trip." },
            { stage: draw({ b: "n-done", e: "n-act", l: "TLS 1.3", ms: "20 ms", info: "the edge holds the certificate" }),
              note: "The TLS handshake also ends at the edge. One more round trip of <code>10 ms</code>." },
            { stage: draw({ b: "n-done", e: "n-act", l: "page", lb: true, ms: "50 ms", info: "60 KB from the cache: 3 round trips" }),
              note: "The page is in the edge cache. Slow start needs three round trips for <code>60 KB</code>. Without the edge this page took <code>1400 ms</code>." },
            { stage: draw({ b: "n-act", e: "n-act", l: "POST /orders", ms: "55 ms", info: "key: cart-81" }),
              note: "Mia presses <b>Buy</b>. The request carries an idempotency key, <code>cart-81</code>. It reaches the edge on the open connection." },
            { stage: draw({ e: "n-done", o: "n-act", r: "POST /orders", ms: "195 ms", info: "warm connection: no new handshake" }),
              note: "An order must not be cached. The edge passes it on over a connection to the origin that is already open." },
            { stage: draw({ o: "n-out", e: "n-act", r: "reply lost", rb: true, rs: "e-idle", ms: "335 ms + timeout", info: "stored: order 1" }),
              note: "The origin stores the order, but the connection breaks before the reply arrives. Nobody on this side knows whether the order exists." },
            { stage: draw({ b: "n-act", e: "n-act", l: "POST again", r: "POST again", ms: "one more trip", info: "the same key: cart-81" }),
              note: "The browser's code sends the request again with the <b>same</b> key. A new key would create a second order." },
            { stage: draw({ e: "n-act", o: "n-act", r: "order 1", rb: true, ms: "about 290 ms more", info: "key cart-81 is known: nothing new is stored" }),
              note: "The origin finds <code>cart-81</code> in its table. It returns the saved result and stores nothing new." },
            { stage: draw({ b: "n-done", e: "n-done", o: "n-done", l: "order 1", lb: true, ls: "e-act", ms: "page 50 ms, order about 300 ms", info: "orders stored: 1" }),
              note: "<b>Conclusion.</b> The edge shortens every round trip for what it can keep or pre-connect. The idempotency key makes the retry safe. They solve two different problems." },
        ];
    },
};

/* ---- question animations, batch 1 ---- */

VIZ["q-1-ip-but-not-name"] = {
    title: "IP works, name fails: which layer is broken?",
    legend: [["lg-act", "testing now"], ["lg-done", "proven to work"], ["lg-out", "broken"], ["lg-idle", "not tested"]],
    build() {
        const draw = (states, lines, names = ["link", "network", "transport", "application"]) => {
            let s = capHTML(20, 22, "your service → database", "start");
            names.forEach((n, i) => (s += boxHTML(20 + i * 158, 36, 146, 42, n, states[i] || "n-idle")));
            lines.forEach((t, i) => (s += capHTML(330, 110 + i * 20, t)));
            return svgHTML(660, 160, s);
        };
        const ok3 = ["n-done", "n-done", "n-done"];
        return [
            { stage: draw([], ["by IP: the database answers", "by hostname: the connection fails"]), note: "Your service can reach the database by <b>IP address</b> but not by hostname. One works and one does not, and that difference is the clue." },
            { stage: draw(["n-done"], ["frames leave this machine", "and replies come back"]), note: "A working IP connection sends frames out and gets replies. So the <b>link layer</b> is fine." },
            { stage: draw(["n-done", "n-done"], ["ip route get 10.0.4.21", "ping -c2 10.0.4.21"]), note: "Routing works too: there is a route to <code>10.0.4.21</code> and the far end answers. The <b>network layer</b> is fine." },
            { stage: draw(ok3, ["nc -vz 10.0.4.21 5432", "the port is open"]), note: "<code>nc -vz</code> shows that port <code>5432</code> accepts connections. The <b>transport layer</b> is fine, firewalls on the path included." },
            { stage: draw([...ok3, "n-act"], ["dig +short db.internal", "resolvectl query db.internal"]), note: "Only one step is left: turning the name into an address. Test it with <code>dig</code> and <code>resolvectl query</code>." },
            { stage: draw([...ok3, "n-out"], ["db.internal → no usable address", "DNS is the failing step"]), note: "The name does not resolve. That step is <b>DNS</b>, an application-layer service, so the fault is at the top of the stack." },
            { stage: draw(["n-act", "n-idle", "n-idle"], ["where can the fault be?", "check these three"], ["resolver config", "DNS server", "DNS record"]), note: "First suspect: the <b>resolver configuration</b> on this machine. Is it asking the right DNS server?" },
            { stage: draw(["n-idle", "n-act", "n-act"], ["where can the fault be?", "never routing or firewalls"], ["resolver config", "DNS server", "DNS record"]), note: "Then the <b>DNS server</b> and the <b>record</b> itself. Routing and firewall rules are already proven, so leave them alone." },
            { stage: draw([...ok3, "n-out"], ["working IP + failing name = DNS", "a two-line diagnosis"]), note: "<b>Conclusion.</b> Reaching it by IP proves link, network and transport. Only name resolution failed, so look at DNS and nowhere else." },
        ];
    },
};

VIZ["q-2-same-switch-no-ping"] = {
    title: "Two hosts on one switch cannot ping",
    legend: [["lg-act", "checking now"], ["lg-done", "ruled out or fine"], ["lg-out", "fault here"], ["lg-idle", "not checked"]],
    build() {
        const draw = ({ a = "n-idle", b = "n-idle", sw = "n-idle", gw = "n-idle", gwl = "gateway", wire = "e-idle", arp = "ARP: ?", as = "n-idle", lines = [] }) => {
            let s = boxHTML(20, 20, 140, 44, "host A", a) + boxHTML(260, 20, 140, 44, "switch", sw) + boxHTML(500, 20, 140, 44, "host B", b);
            s += arrowHTML(162, 42, 256, 42, wire) + arrowHTML(402, 42, 496, 42, wire);
            s += boxHTML(260, 82, 140, 34, gwl, gw) + boxHTML(20, 82, 190, 34, arp, as);
            lines.forEach((t, i) => (s += capHTML(330, 146 + i * 20, t)));
            return svgHTML(660, 190, s);
        };
        return [
            { stage: draw({ a: "n-out", b: "n-out", lines: ["same switch, same subnet", "ping fails"] }), note: "Host A and host B are plugged into the same switch, in the same subnet, yet they cannot ping each other." },
            { stage: draw({ gw: "n-done", gwl: "not involved", lines: ["traffic goes switch to host", "no routing at all"] }), note: "Same subnet means <b>no routing</b>. The gateway, the routing table and forwarding firewall rules are all irrelevant." },
            { stage: draw({ a: "n-act", b: "n-act", gw: "n-done", gwl: "not involved", lines: ["ip -brief addr", "do both agree on address and mask?"] }), note: "Run <code>ip -brief addr</code> on both. If the masks disagree, one host thinks the other is remote and sends via the gateway." },
            { stage: draw({ a: "n-act", gw: "n-done", gwl: "not involved", as: "n-act", arp: "ip neigh", lines: ["ip neigh flush all", "force a fresh ARP round"] }), note: "Next read the ARP cache with <code>ip neigh</code>. Flush it first with <code>ip neigh flush all</code> for a clean test." },
            { stage: draw({ a: "n-act", sw: "n-act", b: "n-act", wire: "e-act", arp: "ARP request", as: "n-act", lines: ["sudo tcpdump -ni eth0 arp", "watch the question and the reply"] }), note: "Ping again and watch the wire with <code>tcpdump</code>. The ARP cache state now splits the problem in two." },
            { stage: draw({ a: "n-act", b: "n-out", arp: "INCOMPLETE", as: "n-out", lines: ["case 1: the ARP request gets no reply", "the fault is at layer 2"] }), note: "Case 1: the entry is <code>INCOMPLETE</code>. Nothing replied to the ARP request." },
            { stage: draw({ sw: "n-out", b: "n-out", wire: "e-idle", arp: "INCOMPLETE", as: "n-out", lines: ["check: physical link, VLAN mismatch,", "host firewall blocking ARP"] }), note: "So check the <b>physical link</b>, the <b>VLAN</b> on the switch ports, and a host firewall that blocks ARP." },
            { stage: draw({ a: "n-done", sw: "n-done", b: "n-out", wire: "e-done", arp: "REACHABLE", as: "n-done", lines: ["case 2: frames arrive, ping still fails", "a host firewall drops ICMP"] }), note: "Case 2: the entry resolves but ping still fails. Frames are arriving, so a <b>host firewall</b> is dropping ICMP." },
            { stage: draw({ a: "n-out", sw: "n-done", gw: "n-out", gwl: "used wrongly", arp: "no entry for B", lines: ["case 3: the masks disagree", "one host sends via the gateway"] }), note: "Case 3: the masks disagree. One host treats the other as remote, so it asks ARP for the gateway and not for its neighbour." },
            { stage: draw({ a: "n-done", sw: "n-done", b: "n-done", wire: "e-done", arp: "ARP decides", as: "n-done", lines: ["INCOMPLETE → link, VLAN, ARP blocked", "REACHABLE → ICMP filtered"] }), note: "<b>Conclusion.</b> Ignore routing. Check address and mask, then the ARP cache: its state tells you whether layer 2 is broken or only ICMP is filtered." },
        ];
    },
};

VIZ["q-3-carve-slash16"] = {
    title: "Carving 10.20.0.0/16 into /19 subnets",
    legend: [["lg-act", "assigned now"], ["lg-done", "assigned"], ["lg-cmp", "held in reserve"], ["lg-idle", "not yet assigned"]],
    build() {
        const NAMES = ["public-a", "private-a", "public-b", "private-b", "public-c", "private-c"];
        const THIRD = [0, 32, 64, 96, 128, 160, 192, 224];
        const draw = (n, fresh, reserve, lines) => {
            let s = capHTML(20, 20, "VPC 10.20.0.0/16", "start");
            THIRD.forEach((t, i) => {
                const x = 20 + (i % 4) * 158;
                const y = 32 + Math.floor(i / 4) * 72;
                const state = fresh.includes(i) ? "n-act" : i < n ? "n-done" : reserve && i > 5 ? "n-cmp" : "n-idle";
                const label = i < n ? NAMES[i] : reserve && i > 5 ? "reserve" : "/19";
                s += boxHTML(x, y, 146, 40, label, state, `10.20.${t}.0/19`);
            });
            lines.forEach((t, i) => (s += capHTML(330, 190 + i * 20, t)));
            return svgHTML(660, 222, s);
        };
        const whole = () => svgHTML(660, 222, capHTML(20, 20, "VPC 10.20.0.0/16", "start") + boxHTML(20, 32, 620, 112, "10.20.0.0/16", "n-idle") + capHTML(330, 190, "need: 3 zones × (public + private) = 6 subnets"));
        return [
            { stage: whole(), note: "You have <code>10.20.0.0/16</code> and need three availability zones, each with a public and a private subnet: <b>six</b> subnets." },
            { stage: draw(0, [], false, ["borrow 3 bits: 2³ = 8 blocks", "each /19 has 8,190 usable hosts"]), note: "Borrow <b>three bits</b>: <code>/16</code> becomes <code>/19</code>, giving 8 blocks. Each step in the third octet is 32." },
            { stage: draw(2, [0, 1], false, ["zone a: 2 subnets", "10.20.0.1 to 10.20.63.254"]), note: "Zone a takes the first two blocks: <code>public-a</code> and <code>private-a</code>." },
            { stage: draw(4, [2, 3], false, ["zone b: 2 subnets", "10.20.64.1 to 10.20.127.254"]), note: "Zone b takes the next two: <code>public-b</code> and <code>private-b</code>." },
            { stage: draw(6, [4, 5], false, ["zone c: 2 subnets", "10.20.128.1 to 10.20.191.254"]), note: "Zone c takes two more. All six subnets are placed, with no overlap." },
            { stage: draw(6, [], true, ["2 blocks left for growth", "10.20.192.0 to 10.20.255.255"]), note: "Two <code>/19</code> blocks stay empty. They are room for growth, so leave the gap on purpose." },
            { stage: draw(6, [1], true, ["too small and it fills up", "resize = rebuild what is in it"]), note: "Why so large? A subnet <b>cannot be resized</b> once it holds resources. If it is too small you have to rebuild." },
            { stage: draw(6, [], false, ["a peered network must not overlap", "so choose the whole range with care"]), note: "Also plan for <b>peering</b>: another network you connect to later must not use an overlapping range. Do not grab space you may need elsewhere." },
            { stage: draw(6, [1], true, ["10.20.36.9 in 10.20.32.0/19?", "yes: private-a"]), note: "A router's membership test: <code>10.20.36.9</code> falls between <code>10.20.32.0</code> and <code>10.20.63.255</code>, so it is in <code>private-a</code>." },
            { stage: draw(6, [], true, ["6 × /19 used, 2 × /19 spare", "generous now, no rebuild later"]), note: "<b>Conclusion.</b> Allocate a large block, subnet it sparsely and leave gaps: six <code>/19</code>s used, two spare. Resizing and overlapping ranges are costly to fix." },
        ];
    },
};

VIZ["q-4-stale-connection"] = {
    title: "The connection that goes stale overnight",
    legend: [["lg-act", "sending now"], ["lg-done", "healthy"], ["lg-out", "lost or broken"], ["lg-idle", "idle"]],
    build() {
        const draw = ({ w = "ESTABLISHED", ws = "n-done", n = "mapping kept", ns = "n-done", d = "ESTABLISHED", ds = "n-done", l = "e-idle", r = "e-idle", lines = [] }) => {
            let s = boxHTML(20, 30, 150, 48, "worker", ws, w) + boxHTML(255, 30, 150, 48, "NAT gateway", ns, n) + boxHTML(490, 30, 150, 48, "database", ds, d);
            s += arrowHTML(172, 54, 251, 54, l) + arrowHTML(407, 54, 486, 54, r);
            lines.forEach((t, i) => (s += capHTML(330, 128 + i * 20, t)));
            return svgHTML(660, 172, s);
        };
        return [
            { stage: draw({ l: "e-act", r: "e-act", ws: "n-act", lines: ["daytime: queries flow", "NAT idle timeout: 350 s"] }), note: "The worker talks to the database through a <b>NAT gateway</b>, which remembers a mapping for the connection. Cloud NAT often has a 350 s idle timeout." },
            { stage: draw({ ns: "n-idle", n: "idle 300 s", ws: "n-idle", ds: "n-idle", lines: ["night: nothing is sent", "the idle timer is running"] }), note: "Overnight the worker has nothing to do. No packet crosses the NAT, so its idle timer keeps counting." },
            { stage: draw({ ns: "n-out", n: "mapping deleted", lines: ["350 s of silence", "neither end is told"] }), note: "After the timeout the NAT <b>silently deletes</b> the mapping. Both ends still believe the connection is <code>ESTABLISHED</code>." },
            { stage: draw({ ns: "n-out", n: "no mapping", ws: "n-act", l: "e-act", lines: ["morning: first query is sent", "it goes into a void"] }), note: "The next query is sent. The NAT no longer knows this connection, so the query never reaches the database." },
            { stage: draw({ ns: "n-out", n: "no mapping", ws: "n-out", w: "waiting", l: "e-act", lines: ["TCP retransmits, again and again", "the query blocks for minutes"] }), note: "The worker blocks while TCP retransmits. It gives up only minutes later. A retry alone does not help: the first query after a gap is always lost." },
            { stage: draw({ ws: "n-act", w: "keep-alive on", ns: "n-done", n: "new mapping", lines: ["fix: probe after 60 s idle", "then every 15 s, at most 4 failures"] }), note: "The fix: enable TCP <b>keep-alive</b> with <code>TCP_KEEPIDLE 60</code>, well below 350 s. A connection pool that recycles idle connections also works." },
            { stage: draw({ ws: "n-act", w: "probe", l: "e-act", r: "e-act", n: "timer reset", lines: ["60 s idle: a small probe crosses", "60 is far below 350"] }), note: "After 60 idle seconds the worker sends a probe. It passes through the NAT and resets the idle timer." },
            { stage: draw({ l: "e-done", r: "e-done", n: "mapping kept", lines: ["all night: probes answered", "the mapping never expires"] }), note: "The database answers each probe. All night the NAT sees traffic often enough to keep the mapping." },
            { stage: draw({ ws: "n-act", w: "notices it", ds: "n-out", d: "really dead", l: "e-act", ns: "n-idle", lines: ["60 s + 4 × 15 s", "detected in about 2 minutes"] }), note: "A bonus: if the peer is truly dead, four failed probes end the connection in about <b>2 minutes</b> instead of about 15." },
            { stage: draw({ lines: ["send more often than the idle timeout", "keep-alive, ping or pool recycling"] }), note: "<b>Conclusion.</b> A NAT or load balancer forgets idle connections without telling anyone. Send traffic more often than its timeout." },
        ];
    },
};

VIZ["q-5-recv-exactly"] = {
    title: "Reading a length-prefixed message in pieces",
    legend: [["lg-act", "just arrived"], ["lg-done", "in the buffer"], ["lg-out", "connection lost"], ["lg-idle", "not yet arrived"]],
    build() {
        const HEAD = ["00", "00", "00", "05"];
        const BODY = ["h", "e", "l", "l", "o"];
        const draw = (h, hf, b, bf, call, state = "n-idle", bad = false) => {
            let s = capHTML(20, 20, "header: 4 bytes", "start") + capHTML(330, 20, "payload", "start");
            HEAD.forEach((v, i) => (s += boxHTML(20 + i * 60, 30, 52, 40, i < h ? v : "?", i >= h ? (bad ? "n-out" : "n-idle") : i >= h - hf ? "n-act" : "n-done")));
            BODY.forEach((v, i) => (s += boxHTML(330 + i * 62, 30, 54, 40, i < b ? v : "?", i >= b ? (bad ? "n-out" : "n-idle") : i >= b - bf ? "n-act" : "n-done")));
            s += boxHTML(130, 98, 400, 38, call, state);
            return svgHTML(660, 150, s);
        };
        return [
            { stage: draw(0, 0, 0, 0, "need 4 header bytes"), note: "The sender wrote a 4-byte length, here <code>5</code>, then the 5 bytes <code>hello</code>. TCP keeps the order but not the message boundaries." },
            { stage: draw(3, 3, 0, 0, "recv(4) returns 3 bytes", "n-act"), note: "<code>recv(4)</code> means \"<b>up to</b> 4 bytes\". Only 3 have arrived, so it returns 3. One call would leave you with a broken header." },
            { stage: draw(3, 0, 0, 0, "len(buf) = 3, still short"), note: "<code>recv_exactly</code> appends them to <code>buf</code>. <code>3 &lt; 4</code>, so the loop runs again and asks for just 1 more byte." },
            { stage: draw(4, 1, 0, 0, "recv(1) returns 1 byte", "n-act"), note: "The last header byte arrives. The buffer now holds exactly 4 bytes." },
            { stage: draw(4, 0, 0, 0, "length = 5, under 10 MB", "n-done"), note: "<code>struct.unpack(\"!I\", ...)</code> reads the length: 5. It is checked against a 10 MB limit, because a length off the wire is never trusted." },
            { stage: draw(4, 0, 2, 2, "recv(5) returns 2 bytes", "n-act"), note: "Now read the payload the same way. <code>recv(5)</code> returns only <code>he</code>." },
            { stage: draw(4, 0, 5, 3, "recv(3) returns 3 bytes", "n-act"), note: "The loop asks for the 3 missing bytes and gets <code>llo</code>." },
            { stage: draw(4, 0, 5, 0, "return b\"hello\"", "n-done"), note: "5 of 5 bytes are present, so the message is complete. No byte of the next message was taken, because each call asked only for what was missing." },
            { stage: draw(4, 0, 2, 0, "recv returns empty: raise error", "n-out", true), note: "Other ending: the peer closes after <code>he</code>. <code>recv</code> returns empty bytes, and the code raises <code>ConnectionError</code> instead of looping forever." },
            { stage: draw(4, 0, 5, 0, "loop until exactly n bytes", "n-done"), note: "<b>Conclusion.</b> <code>recv(n)</code> may return fewer than <code>n</code> bytes. Loop until you have exactly the header, then exactly the length it announces." },
        ];
    },
};

VIZ["q-6-port-exhaustion"] = {
    title: "Running out of source ports",
    legend: [["lg-act", "happening now"], ["lg-done", "healthy"], ["lg-cmp", "held in TIME_WAIT"], ["lg-out", "failing"], ["lg-idle", "free"]],
    build() {
        const draw = ({ used = 0, state = "n-cmp", app = "n-idle", call = "request", api = "n-done", line = "e-idle", label = "ports in TIME_WAIT: 0", lines = [] }) => {
            let s = boxHTML(20, 24, 160, 46, "your service", app, call) + boxHTML(480, 24, 160, 46, "internal API", api, "fixed IP and port");
            s += arrowHTML(182, 47, 476, 47, line);
            s += capHTML(20, 112, "about 28,000 source ports", "start");
            for (let i = 0; i < 6; i++) s += boxHTML(20 + i * 104, 122, 98, 30, "", i < used ? state : "n-idle");
            s += capHTML(330, 172, label);
            lines.forEach((t, i) => (s += capHTML(330, 194 + i * 19, t)));
            return svgHTML(660, 222, s);
        };
        return [
            { stage: draw({ app: "n-act", line: "e-act", call: "new connection", lines: ["every request: connect, ask, close"] }), note: "The service opens a <b>new TCP connection</b> for every request and closes it afterwards. The API itself is fine." },
            { stage: draw({ used: 1, call: "close", label: "this port: TIME_WAIT for about 60 s", lines: ["the four-tuple cannot be reused yet"] }), note: "Each close leaves a <code>TIME_WAIT</code> holding that four-tuple for around a minute. Three of its four values are fixed, so only the source port can vary." },
            { stage: draw({ used: 1, app: "n-act", line: "e-act", label: "about 4,700 held after 10 s", lines: ["470 new connections per second"] }), note: "Under load, take about <code>470</code> new connections per second. After 10 seconds some 4,700 ports are waiting." },
            { stage: draw({ used: 3, app: "n-act", line: "e-act", label: "about 14,100 held after 30 s", lines: ["none are released yet"] }), note: "After 30 seconds half the range is taken. No port has been released, because none is a minute old." },
            { stage: draw({ used: 6, app: "n-act", line: "e-act", label: "about 28,000 held at 60 s", lines: ["ports are taken as fast as they return"] }), note: "Near 60 seconds the range is full: <code>470 × 60</code> is about 28,000. Ports are used at least as fast as they come back." },
            { stage: draw({ used: 6, state: "n-out", app: "n-out", api: "n-idle", call: "cannot connect", label: "no free source port", lines: ["\"cannot assign requested address\""] }), note: "The next connect finds no free port and fails with <b>cannot assign requested address</b>. No packet reaches the API." },
            { stage: draw({ used: 4, app: "n-act", line: "e-act", call: "wider range", label: "more ports, same leak", lines: ["ip_local_port_range: a stopgap"] }), note: "Widening <code>ip_local_port_range</code> buys only a small multiple. Enough load fills the larger range too." },
            { stage: draw({ used: 1, state: "n-done", app: "n-act", line: "e-done", call: "one Session", label: "a few connections held open", lines: ["keep-alive: requests share sockets"] }), note: "The fix: <b>pool and reuse</b> connections. One <code>requests.Session</code> keeps sockets alive, up to <code>pool_maxsize=100</code> per host." },
            { stage: draw({ used: 1, state: "n-done", app: "n-done", line: "e-done", call: "470 requests/s", label: "a handful of ports in use", lines: ["no handshake and no TIME_WAIT per call"] }), note: "The same 470 requests per second now ride on a handful of open connections, so ports are no longer used up." },
            { stage: draw({ used: 1, state: "n-done", app: "n-done", line: "e-done", call: "reuse", label: "connections reused, ports free", lines: ["new connection per call → exhaustion", "pooled connections → stable"] }), note: "<b>Conclusion.</b> The error is local: source ports are tied up in <code>TIME_WAIT</code>. Reuse connections; do not just enlarge the port range." },
        ];
    },
};

VIZ["q-7-lost-last-packet"] = {
    title: "Losing a middle packet versus the last one",
    legend: [["lg-act", "sent now"], ["lg-done", "arrived"], ["lg-out", "lost"], ["lg-idle", "not sent"]],
    build() {
        const draw = (title, st, sender, ss, ack, as = "n-idle") => {
            let s = capHTML(20, 20, title, "start");
            st.forEach((c, i) => (s += boxHTML(20 + i * 105, 32, 92, 40, "pkt " + (i + 1), c)));
            s += boxHTML(20, 100, 300, 40, sender, ss) + boxHTML(340, 100, 300, 40, ack, as);
            return svgHTML(660, 154, s);
        };
        const I = "n-idle", A = "n-act", D = "n-done", L = "n-out";
        const BIG = "large download", SM = "small reply: 3 packets";
        return [
            { stage: draw(BIG, [A, A, A, A, A, I], "sending a long stream", A, "no ACKs yet"), note: "In a large download the sender keeps many packets in flight, one after another." },
            { stage: draw(BIG, [D, L, A, A, A, I], "keeps sending", A, "ACK: have pkt 1"), note: "Packet 2 is <b>lost</b>. The packets behind it are still on their way." },
            { stage: draw(BIG, [D, L, D, A, A, A], "keeps sending", A, "duplicate ACK 1", A), note: "Packet 3 arrives. The receiver is still missing 2, so it repeats its last ACK: the first duplicate." },
            { stage: draw(BIG, [D, L, D, D, D, A], "3 duplicates seen", A, "duplicate ACK 3", L), note: "Packets 4 and 5 bring duplicates 2 and 3. Three duplicate ACKs tell the sender that packet 2 is missing." },
            { stage: draw(BIG, [D, A, D, D, D, D], "resend pkt 2 now", A, "about 1 round trip", D), note: "The sender <b>retransmits at once</b>, about one round trip after the loss. The download barely notices." },
            { stage: draw(SM, [A, A, A], "reply sent", A, "no ACKs yet"), note: "Now a small API reply of three packets. This time the <b>last</b> one is going to be lost." },
            { stage: draw(SM, [D, D, L], "nothing left to send", I, "ACK: have pkt 2"), note: "Packets 1 and 2 are acknowledged. Packet 3 is lost, and there is nothing after it." },
            { stage: draw(SM, [D, D, L], "waiting for the timer", L, "no duplicate ACKs", L), note: "No later packet arrives, so the receiver sends <b>no duplicate ACK</b>. The sender gets no hint at all." },
            { stage: draw(SM, [D, D, L], "timer: 200 ms or more", L, "visible pause", L), note: "Only the retransmission timer can notice this. On Linux it is at least <code>200 ms</code>, and the user waits." },
            { stage: draw(SM, [D, D, A], "timer fired: resend pkt 3", A, "reply completes", D), note: "The timer fires and packet 3 is sent again. The reply is complete, but late." },
            { stage: draw(SM, [D, D, D], "middle loss: duplicate ACKs", D, "tail loss: timer only", L), note: "<b>Conclusion.</b> Later packets reveal a loss quickly; a lost last packet leaves only the timer. Small replies are mostly \"last packet\", so APIs feel loss much more." },
        ];
    },
};

VIZ["q-8-window-limits-scp"] = {
    title: "Why scp gets 6 Mbit/s on a 1 Gbit/s link",
    legend: [["lg-act", "working out now"], ["lg-done", "fills the pipe"], ["lg-out", "too small"], ["lg-idle", "unused"]],
    build() {
        const draw = ({ win, share, state, rate, lines = [] }) => {
            let s = capHTML(20, 20, "pipe: 1 Gbit/s × 80 ms RTT", "start");
            s += boxHTML(20, 32, 620, 40, "", "n-idle");
            if (share) s += boxHTML(20, 32, Math.max(8, Math.round(620 * share)), 40, "", state);
            s += boxHTML(20, 90, 250, 40, win, state) + boxHTML(390, 90, 250, 40, rate, state);
            s += arrowHTML(274, 110, 386, 110, "e-act");
            lines.forEach((t, i) => (s += capHTML(330, 158 + i * 20, t)));
            return svgHTML(660, 200, s);
        };
        const SMALL = 64 / 10000;
        return [
            { stage: draw({ win: "window: ?", state: "n-idle", rate: "about 6 Mbit/s", lines: ["the link is not busy", "one scp transfer"] }), note: "Two data centres share a <code>1 Gbit/s</code> link with <code>80 ms</code> RTT. One <code>scp</code> reaches only 6 Mbit/s although the link is idle." },
            { stage: draw({ win: "need: 10 MB", share: 1, state: "n-act", rate: "1 Gbit/s", lines: ["BDP = 1 Gbit/s × 0.08 s = 10 MB"] }), note: "Compute the <b>bandwidth-delay product</b>: <code>10 MB</code> must be in flight to keep this pipe full." },
            { stage: draw({ win: "window: 64 KB", share: SMALL, state: "n-out", rate: "waits for ACKs", lines: ["64 KB of 10 MB in flight", "the rest of the pipe is empty"] }), note: "Suppose the window is <code>64 KB</code>. The sender puts 64 KB on the wire, then must stop until ACKs return." },
            { stage: draw({ win: "window: 64 KB", share: SMALL, state: "n-out", rate: "about 6.5 Mbit/s", lines: ["64 KB ÷ 0.08 s", "matches what you observe"] }), note: "<code>64 KB ÷ 0.08 s</code> is about <b>6.5 Mbit/s</b>. That matches the measurement, so the window is the bottleneck." },
            { stage: draw({ win: "stuck at 64 KB", share: SMALL, state: "n-act", rate: "why?", lines: ["scaling off, stripped by a middlebox,", "or a small fixed socket buffer"] }), note: "64 KB is the largest window without <b>window scaling</b>. So scaling is off or stripped, or the socket buffer is fixed small." },
            { stage: draw({ win: "window: 1024 KB", share: 1024 / 10000, state: "n-act", rate: "104.9 Mbit/s", lines: ["scaling on, buffers still modest"] }), note: "Enable scaling and raise the buffer limits. With <code>1024 KB</code> the transfer reaches 104.9 Mbit/s: better, but still not full." },
            { stage: draw({ win: "window: 16384 KB", share: 1, state: "n-done", rate: "link: 1 Gbit/s", lines: ["window allows 1677.7 Mbit/s", "the link is now the limit"] }), note: "With <code>16384 KB</code> the window would allow 1677.7 Mbit/s. That is more than the link, so the window no longer limits you." },
            { stage: draw({ win: "parallel streams", share: 0.5, state: "n-act", rate: "adds up", lines: ["each stream has its own window"] }), note: "You can also sidestep the limit with <b>parallel streams</b>: each has its own window, and their throughput adds up." },
            { stage: draw({ win: "one lost packet", share: 0.5, state: "n-out", rate: "slow recovery", lines: ["one segment per 80 ms: minutes", "CUBIC: much quicker, still seconds"] }), note: "Watch for loss on such a path. Regrowing a large window one segment per 80 ms takes minutes; Linux's default <code>CUBIC</code> still needs seconds." },
            { stage: draw({ win: "window ≥ 10 MB", share: 1, state: "n-done", rate: "pipe stays full", lines: ["throughput = window ÷ RTT", "nothing was broken"] }), note: "<b>Conclusion.</b> On a long fast path, throughput is capped at window ÷ RTT. Compare the window with the bandwidth-delay product before blaming the link." },
        ];
    },
};

VIZ["q-9-ttl-expiry"] = {
    title: "Why some users still reach the old server",
    legend: [["lg-act", "changing now"], ["lg-done", "has the new address"], ["lg-cmp", "cached old address"], ["lg-out", "stuck on old"], ["lg-idle", "nothing cached"]],
    build() {
        const draw = (when, auth, as, list, names = ["resolver A", "resolver B", "resolver C"]) => {
            let s = capHTML(20, 20, when, "start") + boxHTML(230, 30, 200, 40, auth, as, "authoritative server");
            list.forEach(([label, state], i) => (s += boxHTML(20 + i * 215, 114, 190, 40, label, state, names[i])));
            return svgHTML(660, 178, s);
        };
        const O = "n-cmp", N = "n-done", A = "n-act", X = "n-out";
        return [
            { stage: draw("before the change (example TTL: 1 hour)", "old address", "n-idle", [["old, 10 min left", O], ["old, 50 min left", O], ["empty", "n-idle"]]), note: "Each resolver cached the record when it happened to ask. With a TTL of, say, 1 hour, A has 10 minutes left, B has 50, and C has nothing." },
            { stage: draw("minute 0: you change the record", "new address", A, [["old, 10 min left", O], ["old, 50 min left", O], ["empty", "n-idle"]]), note: "You point the domain at the new server. Only the authoritative server knows. <b>Nothing is pushed</b> to any cache." },
            { stage: draw("minute 1: a user behind C asks", "new address", N, [["old, 9 min left", O], ["old, 49 min left", O], ["new", A]]), note: "Resolver C had no copy, so it asks and gets the new address. Its users reach the new server immediately." },
            { stage: draw("minute 1: users behind A and B ask", "new address", N, [["old, 9 min left", A], ["old, 49 min left", A], ["new", N]]), note: "A and B answer from their caches with the <b>old</b> address. They do not ask again until their TTL runs out." },
            { stage: draw("minute 10: A's copy expires", "new address", N, [["new", A], ["old, 40 min left", O], ["new", N]]), note: "A's countdown reaches zero. It asks again and learns the new address." },
            { stage: draw("minute 50: B's copy expires", "new address", N, [["new", N], ["new", A], ["new", N]]), note: "B switches 40 minutes after A. Same record, different start times, so different expiry times." },
            { stage: draw("later: client caches", "new address", N, [["pooled socket", X], ["old JVM", X], ["browser cache", O]], ["client 1", "client 2", "client 3"]), note: "Some clients hold on longer: connection pools keep the first address, some old JVMs cached forever, and browsers have their own cache." },
            { stage: draw("plan ahead: lower the TTL first", "short TTL", A, [["expires soon", O], ["expires soon", O], ["expires soon", O]]), note: "Next time, <b>lower the TTL in advance</b>, and wait for the old long TTL to pass before changing the address." },
            { stage: draw("during the move: both servers run", "new address", N, [["old server ok", O], ["new server ok", N], ["new server ok", N]], ["user behind A", "user behind B", "user behind C"]), note: "Keep the <b>old server running</b> until the longest TTL has passed, so users with cached answers are still served." },
            { stage: draw("records expire; nothing propagates", "new address", N, [["new", N], ["new", N], ["new", N]]), note: "<b>Conclusion.</b> \"DNS propagation\" is really separate caches expiring at separate times. Lower the TTL early and keep the old server up." },
        ];
    },
};

VIZ["q-10-safe-to-retry"] = {
    title: "Which requests are safe to retry?",
    legend: [["lg-act", "sent now"], ["lg-done", "safe"], ["lg-out", "harmful"], ["lg-idle", "waiting"]],
    build() {
        const REQS = ["GET", "PUT", "DELETE", "POST"];
        const draw = (st, req, rs, server, ss) => {
            let s = "";
            REQS.forEach((r, i) => (s += boxHTML(20 + i * 158, 20, 146, 36, r, st[i] || "n-idle")));
            s += boxHTML(20, 88, 250, 44, req, rs, "client") + boxHTML(390, 88, 250, 44, server, ss, "server state");
            s += arrowHTML(274, 110, 386, 110, rs === "n-act" ? "e-act" : "e-idle");
            return svgHTML(660, 156, s);
        };
        const D = "n-done", A = "n-act", X = "n-out", I = "n-idle";
        return [
            { stage: draw([], "request timed out", X, "done or not?", I), note: "After a timeout you do not know whether the server did the work. So ask: is doing it <b>twice</b> harmful?" },
            { stage: draw([A], "GET /order/7 again", A, "order 7 unchanged", D), note: "<code>GET /order/7</code> only reads. Reading twice changes nothing." },
            { stage: draw([D, A], "PUT /order/7", A, "order 7 = new value", D), note: "<code>PUT /order/7</code> sets the order to a given value. Say the first try worked." },
            { stage: draw([D, D], "PUT /order/7 again", A, "same value", D), note: "Setting the same value again leaves the same result. <code>PUT</code> is <b>idempotent</b>." },
            { stage: draw([D, D, A], "DELETE /order/7", A, "order 7 gone", D), note: "<code>DELETE /order/7</code> removes the order. Say the reply was lost afterwards." },
            { stage: draw([D, D, D], "DELETE /order/7 again", A, "still gone", D), note: "Deleting again leaves it gone. The reply may differ, but the server state is the same, so it is safe." },
            { stage: draw([D, D, D, A], "POST /orders", A, "1 new order", D), note: "<code>POST /orders</code> creates an order. The server did it, but the reply timed out." },
            { stage: draw([D, D, D, X], "POST /orders again", A, "2 orders!", X), note: "A blind retry creates a <b>second order</b>. <code>POST</code> is not idempotent." },
            { stage: draw([D, D, D, A], "POST + key abc", A, "1 order, key saved", D), note: "Make it safe with an <b>idempotency key</b>: the client sends a unique ID, say <code>abc</code>, and the server remembers it." },
            { stage: draw([D, D, D, D], "retry with key abc", A, "still 1 order", D), note: "On the retry the server recognises <code>abc</code> and returns the first result again, creating nothing." },
            { stage: draw([D, D, D, D], "retry is safe", D, "no duplicates", D), note: "<b>Conclusion.</b> <code>GET</code>, <code>PUT</code> and <code>DELETE</code> are idempotent, so retry them. Retry <code>POST /orders</code> only with an idempotency key." },
        ];
    },
};

/* ---- question animations, batch 2 ---- */

VIZ["q-11-missing-intermediate"] = {
    title: "Why the browser accepts a chain that your service rejects",
    legend: [["lg-act", "checking now"], ["lg-cmp", "found elsewhere"], ["lg-done", "verified"], ["lg-out", "missing or failed"], ["lg-idle", "not checked"]],
    build() {
        const draw = ({ srv = ["n-idle", ""], cli = "client", leaf = "n-idle", inter = "n-idle", root = "n-idle", interSub = "", status = "", st = "n-idle" }) => {
            let s = capHTML(200, 16, "server sends: " + (srv[1] || "nothing yet"));
            s += boxHTML(130, 26, 140, 34, "server", srv[0]);
            s += arrowHTML(200, 62, 200, 82, "e-idle");
            s += boxHTML(110, 86, 180, 34, "leaf cert", leaf);
            s += boxHTML(110, 144, 180, 34, "intermediate", inter);
            s += capHTML(300, 165, interSub, "start");
            s += boxHTML(110, 202, 180, 34, "trusted root", root);
            s += arrowHTML(200, 122, 200, 142, "e-idle") + arrowHTML(200, 180, 200, 200, "e-idle");
            s += boxHTML(20, 254, 360, 36, status || cli, st);
            return svgHTML(400, 298, s);
        };
        const F = (o, note) => ({ stage: draw(o), note });
        return [
            F({ cli: "both trust the same root CA", root: "n-done" }, "Two machines trust the same CA. A browser loads the site, but your service fails with <code>unable to get local issuer certificate</code>."),
            F({ srv: ["n-act", "the leaf only"], leaf: "n-act", root: "n-done", status: "handshake: only the leaf arrives" }, "Look at what the server really sends with <code>openssl s_client -showcerts</code>. Only the leaf arrives. The intermediate is <b>not</b> in the bundle."),
            F({ srv: ["n-idle", "the leaf only"], leaf: "n-act", inter: "n-out", root: "n-done", status: "service: who signed the leaf?", st: "n-act" }, "Your service tries to link the leaf to a root. The leaf was signed by an intermediate, and the service does not have it."),
            F({ srv: ["n-idle", "the leaf only"], leaf: "n-out", inter: "n-out", root: "n-done", status: "service: verification fails", st: "n-out" }, "Most libraries check the chain exactly as presented. The path to the root has a gap, so the service rejects a perfectly good certificate."),
            F({ srv: ["n-idle", "the leaf only"], leaf: "n-act", inter: "n-cmp", interSub: "AIA/cache", root: "n-done", status: "browser: fetches what is missing", st: "n-cmp" }, "The browser hides the fault. It fetches the intermediate through the <code>AIA</code> extension, or already has it cached."),
            F({ srv: ["n-idle", "the leaf only"], leaf: "n-done", inter: "n-cmp", interSub: "AIA/cache", root: "n-done", status: "browser: page loads", st: "n-done" }, "With the gap filled, the browser reaches the root and the page loads. So a browser is a poor test of the server's bundle."),
            F({ srv: ["n-act", "leaf + intermediate"], inter: "n-act", root: "n-done", status: "fix: add it to the chain file" }, "Fix the server: put the leaf and every intermediate in the chain file. Never add the root, because the client must already trust it."),
            F({ srv: ["n-done", "leaf + intermediate"], leaf: "n-done", inter: "n-act", root: "n-done", status: "service: checks the intermediate", st: "n-act" }, "Now the server presents both. Your service verifies the leaf against the intermediate, then moves up."),
            F({ srv: ["n-done", "leaf + intermediate"], leaf: "n-done", inter: "n-done", root: "n-done", status: "service and curl: verified", st: "n-done" }, "The chain reaches the trusted root. Confirm with <code>curl -sSv</code>, which does not fill gaps the way a browser does."),
            F({ srv: ["n-done", "leaf + intermediate"], leaf: "n-done", inter: "n-done", root: "n-done", status: "serve the full chain", st: "n-done" }, "<b>Conclusion.</b> The certificate and trust store were fine; the server's bundle was incomplete. Serve leaf plus intermediates, and test with a strict client."),
        ];
    },
};

VIZ["q-12-real-client-ip"] = {
    title: "Finding the real client IP: read X-Forwarded-For from the right",
    legend: [["lg-act", "checking now"], ["lg-done", "our proxy / answer"], ["lg-out", "not to be believed"], ["lg-idle", "not checked"]],
    build() {
        const draw = ({ head, peer, chain = [], status, st = "n-idle" }) => {
            let s = capHTML(200, 16, "X-Forwarded-For: " + head);
            s += capHTML(200, 34, "socket peer: " + peer);
            s += capHTML(200, 68, "chain = header entries + peer");
            chain.forEach(([ip, cls], i) => (s += boxHTML(10 + i * 130, 78, 120, 38, ip, cls)));
            if (!chain.length) s += boxHTML(10, 78, 380, 38, "not built yet", "n-idle");
            s += capHTML(20, 136, "left: oldest", "start") + capHTML(380, 136, "start here: right", "end");
            s += boxHTML(20, 152, 360, 36, status, st);
            return svgHTML(400, 196, s);
        };
        const HEAD = "1.2.3.4, 203.0.113.9";
        const F = (o, note) => ({ stage: draw(o), note });
        const A = "1.2.3.4", B = "203.0.113.9", P = "10.0.0.5";
        const base = { head: HEAD, peer: P };
        return [
            F({ ...base, status: "app logs show only 10.0.0.5", st: "n-out" }, "Every request seems to come from <code>10.0.0.5</code>. That is your load balancer: it ended the client's connection and opened a new one."),
            F({ ...base, chain: [[A, "n-idle"], [B, "n-idle"], [P, "n-idle"]], status: "trusted: 10.0.0.5, 10.0.0.6" }, "Build one chain: the <code>X-Forwarded-For</code> entries, then the socket peer. The client sent <code>1.2.3.4</code> itself; our proxy appended <code>203.0.113.9</code>."),
            F({ ...base, chain: [[A, "n-idle"], [B, "n-idle"], [P, "n-act"]], status: "is 10.0.0.5 our proxy?", st: "n-act" }, "Start at the right. The last entry is the peer of the socket, which nobody can fake in a header. It is <code>10.0.0.5</code>."),
            F({ ...base, chain: [[A, "n-idle"], [B, "n-idle"], [P, "n-done"]], status: "yes: drop it, move left", st: "n-done" }, "It is in the trusted set, so we believe what it appended. Remove it and look at the entry before it."),
            F({ ...base, chain: [[A, "n-idle"], [B, "n-act"], [P, "n-done"]], status: "is 203.0.113.9 our proxy?", st: "n-act" }, "The next entry is <code>203.0.113.9</code>. Our proxy wrote it down, so it is what the proxy really saw."),
            F({ ...base, chain: [[A, "n-idle"], [B, "n-done"], [P, "n-done"]], status: "no: client is 203.0.113.9", st: "n-done" }, "It is not one of our proxies, so the walk stops. This is the real client address."),
            F({ ...base, chain: [[A, "n-out"], [B, "n-done"], [P, "n-done"]], status: "1.2.3.4 is never used", st: "n-done" }, "Everything further left came from outside. Reading from the left would have logged the attacker's chosen value, <code>1.2.3.4</code>."),
            F({ head: A, peer: B, chain: [[A, "n-idle"], [B, "n-act"]], status: "bypass: peer is not ours", st: "n-act" }, "Second case: someone calls the app directly and sends <code>X-Forwarded-For: 1.2.3.4</code>. The peer is <code>203.0.113.9</code>."),
            F({ head: A, peer: B, chain: [[A, "n-out"], [B, "n-done"]], status: "client is 203.0.113.9", st: "n-done" }, "The peer is not trusted, so the walk stops at once and the header is ignored. The answer is still <code>203.0.113.9</code>."),
            F({ ...base, chain: [[A, "n-out"], [B, "n-done"], [P, "n-done"]], status: "trust only your own proxies", st: "n-done" }, "<b>Conclusion.</b> Walk from the right, skip only proxies you operate, and take the first address you do not recognise."),
        ];
    },
};

VIZ["q-13-container-timeout"] = {
    title: "curl works on the laptop, times out in a container",
    legend: [["lg-act", "comparing now"], ["lg-done", "matches"], ["lg-out", "differs"], ["lg-idle", "not checked"]],
    build() {
        const NAMES = ["DNS", "localhost", "route", "firewall"];
        const draw = ({ cls = [], lap = "laptop: ?", con = "container: ?", head = "" }) => {
            let s = capHTML(200, 16, head);
            NAMES.forEach((n, i) => (s += boxHTML(8 + i * 98, 28, 90, 36, n, cls[i] || "n-idle")));
            s += boxHTML(20, 82, 360, 36, lap, "n-idle");
            s += boxHTML(20, 126, 360, 36, con, "n-idle");
            return svgHTML(400, 170, s);
        };
        const F = (o, note) => ({ stage: draw(o), note });
        const D = "n-done";
        return [
            F({ head: "same machine, two results", lap: "laptop: curl works", con: "container: curl times out" }, "One service, one machine, two results. A timeout means silence: think <b>dropped</b> or <b>sent to the wrong place</b>, not nothing listening."),
            F({ head: "1. does the name resolve alike?", cls: ["n-act"], lap: "laptop: resolve the name", con: "container: resolve the name" }, "Compare one layer at a time. First resolve the name in both places and compare the addresses."),
            F({ head: "if the addresses differ, stop here", cls: ["n-out"], lap: "laptop: address A", con: "container: address B" }, "If the answers differ, the container is asking for another machine. Fix its DNS. If they match, go on."),
            F({ head: "2. what does localhost mean?", cls: [D, "n-act"], lap: "localhost = your machine", con: "localhost = the container" }, "Inside a container, <code>localhost</code> is the container itself. A URL that uses it reaches a different place."),
            F({ head: "3. which route does each use?", cls: [D, D, "n-act"], lap: "laptop: ip route get", con: "container: ip route get" }, "Run <code>ip route get</code> for the target address on both sides and compare the paths."),
            F({ head: "suppose the target is 172.17.5.10", cls: [D, D, "n-out"], lap: "laptop: route leaves the host", con: "but Docker owns 172.17.0.0/16" }, "Docker's <code>172.17.0.0/16</code> may overlap the target network. Then the address looks local and packets never leave the host."),
            F({ head: "4. who does the firewall admit?", cls: [D, D, D, "n-act"], lap: "laptop address: admitted", con: "container address: ?" }, "If routes are sound, check the firewall or VPN. It may see a different source address from the container."),
            F({ head: "laptop admitted, container not", cls: [D, D, D, "n-out"], lap: "laptop address: admitted", con: "container address: dropped" }, "A rule that admits only the laptop's address drops the container's packets silently, which curl shows as a timeout."),
            F({ head: "the first difference is the lead", cls: ["n-act", "n-act", "n-act", "n-act"], lap: "silence: dropped or misrouted", con: "compare layer by layer" }, "<b>Conclusion.</b> Compare laptop and container by name, <code>localhost</code>, route and firewall. The first difference explains where the packets went."),
        ];
    },
};

VIZ["q-15-wifi-retransmit"] = {
    title: "Why Wi-Fi retransmits although TCP already does",
    legend: [["lg-act", "sending"], ["lg-cmp", "waiting"], ["lg-done", "delivered"], ["lg-out", "lost"], ["lg-idle", "quiet"]],
    build() {
        const draw = ({ a = "n-idle", ap = "n-idle", b = "n-idle", w = "e-idle", e = "e-idle", head, status, st = "n-idle" }) => {
            let s = capHTML(200, 16, head);
            s += boxHTML(12, 40, 96, 40, "laptop", a) + boxHTML(152, 40, 96, 40, "Wi-Fi AP", ap) + boxHTML(292, 40, 96, 40, "server", b);
            s += arrowHTML(110, 60, 150, 60, w) + arrowHTML(250, 60, 290, 60, e);
            s += capHTML(130, 98, "radio") + capHTML(270, 98, "wired");
            s += boxHTML(20, 114, 360, 36, status, st);
            return svgHTML(400, 158, s);
        };
        const F = (o, note) => ({ stage: draw(o), note });
        return [
            F({ head: "one TCP connection, two hops", status: "TCP retransmits end to end" }, "TCP runs from laptop to server and already resends lost data. The first hop is Wi-Fi, which loses many frames. The wired hop loses almost none."),
            F({ head: "without Wi-Fi repair", a: "n-act", w: "e-act", status: "frame sent over radio" }, "First imagine Wi-Fi did not retry. The laptop sends a segment, and it goes onto the radio link."),
            F({ head: "without Wi-Fi repair", a: "n-cmp", ap: "n-out", status: "frame lost on the radio", st: "n-out" }, "The frame is lost. Only TCP can notice, and it learns this from the far end of the whole path."),
            F({ head: "without Wi-Fi repair", a: "n-cmp", b: "n-cmp", status: "TCP waits about a round trip", st: "n-cmp" }, "Repair takes at least a full round trip. TCP also treats the loss as congestion and slows down."),
            F({ head: "with Wi-Fi repair", a: "n-act", ap: "n-out", w: "e-act", status: "frame lost, no link-layer ACK", st: "n-out" }, "Now let the link layer help. The same frame is lost, but Wi-Fi expects a quick acknowledgement on this one hop and gets none."),
            F({ head: "with Wi-Fi repair", a: "n-act", ap: "n-act", w: "e-act", status: "resent within about 1 ms", st: "n-act" }, "Wi-Fi resends the frame itself, within about a millisecond. TCP has not had to do anything."),
            F({ head: "with Wi-Fi repair", a: "n-done", ap: "n-done", b: "n-done", w: "e-done", e: "e-done", status: "delivered, TCP never noticed", st: "n-done" }, "The frame crosses both hops. TCP sees no loss, so it keeps its speed. This is a cheap local repair."),
            F({ head: "why TCP is still needed", a: "n-cmp", ap: "n-out", b: "n-cmp", e: "e-idle", status: "loss beyond the radio hop", st: "n-out" }, "Wi-Fi cannot guarantee delivery: data can still be lost after its hop, or if its retries fail. Only the two ends can check that."),
            F({ head: "why TCP is still needed", a: "n-done", ap: "n-done", b: "n-done", w: "e-done", e: "e-done", status: "TCP resends end to end", st: "n-done" }, "TCP resends the missing data and the server receives it. Ethernet skips link repair because it loses almost nothing."),
            F({ head: "the end-to-end argument", a: "n-done", ap: "n-done", b: "n-done", status: "ends: reliability, middle: speed", st: "n-done" }, "<b>Conclusion.</b> The duplication is worth it. Reliability belongs at the ends; the middle may add shortcuts when local repair is much cheaper."),
        ];
    },
};

VIZ["q-16-layer-labels"] = {
    title: "Is TLS layer 6 or 7? Is QUIC layer 4?",
    legend: [["lg-act", "looking at"], ["lg-cmp", "label in a model"], ["lg-done", "answer"], ["lg-idle", "other"]],
    build() {
        const draw = ({ up = "n-idle", mid = "n-idle", low = "n-idle", m = "TLS", osi = "?", ip = "?", status, st = "n-idle" }) => {
            let s = boxHTML(100, 14, 200, 36, "application", up);
            s += boxHTML(100, 58, 200, 36, m, mid);
            s += boxHTML(100, 102, 200, 36, m === "TLS" ? "transport" : "UDP", low);
            s += capHTML(20, 160, "OSI label: " + osi, "start") + capHTML(380, 160, "TCP/IP label: " + ip, "end");
            s += boxHTML(20, 174, 360, 36, status, st);
            return svgHTML(400, 218, s);
        };
        const F = (o, note) => ({ stage: draw(o), note });
        return [
            F({ mid: "n-act", status: "which number is it?" }, "The question asks for a layer number. A good answer starts with what the protocol does, not with the number."),
            F({ mid: "n-act", low: "n-cmp", status: "below TLS: a transport", st: "n-cmp" }, "<code>TLS</code> sits on top of a transport, which carries its bytes."),
            F({ mid: "n-act", up: "n-cmp", low: "n-cmp", status: "offers a byte stream upward", st: "n-act" }, "To whatever is above, TLS offers a byte stream. That description is true in every model."),
            F({ mid: "n-cmp", osi: "presentation (6)", status: "OSI view", st: "n-cmp" }, "OSI would file TLS under presentation, layer 6."),
            F({ mid: "n-cmp", osi: "presentation (6)", ip: "application", status: "two models, two labels", st: "n-cmp" }, "The TCP/IP model puts it in the application layer. Both are defensible, so the label is loose."),
            F({ m: "QUIC", mid: "n-act", osi: "?", status: "now QUIC" }, "Apply the same method to <code>QUIC</code>. Ask what it does before asking where it goes."),
            F({ m: "QUIC", mid: "n-done", status: "streams, order, congestion", st: "n-done" }, "It provides streams, ordering and congestion control. By function, QUIC is a transport."),
            F({ m: "QUIC", mid: "n-done", low: "n-act", status: "travels inside UDP, in a library", st: "n-act" }, "Yet it travels inside <code>UDP</code> and is implemented in a library. Its position does not match a neat layer 4 box."),
            F({ m: "QUIC", mid: "n-done", up: "n-done", low: "n-done", osi: "loose", ip: "loose", status: "describe first, then label", st: "n-done" }, "<b>Conclusion.</b> Say what the protocol does, then admit the label is loose. The model is a vocabulary for conversation, not a filing system."),
        ];
    },
};

VIZ["q-17-vpn-headers"] = {
    title: "SSH over WireGuard: counting the headers",
    legend: [["lg-act", "just added"], ["lg-done", "counted"], ["lg-out", "too big"], ["lg-idle", "not yet added"]],
    build() {
        const PARTS = ["Ethernet 14", "outer IP 20", "UDP 8", "WireGuard 32", "inner IP 20", "inner TCP 20", "SSH data"];
        const draw = ({ from = 7, all = false, status, st = "n-idle", bad = false }) => {
            let s = "";
            PARTS.forEach((p, i) => {
                const x = 14 + (i % 3) * 126;
                const y = 12 + Math.floor(i / 3) * 46;
                const cls = bad && i === 6 ? "n-out" : all ? "n-done" : i < from ? "n-idle" : i === from ? "n-act" : "n-done";
                s += boxHTML(x, y, i === 6 ? 372 : 118, 36, p, cls);
            });
            s += boxHTML(20, 158, 360, 36, status, st);
            return svgHTML(400, 202, s);
        };
        const F = (o, note) => ({ stage: draw(o), note });
        return [
            F({ from: 6, status: "the file bytes to send" }, "You copy a file with SSH over a WireGuard VPN. Start with the data and wrap it, from the inside out."),
            F({ from: 5, status: "inside: 20 (32 with timestamps)" }, "The inner <code>TCP</code> header adds 20 bytes, or 32 with timestamps."),
            F({ from: 4, status: "inside: 20 + 20 = 40" }, "The inner <code>IP</code> header adds 20. This is the packet your SSH session thinks it sends."),
            F({ from: 3, status: "tunnel: 32" }, "WireGuard encrypts that whole inner packet and adds 32 bytes."),
            F({ from: 2, status: "tunnel: 32 + 8 = 40" }, "The encrypted packet travels in <code>UDP</code>, another 8 bytes."),
            F({ from: 1, status: "tunnel: 32 + 8 + 20 = 60" }, "An outer <code>IP</code> header adds 20. The tunnel costs 60 bytes inside the outer packet."),
            F({ from: 0, status: "Ethernet 14, outside the MTU" }, "Ethernet adds 14 on the link. It is not counted in the 1,500-byte limit on the IP packet."),
            F({ from: 0, all: true, status: "tunnel MTU: 1500 - 60 = 1440" }, "The outer packet must fit in 1,500 bytes, leaving <code>1440</code> for the inner packet."),
            F({ all: true, status: "default MTU 1420 (IPv6 outer)" }, "An IPv6 outer header is 20 bytes larger, so the default tunnel MTU is <code>1420</code>."),
            F({ all: true, status: "1420 - 20 - 20 = 1380 of data", st: "n-done" }, "Take off the inner IP and TCP headers: about <code>1,380</code> bytes remain for TCP data."),
            F({ bad: true, all: true, status: "a 1500-byte sender does not fit", st: "n-out" }, "A machine that does not know about the tunnel keeps sending 1,500-byte packets. They are too big, and that is the real danger."),
            F({ all: true, status: "payload about 1,380 bytes", st: "n-done" }, "<b>Conclusion.</b> Six headers wrap the data and about 1,380 bytes fit. The small overhead matters less than making senders respect the tunnel's MTU."),
        ];
    },
};

VIZ["q-18-window-limited"] = {
    title: "5.8 Mbit/s on a 1 Gbit/s link: find the limit",
    legend: [["lg-act", "working out"], ["lg-done", "fixed"], ["lg-out", "the limit"], ["lg-idle", "not known"]],
    build() {
        const draw = ({ link = "n-idle", bdp = ["?", "n-idle"], win = ["?", "n-idle"], rate = "5.8 Mbit/s", rcls = "n-out", fill = 0, fcls = "n-out", status, st = "n-idle" }) => {
            let s = boxHTML(12, 24, 120, 40, "1 Gbit/s", link, "link");
            s += boxHTML(140, 24, 120, 40, "90 ms", link, "RTT");
            s += boxHTML(268, 24, 120, 40, rate, rcls, "measured");
            s += boxHTML(60, 98, 130, 40, bdp[0], bdp[1], "needed in flight");
            s += boxHTML(210, 98, 130, 40, win[0], win[1], "window");
            s += capHTML(20, 176, "pipe", "start");
            for (let i = 0; i < 8; i++) s += boxHTML(56 + i * 41, 164, 36, 22, "", i < fill ? fcls : "n-idle");
            s += boxHTML(20, 202, 360, 36, status, st);
            return svgHTML(400, 246, s);
        };
        const F = (o, note) => ({ stage: draw(o), note });
        const BDP = ["11.25 MB", "n-act"];
        return [
            F({ status: "backup is slow: where is the limit?" }, "The backup has 1 Gbit/s available and a 90 ms round trip, yet sustains only <code>5.8 Mbit/s</code>."),
            F({ link: "n-act", bdp: BDP, status: "125 MB/s x 0.09 s = 11.25 MB", st: "n-act" }, "Bandwidth-delay product: <code>125 MB/s × 0.09 s</code> = <code>11.25 MB</code> must be in flight to fill the link."),
            F({ bdp: ["11.25 MB", "n-idle"], win: ["about 64 KB", "n-out"], fill: 1, status: "5.8 Mbit/s x 0.09 s = about 65 KB", st: "n-act" }, "Work backwards from the measured rate. It implies a window of about <code>64 KB</code>, the classic unscaled TCP maximum."),
            F({ bdp: ["11.25 MB", "n-idle"], win: ["about 64 KB", "n-out"], fill: 1, status: "window-limited, not bandwidth", st: "n-out" }, "The sender sends its small window, then waits for ACKs. Most of the pipe is empty, so more bandwidth would not help."),
            F({ bdp: ["11.25 MB", "n-idle"], win: ["512 KB", "n-act"], rate: "46.6 Mbit/s", rcls: "n-act", fill: 1, fcls: "n-act", status: "fix 1: raise socket buffer limits", st: "n-act" }, "First fix: raise the socket buffer ceilings so auto-tuning can grow the window. A <code>512 KB</code> window gives <code>46.6 Mbit/s</code>."),
            F({ bdp: ["11.25 MB", "n-idle"], win: ["4096 KB", "n-act"], rate: "372.8 Mbit/s", rcls: "n-act", fill: 3, fcls: "n-act", status: "throughput = window / RTT", st: "n-act" }, "At <code>4096 KB</code> the same link gives <code>372.8 Mbit/s</code>. Throughput rises with the window."),
            F({ bdp: ["11.25 MB", "n-done"], win: ["16384 KB", "n-done"], rate: "link full", rcls: "n-done", fill: 8, fcls: "n-done", status: "window is now above the BDP", st: "n-done" }, "A <code>16384 KB</code> window is above the BDP. The formula gives 1491.3 Mbit/s, so the 1 Gbit/s link becomes the limit."),
            F({ bdp: ["11.25 MB", "n-idle"], win: ["many", "n-act"], rate: "adds up", rcls: "n-act", fill: 5, fcls: "n-act", status: "fix 2: parallel streams", st: "n-act" }, "Second choice: run parallel streams. Each has its own window, and several windows add up."),
            F({ bdp: ["11.25 MB", "n-idle"], win: ["recovers", "n-act"], rate: "if lossy", rcls: "n-act", fill: 6, fcls: "n-act", status: "fix 3: BBR on a lossy path", st: "n-act" }, "Third, if the path also loses packets, use <b>BBR</b>. A loss-based algorithm rebuilds a large window very slowly at 90 ms per round trip."),
            F({ bdp: ["11.25 MB", "n-done"], win: ["above BDP", "n-done"], rate: "fast", rcls: "n-done", fill: 8, fcls: "n-done", status: "compute the BDP first", st: "n-done" }, "<b>Conclusion.</b> The limit was the window, not the link. Compare the window implied by the rate with the BDP before changing anything."),
        ];
    },
};

VIZ["q-19-duplex-mismatch"] = {
    title: "Duplex mismatch: fine when quiet, broken in bulk",
    legend: [["lg-act", "sending"], ["lg-done", "healthy"], ["lg-out", "collision or error"], ["lg-idle", "quiet"]],
    build() {
        const draw = ({ a = "n-idle", b = "n-idle", sa = "fixed: full", sb = "negotiating", ab = "e-idle", ba = "e-idle", status, st = "n-idle" }) => {
            let s = boxHTML(16, 30, 116, 48, "host A", a, sa) + boxHTML(268, 30, 116, 48, "host B", b, sb);
            s += arrowHTML(136, 42, 264, 42, ab) + arrowHTML(264, 68, 136, 68, ba);
            s += boxHTML(20, 116, 360, 36, status, st);
            return svgHTML(400, 160, s);
        };
        const F = (o, note) => ({ stage: draw(o), note });
        const H = { sb: "half duplex" };
        return [
            F({ sb: "auto", status: "A set by hand: 100 full" }, "One end was fixed by hand at <code>100 Mbit/s full duplex</code>. The other is left to auto-negotiate."),
            F({ b: "n-act", ba: "e-act", status: "B asks, gets no answer", st: "n-act" }, "B tries to negotiate. A has a fixed setting and does not answer."),
            F({ ...H, b: "n-out", status: "B falls back to half duplex", st: "n-out" }, "With no answer, B falls back to <b>half duplex</b>. Now the two ends disagree."),
            F({ ...H, a: "n-act", ab: "e-act", status: "light traffic: A talks alone" }, "With light traffic, one side talks at a time. A's frame arrives."),
            F({ ...H, b: "n-act", ba: "e-act", status: "then B talks alone" }, "Then B replies. They rarely overlap, so the link looks healthy and <code>ping</code> works."),
            F({ ...H, a: "n-act", b: "n-act", ab: "e-act", ba: "e-act", status: "bulk transfer: both send at once", st: "n-act" }, "A bulk transfer starts. Data flows one way and ACKs the other, so both often send at the same moment."),
            F({ ...H, a: "n-act", b: "n-out", ab: "e-act", status: "B sees a collision and stops", st: "n-out" }, "B still believes in collisions. Hearing data while it sends, it stops and retries. A, in full duplex, just carries on."),
            F({ ...H, a: "n-out", b: "n-out", status: "late collisions, CRC errors", st: "n-out" }, "Cut-off frames are lost. In <code>ethtool -S</code>, late collisions or CRC errors keep rising, and throughput collapses."),
            F({ sa: "auto", sb: "auto", a: "n-act", b: "n-act", ab: "e-act", ba: "e-act", status: "set both ends to auto", st: "n-act" }, "Put both ends on auto-negotiation, so they can talk and agree."),
            F({ sa: "full duplex", sb: "full duplex", a: "n-done", b: "n-done", ab: "e-done", ba: "e-done", status: "both send at once: no collisions", st: "n-done" }, "Both now use full duplex. Sending in both directions together is normal, and the errors stop."),
            F({ sa: "auto", sb: "auto", a: "n-done", b: "n-done", status: "never fix only one end", st: "n-done" }, "<b>Conclusion.</b> Loss only under load plus half duplex on one side points to a duplex mismatch. Auto-negotiate both ends."),
        ];
    },
};

VIZ["q-20-vlan-trunk"] = {
    title: "Same VLAN, two switches: the frame dies on the trunk",
    legend: [["lg-act", "frame here"], ["lg-done", "works"], ["lg-out", "dropped or missing"], ["lg-idle", "quiet"]],
    build() {
        const draw = ({ a = "n-idle", s1 = "n-idle", s2 = "n-idle", b = "n-idle", up = "e-idle", tr = "e-idle", down = "e-idle", allow = "10, 20", status, st = "n-idle" }) => {
            let s = boxHTML(16, 20, 130, 38, "server A", a) + boxHTML(254, 20, 130, 38, "server B", b);
            s += boxHTML(16, 96, 130, 38, "switch 1", s1) + boxHTML(254, 96, 130, 38, "switch 2", s2);
            s += arrowHTML(81, 60, 81, 94, up) + arrowHTML(319, 94, 319, 60, down) + arrowHTML(148, 115, 252, 115, tr);
            s += capHTML(200, 104, "trunk") + capHTML(200, 132, "allows " + allow) + capHTML(200, 40, "both: VLAN 30");
            s += boxHTML(20, 154, 360, 36, status, st);
            return svgHTML(400, 198, s);
        };
        const F = (o, note) => ({ stage: draw(o), note });
        return [
            F({ status: "A cannot reach B" }, "Both servers are in the same VLAN, say <code>30</code>, on different switches. Hosts on one switch can talk; these two cannot."),
            F({ a: "n-act", up: "e-act", status: "A broadcasts an ARP request", st: "n-act" }, "A needs B's MAC address, so it broadcasts an <code>ARP</code> request."),
            F({ a: "n-done", s1: "n-act", up: "e-done", status: "switch 1 has the frame", st: "n-act" }, "The access port puts the frame in VLAN 30. Switch 1 floods it within that VLAN."),
            F({ a: "n-done", s1: "n-out", tr: "e-act", status: "30 is not on the trunk list", st: "n-out" }, "The trunk forwards only the VLANs on its allowed list. It lists 10 and 20, so the frame is dropped."),
            F({ s2: "n-out", b: "n-out", status: "switch 2 never learns A's MAC", st: "n-out" }, "Confirm it: switch 2 has not learned A's MAC address and B never sees the ARP request."),
            F({ s1: "n-act", s2: "n-act", allow: "10, 20, 30", status: "add VLAN 30 to the trunk", st: "n-act" }, "Add VLAN 30 to the allowed list at both ends of the trunk. Check the native VLAN matches too."),
            F({ a: "n-act", s1: "n-done", s2: "n-act", up: "e-done", tr: "e-act", allow: "10, 20, 30", status: "the request crosses, tagged 30", st: "n-act" }, "A sends the request again. This time it crosses the trunk tagged as VLAN 30."),
            F({ s1: "n-done", s2: "n-done", b: "n-act", tr: "e-done", down: "e-act", allow: "10, 20, 30", status: "B receives it and replies", st: "n-act" }, "Switch 2 delivers it to B, which replies with its MAC address."),
            F({ a: "n-done", s1: "n-done", s2: "n-done", b: "n-done", up: "e-done", tr: "e-done", down: "e-done", allow: "10, 20, 30", status: "A and B can talk", st: "n-done" }, "Both switches learn both MAC addresses, and traffic flows."),
            F({ a: "n-done", s1: "n-done", s2: "n-done", b: "n-done", allow: "10, 20, 30", status: "check the trunk list", st: "n-done" }, "<b>Conclusion.</b> A new VLAN is easy to add on access ports and forget on the trunk. Check the allowed list, and whether MACs cross."),
        ];
    },
};

VIZ["q-21-stale-arp"] = {
    title: "After failover: the router still holds the old MAC",
    legend: [["lg-act", "sending"], ["lg-done", "up to date"], ["lg-out", "stale or dead"], ["lg-idle", "quiet"]],
    build() {
        const draw = ({ r = "n-idle", h = "n-idle", o = "n-done", n = "n-idle", rm = "old aa:01", hm = "old aa:01", rc = "n-idle", hc = "n-idle", os = "active", status, st = "n-idle" }) => {
            let s = boxHTML(16, 16, 150, 38, "router", r) + boxHTML(234, 16, 150, 38, "subnet host", h);
            s += boxHTML(16, 68, 150, 32, rm, rc) + boxHTML(234, 68, 150, 32, hm, hc);
            s += capHTML(200, 122, "virtual IP 10.0.0.50");
            s += boxHTML(16, 132, 150, 38, "node 1", o, os + ", aa:01") + boxHTML(234, 132, 150, 38, "node 2", n, "bb:02");
            s += boxHTML(20, 198, 360, 36, status, st);
            return svgHTML(400, 242, s);
        };
        const F = (o, note) => ({ stage: draw(o), note });
        const D = { o: "n-out", os: "failed" };
        const H = { hm: "new bb:02", hc: "n-done" };
        return [
            F({ rc: "n-done", hc: "n-done", status: "both map the VIP to aa:01", st: "n-done" }, "Take virtual IP <code>10.0.0.50</code> on node 1, MAC <code>aa:01</code>. The router and nearby hosts have cached that mapping."),
            F({ ...D, rc: "n-out", hc: "n-out", n: "n-act", status: "node 2 takes over the IP", st: "n-act" }, "Node 1 fails and node 2 takes the address. The cached entries still point to the dead MAC."),
            F({ ...D, n: "n-act", h: "n-act", r: "n-act", rc: "n-out", hc: "n-out", status: "gratuitous ARP: sent once", st: "n-act" }, "Node 2 announces the new mapping with a gratuitous <code>ARP</code>. It is sent once and never acknowledged."),
            F({ ...D, ...H, n: "n-done", h: "n-done", rc: "n-out", r: "n-out", status: "host updates, router does not", st: "n-out" }, "Nearby hosts update. The router does not: it ignores unsolicited ARP for security, or the packet was lost."),
            F({ ...D, ...H, n: "n-done", h: "n-act", rc: "n-out", status: "ping from the same subnet: works", st: "n-done" }, "A host on the subnet uses <code>bb:02</code> and reaches node 2, so ping works locally."),
            F({ ...D, ...H, n: "n-done", r: "n-act", rc: "n-out", status: "outside traffic goes to aa:01", st: "n-out" }, "Traffic from other networks enters through the router, which sends it to the dead <code>aa:01</code>. This lasts until the entry expires."),
            F({ ...D, ...H, n: "n-act", r: "n-act", rc: "n-out", status: "announce several times", st: "n-act" }, "Fix one: send the announcement several times, so a single lost packet does not matter."),
            F({ ...D, ...H, n: "n-done", r: "n-done", rm: "new bb:02", rc: "n-done", status: "router now uses bb:02", st: "n-done" }, "Once the router accepts the update, or its old entry expires, outside traffic reaches node 2."),
            F({ ...D, n: "n-done", r: "n-done", h: "n-done", rm: "virtual MAC", hm: "virtual MAC", rc: "n-done", hc: "n-done", status: "fix two: move the MAC too", st: "n-done" }, "Fix two, as <b>VRRP</b> does: a virtual MAC moves with the IP. Caches then stay correct and need no update."),
            F({ ...D, n: "n-done", r: "n-done", h: "n-done", rm: "right MAC", hm: "right MAC", rc: "n-done", hc: "n-done", status: "check the router's ARP table", st: "n-done" }, "<b>Conclusion.</b> Local success and remote failure after failover means the router has a stale entry. Repeat the announcement or use a virtual MAC."),
        ];
    },
};

/* ---- question animations, batch 3 ---- */

/* ---- 22. Docker range overlaps the office ---- */

VIZ["q-22-docker-overlap"] = {
    title: "Why packets for 172.17.8.20 never leave the host",
    legend: [["lg-act", "checking now"], ["lg-done", "works"], ["lg-out", "fails"], ["lg-idle", "not used"]],
    build() {
        const draw = ({ c = "n-idle", h = "n-idle", br = "n-idle", up = "n-idle", srv = "n-idle", e0 = "e-idle", e1 = "e-idle", e2 = "e-idle", range = "172.17.0.0/16", marks = {}, line = "" }) => {
            let s = boxHTML(10, 78, 110, 44, "container", c);
            s += boxHTML(170, 78, 110, 44, "host", h, "picks a route");
            s += boxHTML(350, 14, 140, 44, "docker0", br, range);
            s += boxHTML(350, 142, 140, 44, "uplink", up, "default route");
            s += boxHTML(170, 200, 140, 44, "office server", srv, "172.17.8.20");
            s += arrowHTML(122, 100, 166, 100, e0);
            s += arrowHTML(282, 90, 346, 42, e1);
            s += arrowHTML(282, 110, 346, 158, e2);
            s += pathHTML("M492 164 H496 V222 H314", e2);
            s += capHTML(250, 282, line);
            const table = dataGridHTML([["route", "goes out by"], ["0.0.0.0/0", "uplink"], [range, "docker0"]], { "0,0": "is-head", "0,1": "is-head", ...marks });
            return svgHTML(500, 296, s) + table;
        };
        const sel = { "2,0": "is-act", "2,1": "is-act" };
        return [
            { stage: draw({ srv: "n-cmp", line: "destination: 172.17.8.20" }), note: "Containers reach everything except one office server at <code>172.17.8.20</code>. The host has to choose an exit for each packet they send." },
            { stage: draw({ c: "n-act", h: "n-act", e0: "e-act", line: "packet to 172.17.8.20" }), note: "A container sends a packet to <code>172.17.8.20</code>. It reaches the host, which looks in its routing table." },
            { stage: draw({ h: "n-act", marks: { "1,0": "is-cmp", "1,1": "is-cmp" }, line: "match 1: default route, /0" }), note: "The <b>default route</b> matches, as it matches every address. Its prefix length is <code>/0</code>." },
            { stage: draw({ h: "n-act", br: "n-cmp", marks: { "1,0": "is-cmp", "1,1": "is-cmp", "2,0": "is-cmp", "2,1": "is-cmp" }, line: "match 2: Docker bridge, /16" }), note: "Docker's default bridge uses <code>172.17.0.0/16</code>, so the host also has a connected route that contains <code>172.17.8.20</code>." },
            { stage: draw({ h: "n-act", br: "n-act", e1: "e-act", marks: sel, line: "/16 is longer than /0: docker0 wins" }), note: "<b>Longest prefix match</b> picks <code>/16</code> over <code>/0</code>. The packet is sent to the local bridge." },
            { stage: draw({ br: "n-out", e1: "e-act", srv: "n-out", marks: sel, line: "nobody on the bridge has 172.17.8.20" }), note: "Nobody on the bridge has that address, so nothing answers. The office server never sees the packet." },
            { stage: draw({ h: "n-act", br: "n-out", e1: "e-act", marks: sel, line: "ip route get 172.17.8.20 -> dev docker0" }), note: "Prove it with <code>ip route get 172.17.8.20</code>. It shows <code>dev docker0</code>, which ends the argument." },
            { stage: draw({ br: "n-act", range: "reserved range", marks: { "2,0": "is-act" }, line: "set default-address-pools in daemon.json" }), note: "Fix: set <code>default-address-pools</code> in <code>/etc/docker/daemon.json</code> to a range your organisation has reserved for Docker." },
            { stage: draw({ h: "n-act", up: "n-act", e2: "e-act", range: "reserved range", marks: { "1,0": "is-act", "1,1": "is-act" }, line: "only the default route matches now" }), note: "The Docker route no longer contains <code>172.17.8.20</code>. Only the default route matches, so the packet leaves by the uplink." },
            { stage: draw({ c: "n-done", h: "n-done", up: "n-done", srv: "n-done", e0: "e-done", e2: "e-done", range: "reserved range", marks: { "1,0": "is-done", "1,1": "is-done" }, line: "the office server is reachable" }), note: "<b>Conclusion.</b> A local route that overlaps a remote range wins by longest prefix match. Keep Docker's networks in a range reserved for them." },
        ];
    },
};

/* ---- 23. VPC subnet plan ---- */

VIZ["q-23-vpc-plan"] = {
    title: "Planning 10.42.0.0/16 for three zones",
    legend: [["lg-act", "deciding now"], ["lg-done", "allocated"], ["lg-cmp", "left free"], ["lg-idle", "not yet"]],
    build() {
        const X = 10;
        const PX = 480 / 65536;
        const draw = ({ priv = 0, pub = 0, act = "", free = false, rows = [], marks = {}, line = "" }) => {
            let s = capHTML(X, 16, "VPC 10.42.0.0/16 - 65536 addresses", "start");
            s += boxHTML(X, 26, 480, 40, "", "n-idle");
            for (let i = 0; i < priv; i++) s += boxHTML(X + i * 8192 * PX, 26, 8192 * PX, 40, "abc"[i], act === "priv" && i === priv - 1 ? "n-act" : "n-done");
            for (let i = 0; i < pub; i++) s += `<rect x="${X + (32768 + i * 1024) * PX + 1}" y="26" width="${1024 * PX - 1.5}" height="40" class="${act === "pub" && i === pub - 1 ? "n-act" : "n-done"}"/>`;
            if (free) s += boxHTML(X + 36864 * PX, 26, 28672 * PX, 40, "free", "n-cmp");
            s += capHTML(X, 82, "10.42.0.0", "start");
            s += capHTML(X + 32768 * PX, 82, "10.42.128.0", "start");
            s += capHTML(490, 82, "10.42.255.255", "end");
            s += capHTML(250, 104, line);
            const table = rows.length ? dataGridHTML([["subnet", "range", "usable"], ...rows], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", ...marks }) : "";
            return svgHTML(500, 114, s) + table;
        };
        const PRIV = [["private-a", "10.42.0.0/19", "8190"], ["private-b", "10.42.32.0/19", "8190"], ["private-c", "10.42.64.0/19", "8190"]];
        const PUB = [["public-a", "10.42.128.0/22", "1022"], ["public-b", "10.42.132.0/22", "1022"], ["public-c", "10.42.136.0/22", "1022"]];
        const lit = (r, st) => ({ [`${r},0`]: st, [`${r},1`]: st, [`${r},2`]: st });
        return [
            { stage: draw({ line: "3 zones, each: public ~500, private ~4000" }), note: "Three zones each need a public subnet of about <code>500</code> hosts and a private one of about <code>4000</code>, with room to double. Start from <code>10.42.0.0/16</code>." },
            { stage: draw({ line: "private: need 4000 -> /20 gives 4094" }), note: "For <code>4000</code> private hosts the smallest fit is a <code>/20</code>, with <code>4094</code> usable. That leaves no room to double." },
            { stage: draw({ line: "double it -> /19 gives 8190" }), note: "Doubling the need calls for a <code>/19</code>, with <code>8190</code> usable. Each private subnet will be a <code>/19</code>." },
            { stage: draw({ line: "public: need 500 -> /23 gives 510, take /22" }), note: "Public subnets need <code>500</code>. A <code>/23</code> (<code>510</code>) fits, but a <code>/22</code> gives headroom." },
            { stage: draw({ priv: 1, act: "priv", rows: PRIV.slice(0, 1), marks: lit(1, "is-act"), line: "private blocks start at the bottom" }), note: "Allocate private subnets from the bottom of the range. Zone a gets <code>10.42.0.0/19</code>." },
            { stage: draw({ priv: 3, rows: PRIV, marks: { ...lit(2, "is-act"), ...lit(3, "is-act") }, line: "three /19 blocks side by side" }), note: "Zones b and c follow at <code>10.42.32.0/19</code> and <code>10.42.64.0/19</code>. Keeping them together lets one firewall or route rule summarise them." },
            { stage: draw({ priv: 3, pub: 1, act: "pub", rows: [...PRIV, ...PUB.slice(0, 1)], marks: lit(4, "is-act"), line: "public blocks start at 10.42.128.0" }), note: "Public subnets come from a separate region. Zone a gets <code>10.42.128.0/22</code>." },
            { stage: draw({ priv: 3, pub: 3, rows: [...PRIV, ...PUB], marks: { ...lit(5, "is-act"), ...lit(6, "is-act") }, line: "three /22 blocks side by side" }), note: "Zones b and c get <code>10.42.132.0/22</code> and <code>10.42.136.0/22</code>, so the public group can be summarised too." },
            { stage: draw({ priv: 3, pub: 3, free: true, rows: [...PRIV, ...PUB], line: "everything above 10.42.144.0 stays free" }), note: "Leave everything above <code>10.42.144.0</code> unallocated. A subnet cannot be resized once resources live in it, so tight packing is the common mistake." },
            { stage: draw({ priv: 3, pub: 3, free: true, rows: [...PRIV, ...PUB], marks: { ...lit(1, "is-done"), ...lit(2, "is-done"), ...lit(3, "is-done"), ...lit(4, "is-done"), ...lit(5, "is-done"), ...lit(6, "is-done") }, line: "no overlaps, all inside the VPC" }), note: "Check the plan in code: no two subnets overlap and all sit inside the VPC. Put that check in your infrastructure tests." },
            { stage: draw({ priv: 3, pub: 3, free: true, line: "used 27648 of 65536 addresses (42%)" }), note: "<b>Conclusion.</b> Size for double the need, group subnets so they summarise, and leave space. This plan uses <code>27648</code> of <code>65536</code> addresses, or <code>42%</code>." },
        ];
    },
};

/* ---- 24. Why /64 ---- */

VIZ["q-24-slaac-64"] = {
    title: "A device builds its own address inside a /64",
    legend: [["lg-act", "changing now"], ["lg-done", "ready"], ["lg-cmp", "from the MAC"], ["lg-idle", "bytes"]],
    build() {
        const draw = (bytes, states, head, line) => {
            let s = capHTML(250, 16, head);
            bytes.forEach((b, i) => {
                s += boxHTML(64 + (i % 4) * 95, 28 + Math.floor(i / 4) * 52, 86, 40, b, states[i] || "n-idle");
            });
            s += capHTML(250, 150, line);
            return svgHTML(500, 162, s);
        };
        const net = (p, h, ps, hs, line) => {
            let s = boxHTML(60, 30, 185, 50, p, ps, "64 bits: network");
            s += boxHTML(255, 30, 185, 50, h, hs, "64 bits: host");
            s += capHTML(250, 128, line);
            return svgHTML(500, 162, s);
        };
        const MAC = ["52", "54", "00", "12", "34", "56"];
        const FLIP = ["50", "54", "00", "12", "34", "56"];
        const EUI = ["50", "54", "00", "ff", "fe", "12", "34", "56"];
        const cm = Array(6).fill("n-cmp");
        const ins = ["n-cmp", "n-cmp", "n-cmp", "n-act", "n-act", "n-cmp", "n-cmp", "n-cmp"];
        return [
            { stage: net("prefix", "?", "n-idle", "n-act", "one IPv6 subnet = /64"), note: "A <code>/64</code> splits the address in half. The host half is far bigger than any LAN needs: the size was chosen for <b>simplicity</b>, not capacity." },
            { stage: draw(MAC, cm, "the MAC address: 6 bytes", "52:54:00:12:34:56"), note: "With 64 host bits, a device can build its own address with no server. The older method starts from the MAC, here <code>52:54:00:12:34:56</code>." },
            { stage: draw(FLIP, ["n-act", ...cm.slice(1)], "flip one bit in the first byte", "0x52 xor 0x02 = 0x50"), note: "First, flip bit 1 of the first byte (<code>^ 0x02</code>). <code>52</code> becomes <code>50</code>." },
            { stage: draw(EUI, ins, "insert ff:fe in the middle", "6 bytes + 2 = 8 bytes = 64 bits"), note: "Then insert <code>ff:fe</code> in the middle. That makes 8 bytes, exactly the 64 bits of the host part (EUI-64)." },
            { stage: draw(EUI, Array(8).fill("n-done"), "group into 16-bit pieces", "5054:ff:fe12:3456"), note: "Pair the bytes into four groups and drop leading zeros: <code>5054:ff:fe12:3456</code>." },
            { stage: net("fe80::", "5054:ff:fe12:3456", "n-act", "n-done", "fe80::5054:ff:fe12:3456"), note: "Put the link-local prefix in front: <code>fe80::5054:ff:fe12:3456</code>. The device built it alone and is practically certain nobody else has it." },
            { stage: net("any network", "5054:ff:fe12:3456", "n-idle", "n-out", "same host part on every network"), note: "The weakness: a MAC-based host part stays the same on every network, so a laptop could be recognised wherever it joined." },
            { stage: net("any network", "random bits", "n-idle", "n-act", "privacy address, changes daily"), note: "Modern systems use a random <b>privacy address</b> that changes daily. 64 bits leave plenty of room to pick at random." },
            { stage: net("prefix", "2^64 choices", "n-idle", "n-done", "18,446,744,073,709,551,616 addresses"), note: "One <code>/64</code> holds <code>18,446,744,073,709,551,616</code> addresses, so an attacker scanning it has no real hope of finding hosts." },
            { stage: net("/64", "self-assigned", "n-done", "n-done", "simple rule: every subnet is /64"), note: "<b>Conclusion.</b> A <code>/64</code> is normal because it lets every device make its own address safely with no server. Hard-to-scan networks come as a bonus." },
        ];
    },
};

/* ---- 25. MTU black hole ---- */

VIZ["q-25-mtu-black-hole"] = {
    title: "An MTU black hole on the VPN",
    legend: [["lg-act", "sending now"], ["lg-done", "gets through"], ["lg-out", "dropped"], ["lg-idle", "quiet"]],
    build() {
        const draw = ({ a = "n-idle", t = "n-idle", f = "n-idle", b = "n-idle", e1 = "e-idle", e2 = "e-idle", e3 = "e-idle", back = false, pkt = "n-idle", size = "", line = "" }) => {
            let s = boxHTML(10, 40, 96, 44, "you", a, "office VPN");
            s += boxHTML(266, 40, 96, 44, "tunnel", t, "< 1500 B");
            s += boxHTML(138, 40, 96, 44, "firewall", f);
            s += boxHTML(394, 40, 96, 44, "partner", b, "HTTPS");
            [[108, 136, e1], [236, 264, e2], [364, 392, e3]].forEach(([x1, x2, st]) => {
                s += back ? arrowHTML(x2, 62, x1, 62, st) : arrowHTML(x1, 62, x2, 62, st);
            });
            if (size) s += boxHTML(160, 126, 180, 36, size, pkt);
            s += capHTML(250, 190, line);
            return svgHTML(500, 202, s);
        };
        return [
            { stage: draw({ a: "n-cmp", b: "n-cmp", line: "HTTPS to one partner hangs" }), note: "HTTPS to one partner hangs right after the ClientHello, only from the office VPN. Small requests to other sites work." },
            { stage: draw({ a: "n-done", t: "n-done", f: "n-done", b: "n-done", e1: "e-done", e2: "e-done", e3: "e-done", pkt: "n-done", size: "SYN: tiny", line: "TCP handshake succeeds" }), note: "The TCP handshake uses tiny packets, so it crosses the tunnel and succeeds. The connection looks healthy." },
            { stage: draw({ a: "n-act", e1: "e-act", pkt: "n-act", size: "ClientHello ~2 KB", line: "first full-size packet" }), note: "Next comes the ClientHello, close to <code>2 KB</code> with the hybrid post-quantum key exchange. For the first time a packet is completely full." },
            { stage: draw({ a: "n-act", t: "n-out", e1: "e-act", e2: "e-act", pkt: "n-out", size: "1500-byte packet", line: "too big for the tunnel: dropped" }), note: "The tunnel cannot carry <code>1500</code> bytes, so the full packet is dropped there." },
            { stage: draw({ t: "n-act", f: "n-out", back: true, e2: "e-act", pkt: "n-act", size: "ICMP: too big", line: "ICMP type 3 code 4" }), note: "An ICMP reply should tell you to send smaller packets (<code>type 3 code 4</code>). A firewall eats it." },
            { stage: draw({ a: "n-act", t: "n-out", f: "n-out", e1: "e-act", e2: "e-act", pkt: "n-out", size: "same size again", line: "you never learn the limit" }), note: "You never hear the reason, so the same oversized packet is resent for ever. This is a <b>path MTU black hole</b>." },
            { stage: draw({ a: "n-act", t: "n-act", e1: "e-act", e2: "e-act", pkt: "n-act", size: "ping -M do -s 1372", line: "do not fragment; try larger sizes" }), note: "Prove it with <code>ping -M do -s 1372</code>, then larger sizes. Where the replies stop, you have found the size the path cannot carry." },
            { stage: draw({ t: "n-act", f: "n-done", back: true, e1: "e-done", e2: "e-done", pkt: "n-done", size: "ICMP delivered", line: "fix A: allow ICMP type 3 code 4" }), note: "Fix A: allow ICMP <code>type 3 code 4</code>. The reply now reaches you and your system sends smaller packets." },
            { stage: draw({ a: "n-done", f: "n-done", t: "n-done", e1: "e-done", e2: "e-done", e3: "e-done", pkt: "n-done", size: "smaller MSS", line: "fix B: clamp MSS on the VPN gateway" }), note: "Fix B: <b>clamp the MSS</b> on the VPN gateway. Both ends then agree on segments small enough for the tunnel from the start." },
            { stage: draw({ a: "n-done", t: "n-done", f: "n-done", b: "n-done", e1: "e-done", e2: "e-done", e3: "e-done", pkt: "n-done", size: "ClientHello arrives", line: "TLS handshake continues" }), note: "<b>Conclusion.</b> Small packets working while large ones hang points to path MTU. Never block the ICMP \"too big\" message, or clamp the MSS." },
        ];
    },
};

/* ---- 26. traceroute stars ---- */

VIZ["q-26-traceroute-stars"] = {
    title: "Stars from hop 6, yet the website loads",
    legend: [["lg-act", "probing now"], ["lg-done", "answers"], ["lg-out", "silent"], ["lg-idle", "not probed"]],
    build() {
        const draw = ({ ok = 0, at = -1, silent = [], web = "n-idle", line = "", cmd = "" }) => {
            let s = capHTML(250, 16, cmd);
            for (let i = 0; i < 6; i++) {
                const st = i === at ? "n-act" : silent.includes(i) ? "n-out" : i < ok ? "n-done" : "n-idle";
                s += boxHTML(12 + i * 81, 30, 70, 40, "hop " + (i + 1), st);
            }
            s += boxHTML(12, 100, 150, 40, "later hops", silent.includes(6) ? "n-out" : "n-idle");
            s += boxHTML(338, 100, 150, 40, "website", web);
            s += capHTML(250, 170, line);
            return svgHTML(500, 182, s);
        };
        const U = "traceroute (UDP probes)";
        const T = "traceroute -T -p 443 (TCP probes)";
        return [
            { stage: draw({ web: "n-done", line: "the website loads in the browser" }), note: "<code>traceroute</code> shows <code>* * *</code> from hop 6 onwards, yet the website loads. Is the network broken?" },
            { stage: draw({ at: 0, cmd: U, line: "TTL 1: hop 1 replies" }), note: "traceroute sends UDP probes by default, with a growing TTL. The router where a TTL runs out reports back, so hop 1 shows up." },
            { stage: draw({ ok: 4, at: 4, cmd: U, line: "TTL 2 to 5: all reply" }), note: "Raising the TTL one step at a time reveals hops 2 to 5 in turn. All of them answer." },
            { stage: draw({ ok: 5, silent: [5], cmd: U, line: "TTL 6: no reply, printed as *" }), note: "At TTL 6 nothing comes back. A device there discards the probes, or does not send ICMP replies, so traceroute prints <code>*</code>." },
            { stage: draw({ ok: 5, silent: [5, 6], cmd: U, line: "higher TTL: still * * *" }), note: "Later hops stay silent too. This shows only that the <b>probes</b> are not answered." },
            { stage: draw({ ok: 5, silent: [5, 6], web: "n-done", cmd: "browser: TCP 443", line: "real traffic gets through" }), note: "Your browser uses TCP <code>443</code>, which is allowed. The page loads, so your real traffic is getting through." },
            { stage: draw({ ok: 5, silent: [5, 6], web: "n-act", cmd: T, line: "probe the port you really use" }), note: "Repeat with <code>traceroute -T -p 443</code>. It sends the kind of packet the firewall must accept." },
            { stage: draw({ ok: 5, web: "n-done", cmd: T, line: "destination answers on 443" }), note: "The destination answers on port <code>443</code>. Some middle devices may still stay quiet, and that alone is not a fault." },
            { stage: draw({ ok: 5, web: "n-done", line: "fault = destination silent on the needed port" }), note: "<b>Conclusion.</b> Stars mean ignored probes, not necessarily lost traffic. Only a destination that stops answering on the port you need is evidence of a fault." },
        ];
    },
};

/* ---- 27. Asymmetric routing ---- */

VIZ["q-27-asymmetric-route"] = {
    title: "The reply takes a different road home",
    legend: [["lg-act", "packet here"], ["lg-done", "passed"], ["lg-out", "dropped"], ["lg-idle", "not used"]],
    build() {
        const draw = ({ c = "n-idle", r = "n-idle", f = "n-idle", v = "n-idle", q1 = "e-idle", q2 = "e-idle", p1 = "e-idle", p2 = "e-idle", line = "" }) => {
            let s = boxHTML(10, 88, 110, 44, "client", c);
            s += boxHTML(190, 20, 120, 44, "router", r, "request path");
            s += boxHTML(190, 156, 120, 44, "firewall", f, "stateful");
            s += boxHTML(380, 88, 110, 44, "server", v);
            s += arrowHTML(66, 86, 186, 42, q1);
            s += arrowHTML(314, 42, 434, 86, q2);
            s += arrowHTML(434, 134, 314, 178, p1);
            s += arrowHTML(186, 178, 66, 134, p2);
            s += capHTML(250, 232, line);
            return svgHTML(500, 244, s);
        };
        return [
            { stage: draw({ c: "n-cmp", v: "n-cmp", line: "requests arrive, replies never return" }), note: "Traffic reaches the server and its logs look fine, but the client never gets a reply." },
            { stage: draw({ c: "n-act", q1: "e-act", line: "request leaves the client" }), note: "The request follows its own path towards the server, chosen by the routers on the way." },
            { stage: draw({ c: "n-done", r: "n-done", v: "n-act", q1: "e-done", q2: "e-act", line: "request arrives" }), note: "It arrives, so the server logs it. This direction works and it never crossed the firewall." },
            { stage: draw({ v: "n-act", q1: "e-done", q2: "e-done", p1: "e-act", line: "reply follows the server's own table" }), note: "The reply is routed <b>independently</b>, by the server's own table. Here it leaves through a second interface onto another path." },
            { stage: draw({ f: "n-act", p1: "e-act", line: "firewall never saw this connection start" }), note: "A stateful firewall sits only on this path. It sees a reply to a connection it never saw begin." },
            { stage: draw({ c: "n-out", f: "n-out", p1: "e-act", line: "reply dropped" }), note: "The firewall drops the reply. The client waits, while the server believes it has answered. Linux can do the same with <code>rp_filter</code>." },
            { stage: draw({ v: "n-act", line: "ip route get <client-ip>" }), note: "Run <code>ip route get &lt;client-ip&gt;</code> on the server to see where replies really go." },
            { stage: draw({ v: "n-act", p1: "e-act", q2: "e-done", line: "tcpdump -ni any" }), note: "Capture on every interface with <code>tcpdump -ni any</code>: the request comes in on one and the reply goes out on another." },
            { stage: draw({ v: "n-act", r: "n-act", q2: "e-act", line: "correct the route on the server" }), note: "Correct the server's routing so the reply goes back the way the request came." },
            { stage: draw({ c: "n-done", r: "n-done", v: "n-done", q1: "e-done", q2: "e-done", line: "both directions share one path" }), note: "<b>Conclusion.</b> A request arriving proves only one direction. Each side routes on its own, so always check the return path." },
        ];
    },
};

/* ---- 28. RIP count to infinity ---- */

VIZ["q-28-count-to-infinity"] = {
    title: "RIP counts to infinity",
    legend: [["lg-act", "updating now"], ["lg-done", "correct"], ["lg-out", "broken"], ["lg-idle", "unchanged"]],
    build() {
        const draw = ({ a, b, as = "n-idle", bs = "n-idle", link = "e-idle", ab = "", line = "" }) => {
            let s = boxHTML(20, 40, 110, 46, "router A", as, a === "gone" ? "X: gone" : "X: " + a + " hops");
            s += boxHTML(195, 40, 110, 46, "router B", bs, b === "gone" ? "X: gone" : "X: " + b + " hops");
            s += boxHTML(370, 40, 110, 46, "network X", link === "n" ? "n-out" : "n-idle");
            if (ab === "toB") s += arrowHTML(132, 63, 191, 63, "e-act");
            else if (ab === "toA") s += arrowHTML(193, 63, 134, 63, "e-act");
            else s += arrowHTML(132, 63, 193, 63, "e-idle");
            s += pathHTML("M307 63 H368", link === "n" ? "e-idle" : "e-done");
            if (link === "n") s += capHTML(338, 56, "cut");
            s += capHTML(250, 140, line);
            return svgHTML(500, 154, s);
        };
        const toB = (a, b) => draw({ a, b, bs: "n-act", link: "n", ab: "toB", line: "A says " + a + " -> B sets " + b });
        const toA = (a, b) => draw({ a, b, as: "n-act", link: "n", ab: "toA", line: "B says " + b + " -> A sets " + a });
        return [
            { stage: draw({ a: 2, b: 1, as: "n-done", bs: "n-done", line: "A reaches X through B" }), note: "B reaches network <code>X</code> in <code>1</code> hop. A reaches it through B in <code>2</code>. RIP routers only tell each other distances." },
            { stage: draw({ a: 2, b: 16, bs: "n-out", link: "n", line: "B's link to X fails: 16 = unreachable" }), note: "B loses its link to X and marks it <code>16</code>, which RIP defines as unreachable." },
            { stage: toB(2, 3), note: "A still advertises <code>2</code>. B does not know that route runs through B itself, and adopts it at <code>3</code>." },
            { stage: toA(4, 3), note: "A's next hop is B, and B's cost went up, so A corrects itself to <code>4</code>. That was exchange 1." },
            { stage: toB(4, 5), note: "B now hears <code>4</code> and moves to <code>5</code>. Packets for X bounce between A and B until their TTL runs out." },
            { stage: toA(6, 5), note: "A follows with <code>6</code>. Neither router can see that they form a circle. Exchange 2 is done." },
            { stage: toA(10, 9), note: "Each exchange adds 2. After exchange 4, B holds <code>9</code> and A holds <code>10</code>." },
            { stage: toA(14, 13), note: "After exchange 6, B holds <code>13</code> and A holds <code>14</code>. Still nobody has given up." },
            { stage: toA(16, 15), note: "Exchange 7: B reaches <code>15</code> and A hits <code>16</code>, so A now treats X as unreachable." },
            { stage: draw({ a: 16, b: 16, as: "n-out", bs: "n-out", link: "n", line: "exchange 8: both at 16" }), note: "In exchange 8 B reaches <code>16</code> too. Both finally agree that X is gone." },
            { stage: draw({ a: 16, b: 16, as: "n-out", bs: "n-out", link: "n", line: "8 exchanges x 30 s = 4 minutes" }), note: "With one update every <code>30 s</code>, those <code>8</code> exchanges mean <code>4</code> minutes of looping." },
            { stage: draw({ a: "gone", b: "gone", as: "n-done", bs: "n-done", link: "n", line: "OSPF: every router holds the map" }), note: "<b>Conclusion.</b> RIP trusts a neighbour's opinion, so a dead route can circle and climb to <code>16</code>. OSPF avoids this because every router holds the map itself." },
        ];
    },
};

/* ---- 29. BGP more specific hijack ---- */

VIZ["q-29-slash25-hijack"] = {
    title: "A /25 steals half of your /24",
    legend: [["lg-act", "acting now"], ["lg-done", "traffic reaches you"], ["lg-out", "stolen or rejected"], ["lg-idle", "not involved"]],
    build() {
        const draw = ({ me = "n-idle", them = "n-idle", net = "n-idle", low = "n-idle", high = "n-idle", e1 = "e-idle", e2 = "e-idle", their = "silent", line = "" }) => {
            let s = boxHTML(160, 14, 180, 44, "internet routers", net);
            s += boxHTML(30, 110, 170, 44, "you", me, "203.0.113.0/24");
            s += boxHTML(300, 110, 170, 44, "stranger", them, their);
            s += arrowHTML(210, 60, 120, 108, e1);
            s += arrowHTML(290, 60, 380, 108, e2);
            s += boxHTML(30, 196, 215, 36, "lower .0 - .127", low);
            s += boxHTML(255, 196, 215, 36, "upper .128 - .255", high);
            s += capHTML(250, 262, line);
            return svgHTML(500, 274, s);
        };
        const BAD = "203.0.113.0/25";
        return [
            { stage: draw({ me: "n-done", low: "n-done", high: "n-done", e1: "e-done", line: "normal: all traffic reaches you" }), note: "You announce <code>203.0.113.0/24</code>, and traffic for all of it comes to you." },
            { stage: draw({ me: "n-done", them: "n-act", net: "n-act", low: "n-done", high: "n-done", e1: "e-done", e2: "e-act", their: BAD, line: "a provider you never heard of" }), note: "A stranger announces <code>203.0.113.0/25</code>, the lower half of your block." },
            { stage: draw({ me: "n-done", them: "n-out", net: "n-act", low: "n-out", high: "n-done", e1: "e-done", e2: "e-act", their: BAD, line: "/25 beats /24: longest prefix match" }), note: "Routers prefer the <b>more specific</b> route. Half your traffic goes to the stranger, however good your own route is." },
            { stage: draw({ me: "n-act", them: "n-out", low: "n-out", high: "n-done", e1: "e-done", e2: "e-act", their: BAD, line: "/26 would not spread" }), note: "You cannot win with <code>/26</code>s: the IPv4 internet generally ignores anything longer than <code>/24</code>. So a <code>/25</code> should not normally spread either." },
            { stage: draw({ me: "n-act", net: "n-act", them: "n-out", low: "n-out", high: "n-done", e1: "e-act", e2: "e-act", their: BAD, line: "call your transit providers" }), note: "In the next ten minutes, call your transit providers and ask them to <b>filter the /25</b>." },
            { stage: draw({ me: "n-act", them: "n-act", low: "n-out", high: "n-done", e1: "e-done", e2: "e-act", their: BAD, line: "contact the network concerned" }), note: "Also contact the network concerned. It may be a hijack or an accident with the same effect." },
            { stage: draw({ me: "n-done", net: "n-done", them: "n-out", low: "n-done", high: "n-done", e1: "e-done", their: "filtered", line: "/25 filtered: traffic returns" }), note: "Once providers filter the <code>/25</code>, only your <code>/24</code> matches and the lower half comes back." },
            { stage: draw({ me: "n-act", net: "n-act", low: "n-done", high: "n-done", e1: "e-done", their: "silent", line: "signed ROA, max length /24" }), note: "For lasting protection, publish a signed <b>ROA</b> in RPKI for your prefix, with maximum length <code>/24</code>." },
            { stage: draw({ me: "n-done", net: "n-done", them: "n-out", low: "n-done", high: "n-done", e1: "e-done", e2: "e-idle", their: "/25 rejected", line: "validating networks reject it" }), note: "Next time, networks that validate reject the bogus <code>/25</code> automatically." },
            { stage: draw({ me: "n-done", net: "n-done", low: "n-done", high: "n-done", e1: "e-done", their: "rejected", line: "filter now, ROA for later" }), note: "<b>Conclusion.</b> A more specific route wins. You cannot out-announce a <code>/25</code>: get it filtered now, and sign a ROA so it is rejected in future." },
        ];
    },
};

/* ---- 30. NAT port exhaustion ---- */

VIZ["q-30-nat-ports"] = {
    title: "500 instances share one set of NAT ports",
    legend: [["lg-act", "looking here"], ["lg-done", "healthy"], ["lg-out", "exhausted"], ["lg-idle", "not the problem"]],
    build() {
        const draw = ({ i = "n-idle", g = "n-idle", a = "n-idle", e = "e-idle", ips = "1 public IP", top = "500", rows }) => {
            let s = boxHTML(10, 24, 130, 46, top + " instances", i);
            s += boxHTML(185, 24, 130, 46, "NAT gateway", g, ips);
            s += boxHTML(360, 24, 130, 46, "external API", a, "one address:port");
            if (ips === "bypassed") {
                s += pathHTML("M75 22 V8 H425 V22", e);
            } else {
                s += arrowHTML(142, 47, 181, 47, e);
                s += arrowHTML(317, 47, 356, 47, e);
            }
            const marks = { "0,0": "is-head", "0,1": "is-head" };
            const data = rows.map(([k, v, st], n) => {
                if (st) marks[`${n + 1},0`] = marks[`${n + 1},1`] = st;
                return [k, v];
            });
            return svgHTML(500, 92, s) + dataGridHTML([["what", "value"], ...data], marks);
        };
        const P = ["ports per public IP", "~55,000"];
        const E = ["average per instance", "110"];
        return [
            { stage: draw({ a: "n-cmp", i: "n-cmp", e: "e-act", rows: [["failures begin at", "~55,000 open", "is-cmp"]] }), note: "500 instances call one external API through one NAT gateway. Failures begin at about <code>55,000</code> simultaneous connections." },
            { stage: draw({ g: "n-act", e: "e-act", rows: [["flows told apart by", "source port", "is-act"]] }), note: "The gateway rewrites each connection to its own source port. For one destination address and port, the port is what tells flows apart." },
            { stage: draw({ g: "n-act", e: "e-act", rows: [[...P, "is-act"]] }), note: "For that one destination, it has about <code>55,000</code> ports to offer per public IP." },
            { stage: draw({ i: "n-act", g: "n-idle", e: "e-act", rows: [P, [...E, "is-act"]] }), note: "All instances share them: <code>55,000 / 500 = 110</code> connections each, on average." },
            { stage: draw({ i: "n-done", g: "n-out", a: "n-done", e: "e-act", rows: [[...P, "is-out"], E] }), note: "When the ports run out, new connections fail. The API and the instances are healthy, which makes this hard to find." },
            { stage: draw({ g: "n-act", rows: [[...P, "is-out"], E, ["metric to watch", "ErrorPortAllocation", "is-act"]] }), note: "The evidence is on the gateway: watch its <code>ErrorPortAllocation</code> metric." },
            { stage: draw({ i: "n-act", g: "n-done", e: "e-done", rows: [P, ["open connections", "far fewer", "is-done"]] }), note: "Fix 1: <b>reuse connections</b>. Far fewer are open at once, so far fewer ports are needed." },
            { stage: draw({ g: "n-act", ips: "2 public IPs", e: "e-done", rows: [["ports, 2 public IPs", "~110,000", "is-done"], ["average per instance", "220", "is-done"]] }), note: "Fix 2: <b>add public IPs</b>. Each brings another <code>55,000</code>; with two, the average per instance doubles." },
            { stage: draw({ g: "n-idle", ips: "bypassed", a: "n-done", e: "e-done", rows: [["path to the API", "private endpoint", "is-done"], ["NAT ports used", "none", "is-done"]] }), note: "Fix 3: use a <b>private endpoint</b> for the API, so this traffic does not go through NAT at all." },
            { stage: draw({ i: "n-done", g: "n-done", a: "n-done", e: "e-done", ips: "shared ports", rows: [[...P, "is-done"], [...E, "is-done"]] }), note: "<b>Conclusion.</b> NAT ports per destination are a shared, finite pool. Do the port arithmetic, then reuse connections, add IPs or bypass NAT." },
        ];
    },
};

/* ---- 31. DHCP pool exhausted ---- */

VIZ["q-31-pool-exhausted"] = {
    title: "New laptops get 169.254 addresses",
    legend: [["lg-act", "asking or checking"], ["lg-done", "has an address"], ["lg-out", "gets nothing"], ["lg-idle", "not involved"]],
    build() {
        const draw = ({ old = "n-done", neu = "n-idle", srv = "n-idle", nsub = "no address", pool = "200 of 200 in use", ps = "n-out", e1 = "e-idle", e2 = "e-idle", line = "" }) => {
            let s = boxHTML(14, 24, 140, 44, "old laptop", old, "has a lease");
            s += boxHTML(14, 120, 140, 44, "new laptop", neu, nsub);
            s += boxHTML(346, 70, 140, 44, "DHCP server", srv);
            s += boxHTML(316, 156, 170, 36, pool, ps);
            s += arrowHTML(158, 46, 342, 84, e1);
            s += arrowHTML(158, 142, 342, 102, e2);
            s += capHTML(250, 228, line);
            return svgHTML(500, 240, s);
        };
        return [
            { stage: draw({ neu: "n-out", nsub: "169.254.x.x", ps: "n-idle", pool: "pool: unknown", line: "old machines work, new ones do not" }), note: "New laptops in one office get <code>169.254</code> addresses, while existing machines work. First guess: the pool is exhausted." },
            { stage: draw({ old: "n-act", srv: "n-act", e1: "e-act", pool: "pool of 200", ps: "n-idle", line: "lease time: eight days" }), note: "Take a pool of <code>200</code> with a lease of eight days. Every device that joins takes one address." },
            { stage: draw({ srv: "n-act", line: "visitors and phones fill the pool" }), note: "A visitor's phone stays an hour but its address stays reserved for the lease time. The pool fills up quickly." },
            { stage: draw({ old: "n-act", srv: "n-done", e1: "e-done", line: "renewal keeps the same address" }), note: "Existing machines <b>renew</b> the addresses they already hold, so they notice nothing." },
            { stage: draw({ neu: "n-act", srv: "n-act", e2: "e-act", line: "DISCOVER" }), note: "A new laptop broadcasts <code>DISCOVER</code> to ask for an address." },
            { stage: draw({ neu: "n-out", srv: "n-out", nsub: "169.254.x.x", e2: "e-idle", line: "nothing left to offer" }), note: "No address is free, so no offer comes. The laptop gives itself a <code>169.254</code> address." },
            { stage: draw({ neu: "n-out", srv: "n-act", ps: "n-act", nsub: "169.254.x.x", line: "check the lease table" }), note: "Check the server's lease table. A full table confirms it; if there is room, capture the traffic for a relay, VLAN or rogue-server problem." },
            { stage: draw({ srv: "n-act", ps: "n-act", pool: "shorter lease", nsub: "169.254.x.x", neu: "n-out", line: "or a larger pool" }), note: "Fix it by shortening the lease, so addresses of devices that left are freed sooner, or by enlarging the pool." },
            { stage: draw({ neu: "n-act", srv: "n-act", pool: "free addresses", ps: "n-done", e2: "e-act", nsub: "asking again", line: "DISCOVER, then OFFER" }), note: "With free addresses again, the new laptop's <code>DISCOVER</code> gets an <code>OFFER</code>." },
            { stage: draw({ neu: "n-done", srv: "n-done", pool: "free addresses", ps: "n-done", e1: "e-done", e2: "e-done", nsub: "has a lease", line: "everyone has an address" }), note: "<b>Conclusion.</b> Old clients working while new ones fail points to a full pool. Check the leases first, then match lease time and pool size to how devices come and go." },
        ];
    },
};

/* ---- question animations, batch 4 ---- */

VIZ["q-33-game-udp"] = {
    title: "One lost position: TCP against UDP",
    legend: [["lg-act", "sent now"], ["lg-cmp", "held back"], ["lg-done", "used by the game"], ["lg-out", "lost"], ["lg-idle", "not sent yet"]],
    build() {
        const draw = (who, st, lines) => {
            let s = capHTML(200, 18, who);
            st.forEach(([state, sub], i) => {
                s += boxHTML(8 + i * 98, 34, 90, 40, `pos ${i + 1}`, state, sub);
            });
            lines.forEach((t, i) => (s += capHTML(200, 122 + i * 20, t)));
            return svgHTML(400, 170, s);
        };
        const I = ["n-idle", "waiting"];
        const D = ["n-done", "used"];
        const L = ["n-out", "lost"];
        const H = ["n-cmp", "held"];
        const A = ["n-act", "sent"];
        return [
            { stage: draw("the game: 30 positions a second", [I, I, I, I], ["one position every 33 ms"]), note: "A game sends the player's position <b>30 times a second</b>, so a new one leaves every <code>33 ms</code>. Four of them are shown." },
            { stage: draw("over TCP", [D, L, I, I], ["position 2 is lost on the way"]), note: "With TCP, position 1 arrives and position 2 is <b>lost</b>. TCP promises every byte in order, so it must send position 2 again." },
            { stage: draw("over TCP", [D, L, H, I], ["position 3 arrived, but waits behind 2"]), note: "Position 3 arrives, but TCP <b>holds it back</b>. The game cannot see it until the missing one has been resent." },
            { stage: draw("over TCP", [D, L, H, H], ["the player on screen is frozen"]), note: "Position 4 is held too. Every newer position queues behind one old one, and a single loss becomes a <b>visible freeze</b>." },
            { stage: draw("over TCP", [D, ["n-act", "resent"], H, H], ["position 2 is already out of date"]), note: "The resend arrives at last. It carries an <b>old position</b> that nobody needs any more." },
            { stage: draw("over UDP", [D, L, I, I], ["same loss, nothing is resent"]), note: "Now use UDP. Position 2 is lost again, and UDP does <b>not</b> resend it." },
            { stage: draw("over UDP", [D, L, D, I], ["33 ms later position 3 replaces it"]), note: "Position 3 arrives <code>33 ms</code> later and is used at once. It simply replaces the lost one." },
            { stage: draw("over UDP: add a sequence number", [D, ["n-out", "late: drop"], D, D], ["a late packet is older than 4: ignore it"]), note: "UDP keeps no order, so you add a <b>sequence number</b>. If position 2 turns up late, the game sees it is old and ignores it." },
            { stage: draw("over UDP: react to loss", [D, L, D, A], ["loss rises: send less often"]), note: "UDP does not slow down by itself. You add a <b>send rate that drops when loss rises</b>, so the game does not flood a full link." },
            { stage: draw("over UDP: the few events that must arrive", [D, L, D, D], ["goal or purchase: wait for an ack", "or use a separate TCP connection"]), note: "A goal or a purchase must not vanish. For those few, add <b>acknowledgements</b> or use a separate TCP connection." },
            { stage: draw("rule", [D, D, D, D], ["fresh data: UDP", "add only what the game needs"]), note: "<b>Conclusion.</b> When newer data replaces older data, resends only cause delay. Use UDP and add just the parts you need: order, rate control and a few acknowledgements." },
        ];
    },
};

VIZ["q-34-close-wait"] = {
    title: "Why sockets pile up in CLOSE_WAIT",
    legend: [["lg-act", "happening now"], ["lg-cmp", "waiting"], ["lg-done", "closed properly"], ["lg-out", "stuck"], ["lg-idle", "normal"]],
    build() {
        const draw = ({ you = "ESTABLISHED", ys = "n-idle", peer = "ESTABLISHED", ps = "n-idle", msg = "", back = false, ms = "e-act", socks = [], lines = [] }) => {
            let s = boxHTML(10, 24, 140, 44, "your service", ys, you) + boxHTML(250, 24, 140, 44, "other side", ps, peer);
            if (msg) s += back ? arrowHTML(246, 46, 154, 46, ms, msg) : arrowHTML(154, 46, 246, 46, ms, msg);
            socks.forEach((st, i) => {
                s += boxHTML(10 + (i % 4) * 98, 104 + Math.floor(i / 4) * 52, 86, 34, `socket ${i + 1}`, st);
            });
            lines.forEach((t, i) => (s += capHTML(200, 226 + i * 19, t)));
            return svgHTML(400, 270, s);
        };
        const O = (n) => Array(n).fill("n-out");
        return [
            { stage: draw({ socks: ["n-idle"], lines: ["one open connection"] }), note: "Your service has a connection to another machine. Both sides are <code>ESTABLISHED</code>." },
            { stage: draw({ peer: "FIN_WAIT_1", ps: "n-act", msg: "FIN", back: true, socks: ["n-idle"], lines: ["the other side has finished"] }), note: "The other side is done and sends <code>FIN</code>, which means \"I have no more data\"." },
            { stage: draw({ you: "CLOSE_WAIT", ys: "n-cmp", peer: "FIN_WAIT_2", msg: "ACK", socks: ["n-cmp"], lines: ["kernel waits for your close()"] }), note: "Your kernel answers <code>ACK</code> by itself and moves the socket to <code>CLOSE_WAIT</code>. Now it waits for your program to call <code>close()</code>." },
            { stage: draw({ you: "CLOSE_WAIT", ys: "n-out", peer: "FIN_WAIT_2", socks: O(1), lines: ["response body never closed", "no timeout ends CLOSE_WAIT"] }), note: "Your code never closes it, for example a response body that is never read or closed. <code>CLOSE_WAIT</code> has <b>no timeout</b>, so the socket stays." },
            { stage: draw({ you: "more in CLOSE_WAIT", ys: "n-out", peer: "closed their end", socks: O(4), lines: ["an exception skips the cleanup", "a pool never checks idle connections"] }), note: "Each request that takes the same path leaves one more. Each socket keeps a <b>file descriptor</b>." },
            { stage: draw({ you: "more in CLOSE_WAIT", ys: "n-out", peer: "closed their end", socks: O(8), lines: ["a kernel setting cannot close these"] }), note: "Thousands pile up. A kernel setting does not help, because the kernel is doing exactly what it should: <b>waiting for you</b>." },
            { stage: draw({ you: "too many open files", ys: "n-out", peer: "closed their end", socks: O(8), lines: ["the process runs out of descriptors"] }), note: "In the end the process has no descriptors left and fails with <code>too many open files</code>." },
            { stage: draw({ you: "find the owner", ys: "n-act", peer: "note its address", ps: "n-act", socks: O(8), lines: ["ss -tnp state close-wait", "shows the process and the peer address"] }), note: "Run <code>ss -tnp state close-wait</code>. It shows which process holds the sockets and which address they talk to." },
            { stage: draw({ you: "fix the code", ys: "n-act", msg: "FIN", ms: "e-done", peer: "gets the FIN", socks: Array(8).fill("n-act"), lines: ["close on every path, errors too"] }), note: "Look at the code that talks to that address and <b>close on every path</b>, also when an exception is thrown. <code>close()</code> sends your own <code>FIN</code>." },
            { stage: draw({ you: "CLOSED", ys: "n-done", peer: "done", ps: "n-done", socks: Array(8).fill("n-done"), lines: ["descriptors are free again"] }), note: "<b>Conclusion.</b> <code>CLOSE_WAIT</code> means the other side closed and your program did not. It is a bug in your code, so fix the code, not the kernel." },
        ];
    },
};

VIZ["q-35-rto-timer"] = {
    title: "Retransmission timeout: steady path and jumpy path",
    legend: [["lg-act", "new value"], ["lg-done", "final timeout"], ["lg-cmp", "floor in use"], ["lg-idle", "other values"]],
    build() {
        const run = (samples) => {
            let srtt = null, rttvar = 0;
            return samples.map((x) => {
                if (srtt === null) { srtt = x; rttvar = x / 2; }
                else {
                    rttvar = 0.75 * rttvar + 0.25 * Math.abs(srtt - x);
                    srtt = 0.875 * srtt + 0.125 * x;
                }
                return { x, srtt, v4: 4 * rttvar, margin: Math.max(200, 4 * rttvar), rto: srtt + Math.max(200, 4 * rttvar) };
            });
        };
        const steady = run(Array(30).fill(100));
        const jumpy = run(Array.from({ length: 30 }, (_, i) => (i % 2 ? 250 : 50)));
        const draw = (path, n, r, { ms = "n-act", ts = "n-act" } = {}) => {
            let s = capHTML(200, 18, path) + capHTML(200, 38, r ? `measurement ${n}: ${r.x} ms` : "no measurement yet");
            const v = r ? [Math.round(r.srtt), Math.round(r.v4), Math.round(r.margin), Math.round(r.rto)] : ["?", "?", "?", "?"];
            s += boxHTML(20, 54, 160, 40, `${v[0]} ms`, r ? "n-act" : "n-idle", "smoothed RTT");
            s += boxHTML(220, 54, 160, 40, `${v[1]} ms`, "n-idle", "4 x variation");
            s += boxHTML(20, 124, 160, 40, `${v[2]} ms`, r ? ms : "n-idle", "margin, floor 200");
            s += boxHTML(220, 124, 160, 40, `${v[3]} ms`, r ? ts : "n-idle", "timeout (RTO)");
            return svgHTML(400, 190, s);
        };
        const S = "steady path: always 100 ms";
        const J = "jumpy path: 50, 250, 50, 250 ...";
        return [
            { stage: draw(S, 0, null), note: "TCP's timer is the <b>smoothed round trip</b> plus a margin of <code>4 x variation</code>. Linux never lets the margin drop below <code>200 ms</code>." },
            { stage: draw(S, 1, steady[0]), note: "First measurement, <code>100 ms</code>. The variation starts at half of it, so the margin is <code>200</code> and the timeout is <code>300 ms</code>." },
            { stage: draw(S, 5, steady[4], { ms: "n-cmp" }), note: "Every new measurement is the same, so the variation shrinks each time. Without a floor the margin would get smaller and smaller." },
            { stage: draw(S, 30, steady[29], { ms: "n-cmp", ts: "n-done" }), note: "After 30 samples the variation is almost zero. The <b>floor of 200 ms</b> holds the margin, so the steady path gets <code>300 ms</code>." },
            { stage: draw(J, 1, jumpy[0]), note: "Now the jumpy path. The first measurement is <code>50 ms</code>, so the timeout starts at <code>250 ms</code>." },
            { stage: draw(J, 2, jumpy[1]), note: "The next one is <code>250 ms</code>, far from the average. The variation jumps, and the margin rises above the floor." },
            { stage: draw(J, 3, jumpy[2]), note: "Back to <code>50 ms</code>. This one is nearer to the average, so the variation eases a little, but stays above the floor." },
            { stage: draw(J, 6, jumpy[5]), note: "The measurements keep swinging. The average settles in the middle, but every sample misses it widely, so the margin is now the large part." },
            { stage: draw(J, 30, jumpy[29], { ts: "n-done" }), note: "After 30 samples the margin dominates and the timeout is <code>583 ms</code>, more than half a second." },
            { stage: svgHTML(400, 130, boxHTML(20, 30, 160, 44, "300 ms", "n-done", "steady 100 ms") + boxHTML(220, 30, 160, 44, "583 ms", "n-out", "jumps 50 to 250")), note: "<b>Conclusion.</b> Jitter hurts as much as delay. The less predictable the path, the longer TCP must wait before it dares to call a packet lost." },
        ];
    },
};

VIZ["q-36-send-blocks"] = {
    title: "Why send() blocks on an idle network",
    legend: [["lg-act", "active"], ["lg-cmp", "waiting"], ["lg-done", "flowing"], ["lg-out", "full or stopped"], ["lg-idle", "empty"]],
    build() {
        const draw = ({ p = "n-act", pl = "calls send()", sb = 0, rb = 0, c = "n-done", cl = "reading", wire = "e-act", win = "window: open" }) => {
            const buf = (y, n, label) => {
                let s = capHTML(10, y - 8, label, "start");
                for (let i = 0; i < 4; i++) s += boxHTML(10 + i * 62, y, 56, 30, i < n ? "data" : "", i < n ? (n === 4 ? "n-out" : "n-cmp") : "n-idle");
                return s;
            };
            let s = boxHTML(10, 14, 130, 40, "producer", p, pl);
            s += buf(96, sb, "your send buffer");
            s += arrowHTML(130, 134, 130, 172, wire) + capHTML(146, 158, win, "start");
            s += buf(192, rb, "consumer's receive buffer");
            s += boxHTML(10, 244, 130, 40, "consumer", c, cl);
            return svgHTML(400, 306, s);
        };
        return [
            { stage: draw({ sb: 1, rb: 1 }), note: "Normal flow: <code>send()</code> puts data in your <b>send buffer</b>, TCP moves it to the consumer's <b>receive buffer</b>, and the consumer reads it." },
            { stage: draw({ sb: 1, rb: 1, c: "n-out", cl: "stopped reading" }), note: "The consumer <b>stops reading</b>. The network is still fine, and you keep sending." },
            { stage: draw({ sb: 1, rb: 3, c: "n-out", cl: "stopped reading", win: "window: shrinking" }), note: "Data still arrives but nothing leaves, so the receive buffer fills up. The advertised window gets smaller." },
            { stage: draw({ sb: 1, rb: 4, c: "n-out", cl: "stopped reading", wire: "e-idle", win: "window: 0" }), note: "The receive buffer is full. The consumer advertises a <b>window of zero</b>, which means \"send nothing more\"." },
            { stage: draw({ sb: 3, rb: 4, c: "n-out", cl: "stopped reading", wire: "e-idle", win: "window: 0" }), note: "The network is now idle, but your program still calls <code>send()</code>. The data collects in your own send buffer." },
            { stage: draw({ p: "n-cmp", pl: "blocked in send()", sb: 4, rb: 4, c: "n-out", cl: "stopped reading", wire: "e-idle", win: "window: 0" }), note: "Your send buffer is full too, so the kernel makes <code>send()</code> <b>wait</b>. This is backpressure, and it protects the memory of both machines." },
            { stage: draw({ p: "n-out", pl: "write() = false", sb: 4, rb: 4, c: "n-out", cl: "stopped reading", wire: "e-idle", win: "window: 0" }), note: "In Node the same signal is <code>write()</code> returning <code>false</code>. If you keep writing anyway, data piles up in your process until it is killed." },
            { stage: draw({ p: "n-cmp", pl: "waits for drain", sb: 4, rb: 4, c: "n-out", cl: "stopped reading", wire: "e-idle", win: "window: 0" }), note: "So stop and wait for <code>drain</code>, or let <code>stream.pipeline()</code> do it for you." },
            { stage: draw({ p: "n-cmp", pl: "waits for drain", sb: 4, rb: 2, cl: "reading again", win: "window: open" }), note: "When the consumer reads again, room appears in its buffer and it advertises a window larger than zero." },
            { stage: draw({ p: "n-act", pl: "sends again", sb: 1, rb: 2, cl: "reading again" }), note: "Your send buffer drains, <code>drain</code> fires, and the producer continues." },
            { stage: draw({ p: "n-done", pl: "paced", sb: 1, rb: 1 }), note: "<b>Conclusion.</b> A blocked <code>send()</code> on an idle network points at a slow reader. Look at the consumer, and respect the backpressure signal." },
        ];
    },
};

VIZ["q-37-aimd-fairness"] = {
    title: "AIMD: two unequal flows become equal",
    legend: [["lg-act", "both add 1"], ["lg-out", "both halve"], ["lg-done", "equal share"], ["lg-idle", "start"]],
    build() {
        let a = 80, b = 10;
        const at = [{ a, b }];
        for (let rtt = 1; rtt <= 200; rtt++) {
            if (a + b >= 100) { a /= 2; b /= 2; } else { a += 1; b += 1; }
            at.push({ a, b });
        }
        const draw = (rtt, state, what) => {
            const v = at[rtt];
            const bar = (y, name, n) =>
                capHTML(10, y - 6, `${name}: ${n.toFixed(0)}`, "start") +
                `<rect x="10" y="${y}" width="380" height="20" rx="6" class="n-idle" stroke-width="2"/>` +
                `<rect x="10" y="${y}" width="${(n * 3.8).toFixed(1)}" height="20" rx="6" class="${state}" stroke-width="2"/>`;
            let s = capHTML(200, 18, `round trip ${rtt}: ${what}`);
            s += bar(48, "flow A", v.a) + bar(100, "flow B", v.b);
            s += capHTML(200, 148, `gap ${(v.a - v.b).toFixed(0)}  -  link holds 100`);
            return svgHTML(400, 165, s);
        };
        return [
            { stage: draw(0, "n-idle", "the start"), note: "Two flows share a link of <code>100</code> units. Flow A uses <code>80</code> and flow B <code>10</code>. Nobody coordinates them." },
            { stage: draw(1, "n-act", "room left"), note: "There is room, so <b>both add 1</b>. The gap stays <code>70</code>." },
            { stage: draw(5, "n-act", "link is full"), note: "After five round trips they are at <code>85</code> and <code>15</code>. The link is full, and adding has not changed the gap at all." },
            { stage: draw(6, "n-out", "overflow"), note: "Overflow: <b>both halve</b>. The bigger flow loses much more, so the gap is cut from <code>70</code> to <code>35</code>." },
            { stage: draw(25, "n-act", "adding again"), note: "They add together again. At round trip 25 they are at <code>62</code> and <code>27</code>, still <code>35</code> apart." },
            { stage: draw(32, "n-out", "overflow"), note: "The next overflow halves both again, and the gap is halved again." },
            { stage: draw(50, "n-act", "adding again"), note: "At round trip 50 they are at <code>52</code> and <code>34</code>. Every cycle shrinks the difference." },
            { stage: draw(100, "n-act", "adding again"), note: "At round trip 100 they are at <code>43</code> and <code>39</code>, almost equal." },
            { stage: draw(200, "n-done", "equal"), note: "At round trip 200 both have <code>37</code>. Neither flow was ever told about the other." },
            { stage: svgHTML(400, 130, boxHTML(20, 30, 160, 44, "add the same", "n-act", "gap unchanged") + boxHTML(220, 30, 160, 44, "cut by half", "n-done", "gap halved")), note: "<b>Conclusion.</b> Additive increase and multiplicative decrease give fairness without a referee. But ten connections grab more, and short round trips still win." },
        ];
    },
};

VIZ["q-38-slow-start"] = {
    title: "100 KB: a new connection against an old one",
    legend: [["lg-act", "sent this trip"], ["lg-done", "delivered"], ["lg-idle", "not sent yet"], ["lg-out", "window reset"]],
    build() {
        const draw = (head, parts, lines) => {
            let s = capHTML(200, 18, head);
            const names = ["14 KB", "28 KB", "56 KB", "2 KB"];
            parts.forEach((st, i) => (s += boxHTML(8 + i * 98, 34, 90, 40, names[i], st, `data trip ${i + 1}`)));
            lines.forEach((t, i) => (s += capHTML(200, 122 + i * 20, t)));
            return svgHTML(400, 170, s);
        };
        const I = "n-idle", A = "n-act", D = "n-done";
        return [
            { stage: draw("new connection, 100 KB to send", [I, I, I, I], ["round trips used: 0", "delivered: 0 of 100 KB"]), note: "A request over a <b>fresh</b> connection has to deliver <code>100 KB</code>." },
            { stage: draw("handshake", [I, I, I, I], ["round trips used: 1", "delivered: 0 of 100 KB"]), note: "The first round trip is spent on the handshake. No part of the <code>100 KB</code> moves yet." },
            { stage: draw("slow start: 10 segments", [A, I, I, I], ["round trips used: 2", "delivered: 14 of 100 KB"]), note: "A new connection may send only <b>10 segments</b>, about <code>14 KB</code>, and must then wait for ACKs." },
            { stage: draw("window doubles", [D, A, I, I], ["round trips used: 3", "delivered: 42 of 100 KB"]), note: "The ACKs come back and the window <b>doubles</b>: <code>28 KB</code> this trip, <code>42 KB</code> in total." },
            { stage: draw("window doubles again", [D, D, A, I], ["round trips used: 4", "delivered: 98 of 100 KB"]), note: "It doubles again to <code>56 KB</code>. Now <code>98 KB</code> are delivered." },
            { stage: draw("the last piece", [D, D, D, A], ["round trips used: 5", "delivered: 100 of 100 KB"]), note: "The last <code>2 KB</code> need one more trip. That makes <b>5 round trips</b>: 1 handshake and 4 for data." },
            { stage: svgHTML(400, 170, capHTML(200, 18, "established connection") + boxHTML(60, 40, 280, 44, "100 KB at once", "n-act", "window already large") + capHTML(200, 130, "round trips used: 1")), note: "An old connection already has a <b>large window</b> and needs no handshake. It sends everything in <code>1</code> round trip." },
            { stage: svgHTML(400, 170, capHTML(200, 18, "old connection after a silence") + boxHTML(60, 40, 280, 44, "window shrinks", "n-out", "Linux default") + capHTML(200, 130, "the next burst ramps up again")), note: "One catch: Linux shrinks the window again after a period of silence, so bursty traffic pays slow start again." },
            { stage: svgHTML(400, 170, capHTML(200, 18, "setting for bursty, long-lived connections") + boxHTML(40, 40, 320, 44, "window kept", "n-done", "tcp_slow_start_after_idle=0") + capHTML(200, 130, "net.ipv4.tcp_slow_start_after_idle=0")), note: "Setting <code>net.ipv4.tcp_slow_start_after_idle=0</code> keeps the window. It is one of the few kernel settings worth changing." },
            { stage: svgHTML(400, 130, boxHTML(20, 30, 160, 44, "5 trips", "n-out", "new connection") + boxHTML(220, 30, 160, 44, "1 trip", "n-done", "reused one")), note: "<b>Conclusion.</b> The extra trips are the handshake and slow start. Reusing connections beats most kernel tuning." },
        ];
    },
};

VIZ["q-39-dns-5s"] = {
    title: "Why a lookup sometimes takes exactly 5 seconds",
    legend: [["lg-act", "sending"], ["lg-cmp", "waiting"], ["lg-done", "answered"], ["lg-out", "dropped"], ["lg-idle", "idle"]],
    build() {
        const draw = ({ clock = "0 s", app = "n-idle", al = "", ct = "n-idle", cl = "connection table", dns = "n-idle", dl = "DNS server", q = "n-idle", qq = "n-idle", ql = "", qql = "" }) => {
            let s = capHTML(200, 18, clock.startsWith("fix") ? clock : `time: ${clock}`);
            s += boxHTML(8, 34, 110, 40, "resolver", app, al);
            s += boxHTML(145, 34, 110, 40, "conntrack", ct, cl);
            s += boxHTML(282, 34, 110, 40, "DNS", dns, dl);
            s += arrowHTML(120, 54, 143, 54, "e-act") + arrowHTML(257, 54, 280, 54, "e-act");
            s += boxHTML(60, 118, 130, 36, "A question", q, ql) + boxHTML(210, 118, 130, 36, "AAAA question", qq, qql);
            return svgHTML(400, 185, s);
        };
        return [
            { stage: draw({ app: "n-act", al: "needs a name" }), note: "A program in the cluster looks up a name. The stub resolver will ask two questions: <code>A</code> for IPv4 and <code>AAAA</code> for IPv6." },
            { stage: draw({ app: "n-act", al: "one source port", q: "n-act", qq: "n-act", ql: "UDP", qql: "UDP" }), note: "Both questions leave as <b>UDP</b> packets from the <b>same source port</b> at the same moment." },
            { stage: draw({ ct: "n-out", cl: "race", q: "n-act", qq: "n-out", qql: "dropped" }), note: "Connection tracking tries to record both at once. It loses the race and <b>drops one packet</b>." },
            { stage: draw({ app: "n-cmp", al: "waiting", dns: "n-done", dl: "got one", q: "n-done", ql: "answered", qq: "n-out", qql: "lost" }), note: "The other question gets its answer. The resolver still waits for the missing one, and UDP itself will never resend it." },
            { stage: draw({ clock: "2.5 s", app: "n-cmp", al: "still waiting", q: "n-done", ql: "answered", qq: "n-out", qql: "lost" }), note: "Nothing is slow here. No server is working on it. The resolver is only <b>waiting for a timer</b>." },
            { stage: draw({ clock: "5 s", app: "n-act", al: "timeout", q: "n-done", ql: "answered", qq: "n-act", qql: "asked again" }), note: "After the default timeout of <code>5 s</code> the resolver asks again." },
            { stage: draw({ clock: "just over 5 s", app: "n-done", al: "has both", ct: "n-idle", dns: "n-done", dl: "answers", q: "n-done", ql: "answered", qq: "n-done", qql: "answered" }), note: "The retry gets through and the lookup ends. It took the 5 second timer plus the normal few milliseconds." },
            { stage: draw({ clock: "fix 1", app: "n-act", al: "asks nearby", ct: "n-done", cl: "avoided", dns: "n-done", dl: "node cache" }), note: "Fix: run a DNS cache on each node (<code>NodeLocal DNSCache</code>), so the lookups avoid the race." },
            { stage: draw({ clock: "fix 2", app: "n-act", al: "new socket", ct: "n-done", cl: "no clash", q: "n-done", qq: "n-done", ql: "first socket", qql: "reopened" }), note: "Or add <code>single-request-reopen</code> to the resolver options, so the two questions do not clash on one socket." },
            { stage: svgHTML(400, 130, boxHTML(20, 30, 160, 44, "exactly 5 s", "n-out", "a timer") + boxHTML(220, 30, 160, 44, "lost packet", "n-act", "what to look for")), note: "<b>Conclusion.</b> A suspiciously round latency is always a timer. Exactly 5 seconds means a DNS packet was lost and asked again." },
        ];
    },
};

VIZ["q-40-back-after-logout"] = {
    title: "Back button after logout shows the account page",
    legend: [["lg-act", "active now"], ["lg-done", "safe"], ["lg-out", "leak"], ["lg-idle", "not involved"]],
    build() {
        const draw = ({ user = "Ann", us = "n-idle", cache = "empty", cs = "n-idle", ss = "n-idle", sl = "server", left = "", right = "", head = "" }) => {
            let s = capHTML(200, 18, head);
            s += boxHTML(8, 36, 110, 42, user, us, "browser");
            s += boxHTML(145, 36, 110, 42, cache, cs, "stored copy");
            s += boxHTML(282, 36, 110, 42, sl, ss, "origin");
            if (left) s += arrowHTML(143, 57, 121, 57, left);
            if (right) s += arrowHTML(257, 57, 280, 57, right);
            return svgHTML(400, 120, s);
        };
        return [
            { stage: draw({ us: "n-act", ss: "n-act", right: "e-act", head: "logged in: GET /account" }), note: "Ann is logged in and opens her account page. The request goes to the server." },
            { stage: draw({ cache: "account page", cs: "n-act", left: "e-act", head: "response allows storing" }), note: "The response does not forbid storing, so the browser <b>keeps a copy</b> of the page." },
            { stage: draw({ us: "n-act", cache: "account page", ss: "n-act", sl: "session ended", right: "e-act", head: "Ann logs out" }), note: "Ann logs out. The server ends the session, but the stored copy is still on the machine." },
            { stage: draw({ us: "n-out", cache: "account page", cs: "n-out", left: "e-act", head: "Ann presses Back" }), note: "Back shows the stored page <b>without asking the server</b>. Anyone at this computer can see the account." },
            { stage: draw({ cache: "account page", cs: "n-out", head: "no-cache: stored all the same" }), note: "<code>no-cache</code> is not enough, because it still <b>permits storing</b> the page." },
            { stage: draw({ user: "Bob", us: "n-out", cache: "Ann's page", cs: "n-out", left: "e-act", head: "public on a CDN: worse" }), note: "Worse: with <code>public</code>, or <code>max-age</code> without <code>private</code>, a CDN could store Ann's page and hand it to another user, here Bob." },
            { stage: draw({ us: "n-act", ss: "n-act", right: "e-act", head: "Cache-Control: private, no-store" }), note: "The fix: send <code>Cache-Control: private, no-store</code> with every page behind a login." },
            { stage: draw({ cache: "nothing kept", cs: "n-done", left: "e-done", head: "no copy at all" }), note: "<code>no-store</code> keeps no copy at all, and <code>private</code> tells shared caches that the page is for one user." },
            { stage: draw({ us: "n-done", cache: "nothing kept", cs: "n-done", ss: "n-done", sl: "asks login", right: "e-done", head: "Back again, after logout" }), note: "Now there is nothing to show from storage. The browser must ask the server, which has ended the session and asks for a login." },
            { stage: svgHTML(400, 130, boxHTML(20, 30, 160, 44, "private pages", "n-done", "private, no-store") + boxHTML(220, 30, 160, 44, "public routes", "n-act", "choose per route")), note: "<b>Conclusion.</b> Make <code>private, no-store</code> the default for everything behind a login, and choose caching on purpose for each public route." },
        ];
    },
};

VIZ["q-41-h2-loss"] = {
    title: "One lost packet: HTTP/2 against HTTP/1.1",
    legend: [["lg-act", "sending"], ["lg-done", "moving"], ["lg-out", "stalled or lost"], ["lg-cmp", "slowed"], ["lg-idle", "not started"]],
    build() {
        const draw = (head, st, foot) => {
            let s = capHTML(200, 18, head);
            st.forEach((c, i) => (s += boxHTML(8 + (i % 3) * 132, 34 + Math.floor(i / 3) * 54, 120, 36, st.length === 6 ? (head.startsWith("HTTP/1.1") ? `conn ${i + 1}` : `stream ${i + 1}`) : "", c)));
            s += capHTML(200, 154, foot);
            return svgHTML(400, 168, s);
        };
        const all = (c) => Array(6).fill(c);
        const one = (c, other) => [other, c, other, other, other, other];
        return [
            { stage: draw("HTTP/2: six streams", all("n-idle"), "all share one TCP connection"), note: "HTTP/2 sends many requests as <b>streams over one TCP connection</b>. Six streams are shown." },
            { stage: draw("HTTP/2: no loss", all("n-done"), "0% loss: HTTP/2 wins clearly"), note: "With <code>0%</code> loss all streams flow together, and HTTP/2 wins clearly." },
            { stage: draw("HTTP/2: one packet is lost", one("n-out", "n-done"), "the packet belonged to stream 2"), note: "A poor mobile link loses a packet. It carried data for stream 2 only." },
            { stage: draw("HTTP/2: TCP holds back the rest", all("n-out"), "all streams stop until the resend"), note: "TCP delivers bytes in order, so it holds back everything behind the gap. <b>All streams stop</b>, also those that lost nothing." },
            { stage: draw("HTTP/2: after the resend", all("n-cmp"), "the one connection halves its speed"), note: "The resend arrives, but TCP also halves the speed of the only connection, so every stream is slower." },
            { stage: draw("HTTP/1.1: six connections", all("n-done"), "each has its own TCP state"), note: "HTTP/1.1 uses <b>six connections</b> instead." },
            { stage: draw("HTTP/1.1: one packet is lost", one("n-out", "n-done"), "only a sixth of the traffic stalls"), note: "The same loss now stalls only one connection. The other five keep moving." },
            { stage: draw("HTTP/1.1: after the resend", one("n-cmp", "n-done"), "only one connection halves its speed"), note: "Only that connection halves its speed. At about <code>2%</code> loss this can beat HTTP/2." },
            { stage: draw("HTTP/3: six streams", one("n-out", "n-done"), "one connection, streams recover alone"), note: "HTTP/3 keeps one connection, but each stream recovers by itself. A loss stalls only the stream that lost data." },
            { stage: svgHTML(400, 130, boxHTML(8, 30, 120, 44, "HTTP/2", "n-out", "all stall") + boxHTML(140, 30, 120, 44, "HTTP/1.1", "n-cmp", "one of six") + boxHTML(272, 30, 120, 44, "HTTP/3", "n-done", "one stream")), note: "<b>Conclusion.</b> HTTP/2 puts everything on one TCP connection, so one lost packet stops all of it. On lossy links it can be slower; HTTP/3 fixes this." },
        ];
    },
};

VIZ["q-42-alt-svc"] = {
    title: "How a browser discovers HTTP/3",
    legend: [["lg-act", "active now"], ["lg-done", "using HTTP/3"], ["lg-cmp", "using HTTP/2"], ["lg-out", "blocked"], ["lg-idle", "not involved"]],
    build() {
        const draw = ({ bs = "n-idle", bl = "knows nothing", ss = "n-idle", sl = "speaks both", req = "", res = "", rs = "e-act", lines = [] }) => {
            let s = boxHTML(8, 24, 130, 44, "browser", bs, bl) + boxHTML(262, 24, 130, 44, "server", ss, sl);
            if (req) s += arrowHTML(142, 34, 258, 34, rs, req);
            if (res) s += arrowHTML(258, 62, 142, 62, rs) + capHTML(200, 80, res);
            lines.forEach((t, i) => (s += capHTML(200, 116 + i * 20, t)));
            return svgHTML(400, 160, s);
        };
        return [
            { stage: draw({ lines: ["first visit ever"] }), note: "Your server has HTTP/3 enabled, but this browser cannot know that. It may not assume that a server speaks QUIC." },
            { stage: draw({ bs: "n-act", req: "TCP + TLS", lines: ["so it starts the safe way"] }), note: "So the first connection uses <b>TCP</b>." },
            { stage: draw({ bs: "n-cmp", bl: "uses HTTP/2", ss: "n-cmp", req: "GET /", res: "200 + Alt-Svc: h3", lines: ["the response advertises HTTP/3"] }), note: "The request goes over HTTP/2. The response carries an <code>Alt-Svc</code> header that says HTTP/3 is available." },
            { stage: draw({ bs: "n-act", bl: "remembers h3", lines: ["this is normal: nothing is broken"] }), note: "The browser <b>remembers</b> the header. That is why most first visits show HTTP/2 in your logs." },
            { stage: draw({ bs: "n-done", bl: "uses HTTP/3", ss: "n-done", req: "QUIC, UDP 443", res: "200 over HTTP/3", rs: "e-done", lines: ["next connection"] }), note: "From the <b>next connection</b> it uses HTTP/3 over QUIC, which runs on UDP port 443." },
            { stage: draw({ bs: "n-done", bl: "h3 at once", ss: "n-done", req: "QUIC first", rs: "e-done", lines: ["DNS HTTPS record said: h3"] }), note: "To get HTTP/3 on the first visit too, publish an <b>HTTPS record in DNS</b>. The browser then starts with HTTP/3 straight away." },
            { stage: draw({ bs: "n-cmp", bl: "stays on HTTP/2", ss: "n-out", sl: "UDP 443 closed", req: "QUIC", rs: "e-idle", lines: ["check the security group"] }), note: "If later visits do not switch either, check the usual suspect first: <b>UDP 443 closed</b> in the security group." },
            { stage: draw({ bs: "n-cmp", bl: "stays on HTTP/2", ss: "n-out", sl: "balancer: no h3", req: "QUIC", rs: "e-idle", lines: ["check the load balancer in front"] }), note: "Or the <b>load balancer</b> in front does not support HTTP/3." },
            { stage: draw({ bs: "n-cmp", bl: "falls back", req: "QUIC blocked", rs: "e-idle", lines: ["a few percent of networks block UDP", "their users always use HTTP/2"] }), note: "Some networks block UDP altogether. Their users will always fall back, whatever you configure." },
            { stage: svgHTML(400, 130, boxHTML(20, 30, 160, 44, "first visit", "n-cmp", "HTTP/2 is normal") + boxHTML(220, 30, 160, 44, "later visits", "n-done", "should be HTTP/3")), note: "<b>Conclusion.</b> HTTP/3 is discovered through <code>Alt-Svc</code> or a DNS record. HTTP/2 on a first visit is expected; on later visits, check UDP 443 and the balancer." },
        ];
    },
};

/* ---- question animations, batch 5 ---- */

VIZ["q-43-zero-rtt-replay"] = {
    title: "Replaying recorded 0-RTT data",
    legend: [["lg-act", "sending now"], ["lg-done", "accepted safely"], ["lg-out", "attack or harm"], ["lg-idle", "not involved"]],
    build() {
        const draw = ({ c = "n-idle", a = "n-idle", s = "n-idle", e1 = "e-idle", e2 = "e-idle", lines = [], sub = "waiting" }) => {
            let out = boxHTML(20, 24, 150, 48, "client", c);
            out += boxHTML(255, 112, 150, 48, "attacker", a);
            out += boxHTML(490, 24, 150, 48, "server", s, sub);
            out += arrowHTML(172, 48, 486, 48, e1);
            out += pathHTML("M405 136 H565 V92", e2);
            lines.forEach((t, i) => (out += capHTML(330, 196 + i * 19, t)));
            return svgHTML(660, 230, out);
        };
        const f = (state, note) => ({ stage: draw(state), note });
        return [
            f({ lines: ["client has a ticket from an earlier visit", "request: POST /transfer"] }, "A returning client can send a request in <b>0-RTT early data</b>, inside its first message. Here the request is <code>POST /transfer</code>."),
            f({ c: "n-act", e1: "e-act", lines: ["ClientHello + early data", "POST /transfer (encrypted)"] }, "The client sends the handshake opening and the encrypted request together. It does not wait for the server."),
            f({ c: "n-done", a: "n-out", e1: "e-done", lines: ["attacker records a copy", "cannot read it, cannot change it"] }, "An attacker on the path <b>records</b> these bytes. The data is encrypted, so the attacker cannot read or change it."),
            f({ c: "n-done", s: "n-done", e1: "e-done", sub: "transfer 1 done", lines: ["server accepts early data", "no fresh server randomness yet"] }, "The server accepts the early data and makes the transfer. It has not yet added any fresh randomness of its own to this data."),
            f({ a: "n-act", s: "n-act", e2: "e-act", sub: "transfer 1 done", lines: ["the same bytes arrive again", "they still look valid"] }, "Later the attacker <b>sends the same bytes again</b>. Nothing in them depends on a fresh value from the server, so they still look valid."),
            f({ a: "n-out", s: "n-out", e2: "e-act", sub: "transfer 2 done", lines: ["POST /transfer ran twice", "that is a replay attack"] }, "If the server processes it, the transfer happens <b>twice</b>. The attacker never needed to decrypt anything."),
            f({ c: "n-done", s: "n-done", e1: "e-done", sub: "safe request", lines: ["rule: 0-RTT only for requests", "that are safe to repeat"] }, "Defence one: accept 0-RTT only for requests that are <b>safe to repeat</b>. Running one of those twice does no harm."),
            f({ c: "n-act", s: "n-act", e1: "e-act", sub: "behind a proxy", lines: ["proxy marks the request", "Early-Data: 1"] }, "Defence two, behind a proxy: the server looks for the <code>Early-Data: 1</code> header, which says this request arrived as early data."),
            f({ c: "n-act", s: "n-out", e1: "e-idle", sub: "425 Too Early", lines: ["POST /transfer not run yet", "answer: 425 Too Early"] }, "For an unsafe request the server does not run it. It answers <code>425 Too Early</code>."),
            f({ c: "n-done", s: "n-done", e1: "e-done", sub: "transfer done once", lines: ["full handshake completes", "client repeats the request"] }, "The client repeats the request <b>after the full handshake</b>, which includes fresh values from both sides. Now the server runs it."),
            f({ lines: ["recorded 0-RTT data can be replayed", "not read, not changed"] }, "<b>Conclusion.</b> Recorded 0-RTT data can be replayed, though not read or changed. Allow it only for requests that are safe to repeat."),
        ];
    },
};

VIZ["q-44-retry-layers"] = {
    title: "Retries at two layers multiply",
    legend: [["lg-act", "calling now"], ["lg-done", "fixed design"], ["lg-out", "failing or wasted"], ["lg-idle", "not involved"]],
    build() {
        const draw = ({ u = "n-idle", a = "n-idle", b = "n-idle", c = "n-out", e1 = "e-idle", e2 = "e-idle", e3 = "e-idle", tries = [], count = 0, lines = [] }) => {
            let s = boxHTML(16, 26, 130, 46, "user", u);
            s += boxHTML(182, 26, 130, 46, "service A", a, "3 attempts, 2 s");
            s += boxHTML(348, 26, 130, 46, "service B", b, "3 attempts, 2 s");
            s += boxHTML(514, 26, 130, 46, "bottom", c, "down");
            s += arrowHTML(148, 49, 178, 49, e1) + arrowHTML(314, 49, 344, 49, e2) + arrowHTML(480, 49, 510, 49, e3);
            s += capHTML(20, 116, "calls that reach bottom: " + count, "start");
            for (let i = 0; i < 9; i++) {
                const x = 20 + (i % 3) * 210;
                const y = 128 + Math.floor(i / 3) * 40;
                s += boxHTML(x, y, 200, 30, i < count ? `A try ${Math.floor(i / 3) + 1}, B try ${(i % 3) + 1}` : "·", i < count ? (tries[i] || "n-out") : "n-idle");
            }
            lines.forEach((t, i) => (s += capHTML(330, 268 + i * 19, t)));
            return svgHTML(660, 300, s);
        };
        const f = (state, note) => ({ stage: draw(state), note });
        const now = (n) => Array.from({ length: 9 }, (_, i) => (i === n - 1 ? "n-act" : "n-out"));
        return [
            f({ lines: ["A calls B, B calls bottom", "both: 2 s timeout, 3 attempts"] }, "<code>A</code> calls <code>B</code>, and <code>B</code> calls a bottom service. Both use a <code>2 s</code> timeout and <code>3</code> attempts. The bottom service is down."),
            f({ u: "n-act", a: "n-act", b: "n-act", e1: "e-act", e2: "e-act", e3: "e-act", count: 1, tries: now(1), lines: ["one user request arrives"] }, "One user request arrives. <code>A</code> calls <code>B</code>, and <code>B</code> makes its first call to the bottom service. It fails."),
            f({ a: "n-act", b: "n-act", e2: "e-act", e3: "e-act", count: 2, tries: now(2), lines: ["B retries"] }, "<code>B</code> retries. That is a second call to a service that is already down."),
            f({ a: "n-act", b: "n-out", e3: "e-act", count: 3, tries: now(3), lines: ["B has used all 3 attempts"] }, "<code>B</code> makes its third attempt and gives up. One call from <code>A</code> has cost <b>3 calls</b> at the bottom."),
            f({ a: "n-act", b: "n-act", e2: "e-act", e3: "e-act", count: 6, lines: ["A tries again, B starts over with 3 attempts"] }, "<code>A</code> treats this as a failure and retries. <code>B</code> knows nothing about the earlier round, so it makes <b>3 more</b> calls."),
            f({ a: "n-out", b: "n-out", e2: "e-act", e3: "e-act", count: 9, lines: ["3 × 3 = 9 calls"] }, "<code>A</code> makes its third attempt. Retries <b>multiply</b> at each layer: <code>3 × 3 = 9</code> calls for one user request."),
            f({ u: "n-out", a: "n-out", b: "n-out", count: 9, lines: ["the user has left", "work may still be running below"] }, "The waiting adds up too. The work can go on long after the user has gone, while the failing service gets extra load."),
            f({ u: "n-act", a: "n-idle", b: "n-done", e2: "e-done", e3: "e-done", count: 3, lines: ["fix 1: only B retries", "A makes one attempt: 1 × 3 = 3 calls"] }, "Fix one: <b>retry at one layer only</b>, normally the one nearest the failure. Here only <code>B</code> retries, so the bottom gets <code>3</code> calls."),
            f({ a: "n-done", b: "n-done", e2: "e-done", count: 3, lines: ["fix 2: A sends the time left", "B stops when the budget is gone"] }, "Fix two: pass the <b>remaining time budget</b> down with the request. Inner calls stop when the outer caller has given up."),
            f({ a: "n-done", b: "n-done", c: "n-out", e2: "e-done", e3: "e-done", count: 1, lines: ["fix 3: a retry budget", "in an outage most requests get 1 try"] }, "Fix three: add a <b>retry budget</b>. During an outage retries stay a small percentage of the traffic instead of tripling it."),
            f({ u: "n-idle", c: "n-out", lines: ["one retrying layer + time budget + retry budget"] }, "<b>Conclusion.</b> Two layers of 3 attempts turn one request into up to 9 calls. Retry at one layer, pass down the time budget and limit retries."),
        ];
    },
};

VIZ["q-45-cache-rehash"] = {
    title: "4 cache nodes become 3: how many keys move?",
    legend: [["lg-act", "new owner"], ["lg-done", "stays"], ["lg-out", "moves or lost"], ["lg-idle", "not checked yet"]],
    build() {
        const NODES = ["a", "b", "c", "d"];
        const RING = ["a", "b", "c", "d", "a", "c", "d", "b", "a", "b", "d", "c"];
        const draw = (heading, cell, lines) => {
            let s = capHTML(20, 20, heading, "start");
            for (let i = 0; i < 12; i++) {
                const [label, state] = cell(i);
                s += boxHTML(20 + (i % 4) * 158, 32 + Math.floor(i / 4) * 48, 146, 38, label, state);
            }
            lines.forEach((t, i) => (s += capHTML(330, 196 + i * 19, t)));
            return svgHTML(660, 230, s);
        };
        const before = (h) => NODES[h % 4];
        const after = (h) => NODES[h % 3];
        const mod = (upto) => (h) => {
            if (h >= upto) return [`${h}: on ${before(h)}`, "n-idle"];
            return before(h) === after(h) ? [`${h}: stays ${after(h)}`, "n-done"] : [`${h}: ${before(h)} → ${after(h)}`, "n-out"];
        };
        const ringMoved = { 3: "a", 6: "b", 10: "c" };
        const f = (heading, cell, lines, note) => ({ stage: draw(heading, cell, lines), note });
        return [
            f("hash % 4: 12 sample key hashes", (h) => [`${h}: on ${before(h)}`, "n-done"], ["nodes a, b, c, d", "3 keys each"], "Take 12 keys with hashes <code>0-11</code> on 4 nodes <code>a-d</code>. With <code>hash % 4</code>, each node holds 3 of them."),
            f("node d is removed", (h) => [`${h}: on ${before(h)}`, before(h) === "d" ? "n-out" : "n-done"], ["only d's keys have lost their node", "but the formula changes for every key"], "Node <code>d</code> goes. Only its keys 3, 7 and 11 have lost their home, but the formula now becomes <code>hash % 3</code> for <b>every</b> key."),
            f("recompute with hash % 3", mod(3), ["hashes 0, 1, 2: same answer"], "Recompute. Hashes <code>0</code>, <code>1</code> and <code>2</code> give the same node as before, so they stay."),
            f("recompute with hash % 3", mod(6), ["3, 4, 5 all change node"], "Hash <code>3</code> moves from <code>d</code> to <code>a</code>. Hashes <code>4</code> and <code>5</code> also move, although their nodes are still alive."),
            f("recompute with hash % 3", mod(9), ["6, 7, 8 all change node"], "Hashes <code>6</code>, <code>7</code> and <code>8</code> get a different node too."),
            f("recompute with hash % 3", mod(12), ["9 of 12 keys move = 75%"], "Hashes <code>9-11</code> also move. In total <b>9 of 12</b> keys move: <b>75%</b>, about three quarters of the cache."),
            f("what the database sees", (h) => (before(h) === after(h) ? [`${h}: hit`, "n-done"] : [`${h}: miss → DB`, "n-out"]), ["the database gets nearly the full load", "while the cluster is already weak"], "Every moved key is a cache miss. The database suddenly gets nearly the full load, which can finish off a weakened system."),
            f("consistent hashing: 4 nodes on a ring", (i) => [`key ${i}: on ${RING[i]}`, "n-done"], ["each key: next node clockwise", "many points per node keep shares even"], "Now place nodes and keys on a circle. Each key belongs to the <b>next node clockwise</b>. Here each node holds 3 sample keys."),
            f("node d leaves the ring", (i) => [`key ${i}: on ${RING[i]}`, RING[i] === "d" ? "n-out" : "n-done"], ["only d's keys need a new owner", "3 of 12 = 25%"], "Remove <code>d</code>. The other nodes' points do not move, so only keys 3, 6 and 10 need a new owner: about <b>25%</b>."),
            f("d's keys go to the survivors", (i) => (i in ringMoved ? [`key ${i}: d → ${ringMoved[i]}`, "n-act"] : [`key ${i}: on ${RING[i]}`, "n-done"]), ["many points per node", "spread d's load over a, b and c"], "With many points per node, <code>d</code>'s keys spread over all the survivors instead of landing on one neighbour."),
            f("the measured result for 10,000 keys", (i) => (i < 9 ? [`modulo: moves`, "n-out"] : [`stays`, "n-done"]), ["hash % n: 75% move", "consistent hashing: 22% move"], "The code in the answer measures it on 10,000 keys: <code>hash % n</code> moves <b>75%</b>, the ring moves <b>22%</b>. The 12 boxes show the modulo share."),
            f("consistent hashing", (i) => [`key ${i}: on ${i in ringMoved ? ringMoved[i] : RING[i]}`, "n-done"], ["75% vs about 25%"], "<b>Conclusion.</b> Going from 4 to 3 nodes, <code>hash % n</code> loses about 75% of the cache and consistent hashing only about 25%, the removed node's share."),
        ];
    },
};

VIZ["q-46-purge-hiding"] = {
    title: "Where an old file can hide after a purge",
    legend: [["lg-act", "looking here"], ["lg-done", "fresh"], ["lg-out", "may hold the old file"], ["lg-idle", "not checked"]],
    build() {
        const NAMES = ["browser", "worker", "edge", "shield", "origin"];
        const draw = (states, lines, file = "file: app.js") => {
            let s = capHTML(20, 22, file, "start");
            NAMES.forEach((n, i) => {
                const x = 12 + i * 130;
                s += boxHTML(x, 36, 114, 44, n, states[i] || "n-idle");
                if (i) s += arrowHTML(x - 15, 58, x - 2, 58, "e-idle");
            });
            lines.forEach((t, i) => (s += capHTML(330, 110 + i * 19, t)));
            return svgHTML(660, 150, s);
        };
        const f = (states, lines, note, file) => ({ stage: draw(states, lines, file), note });
        return [
            f([], ["purge: succeeded", "some users still see the old file"], "The CDN says the purge <b>succeeded</b>, yet some users still get the old file. Work outward from the user, one cache at a time."),
            f(["n-out"], ["browser keeps its own copy", "a CDN purge cannot reach it"], "First the <b>browser</b>. It has its own copy and no CDN purge can reach it."),
            f(["n-out"], ["max-age of one year", "out of your control"], "If that copy was sent with a <code>max-age</code> of a year, it is out of your control. The browser will not even ask again."),
            f(["n-out", "n-act"], ["a service worker has its own store"], "Next, a <b>service worker</b> may answer from its own store, before the request ever reaches the network."),
            f(["n-out", "n-out", "n-act"], ["another edge location", "may not have processed the purge"], "Then the <b>edge</b>. This user's edge location may be one that has not processed the purge yet."),
            f(["n-out", "n-out", "n-out", "n-act"], ["shield still holds the old version"], "Between the edges and the origin there may be a <b>shield</b> tier that still holds the old version."),
            f(["n-out", "n-out", "n-out", "n-out"], ["purged edge asks the shield", "and is refilled with the old file"], "A freshly purged edge then asks the shield and is <b>refilled with the old version</b>. The purge worked and was undone."),
            f(["n-out", "n-out", "n-out", "n-out", "n-act"], ["origin may have its own cache"], "Last, the <b>origin</b> itself may still be serving the old file from its own cache."),
            f(["n-done", "n-done", "n-done", "n-done", "n-done"], ["new build, new name", "no cache has this name yet"], "The way out: put a <b>hash in the file name</b>. A new version is a new URL, so no cache anywhere can hold a stale copy of it.", "file: app.9f2a1c.js"),
            f(["n-done", "n-done", "n-done", "n-done", "n-done"], ["browser → worker → edge → shield → origin", "hashed names cannot be stale"], "<b>Conclusion.</b> A purge covers only CDN caches, and they can refill. Check browser, service worker, edges, shield and origin, or use hashed file names.", "file: app.9f2a1c.js"),
        ];
    },
};

VIZ["q-47-nat-path"] = {
    title: "Follow the packet: private instance to the internet",
    legend: [["lg-act", "checking now"], ["lg-done", "correct"], ["lg-out", "broken"], ["lg-idle", "not checked"]],
    build() {
        const draw = ({ st = [], edge = "e-idle", back = false, lines = [] }) => {
            let s = bandHTML(8, 8, 170, 100, "private subnet") + bandHTML(190, 8, 170, 100, "public subnet");
            const boxes = [[22, "instance"], [204, "NAT gateway"], [380, "internet GW"], [522, "internet"]];
            boxes.forEach(([x, label], i) => (s += boxHTML(x, 46, i < 2 ? 142 : 120, 44, label, st[i] || "n-idle")));
            [[166, 200], [348, 376], [502, 518]].forEach(([x1, x2]) => {
                s += back ? arrowHTML(x2, 68, x1, 68, edge) : arrowHTML(x1, 68, x2, 68, edge);
            });
            lines.forEach((t, i) => (s += capHTML(330, 138 + i * 19, t)));
            return svgHTML(660, 200, s);
        };
        const f = (state, note) => ({ stage: draw(state), note });
        return [
            f({ st: ["n-out"], lines: ["cannot reach the internet", "security group: all outbound allowed"] }, "An instance in a private subnet cannot reach the internet. Its security group allows all outbound traffic, so check the rest of the path."),
            f({ st: ["n-act"], edge: "e-act", lines: ["private route table", "0.0.0.0/0 → NAT gateway"] }, "The private subnet's <b>route table</b> needs <code>0.0.0.0/0</code> pointing to a NAT gateway."),
            f({ st: ["n-done", "n-act"], lines: ["NAT gateway must be in a PUBLIC subnet"] }, "The <b>NAT gateway</b> must sit in a public subnet, not in the private one that it serves."),
            f({ st: ["n-done", "n-act", "n-act"], edge: "e-act", lines: ["public route table", "0.0.0.0/0 → internet gateway"] }, "The public subnet has its own route table, and it must point to the <b>internet gateway</b>. Now the packet can get out."),
            f({ st: ["n-done", "n-done", "n-done", "n-act"], edge: "e-done", lines: ["network ACL, outbound: traffic allowed"] }, "Each subnet's <b>network ACL</b> must allow the outbound traffic on the way."),
            f({ st: ["n-done", "n-done", "n-done", "n-act"], edge: "e-act", back: true, lines: ["network ACL, inbound: replies", "ports 1024-65535 allowed"] }, "Now follow the reply back. The ACL remembers nothing, so it must allow the replies on ports <code>1024-65535</code>."),
            f({ st: ["n-act"], lines: ["DNS: does the name resolve?"] }, "<b>DNS</b> must work too. A name that does not resolve looks just like a connection problem."),
            f({ st: ["n-out", "n-out"], lines: ["common mistake:", "NAT gateway placed in the private subnet"] }, "The most common mistake is a NAT gateway placed in the <b>private</b> subnet that it is meant to serve. It then has no way to the internet gateway."),
            f({ st: ["n-done", "n-done", "n-done", "n-done"], edge: "e-done", lines: ["routes, NAT placement, ACLs, DNS: all correct"] }, "With the routes, the NAT placement, the ACL rules and DNS all correct, the packet goes out and the reply comes back."),
            f({ st: ["n-done", "n-done", "n-done", "n-done"], edge: "e-done", back: true, lines: ["follow the packet both ways"] }, "<b>Conclusion.</b> Follow the packet out and back: private route to NAT, NAT in a public subnet, public route to the internet gateway, ACLs both ways and DNS."),
        ];
    },
};

VIZ["q-48-ssrf-check"] = {
    title: "SSRF: fetching a user-supplied URL safely",
    legend: [["lg-act", "working now"], ["lg-done", "safe"], ["lg-out", "attack or blocked"], ["lg-idle", "not reached"]],
    build() {
        const draw = ({ u = "n-idle", s = "n-idle", pub = "n-idle", meta = "n-idle", red = "n-idle", e0 = "e-idle", e1 = "e-idle", e2 = "e-idle", e3 = "e-idle", lines = [] }) => {
            let o = boxHTML(16, 80, 130, 46, "user", u);
            o += boxHTML(230, 80, 150, 46, "your server", s);
            o += boxHTML(470, 14, 172, 44, "public image", pub);
            o += boxHTML(470, 80, 172, 44, "cloud metadata", meta, "169.254.169.254");
            o += boxHTML(470, 160, 172, 44, "internal service", red, "10.0.0.8:6379");
            o += arrowHTML(148, 103, 226, 103, e0);
            o += pathHTML("M382 103 H424 V36 H470", e1);
            o += arrowHTML(382, 103, 466, 103, e2);
            o += pathHTML("M382 103 H424 V182 H470", e3);
            lines.forEach((t, i) => (o += capHTML(330, 244 + i * 19, t)));
            return svgHTML(660, 276, o);
        };
        const f = (state, note) => ({ stage: draw(state), note });
        return [
            f({ u: "n-act", s: "n-act", pub: "n-done", e0: "e-act", e1: "e-done", lines: ["intended use:", "fetch a preview image from the URL"] }, "Your server fetches a preview image from a URL that the user supplies. The intended target is a public image."),
            f({ u: "n-out", s: "n-act", meta: "n-out", e0: "e-act", e2: "e-act", lines: ["URL: http://169.254.169.254/", "server hands over cloud credentials"] }, "An attacker supplies <code>http://169.254.169.254/</code>. Your server calls it and hands over its cloud credentials. This is <b>SSRF</b>."),
            f({ u: "n-out", s: "n-act", red: "n-out", e0: "e-act", e3: "e-act", lines: ["URL: http://10.0.0.8:6379/", "server probes the internal network"] }, "With <code>http://10.0.0.8:6379/</code> the server probes your internal network. It can reach places the attacker cannot."),
            f({ s: "n-act", pub: "n-done", e1: "e-act", lines: ["weak check: the host name", "at check time: public address"] }, "Checking only the <b>host name</b> is not enough. When you check it, the name can resolve to a public address."),
            f({ u: "n-out", s: "n-out", meta: "n-out", e2: "e-act", lines: ["at connect time: private address", "DNS rebinding"] }, "When you connect, the same name resolves again and gives a <b>private</b> address. This is <b>DNS rebinding</b>."),
            f({ u: "n-out", s: "n-out", pub: "n-act", red: "n-out", e1: "e-act", e3: "e-act", lines: ["a public URL answers with a redirect", "to an internal address"] }, "A <b>redirect</b> is another way round: a URL that passes the check can send your server anywhere."),
            f({ s: "n-act", lines: ["step 1: resolve the name once", "keep that IP"] }, "The defence: <b>resolve the name once</b> and keep the address you got."),
            f({ s: "n-act", meta: "n-done", red: "n-done", lines: ["step 2: check the IP", "private or link-local: reject"] }, "<b>Check that IP</b>, not the name. Addresses like <code>169.254.169.254</code> or <code>10.0.0.8</code> are rejected."),
            f({ s: "n-act", pub: "n-done", e1: "e-done", lines: ["step 3: connect to the checked IP", "repeat all checks for every redirect"] }, "<b>Connect to that same IP</b>, so a second lookup cannot swap it. Run the same checks again for every redirect."),
            f({ s: "n-done", pub: "n-done", e1: "e-done", lines: ["better: isolated fetch service", "no internal route, IMDSv2 required"] }, "Better still, fetch from an <b>isolated service</b> with no route to the internal network, and require <code>IMDSv2</code>."),
            f({ u: "n-idle", s: "n-done", pub: "n-done", meta: "n-done", red: "n-done", e1: "e-done", lines: ["resolve once, check the IP, connect to it"] }, "<b>Conclusion.</b> A user URL makes your server a proxy for attackers. Check the resolved IP, connect to it, recheck redirects and isolate the fetcher."),
        ];
    },
};

VIZ["q-49-tail-loss"] = {
    title: "Median 20 ms, p99 220 ms: a lost last packet",
    legend: [["lg-act", "happening now"], ["lg-done", "arrived"], ["lg-out", "lost or slow"], ["lg-idle", "not sent yet"]],
    build() {
        const draw = ({ p = [], edge = "e-idle", time = "", lines = [] }) => {
            let s = boxHTML(20, 24, 140, 44, "sender", "n-idle") + boxHTML(500, 24, 140, 44, "receiver", "n-idle");
            s += arrowHTML(162, 46, 496, 46, edge);
            s += capHTML(330, 30, time);
            ["packet 1", "packet 2", "packet 3"].forEach((n, i) => (s += boxHTML(100 + i * 160, 92, 140, 40, n, p[i] || "n-idle")));
            lines.forEach((t, i) => (s += capHTML(330, 166 + i * 19, t)));
            return svgHTML(660, 200, s);
        };
        const D = ["n-done", "n-done", "n-done"];
        const f = (state, note) => ({ stage: draw(state), note });
        return [
            f({ lines: ["median: 20 ms, p99: 220 ms", "CPU, memory, database: fine"] }, "Median latency is <code>20 ms</code> but the 99th percentile is <code>220 ms</code>. CPU, memory and database all look fine."),
            f({ lines: ["220 - 20 = 200 ms", "a familiar number"] }, "The <b>gap</b> is the clue: <code>200 ms</code>, the floor of TCP's retransmission margin on Linux. That suggests a lost packet."),
            f({ p: D, edge: "e-done", time: "20 ms", lines: ["most requests: nothing lost"] }, "A normal request: every packet of the message arrives and it takes about <code>20 ms</code>."),
            f({ p: ["n-done", "n-done", "n-out"], edge: "e-act", lines: ["about 1 request in 100", "the last packet is lost"] }, "About one request in a hundred loses a packet at the <b>tail</b>, the end of the message."),
            f({ p: ["n-done", "n-done", "n-out"], time: "waiting", lines: ["no later packet to reveal the gap", "sender waits for its timer"] }, "Nothing follows the last packet, so the receiver cannot signal a gap. The sender must wait for its retransmission timer."),
            f({ p: ["n-done", "n-done", "n-act"], edge: "e-act", time: "+200 ms", lines: ["timer fires, packet 3 sent again"] }, "After about <code>200 ms</code> more, the timer fires and the packet is sent again."),
            f({ p: D, edge: "e-done", time: "220 ms", lines: ["20 ms + 200 ms = 220 ms", "averages and app metrics hide it"] }, "The request finishes in <code>220 ms</code>. Averages hide this and application metrics cannot see the lost packet."),
            f({ time: "check", lines: ["nstat: TcpRetransSegs vs total sent", "ss -ti: look for retrans"] }, "Test the hypothesis: compare <code>nstat</code> <code>TcpRetransSegs</code> with the total sent, and look for <code>retrans</code> in <code>ss -ti</code>."),
            f({ time: "narrow", p: ["n-act", "n-act", "n-act"], lines: ["do slow requests share", "a host, a rack or a path?"] }, "Then find where the loss is: do the slow requests share a <b>host</b>, a <b>rack</b> or a <b>path</b>?"),
            f({ time: "other delays", lines: ["40 ms: delayed ACK, 200 ms: retransmission", "1 s: lost SYN, 5 s: DNS timeout"] }, "Learn the family: <code>40 ms</code> suggests delayed ACK, <code>200 ms</code> a retransmission, <code>1 s</code> a lost SYN, <code>5 s</code> a DNS timeout."),
            f({ p: ["n-done", "n-done", "n-out"], time: "220 ms", lines: ["a fixed extra delay names its cause"] }, "<b>Conclusion.</b> A tail that is 200 ms above the median points to tail packet loss. Check retransmissions before blaming CPU or the database."),
        ];
    },
};

});
