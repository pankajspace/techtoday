/* ==========================================================================
   Operating Systems Course - whiteboard SVG diagrams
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

    /* ---- shared by several topics */
    /* Vertical lanes, one per actor, time going down. list: [[x, label, colour]] */
    const lanes = (list, y0, y1, w = 120) => list.map(([x, label, k = "b"]) =>
        pill(x - w / 2, y0, w, 26, label, k) + seg(x, y0 + 28, x, y1, "s", "3 5", 1.2)).join("");
    /* Labelled message between two lanes at height y */
    const msg = (x1, x2, y, label, k = "b", dash = "") =>
        arr(x1 + (x2 > x1 ? 4 : -4), y, x2 + (x2 > x1 ? -6 : 6), y, k, dash) + mid((x1 + x2) / 2, y - 7, label, k);
    /* Horizontal bar drawn to scale: label on the left, value on the right. scale: pixels per unit */
    const bar = (x, y, value, scale, label, text, k = "b", h = 22) =>
        note(x - 10, y + h / 2 + 4, label, "w", "end") + box(x, y, Math.max(3, value * scale), h, k, 4) + note(x + Math.max(3, value * scale) + 8, y + h / 2 + 4, text, k);

    /* ==== Diagrams, one block per topic */
    const DIAGRAMS = {};

    // ── Topic 1: What an Operating System Does ──
    {
DIAGRAMS["t01-three-jobs"] = diagram("Three Jobs, One Kernel in the Middle", 270, () => {
    let s = "";
    s += panel(16, 16, 220, 196, "1. HIDE", "b");
    s += card(36, 66, 180, 36, "one SSD: blocks", "s") + arr(126, 106, 126, 136, "a") + card2(36, 140, 180, 48, "bookings.log", "a named file", "g");
    s += panel(250, 16, 220, 196, "2. SHARE", "p");
    s += card(270, 66, 180, 36, "many programs", "b") + arr(360, 106, 360, 136, "a") + card2(270, 140, 180, 48, "4 cores", "take turns", "g");
    s += panel(484, 16, 220, 196, "3. PROTECT", "r");
    s += card(504, 66, 180, 36, "ticketd reads", "b") + arr(594, 106, 594, 136, "r") + card2(504, 140, 180, 48, "boxoffice memory", "refused", "r");
    return s;
}, "Hide the hardware, share it out, and keep programs apart", "g");

DIAGRAMS["t01-layers"] = diagram("Four Words, Four Different Layers", 300, () => {
    let s = panel(16, 14, 540, 162, "USER SPACE", "b");
    s += card(36, 66, 150, 38, "bash (shell)", "a") + card(198, 66, 150, 38, "boxoffice", "b") + card(360, 66, 176, 38, "tools: ls, ps", "b");
    s += card(36, 122, 500, 36, "C library (glibc)", "s");
    s += card(16, 184, 540, 30, "kernel: Linux", "p");
    s += card(16, 222, 540, 28, "hardware: cores, RAM, SSD, network card", "s", 10.6);
    s += seg(572, 16, 572, 214, "g", "", 2.4) + seg(564, 16, 572, 16, "g") + seg(564, 214, 572, 214, "g");
    s += note(584, 100, "operating", "g") + note(584, 116, "system (wide)", "g");
    s += note(584, 148, "distribution:", "w") + note(584, 164, "this, packaged", "w");
    return s;
}, "Strictly, Linux is the kernel. Ubuntu is a distribution built around it", "b");

DIAGRAMS["t01-two-spaces"] = diagram("A Crash Above the Line Kills One Program", 280, () => {
    let s = note(20, 24, "USER SPACE (user mode)", "w");
    s += card2(40, 36, 180, 48, "boxoffice", "keeps running", "g") + card2(270, 36, 180, 48, "ticketd", "bad pointer: dies", "r") + card2(500, 36, 180, 48, "nightly", "keeps running", "g");
    s += seg(16, 108, 704, 108, "a", "6 4", 2);
    s += note(20, 130, "KERNEL SPACE (kernel mode)", "w");
    s += card2(150, 142, 200, 48, "file system", "shared by all", "p") + card2(370, 142, 200, 48, "disk driver", "bad pointer here", "r");
    s += mid(360, 214, "a fault below the line can stop all three programs", "r");
    return s;
}, "User-space faults stay in one process. Kernel faults can take the machine", "r");

DIAGRAMS["t01-abstractions"] = diagram("Each Abstraction Hides One Piece of Hardware", 260, () => {
    const rows = [["processor cores", "process", "a worker of your own"], ["RAM chips", "address space", "private memory"], ["SSD blocks", "file", "named bytes"], ["network card", "socket", "a connection"]];
    let s = "";
    rows.forEach(([hw, name, seen], i) => {
        const y = 18 + i * 48;
        s += card(30, y, 190, 36, hw, "s") + arr(224, y + 18, 282, y + 18, "a") + card(286, y, 160, 36, name, "p") + arr(450, y + 18, 508, y + 18, "g") + card(512, y, 180, 36, seen, "g", 10.6);
    });
    return s;
}, "Programs use the middle column and never see the left one", "p");

DIAGRAMS["t01-lantern"] = diagram("One Server, Three Programs, One Kernel", 320, () => {
    let s = card2(16, 66, 120, 52, "customers", "Mira, Dev", "s") + arr(140, 92, 186, 92, "a");
    s += panel(178, 14, 526, 180, "lantern-01: USER SPACE", "b");
    s += card2(190, 66, 150, 52, "boxoffice", "port 8080", "a") + arr(344, 92, 394, 92, "a") + card2(398, 66, 130, 52, "ticketd", "40 ms/ticket", "b");
    s += card2(560, 66, 130, 52, "nightly", "02:00", "b");
    s += card2(300, 134, 200, 46, "bookings.log", "one line per booking", "g");
    s += arr(270, 122, 320, 132, "g") + arr(504, 140, 580, 122, "g", "5 4");
    s += card(178, 204, 526, 34, "Linux kernel: schedules, maps memory, checks permissions", "p", 11);
    s += card(178, 244, 526, 28, "4 cores · 16 GB RAM · 256 GB SSD · network card", "s", 10.6);
    return s;
}, "boxoffice serves, ticketd prints, nightly reports: the kernel shares it all", "g");

DIAGRAMS["t01-history"] = diagram("From One Job at a Time to Linux", 220, () => {
    let s = seg(30, 62, 690, 62, "s", "", 2.4);
    const marks = [[70, "1950s", "batch", "one job after", "another", "s"], [215, "1961", "time-sharing", "CTSS: many", "users at once", "p"], [360, "1969", "UNIX", "started at", "Bell Labs", "b"], [505, "1973", "UNIX in C", "easier to move", "to new machines", "b"], [650, "1991", "Linux", "a new kernel,", "UNIX-like", "g"]];
    marks.forEach(([x, year, name, a, b, k]) => {
        s += mid(x, 40, year, "w", 12) + seg(x, 56, x, 76, k, "", 2.4) + pill(x - 62, 80, 124, 24, name, k) + mid(x, 128, a) + mid(x, 144, b);
    });
    return s;
}, "Each step shared the machine better: in turn, then at once, then everywhere", "b");

DIAGRAMS["t01-course-map"] = diagram("The Course Follows the Kernel's Jobs", 250, () => {
    const cols = [["CPU", "processes,", "threads, locks", "schedulers,", "futexes"], ["Memory", "address spaces,", "paging", "page tables,", "reclaim"], ["Files and I/O", "files, disks,", "safe writes", "file systems,", "io_uring"], ["Talking, safety", "pipes, signals,", "users", "containers,", "VMs"]];
    let s = note(16, 90, "Basic", "a") + note(16, 162, "Advanced", "g");
    cols.forEach(([name, a, b, c, d], i) => {
        const x = 96 + i * 154;
        s += card(x, 20, 142, 32, name, "p") + card2(x, 66, 142, 48, a, b, "a") + arr(x + 71, 118, x + 71, 134, "g") + card2(x, 138, 142, 48, c, d, "g");
    });
    return s;
}, "Basic shows what happens. Advanced shows how it works inside", "p");
    }

    // ── Topic 2: User Mode, Kernel Mode and System Calls ──
    {
DIAGRAMS["t02-two-modes"] = diagram("A Program Reaches the Disk Only Through the Kernel", 320, () => {
    let s = panel(20, 14, 680, 90, "USER MODE (ring 3)", "b");
    s += card2(50, 48, 200, 44, "boxoffice", "wants to save seat F7", "b");
    s += card2(440, 48, 230, 44, "direct disk command", "CPU refuses it", "r");
    s += panel(20, 120, 420, 70, "KERNEL MODE (ring 0)", "p");
    s += card(150, 148, 270, 32, "check request, run disk driver", "p");
    s += card2(150, 208, 270, 44, "SSD", "bookings.log", "g");
    s += arr(150, 94, 200, 144, "a") + note(186, 114, "system call", "a");
    s += arr(285, 182, 285, 204, "g");
    s += seg(555, 96, 555, 222, "r", "5 4") + seg(555, 222, 428, 222, "r", "5 4") + mid(590, 160, "blocked", "r");
    return s;
}, "Hardware enforces the split: ring 3 can ask, only ring 0 can act", "p");

DIAGRAMS["t02-call-path"] = diagram("One write() Goes Down and One Number Comes Back", 310, () => {
    let s = panel(20, 14, 680, 92, "USER MODE", "b");
    s += card2(40, 50, 190, 44, "boxoffice", "write(fd, record, 64)", "b");
    s += card2(280, 50, 190, 44, "C library wrapper", "number 1 + arguments", "b");
    s += card2(520, 50, 160, 44, "result", "returns 64", "g");
    s += panel(20, 136, 680, 104, "KERNEL MODE", "p");
    s += card2(280, 176, 190, 44, "entry code", "fixed address", "p");
    s += card2(40, 176, 190, 44, "table entry 1", "the write function", "p");
    s += card2(520, 176, 160, 44, "64 bytes", "copied, accepted", "g");
    s += arr(234, 72, 276, 72, "a");
    s += arr(375, 96, 375, 172, "a") + note(386, 124, "syscall instruction", "a");
    s += arr(276, 198, 234, 198, "a");
    s += curve("M135 224 C200 250 500 250 590 224", "g");
    s += arr(600, 172, 600, 98, "g") + note(610, 124, "return", "g");
    return s;
}, "Same program the whole way: only the CPU mode changes", "g");

DIAGRAMS["t02-errno"] = diagram("The Kernel Says −9, C Says −1 and errno 9", 260, () => {
    let s = note(30, 40, "write(99, …): descriptor 99 is not open", "a");
    s += card2(30, 54, 180, 46, "kernel", "returns −9", "r") + arr(214, 77, 296, 77, "a");
    s += card2(300, 54, 180, 46, "wrapper", "negative means error", "p") + arr(484, 77, 566, 77, "r");
    s += card2(570, 54, 130, 46, "−1", "errno = 9 EBADF", "r");
    s += note(30, 134, "write(fd, …, 64): a good descriptor", "a");
    s += card2(30, 148, 180, 46, "kernel", "returns 64", "g") + arr(214, 171, 296, 171, "a");
    s += card2(300, 148, 180, 46, "wrapper", "passes it on", "p") + arr(484, 171, 566, 171, "g");
    s += card2(570, 148, 130, 46, "64", "errno untouched", "g");
    return s;
}, "Test the return value first; read errno only after a failure", "b");

DIAGRAMS["t02-cost"] = diagram("A System Call Costs About a Hundred Function Calls", 190, () => {
    let s = bar(190, 40, 0.5, 6, "function call", "about 0.5 ns", "g");
    s += bar(190, 84, 70, 6, "trivial system call", "about 70 ns", "a");
    s += note(190, 128, "one test on a virtual machine; bars to scale, figures vary by CPU", "");
    return s;
}, "One call is cheap; millions of tiny calls are not", "a");

DIAGRAMS["t02-buffer"] = diagram("printf Waits in a Buffer, write Goes Straight In", 300, () => {
    let s = lanes([[130, "program", "b"], [370, "buffer in process", "p"], [600, "pipe (kernel)", "g"]], 14, 240, 160);
    s += msg(130, 370, 80, "1. printf A", "b");
    s += msg(130, 600, 134, "2. write B", "a");
    s += msg(370, 600, 196, "3. exit flushes A", "p");
    s += note(652, 134, "first", "a") + note(652, 196, "second", "p");
    return s;
}, "Through a pipe the reader sees B, then A", "a");

DIAGRAMS["t02-node-layers"] = diagram("One Line of JavaScript Ends in One System Call", 250, () => {
    let s = card2(30, 52, 180, 48, "your JavaScript", "fs.writeSync(fd, …)", "b");
    s += card2(270, 52, 180, 48, "Node C++ code", "binds JS to libuv", "b");
    s += card2(510, 52, 180, 48, "libuv", "calls write()", "b");
    s += arr(214, 76, 266, 76, "a") + arr(454, 76, 506, 76, "a");
    s += panel(30, 130, 660, 60, "KERNEL MODE", "p");
    s += card(510, 150, 160, 32, "write system call", "g");
    s += arr(600, 104, 600, 146, "a") + note(590, 119, "syscall", "a", "end");
    s += note(30, 118, "user mode: three layers, one process", "");
    return s;
}, "strace shows only the bottom line: the calls that cross into the kernel", "g");
    }

    // ── Topic 3: Interrupts, the Timer and Start-Up ──
    {
DIAGRAMS["t03-three-doors"] = diagram("Three Doors, One Kernel", 290, () => {
    let s = card2(30, 30, 200, 48, "system call", "program asks on purpose", "b");
    s += card2(260, 30, 200, 48, "exception", "instruction cannot go on", "r");
    s += card2(490, 30, 200, 48, "hardware interrupt", "disk, network, timer", "a");
    s += arr(130, 82, 240, 148, "a") + arr(360, 82, 360, 148, "a") + arr(590, 82, 480, 148, "a");
    s += card2(160, 154, 400, 54, "kernel handler", "entry addresses were set at boot", "p");
    s += note(30, 120, "synchronous", "") + note(270, 120, "synchronous", "") + note(606, 120, "asynchronous", "");
    return s;
}, "Who caused it and when tells the three apart", "b");

DIAGRAMS["t03-disk-irq"] = diagram("The Disk Calls Back, So Nobody Has to Wait", 330, () => {
    let s = lanes([[100, "boxoffice", "b"], [360, "kernel", "p"], [620, "SSD", "a"]], 14, 270, 130);
    s += msg(100, 360, 70, "1. read()", "b");
    s += msg(360, 620, 100, "2. fetch the data", "a");
    s += pill(40, 118, 120, 24, "asleep", "s");
    s += pill(285, 134, 150, 24, "ticketd gets the CPU", "g");
    s += msg(620, 360, 190, "3. interrupt: done", "r");
    s += pill(285, 204, 150, 24, "handler: wake up", "p");
    s += msg(360, 100, 252, "4. data", "g");
    return s;
}, "The wait costs the CPU nothing: it runs someone else", "g");

DIAGRAMS["t03-timer-slices"] = diagram("The Timer Takes the CPU Back", 230, () => {
    const x0 = 60, w = 100;
    let s = note(16, 58, "CPU0", "w");
    for (let i = 0; i < 6; i++) {
        const loop = i % 2 === 0;
        s += card(x0 + i * w, 36, w - 4, 38, loop ? "ticketd loop" : "boxoffice", loop ? "r" : "b", 11);
    }
    for (let i = 1; i < 6; i++) s += arr(x0 + i * w - 2, 112, x0 + i * w - 2, 82, "a");
    s += mid(360, 134, "each arrow is a timer tick: the kernel runs and may switch", "a");
    s += mid(360, 155, "slice lengths here are simplified: a real slice can last several ticks", "");
    return s;
}, "A loop with no system calls still cannot keep the CPU", "a");

DIAGRAMS["t03-poll-or-interrupt"] = diagram("Polling Burns the Wait; an Interrupt Frees It", 250, () => {
    let s = note(20, 36, "Polling", "w");
    s += card(20, 46, 90, 36, "ask disk", "b") + card(114, 46, 484, 36, "busy? busy? busy? busy? busy? busy?", "r") + card(602, 46, 100, 36, "use data", "g");
    s += note(20, 118, "Interrupt", "w");
    s += card(20, 128, 90, 36, "ask disk", "b") + card(114, 128, 484, 36, "ticketd renders a ticket", "g") + card(602, 128, 100, 36, "use data", "g");
    s += arr(598, 190, 598, 168, "a") + note(590, 190, "interrupt arrives", "a", "end");
    return s;
}, "Poll only when the answer is expected almost at once", "b");

DIAGRAMS["t03-boot-chain"] = diagram("Each Stage Loads the Next, Then Steps Aside", 270, () => {
    let s = card2(20, 30, 200, 52, "1. firmware", "UEFI or BIOS", "s");
    s += card2(260, 30, 200, 52, "2. boot loader", "GRUB", "b");
    s += card2(500, 30, 200, 52, "3. kernel", "handlers, timer, drivers", "p");
    s += card2(500, 140, 200, 52, "4. initramfs", "find the real disk", "a");
    s += card2(260, 140, 200, 52, "5. PID 1", "systemd on Ubuntu", "g");
    s += card2(20, 140, 200, 52, "6. services, login", "boxoffice, sshd", "g");
    s += arr(224, 56, 256, 56, "a") + arr(464, 56, 496, 56, "a") + arr(600, 86, 600, 136, "a");
    s += arr(496, 166, 464, 166, "a") + arr(256, 166, 224, 166, "a");
    return s;
}, "The last message on screen tells you which stage failed", "g");
    }

    // ── Topic 4: Processes ──
    {
DIAGRAMS["t04-program-process"] = diagram("One Program File, Two Separate Processes", 250, () => {
    let s = card2(30, 74, 180, 56, "/usr/bin/node", "program: a file on disk", "s");
    s += arr(212, 92, 366, 56, "a") + arr(212, 112, 366, 154, "a");
    s += panel(370, 14, 320, 82, "boxoffice · PID 4100", "b") + card(386, 50, 140, 34, "its own memory", "b") + card(540, 50, 136, 34, "its own files", "b");
    s += panel(370, 112, 320, 82, "ticketd · PID 4200", "g") + card(386, 148, 140, 34, "its own memory", "g") + card(540, 148, 136, 34, "its own files", "g");
    return s + mid(270, 108, "run twice", "a");
}, "Same instructions, but nothing in one process's memory is visible to the other");

DIAGRAMS["t04-task-struct"] = diagram("The Kernel Keeps One Record per Task", 340, () => {
    let s = panel(30, 16, 250, 262, "task_struct · boxoffice", "p");
    const rows = [["pid, tgid = 4100", 56], ["__state = sleeping", 92], ["mm", 128], ["files", 164], ["cred", 200], ["real_parent", 236]];
    for (const [t, y] of rows) s += card(48, y, 214, 30, t, "b");
    const out = [["address space", "text, heap, stack", 112, 143], ["open file table", "0, 1, 2, sockets", 162, 179], ["credentials", "UID 1001 lantern", 212, 215], ["parent's record", "PID 1", 262, 251]];
    for (const [a, b, y, from] of out) {
        s += card2(440, y - 22, 250, 44, a, b, "g") + arr(264, from, 436, y, "a");
    }
    s += card2(440, 24, 250, 44, "saved CPU state", "used to resume it", "s") + arr(264, 71, 436, 46, "s", "5 4");
    return s;
}, "The record points to what the process owns; threads can share those parts", "p");

DIAGRAMS["t04-layout"] = diagram("One Process, Five Regions of Memory", 344, () => {
    const rows = [["stack", "function calls, locals · grows down", "a"], ["memory mappings", "libraries, big allocations", "p"], ["heap", "requested while running · grows up", "g"], ["data + BSS", "global variables", "b"], ["text", "instructions · read and execute", "s"]];
    let s = "";
    rows.forEach(([a, b, k], i) => { s += card2(230, 16 + i * 54, 300, 46, a, b, k); });
    s += arr(170, 272, 170, 28, "s") + note(158, 30, "high addresses", "", "end") + note(158, 272, "low addresses", "", "end");
    s += note(546, 44, "boxoffice, PID 4100", "w") + note(546, 62, "about 180 MiB in RAM");
    return s;
}, "Each process has this layout to itself; the real regions are listed in /proc/<pid>/maps");

DIAGRAMS["t04-states"] = diagram("Five Textbook States and Their Linux Letters", 330, () => {
    let s = card2(20, 74, 100, 48, "new", "created", "s");
    s += card2(190, 74, 120, 48, "ready", "Linux: R", "b");
    s += card2(410, 74, 120, 48, "running", "Linux: R", "a");
    s += card2(600, 74, 100, 48, "terminated", "Linux: Z", "r");
    s += card2(290, 208, 140, 48, "blocked", "Linux: S or D", "p");
    s += arr(122, 98, 186, 98, "s") + mid(154, 90, "admit");
    s += arr(312, 86, 406, 86, "a") + mid(360, 76, "picked", "a");
    s += arr(408, 110, 314, 110, "s") + mid(360, 126, "preempted");
    s += arr(532, 98, 596, 98, "r") + mid(564, 90, "exit");
    s += arr(470, 124, 400, 204, "s") + note(446, 172, "must wait");
    s += arr(320, 204, 250, 126, "g") + note(274, 172, "event happens", "g", "end");
    s += note(20, 232, "Stopped (T) is extra:", "w") + note(20, 250, "SIGSTOP pauses, SIGCONT resumes");
    return s;
}, "A blocked task goes back to ready first; it never jumps straight to running");

DIAGRAMS["t04-tree"] = diagram("Every Process on lantern-01 Traces Back to PID 1", 300, () => {
    let s = card2(290, 16, 140, 44, "PID 1", "service manager", "a");
    const columns = [[80, "boxoffice", "4100", "b", "ticketd", "4200"], [290, "cron", "800", "s", "nightly", "5300"], [500, "sshd session", "3890", "s", "bash (Asha)", "3900"]];
    for (const [x, n, p, k, child, cp] of columns) {
        s += card2(x, 100, 140, 44, n, "PID " + p, k) + arr(360, 62, x + 70, 96, "s");
        s += card2(x, 188, 140, 44, child, "PID " + cp, "g") + arr(x + 70, 146, x + 70, 184, "g");
    }
    s += note(704, 30, "PPID names the parent:", "w", "end") + note(704, 48, "ticketd has PPID 4100", "", "end");
    s += note(16, 30, "the sshd listener, between") + note(16, 46, "PID 1 and 3890, is not drawn");
    return s;
}, "Follow PPID upwards from any process and you arrive at PID 1");

DIAGRAMS["t04-switch"] = diagram("A Switch Saves One Task and Restores Another", 340, () => {
    let s = lanes([[120, "boxoffice", "b"], [360, "kernel on cpu0", "p"], [600, "ticketd", "g"]], 16, 280);
    s += msg(120, 360, 78, "fsync: must wait", "a");
    s += card(270, 92, 180, 30, "1. save boxoffice", "p");
    s += card(270, 132, 180, 30, "2. pick ticketd", "p");
    s += card(270, 172, 180, 30, "3. change memory map", "p");
    s += card(270, 212, 180, 30, "4. restore ticketd", "p");
    s += msg(360, 600, 270, "ticketd runs", "g");
    return s;
}, "Step 3 is skipped when both tasks are threads of the same process", "p");
    }

    // ── Topic 5: fork, exec, wait and exit ──
    {
DIAGRAMS["t05-fork-cow"] = diagram("Fork Copies the Map, Not the Memory", 290, () => {
    let s = card2(40, 30, 200, 48, "boxoffice", "PID 4100, the parent", "b");
    s += card2(480, 30, 200, 48, "child", "new PID, fork returned 0", "a");
    s += note(360, 50, "each has its own", "", "middle") + note(360, 66, "page table", "", "middle");
    s += note(360, 112, "pages in RAM", "w", "middle");
    s += card(290, 122, 140, 30, "page: code", "s") + card(290, 160, 140, 30, "page: seats", "g") + card(290, 198, 140, 30, "page: seats copy", "a");
    s += arr(140, 80, 286, 134, "b") + arr(140, 80, 286, 172, "b");
    s += arr(580, 80, 434, 136, "a") + arr(580, 80, 434, 211, "a", "5 4");
    s += note(560, 196, "child writes:", "a") + note(560, 212, "that page is copied", "a");
    s += note(40, 190, "parent still reads", "") + note(40, 206, "the old value", "");
    return s;
}, "Pages stay shared until one side writes; then only that page is copied", "a");

DIAGRAMS["t05-shared-offset"] = diagram("Parent and Child Share One File Position", 250, () => {
    let s = card2(30, 40, 170, 48, "parent", "its fd, e.g. 20", "b");
    s += card2(30, 116, 170, 48, "child", "descriptor 1", "a");
    s += card2(285, 76, 170, 52, "open file", "one shared offset", "p");
    s += arr(202, 64, 281, 92, "b") + arr(202, 140, 281, 112, "a");
    s += arr(457, 102, 512, 102, "g");
    s += panel(516, 30, 180, 150, "tickets.log", "g");
    s += note(530, 90, "parent: F7 paid", "") + note(530, 118, "child: F7 printed", "a") + note(530, 146, "parent: done", "");
    return s;
}, "Each write moves the same offset, so lines follow each other", "g");

DIAGRAMS["t05-exec-keeps"] = diagram("exec Keeps the Process and Replaces the Program", 280, () => {
    let s = panel(30, 14, 250, 200, "PID 4200 before", "b");
    s += card(50, 60, 210, 30, "program: bash", "b") + card(50, 98, 210, 30, "memory: bash's", "b");
    s += card(50, 136, 210, 30, "fds 0, 1, 2 and cwd", "g") + card(50, 174, 210, 30, "PID, parent, user", "g");
    s += panel(440, 14, 250, 200, "PID 4200 after", "a");
    s += card(460, 60, 210, 30, "program: node", "a") + card(460, 98, 210, 30, "memory: new", "a");
    s += card(460, 136, 210, 30, "fds 0, 1, 2 and cwd", "g") + card(460, 174, 210, 30, "PID, parent, user", "g");
    s += arr(284, 93, 436, 93, "a") + mid(360, 82, "execve(node)", "w");
    s += arr(284, 169, 436, 169, "g") + mid(360, 158, "kept", "g");
    return s;
}, "Amber parts are replaced; green parts carry over to the new program", "a");

DIAGRAMS["t05-status-path"] = diagram("Two Ways to Die, One Number in the Shell", 260, () => {
    let s = card2(30, 40, 170, 48, "exit(261)", "normal end", "b");
    s += card2(30, 130, 170, 48, "SIGKILL (9)", "killed", "r");
    s += card2(280, 40, 190, 48, "status: exited", "code 261 & 0xff = 5", "p");
    s += card2(280, 130, 190, 48, "status: signalled", "signal 9", "p");
    s += arr(202, 64, 276, 64, "b") + arr(202, 154, 276, 154, "r");
    s += card2(550, 40, 140, 48, "$? = 5", "the code", "g");
    s += card2(550, 130, 140, 48, "$? = 137", "128 + 9", "r");
    s += arr(472, 64, 546, 64, "g") + arr(472, 154, 546, 154, "r");
    s += mid(115, 24, "child", "w") + mid(375, 24, "what wait returns", "w") + mid(620, 24, "what bash shows", "w");
    return s;
}, "The kernel keeps code or signal apart; the shell folds both into $?", "p");

DIAGRAMS["t05-zombie-orphan"] = diagram("Zombie and Orphan Are Opposite Cases", 290, () => {
    let s = note(30, 40, "Child ends first", "w");
    s += card2(30, 52, 180, 48, "child exits", "memory freed", "b");
    s += card2(270, 52, 180, 48, "zombie", "PID + status only", "r");
    s += card2(510, 52, 180, 48, "parent waits", "entry removed", "g");
    s += arr(212, 76, 266, 76, "r") + arr(452, 76, 506, 76, "g");
    s += note(30, 140, "Parent ends first", "w");
    s += card2(30, 152, 180, 48, "parent exits", "child still runs", "b");
    s += card2(270, 152, 180, 48, "orphan", "keeps running", "a");
    s += card2(510, 152, 180, 48, "new parent", "PID 1 or subreaper", "g");
    s += arr(212, 176, 266, 176, "a") + arr(452, 176, 506, 176, "g");
    s += mid(360, 222, "when the orphan ends, its new parent waits for it", "");
    return s;
}, "A zombie is dead and uncollected; an orphan is alive with a new parent", "r");

DIAGRAMS["t05-shell-steps"] = diagram("The Gap Between fork and exec Sets Up Redirection", 280, () => {
    let s = lanes([[140, "bash 3900", "b"], [500, "child", "a"]], 14, 214, 150);
    s += msg(140, 500, 76, "fork()", "a");
    s += card(420, 92, 160, 30, "open f7.txt as fd 1", "p");
    s += card(420, 132, 160, 30, "execve grep", "a");
    s += card(60, 112, 160, 30, "wait()", "s");
    s += msg(500, 140, 196, "exit status 0", "g", "4 4");
    s += note(596, 110, "only the child's", "") + note(596, 126, "fd 1 changes", "");
    return s;
}, "The shell prepares the child, and grep just writes to descriptor 1", "a");

DIAGRAMS["t05-node-map"] = diagram("Four Node Functions, One Kernel Mechanism", 290, () => {
    let s = card2(20, 24, 200, 44, "spawn(file, args)", "streams", "b");
    s += card2(20, 78, 200, 44, "execFile(file, args)", "buffers output", "b");
    s += card2(20, 132, 200, 44, "exec(string)", "runs /bin/sh -c", "r");
    s += card2(20, 186, 200, 44, "fork(module)", "new node + channel", "b");
    s += card2(330, 100, 150, 56, "fork", "copy of Node", "p");
    s += card2(540, 100, 160, 56, "execve", "new program", "a");
    s += arr(222, 46, 326, 112, "b") + arr(222, 100, 326, 122, "b") + arr(222, 154, 326, 134, "r") + arr(222, 208, 326, 144, "b");
    s += arr(482, 128, 536, 128, "a");
    s += mid(620, 176, "file, /bin/sh or node", "");
    return s;
}, "exec adds a shell in the middle; fork() in Node starts a fresh node", "p");
    }

    // ── Topic 6: Threads ──
    {
DIAGRAMS["t06-share-own"] = diagram("One Process: Shared Memory, Private Execution State", 320, () => {
    let s = panel(16, 14, 688, 104, "SHARED BY ALL THREADS OF boxoffice (PID 4100)", "b");
    s += card2(34, 58, 150, 48, "program code", "one copy", "b") + card2(200, 58, 150, 48, "globals + heap", "seat cache", "b");
    s += card2(366, 58, 150, 48, "open files", "socket, log", "b") + card2(532, 58, 154, 48, "PID, user, cwd", "UID 1001", "b");
    [["MAIN THREAD", "TID 4100", 16], ["THREAD 2", "TID 4101", 248], ["THREAD 3", "TID 4102", 480]].forEach(([name, tid, x]) => {
        s += panel(x, 130, 224, 132, name + " · " + tid, "a");
        s += card(x + 16, 170, 192, 34, "own registers", "a") + card(x + 16, 214, 192, 34, "own stack (8 MiB)", "a");
    });
    return s;
}, "Change something in the top box and every thread sees it", "b");

DIAGRAMS["t06-cost"] = diagram("A Thread Adds a Stack; fork() Adds a Whole Process", 300, () => {
    let s = panel(16, 14, 336, 228, "pthread_create()", "g");
    s += card2(36, 62, 296, 46, "existing address space and files", "reused as they are", "s");
    s += card2(36, 124, 142, 46, "new stack", "8 MiB reserved", "a") + card2(190, 124, 142, 46, "new registers", "and TID", "a");
    s += mid(184, 205, "about 130–210 µs, create + join", "g");
    s += panel(368, 14, 336, 228, "fork()", "r");
    s += card2(388, 62, 296, 46, "new address space", "page tables copied, pages shared", "a");
    s += card2(388, 124, 142, 46, "new fd table", "copy", "a") + card2(542, 124, 142, 46, "new PID", "one thread", "a");
    s += mid(536, 205, "about 450–680 µs, fork + exit + wait", "r");
    return s;
}, "One captured run on a virtual machine: remember the ratio, not the digits", "p");

DIAGRAMS["t06-one-to-one"] = diagram("Linux Schedules Threads, Not Processes", 290, () => {
    let s = panel(16, 14, 688, 84, "USER SPACE: boxoffice, PID 4100", "b");
    s += card(60, 54, 160, 32, "main thread", "b") + card(280, 54, 160, 32, "thread 2", "b") + card(500, 54, 160, 32, "thread 3", "b");
    s += arr(140, 89, 140, 118, "a") + arr(360, 89, 360, 118, "a") + arr(580, 89, 580, 118, "a");
    s += card2(60, 122, 160, 46, "task 4100", "running", "a") + card2(280, 122, 160, 46, "task 4101", "running", "a") + card2(500, 122, 160, 46, "task 4102", "waits for disk", "s");
    s += arr(140, 171, 140, 196, "g") + arr(360, 171, 360, 196, "g");
    s += card(80, 200, 120, 30, "cpu0", "g") + card(300, 200, 120, 30, "cpu1", "g") + mid(580, 218, "no core needed", "");
    return s;
}, "One thread = one kernel task, so one blocked thread does not stop the others", "g");

DIAGRAMS["t06-stack"] = diagram("8 MiB Is Reserved; Only Touched Pages Use RAM", 270, () => {
    let s = card2(40, 76, 130, 56, "guard page", "4 KiB, no access", "r");
    s += card2(178, 76, 370, 56, "reserved, never touched", "addresses only, no RAM", "s");
    s += card2(556, 76, 130, 56, "used pages", "in RAM", "g");
    s += arr(680, 56, 576, 56, "a") + note(540, 60, "stack grows this way", "a", "end");
    s += seg(178, 152, 686, 152, "p") + seg(178, 146, 178, 158, "p") + seg(686, 146, 686, 158, "p");
    s += mid(432, 172, "8 MiB of the address space", "w");
    s += mid(105, 160, "touch it:", "r") + mid(105, 176, "SIGSEGV", "r");
    return s;
}, "1,000 idle threads measured: about 8 GB reserved, under 10 MB resident", "g");

DIAGRAMS["t06-conc-par"] = diagram("Concurrency Takes Turns; Parallelism Runs Together", 300, () => {
    let s = note(20, 34, "1 core: concurrent. Two 40 ms tickets take turns and both finish by 80 ms", "w");
    ["A", "B", "A", "B"].forEach((t, i) => { s += card(90 + i * 140, 50, 136, 34, "ticket " + t + ", 20 ms", i % 2 ? "p" : "b"); });
    s += note(30, 71, "cpu0", "");
    s += note(20, 130, "2 cores: parallel. Both run at the same instant and finish by 40 ms", "w");
    s += card(90, 146, 276, 34, "ticket A, 40 ms", "b") + note(30, 167, "cpu0", "");
    s += card(90, 188, 276, 34, "ticket B, 40 ms", "p") + note(30, 209, "cpu1", "");
    s += seg(90, 232, 650, 232, "s") + mid(90, 246, "0 ms", "") + mid(370, 246, "40 ms", "") + mid(650, 246, "80 ms", "");
    return s;
}, "Threads give concurrency on any machine; parallelism needs free cores", "g");

DIAGRAMS["t06-node-threads"] = diagram("boxoffice: Many Threads, One Runs Your JavaScript", 290, () => {
    let s = panel(16, 14, 688, 218, "ONE PROCESS, PID 4100", "b");
    s += card2(34, 58, 200, 58, "main thread", "your JavaScript + loop", "a");
    s += card2(250, 58, 210, 58, "6 helper threads", "V8 engine, debug signal", "s");
    s += card2(476, 58, 210, 58, "4 libuv threads", "files, DNS, some crypto", "p");
    s += card2(34, 150, 200, 56, "Worker (optional)", "own V8 and loop", "g");
    s += arr(134, 119, 134, 146, "g") + note(144, 136, "messages", "g");
    s += mid(470, 170, "1 + 6 = 7 threads at start", "w") + mid(470, 190, "+ 4 after the first pool use = 11", "w");
    return s;
}, "Node is single-threaded for your code, not as a process (Node 22.24)", "b");

DIAGRAMS["t06-choose"] = diagram("Choose by What the Work Does", 310, () => {
    let s = card(20, 40, 200, 40, "must a crash stay apart?", "p") + arr(224, 60, 456, 60, "g") + mid(340, 52, "yes", "g");
    s += card2(460, 36, 240, 48, "separate process", "ticketd, nightly", "g");
    s += arr(120, 83, 120, 116, "a") + note(130, 104, "no", "a");
    s += card(20, 120, 200, 40, "mostly computing?", "p") + arr(224, 140, 456, 140, "g") + mid(340, 132, "yes", "g");
    s += card2(460, 116, 240, 48, "worker threads", "about one per free core", "g");
    s += arr(120, 163, 120, 196, "a") + note(130, 184, "no", "a");
    s += card(20, 200, 200, 40, "mostly waiting", "b") + arr(224, 220, 456, 220, "g");
    s += card2(460, 196, 240, 48, "event loop", "2,000 open connections", "g");
    return s;
}, "Measure first: CPU time close to elapsed time means computing", "a");
    }

    // ── Topic 7: CPU Scheduling: The Classic Algorithms ──
    {
DIAGRAMS["t07-bursts"] = diagram("A Booking Gives Up the CPU While It Waits for the Disk", 230, () => {
    const x = (t) => 150 + t * 65;
    let s = note(20, 61, "booking", "w") + note(20, 111, "CPU core", "w") + note(20, 148, "time (ms)");
    s += card(x(0), 40, 325, 34, "CPU burst 5 ms", "a") + card(x(5) + 3, 40, 124, 34, "waits 2 ms", "s") + card(x(7) + 3, 40, 62, 34, "1 ms", "a");
    s += card(x(0), 90, 325, 34, "runs booking", "a") + card(x(5) + 3, 90, 124, 34, "other job", "b") + card(x(7) + 3, 90, 62, 34, "booking", "a");
    [0, 5, 7, 8].forEach((t) => { s += mid(x(t), 148, String(t)); });
    s += mid(x(6), 168, "I/O burst: fsync", "g");
    return s;
}, "A blocked job needs no CPU, so the scheduler gives the core to someone else");

DIAGRAMS["t07-metrics"] = diagram("Three Clocks on One Job: booking Under Round Robin", 270, () => {
    const x = (t) => 40 + t * 25;
    let s = card(x(3), 46, x(12) - x(3), 34, "ready, 9 ms", "s") + card(x(12), 46, 100, 34, "runs 4", "g");
    s += card(x(16), 46, x(24) - x(16), 34, "ready, 8 ms", "s") + card(x(24), 46, 25, 34, "1", "g");
    s += mid(x(3), 36, "arrives 3", "w") + mid(x(12), 36, "first run 12", "w") + mid(x(25), 36, "done 25", "w");
    s += seg(x(3), 108, x(12), 108, "a", "", 3) + mid((x(3) + x(12)) / 2, 126, "response = 12 − 3 = 9", "a");
    s += seg(x(3), 154, x(25), 154, "p", "", 3) + mid((x(3) + x(25)) / 2, 172, "turnaround = 25 − 3 = 22", "p");
    s += mid(360, 200, "waiting = turnaround 22 − burst 5 = 17  (the two slate parts: 9 + 8)", "w");
    return s;
}, "Response stops at the first run; turnaround stops only when the job is done", "a");

DIAGRAMS["t07-convoy"] = diagram("One Long Job in Front Delays Everyone Behind It", 250, () => {
    const x = (t) => 110 + t * 4.8;
    let s = note(20, 66, "A, B, C", "w") + note(20, 146, "B, C, A", "w");
    s += card(x(0), 46, 478, 34, "A runs 100 s", "r") + card(x(100) + 2, 46, 46, 34, "B", "b") + card(x(110) + 2, 46, 46, 34, "C", "b");
    s += mid(360, 102, "finish at 100, 110, 120: average turnaround 110 s", "r");
    s += card(x(0), 126, 46, 34, "B", "b") + card(x(10) + 2, 126, 46, 34, "C", "b") + card(x(20) + 2, 126, 476, 34, "A runs 100 s", "g");
    s += mid(360, 182, "finish at 10, 20, 120: average turnaround 50 s", "g");
    return s;
}, "Same work, same total time: only the order changed (OSTEP's example)", "r");

DIAGRAMS["t07-quantum"] = diagram("A Short Quantum Starts Jobs Sooner and Switches More", 270, () => {
    let s = note(150, 34, "average response time (ms)", "w") + note(470, 34, "context switches", "w");
    [["q = 1 ms", 0.75, 23, "a"], ["q = 4 ms", 4.5, 7, "a"], ["q = 10 ms", 8.75, 3, "a"]].forEach(([label, resp, sw], i) => {
        const y = 54 + i * 50;
        s += note(20, y + 16, label, "w") + box(150, y, resp * 26, 24, "g", 4) + note(158 + resp * 26, y + 16, String(resp), "g");
        s += box(470, y, sw * 9, 24, "a", 4) + note(478 + sw * 9, y + 16, String(sw), "a");
    });
    s += mid(360, 206, "q = 10 ms is longer than every burst, so it behaves exactly like FCFS");
    return s;
}, "Pick a quantum long enough to hide switch cost and short enough to feel quick", "a");

DIAGRAMS["t07-gantt"] = diagram("Same Four Jobs, Four Different Orders", 320, () => {
    const x = (t) => 80 + t * 21;
    const colour = { report: "b", seatmap: "g", ticket: "p", booking: "a" };
    const short = { report: "rep", seatmap: "seat", ticket: "tick", booking: "book" };
    const rows = [
        ["FCFS", "8.75", [["report", 0, 8], ["seatmap", 8, 12], ["ticket", 12, 21], ["booking", 21, 26]]],
        ["SJF", "7.75", [["report", 0, 8], ["seatmap", 8, 12], ["booking", 12, 17], ["ticket", 17, 26]]],
        ["SRTF", "6.50", [["report", 0, 1], ["seatmap", 1, 5], ["booking", 5, 10], ["report", 10, 17], ["ticket", 17, 26]]],
        ["RR q=4", "11.75", [["report", 0, 4], ["seatmap", 4, 8], ["ticket", 8, 12], ["booking", 12, 16], ["report", 16, 20], ["ticket", 20, 24], ["booking", 24, 25], ["ticket", 25, 26]]],
    ];
    let s = note(x(26) + 14, 30, "avg wait", "w");
    rows.forEach(([name, wait, parts], i) => {
        const y = 44 + i * 48;
        s += note(16, y + 20, name, "w") + note(x(26) + 22, y + 20, wait, "w");
        parts.forEach(([job, a, b]) => {
            const w = (b - a) * 21 - 2;
            s += box(x(a), y, w, 32, colour[job], 4);
            if (w > 30) s += mid(x(a) + w / 2, y + 20, short[job], "w");
        });
    });
    [0, 4, 8, 12, 16, 20, 26].forEach((t) => { s += mid(x(t), 248, String(t)); });
    s += mid(360, 265, "rep = report, seat = seatmap, tick = ticket, book = booking; unlabelled slivers: 1 ms");
    return s;
}, "All end at 26 ms; who waits depends on the order", "g");

DIAGRAMS["t07-aging"] = diagram("Aging Lifts a Waiting Job Until It Gets a Turn", 250, () => {
    let s = "";
    [["0 s", "level 5", "s"], ["1 s", "level 4", "s"], ["2 s", "level 3", "b"], ["3 s", "level 2", "a"], ["4 s", "level 1", "g"]].forEach(([t, level, k], i) => {
        const x = 20 + i * 138, y = 130 - i * 22;
        s += card2(x, y, 118, 46, level, "waited " + t, k);
        if (i < 4) s += arr(x + 120, y + 14, x + 136, y + 3, "a");
    });
    s += mid(360, 36, "new tickets always arrive at level 1", "r") + mid(631, 106, "runs next", "g") + mid(631, 122, "oldest at level 1", "g");
    return s;
}, "Without aging the job stays at level 5 for ever while level 1 work keeps coming", "g");
    }

    // ── Topic 8: Scheduling on Linux: Priorities, Time Slices and Load ──
    {
DIAGRAMS["t08-classes"] = diagram("The Kernel Asks the Classes From the Top Down", 342, () => {
    const rows = [
        ["stop", "kernel's own urgent work", "s"],
        ["deadline", "CPU time needed by a date", "s"],
        ["real-time (FIFO, RR)", "fixed priority 1 to 99", "s"],
        ["fair (EEVDF)", "boxoffice, ticketd, nightly, bash", "a"],
        ["ext", "scheduler loaded as BPF", "s"],
        ["idle", "nothing else to run", "s"],
    ];
    let s = note(40, 20, "a CPU is free: ask here first", "w");
    rows.forEach(([name, what, k], i) => {
        const y = 32 + i * 42;
        s += card(120, y, 210, 32, name, k) + note(350, y + 20, what, k === "a" ? "a" : "");
    });
    s += arr(80, 36, 80, 272, "a");
    return s + note(40, 286, "lower", "a");
}, "Normal programs all sit in the fair class", "a");

DIAGRAMS["t08-nice-share"] = diagram("Nice Splits a Core Only When Two Tasks Want It", 290, () => {
    let s = panel(16, 14, 336, 214, "ONE CORE, BOTH BUSY", "a");
    s += note(36, 74, "ticketd, nice 0, weight 1024", "w") + bar(36, 84, 90.3, 2.4, "", "90.3%", "g");
    s += note(36, 142, "nightly, nice 10, weight 110", "w") + bar(36, 152, 9.7, 2.4, "", "9.7%", "a");
    s += note(36, 210, "share = weight / 1134", "");
    s += panel(368, 14, 336, 214, "TWO CORES, ONE EACH", "b");
    s += note(388, 74, "ticketd on cpu0", "w") + bar(388, 84, 100, 2.4, "", "100%", "g");
    s += note(388, 142, "nightly on cpu1", "w") + bar(388, 152, 100, 2.4, "", "100%", "g");
    s += note(388, 210, "nothing to share", "");
    return s;
}, "Nice is a weight under contention, never a speed limit", "a");

DIAGRAMS["t08-task-states"] = diagram("Who Took the CPU Away Tells You Why", 300, () => {
    let s = card2(40, 70, 190, 52, "runnable (R)", "wants a CPU", "b");
    s += card2(480, 70, 190, 52, "running (R)", "on a CPU now", "a");
    s += card2(260, 186, 190, 52, "sleeping (S or D)", "waits for an event", "s");
    s += arr(234, 84, 476, 84, "a") + mid(355, 76, "picked by the scheduler", "a");
    s += arr(476, 108, 234, 108, "r") + mid(355, 126, "preempted: involuntary", "r");
    s += arr(560, 126, 454, 200, "p") + note(520, 182, "waits: voluntary", "p");
    s += arr(256, 200, 140, 126, "g") + note(60, 182, "event arrives", "g");
    return s;
}, "Many involuntary switches: the task is competing for CPU", "b");

DIAGRAMS["t08-load-count"] = diagram("Load Counts Waiting for the Disk Too", 300, () => {
    let s = panel(16, 14, 250, 110, "R: WANTS A CPU", "a");
    s += card(36, 68, 90, 34, "task 1", "a");
    s += panel(282, 14, 422, 110, "D: WAITS, CANNOT BE INTERRUPTED", "r");
    for (let i = 0; i < 8; i++) s += card(298 + i * 50, 68, 42, 34, "D", "r");
    s += card2(180, 156, 150, 50, "load = 1 + 8", "counts both", "p") + arr(334, 181, 396, 181, "a");
    s += card2(400, 156, 150, 50, "9.00", "once settled", "g");
    s += note(36, 232, "4 CPUs: only task 1 wants one, so the others sit idle", "w");
    return s;
}, "High load with idle CPUs: look at storage, not at the scheduler", "r");
    }

    // ── Topic 9: Race Conditions and Locks ──
    {
DIAGRAMS["t09-lost-update"] = diagram("Two Loads of 41 Lose One Booking", 320, () => {
    let s = card(30, 14, 190, 30, "thread A", "b") + card(265, 14, 190, 30, "counter in memory", "p") + card(500, 14, 190, 30, "thread B", "b");
    const rows = [
        ["load: reg = 41", "41", ""],
        ["", "41", "load: reg = 41"],
        ["add: reg = 42", "41", "add: reg = 42"],
        ["store 42", "42", ""],
        ["", "42", "store 42"],
    ];
    rows.forEach(([a, m, b], i) => {
        const y = 54 + i * 40;
        if (a) s += card(30, y, 190, 30, a, "a");
        if (b) s += card(500, y, 190, 30, b, "a");
        s += card(320, y, 80, 30, m, i === 4 ? "r" : "s");
    });
    s += note(310, 234, "43 expected", "r", "end");
    s += arr(316, 69, 224, 69, "b") + arr(404, 109, 496, 109, "b") + arr(224, 189, 316, 189, "a") + arr(496, 229, 404, 229, "r");
    return s;
}, "B's copy was stale: its store overwrites A's addition", "r");

DIAGRAMS["t09-critical-section"] = diagram("A Critical Section Lets One Thread In at a Time", 210, () => {
    let s = note(20, 62, "thread A", "w") + note(20, 112, "thread B", "w");
    s += card(100, 42, 90, 32, "lock", "p") + card(194, 42, 190, 32, "critical section", "a") + card(388, 42, 90, 32, "unlock", "p") + card(482, 42, 210, 32, "other work", "s");
    s += card(100, 92, 90, 32, "other work", "s") + card(194, 92, 90, 32, "lock", "p") + card(288, 92, 190, 32, "waits (asleep)", "s") + card(482, 92, 190, 32, "critical section", "a");
    s += arr(433, 76, 433, 90, "g") + note(490, 144, "B enters only after A unlocks", "g");
    return s + arr(100, 146, 200, 146, "s") + note(206, 150, "time", "");
}, "The two amber boxes never overlap: that is mutual exclusion", "g");

DIAGRAMS["t09-mutex-states"] = diagram("A Mutex Is Free or Held, and Waiters Sleep", 250, () => {
    let s = card2(40, 70, 170, 52, "FREE", "no owner", "g") + card2(310, 70, 170, 52, "HELD", "owner: thread A", "a") + card2(540, 70, 150, 52, "asleep", "thread B", "s");
    s += curve("M150 66 C200 24 320 24 370 66", "a") + mid(260, 28, "A: lock() takes it", "a");
    s += curve("M370 126 C320 168 200 168 150 126", "g") + mid(260, 172, "A: unlock()", "g");
    s += arr(484, 86, 536, 86, "b") + curve("M615 126 C590 170 450 170 420 126", "p", "5 4");
    s += mid(590, 52, "B: lock() on HELD", "b") + mid(545, 180, "unlock wakes B; B tries again", "p");
    return s;
}, "Waiting means sleeping: a queued thread burns no CPU", "b");

DIAGRAMS["t09-lock-scope"] = diagram("One Lock per Screen Lets Unrelated Bookings Run Together", 270, () => {
    let s = panel(20, 14, 330, 196, "ONE LOCK FOR THE CINEMA", "r") + panel(370, 14, 330, 196, "ONE seatLock PER SCREEN", "g");
    [1, 2, 3].forEach((n, i) => {
        const y = 62 + i * 46;
        s += note(34, y + 19, "screen " + n, "w") + card(100 + i * 80, y, 74, 30, "book", "a");
        s += note(384, y + 19, "screen " + n, "w") + card(450, y, 74, 30, "book", "a") + note(536, y + 19, "lock " + n, "g");
    });
    return s;
}, "Left: three bookings take three turns. Right: they finish together", "g");

DIAGRAMS["t09-fix-choice"] = diagram("Choose the Fix by the Shape of the Update", 260, () => {
    let s = card(20, 44, 200, 40, "Is the data shared?", "p") + card(260, 44, 200, 40, "One number, one step?", "p") + card(500, 44, 200, 40, "Several steps or fields", "p");
    s += arr(224, 64, 256, 64, "a") + arr(464, 64, 496, 64, "a");
    s += mid(240, 38, "yes", "a") + mid(480, 38, "no", "a");
    s += arr(120, 88, 120, 130, "g") + mid(136, 112, "no", "g") + arr(360, 88, 360, 130, "g") + mid(378, 112, "yes", "g") + arr(600, 88, 600, 130, "g");
    s += card2(30, 134, 180, 52, "nothing to do", "each has its own", "g") + card2(270, 134, 180, 52, "atomic operation", "Atomics.add", "g") + card2(510, 134, 180, 52, "mutex", "lock ... unlock", "g");
    return s;
}, "Two atomic steps in a row are not atomic together", "b");

DIAGRAMS["t09-check-then-act"] = diagram("One Call Closes the Gap Between Check and Act", 280, () => {
    let s = panel(20, 14, 330, 206, "CHECK, THEN CREATE", "r") + panel(370, 14, 330, 206, "CREATE OR FAIL", "g");
    s += card(36, 58, 140, 30, "Mira: F7 free?", "b") + card(194, 58, 140, 30, "Dev: F7 free?", "b");
    s += card(36, 112, 140, 30, "create F7", "a") + card(194, 112, 140, 30, "create F7", "a");
    s += arr(106, 90, 106, 110, "a") + arr(264, 90, 264, 110, "a") + mid(185, 168, "both win: two bookings", "r");
    s += card(386, 58, 140, 30, "Mira: O_EXCL", "b") + card(544, 58, 140, 30, "Dev: O_EXCL", "b");
    s += card(386, 112, 140, 30, "created", "g") + card(544, 112, 140, 30, "EEXIST", "r");
    s += arr(456, 90, 456, 110, "g") + arr(614, 90, 614, 110, "r") + mid(535, 168, "the kernel picks one winner", "g");
    return s;
}, "Ask for the action itself and handle the refusal", "g");
    }

    // ── Topic 10: Semaphores and Condition Variables ──
    {
DIAGRAMS["t10-spin-sleep"] = diagram("A Sleeping Waiter Leaves the CPU Free", 250, () => {
    let s = note(20, 40, "spinning: ticketd keeps asking", "r");
    for (let i = 0; i < 6; i++) s += card(20 + i * 82, 52, 76, 32, "empty?", "r");
    s += card(530, 52, 170, 32, "job 417 arrives", "g") + arr(510, 68, 526, 68, "g");
    s += note(20, 108, "one core 100% busy the whole time");
    s += note(20, 138, "blocking: ticketd sleeps", "g");
    s += card(20, 150, 90, 32, "wait()", "a") + arr(114, 166, 140, 166, "s");
    s += card(144, 150, 356, 32, "asleep, no CPU used", "s") + arr(504, 166, 526, 166, "g");
    return s + card(530, 150, 170, 32, "woken by signal", "g");
}, "Block on a change; do not ask in a loop", "g");

DIAGRAMS["t10-cond-wait"] = diagram("wait() Gives the Lock Back While It Sleeps", 340, () => {
    let s = lanes([[140, "ticketd", "b"], [360, "mutex", "p"], [580, "boxoffice", "b"]], 14, 276, 130);
    s += msg(140, 360, 72, "lock, count = 0", "a");
    s += msg(140, 360, 106, "wait: unlock + sleep", "p");
    s += msg(580, 360, 142, "lock (now free)", "a");
    s += arr(576, 178, 144, 178, "g", "5 4") + mid(470, 170, "add 417, signal", "g");
    s += msg(580, 360, 212, "unlock", "s");
    return s + msg(140, 360, 250, "wake, lock again", "g");
}, "While ticketd sleeps, the mutex is free for boxoffice", "p");

DIAGRAMS["t10-stolen"] = diagram("Woken Is Not the Same as Ready", 300, () => {
    let s = "";
    [["1", "T1: count = 0, sleeps", "count 0", "s"], ["2", "boxoffice adds 417, signals T1", "count 1", "b"], ["3", "T2 gets the mutex first, takes 417", "count 0", "a"], ["4", "T1 gets the mutex, checks again, sleeps", "count 0", "g"]].forEach(([n, t, c, k], i) => {
        const y = 24 + i * 52;
        s += pill(30, y + 6, 40, 26, n, k) + card(90, y, 450, 40, t, k) + card(570, y, 120, 40, c, "p");
        if (i < 3) s += arr(315, y + 41, 315, y + 50, "s");
    });
    return s;
}, "A wake-up means look again: test the predicate in a while loop", "g");

DIAGRAMS["t10-lost-wakeup"] = diagram("A Signal Before the Sleep Is Lost", 260, () => {
    let s = panel(14, 14, 340, 180, "NO LOCK AROUND THE CHECK", "r");
    s += card(34, 56, 300, 30, "ticketd: count == 0", "b");
    s += card(34, 98, 300, 30, "boxoffice: add, signal (nobody there)", "r");
    s += card(34, 140, 300, 30, "ticketd: sleeps for ever", "r");
    s += panel(366, 14, 340, 180, "CHECK AND SLEEP UNDER LOCK", "g");
    s += card(386, 56, 300, 30, "ticketd: lock, count == 0", "b");
    s += card(386, 98, 300, 30, "ticketd: wait = unlock + sleep", "p");
    s += card(386, 140, 300, 30, "boxoffice: add, signal wakes it", "g");
    for (const x of [184, 536]) s += arr(x, 87, x, 95, "s") + arr(x, 129, x, 137, "s");
    return s;
}, "Make check and sleep one step, so no signal can fall between them", "r");

DIAGRAMS["t10-permits"] = diagram("A Semaphore Counts Permits", 250, () => {
    let s = note(30, 42, "semaphore starts at 3, four render jobs call wait()");
    [["J1 wait", "3 → 2", "g"], ["J2 wait", "2 → 1", "g"], ["J3 wait", "1 → 0", "g"], ["J4 wait", "stays 0", "r"]].forEach(([a, b, k], i) => {
        s += card2(30 + i * 170, 56, 140, 48, a, b, k);
    });
    s += note(100, 126, "passes", "g") + note(270, 126, "passes", "g") + note(440, 126, "passes", "g") + note(610, 126, "sleeps", "r");
    s += card(30, 148, 200, 36, "J1 calls post()", "a") + arr(234, 166, 536, 166, "a");
    return s + card(540, 148, 140, 36, "J4 wakes", "g");
}, "The number is the free permits; it never goes below zero", "b");

DIAGRAMS["t10-owner"] = diagram("A Mutex Has an Owner, a Semaphore Does Not", 250, () => {
    let s = panel(14, 14, 340, 172, "ERROR-CHECKING MUTEX", "g");
    s += card(34, 58, 300, 32, "thread A locks: owner = A", "b");
    s += card(34, 100, 300, 32, "thread B unlocks", "a") + arr(184, 134, 184, 142, "s");
    s += card(34, 146, 300, 30, "refused: EPERM", "g");
    s += panel(366, 14, 340, 172, "SEMAPHORE USED AS A LOCK", "r");
    s += card(386, 58, 300, 32, "thread A waits: value 1 → 0", "b");
    s += card(386, 100, 300, 32, "thread B posts", "a") + arr(536, 134, 536, 142, "s");
    return s + card(386, 146, 300, 30, "accepted: value 1, C gets in too", "r");
}, "Use a mutex to protect data, a semaphore to count or to hand off", "p");

DIAGRAMS["t10-buffer"] = diagram("Three Semaphores Guard the 8-Slot Queue", 270, () => {
    let s = card2(20, 76, 120, 52, "boxoffice", "producer", "b") + arr(144, 102, 168, 102, "a");
    s += cells(["417", "418", "419", "", "", "", "", ""], 172, 86, 47, { hl: { 0: "a", 1: "a", 2: "a", 3: "s", 4: "s", 5: "s", 6: "s", 7: "s" } });
    s += arr(552, 102, 576, 102, "a") + card2(580, 76, 120, 52, "ticketd", "consumer", "b");
    s += mid(242, 64, "3 jobs waiting", "a") + mid(430, 64, "5 free slots");
    s += card2(150, 150, 130, 48, "empty = 5", "free slots", "g");
    s += card2(295, 150, 130, 48, "full = 3", "waiting jobs", "a");
    return s + card2(440, 150, 130, 48, "mutex = 1", "lock is free", "p");
}, "Producer sleeps when empty is 0; consumer sleeps when full is 0", "g");
    }

    // ── Topic 11: Deadlock ──
    {
DIAGRAMS["t11-four-conditions"] = diagram("All Four Must Hold, So Breaking One Is Enough", 290, () => {
    let s = mid(160, 26, "Condition on the lantern locks", "w") + mid(535, 26, "How you could remove it", "w");
    const rows = [
        ["Mutual exclusion", "one owner per lock", "share it, or use atomics", "not always possible"],
        ["Hold and wait", "keeps seat, asks payment", "take all at once", "or release, then retry"],
        ["No preemption", "only the owner unlocks", "trylock, then back off", "give up what you hold"],
        ["Circular wait", "booking ⇄ refund", "one global lock order", "seat first, then payment"],
    ];
    rows.forEach(([a, b, c, d], i) => {
        const y = 40 + i * 48;
        const k = i === 3 ? "g" : "p";
        s += card2(30, y, 260, 40, a, b, "r") + arr(296, y + 20, 384, y + 20, k) + card2(390, y, 290, 40, c, d, k);
    });
    return s;
}, "Lock ordering attacks circular wait: the usual and cheapest choice", "g");

DIAGRAMS["t11-rag-cycle"] = diagram("A Loop of Arrows Is the Deadlock", 290, () => {
    let s = card2(60, 40, 170, 50, "booking", "thread", "b") + card2(480, 40, 180, 50, "paymentLock", "resource", "p");
    s += card2(480, 170, 180, 50, "refund", "thread", "b") + card2(60, 170, 170, 50, "seatLock", "resource", "p");
    s += arr(234, 65, 476, 65, "r") + mid(355, 55, "1. wants", "r");
    s += arr(570, 94, 570, 166, "r") + note(580, 134, "2. held by", "r");
    s += arr(476, 195, 234, 195, "r") + mid(355, 185, "3. wants", "r");
    s += arr(145, 166, 145, 94, "r") + note(135, 134, "4. held by", "r", "end");
    s += mid(355, 134, "start anywhere, follow arrows, return: cycle", "w");
    return s;
}, "One copy of each resource: cycle means deadlock. No cycle means no deadlock", "r");

DIAGRAMS["t11-abba-timeline"] = diagram("The Hang Needs One Unlucky Overlap", 320, () => {
    let s = card(125, 18, 150, 30, "booking", "b") + card(445, 18, 150, 30, "refund", "p");
    const gaps = { 200: [[50, 64], [98, 156], [190, 250]], 520: [[50, 110], [144, 202], [236, 250]] };
    for (const [x, parts] of Object.entries(gaps)) for (const [from, to] of parts) s += seg(Number(x), from, Number(x), to, "s", "4 4");
    s += note(30, 84, "time 1") + note(30, 130, "time 2") + note(30, 176, "time 3") + note(30, 222, "time 4");
    s += card(110, 66, 180, 30, "lock seatLock ✓", "g");
    s += card(430, 112, 180, 30, "lock paymentLock ✓", "g");
    s += card(110, 158, 180, 30, "lock paymentLock …", "r");
    s += card(430, 204, 180, 30, "lock seatLock …", "r");
    s += mid(360, 250, "both asleep from here on", "r");
    return s;
}, "If either thread had taken both locks first, both would have finished", "a");

DIAGRAMS["t11-strategies"] = diagram("Four Strategies, Acting at Four Different Moments", 270, () => {
    const cols = [
        ["Prevent", "when you write code", "rule out one", "condition", "g"],
        ["Avoid", "at every request", "grant only if", "still safe", "p"],
        ["Detect", "after it hangs", "find the loop,", "cancel one", "a"],
        ["Ignore", "never", "restart if", "it happens", "s"],
    ];
    let s = "";
    cols.forEach(([name, when, l1, l2, k], i) => {
        const x = 20 + i * 176;
        s += card(x, 30, 152, 36, name, k, 13) + mid(x + 76, 90, "acts", "") + card(x, 102, 152, 34, when, k) + box(x, 150, 152, 54, "s") + mid(x + 76, 172, l1, "w") + mid(x + 76, 190, l2, "w");
    });
    return s;
}, "Linux user programs: prevent by lock order, or end up ignoring", "b");

DIAGRAMS["t11-order"] = diagram("One Global Order: No Arrow Ever Points Back", 240, () => {
    const locks = [["seatLock 1", "rank 1", "b"], ["seatLock 2", "rank 2", "b"], ["seatLock 3", "rank 3", "b"], ["paymentLock", "rank 4", "p"]];
    let s = "";
    locks.forEach(([n, r, k], i) => {
        const x = 24 + i * 180;
        s += card2(x, 60, 132, 48, n, r, k);
        if (i < 3) s += arr(x + 136, 84, x + 176, 84, "g");
    });
    s += mid(360, 36, "allowed: take a higher rank while holding a lower one", "g");
    s += curve("M630 112 C560 170 160 170 92 112", "r", "5 4");
    s += mid(360, 176, "✗ forbidden: payment first, then a seat (the refund bug)", "r");
    return s;
}, "A loop would need a step from high rank back to low rank", "g");

DIAGRAMS["t11-three"] = diagram("Sleeping, Spinning, or Left Out", 270, () => {
    let s = panel(16, 14, 220, 196, "DEADLOCK", "r") + panel(250, 14, 220, 196, "LIVELOCK", "a") + panel(484, 14, 220, 196, "STARVATION", "p");
    s += card(36, 58, 180, 30, "booking: asleep", "r") + card(36, 100, 180, 30, "refund: asleep", "r");
    s += mid(126, 158, "CPU idle", "w") + mid(126, 182, "nobody finishes", "r");
    s += card(270, 58, 180, 30, "try, fail, release", "a") + card(270, 100, 180, 30, "try, fail, release", "a");
    s += mid(360, 158, "CPU busy", "w") + mid(360, 182, "nobody finishes", "r");
    s += card(504, 58, 180, 30, "readers: in, out, in", "g") + card(504, 100, 180, 30, "writer: still waiting", "r");
    s += mid(594, 158, "system working", "w") + mid(594, 182, "one never finishes", "r");
    return s;
}, "Check CPU use and who finishes: that tells the three apart", "b");
    }

    // ── Topic 12: Virtual Memory and Address Spaces ──
    {
DIAGRAMS["t12-two-views"] = diagram("One Address, Two Places", 300, () => {
    let s = panel(14, 14, 190, 220, "boxoffice sees", "b") + panel(516, 14, 190, 220, "ticketd sees", "b") + panel(270, 14, 180, 220, "RAM (frames)", "s");
    s += card2(30, 62, 158, 48, "address 0x5000", "its own data", "a") + card2(30, 160, 158, 48, "libc code", "read and run", "p");
    s += card2(532, 62, 158, 48, "address 0x5000", "its own data", "a") + card2(532, 160, 158, 48, "libc code", "read and run", "p");
    s += card(286, 56, 148, 30, "frame 12: Mira", "g") + card(286, 104, 148, 30, "frame 40: ticket", "g") + card(286, 170, 148, 30, "frame 7: libc", "p");
    s += arr(190, 80, 282, 71, "a") + arr(530, 92, 438, 119, "a") + arr(190, 184, 282, 184, "p") + arr(530, 184, 438, 184, "p");
    return s;
}, "Same number, different process, different memory; library code is shared", "g");

DIAGRAMS["t12-layout"] = diagram("The Address Space of a Process on x86-64", 440, () => {
    const row = (y, label, what, k) => card(150, y, 250, 30, label, k) + note(420, y + 19, what);
    let s = row(14, "kernel half", "your code cannot touch it", "r");
    s += card(150, 50, 250, 26, "unusable gap", "s") + note(420, 67, "no address here is valid");
    s += row(82, "stack", "locals and calls, grows down", "a");
    s += card(150, 118, 250, 26, "free", "s");
    s += row(150, "mappings, shared libraries", "libc, large malloc, thread stacks", "p");
    s += card(150, 186, 250, 26, "free", "s");
    s += row(218, "heap", "malloc, grows up", "a");
    s += row(254, "BSS", "globals that start as zero", "b");
    s += row(290, "data", "globals with a start value", "b");
    s += row(326, "text", "machine code: read and run", "g");
    s += row(362, "address 0, not mapped", "a NULL pointer faults here", "r");
    s += arr(70, 380, 70, 40, "s") + note(20, 210, "higher", "w") + note(20, 226, "address", "w");
    return s;
}, "User space is below 128 TiB; almost all of it is empty", "b");

DIAGRAMS["t12-reserved"] = diagram("Addresses First, RAM Later", 230, () => {
    let s = note(20, 34, "One 512 MiB buffer, then write its first 64 MiB", "w");
    s += bar(170, 56, 512, 0.9, "addresses", "512 MiB", "b", 28);
    s += bar(170, 100, 0, 0.9, "RAM after alloc", "about 0", "s", 28);
    s += bar(170, 144, 64, 0.9, "RAM after write", "about 64 MiB", "g", 28);
    return s;
}, "VmSize counts addresses; VmRSS counts pages that are really in RAM", "g");

DIAGRAMS["t12-stack-growth"] = diagram("The Stack Grows Down Until Its Limit", 300, () => {
    let s = panel(14, 14, 330, 230, "rows = 100: fits", "g") + panel(376, 14, 330, 230, "rows = 200: overflows", "r");
    s += card(60, 60, 240, 28, "main()", "b") + card(60, 96, 240, 62, "100 frames = 6.25 MiB", "a") + card(60, 190, 240, 32, "limit 8 MiB: not reached", "g");
    s += arr(36, 64, 36, 156, "a");
    s += card(422, 60, 240, 28, "main()", "b") + card(422, 96, 240, 80, "needs 12.5 MiB", "a") + card(422, 190, 240, 32, "touch past 8 MiB: SIGSEGV", "r");
    s += arr(398, 64, 398, 186, "r") + note(24, 236, "lower addresses are further down");
    return s;
}, "64 KiB per call: depth times frame size must stay under the limit", "r");

DIAGRAMS["t12-access-check"] = diagram("What the Kernel Does With a Faulting Address", 280, () => {
    let s = card2(14, 90, 150, 50, "CPU faults", "on address A", "a");
    s += card2(220, 90, 170, 50, "A in a region?", "look at the list", "p");
    s += card2(450, 90, 120, 50, "Allowed?", "r, w or x", "p");
    s += card2(580, 20, 126, 48, "yes", "fix, resume", "g");
    s += card2(220, 180, 170, 48, "SEGV_MAPERR", "no region", "r") + card2(450, 180, 150, 48, "SEGV_ACCERR", "forbidden", "r");
    s += arr(166, 115, 216, 115, "a") + arr(392, 115, 446, 115, "a") + note(408, 106, "yes", "g");
    s += arr(305, 142, 305, 176, "r") + note(314, 163, "no", "r");
    s += arr(510, 142, 510, 176, "r") + note(519, 163, "no", "r");
    s += curve("M545 88 C550 55 558 44 576 44", "g") + note(538, 66, "yes", "g", "end");
    s += note(14, 190, "Just below the stack:", "") + note(14, 206, "it grows first", "");
    return s;
}, "Only an access that has a region and permission is repaired", "b");
    }

    // ── Topic 13: Paging, the TLB and Page Faults ──
    {
DIAGRAMS["t13-split"] = diagram("Only the Page Number Changes", 290, () => {
    let s = mid(360, 30, "virtual address 0x3A7C (16 bits)", "w", 11.5);
    s += card2(210, 42, 140, 46, "page 3", "top 4 bits", "a") + card2(370, 42, 140, 46, "offset A7C", "low 12 bits", "b");
    s += arr(280, 90, 280, 120, "a") + arr(440, 90, 440, 196, "b");
    s += card2(200, 124, 160, 46, "page table", "3 → frame 9", "p");
    s += arr(280, 172, 280, 196, "g");
    s += card(210, 200, 130, 36, "frame 9", "g") + card(345, 200, 130, 36, "offset A7C", "b");
    s += note(486, 216, "offset copied as it is", "") + note(160, 222, "0x9A7C =", "w", "end");
    return s;
}, "Physical = frame number, then the same 12 offset bits: 0x9A7C", "g");

DIAGRAMS["t13-page-table"] = diagram("Each Entry Holds a Frame and Permissions", 290, () => {
    const xs = [80, 180, 280, 390, 500];
    let s = "";
    ["page", "frame", "present", "writable", "user"].forEach((h, i) => { s += mid(xs[i], 36, h, "w", 11); });
    const rows = [["0", "5", "1", "0", "1", "code: read only", "b"], ["1", "2", "1", "1", "1", "data: read, write", "b"], ["2", "–", "0", "–", "–", "access faults", "r"], ["3", "9", "1", "1", "1", "data: read, write", "b"]];
    rows.forEach((r, j) => {
        const y = 48 + j * 46;
        r.slice(0, 5).forEach((v, i) => { s += card(xs[i] - 40, y, 80, 34, v, r[6] === "r" ? "r" : i === 1 ? "g" : "b"); });
        s += note(556, y + 21, r[5], r[6] === "r" ? "r" : "", "start", 9.4);
    });
    return s;
}, "Present = 0 or a forbidden access stops the CPU and calls the kernel", "p");

DIAGRAMS["t13-tlb"] = diagram("A TLB Hit Skips the Page Table", 300, () => {
    let s = card2(20, 50, 130, 50, "CPU", "virtual address", "b") + arr(154, 75, 226, 75, "a");
    s += card2(230, 50, 150, 50, "TLB", "recent answers", "a") + arr(384, 75, 546, 75, "g");
    s += mid(465, 66, "hit", "g") + card2(550, 50, 150, 50, "RAM", "frame + offset", "g");
    s += arr(305, 104, 305, 154, "a") + note(314, 134, "miss", "a");
    s += card2(230, 158, 150, 50, "page walk", "read page table", "p");
    s += arr(384, 172, 576, 104, "g") + note(490, 160, "present: fill TLB", "g");
    s += arr(384, 196, 546, 196, "r") + mid(465, 214, "no usable entry", "r");
    s += card2(550, 170, 150, 50, "page fault", "kernel runs", "r");
    return s;
}, "A miss is solved by hardware; a fault needs the kernel", "a");

DIAGRAMS["t13-demand"] = diagram("A Frame Appears Only When a Page Is Touched", 250, () => {
    const col = [[20, "1. allocate", "no frame yet", "0 frames of its own", "s"], [260, "2. first read", "maps the zero page", "shared, read only", "b"], [500, "3. first write", "gets its own frame", "1 frame of its own", "g"]];
    let s = "";
    col.forEach(([x, t, a, b, k]) => {
        s += card(x, 36, 200, 36, t, "a");
        s += card2(x, 100, 200, 56, a, b, k);
    });
    s += arr(224, 54, 256, 54, "a") + arr(464, 54, 496, 54, "a");
    s += arr(120, 76, 120, 96, "s") + arr(360, 76, 360, 96, "b") + arr(600, 76, 600, 96, "g");
    s += mid(360, 184, "RSS counts the frame only after step 3", "");
    return s;
}, "Allocating reserves addresses; touching spends RAM", "g");

DIAGRAMS["t13-fault-kinds"] = diagram("One Question Decides What a Fault Becomes", 300, () => {
    let s = card2(260, 24, 200, 48, "page fault", "CPU stops, kernel looks", "a");
    s += arr(360, 76, 360, 98, "a") + card(260, 102, 200, 38, "is this access allowed?", "p");
    s += arr(256, 121, 164, 121, "r") + mid(210, 112, "no", "r");
    s += card2(20, 96, 140, 50, "SIGSEGV", "invalid fault", "r");
    s += arr(360, 144, 360, 164, "g") + note(370, 158, "yes", "g");
    s += card(260, 168, 200, 38, "read from storage?", "p");
    s += arr(256, 187, 164, 187, "g") + mid(210, 178, "no", "g");
    s += card2(20, 162, 140, 50, "minor fault", "fix entry, retry", "g");
    s += arr(464, 187, 556, 187, "a") + mid(510, 178, "yes", "a");
    s += card2(560, 162, 140, 50, "major fault", "sleep for I/O", "a");
    return s;
}, "Only the invalid case is an error; the others retry the instruction", "b");

DIAGRAMS["t13-cow"] = diagram("A Write After fork Copies One Page", 290, () => {
    let s = panel(14, 14, 340, 220, "AFTER FORK", "b") + panel(366, 14, 340, 220, "CHILD WRITES PAGE 3", "a");
    s += card2(34, 62, 130, 46, "parent", "page 3: read only", "b") + card2(204, 62, 130, 46, "child", "page 3: read only", "b");
    s += card2(119, 168, 130, 44, "frame 9", "shared", "p");
    s += arr(99, 112, 160, 164, "p") + arr(269, 112, 208, 164, "p");
    s += card2(386, 62, 130, 46, "parent", "page 3: frame 9", "b") + card2(556, 62, 130, 46, "child", "page 3: writable", "a");
    s += card2(386, 168, 130, 44, "frame 9", "old bytes", "p") + card2(556, 168, 130, 44, "frame 12", "new copy", "g");
    s += arr(451, 112, 451, 164, "p") + arr(621, 112, 621, 164, "g");
    s += arr(520, 190, 552, 190, "a", "5 4") + mid(536, 182, "copy", "a");
    return s;
}, "Pages that nobody writes stay shared and are never copied", "g");
    }

    // ── Topic 14: Memory in Practice: Page Cache, Swap and the OOM Killer ──
    {
DIAGRAMS["t14-free-columns"] = diagram("One 16,000 MiB Machine, Two Ways to Count It", 270, () => {
    let s = note(40, 30, "What each page holds (MiB)", "w");
    // 640 px for 16000 MiB: 0.04 px per MiB
    s += card(40, 40, 360, 40, "free 9000", "s");
    s += card(400, 40, 224, 40, "buff/cache 5600", "b");
    s += card(624, 40, 56, 40, "1400", "a");
    s += mid(652, 96, "other use");
    s += note(40, 126, "What a new program can get", "w");
    s += card(40, 136, 560, 40, "available 14000 = free + most of the cache", "g");
    s += card(600, 136, 80, 40, "used 2000", "a", 11);
    s += mid(360, 198, "used = total - available = 16000 - 14000", "w");
    return s;
}, "available is an estimate: it overlaps free and buff/cache, so columns do not add up", "g");

DIAGRAMS["t14-page-cache"] = diagram("The Second Read Never Reaches the Disk", 270, () => {
    let s = card2(30, 40, 150, 50, "boxoffice", "read seat map", "b");
    s += card2(285, 40, 150, 50, "page cache", "in RAM", "a");
    s += card2(540, 40, 150, 50, "disk", "screen1.map", "s");
    s += arr(182, 55, 281, 55, "a") + mid(232, 46, "read 1");
    s += arr(437, 55, 536, 55, "a") + mid(487, 46, "miss");
    s += arr(536, 80, 439, 80, "g") + mid(487, 98, "fill cache");
    s += arr(281, 80, 184, 80, "g") + mid(232, 98, "bytes");
    s += card2(30, 140, 150, 50, "boxoffice", "reads again", "b");
    s += card2(285, 140, 150, 50, "page cache", "hit", "g");
    s += card2(540, 140, 150, 50, "disk", "not touched", "s");
    s += arr(182, 155, 281, 155, "a") + mid(232, 146, "read 2");
    s += arr(281, 178, 184, 178, "g") + mid(232, 198, "bytes");
    return s;
}, "A clean cached page can be dropped at any time: the disk still has it", "g");

DIAGRAMS["t14-vsz-rss"] = diagram("boxoffice: 1200 MiB of Addresses, 180 MiB in RAM", 250, () => {
    // 0.5 px per MiB
    let s = note(40, 30, "VSZ: everything mapped (1200 MiB)", "w");
    s += card(40, 40, 90, 40, "180", "g");
    s += card(130, 40, 510, 40, "1020 MiB: mapped, but not in RAM", "s");
    s += arr(85, 82, 85, 118, "g");
    s += note(40, 140, "RSS: pages in RAM now (180 MiB)", "w");
    s += card2(40, 150, 200, 44, "own pages", "counted once", "g");
    s += card2(252, 150, 200, 44, "shared pages", "also in other RSS", "a");
    s += note(470, 170, "PSS divides each shared", "a");
    s += note(470, 186, "page among its users", "a");
    return s;
}, "VSZ is address space. RSS is memory. Do not add up RSS across processes.", "b");

DIAGRAMS["t14-pressure"] = diagram("Cheap Ways to Free Memory Come First", 300, () => {
    let s = card2(30, 30, 200, 48, "1. drop clean cache", "no disk write", "g");
    s += card2(260, 30, 200, 48, "2. write dirty pages", "then drop them", "b");
    s += card2(490, 30, 200, 48, "3. swap out", "heap and stack", "a");
    s += arr(232, 54, 256, 54, "s") + arr(462, 54, 486, 54, "s");
    s += card2(490, 130, 200, 48, "4. OOM killer", "SIGKILL one process", "r");
    s += arr(590, 80, 590, 126, "r") + note(580, 108, "still not enough", "r", "end");
    s += card2(30, 130, 200, 48, "no swap at all?", "step 3 is skipped", "s");
    s += card2(260, 130, 200, 48, "thrashing", "same pages in and out", "r");
    s += mid(360, 210, "Thrashing can last a long time before anything is killed", "w");
    s += mid(360, 232, "An order of cost: with swap on, the kernel mixes steps 1 to 3", "");
    return s;
}, "Own data of a program has no copy on disk: without swap it cannot leave RAM", "a");

DIAGRAMS["t14-oom-score"] = diagram("oom_score_adj Can Outweigh Real Memory Use", 290, () => {
    // scale: 4,500,000 points = 400 px
    const px = 400 / 4500000;
    let s = note(30, 28, "Score in pages; all memory = 4,118,304 pages (16,473,216 kB, no swap)", "w");
    s += note(30, 56, "nightly 9 GiB, adj 0") + bar(200, 42, 2359296, px, "", "2,359,296", "a");
    s += note(30, 92, "boxoffice 180 MiB, adj 0") + bar(200, 78, 46080, px, "", "46,080", "b");
    s += note(30, 128, "ticketd 60 MiB, adj 0") + bar(200, 114, 15360, px, "", "15,360", "s");
    s += seg(30, 148, 690, 148, "s", "4 4");
    s += note(30, 182, "ticketd 60 MiB, adj 1000", "r") + bar(200, 168, 4133360, px, "", "4,133,360", "r");
    s += mid(360, 216, "15,360 + 1000 points × 4,118 pages = 4,133,360, so ticketd dies first", "w");
    return s;
}, "Suppose nightly has leaked to 9 GiB: adj decides who is sacrificed", "r");

DIAGRAMS["t14-leak-cache"] = diagram("Watch the Shape, Not One Reading", 280, () => {
    let s = panel(20, 14, 330, 205, "BOUNDED CACHE", "g") + panel(370, 14, 330, 205, "LEAK", "r");
    // bar height is proportional to the value: 840 MiB = 130 px
    const col = (x, v, k) => { const h = Math.round(v * 130 / 840); return box(x, 190 - h, 56, h, k) + mid(x + 28, 184 - h, String(v), "w"); };
    s += col(45, 180, "g") + col(120, 300, "g") + col(195, 320, "g") + col(270, 320, "g");
    s += col(395, 180, "r") + col(470, 400, "r") + col(545, 620, "r") + col(620, 840, "r");
    ["h0", "h1", "h2", "h3"].forEach((t, i) => {
        s += mid(73 + i * 75, 208, t) + mid(423 + i * 75, 208, t);
    });
    return s;
}, "Same load, MiB per hour: a cache levels off, a leak keeps climbing", "b");
    }

    // ── Topic 15: Files, Directories and Inodes ──
    {
DIAGRAMS["t15-name-inode"] = diagram("A Name Points to an Inode, and the Inode Points to the Data", 260, () => {
    let s = panel(16, 14, 210, 150, "directory lantern/", "b");
    s += card(32, 58, 178, 30, "bookings.log → 1207", "a");
    s += card(32, 98, 178, 30, "seats → 1208", "s");
    s += arr(212, 73, 262, 73, "a");
    s += panel(266, 14, 220, 150, "inode 1207", "p");
    s += note(284, 68, "type: regular file", "w") + note(284, 88, "owner: lantern", "w");
    s += note(284, 108, "size: 64000 bytes", "w") + note(284, 128, "links: 1", "w");
    s += note(284, 148, "data: block list", "w");
    s += arr(488, 89, 538, 89, "g");
    s += panel(542, 14, 162, 150, "data blocks", "g");
    s += card(558, 58, 130, 30, "B-000001 …", "g") + card(558, 98, 130, 30, "… B-001000", "g");
    return s + mid(360, 188, "The name is stored in the directory, not in the inode", "w");
}, "Renaming edits the directory entry: the inode and the data stay where they are");

DIAGRAMS["t15-path-walk"] = diagram("One Path Is a Chain of Directory Lookups", 230, () => {
    const steps = [["/", "inode 2", "var → 120"], ["var", "inode 120", "lib → 121"], ["lib", "inode 121", "lantern → 1200"], ["lantern", "inode 1200", "bookings.log → 1207"]];
    let s = note(20, 30, "open(\"/var/lib/lantern/bookings.log\")", "a");
    steps.forEach(([name, ino, entry], i) => {
        const x = 16 + i * 142;
        s += card2(x, 50, 122, 48, name, ino, "b");
        s += card(x, 112, 122, 30, entry, "a", 9.6);
        s += arr(x + 124, 74, x + 140, 74, "a");
    });
    s += card2(584, 50, 122, 48, "bookings.log", "inode 1207", "g");
    return s + mid(360, 166, "Each directory needs the x (search) permission", "");
}, "A relative path starts at the current working directory instead of /", "a");

DIAGRAMS["t15-hard-vs-soft"] = diagram("A Hard Link Names the Inode, a Symlink Names a Path", 300, () => {
    let s = panel(16, 14, 336, 228, "hard link: today.log", "g");
    s += card(32, 60, 140, 30, "bookings.log", "s") + note(182, 79, "removed by rm", "r");
    s += card(32, 112, 140, 30, "today.log", "a");
    s += arr(174, 127, 216, 160, "g");
    s += card2(220, 140, 116, 46, "inode 1207", "links: 1", "g");
    s += mid(184, 220, "data still reachable", "g");
    s += panel(368, 14, 336, 228, "symlink: latest.log", "r");
    s += card(384, 60, 140, 30, "latest.log", "a");
    s += arr(454, 92, 454, 112, "a");
    s += card2(384, 116, 180, 46, "inode 1215", "text: bookings.log", "p");
    s += arr(474, 164, 474, 184, "r");
    s += card(384, 188, 180, 30, "name not found", "r");
    s += note(578, 208, "dangling", "r");
    return s;
}, "Remove the target name: the hard link still works, the symlink does not");

DIAGRAMS["t15-deleted-open"] = diagram("rm Removes the Name, the Space Waits for the Last Close", 280, () => {
    const cols = [["1. file open", "boxoffice.log", "b", "links 1", "opens 1", "space used", "b"],
        ["2. after rm", "no name", "r", "links 0", "opens 1", "space still used", "a"],
        ["3. after close", "no name", "s", "links 0", "opens 0", "space freed", "g"]];
    let s = "";
    cols.forEach(([head, name, nk, links, opens, space, sk], i) => {
        const x = 16 + i * 236;
        s += panel(x, 14, 216, 204, head, sk);
        s += card(x + 18, 56, 180, 30, name, nk);
        s += card2(x + 18, 100, 180, 48, links, opens, "p");
        s += card(x + 18, 166, 180, 32, space, sk);
        if (i < 2) s += arr(x + 218, 124, x + 234, 124, "a");
    });
    return s;
}, "Freed only when links = 0 and opens = 0");

DIAGRAMS["t15-one-tree"] = diagram("One Tree, Several File Systems", 270, () => {
    let s = card2(300, 16, 120, 44, "/", "ext4 on SSD", "b");
    const kids = [[20, "etc", "ext4", "b"], [160, "var", "ext4", "b"], [300, "proc", "procfs", "p"], [440, "sys", "sysfs", "p"], [580, "dev", "devtmpfs", "p"]];
    s += seg(360, 62, 360, 80, "s") + seg(80, 80, 640, 80, "s");
    for (const [x, name, fs, k] of kids) {
        s += arr(x + 60, 80, x + 60, 98, "s");
        s += card2(x, 102, 120, 44, name, fs, k);
    }
    s += arr(640, 148, 640, 168, "a");
    s += card2(580, 172, 120, 44, "shm", "tmpfs (RAM)", "a");
    s += note(20, 180, "blue: files on the disk", "") + note(20, 196, "purple: made by the kernel", "");
    return s + note(20, 212, "amber: kept in memory", "");
}, "A mount point is a directory where the walk crosses into another file system", "a");
    }

    // ── Topic 16: File Descriptors and the File API ──
    {
DIAGRAMS["t16-offset"] = diagram("The Offset Is a Bookmark That read and write Move", 240, () => {
    let s = note(40, 30, "screen1.map: 120 bytes. Bytes 58 to 69 shown, one seat each.", "w", "start", 11);
    const vals = [".", ".", ".", ".", ".", ".", ".", ".", "X", ".", ".", "."];
    s += cells(vals, 72, 70, 48, { k: "s", hl: { 2: "a", 3: "a", 4: "a", 5: "a", 6: "a", 7: "a", 8: "g" } });
    for (let i = 0; i < 12; i++) s += mid(96 + i * 48, 118, String(58 + i));
    s += arr(192, 48, 192, 66, "b") + note(200, 56, "offset 60 before", "b");
    s += arr(480, 152, 480, 124, "g") + mid(480, 168, "offset 66 after: seat F7", "g", 11);
    s += mid(312, 148, "read(fd, buf, 6) copies bytes 60 to 65", "a", 11);
    return s;
}, "The next call starts where the last one stopped, unless you give a position", "a");

DIAGRAMS["t16-three-tables"] = diagram("Sharing Happens in the Middle Table", 330, () => {
    let s = panel(14, 12, 190, 260, "DESCRIPTOR TABLE", "b");
    s += card2(34, 58, 150, 40, "fd 3", "open", "a");
    s += card2(34, 112, 150, 40, "fd 5", "dup of fd 3", "a");
    s += card2(34, 188, 150, 40, "fd 4", "second open", "b");
    s += panel(262, 12, 210, 260, "OPEN FILE DESCRIPTIONS", "p");
    s += card2(282, 80, 170, 48, "A: offset 128", "O_RDONLY", "p");
    s += card2(282, 184, 170, 48, "B: offset 64", "O_RDONLY", "p");
    s += panel(530, 12, 176, 260, "INODE", "g");
    s += card2(546, 126, 144, 56, "bookings.log", "size, owner, blocks", "g");
    s += arr(186, 78, 278, 96, "a") + arr(186, 132, 278, 112, "a") + arr(186, 208, 278, 208, "b");
    s += arr(454, 106, 542, 142, "p") + arr(454, 208, 542, 168, "p");
    return s;
}, "fd 3 and fd 5 move one offset together; fd 4 has its own", "p");

DIAGRAMS["t16-read-loop"] = diagram("One Request, Several Reads", 250, () => {
    let s = note(40, 28, "nightly wants 192 bytes (3 records) from a pipe", "w", "start", 11);
    s += lanes([[190, "nightly", "b"], [530, "pipe", "p"]], 40, 192, 140);
    s += msg(190, 530, 92, "read(fd, 192)", "a") + msg(530, 190, 122, "128 bytes: all it held", "b", "4 4");
    s += msg(190, 530, 156, "read(fd, the other 64)", "a") + msg(530, 190, 186, "64 bytes", "g", "4 4");
    return s;
}, "Add up what each call returns, and stop only at your total or at 0", "g");

DIAGRAMS["t16-append"] = diagram("Without O_APPEND the Second Writer Overwrites", 290, () => {
    let s = panel(14, 12, 338, 218, "TWO OFFSETS, BOTH 0", "r");
    s += card(34, 60, 140, 34, "write AAAA at 0", "b") + card(192, 60, 140, 34, "write BB at 0", "a");
    s += cells(["B", "B", "A", "A"], 111, 126, 36, { k: "b", hl: { 0: "r", 1: "r" } });
    s += mid(183, 188, "file: BBAA", "w", 12) + mid(183, 208, "two bytes of the first record lost", "r");
    s += panel(368, 12, 338, 218, "O_APPEND", "g");
    s += card(388, 60, 140, 34, "write AAAA at end", "b") + card(546, 60, 140, 34, "write BB at end", "a");
    s += cells(["A", "A", "A", "A", "B", "B"], 429, 126, 36, { k: "b", hl: { 4: "g", 5: "g" } });
    s += mid(537, 188, "file: AAAABB", "w", 12) + mid(537, 208, "both records kept", "g");
    return s;
}, "For a shared log, open with O_APPEND so each write goes to the current end", "g");

DIAGRAMS["t16-redirect"] = diagram("2>&1 Copies Where 1 Points Now", 300, () => {
    let s = panel(14, 12, 338, 228, ">f 2>&1", "g");
    s += note(34, 66, "1. >f moves 1 to the file", "w") + note(34, 86, "2. 2>&1 copies 1", "w");
    s += card(34, 108, 70, 32, "fd 1", "b") + card(34, 180, 70, 32, "fd 2", "a");
    s += card(222, 108, 110, 32, "file f", "g") + card(222, 180, 110, 32, "terminal", "s");
    s += arr(106, 124, 218, 124, "b") + arr(106, 190, 218, 134, "a");
    s += panel(368, 12, 338, 228, "2>&1 >f", "r");
    s += note(388, 66, "1. 2>&1 copies 1: still terminal", "w") + note(388, 86, "2. >f moves only 1", "w");
    s += card(388, 108, 70, 32, "fd 1", "b") + card(388, 180, 70, 32, "fd 2", "a");
    s += card(576, 108, 110, 32, "file f", "g") + card(576, 180, 110, 32, "terminal", "r");
    s += arr(460, 124, 572, 124, "b") + arr(460, 196, 572, 196, "a");
    return s;
}, "Redirections run left to right: move 1 first, then copy it", "a");

DIAGRAMS["t16-leak"] = diagram("A Leak Climbs Until open Fails", 260, () => {
    let s = note(40, 28, "Descriptors held by boxoffice, leaking 90 per second in the premiere rush", "w", "start", 11);
    const px = 0.11;
    s += bar(150, 50, 2020, px, "at 0 s", "2,020", "b");
    s += bar(150, 84, 2920, px, "after 10 s", "2,920", "a");
    s += bar(150, 118, 3820, px, "after 20 s", "3,820", "a");
    s += bar(150, 152, 4096, px, "about 23 s", "4,096: EMFILE", "r");
    s += mid(360, 198, "without the leak the count stays near 2,020", "g", 11);
    return s;
}, "A count that only rises under steady load is a leak", "r");

DIAGRAMS["t16-everything"] = diagram("One Interface, With Gaps", 300, () => {
    let s = card2(260, 18, 200, 46, "read  write  close", "on a descriptor", "a");
    const xs = [20, 160, 300, 440, 580];
    const names = [["regular file", "can seek"], ["pipe", "no seek"], ["socket", "from socket()"], ["terminal", "ioctl settings"], ["device", "/dev/null"]];
    xs.forEach((x, i) => { s += card2(x, 116, 120, 46, names[i][0], names[i][1], "b") + arr(360, 66, x + 60, 112, "a"); });
    s += note(40, 196, "Outside the idea:", "w", "start", 11);
    s += card(170, 182, 140, 34, "process: PID", "s") + card(324, 182, 150, 34, "signal: number", "s") + card(488, 182, 204, 34, "open(socket path): ENXIO", "r");
    return s;
}, "Same calls for many objects, but not the same abilities", "b");
    }

    // ── Topic 17: Users, Groups and Permissions ──
    {
DIAGRAMS["t17-names-numbers"] = diagram("The Kernel Sees Numbers; Names Are Looked Up", 250, () => {
    let s = card2(24, 62, 130, 52, "asha", "logs in", "b") + arr(156, 88, 206, 88, "a");
    s += panel(210, 30, 260, 120, "LOOK-UP FILES", "p");
    s += mid(340, 82, "/etc/passwd: asha → 1002", "w", 11);
    s += mid(340, 108, "/etc/group: lantern (1001)", "w", 11);
    s += mid(340, 128, "lists asha as a member", "", 10);
    s += arr(472, 88, 522, 88, "a");
    s += card2(526, 62, 170, 52, "Asha's bash", "PID 3900", "g");
    s += pill(526, 130, 170, 26, "UID 1002", "g") + pill(526, 162, 170, 26, "groups 1002, 1001", "g");
    s += note(24, 178, "The kernel keeps only the numbers on the right.", "w");
    return s;
}, "Login turns a name into numbers; children inherit a copy of them");

DIAGRAMS["t17-octal"] = diagram("Mode 640 Is Nine Yes/No Bits", 250, () => {
    let s = "";
    [["OWNER lantern", ["r", "w", "-"], "4 + 2 = 6", "g"], ["GROUP lantern", ["r", "-", "-"], "4 = 4", "b"], ["OTHER", ["-", "-", "-"], "0 = 0", "s"]].forEach((c, i) => {
        const x = 30 + i * 230;
        s += panel(x, 24, 200, 128, c[0], c[3]);
        s += cells(c[1], x + 25, 70, 50, { k: "s", hl: { 0: c[1][0] === "-" ? "s" : c[3], 1: c[1][1] === "-" ? "s" : c[3], 2: "s" } });
        s += mid(x + 100, 122, "r=4  w=2  x=1", "", 10);
        s += mid(x + 100, 142, c[2], "w", 12);
    });
    s += mid(360, 178, "bookings.log: -rw-r----- = 640", "w", 12);
    return s;
}, "One octal digit per class: add 4 for read, 2 for write, 1 for execute");

DIAGRAMS["t17-dir-bits"] = diagram("r Lists Names, x Lets You Through", 270, () => {
    let s = note(30, 36, "directory mode") + mid(330, 36, "list the names?") + mid(560, 36, "read f by name?");
    [["700  other: ---", "no", "no"], ["744  other: r--", "yes", "no"], ["711  other: --x", "no", "yes"], ["755  other: r-x", "yes", "yes"]].forEach((r, i) => {
        const y = 50 + i * 40;
        s += card(30, y, 180, 30, r[0], "b");
        s += pill(280, y + 2, 100, 26, r[1], r[1] === "yes" ? "g" : "r");
        s += pill(510, y + 2, 100, 26, r[2], r[2] === "yes" ? "g" : "r");
    });
    return s;
}, "x without r: a known name works. r without x: names only, no access");

DIAGRAMS["t17-decide"] = diagram("First Matching Class Wins", 290, () => {
    let s = card2(30, 30, 190, 48, "process UID = owner?", "1002 vs 1001: no", "p");
    s += arr(222, 54, 416, 54, "g") + mid(318, 46, "yes", "g");
    s += card(420, 36, 270, 36, "use owner bits, stop", "s");
    s += arr(125, 80, 125, 108, "a") + note(134, 98, "no", "a");
    s += card2(30, 112, 190, 48, "file GID in my groups?", "1001 in {1002, 1001}", "a");
    s += arr(222, 136, 416, 136, "a") + mid(318, 128, "yes", "a");
    s += card(420, 118, 270, 36, "group bits r-- : read only", "g");
    s += arr(125, 162, 125, 190, "s") + note(134, 180, "no", "");
    s += card(30, 194, 190, 36, "use other bits", "s");
    s += note(240, 216, "Asha, on bookings.log (640): the amber path", "w");
    return s;
}, "The kernel never looks further down for a kinder class");

DIAGRAMS["t17-umask"] = diagram("umask Can Only Take Bits Away", 260, () => {
    let s = "";
    const col = ["owner", "group", "other"];
    col.forEach((c, i) => { s += mid(260 + i * 160, 34, c, "w", 11); });
    [["program asks 666", ["rw-", "rw-", "rw-"], "b", 46], ["umask 027 removes", ["---", "-w-", "rwx"], "r", 96], ["file gets 640", ["rw-", "r--", "---"], "g", 146]].forEach((r) => {
        s += note(30, r[3] + 21, r[0], "w");
        r[1].forEach((v, i) => { s += card(205 + i * 160, r[3], 110, 34, v, r[2], 12); });
    });
    s += note(30, 200, "Result = asked AND NOT umask, bit by bit.");
    return s;
}, "umask 027: group loses write, others lose everything");

DIAGRAMS["t17-special"] = diagram("The Special Bits Change Identity or Deletion", 260, () => {
    let s = "";
    [["SETUID 4755", "/usr/bin/passwd", "runs as the owner", "(root), so it can", "update /etc/shadow", "a"],
     ["SETGID 2770", "a shared directory", "new files get the", "directory's group,", "not the creator's", "p"],
     ["STICKY 1777", "/tmp", "all may create;", "only the file's or", "dir's owner removes", "g"]].forEach((c, i) => {
        const x = 24 + i * 232;
        s += panel(x, 26, 208, 160, c[0], c[5]);
        s += card(x + 14, 68, 180, 32, c[1], c[5]);
        s += mid(x + 104, 128, c[2], "w", 11) + mid(x + 104, 148, c[3], "w", 11) + mid(x + 104, 168, c[4], "w", 11);
    });
    return s;
}, "In ls -l these appear as s or t where an x would be");

DIAGRAMS["t17-least"] = diagram("A Broken Web Server Reaches Only What Its User Can", 280, () => {
    let s = panel(20, 20, 330, 196, "boxoffice RUNS AS root", "r");
    s += panel(370, 20, 330, 196, "boxoffice RUNS AS lantern", "g");
    ["bookings.log", "/etc/shadow", "Bruno's home (700)"].forEach((f, i) => {
        const y = 66 + i * 46;
        s += card(36, y, 180, 32, f, "b") + pill(226, y + 3, 110, 26, "can change", "r");
        s += card(386, y, 180, 32, f, "b") + pill(576, y + 3, 110, 26, i === 0 ? "can change" : "denied", i === 0 ? "a" : "g");
    });
    return s;
}, "Least privilege limits the damage of a bug to the service's own files");
    }

    // ── Topic 18: Devices, Drivers and Disks ──
    {
DIAGRAMS["t18-driver-layers"] = diagram("One Call, a Different Driver for Each Device", 316, () => {
    let s = card2(260, 16, 200, 44, "boxoffice", "write(fd, bytes)", "b") + arr(360, 63, 360, 86, "a");
    s += card2(200, 90, 320, 44, "kernel", "one write() for every kind of file", "p");
    const cols = [[30, "disk driver", "virtio_blk here", "SSD"], [260, "terminal driver", "tty", "screen"], [490, "memory driver", "null: discard", "nothing"]];
    cols.forEach(([x, name, sub, hw], i) => {
        s += arr(360 + (i - 1) * 110, 137, x + 100, 160, i === 0 ? "a" : "s");
        s += card2(x, 164, 200, 44, name, sub, i === 0 ? "a" : "s") + arr(x + 100, 211, x + 100, 224, i === 0 ? "a" : "s");
        s += card(x + 40, 228, 120, 26, hw, i === 0 ? "g" : "s");
    });
    return s;
}, "The program never changes; only the driver knows the hardware", "g");

DIAGRAMS["t18-poll-vs-interrupt"] = diagram("Sleeping Frees the CPU While the Disk Works", 280, () => {
    let s = note(20, 30, "Polling", "w");
    s += note(20, 62, "cpu0") + card(80, 46, 120, 30, "nightly", "b") + card(204, 46, 360, 30, "nightly: done yet? done yet?", "r") + card(568, 46, 132, 30, "nightly", "b");
    s += note(20, 102, "disk") + card(204, 86, 360, 30, "working", "p");
    s += note(20, 146, "Interrupt + DMA", "w");
    s += note(20, 178, "cpu0") + card(80, 162, 120, 30, "nightly", "b") + card(204, 162, 360, 30, "ticketd renders a ticket", "g") + card(568, 162, 132, 30, "nightly", "b");
    s += note(20, 218, "disk") + card(204, 202, 360, 30, "working, copies into RAM (DMA)", "p");
    s += arr(560, 200, 572, 194, "a") + note(578, 214, "interrupt", "a");
    return s;
}, "The same disk time, but with an interrupt another program gets the CPU", "g");

DIAGRAMS["t18-device-node"] = diagram("A Device File Is Only a Type and Two Numbers", 230, () => {
    let s = card2(20, 30, 170, 50, "/dev/null", "a name, no data", "b") + arr(193, 55, 236, 55, "a");
    s += panel(240, 16, 220, 130, "what it stores", "p");
    s += card(260, 52, 180, 26, "type: c (character)", "p") + card(260, 82, 180, 26, "major 1: the driver", "a") + card(260, 112, 180, 26, "minor 3: which one", "a");
    s += arr(463, 95, 506, 95, "a") + card2(510, 70, 190, 50, "memory driver", "device 3 = null", "g");
    s += mid(360, 164, "/dev/vda on the test machine: b, major 254, minor 0 → disk driver", "");
    return s;
}, "Open the name and the kernel calls the driver that owns the major number", "g");

DIAGRAMS["t18-read-path"] = diagram("A Cache Hit Stops Early; a Miss Goes All the Way Down", 300, () => {
    let s = card2(20, 30, 150, 46, "boxoffice", "read()", "b") + arr(173, 53, 236, 53, "a");
    s += card2(240, 30, 170, 46, "file system", "which file?", "p") + arr(413, 53, 476, 53, "a");
    s += card2(480, 30, 200, 46, "page cache (RAM)", "is it here?", "a");
    s += curve("M580 27 C560 6 150 6 100 27", "g") + mid(340, 25, "hit: copy and return", "g");
    s += arr(580, 79, 580, 138, "a") + note(590, 112, "miss");
    s += card2(480, 142, 200, 46, "file system", "which disk blocks?", "p") + arr(477, 165, 414, 165, "a");
    s += card2(240, 142, 170, 46, "block layer", "queue and merge", "p") + arr(237, 165, 174, 165, "a");
    s += card2(20, 142, 150, 46, "driver", "start the device", "p") + arr(95, 191, 95, 208, "a");
    s += card2(20, 212, 150, 40, "SSD", "DMA to RAM", "g") + arr(173, 232, 236, 232, "a");
    s += card(240, 212, 440, 40, "interrupt → wake the thread → copy to boxoffice", "g");
    return s;
}, "Only a miss costs a trip to the device", "g");

DIAGRAMS["t18-buffer-layers"] = diagram("Each Stop on the Way Down Survives a Different Failure", 250, () => {
    const items = [[20, "program buffer", "in boxoffice", "a"], [195, "page cache", "in the kernel", "b"], [370, "device cache", "in the drive", "p"], [545, "storage", "flash or platter", "g"]];
    let s = "";
    items.forEach(([x, a, b, k], i) => {
        s += card2(x, 40, 150, 50, a, b, k);
        if (i < 3) s += arr(x + 153, 65, x + 171, 65, "a");
    });
    s += mid(95, 116, "lost if the", "r") + mid(95, 131, "program dies", "r");
    s += mid(270, 116, "survives a crash,", "") + mid(270, 131, "lost on power cut", "r");
    s += mid(445, 116, "often lost on", "r") + mid(445, 131, "power cut", "r");
    s += mid(620, 116, "survives a", "g") + mid(620, 131, "power cut", "g");
    s += card(195, 150, 500, 28, "fsync() pushes from the page cache all the way to storage", "g");
    return s;
}, "write() returning means the page cache has the data, not the disk", "b");

DIAGRAMS["t18-random-vs-sequential"] = diagram("On a Hard Disk, Random Reads Pay for the Arm Every Time", 230, () => {
    let s = note(20, 30, "4,000 KiB from a 7200 rpm disk, typical figures", "w");
    s += note(20, 66, "1000 random") + bar(130, 52, 13190, 0.038, "", "13.2 s", "r");
    s += note(20, 106, "one long run") + bar(130, 92, 40.5, 0.038, "", "40.5 ms", "g");
    s += note(20, 144, "one random read: seek 9 ms + rotation 4.17 ms + transfer 0.027 ms = 13.19 ms");
    return s;
}, "Same bytes, about 300 times longer: the time goes into moving, not reading", "r");
    }

    // ── Topic 19: Saving Data Safely: The Page Cache, fsync and Journaling ──
    {
DIAGRAMS["t19-write-path"] = diagram("write() Ends in RAM; the Disk Comes Later", 230, () => {
    let s = panel(16, 14, 430, 150, "RAM", "b") + panel(474, 14, 230, 150, "SSD", "s");
    s += card2(30, 70, 140, 52, "boxoffice", "64-byte record", "b");
    s += card2(284, 70, 148, 52, "page cache", "page marked dirty", "a");
    s += arr(174, 96, 280, 96, "a") + mid(227, 86, "write()", "a");
    s += card2(486, 70, 84, 52, "drive", "cache", "s") + card2(608, 70, 84, 52, "flash", "durable", "g");
    s += arr(436, 96, 482, 96, "p", "5 4") + arr(573, 96, 604, 96, "g");
    s += note(358, 144, "write() returns here", "a", "middle") + note(590, 144, "later: writeback or fsync", "", "middle");
    return s;
}, "A returned write() means the kernel has the bytes, not that the disk does", "a");

DIAGRAMS["t19-writeback-timeline"] = diagram("A Quiet Write Waits About 30 Seconds in RAM", 210, () => {
    let s = card(40, 80, 536, 36, "only in RAM: a power cut loses it", "r");
    s += card(582, 80, 100, 36, "on disk", "g");
    for (let t = 0; t <= 35; t += 5) {
        const x = 40 + t * 18;
        s += seg(x, 118, x, 128, "s") + mid(x, 142, t + " s", "");
    }
    s += card(20, 26, 110, 30, "write() at 0 s", "a") + arr(40, 58, 40, 78, "a");
    s += mid(310, 46, "flushers wake every 5 s and skip young pages", "w");
    s += card(540, 26, 150, 30, "older than 30 s", "g") + arr(580, 58, 580, 78, "g");
    return s;
}, "Defaults: expire 30 s, wake every 5 s. Heavy writing or fsync sends data out sooner");

DIAGRAMS["t19-what-survives"] = diagram("What Survives Depends on What Failed", 270, () => {
    let s = mid(330, 28, "after write() only", "w") + mid(560, 28, "after fsync returned", "w");
    const rows = [["boxoffice killed", "kept", "g", "kept", "g"], ["power cut", "can be lost", "r", "kept", "g"], ["disk dies", "lost", "r", "lost: need backup", "r"]];
    rows.forEach(([name, a, ka, b, kb], i) => {
        const y = 44 + i * 58;
        s += card(30, y, 170, 44, name, "b") + card(240, y, 180, 44, a, ka) + card(470, y, 180, 44, b, kb);
    });
    return s;
}, "kill -9 is not a power-cut test: the kernel still holds the dirty pages", "r");

DIAGRAMS["t19-cached-read"] = diagram("The Second Read Never Reaches the Disk", 240, () => {
    let s = mid(80, 40, "program", "w") + mid(360, 40, "page cache", "w") + mid(630, 40, "disk", "w");
    s += card(20, 60, 120, 44, "first read", "b") + card(290, 60, 140, 44, "miss: empty", "r") + card(570, 60, 120, 44, "8 MiB", "s");
    s += arr(144, 82, 286, 82, "a") + arr(434, 82, 566, 82, "a") + mid(500, 72, "fetch", "a");
    s += card(20, 130, 120, 44, "second read", "b") + card(290, 130, 140, 44, "hit: 8 MiB", "g") + card(570, 130, 120, 44, "not used", "s");
    s += arr(144, 152, 286, 152, "g") + mid(215, 142, "from RAM", "g");
    return s;
}, "Spare memory is used as file cache, and clean pages can be dropped when needed", "g");

DIAGRAMS["t19-safe-replace"] = diagram("Four Steps Keep One Whole File at Every Moment", 270, () => {
    const steps = [["1 write", "screen1.map.tmp"], ["2 fsync", "the tmp file"], ["3 rename", "over old name"], ["4 fsync", "the directory"]];
    let s = "";
    steps.forEach(([a, b], i) => {
        const x = 22 + i * 176;
        s += card2(x, 36, 148, 54, a, b, i === 3 ? "g" : "a");
        if (i < 3) s += arr(x + 151, 63, x + 172, 63, "a");
    });
    s += mid(360, 122, "what a power cut can leave on disk after each step", "w");
    s += card2(22, 140, 148, 54, "old file", "tmp is junk", "b") + card2(198, 140, 148, 54, "old file", "tmp is complete", "b");
    s += card2(374, 140, 148, 54, "old or new", "both complete", "p") + card2(550, 140, 148, 54, "new file", "durable", "g");
    return s;
}, "Leave out a step and a crash can give you an empty file or lose the new name", "g");

DIAGRAMS["t19-append"] = diagram("O_APPEND Stops Writers Overwriting Each Other", 250, () => {
    let s = panel(16, 14, 336, 180, "OWN POSITIONS (r+)", "r") + panel(368, 14, 336, 180, "O_APPEND (a)", "g");
    s += card(34, 62, 140, 34, "A writes at 0", "b") + card(194, 62, 140, 34, "B writes at 0", "b");
    s += arr(104, 98, 150, 130, "r") + arr(264, 98, 218, 130, "r");
    s += card2(100, 132, 168, 48, "F8 Dev", "F7 Mira overwritten", "r");
    s += card(386, 62, 140, 34, "A writes at end", "b") + card(546, 62, 140, 34, "B writes at end", "b");
    s += arr(456, 98, 456, 132, "g") + arr(616, 98, 616, 132, "g");
    s += card2(386, 132, 140, 48, "F7 Mira", "offset 0", "g") + card2(546, 132, 140, 48, "F8 Dev", "after A", "g");
    return s;
}, "Finding the end and writing are one atomic step (not on NFS)", "g");

DIAGRAMS["t19-three-writes"] = diagram("A Crash Between Three Writes Leaves Contradictions", 290, () => {
    let s = card2(60, 24, 160, 46, "data block", "your bytes", "b") + card2(280, 24, 160, 46, "inode", "size, block list", "p") + card2(500, 24, 160, 46, "block bitmap", "which are taken", "a");
    s += mid(175, 96, "what reached the disk", "w") + mid(515, 96, "result after the crash", "w");
    const rows = [["data only", "new data is lost, structure fine", "b"], ["inode only", "file points at junk in a free block", "r"], ["bitmap only", "block leaked: taken, unused", "a"], ["inode + bitmap", "structure fine, contents junk", "r"]];
    rows.forEach(([a, b, k], i) => {
        const y = 108 + i * 34;
        s += card(90, y, 170, 28, a, "s") + arr(264, y + 14, 376, y + 14, k) + card(380, y, 270, 28, b, k);
    });
    return s;
}, "The drive may finish the three writes in any order", "r");

DIAGRAMS["t19-journal-order"] = diagram("Ordered Mode: Data, Then Note, Then Commit", 250, () => {
    const steps = [["1 data", "real place", "b"], ["2 metadata", "into journal", "p"], ["3 commit", "note complete", "a"], ["4 checkpoint", "real places", "g"]];
    let s = "";
    steps.forEach(([a, b, k], i) => {
        const x = 22 + i * 176;
        s += card2(x, 36, 148, 54, a, b, k);
        if (i < 3) s += arr(x + 151, 63, x + 172, 63, "a");
    });
    s += card2(110, 130, 220, 54, "crash before commit", "note ignored: old state", "r");
    s += card2(390, 130, 220, 54, "crash after commit", "note replayed: new state", "g");
    return s;
}, "The journal keeps the structure consistent; it does not hold your data by default", "p");
    }

    // ── Topic 20: Pipes and Redirection ──
    {
DIAGRAMS["t20-two-ends"] = diagram("A Pipe Is a Buffer in the Kernel With Two Descriptors", 230, () => {
    let s = panel(16, 14, 180, 150, "boxoffice", "b") + panel(524, 14, 180, 150, "ticketd", "b");
    s += card(40, 80, 132, 40, "fd 1: write", "a") + card(548, 80, 132, 40, "fd 0: read", "a");
    s += panel(236, 14, 248, 150, "kernel memory", "p");
    s += cells(["T", "i", "c", "k", "e", "t"], 252, 84, 36, { hl: { 0: "g" } });
    s += arr(176, 100, 246, 100, "a") + arr(472, 100, 542, 100, "a");
    s += mid(360, 66, "oldest byte on the left", "g") + mid(360, 142, "buffer: at most 64 KiB");
    return s;
}, "Bytes go one way and leave in the order they arrived");

DIAGRAMS["t20-wiring"] = diagram("The Shell Rewires fd 1 and fd 0 Before exec", 318, () => {
    let s = panel(16, 14, 336, 246, "after fork: copies of both ends", "s") + panel(368, 14, 336, 246, "after dup2, close and exec", "g");
    s += card(30, 56, 308, 34, "shell: fd[0], fd[1]", "s");
    s += card(30, 112, 146, 62, "child 1", "b") + card(192, 112, 146, 62, "child 2", "b");
    s += mid(103, 194, "fd 0, 1: terminal") + mid(265, 194, "fd 0, 1: terminal");
    s += mid(103, 214, "+ fd[0], fd[1]", "w") + mid(265, 214, "+ fd[0], fd[1]", "w");
    s += mid(184, 244, "6 descriptors point at the pipe");
    s += card2(382, 100, 106, 50, "printf", "fd 1 = pipe", "a") + card(512, 108, 48, 34, "pipe", "p") + card2(584, 100, 106, 50, "sort", "fd 0 = pipe", "a");
    s += arr(492, 125, 508, 125, "a") + arr(564, 125, 580, 125, "a");
    s += card(382, 180, 308, 34, "shell: both ends closed, waits", "s");
    s += mid(536, 244, "2 descriptors point at the pipe", "g");
    return s;
}, "Close every spare copy, or end of file never arrives", "a");

DIAGRAMS["t20-rules"] = diagram("The Pipe's State Decides What read and write Do", 292, () => {
    let s = panel(16, 14, 336, 220, "read()", "b") + panel(368, 14, 336, 220, "write()", "a");
    const row = (x, y, when, result, k) => card(x, y, 150, 40, when, "s") + arr(x + 154, y + 20, x + 176, y + 20, k) + card(x + 180, y, 128, 40, result, k);
    s += row(30, 56, "bytes waiting", "returns them", "g");
    s += row(30, 112, "empty, writers", "sleeps", "a");
    s += row(30, 168, "empty, none", "returns 0: EOF", "p");
    s += row(382, 56, "room, readers", "returns", "g");
    s += row(382, 112, "full, readers", "sleeps", "a");
    s += row(382, 168, "no readers", "SIGPIPE/EPIPE", "r");
    return s;
}, "\"None\" means no open copy of that end in any process at all");

DIAGRAMS["t20-backpressure"] = diagram("A Slow Reader Slows the Writer", 270, () => {
    let s = card2(20, 30, 180, 52, "writer", "could do 100 MB/s", "a") + card2(270, 30, 180, 52, "pipe: 64 KiB", "full", "r") + card2(520, 30, 180, 52, "reader", "does 10 MB/s", "b");
    s += arr(204, 56, 266, 56, "a") + arr(454, 56, 516, 56, "a");
    s += note(20, 118, "Rate over time, drawn to scale (MB/s)", "w");
    s += bar(190, 134, 100, 4, "writer alone", "100", "s") + bar(190, 164, 10, 4, "writer on a full pipe", "10", "a") + bar(190, 194, 10, 4, "reader", "10", "b");
    return s;
}, "The pipeline moves at the speed of its slowest stage", "a");

DIAGRAMS["t20-status"] = diagram("Without pipefail the Last Command Hides the Failure", 252, () => {
    let s = card2(30, 60, 150, 52, "dump", "exit 1: failed", "r") + card2(260, 60, 150, 52, "gzip", "exit 0", "g") + arr(184, 86, 256, 86, "s");
    s += mid(220, 76, "pipe");
    s += card2(500, 24, 190, 52, "default: $? = 0", "failure lost", "r") + card2(500, 124, 190, 52, "pipefail: $? = 1", "failure reported", "g");
    s += curve("M414 80 C450 80 450 50 494 50", "r") + curve("M105 116 C105 170 300 150 494 150", "g");
    s += mid(455, 104, "last command", "r") + mid(300, 184, "rightmost non-zero status", "g");
    return s;
}, "PIPESTATUS keeps both numbers: 1 0", "g");

DIAGRAMS["t20-node"] = diagram("Node Relays the Bytes; the Shell Connects Directly", 278, () => {
    let s = panel(16, 14, 688, 84, "shell: a | b", "g");
    s += card(120, 48, 110, 36, "a", "b") + card(305, 48, 110, 36, "pipe", "p") + card(490, 48, 110, 36, "b", "b");
    s += arr(234, 66, 301, 66, "g") + arr(419, 66, 486, 66, "g");
    s += panel(16, 112, 688, 108, "Node: a.stdout.pipe(b.stdin)", "a");
    s += card(36, 150, 80, 40, "a", "b") + card(158, 150, 110, 40, "socket pair", "p") + card2(308, 146, 104, 48, "Node", "copies", "a") + card(452, 150, 110, 40, "socket pair", "p") + card(604, 150, 80, 40, "b", "b");
    s += arr(120, 170, 154, 170, "a") + arr(272, 170, 304, 170, "a") + arr(416, 170, 448, 170, "a") + arr(566, 170, 600, 170, "a");
    return s;
}, "In Node, every byte passes through the parent process", "a");

DIAGRAMS["t20-choose"] = diagram("Choose a Channel by Who Talks and What Is Sent", 300, () => {
    let s = card(270, 16, 180, 36, "who must talk?", "p");
    s += card2(20, 100, 200, 52, "parent and child", "one-way stream", "b") + card2(260, 100, 200, 52, "same machine", "unrelated programs", "b") + card2(500, 100, 200, 52, "two machines", "over a network", "b");
    s += arr(300, 56, 150, 96, "s") + arr(360, 56, 360, 96, "s") + arr(420, 56, 570, 96, "s");
    s += card(50, 190, 140, 40, "pipe", "g") + card(530, 190, 140, 40, "TCP socket", "g");
    s += card(248, 178, 224, 30, "UNIX socket or FIFO", "g") + card(248, 214, 224, 30, "shared memory: big data", "g");
    s += arr(120, 156, 120, 186, "g") + arr(360, 156, 360, 174, "g") + arr(600, 156, 600, 186, "g");
    return s;
}, "A file keeps data for later; a signal only says that something happened", "g");
    }

    // ── Topic 21: Signals ──
    {
DIAGRAMS["t21-sources"] = diagram("Three Senders, One Kind of Message", 290, () => {
    let s = card2(20, 24, 200, 50, "terminal driver", "Ctrl-C: SIGINT (2)", "b");
    s += card2(20, 96, 200, 50, "another process", "kill 4100: SIGTERM (15)", "b");
    s += card2(20, 168, 200, 50, "kernel itself", "bad address: SIGSEGV (11)", "b");
    s += arr(222, 49, 296, 108, "a") + arr(222, 121, 296, 121, "a") + arr(222, 193, 296, 134, "a");
    s += card2(300, 96, 150, 50, "a number", "no text or data", "p");
    s += arr(452, 121, 516, 121, "a");
    s += card2(520, 96, 180, 50, "boxoffice", "PID 4100", "g");
    return s;
}, "Whoever sends it, what arrives is a signal number, and the process reacts to it");

DIAGRAMS["t21-default-actions"] = diagram("Five Default Actions", 300, () => {
    const rows = [
        ["End", "HUP INT KILL PIPE TERM USR1", "r"],
        ["End + core dump", "SEGV QUIT ABRT", "r"],
        ["Ignore", "CHLD", "s"],
        ["Stop (freeze)", "STOP TSTP", "a"],
        ["Continue", "CONT", "g"],
    ];
    let s = "";
    rows.forEach(([action, list, k], i) => {
        const y = 20 + i * 45;
        s += card(30, y, 280, 34, list, "b") + arr(312, y + 17, 406, y + 17, k) + card(410, y, 270, 34, action, k);
    });
    return s;
}, "With no handler, most signals end the process");

DIAGRAMS["t21-pending"] = diagram("Ordinary Signals Do Not Queue", 240, () => {
    let s = note(20, 30, "sent while SIGUSR1 is blocked");
    [0, 1, 2, 3, 4].forEach((i) => { s += pill(20, 44 + i * 26, 110, 20, "SIGUSR1", "b"); });
    s += arr(134, 106, 236, 106, "a");
    s += card2(240, 80, 180, 52, "pending: SIGUSR1", "one yes/no mark", "a");
    s += arr(422, 106, 506, 106, "g") + note(464, 96, "unblock", "g", "middle");
    s += card2(510, 80, 180, 52, "handler runs", "1 time, not 5", "g");
    return s;
}, "Never count events with signals: repeats merge while one is pending");

DIAGRAMS["t21-ctrl-c"] = diagram("Ctrl-C Reaches the Whole Foreground Group", 280, () => {
    let s = card2(20, 90, 130, 50, "Ctrl-C", "keyboard", "b") + arr(152, 115, 196, 115, "a");
    s += card2(200, 90, 150, 50, "terminal driver", "makes SIGINT", "p");
    s += panel(430, 20, 270, 140, "FOREGROUND GROUP", "a");
    s += card(450, 68, 230, 32, "tail -f boxoffice.log", "a") + card(450, 112, 230, 32, "grep F7", "a");
    s += arr(352, 104, 446, 84, "a") + arr(352, 126, 446, 128, "a");
    s += card2(430, 172, 270, 44, "boxoffice (PID 4100)", "not in this group: gets nothing", "s");
    return s;
}, "The signal goes to a process group, not to one program");

DIAGRAMS["t21-grace"] = diagram("The Grace Period Depends on Who Stops You", 230, () => {
    let s = note(150, 28, "SIGTERM at 0 s; SIGKILL at the end of the bar");
    s += bar(150, 46, 10, 5.4, "docker stop", "10 s", "r");
    s += bar(150, 86, 30, 5.4, "Kubernetes", "30 s", "a");
    s += bar(150, 126, 90, 5.4, "systemd", "90 s", "g");
    return s;
}, "Your shutdown deadline must be shorter than the bar you run under");
    }

    // ── Topic 22: Looking Inside a Running System ──
    {
DIAGRAMS["t22-proc-source"] = diagram("Most Tools Read Counts the Kernel Keeps", 290, () => {
    let s = panel(20, 16, 190, 214, "KERNEL", "p");
    s += card2(36, 56, 158, 44, "scheduler", "CPU time, states", "p") + card2(36, 112, 158, 44, "memory manager", "pages, cache", "p") + card2(36, 168, 158, 44, "files", "open descriptors", "p");
    s += panel(270, 16, 180, 214, "/proc", "b");
    s += card(284, 56, 152, 34, "/proc/loadavg", "b") + card(284, 98, 152, 34, "/proc/meminfo", "b") + card(284, 140, 152, 34, "/proc/PID/status", "b") + card(284, 182, 152, 34, "/proc/PID/fd", "b");
    s += arr(214, 123, 266, 123, "p");
    s += panel(510, 16, 190, 214, "TOOLS", "g");
    s += card(526, 56, 158, 34, "uptime, top", "g") + card(526, 98, 158, 34, "free, vmstat", "g") + card(526, 140, 158, 34, "ps, top", "g") + card(526, 182, 158, 34, "lsof", "g");
    s += arr(440, 73, 522, 73, "g") + arr(440, 115, 522, 115, "g") + arr(440, 157, 522, 157, "g") + arr(440, 199, 522, 199, "g");
    return s;
}, "A tool only formats what the kernel counted");

DIAGRAMS["t22-top-header"] = diagram("Read the Header of top Line by Line", 310, () => {
    let s = card(20, 16, 130, 40, "load average", "a") + card(164, 16, 536, 40, "2.40 (1 min)    0.90 (5 min)    0.50 (15 min)", "b");
    s += card(20, 66, 130, 40, "Tasks", "a") + card(164, 66, 536, 40, "142 total: 3 running, 139 sleeping, 0 stopped, 0 zombie", "b");
    s += note(20, 128, "%Cpu(s), all 4 CPUs together", "w");
    s += box(20, 138, 299, 34, "a") + txt(169, 160, "us 44.0", "#e8edf5", 11.5);
    s += box(319, 138, 62, 34, "p") + txt(350, 160, "sy 8.0", "#e8edf5", 11);
    s += box(381, 138, 319, 34, "s") + txt(540, 160, "id 47.0", "#e8edf5", 11.5);
    s += note(381, 190, "si 1.0 sits between sy and id", "");
    s += card(20, 204, 130, 40, "MiB Mem", "a") + card(164, 204, 536, 40, "16000 total, 9000 free, 2000 used, 5600 buff/cache, 14000 avail", "b");
    return s;
}, "Rising load (2.40 above 0.90) and half the CPU idle: look per process next");

DIAGRAMS["t22-virt-res"] = diagram("VIRT, RES and SHR for boxoffice", 260, () => {
    let s = box(20, 30, 680, 150, "b") + note(36, 52, "VIRT 1200 MiB: everything mapped, touched or not", "w");
    s += box(36, 66, 400, 100, "a") + note(52, 88, "RES 180 MiB: in RAM now", "a");
    s += box(52, 102, 220, 50, "g") + mid(162, 124, "SHR 45 MiB", "g") + mid(162, 142, "others may share it", "");
    s += mid(354, 132, "private: 135 MiB", "w");
    s += mid(568, 108, "never touched", "") + mid(568, 126, "or not in RAM", "");
    return s;
}, "Watch RES. A large VIRT alone is not a problem");

DIAGRAMS["t22-free-available"] = diagram("Low free Is Normal; Read available", 280, () => {
    let s = note(20, 28, "RAM of lantern-01 on a long-running evening: 16000 MiB", "w");
    s += box(20, 42, 150, 44, "a") + mid(95, 68, "programs 3400", "w");
    s += box(170, 42, 510, 44, "b") + mid(425, 68, "file cache (buff/cache) 12000", "w");
    s += box(680, 42, 20, 44, "s");
    s += note(700, 104, "free 600", "", "end");
    s += seg(170, 122, 700, 122, "g", "", 2.4) + seg(170, 114, 170, 130, "g") + seg(700, 114, 700, 130, "g");
    s += mid(435, 146, "available about 12400: free plus the cache that can be dropped", "g");
    s += card(20, 164, 330, 40, "used = 16000 - 12400 = 3600", "a");
    s += card(370, 164, 330, 40, "600 free does not mean 600 left", "g");
    return s;
}, "The cache is given back when programs need the memory", "g");

DIAGRAMS["t22-deleted-open"] = diagram("A Deleted File Still Takes Space While Open", 260, () => {
    let s = card2(20, 40, 170, 50, "/var/log/lantern", "name removed by rm", "r");
    s += card2(20, 140, 170, 50, "boxoffice 4100", "descriptor still open", "a");
    s += card2(300, 90, 160, 54, "inode + blocks", "180 GB on disk", "b");
    s += arr(194, 65, 296, 104, "r", "5 4") + arr(194, 165, 296, 132, "a");
    s += card2(540, 40, 160, 50, "du", "walks names: misses it", "r");
    s += card2(540, 140, 160, 50, "df", "counts blocks: sees it", "g");
    s += arr(464, 132, 536, 160, "g");
    return s;
}, "Close the descriptor (or restart the program) and the blocks come back");

DIAGRAMS["t22-symptom-map"] = diagram("Four Suspects and the Clue for Each", 300, () => {
    let s = card(270, 16, 180, 38, "boxoffice is slow", "a", 12.5);
    const items = [[20, "CPU", "r above 4,", "or a thread at 100%"], [195, "Memory", "available low,", "si and so non-zero"], [370, "Disk", "b and wa high,", "or df full"], [545, "Waiting", "nothing busy:", "state S, lock or net"]];
    items.forEach(([x, name, a, b], i) => {
        s += arr(360, 58, x + 77, 104, "s");
        const k = ["a", "p", "b", "r"][i];
        s += card(x, 108, 155, 36, name, k, 12) + box(x, 152, 155, 60, "s") + mid(x + 77, 178, a, "w") + mid(x + 77, 196, b, "w");
    });
    s += mid(97, 232, "top, vmstat", "") + mid(272, 232, "free, vmstat", "") + mid(447, 232, "vmstat, df, iostat", "") + mid(622, 232, "ps wchan, strace", "");
    return s;
}, "Rule out each suspect with a number, not with a feeling");
    }

    // ── Topic 23: Containers and Virtual Machines: The Short Version ──
    {
DIAGRAMS["t23-two-stacks"] = diagram("A VM Adds a Kernel; a Container Does Not", 330, () => {
    let s = panel(20, 14, 330, 256, "VIRTUAL MACHINE", "p");
    s += card(45, 56, 280, 34, "boxoffice process", "b");
    s += card(45, 100, 280, 34, "guest kernel (its own)", "a");
    s += card(45, 144, 280, 34, "virtual hardware", "s");
    s += card(45, 188, 280, 34, "hypervisor on the host", "p");
    s += card(45, 232, 280, 28, "real hardware", "s");
    s += panel(370, 14, 330, 256, "CONTAINER", "g");
    s += card(395, 56, 280, 34, "boxoffice process", "b");
    s += card2(395, 100, 280, 78, "namespaces + cgroup", "a private view and a budget", "g");
    s += card(395, 188, 280, 34, "host kernel (shared by all)", "a");
    s += card(395, 232, 280, 28, "real hardware", "s");
    return s;
}, "Count the kernels: a VM runs two, a container uses the one already there");

DIAGRAMS["t23-private-view"] = diagram("One Process, Two Numbers", 260, () => {
    let s = panel(20, 14, 300, 180, "HOST VIEW", "b");
    s += card(45, 58, 250, 32, "PID 4100  boxoffice", "b");
    s += card(45, 98, 250, 32, "PID 4200  ticketd", "a");
    s += card(45, 138, 250, 32, "PID 5300  nightly", "b");
    s += panel(420, 14, 280, 180, "INSIDE ticketd's NAMESPACE", "g");
    s += card(445, 98, 230, 32, "PID 1  ticketd", "a");
    s += note(560, 160, "nobody else is listed", "", "middle");
    s += arr(300, 114, 440, 114, "a");
    return s + mid(370, 104, "same", "a");
}, "The namespace changes what is seen, not what the process is", "g");

DIAGRAMS["t23-budgets"] = diagram("Memory Limit Kills, CPU Limit Makes You Wait", 280, () => {
    let s = note(20, 36, "MEMORY", "w");
    s += card2(20, 48, 190, 48, "use hits limit", "nothing to free", "a") + arr(214, 72, 266, 72, "r");
    s += card2(270, 48, 180, 48, "OOM killer", "sends SIGKILL", "r") + arr(454, 72, 506, 72, "r");
    s += card2(510, 48, 180, 48, "exit 137", "128 + 9", "r");
    s += note(20, 130, "CPU: 20 ms quota in each 100 ms period", "w");
    for (let i = 0; i < 2; i++) {
        const x = 20 + i * 335;
        s += card(x, 142, 67, 36, "run", "g") + card(x + 67, 142, 268, 36, "throttled", "s");
        s += note(x, 198, i * 100 + " ms", "");
    }
    return s + note(690, 198, "200 ms", "", "end");
}, "A dead process points to memory; a slow one may point to CPU quota", "r");

DIAGRAMS["t23-pid1"] = diagram("PID 1 Ignores Signals It Does Not Handle", 270, () => {
    let s = card2(30, 30, 190, 44, "SIGTERM", "no handler", "a") + arr(224, 52, 436, 52, "s", "5 4");
    s += card2(440, 30, 230, 44, "dropped", "PID 1 keeps running", "r");
    s += card2(30, 94, 190, 44, "SIGTERM", "handler set", "a") + arr(224, 116, 436, 116, "g");
    s += card2(440, 94, 230, 44, "handler runs", "can exit cleanly", "g");
    s += card2(30, 158, 190, 44, "SIGKILL", "sent from the host", "r") + arr(224, 180, 436, 180, "r");
    return s + card2(440, 158, 230, 44, "always killed", "no chance to tidy up", "r");
}, "Give PID 1 a SIGTERM handler, or put a small init in front of it", "a");

DIAGRAMS["t23-layers"] = diagram("Changes Land in the Upper Layer Only", 300, () => {
    let s = note(20, 34, "what the container sees", "w");
    s += card(20, 44, 320, 38, "screen1.conf: seats=110", "g") + note(360, 68, "notes.txt: gone", "r");
    s += note(20, 116, "upper layer (this container)", "w");
    s += card(20, 126, 320, 38, "screen1.conf: seats=110", "a") + card(360, 126, 320, 38, "whiteout: notes.txt", "r");
    s += note(20, 196, "image layer (read-only, shared)", "w");
    s += card(20, 206, 320, 38, "screen1.conf: seats=120", "b") + card(360, 206, 320, 38, "notes.txt: draft", "b");
    return s + arr(300, 204, 300, 168, "a") + mid(340, 190, "copy-up", "a");
}, "The image never changes; delete the container and the upper layer goes", "g");
    }

    // ── Topic 24: Basic Recap ──
    {
DIAGRAMS["t24-machine-map"] = diagram("Four Programs Ask One Kernel for the Whole Machine", 340, () => {
    let s = note(20, 24, "USER SPACE: four programs on lantern-01", "w");
    s += card2(20, 34, 158, 46, "boxoffice 4100", "web requests", "b") + card2(196, 34, 158, 46, "ticketd 4200", "renders tickets", "b");
    s += card2(372, 34, 158, 46, "nightly 5300", "report, backup", "b") + card2(548, 34, 152, 46, "bash 3900", "Asha's shell", "b");
    for (const x of [99, 275, 451, 624]) s += arr(x, 82, x, 122, "a");
    s += seg(16, 104, 704, 104, "a", "6 4", 2) + note(286, 98, "system calls", "a");
    s += panel(16, 126, 688, 92, "KERNEL", "p");
    s += card2(30, 162, 158, 46, "processes, CPU", "topics 4 to 11", "p") + card2(198, 162, 158, 46, "memory", "topics 12 to 14", "p");
    s += card2(366, 162, 158, 46, "files, devices", "topics 15 to 19", "p") + card2(534, 162, 156, 46, "pipes, signals", "topics 20, 21", "p");
    for (const x of [109, 277, 445]) s += arr(x, 220, x, 236, "g");
    s += card(30, 240, 158, 38, "4 CPU cores", "g") + card(198, 240, 158, 38, "16 GB RAM", "g") + card(366, 240, 158, 38, "256 GB SSD", "g") + card(534, 240, 156, 38, "network card", "g");
    return s;
}, "Programs ask through system calls; the kernel checks, shares and drives the hardware", "g");

DIAGRAMS["t24-run-path"] = diagram("One Command Line Passes Through the Whole Kernel", 270, () => {
    let s = note(20, 24, "node report.js > report.txt", "a");
    const top = [["Enter", "bash wakes"], ["fork", "child of 3900"], ["redirect", "fd 1 = report.txt"], ["exec", "new memory"]];
    const bottom = [["run", "gets a core"], ["read", "bookings.log"], ["write", "page cache"], ["exit, wait", "status 0"]];
    top.forEach(([a, b], i) => {
        const x = 20 + i * 180;
        s += card2(x, 40, 140, 50, a, b, "b");
        if (i < 3) s += arr(x + 142, 65, x + 176, 65, "a");
    });
    s += curve("M630 92 C630 130 90 100 90 140", "a");
    bottom.forEach(([a, b], i) => {
        const x = 20 + i * 180;
        s += card2(x, 144, 140, 50, a, b, i === 3 ? "g" : "p");
        if (i < 3) s += arr(x + 142, 169, x + 176, 169, "a");
    });
    return s;
}, "fork, then redirect, then exec: the gap is where the shell rearranges the child", "a");
    }

    // ── Topic 25: System Calls in Depth ──
    {
DIAGRAMS["t25-registers"] = diagram("Six Arguments, One Number, One Answer", 250, () => {
    let s = note(30, 34, "boxoffice calls write(21, record, 64)", "w");
    const slots = [["rax", "1", "number: write", "p"], ["rdi", "21", "arg 1: fd", "b"], ["rsi", "record", "arg 2: address", "b"], ["rdx", "64", "arg 3: count", "b"], ["r10", "unused", "arg 4", "s"], ["r8", "unused", "arg 5", "s"], ["r9", "unused", "arg 6", "s"]];
    slots.forEach(([r, v, sub, k], i) => {
        const x = 20 + i * 98;
        s += card(x, 48, 90, 32, r, k, 12) + card(x, 84, 90, 32, v, k, 11.5) + mid(x + 45, 132, sub);
    });
    s += arr(360, 140, 360, 156, "a") + pill(300, 160, 120, 26, "syscall", "a");
    return s + arr(296, 173, 204, 173, "g") + card(60, 158, 140, 32, "rax = 64", "g") + note(434, 177, "rcx and r11 are overwritten", "r");
}, "The number and up to six values go in registers; one value comes back in rax");

DIAGRAMS["t25-pt-regs"] = diagram("The CPU Saves Two Values, the Kernel Saves the Rest", 260, () => {
    let s = panel(20, 20, 250, 176, "syscall instruction", "a");
    s += card2(36, 68, 218, 46, "return address → rcx", "where to come back to", "a");
    s += card2(36, 124, 218, 46, "flags → r11", "stack pointer unchanged", "a");
    s += arr(274, 108, 340, 108, "a");
    s += panel(344, 20, 356, 176, "pt_regs on the kernel stack", "p");
    s += card(360, 64, 156, 30, "user stack pointer", "p") + card(528, 64, 156, 30, "flags and segments", "p");
    s += card(360, 102, 156, 30, "return address", "p") + card(528, 102, 156, 30, "orig_ax = 1", "g");
    s += card(360, 140, 324, 30, "general registers (args included)", "b");
    return s + mid(522, 188, "floating-point and vector registers are not in it");
}, "orig_ax remembers the call number so a restart or tracer can use it", "p");

DIAGRAMS["t25-dispatch"] = diagram("A Number Picks the Handler", 260, () => {
    let s = card2(20, 76, 120, 50, "rax = 1", "from the user", "b") + arr(144, 101, 186, 101, "a");
    s += card2(190, 76, 140, 50, "nr < limit?", "range check", "p");
    s += arr(334, 101, 386, 101, "a") + mid(360, 92, "yes", "g");
    s += panel(390, 22, 156, 170, "switch (nr)", "p");
    s += card(404, 66, 128, 26, "0 → read", "s") + card(404, 98, 128, 26, "1 → write", "a") + card(404, 130, 128, 26, "257 → openat", "s") + mid(468, 176, "386 cases at 7.4");
    s += arr(550, 111, 586, 111, "g") + card2(590, 86, 116, 50, "sys_write", "handler", "g");
    s += arr(260, 130, 260, 160, "r") + mid(276, 150, "no", "r") + card(184, 164, 152, 30, "-ENOSYS (-38)", "r");
    return s;
}, "A table in your head; in the built x86-64 kernel it is a switch");

DIAGRAMS["t25-errno-range"] = diagram("One Register Carries Success and Failure", 240, () => {
    let s = note(30, 36, "every possible value of rax, read as a signed number", "w");
    s += card2(30, 56, 190, 52, "large negative", "still a result", "g");
    s += card2(230, 56, 170, 52, "-4095 … -1", "error codes", "r");
    s += card2(410, 56, 280, 52, "0, 1, 2 … upwards", "counts, descriptors, addresses", "g");
    s += arr(315, 112, 315, 138, "r") + card2(200, 142, 230, 40, "wrapper returns -1", "errno = -rax", "r");
    return s + arr(550, 112, 550, 138, "g") + card2(458, 142, 184, 40, "returned as is", "errno untouched", "g");
}, "Test the range -4095..-1, not just the sign");

DIAGRAMS["t25-vdso"] = diagram("Two Ways to Ask the Time", 270, () => {
    let s = panel(20, 16, 680, 98, "USER MODE", "b");
    s += card2(38, 56, 130, 46, "boxoffice", "needs the time", "b") + arr(172, 79, 246, 79, "g") + mid(209, 70, "call", "g");
    s += card2(250, 56, 170, 46, "vDSO function", "about 23 ns", "g") + arr(424, 79, 520, 79, "g") + mid(472, 70, "read", "g");
    s += card2(524, 56, 160, 46, "time data", "mapped read-only", "g");
    s += panel(20, 126, 680, 80, "KERNEL MODE", "p");
    s += card(250, 162, 170, 32, "entry + handler", "a") + card(524, 162, 160, 32, "timekeeping", "p");
    s += arr(104, 106, 246, 176, "a") + mid(110, 168, "system call: 100+ ns", "a");
    return s + arr(520, 178, 424, 178, "p") + arr(604, 160, 604, 106, "p") + mid(650, 122, "updates");
}, "The vDSO answers in user mode; the system call is the fallback", "g");

DIAGRAMS["t25-cost"] = diagram("A Kernel Crossing Costs About a Hundred Function Calls", 240, () => {
    let s = note(30, 34, "captured runs on the test machine, ns per call (lengths to scale)", "w");
    const rows = [["function call", 0.5, "0.5", "s"], ["vDSO clock read", 23, "23", "g"], ["getpid system call", 70, "70", "a"], ["clock system call", 115, "115", "r"]];
    rows.forEach(([label, v, text, k], i) => { s += bar(170, 50 + i * 34, v, 4, label, text + " ns", k); });
    return s;
}, "Measured without KPTI: an affected CPU pays more for every crossing", "a");

DIAGRAMS["t25-restart"] = diagram("A Restart Is the Same Instruction Run Again", 270, () => {
    let s = card2(20, 34, 180, 50, "read() sleeping", "a signal arrives", "b") + arr(204, 59, 262, 59, "a");
    s += card2(266, 34, 200, 50, "ERESTARTSYS", "private code, not errno", "p") + arr(470, 59, 516, 59, "a");
    s += card2(520, 34, 180, 50, "handler?", "SA_RESTART?", "p");
    s += arr(560, 88, 450, 128, "g") + mid(452, 100, "restart", "g");
    s += arr(660, 88, 660, 128, "r") + mid(682, 112, "no", "r");
    s += card2(246, 132, 270, 50, "rax = orig_ax", "rip = rip - 2 (length of syscall)", "g");
    s += card2(560, 132, 140, 50, "rax = -EINTR", "you decide", "r");
    s += arr(242, 157, 204, 157, "g") + card2(20, 132, 180, 50, "syscall runs again", "after the handler", "g");
    return s + mid(360, 204, "with no handler at all, the call is restarted");
}, "The kernel rewinds the saved instruction pointer; the program never notices", "g");

DIAGRAMS["t25-hooks"] = diagram("Entry Work Runs Before the Handler", 230, () => {
    const steps = [["ptrace", "strace stops it", "a"], ["seccomp", "allow or deny", "r"], ["tracepoint", "for tracers", "p"], ["audit", "record it", "s"], ["handler", "does the work", "g"]];
    let s = note(20, 38, "after entry, in this order, each only if switched on for the thread", "w");
    steps.forEach(([a, b, k], i) => {
        const x = 20 + i * 142;
        s += card2(x, 62, 112, 52, a, b, k);
        if (i < 4) s += arr(x + 116, 88, x + 138, 88, "a");
    });
    s += arr(218, 118, 218, 146, "r") + card(128, 150, 180, 30, "-EPERM or kill", "r");
    return s + note(326, 169, "a refused call never reaches the handler");
}, "seccomp runs after ptrace, so it judges what a tracer may have changed", "p");

DIAGRAMS["t25-arches"] = diagram("Three Doors, One Idea", 260, () => {
    const col = [[20, "x86-64 Linux", "syscall", "number in rax", "args rdi … r9"], [253, "ARM64 Linux", "svc #0", "number in w8", "args x0 … x5"], [486, "Windows NT", "Ntdll.dll Nt call", "reached via Win32", "library is the contract"]];
    let s = "";
    col.forEach(([x, t, a, b, c], i) => {
        s += panel(x, 20, 214, 132, t, i === 2 ? "p" : "b");
        s += card(x + 14, 62, 186, 30, a, "a") + mid(x + 107, 116, b, "w") + mid(x + 107, 136, c);
        s += arr(x + 107, 156, x + 107, 174, "a");
    });
    return s + card(20, 178, 680, 30, "kernel mode: fixed entry point, checks, handler, return", "p");
}, "User code names a service; only the kernel decides where execution goes");
    }

    // ── Topic 26: Interrupts, Deferred Work and Kernel Preemption ──
    {
DIAGRAMS["t26-exception-kinds"] = diagram("The Kind of Event Decides Where Execution Resumes", 300, () => {
    let s = note(30, 30, "ticketd runs instructions 1, 2, 3. The event happens at instruction 2.", "w");
    const rows = [["interrupt", "timer fires during 2", "resume at 3", "b"], ["fault", "2 touches a missing page", "run 2 again", "a"], ["trap", "2 is a breakpoint", "resume at 3", "p"], ["abort", "double fault", "no safe restart", "r"]];
    rows.forEach((r, i) => {
        const y = 42 + i * 50;
        s += card(30, y, 130, 38, r[0], r[3]) + card(196, y, 250, 38, r[1], "s") + arr(450, y + 19, 500, y + 19, r[3]) + card(504, y, 186, 38, r[2], r[3] === "r" ? "r" : "g");
    });
    return s;
}, "Fault repeats the instruction; trap and interrupt go on; abort cannot restart");

DIAGRAMS["t26-irq-path"] = diagram("A Disk Interrupt Finds Its Handler by Number", 270, () => {
    let s = card2(20, 30, 130, 48, "vda", "write finished", "b") + arr(152, 54, 196, 54, "a");
    s += card2(200, 30, 140, 48, "APIC", "picks a CPU", "p") + arr(342, 54, 386, 54, "a");
    s += card2(390, 30, 130, 48, "vector", "a number 32-255", "a") + arr(522, 54, 566, 54, "a");
    s += card2(570, 30, 130, 48, "IDT", "256 entries", "p") + arr(635, 80, 635, 126, "a");
    s += card2(560, 130, 140, 48, "entry code", "save state", "p") + arr(556, 154, 512, 154, "a");
    s += card2(370, 130, 138, 48, "handler", "virtio driver", "a") + arr(366, 154, 322, 154, "a");
    s += card2(190, 130, 128, 48, "EOI", "ready for next", "p") + arr(186, 154, 154, 154, "g");
    s += card2(20, 130, 130, 48, "return", "maybe switch", "g");
    return s;
}, "The CPU knows only a number; the IDT turns it into code to run");

DIAGRAMS["t26-split"] = diagram("A Split Handler Keeps Interrupts Off Only Briefly", 250, () => {
    let s = note(20, 34, "One long handler", "r");
    s += card(150, 18, 470, 30, "acknowledge + process every request + wake", "r");
    s += note(150, 66, "interrupts off the whole time: a second device must wait", "r");
    s += note(20, 108, "Split handler", "g");
    s += card(150, 92, 90, 30, "ack", "a") + card(244, 92, 376, 30, "softirq: process + wake", "g");
    s += note(150, 140, "off only here", "a") + note(244, 140, "interrupts on: others can get in", "g");
    s += seg(150, 164, 620, 164, "s") + note(150, 180, "time", "") + arr(184, 176, 260, 176, "s");
    return s;
}, "Top half: the urgent minimum. Bottom half: everything else", "g");

DIAGRAMS["t26-irq-spin"] = diagram("A Handler Waits for a Lock Its Own CPU Holds", 280, () => {
    let s = card(105, 20, 170, 30, "write() on cpu1", "b") + card(435, 20, 170, 30, "handler on cpu1", "a");
    s += arr(190, 52, 190, 64, "s") + card(105, 68, 170, 30, "1. spin_lock(q_lock)", "b");
    s += arr(277, 83, 431, 124, "a") + note(354, 84, "2. printer interrupt", "a", "middle");
    s += card2(435, 110, 170, 46, "3. spin_lock again", "loops: lock taken", "r");
    s += arr(190, 100, 190, 154, "s") + card2(105, 158, 170, 46, "paused", "under the handler", "r");
    s += card(400, 174, 240, 30, "4. neither can ever move", "r");
    return s;
}, "Turn interrupts off on this CPU before taking a lock a handler also takes", "r");

DIAGRAMS["t26-tick"] = diagram("Tickless Kernels Drop Ticks Nobody Needs", 270, () => {
    let s = note(150, 30, "idle", "") + note(342, 30, "one task", "") + note(534, 30, "two tasks", "");
    const rows = [["periodic", [1, 1, 1]], ["NO_HZ_IDLE", [0, 1, 1]], ["NO_HZ_FULL", [0, 0, 1]]];
    rows.forEach((r, i) => {
        const y = 44 + i * 52;
        s += note(20, y + 20, r[0], "w");
        if (i === 2) s += note(134, y + 49, "NO_HZ_FULL applies only to the CPUs named in nohz_full=", "a");
        for (let j = 0; j < 3; j++) {
            const x = 134 + j * 192;
            s += card(x, y, 180, 34, r[1][j] ? "|   |   |   |   |" : "no tick", r[1][j] ? "a" : "s");
        }
    });
    return s;
}, "The test machine uses NO_HZ_IDLE: each busy CPU ticks every 4 ms");

DIAGRAMS["t26-preempt"] = diagram("The Model Sets How Long a Woken Task Waits", 280, () => {
    const x = (ms) => 120 + ms * 50;
    let s = note(20, 30, "woken at 1 ms", "w");
    [0, 1, 4, 10].forEach((t) => { s += seg(x(t), 40, x(t), 196, "s", "4 4") + mid(x(t), 210, t + " ms", ""); });
    [["full", 1, "g"], ["lazy", 4, "a"], ["none", 10, "r"]].forEach((r, i) => {
        const y = 48 + i * 50;
        s += note(20, y + 20, r[0], "w");
        if (r[1] > 1) s += card(x(1), y, x(r[1]) - x(1) - 2, 32, "waits " + (r[1] - 1) + " ms", r[2]);
        else s += note(x(1) + 84, y + 20, "no wait", "g");
        s += card(x(r[1]) + 2, y, 74, 32, "runs", r[2]);
    });
    return s;
}, "Kernel-mode code only: full switches at once, lazy by the next tick, none at return");
    }

    // ── Topic 27: Booting in Depth: Firmware to PID 1 ──
    {
DIAGRAMS["t27-boot-chain"] = diagram("Five Stages, Each Loads the Next", 250, () => {
    const stages = [["firmware", "finds a loader", "s"], ["boot loader", "kernel + initramfs", "b"], ["kernel", "starts itself", "p"], ["initramfs /init", "finds the root", "a"], ["systemd", "PID 1", "g"]];
    let s = "";
    stages.forEach(([a, b, k], i) => {
        const x = 16 + i * 142;
        s += card2(x, 40, 120, 50, a, b, k);
        if (i < 4) s += arr(x + 122, 65, x + 138, 65, "a");
    });
    s += arr(620, 92, 556, 128, "g") + arr(656, 92, 660, 128, "g") + card2(500, 132, 100, 46, "ticketd", "service", "g") + card2(612, 132, 94, 46, "boxoffice", "service", "g");
    s += note(16, 150, "Each hand-over is a jump or an exec.", "w") + note(16, 170, "initramfs /init and systemd are the same PID 1.");
    return s;
}, "A stage can use only what the stages before it set up");

DIAGRAMS["t27-bios-uefi"] = diagram("BIOS Runs a Sector, UEFI Runs a File", 270, () => {
    let s = panel(16, 14, 336, 196, "BIOS", "s") + panel(368, 14, 336, 196, "UEFI", "b");
    s += card2(36, 62, 130, 52, "MBR, 512 B", "code + table", "r") + arr(168, 88, 196, 88, "a") + card2(200, 62, 132, 52, "second stage", "bigger loader", "s");
    s += arr(266, 116, 266, 140, "a") + card2(200, 144, 132, 48, "kernel", "in memory", "p");
    s += card2(388, 62, 140, 52, "ESP (FAT)", "files on disk", "b") + arr(530, 88, 552, 88, "a") + card2(556, 62, 128, 52, "BOOTX64.EFI", "or an entry", "a");
    s += arr(620, 116, 620, 140, "a") + card2(556, 144, 128, 48, "kernel", "in memory", "p");
    s += note(36, 168, "No file system known.") + note(388, 168, "Reads FAT itself.");
    return s;
}, "UEFI understands files, so no code has to hide in the first sector");

DIAGRAMS["t27-measured"] = diagram("Secure Boot Blocks, Measured Boot Records", 280, () => {
    let s = note(16, 28, "Secure Boot: check before each jump", "w");
    ["shim", "loader", "kernel"].forEach((n, i) => {
        const x = 30 + i * 230;
        s += card2(x, 40, 160, 46, n, "signature ok?", "b");
        if (i < 2) s += arr(x + 162, 63, x + 226, 63, "g");
    });
    s += note(16, 116, "Measured Boot: extend a TPM register with each hash", "w");
    ["0", "A", "B", "C"].forEach((n, i) => {
        const x = 30 + i * 180;
        s += card2(x, 150, 120, 46, i ? "PCR = " + n : "PCR = 0", i ? "old + next" : "at reset", "p");
        if (i < 3) s += arr(x + 122, 173, x + 176, 173, "p") + mid(x + 150, 142, ["shim", "loader", "kernel"][i]);
    });
    s += note(30, 216, "Change one stage and every later value differs.");
    return s;
}, "One refuses unknown code; the other leaves evidence of what ran");

DIAGRAMS["t27-root-switch"] = diagram("The initramfs Hands Over and Disappears", 270, () => {
    let s = panel(16, 14, 334, 190, "RAM: initramfs", "a") + panel(370, 14, 334, 190, "SSD: real root", "g");
    s += card2(46, 60, 270, 44, "/init (PID 1)", "load disk driver", "a") + arr(181, 106, 181, 136, "a");
    s += card2(46, 140, 270, 44, "mount the disk", "then switch the root", "p") + arr(320, 162, 396, 162, "g");
    s += card2(400, 140, 276, 44, "exec /sbin/init", "still PID 1", "g") + arr(538, 138, 538, 108, "g");
    s += card2(400, 60, 276, 44, "services start", "boxoffice, ticketd", "g");
    return s;
}, "It exists only to make the real root reachable");

DIAGRAMS["t27-unit-graph"] = diagram("Targets Are Milestones; Only Declared Order Holds", 300, () => {
    let s = card2(16, 100, 100, 48, "local-fs", "mounts", "b") + arr(118, 124, 132, 124, "a");
    s += card2(136, 100, 90, 48, "sysinit", "target", "p") + arr(228, 124, 242, 124, "a");
    s += card2(246, 100, 90, 48, "basic", "target", "p");
    s += arr(338, 112, 362, 72, "a") + arr(338, 136, 414, 182, "a");
    s += card2(366, 40, 96, 48, "ticketd", "service", "g") + arr(464, 64, 482, 64, "a") + card2(486, 40, 100, 48, "boxoffice", "service", "g");
    s += card2(418, 164, 110, 46, "ssh", "service", "g");
    s += arr(560, 90, 614, 114, "g") + arr(530, 182, 600, 140, "g");
    s += card2(604, 116, 100, 48, "multi-user", "target", "p");
    s += note(16, 232, "boxoffice is After=ticketd. ssh has no such line, so it starts beside them.");
    return s;
}, "Only the order you declare is guaranteed");

DIAGRAMS["t27-shutdown"] = diagram("Stop in Reverse, Then Cut the Power", 210, () => {
    const steps = [["boxoffice", "stops first", "a"], ["ticketd", "stops next", "a"], ["file systems", "unmounted", "b"], ["leftovers", "killed", "s"], ["reboot()", "kernel restarts", "r"]];
    let s = note(16, 30, "Start order was: ticketd, then boxoffice", "w");
    steps.forEach(([a, b, k], i) => {
        const x = 16 + i * 142;
        s += card2(x, 60, 120, 50, a, b, k);
        if (i < 4) s += arr(x + 122, 85, x + 138, 85, "a");
    });
    s += note(16, 140, "Each service: SIGTERM, then SIGKILL after the stop timeout.");
    return s;
}, "Who depends on another stops before it");
    }

    // ── Topic 28: Kernel Architectures: Monolithic, Microkernel and Beyond ──
    {
DIAGRAMS["t28-layouts"] = diagram("The Question Is Which Code Sits Above and Below the Line", 340, () => {
    let s = "";
    const col = (x, title, above, below, k) => {
        s += mid(x + 76, 26, title, "w", 12.5);
        above.forEach((t, i) => { s += card(x, 40 + i * 34, 152, 28, t, "b"); });
        s += seg(x, 148, x + 152, 148, "a", "5 4", 2);
        below.forEach((t, i) => { s += card(x, 158 + i * 28, 152, 23, t, k, 10.6); });
    };
    col(20, "Monolithic", ["boxoffice"], ["file system", "network stack", "drivers", "scheduler, memory"], "a");
    col(196, "Microkernel", ["boxoffice", "file server", "driver server"], ["IPC", "scheduler, memory"], "g");
    col(372, "Hybrid", ["boxoffice", "some drivers"], ["file system", "network stack", "drivers", "kernel core"], "a");
    s += mid(624, 26, "Unikernel", "w", 12.5);
    s += panel(548, 40, 152, 182, "ONE IMAGE", "p");
    s += card(560, 90, 128, 30, "application", "b") + card(560, 130, 128, 30, "OS libraries", "p") + card(560, 170, 128, 30, "drivers", "p");
    s += note(20, 284, "dashed line: user mode above, kernel mode below", "a");
    return s;
}, "Moving code above the line protects it, and adds messages", "a");

DIAGRAMS["t28-blast-radius"] = diagram("A Driver Bug Reaches as Far as Its Address Space", 260, () => {
    let s = panel(20, 14, 330, 180, "DRIVER IN THE KERNEL", "r");
    s += card(40, 64, 130, 32, "printer driver", "r") + card(200, 64, 130, 32, "file system", "r");
    s += card(40, 128, 130, 32, "network stack", "r") + card(200, 128, 130, 32, "scheduler", "r");
    s += mid(185, 182, "one bad write can hit any of these", "r", 11);
    s += panel(370, 14, 330, 180, "DRIVER IN A PROCESS", "g");
    s += card(390, 64, 130, 32, "printer driver", "r") + card(550, 64, 130, 32, "boxoffice", "g");
    s += card(390, 128, 130, 32, "supervisor", "p") + card(550, 128, 130, 32, "kernel", "g");
    s += arr(455, 126, 455, 100, "a") + note(463, 116, "restarts", "a");
    s += mid(535, 182, "the driver dies; the supervisor restarts it", "g", 11);
    return s;
}, "Isolation limits what a bug can break; it does not remove the bug", "r");

DIAGRAMS["t28-sel4-proof"] = diagram("A Proof Has Edges", 290, () => {
    let s = card2(120, 18, 480, 52, "Not covered", "drivers, file systems, apps, timing channels", "r");
    s += card2(120, 88, 480, 58, "Proved: seL4 C code matches its specification", "for verified configurations; security proofs on some CPUs only", "g");
    s += card2(120, 164, 480, 52, "Assumed", "hardware, assembly and boot code, caches and TLB, DMA devices", "a");
    s += note(20, 48, "above", "r") + note(20, 121, "inside", "g") + note(20, 194, "below", "a");
    return s;
}, "Ask of any verified system: which code, which hardware, which property?", "g");

DIAGRAMS["t28-verifier"] = diagram("The Kernel Checks an eBPF Program Before Running It", 250, () => {
    let s = card2(20, 60, 140, 52, "your program", "bytecode", "b");
    s += arr(164, 86, 236, 86, "a") + mid(200, 76, "load", "a");
    s += card2(240, 56, 200, 60, "verifier", "walks every path", "p");
    s += arr(444, 76, 536, 46, "g") + card2(540, 20, 160, 52, "run at a hook", "checked code", "g");
    s += arr(444, 96, 536, 130, "r") + card2(540, 106, 160, 52, "refused", "never runs", "r");
    s += note(240, 148, "registers set before use", "w") + note(240, 166, "memory access in bounds", "w") + note(240, 184, "program always finishes", "w");
    return s;
}, "Safety comes from a check at load time, not from a separate address space", "p");
    }

    // ── Topic 29: Process Creation in Depth: clone, vfork, posix_spawn and pidfd ──
    {
DIAGRAMS["t29-fork-copies"] = diagram("fork Copies the Maps, Not the Data", 320, () => {
    let s = panel(20, 14, 200, 150, "PARENT 4100", "b") + panel(500, 14, 200, 150, "CHILD", "a");
    s += card(40, 56, 160, 36, "page table", "b") + card(40, 108, 160, 36, "descriptor table", "b");
    s += card(520, 56, 160, 36, "page table (copy)", "a") + card(520, 108, 160, 36, "descriptor table (copy)", "a", 10.6);
    s += card2(280, 46, 160, 50, "frames", "shared, read-only", "g");
    s += card2(280, 108, 160, 50, "open file", "one offset", "g");
    s += arr(204, 74, 276, 70, "g") + arr(516, 74, 444, 70, "g") + arr(204, 126, 276, 132, "g") + arr(516, 126, 444, 132, "g");
    s += card2(150, 190, 420, 46, "first write to a shared page", "page fault, copy that one page only", "p");
    return s;
}, "Maps are copied at once; data is copied only when someone writes", "g");

DIAGRAMS["t29-cost-bars"] = diagram("fork Gets Slower as the Parent Grows", 230, () => {
    let s = note(40, 30, "time until fork() returns in the parent, course test machine", "w");
    s += bar(170, 50, 67, 0.06, "tiny program", "67 µs", "g");
    s += bar(170, 90, 783, 0.06, "+100 MiB", "783 µs", "a");
    s += bar(170, 130, 7096, 0.06, "+1000 MiB", "7096 µs", "r");
    return s;
}, "Ten times the memory costs roughly ten times the fork time", "a");

DIAGRAMS["t29-clone-flags"] = diagram("Flags Decide: Share or Copy", 300, () => {
    const col = [170, 350, 530];
    let s = "";
    ["fork", "vfork", "thread"].forEach((h, i) => { s += card(col[i], 16, 150, 30, h, ["b", "a", "p"][i]); });
    const rows = [
        ["memory", ["copy on write", "shared", "shared"]],
        ["descriptor table", ["copy", "copy", "shared"]],
        ["signal handlers", ["copy", "copy", "shared"]],
        ["PID", ["new", "new", "same"]],
        ["caller", ["runs on", "sleeps", "runs on"]],
    ];
    rows.forEach(([label, vals], r) => {
        const y = 54 + r * 37;
        s += note(30, y + 20, label, "w");
        vals.forEach((v, i) => { s += pill(col[i], y + 2, 150, 28, v, v === "shared" || v === "same" ? "p" : v === "sleeps" ? "r" : "s"); });
    });
    return s;
}, "vfork adds CLONE_VM and CLONE_VFORK; a thread shares almost everything", "p");

DIAGRAMS["t29-exec-keeps"] = diagram("exec Keeps the Process and Drops the Program", 280, () => {
    let s = panel(20, 14, 325, 200, "KEPT: held by the kernel", "g") + panel(375, 14, 325, 200, "GONE: lived in the program", "r");
    ["PID and parent", "open fds without close-on-exec", "working directory, limits", "ignored signals, signal mask"].forEach((t, i) => { s += card(40, 56 + i * 38, 285, 30, t, "g"); });
    ["memory: code, heap, stacks", "other threads", "caught signal handlers", "atexit handlers, POSIX timers"].forEach((t, i) => { s += card(395, 56 + i * 38, 285, 30, t, "r"); });
    return s;
}, "Same PID before and after: boxoffice's helper just becomes another program", "g");

DIAGRAMS["t29-wait-status"] = diagram("One Word Says How the Child Ended", 260, () => {
    let s = mid(300, 30, "high byte", "w") + mid(440, 30, "low byte", "w") + note(520, 30, "read with", "w");
    const rows = [
        ["exit(7)", "0x07", "0x00", "WIFEXITED", "g"],
        ["killed by SIGKILL", "0x00", "0x09", "WIFSIGNALED", "r"],
        ["stopped by SIGSTOP", "0x13", "0x7f", "WIFSTOPPED", "a"],
        ["continued", "0xff", "0xff", "WIFCONTINUED", "b"],
    ];
    rows.forEach(([what, hi, lo, m, k], i) => {
        const y = 44 + i * 40;
        s += card(40, y, 180, 32, what, "s") + card(240, y, 120, 32, hi, k) + card(380, y, 120, 32, lo, k) + note(520, y + 20, m, "w");
    });
    return s;
}, "exit(7) is 0x0700, SIGKILL is 0x0009: use the macros, not the bits", "b");

DIAGRAMS["t29-pidfd-reuse"] = diagram("A PID Can Change Owner, a pidfd Cannot", 310, () => {
    let s = card2(30, 30, 190, 50, "PID 4100", "boxoffice", "b") + arr(224, 55, 276, 55, "s") + card2(280, 30, 160, 50, "exits", "and is reaped", "s") + arr(444, 55, 496, 55, "s") + card2(500, 30, 190, 50, "PID 4100", "now nightly", "a");
    s += card2(30, 130, 190, 50, "kill(4100)", "uses the number", "s") + arr(224, 155, 496, 155, "r") + card2(500, 130, 190, 50, "hits nightly", "wrong process", "r");
    s += card2(30, 194, 190, 50, "pidfd of boxoffice", "names one process", "p") + arr(224, 219, 496, 219, "g") + card2(500, 194, 190, 50, "ESRCH", "nothing is hit", "g");
    return s;
}, "Keep a descriptor, not a number, when you must signal later", "g");
    }

    // ── Topic 30: Sessions, Terminals and Job Control ──
    {
DIAGRAMS["t30-tree"] = diagram("One Session, Several Groups, One Foreground Group", 300, () => {
    let s = panel(20, 14, 510, 222, "SESSION 3900 (Asha's login)", "p");
    s += panel(36, 56, 130, 164, "GROUP 3900", "s") + card2(46, 110, 110, 48, "bash", "PID 3900", "b");
    s += panel(182, 56, 156, 164, "GROUP 4310", "s") + card2(192, 100, 136, 44, "tail -f", "PID 4310", "s") + card2(192, 156, 136, 44, "grep F7", "PID 4311", "s");
    s += panel(354, 56, 162, 164, "GROUP 5300", "a") + card2(364, 100, 142, 44, "nightly", "PID 5300", "a") + card2(364, 156, 142, 44, "tee", "PID 5301", "a");
    s += card2(580, 100, 120, 56, "pts/0", "terminal", "b");
    s += arr(576, 128, 534, 128, "a");
    s += mid(640, 180, "foreground: 5300", "a");
    s += mid(640, 198, "Ctrl-C goes here", "a");
    return s;
}, "Keyboard signals reach every member of the foreground group and nobody else", "a");

DIAGRAMS["t30-ldisc"] = diagram("A Key Passes Through the Line Discipline", 300, () => {
    let s = card2(20, 70, 100, 54, "laptop", "keyboard", "b") + arr(124, 97, 156, 97, "a");
    s += card2(160, 70, 100, 54, "sshd", "pty master", "b") + arr(264, 97, 296, 97, "a");
    s += panel(300, 30, 180, 150, "KERNEL", "p") + card2(312, 70, 156, 54, "line discipline", "edit, echo", "p");
    s += arr(484, 97, 516, 97, "a") + card2(520, 70, 90, 54, "pts/0", "slave", "b") + arr(614, 97, 638, 97, "a");
    s += card2(642, 70, 64, 54, "bash", "read()", "g");
    s += card(312, 196, 156, 36, "foreground group", "r") + arr(390, 184, 390, 192, "r");
    s += note(478, 218, "Ctrl-C: SIGINT, byte is consumed", "r");
    s += mid(390, 154, "typed: F 8 ⌫ 7 ⏎");
    s += mid(575, 154, "read() gets F7", "g");
    return s;
}, "In canonical mode the kernel edits the line before the program sees it", "p");

DIAGRAMS["t30-shell"] = diagram("The Shell Prepares Everything Before the Program Starts", 260, () => {
    let s = mid(360, 30, 'grep F7 "$LOG" > seats.txt', "w", 12);
    s += card2(20, 52, 150, 52, "1. parse", "words, operators", "p") + arr(174, 78, 196, 78, "a");
    s += card2(200, 52, 150, 52, "2. expand", "$LOG → path", "p") + arr(354, 78, 376, 78, "a");
    s += card2(380, 52, 150, 52, "3. look up", "grep in PATH", "p") + arr(534, 78, 556, 78, "a");
    s += card2(560, 52, 140, 52, "4. fork", "child copy", "a") + arr(630, 108, 630, 140, "a");
    s += card2(560, 144, 140, 52, "5. redirect", "fd 1 → file", "a") + arr(556, 170, 534, 170, "a");
    s += card2(380, 144, 150, 52, "6. exec", "becomes grep", "g") + arr(376, 170, 354, 170, "s");
    s += card2(160, 144, 190, 52, "7. wait (parent)", "status into $?", "b");
    return s;
}, "The program inherits open descriptors: it never sees the > in the command", "g");

DIAGRAMS["t30-hangup"] = diagram("The Terminal Is Gone: Which Jobs Get SIGHUP?", 320, () => {
    let s = card2(20, 120, 110, 52, "terminal", "hangs up", "r") + arr(134, 146, 176, 146, "r");
    s += card2(180, 120, 130, 52, "bash", "gets SIGHUP", "a");
    const rows = [[24, "plain job &", "ended", "r", "bash resends"], [86, "nohup job", "runs on", "g", "signal ignored"], [148, "disowned job", "runs on", "g", "not in job table"], [210, "setsid cmd", "runs on", "g", "other session"]];
    rows.forEach(([y, name, res, k, why]) => {
        s += card2(400, y, 150, 48, name, why, "b") + card(600, y + 6, 100, 36, res, k);
        s += arr(554, y + 24, 596, y + 24, k);
    });
    s += arr(314, 138, 396, 52, "r") + arr(314, 144, 396, 110, "a");
    s += note(322, 190, "not resent", "");
    s += note(322, 234, "no link", "");
    s += seg(314, 154, 396, 168, "s", "5 4") + seg(245, 176, 396, 232, "s", "5 4");
    return s;
}, "nohup ignores the signal; disown and setsid stop it being sent", "g");

DIAGRAMS["t30-daemon"] = diagram("Fork, setsid, Fork Again", 260, () => {
    let s = card2(20, 70, 140, 56, "starter", "session 3900", "b") + arr(164, 98, 196, 98, "a");
    s += card2(200, 70, 150, 56, "child 1", "not group leader", "b") + arr(354, 98, 386, 98, "a");
    s += card2(390, 70, 150, 56, "setsid()", "leads new session", "p") + arr(544, 98, 576, 98, "a");
    s += card2(580, 70, 120, 56, "child 2", "the daemon", "g");
    s += mid(180, 56, "fork", "a");
    s += mid(560, 56, "fork", "a");
    s += mid(465, 152, "then child 1 exits", "r");
    s += mid(640, 152, "not a leader:", "g");
    s += mid(640, 168, "no terminal, ever", "g");
    return s;
}, "Only a session leader can acquire a controlling terminal", "p");
    }

    // ── Topic 31: Credentials, setuid and Resource Limits ──
    {
DIAGRAMS["t31-four-ids"] = diagram("One Process, Four User IDs and a Group List", 270, () => {
    let s = card2(20, 70, 150, 56, "asha's shell", "all IDs 1002", "b") + arr(174, 98, 236, 98, "a");
    s += mid(205, 86, "exec", "a");
    s += panel(240, 20, 460, 190, "helper owned by lantern (mode 4755)", "p");
    s += card2(260, 62, 200, 50, "real = 1002", "who started it", "b");
    s += card2(480, 62, 200, 50, "effective = 1001", "permission checks", "a");
    s += card2(260, 122, 200, 50, "saved = 1001", "the way back", "p");
    s += card2(480, 122, 200, 50, "file system = 1001", "follows effective", "a");
    s += mid(470, 194, "supplementary groups: unchanged by exec", "");
    return s;
}, "Real says who you are; effective says what you may do now", "g");

DIAGRAMS["t31-exec-setuid"] = diagram("exec of a set-user-ID File Changes the Effective ID", 260, () => {
    let s = panel(20, 20, 200, 160, "before exec", "b");
    s += card(40, 66, 160, 30, "real 1002", "b") + card(40, 104, 160, 30, "effective 1002", "b") + card(40, 142, 160, 30, "saved 1002", "b");
    s += card2(270, 74, 180, 56, "-rwsr-xr-x", "owner: lantern 1001", "p");
    s += arr(224, 102, 264, 102, "a") + arr(454, 102, 494, 102, "a");
    s += mid(360, 150, "ignored if nosuid, traced", "") + mid(360, 165, "or no_new_privs", "");
    s += panel(500, 20, 200, 160, "after exec", "g");
    s += card(520, 66, 160, 30, "real 1002", "b") + card(520, 104, 160, 30, "effective 1001", "a") + card(520, 142, 160, 30, "saved 1001", "a");
    return s;
}, "The file's owner becomes the effective and saved ID; the real ID stays", "b");

DIAGRAMS["t31-caller-controls"] = diagram("The Caller Sets the Stage for a set-user-ID Program", 290, () => {
    let s = panel(20, 16, 250, 216, "chosen by bruno (1003)", "r");
    ["PATH and variables", "arguments", "open descriptors", "working directory, umask", "limits and signals"].forEach((t, i) => {
        s += card(36, 56 + i * 34, 218, 27, t, "s");
    });
    s += arr(276, 130, 392, 130, "r") + mid(334, 118, "inherited", "");
    s += card2(398, 100, 300, 60, "set-user-ID program", "runs as another user", "a");
    s += card2(398, 176, 300, 52, "defend inside the program", "own PATH, checked input, drop early", "g");
    return s;
}, "Trust nothing the caller could have chosen", "r");

DIAGRAMS["t31-nnp"] = diagram("no_new_privs Makes the set-user-ID Bit Do Nothing", 250, () => {
    let s = "";
    [["flag off", 30, "effective becomes 1001", "a"], ["NoNewPrivs = 1", 116, "effective stays 1002", "g"]].forEach(([name, y, res, k]) => {
        s += card2(20, y, 160, 52, "asha (1002)", name, k === "g" ? "p" : "b");
        s += arr(184, y + 26, 262, y + 26, "a") + mid(223, y + 16, "exec", "a");
        s += card2(266, y, 190, 52, "id, mode 4755", "owner 1001", "p");
        s += arr(460, y + 26, 522, y + 26, k);
        s += card(526, y, 174, 52, res, k);
    });
    return s;
}, "One-way flag: inherited by every child, kept across every exec", "g");

DIAGRAMS["t31-soft-hard"] = diagram("The Soft Limit Moves Under the Hard Limit", 240, () => {
    let s = seg(60, 110, 660, 110, "s", "", 3);
    s += seg(60, 96, 60, 124, "s") + mid(60, 142, "0", "");
    s += seg(240, 90, 240, 130, "a", "", 3) + mid(240, 74, "soft 1,024", "a") + mid(240, 148, "enforced", "a");
    s += seg(600, 90, 600, 130, "r", "", 3) + mid(600, 74, "hard 524,288", "r") + mid(600, 148, "ceiling", "r");
    s += arr(250, 100, 590, 100, "g") + mid(420, 90, "process may raise soft up to here", "g");
    s += arr(590, 164, 430, 164, "a") + mid(510, 180, "may lower hard, no way back", "a");
    s += mid(330, 44, "not to scale", "");
    return s;
}, "Raising the hard limit needs CAP_SYS_RESOURCE", "a");

DIAGRAMS["t31-limit-errors"] = diagram("Each Limit Fails in Its Own Way", 300, () => {
    let s = panel(20, 16, 330, 228, "the call returns an error", "b");
    [["NOFILE", "open: EMFILE"], ["NPROC", "fork: EAGAIN"], ["AS, DATA", "mmap: ENOMEM"], ["MEMLOCK", "mlock: ENOMEM"]].forEach(([a, b], i) => {
        s += card(34, 58 + i * 44, 110, 34, a, "p") + arr(148, 75 + i * 44, 178, 75 + i * 44, "a") + card(182, 58 + i * 44, 154, 34, b, "b");
    });
    s += panel(370, 16, 330, 228, "a signal arrives", "r");
    [["CPU soft", "SIGXCPU: 152"], ["CPU hard", "SIGKILL: 137"], ["FSIZE", "SIGXFSZ: 153"], ["STACK", "SIGSEGV: 139"]].forEach(([a, b], i) => {
        s += card(384, 58 + i * 44, 110, 34, a, "p") + arr(498, 75 + i * 44, 528, 75 + i * 44, "r") + card(532, 58 + i * 44, 154, 34, b, "r");
    });
    return s;
}, "An error code can be handled; a default signal ends the process", "r");

DIAGRAMS["t31-nproc-vs-tasks"] = diagram("A User Limit Spreads the Damage, a Service Limit Contains It", 280, () => {
    let s = panel(20, 16, 330, 208, "ulimit -u on user lantern", "r");
    s += card2(40, 62, 130, 56, "ticketd", "runaway", "r") + card2(200, 62, 130, 56, "boxoffice", "fork fails", "r");
    s += card(40, 150, 290, 36, "one shared count, full", "r");
    s += arr(105, 122, 140, 146, "r") + arr(265, 122, 230, 146, "r");
    s += panel(370, 16, 330, 208, "TasksMax per unit", "g");
    s += card2(390, 62, 130, 56, "ticketd", "runaway", "r") + card2(550, 62, 130, 56, "boxoffice", "keeps selling", "g");
    s += card(390, 150, 130, 36, "full", "r") + card(550, 150, 130, 36, "has room", "g");
    s += arr(455, 122, 455, 146, "r") + arr(615, 122, 615, 146, "g");
    return s;
}, "RLIMIT_NPROC counts a user; the pids controller counts a group", "g");
    }

    // ── Topic 32: Programs on Disk: ELF, Linking and Loading ──
    {
DIAGRAMS["t32-pipeline"] = diagram("The Linker Joins a Name to Its Code", 260, () => {
    let s = card2(16, 34, 120, 46, "ticket.c", "calls fare()", "b") + card2(16, 130, 120, 46, "fare.c", "defines fare", "b");
    s += arr(138, 57, 222, 57, "p") + arr(138, 153, 222, 153, "p");
    s += mid(180, 47, "gcc -c") + mid(180, 143, "gcc -c");
    s += card2(226, 34, 150, 46, "ticket.o", "U fare (no address)", "a") + card2(226, 130, 150, 46, "fare.o", "T fare (code here)", "a");
    s += arr(378, 62, 448, 98, "a") + arr(378, 150, 448, 114, "a");
    s += card2(452, 82, 92, 46, "linker", "patches", "p") + arr(546, 105, 580, 105, "g");
    s += card2(584, 82, 120, 46, "ticket", "call → fare", "g");
    return s + mid(360, 204, "printf is still unnamed here: the loader finds it at start-up", "w", 10.6);
}, "Every U must meet a definition: at link time or at load time", "g");

DIAGRAMS["t32-two-views"] = diagram("Sections Are for the Linker, Segments for the Loader", 300, () => {
    const rows = [["LOAD  R", ".interp  .dynsym  .rela.*", "b"], ["LOAD  R E", ".init  .plt  .text  .fini", "p"], ["LOAD  R", ".rodata  .eh_frame", "b"], ["LOAD  RW", ".dynamic  .got  .data  .bss", "a"]];
    let s = note(190, 30, "sections of /bin/ls", "w") + note(20, 30, "segment (flags)", "w") + note(520, 30, "in memory", "w");
    rows.forEach(([seg_, secs, k], i) => {
        const y = 42 + i * 52;
        s += card(20, y, 130, 38, seg_, k) + card(190, y, 280, 38, secs, "s");
        s += arr(472, y + 19, 516, y + 19, k) + card(520, y, 180, 38, ["read only", "read, execute", "read only", "read, write"][i], k);
    });
    return s;
}, "The kernel reads program headers only; a file can run without a section table", "b");

DIAGRAMS["t32-search-order"] = diagram("First Match Wins in the Library Search", 300, () => {
    const steps = [["1  DT_RPATH", "only if no RUNPATH", "s"], ["2  LD_LIBRARY_PATH", "not in secure mode", "a"], ["3  DT_RUNPATH", "direct needs only", "p"]];
    let s = mid(360, 30, "ticket needs libfare.so.1", "w", 11.5);
    steps.forEach(([a, b, k], i) => { s += card2(20 + i * 240, 48, 200, 52, a, b, k); });
    s += arr(222, 74, 256, 74, "a") + arr(462, 74, 496, 74, "a");
    s += curve("M600 102 L600 128 L140 128 L140 150", "a");
    s += card2(40, 154, 200, 52, "4  ld.so.cache", "built by ldconfig", "b") + arr(242, 180, 296, 180, "a");
    s += card2(300, 154, 200, 52, "5  /lib, /usr/lib", "default folders", "b") + arr(502, 180, 556, 180, "r");
    s += card2(560, 154, 140, 52, "not found", "exit 127", "r");
    return s + mid(360, 232, "a name containing / skips the whole search", "", 10.4);
}, "To know which copy loaded, ask with LD_DEBUG=libs", "a");

DIAGRAMS["t32-plt-got"] = diagram("The First Call Fills the Slot", 270, () => {
    let s = card2(16, 60, 120, 48, "call fare", "your code", "b") + arr(138, 84, 186, 84, "a");
    s += card2(190, 60, 130, 48, "PLT stub", "jump via slot", "p") + arr(322, 84, 370, 84, "a");
    s += card2(374, 60, 140, 48, "GOT slot", "holds a pointer", "a");
    s += arr(516, 74, 576, 46, "r", "5 4") + arr(516, 94, 576, 130, "g");
    s += card2(580, 24, 124, 46, "ld.so", "first call only", "r") + card2(580, 110, 124, 46, "fare()", "later calls", "g");
    s += curve("M580 40 L444 40 L444 56", "r", "5 4") + note(452, 32, "writes address", "r");
    return s + mid(360, 190, "BIND_NOW + RELRO: slots filled before main, then read-only (full RELRO)", "w", 10.6);
}, "Code stays shared and unpatched; only the pointer table differs per process", "g");

DIAGRAMS["t32-pie"] = diagram("Only a PIE Moves Its Own Code", 250, () => {
    let s = panel(16, 16, 336, 164, "-no-pie  (ET_EXEC)", "s") + panel(368, 16, 336, 164, "PIE  (ET_DYN)", "g");
    s += note(34, 74, "run 1", "w") + card(96, 56, 220, 34, "main at address A", "b");
    s += note(34, 130, "run 2", "w") + card(96, 112, 220, 34, "main at address A", "b");
    s += note(386, 74, "run 1", "w") + card(448, 56, 220, 34, "main at address B", "a");
    s += note(386, 130, "run 2", "w") + card(448, 112, 220, 34, "main at address C", "a");
    return s + mid(184, 166, "predictable", "r") + mid(536, 166, "different each run", "g");
}, "ASLR can only move what was built to be moved", "g");

DIAGRAMS["t32-address-space"] = diagram("What a New Process Image Holds", 330, () => {
    const rows = [["stack", "argc, argv, envp, auxv, strings", "a"], ["vDSO", "clock calls, no mode switch", "p"], ["ld.so + libraries", "libc.so.6 and others, mapped", "b"], ["heap", "grows as the program asks", "s"], ["boxoffice: node", "PT_LOAD: code, data, bss", "g"]];
    let s = note(20, 30, "high addresses", "") + note(20, 268, "low addresses", "");
    rows.forEach(([a, b, k], i) => {
        const y = 24 + i * 50;
        s += card(150, y, 180, 40, a, k) + card(344, y, 280, 40, b, "s");
    });
    return s;
}, "execve builds all of this; pages are read only when first touched", "b");
    }

    // ── Topic 33: Threading Models: Kernel Threads, Green Threads and Runtimes ──
    {
DIAGRAMS["t33-three-models"] = diagram("Who Does the Kernel See?", 290, () => {
    let s = "";
    const cols = [[20, "1:1 (NPTL)", 4, "4 kernel threads", "all visible"], [255, "N:1 (green)", 1, "1 kernel thread", "one core only"], [490, "M:N (Go)", 2, "2 kernel threads", "carriers only"]];
    cols.forEach(([x, title, k, a, b]) => {
        s += panel(x, 14, 210, 215, title, "b");
        for (let i = 0; i < 4; i++) s += pill(x + 8 + i * 50, 58, 44, 26, "T" + (i + 1), "a");
        const w = 44;
        for (let i = 0; i < 4; i++) {
            const tx = x + 30 + i * 50;
            const kx = k === 4 ? tx : k === 1 ? x + 105 : x + 55 + Math.floor(i / 2) * 100;
            s += seg(tx, 86, kx, 136, "s");
        }
        for (let j = 0; j < k; j++) {
            const kx = k === 4 ? x + 30 + j * 50 : k === 1 ? x + 105 : x + 55 + j * 100;
            s += card(kx - w / 2, 138, w, 30, "K" + (j + 1), "p");
        }
        s += mid(x + 105, 192, a, "w") + mid(x + 105, 212, b);
    });
    return s;
}, "The kernel schedules K boxes only. T tasks above them are the program's business");

DIAGRAMS["t33-tgid"] = diagram("One Process ID, Many Thread IDs", 270, () => {
    let s = panel(20, 14, 680, 194, "boxoffice: getpid() returns 4100 in every thread", "b");
    const t = [["event loop", "TID 4100", "a"], ["pool thread", "TID 4101", "p"], ["pool thread", "TID 4102", "p"], ["pool thread", "TID 4103", "p"], ["pool thread", "TID 4104", "p"]];
    t.forEach(([a, b, k], i) => { s += card2(36 + i * 132, 62, 120, 48, b, a, k) + arr(96 + i * 132, 112, 96 + i * 132, 146, "s"); });
    s += card(36, 150, 648, 40, "shared: memory, open files, working directory, signal handlers", "g");
    return s;
}, "Same TGID, different TID. TIDs here are illustrative; a real Node has more threads", "b");

DIAGRAMS["t33-stacks"] = diagram("Every Thread Gets Its Own Stack in One Address Space", 300, () => {
    let s = panel(20, 14, 680, 224, "one process: high addresses at the top", "b");
    s += card2(40, 56, 300, 40, "main thread stack", "grows on demand", "a");
    s += card(40, 118, 300, 34, "thread 1 stack: 8 MiB", "p") + card(40, 154, 300, 20, "guard 4 KiB: no access", "r", 10.4);
    s += card(40, 180, 300, 30, "thread 2 stack: 8 MiB", "p") + card(40, 212, 300, 20, "guard 4 KiB: no access", "r", 10.4);
    s += card2(390, 76, 290, 46, "heap and mmap areas", "shared by all threads", "g");
    s += card2(390, 152, 290, 46, "globals and code", "shared by all threads", "g");
    return s;
}, "Stacks are separate by convention; a guard page only catches running off the end");

DIAGRAMS["t33-cancel"] = diagram("A Cancelled Thread Keeps Its Lock Unless a Handler Frees It", 290, () => {
    let s = card2(20, 40, 150, 50, "holds seatLock", "thread running", "a") + arr(172, 65, 208, 65, "a");
    s += card2(212, 40, 150, 50, "cancel queued", "not yet acted on", "s") + arr(364, 65, 400, 65, "a");
    s += card2(404, 40, 150, 50, "sleep()", "cancellation point", "p");
    s += arr(450, 92, 260, 146, "r") + arr(508, 92, 560, 146, "g");
    s += card2(110, 150, 260, 54, "no handler: thread ends", "seatLock stays locked", "r");
    s += card2(430, 150, 260, 54, "cleanup handler runs", "seatLock unlocked, then ends", "g");
    s += mid(360, 226, "Handlers run last-registered first.");
    return s;
}, "Better still: ask the thread to stop, so it leaves at a safe place", "r");

DIAGRAMS["t33-cooperative"] = diagram("Cooperative Tasks Switch Only Where They Say So", 270, () => {
    let s = note(20, 36, "with yields: one thread, three tasks", "w");
    [["A1", "a"], ["B1", "p"], ["C1", "g"], ["A2", "a"], ["C2", "g"], ["A3", "a"]].forEach(([l, k], i) => { s += card(20 + i * 112, 48, 104, 34, l + " then yield", k, 10.8); });
    s += note(20, 126, "task A never yields: B and C get nothing", "r");
    s += card(20, 138, 440, 34, "A runs and runs ...", "a") + card(470, 138, 110, 34, "B waits", "s") + card(590, 138, 110, 34, "C waits", "s");
    s += arr(20, 196, 690, 196, "s") + note(690, 212, "time", "", "end");
    return s;
}, "A preemptive kernel thread would be interrupted by the timer; a coroutine is not");

DIAGRAMS["t33-gmp"] = diagram("Go Needs a P to Run a Goroutine", 320, () => {
    let s = "";
    [[20, "P0", "M0", "G1", ["G3", "G5"]], [260, "P1", "M2", "G4", ["G6"]]].forEach(([x, p, m, run, q]) => {
        s += panel(x, 14, 220, 200, p + " run queue", "b");
        q.forEach((g, i) => { s += card(x + 20 + i * 92, 58, 80, 28, g, "b"); });
        s += card(x + 20, 108, 80, 32, run + " runs", "a") + arr(x + 60, 142, x + 60, 166, "a");
        s += card(x + 20, 170, 180, 30, m + " (kernel thread)", "p");
    });
    s += panel(500, 14, 200, 200, "in a system call", "r");
    s += card(520, 70, 160, 34, "G2 reading a file", "r") + arr(600, 106, 600, 166, "r");
    s += card(520, 170, 160, 30, "M1, without a P", "p");
    s += card(160, 232, 400, 30, "kernel: schedules M0, M1, M2 on the CPUs", "s");
    return s;
}, "M1 gave its P away (here to M2), so the queued goroutines keep running");

DIAGRAMS["t33-sizing"] = diagram("More Threads Stop Helping at the Core Count", 280, () => {
    let s = note(20, 34, "seconds for the same CPU work on 4 cores (measured)", "w");
    [["1 thread", 1.23, "1.23 s", "r"], ["2 threads", 0.68, "0.68 s", "a"], ["4 threads", 0.63, "0.61-0.66 s", "g"], ["8 threads", 0.68, "0.64-0.72 s", "s"], ["16 threads", 0.645, "0.63-0.66 s", "s"]].forEach(([l, v, t, k], i) => {
        s += bar(130, 50 + i * 34, v, 360, l, t, k);
    });
    return s;
}, "CPU-bound pool: about one thread per core");
    }

    // ── Topic 34: How Locks Are Built: Atomics, Spinlocks and Futexes ──
    {
DIAGRAMS["t34-flag-window"] = diagram("A Plain Flag Lets Both Threads In", 270, () => {
    let s = lanes([[110, "Mira's thread", "b"], [360, "flag in memory", "s"], [610, "Dev's thread", "a"]], 10, 205, 140);
    s += msg(360, 110, 66, "read 0", "b");
    s += msg(360, 610, 96, "read 0", "a");
    s += msg(110, 360, 126, "write 1", "b");
    s += msg(610, 360, 156, "write 1", "a");
    s += pill(40, 172, 140, 24, "inside F7", "r") + pill(540, 172, 140, 24, "inside F7", "r");
    s += mid(235, 188, "time runs down", "");
    return s;
}, "The gap between read and write is the whole bug.", "r");

DIAGRAMS["t34-cas"] = diagram("Compare-and-Swap Lets Exactly One Thread Win", 256, () => {
    let s = card2(30, 30, 190, 54, "CPU0 (Mira)", "CAS(word, 0, 1)", "b");
    s += card2(30, 130, 190, 54, "CPU1 (Dev)", "CAS(word, 0, 1)", "a");
    s += card2(285, 78, 150, 58, "lock word", "0, then 1", "p");
    s += arr(224, 58, 281, 96, "b") + arr(224, 156, 281, 118, "a");
    s += card2(500, 30, 190, 54, "returns 0", "Mira holds the lock", "g");
    s += card2(500, 130, 190, 54, "returns 1", "Dev must wait", "r");
    s += arr(439, 96, 496, 62, "g") + arr(439, 118, 496, 152, "r");
    s += mid(360, 56, "one at a time", "");
    return s;
}, "The hardware orders the two instructions; only the first sees 0.", "g");

DIAGRAMS["t34-queues"] = diagram("Ticket Lock or Queued Lock: Where Waiters Look", 270, () => {
    let s = panel(20, 14, 325, 195, "TICKET LOCK", "a") + panel(375, 14, 325, 195, "QUEUED LOCK", "g");
    s += card2(120, 52, 125, 48, "now serving", "7", "a");
    ["holds 7", "waits 8", "waits 9"].forEach((t, i) => { s += card(40 + i * 100, 150, 84, 34, t, i ? "b" : "g"); });
    s += arr(82, 146, 150, 104, "a") + arr(182, 146, 182, 104, "a") + arr(282, 146, 214, 104, "a");
    ["holder", "waiter 1", "waiter 2"].forEach((t, i) => {
        s += card(390 + i * 103, 62, 88, 36, t, i ? "b" : "g");
        if (i) s += card2(390 + i * 103, 140, 88, 48, i > 1 ? "own flag" : "lock word", "spins here", i > 1 ? "p" : "a") + arr(434 + i * 103, 102, 434 + i * 103, 136, "g");
        if (i < 2) s += arr(480 + i * 103, 80, 491 + i * 103, 80, "s");
    });
    return s;
}, "A ticket lock has every waiter on one word; a queued lock only the front ones.", "g");

DIAGRAMS["t34-store-buffer"] = diagram("The Store Buffer Breaks Peterson's Lock", 290, () => {
    let s = card2(40, 20, 240, 50, "CPU0 (thread 0)", "1. write flag0 = 1", "b") + card2(440, 20, 240, 50, "CPU1 (thread 1)", "1. write flag1 = 1", "a");
    s += card2(60, 100, 200, 44, "store buffer", "flag0 = 1 (waiting)", "p") + card2(460, 100, 200, 44, "store buffer", "flag1 = 1 (waiting)", "p");
    s += arr(160, 73, 160, 96, "b") + arr(560, 73, 560, 96, "a");
    s += card2(250, 176, 220, 52, "shared memory", "flag0 = 0, flag1 = 0", "s");
    s += arr(246, 202, 130, 202, "r") + arr(474, 202, 590, 202, "r");
    s += mid(130, 190, "2. read flag1: 0", "w") + mid(590, 190, "2. read flag0: 0", "w");
    s += mid(360, 122, "not yet visible", "");
    return s;
}, "Each read overtakes its own write, so both threads enter.", "r");

DIAGRAMS["t34-futex-check"] = diagram("The Kernel Re-checks the Word Before It Sleeps", 290, () => {
    let s = lanes([[140, "waiter (Dev)", "a"], [360, "kernel", "p"], [580, "holder (Mira)", "b"]], 10, 235, 140);
    s += mid(140, 66, "CAS fails, sets word to 2", "w");
    s += mid(580, 98, "unlock: word = 0", "w");
    s += msg(580, 360, 118, "FUTEX_WAKE, nobody", "b");
    s += msg(140, 360, 150, "FUTEX_WAIT(word, 2)", "a");
    s += pill(285, 164, 150, 26, "word is 0, not 2", "r");
    s += msg(360, 140, 214, "EAGAIN, no sleep", "g");
    return s;
}, "Without the value check, Dev would sleep after the only wake-up.", "g");

DIAGRAMS["t34-states"] = diagram("Three States Tell Unlock Whether to Wake", 270, () => {
    let s = card2(30, 80, 150, 60, "0", "free", "g") + card2(285, 80, 150, 60, "1", "locked", "b") + card2(540, 80, 150, 60, "2", "locked + waiters", "a");
    s += arr(184, 98, 281, 98, "b") + arr(281, 122, 184, 122, "g");
    s += mid(232, 90, "lock: CAS", "w") + mid(232, 138, "unlock", "w");
    s += arr(439, 110, 536, 110, "a") + mid(487, 100, "2nd thread", "w");
    s += curve("M615 76 C560 10 170 10 108 76", "r");
    s += mid(360, 48, "unlock of 2: set 0 and wake one", "w");
    s += mid(360, 180, "Unlock calls the kernel only when the word was 2.", "") + mid(360, 198, "A woken thread takes the free lock as 2, not 1.", "");
    return s;
}, "State 1 to 0 stays in user space.", "b");

DIAGRAMS["t34-convoy"] = diagram("A Convoy Forms Behind One Slow Hold", 260, () => {
    let s = note(30, 34, "Time, left to right", "");
    s += note(30, 66, "T1", "w") + card(70, 50, 270, 26, "holds the lock, stuck in fsync", "r");
    const rows = [["T2", 120], ["T3", 160], ["T4", 200]];
    rows.forEach(([n, x], i) => {
        const y = 90 + i * 36;
        s += note(30, y + 16, n, "w") + card(x, y, 340 - x, 26, "asleep", "s") + card(344 + i * 114, y, 110, 26, "wake, work", "a");
    });
    return s;
}, "After the slow hold, each pass still waits for a sleeper to wake.", "a");

DIAGRAMS["t34-herd"] = diagram("Wake One, Not Everyone", 250, () => {
    let s = note(20, 28, "4 sleepers, one lock. Wake-ups until all four have had it:", "w");
    s += note(20, 58, "wake all at each unlock: 4 + 3 + 2 + 1", "") + bar(330, 70, 10, 30, "wake all", "10", "r");
    s += note(20, 130, "wake one at each unlock: 1 + 1 + 1 + 1", "") + bar(330, 142, 4, 30, "wake one", "4", "g");
    return s;
}, "Six of the ten wake-ups only find the lock taken and sleep again.", "r");
    }

    // ── Topic 35: Memory Ordering, False Sharing and Lock-Free Code ──
    {
DIAGRAMS["t35-store-buffer"] = diagram("A Store Waits in the Buffer While the Next Load Runs", 300, () => {
    let s = panel(30, 14, 300, 108, "CORE 0: MIRA'S THREAD", "b") + panel(390, 14, 300, 108, "CORE 1: DEV'S THREAD", "b");
    s += card2(46, 56, 130, 48, "x = 1", "store buffer", "a") + card2(184, 56, 130, 48, "read y → 0", "load runs now", "r");
    s += card2(406, 56, 130, 48, "y = 1", "store buffer", "a") + card2(544, 56, 130, 48, "read x → 0", "load runs now", "r");
    s += card2(200, 180, 320, 48, "x = 0, y = 0", "shared memory, not yet updated", "s");
    s += arr(111, 108, 250, 176, "a", "5 4") + arr(609, 108, 470, 176, "a", "5 4");
    s += mid(120, 160, "leaves later", "a") + mid(600, 160, "leaves later", "a");
    return s;
}, "Both threads wrote a flag, yet both read 0: allowed on x86 and on ARM", "r");

DIAGRAMS["t35-orders"] = diagram("x86 Swaps One Pair, ARM May Swap All Four", 290, () => {
    let s = note(40, 30, "Earlier access, then later access", "w") + mid(390, 30, "x86-64 (TSO)", "w") + mid(580, 30, "ARM and POWER", "w");
    const rows = [["load, then load", "kept"], ["load, then store", "kept"], ["store, then store", "kept"], ["store, then load", "may swap"]];
    rows.forEach(([name, x86], i) => {
        const y = 44 + i * 46;
        s += card(30, y, 240, 36, name, "b");
        s += card(310, y, 160, 36, x86, x86 === "kept" ? "g" : "r");
        s += card(500, y, 160, 36, "may swap", "r");
    });
    return s;
}, "Code that is correct on x86 can still fail on ARM", "a");

DIAGRAMS["t35-publish"] = diagram("Release and Acquire Hand Over the Data", 290, () => {
    let s = pill(80, 18, 180, 26, "boxoffice (writer)", "b") + pill(460, 18, 180, 26, "ticketd (reader)", "p");
    s += card(80, 56, 180, 30, "booking = 417", "b") + card(80, 94, 180, 30, "seat = F7", "b");
    s += card(80, 140, 180, 34, "release: ready = 1", "a");
    s += card(460, 140, 180, 34, "acquire: ready is 1", "a");
    s += card(460, 190, 180, 34, "reads 417 and F7", "g");
    s += arr(264, 157, 456, 157, "a") + mid(360, 146, "pairs with", "a");
    return s;
}, "Writes before the release are visible after the acquire that reads it", "g");

DIAGRAMS["t35-false-sharing"] = diagram("Separate Counters in One Line Still Fight", 300, () => {
    let s = note(30, 30, "Packed: 4 counters, 16 bytes, one 64-byte line", "w");
    s += box(30, 40, 660, 52, "r");
    ["cpu0", "cpu1", "cpu2", "cpu3"].forEach((c, i) => { s += card(40 + i * 82, 50, 74, 32, c, "a"); });
    s += mid(530, 70, "48 bytes unused", "");
    s += note(30, 124, "Padded: each counter starts its own line (256 bytes)", "w");
    ["cpu0", "cpu1", "cpu2", "cpu3"].forEach((c, i) => {
        const x = 30 + i * 168;
        s += box(x, 134, 156, 52, "g") + card(x + 10, 144, 74, 32, c, "a") + mid(x + 120, 164, "line " + i, "g");
    });
    s += mid(360, 224, "Captured JavaScript run: 1288 ms packed, 92 ms at 128 bytes apart", "w");
    return s;
}, "The cores trade whole lines, so keep hot writers on different lines", "g");

DIAGRAMS["t35-progress"] = diagram("Each Level Promises Progress to More Threads", 290, () => {
    const rows = [["blocking (mutex)", "a paused holder can stop everyone", "r"], ["obstruction-free", "a thread running alone finishes", "a"],
        ["lock-free", "some thread always makes progress", "b"], ["wait-free", "every thread finishes in bounded steps", "g"]];
    let s = "";
    rows.forEach(([name, what, k], i) => {
        const y = 182 - i * 54;
        s += card(30 + i * 40, y, 190, 40, name, k) + note(240 + i * 40, y + 25, what, "w");
    });
    s += arr(664, 208, 664, 36, "g") + note(678, 30, "stronger", "g", "end");
    return s;
}, "Lock-free is a promise about progress, not about speed", "b");

DIAGRAMS["t35-aba"] = diagram("The Head Is A Again, but the List Under It Changed", 310, () => {
    const row = (y, title, names, keys) => {
        let s = note(30, y + 23, title, "w");
        names.forEach((n, i) => {
            const x = 280 + i * 130;
            s += card(x, y, 80, 36, n, keys[i]);
            if (i < names.length - 1) s += arr(x + 84, y + 18, x + 126, y + 18, "s");
        });
        return s;
    };
    let s = row(24, "1. Worker 1 reads head = A, next = B", ["A", "B", "C"], ["a", "b", "b"]);
    s += row(96, "2. Worker 2 pops A, B, pushes A", ["A", "C"], ["a", "b"]);
    s += card(540, 96, 150, 36, "B: in use", "p");
    s += row(168, "3. Worker 1: CAS(head, A, B) works", ["B", "C"], ["r", "b"]);
    s += note(540, 191, "B is still in use", "r");
    return s;
}, "A CAS compares the value, not what happened in between", "r");

DIAGRAMS["t35-choose"] = diagram("Pick the Weakest Tool That Is Still Correct", 300, () => {
    let s = card(230, 16, 260, 38, "Does one word hold it all?", "p");
    s += card(60, 100, 220, 38, "Is there a rule to keep?", "p") + card(460, 100, 210, 38, "mutex", "g");
    s += arr(300, 56, 190, 96, "a") + note(214, 74, "yes", "a") + arr(420, 56, 540, 96, "a") + note(494, 74, "no", "a");
    s += card(30, 190, 130, 38, "one atomic", "g") + card(200, 190, 130, 38, "CAS loop", "g");
    s += arr(130, 140, 96, 186, "a") + note(84, 164, "no", "a") + arr(210, 140, 262, 186, "a") + note(246, 164, "yes", "a");
    s += card2(440, 184, 250, 50, "Measured: lock is the limit?", "shard, or use a tested library", "b");
    s += arr(565, 140, 565, 180, "s", "5 4");
    return s;
}, "Count: atomic. Limit: CAS. F7 and F8 together: mutex.", "g");
    }

    // ── Topic 36: Reader–Writer Locks, Seqlocks and RCU ──
    {
DIAGRAMS["t36-three-ways"] = diagram("Who Waits When a Writer Arrives", 268, () => {
    let s = "";
    const col = (x, title, k, a, b, c) => panel(x, 16, 218, 190, title, k) + card2(x + 14, 58, 190, 40, "readers", a, "b") + card2(x + 14, 106, 190, 40, "writer", b, "a") + pill(x + 14, 160, 190, 28, c, k);
    s += col(14, "RWLOCK", "p", "share the lock", "waits for readers", "both sides lock");
    s += col(251, "SEQLOCK", "a", "read again if changed", "never waits for readers", "readers redo work");
    s += col(488, "RCU", "g", "keep the old copy", "swaps, frees later", "costs memory");
    return s;
}, "Pick who pays: the lock, the reader's retry, or the writer's copy and wait", "g");

DIAGRAMS["t36-writer-starvation"] = diagram("Overlapping Readers Can Starve a Writer", 282, () => {
    const X = (t) => 120 + t * 90;
    let s = "";
    [["R1", 0], ["R2", 1], ["R3", 2], ["R4", 3]].forEach(([n, at], i) => {
        const y = 22 + i * 36;
        s += note(30, y + 17, n, "w") + card(X(at), y, 176, 26, "holds read lock", "b", 10.6);
    });
    s += note(30, 189, "writer", "w") + card(X(0.5), 172, X(5) - X(0.5), 26, "waits: the reader count never reaches 0", "r", 10.8);
    s += seg(120, 210, 690, 210, "s") + mid(X(0), 224, "0 ms") + mid(X(2), 224, "2 ms") + mid(X(4), 224, "4 ms") + mid(X(5) + 80, 224, "time →");
    return s;
}, "With readers first, each new reader extends the wait, with no upper limit", "r");

DIAGRAMS["t36-cache-line"] = diagram("Every Reader Writes the Same Counter", 280, () => {
    let s = "";
    [0, 1, 2, 3].forEach((i) => {
        const x = 30 + i * 172;
        s += card2(x, 22, 144, 46, `cpu${i}`, "rdlock, unlock", "b");
        s += arr(x + 72, 72, 290 + i * 46, 138, "a");
    });
    s += card2(240, 142, 240, 48, "one 64-byte cache line", "holds the reader count", "a");
    s += mid(360, 212, "each write needs the only copy, so the line moves between cores", "w");
    return s;
}, "Readers that only read the data still write the lock", "a");

DIAGRAMS["t36-seq-timeline"] = diagram("A Seqlock Reader Retries When the Counter Moved", 290, () => {
    let s = lanes([[160, "writer", "a"], [380, "counter", "p"], [600, "reader", "b"]], 8, 232, 130);
    s += msg(160, 380, 68, "add 1", "a") + pill(394, 74, 46, 22, "41", "a");
    s += msg(380, 600, 116, "reads 41 (odd)", "r") + note(590, 134, "rejects, retries", "r", "end");
    s += msg(160, 380, 160, "data, add 1", "a") + pill(394, 166, 46, 22, "42", "g");
    s += msg(380, 600, 208, "42 and still 42", "g") + note(590, 226, "accepts the copy", "g", "end");
    return s;
}, "Odd or changed means: throw the copy away and read again", "g");

DIAGRAMS["t36-rcu-publish"] = diagram("Publish Is One Pointer Swap", 260, () => {
    let s = card2(30, 90, 130, 48, "current", "one pointer", "p");
    s += card2(330, 28, 190, 48, "version 1", "F7 free", "s");
    s += card2(330, 138, 190, 48, "version 2", "F7 sold", "g");
    s += arr(164, 100, 326, 56, "s", "5 4") + note(196, 62, "before", "");
    s += arr(164, 126, 326, 160, "g") + note(204, 166, "after", "g");
    s += card2(580, 28, 120, 48, "old reader", "finishes", "b") + arr(576, 52, 524, 52, "b");
    s += card2(580, 138, 120, 48, "new reader", "sees sale", "b") + arr(576, 162, 524, 162, "b");
    return s;
}, "Readers see the old map or the new map, never a mixture", "g");

DIAGRAMS["t36-grace-period"] = diagram("A Grace Period Waits Only for Readers Already Inside", 286, () => {
    let s = note(30, 45, "reader A", "w") + card(120, 30, 230, 26, "reads version 1", "b");
    s += note(30, 85, "reader B", "w") + card(180, 70, 290, 26, "reads version 1", "b");
    s += note(30, 125, "reader C", "w") + card(330, 110, 340, 26, "reads version 2", "s");
    [[18, 27], [59, 67], [99, 107], [139, 150], [181, 190]].forEach(([y1, y2]) => { s += seg(310, y1, 310, y2, "a") + seg(486, y1, 486, y2, "g"); });
    s += mid(310, 204, "pointer swapped", "") + mid(510, 204, "B done: free v1", "g", 10.4);
    s += card(314, 154, 168, 24, "grace period", "a", 10.6);
    return s;
}, "C started after the swap, so it cannot hold the old version", "g");

DIAGRAMS["t36-kernel-map"] = diagram("Kernel Locks, and What PREEMPT_RT Changes", 300, () => {
    let s = panel(14, 14, 340, 228, "NORMAL KERNEL", "b") + panel(366, 14, 340, 228, "PREEMPT_RT KERNEL", "a");
    const row = (x, y, a, b, k) => card2(x, y, 312, 40, a, b, k);
    s += row(28, 54, "raw_spinlock_t", "spins", "p") + row(28, 100, "spinlock_t, rwlock_t", "spin", "p");
    s += row(28, 146, "mutex, rw_semaphore", "sleep; rwsem fair", "g") + row(28, 192, "seqlock_t, RCU, completion", "retry / no lock / wait", "b");
    s += row(380, 54, "raw_spinlock_t", "still spins", "p") + row(380, 100, "spinlock_t, rwlock_t", "sleep, priority inheritance", "a");
    s += row(380, 146, "rw_semaphore, rwlock_t", "writers can starve", "r") + row(380, 192, "nesting, outer to inner", "sleeping, spinlock_t, raw", "s");
    return s;
}, "Under PREEMPT_RT, raw_spinlock_t still spins and spinlock_t sleeps", "a");

DIAGRAMS["t36-snapshot"] = diagram("A Request Keeps the Map It Started With", 262, () => {
    let s = card2(30, 28, 160, 48, "early request", "snap = v1", "b");
    s += card2(30, 140, 160, 48, "late request", "snap = v2", "b");
    s += card2(290, 28, 180, 48, "map v1 (frozen)", "0 sold", "s");
    s += card2(290, 140, 180, 48, "map v2 (frozen)", "F7 sold", "g");
    s += arr(194, 52, 286, 52, "b") + arr(194, 164, 286, 164, "g");
    s += card2(560, 84, 140, 48, "seatMap", "one reference", "p") + arr(556, 120, 474, 156, "a");
    s += note(540, 60, "was v1", "") + arr(556, 96, 474, 60, "s", "5 4");
    return s;
}, "Copy, change the copy, swap one reference: no reader sees a half update", "g");

DIAGRAMS["t36-choose"] = diagram("Choose From How the Data Is Read and Written", 310, () => {
    let s = card(270, 14, 180, 34, "written often?", "p");
    s += card(30, 92, 160, 40, "mutex", "g") + arr(268, 34, 112, 88, "s") + note(160, 52, "yes", "");
    s += card(330, 92, 220, 40, "follows pointers?", "p") + arr(380, 50, 430, 88, "a") + note(416, 66, "no", "a");
    s += card2(200, 178, 220, 46, "seqlock", "small values, no pointers", "g") + arr(380, 134, 320, 174, "s") + note(318, 154, "no", "");
    s += card2(470, 178, 232, 46, "RCU or snapshot", "stale reads must be fine", "g") + arr(500, 134, 580, 174, "a") + note(556, 148, "yes", "a");
    s += mid(360, 248, "long reads that must see the latest value, rare writes: rwlock", "w");
    return s;
}, "Start with a mutex; move only when a measurement shows reads queueing", "g");
    }

    // ── Topic 37: Classic Synchronisation Problems ──
    {
DIAGRAMS["t37-swap"] = diagram("Order of the Two Waits Decides Everything", 270, () => {
    let s = panel(16, 14, 336, 196, "LOCK, THEN WAIT (WRONG)", "r");
    s += card2(34, 62, 130, 48, "boxoffice", "holds mutex", "a") + card2(206, 62, 130, 48, "ticketd", "has a job", "b");
    s += card2(34, 148, 130, 46, "empty = 0", "queue is full", "r") + card2(206, 148, 130, 46, "mutex = 0", "taken", "r");
    s += arr(99, 114, 99, 144, "r") + arr(271, 114, 271, 144, "r");
    s += note(106, 133, "sleeps", "r") + note(278, 133, "sleeps", "r");
    s += panel(368, 14, 336, 196, "RESERVE, THEN LOCK (RIGHT)", "g");
    s += card2(386, 62, 130, 48, "boxoffice", "holds nothing", "b") + card2(558, 62, 130, 48, "ticketd", "takes a job", "a");
    s += card2(386, 148, 130, 46, "empty = 0", "queue is full", "s") + card2(558, 148, 130, 46, "mutex = 1", "free to take", "g");
    s += arr(451, 114, 451, 144, "s") + arr(623, 114, 623, 144, "g");
    s += note(458, 133, "sleeps") + note(630, 133, "locks", "g");
    return s;
}, "Never sleep for a slot while holding the lock the other side needs", "g");

DIAGRAMS["t37-onecv"] = diagram("One Condition Variable: the Signal Wakes the Wrong Thread", 300, () => {
    const rows = [
        ["C1, C2 find nothing", "C1 C2", "0", "b"],
        ["P adds job 1, signals C1", "C2", "1", "a"],
        ["P finds no room, sleeps", "C2 P", "1", "a"],
        ["C1 takes it, signals C2", "P", "0", "p"],
        ["C1, C2 find nothing", "P C1 C2", "0", "r"],
    ];
    let s = note(40, 24, "what happens") + mid(420, 24, "asleep, in order") + mid(606, 24, "jobs in buffer");
    rows.forEach(([what, asleep, jobs, k], i) => {
        const y = 36 + i * 40;
        s += card(30, y, 270, 30, what, k) + card(340, y, 160, 30, asleep, "s") + card(556, y, 100, 30, jobs, "s");
    });
    return s;
}, "All three sleep with a free slot: use two variables, or broadcast", "r");

DIAGRAMS["t37-rw"] = diagram("Same Five Arrivals, Three Admission Rules", 250, () => {
    const x = (t) => 140 + t * 42;
    let s = note(16, 30, "arrive: R1 0, W1 1, R2 2, W2 3, R3 4  (read 3 ms, write 2 ms)", "w");
    const row = (y, label, spans) => {
        s += note(16, y + 16, label, "w");
        spans.forEach(([name, a, b, dy]) => { s += card(x(a), y + (dy || 0), (b - a) * 42 - 4, 17, name, name[0] === "W" ? "a" : "b", 10.6); });
    };
    row(44, "readers first", [["R1", 0, 3], ["R2", 2, 5, 19], ["R3", 4, 7], ["W1", 7, 9], ["W2", 9, 11]]);
    row(96, "writers first", [["R1", 0, 3], ["W1", 3, 5], ["W2", 5, 7], ["R2", 7, 10], ["R3", 7, 10, 19]]);
    row(148, "arrival order", [["R1", 0, 3], ["W1", 3, 5], ["R2", 5, 8], ["W2", 8, 10], ["R3", 10, 13]]);
    [0, 3, 5, 7, 9, 11, 13].forEach((t) => { s += mid(x(t), 198, String(t)); });
    return s;
}, "W1 starts at 7 ms if readers go first, at 3 ms otherwise: the rule decides");

DIAGRAMS["t37-phil"] = diagram("Everybody Holds the Left Fork and Waits for the Right", 330, () => {
    const at = [[360, 46], [520, 130], [460, 244], [260, 244], [200, 130]];
    const ids = {};
    at.forEach(([x, y], i) => { ids["p" + i] = [x, y, "P" + i, "a"]; });
    let s = net(ids, [0, 1, 2, 3, 4].map((i) => ["p" + i, "p" + ((i + 1) % 5), "r"]), true, 22);
    s += note(394, 42, "holds fork 0, wants fork 1", "a");
    s += note(550, 134, "holds 1, wants 2", "a");
    s += note(492, 250, "holds 2, wants 3", "a");
    s += note(228, 250, "holds 3, wants 4", "a", "end");
    s += note(170, 134, "holds 4, wants 0", "a", "end");
    s += mid(360, 150, "arrow = waits for", "w") + mid(360, 168, "0 eating, 5 forks held", "r");
    return s;
}, "A ring of waits: break it with a fork order or by seating only four", "g");

DIAGRAMS["t37-barber"] = diagram("The Lost Wake-Up: Check and Sleep Are Two Separate Steps", 310, () => {
    let s = lanes([[170, "customer", "b"], [520, "barber", "p"]], 12, 250, 150);
    const step = (x, y, label, k) => card(x - 105, y, 210, 28, label, k);
    s += step(170, 54, "1. sees barber busy", "b");
    s += step(520, 92, "2. finishes the haircut", "p");
    s += step(520, 130, "3. sees 0 waiting", "p");
    s += step(520, 168, "4. goes to sleep", "r");
    s += step(170, 206, "5. sits down and waits", "r");
    return s;
}, "A semaphore remembers the arrival; a plain check does not", "g");
    }

    // ── Topic 38: Deadlock Avoidance, Detection and Recovery ──
    {
DIAGRAMS["t38-rag-cycle"] = diagram("The Same Cycle, Two Different Outcomes", 340, () => {
    const side = (x, spare) => {
        let s = panel(x, 14, 340, 266, spare ? "2 OF EACH: CAN OPEN" : "1 OF EACH: DEADLOCK", spare ? "g" : "r");
        s += card(x + 20, 62, 108, 34, "boxoffice", "b") + card(x + 212, 62, 108, 34, "terminal", "s");
        s += card(x + 20, 162, 108, 34, "printer", "s") + card(x + 212, 162, 108, 34, "nightly", "b");
        s += arr(x + 132, 79, x + 208, 79, "a") + note(x + 170, 71, "wants", "", "middle");
        s += arr(x + 266, 100, x + 266, 158, "a") + note(x + 274, 132, "held by");
        s += arr(x + 208, 179, x + 132, 179, "a") + note(x + 170, 195, "wants", "", "middle");
        s += arr(x + 74, 158, x + 74, 100, "a") + note(x + 82, 132, "held by");
        if (spare) {
            s += card2(x + 20, 214, 140, 48, "ticketd", "holds 1 printer", "g");
            s += card2(x + 180, 214, 140, 48, "Asha's shell", "holds 1 terminal", "g");
            s += mid(x + 170, 275, "either one finishes and the loop opens", "g");
        } else {
            s += mid(x + 170, 232, "no other holder exists", "w") + mid(x + 170, 252, "neither can ever go on", "r");
        }
        return s;
    };
    return side(14, false) + side(366, true);
}, "A cycle is necessary. With several instances it is not sufficient.", "p");

DIAGRAMS["t38-prevention"] = diagram("Break Any One Condition and No Deadlock Can Form", 300, () => {
    const rows = [
        ["mutual exclusion", "share: atomics, read locks, one owner", "not every thing can be shared"],
        ["hold and wait", "take everything in one step", "idle resources, needs known"],
        ["no preemption", "trylock, release, retry", "livelock, needs undo"],
        ["circular wait", "seatLock before paymentLock", "a convention, unchecked"],
    ];
    let s = mid(105, 24, "CONDITION", "w") + mid(360, 24, "TECHNIQUE", "w") + mid(600, 24, "PRICE", "w");
    rows.forEach(([c, t, p], i) => {
        const y = 36 + i * 52;
        s += card(20, y, 170, 40, c, "r") + arr(194, y + 20, 222, y + 20, "a");
        s += card(226, y, 268, 40, t, i === 3 ? "g" : "p") + arr(498, y + 20, 514, y + 20, "s");
        s += card(518, y, 184, 40, p, "s", 9.6);
    });
    return s;
}, "Lock ordering (the last row) is the everyday choice.", "g");

DIAGRAMS["t38-safe-states"] = diagram("Avoidance Stays Inside the Safe Region", 290, () => {
    let s = panel(20, 14, 420, 218, "SAFE: a finishing order exists", "g");
    s += card2(40, 62, 180, 50, "free 2 2 2", "the worked example", "g");
    s += card2(40, 150, 180, 50, "free 1 1 1", "after granting P1", "g");
    s += arr(130, 116, 130, 146, "g");
    s += panel(460, 14, 240, 218, "UNSAFE: no guarantee", "a");
    s += card2(478, 56, 204, 48, "free 0 0 2", "after granting P4 2 2 0", "a");
    s += panel(478, 122, 204, 96, "DEADLOCK", "r");
    s += mid(580, 176, "everyone asks for the", "") + mid(580, 192, "rest and holds on", "");
    s += arr(224, 80, 474, 80, "r", "5 4") + mid(340, 70, "refused by the Banker", "r");
    return s;
}, "Unsafe is not deadlocked. It means deadlock can no longer be ruled out.", "a");

DIAGRAMS["t38-banker-work"] = diagram("Each Finisher Makes the Free Pool Larger", 250, () => {
    const steps = [["start", "2 2 2"], ["P1 done", "4 2 3"], ["P3 done", "5 4 4"], ["P4 done", "6 4 6"], ["P0 done", "7 5 6"], ["P2 done", "10 6 8"]];
    const back = ["+ 2 0 1", "+ 1 2 1", "+ 1 0 2", "+ 1 1 0", "+ 3 1 2"];
    let s = "";
    steps.forEach(([who, free], i) => {
        const x = 20 + i * 117;
        s += card2(x, 60, 94, 54, free, who, i === 5 ? "g" : i === 0 ? "b" : "a");
        if (i < 5) s += arr(x + 97, 87, x + 114, 87, "a") + mid(x + 106, 137, back[i], "g");
    });
    s += mid(360, 36, "free units of A B C, after each process returns its allocation", "w");
    s += mid(360, 172, "final value equals the totals 10 6 8, so every process could finish", "");
    return s;
}, "Safe means: one such chain exists that includes every process.", "g");

DIAGRAMS["t38-waitfor"] = diagram("Drop the Resources, Follow Who Waits for Whom", 290, () => {
    let s = panel(20, 14, 380, 220, "RESOURCE GRAPH", "b") + panel(430, 14, 270, 220, "WAIT-FOR GRAPH", "p");
    s += net({
        b: [70, 90, "BK", "b"], P: [210, 90, "pay", "s"], r: [350, 90, "RF", "b"], S: [210, 190, "seat", "s"],
    }, [["b", "P", "a"], ["P", "r", "s"], ["r", "S", "a"], ["S", "b", "s"]], true, 22);
    s += note(140, 80, "wants", "", "middle") + note(280, 80, "held by", "", "middle");
    s += net({ x: [495, 135, "BK", "r"], y: [635, 135, "RF", "r"] }, [], true, 24);
    s += curve("M505 112 C540 76 590 76 624 110", "r") + curve("M625 158 C590 194 540 194 506 160", "r");
    s += mid(565, 66, "waits for", "r") + mid(565, 208, "waits for", "r");
    s += mid(210, 226, "BK = booking, RF = refund", "");
    return s;
}, "With one instance per resource, a cycle here is a deadlock.", "r");

DIAGRAMS["t38-db-recover"] = diagram("The Database Aborts One Side and the App Retries", 330, () => {
    let s = lanes([[130, "booking tx", "b"], [360, "database", "p"], [590, "refund tx", "b"]], 14, 270, 140);
    s += msg(130, 360, 72, "lock seat F7", "g") + msg(590, 360, 98, "lock payment", "g");
    s += msg(130, 360, 130, "want payment", "a") + msg(590, 360, 158, "want seat F7", "a");
    s += pill(278, 170, 164, 26, "cycle detected", "r");
    s += msg(360, 590, 218, "error, rolled back", "r", "5 4") + msg(360, 130, 240, "granted", "g");
    s += msg(590, 360, 266, "run it all again", "p");
    return s;
}, "Catch the deadlock error and repeat the whole transaction, not one statement.", "p");

DIAGRAMS["t38-lockdep"] = diagram("The Reverse Order Is Reported Before Anything Hangs", 290, () => {
    let s = panel(20, 14, 210, 110, "14:00 booking alone", "b") + panel(20, 134, 210, 100, "19:00 refund alone", "b");
    s += mid(125, 70, "seatLock, then", "w") + mid(125, 90, "paymentLock", "w");
    s += mid(125, 190, "paymentLock, then", "w") + mid(125, 210, "seatLock", "w");
    s += panel(270, 14, 430, 220, "REMEMBERED ORDER EDGES", "p");
    s += card(300, 100, 130, 40, "seatLock", "b") + card(540, 100, 130, 40, "paymentLock", "b");
    s += curve("M370 96 C420 50 550 50 600 96", "g") + mid(485, 52, "learned at 14:00", "g");
    s += curve("M600 144 C550 190 420 190 370 144", "r") + mid(485, 202, "added at 19:00: closes a loop", "r");
    s += mid(485, 125, "report", "a");
    s += arr(234, 70, 266, 70, "g") + arr(234, 184, 266, 184, "r");
    return s;
}, "Order is checked, not timing: both paths only have to run once.", "g");

DIAGRAMS["t38-pipe-deadlock"] = diagram("A Full Pipe Closes a Loop With No Lock in It", 260, () => {
    let s = card2(30, 80, 160, 56, "parent", "waiting for exit", "b");
    s += card2(280, 80, 160, 56, "pipe buffer", "full: 65,536 bytes", "r");
    s += card2(530, 80, 160, 56, "child", "asleep in write()", "b");
    s += arr(526, 108, 444, 108, "a") + note(485, 98, "write", "", "middle");
    s += arr(276, 108, 194, 108, "s", "5 4") + note(235, 98, "nobody reads", "r", "middle");
    s += curve("M110 76 C200 20 520 20 610 74", "r") + mid(360, 24, "waits for the child to exit", "r");
    s += curve("M610 140 C520 200 200 200 110 142", "r") + mid(360, 204, "waits for the parent to read", "r");
    return s;
}, "Read while you wait. 65,536 bytes is the Linux default pipe size.", "a");

DIAGRAMS["t38-triage"] = diagram("CPU Use and Thread State Tell the Hangs Apart", 310, () => {
    let s = card(260, 18, 200, 40, "nothing gets done", "a");
    s += arr(300, 62, 150, 96, "s") + arr(420, 62, 570, 96, "s");
    s += card2(50, 100, 200, 48, "CPU busy, state R", "livelock or spinning", "r");
    s += card2(470, 100, 200, 48, "CPU idle", "look at thread state", "b");
    s += arr(150, 152, 150, 186, "a") + card2(50, 190, 200, 48, "gdb, several times", "stacks keep changing", "g");
    s += arr(530, 152, 420, 186, "s") + arr(610, 152, 620, 186, "s");
    s += card2(290, 190, 210, 48, "state S, futex_wait", "gdb: follow owners", "g");
    s += card2(520, 190, 180, 48, "state D", "kernel stack, dmesg", "p");
    return s;
}, "The hung-task detector only ever sees the D branch.", "p");
    }

    // ── Topic 39: Priority Inversion and Real-Time Locking ──
    {
DIAGRAMS["t39-three-tasks"] = diagram("A Thread That Needs No Lock Delays the Most Urgent One", 270, () => {
    const x = (ms) => 130 + ms * 1.1;
    const row = (y, label) => note(24, y + 17, label, "w");
    let s = row(40, "H (30)") + row(86, "M (20)") + row(132, "L (10)");
    s += card(x(0) - 30, 132, x(20) - x(0) + 30, 26, "locks", "a", 9.4);
    s += card(x(10), 40, x(450) - x(10), 26, "asleep, waiting for seatLock", "r");
    s += card(x(20), 86, x(420) - x(20), 26, "M runs 400 ms, no lock needed", "p");
    s += card(x(420), 132, x(450) - x(420) + 2, 26, "rest", "a", 9.4);
    s += card(x(450) + 24, 40, 56, 26, "runs", "g");
    s += seg(x(0), 182, x(450), 182, "s");
    s += mid(x(0), 198, "0") + mid(x(20) + 6, 198, "20") + mid(x(420) - 8, 198, "420") + mid(x(450) + 12, 198, "450 ms");
    return s;
}, "H waits for L's section (bounded) and also for all of M (unbounded)", "r");

DIAGRAMS["t39-pathfinder"] = diagram("Pathfinder: the Lock Was Inside a System Call", 250, () => {
    let s = card2(24, 40, 180, 50, "weather task (low)", "holds select() mutex", "a");
    s += card2(270, 40, 180, 50, "bc_dist (high)", "blocks on that mutex", "r");
    s += card2(516, 40, 180, 50, "bc_sched (higher)", "bc_dist late: reset", "r");
    s += arr(266, 65, 208, 65, "r") + arr(512, 65, 454, 65, "p");
    s += card2(24, 130, 180, 50, "medium tasks", "preempt weather task", "p");
    s += arr(114, 126, 114, 94, "p");
    s += card2(270, 130, 426, 50, "fix: priority inheritance on the mutex", "weather task runs, unlocks, bc_dist continues", "g");
    return s;
}, "Lock authors and lock users may be different people: check library locks", "b");

DIAGRAMS["t39-chain"] = diagram("Inheritance Follows the Whole Chain", 230, () => {
    let s = card2(24, 56, 150, 52, "booking", "priority 30", "r");
    s += card2(284, 56, 150, 52, "refund", "20, borrows 30", "a");
    s += card2(544, 56, 150, 52, "logger", "10, borrows 30", "a");
    s += arr(178, 82, 280, 82, "r") + mid(229, 70, "wants") + mid(229, 100, "seatLock");
    s += arr(438, 82, 540, 82, "r") + mid(489, 70, "wants") + mid(489, 100, "paymentLock");
    s += mid(360, 142, "only logger is runnable, so it runs first", "g");
    return s;
}, "Each sleeping owner passes the loan on until it reaches a runnable thread", "g");

DIAGRAMS["t39-protocols"] = diagram("Inherit Reacts to a Waiter; Ceiling Acts at Lock Time", 250, () => {
    let s = panel(16, 14, 338, 176, "INHERITANCE", "a") + panel(366, 14, 338, 176, "IMMEDIATE CEILING 30", "p");
    s += card(32, 64, 306, 28, "L locks: stays at 10", "s") + arr(185, 94, 185, 108, "a");
    s += card(32, 112, 306, 28, "H blocks: L raised to 30", "a") + arr(185, 142, 185, 154, "a");
    s += card(32, 158, 306, 24, "L unlocks: back to 10", "g");
    s += card(382, 64, 306, 28, "L locks: raised to 30 at once", "p") + arr(535, 94, 535, 108, "p");
    s += card(382, 112, 306, 28, "H wakes: cannot preempt L", "p") + arr(535, 142, 535, 154, "p");
    s += card(382, 158, 306, 24, "L unlocks: 10, H runs", "g");
    return s;
}, "Both keep M (20) away from L; they differ in when L is raised", "b");

DIAGRAMS["t39-futex-word"] = diagram("The Futex Word Names the Owner", 220, () => {
    let s = card2(24, 50, 170, 54, "0", "free", "g");
    s += card2(276, 50, 170, 54, "TID of L", "locked, no syscall", "b");
    s += card2(528, 50, 168, 54, "WAITERS | TID", "kernel involved", "a");
    s += arr(198, 77, 272, 77, "b") + mid(235, 66, "lock");
    s += arr(450, 77, 524, 77, "a") + mid(487, 66, "H waits");
    s += card(400, 126, 296, 34, "rt_mutex: boost thread TID", "p");
    s += arr(612, 108, 612, 122, "p");
    return s;
}, "A semaphore stores a count, not a name, so nobody can be boosted", "p");

DIAGRAMS["t39-rt-locks"] = diagram("PREEMPT_RT Gives More Kernel Locks an Owner to Boost", 270, () => {
    let s = mid(275, 30, "ordinary kernel", "w") + mid(560, 30, "PREEMPT_RT kernel", "w");
    const row = (y, name, a, b, k) => note(24, y + 19, name, "w") + card(160, y, 230, 30, a, "s") + arr(394, y + 15, 440, y + 15, k) + card(444, y, 252, 30, b, k);
    s += row(44, "spinlock_t", "spins, no preemption", "sleeps, holder boosted", "g");
    s += row(84, "irq handler", "interrupts the thread", "a FIFO 50 thread", "g");
    s += row(124, "raw_spinlock_t", "spins", "still spins", "s");
    s += row(164, "semaphore", "sleeps, no owner", "still no boost", "r");
    return s;
}, "Predictable delay is bought with some throughput", "b");

DIAGRAMS["t39-nice-wait"] = diagram("Low Weight Stretches a Short Critical Section", 210, () => {
    let s = bar(150, 44, 693, 0.65, "holder nice 19", "693 ms", "r");
    s += bar(150, 78, 103, 0.65, "holder nice 10", "103 ms", "a");
    s += bar(150, 112, 20, 0.65, "holder nice 0", "20 ms", "g");
    return s;
}, "Same 10 ms of work under the lock; only the holder's share of the CPU changes", "r");
    }

    // ── Topic 40: Concurrency Bugs and How to Find Them ──
    {
DIAGRAMS["t40-bug-families"] = diagram("Most Concurrency Bugs Follow Two Patterns", 300, () => {
    let s = card2(20, 100, 150, 50, "105 bugs", "four programs", "b");
    s += arr(172, 112, 216, 72, "a") + arr(172, 138, 216, 182, "r");
    s += card2(220, 46, 190, 50, "74 not deadlock", "97% of these: two kinds", "a");
    s += card2(220, 160, 190, 50, "31 deadlock", "waiting in a circle", "r");
    s += arr(412, 60, 446, 42, "a") + arr(412, 82, 446, 96, "a");
    s += card2(450, 20, 250, 46, "atomicity violation", "steps split apart", "p");
    s += card2(450, 76, 250, 46, "order violation", "used before ready", "p");
    s += note(450, 148, "non-deadlock / deadlock", "w");
    s += note(450, 170, "MySQL 14 / 9,  Apache 13 / 4");
    s += note(450, 188, "Mozilla 41 / 16,  OpenOffice 6 / 2");
    s += note(450, 206, "Lu et al. 2008, as in OSTEP");
    return s;
}, "Ask of any code: what must happen together, and what must happen first?", "g");

DIAGRAMS["t40-half-built"] = diagram("A Pointer Can Arrive Before the Object", 290, () => {
    let s = lanes([[120, "writer thread", "b"], [360, "shared memory", "s"], [600, "reader thread", "p"]], 14, 225, 150);
    s += msg(120, 360, 78, "1. ptr = new object", "a");
    s += msg(360, 600, 112, "2. sees ptr is not null", "b");
    s += msg(600, 360, 146, "3. reads title", "b");
    s += msg(360, 600, 180, "4. gets empty title", "r");
    s += msg(120, 360, 214, "5. title = set (late)", "a", "5 4");
    return s;
}, "Publish last: release on the store, acquire on the load, or use a lock", "r");

DIAGRAMS["t40-fd-reuse"] = diagram("A Closed Descriptor Number Comes Back", 280, () => {
    const col = (x, title, five, k) => panel(x, 20, 210, 190, title, "b")
        + card(x + 14, 66, 182, 30, "0, 1, 2: standard", "s")
        + card(x + 14, 102, 182, 30, "3, 4: in use", "s")
        + card(x + 14, 138, 182, 34, five, k);
    let s = col(20, "1. LOG OPEN", "5 → boxoffice.log", "b");
    s += col(255, "2. LOG CLOSED", "5 → free", "s");
    s += col(490, "3. NEW OPEN", "5 → ticket.txt", "a");
    s += arr(232, 155, 251, 155, "a") + arr(467, 155, 486, 155, "a");
    s += mid(595, 196, "stale write(5) lands here", "r", 10);
    return s;
}, "open() picks the lowest free number, so keep one owner per descriptor", "r");

DIAGRAMS["t40-tool-map"] = diagram("Pick the Tool by the Symptom", 320, () => {
    const row = (y, a, b, c, k) => card(20, y, 200, 40, a, k) + arr(222, y + 20, 256, y + 20, "a")
        + card(260, y, 190, 40, b, "p") + arr(452, y + 20, 486, y + 20, "a") + card(490, y, 210, 40, c, "g");
    let s = row(18, "wrong or torn data", "ThreadSanitizer", "both racing stacks", "r");
    s += row(68, "might deadlock later", "helgrind, lockdep", "lock order cycle", "r");
    s += row(118, "hung right now", "gcore + gdb", "where threads wait", "r");
    s += row(168, "fails once a week", "seeded schedules", "a replayable order", "r");
    s += row(218, "kernel data race", "KCSAN", "sampled accesses", "r");
    return s;
}, "A tool sees only what ran: a clean report is not a proof", "b");

DIAGRAMS["t40-one-owner"] = diagram("One Owner Turns a Race into a Queue", 250, () => {
    let s = card2(20, 30, 140, 48, "Mira's worker", "book F7", "b") + card2(20, 120, 140, 48, "Dev's worker", "book F7", "b");
    s += arr(162, 54, 236, 90, "a") + arr(162, 144, 236, 108, "a");
    s += panel(240, 54, 200, 90, "MAILBOX", "a") + cells(["Mira", "Dev"], 270, 98, 70, { k: "a" });
    s += arr(442, 100, 496, 100, "a");
    s += card2(500, 74, 200, 52, "seat owner", "one message at a time", "p");
    s += note(500, 156, "1st message: yes, F7 is yours", "g");
    s += note(500, 176, "2nd message: no, sold", "r");
    return s;
}, "Copies travel by postMessage, so no memory is shared and nothing is locked", "g");
    }

    // ── Topic 41: Event Loops, Thread Pools and Async Runtimes ──
    {
DIAGRAMS["t41-cost"] = diagram("A Thread per Waiting Connection, or One Thread for All", 280, () => {
    let s = panel(16, 14, 336, 204, "THREAD PER CONNECTION", "s");
    s += card2(34, 62, 90, 44, "thread 1", "sleeps", "s");
    s += card2(134, 62, 90, 44, "thread 2", "sleeps", "s");
    s += card2(244, 62, 90, 44, "thread 2,000", "sleeps", "s");
    s += mid(234, 88, "…");
    s += note(34, 140, "2,000 stacks reserved: 16,000 MiB virtual", "r");
    s += note(34, 164, "about 17 MB resident when idle");
    s += note(34, 188, "one wake-up per request arriving");
    s += panel(368, 14, 336, 204, "ONE EVENT LOOP", "g");
    s += card2(386, 62, 130, 44, "1 thread", "sleeps in epoll", "g");
    s += card2(556, 62, 130, 44, "watch list", "2,000 sockets", "b");
    s += arr(520, 84, 552, 84, "g");
    s += note(386, 140, "one stack", "g");
    s += note(386, 164, "one wake-up can serve many ready sockets");
    s += note(386, 188, "2,000 descriptors, the same as on the left");
    return s;
}, "Waiting is cheap on a loop; the price is that every handler must be short.", "g");

DIAGRAMS["t41-reactor"] = diagram("One Wait, Then One Handler After Another", 250, () => {
    let s = card2(20, 40, 130, 44, "seat pipe", "handler A", "b");
    s += card2(20, 96, 130, 44, "job pipe", "handler B", "b");
    s += card2(20, 152, 130, 44, "hold timer", "handler C", "b");
    s += card2(230, 96, 120, 44, "epoll_wait", "sleeps here", "p");
    s += arr(154, 62, 226, 108, "s") + arr(154, 118, 226, 118, "s") + arr(154, 174, 226, 130, "s");
    s += card2(420, 96, 110, 44, "ready list", "A, C", "a");
    s += arr(354, 118, 416, 118, "a");
    s += card2(590, 96, 110, 44, "dispatch", "A(), then C()", "g");
    s += arr(534, 118, 586, 118, "a");
    s += curve("M645 92 C620 30 340 30 292 92", "g");
    s += mid(468, 36, "handlers return, wait again", "g");
    return s;
}, "The thread sleeps in one place and works only on what is ready.", "p");

DIAGRAMS["t41-phases"] = diagram("The Loop Visits Its Queues in a Fixed Order", 290, () => {
    let s = card2(30, 40, 180, 46, "1. pending", "postponed I/O callbacks", "s");
    s += card2(270, 40, 180, 46, "2. idle, prepare", "Node internal", "s");
    s += card2(510, 40, 180, 46, "3. poll", "sockets, file results", "a");
    s += card2(510, 130, 180, 46, "4. check", "setImmediate", "b");
    s += card2(270, 130, 180, 46, "5. close", "socket 'close'", "b");
    s += card2(30, 130, 180, 46, "6. timers", "setTimeout due", "b");
    s += arr(214, 63, 266, 63, "s") + arr(454, 63, 506, 63, "s");
    s += arr(600, 90, 600, 126, "s") + arr(506, 153, 454, 153, "s") + arr(266, 153, 214, 153, "s");
    s += arr(120, 126, 120, 90, "g");
    s += note(132, 112, "next turn", "g");
    s += pill(170, 196, 380, 28, "after each callback: nextTick, then promises", "p");
    return s;
}, "One thread walks the circle; a long callback holds up every box after it.", "a");

DIAGRAMS["t41-pool"] = diagram("A Fast Read Waits Behind Four Slow Hashes", 290, () => {
    let s = note(20, 36, "pool thread", "w");
    ["1", "2", "3", "4"].forEach((n, i) => {
        const y = 48 + i * 38;
        s += mid(56, y + 19, n);
        s += card(100, y, 380, 30, "pbkdf2 hash: busy", "p");
    });
    s += card(520, 48, 180, 30, "readFile: queued", "r");
    s += mid(610, 98, "needs any free thread", "r");
    s += card(484, 162, 150, 30, "readFile runs", "g");
    s += arr(610, 112, 570, 158, "g");
    s += arr(100, 212, 700, 212, "s");
    s += mid(400, 228, "time");
    return s;
}, "Measured: 16 ms with 3 hashes in flight, 855 ms with 4.", "r");

DIAGRAMS["t41-offload"] = diagram("Workers Share One Process, Cluster Copies It", 290, () => {
    let s = panel(16, 14, 336, 214, "worker_threads: PID 4100", "b");
    s += card2(34, 64, 92, 46, "main loop", "requests", "a");
    s += card2(138, 64, 92, 46, "worker 1", "own loop", "p");
    s += card2(242, 64, 92, 46, "worker 2", "own loop", "p");
    s += card(34, 128, 300, 32, "one libuv pool of 4 for all", "s");
    s += card(34, 172, 300, 32, "memory: share via SharedArrayBuffer", "g");
    s += panel(368, 14, 336, 214, "cluster: 3 processes", "g");
    ["1", "2", "3"].forEach((n, i) => {
        const x = 386 + i * 104;
        s += card2(x, 64, 92, 46, "worker " + n, "own loop", "a");
        s += card(x, 128, 92, 32, "own pool", "s");
        s += card(x, 172, 92, 32, "own memory", "r");
    });
    return s;
}, "A lock in a variable protects one process only.", "g");

DIAGRAMS["t41-backpressure"] = diagram("A Full Queue Has to Slow the Source", 270, () => {
    let s = card2(20, 50, 140, 48, "boxoffice", "30 jobs/s in", "b");
    s += cells(["417", "418", "419", "420", "421", "422", "423", "424"], 230, 58, 36, { k: "a" });
    s += mid(374, 44, "queue: 8 of 8, full", "a");
    s += card2(590, 50, 112, 48, "ticketd", "25 jobs/s out", "g");
    s += arr(164, 74, 226, 74, "a") + arr(522, 74, 586, 74, "g");
    s += card2(160, 146, 190, 46, "push back", "keep the rest in the log", "g");
    s += card2(390, 146, 190, 46, "no limit", "list grows 5 jobs/s", "r");
    s += arr(300, 100, 260, 142, "g") + arr(450, 100, 480, 142, "r");
    return s;
}, "The limit does not add speed; it chooses where the waiting happens.", "a");

DIAGRAMS["t41-stealing"] = diagram("An Idle Worker Steals Half a Neighbour's Queue", 260, () => {
    let s = note(30, 50, "worker 1: busy", "w");
    s += cells(["t1", "t2", "t3"], 30, 62, 50, { k: "b" });
    s += cells(["t4", "t5", "t6"], 180, 62, 50, { k: "a" });
    s += note(30, 160, "worker 2: queue empty", "w");
    s += cells(["t4", "t5", "t6"], 420, 150, 50, { k: "g" });
    s += curve("M262 100 C300 160 340 166 412 166", "a");
    s += mid(330, 190, "takes 3 of 6", "a");
    return s;
}, "Each worker mostly uses its own queue, so they rarely fight over one lock.", "g");
    }

    // ── Topic 42: Feedback Queues and Proportional-Share Scheduling ──
    {
DIAGRAMS["t42-queues"] = diagram("A Job Sinks as It Uses CPU and Is Lifted by the Boost", 320, () => {
    let s = box(170, 14, 380, 66, "a") + note(184, 44, "Q2 — top", "a") + note(184, 60, "2 ms slice", "a") + card2(340, 28, 180, 38, "seat map", "2 ms, just arrived", "a");
    s += box(170, 94, 380, 66, "b") + note(184, 124, "Q1 — middle", "b") + note(184, 140, "4 ms slice", "b") + card2(340, 108, 180, 38, "report", "used 1 of 4 ms", "b");
    s += box(170, 174, 380, 66, "s") + note(184, 204, "Q0 — bottom", "w") + note(184, 220, "8 ms slice", "w") + card2(340, 188, 180, 38, "nightly", "long CPU job", "s");
    s += arr(96, 47, 166, 47, "a") + note(20, 51, "new job", "a");
    s += arr(553, 60, 590, 60, "b") + curve("M590 60 C610 70 610 110 556 122", "r");
    s += note(610, 92, "allotment", "r") + note(610, 106, "used: down", "r");
    s += curve("M556 140 C610 150 610 196 556 208", "r");
    s += curve("M166 214 C90 210 90 80 166 62", "g") + note(20, 140, "boost after", "g") + note(20, 154, "period S", "g");
    return s + mid(360, 258, "The CPU always takes the head of the highest queue that has a job", "w");
}, "Position in the queues is a memory of how much CPU the job has used", "a");

DIAGRAMS["t42-gaming"] = diagram("Adding Up CPU Time Stops the Early-Sleep Trick", 270, () => {
    let s = panel(16, 14, 336, 196, "COUNT RESET ON SLEEP", "r") + panel(368, 14, 336, 196, "COUNT ADDS UP", "g");
    s += mid(184, 58, "greedy: run 9 ms, sleep 1 ms", "w") + mid(536, 58, "greedy: run 9 ms, sleep 1 ms", "w");
    s += card2(64, 72, 240, 40, "after sleep: used = 0", "never reaches 10 ms", "r") + card2(416, 72, 240, 40, "after sleep: used = 9", "1 ms more, then demoted", "g");
    s += card2(64, 124, 240, 40, "stays in top queue", "9 of every 10 ms", "r") + card2(416, 124, 240, 40, "sinks to lower queues", "shares with honest", "g");
    s += pill(104, 174, 160, 26, "done at 121 ms", "r") + pill(456, 174, 160, 26, "done at 280 ms", "g");
    return s;
}, "Charge the total used at a level, not the length of one stretch", "g");

DIAGRAMS["t42-average"] = diagram("The Guess Follows a Change in Behaviour a Few Bursts Late", 300, () => {
    const actual = [6, 4, 6, 4, 13, 13, 13], guess = [10, 8, 6, 6, 5, 9, 11];
    let s = pill(200, 12, 130, 24, "real burst", "b") + pill(390, 12, 130, 24, "guess before it", "a");
    actual.forEach((a, i) => {
        const x = 40 + i * 94;
        s += box(x, 210 - a * 11, 34, a * 11, "b", 3) + mid(x + 17, 204 - a * 11, String(a), "w");
        s += box(x + 38, 210 - guess[i] * 11, 34, guess[i] * 11, "a", 3) + mid(x + 55, 204 - guess[i] * 11, String(guess[i]), "a");
        s += mid(x + 36, 228, "burst " + (i + 1));
    });
    return s + seg(30, 211, 700, 211, "s") + note(700, 40, "alpha = 0.5, ms", "", "end");
}, "next guess = half the last burst + half the old guess; the next one is 12 ms", "b");

DIAGRAMS["t42-lottery"] = diagram("Ticket 300 Falls in ticketd's Range", 230, () => {
    let s = card2(30, 60, 400, 52, "boxoffice", "tickets 0 – 249", "b") + card2(432, 60, 160, 52, "ticketd", "250 – 349", "a") + card2(594, 60, 96, 52, "nightly", "350 – 399", "s");
    s += pill(437, 14, 150, 24, "winner: 300", "p") + arr(512, 40, 512, 57, "p");
    s += mid(230, 138, "count 250: not past 300", "") + mid(512, 138, "count 350: past 300", "g");
    s += arr(330, 134, 430, 134, "a") + mid(360, 164, "400 tickets in total: 62.5%, 25% and 12.5%", "w");
    return s;
}, "Walk the list, add tickets, stop when the count passes the winning number", "p");

DIAGRAMS["t42-stride"] = diagram("One Stride Cycle Gives Exactly 5, 2 and 1 Slices", 270, () => {
    const order = ["box", "tkt", "night", "box", "box", "tkt", "box", "box"];
    const colour = { box: "b", tkt: "a", night: "s" }, name = { box: "boxoffice", tkt: "ticketd", night: "nightly" };
    let s = note(40, 30, "slice by slice (lowest pass runs next)", "w");
    order.forEach((o, i) => { s += card(32 + i * 82, 44, 78, 40, name[o], colour[o], 10.6) + mid(71 + i * 82, 102, String(i + 1)); });
    s += card2(32, 126, 210, 48, "boxoffice: 5 slices", "stride 40 × 5 = 200", "b");
    s += card2(256, 126, 210, 48, "ticketd: 2 slices", "stride 100 × 2 = 200", "a");
    s += card2(480, 126, 210, 48, "nightly: 1 slice", "stride 200 × 1 = 200", "s");
    return s + mid(360, 198, "All passes are 200 again, so the cycle repeats", "g");
}, "Slices are in the ratio of the tickets 250 : 100 : 50 = 5 : 2 : 1", "g");

DIAGRAMS["t42-windows"] = diagram("A Wake-Up Boost Fades One Level per Used Slice", 280, () => {
    const steps = [["waiting", 8, "s"], ["wait ends", 10, "a"], ["1 slice used", 9, "b"], ["2 slices used", 8, "g"], ["3 slices used", 8, "g"]];
    let s = note(20, 24, "thread priority (example boost of 2 levels)", "w");
    steps.forEach(([label, p, k], i) => {
        const x = 70 + i * 126, h = (p - 6) * 36;
        s += box(x, 196 - h, 90, h, k, 4) + mid(x + 45, 188 - h, String(p), "w") + mid(x + 45, 214, label);
        if (i) s += arr(x - 32, 176, x - 6, 176, "s");
    });
    return s + seg(30, 124, 700, 124, "g", "5 4") + note(20, 116, "base 8", "g");
}, "A boost is temporary and never drops the thread below its base priority", "a");
    }

    // ── Topic 43: The Linux Scheduler Inside: Classes, CFS and EEVDF ──
    {
DIAGRAMS["t43-class-order"] = diagram("The Kernel Asks the Classes From the Top Down", 390, () => {
    const rows = [
        ["stop", "kernel only", "r"], ["deadline", "SCHED_DEADLINE", "p"], ["rt", "FIFO and RR, 1 to 99", "a"],
        ["fair", "OTHER, BATCH, IDLE", "g"], ["ext", "SCHED_EXT (BPF)", "b"], ["idle", "nothing else to run", "s"],
    ];
    let s = "";
    rows.forEach(([name, what, k], i) => {
        const y = 18 + i * 48;
        s += card(150, y, 130, 36, name, k) + card(320, y, 220, 36, what, k, 11);
        if (i < rows.length - 1) s += arr(215, y + 38, 215, y + 46, "s");
    });
    s += note(18, 36, "asked first", "w") + note(18, 276, "asked last", "w");
    s += note(556, 180, "boxoffice, ticketd", "g") + note(556, 196, "and nightly", "g");
    return s;
}, "A class runs only when every class above it has nothing to run", "g");

DIAGRAMS["t43-nice-shares"] = diagram("A Weight Is a Share, Not a Rank", 270, () => {
    let s = note(18, 28, "Share of one CPU for the second task; the first task is nice 0 (weight 1024)", "w");
    const rows = [["nice 0 (1024)", 50, "50%"], ["nice 5 (335)", 24.65, "24.65%"], ["nice 10 (110)", 9.7, "9.70%"], ["nice 19 (15)", 1.44, "1.44%"]];
    rows.forEach(([label, v, text], i) => {
        s += bar(150, 50 + i * 40, v, 9, label, text, ["b", "p", "a", "r"][i]);
    });
    return s;
}, "share = my weight / sum of the weights of all tasks that want this CPU");

DIAGRAMS["t43-lag-eligibility"] = diagram("Only Tasks Behind the Average May Run", 280, () => {
    const x = (v) => 170 + v * 130;
    let s = note(18, 28, "vruntime in ms after a few turns (equal weights)", "w");
    s += seg(x(1.333), 44, x(1.333), 196, "p", "5 4") + mid(x(1.333), 212, "V = (1 + 3 + 0) / 3 = 1.33", "p");
    [["boxoffice", 1, "g", "lag +0.33: eligible"], ["ticketd", 3, "r", "lag -1.67: must wait"], ["nightly", 0, "g", "lag +1.33: eligible"]].forEach(([n, v, k, t], i) => {
        const y = 56 + i * 48;
        s += note(18, y + 17, n, "w") + (v ? seg(x(0), y + 13, x(v) - 18, y + 13, k, "", 3) : "") + pill(x(v) - 16, y, 32, 26, String(v), k);
        s += note(590, y + 17, t, k);
    });
    return s;
}, "lag = weight × (V − vruntime); zero or more means eligible");

DIAGRAMS["t43-virtual-deadline"] = diagram("A Shorter Request Comes Due Sooner", 250, () => {
    let s = note(18, 28, "All start at vruntime 0; deadline = slice × 1024 / weight", "w");
    const rows = [["boxoffice, 1 ms", 1, "1", "g"], ["ticketd, 3 ms", 3, "3", "b"], ["nightly, 3 ms, nice 10", 27.93, "27.9", "a"]];
    rows.forEach(([label, v, text, k], i) => {
        s += bar(210, 52 + i * 44, v, 13, label, "deadline " + text, k);
    });
    return s;
}, "Among eligible tasks the earliest deadline wins", "g");

DIAGRAMS["t43-wake-preempt"] = diagram("A Short Request Can Cut In; a Long One Waits", 260, () => {
    let s = note(18, 30, "same slice", "w") + note(18, 130, "shorter slice", "w");
    s += card(130, 40, 260, 34, "ticketd (protected)", "b") + card(392, 40, 150, 34, "boxoffice", "g");
    s += card(130, 140, 90, 34, "ticketd", "b") + card(222, 140, 80, 34, "boxoffice", "g") + card(304, 140, 160, 34, "ticketd", "b");
    s += arr(220, 100, 220, 78, "a") + mid(220, 114, "boxoffice wakes here", "a");
    s += mid(360, 92, "waits for the protected time", "r") + mid(262, 192, "cuts in at once", "g");
    return s;
}, "The shorter slice changes when a task runs, not how much it gets");

DIAGRAMS["t43-autogroup"] = diagram("Nice Is Compared Only Inside a Group", 280, () => {
    let s = card(290, 16, 140, 36, "CPU 3", "b");
    s += arr(330, 54, 190, 90, "a") + arr(390, 54, 530, 90, "a");
    s += panel(60, 92, 260, 120, "session A: 50%", "p") + panel(400, 92, 260, 120, "session B: 50%", "p");
    s += card2(110, 142, 160, 48, "ticketd nice 0", "gets all of A", "g");
    s += card2(450, 142, 160, 48, "nightly nice 10", "gets all of B", "a");
    return s;
}, "To change the split, weigh the groups, not the tasks inside them", "a");
    }

    // ── Topic 44: Multiprocessor Scheduling: Affinity, Balancing, NUMA and Power ──
    {
DIAGRAMS["t44-queues"] = diagram("One Shared Queue Contends, One Queue per CPU Needs Balancing", 300, () => {
    let s = panel(16, 14, 334, 222, "ONE SHARED QUEUE", "r") + panel(370, 14, 334, 222, "ONE QUEUE PER CPU", "g");
    s += card2(108, 56, 150, 46, "queue + 1 lock", "T1 T2 T3 T4", "r");
    for (let i = 0; i < 4; i++) {
        const x = 34 + i * 78;
        s += card(x, 166, 64, 30, `cpu${i}`, "b") + arr(x + 32, 162, 153 + i * 20, 106, "r");
    }
    s += mid(183, 218, "every pick waits for the same lock", "r");
    ["boxoffice", "T1", "idle", "T2"].forEach((t, i) => {
        const x = 386 + i * 78;
        s += card(x, 66, 70, 30, t, i === 2 ? "s" : "b") + arr(x + 35, 100, x + 35, 162, "s") + card(x, 166, 70, 30, `cpu${i}`, "g");
    });
    return s + mid(537, 218, "four locks, but cpu2 can sit empty", "a");
}, "Linux keeps a queue per CPU and moves tasks between queues when they drift apart", "g");

DIAGRAMS["t44-domains"] = diagram("Scheduling Domains Follow the Hardware", 320, () => {
    let s = card2(232, 20, 256, 46, "whole machine", "groups: memory nodes", "p");
    s += card2(92, 108, 220, 46, "node 0: shared L3", "groups: cores", "a") + card2(408, 108, 220, 46, "node 1: shared L3", "groups: cores", "a");
    s += seg(300, 68, 210, 104, "s") + seg(420, 68, 510, 104, "s");
    [24, 188, 382, 546].forEach((x, i) => {
        s += card2(x, 196, 150, 46, `core ${i}`, `CPU ${i * 2} + CPU ${i * 2 + 1}`, "b");
        s += seg(x + 75, 192, i < 2 ? 202 : 518, 158, "s");
    });
    return s + mid(360, 260, "example: 2 nodes, 2 cores each, 2 hardware threads per core", "w");
}, "Low moves keep caches warm; a move between nodes also leaves the memory behind");

DIAGRAMS["t44-mask"] = diagram("A Task Runs on the Overlap of All Limits", 290, () => {
    const row = (y, label, on, k) => note(30, y + 21, label, "w") +
        [0, 1, 2, 3].map((c) => card(250 + c * 106, y, 90, 32, `cpu${c}`, on.includes(c) ? k : "s")).join("");
    let s = row(24, "online CPUs: 0-3", [0, 1, 2, 3], "b") + row(72, "cpuset: 2-3", [2, 3], "a");
    s += row(120, "affinity mask: 0,2", [0, 2], "p") + seg(30, 168, 694, 168, "s", "5 4") + row(182, "may run on: 2", [2], "g");
    return s + mid(360, 232, "grey = not allowed by that limit");
}, "The narrowest combination wins, and most of the narrowing is silent", "g");

DIAGRAMS["t44-smt"] = diagram("Core Scheduling Leaves a Sibling Idle Rather Than Mix Groups", 270, () => {
    let s = panel(16, 14, 334, 188, "SAME COOKIE", "g") + panel(370, 14, 334, 188, "DIFFERENT COOKIES", "r");
    s += card2(34, 64, 140, 50, "thread 0", "task, cookie A", "g") + card2(192, 64, 140, 50, "thread 1", "task, cookie A", "g");
    s += card(34, 140, 298, 36, "one core: shared caches", "b") + seg(104, 116, 104, 136, "g") + seg(262, 116, 262, 136, "g");
    s += card2(388, 64, 140, 50, "thread 0", "task, cookie A", "g") + card2(546, 64, 140, 50, "thread 1", "forced idle", "s");
    s += card(388, 140, 298, 36, "one core: shared caches", "b") + seg(458, 116, 458, 136, "g") + seg(616, 116, 616, 136, "s", "4 4");
    return s + mid(537, 193, "a cookie B task waits", "r");
}, "Isolation between groups is paid for with idle hardware threads", "r");

DIAGRAMS["t44-numa"] = diagram("First Touch Decides Where a Page Lives", 280, () => {
    let s = panel(16, 14, 290, 208, "NODE 0", "b") + panel(414, 14, 290, 208, "NODE 1", "p");
    s += card2(70, 56, 180, 46, "thread A", "writes the page first", "a") + card2(70, 154, 180, 46, "memory 0", "the page is here", "g");
    s += arr(160, 106, 160, 150, "a");
    s += card2(470, 56, 180, 46, "thread B", "reads it later", "r") + card2(470, 154, 180, 46, "memory 1", "not used", "s");
    s += curve("M466 84 C380 90 340 170 256 176", "r");
    return s + mid(360, 112, "remote read", "r") + mid(360, 214, "interconnect");
}, "Let the thread that will use the data be the one that fills it", "g");

DIAGRAMS["t44-power"] = diagram("A Deep Sleep Adds Its Exit Latency to the Next Request", 250, () => {
    let s = note(30, 40, "busy CPU, full speed", "w") + note(30, 122, "quiet CPU, deep idle and half speed", "w");
    s += box(30, 52, 270, 32, "g") + txt(165, 72, "run 2 ms", "#e8eef5");
    s += box(30, 134, 22, 32, "r") + box(56, 134, 540, 32, "a") + txt(326, 154, "run 4 ms", "#e8eef5");
    s += note(30, 188, "wake-up 0.1 ms", "r") + note(596, 188, "total 4.1 ms", "a", "end") + note(300, 104, "total 2 ms", "g", "end");
    return s;
}, "Assumed figures: less load can mean a slower answer", "a");

DIAGRAMS["t44-cost"] = diagram("Moving Wins While the Refill Is Shorter Than the Wait", 240, () => {
    let s = note(30, 46, "wait for cpu1", "w") + bar(200, 30, 2.1, 130, "", "2.1 ms", "a");
    s += note(30, 92, "move, 1 MiB to refill", "w") + bar(200, 76, 1.64, 130, "", "1.64 ms", "g");
    s += note(30, 138, "move, 2 MiB to refill", "w") + bar(200, 122, 3.28, 130, "", "3.28 ms", "r");
    s += seg(473, 22, 473, 168, "s", "5 4");
    return s + mid(473, 182, "waiting time");
}, "Break-even here is 1.28 MiB of data (assumed 100 ns per 64-byte line)", "g");
    }

    // ── Topic 45: Real-Time Scheduling: FIFO, RR, DEADLINE, RM and EDF ──
    {
DIAGRAMS["t45-latency-jitter"] = diagram("Latency Is the Delay, Jitter Is Its Spread", 280, () => {
    let s = note(40, 30, "A timer is due every 10 ms. How late does the thread wake? (illustrative)", "w");
    const late = [["due 10 ms", 0.1, "g"], ["due 20 ms", 0.1, "g"], ["due 30 ms", 4.0, "r"], ["due 40 ms", 0.2, "g"]];
    late.forEach(([label, v, k], i) => { s += bar(130, 48 + i * 40, v, 110, label, v.toFixed(1) + " ms late", k); });
    s += note(130, 220, "worst case = 4.0 ms (wake-up 3).  Jitter here = 4.0 − 0.1 = 3.9 ms", "a");
    return s;
}, "Quote the worst latency; the average hides the one miss that matters", "a");

DIAGRAMS["t45-task-model"] = diagram("One Job: Arrival, Running Time and Deadline", 250, () => {
    const x = (ms) => 90 + ms * 85;
    let s = seg(x(0), 130, x(6.6), 130, "s");
    for (let i = 0; i <= 6; i++) s += seg(x(i), 126, x(i), 134, "s") + mid(x(i), 150, i + " ms");
    s += box(x(0), 92, 170, 34, "a") + mid(x(1), 113, "runs C = 2 ms", "w");
    s += arr(x(0), 46, x(0), 86, "b") + note(x(0) + 8, 58, "job arrives", "b");
    s += arr(x(5), 46, x(5), 122, "r") + note(x(5) - 8, 58, "deadline D = 5 ms", "r", "end") + note(x(5) + 8, 72, "next job", "b");
    s += seg(x(0), 172, x(5), 172, "p") + mid(x(2.5), 190, "period T = 5 ms, so U = 2/5 = 0.4", "p");
    return s;
}, "Each task is three numbers: worst CPU time C, period T, deadline D", "p");

DIAGRAMS["t45-ll-bound"] = diagram("The RM Safe Bound Falls Towards 69%", 330, () => {
    let s = "";
    const rows = [["1 task", 1.0], ["2 tasks", 0.828], ["3 tasks", 0.78], ["4 tasks", 0.757], ["5 tasks", 0.743], ["very many", 0.693]];
    rows.forEach(([label, v], i) => { s += bar(130, 24 + i * 34, v, 420, label, v.toFixed(3), i === 1 ? "a" : "b"); });
    s += note(130, 246, "cues set: U = 0.971, above the 2-task bound 0.828 → not proven", "a");
    return s;
}, "Below the bar: safe. Above it: trace the worst case before deciding", "b");

DIAGRAMS["t45-class-order"] = diagram("A Higher Class Always Runs First", 310, () => {
    let s = card2(60, 22, 420, 40, "stop", "kernel only", "s") + card2(60, 70, 420, 40, "deadline", "SCHED_DEADLINE, earliest deadline", "p");
    s += card2(60, 118, 420, 46, "rt: priority 99 down to 1", "SCHED_FIFO, SCHED_RR", "a");
    s += card2(60, 172, 420, 46, "fair", "boxoffice, ticketd, your shell (priority 0)", "b");
    s += card2(60, 226, 206, 34, "ext", "BPF schedulers", "s") + card2(274, 226, 206, 34, "idle", "nothing to do", "s");
    s += arr(530, 30, 530, 250, "g") + note(546, 130, "picked in", "g") + note(546, 146, "this order", "g");
    return s;
}, "A runnable FIFO thread beats every ordinary thread on that CPU", "a");

DIAGRAMS["t45-cbs-budget"] = diagram("CBS Stops a Task That Overruns Its Budget", 250, () => {
    const x = (ms) => 60 + ms * 46;
    let s = note(60, 30, "runtime 4 ms, deadline = period = 10 ms; this job wants 6 ms", "w");
    s += box(x(0), 70, 184, 40, "a") + mid(x(2), 95, "runs 4 ms", "w");
    s += box(x(4), 70, 276, 40, "r") + mid(x(7), 95, "throttled: budget is empty", "w");
    s += box(x(10), 70, 92, 40, "g") + mid(x(11), 95, "last 2 ms", "w");
    s += seg(x(0), 130, x(13), 130, "s");
    [0, 4, 10, 12].forEach((t) => { s += seg(x(t), 126, x(t), 134, "s") + mid(x(t), 150, t + " ms"); });
    s += arr(x(10), 178, x(10), 158, "g") + mid(x(10), 192, "budget refilled to 4 ms", "g");
    return s;
}, "Other reservations keep their time, whatever this task asks for", "p");

DIAGRAMS["t45-preempt-rt"] = diagram("PREEMPT_RT Lets the Urgent Thread Cut In", 300, () => {
    let s = panel(20, 16, 330, 220, "NORMAL KERNEL", "s") + panel(370, 16, 330, 220, "PREEMPT_RT", "g");
    s += card2(45, 66, 280, 44, "interrupt handler", "runs to the end, cannot be preempted", "r");
    s += arr(185, 112, 185, 140, "s") + card2(45, 144, 280, 44, "priority-80 thread runs", "after waiting for the handler", "a");
    s += card2(395, 66, 280, 44, "tiny first stage", "only wakes the handler thread", "s");
    s += arr(535, 112, 535, 140, "g") + card2(395, 144, 280, 44, "priority-80 thread runs", "handler thread is only priority 50", "g");
    s += mid(185, 214, "longer, less predictable delay", "r") + mid(535, 214, "short, more predictable delay", "g");
    return s;
}, "Most spinlocks also become preemptible locks with priority inheritance", "g");
    }

    // ── Topic 46: CPU Limits for Containers: cgroups, Throttling and sched_ext ──
    {
DIAGRAMS["t46-group-vs-task"] = diagram("Groups Stop Thread Count From Buying CPU Time", 290, () => {
    let s = panel(20, 16, 330, 208, "PER TASK (NO GROUPS)", "r");
    s += bar(130, 76, 20, 2.2, "boxoffice x1", "20 %", "b");
    s += bar(130, 116, 80, 2.2, "nightly x4", "80 %", "a");
    s += mid(185, 176, "5 tasks, 20 % each", "w") + mid(185, 198, "more threads = more CPU", "r");
    s += panel(370, 16, 330, 208, "PER GROUP, EQUAL WEIGHT", "g");
    s += bar(480, 76, 50, 2.2, "boxoffice x1", "50 %", "b");
    s += bar(480, 116, 50, 2.2, "nightly x4", "50 %", "a");
    s += mid(535, 176, "4 tasks share one half", "w") + mid(535, 198, "12.5 % each", "g");
    return s;
}, "Weight is divided between groups first, then between the tasks of each group", "g");

DIAGRAMS["t46-tree"] = diagram("Weights Divide Only Among Siblings", 270, () => {
    let s = card2(270, 18, 180, 48, "lantern.slice", "one CPU to divide", "p");
    const kids = [[20, "boxoffice.service", "200 / 320 = 62.5 %", "a"], [270, "ticketd.service", "100 / 320 = 31.25 %", "b"], [520, "nightly.service", "20 / 320 = 6.25 %", "s"]];
    for (const [x, name, share, k] of kids) {
        s += arr(360, 68, x + 90, 120, "s");
        s += card2(x, 124, 180, 52, name, share, k);
    }
    s += mid(110, 200, "cpu.weight 200", "a") + mid(360, 200, "cpu.weight 100", "b") + mid(610, 200, "cpu.weight 20", "");
    return s;
}, "All three busy: parts follow the weights. One asleep: the others split its part", "p");

DIAGRAMS["t46-translate"] = diagram("A Request Becomes a Weight, a Limit a Quota", 260, () => {
    let s = card2(20, 40, 150, 52, "requests.cpu", "500m", "b");
    s += arr(174, 66, 226, 66, "p") + card2(230, 40, 190, 52, "512 shares", "500 x 1024 / 1000", "p");
    s += arr(424, 66, 486, 66, "g") + card2(490, 40, 210, 52, "cpu.weight", "20 or 59, by runtime", "g");
    s += card2(20, 138, 150, 52, "limits.cpu", "2000m", "b");
    s += arr(174, 164, 226, 164, "p") + card2(230, 138, 190, 52, "200000 us", "2000 x 100000 / 1000", "p");
    s += arr(424, 164, 486, 164, "g") + card2(490, 138, 210, 52, "cpu.max", "200000 100000", "g");
    return s;
}, "Weight acts only under competition. Quota acts always", "g");

DIAGRAMS["t46-timeline"] = diagram("Four Threads Spend a One-CPU Limit in 25 ms", 300, () => {
    const x = (ms) => 80 + ms * 3;
    let s = "";
    ["T1", "T2", "T3", "T4"].forEach((name, i) => {
        const y = 40 + i * 40;
        s += note(30, y + 18, name, "w");
        for (const p of [0, 100]) {
            s += box(x(p), y, 73, 28, "a") + txt(x(p) + 37, y + 18, "run", "#fbbf24", 11);
            s += box(x(p + 25) + 2, y, 221, 28, "r") + txt(x(p + 25) + 112, y + 18, "throttled", "#fca5a5", 11);
        }
    });
    for (const [ms, label] of [[0, "0"], [25, "25"], [100, "100"], [125, "125"], [200, "200 ms"]]) s += mid(x(ms), 222, label);
    return s + mid(360, 24, "quota 100 ms per 100 ms period, 4 threads");
}, "Average use is exactly 1 CPU, yet the group is stopped 75 ms in every 100", "r");

DIAGRAMS["t46-views"] = diagram("A Quota Is Invisible to a CPU Count", 250, () => {
    let s = card2(20, 78, 170, 56, "64 CPU host", "limit 2.5 CPUs", "p");
    const rows = [[20, "os.cpus().length", "64: the machine", "r"], [84, "availableParallelism()", "2: rounds down", "g"], [148, "Go 1.25 GOMAXPROCS", "3: rounds up", "g"]];
    for (const [y, name, value, k] of rows) {
        s += arr(194, 106, 296, y + 24, "s");
        s += card(300, y, 200, 48, name, "b");
        s += arr(504, y + 24, 536, y + 24, k);
        s += card(540, y, 164, 48, value, k);
    }
    return s;
}, "Size thread pools from the limit, not from the number of CPUs you can see", "b");

DIAGRAMS["t46-psi"] = diagram("Pressure Counts Waiting, Not Running", 270, () => {
    let s = panel(20, 16, 330, 186, "4 CPUs, 4 RUNNABLE TASKS", "g");
    for (let i = 0; i < 4; i++) s += card(36 + i * 76, 66, 68, 34, "runs", "a");
    s += mid(185, 138, "nobody waits", "w") + mid(185, 168, "usage 100 %, some = 0 %", "g");
    s += panel(370, 16, 330, 186, "4 CPUs, 6 RUNNABLE TASKS", "r");
    for (let i = 0; i < 4; i++) s += card(386 + i * 76, 66, 68, 34, "runs", "a");
    for (let i = 0; i < 2; i++) s += card(386 + i * 76, 112, 68, 34, "waits", "r");
    s += mid(620, 132, "queue", "r") + mid(535, 178, "usage 100 %, some close to 100 %", "w");
    return s;
}, "Same utilisation, different pressure: only the second machine is short of CPU", "b");

DIAGRAMS["t46-scx"] = diagram("A Broken BPF Scheduler Cannot Take the Machine With It", 280, () => {
    let s = card2(30, 44, 180, 56, "fair scheduler", "the normal one", "g");
    s += card2(510, 44, 180, 56, "BPF scheduler", "your policy decides", "a");
    s += arr(214, 58, 506, 58, "a") + mid(360, 46, "load", "a");
    s += arr(506, 88, 214, 88, "r") + mid(360, 108, "unload, or abort", "r");
    s += card(510, 152, 180, 40, "error in scheduler", "r") + card(310, 152, 180, 40, "runnable task stalls", "r") + card(110, 152, 180, 40, "SysRq-S", "r");
    s += mid(360, 218, "any of these sends every task back to the fair scheduler", "w");
    return s;
}, "The kernel keeps the last word: the fallback needs no help from the BPF program", "g");
    }

    // ── Topic 47: Segmentation, Fragmentation and Free-Space Management ──
    {
DIAGRAMS["t47-base-bounds"] = diagram("One Check, One Addition", 250, () => {
    let s = note(40, 34, "registers: base = 16384, bounds = 4096", "w");
    s += card2(40, 52, 130, 46, "address 3000", "from boxoffice", "b") + arr(174, 75, 236, 75, "a");
    s += card2(240, 52, 150, 46, "3000 < 4096", "check passes", "p") + arr(394, 75, 476, 75, "g");
    s += card2(480, 52, 200, 46, "16384 + 3000 = 19384", "RAM address", "g");
    s += card2(40, 126, 130, 46, "address 4400", "from boxoffice", "b") + arr(174, 149, 236, 149, "a");
    s += card2(240, 126, 150, 46, "4400 < 4096", "check fails", "p") + arr(394, 149, 476, 149, "r");
    s += card2(480, 126, 200, 46, "fault", "kernel takes over", "r");
    return s;
}, "The program never sees the base: it can be loaded anywhere", "g");

DIAGRAMS["t47-segments"] = diagram("Each Segment Lives Where There Is Room", 300, () => {
    let s = panel(30, 14, 250, 222, "virtual (16 KiB)", "b");
    s += card(50, 52, 210, 34, "code 0 to 2 KiB  r-x", "b");
    s += card(50, 90, 210, 34, "heap 4 to 7 KiB  rw-", "a");
    s += card(50, 128, 210, 44, "gap: nothing mapped", "s");
    s += card(50, 176, 210, 34, "stack 14 to 16 KiB  rw-", "p");
    s += panel(440, 14, 250, 222, "physical RAM", "g");
    s += card(460, 52, 210, 34, "stack 26 to 28 KiB", "p");
    s += card(460, 100, 210, 34, "code 32 to 34 KiB", "b");
    s += card(460, 148, 210, 34, "heap 34 to 37 KiB", "a");
    s += arr(264, 69, 456, 117, "b") + arr(264, 107, 456, 165, "a") + arr(264, 193, 456, 71, "p");
    return s;
}, "One base and size per piece; the gap costs no RAM", "g");

DIAGRAMS["t47-fragmentation"] = diagram("Waste Inside a Block or Between Blocks", 270, () => {
    let s = note(30, 30, "internal: a fixed 16 KiB slot", "w");
    s += card(30, 42, 250, 36, "program: 10 KiB used", "b") + card(280, 42, 150, 36, "6 KiB wasted", "r");
    s += note(30, 114, "external: variable blocks, 24 KiB free in three holes", "w");
    const row = [["OS 16", 160, "s"], ["free 8", 80, "g"], ["used 8", 80, "b"], ["free 8", 80, "g"], ["used 8", 80, "b"], ["free 8", 80, "g"], ["used 8", 80, "b"]];
    let x = 30;
    for (const [l, w, k] of row) { s += card(x, 126, w - 4, 36, l, k); x += w; }
    s += card(30, 176, 300, 34, "request: one 20 KiB segment", "a") + arr(334, 193, 396, 193, "r");
    s += card(400, 176, 270, 34, "fails: largest hole is 8 KiB", "r");
    return s;
}, "Total free memory is not the largest free block", "r");

DIAGRAMS["t47-boundary-tags"] = diagram("Tags at Both Ends Find Neighbours at Once", 270, () => {
    const block = (x, label, state, k) => card(x, 56, 44, 40, "tag", "p") + card(x + 46, 56, 118, 40, label, k) + card(x + 166, 56, 44, 40, "tag", "p") + mid(x + 105, 46, state, "w");
    let s = block(30, "108 bytes", "left: free", "g") + block(255, "108 bytes", "being freed", "a") + block(480, "3880 bytes", "right: free", "g");
    s += curve("M278 100 C270 134 228 134 218 100", "a") + curve("M444 100 C452 134 494 134 502 100", "a");
    s += mid(248, 146, "read the tag just before", "a") + mid(473, 146, "read the tag just after", "a");
    s += card(180, 164, 360, 36, "one free block: 108 + 108 + 3880 = 4096", "g");
    return s;
}, "No list search: both neighbours are found in constant time", "g");

DIAGRAMS["t47-fits"] = diagram("One Request, Four Policies, Three Holes", 270, () => {
    let s = note(30, 30, "request: 212 KiB   (bar = hole size in KiB)", "w");
    const holes = [["hole 1", 100, "s", "too small"], ["hole 2", 500, "a", "first fit, next fit"], ["hole 3", 200, "s", "too small"], ["hole 4", 300, "g", "best fit"], ["hole 5", 600, "p", "worst fit"]];
    holes.forEach(([name, size, k, who], i) => {
        const y = 46 + i * 34;
        s += bar(110, y, size, 0.66, name, String(size), k) + note(570, y + 15, who, k === "s" ? "" : k);
    });
    return s;
}, "Same request, same holes: the policy decides what is left over", "p");

DIAGRAMS["t47-buddy-split"] = diagram("Halve Until It Fits: 100 KiB Takes a 128 KiB Block", 280, () => {
    const W = 640, X = 40;
    const rows = [[["1024", 1, "p"]], [["512 @0", 0.5, "p"], ["512 free @512", 0.5, "s"]], [["256 @0", 0.25, "p"], ["256 free", 0.25, "s"], ["512 free", 0.5, "s"]], [["A 128", 0.125, "g"], ["128 free", 0.125, "s"], ["256 free @256", 0.25, "s"], ["512 free @512", 0.5, "s"]]];
    let s = "";
    rows.forEach((r, i) => {
        let x = X;
        for (const [l, f, k] of r) { s += card(x, 22 + i * 50, W * f - 4, 34, l, k); x += W * f; }
    });
    return s;
}, "Each split leaves one free buddy on the list for its size", "g");
    }

    // ── Topic 48: Multi-Level Page Tables and the x86-64 Address Space ──
    {
DIAGRAMS["t48-flat"] = diagram("A Flat Table Pays for Every Page That Could Exist", 250, () => {
    let s = panel(16, 14, 336, 178, "FLAT TABLE, 48-BIT", "r");
    s += card2(36, 62, 296, 46, "2^36 entries x 8 bytes", "one row per possible page", "p");
    s += card2(36, 130, 296, 46, "512 GiB per process", "more than 16 GiB of RAM", "r");
    s += arr(184, 110, 184, 126, "r");
    s += panel(368, 14, 336, 178, "TREE, ONE PAGE MAPPED", "g");
    s += card2(388, 62, 296, 46, "PGD, PUD, PMD, PTE table", "one table per level", "b");
    s += card2(388, 130, 296, 46, "4 x 4 KiB = 16 KiB", "empty ranges have no tables", "g");
    s += arr(536, 110, 536, 126, "g");
    return s;
}, "A tree pays only for the regions in use", "g");

DIAGRAMS["t48-walk"] = diagram("Four Indexes Lead From CR3 to One Byte", 270, () => {
    let s = note(20, 30, "address 0x00007ffd1234abcd", "w");
    const parts = [["bits 47-39", "255", "b"], ["bits 38-30", "500", "b"], ["bits 29-21", "145", "b"], ["bits 20-12", "330", "b"], ["offset", "0xbcd", "p"]];
    parts.forEach((p, i) => { s += card2(20 + i * 138, 44, 124, 44, p[1], p[0], p[2]); });
    s += card2(20, 140, 110, 46, "CR3", "register", "p");
    ["PGD", "PUD", "PMD", "PTE"].forEach((n, i) => {
        const x = 162 + i * 112;
        s += card2(x, 140, 80, 46, n, "entry " + [255, 500, 145, 330][i], "a");
        s += arr(x - 28, 163, x - 4, 163, "a");
    });
    s += card2(610, 140, 96, 46, "frame", "+ 0xbcd", "g") + arr(580, 163, 606, 163, "g");
    return s + mid(360, 208, "each level is read from RAM: four reads, then the data", "");
}, "Each index picks one of 512 entries; the offset is copied unchanged", "a");

DIAGRAMS["t48-pte"] = diagram("Eight Flags Decide What a Page May Do", 280, () => {
    let s = note(20, 30, "entry 0x8000000123456067", "w");
    s += card2(20, 44, 90, 46, "bit 63", "NX = 1", "r");
    s += card2(118, 44, 130, 46, "bits 62-52", "keys, software", "s");
    s += card2(256, 44, 272, 46, "bits 51-12", "frame 0x123456", "p");
    s += card2(536, 44, 168, 46, "bits 11-0", "0x067", "b");
    const flags = [["bit 0", "present 1", "g"], ["bit 1", "writable 1", "g"], ["bit 2", "user 1", "g"], ["bit 5", "accessed 1", "a"], ["bit 6", "dirty 1", "a"], ["bit 7", "large 0", "s"], ["bit 8", "global 0", "s"]];
    s += note(20, 122, "the low bits, one by one", "");
    flags.forEach((f, i) => { s += card2(20 + i * 98, 134, 90, 46, f[1], f[0], f[2]); });
    s += mid(360, 208, "a user data page: may be read and written, may not be executed", "g");
    return s;
}, "Present, writable, user and NX protect; accessed and dirty report back", "b");

DIAGRAMS["t48-sparse"] = diagram("Three Small Islands Need Ten Tables", 320, () => {
    let s = card(300, 16, 120, 34, "PGD (1)", "a");
    const cols = [[130, "code", "entry 171"], [360, "library", "entry 254"], [590, "stack", "entry 255"]];
    cols.forEach(([x, name, e]) => {
        s += arr(360 + (x - 360) * 0.15, 52, x, 82, "a");
        s += card2(x - 70, 86, 140, 40, "PUD table", "from PGD " + e, "b");
        s += arr(x, 128, x, 142, "s");
        s += card(x - 70, 146, 140, 32, "PMD table", "b");
        s += arr(x, 180, x, 194, "s");
        s += card(x - 70, 198, 140, 32, "PTE table", "b");
        s += mid(x, 250, name + " page", "g");
    });
    return s;
}, "1 + 3 chains of 3 = 10 tables = 40 KiB, out of a 128 TiB space", "g");

DIAGRAMS["t48-map"] = diagram("One Address Space, Two Halves and a Hole", 330, () => {
    let s = note(20, 30, "start address", "") + note(250, 30, "region (4-level paging)", "");
    const rows = [
        ["0xffffffff80000000", "kernel text, 512 MiB", "p"],
        ["0xffffc90000000000", "vmalloc area, 32 TiB", "p"],
        ["0xffff888000000000", "direct map of all RAM, 64 TiB", "p"],
        ["0x0000800000000000", "non-canonical hole: any use faults", "r"],
        ["0x0000000000000000", "user space, about 128 TiB, per process", "g"],
    ];
    rows.forEach(([a, label, k], i) => {
        const y = 42 + i * 44;
        s += note(20, y + 22, a, "w") + card(250, y, 450, 36, label, k);
    });
    return s + mid(360, 274, "higher addresses are drawn at the top", "");
}, "Kernel above, user below; the User bit closes the kernel half to programs", "p");

DIAGRAMS["t48-inverted"] = diagram("A Tree Is Indexed by Page, an Inverted Table by Frame", 260, () => {
    let s = panel(16, 14, 336, 188, "TREE (x86-64, ARM64)", "b");
    s += card2(36, 62, 296, 44, "page number", "cut into indexes", "a");
    s += arr(184, 108, 184, 134, "a");
    s += card2(36, 138, 296, 44, "entry gives the frame", "one tree per process", "g");
    s += panel(368, 14, 336, 188, "INVERTED", "p");
    s += card2(388, 62, 296, 44, "hash(process, page)", "then follow the chain", "p");
    s += arr(536, 108, 536, 134, "p");
    s += card2(388, 138, 296, 44, "matching row number is the frame", "one row per frame of RAM", "g");
    return s;
}, "Inverted tables grow with RAM; trees grow with the address space in use", "b");
    }

    // ── Topic 49: The TLB, PCID and Huge Pages ──
    {
DIAGRAMS["t49-lookup"] = diagram("A Miss Costs a Walk, a Hit Does Not", 290, () => {
    let s = card2(20, 40, 120, 48, "boxoffice", "reads address", "b") + arr(142, 64, 196, 64, "a");
    s += card2(200, 40, 150, 48, "TLB", "page cached?", "p");
    s += arr(352, 64, 536, 64, "g") + mid(444, 54, "hit: no walk", "g");
    s += card2(540, 40, 160, 48, "frame in RAM", "read the data", "g");
    s += arr(275, 90, 275, 136, "r") + note(284, 116, "miss", "r");
    const names = ["level 4", "level 3", "level 2", "level 1"];
    names.forEach((n, i) => {
        const x = 200 + i * 112;
        s += card2(x, 140, 88, 46, n, "1 read", "a");
        if (i < 3) s += arr(x + 90, 163, x + 108, 163, "a");
    });
    s += seg(620, 138, 620, 116, "g") + seg(620, 116, 330, 116, "g") + arr(330, 116, 330, 92, "g") + note(440, 108, "fill the TLB", "g");
    s += mid(360, 214, "walk caches can skip upper levels", "");
    return s;
}, "Hit: 1 memory read. Full walk: 4 table reads, then the data read", "a");

DIAGRAMS["t49-reach"] = diagram("The Same Memory Needs 512 Times Fewer Entries", 240, () => {
    let s = note(20, 42, "boxoffice: 180 MiB of memory; illustrative TLB of 1,536 entries", "w");
    s += card(20, 60, 130, 34, "4 KiB pages", "b") + card(170, 60, 340, 34, "46,080 entries needed", "r") + card(530, 60, 170, 34, "reach 6 MiB", "r");
    s += card(20, 118, 130, 34, "2 MiB pages", "b") + card(170, 118, 120, 34, "90 entries", "g") + card(530, 118, 170, 34, "reach 3 GiB", "g");
    s += note(304, 139, "fits with room to spare", "g");
    s += mid(360, 176, "reach = entries × page size", "w");
    return s;
}, "Bigger pages raise the reach without a bigger TLB", "g");

DIAGRAMS["t49-asid"] = diagram("A Tag Lets Two Processes Share One TLB", 260, () => {
    let s = note(150, 38, "TLB entries (example numbers)", "w");
    const row = (y, cells, k) => cells.map((c, i) => card(150 + i * 140, y, 130, 30, c, k)).join("");
    s += row(48, ["ASID", "virtual page", "frame"], "s");
    s += row(86, ["1", "0x12", "frame 5"], "b");
    s += row(124, ["2", "0x12", "frame 9"], "p");
    s += card2(20, 162, 210, 44, "CPU runs ticketd", "current ASID = 2", "a");
    s += arr(232, 184, 336, 184, "a") + card2(340, 162, 230, 44, "look up page 0x12", "only tag 2 matches", "g");
    return s;
}, "Same virtual page, different tags, different frames: no flush needed", "b");

DIAGRAMS["t49-shootdown"] = diagram("One Unmap, Every Running CPU Is Interrupted", 310, () => {
    let s = lanes([[90, "CPU 0", "a"], [270, "CPU 1", "b"], [450, "CPU 2", "b"], [630, "CPU 3", "b"]], 14, 240, 120);
    s += note(20, 66, "1. unmap, flush own TLB", "a");
    [270, 450, 630].forEach((x, i) => {
        const y = 96 + i * 26;
        s += arr(90, y, x - 4, y, "r") + note(100, y - 5, "IPI to CPU " + (i + 1), "r");
    });
    s += card(212, 160, 116, 28, "flush", "p") + card(392, 160, 116, 28, "flush", "p") + card(572, 160, 116, 28, "flush", "p");
    s += arr(270, 204, 94, 204, "g", "4 4") + note(100, 199, "CPU 1 done", "g") + arr(630, 232, 94, 232, "g", "4 4") + note(100, 227, "CPUs 2 and 3 done", "g");
    s += note(20, 254, "2. only now may the frame be reused", "g");
    return s;
}, "The cost grows with the number of CPUs running the process", "r");

DIAGRAMS["t49-two-ways"] = diagram("Reserved Pool or Best Effort", 280, () => {
    let s = panel(20, 20, 330, 190, "hugetlbfs: reserved", "p") + panel(370, 20, 330, 190, "THP: transparent", "b");
    s += card(40, 66, 290, 34, "admin sets pages aside", "p") + card(390, 66, 290, 34, "ordinary memory, no new code", "b");
    s += card(40, 112, 290, 34, "program asks: MAP_HUGETLB", "p") + card(390, 112, 290, 34, "kernel tries 2 MiB at a fault", "b");
    s += card(40, 158, 290, 34, "pool empty: ENOMEM", "r") + card(390, 158, 290, 34, "none free: small pages", "g");
    return s;
}, "The pool gives a guarantee; THP gives convenience", "p");

DIAGRAMS["t49-sizes"] = diagram("Bigger Pages: Fewer Faults, More Waste", 270, () => {
    let s = note(20, 40, "page size", "w") + note(190, 40, "faults to fill 64 MiB", "w") + note(470, 40, "given for 1 touched byte", "w");
    [["4 KiB", "16,384", "4 KiB", "b"], ["16 KiB mTHP", "4,096", "16 KiB", "p"], ["64 KiB mTHP", "1,024", "64 KiB", "p"], ["2 MiB THP", "32", "2 MiB", "a"]].forEach((r, i) => {
        const y = 52 + i * 40;
        s += card(20, y, 140, 30, r[0], r[3]) + card(190, y, 240, 30, r[1], "g") + card(470, y, 230, 30, r[2], "r");
    });
    return s;
}, "Middle sizes keep much of the gain with far less waste", "p");
    }

    // ── Topic 50: Page Faults, Demand Paging and Copy-on-Write in Depth ──
    {
DIAGRAMS["t50-fault-tree"] = diagram("Permission First, Then What Is Attached", 320, () => {
    let s = card2(24, 30, 140, 46, "page fault", "write at address A", "a");
    s += arr(168, 53, 200, 53, "a");
    s += card2(204, 30, 140, 46, "VMA holds A?", "look in maple tree", "p");
    s += arr(348, 53, 392, 53, "a") + mid(370, 44, "yes", "g");
    s += card2(396, 30, 140, 46, "access allowed?", "read / write / run", "p");
    s += arr(274, 80, 274, 118, "r") + note(282, 102, "no", "r");
    s += arr(466, 80, 320, 118, "r") + note(410, 102, "no", "r");
    s += card2(204, 122, 140, 46, "signal", "SIGSEGV", "r");
    s += arr(540, 53, 612, 53, "g") + arr(612, 53, 612, 150, "g") + mid(576, 44, "yes", "g");
    s += mid(612, 168, "what is in the entry?", "w");
    s += seg(90, 190, 612, 190, "g") + seg(612, 176, 612, 190, "g");
    const ends = [[24, "empty, anon", "zero page or new"], [164, "empty, file", "from page cache"], [304, "swapped", "read from swap"], [444, "read-only", "copy-on-write"], [584, "file past EOF", "SIGBUS"]];
    ends.forEach(([x, a, b], i) => {
        s += arr(x + 56, 190, x + 56, 208, i === 4 ? "r" : "g") + card2(x, 212, 112, 46, a, b, i === 4 ? "r" : "g");
    });
    return s;
}, "A fault is repaired and retried, or it ends in a signal", "g");

DIAGRAMS["t50-minor-major"] = diagram("A Major Fault Waits for the Disk", 240, () => {
    let s = note(24, 42, "minor: the data is in memory, or the page is new", "g");
    s += card(24, 52, 90, 34, "fault", "a") + arr(118, 69, 140, 69, "a") + card(144, 52, 150, 34, "attach a frame", "p") + arr(298, 69, 320, 69, "g") + card(324, 52, 90, 34, "retry", "g");
    s += note(424, 73, "about 1.6 µs on test machine", "");
    s += note(24, 112, "major: the data is only on disk", "r");
    s += card(24, 122, 90, 34, "fault", "a") + arr(118, 139, 140, 139, "a") + card(144, 122, 150, 34, "start a read", "p") + arr(298, 139, 320, 139, "r") + card(324, 122, 200, 34, "thread sleeps", "r") + arr(528, 139, 550, 139, "g") + card(554, 122, 90, 34, "retry", "g");
    s += mid(424, 172, "storage round trip: far longer", "r");
    return s;
}, "Readahead and prefaulting exist to avoid the sleeping box", "b");

DIAGRAMS["t50-cow-fork"] = diagram("fork() Shares Frames Until Someone Writes", 300, () => {
    let s = panel(16, 14, 334, 214, "AFTER FORK", "b") + panel(370, 14, 334, 214, "AFTER PARENT WRITES PAGE 1", "a");
    s += card2(34, 60, 110, 44, "parent", "page 1: r only", "b") + card2(34, 156, 110, 44, "child", "page 1: r only", "b");
    s += card2(220, 108, 112, 44, "frame 7", "seats: F7 free", "p");
    s += arr(148, 84, 216, 120, "b") + arr(148, 176, 216, 140, "b");
    s += card2(388, 60, 110, 44, "parent", "page 1: rw", "a") + card2(388, 156, 110, 44, "child", "page 1: r only", "b");
    s += card2(574, 60, 112, 44, "frame 9", "copy, F7 sold", "g") + card2(574, 156, 112, 44, "frame 7", "F7 still free", "p");
    s += arr(502, 82, 570, 82, "a") + arr(502, 178, 570, 178, "b") + arr(630, 152, 630, 108, "g", "5 4") + note(624, 134, "copied", "g", "end");
    return s;
}, "Only the written page is copied; the child keeps the old contents", "g");

DIAGRAMS["t50-private-file"] = diagram("A Private Write Copies, a Shared Write Changes", 270, () => {
    let s = card2(40, 40, 150, 46, "private mapping", "writes P", "a") + card2(40, 130, 150, 46, "shared mapping", "writes X", "p");
    s += card2(300, 130, 150, 46, "page cache", "page of screen1.map", "b") + card2(540, 130, 140, 46, "file on disk", "screen1.map", "s");
    s += card2(300, 40, 150, 46, "anonymous copy", "holds P", "g");
    s += arr(194, 63, 296, 63, "a") + mid(245, 54, "own copy", "g");
    s += arr(194, 153, 296, 153, "a") + mid(245, 144, "in place", "");
    s += arr(375, 126, 375, 90, "s", "5 4") + note(383, 112, "copied on first write", "");
    s += arr(454, 153, 536, 153, "g") + mid(495, 144, "written back", "");
    return s;
}, "Private writes never reach the file; shared writes do", "g");

DIAGRAMS["t50-stack-guard"] = diagram("The Stack Grows by Faulting, Then Hits a Wall", 310, () => {
    let s = card2(220, 20, 220, 44, "stack VMA", "in use", "g");
    s += box(220, 68, 220, 40, "a") + mid(330, 92, "touch below it: VMA grows", "w");
    s += box(220, 112, 220, 52, "s") + mid(330, 142, "free, up to ulimit -s (8 MiB)", "");
    s += box(220, 168, 220, 38, "r") + mid(330, 191, "guard gap: 256 pages = 1 MiB", "w");
    s += card(220, 210, 220, 36, "next mapping below", "b");
    s += arr(480, 40, 480, 160, "a") + note(492, 96, "grows downwards", "a") + note(492, 114, "one fault at a time", "");
    s += arr(180, 188, 216, 188, "r") + note(176, 184, "too deep:", "r", "end") + note(176, 200, "SIGSEGV", "r", "end");
    return s;
}, "Growth stops at the size limit or the gap, whichever comes first", "r");

DIAGRAMS["t50-uffd"] = diagram("Your Thread Acts as the Pager", 300, () => {
    let s = lanes([[110, "reader thread", "b"], [360, "kernel", "p"], [610, "pager thread", "g"]], 10, 240, 150);
    s += msg(110, 360, 76, "touch p: fault", "a") + msg(360, 610, 110, "read(uffd): message", "p");
    s += note(30, 138, "sleeps", "r");
    s += msg(610, 360, 164, "UFFDIO_COPY", "g") + msg(360, 110, 204, "page installed, wake", "g");
    return s;
}, "The kernel only forwards the fault; your code supplies the page", "p");
    }

    // ── Topic 51: mmap, Shared Mappings and Process Memory Maps ──
    {
DIAGRAMS["t51-four-kinds"] = diagram("Two Choices Give Four Kinds of Mapping", 270, () => {
    let s = mid(290, 28, "MAP_PRIVATE: my writes stay mine", "w", 11) + mid(560, 28, "MAP_SHARED: others see my writes", "w", 11);
    s += note(20, 77, "file-backed", "b", "start", 11) + note(20, 165, "anonymous", "p", "start", 11);
    s += card2(160, 46, 260, 62, "libc code and data", "writes make a private copy", "b");
    s += card2(430, 46, 260, 62, "screen1.map", "writes reach the file", "a");
    s += card2(160, 132, 260, 62, "heap growth, stacks", "zero pages, copy on write", "p");
    s += card2(430, 132, 260, 62, "shared memory", "parent and children see it", "g");
    return s;
}, "Pick the backing first, then decide who must see a write", "b");

DIAGRAMS["t51-fixed"] = diagram("MAP_FIXED Overwrites, NOREPLACE Refuses", 250, () => {
    let s = card2(30, 38, 190, 50, "seat map page", "already mapped", "b") + arr(222, 63, 306, 63, "r");
    s += card2(310, 38, 190, 50, "MAP_FIXED", "same address", "r") + arr(502, 63, 536, 63, "r");
    s += card2(540, 38, 150, 50, "empty page", "data gone", "r");
    s += card2(30, 130, 190, 50, "seat map page", "already mapped", "b") + arr(222, 155, 306, 155, "a");
    s += card2(310, 130, 190, 50, "FIXED_NOREPLACE", "same address", "a") + arr(502, 155, 536, 155, "g");
    s += card2(540, 130, 150, 50, "EEXIST", "data kept", "g");
    return s;
}, "Use NOREPLACE unless you reserved the whole range yourself", "a");

DIAGRAMS["t51-split"] = diagram("One mprotect Call Can Turn One VMA into Three", 250, () => {
    let s = note(20, 34, "before: 1 VMA", "w");
    s += cells(["rw", "rw", "rw", "rw", "rw", "rw", "rw", "rw"], 160, 40, 60, { k: "b", idx: true });
    s += arr(400, 98, 400, 124, "a") + note(412, 116, "mprotect(page 3, PROT_READ)", "a");
    s += note(20, 130, "after: 3 VMAs", "w");
    s += cells(["rw", "rw", "rw", "r-", "rw", "rw", "rw", "rw"], 160, 136, 60, { k: "b", hl: { 3: "a" } });
    s += mid(250, 188, "VMA 1: pages 0-2") + mid(370, 188, "VMA 2", "a") + mid(520, 188, "VMA 3: pages 4-7");
    return s;
}, "A VMA has one set of permissions, so a change in the middle splits it", "a");

DIAGRAMS["t51-advice"] = diagram("DONTNEED Drops the Page Now, FREE Only Offers It", 260, () => {
    let s = note(20, 45, "MADV_DONTNEED", "a", "start", 11.5);
    s += card2(160, 28, 150, 46, "page holds X", "in RAM", "b") + arr(312, 51, 366, 51, "a");
    s += card2(370, 28, 150, 46, "page freed", "at once", "r") + arr(522, 51, 556, 51, "s");
    s += card2(560, 28, 140, 46, "read gives 0", "new zero page", "s");
    s += note(20, 140, "MADV_FREE", "p", "start", 11.5);
    s += card2(160, 122, 150, 46, "page holds X", "in RAM", "b") + arr(312, 145, 366, 145, "p");
    s += card2(370, 122, 150, 46, "marked lazy", "still in RAM", "p");
    s += arr(522, 134, 556, 122, "r") + card2(560, 96, 140, 46, "short of memory", "dropped: reads 0", "r");
    s += arr(522, 156, 556, 170, "g") + card2(560, 154, 140, 46, "you write Y first", "page is kept", "g");
    return s;
}, "After DONTNEED the old data is gone; after FREE it may or may not be", "p");

DIAGRAMS["t51-ticketd-map"] = diagram("A Toy Memory Map of ticketd", 310, () => {
    let s = note(20, 30, "high addresses", "") + note(20, 248, "low addresses", "");
    const row = (y, addr, name, what, k) => note(250, y + 22, addr, "", "end") + card(264, y, 170, 36, name, k) + note(450, y + 22, what, "");
    s += row(26, "0x7ffc00000000", "stack", "rw-p, anonymous", "p");
    s += row(82, "0x7f0000000000", "libc.so.6", "r-xp code, file-backed", "g");
    s += row(158, "0x03000000", "heap", "rw-p, anonymous", "a");
    s += row(214, "0x00400000", "program code", "r-xp, file-backed", "b");
    s += seg(349, 122, 349, 154, "s", "4 4") + note(362, 142, "unmapped: a touch is SIGSEGV", "r");
    return s;
}, "Each line of /proc/PID/maps is one of these boxes", "b");

DIAGRAMS["t51-libc"] = diagram("One Copy of libc Code Serves Three Processes", 260, () => {
    let s = card2(30, 26, 190, 48, "boxoffice", "page table", "b") + card2(265, 26, 190, 48, "ticketd", "page table", "b") + card2(500, 26, 190, 48, "nightly", "page table", "b");
    s += arr(125, 76, 290, 134, "g") + arr(360, 76, 360, 134, "g") + arr(595, 76, 430, 134, "g");
    s += card2(230, 138, 260, 52, "libc code frames", "one copy in the page cache", "g");
    s += note(510, 160, "RSS counts it 3 times", "r") + note(510, 178, "PSS gives a third to each", "g");
    return s;
}, "Read-only code is shared; written data gets a private copy", "g");

DIAGRAMS["t51-read-mmap"] = diagram("read() Copies, mmap Points", 270, () => {
    let s = card2(30, 90, 170, 56, "page cache", "bookings.log", "b");
    s += arr(202, 103, 296, 60, "a") + card2(300, 30, 170, 52, "copy by kernel", "one system call", "a");
    s += arr(472, 56, 516, 56, "a") + card2(520, 30, 170, 52, "your buffer", "second copy in RAM", "a");
    s += arr(202, 132, 296, 176, "g") + card2(300, 154, 170, 52, "page fault", "fills the page table", "p");
    s += arr(472, 180, 516, 180, "g") + card2(520, 154, 170, 52, "your address", "the same frame", "g");
    s += note(20, 45, "read()", "a", "start", 12) + note(20, 196, "mmap()", "g", "start", 12);
    return s;
}, "mmap saves the copy and pays for it with faults and TLB work", "g");

DIAGRAMS["t51-q-pss"] = diagram("RSS Counts the Shared Part Four Times", 230, () => {
    let s = bar(170, 34, 256, 1.8, "sum of RSS", "256 MiB", "r") + bar(170, 82, 184, 1.8, "sum of PSS", "184 MiB", "g");
    s += bar(170, 130, 160, 1.8, "sum of USS", "160 MiB", "b");
    s += note(170, 172, "184 = 4 x 40 private + 24 shared once", "");
    return s;
}, "PSS adds up to real use; USS leaves the shared 24 MiB out", "g");

DIAGRAMS["t51-q-guard"] = diagram("mprotect Guards Split the Area, Guard Regions Do Not", 250, () => {
    let s = note(20, 52, "mprotect", "a", "start", 11.5);
    s += cells(["buf", "none", "buf", "none", "buf", "none"], 170, 32, 80, { k: "b", hl: { 1: "r", 3: "r", 5: "r" } });
    s += mid(410, 84, "6 pages = 6 VMAs", "w");
    s += note(20, 142, "guard region", "g", "start", 11.5);
    s += cells(["buf", "guard", "buf", "guard", "buf", "guard"], 170, 122, 80, { k: "b", hl: { 1: "r", 3: "r", 5: "r" } });
    s += box(166, 118, 488, 40, "g", 8, 2) + mid(410, 180, "6 pages = 1 VMA", "g");
    return s;
}, "40,000 buffers: about 80,000 VMAs one way, one VMA the other", "g");
    }

    // ── Topic 52: Page Replacement Algorithms ──
    {
DIAGRAMS["t52-belady"] = diagram("One More Frame, One More Fault (FIFO)", 250, () => {
    const refs = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
    const x = 150, w = 44;
    let s = note(20, 36, "reference", "w") + cells(refs, x, 18, w, { k: "s" });
    const row = (y, label, hits, k) => {
        const hl = {};
        refs.forEach((_, i) => { hl[i] = hits.includes(i) ? "g" : "r"; });
        return note(20, y + 20, label, "w") + cells(refs.map((_, i) => (hits.includes(i) ? "hit" : "F")), x, y, w, { k: "r", hl });
    };
    s += row(70, "3 frames", [7, 8, 11], "r");
    s += row(122, "4 frames", [4, 5], "r");
    s += note(690, 90, "9", "r", "middle", 15) + note(690, 142, "10", "r", "middle", 15);
    s += mid(360, 180, "red F = page fault, green = hit; the right column counts the faults", "");
    return s;
}, "With FIFO, a bigger memory can fault more often", "r");

DIAGRAMS["t52-stack"] = diagram("LRU Sets Nest, FIFO Sets Do Not", 270, () => {
    let s = mid(360, 24, "Contents after reference 7 (1 2 3 4 1 2 5)", "w", 11.5);
    s += panel(20, 40, 330, 164, "LRU", "g");
    s += note(40, 108, "3 frames", "w") + cells([1, 2, 5], 130, 90, 44, { k: "g" });
    s += note(40, 158, "4 frames", "w") + cells([4, 1, 2, 5], 130, 140, 44, { k: "g", hl: { 0: "s" } });
    s += mid(185, 192, "1, 2, 5 are all inside the bigger set", "g");
    s += panel(370, 40, 330, 164, "FIFO", "r");
    s += note(390, 108, "3 frames", "w") + cells([1, 2, 5], 480, 90, 44, { k: "b", hl: { 0: "r" } });
    s += note(390, 158, "4 frames", "w") + cells([2, 3, 4, 5], 480, 140, 44, { k: "b" });
    s += mid(535, 192, "page 1 is missing from the bigger set", "r");
    return s;
}, "If the small set is always inside the big one, more frames cannot add faults", "g");

DIAGRAMS["t52-classes"] = diagram("Four Classes of Page, Best Victim First", 220, () => {
    const boxes = [["(0,0)", "not used, clean", "g"], ["(0,1)", "not used, dirty", "b"], ["(1,0)", "used, clean", "a"], ["(1,1)", "used, dirty", "r"]];
    let s = "";
    boxes.forEach(([a, b, k], i) => {
        const x = 20 + i * 176;
        s += card2(x, 40, 150, 54, a, b, k);
        if (i < 3) s += arr(x + 152, 67, x + 172, 67, "s");
    });
    s += note(95, 120, "drop it", "g", "middle") + note(271, 120, "write, then drop", "b", "middle");
    s += note(447, 120, "likely needed", "a", "middle") + note(623, 120, "keep if possible", "r", "middle");
    s += mid(360, 148, "(referenced, modified): the two bits the hardware sets", "w");
    return s;
}, "A clean page can be dropped at once; a dirty one costs a write first", "p");

DIAGRAMS["t52-wsclock"] = diagram("WSClock Skips the Young and the Dirty", 260, () => {
    const pages = [
        ["A", "R=1 M=0", "last 1620", "used:", "stamp 2204", "a"],
        ["B", "R=0 M=0", "last 2100", "age 104:", "keep", "g"],
        ["C", "R=0 M=1", "last 1213", "age 991 dirty:", "write, skip", "p"],
        ["D", "R=0 M=0", "last 1980", "age 224:", "keep", "g"],
        ["E", "R=0 M=0", "last 1180", "age 1024:", "evict", "r"],
    ];
    let s = mid(360, 24, "now = 2204, limit = 500, hand starts at A", "w", 11.5);
    pages.forEach(([p, bits, last, why, act, k], i) => {
        const x = 20 + i * 140;
        s += card2(x, 40, 120, 52, "page " + p, bits, "b");
        s += mid(x + 60, 112, last, "");
        s += arr(x + 60, 122, x + 60, 138, "s");
        s += card2(x, 142, 120, 52, why, act, k);
        if (i < 4) s += arr(x + 122, 66, x + 136, 66, "a");
    });
    return s;
}, "Old and clean goes first; old and dirty is cleaned for a later visit", "a");

DIAGRAMS["t52-thrash"] = diagram("Fewer Programs, More Progress", 290, () => {
    let s = panel(20, 16, 330, 210, "3 PROGRAMS, 9 FRAMES", "r");
    ["A", "B", "C"].forEach((p, i) => {
        const y = 70 + i * 42;
        s += note(40, y + 20, "program " + p, "w") + cells([p, p, p, "miss"], 150, y, 44, { k: "b", hl: { 3: "r" } });
    });
    s += mid(185, 212, "each needs 4, gets 3: constant faults", "r");
    s += panel(370, 16, 330, 210, "C SUSPENDED", "g");
    ["A", "B"].forEach((p, i) => {
        const y = 70 + i * 42;
        s += note(390, y + 20, "program " + p, "w") + cells([p, p, p, p], 500, y, 44, { k: "g" });
    });
    s += note(390, 174, "spare", "w") + cells(["-"], 500, 154, 44, { k: "s" });
    s += mid(535, 212, "both working sets fit: they run", "g");
    return s;
}, "When working sets exceed RAM, run fewer at once instead of sharing thinner", "g");
    }

    // ── Topic 53: Linux Reclaim: LRU Lists, MGLRU, Swap and zswap ──
    {
DIAGRAMS["t53-page-kinds"] = diagram("Where Each Kind of Page Goes When RAM Is Needed", 300, () => {
    const rows = [
        ["clean file page", "program code", "drop it", "g", "free at once"],
        ["dirty file page", "new log lines", "write to disk, then drop", "a", "free after I/O"],
        ["anonymous page", "boxoffice heap", "copy to swap", "p", "needs swap"],
        ["locked page", "mlock() secret", "nothing", "r", "stays in RAM"],
    ];
    let s = "";
    rows.forEach(([kind, ex, act, k, out], i) => {
        const y = 40 + i * 52;
        s += card2(20, y, 170, 42, kind, ex, "b") + arr(194, y + 21, 246, y + 21, k);
        s += card(250, y, 220, 42, act, k) + arr(474, y + 21, 526, y + 21, k) + card(530, y, 170, 42, out, k);
    });
    return s;
}, "A page can leave RAM only if its content can be found again", "g");

DIAGRAMS["t53-watermarks"] = diagram("Free Pages in the Normal Zone: Three Levels", 270, () => {
    let s = txt(110, 34, "free pages", "var(--muted)", 10.4);
    const lv = [["high 15607", 52, "g", "kswapd goes to sleep"], ["low 13006", 112, "a", "kswapd is woken"], ["min 10405", 172, "r", "caller must reclaim"]];
    lv.forEach(([l, y, k, t]) => {
        s += pill(30, y, 160, 28, l, k) + seg(196, y + 14, 470, y + 14, k, "5 4") + card(476, y, 220, 28, t, k);
    });
    s += note(212, 96, "enough free: nobody works", "g");
    s += note(212, 156, "kswapd reclaims in background", "a");
    s += note(212, 212, "allocation stalls", "r");
    return s;
}, "Below low a helper works; below min the program that asked has to wait", "a");

DIAGRAMS["t53-swappiness"] = diagram("swappiness Sets the Split, Not a Starting Point", 260, () => {
    let s = note(170, 34, "scan pressure with equal recent costs", "");
    [["swappiness 0", 0], ["swappiness 60", 30], ["swappiness 100", 50], ["swappiness 200", 100]].forEach(([l, a], i) => {
        const y = 46 + i * 38, w = 460;
        s += txt(150, y + 17, l, "var(--text)", 11, "end");
        if (a > 0) s += card(170, y, w * a / 100, 28, a >= 20 ? "anon " + a + "%" : "", "p");
        if (a < 100) s += card(170 + w * a / 100, y, w * (100 - a) / 100, 28, "file " + (100 - a) + "%", "b");
    });
    return s;
}, "The default 60 presses file cache harder than program memory", "p");

DIAGRAMS["t53-dirty-marks"] = diagram("Dirty Memory With 14,000 MiB Available", 240, () => {
    const x = (m) => 40 + m * 0.2;
    let s = card(40, 90, x(1400) - 40, 40, "writes are free", "g");
    s += card(x(1400), 90, x(2100) - x(1400), 40, "flushing", "b");
    s += card(x(2100), 90, x(2800) - x(2100), 40, "paced", "a");
    s += card(x(2800), 90, 80, 40, "held", "r");
    [[1400, "10%: 1400 MiB", 66], [2100, "15%: 2100 MiB", 156], [2800, "20%: 2800 MiB", 66]].forEach(([m, l, y]) => {
        s += seg(x(m), y < 90 ? y + 8 : 132, x(m), y < 90 ? 88 : y - 14, "s", "3 3") + mid(x(m), y, l, "w", 10.6);
    });
    s += note(40, 178, "dirty memory grows to the right", "");
    return s;
}, "Flushers start early; a fast writer is slowed before it reaches the hard mark", "a");

DIAGRAMS["t53-zswap-zram"] = diagram("zswap Has a Disk Behind It, zram Does Not", 280, () => {
    let s = panel(16, 24, 688, 92, "ZSWAP", "b");
    s += card2(34, 62, 150, 42, "cold page", "anonymous", "b") + arr(188, 83, 268, 83, "a");
    s += card2(272, 62, 180, 42, "compressed pool", "in RAM, max 20%", "p") + arr(456, 83, 536, 83, "a");
    s += card2(540, 62, 150, 42, "swap on SSD", "oldest overflow", "g");
    s += panel(16, 128, 688, 92, "ZRAM", "b");
    s += card2(34, 166, 150, 42, "cold page", "anonymous", "b") + arr(188, 187, 268, 187, "a");
    s += card2(272, 166, 180, 42, "/dev/zram0", "compressed, in RAM", "p");
    s += card2(540, 166, 150, 42, "no disk", "full means full", "r");
    return s;
}, "zswap is a cache for swap; zram is itself the swap device", "b");
    }

    // ── Topic 54: Allocators: Buddy, SLUB and malloc ──
    {
DIAGRAMS["t54-layers"] = diagram("Each Layer Buys in Bulk and Sells Small", 300, () => {
    let s = card2(30, 30, 200, 46, "boxoffice JavaScript", "seat objects", "b");
    s += card2(490, 30, 200, 46, "C and C++ code", "Buffer bytes", "b");
    s += card2(30, 112, 200, 46, "V8 heap", "garbage collected", "p");
    s += card2(490, 112, 200, 46, "glibc malloc", "chunks and arenas", "p");
    s += card2(230, 190, 260, 46, "kernel: buddy allocator", "4 KiB page frames", "g");
    s += arr(130, 78, 130, 108, "a") + arr(590, 78, 590, 108, "a");
    s += arr(150, 160, 260, 188, "a") + arr(570, 160, 460, 188, "a");
    s += note(138, 98, "objects") + note(600, 98, "malloc(n)");
    s += note(40, 196, "mmap, page faults") + note(548, 196, "brk, mmap, faults");
    return s;
}, "A free() goes back to the layer that handed the block out.", "g");

DIAGRAMS["t54-split"] = diagram("One Page Out of an 8-Page Block Leaves Three Buddies", 280, () => {
    const row = (y, parts, label) => {
        let s = note(30, y + 20, label), x = 170;
        for (const [n, k, t] of parts) { s += card(x, y, n * 64 - 6, 32, t, k, 10.6); x += n * 64; }
        return s;
    };
    return row(30, [[8, "b", "free: 8 pages (order 3)"]], "start")
        + row(78, [[4, "a", "split again"], [4, "g", "free 4 @ page 4"]], "halve")
        + row(126, [[2, "a", "split"], [2, "g", "free 2 @ 2"], [4, "g", "free 4 @ 4"]], "halve again")
        + row(174, [[1, "r", "used"], [1, "g", "free"], [2, "g", "free 2 @ 2"], [4, "g", "free 4 @ 4"]], "halve again");
}, "Three splits, one page used, free blocks of 1, 2 and 4 pages left.", "g");

DIAGRAMS["t54-migrate"] = diagram("Grouping by Type Keeps Whole Regions Mergeable", 270, () => {
    let s = panel(20, 16, 330, 190, "MIXED", "r") + panel(370, 16, 330, 190, "GROUPED BY TYPE", "g");
    const region = (x, y, kinds) => kinds.map((k, i) => card(x + i * 50, y, 46, 30, k === "U" ? "kern" : k === "M" ? "proc" : "free", k === "U" ? "r" : k === "M" ? "b" : "s", 9.6)).join("");
    s += note(34, 66, "pageblock 1") + region(34, 72, ["M", "F", "U", "F", "M", "F"]);
    s += note(34, 126, "pageblock 2") + region(34, 132, ["F", "U", "F", "M", "F", "F"]);
    s += mid(185, 190, "kern pages keep both blocks split", "r");
    s += note(384, 66, "unmovable block") + region(384, 72, ["U", "U", "F", "F", "F", "F"]);
    s += note(384, 126, "movable block") + region(384, 132, ["M", "F", "M", "F", "F", "F"]);
    s += mid(535, 190, "move 2 proc pages: block is free", "g");
    return s;
}, "Compaction can move process pages, but not most kernel pages.", "b");

DIAGRAMS["t54-slub"] = diagram("SLUB: CPUs Allocate from Sheaves, Objects Live in Slabs", 300, () => {
    let s = card2(30, 30, 190, 46, "CPU 0 sheaf", "ready pointers", "a");
    s += card2(500, 30, 190, 46, "CPU 1 sheaf", "ready pointers", "a");
    s += card2(265, 30, 190, 46, "node barn", "full and empty", "p");
    s += arr(224, 53, 261, 53, "s") + arr(496, 53, 459, 53, "s");
    s += note(40, 108, "slab: one page, 21 slots of 192 bytes");
    for (let i = 0; i < 21; i++) s += box(40 + i * 30, 118, 26, 30, i % 4 === 1 ? "s" : "b", 4);
    s += note(40, 166, "blue: in use, grey: free slot");
    s += card2(265, 184, 190, 46, "buddy allocator", "gives whole pages", "g");
    s += arr(360, 182, 360, 154, "g") + arr(360, 114, 360, 80, "a");
    return s;
}, "21 slots × 192 bytes = 4,032 of 4,096. Sheaves avoid locks on most calls.", "g");

DIAGRAMS["t54-chunk"] = diagram("A Request Is Rounded Up to a Chunk", 240, () => {
    let s = note(30, 46, "malloc(24)") + card(150, 26, 80, 34, "size 8", "p") + card(232, 26, 240, 34, "24 bytes you asked for", "b");
    s += note(486, 46, "chunk 32 bytes", "g");
    s += note(30, 108, "malloc(25)") + card(150, 88, 80, 34, "size 8", "p") + card(232, 88, 250, 34, "25 bytes you asked for", "b") + card(484, 88, 150, 34, "15 spare", "s");
    s += note(150, 142, "chunk 48 bytes: 40 usable", "g");
    s += note(30, 172, "one byte more in the request cost 16 bytes more");
    return s;
}, "Chunk = request + 8-byte header, rounded up to 16, at least 32.", "b");

DIAGRAMS["t54-path"] = diagram("malloc Tries the Cheapest Source First", 320, () => {
    const steps = [["1 tcache", "per thread, no lock", "g"], ["2 fastbin, small bin", "arena lock", "b"], ["3 unsorted, large", "sort, then split", "b"], ["4 top chunk", "cut a new piece", "a"], ["5 kernel", "brk or mmap", "r"]];
    let s = "";
    steps.forEach(([a, b, k], i) => {
        const y = 14 + i * 50;
        s += card2(230, y, 260, 38, a, b, k);
        if (i < 4) s += arr(360, y + 39, 360, y + 48, "s");
    });
    s += note(504, 38, "cheapest", "g") + note(504, 238, "dearest", "r") + note(60, 138, "a miss goes down");
    return s;
}, "Order for glibc 2.39; 2.43 removed the fastbins.", "b");

DIAGRAMS["t54-pinned"] = diagram("One Live Block at the Top Pins the Whole Heap", 270, () => {
    let s = note(30, 34, "after free()");
    s += card(30, 46, 540, 40, "99,999 free chunks: still resident", "s") + card(574, 46, 110, 40, "1 in use", "r");
    s += note(574, 104, "↑ end of heap", "a");
    s += note(30, 128, "after malloc_trim(0)");
    s += card(30, 140, 540, 40, "free pages released with madvise: not resident", "g") + card(574, 140, 110, 40, "1 in use", "r");
    s += note(574, 198, "↑ still high", "a");
    return s;
}, "brk shrinks only from the end; madvise can empty pages in the middle.", "a");

DIAGRAMS["t54-v8"] = diagram("A Node Process Holds More Than Its V8 Heap", 270, () => {
    let s = panel(20, 16, 680, 194, "PROCESS MEMORY (rss)", "b");
    s += panel(40, 50, 330, 100, "V8 HEAP (heapTotal)", "p");
    s += card2(52, 96, 140, 44, "new space", "young objects", "a");
    s += card2(206, 96, 150, 44, "old space", "survivors", "g");
    s += card2(390, 56, 140, 46, "Buffers", "external", "b");
    s += card2(544, 56, 140, 46, "native malloc", "C++ objects", "b");
    s += card2(390, 110, 294, 40, "code and thread stacks", "not in any heap", "s");
    s += note(176, 184, "--max-old-space-size caps old space only", "r");
    s += arr(281, 170, 281, 144, "r");
    return s;
}, "Compare heapUsed, external and rss to see which part grew.", "g");
    }

    // ── Topic 55: Overcommit, the OOM Killer and Memory Cgroups ──
    {
DIAGRAMS["t55-commit"] = diagram("Mode 2 Checks Promises, Not Free Memory", 270, () => {
    let s = note(40, 56, "lantern-01, mode 2, ratio 50 (Committed_AS is a supposed reading), in kB", "w");
    s += box(40, 70, 640, 40, "s");
    s += box(40, 70, 466, 40, "b") + mid(273, 95, "promised: 6,000,000", "w", 11.5);
    s += box(506, 70, 174, 40, "g") + mid(593, 95, "room: 2,236,608", "w", 11.5);
    s += note(680, 130, "CommitLimit 8,236,608", "", "end");
    s += card2(80, 150, 240, 48, "malloc(3 GiB)", "3,145,728 kB requested", "a");
    s += arr(322, 174, 396, 174, "r");
    s += card2(400, 150, 240, 48, "ENOMEM", "bigger than the room left", "r");
    return s;
}, "Free RAM does not enter this check: only promises against the ceiling", "b");

DIAGRAMS["t55-oom-path"] = diagram("The Killer Is the Last Step, Not the First", 270, () => {
    let s = card2(20, 60, 150, 48, "page fault", "needs a page", "b") + arr(172, 84, 196, 84, "a");
    s += card2(200, 60, 150, 48, "reclaim", "drop or swap", "p") + arr(352, 84, 376, 84, "a");
    s += card2(380, 60, 150, 48, "compaction", "join free blocks", "p") + arr(532, 84, 556, 84, "r");
    s += card2(560, 60, 140, 48, "no progress", "out of memory", "r");
    s += arr(630, 110, 630, 148, "r");
    s += card2(560, 152, 140, 48, "select victim", "highest badness", "a") + arr(556, 176, 532, 176, "a");
    s += card2(380, 152, 150, 48, "SIGKILL", "cannot be caught", "r") + arr(376, 176, 352, 176, "g");
    s += card2(200, 152, 150, 48, "memory freed", "reaper helps", "g") + arr(196, 176, 172, 176, "g");
    s += card2(20, 152, 150, 48, "retry", "the fault succeeds", "g");
    return s;
}, "With enough reclaimable cache, the path stops at the second box", "r");

DIAGRAMS["t55-score"] = diagram("A Smaller Process Can Lose to a Bigger One", 260, () => {
    const k = 0.00045;
    let s = note(20, 58, "badness in pages on lantern-01 (one adj step = 4,118 pages)", "w");
    s += bar(190, 76, 215040, k, "boxoffice, adj 0", "215,040", "b");
    s += bar(190, 112, 153600, k, "nightly pages", "153,600", "b");
    s += bar(190, 148, 977200, k, "nightly, adj +200", "977,200 dies", "r");
    s += bar(190, 184, 15360, k, "ticketd, adj 0", "15,360", "b");
    return s;
}, "nightly's +200 adds 823,600 pages, more than its own memory", "r");

DIAGRAMS["t55-report"] = diagram("Four Questions, Four Places in the Report", 290, () => {
    const rows = [
        ["Who asked?", "hog invoked oom-killer, order=0", "b"],
        ["What was short?", "usage 102400kB, limit 102400kB", "p"],
        ["Who was eligible?", "task table: node 9762, hog 23853 pages", "a"],
        ["Who died, and why?", "CONSTRAINT_MEMCG, Killed process (hog)", "r"],
    ];
    let s = "";
    rows.forEach(([q, line, k], i) => {
        const y = 52 + i * 46;
        s += card(40, y, 180, 36, q, k) + arr(222, y + 18, 258, y + 18, "s") + card(262, y, 418, 36, line, "s");
    });
    return s;
}, "The first line names the trigger; only the last lines name the victim", "b");

DIAGRAMS["t55-pressure"] = diagram("some Counts Any Waiter, full Counts Everybody", 270, () => {
    const x = (t) => 130 + t * 55;
    let s = note(20, 80, "boxoffice", "w") + note(20, 124, "ticketd", "w");
    s += box(x(0), 62, 550, 28, "s") + box(x(0), 106, 550, 28, "s");
    s += box(x(2), 62, x(5) - x(2), 28, "r") + mid(x(3.5), 81, "stalled", "w");
    s += box(x(3), 106, x(7) - x(3), 28, "r") + mid(x(5), 125, "stalled", "w");
    s += note(x(0), 156, "0 s") + note(x(10), 156, "10 s", "", "end");
    s += card2(100, 170, 250, 46, "some = 50%", "2 s to 7 s: someone waits", "a");
    s += card2(390, 170, 250, 46, "full = 20%", "3 s to 5 s: both wait", "r");
    return s;
}, "full is time with no useful work at all: alert on it first", "a");

DIAGRAMS["t55-cg-knobs"] = diagram("Two Protections Below, Two Limits Above", 280, () => {
    let s = note(20, 58, "usage of one group, from empty (left) to the limit (right)", "w");
    s += box(30, 76, 130, 46, "g") + mid(95, 104, "safe", "w", 11.5);
    s += box(160, 76, 130, 46, "g") + mid(225, 104, "mostly safe", "w", 11.5);
    s += box(290, 76, 230, 46, "b") + mid(405, 104, "normal reclaim", "w", 11.5);
    s += box(520, 76, 160, 46, "a") + mid(600, 104, "throttled", "w", 11.5);
    const marks = [[160, "memory.min", "never taken", "g"], [290, "memory.low", "taken last", "g"],
        [520, "memory.high", "slow down", "a"], [680, "memory.max", "OOM kill", "r"]];
    marks.forEach(([x, name, sub, k]) => {
        const left = Math.min(x - 60, 580);
        s += seg(x, 70, x, 150, k, "4 4", 2) + card2(left, 154, 120, 46, name, sub, k);
    });
    return s;
}, "Set high below max to get a slow, visible stage before the kill", "a");

DIAGRAMS["t55-two-ooms"] = diagram("Same Signal, Different Shortage", 300, () => {
    let s = panel(20, 44, 330, 200, "CGROUP OOM", "a");
    s += card2(50, 96, 270, 46, "ticketd at 128 MiB", "its own memory.max is reached", "a");
    s += card2(50, 156, 270, 46, "only this group is eligible", "host still has gigabytes free", "g");
    s += mid(185, 228, "CONSTRAINT_MEMCG", "a");
    s += panel(370, 44, 330, 200, "SYSTEM OOM", "r");
    s += card2(400, 96, 270, 46, "16 GB used up", "reclaim finds nothing more", "r");
    s += card2(400, 156, 270, 46, "every process is eligible", "a quiet service may be hit", "r");
    s += mid(535, 228, "CONSTRAINT_NONE", "r");
    return s;
}, "Read the constraint first: it says whether to fix a limit or the machine", "b");
    }

    // ── Topic 56: Inside a File System: Layout, Inodes, Extents and Directories ──
    {
DIAGRAMS["t56-layout"] = diagram("Every File System Keeps Maps Beside the Data", 260, () => {
    let s = note(20, 26, "vsfs: 64 blocks of 4 KiB", "w");
    const parts = [[20, 92, "superblock", "block 0", "p"], [116, 92, "inode bitmap", "block 1", "a"], [212, 92, "data bitmap", "block 2", "a"], [308, 120, "inode table", "blocks 3–7", "b"], [432, 268, "data region", "blocks 8–63", "g"]];
    for (const [x, w, a, b, k] of parts) s += card2(x, 38, w, 48, a, b, k);
    s += note(20, 122, "ext4: the same parts, repeated in block groups of 128 MiB", "w");
    for (let i = 0; i < 3; i++) {
        const x = 20 + i * 228;
        s += panel(x, 134, 220, 68, "group " + i, "s");
        s += card(x + 10, 162, 62, 28, "bitmaps", "a", 10.5) + card(x + 78, 162, 54, 28, "inodes", "b", 10.5) + card(x + 138, 162, 72, 28, "data", "g", 10.5);
    }
    return s;
}, "One bitmap block holds 32,768 bits, so one group is 32,768 blocks", "b");

DIAGRAMS["t56-inode-address"] = diagram("An Inode Number Is an Address", 210, () => {
    let s = card2(20, 52, 110, 52, "inode 20000", "8,192 per group", "b") + arr(132, 78, 172, 78, "a");
    s += card2(176, 52, 156, 52, "group 2", "19999 ÷ 8192", "p") + arr(334, 78, 374, 78, "a");
    s += card2(378, 52, 140, 52, "slot 3615", "remainder", "p") + arr(520, 78, 560, 78, "g");
    s += card2(564, 52, 136, 52, "block 1394", "byte 3840", "g");
    s += mid(360, 136, "table of group 2 starts at block 1169;  3615 ÷ 16 = block 225, slot 15;  15 × 256 = 3840");
    return s;
}, "No search: divide, take the remainder, read one block", "g");

DIAGRAMS["t56-pointer-tree"] = diagram("Small Files Are Direct, Big Files Go Through More Levels", 300, () => {
    let s = card2(20, 100, 100, 52, "inode", "15 pointers", "p");
    const rows = [[30, "12 direct", "48 KiB", "g"], [82, "single indirect", "+ 1,024 blocks", "b"], [134, "double indirect", "+ 1,024² blocks", "a"], [186, "triple indirect", "+ 1,024³ blocks", "r"]];
    rows.forEach(([y, a, b, k], i) => {
        s += arr(122, 126, 196, y + 20, k) + card(200, y, 140, 40, a, k);
        for (let j = 0; j < i; j++) s += arr(342 + j * 80, y + 20, 364 + j * 80, y + 20, k) + card(368 + j * 80, y + 6, 54, 28, "ptrs", "s", 10.5);
        const x = 342 + i * 80;
        s += arr(x, y + 20, x + 22, y + 20, k) + note(x + 28, y + 24, b, "w");
    });
    return s;
}, "Each level adds one read before the data, but multiplies the reach by 1,024", "b");

DIAGRAMS["t56-extents"] = diagram("A 2 GiB File: 513 Pointer Blocks or 1 Extent Block", 270, () => {
    let s = panel(20, 16, 330, 190, "BLOCK MAP (ext2, ext3)", "r") + panel(370, 16, 330, 190, "EXTENTS (ext4)", "g");
    s += card2(36, 62, 132, 48, "524,288", "data blocks", "b") + arr(170, 86, 194, 86, "r") + card2(198, 62, 136, 48, "513", "pointer blocks", "r");
    s += mid(185, 142, "1 single, 1 double,") + mid(185, 160, "511 below the double") + mid(185, 186, "about 2 MiB of map", "w");
    s += card2(386, 62, 132, 48, "16 extents", "128 MiB each", "g") + arr(520, 86, 544, 86, "g") + card2(548, 62, 136, 48, "1 leaf block", "room for 340", "g");
    s += mid(535, 142, "16 do not fit in the inode,") + mid(535, 160, "which keeps one index entry") + mid(535, 186, "4 KiB of map", "w");
    return s;
}, "Extents describe runs, so the map grows with fragments, not with bytes", "g");

DIAGRAMS["t56-htree"] = diagram("A Hash Picks the One Leaf Block to Search", 260, () => {
    let s = card2(20, 88, 150, 52, "name", "B-000417.pdf", "b") + arr(172, 114, 206, 114, "a");
    s += card2(210, 88, 110, 52, "hash", "half_md4", "p") + arr(322, 114, 356, 114, "a");
    s += card2(360, 88, 150, 52, "root block", "hash ranges", "a");
    const ys = [20, 72, 124, 176];
    ys.forEach((y, i) => {
        const hit = i === 2;
        s += arr(512, 114, 576, y + 18, hit ? "g" : "s", hit ? "" : "5 4");
        s += card(580, y, 120, 36, "leaf " + (i + 1) + (hit ? " ← read" : ""), hit ? "g" : "s");
    });
    return s + mid(280, 176, "illustration: the chosen leaf depends on the hash seed");
}, "2 blocks read (root and one leaf) instead of all 5", "g");

DIAGRAMS["t56-allocation"] = diagram("Where the Map Lives Decides Random Access", 300, () => {
    const rows = [[28, "contiguous", "start 4, length 4"], [84, "linked", "each block names next"], [140, "FAT", "links in one table"], [196, "indexed", "one list of blocks"]];
    let s = "";
    for (const [y, a, b] of rows) s += card2(20, y, 160, 44, a, b, "p");
    s += cells([4, 5, 6, 7], 210, 34, 50, { k: "g" }) + note(430, 54, "block i = start + i", "g");
    ["4 → 9", "9 → 2", "2 → 7", "7: end"].forEach((t, i) => {
        s += card(210 + i * 84, 90, 64, 32, t, "r", 10.5) + (i < 3 ? arr(276 + i * 84, 106, 290 + i * 84, 106, "r") : "");
    });
    s += note(562, 110, "walk the chain", "r");
    s += cells(["4:9", "9:2", "2:7", "7:end"], 210, 146, 60, { k: "a" }) + note(470, 166, "walk it in memory", "a");
    s += card(210, 202, 90, 32, "index", "b") + arr(302, 218, 326, 218, "b") + cells([4, 9, 2, 7], 330, 202, 50, { k: "g" }) + note(550, 222, "jump to any i", "g");
    return s;
}, "An index or a run gives direct access; a chain must be followed", "b");

DIAGRAMS["t56-locality"] = diagram("Related Things Share a Group, Unrelated Ones Spread", 230, () => {
    let s = panel(20, 16, 400, 150, "block group A", "g") + panel(440, 16, 260, 150, "block group B", "b");
    s += card2(36, 56, 118, 44, "lantern/", "directory inode", "g") + card2(162, 56, 118, 44, "bookings.log", "inode", "g") + card2(288, 56, 118, 44, "seats/ files", "inodes", "g");
    s += card(36, 114, 370, 34, "their data blocks, close by", "b");
    s += card2(456, 56, 228, 44, "another top directory", "spread on purpose", "b") + card(456, 114, 228, 34, "its files and data", "b");
    return s;
}, "A shared group means shorter seeks and longer reads", "g");
    }

    // ── Topic 57: The VFS, Caches and Mounts ──
    {
DIAGRAMS["t57-objects"] = diagram("One Read Call, Four Objects, a File System's Own Functions", 270, () => {
    let s = card2(16, 60, 92, 50, "fd 20", "boxoffice", "a") + arr(110, 85, 134, 85, "a");
    s += card2(138, 60, 112, 50, "file", "offset, flags", "b") + arr(252, 85, 276, 85, "a");
    s += card2(280, 60, 120, 50, "dentry", "screen1.map", "b") + arr(402, 85, 426, 85, "a");
    s += card2(430, 60, 120, 50, "inode", "size 120", "b") + arr(552, 85, 576, 85, "a");
    s += card2(580, 60, 124, 50, "superblock", "ext4 on SSD", "b");
    s += arr(194, 112, 194, 146, "p") + arr(340, 112, 340, 146, "p") + arr(490, 112, 490, 146, "p") + arr(642, 112, 642, 146, "p");
    s += card2(130, 150, 128, 52, "file ops", "read, write", "p");
    s += card2(276, 150, 128, 52, "dentry ops", "revalidate", "p");
    s += card2(426, 150, 128, 52, "inode ops", "lookup, create", "p");
    s += card2(578, 150, 128, 52, "super ops", "write_inode", "p");
    s += mid(360, 32, "read(20) follows the pointers, then calls the function in the table", "w");
    return s;
}, "The caller sees one API; ext4, proc or tmpfs fill the tables differently", "b");

DIAGRAMS["t57-lookup"] = diagram("A Cached Name Costs a Table Look-Up; a Miss Asks the File System", 290, () => {
    let s = card2(16, 100, 150, 52, "next name", "\"seats\" in lantern", "b") + arr(168, 126, 208, 126, "a");
    s += card2(212, 100, 140, 52, "dentry cache", "parent + name", "p");
    s += arr(354, 112, 448, 62, "g") + note(362, 72, "hit", "g");
    s += arr(354, 140, 448, 184, "a") + note(362, 180, "miss", "a");
    s += card2(452, 36, 252, 52, "walk on", "no disk access", "g");
    s += card2(452, 160, 252, 52, "ext4 lookup()", "may read the directory", "a");
    s += arr(578, 156, 578, 94, "s", "5 4") + note(590, 128, "store answer", "");
    s += mid(282, 228, "stored as positive (inode) or negative (does not exist)", "w");
    return s;
}, "A negative dentry stops repeated searches for a file that is not there", "g");

DIAGRAMS["t57-mount-tree"] = diagram("A Mount Covers a Directory; the Old Files Stay Underneath", 290, () => {
    let s = panel(16, 16, 330, 214, "BEFORE MOUNT", "b");
    s += card(36, 62, 150, 34, "/var/lib/lantern", "b") + arr(111, 98, 111, 122, "s");
    s += card(36, 126, 150, 34, "seats/", "b") + arr(188, 143, 208, 143, "s");
    s += card2(212, 120, 120, 46, "screen1.map", "on ext4", "g");
    s += panel(374, 16, 330, 214, "tmpfs MOUNTED ON seats/", "a");
    s += card(394, 62, 150, 34, "/var/lib/lantern", "b") + arr(469, 98, 469, 122, "a");
    s += card(394, 126, 150, 34, "seats/ (tmpfs)", "a") + arr(546, 143, 566, 143, "a");
    s += card2(570, 120, 120, 46, "empty root", "what you see", "a");
    s += card2(430, 176, 220, 42, "screen1.map", "hidden, not deleted", "s");
    return s;
}, "findmnt -T path tells you which file system really answers", "a");

DIAGRAMS["t57-ro-levels"] = diagram("A Read-Only Bind Mount Limits One Door, Not the Files", 270, () => {
    let s = card2(30, 40, 200, 52, "seats/", "mount flags: rw", "g");
    s += card2(30, 140, 200, 52, "report/", "bind, mount flags: ro", "r");
    s += card2(480, 90, 220, 52, "ext4 files", "superblock: rw", "b");
    s += arr(232, 66, 476, 104, "g") + mid(356, 66, "write succeeds", "g");
    s += arr(232, 166, 476, 128, "r") + mid(356, 176, "write fails: EROFS", "r");
    return s;
}, "Writing needs both the mount and the superblock to be writable", "p");

DIAGRAMS["t57-pseudo"] = diagram("Same Calls, Very Different Things Behind Them", 270, () => {
    let s = card(240, 20, 240, 36, "open / read / write", "a");
    const xs = [16, 190, 364, 538];
    const top = ["ext4", "tmpfs", "proc, sysfs", "cgroupfs"];
    const sub = ["/", "/dev/shm", "/proc, /sys", "/sys/fs/cgroup"];
    const what = ["blocks on disk", "pages in RAM", "kernel builds text", "limits of groups"];
    const fate = ["survives reboot", "lost at unmount", "nothing stored", "nothing stored"];
    xs.forEach((x, i) => {
        s += arr(360, 58, x + 83, 90, "s");
        s += card2(x, 94, 166, 48, top[i], sub[i], "b");
        s += arr(x + 83, 144, x + 83, 160, "p");
        s += card2(x, 164, 166, 48, what[i], fate[i], i === 0 ? "g" : "p");
    });
    return s;
}, "A file is an interface, not a promise that bytes are stored anywhere", "p");

DIAGRAMS["t57-fuse"] = diagram("FUSE Turns One Read into a Round Trip Through a Program", 280, () => {
    let s = panel(16, 16, 688, 90, "USER SPACE", "b") + panel(16, 130, 688, 92, "KERNEL", "p");
    s += card2(40, 52, 160, 44, "boxoffice", "read()", "a");
    s += card2(480, 52, 200, 44, "FUSE daemon", "for example sshfs", "a");
    s += card2(40, 168, 160, 44, "VFS", "page cache", "p");
    s += card2(300, 168, 160, 44, "fuse driver", "/dev/fuse", "p");
    s += arr(100, 98, 100, 164, "a") + note(108, 122, "1 call", "a");
    s += arr(202, 190, 296, 190, "a") + mid(250, 182, "2 miss", "a");
    s += arr(440, 166, 510, 100, "a") + note(402, 124, "3 request", "a");
    s += arr(590, 98, 462, 188, "g") + note(548, 156, "4 reply", "g");
    s += arr(170, 164, 170, 100, "g") + note(178, 148, "5 data", "g");
    return s;
}, "Each uncached request crosses into a second program and back", "a");

DIAGRAMS["t57-overlay"] = diagram("Reads Come from the Highest Layer; Writes Happen Only in Upper", 300, () => {
    let s = note(16, 56, "merged", "w") + note(16, 134, "upper", "w") + note(16, 212, "lower", "w");
    s += card2(90, 30, 180, 46, "boxoffice.conf", "read", "g");
    s += card2(300, 30, 180, 46, "bookings.log", "appended", "g");
    s += card2(510, 30, 190, 46, "screen3.map", "gone", "s");
    s += mid(212, 137, "nothing in upper", "");
    s += card2(300, 110, 180, 46, "bookings.log", "full copy + 64 B", "a");
    s += card2(510, 110, 190, 46, "whiteout 0/0", "hides the name", "r");
    s += card2(90, 188, 180, 46, "boxoffice.conf", "read-only", "b");
    s += card2(300, 188, 180, 46, "bookings.log", "2 GB, unchanged", "b");
    s += card2(510, 188, 190, 46, "screen3.map", "still there", "b");
    s += arr(130, 186, 130, 80, "s", "5 4") + arr(390, 186, 390, 160, "a") + arr(390, 108, 390, 80, "g") + arr(605, 108, 605, 80, "r", "5 4");
    return s;
}, "A one-record append to a lower file copies the whole file first", "a");

DIAGRAMS["t57-resolve"] = diagram("A Text Check Looks at the String; RESOLVE_BENEATH Checks the Walk", 280, () => {
    let s = card2(16, 92, 170, 52, "posters/new.png", "name from request", "a");
    s += arr(188, 104, 256, 62, "s") + arr(188, 132, 256, 174, "a");
    s += card2(260, 36, 180, 52, "prefix test", "starts with posters/", "p");
    s += arr(442, 62, 512, 62, "r");
    s += card2(516, 36, 188, 52, "passes, then leaks", "open follows link", "r");
    s += card2(260, 150, 180, 52, "openat2 walk", "BENEATH posters", "p");
    s += arr(442, 176, 512, 176, "g");
    s += card2(516, 150, 188, 52, "EXDEV", "link leaves posters", "g");
    s += mid(360, 222, "new.png is a symbolic link to ../secret.conf", "w");
    return s;
}, "Make the limit part of the open, not a test made before it", "g");
    }

    // ── Topic 58: Crash Consistency: fsck, Journaling, Copy-on-Write and Log-Structured Designs ──
    {
DIAGRAMS["t58-outcomes"] = diagram("Eight Ways One Append Can End", 318, () => {
    const tiles = [
        ["none", "old file", "s"], ["all three", "new file", "g"], ["Db only", "record lost", "s"], ["B only", "leaked block", "r"],
        ["I only", "used, marked free", "r"], ["I + B", "garbage data", "r"], ["I + Db", "used, marked free", "r"], ["B + Db", "leaked block", "r"],
    ];
    let s = txt(360, 52, "stored: Db = new data block, I = inode, B = block bitmap", "var(--muted)", 11);
    tiles.forEach(([set, result, k], i) => {
        s += card2(20 + (i % 4) * 172, 72 + Math.floor(i / 4) * 82, 160, 62, set, result, k);
    });
    return s + mid(360, 244, "green = the new state, grey = the old state, red = broken", "w");
}, "Two endings give the old file, one gives the new file, five are broken", "r");

DIAGRAMS["t58-recovery-cost"] = diagram("Recovery Work: the Whole Volume or Only the Log", 236, () => {
    let s = note(20, 58, "fsck: read every inode and directory", "a");
    s += box(20, 68, 680, 34, "a") + txt(360, 89, "whole volume: work grows with its size", "#fff", 11);
    s += note(20, 134, "journal replay: read only the log", "g");
    s += box(20, 144, 250, 34, "g") + txt(145, 165, "journal", "#fff", 11);
    s += box(274, 144, 426, 34, "s") + txt(487, 165, "rest of the volume: not scanned", "var(--muted)", 11);
    return s;
}, "Replay time depends on the log, not on how big the disk is (not to scale)", "g");

DIAGRAMS["t58-journal-order"] = diagram("The Commit Block Is the Point of No Return", 260, () => {
    let s = card2(20, 62, 150, 58, "1. log blocks", "begin, I, B", "b") + arr(172, 91, 196, 91, "a");
    s += card2(200, 62, 150, 58, "2. commit", "flush, then 1 block", "a") + arr(352, 91, 376, 91, "a");
    s += card2(380, 62, 150, 58, "3. checkpoint", "copy home", "b") + arr(532, 91, 556, 91, "a");
    s += card2(560, 62, 140, 58, "4. free", "reuse the log", "s");
    s += seg(275, 132, 275, 190, "a", "5 4");
    s += card2(60, 146, 180, 48, "crash before", "discard: old state", "s");
    return s + card2(310, 146, 200, 48, "crash after", "replay: new state", "g");
}, "One small block decides whether the whole change happened", "a");

DIAGRAMS["t58-modes"] = diagram("What Goes Through the Journal in Each Mode", 300, () => {
    const rows = [
        ["writeback", [["meta to log", "b"], ["commit", "a"], ["data home: any time", "r"]], 56],
        ["ordered", [["data home", "g"], ["meta to log", "b"], ["commit", "a"]], 120],
        ["journal", [["data + meta to log", "p"], ["commit", "a"], ["all home later", "g"]], 184],
    ];
    let s = "";
    rows.forEach(([name, steps, y]) => {
        s += txt(75, y + 27, name, "#fff", 12);
        steps.forEach(([label, k], i) => {
            s += card(150 + i * 188, y, 164, 44, label, k);
            if (i < 2) s += arr(316 + i * 188, y + 22, 334 + i * 188, y + 22, "s");
        });
    });
    return s;
}, "Ordered writes data first; writeback does not care; journal writes data twice", "g");

DIAGRAMS["t58-cow-root"] = diagram("Copy-on-Write Copies the Path, Then Switches the Root", 300, () => {
    let s = card2(40, 56, 130, 44, "old root", "snapshot", "s") + card2(330, 56, 130, 44, "new root", "written last", "a");
    s += card(40, 130, 130, 36, "logs (old)", "s") + card(330, 130, 130, 36, "logs (new)", "g") + card(540, 130, 130, 36, "seats", "b");
    s += card(40, 204, 130, 36, "block 7", "b") + card(330, 204, 130, 36, "block 8: new", "g");
    s += arr(105, 102, 105, 126, "s") + arr(395, 102, 395, 126, "g") + arr(105, 168, 105, 200, "s") + arr(395, 168, 395, 200, "g");
    s += arr(328, 154, 174, 214, "g", "5 4") + arr(462, 80, 590, 126, "g", "5 4");
    // the old root shares the same seats block: route its pointer over the new root
    s += seg(105, 54, 105, 34, "s", "5 4") + seg(105, 34, 650, 34, "s", "5 4") + arr(650, 34, 650, 126, "s", "5 4");
    return s + note(560, 204, "shared, not", "") + note(560, 220, "copied", "");
}, "Before the root switch the old tree is whole; after it the new tree is whole", "g");

DIAGRAMS["t58-cleaning"] = diagram("Cleaning Turns Part-Empty Segments into Free Ones", 270, () => {
    const row = (x, y, name, n, k) => note(x, y - 8, name, "w") + cells(Array.from({ length: 8 }, (_, i) => i < n ? "L" : ""), x, y, 34, { k: "s", hl: Object.fromEntries(Array.from({ length: n }, (_, i) => [i, k])), h: 30 });
    let s = row(20, 64, "segment B: 2 live", 2, "b") + row(20, 134, "segment D: 1 live", 1, "b");
    s += arr(296, 79, 400, 108, "a") + arr(296, 149, 400, 122, "a");
    s += row(408, 100, "end of the log: 3 copied", 3, "g");
    return s + mid(360, 195, "B and D are now wholly free: 2 freed, 1 used, net gain 1", "g");
}, "Gain = victim segments minus segments needed for their live blocks", "p");
    }

    // ── Topic 59: Durable Writes: fsync, rename and I/O Errors ──
    {
DIAGRAMS["t59-sync-calls"] = diagram("How Far Each Call Pushes Your Bytes", 300, () => {
    const names = [["your buffer", "process RAM", "b"], ["page cache", "kernel RAM", "a"], ["drive cache", "RAM in drive", "p"], ["stable media", "survives power", "g"]];
    let s = "";
    names.forEach(([a, b, k], i) => {
        s += card2(20 + i * 178, 44, 140, 48, a, b, k);
        if (i < 3) s += arr(164 + i * 178, 68, 194 + i * 178, 68, "s");
    });
    const row = (y, label, to, k) => seg(90, y, 90 + to * 178, y, k, "", 3) + arr(90 + to * 178 - 10, y, 90 + to * 178, y, k) + note(90 + to * 178 + 10, y + 4, label, k);
    s += row(122, "write()", 1, "a");
    s += row(150, "close(), exit: no further", 1, "s");
    s += row(178, "sync_file_range: sends to drive", 2, "r");
    s += row(206, "", 3, "g");
    s += mid(446, 228, "fsync, fdatasync, O_SYNC, O_DSYNC reach stable media", "g");
    return s;
}, "Only the flush calls go past the drive's cache", "g");

DIAGRAMS["t59-replace-steps"] = diagram("The Five Steps and What a Power Cut Leaves", 250, () => {
    const steps = [["1 write tmp", "b"], ["2 fsync tmp", "p"], ["3 rename", "a"], ["4 fsync dir", "p"], ["5 answer", "g"]];
    let s = "";
    steps.forEach(([t, k], i) => {
        s += card(18 + i * 140, 48, 122, 40, t, k);
        if (i < 4) s += arr(142 + i * 140, 68, 154 + i * 140, 68, "s");
    });
    s += mid(360, 114, "power cut here leaves ...", "w");
    s += card2(18, 126, 262, 48, "old file", "a stray tmp may remain", "a");
    s += card2(298, 126, 262, 48, "old or new file", "both complete (ext4)", "a");
    s += card2(578, 126, 122, 48, "new file", "guaranteed", "g");
    s += seg(18, 182, 280, 182, "a", "5 4") + seg(298, 182, 560, 182, "a", "5 4") + seg(578, 182, 700, 182, "g", "5 4");
    return s;
}, "The new file is promised only after step 4 returns", "g");

DIAGRAMS["t59-error-once"] = diagram("An fsync Error Is Reported Once", 260, () => {
    let s = lanes([[120, "nightly", "b"], [360, "page cache", "a"], [600, "disk", "p"]], 40, 200, 130);
    s += msg(120, 360, 84, "write backup", "b");
    s += msg(360, 600, 108, "writeback fails", "r");
    s += msg(360, 120, 134, "fsync: EIO", "r");
    s += msg(120, 360, 160, "fsync again", "a");
    s += msg(360, 120, 186, "returns 0", "g", "5 4");
    s += note(380, 182, "page dropped or clean:", "r") + note(380, 196, "nothing to write", "r");
    return s;
}, "The second call succeeds and the data is still missing", "r");

DIAGRAMS["t59-group-commit"] = diagram("Eight Bookings, One Flush", 250, () => {
    let s = note(20, 50, "one flush each: 8 x 2 ms = 16 ms", "r");
    for (let i = 0; i < 8; i++) s += card(20 + i * 85, 60, 79, 34, "B" + (i + 1) + " 2ms", "r", 10.6);
    s += note(20, 124, "group commit: 8 writes, then one flush = 2 ms", "g");
    for (let i = 0; i < 8; i++) s += card(20 + i * 62, 134, 56, 34, "B" + (i + 1), "b");
    s += card(526, 134, 90, 34, "flush", "p") + arr(618, 151, 632, 151, "g") + card(636, 134, 66, 34, "8 x OK", "g", 10.6);
    s += mid(360, 188, "a reply needs a flush that started after its write", "w");
    return s;
}, "Share the flush; never skip it", "g");
    }

    // ── Topic 60: File Systems Compared: ext4, XFS, Btrfs, ZFS, NTFS and APFS ──
    {
DIAGRAMS["t60-journal-vs-cow"] = diagram("Same Overwrite, Two Crash Strategies", 270, () => {
    let s = panel(16, 14, 336, 196, "JOURNAL (ext4, XFS, NTFS)", "b") + panel(368, 14, 336, 196, "COPY-ON-WRITE (Btrfs, ZFS)", "p");
    s += card2(34, 62, 130, 46, "1. log the change", "then commit", "a") + arr(166, 85, 196, 85, "a") + card2(200, 62, 134, 46, "2. overwrite", "in place", "b");
    s += mid(184, 138, "crash before commit: old state kept", "");
    s += mid(184, 158, "crash after commit: replay the log", "");
    s += card2(386, 62, 130, 46, "1. new block", "in free space", "a") + arr(518, 85, 548, 85, "a") + card2(552, 62, 134, 46, "2. switch", "one root pointer", "g");
    s += mid(536, 138, "crash before switch: old tree", "");
    s += mid(536, 158, "crash after switch: new tree", "");
    s += mid(184, 190, "one place per block", "w") + mid(536, 190, "old block can stay: snapshot", "w");
    return s;
}, "Log then overwrite, or write elsewhere then switch the pointer", "b");

DIAGRAMS["t60-ext4-extents"] = diagram("A 2 GB File: 15 Extents Need One Leaf Block", 270, () => {
    let s = card2(20, 80, 150, 56, "inode", "room for 4 extents", "b");
    s += arr(172, 108, 236, 108, "a");
    s += card2(240, 80, 180, 56, "1 leaf block (4 KiB)", "room for 340 extents", "p");
    s += arr(422, 96, 496, 45, "g") + arr(422, 108, 496, 108, "g") + arr(422, 120, 496, 171, "g");
    s += card2(500, 24, 196, 42, "extent 1", "file 0 to 128 MiB", "g");
    s += card2(500, 87, 196, 42, "extent 2", "128 to 256 MiB", "g");
    s += card2(500, 150, 196, 42, "... extent 15", "the last part", "g");
    s += mid(330, 168, "2 GB needs 15 extents > 4", "a");
    return s;
}, "An extent records a whole run, so metadata stays small for contiguous files", "g");

DIAGRAMS["t60-xfs-groups"] = diagram("Each XFS Allocation Group Keeps Its Own Books", 280, () => {
    const col = (x, w, g) => card(x + 35, 20, 130, 36, w, "a") + arr(x + 100, 58, x + 100, 86, "a") +
        panel(x, 90, 200, 126, g, "b") + pill(x + 24, 134, 152, 28, "own free-space trees", "p") + pill(x + 24, 174, 152, 28, "own inodes", "p");
    return col(20, "boxoffice", "GROUP 0") + col(260, "ticketd", "GROUP 1") + col(500, "nightly", "GROUP 2");
}, "Writers in different groups do not wait for one shared free-space map", "p");

DIAGRAMS["t60-checksum-parent"] = diagram("The Parent Holds the Child's Checksum", 280, () => {
    let s = card2(20, 90, 170, 56, "parent pointer", "expects sum 9c1f", "p");
    s += arr(192, 104, 296, 62, "r") + arr(192, 132, 296, 176, "g");
    s += card2(300, 34, 180, 54, "copy on disk 1", "sum 44ab: wrong", "r");
    s += card2(300, 150, 180, 54, "copy on disk 2", "sum 9c1f: match", "g");
    s += arr(482, 177, 546, 130, "g") + card2(550, 80, 146, 48, "read succeeds", "returns copy 2", "g");
    s += curve("M420 148 C430 122 430 112 420 92", "g") + note(438, 122, "repair disk 1", "g");
    return s;
}, "Checksums detect damage; a second copy is what repairs it", "g");

DIAGRAMS["t60-apfs-space"] = diagram("APFS Volumes Share the Container's Free Space", 260, () => {
    let s = panel(16, 14, 688, 180, "CONTAINER: 256 GB", "s");
    s += card2(40, 66, 220, 52, "volume System", "uses 40 GB", "b") + card2(280, 66, 220, 52, "volume Data", "uses 90 GB", "b");
    s += card2(520, 66, 164, 52, "free", "126 GB", "g");
    s += mid(150, 148, "reports about 126 GB free", "a") + mid(390, 148, "reports about 126 GB free", "a");
    s += mid(360, 176, "sum of the two reports = 252 GB, but only 126 GB exists", "w");
    return s;
}, "Do not add up free space per volume: it is the same space", "a");

DIAGRAMS["t60-choose"] = diagram("Choose From Needs, Not From Feature Lists", 320, () => {
    const q = (y, text, ans, sub) => card(30, y, 330, 38, text, "p") + arr(362, y + 19, 456, y + 19, "g") +
        note(392, y + 12, "yes", "g") + card2(460, y - 2, 236, 42, ans, sub, "g");
    let s = q(20, "shared with Windows or macOS?", "exFAT", "no journal: eject first");
    s += q(82, "need data checksums and snapshots?", "Btrfs or ZFS", "plan scrubs and a 2nd disk");
    s += q(144, "many writers, huge volume?", "XFS", "no shrinking");
    s += arr(195, 60, 195, 78, "s") + arr(195, 122, 195, 140, "s") + arr(195, 184, 195, 212, "s");
    s += note(206, 72, "no") + note(206, 134, "no") + note(206, 202, "no");
    s += card2(110, 216, 170, 42, "ext4", "the default", "b");
    return s;
}, "Start at the top and take the first yes; otherwise keep the default", "b");
    }

    // ── Topic 61: File Locking, Change Notification and Quotas ──
    {
DIAGRAMS["t61-owner"] = diagram("Where the Lock Hangs Decides Who Shares It", 290, () => {
    let s = panel(20, 14, 320, 214, "flock and OFD locks", "g") + panel(380, 14, 320, 214, "classic fcntl locks", "a");
    s += card2(36, 62, 120, 44, "parent fd 9", "PID 5300", "b") + card2(36, 150, 120, 44, "child fd 9", "after fork", "b");
    s += card2(204, 104, 122, 48, "open file", "description + lock", "g");
    s += arr(158, 86, 200, 118, "g") + arr(158, 170, 200, 140, "g");
    s += mid(180, 218, "both hold the lock", "g");
    s += card2(396, 62, 130, 44, "parent", "owns the lock", "a") + card2(396, 150, 130, 44, "child", "owns nothing", "s");
    s += card2(560, 104, 124, 48, "bookings.log", "lock table", "b");
    s += arr(528, 86, 556, 116, "a") + arr(461, 108, 461, 146, "s", "5 4");
    s += note(470, 131, "fork") + mid(540, 218, "the child must lock itself", "a");
    return s;
}, "flock travels with the descriptor; a classic record lock stays with the process", "g");

DIAGRAMS["t61-close-trap"] = diagram("One Innocent close() Drops a POSIX Lock", 290, () => {
    let s = lanes([[120, "transfer tool", "a"], [360, "kernel: screen1.map", "p"], [600, "second tool", "b"]], 14, 230, 170);
    s += msg(120, 360, 72, "fd A: lock F7 byte", "a");
    s += msg(120, 360, 108, "fd B: open", "b");
    s += msg(120, 360, 144, "fd B: close", "r");
    s += pill(158, 156, 164, 26, "lock: released", "r");
    s += msg(600, 360, 206, "F_SETLK same byte", "b");
    s += msg(360, 600, 228, "granted", "r", "5 4");
    return s;
}, "The lock belongs to the process, so any close of the file releases it", "r");

DIAGRAMS["t61-wait-cycle"] = diagram("Only Classic fcntl Locks Notice the Cycle", 280, () => {
    let s = card2(40, 90, 120, 48, "parent", "holds byte 0", "b") + card2(330, 90, 120, 48, "child", "holds byte 1", "b");
    s += curve("M110 86 C170 34 320 34 384 86", "a") + mid(246, 36, "parent waits for byte 1", "a");
    s += curve("M384 142 C320 194 170 194 110 142", "a") + mid(246, 200, "child waits for byte 0", "a");
    s += card2(500, 60, 196, 48, "F_SETLKW", "one gets EDEADLK", "g");
    s += card2(500, 126, 196, 48, "F_OFD_SETLKW, flock", "both wait for ever", "r");
    return s;
}, "Detection is a special case: fix the lock order instead of relying on it", "a");

DIAGRAMS["t61-stale"] = diagram("After a Crash the File Stays but the flock Is Gone", 270, () => {
    let s = panel(20, 14, 330, 194, "lock file (O_EXCL)", "r") + panel(370, 14, 330, 194, "flock on a file", "g");
    s += card2(40, 62, 130, 44, "run 1", "creates file", "b") + card2(200, 62, 130, 44, "killed", "no cleanup", "r") + arr(172, 84, 196, 84, "r");
    s += card2(40, 140, 290, 44, "file still exists", "next run: EEXIST, refused", "r") + arr(265, 108, 265, 136, "r");
    s += card2(390, 62, 130, 44, "run 1", "locks file", "b") + card2(550, 62, 130, 44, "killed", "fds closed", "r") + arr(522, 84, 546, 84, "r");
    s += card2(390, 140, 290, 44, "file exists, lock gone", "next run: lock granted", "g") + arr(615, 108, 615, 136, "g");
    return s;
}, "Let the kernel do the cleanup: the lock ends with the descriptors", "g");

DIAGRAMS["t61-inode-watch"] = diagram("The Watch Follows the Inode, Not the Name", 280, () => {
    let s = card2(30, 66, 170, 48, "/etc/lantern", "directory watch", "g");
    s += card(270, 66, 180, 48, "boxoffice.conf (name)", "b", 11);
    s += card2(520, 36, 170, 48, "inode 5211", "file watch stays", "s");
    s += card2(520, 140, 170, 48, "inode 5388", "new content", "a");
    s += arr(202, 90, 266, 90, "g");
    s += arr(452, 80, 516, 62, "s", "5 4") + arr(452, 102, 516, 160, "a");
    s += mid(470, 48, "old link", "") + mid(440, 150, "after rename", "a");
    s += note(30, 150, "reports: a new file arrived under this name", "g");
    s += note(30, 204, "the file watch never hears of inode 5388", "r");
    return s;
}, "To follow a name, watch its directory and filter by file name", "g");

DIAGRAMS["t61-quota"] = diagram("Soft Limits Warn, Hard Limits Stop", 250, () => {
    let s = box(60, 70, 300, 46, "g") + box(360, 70, 220, 46, "a") + box(580, 70, 100, 46, "r");
    s += mid(210, 98, "free to write", "g") + mid(470, 98, "allowed for 1 week", "a") + mid(630, 98, "EDQUOT", "r");
    s += seg(360, 52, 360, 132, "a", "", 2) + seg(580, 52, 580, 132, "r", "", 2);
    s += mid(360, 44, "soft: 40 GB", "a") + mid(580, 44, "hard: 50 GB", "r");
    s += note(60, 160, "lantern's usage, left to right (example limits)") + note(60, 180, "when the week ends, the soft limit acts as a hard limit", "a");
    return s;
}, "df can show free space while one account is already refused", "a");
    }

    // ── Topic 62: Disks, SSDs and Disk Scheduling ──
    {
DIAGRAMS["t62-hdd-time"] = diagram("A Random 4 KiB Read Is Almost All Waiting", 200, () => {
    let s = note(40, 34, "one request on a 7200 rpm disk: 13.19 ms in total", "w");
    const x = 40, k = 46;                                        // pixels per millisecond
    s += box(x, 50, 9 * k, 40, "a") + mid(x + 4.5 * k, 74, "seek 9 ms: move the arm", "w");
    s += box(x + 9 * k + 2, 50, 4.167 * k, 40, "p") + mid(x + 9 * k + 2 + 4.167 * k / 2, 74, "rotate 4.17 ms", "w");
    s += box(x + 13.167 * k + 4, 50, 4, 40, "g", 1);
    s += note(668, 112, "transfer 0.03 ms: the only useful part", "g", "end");
    s += arr(652, 102, 652, 92, "g");
    return s;
}, "Cut the number of seeks, not the number of bytes", "a");

DIAGRAMS["t62-paths"] = diagram("The Order Decides How Far the Head Walks", 320, () => {
    const panelAt = (px, title, order, k, total) => {
        const X = (c) => px + 20 + c * (290 / 199);
        const path = [53, ...order];
        let s = panel(px, 16, 330, 236, title, k);
        s += seg(X(0), 62, X(199), 62, "s");
        s += note(X(0), 56, "0", "", "middle") + note(X(53), 56, "53", "w", "middle") + note(X(199), 56, "199", "", "middle");
        path.forEach((c, i) => {
            const y = 74 + i * 17;
            if (i) s += seg(X(path[i - 1]), y - 17, X(c), y, k, "", 2);
            s += box(X(c) - 2.5, y - 2.5, 5, 5, k, 2);
        });
        s += mid(px + 165, 236, total, "w");
        return s;
    };
    return panelAt(20, "FCFS (arrival order)", [98, 183, 37, 122, 14, 124, 65, 67], "r", "640 cylinders")
        + panelAt(370, "LOOK (towards 0 first)", [37, 14, 65, 67, 98, 122, 124, 183], "g", "208 cylinders");
}, "Each row down is one request served; sideways distance is arm travel", "b");

DIAGRAMS["t62-ftl"] = diagram("A Rewrite Goes to a New Page and Only the Map Changes", 260, () => {
    let s = card2(30, 40, 170, 48, "write block 7", "new seat data", "b");
    s += arr(202, 64, 256, 64, "a");
    s += card2(260, 40, 200, 48, "FTL map", "block 7: page 2 → 4", "p");
    s += arr(360, 90, 360, 122, "a");
    const names = ["page 0", "page 1", "page 2", "page 3", "page 4", "page 5"];
    names.forEach((n, i) => {
        const x = 60 + i * 102;
        const k = i === 2 ? "r" : i === 4 ? "g" : i === 5 ? "s" : "b";
        const sub = i === 2 ? "stale (old 7)" : i === 4 ? "new 7" : i === 5 ? "erased" : "valid";
        s += card2(x, 132, 94, 48, n, sub, k);
    });
    s += mid(360, 200, "one erase block (6 pages drawn)", "");
    return s;
}, "Old data stays behind as a stale page until its whole block is erased", "a");

DIAGRAMS["t62-gc"] = diagram("Fewer Valid Pages Make Cleaning Cheaper", 260, () => {
    const row = (y, valid, copied, freed, wa, k) => {
        const w = 400, v = w * valid / 64;
        let s = box(40, y, v, 36, "a") + box(40 + v, y, w - v, 36, "s");
        s += mid(40 + v / 2, y + 22, copied, "w") + mid(40 + v + (w - v) / 2, y + 22, freed, "w");
        s += arr(444, y + 18, 488, y + 18, k);
        s += card2(492, y - 4, 190, 44, wa, "flash writes / your writes", k);
        return s;
    };
    return note(40, 40, "one 64-page block: valid pages must be copied before the erase", "w")
        + row(56, 48, "48 valid: copy", "16 free", "64 / 16 = 4", "r")
        + row(128, 16, "16 valid", "48 free", "64 / 48 = 1.33", "g");
}, "TRIM and spare space lower the number of valid pages in the victim", "g");

DIAGRAMS["t62-nvme"] = diagram("NVMe Gives Each CPU Its Own Queue", 300, () => {
    let s = panel(20, 16, 330, 220, "AHCI (SATA)", "r") + panel(370, 16, 330, 220, "NVMe (PCIe)", "g");
    for (let i = 0; i < 4; i++) {
        s += card(40 + i * 74, 60, 66, 30, "cpu" + i, "b");
        s += arr(73 + i * 74, 92, 140 + i * 30, 126, "r");
        s += card(390 + i * 74, 60, 66, 30, "cpu" + i, "b");
        s += arr(423 + i * 74, 92, 423 + i * 74, 126, "g");
        s += card2(390 + i * 74, 130, 66, 44, "SQ, CQ", "pair " + i, "g");
    }
    s += card2(100, 130, 170, 44, "one queue", "32 commands", "r");
    s += mid(185, 210, "all CPUs share it", "w") + mid(535, 210, "up to 65,535 queues × 65,536", "w");
    return s;
}, "SQ = submission queue, CQ = completion queue: no shared lock between CPUs", "g");
    }

    // ── Topic 63: The Block Layer, I/O Schedulers and iostat ──
    {
DIAGRAMS["t63-path"] = diagram("The Page Cache Decides Whether the Disk Is Touched", 250, () => {
    let s = card2(20, 40, 130, 46, "read()", "nightly", "b") + arr(154, 63, 196, 63, "a");
    s += card2(200, 40, 150, 46, "page cache", "in RAM", "p") + arr(354, 63, 446, 63, "g");
    s += mid(400, 52, "hit", "g") + card2(450, 40, 150, 46, "copy to user", "no disk I/O", "g");
    s += arr(275, 90, 275, 134, "a") + note(283, 116, "miss", "a");
    s += card2(200, 138, 150, 46, "file system", "offset → sector", "p") + arr(354, 161, 386, 161, "a");
    s += card2(390, 138, 90, 46, "bio", "sectors", "a") + arr(484, 161, 512, 161, "a");
    s += card2(516, 138, 90, 46, "request", "blk-mq", "a") + arr(610, 161, 636, 161, "a");
    return s + card2(640, 138, 66, 46, "vda", "driver", "b");
}, "Only a miss or writeback becomes block I/O");

DIAGRAMS["t63-merge"] = diagram("Seven Bios Become Three Requests", 260, () => {
    let s = note(20, 44, "bios in the order submitted (R read, W write, start sector; each 4 KiB)");
    const bios = [["R 2048", "b"], ["W 9000", "p"], ["R 2056", "b"], ["R 40000", "s"], ["R 2064", "b"], ["W 9008", "p"], ["R 2072", "b"]];
    bios.forEach(([t, k], i) => { s += card(20 + i * 98, 54, 90, 30, t, k, 11); });
    s += arr(360, 90, 360, 122, "a") + note(370, 110, "plug: merge neighbours", "a");
    s += card2(60, 128, 190, 52, "R 2048, 16 KiB", "4 bios", "b");
    s += card2(270, 128, 190, 52, "W 9000, 8 KiB", "2 bios", "p");
    return s + card2(480, 128, 180, 52, "R 40000, 4 KiB", "1 bio, no neighbour", "s");
}, "Same direction and touching sectors: one request");

DIAGRAMS["t63-mq"] = diagram("Four CPUs Feed One Hardware Queue on vda", 260, () => {
    let s = "";
    [0, 1, 2, 3].forEach((i) => {
        const x = 40 + i * 170;
        s += card2(x, 36, 130, 44, `CPU ${i}`, "software queue", "b") + arr(x + 65, 84, 250 + i * 72, 112, "a");
    });
    s += card(220, 116, 280, 32, "mq-deadline orders them", "p") + arr(360, 150, 360, 168, "a");
    s += card(220, 172, 280, 32, "1 hardware queue, 128 tags", "a") + arr(504, 188, 566, 188, "g");
    return s + card2(570, 166, 130, 44, "virtio disk", "host does I/O", "g");
}, "Per-CPU entry avoids one shared queue; the device sets the hardware queues");

DIAGRAMS["t63-default"] = diagram("The Default Scheduler Follows the Queue Count", 284, () => {
    let s = card(240, 36, 240, 34, "driver asks for no scheduler?", "p") + arr(484, 53, 546, 53, "a") + mid(515, 44, "yes");
    s += card2(550, 32, 140, 44, "none", "e.g. loop", "s") + arr(360, 74, 360, 100, "a") + note(368, 90, "no");
    s += card(220, 104, 280, 34, "one hardware queue or shared tags?", "p");
    s += arr(290, 142, 200, 172, "a") + mid(226, 154, "yes") + arr(430, 142, 520, 172, "a") + mid(496, 154, "no");
    s += card2(90, 176, 200, 46, "mq-deadline", "vda on lantern-01", "g");
    return s + card2(430, 176, 200, 46, "none", "multi-queue NVMe", "g");
}, "SSD or hard disk is not the question the kernel asks");

DIAGRAMS["t63-wbt"] = diagram("Writeback Throttling Keeps Room for Reads", 250, () => {
    let s = panel(20, 36, 330, 150, "WITHOUT THROTTLING", "r") + panel(370, 36, 330, 150, "WITH THROTTLING", "g");
    s += cells(["W", "W", "W", "W", "W", "R"], 45, 90, 46, { k: "r", hl: { 5: "a" } });
    s += mid(183, 150, "read waits behind five writes", "w") + mid(183, 170, "writeback filled the queue");
    s += cells(["W", "W", "R"], 395, 90, 46, { k: "p", hl: { 2: "g" } });
    s += card(565, 90, 115, 32, "3 writes held", "s", 11);
    return s + mid(535, 150, "read waits behind two writes", "w") + mid(535, 170, "fewer background writes let in");
}, "When reads miss the latency target, writeback is scaled back", "g");

DIAGRAMS["t63-cgroup"] = diagram("A Ceiling Wastes Idle Disk, a Weight Shares It", 250, () => {
    let s = note(20, 46, "nightly is the only job reading; this disk could give 200 MiB/s (assumed)");
    s += note(20, 78, "io.max rbps: 50 MiB/s", "a") + bar(190, 66, 50, 2, "", "50 MiB/s", "a");
    s += note(20, 112, "io.weight 50", "g") + bar(190, 100, 200, 2, "", "200 MiB/s", "g");
    s += note(20, 156, "boxoffice (weight 100) starts reading too:", "w");
    return s + note(20, 182, "weights then split device time 100 : 50; the ceiling stays at 50 MiB/s");
}, "Use a ceiling for a guarantee, a weight to share what is free");

DIAGRAMS["t63-util"] = diagram("Busy All the Time Is Not the Same as Full", 260, () => {
    let s = note(20, 46, "model: 0.1 ms per request, drive can work on 32 at once");
    const rows = [["1 in flight", 10, "10,000/s, await 0.1 ms", "a"], ["32 in flight", 320, "320,000/s, await 0.1 ms", "g"], ["64 in flight", 320, "320,000/s, await 0.2 ms", "r"]];
    rows.forEach(([label, v, text, k], i) => {
        const y = 66 + i * 44;
        s += note(20, y + 16, label, "w") + bar(130, y, v, 1, "", "", k) + note(470, y + 16, text, k) + note(655, y + 16, "util 100%");
    });
    return s;
}, "%util says the drive was never idle, not that it has no room", "r");

DIAGRAMS["t63-dm"] = diagram("Layers Stack: File System, Mapper, Disk", 280, () => {
    let s = card2(220, 34, 280, 42, "ext4", "sees one ordinary disk", "b") + arr(360, 80, 360, 94, "a");
    s += card2(220, 98, 280, 42, "logical volume (linear)", "LVM: resize, pool", "p") + arr(360, 144, 360, 158, "a");
    s += card2(220, 162, 280, 42, "dm-crypt", "encrypts each sector", "p") + arr(504, 183, 556, 183, "a");
    s += card2(560, 162, 140, 42, "vda", "ciphertext", "g");
    s += note(20, 60, "plaintext above", "a") + seg(196, 108, 196, 196, "s") + seg(196, 108, 206, 108, "s") + seg(196, 196, 206, 196, "s");
    return s + note(20, 146, "device mapper", "w") + note(20, 164, "virtual devices");
}, "Each layer is a block device, so they can be stacked");
    }

    // ── Topic 64: RAID, Checksums and Backups ──
    {
DIAGRAMS["t64-layouts"] = diagram("Where Each Block Lands on Four Disks", 310, () => {
    let s = "";
    const col = (x0, title, rows, k) => {
        s += panel(x0, 16, 224, 232, title, k);
        ["disk 0", "disk 1", "disk 2", "disk 3"].forEach((d, i) => { s += mid(x0 + 34 + i * 52, 58, d); });
        rows.forEach((r, j) => r.forEach((v, i) => {
            s += card(x0 + 10 + i * 52, 68 + j * 36, 48, 30, v, v[0] === "P" ? "p" : "b");
        }));
    };
    col(14, "RAID 0: striped", [["0", "1", "2", "3"], ["4", "5", "6", "7"], ["8", "9", "10", "11"], ["12", "13", "14", "15"]], "b");
    col(248, "RAID 10: pairs", [["0", "0", "1", "1"], ["2", "2", "3", "3"], ["4", "4", "5", "5"], ["6", "6", "7", "7"]], "g");
    col(482, "RAID 5: parity", [["0", "1", "2", "P0"], ["3", "4", "P1", "5"], ["6", "P2", "7", "8"], ["P3", "9", "10", "11"]], "p");
    s += mid(126, 232, "holds 4 disks of data", "w") + mid(360, 232, "holds 2 disks of data", "w") + mid(594, 232, "holds 3 disks of data", "w");
    return s;
}, "More redundancy means less room for data: 4, 2 or 3 disks out of 4", "b");

DIAGRAMS["t64-small-write"] = diagram("One Small Write Costs Four Disk I/Os on RAID 5", 300, () => {
    let s = card2(20, 40, 150, 46, "1. read D1", "old = 0x0C", "b") + card2(20, 150, 150, 46, "2. read P", "old = 0x03", "p");
    s += arr(174, 63, 276, 108, "a") + arr(174, 173, 276, 128, "a");
    s += card2(280, 94, 170, 50, "P xor Dold xor Dnew", "= 0x08", "p");
    s += card(290, 30, 150, 30, "new D1 = 0x07", "a") + arr(365, 62, 365, 90, "a");
    s += arr(454, 108, 546, 63, "g") + arr(454, 128, 546, 173, "g");
    s += card2(550, 40, 150, 46, "3. write D1", "new = 0x07", "g") + card2(550, 150, 150, 46, "4. write P", "new = 0x08", "g");
    s += mid(365, 182, "D0 and D2 are not read", "w") + mid(365, 204, "two reads, then two writes");
    return s;
}, "Penalty 4 on RAID 5, 6 on RAID 6, 2 on RAID 10", "a");

DIAGRAMS["t64-write-hole"] = diagram("A Power Cut Plus a Dead Disk Gives Wrong Data", 320, () => {
    const row = (y, label, vals, ks) => {
        let r = note(20, y + 20, label, "w");
        vals.forEach((v, i) => { r += card(190 + i * 128, y, 112, 32, v, ks[i]); });
        return r;
    };
    let s = "";
    ["D0", "D1", "D2", "parity"].forEach((d, i) => { s += mid(246 + i * 128, 26, d); });
    s += row(36, "before", ["0x0A", "0x0C", "0x05", "0x03"], ["b", "b", "b", "p"]);
    s += row(96, "power cut", ["0x0A", "0x07 new", "0x05", "0x03 old"], ["b", "a", "b", "r"]);
    s += row(156, "D0 disk dies", ["lost", "0x07", "0x05", "0x03 old"], ["s", "b", "b", "r"]);
    s += row(216, "rebuild", ["0x01 wrong", "0x07", "0x05", "0x03"], ["r", "b", "b", "s"]);
    return s;
}, "D0 was never written, yet it returns 0x01 instead of 0x0A, with no error", "r");

DIAGRAMS["t64-checksum-place"] = diagram("Only a Checksum Kept Elsewhere Catches a Lost Write", 310, () => {
    let s = panel(14, 16, 340, 226, "checksum beside the block", "r");
    s += card2(40, 66, 130, 50, "block: D4", "old content", "a") + card2(196, 66, 130, 50, "sum of D4", "old sum", "a");
    s += arr(105, 120, 105, 156, "s") + arr(261, 120, 261, 156, "s");
    s += card(70, 160, 228, 32, "they match: passes", "r") + mid(184, 218, "the write of D5 was lost, unseen", "w");
    s += panel(366, 16, 340, 226, "checksum in the parent", "g");
    s += card2(392, 66, 130, 50, "block: D4", "old content", "a") + card2(548, 66, 130, 50, "parent", "sum of D5", "g");
    s += arr(457, 120, 457, 156, "s") + arr(613, 120, 613, 156, "s");
    s += card(422, 160, 228, 32, "no match: caught", "g") + mid(536, 218, "repair from another copy", "w");
    return s;
}, "A checksum stored next to stale data is stale too", "g");

DIAGRAMS["t64-rpo-rto"] = diagram("RPO Looks Back to the Last Copy, RTO Forward to Service", 270, () => {
    let s = seg(40, 120, 690, 120, "s", "", 2);
    s += card2(30, 40, 150, 46, "Fri 02:00", "nightly backup", "g") + seg(105, 90, 105, 120, "g");
    s += card2(300, 40, 130, 46, "Fri 18:00", "sale starts", "b") + seg(365, 90, 365, 120, "b");
    s += card2(450, 40, 130, 46, "Fri 20:00", "SSD dies", "r") + seg(515, 90, 515, 120, "r");
    s += card2(590, 40, 116, 46, "back", "selling again", "g") + seg(648, 90, 648, 120, "g");
    s += arr(511, 146, 109, 146, "r") + mid(310, 168, "bookings at risk: 18 hours (RPO looks here)", "w");
    s += arr(519, 146, 644, 146, "a") + mid(590, 168, "outage (RTO)", "w");
    s += mid(360, 196, "goal: lose at most 5 minutes, be back within 1 hour");
    return s;
}, "A shorter RPO needs more frequent copies; a shorter RTO needs a faster restore", "a");
    }

    // ── Topic 65: I/O Models: Blocking, Non-Blocking, select, poll and epoll ──
    {
DIAGRAMS["t65-five-models"] = diagram("The Five Models Differ in Where Your Thread Waits", 330, () => {
    let s = mid(300, 22, "wait for data", "w") + mid(520, 22, "copy into your buffer", "w");
    const rows = [
        ["blocking", "asleep in read()", "r", "asleep in read()", "r"],
        ["non-blocking", "ask again: EAGAIN", "a", "read() copies", "r"],
        ["multiplexing", "asleep in epoll_wait()", "b", "read() copies", "r"],
        ["signal-driven", "free until SIGIO", "g", "read() copies", "r"],
        ["asynchronous", "free", "g", "free: told when done", "g"],
    ];
    rows.forEach(([name, a, ka, b, kb], i) => {
        const y = 36 + i * 46;
        s += note(20, y + 22, name, "w") + card(180, y, 240, 36, a, ka) + arr(424, y + 18, 436, y + 18, "s") + card(440, y, 200, 36, b, kb);
    });
    return s;
}, "Only asynchronous I/O frees the thread during both stages", "g");

DIAGRAMS["t65-scan"] = diagram("poll Re-reads the Whole List, epoll Returns What Is Ready", 280, () => {
    let s = panel(20, 14, 330, 200, "poll: every call", "r") + panel(370, 14, 330, 200, "epoll: every wait", "g");
    s += card(45, 62, 280, 34, "pass in 2,000 entries (16,000 bytes)", "b") + arr(185, 100, 185, 114, "a");
    s += card(45, 118, 280, 34, "kernel checks all 2,000", "r") + arr(185, 156, 185, 170, "a");
    s += card(45, 174, 280, 30, "answer: 1 is ready", "g");
    s += card(395, 62, 280, 34, "pass in nothing: list kept inside", "b") + arr(535, 100, 535, 114, "a");
    s += card(395, 118, 280, 34, "kernel reads the ready list", "p") + arr(535, 156, 535, 170, "a");
    s += card(395, 174, 280, 30, "answer: 1 is ready", "g");
    return s;
}, "Work per call: everything watched, or only what is ready", "g");

DIAGRAMS["t65-inside"] = diagram("One epoll Instance Keeps Two Lists", 290, () => {
    let s = panel(190, 14, 330, 210, "epoll instance (kernel)", "p");
    s += note(210, 62, "interest list: a tree", "w");
    s += cells(["Mira", "Dev", "Asha"], 210, 72, 96, { k: "b" });
    s += note(210, 142, "ready list", "w");
    s += cells(["Dev"], 210, 152, 96, { k: "a" });
    s += card2(20, 150, 130, 48, "packet", "for Dev", "a") + arr(152, 172, 204, 172, "a");
    s += card2(560, 66, 140, 48, "epoll_ctl", "add once", "b") + arr(556, 90, 504, 90, "s");
    s += card2(560, 150, 140, 48, "epoll_wait", "returns Dev", "g") + arr(312, 168, 556, 168, "g");
    s += mid(360, 212, "a callback on the socket adds Dev here", "a");
    return s;
}, "Adding costs a tree operation; waiting costs only the ready entries", "p");

DIAGRAMS["t65-level-edge"] = diagram("The Same Unread Bytes, Two Answers", 270, () => {
    let s = note(20, 56, "level", "w") + note(20, 156, "edge", "w");
    const step = (y, last, k) => card2(80, y, 150, 48, "192 bytes come", "wait: 1 event", "a") + arr(234, y + 24, 256, y + 24, "s")
        + card2(260, y, 150, 48, "read 64", "128 remain", "b") + arr(414, y + 24, 436, y + 24, "s")
        + card2(440, y, 260, 48, "wait again", last, k);
    s += step(30, "1 event: still readable", "g");
    s += step(130, "no event: nothing changed", "r");
    s += mid(360, 112, "same socket, same bytes, only the EPOLLET flag differs", "");
    return s;
}, "Level reports a state; edge reports a change, so drain until EAGAIN", "a");

DIAGRAMS["t65-ready-done"] = diagram("Readiness Needs a Second Call, Completion Does Not", 260, () => {
    let s = note(20, 36, "readiness: epoll, kqueue", "w");
    s += card(20, 48, 180, 40, "wait: fd 7 ready?", "b") + arr(204, 68, 266, 68, "a") + card(270, 48, 180, 40, "you call read()", "a") + arr(454, 68, 516, 68, "a") + card(520, 48, 180, 40, "data in buffer", "g");
    s += note(20, 134, "completion: IOCP, io_uring", "w");
    s += card(20, 146, 180, 40, "submit: fd + buffer", "p") + arr(204, 166, 266, 166, "a") + card(270, 146, 180, 40, "kernel reads", "p") + arr(454, 166, 516, 166, "a") + card(520, 146, 180, 40, "done: 64 bytes", "g");
    return s;
}, "Readiness says you may try; completion says it has happened", "b");

DIAGRAMS["t65-closed-fd"] = diagram("The Watch Lives as Long as the Open File", 270, () => {
    let s = card2(30, 34, 170, 48, "parent: fd 7", "closed", "s") + card2(30, 144, 170, 48, "helper: fd 7", "still open", "a");
    s += card2(300, 90, 170, 48, "open file", "1 reference left", "b");
    s += seg(204, 58, 296, 102, "s", "5 4") + arr(204, 168, 296, 126, "a");
    s += card2(540, 90, 160, 48, "epoll watch", "(7, open file)", "r") + arr(536, 114, 474, 114, "r");
    s += mid(385, 180, "close(7) removed one reference, not the file", "");
    return s;
}, "Call EPOLL_CTL_DEL before close when copies may exist", "r");
    }

    // ── Topic 66: io_uring, Asynchronous I/O and Zero Copy ──
    {
DIAGRAMS["t66-why-epoll"] = diagram('A File Is Always "Ready", Even When the Disk Is Not', 250, () => {
    let s = note(20, 28, "SOCKET", "w");
    s += card2(20, 40, 160, 46, "epoll_wait", "waits for data", "a") + arr(184, 63, 256, 63, "a");
    s += card2(260, 40, 160, 46, "data arrives", "by itself", "b") + arr(424, 63, 496, 63, "g");
    s += card2(500, 40, 200, 46, "read()", "returns at once", "g");
    s += note(20, 118, "REGULAR FILE", "w");
    s += card2(20, 130, 160, 46, "poll bookings.log", "says readable", "a") + arr(184, 153, 256, 153, "a");
    s += card2(260, 130, 160, 46, "read()", "page not cached", "p") + arr(424, 153, 496, 153, "r");
    s += card2(500, 130, 200, 46, "thread sleeps", "until the disk answers", "r");
    return s;
}, "For files, hand over the whole operation instead of asking whether it is ready", "a");

DIAGRAMS["t66-two-rings"] = diagram("Two One-Way Rings, One Writer per Counter", 270, () => {
    let s = panel(20, 16, 160, 190, "PROGRAM", "b");
    s += panel(540, 16, 160, 190, "KERNEL", "p");
    s += note(360, 42, "submission queue (SQ): SQEs", "w", "middle");
    s += cells(["r417", "r418", "r419", "free"], 260, 52, 50, { hl: { 0: "a", 1: "a", 2: "a", 3: "s" } });
    s += arr(184, 68, 252, 68, "a") + arr(466, 68, 534, 68, "a");
    s += mid(218, 60, "tail", "") + mid(500, 60, "head", "");
    s += note(360, 142, "completion queue (CQ): CQEs", "w", "middle");
    s += cells(["418", "417", "free", "free"], 260, 152, 50, { hl: { 0: "g", 1: "g", 2: "s", 3: "s" } });
    s += arr(534, 168, 466, 168, "g") + arr(252, 168, 184, 168, "g");
    s += mid(500, 160, "tail", "") + mid(218, 160, "head", "");
    s += mid(100, 72, "fills SQEs") + mid(100, 172, "reads CQEs");
    s += mid(620, 72, "takes SQEs") + mid(620, 172, "posts CQEs");
    return s;
}, "Match results by user_data: here 418 finished before 417", "g");

DIAGRAMS["t66-batch"] = diagram("One Trip into the Kernel Can Carry a Whole Batch", 260, () => {
    let s = note(20, 44, "3 x read()", "w");
    for (let i = 0; i < 3; i++) s += card(150 + i * 120, 26, 104, 30, "1 call", "r");
    s += note(520, 44, "3 trips", "r");
    s += note(20, 100, "io_uring batch", "w");
    s += card(150, 82, 344, 30, "1 io_uring_enter: 3 SQEs", "g");
    s += note(520, 100, "1 trip", "g");
    s += note(20, 156, "multishot", "w");
    s += card(150, 138, 104, 30, "1 SQE", "a") + arr(258, 153, 286, 153, "a");
    s += card(290, 138, 62, 30, "CQE", "g") + card(360, 138, 62, 30, "CQE", "g") + card(430, 138, 64, 30, "CQE", "g");
    s += note(520, 156, "stays armed", "a");
    s += mid(360, 192, "each CQE that carries F_MORE says: more will follow");
    return s;
}, "Count trips into the kernel, not operations", "b");

DIAGRAMS["t66-gates"] = diagram("Three Gates Before a Ring Exists", 250, () => {
    let s = card2(20, 40, 130, 50, "setup call", "ticketd", "b") + arr(154, 65, 190, 65, "a");
    s += card2(194, 40, 140, 50, "seccomp", "Docker default", "p") + arr(338, 65, 374, 65, "a");
    s += card2(378, 40, 150, 50, "sysctl", "io_uring_disabled", "p") + arr(532, 65, 568, 65, "g");
    s += card2(572, 40, 128, 50, "ring fd", "rings mapped", "g");
    s += arr(264, 94, 264, 136, "r") + arr(453, 94, 453, 136, "r");
    s += card2(194, 140, 140, 46, "EPERM", "call not listed", "r");
    s += card2(378, 140, 150, 46, "EPERM", "2, or 1 unprivileged", "r");
    return s;
}, "The same error can come from two places: check both, and keep a fallback", "r");

DIAGRAMS["t66-copies"] = diagram("sendfile Removes the Trip Through Your Program", 280, () => {
    let s = note(20, 30, "read + write: 4 copies, 2 by CPU", "w");
    const row = (y, items) => items.map(([x, t, k]) => card(x, y, 108, 34, t, k)).join("");
    s += row(42, [[20, "disk", "s"], [168, "page cache", "b"], [316, "your buffer", "r"], [464, "socket buf", "b"], [592, "card", "s"]]);
    s += arr(132, 59, 164, 59, "g") + arr(280, 59, 312, 59, "r") + arr(428, 59, 460, 59, "r") + arr(574, 59, 589, 59, "g");
    s += mid(148, 92, "DMA", "g") + mid(296, 92, "CPU") + mid(444, 92, "CPU") + mid(582, 92, "DMA", "g");
    s += note(20, 128, "sendfile: your buffer is never touched", "w");
    s += row(140, [[20, "disk", "s"], [168, "page cache", "b"], [464, "socket buf", "b"], [592, "card", "s"]]);
    s += arr(132, 157, 164, 157, "g") + arr(280, 157, 460, 157, "a") + arr(574, 157, 589, 157, "g");
    s += mid(148, 190, "DMA", "g") + mid(370, 190, "1 CPU copy, or only references", "w") + mid(582, 190, "DMA", "g");
    return s;
}, "Zero copy means no needless CPU copy: the device still moves the bytes", "g");

DIAGRAMS["t66-paths"] = diagram("Three Ways to Reach the Disk", 290, () => {
    let s = "";
    const col = (x, title, k) => note(x + 100, 28, title, "w", "middle") + card(x, 40, 200, 34, "your program", k);
    s += col(20, "buffered", "b") + col(260, "O_DIRECT", "a") + col(500, "kernel bypass", "p");
    s += arr(120, 78, 120, 98, "b") + card(20, 102, 200, 34, "page cache", "b");
    s += arr(120, 140, 120, 160, "b") + card(20, 164, 200, 34, "kernel driver", "b");
    s += arr(360, 78, 360, 160, "a") + card(260, 164, 200, 34, "kernel driver", "a");
    s += card(500, 102, 200, 34, "driver inside program", "p") + arr(600, 78, 600, 98, "p");
    s += arr(120, 202, 120, 216, "b") + arr(360, 202, 360, 216, "a") + arr(600, 140, 600, 216, "p");
    s += card(20, 220, 680, 20, "the device", "s");
    return s;
}, "Each step removed is a service you must now provide yourself", "a");
    }

    // ── Topic 67: Network File Systems and RPC ──
    {
DIAGRAMS["t67-rpc-path"] = diagram("One Call Crosses Two Stubs and a Network", 260, () => {
    let s = panel(14, 14, 290, 182, "CLIENT: lantern-01", "b") + panel(416, 14, 290, 182, "SERVER: files-01", "p");
    s += card2(34, 52, 250, 40, "boxoffice calls read()", "looks local", "b") + arr(159, 94, 159, 134, "a");
    s += card2(34, 138, 250, 44, "client stub", "marshal: handle, 26624, 64", "a");
    s += arr(286, 160, 434, 160, "a") + mid(360, 150, "request bytes", "w");
    s += card2(436, 138, 250, 44, "server stub", "unmarshal the bytes", "a") + arr(561, 136, 561, 96, "a");
    s += card2(436, 52, 250, 40, "real read on files-01", "returns 64 bytes", "g");
    s += arr(434, 72, 286, 72, "g") + mid(360, 62, "reply bytes", "g");
    return s;
}, "The stubs hide the packing, but they cannot hide a lost message", "b");

DIAGRAMS["t67-three-losses"] = diagram("Three Failures, One Symptom", 260, () => {
    let s = "";
    [["request lost", "never ran", "s", 14], ["server down", "none, or part", "a", 252], ["reply lost", "it ran", "r", 490]].forEach(([what, ran, k, x]) => {
        s += card2(x, 24, 216, 46, what, "server: " + ran, k) + arr(x + 108, 74, x + 108, 118, k);
        s += card(x, 122, 216, 34, "client: timeout", "b");
    });
    s += note(360, 188, "The client cannot tell which of the three happened.", "w", "middle");
    return s;
}, "Retry only what is idempotent, or what the server can recognise", "r");

DIAGRAMS["t67-file-handle"] = diagram("The Generation Number Stops an Old Handle", 250, () => {
    let s = card2(16, 66, 200, 54, "client's handle", "vol1, inode 1207, gen 3", "b");
    s += arr(220, 82, 312, 58, "a") + arr(220, 106, 312, 150, "r");
    s += card2(316, 30, 200, 50, "before delete", "inode 1207 is gen 3", "s") + arr(520, 55, 586, 55, "g") + card(590, 34, 114, 42, "data", "g");
    s += card2(316, 126, 200, 50, "inode reused", "inode 1207 is gen 4", "p") + arr(520, 151, 586, 151, "r") + card(590, 130, 114, 42, "ESTALE", "r");
    s += note(116, 140, "same handle, two times", "", "middle");
    return s;
}, "A reused inode number gets a new generation, so old handles fail", "p");

DIAGRAMS["t67-close-to-open"] = diagram("Fresh Data Is Promised Between close and open", 290, () => {
    let s = lanes([[110, "lantern-01", "a"], [360, "files-01", "g"], [610, "lantern-02", "b"]], 14, 232, 150);
    s += msg(610, 360, 66, "open, read F7 = .", "b");
    s += msg(110, 360, 104, "close sends X", "a");
    s += note(598, 130, "file still open:", "w", "end") + note(598, 146, "may read .", "w", "end");
    s += msg(610, 360, 180, "new open: changed?", "b");
    s += msg(360, 610, 214, "yes, F7 = X", "g");
    return s;
}, "close pushes, open checks. A file held open gets no such promise", "g");

DIAGRAMS["t67-hard-soft"] = diagram("hard Waits, soft Gives Up", 270, () => {
    let s = card(240, 14, 240, 34, "files-01 does not answer", "r");
    s += arr(300, 50, 184, 80, "a") + arr(420, 50, 536, 80, "a");
    s += panel(14, 84, 340, 128, "hard (default)", "g") + panel(366, 84, 340, 128, "soft", "r");
    s += card(34, 126, 300, 30, "retry for ever", "g") + note(184, 180, "program waits, often in state D", "w", "middle") + note(184, 198, "no error is reported", "", "middle");
    s += card(386, 126, 300, 30, "give up after retrans retries", "r") + note(536, 180, "program gets EIO", "w", "middle") + note(536, 198, "if unchecked, data can be lost", "", "middle");
    return s;
}, "Over TCP: timeo 60 s, retrans 2 by default", "a");

DIAGRAMS["t67-delegation"] = diagram("A Delegation Is Recalled Before a Conflict", 300, () => {
    let s = lanes([[110, "lantern-01", "a"], [360, "server", "g"], [610, "lantern-02", "b"]], 14, 240, 150);
    s += msg(360, 110, 66, "write delegation", "g");
    s += note(122, 92, "caches freely", "w", "start");
    s += msg(610, 360, 112, "OPEN to write", "b");
    s += msg(360, 110, 144, "recall", "a");
    s += msg(110, 360, 184, "flush, return it", "a");
    s += msg(360, 610, 220, "open succeeds", "g");
    return s;
}, "The server calls back first, so the second client never sees old data", "g");

DIAGRAMS["t67-afs-nfs"] = diagram("Change 64 Bytes of a 2 GB File", 250, () => {
    let s = panel(14, 14, 340, 176, "NFS: move pieces", "g") + panel(366, 14, 340, 176, "AFS: move whole files", "r");
    s += card2(34, 58, 300, 46, "open", "check attributes", "b") + card2(34, 120, 300, 46, "write + close", "sends 64 bytes of data", "g");
    s += card2(386, 58, 300, 46, "open", "fetch 2 GB to local disk", "r") + card2(386, 120, 300, 46, "write + close", "store 2 GB back", "r");
    return s;
}, "AFS wins when a large unchanged file is read again from local disk", "p");

DIAGRAMS["t67-storage-kinds"] = diagram("Three Shapes of Remote Storage", 270, () => {
    let s = panel(14, 14, 222, 196, "BLOCK", "b") + panel(249, 14, 222, 196, "FILE", "g") + panel(484, 14, 222, 196, "OBJECT", "p");
    s += cells([0, 1, 2, 3], 37, 60, 44) + note(125, 122, "read block 2", "w", "middle") + note(125, 156, "client adds the file system", "", "middle");
    s += card(265, 58, 190, 30, "/var/lib/lantern", "g") + card(285, 98, 170, 30, "bookings.log", "g") + note(360, 156, "server keeps names", "", "middle") + note(360, 174, "NFS, AFS, SMB", "", "middle");
    s += card2(500, 58, 190, 46, "id: B-000417", "data + metadata", "p") + note(595, 156, "put and get by ID", "", "middle") + note(595, 174, "no directory tree", "", "middle");
    return s;
}, "Pick by who must understand the files: the client, the server or your code", "b");
    }

    // ── Topic 68: Sockets and the Kernel Network Path ──
    {
DIAGRAMS["t68-calls"] = diagram("One Listener, a New Descriptor per Client", 300, () => {
    let s = panel(20, 14, 330, 224, "boxoffice (server)", "b");
    s += card(40, 56, 92, 34, "socket()", "s") + arr(134, 73, 156, 73) + card(160, 56, 70, 34, "bind()", "s") + arr(232, 73, 252, 73) + card(256, 56, 82, 34, "listen()", "s");
    s += card2(40, 108, 190, 46, "fd 22: listening", "port 8080, stays open", "p");
    s += card2(40, 176, 140, 46, "fd 23", "Mira's connection", "a") + card2(196, 176, 140, 46, "fd 24", "Dev's connection", "a");
    s += arr(100, 156, 100, 172, "a") + arr(220, 156, 250, 172, "a");
    s += note(240, 135, "accept() → new fd", "a");
    s += panel(510, 14, 190, 224, "clients", "g");
    s += card2(530, 84, 150, 46, "Mira's browser", "connect()", "g") + card2(530, 164, 150, 46, "Dev's browser", "connect()", "g");
    s += arr(526, 100, 354, 100, "g") + arr(526, 180, 354, 150, "g");
    return s + mid(430, 90, "handshake", "w");
}, "accept() hands out one new descriptor per connection; the listener stays", "b");

DIAGRAMS["t68-two-queues"] = diagram("Two Queues Sit Between SYN and accept()", 300, () => {
    let s = card2(20, 60, 110, 50, "client", "sends SYN", "b");
    s += panel(172, 30, 160, 116, "SYN queue", "p");
    s += card(188, 76, 128, 30, "half-open", "p") + mid(252, 128, "also bounded");
    s += panel(374, 30, 190, 116, "accept queue", "a");
    s += cells(["c1", "c2", "c3"], 396, 76, 48, { k: "a" }) + mid(469, 128, "min(backlog, somaxconn)");
    s += card2(596, 60, 104, 50, "accept()", "new fd", "g");
    s += arr(132, 85, 168, 85, "b") + arr(334, 85, 370, 85, "a") + arr(566, 85, 592, 85, "g");
    s += mid(353, 165, "final ACK moves it right", "w");
    s += card2(250, 190, 290, 46, "queue full: handshake dropped", "ListenOverflows + 1, client retries", "r");
    return s + arr(469, 148, 440, 186, "r", "5 4");
}, "The backlog sizes the accept queue: backlog 2 holds 3 finished connections", "a");

DIAGRAMS["t68-backpressure"] = diagram("A Slow Reader Fills Every Buffer Back to the Writer", 260, () => {
    let s = card2(20, 70, 140, 54, "boxoffice", "write() → false", "a");
    s += card2(196, 70, 140, 54, "Node's buffer", "waits for drain", "a");
    s += card2(372, 70, 140, 54, "send buffer", "full", "r");
    s += card2(548, 70, 152, 54, "phone's buffer", "full, not read", "r");
    s += arr(162, 97, 192, 97, "a") + arr(338, 97, 368, 97, "a") + arr(514, 97, 544, 97, "r", "5 4");
    s += mid(360, 44, "data flows to the right", "w");
    s += curve("M624 128 C600 190 480 190 446 130", "r") + mid(540, 196, "1. window 0: stop sending", "w");
    s += curve("M430 128 C360 190 160 190 94 130", "r") + mid(262, 196, "2. no room: stop producing", "w");
    return s;
}, "write() returning true or false never means the other side has the bytes", "r");

DIAGRAMS["t68-path"] = diagram("Receive Climbs Up, Send Goes Down", 372, () => {
    let s = mid(150, 26, "RECEIVE", "w") + mid(570, 26, "SEND", "w");
    const rx = [["NIC ring (DMA)", "b"], ["IRQ → NAPI softirq", "a"], ["IP → TCP", "p"], ["socket receive queue", "a"], ["read() in boxoffice", "g"]];
    const tx = [["NIC ring (DMA)", "b"], ["qdisc → driver", "a"], ["TCP → IP", "p"], ["socket send queue", "a"], ["write() in boxoffice", "g"]];
    for (let i = 0; i < 5; i++) {
        const y = 264 - i * 54;
        s += card(60, y, 180, 36, rx[i][0], rx[i][1]) + card(480, y, 180, 36, tx[i][0], tx[i][1]);
        if (i < 4) s += arr(150, y - 2, 150, y - 16, "a") + arr(570, y - 16, 570, y - 2, "a");
    }
    s += note(252, 258, "XDP runs here (driver)", "a") + note(252, 228, "GRO merges segments");
    s += note(252, 180, "netfilter: prerouting, input", "a") + note(468, 156, "netfilter: output, postrouting", "a", "end");
    s += note(468, 282, "GSO / TSO split large buffers", "", "end");
    return s;
}, "Each step is a queue or a function call; drops happen where a queue is full", "p");

DIAGRAMS["t68-reuse"] = diagram("Reuse Address Permits a Restart, Reuse Port a Group", 300, () => {
    let s = panel(20, 14, 320, 222, "SO_REUSEADDR", "b");
    s += card2(50, 70, 260, 46, "old connections", "TIME_WAIT on port 8080", "s");
    s += card2(50, 150, 260, 46, "new boxoffice", "bind() and listen() succeed", "g");
    s += mid(180, 140, "do not block the restart", "w") + mid(180, 222, "still only one active listener");
    s += panel(380, 14, 320, 222, "SO_REUSEPORT", "a");
    s += card(470, 58, 140, 34, "port 8080", "b");
    for (let i = 0; i < 4; i++) {
        const x = 392 + i * 76;
        s += arr(540, 96, x + 34, 132, "a") + card2(x, 136, 68, 46, "sock " + (i + 1), "queue", "a");
    }
    s += mid(540, 208, "kernel spreads new connections") + mid(540, 224, "same user ID, set before bind()");
    return s;
}, "REUSEADDR: restart at once. REUSEPORT: several accept queues on one port", "b");

DIAGRAMS["t68-veth"] = diagram("A veth Pair Is a Cable Between Two Stacks", 260, () => {
    let s = panel(20, 24, 220, 160, "container namespace", "a");
    s += card2(44, 78, 172, 46, "ticketd", "its own lo", "b") + card(44, 136, 172, 32, "eth0 (veth end A)", "a");
    s += panel(300, 24, 400, 160, "host namespace", "b");
    s += card(316, 136, 104, 32, "veth end B", "a") + card(452, 136, 80, 32, "bridge", "p") + card(564, 136, 120, 32, "host NIC", "b");
    s += card2(470, 70, 180, 40, "netfilter NAT", "rewrites address", "p");
    s += arr(218, 152, 312, 152, "a") + arr(422, 152, 448, 152, "a") + arr(534, 152, 560, 152, "a");
    s += seg(560, 112, 548, 148, "p", "4 4");
    return s + mid(268, 140, "cable", "w");
}, "What goes into one veth end comes out of the other, across the namespace wall", "a");
    }

    // ── Topic 69: Pipes in Depth, FIFOs and UNIX Domain Sockets ──
    {
DIAGRAMS["t69-ring"] = diagram("A Pipe Is a Ring of Page Slots", 250, () => {
    let s = note(40, 30, "16 slots, each pointing to one 4 KiB page", "w");
    s += cells([" ", " ", " ", "4K", "4K", "4K", "904", " ", " ", " ", " ", " ", " ", " ", " ", " "], 40, 90, 40, { hl: { 3: "a", 4: "b", 5: "b", 6: "g" } });
    s += card(100, 40, 120, 28, "read(): tail", "a") + arr(160, 70, 178, 86, "a");
    s += card(300, 40, 150, 28, "write(): head", "g") + arr(345, 70, 340, 86, "g");
    s += mid(360, 146, "slot 15 is followed by slot 0 again");
    s += curve("M660 126 C640 172 80 172 60 128", "s", "5 4");
    return s;
}, "Capacity is 16 page slots. With no free slot, the writer must wait.", "b");

DIAGRAMS["t69-limits"] = diagram("The Same pipe() Call Can Give Very Different Buffers", 220, () => {
    const k = 400 / 1024;
    return bar(210, 40, 8, k, "over the soft limit", "2 pages = 8 KiB", "r")
        + bar(210, 80, 64, k, "default", "16 pages = 64 KiB", "b")
        + bar(210, 120, 1024, k, "F_SETPIPE_SZ, no privilege", "1 MiB", "a");
}, "Read the real size with F_GETPIPE_SZ. Never assume 64 KiB.", "a");

DIAGRAMS["t69-atomic"] = diagram("Only Writes of at Most 4,096 Bytes Stay in One Piece", 260, () => {
    let s = panel(20, 14, 330, 190, "4,000-BYTE WRITES", "g");
    s += cells(["A A A A", "B B B B", "A A A A"], 40, 80, 96, { hl: { 0: "b", 1: "p", 2: "b" } });
    s += mid(185, 140, "each record arrives whole", "g") + mid(185, 164, "order between writers may vary");
    s += panel(370, 14, 330, 190, "6,000-BYTE WRITES", "r");
    s += cells(["A A", "B", "A", "B B"], 392, 80, 72, { hl: { 0: "b", 1: "p", 2: "b", 3: "p" } });
    s += mid(535, 140, "pieces of A and B can mix", "r") + mid(535, 164, "the reader sees broken records");
    return s;
}, "PIPE_BUF protects one write() call from other writers. It does not frame reads.", "b");

DIAGRAMS["t69-deadlock"] = diagram("Both Sides Asleep in write()", 270, () => {
    let s = card2(30, 90, 150, 60, "parent", "not reading yet", "r");
    s += card2(285, 24, 160, 56, "input pipe", "65,536 full", "a");
    s += card2(540, 90, 150, 60, "child", "holds 4,096", "r");
    s += card2(285, 164, 160, 56, "result pipe", "65,536 full", "a");
    s += curve("M110 86 C130 50 200 52 281 52", "r") + curve("M449 52 C530 52 600 50 612 86", "s");
    s += curve("M612 154 C600 192 530 192 449 192", "r") + curve("M281 192 C200 192 130 192 110 154", "s");
    s += note(96, 40, "write sleeps", "r") + note(560, 206, "write sleeps", "r");
    return s;
}, "65,536 + 4,096 + 65,536 = 135,168 bytes, then neither side can move.", "r");

DIAGRAMS["t69-fifo"] = diagram("open() on a FIFO Waits for the Other End", 260, () => {
    let s = lanes([[120, "writer", "b"], [360, "kernel FIFO", "p"], [600, "reader", "g"]], 16, 200, 150);
    s += msg(120, 360, 80, "open for writing", "b");
    s += note(132, 104, "asleep in open()", "a");
    s += msg(600, 360, 126, "open for reading", "g");
    s += msg(360, 120, 154, "both opens return", "g", "5 4");
    s += msg(120, 360, 188, "write bytes", "a");
    return s;
}, "The name is a meeting point. No bytes are stored in the file.", "b");

DIAGRAMS["t69-addresses"] = diagram("Three Ways to Reach the Other Socket", 240, () => {
    let s = panel(20, 14, 218, 168, "PATHNAME", "g");
    s += mid(129, 76, "/run/lantern/tickets.sock", "w") + mid(129, 108, "file permissions apply", "g") + mid(129, 134, "you must unlink it") + mid(129, 160, "survives a crash");
    s += panel(251, 14, 218, 168, "ABSTRACT", "r");
    s += mid(360, 76, "\\0tickets", "w") + mid(360, 108, "no file permissions", "r") + mid(360, 134, "gone with last close") + mid(360, 160, "Linux only");
    s += panel(482, 14, 218, 168, "SOCKETPAIR", "b");
    s += mid(591, 76, "no name", "w") + mid(591, 108, "born connected") + mid(591, 134, "inherit or pass it") + mid(591, 160, "nobody else can dial");
    return s;
}, "Use a pathname socket in a private directory for services.", "g");

DIAGRAMS["t69-fdpass"] = diagram("Passing a Descriptor Shares One Open File", 260, () => {
    let s = panel(20, 20, 190, 150, "SENDER TABLE", "b");
    s += card(50, 90, 130, 34, "fd 5", "b");
    s += panel(510, 20, 190, 150, "RECEIVER TABLE", "g");
    s += card(540, 90, 130, 34, "fd 3 (new)", "g");
    s += card2(280, 76, 160, 62, "open file", "offset, flags", "p");
    s += arr(184, 107, 276, 107, "b") + arr(536, 107, 444, 107, "g");
    s += mid(360, 190, "SCM_RIGHTS message over a UNIX socket", "a");
    return s;
}, "The numbers differ; the offset and flags are shared, as after dup().", "p");

DIAGRAMS["t69-design"] = diagram("boxoffice Reaches ticketd Through One Guarded Socket", 250, () => {
    let s = card2(24, 70, 140, 56, "boxoffice", "user lantern", "b");
    s += panel(208, 20, 304, 160, "/run/lantern  mode 750", "p");
    s += card2(270, 74, 180, 56, "tickets.sock", "mode 600", "a");
    s += card2(552, 70, 140, 56, "ticketd", "listens", "g");
    s += arr(168, 102, 266, 102, "a") + arr(454, 102, 548, 102, "g");
    s += mid(360, 158, "bruno (UID 1003): permission denied", "r");
    return s;
}, "The file system decides who may connect; 64-byte records carry the jobs.", "g");
    }

    // ── Topic 70: Shared Memory, Message Queues and Semaphores Between Processes ──
    {
DIAGRAMS["t70-copy-vs-share"] = diagram("Message Passing Copies, Shared Memory Does Not", 290, () => {
    let s = panel(20, 14, 330, 210, "MESSAGE PASSING", "b");
    s += card2(34, 62, 86, 46, "boxoffice", "job 417", "b") + card2(142, 62, 86, 46, "kernel", "buffer", "p") + card2(250, 62, 86, 46, "ticketd", "job 417", "g");
    s += arr(122, 85, 138, 85, "a") + arr(230, 85, 246, 85, "a");
    s += note(34, 140, "1. write(): copy into the kernel", "a") + note(34, 162, "2. read(): copy out of the kernel", "a");
    s += note(34, 196, "3 places hold the record", "w");
    s += panel(370, 14, 330, 210, "SHARED MEMORY", "g");
    s += card2(384, 62, 86, 46, "boxoffice", "store", "b") + card2(492, 62, 86, 46, "one page", "job 417", "g") + card2(600, 62, 86, 46, "ticketd", "load", "g");
    s += arr(472, 85, 488, 85, "a") + arr(596, 85, 582, 85, "a");
    s += note(384, 140, "1. a normal store, no system call", "g") + note(384, 162, "2. a normal load, no system call", "g");
    return s + note(384, 196, "1 place holds the record", "w");
}, "Sharing removes the copies, but then you must say when the data is ready");

DIAGRAMS["t70-same-frames"] = diagram("One Set of Pages, Two Addresses", 280, () => {
    let s = panel(20, 14, 200, 190, "boxoffice", "b");
    s += card2(40, 70, 160, 46, "its code and heap", "private", "s") + card2(40, 140, 160, 46, "region at 0x7f10...", "offset 0: job", "a");
    s += panel(500, 14, 200, 190, "ticketd", "g");
    s += card2(520, 70, 160, 46, "region at 0x7f9a...", "offset 0: job", "a") + card2(520, 140, 160, 46, "its code and heap", "private", "s");
    s += panel(270, 50, 180, 154, "PHYSICAL RAM", "p");
    s += card2(290, 108, 140, 56, "shared frames", "one copy", "p");
    s += arr(202, 163, 286, 140, "a") + arr(518, 93, 434, 124, "a");
    return s;
}, "Addresses differ per process, so store offsets in shared memory, not pointers");

DIAGRAMS["t70-futex"] = diagram("The Kernel Is Asked Only When Someone Must Wait", 290, () => {
    let s = card2(30, 30, 150, 52, "lock word = 0", "free", "g") + arr(182, 56, 276, 56, "g");
    s += card2(280, 30, 190, 52, "atomic change 0 to 1", "user space only", "g") + arr(472, 56, 536, 56, "g");
    s += card2(540, 30, 150, 52, "lock is yours", "0 system calls", "g");
    s += card2(30, 140, 150, 52, "lock word held", "1 or 2", "a") + arr(182, 166, 276, 166, "a");
    s += card2(280, 140, 190, 52, "FUTEX_WAIT", "sleep if unchanged", "a") + arr(472, 166, 536, 166, "a");
    s += card2(540, 140, 150, 52, "holder unlocks", "FUTEX_WAKE", "p");
    s += note(280, 222, "kernel: a queue of sleepers for that page", "");
    return s;
}, "No contention, no system call: that is why futex-based locks are cheap");

DIAGRAMS["t70-mq-priority"] = diagram("The Refund Overtakes the Tickets", 250, () => {
    let s = note(20, 30, "Sent in this order", "w");
    s += card2(20, 44, 130, 48, "1st: job 417", "priority 1", "b") + card2(160, 44, 130, 48, "2nd: job 418", "priority 1", "b") + card2(300, 44, 130, 48, "3rd: refund 409", "priority 9", "a");
    s += note(20, 126, "Received in this order", "w");
    s += card2(20, 140, 130, 48, "refund 409", "priority 9", "a") + card2(160, 140, 130, 48, "job 417", "priority 1", "g") + card2(300, 140, 130, 48, "job 418", "priority 1", "g");
    s += panel(470, 30, 230, 160, "LIMITS BY DEFAULT", "r");
    s += note(486, 92, "10 messages per queue", "w") + note(486, 118, "8192 bytes per message", "w") + note(486, 144, "256 queues", "w");
    return s;
}, "Highest priority first; equal priorities keep their sending order");

DIAGRAMS["t70-node-three"] = diagram("Clone, Transfer or Share", 300, () => {
    let s = note(20, 40, "Clone", "w");
    s += card2(150, 20, 150, 44, "T1: 8 MiB", "keeps it", "b") + arr(302, 42, 396, 42, "a") + card2(400, 20, 150, 44, "worker: 8 MiB", "a second copy", "a");
    s += note(570, 46, "16 MiB in use", "a");
    s += note(20, 112, "Transfer", "w");
    s += card2(150, 92, 150, 44, "T1: 0 bytes", "detached", "s") + arr(302, 114, 396, 114, "a") + card2(400, 92, 150, 44, "worker: 8 MiB", "new owner", "g");
    s += note(570, 118, "8 MiB in use", "g");
    s += note(20, 190, "Share", "w");
    s += card2(150, 170, 110, 44, "T1", "view", "b") + card2(295, 170, 110, 44, "8 MiB", "one block", "p") + card2(440, 170, 110, 44, "worker", "view", "g");
    s += arr(262, 192, 291, 192, "p") + arr(438, 192, 409, 192, "p");
    s += note(570, 196, "8 MiB in use", "g");
    return s + note(150, 240, "Sharing needs Atomics or a message to say when it is ready", "");
}, "Transfer when the sender is done; share only when both need it at once");

DIAGRAMS["t70-choose"] = diagram("Ask About Reach First, Speed Last", 330, () => {
    const rows = [["Past this boot or host?", "socket, RPC or a file"], ["Only a wake-up?", "eventfd, signal, pidfd"], ["Parent to child bytes?", "pipe"], ["Two-way or unrelated?", "UNIX socket"], ["Messages with priority?", "POSIX queue"], ["Large and frequent?", "shared memory"]];
    let s = "";
    rows.forEach(([q, a], i) => {
        const y = 14 + i * 43;
        s += card(60, y, 230, 32, (i + 1) + ". " + q, i === 3 ? "a" : "b") + arr(292, y + 16, 396, y + 16, "g") + note(314, y + 11, "yes", "g");
        s += card(400, y, 250, 32, a, i === 3 ? "a" : "g");
        if (i < 5) s += arr(80, y + 33, 80, y + 42, "s");
    });
    return s;
}, "lantern-01 stops at question 4: two services, one UNIX socket");
    }

    // ── Topic 71: Signals in Depth ──
    {
DIAGRAMS["t71-pending-bits"] = diagram("One Bit for a Standard Signal, a Queue for a Real-Time One", 290, () => {
    let s = panel(16, 14, 336, 214, "SIGUSR1: 5 SENDS, BLOCKED", "a");
    s += cells(["1", "2", "3", "4", "5"], 64, 62, 48, { k: "a" });
    s += mid(184, 112, "each send sets the same bit");
    s += arr(184, 120, 184, 140, "a");
    s += card2(104, 144, 160, 46, "bit 9 = 1", "pending once", "a");
    s += mid(184, 214, "handler runs 1 time", "r");
    s += panel(368, 14, 336, 214, "SIGRTMIN: 5 SENDS, BLOCKED", "g");
    s += cells(["1", "2", "3", "4", "5"], 416, 62, 48, { k: "g" });
    s += mid(536, 112, "each send adds an entry");
    s += arr(536, 120, 536, 140, "g");
    s += mid(536, 156, "queue, oldest first, with its value");
    s += cells(["v=1", "v=2", "v=3", "v=4", "v=5"], 416, 164, 48, { k: "g" });
    s += mid(536, 214, "handler runs 5 times", "g");
    return s;
}, "Never count events with a standard signal: the extra sends vanish", "a");

DIAGRAMS["t71-self-pipe"] = diagram("The Handler Only Writes a Byte", 240, () => {
    let s = panel(16, 14, 236, 166, "INTERRUPTS ANY TIME", "r");
    s += card2(46, 62, 176, 44, "SIGTERM", "signal 15", "r");
    s += arr(134, 108, 134, 124, "a");
    s += card2(46, 128, 176, 44, "handler", "write 1 byte", "a");
    s += card2(286, 128, 132, 44, "pipe", "byte = 15", "b");
    s += arr(224, 150, 282, 150, "a");
    s += panel(452, 14, 252, 166, "NORMAL CODE", "g");
    s += card2(478, 62, 200, 44, "poll()", "sockets + pipe", "p");
    s += card2(478, 128, 200, 44, "finish bookings, exit", "any function is safe", "g");
    s += arr(578, 108, 578, 124, "g");
    s += curve("M352 126 C352 84 400 84 474 84", "a");
    s += mid(386, 66, "wakes poll", "a");
    return s;
}, "Keep the handler tiny: the real work happens where locks and printf are safe", "g");

DIAGRAMS["t71-eintr"] = diagram("SA_RESTART Helps read() but Not poll()", 250, () => {
    let s = panel(16, 14, 336, 176, "read() ON A PIPE", "g");
    s += card2(36, 62, 130, 44, "asleep in read", "no data yet", "b");
    s += arr(170, 84, 198, 84, "a");
    s += card2(202, 62, 130, 44, "handler runs", "then returns", "a");
    s += arr(267, 108, 267, 132, "g");
    s += card2(92, 136, 240, 42, "kernel restarts read", "program sees nothing", "g");
    s += panel(368, 14, 336, 176, "poll() ON A PIPE", "r");
    s += card2(388, 62, 130, 44, "asleep in poll", "no data yet", "b");
    s += arr(522, 84, 550, 84, "a");
    s += card2(554, 62, 130, 44, "handler runs", "then returns", "a");
    s += arr(619, 108, 619, 132, "r");
    s += card2(444, 136, 240, 42, "poll returns -1", "errno = EINTR", "r");
    return s;
}, "Same flag, same signal: wrap poll, epoll_wait and nanosleep in a retry loop", "a");

DIAGRAMS["t71-threads"] = diagram("One Thread Takes the Signals, the Others Never Do", 270, () => {
    let s = card2(24, 82, 140, 48, "kill(4100, TERM)", "aimed at process", "r");
    s += arr(168, 106, 214, 106, "a");
    s += card2(218, 82, 140, 48, "pending", "shared by process", "a");
    s += panel(420, 14, 284, 196, "THREADS OF ONE PROCESS", "b");
    s += card2(444, 56, 236, 42, "signal thread", "sigwait takes it", "g");
    s += card2(444, 108, 236, 42, "worker 1", "SIGTERM blocked", "s");
    s += card2(444, 160, 236, 42, "worker 2", "SIGTERM blocked", "s");
    s += curve("M360 100 C390 86 400 77 440 77", "g");
    s += mid(218, 158, "blocked in main before", "w");
    s += mid(218, 176, "pthread_create, so inherited", "w");
    return s;
}, "Block first, then create threads: no handler and no interrupted calls", "g");
    }

    // ── Topic 72: Protection and Access Control: DAC, MAC, Capabilities, seccomp and Landlock ──
    {
DIAGRAMS["t72-matrix"] = diagram("One Matrix, Two Ways to Store It", 280, () => {
    const cols = [["bookings.log", 250], ["screen1.map", 400], ["tickets/", 550]];
    const rows = [["boxoffice", 84, ["rw", "rw", "—"]], ["ticketd", 128, ["—", "—", "w"]], ["nightly", 172, ["r", "r", "—"]]];
    let s = "";
    cols.forEach(([name, x]) => { s += card(x, 40, 130, 32, name, "s"); });
    rows.forEach(([name, y, cells], i) => {
        s += card(90, y, 140, 34, name, "s");
        cells.forEach((c, j) => {
            const k = j === 0 ? "a" : i === 1 ? "p" : c === "—" ? "s" : "b";
            s += card(cols[j][1], y, 130, 34, c, k);
        });
    });
    s += note(90, 222, "amber column = ACL of bookings.log", "a");
    s += note(440, 222, "purple row = capability list of ticketd", "p");
    return s;
}, "ACL: the object lists its users. Capability list: the program holds its rights", "b");

DIAGRAMS["t72-acl-check"] = diagram("An ACL Check Stops at the First Matching Class", 270, () => {
    let s = card2(20, 40, 150, 48, "bruno reads", "uid 1003", "b");
    s += arr(174, 64, 206, 64, "a");
    s += card2(210, 40, 140, 48, "owner?", "owner is lantern", "s");
    s += arr(354, 64, 386, 64, "a");
    s += card2(390, 40, 140, 48, "named user?", "user:bruno:r--", "a");
    s += card2(560, 40, 140, 48, "groups, others", "never reached", "s");
    s += arr(460, 90, 460, 122, "a");
    s += card2(360, 126, 200, 48, "entry AND mask", "r-- AND r--", "p");
    s += arr(358, 150, 274, 150, "g");
    s += card2(120, 126, 150, 48, "read allowed", "result r--", "g");
    s += note(360, 204, "after chmod 600 the mask is --- and the result is ---", "r");
    return s;
}, "Named users and groups never get more than the mask allows", "a");

DIAGRAMS["t72-exec-caps"] = diagram("execve Builds New Sets from Old Sets and the File", 280, () => {
    let s = panel(20, 30, 200, 160, "BEFORE (systemd)", "b");
    s += card(40, 76, 160, 30, "inheritable {N}", "b") + card(40, 112, 160, 30, "ambient {N}", "a") + card(40, 148, 160, 30, "bounding {N}", "b");
    s += card2(270, 86, 170, 56, "/usr/bin/node", "no file capabilities", "p");
    s += panel(500, 30, 200, 160, "AFTER execve", "g");
    s += card(520, 76, 160, 30, "permitted {N}", "g") + card(520, 112, 160, 30, "effective {N}", "g") + card(520, 148, 160, 30, "ambient {N}", "a");
    s += arr(222, 114, 266, 114, "a") + arr(442, 114, 496, 114, "a");
    s += note(160, 214, "N = net_bind_service. A privileged file would clear ambient.", "a");
    return s;
}, "Ambient capabilities survive execve of an ordinary, unprivileged file", "g");

DIAGRAMS["t72-mac-styles"] = diagram("SELinux Judges Labels, AppArmor Judges Paths", 270, () => {
    let s = panel(14, 24, 340, 190, "SELINUX: TYPE TO TYPE", "p");
    s += card2(30, 70, 130, 48, "ticketd", "type ticketd_t", "b");
    s += card2(208, 70, 130, 48, "bookings.log", "type bookings_t", "b");
    s += arr(164, 94, 204, 94, "r");
    s += card(30, 140, 308, 30, "rule: ticketd_t may write ticket_t", "p");
    s += note(36, 194, "no rule for bookings_t: denied", "r");
    s += panel(366, 24, 340, 190, "APPARMOR: PROFILE AND PATH", "a");
    s += card2(382, 70, 130, 48, "ticketd", "has a profile", "b");
    s += card2(560, 70, 130, 48, "bookings.log", "/var/lib/...", "b");
    s += arr(516, 94, 556, 94, "r");
    s += card(382, 140, 308, 30, "rule: rw only under tickets/**", "a");
    s += note(388, 194, "path not allowed: denied", "r");
    return s;
}, "Both only remove access: the file's mode bits are checked first", "p");

DIAGRAMS["t72-sandbox"] = diagram("Each Layer Answers a Different Question", 300, () => {
    let s = card2(20, 100, 140, 56, "ticketd", "asks the kernel", "b");
    const layers = [[40, "capabilities", "which root powers?", "none held"], [100, "seccomp", "which system calls?", "no new socket"], [160, "Landlock / MAC", "which objects?", "tickets/ only"]];
    layers.forEach(([y, name, q, a]) => {
        s += card2(250, y, 200, 48, name, q, "p");
        s += card(510, y + 7, 190, 34, a, "g");
        s += arr(452, y + 24, 506, y + 24, "g");
        s += arr(164, 128, 246, y + 24, "a");
    });
    s += note(250, 228, "no_new_privs: execve can grant nothing new", "a");
    return s;
}, "One layer missing leaves its own door open", "b");

DIAGRAMS["t72-toctou"] = diagram("A Name Can Change Between Check and Use", 290, () => {
    let s = lanes([[130, "helper (root)", "p"], [380, "name: note", "b"], [600, "other user", "r"]], 20, 230, 150);
    s += msg(130, 380, 90, "1 lstat: plain file", "b");
    s += msg(600, 380, 135, "2 swap for a link", "r");
    s += msg(130, 380, 180, "3 open by name", "a");
    s += note(392, 210, "follows the link to secret", "r");
    return s;
}, "Look a name up once: open it, then check the descriptor", "r");
    }

    // ── Topic 73: Memory-Safety Attacks and Kernel Defences ──
    {
DIAGRAMS["t73-stack-frame"] = diagram("A Long Name Runs Upwards Into the Return Address", 310, () => {
    let s = note(150, 30, "higher addresses", "", "middle");
    s += card2(60, 40, 180, 40, "return address", "where to go back", "r");
    s += card2(60, 88, 180, 40, "canary", "secret, checked", "p");
    s += card(60, 136, 180, 34, "padding (may exist)", "s");
    s += card2(60, 178, 180, 44, "label[16]", "the local array", "b");
    s += note(150, 242, "lower addresses", "", "middle");
    s += arr(285, 216, 285, 46, "a") + note(298, 134, "a copy writes upwards", "a");
    s += card2(450, 178, 240, 44, "up to 15 characters", "fits, with the ending zero", "g");
    s += card2(450, 116, 240, 44, "a few bytes more", "may hit only padding", "a");
    s += card2(450, 54, 240, 44, "far more", "canary changes: abort", "r");
    return s;
}, "The canary stands between the array and the address the function returns to");
DIAGRAMS["t73-defence-layers"] = diagram("Each Defence Breaks a Different Step", 260, () => {
    const step = (x, a, b) => card2(x, 40, 148, 48, a, b, "r");
    let s = step(20, "write past end", "the bug") + step(198, "change return", "overwrite") + step(376, "find code", "needs addresses") + step(554, "run it", "take control");
    s += arr(170, 64, 194, 64, "r") + arr(348, 64, 372, 64, "r") + arr(526, 64, 550, 64, "r");
    const stop = (x, a, b) => arr(x + 74, 136, x + 74, 94, "g") + card2(x, 140, 148, 48, a, b, "g");
    s += stop(20, "FORTIFY, Rust", "check the size") + stop(198, "canary, shadow", "detect the change") + stop(376, "ASLR, PIE", "hide the address") + stop(554, "NX, IBT", "limit what runs");
    return s;
}, "NX stops injected bytes; reused code needs the other layers", "g");
DIAGRAMS["t73-aslr"] = diagram("A New Layout per Run, Until an Address Leaks", 280, () => {
    let s = panel(20, 20, 220, 200, "RUN 1", "b");
    s += card(40, 66, 180, 30, "stack at A", "b") + card(40, 108, 180, 30, "libraries at B", "b") + card(40, 150, 180, 30, "program at C", "b");
    s += panel(260, 20, 220, 200, "RUN 2 (new exec)", "p");
    s += card(280, 66, 180, 30, "stack at D", "p") + card(280, 108, 180, 30, "libraries at E", "p") + card(280, 150, 180, 30, "program at F", "p");
    s += panel(500, 20, 200, 200, "ONE LEAK", "r");
    s += card2(516, 70, 168, 44, "a library pointer", "shown in a log", "r") + arr(600, 118, 600, 144, "r");
    s += card2(516, 148, 168, 44, "E = pointer - offset", "whole region known", "r");
    return s;
}, "Offsets inside a library never change, so one pointer reveals its base", "r");
DIAGRAMS["t73-kernel-walls"] = diagram("What the Kernel Refuses, Even When Asked", 290, () => {
    let s = panel(20, 20, 200, 210, "USER MEMORY", "b");
    s += card2(36, 72, 168, 44, "bytes a process", "has prepared", "b");
    s += panel(290, 20, 180, 210, "KERNEL", "p");
    s += card2(304, 72, 152, 44, "kernel code", "not writable", "p");
    s += card2(304, 150, 152, 44, "kernel data", "not executable", "p");
    s += arr(286, 82, 224, 82, "r") + note(255, 70, "SMEP", "r", "middle") + arr(286, 110, 224, 110, "r") + note(255, 128, "SMAP", "r", "middle");
    s += panel(510, 20, 190, 210, "ROOT ASKS", "a");
    s += card2(524, 66, 162, 44, "load a module", "signature checked", "a");
    s += card2(524, 118, 162, 44, "open /dev/mem", "lockdown refuses", "r");
    s += card2(524, 170, 162, 44, "kexec a kernel", "must be signed", "a");
    s += arr(506, 90, 474, 90, "a");
    return s;
}, "SMEP: no running user pages. SMAP: no touching them except at marked places");
DIAGRAMS["t73-kpti"] = diagram("KPTI: The User Page Tables Hardly Know the Kernel", 270, () => {
    let s = panel(30, 20, 260, 185, "TABLES USED IN USER MODE", "b");
    s += card(50, 70, 220, 36, "the program's memory", "b") + card(50, 118, 220, 36, "tiny kernel entry code", "a");
    s += note(160, 180, "rest of kernel: not mapped", "r", "middle");
    s += panel(430, 20, 260, 185, "TABLES USED IN KERNEL MODE", "p");
    s += card(450, 70, 220, 36, "the program's memory", "b") + card(450, 118, 220, 36, "the whole kernel", "p");
    s += arr(294, 92, 426, 92, "a") + note(360, 80, "system call", "a", "middle");
    s += arr(426, 140, 294, 140, "g") + note(360, 160, "return", "g", "middle");
    return s;
}, "Each crossing switches tables: about a hundred cycles each way", "a");
DIAGRAMS["t73-dirty-pipe"] = diagram("Dirty Pipe: One Stale Flag", 260, () => {
    let s = card2(30, 40, 180, 48, "file opened", "read-only", "b") + arr(214, 64, 266, 64, "b");
    s += card2(270, 40, 180, 48, "page cache page", "shared by everyone", "b");
    s += card2(270, 140, 180, 48, "pipe buffer slot", "old flag: CAN_MERGE", "r");
    s += arr(360, 136, 360, 92, "r") + note(372, 118, "points at", "r");
    s += card2(30, 140, 180, 48, "write to the pipe", "appends to the slot", "a") + arr(214, 164, 266, 164, "a");
    s += card2(510, 40, 180, 48, "cached file changed", "without permission", "r") + arr(454, 64, 506, 64, "r");
    s += card2(510, 140, 180, 48, "fix: flags = 0", "set on every new slot", "g");
    return s;
}, "One missing initialisation broke the meaning of a read-only file", "r");
    }

    // ── Topic 74: Namespaces and Control Groups ──
    {
DIAGRAMS["t74-two-questions"] = diagram("Namespaces Limit Sight, cgroups Limit Use", 280, () => {
    let s = card2(270, 16, 180, 46, "ticketd", "an ordinary process", "b");
    s += arr(300, 66, 210, 96, "p") + arr(420, 66, 510, 96, "a");
    s += panel(30, 98, 320, 80, "NAMESPACES: what it sees", "p");
    s += pill(46, 138, 88, 26, "own PIDs", "p") + pill(146, 138, 88, 26, "own net", "p") + pill(246, 138, 90, 26, "own mounts", "p");
    s += panel(370, 98, 320, 80, "CGROUP: what it may use", "a");
    s += pill(386, 138, 88, 26, "CPU share", "a") + pill(486, 138, 88, 26, "memory max", "a") + pill(586, 138, 90, 26, "tasks max", "a");
    return s + card(30, 190, 660, 34, "one shared Linux kernel on lantern-01", "s");
}, "A container is a process with both: a private view and a budget", "g");

DIAGRAMS["t74-pid-tree"] = diagram("One Process Has a PID in Every Namespace Above It", 290, () => {
    let s = panel(16, 14, 688, 220, "HOST PID NAMESPACE (sees everything below)", "b");
    s += card2(40, 76, 150, 46, "systemd / init", "PID 1", "s");
    s += card2(40, 150, 150, 46, "boxoffice", "PID 4100", "b");
    s += panel(250, 52, 436, 168, "CHILD PID NAMESPACE: ticket-box", "p");
    s += card2(272, 110, 160, 50, "ticketd", "host 4200 = inside 1", "a");
    s += card2(504, 110, 160, 50, "helper", "host 4210 = inside 2", "b");
    s += arr(436, 135, 500, 135, "a") + mid(468, 126, "fork", "");
    return s + mid(468, 196, "inside, 4100 and the host's PID 1 do not exist", "");
}, "Signals and ps use the number that the caller's own namespace gives", "b");

DIAGRAMS["t74-uid-map"] = diagram("Root Inside Is an Ordinary User Outside", 250, () => {
    let s = panel(20, 14, 270, 176, "INSIDE the user namespace", "p") + panel(430, 14, 270, 176, "ON THE HOST", "b");
    s += card2(50, 62, 210, 46, "UID 0 (root)", "full capabilities here", "a");
    s += card2(460, 62, 210, 46, "UID 1001 (lantern)", "ordinary user", "g");
    s += arr(264, 85, 456, 85, "a") + mid(360, 76, "uid_map: 0 1001 1", "w");
    s += card2(460, 128, 210, 46, "UID 1002 (asha)", "no line in the map", "s");
    s += card2(50, 128, 210, 46, "65534", "overflow ID", "r");
    return s + arr(456, 151, 264, 151, "r", "5 4") + mid(360, 142, "seen inside as", "");
}, "The map translates IDs; anything unmapped appears as 65534", "g");

DIAGRAMS["t74-tree"] = diagram("Processes Sit in the Leaves, Limits Apply Downwards", 300, () => {
    let s = card2(270, 14, 180, 46, "root  /", "+cpu +memory +pids", "s");
    s += arr(360, 64, 360, 86, "s");
    s += card2(250, 90, 220, 46, "lantern.slice", "no processes of its own", "p");
    s += arr(290, 140, 140, 176, "p") + arr(360, 140, 360, 176, "p") + arr(430, 140, 580, 176, "p");
    s += card2(36, 180, 208, 56, "boxoffice.service", "PID 4100, cpu.weight 200", "g");
    s += card2(256, 180, 208, 56, "ticketd.service", "PID 4200, pids.max 64", "b");
    s += card2(476, 180, 208, 56, "nightly.service", "PID 5300, memory.max 2G", "a");
    return s;
}, "A child can never get more than its ancestors allow", "p");

DIAGRAMS["t74-pids-limit"] = diagram("The Tightest Ancestor Wins", 270, () => {
    let s = card2(24, 30, 200, 52, "lantern-demo", "pids.max = 4", "r");
    s += arr(124, 86, 124, 126, "s");
    s += card2(24, 130, 200, 52, "nightly (child)", "pids.max = 20", "s");
    s += panel(260, 30, 440, 152, "tasks in the child group", "b");
    s += card(278, 84, 74, 40, "sh", "b") + card(360, 84, 74, 40, "sleep 1", "g") + card(442, 84, 74, 40, "sleep 2", "g") + card(524, 84, 74, 40, "sleep 3", "g");
    s += card(606, 84, 78, 40, "sleep 4", "r");
    s += mid(437, 150, "4 tasks: at the parent's limit", "") + mid(645, 150, "EAGAIN", "");
    return s;
}, "fork() must satisfy every level on the path to the root", "r");

DIAGRAMS["t74-v1-v2"] = diagram("v1 Has Many Trees, v2 Has One", 290, () => {
    let s = panel(16, 14, 340, 218, "v1: one tree per controller", "s") + panel(372, 14, 332, 218, "v2: one tree", "g");
    s += card2(32, 60, 140, 44, "memory tree", "/web", "s") + card2(32, 116, 140, 44, "pids tree", "/", "s") + card2(32, 172, 140, 44, "cpu tree", "/batch", "s");
    s += card(236, 116, 104, 44, "boxoffice", "b");
    s += arr(232, 126, 176, 86, "s") + arr(232, 138, 176, 138, "s") + arr(232, 150, 176, 192, "s");
    s += card2(392, 116, 156, 44, "/lantern/web", "cpu memory pids", "g");
    s += card(584, 116, 104, 44, "boxoffice", "b");
    return s + arr(580, 138, 552, 138, "g") + mid(538, 196, "one path, all controllers", "");
}, "One path per process lets the controllers work together", "g");
    }

    // ── Topic 75: How Containers Are Built ──
    {
DIAGRAMS["t75-four-answers"] = diagram("A Container Is One Process With Four Settings", 280, () => {
    let s = card2(280, 16, 160, 44, "ticketd", "one process", "a");
    const q = [["can see", "namespaces", "b"], ["can use", "cgroup limits", "p"], ["has files", "own root, layers", "b"], ["may do", "caps, filters", "r"]];
    q.forEach(([a, b, k], i) => {
        const x = 24 + i * 172;
        s += arr(360, 64, x + 78, 100, "a") + card2(x, 104, 156, 48, a, b, k);
        s += arr(x + 78, 156, x + 78, 178, "s");
    });
    s += card(24, 182, 672, 34, "one host kernel, shared by every container and by the host", "s");
    return s;
}, "Nothing here starts a second kernel: the settings narrow one process", "g");

DIAGRAMS["t75-pivot"] = diagram("pivot_root Removes the Old Tree; chroot Only Hides It", 290, () => {
    let s = panel(20, 16, 330, 214, "chroot /srv/box", "r");
    s += card(40, 62, 290, 34, "host root /  (still mounted)", "r");
    s += card(120, 118, 210, 34, "/srv/box  = new /", "b");
    s += arr(80, 100, 116, 130, "s");
    s += mid(185, 180, "old tree is one trick away:", "w") + mid(185, 198, "root can walk out of the chroot");
    s += panel(370, 16, 330, 214, "pivot_root + umount", "g");
    s += card(390, 62, 290, 34, "new root is the root mount /", "g");
    s += card(390, 118, 290, 34, "old root: unmounted", "s");
    s += mid(535, 180, "no path leads to the host tree", "w") + mid(535, 198, "in this mount namespace");
    return s;
}, "Use pivot_root for containers; chroot is not a security boundary", "g");

DIAGRAMS["t75-gates"] = diagram("One unshare() Call Meets Several Gates", 270, () => {
    let s = card2(20, 80, 120, 50, "ticketd", "unshare()", "a");
    s += arr(144, 105, 176, 105, "a") + card2(180, 80, 130, 50, "seccomp", "call number", "p");
    s += arr(314, 105, 346, 105, "s") + card2(350, 80, 130, 50, "capability", "SYS_ADMIN?", "s");
    s += arr(484, 105, 516, 105, "s") + card2(520, 80, 80, 50, "LSM", "rules", "s");
    s += arr(604, 105, 626, 105, "s") + card2(630, 80, 70, 50, "runs", "kernel", "s");
    s += arr(245, 134, 245, 166, "r") + card(160, 170, 170, 34, "EPERM: not listed", "r");
    s += mid(360, 40, "default Docker profile, no extra capabilities", "w");
    s += mid(520, 190, "grey gates are never reached", "");
    return s;
}, "Every gate can only say no: one refusal is enough", "g");

DIAGRAMS["t75-two-views"] = diagram("The Same Process Is Told Two Different Sizes", 250, () => {
    const px = 0.023;
    let s = note(20, 30, "memory, drawn to scale (MiB)", "w");
    s += bar(230, 52, 16087, px, "os.totalmem(): host", "about 16,000", "s", 30);
    s += bar(230, 100, 512, px, "constrainedMemory()", "512 (the limit)", "a", 30);
    s += bar(230, 148, 259, px, "Node heap limit", "259", "g", 30);
    return s;
}, "Size caches and pools from the limit, not from the host", "a");

DIAGRAMS["t75-overlay"] = diagram("Appending 64 Bytes Copies the Whole File Up", 300, () => {
    let s = panel(20, 16, 330, 76, "merged: what the container sees", "g");
    s += card(40, 52, 290, 30, "bookings.log  8 MiB + 64 B", "g");
    s += panel(20, 100, 330, 70, "upperdir: writable", "a");
    s += card(40, 134, 290, 28, "copy of bookings.log + 64 B", "a");
    s += panel(20, 178, 330, 70, "lowerdir: image, read-only", "b");
    s += card(40, 212, 290, 28, "bookings.log  8 MiB, unchanged", "b");
    s += curve("M340 226 C420 226 420 148 344 148", "a");
    s += note(420, 190, "1. copy-up: all 8,388,608 bytes", "w");
    s += note(420, 140, "2. append 64 bytes to the copy", "w");
    s += note(420, 66, "3. upper hides lower", "w");
    return s;
}, "Copy-up is per file, not per block: keep big, changing data in a volume", "a");

DIAGRAMS["t75-run-chain"] = diagram("runc Sets Up the Container, Then Leaves", 270, () => {
    let s = card2(20, 40, 100, 48, "docker", "CLI", "b") + arr(124, 64, 142, 64, "a");
    s += card2(146, 40, 110, 48, "dockerd", "daemon", "b") + arr(260, 64, 278, 64, "a");
    s += card2(282, 40, 130, 48, "containerd", "images, bundle", "p") + arr(416, 64, 434, 64, "a");
    s += card2(438, 40, 100, 48, "shim", "stays", "g") + arr(542, 64, 560, 64, "a");
    s += card2(564, 40, 136, 48, "runc", "exits after start", "s");
    s += arr(632, 92, 632, 144, "a") + note(622, 122, "execve", "w", "end");
    s += card2(542, 148, 158, 48, "boxoffice", "PID 1 inside", "a");
    s += curve("M488 92 C488 172 520 172 538 172", "g") + note(478, 190, "output, exit status", "g", "end");
    return s;
}, "runc is a short-lived tool; the shim is the part that stays with the process", "g");

DIAGRAMS["t75-pid1"] = diagram("The Same SIGTERM, Two Outcomes for PID 1", 270, () => {
    let s = panel(20, 16, 330, 196, "no listener", "r");
    s += card(40, 60, 290, 30, "SIGTERM: ignored by the kernel", "r") + arr(185, 94, 185, 112, "r");
    s += card(40, 116, 290, 30, "10 s pass", "s") + arr(185, 150, 185, 168, "r");
    s += card(40, 172, 290, 30, "SIGKILL, status 137", "r");
    s += panel(370, 16, 330, 196, "process.on(\"SIGTERM\")", "g");
    s += card(390, 60, 290, 30, "SIGTERM: listener runs", "a") + arr(535, 94, 535, 112, "g");
    s += card(390, 116, 290, 30, "finish requests", "p") + arr(535, 150, 535, 168, "g");
    s += card(390, 172, 290, 30, "exit 0, at once", "g");
    return s;
}, "PID 1 gets no default signal actions: handle SIGTERM or add an init", "g");

DIAGRAMS["t75-boundaries"] = diagram("What Stands Between Untrusted Code and the Host Kernel", 300, () => {
    const col = (x, title, k, rows) => {
        let s = panel(x, 16, 218, 224, title, k);
        rows.forEach(([t, c], i) => {
            s += card(x + 14, 58 + i * 60, 190, 34, t, c);
            if (i < 2) s += arr(x + 109, 96 + i * 60, x + 109, 114 + i * 60, k);
        });
        return s;
    };
    return col(16, "container", "r", [["your code", "a"], ["seccomp, LSM, caps", "p"], ["HOST kernel", "r"]])
        + col(251, "gVisor", "a", [["your code", "a"], ["user-space kernel", "g"], ["HOST kernel", "s"]])
        + col(486, "microVM", "g", [["your code", "a"], ["GUEST kernel + VMM", "g"], ["HOST kernel", "s"]]);
}, "More layers between code and host kernel: safer, with more overhead", "a");
    }

    // ── Topic 76: Virtualisation: Hypervisors, KVM and virtio ──
    {
DIAGRAMS["t76-types"] = diagram("Where the Hypervisor Sits Decides Its Type", 300, () => {
    let s = "";
    const col = (x, title, rows) => {
        s += note(x + 104, 26, title, "w", "middle", 12);
        rows.forEach(([label, k], i) => { s += card(x, 40 + i * 52, 208, 40, label, k, 11.5); });
    };
    col(20, "Type 1: bare metal", [["guest OS  |  guest OS", "b"], ["hypervisor (Xen, ESXi)", "a"], ["hardware", "s"]]);
    col(256, "KVM: in between", [["guest OS (in a process)", "b"], ["Linux kernel + KVM", "a"], ["hardware", "s"]]);
    col(492, "Type 2: hosted", [["guest OS", "b"], ["hypervisor app", "a"], ["host operating system", "p"], ["hardware", "s"]]);
    return s;
}, "Amber is the hypervisor. KVM turns Linux itself into one, so the split is not sharp", "b");

DIAGRAMS["t76-exit"] = diagram("A Sensitive Instruction Leaves the Guest and Comes Back", 270, () => {
    let s = panel(16, 14, 290, 190, "GUEST MODE", "b") + panel(414, 14, 290, 190, "HOST MODE (hypervisor)", "p");
    s += card2(46, 58, 230, 44, "guest runs natively", "add, load, store", "b");
    s += card2(46, 140, 230, 44, "out 0x3f8", "device access", "a");
    s += arr(161, 104, 161, 136, "a");
    s += card2(444, 58, 230, 44, "read exit reason", "from the VMCS", "p");
    s += card2(444, 140, 230, 44, "emulate the device", "then VM entry", "g");
    s += arr(278, 150, 440, 92, "a");
    s += arr(559, 104, 559, 136, "p");
    s += arr(442, 172, 280, 172, "g");
    s += note(360, 100, "VM exit", "a", "middle");
    s += note(360, 190, "VM entry", "g", "middle");
    return s;
}, "Every exit and entry pair costs time: fast VMs make exits rare", "a");

DIAGRAMS["t76-walk"] = diagram("One Nested TLB Miss Can Cost 24 Memory Reads", 320, () => {
    let s = note(200, 22, "4 reads in the host tables", "", "middle") + note(506, 22, "1 read of the guest table", "", "middle");
    const names = ["guest level 4", "guest level 3", "guest level 2", "guest level 1", "data address"];
    let n = 0;
    names.forEach((name, r) => {
        const y = 34 + r * 44;
        s += note(20, y + 21, name, "w");
        for (let c = 0; c < 4; c++) s += card(120 + c * 82, y, 72, 34, String(++n), "p", 12);
        if (r < 4) s += card(470, y, 72, 34, String(++n), "a", 12);
    });
    s += card2(570, 70, 130, 60, "5 × 4 + 4", "= 24 reads", "g");
    s += card2(570, 146, 130, 60, "bare metal", "4 reads", "s");
    return s;
}, "(4+1) × (4+1) − 1 = 24. Walk caches lower the average, not the worst case", "a");

DIAGRAMS["t76-kvm"] = diagram("A KVM Guest Is One Process: vCPU Threads Plus a Device Model", 310, () => {
    let s = panel(16, 14, 688, 150, "VMM PROCESS (QEMU or Firecracker)", "b");
    s += card2(36, 62, 190, 50, "guest RAM", "plain process memory", "b");
    s += card2(250, 62, 190, 50, "vCPU 0 and 1 threads", "loop on KVM_RUN", "a");
    s += card2(464, 62, 220, 50, "device model", "virtio, serial port", "g");
    s += card2(250, 196, 190, 48, "KVM kernel module", "enter and exit", "p");
    s += card2(464, 196, 220, 48, "Linux scheduler", "vCPU = host thread", "s");
    s += arr(320, 114, 320, 192, "a") + arr(372, 192, 372, 116, "p");
    s += note(312, 140, "ioctl", "a", "end") + note(380, 140, "exit reason", "", "start");
    s += arr(560, 192, 444, 116, "s", "5 4");
    s += note(572, 182, "schedules it", "", "start");
    return s;
}, "KVM runs CPU and memory; everything that looks like hardware is the VMM's job", "b");

DIAGRAMS["t76-virtio"] = diagram("One Kick Hands Over a Whole Batch Through Shared Memory", 300, () => {
    let s = panel(16, 14, 150, 220, "GUEST DRIVER", "b") + panel(554, 14, 150, 220, "DEVICE", "p");
    s += panel(186, 14, 348, 220, "SHARED GUEST MEMORY", "a");
    s += card2(206, 56, 308, 42, "descriptor table", "address, length, flags, next", "b");
    s += card2(206, 116, 308, 42, "available ring", "please handle 0, 1, 2", "a");
    s += card2(206, 176, 308, 42, "used ring", "0, 1, 2 are done", "g");
    s += card(30, 116, 122, 42, "fill, then kick", "a");
    s += card(568, 116, 122, 42, "do the I/O", "p");
    s += arr(154, 137, 202, 137, "a") + arr(516, 137, 564, 137, "a");
    s += arr(566, 164, 516, 197, "g") + arr(202, 197, 92, 162, "g");
    return s;
}, "Data stays in shared memory; only notifications cross the boundary", "g");

DIAGRAMS["t76-boundary"] = diagram("A Container Shares the Kernel, a VM Brings Its Own", 300, () => {
    let s = panel(16, 14, 330, 220, "CONTAINER", "b") + panel(374, 14, 330, 220, "VIRTUAL MACHINE", "p");
    s += card(56, 58, 250, 40, "ticketd (a process)", "b");
    s += card(56, 118, 250, 40, "system calls", "a");
    s += card(56, 178, 250, 40, "host kernel, shared", "s");
    s += arr(181, 100, 181, 114, "a") + arr(181, 160, 181, 174, "a");
    s += card(414, 54, 250, 34, "ticketd", "b");
    s += card(414, 100, 250, 34, "guest kernel", "p");
    s += card(414, 146, 250, 34, "VM exits + device model", "a");
    s += card(414, 192, 250, 30, "host kernel", "s");
    s += arr(539, 89, 539, 97, "p") + arr(539, 135, 539, 143, "a") + arr(539, 181, 539, 189, "a");
    return s;
}, "The amber row is the boundary an attacker must cross", "a");
    }

    // ── Topic 77: Time, Clocks and Timers ──
    {
DIAGRAMS["t77-clocks"] = diagram("Four Clocks, One Afternoon, Four Answers", 300, () => {
    let s = card(20, 16, 190, 36, "awake 100 s", "b") + card(216, 16, 120, 36, "suspended 60 s", "s") + card(342, 16, 90, 36, "awake 40 s", "b");
    s += card(462, 16, 236, 36, "then wall set back 30 s", "r");
    const rows = [["BOOTTIME", 200, "200 s  counts suspend", "g"], ["REALTIME", 170, "170 s  = 200 − 30", "r"], ["MONOTONIC", 140, "140 s  skips suspend", "a"], ["PROCESS CPU", 2, "2 s  only CPU used", "p"]];
    rows.forEach(([name, v, label, k], i) => {
        s += bar(150, 72 + i * 42, v, 1.8, name, label, k, 26);
    });
    return s;
}, "Pick the clock by the question you ask, not by habit", "g");

DIAGRAMS["t77-read-path"] = diagram("Reading the Clock Never Enters the Kernel", 260, () => {
    let s = panel(14, 14, 692, 112, "USER SPACE: your process", "b");
    s += card2(34, 58, 130, 50, "program", "clock_gettime", "b") + arr(168, 83, 204, 83, "a");
    s += card2(208, 58, 150, 50, "vDSO code", "(cycles×mult)>>shift", "p") + arr(362, 83, 398, 83, "a");
    s += card2(402, 58, 130, 50, "add offset", "of that clock", "p") + arr(536, 83, 572, 83, "g");
    s += card2(576, 58, 112, 50, "time", "nanoseconds", "g");
    s += card2(100, 150, 190, 50, "TSC counter", "CPU hardware", "a") + arr(240, 146, 266, 112, "a");
    s += card2(400, 150, 260, 50, "shared data page", "kernel writes mult, shift, offsets", "s") + arr(440, 146, 340, 112, "s", "5 4") + arr(500, 146, 476, 112, "s", "5 4");
    return s;
}, "No mode switch: strace shows nothing for most clock reads", "b");

DIAGRAMS["t77-late"] = diagram("A Sleep Ends No Earlier, Often Later", 230, () => {
    let s = card(24, 60, 360, 46, "requested: 10 ms", "b") + card(392, 60, 130, 46, "slack ≤ 50 µs", "a") + card(530, 60, 164, 46, "wait for a CPU", "r");
    s += arr(24, 130, 694, 130, "s") + note(24, 150, "call") + mid(388, 150, "earliest wake-up", "w") + note(694, 150, "thread runs", "w", "end");
    s += seg(388, 40, 388, 138, "g", "5 4") + mid(388, 34, "never before this", "g") + note(694, 34, "not drawn to scale", "", "end");
    return s;
}, "A timeout means not before, never exactly at", "a");

DIAGRAMS["t77-slew-step"] = diagram("Step Jumps Back, Slew Slows Down", 290, () => {
    let s = panel(14, 14, 338, 214, "STEP: set it at once", "r");
    s += note(34, 66, "wall clock is 1 s ahead");
    s += card(34, 80, 138, 38, "18:00:05", "b") + arr(176, 99, 206, 99, "r") + card(210, 80, 122, 38, "18:00:04", "r");
    s += mid(183, 146, "18:00:04 happens twice", "w") + mid(183, 170, "a duration across it: 1 s too short") + mid(183, 200, "instant, but time goes backwards");
    s += panel(368, 14, 338, 214, "SLEW: run slower", "g");
    s += note(388, 66, "same 1 s error, rate cut by 1/12");
    s += card2(388, 80, 130, 50, "12 s pass", "real time", "b") + arr(522, 105, 552, 105, "g") + card2(556, 80, 130, 50, "11 s shown", "wall clock", "g");
    s += mid(537, 164, "12 − 11 = 1 s removed", "w") + mid(537, 200, "slower to fix, never goes back");
    return s;
}, "Slew while programs run; step only early at boot", "g");

DIAGRAMS["t77-cpu-time"] = diagram("Real Time Is Not CPU Time", 280, () => {
    let s = note(20, 34, "nightly (1 thread, waits for disk and CPU)", "w");
    s += bar(130, 48, 600, 0.8, "real", "600 s", "b", 24) + bar(130, 78, 360, 0.8, "user + sys", "360 s: 0.6 CPU", "a", 24);
    s += note(20, 140, "a burst on 4 CPUs (4 threads, all busy)", "w");
    s += bar(130, 154, 1, 120, "real", "1 s", "b", 24) + bar(130, 184, 4, 120, "user + sys", "4 s: 4 CPUs", "g", 24);
    return s;
}, "Below real: waiting. Above real: several CPUs at once", "p");
    }

    // ── Topic 78: Tracing and Profiling: strace, perf, ftrace and eBPF ──
    {
DIAGRAMS["t78-three-ways"] = diagram("Three Ways to Watch the Same Six Calls", 300, () => {
    const calls = ["read", "write", "write", "read", "write", "fsync"];
    let s = note(16, 56, "events", "w") + cells(calls, 130, 36, 90, {});
    s += note(16, 118, "counting", "w") + card(130, 96, 540, 36, "read 2 · write 3 · fsync 1   (how often, not when)", "g");
    s += note(16, 166, "sampling", "w") + cells(["", "write", "", "", "write", ""], 130, 146, 90, { hl: { 1: "a", 4: "a" } });
    s += mid(400, 198, "two looks: fsync is never seen", "r");
    s += note(16, 228, "tracing", "w") + cells(calls, 130, 208, 90, { hl: { 0: "p", 1: "p", 2: "p", 3: "p", 4: "p", 5: "p" } });
    return s;
}, "Count for how often, sample for where time goes, trace for the exact order", "b");

DIAGRAMS["t78-ptrace-stops"] = diagram("One System Call Under strace Stops Twice", 330, () => {
    let s = lanes([[120, "traced thread", "b"], [360, "kernel", "p"], [600, "strace", "a"]], 14, 268, 140);
    s += msg(120, 360, 74, "enters write()", "b");
    s += msg(360, 600, 104, "stop 1: entry", "r");
    s += msg(600, 360, 134, "read arguments, resume", "a");
    s += mid(360, 162, "write() really runs", "w");
    s += msg(360, 600, 192, "stop 2: exit", "r");
    s += msg(600, 360, 222, "read result, resume", "a");
    s += msg(360, 120, 252, "returns", "g");
    return s;
}, "200,000 writes: 400,000 stops, 0.027 s becomes 2.005 s", "r");

DIAGRAMS["t78-flame"] = diagram("In a Flame Graph, Width Is Samples, Not Time", 300, () => {
    const bar2 = (x, y, w, label, k) => card(x, y, w, 36, label, k, 11);
    let s = bar2(60, 190, 600, "renderTicket  200 samples", "b");
    s += bar2(60, 150, 180, "buildPdf  60", "b") + bar2(240, 150, 360, "encodeQr  120", "a") + bar2(600, 150, 60, "font 20", "s");
    s += bar2(60, 110, 120, "compress  40", "b") + bar2(240, 110, 270, "rsEncode  90", "a");
    s += note(60, 90, "bottom = root, each box sits on its caller", "");
    s += seg(60, 236, 660, 236, "s") + mid(360, 250, "x axis: names in A to Z order (not time)", "");
    s += mid(555, 132, "self 30", "a");
    return s;
}, "encodeQr is 120 of 200 samples: 60% of a 40 ms ticket, or 24 ms", "a");

DIAGRAMS["t78-tracefs"] = diagram("tracefs Is a Control Panel Made of Files", 290, () => {
    let s = card2(20, 60, 150, 50, "hook fires", "tracepoint or probe", "b");
    s += arr(172, 85, 214, 85, "a") + card2(218, 60, 130, 50, "filter", "drop early", "p");
    s += arr(350, 85, 392, 85, "a") + card2(396, 60, 140, 50, "ring buffer", "in kernel memory", "a");
    s += arr(538, 70, 578, 50, "g") + card2(582, 24, 118, 46, "trace", "snapshot", "g");
    s += arr(538, 100, 578, 122, "g") + card2(582, 102, 118, 46, "trace_pipe", "consumes", "g");
    s += card(20, 170, 150, 34, "events/…/enable", "s") + arr(95, 168, 95, 114, "s", "5 4");
    s += card(218, 170, 130, 34, "events/…/filter", "s") + arr(283, 168, 283, 114, "s", "5 4");
    s += card(396, 170, 140, 34, "buffer_size_kb", "s") + arr(466, 168, 466, 114, "s", "5 4");
    s += mid(466, 224, "full buffer: events are lost", "r");
    return s;
}, "Write a file to switch on, read a file to see: each instance has its own set", "b");

DIAGRAMS["t78-ebpf-path"] = diagram("eBPF Counts in the Kernel and Sends Only the Answer", 320, () => {
    let s = panel(16, 14, 190, 248, "USER SPACE", "b") + panel(230, 14, 474, 248, "KERNEL", "p");
    s += card2(36, 64, 150, 46, "tool", "bytecode", "b");
    s += arr(188, 87, 254, 87, "a") + card2(258, 64, 120, 46, "verifier", "all paths", "p");
    s += arr(380, 87, 414, 87, "a") + card2(418, 64, 100, 46, "JIT", "native", "p");
    s += arr(468, 112, 468, 142, "a") + card2(418, 146, 100, 46, "program", "attached", "a");
    s += card2(258, 146, 120, 46, "event", "write() entry", "b") + arr(380, 169, 414, 169, "a");
    s += arr(520, 169, 552, 169, "a") + card2(556, 146, 130, 46, "map", "boxoffice: 5000", "g");
    s += curve("M620 196 C560 250 260 250 112 200", "g") + card(36, 160, 150, 36, "read the map", "g");
    return s;
}, "Thousands of events, a few numbers copied out", "g");

DIAGRAMS["t78-offcpu"] = diagram("A CPU Profile Sees Only the Running Part", 230, () => {
    let s = note(20, 62, "booking", "w") + box(110, 40, 61, 36, "a") + box(171, 40, 510, 36, "s");
    s += txt(140, 62, "5 ms", "#fde68a", 11) + mid(426, 63, "asleep in fsync, 42 ms", "w");
    s += note(20, 122, "profile", "w") + box(110, 100, 61, 36, "g") + mid(140, 123, "seen", "g") + mid(426, 123, "no samples at all", "r");
    s += mid(110, 160, "0 ms", "") + mid(681, 160, "47 ms", "");
    return s;
}, "Slow with an idle CPU? Measure the waiting, not the running", "a");
    }

    // ── Topic 79: A Method for Slow Systems: USE, Pressure and Saturation ──
    {
DIAGRAMS["t79-percentiles"] = diagram("One Average, Two Different Experiences", 270, () => {
    let s = note(24, 46, "100 seat-map requests on lantern-01", "w");
    s += panel(20, 58, 330, 144, "THE REQUESTS", "b");
    s += card2(40, 108, 130, 56, "98 requests", "10 ms each", "g") + card2(200, 108, 130, 56, "2 requests", "1000 ms each", "r");
    s += mid(185, 186, "(98 × 10 + 2 × 1000) / 100 = 29.8", "w");
    s += panel(368, 58, 332, 144, "THE SUMMARIES", "p");
    s += bar(450, 108, 10, 0.16, "p50", "10 ms", "g") + bar(450, 138, 29.8, 0.16, "mean", "29.8 ms", "s") + bar(450, 168, 1000, 0.16, "p99", "1000 ms", "r");
    return s;
}, "No request took 29.8 ms. Report p50 and p99, not one average.", "g");

DIAGRAMS["t79-use-grid"] = diagram("Six Resources, Three Questions Each", 330, () => {
    const rows = [
        ["CPU", "mpstat per CPU", "vmstat r, pressure/cpu", "dmesg"],
        ["memory", "free: available", "si, so, pressure/memory", "OOM kills"],
        ["disk", "iostat %util", "aqu-sz, await, pressure/io", "I/O errors"],
        ["network", "bytes / link speed", "drops, retransmits", "net/dev errs"],
        ["descriptors", "fd count / limit", "no queue", "EMFILE"],
        ["locks", "hold time × rate", "sleeping waiters", "timeouts"],
    ];
    let s = pill(150, 34, 160, 24, "Utilisation", "b") + pill(318, 34, 220, 24, "Saturation (queue)", "a") + pill(546, 34, 150, 24, "Errors", "r");
    rows.forEach((r, i) => {
        const y = 66 + i * 36;
        s += card(24, y, 114, 30, r[0], "p");
        s += card(150, y, 160, 30, r[1], "b") + card(318, y, 220, 30, r[2], r[2] === "no queue" ? "s" : "a") + card(546, y, 150, 30, r[3], "r");
    });
    return s;
}, "Look at all three boxes of a row before you clear that resource.", "a");

DIAGRAMS["t79-psi-some-full"] = diagram("some Means Anyone Waits, full Means Everyone", 300, () => {
    const x = (t) => 130 + t * 54;
    let s = note(24, 44, "a 10-second window with two tasks, A and B", "w");
    const lane = (y, name, a, b) => {
        let o = note(24, y + 17, name, "w");
        o += box(x(0), y, 540, 26, "s", 4);
        o += card(x(a), y, (b - a) * 54, 26, "stalled " + a + "–" + b + " s", "r", 10.6);
        return o;
    };
    s += lane(58, "task A", 1, 4) + lane(92, "task B", 2, 6);
    s += note(24, 151, "some", "a") + card(x(1), 134, 270, 26, "1–6 s: 5 s = 50%", "a");
    s += note(24, 187, "full", "r") + card(x(2), 170, 108, 26, "2–4 s: 20%", "r");
    [0, 2, 4, 6, 8, 10].forEach((t) => { s += mid(x(t), 222, t + " s"); });
    return s;
}, "full is the part of some where nothing useful ran at all.", "r");

DIAGRAMS["t79-first-minute"] = diagram("Wide and Cheap First, Deep and Costly Last", 260, () => {
    let s = card2(24, 60, 150, 70, "errors and load", "uptime, dmesg", "b");
    s += card2(206, 60, 150, 70, "queues", "vmstat, pressure", "a");
    s += card2(388, 60, 150, 70, "who and where", "mpstat, pidstat", "a");
    s += card2(570, 60, 126, 70, "one suspect", "strace, perf", "p");
    s += arr(176, 95, 202, 95, "a") + arr(358, 95, 384, 95, "a") + arr(540, 95, 566, 95, "a");
    s += mid(269, 156, "also free, iostat, sar") + mid(633, 156, "one tool, one target");
    s += seg(24, 176, 538, 176, "g") + mid(281, 194, "read-only, seconds each", "g");
    s += seg(570, 176, 696, 176, "r") + mid(633, 194, "can slow the target", "r");
    return s;
}, "Do not trace anything before the cheap checks have named a suspect.", "g");

DIAGRAMS["t79-four-shapes"] = diagram("Four Shapes, Four Signatures", 310, () => {
    const p = (x, y, title, k, a, b, c) => panel(x, y, 332, 108, title, k) + mid(x + 166, y + 52, a, "w", 11) + mid(x + 166, y + 72, b, "", 11) + mid(x + 166, y + 92, c, "", 11);
    let s = p(24, 34, "CPU-BOUND", "a", "a thread at 100% or r above 4", "CPU pressure up", "CPU time ≈ wall time");
    s += p(364, 34, "MEMORY-BOUND", "p", "available low, si and so busy", "memory full above 0", "major page faults");
    s += p(24, 150, "I/O-BOUND", "b", "b above 0, await high", "I/O pressure up", "tasks in state D");
    s += p(364, 150, "LOCK OR OFF-CPU", "r", "CPUs and disk look idle", "requests still slow", "CPU time far below wall time");
    return s;
}, "Name the shape before you choose a tool or a fix.", "a");

DIAGRAMS["t79-amdahl"] = diagram("The Serial Part Sets the Floor", 280, () => {
    const px = 12;
    let s = note(24, 44, "one 40 ms ticket; only rsEncode (18 ms) is made parallel", "w");
    const row = (y, label, par, total) => {
        let o = note(24, y + 20, label, "w");
        o += card(120, y, 22 * px, 30, "serial 22 ms", "s");
        o += card(120 + 22 * px, y, par * px, 30, par >= 8 ? "parallel 18 ms" : "", "a");
        o += note(120 + (22 + par) * px + 10, y + 20, total, "g");
        return o;
    };
    s += row(62, "1 core", 18, "40 ms") + row(104, "4 cores", 4.5, "26.5 ms") + row(146, "16 cores", 1.125, "23.1 ms");
    s += seg(120 + 22 * px, 56, 120 + 22 * px, 196, "r", "5 4") + mid(120 + 22 * px, 212, "floor: 22 ms, speed-up at most 1.82", "r");
    return s;
}, "More cores shrink only the amber part; the grey part stays.", "a");

DIAGRAMS["t79-ladder"] = diagram("Each Step Down Costs Far More", 300, () => {
    const rows = [["L1 cache", "0.5 ns", 0.5, "g"], ["L2 cache", "7 ns", 7, "g"], ["RAM", "100 ns", 100, "b"], ["SSD read", "0.1 ms", 1e5, "a"], ["data-centre trip", "0.5 ms", 5e5, "a"], ["disk seek", "10 ms", 1e7, "r"]];
    let s = note(24, 42, "typical values; bar length grows by equal steps for each ×10", "w");
    rows.forEach(([name, label, ns, k], i) => {
        s += bar(170, 56 + i * 32, Math.log10(ns * 10), 56, name, label, k, 22);
    });
    return s;
}, "A miss in RAM costs about 200 L1 hits; an SSD read costs 1,000 RAM reads.", "b");

DIAGRAMS["t79-throttle"] = diagram("Throttled, Not Busy", 250, () => {
    const x = (t) => 40 + t * 4.6;
    let s = note(40, 46, "ticketd: 40 ms of work, quota 20 ms in each 100 ms period", "w");
    s += card(x(0), 70, 92, 40, "runs 20", "g") + card(x(20), 70, 368, 40, "throttled for 80 ms (CPUs idle)", "r") + card(x(100), 70, 92, 40, "runs 20", "g");
    [0, 20, 100, 120].forEach((t) => { s += seg(x(t), 114, x(t), 124, "s") + mid(x(t), 138, t + " ms"); });
    s += seg(x(100), 58, x(100), 126, "a", "5 4") + seg(x(100), 146, x(100), 178, "a", "5 4") + mid(x(100), 192, "quota refilled", "a");
    s += note(x(0), 172, "wall 120 ms, CPU 40 ms", "r");
    return s;
}, "Evidence: nr_throttled rises in the group's cpu.stat.", "r");
    }

    // ── Topic 80: Crashes and Hangs: Core Dumps, gdb, Oops and Panics ──
    {
DIAGRAMS["t80-death-path"] = diagram("A Fatal Signal Ends in One of Three Places", 300, () => {
    let s = card2(16, 96, 124, 48, "bad pointer", "read NULL", "b") + arr(142, 120, 166, 120, "a");
    s += card2(170, 96, 116, 48, "SIGSEGV", "action: core", "r") + arr(288, 120, 312, 120, "a");
    s += card2(316, 96, 140, 48, "core_pattern", "decides where", "p");
    s += arr(458, 108, 498, 56, "g") + arr(458, 120, 498, 120, "g") + arr(458, 132, 498, 188, "g");
    s += card2(502, 30, 200, 48, "core", "file in working folder", "g");
    s += card2(502, 96, 200, 48, "|/path/helper", "program reads stdin", "g");
    s += card2(502, 164, 200, 48, "@/path.sock", "socket, since 6.16", "g");
    s += mid(228, 176, "parent sees signal 11", "w") + mid(228, 196, "shell shows 139", "");
    s += seg(228, 146, 228, 162, "s", "4 4");
    return s;
}, "File form obeys ulimit -c; the pipe form ignores it", "b");

DIAGRAMS["t80-hang-tree"] = diagram("Sort a Hang by State and CPU First", 300, () => {
    let s = card2(280, 16, 160, 46, "no progress", "read state + CPU", "b");
    s += arr(300, 64, 130, 110, "a") + arr(360, 64, 360, 110, "a") + arr(420, 64, 590, 110, "a");
    s += card2(40, 114, 180, 46, "R, high CPU", "it is running", "r");
    s += card2(270, 114, 180, 46, "S, no CPU", "it waits", "a");
    s += card2(500, 114, 180, 46, "D", "waits in kernel", "p");
    s += arr(130, 162, 130, 190, "s") + arr(360, 162, 360, 190, "s") + arr(590, 162, 590, 190, "s");
    s += card2(40, 194, 180, 46, "loop or livelock", "gdb, perf", "g");
    s += card2(270, 194, 180, 46, "lock or peer", "gdb bt, strace", "g");
    s += card2(500, 194, 180, 46, "disk or NFS", "/proc/PID/stack", "g");
    return s;
}, "Save the stacks before you restart anything", "a");

DIAGRAMS["t80-oops-panic"] = diagram("An Oops Kills One Task, a Panic Stops the Machine", 290, () => {
    let s = panel(16, 14, 336, 214, "OOPS (panic_on_oops = 0)", "a");
    s += card2(40, 62, 288, 40, "bad pointer in a driver", "while PID 4200 runs", "b") + arr(184, 104, 184, 118, "a");
    s += card2(40, 120, 288, 40, "kill that task", "log the trace", "r") + arr(184, 162, 184, 176, "a");
    s += card2(40, 178, 288, 40, "kernel goes on", "tainted D (128)", "a");
    s += panel(368, 14, 336, 214, "PANIC", "r");
    s += card2(392, 62, 288, 40, "kernel cannot go on", "not syncing: reason", "r") + arr(536, 104, 536, 118, "r");
    s += card2(392, 120, 288, 40, "kdump kernel or pstore", "keep the evidence", "p") + arr(536, 162, 536, 176, "r");
    s += card2(392, 178, 288, 40, "stop or reboot", "kernel.panic = seconds", "s");
    return s;
}, "panic_on_oops = 1 turns the left path into the right one", "r");

DIAGRAMS["t80-detectors"] = diagram("How Long Before the Kernel Complains", 250, () => {
    let s = bar(170, 24, 10, 3.8, "hard lockup", "10 s", "r");
    s += bar(170, 62, 20, 3.8, "soft lockup", "20 s", "a");
    s += bar(170, 100, 21, 3.8, "RCU stall", "21 s", "p");
    s += bar(170, 138, 120, 3.8, "hung task (D)", "120 s", "b");
    s += note(170, 180, "lock deadlock in state S: never reported", "r");
    return s;
}, "Default thresholds; only the hung-task check looks at sleeping tasks", "p");
    }

    // ── Topic 81: Windows, macOS, BSD, Android and Real-Time Systems ──
    {
DIAGRAMS["t81-nt-layers"] = diagram("A Windows Call Crosses One Boundary", 330, () => {
    let s = panel(20, 14, 680, 92, "USER MODE", "b");
    s += card(50, 56, 170, 36, "boxoffice (Node)", "b") + card(275, 56, 170, 36, "Windows API DLLs", "b") + card(500, 56, 170, 36, "Ntdll.dll", "b");
    s += arr(222, 74, 271, 74, "a") + arr(447, 74, 496, 74, "a");
    s += panel(20, 140, 680, 134, "KERNEL MODE, one shared address space", "p");
    s += card(300, 182, 370, 32, "Executive: objects, memory, processes, I/O", "p");
    s += card(300, 228, 180, 32, "Kernel: scheduling", "p") + card(490, 228, 180, 32, "HAL: hardware", "p");
    s += card2(50, 196, 200, 50, "Drivers", "a bug can crash all", "r");
    s += arr(585, 94, 585, 178, "a");
    return s + note(575, 126, "system call", "a", "end");
}, "Programs are written against the API, and Ntdll.dll does the trap into the kernel");

DIAGRAMS["t81-nt-priority"] = diagram("Class and Level Together Make One Number", 250, () => {
    let s = note(40, 34, "thread", "", "start") + note(250, 34, "class + level", "", "start") + note(480, 34, "base priority (0 to 31)", "", "start");
    const rows = [["nightly", "HIGH + BELOW_NORMAL", 12, "r"], ["boxoffice", "NORMAL + NORMAL", 8, "b"], ["ticketd", "NORMAL + BELOW_NORMAL", 7, "b"]];
    rows.forEach(([n, c, v, k], i) => {
        const y = 50 + i * 46;
        s += card(40, y, 150, 34, n, k) + card(250, y, 190, 34, c, "p");
        s += arr(192, y + 17, 246, y + 17, "s") + arr(442, y + 17, 476, y + 17, "s");
        s += bar(480, y + 6, v, 14, "", String(v), k);
    });
    return s;
}, "The highest ready number runs, so a batch job in the HIGH class beats the web server", "r");

DIAGRAMS["t81-reserve-commit"] = diagram("Reserve Holds Addresses, Commit Makes a Promise", 240, () => {
    let s = card2(24, 58, 136, 56, "Free", "no claim", "s") + card2(204, 58, 136, 56, "Reserved", "addresses only", "b");
    s += card2(384, 58, 136, 56, "Committed", "charged", "a") + card2(564, 58, 136, 56, "Resident", "real page", "g");
    s += arr(162, 86, 200, 86, "s") + arr(342, 86, 380, 86, "a") + arr(522, 86, 560, 86, "g");
    s += mid(181, 140, "reserve", "b") + mid(361, 140, "commit", "a") + mid(541, 140, "first touch", "g");
    return s + mid(360, 172, "commit fails when charges would pass RAM + page files", "r");
}, "The limit is checked at commit time, long before the pages are used", "a");

DIAGRAMS["t81-iocp"] = diagram("Completion Ports Report Finished Work", 250, () => {
    let s = card2(24, 40, 150, 52, "start a read", "returns at once", "b") + card2(214, 40, 150, 52, "driver stack", "does the read", "p");
    s += card2(404, 40, 130, 52, "port queue", "done packets", "a") + card2(574, 40, 126, 52, "waiting thread", "wakes", "g");
    s += arr(176, 66, 210, 66, "a") + arr(366, 66, 400, 66, "a") + arr(536, 66, 570, 66, "g");
    s += panel(24, 116, 676, 72, "LINUX epoll, for contrast", "s");
    return s + mid(362, 170, "wait until a socket is ready, then call read() yourself", "w");
}, "Completion says the work is done; readiness says you may now do it", "g");

DIAGRAMS["t81-xnu"] = diagram("XNU Is Mach and BSD in One Address Space", 290, () => {
    let s = card(60, 24, 180, 36, "apps", "b") + card(270, 24, 180, 36, "daemons", "b") + card(480, 24, 180, 36, "launchd", "b");
    s += panel(20, 94, 680, 134, "XNU KERNEL", "p");
    s += card2(40, 146, 205, 60, "BSD", "processes, files, sockets", "p");
    s += card2(258, 146, 205, 60, "Mach", "tasks, memory, messages", "a");
    s += card2(476, 146, 205, 60, "I/O Kit", "drivers", "p");
    s += arr(150, 62, 150, 90, "a") + arr(360, 62, 360, 90, "a") + arr(570, 62, 570, 90, "a");
    return s;
}, "Mach gives the building blocks, BSD gives the UNIX face, one kernel holds both");

DIAGRAMS["t81-zygote"] = diagram("Zygote Loads Once and Forks Many", 270, () => {
    let s = card2(270, 24, 180, 54, "zygote", "common classes loaded", "p");
    s += card2(40, 138, 180, 54, "app A", "own Linux UID", "b") + card2(270, 138, 180, 54, "app B", "own Linux UID", "b") + card2(500, 138, 180, 54, "app C", "own Linux UID", "b");
    s += arr(300, 80, 160, 134, "a") + arr(360, 80, 360, 134, "a") + arr(420, 80, 560, 134, "a");
    s += note(180, 104, "fork", "a") + note(540, 104, "fork", "a");
    return s + mid(360, 212, "unchanged pages stay shared (copy-on-write)", "g");
}, "A warm parent makes each app start faster and share memory", "g");

DIAGRAMS["t81-tick"] = diagram("A Delayed Task Wakes on a Tick, Not in Between", 230, () => {
    let s = seg(60, 110, 660, 110, "s");
    for (let i = 0; i <= 4; i++) {
        const x = 60 + i * 150;
        s += seg(x, 100, x, 120, "s") + mid(x, 140, i * 10 + " ms", "");
    }
    s += pill(62, 70, 110, 26, "task runs", "a");
    s += curve("M120 68 C160 20 320 20 358 96", "g");
    s += mid(236, 176, "sleeps 2 ticks, from 0 ms to 20 ms", "g") + mid(430, 60, "tick wakes it", "w");
    return s;
}, "At 100 ticks per second the steps are 10 ms: finer timing needs another tool");
    }

    // ── Topic 82: Case Study: The Premiere Rush at the Lantern Cinema ──
    {
DIAGRAMS["t82-evening"] = diagram("One Evening, Eight Limits", 270, () => {
    const top = [["18:00", "1. descriptors", "4,096"], ["18:10", "2. seat F7", "sold twice"], ["18:20", "3. one core", "1,890 ms/s"], ["18:40", "4. disk flush", "2 ms each"]];
    const bot = [["22:03", "5. memory", "OOM kill"], ["22:20", "6. deploy", "SIGTERM"], ["02:00", "7. disk queue", "47 ms"], ["02:05", "8. two locks", "cycle"]];
    let s = "";
    const row = (list, y, k) => list.forEach(([t, a, b], i) => {
        const x = 20 + i * 174;
        s += mid(x + 79, y - 8, t, "w", 11) + card2(x, y, 158, 50, a, b, k);
        if (i < 3) s += arr(x + 160, y + 25, x + 172, y + 25, "s");
    });
    row(top, 36, "a");
    row(bot, 140, "p");
    s += note(20, 112, "then, from 22:03 into the night ↓", "");
    return s;
}, "Each incident is one limit or owner that nobody had written down");

DIAGRAMS["t82-fd-leak"] = diagram("2,076 Free Slots Last About 23 Seconds", 215, () => {
    let s = note(30, 30, "descriptor table of PID 4100: limit 4,096", "w");
    s += card(30, 42, 40, 40, "20", "s") + card(74, 42, 322, 40, "2,000 sockets", "b") + card(400, 42, 290, 40, "2,076 free at 18:00", "g");
    s += mid(50, 100, "own", "") + mid(235, 100, "customers", "") + mid(545, 100, "filled by leaked screen1.map", "r");
    s += arr(404, 118, 686, 118, "r") + mid(545, 138, "90 leaked per second", "r");
    s += card(30, 112, 340, 40, "2,076 / 90 = about 23 s to EMFILE", "r");
    return s;
}, "A higher limit only delays it: close the descriptor on every path", "r");

DIAGRAMS["t82-cpu-budget"] = diagram("1,890 ms of Work Does Not Fit One Loop", 265, () => {
    let s = note(30, 28, "CPU per second needed, against 1,000 ms per thread", "w");
    s += bar(150, 40, 1890, 0.26, "one loop", "1,890 ms", "r");
    s += bar(150, 72, 630, 0.26, "worker 1", "630 ms", "g");
    s += bar(150, 100, 630, 0.26, "worker 2", "630 ms", "g");
    s += bar(150, 128, 630, 0.26, "worker 3", "630 ms", "g");
    s += seg(410, 34, 410, 156, "a", "4 4") + note(416, 154, "1,000 ms limit", "a");
    s += note(30, 176, "tickets: 30 paid bookings arrive per second", "w");
    s += card(30, 186, 280, 30, "1 render thread: 25/s, queue grows", "r");
    s += arr(314, 201, 356, 201, "a");
    s += card(360, 186, 280, 30, "2 render threads: 50/s", "g");
    return s;
}, "Total after the fix: 1.89 + 1.2 = 3.09 of 4 cores");

DIAGRAMS["t82-group-commit"] = diagram("120 Flushes Become 15", 245, () => {
    let s = note(30, 30, "one fdatasync per booking", "r");
    for (let i = 0; i < 8; i++) s += card(30 + i * 62, 40, 56, 30, "2 ms", "r");
    s += note(540, 60, "… 120 times = 240 ms", "r");
    s += note(30, 106, "group commit: 8 appended records share one flush", "g");
    for (let i = 0; i < 8; i++) s += card(30 + i * 62, 116, 56, 28, "rec " + (i + 1), "b");
    for (let i = 0; i < 8; i++) s += seg(58 + i * 62, 145, 270, 164, "s");
    s += card(150, 168, 240, 28, "one fdatasync, 2 ms", "g");
    s += note(410, 186, "15 groups = 30 ms", "g");
    return s;
}, "Disk limit: 500 bookings/s one by one, 4,000 bookings/s in groups of 8", "g");

DIAGRAMS["t82-oom-victim"] = diagram("The Limit Decides Who May Die", 270, () => {
    let s = panel(20, 14, 330, 190, "GROUP LIMIT 1536M (22:03)", "a");
    s += card2(40, 62, 130, 48, "primary", "996 MiB, leaks", "r") + card2(200, 62, 130, 48, "3 workers", "180 MiB each", "b");
    s += mid(105, 130, "← killed", "r") + mid(185, 162, "nightly and sshd are outside:", "") + mid(185, 178, "not candidates", "");
    s += panel(370, 14, 330, 190, "NO LIMIT, RAM FILLED", "p");
    s += card2(390, 62, 140, 48, "nightly +200", "977,200 pages", "r") + card2(542, 62, 140, 48, "leak 840 MiB", "215,040 pages", "b");
    s += mid(460, 130, "← killed", "r") + mid(535, 162, "sshd at -1000 is never chosen;", "") + mid(535, 178, "the small leak stays", "");
    return s;
}, "oom_score_adj orders the candidates; a group limit chooses who is a candidate", "a");

DIAGRAMS["t82-deadlock"] = diagram("Two Paths, Two Orders, One Cycle", 240, () => {
    let s = card2(40, 70, 150, 50, "booking", "Screen 1", "b") + card2(530, 70, 150, 50, "refund", "one customer", "p");
    s += card(285, 20, 150, 36, "seatLock (rank 1)", "a") + card(285, 140, 150, 36, "paymentLock (rank 4)", "a", 10.5);
    s += arr(281, 36, 164, 66, "g") + note(120, 38, "held by", "g");
    s += arr(164, 124, 281, 158, "r") + note(132, 160, "wants", "r");
    s += arr(439, 158, 556, 124, "g") + note(540, 160, "held by", "g");
    s += arr(556, 66, 439, 36, "r") + note(540, 38, "wants", "r");
    return s;
}, "Fix: everyone takes the lower rank first, so no cycle can form", "r");

DIAGRAMS["t82-before-after"] = diagram("lantern-01 Before and After", 345, () => {
    let s = panel(20, 14, 270, 265, "BEFORE", "r");
    s += card2(40, 62, 230, 46, "boxoffice: one loop", "1,890 ms/s, leaks", "r");
    s += card2(40, 128, 230, 46, "ticketd: one thread", "25 tickets/s", "r");
    s += card2(40, 194, 230, 46, "nightly: nice 10 only", "shares the disk queue", "s");
    s += mid(155, 262, "no stop handler, no I/O class", "r");
    s += panel(310, 14, 390, 265, "AFTER", "g");
    for (let i = 0; i < 3; i++) s += card2(330 + i * 120, 62, 110, 46, "worker " + (i + 1), "630 ms/s", "g");
    for (let i = 0; i < 3; i++) s += arr(385 + i * 120, 111, 505, 130, "a");
    s += card2(360, 134, 290, 46, "primary: the only seat writer", "rank order, group commit", "a");
    s += card2(330, 194, 170, 46, "ticketd: 2 threads", "84 of 128 MiB", "g");
    s += card2(510, 194, 170, 46, "nightly: weight 20", "idle I/O class", "g");
    s += mid(505, 262, "65,536 fds, KillMode=mixed, 8,000 ms stop", "g");
    return s;
}, "More processes, but each shared thing now has one owner and a limit", "g");
    }

    // ── Topic 83: How to Approach Different Kinds of Operating Systems Problems ──
    {
DIAGRAMS["t83-classify"] = diagram("The Words of the Question Choose the Method", 340, () => {
    const rows = [
        ["\"compute the waiting time\"", "1. calculation", "fill a table step by step", "b"],
        ["\"what happens when…\"", "2. explanation", "walk down the layers", "p"],
        ["\"Mira and Dev at once\"", "3. concurrency", "state the invariant", "a"],
        ["\"the server is slow\"", "4. live fault", "collect evidence", "r"],
        ["\"pipe or socket?\"", "5. design choice", "list requirements", "g"],
    ];
    let s = "";
    rows.forEach(([q, type, move, k], i) => {
        const y = 16 + i * 54;
        s += card(30, y, 230, 40, q, "s") + arr(264, y + 20, 296, y + 20, k);
        s += card(300, y, 160, 40, type, k) + arr(464, y + 20, 496, y + 20, k);
        s += card(500, y, 190, 40, move, k);
    });
    return s;
}, "Name the type first: the method follows from it");

DIAGRAMS["t83-layers"] = diagram("Walk One Request Down and Back", 330, () => {
    let s = card2(40, 20, 200, 46, "boxoffice", "open bookings.log", "b") + arr(140, 70, 140, 98, "a");
    s += card2(40, 102, 200, 46, "libc", "wraps openat", "p") + arr(140, 152, 140, 180, "a");
    s += card2(40, 184, 200, 46, "system call", "user → kernel mode", "a") + arr(244, 207, 296, 207, "a");
    s += card2(300, 184, 180, 46, "path walk", "check each name", "p") + arr(390, 180, 390, 152, "a");
    s += card2(300, 102, 180, 46, "open file", "offset and flags", "p") + arr(390, 98, 390, 70, "g");
    s += card2(300, 20, 180, 46, "descriptor", "or an error code", "g");
    s += note(500, 46, "5. what returns?", "g");
    s += note(500, 128, "3. what changes?", "p");
    s += note(500, 204, "4. may wait for", "p") + note(500, 222, "the disk", "p");
    s += note(40, 255, "1. who starts it (top left)   2. how it enters the kernel (bottom left)", "a");
    return s;
}, "Five questions fit every 'what happens when'", "p");

DIAGRAMS["t83-symptoms"] = diagram("Four Complaints, Four First Commands", 290, () => {
    const rows = [
        ["\"it is slow\"", "uptime, vmstat 1", "running long, or waiting?", "a"],
        ["\"it was killed\"", "exit status, dmesg", "group limit, or machine?", "r"],
        ["\"it hangs\"", "ps -L (state, wchan)", "spin, lock, disk, stopped?", "p"],
        ["\"disk full\"", "df -h, df -i", "bytes, inodes, deleted file?", "b"],
    ];
    let s = "";
    rows.forEach(([c, cmd, q, k], i) => {
        const y = 18 + i * 54;
        s += card(30, y, 160, 40, c, k) + arr(194, y + 20, 236, y + 20, k);
        s += card(240, y, 190, 40, cmd, "s") + arr(434, y + 20, 476, y + 20, k);
        s += card(480, y, 210, 40, q, k);
    });
    return s;
}, "Read first, restart last: a restart removes the evidence", "a");

DIAGRAMS["t83-ipc"] = diagram("Three Questions Pick the Channel", 330, () => {
    let s = card(40, 20, 270, 40, "peer may be on another machine?", "p");
    s += arr(314, 40, 436, 40, "g") + mid(375, 32, "yes", "g") + card(440, 20, 240, 40, "TCP socket", "g");
    s += arr(175, 64, 175, 100, "a") + note(184, 86, "no", "a");
    s += card(40, 104, 270, 40, "huge data, copying measured slow?", "p");
    s += arr(314, 124, 436, 124, "g") + mid(375, 116, "yes", "g") + card(440, 104, 240, 40, "shared memory + a signal", "g");
    s += arr(175, 148, 175, 184, "a") + note(184, 170, "no", "a");
    s += card(40, 188, 270, 40, "parent to child, one way only?", "p");
    s += arr(314, 208, 436, 208, "g") + mid(375, 200, "yes", "g") + card(440, 188, 240, 40, "pipe", "g");
    s += arr(175, 232, 175, 248, "a") + note(184, 244, "no", "a");
    s += card(40, 252, 270, 26, "UNIX stream socket (ticketd)", "g");
    return s;
}, "Start simple: move to shared memory only after you have measured");
    }

    // ── Topic 84: Mental Models & Visualisation Guide ──
    {
DIAGRAMS["t84-boundary"] = diagram("One Door Down, One Result Back", 300, () => {
    let s = panel(20, 12, 680, 90, "USER MODE: ticketd may only ask", "b");
    s += card(60, 54, 190, 34, "write(fd, ticket)", "a");
    s += card(470, 54, 190, 34, "count, or an error", "g");
    s += seg(20, 122, 700, 122, "p", "6 4", 2) + mid(360, 117, "the boundary", "w");
    s += panel(20, 138, 680, 100, "KERNEL MODE: checks, then acts", "p");
    s += card(60, 184, 150, 34, "is fd open?", "p") + card(285, 184, 150, 34, "is buffer mine?", "p") + card(510, 184, 150, 34, "copy the bytes", "a");
    s += arr(155, 90, 135, 180, "a") + note(160, 150, "trap", "a");
    s += arr(214, 201, 281, 201, "a") + arr(439, 201, 506, 201, "a");
    s += arr(585, 182, 565, 92, "g") + note(590, 150, "return", "g");
    return s;
}, "A program cannot jump into the kernel. It enters at one point and the kernel checks.", "p");

DIAGRAMS["t84-states"] = diagram("A Woken Thread Joins the Queue First", 310, () => {
    let s = net({
        n: [60, 80, "new", "s"], r: [210, 80, "ready", "b"], c: [450, 80, "running", "a"], x: [650, 80, "exit", "s"],
        w: [330, 205, "waiting", "r"],
    }, [], true, 36);
    s += arr(98, 80, 170, 80, "s");
    s += curve("M240 58 C290 30 370 30 420 58", "a") + mid(330, 28, "picked by scheduler", "a");
    s += curve("M416 98 C370 122 290 122 244 98", "s") + mid(330, 132, "preempted", "");
    s += arr(488, 80, 610, 80, "s") + mid(550, 70, "exit()", "");
    s += arr(438, 118, 372, 195, "r") + note(424, 170, "waits for fsync", "r");
    s += arr(292, 195, 225, 118, "g") + note(246, 170, "disk done", "g", "end");
    s += note(450, 222, "Linux letters:", "w") + note(450, 240, "ready and running = R", "") + note(450, 256, "waiting = S or D", "");
    return s;
}, "No arrow goes from waiting to running: the wake-up only makes the thread eligible.", "a");

DIAGRAMS["t84-gantt-queue"] = diagram("The Queue Under the Bar Explains the Bar", 300, () => {
    const k = { report: "b", seatmap: "g", ticket: "a", booking: "p" };
    const X = (t) => 40 + t * 24.6;
    const runs = [["report", 0, 4], ["seatmap", 4, 8], ["ticket", 8, 12], ["booking", 12, 16], ["report", 16, 20], ["ticket", 20, 24], ["booking", 24, 25], ["ticket", 25, 26]];
    let s = note(40, 34, "CPU (ms)", "w");
    runs.forEach(([j, a, b]) => {
        s += box(X(a), 46, X(b) - X(a) - 2, 40, k[j], 4);
        if (b - a > 1) s += mid((X(a) + X(b)) / 2, 71, j, "w");
    });
    [0, 4, 8, 12, 16, 20, 26].forEach((t) => { s += mid(X(t), 102, String(t), ""); });
    s += note(40, 128, "waiting at each cut, front of the queue at the top", "");
    const q = [[4, ["ticket", "booking", "report"]], [8, ["booking", "report"]], [12, ["report", "ticket"]], [16, ["ticket", "booking"]], [20, ["booking"]], [24, ["ticket"]]];
    q.forEach(([t, list]) => list.forEach((j, i) => { s += card(X(t) + 6, 138 + i * 32, 80, 26, j, k[j], 10.6); }));
    s += note(704, 190, "thin slices:", "", "end") + note(704, 206, "booking, ticket", "", "end");
    return s;
}, "RR, quantum 4: average turnaround 18.25 ms, average waiting 11.75 ms.", "b");

DIAGRAMS["t84-interleave"] = diagram("Both Read Free Before Either Writes", 320, () => {
    let s = pill(110, 14, 150, 26, "Mira's booking", "b") + pill(460, 14, 150, 26, "Dev's booking", "p") + pill(310, 14, 100, 26, "byte F7", "s");
    const rows = [["L", "read F7 → free", "."], ["R", "read F7 → free", "."], ["L", "write X", "X"], ["R", "write X", "X"], ["L", "append booking", "X"], ["R", "append booking", "X"]];
    rows.forEach(([side, label, v], i) => {
        const y = 48 + i * 35;
        s += side === "L" ? card(95, y, 180, 28, label, i > 3 ? "r" : "b") : card(445, y, 180, 28, label, i > 3 ? "r" : "p");
        s += card(336, y, 48, 28, v, v === "." ? "g" : "a");
        s += note(30, y + 18, "step " + (i + 1), "");
    });
    return s;
}, "Two bookings, one seat. A lock around all three steps forbids this order.", "r");

DIAGRAMS["t84-wait-loop"] = diagram("Cross Out the Resources and the Loop Remains", 300, () => {
    let s = note(40, 28, "1. with resources", "w");
    s += card(120, 46, 130, 34, "seatLock", "s") + card(120, 180, 130, 34, "paymentLock", "s");
    s += pill(30, 114, 100, 30, "booking", "b") + pill(240, 114, 100, 30, "refund", "p");
    s += arr(118, 68, 86, 110, "g") + note(30, 90, "held by", "g");
    s += arr(86, 148, 118, 192, "r") + note(40, 182, "wants", "r");
    s += arr(252, 192, 284, 148, "g") + note(282, 182, "held by", "g");
    s += arr(284, 110, 252, 68, "r") + note(280, 90, "wants", "r");
    s += seg(375, 24, 375, 230, "s", "4 5");
    s += note(400, 28, "2. wait-for only", "w");
    s += pill(420, 114, 100, 30, "booking", "b") + pill(590, 114, 100, 30, "refund", "p");
    s += curve("M470 110 C500 50 610 50 640 110", "r") + mid(555, 56, "waits for", "r");
    s += curve("M640 148 C610 208 500 208 470 148", "r") + mid(555, 214, "waits for", "r");
    return s;
}, "One copy of each lock: this loop is a deadlock, and only an outside action ends it.", "r");

DIAGRAMS["t84-split"] = diagram("One Cut, Then Only the Left Part Changes", 336, () => {
    let s = note(30, 32, "toy machine: 16-bit address 0x3A7C", "w");
    s += card(150, 44, 90, 34, "page 3", "a") + card(242, 44, 190, 34, "offset 0xA7C", "b");
    s += arr(195, 82, 195, 112, "a") + card(130, 116, 130, 30, "table: 3 → 9", "p") + arr(195, 148, 195, 174, "a");
    s += card(150, 178, 90, 34, "frame 9", "g") + card(242, 178, 190, 34, "offset 0xA7C", "b");
    s += arr(337, 82, 337, 174, "b") + note(348, 132, "copied unchanged", "b");
    s += note(456, 200, "physical 0x9A7C", "g");
    s += note(30, 240, "x86-64, 0x00007ffd1234abcd: four cuts on the left, same offset rule", "w");
    ["9 bits: 255", "9 bits: 500", "9 bits: 145", "9 bits: 330"].forEach((t, i) => { s += card(30 + i * 124, 230 + 20, 120, 26, t, "a"); });
    s += card(526, 250, 164, 26, "12 bits: 0xbcd", "b");
    return s;
}, "Offset bits = page size: 4 KiB needs 12 bits, three hex digits.", "a");

DIAGRAMS["t84-file-tables"] = diagram("Follow the Arrows to See Who Shares a Position", 290, () => {
    let s = panel(20, 12, 150, 200, "fd table", "b") + panel(270, 12, 200, 200, "open descriptions", "a") + panel(560, 12, 140, 200, "inode", "g");
    s += card(45, 54, 100, 30, "fd 3", "b") + card(45, 96, 100, 30, "fd 4 (dup)", "b") + card(45, 162, 100, 30, "fd 5", "p");
    s += card2(295, 62, 150, 52, "offset 64", "first open()", "a") + card2(295, 150, 150, 52, "offset 0", "second open()", "p");
    s += card2(580, 100, 100, 52, "1207", "bookings.log", "g");
    s += arr(148, 69, 291, 78, "a") + arr(148, 111, 291, 98, "a") + arr(148, 177, 291, 176, "p");
    s += arr(449, 88, 576, 118, "a") + arr(449, 176, 576, 136, "p");
    return s;
}, "Read 64 bytes on fd 3 and fd 4 moves too. fd 5 still starts at byte 0.", "a");

DIAGRAMS["t84-journal"] = diagram("The Commit Block Decides", 290, () => {
    const steps = [["1. data", "to its home", "b"], ["2. metadata", "into journal", "p"], ["3. commit", "one block", "a"], ["4. checkpoint", "metadata home", "g"]];
    let s = "";
    steps.forEach(([a, b, k], i) => {
        const x = 26 + i * 174;
        s += card2(x, 40, 146, 54, a, b, k);
        if (i < 3) s += arr(x + 148, 67, x + 170, 67, "s");
    });
    s += seg(447, 106, 447, 222, "a", "5 4", 2);
    s += card2(60, 132, 330, 58, "crash before the commit", "replay skips it: size stays 28,672", "r");
    s += card2(504, 132, 190, 58, "crash after it", "replay: size 28,736", "g");
    s += mid(447, 240, "the change happens here", "a");
    return s;
}, "Consistent either way. Only a returned fsync tells the program its record is safe.", "a");

DIAGRAMS["t84-pipe-ends"] = diagram("Count the Write Ends Before You Blame the Reader", 290, () => {
    let s = card2(30, 40, 170, 50, "grep F7", "exited: end closed", "s");
    s += card2(30, 150, 170, 50, "shell", "forgot to close", "r");
    s += card2(290, 90, 140, 60, "pipe buffer", "empty", "a");
    s += card2(520, 90, 170, 60, "wc -l", "sleeps in read()", "b");
    s += seg(202, 66, 286, 104, "s", "4 4") + note(214, 62, "closed", "");
    s += arr(202, 174, 286, 136, "r") + note(232, 180, "still open", "r");
    s += arr(432, 120, 516, 120, "s") + mid(475, 110, "no EOF", "r");
    s += note(290, 218, "write ends open: 1, so wc waits", "w");
    return s;
}, "End of file needs zero write ends in every process, not only in the writer.", "r");
    }

    // ── Topic 85: Tips, Heuristics & Common Pitfalls ──
    {
DIAGRAMS["t85-sanity"] = diagram("Put Demand Next to Capacity", 270, () => {
    let s = note(40, 46, "work asked for", "w") + note(290, 46, "what there is", "w") + note(530, 46, "so", "w");
    const rows = [
        ["30 tickets/s", "arrive", "25 tickets/s", "one render thread", "queue of 8 full", "in 1.6 s", "r"],
        ["1,890 ms CPU/s", "boxoffice in the rush", "1,000 ms/s", "one event loop", "falls behind", "requests queue", "r"],
        ["210 ms/s", "seatLock: 30 × 7 ms", "1,000 ms/s", "one holder at a time", "21% held at most", "not the limit", "g"],
    ];
    rows.forEach((r, i) => {
        const y = 58 + i * 58;
        s += card2(30, y, 200, 46, r[0], r[1], "b") + arr(234, y + 23, 276, y + 23, "s");
        s += card2(280, y, 200, 46, r[2], r[3], "p") + arr(484, y + 23, 516, y + 23, r[6]);
        s += card2(520, y, 170, 46, r[4], r[5], r[6]);
    });
    return s;
}, "When demand is above capacity, a queue must grow", "a");

DIAGRAMS["t85-exit-status"] = diagram("Decode the Exit Status Before Reading Logs", 320, () => {
    let s = card2(30, 52, 120, 48, "0", "success", "g") + card2(166, 52, 150, 48, "1 to 125", "program's own", "b");
    s += card2(332, 52, 160, 48, "126", "cannot execute", "p") + card2(508, 52, 182, 48, "127", "command not found", "p");
    s += note(30, 130, "above 128, usually: status = 128 + signal number", "w");
    s += card2(30, 144, 150, 52, "134", "6 SIGABRT: abort", "r") + card2(200, 144, 150, 52, "137", "9 SIGKILL: forced", "r");
    s += card2(370, 144, 150, 52, "139", "11 SIGSEGV: bad access", "r") + card2(540, 144, 150, 52, "143", "15 SIGTERM: asked", "a");
    s += arr(275, 200, 275, 222, "s");
    s += card(60, 226, 430, 34, "137 alone does not say who sent it: check oom_kill", "s");
    return s;
}, "137 means SIGKILL, which is not the same as out of memory", "r");

DIAGRAMS["t85-kill-states"] = diagram("What kill -9 Can Do Depends on the State", 290, () => {
    let s = note(40, 48, "process state", "w") + note(270, 48, "what SIGKILL does", "w") + note(520, 48, "what you do", "w");
    const rows = [
        ["R or S", "runs or sleeps", "ends it, no cleanup", "try SIGTERM first", "g"],
        ["D", "uninterruptible", "waits for the sleep", "find what it waits on", "a"],
        ["Z", "already dead", "nothing at all", "fix or end parent", "r"],
    ];
    rows.forEach((r, i) => {
        const y = 60 + i * 58;
        s += card2(30, y, 160, 46, r[0], r[1], "b") + arr(194, y + 23, 256, y + 23, r[4]);
        s += card(260, y + 4, 196, 38, r[2], r[4]) + arr(460, y + 23, 508, y + 23, "s");
        s += card(512, y + 4, 184, 38, r[3], "s");
    });
    return s;
}, "Read the State line before you reach for kill -9", "g");
    }

    // ── Topic 86: Cheat Sheet, Templates & Where to Go Next ──
    {
DIAGRAMS["t86-paths"] = diagram("The Path Tells You Whose Number It Is", 310, () => {
    const rows = [
        ["one process", "/proc/PID/", "status, fd, maps, limits", "b"],
        ["whole machine", "/proc/", "meminfo, loadavg, pressure", "a"],
        ["kernel settings", "/proc/sys/", "vm/swappiness", "p"],
        ["one disk", "/sys/block/DEV/queue/", "scheduler, nr_requests", "g"],
        ["one control group", "/sys/fs/cgroup/GROUP/", "memory.max, cpu.stat", "r"],
    ];
    let s = mid(105, 34, "you ask about", "") + mid(345, 34, "look under", "") + mid(580, 34, "for example", "");
    rows.forEach(([a, b, c, k], i) => {
        const y = 46 + i * 40;
        s += card(30, y, 150, 30, a, k) + arr(184, y + 15, 224, y + 15, "s");
        s += card(228, y, 234, 30, b, k) + arr(466, y + 15, 488, y + 15, "s");
        s += card(492, y, 198, 30, c, "s");
    });
    return s;
}, "Files under /proc and /sys are read from the kernel, not from disk", "b");

DIAGRAMS["t86-lock"] = diagram("Ask Who Shares It, Then Pick the Lock", 310, () => {
    const rows = [
        ["one value, many threads", "Atomics", "b"],
        ["several steps together", "mutex", "a"],
        ["N allowed at once", "semaphore", "p"],
        ["several processes", "flock or one owner", "g"],
    ];
    let s = note(40, 34, "what is shared", "w") + note(450, 34, "use", "w");
    rows.forEach(([a, b, k], i) => {
        const y = 46 + i * 42;
        s += card(40, y, 270, 32, a, k) + arr(314, y + 16, 446, y + 16, "s");
        s += card(450, y, 230, 32, b, k);
    });
    s += card(40, 222, 640, 32, "two or more locks: one fixed order, seatLock then paymentLock", "r");
    return s;
}, "A lock works only if every user of the data takes the same one", "a");

DIAGRAMS["t86-cost"] = diagram("Each Tier Costs Far More Than the One Above", 300, () => {
    const rows = [
        ["function call", "0.3 ns", "g"],
        ["system call", "about 70 ns", "g"],
        ["pipe round trip", "7.8 µs", "b"],
        ["SSD random read", "0.1 ms", "a"],
        ["fsync (story)", "about 2 ms", "a"],
        ["HDD random read", "13.19 ms", "r"],
    ];
    const ns = [0.3, 70, 7800, 100000, 2000000, 13190000];
    let s = "";
    rows.forEach(([label, value, k], i) => {
        const y = 46 + i * 32;
        const w = 24 + (Math.log10(ns[i]) - Math.log10(0.3)) * 52;
        s += note(150, y + 15, label, "", "end") + box(160, y, w, 22, k, 4) + note(168 + w, y + 15, value, "w");
    });
    return s + mid(360, 248, "bar length is logarithmic: equal steps mean ×10", "");
}, "Avoid the slow tier before you tune the fast one", "b");
    }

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
