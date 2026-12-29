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

        "page-fault-four-verdicts": diagram("One Trap, Four Verdicts: What a Page Fault Can Mean", 282, () => {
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
                ["main memory (RAM)", "about 16 GB", "a", "about 100 ns", "scaled: about 2 minutes"],
                ["NVMe SSD", "about 1 TB", "r", "about 100 µs", "scaled: 1 day"],
            ];
            return note(22, 30, "small, fast", "g") + note(22, 46, "at the top", "", "start", 9.4) +
                rows.map(([name, size, k, lat, human], i) => {
                    const w = 170 + i * 70, y = 14 + i * 46;
                    return card2(290 - w / 2, y, w, 40, name, size, k) + note(535, y + 17, lat, k, "start", 11) + note(535, y + 32, human, "", "start", 9.4);
                }).join("");
        }, "Scaled so an L1 hit takes 1 second: RAM is about 2 minutes away and the SSD a full day", "a"),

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

        /* ---- 11. Files ---- */
        "fd-dup-vs-second-open": diagram("Three Levels: Descriptor, Open File Entry, Inode", 312, () =>
            panel(20, 14, 180, 238, "your process", "b") + panel(270, 14, 200, 238, "kernel: open files", "p") + panel(540, 14, 160, 238, "file system", "g") +
            card(44, 62, 132, 34, 'fd 3 = open()', "a", 10.6) +
            card(44, 120, 132, 34, "fd 4 = dup(3)", "a", 10.6) +
            card(44, 196, 132, 34, "fd 5 = open()", "b", 10.6) +
            card2(290, 82, 160, 52, "entry A", "offset 100 (shared)", "a") +
            card2(290, 188, 160, 52, "entry B", "offset 0 (its own)", "b") +
            card2(558, 104, 124, 74, "inode 8421", "size, blocks", "g") +
            arr(176, 79, 286, 100, "a") + arr(176, 137, 286, 116, "a") + arr(176, 213, 286, 213, "b") +
            arr(450, 108, 554, 130, "a") + arr(450, 214, 554, 160, "b"),
        "dup shares one offset; a second open() gets its own offset on the same inode", "a"),

        /* ---- 12. I/O and interrupts ---- */
        "interrupt-dma-read-lanes": diagram("A Disk Read Without Waiting: DMA Copies, Then Interrupts", 352, () =>
            mid(110, 24, "process A", "a") + mid(300, 24, "kernel", "p") + mid(490, 24, "disk + DMA", "b") + mid(645, 24, "process B", "g") +
            [110, 300, 490, 645].map((x) => seg(x, 34, x, 286, "s", "3 5")).join("") +
            /* opaque backing so the lifelines do not show through the cards */
            [[45, 44, 130, 32], [240, 44, 120, 32], [430, 44, 120, 32], [45, 98, 130, 32], [585, 98, 120, 32], [420, 132, 140, 46], [240, 190, 120, 46], [45, 240, 130, 42]].map(([x, y, w, h]) => box(x, y, w, h, "s")).join("") +
            card(45, 44, 130, 32, "read(fd, buf)", "a", 10.6) + arr(175, 60, 236, 60, "a") +
            card(240, 44, 120, 32, "start I/O", "p") + arr(360, 60, 426, 60, "p") +
            card(430, 44, 120, 32, "fetch block", "b") +
            card(45, 98, 130, 32, "asleep", "s") +
            card(585, 98, 120, 32, "B runs", "g") +
            card2(420, 132, 140, 46, "DMA to buf", "CPU not involved", "b") +
            arr(426, 205, 364, 205, "a") + mid(395, 196, "IRQ", "a") +
            card2(240, 190, 120, 46, "handler", "A is ready", "p") +
            arr(236, 256, 179, 256, "g") + mid(207, 248, "wake", "g") +
            card2(45, 240, 130, 42, "read returns", "data is in buf", "g") +
            mid(395, 110, "slow: CPU is free"),
        "The CPU only starts the job and handles the finish; it never polls while the disk works", "p"),

        /* ---- 15. Traps ---- */
        "three-ways-into-kernel": diagram("Three Events, One Guarded Entry Into the Kernel", 330, () =>
            mid(105, 24, "user mode", "b") +
            card2(20, 40, 170, 50, "system call", "program asks", "b") +
            card2(20, 112, 170, 50, "page fault", "an instruction failed", "b") +
            card2(20, 184, 170, 50, "timer interrupt", "hardware, any time", "b") +
            panel(260, 30, 220, 210, "the CPU does, in order", "a") +
            ["1. save pc + flags", "2. mode bit = kernel", "3. use kernel stack", "4. jump to handler"].map((s, i) => card(276, 72 + i * 40, 188, 30, s, "a", 10.6)).join("") +
            arr(190, 65, 256, 100, "a") + arr(190, 137, 256, 137, "a") + arr(190, 209, 256, 174, "a") +
            card2(540, 70, 160, 60, "kernel handler", "address set at boot", "p") +
            card2(540, 176, 160, 50, "iret / sysret", "back to user mode", "g") +
            arr(480, 100, 536, 100, "p") + arr(620, 130, 620, 172, "g") +
            note(360, 262, "the program picks when to enter, never where", "r", "middle"),
        "All three use the same machinery; only the cause differs", "a"),

        /* ---- 16. Syscall cost ---- */
        "syscall-batching-crossings": diagram("Writing 10,000 Bytes: 1,000 Syscalls or Just 3", 320, () =>
            panel(20, 14, 330, 242, "unbuffered: write 10 bytes", "r") + panel(370, 14, 330, 242, "buffered: 4096-byte buffer", "g") +
            [0, 1, 2].map((i) => card(40, 58 + i * 38, 100, 28, `10 bytes`, "b", 10.6) + arr(140, 72 + i * 38, 226, 72 + i * 38, "r") + card(230, 58 + i * 38, 100, 28, "syscall", "r", 10.6)).join("") +
            mid(185, 188, "... 997 more", "") +
            mid(185, 214, "1,000 crossings", "r", 12) + mid(185, 236, "x about 100 ns = 100 µs", "", 10.6) +
            [["4096 B", 0], ["4096 B", 1], ["1808 B", 2]].map(([s, i]) => card(390, 58 + i * 38, 100, 28, s, "b", 10.6) + arr(490, 72 + i * 38, 576, 72 + i * 38, "g") + card(580, 58 + i * 38, 100, 28, "syscall", "g", 10.6)).join("") +
            mid(535, 188, "filled in user space first", "") +
            mid(535, 214, "3 crossings", "g", 12) + mid(535, 236, "x about 100 ns = 0.3 µs", "", 10.6),
        "Crossing cost only (copying comes on top): collect small writes, then cross once", "a"),

        /* ---- 17. Kernel architectures ---- */
        "monolithic-vs-microkernel": diagram("A Driver Bug: Whole Machine Down, or One Restart", 330, () =>
            panel(20, 14, 330, 254, "monolithic (Linux)", "b") + panel(370, 14, 330, 254, "microkernel (QNX, seL4)", "p") +
            card(40, 56, 290, 32, "app", "b") + card(390, 56, 90, 32, "app", "b") +
            box(40, 112, 290, 108, "a") + note(52, 130, "one kernel address space", "a") +
            card(52, 140, 126, 30, "scheduler", "a") + card(192, 140, 126, 30, "file system", "a") +
            card(52, 180, 126, 30, "network", "a") + card(192, 180, 126, 30, "driver: bug", "r") +
            arr(185, 88, 185, 108, "b") + mid(185, 242, "kernel panic: everything stops", "r") +
            card(494, 56, 90, 32, "fs server", "g") + card(598, 56, 82, 32, "driver: bug", "r", 10) +
            box(390, 140, 290, 70, "a") + mid(535, 164, "small kernel", "a", 11.5) + mid(535, 188, "IPC, scheduling, address spaces", "", 10) +
            arr(435, 88, 435, 136, "p") + arr(539, 136, 539, 92, "p") + mid(486, 116, "messages", "p") +
            mid(535, 242, "restart the driver, rest keeps running", "g"),
        "Monolithic is fast (plain calls); microkernel isolates faults but pays for messages", "b"),

        /* ---- 18. Boot ---- */
        "boot-relay-chain": diagram("Booting Is a Relay: Each Stage Loads a Bigger One", 276, () => {
            const st = [["firmware", "in ROM/flash", "UEFI"], ["boot loader", "on FAT part.", "GRUB"], ["kernel", "+ initramfs", "vmlinuz"], ["PID 1", "on root fs", "systemd"]];
            return st.map(([a, b, c], i) => {
                const x = 30 + i * 175, y = 144 - i * 34;
                return box(x, y, 130, 62 + i * 34, i === 3 ? "g" : "b", 9, 1.8) + txt(x + 65, y + 22, a, C.text, 11.6) +
                    mid(x + 65, y + 39, b) + mid(x + 65, y + 54, c, i === 3 ? "g" : "b") +
                    (i < 3 ? arr(x + 130, 176, x + 171, 176, "a") + mid(x + 152, 167, "loads", "a", 9.4) : "");
            }).join("") + note(30, 34, "power on: CPU starts at a fixed address", "a") + arr(70, 44, 70, 140, "a");
        }, "Each stage knows just enough to load the next, then gets out of the way", "a"),

        /* ---- 19. Processes ---- */
        "zombie-vs-orphan": diagram("Zombie or Orphan: Who Exited First?", 322, () =>
            panel(20, 14, 330, 246, "child exits first: zombie", "r") + panel(370, 14, 330, 246, "parent exits first: orphan", "g") +
            card2(95, 56, 180, 46, "parent 500 alive", "never calls wait()", "a") +
            card2(95, 150, 180, 46, "child 501 exited", "state Z, status kept", "r") +
            seg(185, 102, 185, 150, "s", "4 4") +
            mid(185, 220, "memory freed, table entry stays") + mid(185, 240, "kill -9 does nothing: already dead", "r") +
            card2(385, 56, 135, 46, "parent 500", "exited", "s") +
            card2(550, 56, 135, 46, "PID 1", "calls wait()", "g") +
            card2(468, 150, 135, 46, "child 501", "still running", "b") +
            arr(470, 102, 515, 146, "s", "4 4") + arr(560, 146, 610, 106, "g") + note(603, 134, "adopted", "g") +
            mid(535, 220, "when it exits, PID 1 reaps it") + mid(535, 240, "harmless", "g"),
        "A zombie is fixed in the parent: call wait, or ignore SIGCHLD", "a"),

        "exec-dynamic-linking": diagram("Running a Program: the Linker Goes First, main() Later", 318, () =>
            card2(20, 30, 130, 50, 'exec("app")', "read ELF header", "a") + arr(150, 55, 196, 55, "a") +
            card2(200, 30, 150, 50, "kernel maps", "app + ld-linux.so", "p") + arr(350, 55, 396, 55, "a") +
            card2(400, 30, 140, 50, "ld-linux.so", "runs first", "a") + arr(540, 55, 576, 55, "a") +
            card2(580, 30, 120, 50, "map libc.so", "find libs", "b") +
            arr(640, 80, 640, 116, "a") +
            card2(540, 120, 160, 50, "relocate", "fill GOT addresses", "p") + arr(540, 145, 446, 145, "a") +
            card2(300, 120, 142, 50, "entry point", "C runtime setup", "a") + arr(300, 145, 204, 145, "g") +
            card2(70, 120, 130, 50, "main()", "your code", "g") +
            note(20, 204, "printf call:") + card(120, 190, 90, 30, "app code", "b", 10.6) + arr(210, 205, 256, 205, "b") +
            card(260, 190, 90, 30, "PLT stub", "p", 10.6) + arr(350, 205, 396, 205, "b") +
            card(400, 190, 90, 30, "GOT entry", "p", 10.6) + arr(490, 205, 536, 205, "g") +
            card(540, 190, 160, 30, "printf in libc.so", "g", 10.6) +
            mid(360, 248, "libc code is read-only: one copy in RAM serves every process"),
        "exec maps files, it does not copy them; pages load when first touched", "b"),

        /* ---- 20. Context switch ---- */
        "context-switch-hidden-cost": diagram("A Switch Costs More Than the Save and Load", 296, () =>
            note(20, 26, "one CPU core, time →") +
            card(20, 40, 150, 44, "A runs (warm)", "g", 10.6) + card(174, 40, 116, 44, "save A, load B", "p", 10.6) +
            card(294, 40, 224, 44, "B runs, cache misses", "r", 10.6) + card(522, 40, 178, 44, "B warm again", "g", 10.6) +
            mid(232, 102, "direct: 1-5 µs", "p") + mid(406, 102, "indirect: often larger", "r") +
            panel(20, 118, 330, 118, "direct work", "p") +
            note(36, 166, "trap saves pc, flags, stack pointer", "w") + note(36, 188, "kernel saves registers, SIMD state", "w") + note(36, 210, "cr3 = page table of B", "w") +
            panel(370, 118, 330, 118, "hidden cost", "r") +
            note(386, 166, "L1 and L2 hold the data of A", "w") + note(386, 188, "TLB entries of A do not help B", "w") + note(386, 210, "B stalls while they refill", "w"),
        "Profilers do not label the refill as switching: too many runnable threads hurt twice", "a"),

        /* ---- 21. Thread models ---- */
        "thread-mapping-models": diagram("How User Threads Map Onto Kernel Threads", 316, () => {
            const model = (x, title, k, us, ks, links, l1, l2) =>
                panel(x, 14, 220, 236, title, k) + note(x + 12, 58, "user thread") + note(x + 12, 124, "kernel") +
                us.map((u, i) => card(x + u, 68, 40, 30, `U${i + 1}`, "b", 10.6)).join("") +
                ks.map((u, i) => card(x + u, 140, 40, 30, `K${i + 1}`, "p", 10.6)).join("") +
                links.map(([a, b]) => seg(x + us[a] + 20, 98, x + ks[b] + 20, 140, "a")).join("") +
                mid(x + 110, 208, l1, "w") + mid(x + 110, 230, l2, k);
            return model(20, "many-to-one", "r", [36, 90, 144], [90], [[0, 0], [1, 0], [2, 0]], "cheap switches", "one block stops all") +
                model(250, "one-to-one", "g", [36, 90, 144], [36, 90, 144], [[0, 0], [1, 1], [2, 2]], "Linux, Windows, macOS", "memory per thread") +
                model(480, "many-to-many", "a", [18, 66, 114, 162], [60, 120], [[0, 0], [1, 0], [2, 1], [3, 1]], "goroutines, virtual", "needs a runtime");
        }, "Runtimes build many-to-many on top of the kernel's one-to-one threads", "b"),

        /* ---- 22. Scheduling ---- */
        "cpu-bound-vs-io-bound": diagram("The I/O-Bound Job Gives the CPU Back Almost at Once", 262, () =>
            note(20, 52, "CPU-bound", "b") + card(120, 34, 500, 30, "computing the whole quantum", "b", 10.6) + note(628, 53, "preempted", "r") +
            note(20, 112, "I/O-bound", "a") +
            [0, 1, 2, 3].map((i) => {
                const x = 120 + i * 145;
                return card(x, 94, 36, 30, "run", "a", 10) + card(x + 40, 94, 101, 30, "wait on disk", "s", 10);
            }).join("") +
            arr(138, 164, 138, 130, "g") + note(152, 160, "give this one priority: short burst, then it blocks", "g") +
            note(152, 180, "while it waits, the disk works and the CPU runs others"),
        "Favouring short bursts is nearly free and keeps the devices busy", "a"),

        "priority-inversion-lanes": diagram("Priority Inversion: Medium Work Delays the High Thread", 312, () =>
            note(20, 62, "H (high)", "r") + note(20, 122, "M (medium)", "a") + note(20, 182, "L (low)", "b") +
            mid(160, 24, "1. L locks") + mid(300, 24, "2. H wants lock") + mid(440, 24, "3. M wakes") + mid(610, 24, "4. later") +
            [230, 370, 510].map((x) => seg(x, 32, x, 206, "s", "3 5")).join("") +
            card(234, 44, 132, 30, "blocked on lock", "s", 10.4) + card(374, 44, 132, 30, "still blocked", "s", 10.4) + card(514, 44, 186, 30, "runs only after L", "g", 10.4) +
            card(374, 104, 132, 30, "M runs long", "a", 10.4) +
            card(96, 164, 130, 30, "holds lock", "b", 10.4) + card(234, 164, 132, 30, "runs, holds lock", "b", 10.4) + card(374, 164, 132, 30, "preempted", "s", 10.4) + card(514, 164, 186, 30, "finishes, unlocks", "b", 10.4) +
            mid(360, 232, "H waits on M, which does not even use the lock", "r") +
            mid(360, 250, "fix: priority inheritance, L borrows H's priority until it unlocks", "g"),
        "A lock can turn priorities upside down: Mars Pathfinder, 1997", "r"),

        /* ---- 23. MLFQ ---- */
        "mlfq-demotion-levels": diagram("MLFQ Learns: the CPU Hog Sinks, the Short Job Stays Up", 328, () =>
            [["Q0  high", "quantum 2 ms", "a"], ["Q1", "quantum 4 ms", "b"], ["Q2  low", "quantum 8 ms", "s"]].map(([n, q, k], i) =>
                box(20, 20 + i * 78, 540, 62, k, 10) + note(36, 46 + i * 78, n, k) + note(36, 64 + i * 78, q)).join("") +
            card2(160, 28, 150, 46, "job A enters", "uses all 2 ms", "p") +
            card2(360, 28, 180, 46, "job B: 1 ms, blocks", "stays in Q0", "g") +
            card2(160, 106, 150, 46, "A again", "uses all 4 ms", "p") +
            card2(160, 184, 150, 46, "A: CPU-bound", "runs 8 ms turns", "p") +
            arr(235, 74, 235, 102, "r") + note(245, 93, "demoted", "r") +
            arr(235, 152, 235, 180, "r") + note(245, 171, "demoted", "r") +
            seg(560, 207, 610, 207, "g", "5 4") + seg(610, 207, 610, 51, "g", "5 4") + arr(610, 51, 564, 51, "g", "5 4") +
            mid(650, 128, "boost:", "g") + mid(650, 144, "all back", "g") + mid(650, 160, "to Q0", "g"),
        "Full quantum: move down. Block early: stay. Periodic boost: nobody starves", "a"),

        /* ---- 24. Multiprocessor and NUMA ---- */
        "numa-two-sockets": diagram("A Task Moved to the Other Socket Finds Its Memory Far Away", 326, () => {
            const socket = (x, title, first) =>
                panel(x, 14, 320, 156, title, "b") +
                [0, 1, 2, 3].map((i) => card2(x + 14 + i * 74, 54, 68, 46, `core${first + i}`, "L1+L2", first + i === 0 ? "g" : first + i === 4 ? "r" : "b")).join("") +
                card(x + 14, 112, 290, 34, "shared L3", "p", 11);
            return socket(20, "socket 0", 0) + socket(380, "socket 1", 4) +
                arr(180, 170, 180, 200, "g") + note(190, 189, "local, about 100 ns", "g") +
                card2(100, 204, 160, 46, "DRAM 0", "task's pages live here", "a") +
                card2(460, 204, 160, 46, "DRAM 1", "other node", "s") +
                arr(606, 170, 606, 200, "b") + seg(264, 227, 456, 227, "s") + mid(360, 219, "interconnect") +
                curve("M 420 170 C 390 204, 330 214, 266 214", "r", "5 4") + note(414, 189, "remote, about 150-200 ns", "r") +
                mid(360, 268, "same-L3 move: cold L1 and L2 only • cross-socket move: all caches cold AND memory remote", "w");
        }, "Linux balances eagerly inside a scheduling domain, reluctantly across sockets", "a"),

        /* ---- 25. Locks ---- */
        "futex-fast-and-slow-path": diagram("A Futex Enters the Kernel Only When the Lock Is Contended", 318, () =>
            box(20, 14, 680, 156, "b", 10) + note(34, 34, "USER SPACE", "b") +
            box(20, 188, 680, 70, "p", 10) + note(34, 208, "KERNEL", "p") +
            card2(30, 58, 150, 46, "A: lock()", "atomic: flag 0 to 1", "a") +
            arr(180, 81, 256, 81, "g") + mid(218, 73, "was 0", "g") +
            card2(260, 58, 170, 46, "A holds the lock", "no syscall, ~20 ns", "g") +
            card2(30, 116, 150, 46, "B: lock()", "atomic: reads 1", "a") +
            arr(180, 139, 256, 139, "r") + mid(218, 131, "was 1", "r") +
            card2(260, 116, 170, 46, "B spins briefly", "still held", "s") +
            card2(260, 200, 170, 46, "futex wait", "B sleeps, uses no CPU", "p") +
            arr(345, 162, 345, 196, "a") + note(355, 184, "syscall", "a") +
            card2(520, 58, 170, 46, "A: unlock()", "flag back to 0", "b") +
            arr(430, 81, 516, 81, "s") +
            card2(520, 200, 170, 46, "futex wake", "B runs and retries", "g") +
            arr(605, 104, 605, 196, "a") + note(596, 182, "a waiter exists", "a", "end") +
            arr(516, 223, 434, 223, "g"),
        "Uncontended lock and unlock stay in user space; only sleeping and waking cost a syscall", "g"),

        /* ---- 26. Condition variables ---- */
        "condvar-atomic-wait": diagram("wait() Unlocks and Sleeps in One Step, So No Signal Is Lost", 316, () => {
            const side = (x, title, k) => panel(x, 14, 335, 244, title, k) + mid(x + 88, 62, "consumer", "b") + mid(x + 247, 62, "producer", "a");
            return side(20, "unlock, then sleep (broken)", "r") + side(365, "cond.wait(lock)", "g") +
                card(32, 72, 152, 30, "sees queue empty", "b", 10.4) +
                card(32, 110, 152, 30, "unlock()", "b", 10.4) +
                card(191, 148, 152, 30, "add item, notify", "a", 10.4) + note(183, 196, "nobody is sleeping yet", "r", "end") +
                card(32, 204, 152, 30, "sleep() forever", "r", 10.4) +
                card(377, 72, 152, 30, "sees queue empty", "b", 10.4) +
                card(377, 110, 152, 42, "wait: unlock+sleep", "p", 10.4) +
                card(536, 160, 152, 30, "add item, notify", "a", 10.4) +
                card(377, 204, 152, 30, "wakes, relocks", "g", 10.4) +
                arr(536, 175, 462, 201, "g") + mid(532, 248, "then re-checks in a while loop", "g");
        }, "Always pair a condition variable with its mutex, and wait in a while loop", "a"),

        /* ---- 27. Classic problems ---- */
        "philosophers-fork-ordering": diagram("Lock Ordering Breaks the Philosophers' Circle of Waiting", 318, () => {
            const ring = (cx, colours) => {
                const pos = [0, 1, 2, 3, 4].map((i) => [cx + Math.round(86 * Math.sin(i * 2 * Math.PI / 5)), 144 - Math.round(72 * Math.cos(i * 2 * Math.PI / 5))]);
                return Object.fromEntries(pos.map(([x, y], i) => [`P${i}`, [x, y, `P${i}`, colours[i]]]));
            };
            return panel(20, 14, 335, 246, "everyone takes left first", "r") + panel(365, 14, 335, 246, "lower-numbered fork first", "g") +
                net(ring(187, ["r", "r", "r", "r", "r"]), [["P0", "P1", "r"], ["P1", "P2", "r"], ["P2", "P3", "r"], ["P3", "P4", "r"], ["P4", "P0", "r"]], true) +
                mid(187, 148, "full circle", "r") +
                mid(187, 248, "each holds one, waits for the next", "r") +
                net(ring(532, ["a", "a", "a", "g", "s"]), [["P0", "P1", "a"], ["P1", "P2", "a"], ["P2", "P3", "a"], ["P4", "P0", "s"]], true) +
                mid(532, 248, "P4 wants fork 0 first, so P3 eats", "g") +
                note(532, 218, "eats", "g", "middle") + note(470, 90, "holds none", "s", "end");
        }, "Arrow = waits for. No cycle means no deadlock: always lock in one global order", "g"),

        /* ---- 28. Deadlock ---- */
        "bankers-safe-vs-unsafe": diagram("Banker's Algorithm Grants Only if Everyone Can Still Finish", 330, () => {
            const chip = (x, y, s, k) => card(x, y, 128, 32, s, k, 10.6);
            return note(20, 30, "12 units in total") + note(176, 30, "P0 holds 5 of max 10 • P1 holds 2 of max 4 • P2 holds 2 of max 9", "b") +
                panel(20, 44, 680, 92, "now: free 3 = SAFE", "g") +
                chip(36, 88, "P1 needs 2", "g") + arr(164, 104, 200, 104, "g") + mid(182, 82, "free 5", "g") +
                chip(204, 88, "P0 needs 5", "g") + arr(332, 104, 368, 104, "g") + mid(350, 82, "free 10", "g") +
                chip(372, 88, "P2 needs 7", "g") + arr(500, 104, 536, 104, "g") + mid(518, 82, "free 12", "g") +
                chip(540, 88, "all finished", "g") +
                panel(20, 152, 680, 116, "P2 asks for 1 more: would leave free 2", "r") +
                chip(36, 196, "P1 needs 2", "g") + arr(164, 212, 200, 212, "g") + mid(182, 190, "free 4", "g") +
                chip(204, 196, "P0 needs 5", "r") + chip(372, 196, "P2 needs 6", "r") +
                mid(602, 217, "both stuck: UNSAFE", "r") +
                mid(360, 252, "so the request is refused and P2 waits, even though the unit is free right now", "w");
        }, "Safe = some finishing order exists. It needs every maximum declared in advance", "a"),

        /* ---- 29. Paging ---- */
        "pages-to-scattered-frames": diagram("Paging Lets One Continuous Address Space Live in Scattered Frames", 318, () => {
            const fy = (f) => 40 + f * 26;
            const map = [5, 2, 7, 0];
            const py = (p) => 74 + p * 36;
            return mid(120, 30, "process sees (16 KB)", "b") + mid(360, 30, "page table", "p") + mid(590, 30, "physical RAM", "g") +
                map.map((f, p) =>
                    card(60, py(p), 120, 30, `page ${p}`, "b", 10.8) +
                    card(300, py(p), 120, 30, `${p} -> frame ${f}`, "p", 10.8) +
                    arr(180, py(p) + 15, 296, py(p) + 15, "b") +
                    curve(`M 420 ${py(p) + 15} C 470 ${py(p) + 15}, 480 ${fy(f) + 11}, 526 ${fy(f) + 11}`, "a")).join("") +
                [0, 1, 2, 3, 4, 5, 6, 7].map((f) => {
                    const p = map.indexOf(f);
                    return card(530, fy(f), 130, 22, p < 0 ? `frame ${f}: other` : `frame ${f}: page ${p}`, p < 0 ? "s" : "g", 10);
                }).join("") +
                mid(240, 240, "each page and frame is 4 KB") + mid(240, 258, "any page fits any free frame", "w");
        }, "No external fragmentation: every hole is exactly one page; waste stays inside a last page", "g"),

        /* ---- 30. Page tables ---- */
        "four-level-page-walk": diagram("A Virtual Address Is Four Table Indexes Plus an Offset", 330, () => {
            const xs = [20, 158, 296, 434, 572];
            const idx = ["254", "72", "418", "359", "0xabc"];
            const bits = ["bits 47-39", "bits 38-30", "bits 29-21", "bits 20-12", "bits 11-0"];
            const names = [["PML4", "entry 254"], ["PDPT", "entry 72"], ["PD", "entry 418"], ["PT", "entry 359"], ["frame", "byte 0xabc"]];
            return note(20, 30, "virtual address 0x7f1234567abc (bits 63-48 only copy the sign)", "w") +
                xs.map((x, i) =>
                    card2(x, 44, 128, 46, idx[i], bits[i], i < 4 ? "p" : "b") +
                    arr(x + 64, 90, x + 64, 142, i < 4 ? "p" : "b", "4 4") +
                    card2(x, 146, 128, 50, names[i][0], names[i][1], i < 4 ? "a" : "g") +
                    (i < 4 ? arr(x + 128, 171, x + 134, 171, "a") : "")).join("") +
                note(20, 132, "cr3", "a") + mid(222, 214, "1 GB page can end") + mid(222, 228, "here (PDPT)") +
                mid(360, 214, "2 MB page can end") + mid(360, 228, "here (PD)") +
                mid(360, 254, "9 bits pick 1 of 512 entries; each table is 4 KB", "w") +
                mid(360, 271, "newer server CPUs add a 5th level: 57-bit addresses");
        }, "A tiny process needs 4 tables (16 KB), not 512 GB; a TLB miss costs 4 memory reads", "a"),

        /* ---- 31. Page faults ---- */
        "page-fault-outcomes": diagram("One Page Fault Trap, Five Different Repairs", 358, () => {
            const rows = [
                ["anonymous, never touched", "give a zeroed frame", "minor", "g"],
                ["file page, already cached", "point the PTE at it", "minor", "g"],
                ["file page, not cached", "read disk, block", "major", "a"],
                ["write to a COW page", "copy the page", "copy", "p"],
                ["swapped out", "read back from swap", "major", "a"],
            ];
            return card2(20, 20, 150, 46, "MMU traps", "address in cr2", "a") +
                arr(170, 43, 226, 43, "a") +
                card2(230, 20, 170, 46, "inside a VMA?", "O(log n) lookup", "p") +
                arr(400, 43, 516, 43, "r") + mid(458, 35, "no", "r") +
                card2(520, 20, 180, 46, "SIGSEGV", "illegal access", "r") +
                seg(315, 66, 315, 82, "g") + seg(315, 82, 34, 82, "g") + note(325, 78, "yes: which kind?", "g") +
                seg(34, 82, 34, 279, "g") +
                rows.map(([why, fix, tag, k], i) => {
                    const y = 92 + i * 42;
                    return arr(34, y + 19, 56, y + 19, "g") + card(60, y, 230, 34, why, "b", 10.8) +
                        arr(290, y + 17, 336, y + 17, k) + card(340, y, 210, 34, fix, k, 10.8) + note(562, y + 21, tag, k);
                }).join("") +
                mid(636, 176, "then fix PTE,", "w") + mid(636, 192, "flush TLB,", "w") + mid(636, 208, "run the same", "w") + mid(636, 224, "instruction", "w") + mid(636, 240, "again", "w");
        }, "The kernel repairs the mapping and lets the CPU retry: it never emulates the instruction", "b"),

        /* ---- 32. Page replacement ---- */
        "linux-active-inactive-lists": diagram("Linux Keeps a New Page on Probation Until Its Second Use", 318, () =>
            card2(20, 88, 120, 46, "new page", "first use", "a") +
            panel(176, 30, 222, 150, "inactive list", "b") +
            card2(192, 88, 190, 46, "on probation", "reclaim scans the tail", "b") +
            panel(496, 30, 204, 150, "active list", "g") +
            card2(510, 88, 176, 46, "working pages", "proven useful", "g") +
            arr(140, 111, 188, 111, "a") +
            arr(382, 100, 506, 100, "g") + mid(447, 90, "used again", "g") +
            arr(510, 126, 386, 126, "s", "5 4") + mid(447, 146, "ages out") +
            seg(287, 134, 287, 194, "r") + note(297, 166, "unused: evict", "r") +
            card2(40, 212, 240, 46, "clean file page: just drop", "still on disk: free", "g") +
            card2(350, 212, 260, 46, "anonymous page: write to swap", "costs a disk write", "r") +
            seg(160, 194, 480, 194, "r") + arr(160, 194, 160, 208, "r") + arr(480, 194, 480, 208, "r"),
        "File and anonymous pages have separate list pairs; swappiness balances between them", "a"),

        /* ---- 33. Thrashing ---- */
        "thrashing-throughput-cliff": diagram("One Process Too Many and Throughput Falls Off a Cliff", 320, () =>
            arr(60, 232, 60, 26, "s") + arr(60, 232, 690, 232, "s") +
            note(70, 34, "throughput") + note(690, 250, "number of processes running ->", "", "end") +
            `<path d="M 60 228 C 130 160, 190 74, 330 62" fill="none" stroke="#73c991" stroke-width="3"/>` +
            `<path d="M 330 62 C 420 56, 440 80, 470 130" fill="none" stroke="#e0af68" stroke-width="3"/>` +
            `<path d="M 470 130 C 500 194, 540 214, 672 218" fill="none" stroke="#f7768e" stroke-width="3"/>` +
            seg(420, 44, 420, 232, "a", "5 4") + mid(420, 36, "working sets no longer fit in RAM", "a") +
            mid(290, 150, "healthy: more work,", "g") + mid(290, 166, "more throughput", "g") +
            mid(600, 110, "thrashing:", "r") + mid(600, 126, "CPU near 0,", "r") + mid(600, 142, "disk 100% busy", "r") +
            mid(375, 265, "adding workers here makes it worse: the total working set grows", "w"),
        "Fix it by running fewer processes, shrinking each one, or adding memory", "a"),

        /* ---- 34. Allocators ---- */
        "free-heap-top-pinned": diagram("One Live Block at the Top Keeps Freed Memory in the Process", 322, () =>
            panel(20, 14, 440, 246, "heap: 100,000 small blocks of 1 kB", "b") +
            mid(120, 62, "after malloc") + mid(360, 62, "after free of 99,999") +
            card(50, 72, 140, 30, "block 100,000", "g", 10.6) +
            card(50, 108, 140, 112, "99,999 blocks", "b", 10.6) +
            card(290, 72, 140, 30, "still live", "a", 10.6) +
            card(290, 108, 140, 112, "free for reuse", "s", 10.6) +
            arr(194, 164, 286, 164, "s") +
            mid(120, 244, "RSS 100,892 kB", "w") + mid(360, 244, "RSS 100,892 kB", "r") +
            mid(240, 92, "top ->", "a") +
            panel(478, 14, 222, 246, "200 MB block: mmap", "p") +
            card2(499, 72, 180, 46, "malloc(200 MB)", "its own mapping", "p") +
            arr(589, 118, 589, 164, "g") + note(599, 145, "free()", "g") +
            card2(499, 168, 180, 46, "unmapped at once", "back to the kernel", "g") +
            mid(589, 244, "RSS 207,272 to 2,468 kB", "g"),
        "The heap shrinks only from its top: a high RSS after free() is not proof of a leak", "a"),

        /* ---- 35. Caches ---- */
        "false-sharing-one-line": diagram("Two Separate Counters, One Cache Line: the Line Ping-Pongs", 322, () =>
            panel(20, 14, 335, 250, "same 64-byte line (slow)", "r") + panel(365, 14, 335, 250, "padded to 64 bytes (fast)", "g") +
            card2(36, 56, 130, 46, "core 0", "writes a", "a") + card2(208, 56, 130, 46, "core 1", "writes b", "b") +
            card(70, 174, 116, 36, "counter a", "a", 10.8) + card(190, 174, 116, 36, "counter b", "b", 10.8) +
            box(62, 166, 252, 52, "r", 8) +
            arr(101, 102, 101, 162, "a") + arr(273, 102, 273, 162, "b") +
            curve("M 168 70 C 184 60, 192 60, 206 70", "r") + curve("M 206 92 C 192 102, 184 102, 168 92", "r") +
            mid(187, 130, "line moves", "r") + mid(187, 146, "each write", "r") +
            mid(188, 242, "each write invalidates the other copy", "r") +
            card2(381, 56, 130, 46, "core 0", "writes a", "a") + card2(553, 56, 130, 46, "core 1", "writes b", "b") +
            card2(381, 168, 130, 48, "counter a", "+ padding", "a") + card2(553, 168, 130, 48, "counter b", "+ padding", "b") +
            arr(446, 102, 446, 164, "g") + arr(618, 102, 618, 164, "g") +
            mid(532, 242, "each core keeps its own line", "g"),
        "The unit of sharing is the 64-byte line, not the variable: pad hot per-thread data", "a"),

        /* ---- 36. IPC ---- */
        "ipc-pipe-vs-shm": diagram("A Pipe Copies the Data Twice, Shared Memory Not at All", 316, () =>
            panel(20, 14, 335, 248, "pipe: through the kernel", "b") + panel(365, 14, 335, 248, "shared memory: one frame", "g") +
            card2(36, 60, 130, 46, "process A", "write()", "a") + card2(209, 60, 130, 46, "process B", "read()", "a") +
            card2(92, 170, 190, 48, "kernel buffer", "64 KB, blocks when full", "p") +
            arr(101, 106, 140, 166, "a") + note(46, 146, "copy 1", "a") +
            arr(234, 166, 273, 110, "a") + note(266, 146, "copy 2", "a") +
            mid(187, 244, "syscalls, and the kernel syncs", "b") +
            card2(381, 60, 130, 46, "process A", "buf[0] = 7", "a") + card2(554, 60, 130, 46, "process B", "reads 7", "g") +
            card2(437, 170, 190, 48, "same physical frame", "mapped into both", "g") +
            arr(446, 106, 490, 166, "g") + arr(575, 166, 619, 110, "g") +
            mid(532, 134, "no syscall", "g") + mid(532, 148, "no copy", "g") +
            mid(532, 244, "you add the lock yourself", "r"),
        "Pipe: 2 copies with sync built in. Shared memory: 0 copies, and the sync is your job", "a"),

        /* ---- 37. Signals ---- */
        "signal-handler-sets-flag": diagram("The Handler Only Sets a Flag, the Main Loop Does the Work", 330, () =>
            panel(20, 14, 180, 260, "kernel", "p") + panel(215, 14, 230, 260, "main loop", "b") + panel(460, 14, 240, 260, "on_term handler", "a") +
            card2(230, 56, 200, 42, "stop == 0", "working, inside malloc", "b") +
            card2(34, 112, 152, 42, "SIGTERM (15)", "arrives any time", "p") +
            card2(475, 112, 210, 42, "stop = 1", "no printf, no malloc", "a") +
            card2(230, 168, 200, 42, "resumes where it was", "malloc finishes", "b") +
            card2(230, 220, 200, 42, "sees stop == 1", "flush, close, exit 0", "g") +
            arr(186, 133, 471, 133, "p") + mid(322, 126, "interrupt", "p") +
            curve("M 580 154 C 580 189, 520 189, 434 189", "a") + note(588, 180, "return", "a") +
            arr(330, 210, 330, 216, "g"),
        "SIGKILL (9) never runs a handler, so cleanup is only possible on SIGTERM", "a"),

        /* ---- 38. Descriptors ---- */
        "fd-open-file-inode": diagram("Descriptors Point at Open File Entries, Which Point at Inodes", 318, () =>
            note(40, 26, "per process: fd table", "b") + note(255, 26, "system-wide: open files", "a") + note(520, 26, "inode table", "g") +
            card(40, 40, 110, 34, "fd 0", "b") + card(40, 106, 110, 34, "fd 1", "a") + card(40, 148, 110, 34, "fd 2", "a") + card(40, 214, 110, 34, "fd 3", "b") +
            card2(255, 36, 180, 46, "offset 0", "O_RDONLY", "b") +
            card2(255, 120, 180, 48, "offset 4096", "O_WRONLY, refcount 2", "a") +
            card2(255, 208, 180, 46, "offset 0", "O_RDONLY", "b") +
            card2(520, 36, 170, 46, "inode 12", "the tty", "g") +
            card2(520, 156, 170, 56, "inode 8421", "size, mode, blocks", "g") +
            arr(150, 57, 251, 59, "b") + arr(150, 123, 251, 138, "a") + arr(150, 165, 251, 150, "a") + arr(150, 231, 251, 231, "b") +
            arr(435, 59, 516, 59, "b") + arr(435, 144, 516, 172, "a") + arr(435, 231, 516, 196, "b"),
        "dup2 shares one entry and its offset. open() twice makes two offsets on one inode", "a"),

        /* ---- 39. File system layout ---- */
        "fs-layout-path-walk": diagram("Opening /home/pankaj/notes.txt Takes 8 Cold Disk Reads", 318, () =>
            note(22, 24, "one disk, numbered blocks") +
            card2(20, 34, 80, 52, "boot", "block", "s") + card2(106, 34, 120, 52, "super block", "sizes, counts", "p") +
            card2(232, 34, 130, 52, "bitmaps", "free inodes, blocks", "p") + card2(368, 34, 140, 52, "inode table", "1 per file", "a") +
            card2(514, 34, 186, 52, "data blocks", "files + directories", "b") +
            ["/", "home", "pankaj", "notes.txt"].map((n, i) => {
                const x = 20 + i * 176;
                return mid(x + 72, 124, n, "w", 11) + card(x, 134, 144, 34, `${2 * i + 1}. read inode`, "a", 10.8) +
                    card(x, 190, 144, 34, i < 3 ? `${2 * i + 2}. read entries` : "8. read data", i < 3 ? "b" : "g", 10.8) +
                    arr(x + 72, 168, x + 72, 186, "a") + (i < 3 ? arr(x + 144, 207, x + 172, 155, "s") : "");
            }).join("") +
            mid(360, 250, "each directory's entries give the next inode number", ""),
        "4 names x 2 reads = 8 reads for one byte: this is why the dentry cache exists", "a"),

        /* ---- 40. Journalling ---- */
        "journal-commit-point": diagram("The Commit Record Decides What a Crash Leaves Behind", 300, () =>
            card2(20, 40, 130, 52, "1. data", "to its block", "b") +
            card2(188, 40, 130, 52, "2. journal", "new inode + bitmap", "p") +
            card2(356, 40, 130, 52, "3. commit", "record written", "a") +
            card2(524, 40, 176, 52, "4. checkpoint", "update real inode, bitmap", "g") +
            arr(150, 66, 184, 66) + arr(318, 66, 352, 66) + arr(486, 66, 520, 66, "a") +
            seg(421, 98, 421, 228, "a", "5 4", 2) +
            box(20, 122, 386, 100, "r", 9) + mid(213, 148, "crash before the commit", "r", 11.4) +
            mid(213, 172, "transaction is ignored", "w") + mid(213, 192, "the append is lost, the file system is consistent", "") +
            box(436, 122, 264, 100, "g", 9) + mid(568, 148, "crash after the commit", "g", 11.4) +
            mid(568, 172, "journal is replayed", "w") + mid(568, 192, "the append survives", ""),
        "Ordered mode: data first, then metadata through the journal. Replay time follows journal size", "a"),

        /* ---- 41. Zero-copy ---- */
        "zero-copy-sendfile": diagram("sendfile Skips the Trip Through Your Program", 306, () => {
            const stage = (x, y, l, k) => card(x, y, 108, 38, l, k, 10.6);
            return note(22, 28, "read + write: 2 CPU copies, 2 syscalls per chunk", "r") +
                stage(20, 40, "disk", "s") + stage(167, 40, "page cache", "b") + stage(314, 40, "your buffer", "r") + stage(461, 40, "socket buf", "b") + stage(592, 40, "NIC", "s") +
                arr(128, 59, 163, 59) + mid(147, 96, "DMA") + arr(275, 59, 310, 59, "r") + mid(294, 96, "CPU", "r") +
                arr(422, 59, 457, 59, "r") + mid(441, 96, "CPU", "r") + arr(569, 59, 588, 59) + mid(580, 96, "DMA") +
                note(22, 156, "sendfile: 0 CPU copies, 1 syscall", "g") +
                stage(20, 168, "disk", "s") + stage(167, 168, "page cache", "g") + stage(592, 168, "NIC", "g") +
                arr(128, 187, 163, 187) + mid(147, 224, "DMA") + arr(275, 187, 588, 187, "g") + mid(431, 178, "DMA straight out", "g") +
                mid(461, 214, "you never see the bytes (needs a scatter-gather NIC)", "");
        }, "Zero-copy works only if nobody must change the bytes: user-space TLS brings copies back", "a"),

        /* ---- 42. SSDs and RAID ---- */
        "ssd-write-elsewhere": diagram("An SSD Never Overwrites: It Writes Elsewhere and Remaps", 310, () =>
            card2(20, 108, 150, 52, "write logical 7", "new data B", "a") +
            card2(212, 108, 150, 52, "translation layer", "7 -> page 3", "p") +
            panel(420, 14, 280, 244, "one flash block", "s") +
            card2(450, 58, 220, 40, "page 0", "other live data", "b") +
            card2(450, 106, 220, 40, "page 1: old A", "marked invalid", "r") +
            card2(450, 154, 220, 40, "page 2", "other live data", "b") +
            card2(450, 202, 220, 40, "page 3: new B", "was empty", "g") +
            arr(170, 134, 208, 134, "a") +
            curve("M 287 160 C 287 222, 360 222, 446 222", "g") + note(228, 214, "7 now here", "g") +
            curve("M 362 126 L 446 126", "r", "5 4") + mid(392, 118, "was", "r"),
        "Pages are written, only whole blocks are erased: garbage collection cleans up later", "a"),

        "raid5-xor-rebuild": diagram("RAID 5 Rebuilds a Dead Disk by XOR of the Others", 296, () =>
            card2(30, 40, 140, 56, "disk 0", "1011", "b") + card2(200, 40, 140, 56, "disk 1: dead", "was 0110", "r") +
            card2(370, 40, 140, 56, "disk 2", "1100", "b") + card2(550, 40, 140, 56, "parity", "0001", "p") +
            mid(360, 24, "parity = 1011 XOR 0110 XOR 1100 = 0001") +
            card(230, 160, 260, 40, "1011 XOR 1100 XOR 0001", "p") + card2(550, 154, 140, 52, "rebuilt disk 1", "0110", "g") +
            arr(100, 96, 250, 156, "a") + arr(440, 96, 400, 156, "a") + arr(620, 96, 470, 156, "a") +
            arr(490, 180, 546, 180, "g") +
            mid(360, 232, "a second dead disk before the rebuild ends: data is lost", "r"),
        "One parity disk's worth of space survives one failure. RAID is still not a backup", "a"),

        /* ---- 43. Protection ---- */
        "defence-layers-attacks": diagram("A Hijacked Web Server Hits a Different Wall for Each Move", 334, () =>
            note(22, 22, "what the attacker tries", "r") + note(420, 22, "layer that says no", "g") +
            [["run a privileged instruction", "privilege rings", "CPU traps to the kernel"],
                ["run code injected on the stack", "page permissions (NX)", "stack is not executable"],
                ["read /etc/shadow", "users and file modes", "not the owner"],
                ["load a kernel module", "capabilities", "only CAP_NET_BIND_SERVICE"],
                ["call execve to start a shell", "seccomp", "syscall not on the list"]].map(([a, l, why], i) => {
                const y = 32 + i * 50;
                return card(20, y, 290, 40, a, "r", 11) + arr(310, y + 20, 416, y + 20, "a") + card2(420, y, 280, 40, l, why, "g");
            }).join(""),
        "No single layer is enough: stack them, so one bug does not give the whole machine", "a"),

        /* ---- 44. VMs and containers ---- */
        "vm-vs-container": diagram("A VM Brings Its Own Kernel, a Container Borrows the Host's", 322, () =>
            panel(20, 14, 335, 250, "two virtual machines", "p") + panel(365, 14, 335, 250, "two containers", "g") +
            card(36, 58, 146, 36, "app A", "b") + card(193, 58, 146, 36, "app B", "b") +
            card(36, 106, 146, 36, "guest kernel", "a") + card(193, 106, 146, 36, "guest kernel", "a") +
            card2(36, 158, 303, 42, "hypervisor", "VT-x / AMD-V guest mode", "p") +
            card(36, 212, 303, 36, "hardware", "s") +
            card(381, 58, 146, 36, "process A", "b") + card(538, 58, 146, 36, "process B", "b") +
            card2(381, 106, 146, 40, "namespaces", "cgroups", "g") + card2(538, 106, 146, 40, "namespaces", "cgroups", "g") +
            card2(381, 158, 303, 42, "one shared host kernel", "all syscalls land here", "a") +
            card(381, 212, 303, 36, "hardware", "s"),
        "A container is an ordinary process: lighter than a VM, but a weaker isolation boundary", "a"),

        /* ---- 45. Performance ---- */
        "slow-cpu-high-or-low": diagram("Slow? First Ask Whether the CPU Is Busy or Waiting", 310, () =>
            card2(265, 20, 190, 46, "it is slow", "mpstat, top -H", "a") +
            arr(300, 66, 190, 110, "a") + note(170, 90, "CPU high", "a") +
            arr(420, 66, 530, 110, "a") + note(492, 90, "CPU low", "a") +
            card2(80, 114, 200, 46, "compute-bound", "it is running", "p") + card2(440, 114, 200, 46, "blocked", "it is waiting", "p") +
            arr(180, 160, 180, 186, "g") + arr(540, 160, 540, 186, "g") +
            card2(60, 190, 240, 52, "profile the code", "perf record, flame graph", "g") +
            card2(420, 190, 240, 52, "find what it waits on", "off-CPU profile, strace", "g"),
        "A CPU profiler shows nothing useful for a process that is asleep", "a"),

        /* ---- 47. Three moves ---- */
        "three-os-moves": diagram("Most OS Mechanisms Are One of Three Moves", 290, () =>
            [["add indirection", "page tables, VFS, FTL", "relocate, share, protect", "a lookup", "b"],
                ["cache it", "TLB, page cache", "orders of magnitude faster", "stale copies", "p"],
                ["do it lazily", "demand paging, COW", "skip unused work", "a late spike", "a"]].map(([m, eg, buy, bill, k], i) => {
                const x = 20 + i * 232;
                return panel(x, 14, 216, 222, m, k) + mid(x + 108, 66, "for example") + mid(x + 108, 84, eg, "w") +
                    card2(x + 14, 104, 188, 52, "you get", buy, "g") + card2(x + 14, 168, 188, 52, "you pay", bill, "r");
            }).join(""),
        "Meet a new mechanism: ask which move it is, then ask what it costs", "a"),

        /* ---- Case study and mental models ---- */
        "case-log-path": diagram("A Slow Disk Slows the Writers Instead of Filling Memory", 292, () =>
            [["workers", "3 processes", "b"], ["pipe", "64 KB", "p"], ["queue", "1,000 lines", "p"], ["writer", "batch of 100", "a"], ["disk", "after fsync", "g"]].map(([l, sub, k], i) => {
                const x = 20 + i * 144;
                return card2(x, 66, 104, 54, l, sub, k) + (i < 4 ? arr(x + 104, 93, x + 140, 93, "a") : "");
            }).join("") +
            mid(144, 56, "write()") + mid(288, 56, "reader") + mid(432, 56, "take") + mid(576, 56, "write + fsync") +
            arr(640, 160, 84, 160, "r", "5 4") + mid(360, 152, "disk slow: queue fills, then the pipe, then write() blocks", "r") +
            seg(164, 186, 556, 186, "r") + mid(360, 204, "SIGKILL of the collector loses what is in here", "r") +
            seg(20, 222, 700, 222, "a") + mid(360, 238, "power cut: everything not yet synced can be lost", "a"),
        "Every buffer has a limit, so a slow stage makes the one before it wait", "a"),

        "mm-race-rows": diagram("The Update Is Lost in the Gap Between Load and Store", 276, () =>
            mid(70, 34, "time ->") + [1, 2, 3, 4].map((n, i) => mid(196 + i * 136, 34, `step ${n}`)).join("") +
            note(30, 74, "thread A", "b") + note(30, 122, "thread B", "p") + note(30, 184, "memory", "w") +
            card(136, 52, 120, 36, "load 5", "b") + card(408, 52, 120, 36, "store 6", "b") +
            card(272, 100, 120, 36, "load 5", "p") + card(544, 100, 120, 36, "store 6", "r") +
            cells(["5", "5", "6", "6"], 136, 162, 136, { k: "s", hl: { 2: "a", 3: "r" } }) +
            mid(604, 214, "should be 7", "r"),
        "Two increments, one result: make load, add and store one locked step", "r"),

        "mm-fork-arrows": diagram("After fork, Two Arrows Meet at One Frame Until a Write", 290, () =>
            panel(20, 14, 335, 218, "after fork()", "b") + panel(365, 14, 335, 218, "child writes to page 4", "a") +
            card2(36, 62, 120, 48, "parent", "page 4", "b") + card2(36, 154, 120, 48, "child", "page 4", "p") +
            card2(220, 108, 118, 48, "frame 9", "data: A", "g") +
            arr(156, 86, 216, 122, "b") + arr(156, 178, 216, 142, "p") + mid(196, 82, "read-only") + mid(196, 188, "read-only") +
            card2(381, 62, 120, 48, "parent", "page 4", "b") + card2(381, 154, 120, 48, "child", "page 4", "p") +
            card2(565, 62, 118, 48, "frame 9", "data: A", "g") + card2(565, 154, 118, 48, "frame 23", "data: B", "a") +
            arr(501, 86, 561, 86, "b") + arr(501, 178, 561, 178, "a") + mid(533, 170, "writable", "a") + mid(624, 136, "copied, then changed"),
        "fork copies the arrows, not the frames: a frame is copied only on the first write", "g"),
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
