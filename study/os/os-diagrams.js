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

    /* ==== Diagrams: "key": diagram(title, height, draw, takeaway, colour) */
    const DIAGRAMS = {
        /* ---- 1. What an operating system does ---- */
        "syscall-crossing-layers": diagram("A Write Reaches the Screen Only Through the Kernel", 318, () =>
            box(30, 14, 660, 70, "b", 10) + note(46, 44, "USER MODE", "b") + note(46, 60, "cannot touch hardware", "", "start", 9.4) +
            box(30, 106, 660, 70, "p", 10) + note(46, 136, "KERNEL MODE", "p") + note(46, 152, "full hardware access", "", "start", 9.4) +
            box(30, 198, 660, 62, "s", 10) + note(46, 226, "HARDWARE", "s") + note(46, 242, "one real device", "", "start", 9.4) +
            card2(190, 26, 170, 46, "your program", "os.write(1, data)", "a") +
            card2(480, 26, 170, 46, "written = 19", "back in your code", "g") +
            card2(190, 118, 170, 46, "sys_write", "checks fd 1 is open", "p") +
            card2(480, 118, 170, 46, "terminal driver", "sends 19 bytes", "b") +
            card2(480, 208, 170, 42, "screen", "hello from syscall", "s") +
            arr(275, 72, 275, 114, "a") + note(285, 99, "syscall: the only door", "a") +
            arr(360, 141, 476, 141, "a") +
            arr(545, 164, 545, 204, "a") + note(555, 191, "device I/O", "a") +
            arr(585, 118, 585, 76, "g") + note(595, 99, "returns 19", "g"),
        "One crossing costs about 0.1-1 µs, a plain function call about 1 ns: batch your syscalls", "a"),

        "four-illusions": diagram("Four Illusions, Each Hiding One Scarce Resource", 298, () => {
            const rows = [
                ["a handful of CPUs", "process", "a CPU all to myself"],
                ["scattered physical RAM", "address space", "private memory from near 0"],
                ["disk, network, terminal", "file", "one stream of bytes"],
                ["waiting on slow I/O", "thread", "only one thread stops"],
            ];
            return mid(125, 30, "the scarce hardware") + mid(340, 30, "the kernel's abstraction", "p") + mid(575, 30, "what your program sees", "g") +
                rows.map(([real, abs, seen], i) => {
                    const y = 44 + i * 52;
                    return card(30, y, 190, 40, real, "s", 11) + arr(220, y + 20, 261, y + 20, "s") +
                        card(265, y, 150, 40, abs, "p") + arr(415, y + 20, 456, y + 20, "p") +
                        card(460, y, 230, 40, seen, "g", 11);
                }).join("");
        }, "Stuck on an OS question? Ask which illusion is leaking: CPU, memory, file or thread", "b"),

        /* ---- 2. Processes ---- */
        "program-vs-process": diagram("One Program on Disk, Two Processes That Share Nothing", 286, () => {
            const proc = (y, pid, k, state, pc, cr3, out) =>
                panel(250, y, 440, 100, `process pid ${pid}: its own PCB`, "b") +
                card2(262, y + 40, 98, 46, state, "state", k) +
                card2(368, y + 40, 98, 46, pc, "program counter", "b") +
                card2(474, y + 40, 98, 46, cr3, "page table", "b") +
                card2(580, y + 40, 98, 46, out, "fd 1 (stdout)", "b");
            return mid(110, 84, "run it twice", "a") +
                card2(30, 96, 160, 50, "/usr/bin/python3", "a program: dead bytes", "s") +
                arr(190, 108, 246, 70, "a") + arr(190, 134, 246, 172, "a") +
                proc(14, 4021, "a", "running", "0x4011f0", "0x1a000", "terminal") +
                proc(128, 4092, "s", "waiting", "0x7f2a08", "0x2c000", "out.txt");
        }, "The kernel keeps one PCB per process; a switch saves one PCB and loads another", "b"),

        "fork-exec-wait-lanes": diagram("The Shell Runs ls With fork, exec, Then wait", 308, () =>
            note(22, 20, "time") + arr(36, 28, 36, 250, "s") +
            seg(150, 52, 150, 62, "s") + seg(150, 102, 150, 112, "s") + seg(150, 152, 150, 212, "s", "4 4") +
            seg(550, 102, 550, 112, "s") + seg(550, 152, 550, 162, "s") + seg(550, 202, 550, 212, "s") +
            card2(70, 12, 160, 40, "shell pid 4021", "you typed: ls", "b") +
            card2(70, 62, 160, 40, "fork()", "returns 4092 here", "p") +
            arr(230, 82, 466, 82, "a") + mid(348, 74, "duplicates the shell", "a") +
            card2(470, 62, 160, 40, "child pid 4092", "fork() returns 0", "a") +
            card2(70, 112, 160, 40, "waitpid(4092)", "blocked, uses no CPU", "s") +
            card2(470, 112, 160, 40, "dup2(fd, 1)", "redirect before exec", "p") +
            card2(470, 162, 160, 40, 'exec("ls")', "same pid, new program", "a") +
            card2(470, 212, 160, 40, "exit(0)", "zombie until reaped", "s") +
            arr(466, 232, 234, 232, "g") + mid(348, 224, "exit status 0", "g") +
            card2(70, 212, 160, 40, "wait returns", "print the next prompt", "g"),
        "The gap between fork and exec lets the child rewire files before the new program starts", "p"),

        /* ---- 3. Threads ---- */
        "processes-vs-threads": diagram("Threads Share the Heap, but Each Keeps Its Own Stack", 286, () => {
            const proc = (x, pid) =>
                card(x, 54, 140, 30, "code", "b") + card(x, 90, 140, 30, "heap", "b") + card(x, 126, 140, 30, "stack", "b") +
                mid(x + 70, 174, `pid ${pid}`);
            return panel(20, 14, 330, 206, "TWO PROCESSES: NOTHING SHARED", "b") +
                proc(36, 4021) + proc(194, 4092) + seg(185, 50, 185, 180, "r", "4 4") +
                mid(185, 204, "to share data: copy through the kernel", "r") +
                panel(370, 14, 330, 206, "ONE PROCESS, TWO THREADS", "g") +
                card(386, 54, 298, 30, "code: shared", "g") + card(386, 90, 298, 30, "heap: shared", "g") +
                card(386, 126, 143, 30, "T1 stack: private", "a", 11) + card(541, 126, 143, 30, "T2 stack: private", "a", 11) +
                mid(535, 174, "pid 4021") + mid(535, 204, "to share data: pass a pointer", "g");
        }, "Threads: sharing costs one pointer, but they fail together. Processes: copies, but fail alone", "a"),

        "threads-help-when-work-overlaps": diagram("Four 1-Second Tasks: Threads Cut the Wait Only When Work Can Overlap", 300, () => {
            const X = (t) => 236 + t * 96;
            const seqRow = (y, k) => [0, 1, 2, 3].map((i) => card(X(i), y, 92, 36, `task ${i + 1}`, k, 11)).join("");
            const overlapRow = (y, why) => [0, 1, 2, 3].map((i) => box(X(0), y + i * 9.5, 92, 7.5, "g", 3, 1.2)).join("") + note(X(1) + 12, y + 22, why, "g");
            const label = (y, name, sub) => note(22, y + 16, name, "w", "start", 11.5) + note(22, y + 31, sub, "", "start", 9.4);
            return [0, 1, 2, 3, 4].map((t) => mid(X(t) - (t ? 2 : 0), 24, `${t} s`, "", 9.4)).join("") +
                label(34, "1 thread", "one task after another") + seqRow(34, "b") + pill(634, 36, 68, 32, "4 s", "s") +
                label(84, "4 threads, 4 cores", "CPU-bound work") + overlapRow(84, "all four run at the same time") + pill(634, 86, 68, 32, "1 s", "g") +
                label(134, "4 threads, 1 core", "each task waits on I/O") + overlapRow(134, "the four waits overlap") + pill(634, 136, 68, 32, "about 1 s", "g", 10) +
                label(184, "4 threads, a chain", "each needs the last result") + seqRow(184, "r") + pill(634, 186, 68, 32, "still 4 s", "r", 10);
        }, "Threads shrink the constant factor, not the complexity class: fix a slow algorithm first", "a"),

        /* ---- 4. CPU scheduling ---- */
        "fcfs-vs-sjf-gantt": diagram("Same Three Jobs: FCFS Waits 6 on Average, SJF Waits 2", 298, () => {
            const X = (t) => 150 + t * 40;
            const row = (y, name, rule, order, avg, k, why) => {
                let t = 0;
                let s = note(22, y + 18, name, "w", "start", 12) + note(22, y + 33, rule, "", "start", 9.4) + mid(X(0), y - 8, "0", "", 9.4);
                order.forEach(([id, burst]) => {
                    s += card(X(t), y, burst * 40 - 4, 36, burst === 8 ? `${id}: needs 8` : `${id}: 2`, burst === 8 ? "a" : "b", 11) +
                        mid(X(t) + burst * 20 - 2, y + 52, `${id} waits ${t}`, burst === 8 ? "a" : "b", 9.8);
                    t += burst;
                    s += mid(X(t) - 2, y - 8, t, "", 9.4);
                });
                return s + pill(640, y + 2, 62, 32, `avg ${avg}`, k) + mid(388, y + 72, why, k);
            };
            return row(54, "FCFS", "arrival order", [["A", 8], ["B", 2], ["C", 2]], 6, "r", "long job first: (0 + 8 + 10) / 3 = 6") +
                row(158, "SJF", "shortest first", [["B", 2], ["C", 2], ["A", 8]], 2, "g", "short jobs first: (0 + 2 + 4) / 3 = 2");
        }, "A long job at the front makes every short job queue behind it: the convoy effect", "a"),

        "round-robin-quantum": diagram("Round Robin, Quantum 2: Every Job Gets Its First Turn Within 4 Ticks", 290, () => {
            const X = (t) => 150 + t * 36;
            const run = (y, from, to, label, k) => card(X(from), y, (to - from) * 36 - 4, 34, label, k, 11);
            const name = (y, id, need) => note(22, y + 15, `${id}: needs ${need}`, "w", "start", 11.5);
            return [0, 2, 4, 6, 8, 10, 12].map((t) => mid(X(t) - (t ? 2 : 0), 24, t, "", 9.4)).join("") +
                mid(651, 24, "first turn", "g", 9.8) +
                [2, 4, 6].map((t) => seg(X(t) - 2, 30, X(t) - 2, 176, "p", "3 4", 1.2) + mid(X(t) - 2, 190, "switch", "p", 9.6)).join("") +
                name(34, "A", 8) + note(22, 63, "waits 4 in total", "a", "start", 9.4) +
                run(34, 0, 2, "runs 2", "a") + run(34, 2, 6, "back of the queue", "s") + run(34, 6, 12, "runs its last 6 alone", "a") +
                name(82, "B", 2) + note(22, 111, "waits 2", "b", "start", 9.4) +
                run(82, 0, 2, "waits", "s") + run(82, 2, 4, "runs 2", "b") + note(X(4) + 8, 103, "done at 4", "g") +
                name(130, "C", 2) + note(22, 159, "waits 4", "b", "start", 9.4) +
                run(130, 0, 4, "waits", "s") + run(130, 4, 6, "runs 2", "b") + note(X(6) + 8, 151, "done at 6", "g") +
                pill(608, 36, 86, 30, "t = 0", "g") + pill(608, 84, 86, 30, "t = 2", "g") + pill(608, 132, 86, 30, "t = 4", "g") +
                mid(360, 216, "average wait (4 + 2 + 4) / 3 = 3.3: between SJF's 2 and FCFS's 6. Under FCFS, C first ran at t = 10", "", 9.8);
        }, "Quantum too large: you are back to FCFS. Too small: all switching and no work", "p"),

        /* ---- 5. The address space ---- */
        "address-space-layout": diagram("One Address Space: the Stack Grows Down, the Heap Grows Up", 330, () => {
            const rows = [
                [28, "kernel (not yours)", "s", "same in every process", ""],
                [32, "stack", "a", "locals, return addresses", ""],
                [42, "(unmapped gap)", "s", "touch it: SIGSEGV", "r"],
                [32, "heap", "b", "malloc / new", ""],
                [24, ".bss", "b", "zeroed globals", ""],
                [24, ".data", "b", "initialised globals", ""],
                [24, ".text", "p", "your code: read-only", ""],
                [24, "page 0: unmapped", "r", "so *NULL faults", "r"],
            ];
            let y = 14;
            let s = "";
            rows.forEach(([h, label, k, why, wk], i) => {
                s += (i === 2
                    ? `<rect x="220" y="${y}" width="280" height="${h}" rx="7" fill="${C.bg}" stroke="${P.s[0]}" stroke-width="1.4" stroke-dasharray="5 4"/>` + txt(360, y + h / 2 + 4, label, C.muted, 11)
                    : card(220, y, 280, h, label, k, 11.5)) + note(514, y + h / 2 + 4, why, wk);
                if (i === 2) s += arr(262, y + 5, 262, y + 24, "a") + note(272, y + 18, "down", "a", "start", 9.4) + arr(458, y + h - 5, 458, y + h - 24, "b") + note(448, y + h - 10, "up", "b", "end", 9.4);
                y += h + 4;
            });
            return s + note(206, 32, "high addresses", "", "end") + note(206, 234, "0x400000", "p", "end") + note(206, 262, "0x0", "r", "end") + note(206, 276, "low addresses", "", "end", 9.4);
        }, "Two processes can both use address 0x400000 and still see different bytes", "b"),

        "contiguous-holes-vs-pages": diagram("8 MB Is Free, Yet a 5 MB Slab Does Not Fit; Five Pages Do", 276, () => {
            const X = (u) => 166 + u * 33;
            const slab = (from, n, label, k) => card(X(from), 42, n * 33 - 4, 36, label, k, 11);
            const frames = ["A", "A", "A", "D", "D", "D", "B", "B", "B", "D", "D", "C", "C", "free", "free", "free"];
            return note(X(0), 30, "ONE SLAB PER PROCESS: each needs one unbroken block of RAM", "b", "start", 10) +
                slab(0, 3, "A: 3 MB", "b") + slab(3, 3, "free 3", "s") + slab(6, 3, "B: 3 MB", "b") + slab(9, 2, "free 2", "s") + slab(11, 2, "C: 2", "b") + slab(13, 3, "free 3", "s") +
                note(X(0), 98, "free: 3 + 2 + 3 = 8 MB, but the biggest hole is 3 MB: D fails", "r") +
                card2(18, 100, 122, 46, "D needs 5 MB", "a new process", "a") +
                arr(126, 96, 160, 66, "r") + arr(126, 150, 160, 180, "g") +
                note(X(0), 150, "FIXED-SIZE PAGES: any free frame will do (drawn as 1 MB each)", "g", "start", 10) +
                frames.map((v, i) => card(X(i), 162, 29, 36, v, v === "D" ? "g" : v === "free" ? "s" : "b", v === "free" ? 9.2 : 11.5)).join("") +
                note(X(0), 218, "D's 5 pages land in scattered frames: 3 here, 2 there. D fits", "g");
        }, "External fragmentation: enough free memory in total, but no single hole is big enough", "a"),

        /* ---- 6. Virtual memory and paging ---- */
        "vaddr-to-paddr-path": diagram("Only the Page Number Is Translated: 0x3ABC Becomes 0x9ABC", 308, () => {
            const rows = ["[0] frame 0x011", "[1] frame 0x2f4", "[2] not valid", "[3] frame 0x009", "[4] frame 0x0c2"];
            return mid(425, 24, "page table of this process") +
                rows.map((r, i) => card(350, 34 + i * 34, 150, 28, r, i === 3 ? "a" : i === 2 ? "s" : "b", 11)).join("") +
                note(510, 120, "touch it: page fault", "r", "start", 9.8) +
                card2(20, 167, 118, 46, "0x3ABC", "virtual address", "a") +
                arr(138, 180, 176, 158, "a") + arr(138, 200, 176, 222, "s") +
                card2(180, 129, 120, 42, "page 3", "0x3ABC >> 12", "p") +
                card2(180, 209, 120, 42, "0xABC", "offset: low 12 bits", "s") +
                arr(300, 150, 346, 150, "a") + arr(500, 150, 546, 150, "a") +
                card2(550, 129, 140, 42, "frame 0x009", "entry [3], valid = 1", "g") +
                arr(300, 230, 546, 230, "s") + mid(425, 222, "copied unchanged") +
                arr(620, 171, 620, 205, "g") +
                card2(550, 209, 140, 42, "0x9ABC", "physical address", "g");
        }, "A page is 4096 = 2^12 bytes: the low 12 bits pass through, only the top bits are looked up", "p"),

        "page-fault-outcomes": diagram("One Trap, Four Verdicts: What a Page Fault Can Mean", 282, () => {
            const rows = [
                ["first touch after malloc", "b", "hand out a zeroed frame", "p", "resume", "g"],
                ["page is still on disk", "b", "read it in (~100 µs)", "p", "resume", "g"],
                ["write to a shared page", "b", "copy 4 KB (copy-on-write)", "p", "resume", "g"],
                ["no mapping at all", "s", "nothing to load", "s", "SIGSEGV", "r"],
            ];
            return card2(18, 98, 120, 50, "page fault", "valid = 0: trap", "a") +
                mid(278, 20, "why did it fault?") + mid(494, 20, "what the kernel does") +
                rows.map(([cause, ck, action, ak, result, rk], i) => {
                    const y = 28 + i * 50;
                    return arr(138, 123, 176, y + 20, i === 3 ? "s" : "a") +
                        card(180, y, 196, 40, cause, ck, 11) + arr(376, y + 20, 400, y + 20, ck === "s" ? "s" : "a") +
                        card(404, y, 180, 40, action, ak, 10.6) + arr(584, y + 20, 608, y + 20, rk) +
                        pill(612, y + 4, 90, 32, result, rk);
                }).join("");
        }, "Lazy allocation, demand paging, copy-on-write and swap all reuse the same page-fault hook", "g"),

        /* ---- 7. The memory hierarchy ---- */
        "memory-ladder": diagram("The Memory Ladder: Each Step Down Is Bigger but Far Slower", 300, () => {
            const rows = [
                ["CPU registers", "a few hundred bytes", "g", "under 1 ns", "scaled: 0.3 seconds"],
                ["L1 cache", "about 32 KB per core", "g", "about 1 ns", "scaled: 1 second"],
                ["L2 and L3 cache", "about 1 MB to 32 MB", "b", "about 4-20 ns", "scaled: 4-20 seconds"],
                ["main memory (RAM)", "about 16 GB", "a", "about 100 ns", "scaled: 1.5 minutes"],
                ["NVMe SSD", "about 1 TB", "r", "about 100 µs", "scaled: 1 day"],
            ];
            return note(22, 30, "small, fast", "g") + note(22, 46, "at the top", "", "start", 9.4) +
                rows.map(([name, size, k, lat, human], i) => {
                    const w = 170 + i * 70, y = 14 + i * 46;
                    return card2(290 - w / 2, y, w, 40, name, size, k) + note(535, y + 17, lat, k, "start", 11) + note(535, y + 32, human, "", "start", 9.4);
                }).join("");
        }, "Scaled so an L1 hit takes 1 second: RAM is 1.5 minutes away and the SSD a full day", "a"),

        "row-vs-column-traversal": diagram("Row by Row Reads Neighbours; Column by Column Jumps Every Step", 272, () => {
            const grid = (x, order, hot) => {
                let s = "";
                for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
                    const n = order(r, c);
                    s += card(x + c * 36, 54 + r * 34, 30, 28, n, hot(r, c) ? "a" : "b", 11);
                }
                return s;
            };
            return panel(20, 14, 330, 202, "ROW BY ROW: grid[r][c], r outside", "g") +
                grid(44, (r, c) => r * 4 + c + 1, (r) => r === 0) +
                note(200, 72, "a row sits together", "w") + note(200, 87, "in memory", "w") +
                note(200, 122, "1 miss, then 3 hits", "g") +
                note(200, 160, "total: 4 misses") + note(200, 175, "in 16 reads") +
                mid(185, 205, "the numbers show the visit order", "", 9.4) +
                panel(370, 14, 330, 202, "COLUMN BY COLUMN: c outside", "r") +
                grid(394, (r, c) => c * 4 + r + 1, (r, c) => c === 0) +
                note(550, 72, "every step lands", "w") + note(550, 87, "in another row", "w") +
                note(550, 122, "miss, miss, miss...", "r") +
                note(550, 160, "total: up to 16") + note(550, 175, "misses in 16 reads") +
                mid(535, 205, "same cells, different order", "", 9.4);
        }, "Same 16 reads, same Big-O: the order you touch memory decides how often the cache misses", "a"),

        /* ---- 8. Synchronisation ---- */
        "lost-update-lanes": diagram("Two Threads Run counter++ and One Update Is Lost", 292, () => {
            /* [thread A step, colour, counter value, colour, thread B step, colour] */
            const rows = [
                ["load: reads 0", "a", "0", "s", "", ""],
                ["add 1: holds 1", "p", "0", "s", "", ""],
                ["", "", "0", "s", "load: reads stale 0", "r"],
                ["", "", "0", "s", "add 1: holds 1", "p"],
                ["store 1", "a", "1", "b", "", ""],
                ["", "", "1", "r", "store 1: overwrites", "r"],
            ];
            /* opaque backing, so the lane lines do not show through the labels */
            const solid = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="24" rx="7" fill="${C.bg}"/>`;
            return seg(125, 44, 125, 236, "s", "3 5") + seg(360, 44, 360, 236, "s", "3 5") + seg(595, 44, 595, 236, "s", "3 5") +
                card(50, 14, 150, 30, "thread A", "b") + card(285, 14, 150, 30, "counter in memory", "p", 11) + card(520, 14, 150, 30, "thread B", "b") +
                rows.map(([a, ak, v, vk, b, bk], i) => {
                    const y = 58 + i * 30, cy = y + 12;
                    const store = (a + b).startsWith("store");
                    return note(18, y + 16, `t${i + 1}`, "", "start", 9.8) +
                        (a ? solid(50, y, 150) + pill(50, y, 150, 24, a, ak) + (store ? arr(200, cy, 316, cy, ak) : ak === "a" ? arr(320, cy, 204, cy, ak) : "") : "") +
                        solid(320, y, 80) + pill(320, y, 80, 24, v, vk, 11) +
                        (b ? solid(520, y, 150) + pill(520, y, 150, 24, b, bk) + (store ? arr(520, cy, 404, cy, bk) : bk === "r" ? arr(400, cy, 516, cy, bk) : "") : "");
                }).join("");
        }, "Final value 1, expected 2: counter++ is load, add, store, and a thread can stop in between", "r"),

        "sync-primitive-chooser": diagram("Pick the Primitive by the Question You Need Answered", 298, () => {
            const rows = [
                ["only one counter or flag?", "atomic: no kernel needed"],
                ["must sleep until something is true?", "condition variable"],
                ["up to N may enter at once?", "semaphore: counts to N"],
                ["many readers, few writers?", "RW lock: for long reads"],
            ];
            return rows.map(([q, ans], i) => {
                const y = 16 + i * 48;
                return card(40, y, 280, 30, q, "p", 11) + arr(320, y + 15, 416, y + 15, "g") + mid(368, y + 8, "yes", "g") +
                    card(420, y, 260, 30, ans, "g", 11) +
                    arr(180, y + 30, 180, y + 44, "s") + note(190, y + 42, "no", "", "start", 9.4);
            }).join("") + card(40, 208, 640, 32, "mutex: only one thread at a time (the default choice)", "g");
        }, "Uncontended mutex about 20 ns, contended about 2 µs: keep the locked section short", "a"),

        /* ---- 9. Deadlock ---- */
        "deadlock-four-conditions": diagram("Deadlock Needs All Four Conditions: Break Any One", 252, () => {
            const rows = [
                ["mutual exclusion", "cannot be shared", "make it shareable", "read-only or lock-free"],
                ["hold and wait", "holds one, wants more", "take all at once", "ask while holding none"],
                ["no preemption", "cannot be taken away", "back off", "tryLock with a timeout"],
                ["circular wait", "a cycle of waiters", "global lock order", "always A before B"],
            ];
            return note(20, 22, "all four must hold at the same time", "a") +
                rows.map(([cond, what, fix, how], i) => {
                    const x = 20 + i * 152;
                    return card2(x, 32, 136, 46, cond, what, "a") + (i < 3 ? txt(x + 144, 60, "+", P.a[0], 14) : "") +
                        arr(x + 68, 78, x + 68, 118, "g", "4 3") + card2(x, 122, 136, 46, fix, how, "g");
                }).join("") +
                arr(612, 55, 628, 55, "r") + card(632, 38, 70, 34, "deadlock", "r", 10.6) +
                note(20, 186, "break one of them and deadlock cannot happen", "g") + note(612, 186, "the usual fix", "g", "end");
        }, "Best prevention: one global lock order, so a cycle of waiters can never form", "g"),

        "lock-order-breaks-cycle": diagram("A Fixed Lock Order Turns the Cycle Into a Queue", 278, () => {
            const node = (x, y, label, k) => net({ n: [x, y, label, k] }, []);
            return panel(20, 14, 330, 208, "NO ORDER: A CYCLE", "r") +
                node(85, 88, "T1", "r") + card(225, 72, 90, 32, "lock_b", "r") + node(270, 168, "T2", "r") + card(40, 152, 90, 32, "lock_a", "r") +
                arr(103, 88, 221, 88, "r") + mid(162, 80, "wants", "r") +
                arr(270, 104, 270, 146, "r") + note(278, 129, "held by", "r") +
                arr(252, 168, 134, 168, "r") + mid(193, 160, "wants", "r") +
                arr(85, 152, 85, 110, "r") + note(93, 135, "held by", "r") +
                mid(185, 210, "each waits for the other, forever", "r") +
                panel(370, 14, 330, 208, "SAME ORDER: lock_a, THEN lock_b", "g") +
                node(435, 88, "T1", "g") + card(575, 72, 90, 32, "lock_b", "s") + node(620, 168, "T2", "a") + card(390, 152, 90, 32, "lock_a", "g") +
                arr(453, 88, 571, 88, "g") + mid(512, 80, "free: takes it", "g") +
                arr(602, 168, 484, 168, "a", "4 3") + mid(543, 160, "waits", "a") +
                arr(435, 152, 435, 110, "g") + note(443, 135, "held by", "g") +
                mid(535, 210, "T2 waits holding nothing: no cycle", "g");
        }, "Everyone locks in the same order, so nobody waits while holding a lock someone ahead needs", "g"),

        /* ---- 10. Talking between processes ---- */
        "pipe-vs-shared-memory": diagram("A Pipe Copies the Data Twice; Shared Memory Copies It Zero Times", 278, () =>
            panel(20, 14, 180, 208, "PROCESS A (writer)", "b") + panel(520, 14, 180, 208, "PROCESS B (reader)", "b") +
            panel(240, 14, 240, 100, "KERNEL", "p") +
            card2(36, 54, 148, 46, 'write(w, "ping")', "from A's buffer", "a") +
            card2(270, 54, 180, 46, "pipe buffer", "64 KB, keeps the order", "p") +
            card2(536, 54, 148, 46, "read(r, 64)", "into B's buffer", "a") +
            arr(184, 77, 266, 77, "a") + mid(220, 69, "copy 1", "a", 9.8) +
            arr(450, 77, 532, 77, "a") + mid(500, 69, "copy 2", "a", 9.8) +
            card2(36, 152, 148, 46, "shared mapping", "writes ping in place", "g") +
            card2(280, 152, 160, 46, "one physical page", "mapped into both", "g") +
            card2(536, 152, 148, 46, "shared mapping", "sees ping at once", "g") +
            arr(184, 175, 276, 175, "g") + arr(536, 175, 444, 175, "g") +
            mid(360, 134, "shared memory: 0 copies", "g") + mid(360, 214, "no ordering: you add the lock", "r"),
        "Pay for copies and get ordering for free, or take the speed and own the locking yourself", "a"),

        "pipe-eof-needs-all-writers-closed": diagram("read() Returns EOF Only When No Process Holds the Write End Open", 300, () => {
            const rows = [
                ["1  after fork()", "both inherited w", "open", "b", "open", "b", "2", "b", "wc has not started", "s"],
                ["2  child: close(w)", "then exec wc -l", "open", "b", "closed", "a", "1", "a", "read() blocks: pipe empty", "s"],
                ["3  parent: write", "2 lines, 4 bytes", "open", "b", "closed", "s", "1", "b", "read() returns 4 bytes", "a"],
                ["4  parent: close(w)", "nothing more to send", "closed", "a", "closed", "s", "0", "g", "read() returns 0: EOF", "g"],
            ];
            return mid(238, 24, "parent's w") + mid(346, 24, "child's copy") + mid(450, 24, "write ends open") + mid(606, 24, "wc -l in the child") +
                rows.map(([step, sub, pw, pk, cw, ck, n, nk, rd, rk], i) => {
                    const y = 34 + i * 44;
                    return note(18, y + 15, step, "w", "start", 11) + note(36, y + 29, sub, "", "start", 9.4) +
                        card(190, y, 96, 34, pw, pk, 11) + card(298, y, 96, 34, cw, ck, 11) + pill(416, y + 2, 68, 30, n, nk, 12) +
                        arr(484, y + 17, 506, y + 17, rk === "s" ? "s" : rk) + card(510, y, 192, 34, rd, rk, 10.6);
                }).join("") +
                mid(360, 228, "skip step 4: the count stays at 1, wc -l never sees EOF, and the pipeline hangs", "r");
        }, "After fork(), close every pipe end you do not use, or the reader waits for EOF forever", "a"),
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
