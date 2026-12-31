/* ==========================================================================
   Operating Systems Crash Course - whiteboard SVG diagrams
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
    const note = (x, y, s, k = "", anchor = "start", size = 10.2) =>
        txt(x, y, s, k === "w" ? C.text : k ? P[k][0] : C.muted, size, anchor);
    const mid = (x, y, s, k = "", size = 10.2) => note(x, y, s, k, "middle", size);
    const card = (x, y, w, h, label, k = "b", size = 11.2) =>
        box(x, y, w, h, k) + txt(x + w / 2, y + h / 2 + 4, label, k === "s" ? C.muted : C.text, size);
    const card2 = (x, y, w, h, label, sub, k = "b") =>
        box(x, y, w, h, k, 8, 1.7) +
        txt(x + w / 2, y + h / 2 - 3, label, C.text, 11) +
        txt(x + w / 2, y + h / 2 + 12, sub, P[k][0], 9.4);
    const panel = (x, y, w, h, title, k = "b") =>
        box(x, y, w, h, k, 10) +
        txt(x + w / 2, y + 20, title, P[k][0], 10.4) +
        `<line x1="${x + 12}" y1="${y + 29}" x2="${x + w - 12}" y2="${y + 29}" stroke="${P[k][0]}" stroke-opacity="0.35"/>`;
    const pill = (x, y, w, h, label, k = "b", size = 10.4) =>
        box(x, y, w, h, k, 7, 1.4) + txt(x + w / 2, y + h / 2 + 4, label, P[k][0], size);

    const seg = (x1, y1, x2, y2, k = "s", dash = "", sw = 1.6) =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${P[k][0]}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    const arr = (x1, y1, x2, y2, k = "s", dash = "") =>
        seg(x1, y1, x2, y2, k, dash, 1.8).replace("/>", ` marker-end="url(#arr-${P[k][2]})"/>`);

    let uid = 0;
    const diagram = (title, H, draw, takeaway, k = "b") => ({
        title,
        render() {
            const id = `dg${++uid}-arr-`;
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
        /* 1. OS in One Picture */
        "os-one-picture": diagram("Operating Systems in One Picture — User Space, Kernel & Hardware on lantern-01", 312, () => {
            let s = panel(18, 12, 684, 72, "USER SPACE (Ring 3 — Restricted Programs)", "b");
            s += card2(36, 46, 194, 30, "boxoffice :8080", "web bookings", "b");
            s += card2(263, 46, 194, 30, "ticketd", "PDF worker", "b");
            s += card2(490, 46, 194, 30, "nightly (nice 10)", "02:00 backup", "s");
            s += arr(133, 84, 133, 106, "a") + arr(360, 84, 360, 106, "a") + arr(587, 84, 587, 106, "s");
            s += mid(360, 101, "System Call Boundary (read, write, fork, mmap, epoll)", "a", 9.8);
            s += panel(18, 110, 684, 76, "LINUX 6.18 KERNEL (Ring 0 — Virtualise, Share, Protect)", "p");
            s += card(32, 144, 122, 32, "Scheduler", "p", 10.6);
            s += card(164, 144, 126, 32, "Virtual Mem", "p", 10.6);
            s += card(300, 144, 116, 32, "VFS & ext4", "p", 10.6);
            s += card(426, 144, 124, 32, "IPC & Net", "p", 10.6);
            s += card(560, 144, 128, 32, "Sec & cgroups", "p", 10.6);
            s += arr(105, 186, 105, 206, "g") + arr(275, 186, 275, 206, "g") + arr(445, 186, 445, 206, "g") + arr(615, 186, 615, 206, "g");
            s += panel(18, 210, 684, 48, "PHYSICAL HARDWARE (lantern-01)", "g");
            s += card(34, 224, 148, 26, "4 x86-64 Cores", "g", 10.2);
            s += card(202, 224, 148, 26, "16 GB RAM", "g", 10.2);
            s += card(370, 224, 148, 26, "256 GB NVMe SSD", "g", 10.2);
            s += card(538, 224, 148, 26, "Network NIC", "g", 10.2);
            return s;
        }, "Every OS mechanism serves 3 pillars: virtualisation, concurrency, and persistence", "g"),

        /* 2. CPU Modes, Syscalls, Interrupts */
        "mode-syscall-flow": diagram("System Call Boundary — How write() Crosses Ring 3 to Ring 0 and Returns", 252, () => {
            let s = panel(18, 12, 684, 84, "USER MODE (Ring 3 — boxoffice)", "b");
            s += card2(36, 48, 152, 38, "1. write(1, msg, 15)", "puts args in regs", "b");
            s += card2(528, 48, 156, 38, "5. returns 15", "resumes user code", "g");
            s += panel(18, 114, 684, 82, "KERNEL MODE (Ring 0 — Linux Kernel)", "p");
            s += card2(180, 148, 166, 38, "2. syscall trap", "validates FD & perms", "a");
            s += card2(382, 148, 166, 38, "3. copy & write", "copies to kernel buf", "p");
            s += arr(112, 88, 220, 144, "a") + mid(134, 124, "syscall", "a", 9.8);
            s += arr(348, 167, 378, 167, "p");
            s += arr(510, 144, 606, 90, "g") + mid(590, 124, "sysret", "g", 9.8);
            return s;
        }, "Mode switch (~150 ns, same thread) is much cheaper than a context switch (different thread)", "a"),

        /* 3. Process Lifecycle */
        "process-lifecycle": diagram("UNIX Process Lifecycle — fork(), execve(), _exit() and waitpid()", 248, () => {
            let s = card2(20, 74, 118, 48, "boxoffice", "PID 410 (parent)", "b");
            s += arr(140, 98, 174, 98, "a") + mid(157, 86, "fork", "a", 9.6);
            s += card2(178, 74, 122, 48, "Child Clone", "PID 411 (COW)", "a");
            s += arr(302, 98, 336, 98, "p") + mid(319, 86, "exec", "p", 9.6);
            s += card2(340, 74, 118, 48, "ticketd", "Running / Ready", "p");
            s += arr(460, 98, 494, 98, "r") + mid(477, 86, "exit", "r", 9.6);
            s += card2(498, 74, 96, 48, "Zombie (Z)", "exit code", "r");
            s += arr(596, 98, 624, 98, "g");
            s += card2(628, 74, 74, 48, "Reaped", "freed", "g");
            s += seg(79, 124, 79, 168, "g", "4 3") + seg(79, 168, 546, 168, "g", "4 3") + arr(546, 168, 546, 126, "g");
            s += mid(312, 160, "parent calls waitpid(411) to collect exit status", "g", 10);
            return s;
        }, "fork() clones cheaply via COW; waitpid() removes the dead child's zombie (Z) entry", "p"),

        /* 4. Process vs Threads */
        "process-vs-threads": diagram("Threads Inside One Process — Shared Heap & FDs, Private Stacks", 268, () => {
            let s = panel(18, 12, 224, 198, "SINGLE-THREADED", "s");
            s += card(42, 48, 176, 30, "Stack (1 thread)", "b", 10.6);
            s += card(42, 90, 176, 36, "Heap (malloc)", "g", 10.6);
            s += card(42, 136, 176, 28, "Code & Globals", "p", 10.6);
            s += card(42, 172, 176, 26, "Open FDs (0,1,2,3)", "a", 10.2);

            s += panel(264, 12, 438, 198, "MULTI-THREADED PROCESS (Shared Address Space)", "b");
            s += card2(284, 46, 186, 40, "Thread 1 Stack", "own regs + PC + TID", "a");
            s += card2(496, 46, 186, 40, "Thread 2 Stack", "own regs + PC + TID", "a");
            s += card(284, 98, 398, 36, "Shared Heap & Global Variables (needs locks!)", "g", 10.6);
            s += card(284, 142, 192, 28, "Shared Code (.text)", "p", 10.4);
            s += card(490, 142, 192, 28, "Shared Open FDs", "b", 10.4);
            s += mid(483, 196, "One crash (SIGSEGV) kills all threads in the process", "r", 9.8);
            return s;
        }, "Threads share heap, code, and FDs; each owns a private stack, registers, and TID", "b"),

        /* 5. Scheduling Compare */
        "scheduling-compare": diagram("FIFO Convoy Effect vs Round Robin (q = 3 ms) on 1 Core", 252, () => {
            let s = panel(18, 12, 684, 84, "FIFO (Convoy Effect — boxoffice waits 9 ms)", "r");
            s += card(34, 48, 360, 34, "nightly (0 → 9 ms)", "r", 11);
            s += card(398, 48, 120, 34, "boxoffice (9→11)", "a", 10.2);
            s += card(522, 48, 120, 34, "ticketd (11→13)", "b", 10.2);

            s += panel(18, 108, 684, 86, "ROUND ROBIN q = 3 ms (boxoffice starts at t = 3 ms)", "g");
            s += card(34, 144, 120, 34, "nightly 0→3", "s", 10.2);
            s += card(158, 144, 100, 34, "box 3→5", "g", 10.4);
            s += card(262, 144, 100, 34, "tkt 5→7", "b", 10.4);
            s += card(366, 144, 120, 34, "nightly 7→10", "s", 10.2);
            s += card(490, 144, 120, 34, "nightly 10→13", "s", 10.2);
            return s;
        }, "Preemptive time slicing eliminates convoys; Linux EEVDF refines this with virtual deadlines", "g"),

        /* 6. Race vs Mutex */
        "race-vs-mutex": diagram("Race Condition vs Mutex — Selling Seat F7 From Two Threads", 264, () => {
            const side = (x, title, k, rows) =>
                panel(x, 12, 336, 194, title, k) +
                rows.map(([who, what, c], i) =>
                    note(x + 16, 70 + i * 38, who, "", "start", 10) + card(x + 60, 50 + i * 38, 260, 30, what, c, 10.4)
                ).join("");
            return (
                side(14, "NO LOCK (Lost Update)", "r", [
                    ["T1", "read seats_sold = 0", "b"],
                    ["T2", "read seats_sold = 0", "b"],
                    ["T1", "write seats_sold = 1", "a"],
                    ["T2", "write seats_sold = 1 (lost!)", "r"],
                ]) +
                side(370, "WITH MUTEX (Serialised)", "g", [
                    ["T1", "lock -> 0 + 1 -> write 1", "b"],
                    ["T2", "blocks waiting for lock", "s"],
                    ["T1", "unlock -> wakes T2", "a"],
                    ["T2", "lock -> 1 + 1 -> write 2", "g"],
                ])
            );
        }, "Only one thread may hold a mutex at a time; wrap condition waits in a while loop", "p"),

        /* 7. Deadlock */
        "deadlock-cycle": diagram("Deadlock Circular Wait vs Global Lock Ordering", 252, () => {
            let s = panel(14, 12, 338, 184, "DEADLOCK (Opposite Lock Order)", "r");
            s += card(34, 52, 114, 34, "Thread 1", "a", 10.8);
            s += card(218, 52, 114, 34, "seatLock", "b", 10.8);
            s += card(34, 142, 114, 34, "paymentLock", "b", 10.6);
            s += card(218, 142, 114, 34, "Thread 2", "a", 10.8);
            s += arr(214, 69, 152, 69, "g") + mid(183, 60, "holds", "g", 9.4);
            s += arr(91, 88, 91, 138, "r") + note(96, 118, "wants", "r", "start", 9.4);
            s += arr(150, 159, 214, 159, "g") + mid(183, 150, "holds", "g", 9.4);
            s += arr(275, 138, 275, 90, "r") + note(280, 118, "wants", "r", "start", 9.4);

            s += panel(368, 12, 338, 184, "SAFE (Global Order: 1 → 2)", "g");
            s += card(392, 56, 290, 34, "T1 & T2: lock(seatLock) FIRST", "g", 10.6);
            s += arr(537, 92, 537, 118, "g");
            s += card(392, 122, 290, 34, "Then lock(paymentLock) SECOND", "b", 10.6);
            s += mid(537, 180, "No cycle possible -> deadlock impossible", "g", 9.8);
            return s;
        }, "Break circular wait with one global lock order across the entire codebase", "g"),

        /* 8. Paging & TLB */
        "paging-tlb-flow": diagram("Virtual Address Translation — TLB Fast Path vs Page-Table Walk", 258, () => {
            let s = card2(18, 80, 126, 48, "Virtual Addr", "VPN | 12b Offset", "b");
            s += arr(146, 104, 186, 104, "a");
            s += card2(190, 80, 118, 48, "CPU TLB", "fast cache", "p");
            s += arr(310, 92, 398, 46, "g") + mid(345, 56, "Hit (~1 ns)", "g", 9.8);
            s += card2(402, 20, 138, 48, "TLB Hit", "PFN ready", "g");
            s += arr(310, 116, 398, 160, "a", "5 4") + mid(342, 152, "Miss", "a", 9.8);
            s += card2(402, 138, 138, 48, "Page Table", "RAM walk", "a");
            s += arr(542, 44, 588, 88, "g") + arr(542, 162, 588, 118, "a");
            s += card2(592, 78, 112, 52, "Physical RAM", "PFN + Offset", "b");
            s += note(402, 202, "Not mapped? -> Page Fault (minor or major)", "r", "start", 9.6);
            return s;
        }, "TLB hits translate in ~1 ns; invalid pages raise minor (RAM) or major (disk) faults", "b"),

        /* 9. RAM Budget & OOM */
        "ram-budget-oom": diagram("16 GB RAM on lantern-01 — Page Cache vs Swap vs OOM Killer", 248, () => {
            let s = panel(18, 12, 684, 86, "HEALTHY 16 GB RAM LAYOUT (free -h)", "b");
            s += card(34, 48, 102, 36, "Kernel 1G", "p", 10.2);
            s += card(140, 48, 160, 36, "Process RSS 3G", "b", 10.2);
            s += card(304, 48, 300, 36, "Page Cache 11.5G (reclaimable!)", "g", 10.4);
            s += card(608, 48, 78, 36, "Free", "s", 10.2);

            s += panel(18, 110, 684, 82, "UNDER MEMORY PRESSURE (Escalation Order)", "a");
            s += card(34, 144, 186, 34, "1. Drop clean Cache", "g", 10.4);
            s += arr(222, 161, 254, 161, "a");
            s += card(258, 144, 200, 34, "2. Swap cold Anon", "a", 10.4);
            s += arr(460, 161, 492, 161, "r");
            s += card(496, 144, 190, 34, "3. OOM Kill (137)", "r", 10.4);
            return s;
        }, "Monitor 'available' RAM, not 'free'; exit code 137 usually means the OOM killer fired", "a"),

        /* 10. FD -> Open File -> Inode */
        "fd-inode-chain": diagram("Linux 3-Layer File Chain — Directory Entries, FDs and Inodes", 252, () => {
            let s = panel(18, 14, 196, 178, "PROCESS FD TABLE", "b");
            s += card(34, 54, 164, 30, "FD 0: stdin", "s", 10.4);
            s += card(34, 92, 164, 30, "FD 1: stdout", "s", 10.4);
            s += card(34, 130, 164, 34, "FD 3: seat.map", "a", 10.6);

            s += arr(200, 147, 246, 147, "a");
            s += card2(250, 118, 178, 56, "Open File Desc", "offset=128, O_RDWR", "p");
            s += arr(430, 147, 476, 147, "p");

            s += card2(480, 112, 220, 66, "Inode #4821 (links=2)", "mode 0640 + block ptrs", "g");
            s += card(480, 22, 104, 34, "seat.map", "b", 10.4);
            s += card(596, 22, 104, 34, "seat.hard", "b", 10.4);
            s += arr(532, 58, 565, 108, "b") + arr(648, 58, 615, 108, "b");
            s += mid(590, 82, "hard links", "b", 9.6);
            return s;
        }, "Disk blocks are freed only when BOTH directory link count and open FD count reach 0", "g"),

        /* 11. Safe Write Pipeline */
        "safe-write-pipeline": diagram("Crash-Safe Atomic File Replacement — write, fsync, rename", 242, () => {
            let s = card2(18, 68, 112, 54, "1. write(tmp)", "RAM page cache", "b");
            s += arr(132, 95, 162, 95, "a");
            s += card2(166, 68, 120, 54, "2. fsync(tmp)", "flushes to SSD", "a");
            s += arr(288, 95, 318, 95, "p");
            s += card2(322, 68, 140, 54, "3. rename()", "atomic dir swap", "p");
            s += arr(464, 95, 494, 95, "g");
            s += card2(498, 68, 118, 54, "4. fsync(dir)", "durable name", "g");
            s += arr(618, 95, 642, 95, "g");
            s += card2(646, 68, 58, 54, "Safe", "SSD", "g");
            s += mid(360, 158, "ext4 default (data=ordered) flushes data before committing metadata to jbd2 journal", "a", 10);
            return s;
        }, "write() only hits RAM; atomic updates need write temp -> fsync -> rename -> fsync dir", "g"),

        /* 12. Pipes & Signals */
        "pipe-and-signals": diagram("Pipes (64 KiB Kernel Stream) & Graceful SIGTERM Shutdown", 254, () => {
            let s = panel(14, 14, 344, 182, "PIPE WITH BACKPRESSURE", "b");
            s += card(28, 64, 92, 42, "boxoffice", "b", 10.4);
            s += arr(122, 85, 146, 85, "a");
            s += card2(150, 58, 92, 54, "Pipe Buf", "64 KiB", "a");
            s += arr(244, 85, 266, 85, "g");
            s += card(270, 64, 76, 42, "ticketd", "g", 10.4);
            s += mid(186, 142, "Full -> writer blocks; all writers closed -> EOF", "a", 9.6);
            s += mid(186, 164, "Close unused pipe ends after fork()!", "r", 9.6);

            s += panel(370, 14, 336, 182, "SHUTDOWN SIGNALS", "p");
            s += card(386, 56, 128, 36, "SIGTERM (15)", "g", 10.6);
            s += arr(516, 74, 546, 74, "g");
            s += card(550, 56, 142, 36, "Drain & exit(0)", "g", 10.4);
            s += card(386, 124, 128, 36, "SIGKILL (9)", "r", 10.6);
            s += arr(516, 142, 546, 142, "r");
            s += card(550, 124, 142, 36, "Instant kill", "r", 10.4);
            s += mid(538, 178, "Try SIGTERM first; SIGKILL cannot be caught", "p", 9.6);
            return s;
        }, "Pipes stream bytes with automatic backpressure; handle SIGTERM for clean shutdowns", "b"),

        /* 13. /proc Inspection Map */
        "proc-inspection-map": diagram("Looking Inside Linux — Everyday Tools Read Live /proc & /sys", 254, () => {
            let s = panel(18, 14, 210, 182, "CLI TRIAGE TOOLS", "b");
            s += card(34, 50, 178, 28, "ps / top", "b", 10.6);
            s += card(34, 86, 178, 28, "free -h", "g", 10.6);
            s += card(34, 122, 178, 28, "lsof +L1", "a", 10.6);
            s += card(34, 158, 178, 28, "ss -tulpn", "p", 10.6);

            s += arr(214, 64, 274, 64, "b");
            s += arr(214, 100, 274, 100, "g");
            s += arr(214, 136, 274, 136, "a");
            s += arr(214, 172, 274, 172, "p");

            s += panel(278, 14, 424, 182, "LIVE KERNEL VIRTUAL FILESYSTEMS (IN RAM)", "p");
            s += card(294, 50, 392, 28, "/proc/<pid>/status  (R/S/D/Z, VmRSS)", "b", 10.2);
            s += card(294, 86, 392, 28, "/proc/meminfo  (MemAvailable, Cached)", "g", 10.2);
            s += card(294, 122, 392, 28, "/proc/<pid>/fd/  (open files & deleted)", "a", 10.2);
            s += card(294, 158, 392, 28, "netlink socket tables  (listening ports)", "p", 10.2);
            return s;
        }, "/proc is generated live from kernel structs — works even inside minimal containers", "p"),

        /* 14. Containers vs VMs */
        "container-vs-vm": diagram("Containers (Shared Host Kernel) vs Virtual Machines (Guest Kernel)", 272, () => {
            let s = panel(14, 12, 336, 204, "CONTAINERS (Fast, Shared Kernel)", "g");
            s += card2(30, 48, 144, 46, "boxoffice", "ns + cgroup", "g");
            s += card2(190, 48, 144, 46, "ticketd", "ns + cgroup", "g");
            s += card(30, 108, 304, 42, "Shared Host Linux Kernel", "p", 11);
            s += card(30, 162, 304, 38, "Physical Hardware (lantern-01)", "b", 10.6);

            s += panel(370, 12, 336, 204, "VIRTUAL MACHINES (Strong Isolation)", "b");
            s += card2(386, 46, 144, 34, "VM 1 App", "user space", "b");
            s += card2(546, 46, 144, 34, "VM 2 App", "user space", "b");
            s += card(386, 86, 144, 30, "Guest Kernel 1", "a", 10);
            s += card(546, 86, 144, 30, "Guest Kernel 2", "a", 10);
            s += card(386, 124, 304, 32, "Hypervisor (KVM / QEMU)", "p", 10.6);
            s += card(386, 164, 304, 36, "Physical Hardware (VT-x / AMD-V)", "b", 10.6);
            return s;
        }, "Containers isolate processes on 1 kernel; VMs isolate whole kernels via hardware VT-x", "b"),

        /* 15. Boot and ELF */
        "boot-and-elf": diagram("Linux Boot Chain & ELF Dynamic Loading to main()", 248, () => {
            let s = card(16, 36, 98, 42, "1. UEFI", "s", 10.6) + arr(116, 57, 138, 57, "b");
            s += card(142, 36, 114, 42, "2. GRUB", "b", 10.6) + arr(258, 57, 280, 57, "b");
            s += card2(284, 34, 142, 46, "3. Kernel", "+ initramfs", "p") + arr(428, 57, 450, 57, "p");
            s += card2(454, 34, 116, 46, "4. PID 1", "systemd", "a") + arr(572, 57, 594, 57, "g");
            s += card2(598, 34, 106, 46, "5. Services", "boxoffice", "g");

            s += panel(18, 102, 684, 88, "ELF BINARY LOADING ON execve()", "b");
            s += card(34, 138, 138, 36, ".text (R+X)", "g", 10.4);
            s += card(182, 138, 138, 36, ".rodata (R)", "b", 10.4);
            s += card(330, 138, 138, 36, ".data/.bss (RW)", "a", 10.4);
            s += arr(470, 156, 496, 156, "p");
            s += card2(500, 134, 186, 44, "ld-linux + libc.so", "jumps to main()", "p");
            return s;
        }, "initramfs provides storage drivers to mount root; ld-linux links shared .so libraries", "p"),

        /* 16. Futex Fast vs Slow Path */
        "futex-fast-slow": diagram("Linux Futex — Zero Syscalls Uncontended, Kernel Sleep When Contended", 256, () => {
            let s = card2(18, 82, 126, 52, "mutex_lock()", "user space", "b");
            s += arr(146, 108, 182, 108, "p");
            s += card2(186, 82, 138, 52, "Atomic CAS", "0 -> 1 in RAM", "p");

            s += arr(326, 94, 412, 46, "g") + mid(362, 54, "Succeeded", "g", 9.8);
            s += card2(416, 20, 280, 50, "FAST PATH (~10 ns)", "Lock acquired — 0 syscalls!", "g");

            s += arr(326, 122, 412, 162, "a", "5 4") + mid(356, 156, "Busy (1)", "a", 9.8);
            s += card2(416, 136, 280, 52, "SLOW PATH (futex syscall)", "FUTEX_WAIT sleeps -> FUTEX_WAKE", "a");
            return s;
        }, "Futexes combine spinlock-like uncontended speed with zero-CPU kernel sleep on contention", "g"),

        /* 17. Threading Models */
        "threading-models": diagram("Concurrency Models — 1:1 OS Threads, M:N Green Threads, Event Loop", 268, () => {
            let s = panel(14, 14, 218, 194, "1:1 KERNEL THREADS", "b");
            s += card(30, 52, 186, 30, "1 Task = 1 OS Thread", "b", 10.2);
            s += arr(123, 84, 123, 114, "b");
            s += card(30, 118, 186, 34, "Kernel Scheduler", "p", 10.2);
            s += mid(123, 182, "8 MiB stack, heavy at 10k+", "r", 9.6);

            s += panel(250, 14, 220, 194, "M:N GREEN (Go / Rust)", "g");
            s += card(266, 52, 188, 30, "100k Tasks (~2 KiB)", "g", 10.2);
            s += arr(360, 84, 360, 114, "g");
            s += card(266, 118, 188, 34, "Runtime -> 4 OS Threads", "a", 10.2);
            s += mid(360, 182, "User-space switch (ns)", "g", 9.6);

            s += panel(488, 14, 218, 194, "EVENT LOOP (Node.js)", "a");
            s += card(504, 52, 186, 30, "1 Loop + epoll", "a", 10.2);
            s += arr(597, 84, 597, 114, "a");
            s += card(504, 118, 186, 34, "4-Thread Pool (I/O)", "b", 10.2);
            s += mid(597, 182, "Never block main loop!", "r", 9.6);
            return s;
        }, "Pick event loops or M:N for massive I/O concurrency; offload heavy CPU off the event loop", "a"),

        /* 18. EEVDF & CPU Cgroups */
        "eevdf-and-cgroups": diagram("Linux EEVDF Selection & Container cpu.max Throttling", 256, () => {
            let s = panel(14, 12, 338, 188, "EEVDF FAIR SCHEDULER", "p");
            s += card2(28, 48, 310, 38, "boxoffice  lag=+2ms  VD=12ms", "ELIGIBLE -> picked!", "g");
            s += card2(28, 96, 310, 38, "ticketd    lag=+1ms  VD=20ms", "eligible, later VD", "b");
            s += card2(28, 144, 310, 38, "nightly    lag=-5ms  VD=10ms", "INELIGIBLE (ran ahead)", "s");

            s += panel(368, 12, 338, 188, "CGROUP cpu.max (100ms / 100ms)", "a");
            s += card(384, 52, 92, 40, "4 threads", "a", 10.2);
            s += arr(478, 72, 502, 72, "a");
            s += card2(506, 48, 184, 48, "Burn 100ms in 25ms", "4 × 25ms wall time", "a");
            s += arr(598, 98, 598, 124, "r");
            s += card2(384, 128, 306, 52, "THROTTLED FOR 75 ms!", "frozen until next 100ms period", "r");
            return s;
        }, "EEVDF picks the eligible task with earliest virtual deadline; tight cpu.max causes spikes", "p"),

        /* 19. Multi-Level Page Tables */
        "multilevel-pagetable": diagram("x86-64 4-Level Sparse Page Table — Avoiding a 512 GiB Flat Table", 252, () => {
            let s = card(16, 76, 62, 42, "CR3", "p", 11) + arr(80, 97, 102, 97, "a");
            s += card2(106, 66, 94, 62, "L4: PGD", "9 bits", "a") + arr(202, 97, 224, 97, "a");
            s += card2(228, 66, 94, 62, "L3: PUD", "9 bits", "a") + arr(324, 97, 346, 97, "a");
            s += card2(350, 66, 94, 62, "L2: PMD", "9 bits", "a") + arr(446, 97, 468, 97, "a");
            s += card2(472, 66, 94, 62, "L1: PTE", "9 bits", "b") + arr(568, 97, 590, 97, "g");
            s += card2(594, 66, 110, 62, "4 KiB Frame", "+ 12b offset", "g");
            s += mid(360, 166, "Unmapped regions stay NULL (0 bytes allocated); 2 MiB Huge Pages stop at L2 PMD!", "g", 9.8);
            return s;
        }, "Sparse 4-level trees save gigabytes; 2 MiB huge pages skip L1 and give 512× TLB reach", "b"),

        /* 20. Allocators & Reclaim */
        "allocators-and-reclaim": diagram("Linux Memory Allocators (malloc, Buddy, SLUB) & MGLRU Reclaim", 258, () => {
            let s = panel(18, 12, 444, 188, "ALLOCATION STACK", "b");
            s += card2(34, 46, 412, 36, "User-Space malloc (ptmalloc / jemalloc)", "per-thread arenas -> mmap/brk", "b");
            s += arr(240, 84, 240, 102, "p");
            s += card2(34, 106, 200, 76, "Kernel SLUB", "inode / dentry caches", "p");
            s += card2(248, 106, 198, 76, "Kernel Buddy", "2^k contiguous pages", "g");

            s += panel(478, 12, 224, 188, "MGLRU RECLAIM", "a");
            s += card(494, 50, 192, 34, "Hot Gen (boxoffice)", "g", 10.2);
            s += card(494, 96, 192, 34, "Cold Gen (nightly)", "a", 10.2);
            s += arr(590, 132, 590, 152, "r");
            s += card(494, 156, 192, 30, "Evict / Swap", "r", 10.2);
            return s;
        }, "Buddy manages power-of-2 pages; SLUB caches kernel objects; MGLRU resists 1-shot scans", "p"),

        /* 21. VFS & Journaling vs COW */
        "vfs-and-cow-vs-journal": diagram("VFS Abstraction & Journaling (ext4/XFS) vs Copy-on-Write (ZFS/Btrfs)", 268, () => {
            let s = card(18, 16, 684, 38, "VFS Layer (dentry cache + inode cache + page cache) — Unified POSIX API", "b", 10.8);
            s += arr(180, 56, 180, 80, "a") + arr(540, 56, 540, 80, "g");

            s += panel(14, 84, 336, 130, "JOURNALING (ext4 / XFS)", "a");
            s += card(30, 122, 138, 34, "1. Write Journal", "a", 10.2);
            s += arr(170, 139, 194, 139, "a");
            s += card(198, 122, 136, 34, "2. Update in place", "b", 10.2);
            s += mid(182, 188, "Fast, mature; metadata checksums", "a", 9.6);

            s += panel(370, 84, 336, 130, "COPY-ON-WRITE (ZFS / Btrfs)", "g");
            s += card(386, 122, 138, 34, "1. Write new blks", "g", 10.2);
            s += arr(526, 139, 550, 139, "g");
            s += card(554, 122, 136, 34, "2. Flip root ptr", "p", 10.2);
            s += mid(538, 188, "Snapshots + end-to-end data checksums", "g", 9.6);
            return s;
        }, "VFS hides filesystem differences; COW adds instant snapshots and bit-rot detection", "g"),

        /* 22. epoll vs io_uring */
        "epoll-vs-iouring": diagram("High-Scale I/O — epoll Readiness vs io_uring Shared Rings", 262, () => {
            let s = panel(14, 12, 336, 194, "epoll (Readiness — Sockets)", "b");
            s += card(30, 50, 304, 34, "1. epoll_wait() -> returns ready FDs", "b", 10.2);
            s += arr(182, 86, 182, 108, "a");
            s += card(30, 112, 304, 34, "2. App calls read()/write() per FD", "a", 10.2);
            s += mid(182, 178, "O(ready), but regular files still block", "r", 9.6);

            s += panel(370, 12, 336, 194, "io_uring (True Async — Files + Net)", "g");
            s += card2(386, 50, 144, 52, "SQ Ring", "user pushes batch", "a");
            s += card2(546, 50, 144, 52, "CQ Ring", "kernel posts done", "g");
            s += arr(458, 104, 458, 132, "a") + arr(618, 132, 618, 104, "g");
            s += card(386, 136, 304, 34, "Kernel Async Workers / NVMe", "p", 10.4);
            s += mid(538, 190, "Shared mmap rings -> near-zero syscalls", "g", 9.6);
            return s;
        }, "epoll powers 100k+ sockets; io_uring batches async file + socket I/O with shared rings", "g"),

        /* 23. Storage Stack & RAID */
        "storage-stack-raid": diagram("Linux NVMe Storage Stack (blk-mq + FTL) & RAID Trade-offs", 262, () => {
            let s = panel(18, 12, 684, 88, "FAST NVMe PATH (Lockless Per-Core Queues)", "b");
            s += card(34, 48, 124, 36, "VFS / ext4", "b", 10.4) + arr(160, 66, 186, 66, "a");
            s += card(190, 48, 144, 36, "blk-mq (per CPU)", "a", 10.2) + arr(336, 66, 362, 66, "p");
            s += card(366, 48, 140, 36, "NVMe PCIe Qs", "p", 10.2) + arr(508, 66, 534, 66, "g");
            s += card(538, 48, 148, 36, "SSD FTL + TRIM", "g", 10.2);

            s += panel(18, 112, 684, 92, "RAID LEVELS (Availability, NOT Backups)", "p");
            s += card2(34, 148, 152, 42, "RAID 0 (Stripe)", "fast, 0 redundancy", "r");
            s += card2(198, 148, 152, 42, "RAID 1 (Mirror)", "50% cap, safe", "b");
            s += card2(362, 148, 154, 42, "RAID 5/6 (Parity)", "slow random writes", "a");
            s += card2(528, 148, 158, 42, "RAID 10 (Best DB)", "fast + redundant", "g");
            return s;
        }, "NVMe + blk-mq delivers 100k+ IOPS; use RAID 10 for DB writes plus off-box backups", "a"),

        /* 24. IPC & Kernel Network Path */
        "ipc-and-socket-path": diagram("Local IPC Choices & the Kernel TCP Receive Path on lantern-01", 260, () => {
            let s = panel(18, 12, 684, 86, "SAME-MACHINE IPC SPECTRUM", "b");
            s += card2(34, 46, 198, 38, "Anonymous Pipe", "parent <-> child, 1-way", "b");
            s += card2(261, 46, 198, 38, "UNIX Socket (AF_UNIX)", "2-way, skips TCP/IP", "g");
            s += card2(488, 46, 198, 38, "Shared Mem (shm+mmap)", "0-copy, needs locks", "a");

            s += panel(18, 110, 684, 94, "TCP PACKET RECEIVE PATH (Customer -> boxoffice :8080)", "p");
            s += card(34, 148, 108, 38, "NIC DMA", "p", 10.4) + arr(144, 167, 170, 167, "a");
            s += card(174, 148, 112, 38, "NAPI Poll", "a", 10.4) + arr(288, 167, 314, 167, "b");
            s += card(318, 148, 146, 38, "TCP / sk_buff", "b", 10.4) + arr(466, 167, 492, 167, "g");
            s += card(496, 148, 190, 38, "epoll -> boxoffice", "g", 10.4);
            return s;
        }, "Use UNIX sockets for local services, shared memory for huge frames, TCP across hosts", "b"),

        /* 25. OS Security Layers */
        "os-security-layers": diagram("Defence in Depth — Four OS Security Layers Around boxoffice", 244, () => {
            let s = card2(18, 56, 154, 72, "1. Memory", "ASLR + NX + Canaries", "b");
            s += arr(174, 92, 196, 92, "a");
            s += card2(200, 56, 154, 72, "2. seccomp-bpf", "Syscall allowlist", "a");
            s += arr(356, 92, 378, 92, "p");
            s += card2(382, 56, 154, 72, "3. Capabilities", "Drop root (NET_BIND)", "p");
            s += arr(538, 92, 560, 92, "g");
            s += card2(564, 56, 138, 72, "4. DAC + MAC", "chmod + AppArmor", "g");
            s += mid(360, 162, "Each gate contains a breach even if the previous layer fails", "g", 10);
            return s;
        }, "Never run apps as root: combine least-privilege user, capabilities, seccomp, and MAC", "g"),

        /* 26. Container & KVM Internals */
        "container-and-kvm-internals": diagram("Under the Hood — Container Primitives vs KVM Hardware Virtualisation", 268, () => {
            let s = panel(14, 12, 336, 200, "CONTAINER INTERNALS (Linux)", "g");
            s += card(30, 48, 304, 30, "Namespaces: pid, mnt, net, user", "g", 10.2);
            s += card(30, 86, 304, 30, "OverlayFS: ro image + rw upper", "b", 10.2);
            s += card(30, 124, 304, 30, "cgroup v2: memory/cpu/pids.max", "a", 10.2);
            s += card(30, 162, 304, 34, "Host Linux Kernel (shared)", "p", 10.4);

            s += panel(370, 12, 336, 200, "KVM + QEMU INTERNALS", "b");
            s += card(386, 48, 304, 30, "Guest OS (VT-x non-root mode)", "b", 10.2);
            s += card(386, 86, 304, 30, "EPT Hardware Page Translation", "a", 10.2);
            s += card(386, 124, 304, 30, "KVM (VM-Exit) + virtio I/O rings", "p", 10.2);
            s += card(386, 162, 304, 34, "Host Linux Kernel + CPU VT-x", "g", 10.4);
            return s;
        }, "Always set memory.max & pids.max on containers; KVM + EPT + virtio gives ~2–5% overhead", "p"),

        /* 27. Observability Toolkit */
        "observability-toolkit": diagram("Performance Triage Workflow — USE + PSI to perf & eBPF", 252, () => {
            let s = card2(18, 72, 148, 60, "1. USE + PSI", "/proc/pressure/*", "b");
            s += arr(168, 102, 204, 102, "a");
            s += card2(208, 72, 138, 60, "2. Bottleneck?", "CPU / RAM / I/O", "a");

            s += arr(348, 86, 412, 38, "g");
            s += card2(416, 16, 286, 44, "CPU Hot -> perf record -F 99 -g", "Flame graphs (~1% overhead)", "g");

            s += arr(348, 102, 412, 102, "p");
            s += card2(416, 78, 286, 44, "Kernel / I/O -> eBPF / bpftrace", "Safe live production probes", "p");

            s += arr(348, 118, 412, 162, "r", "5 4");
            s += card2(416, 140, 286, 44, "Dev Bug -> strace / gdb core", "Avoid strace on high-QPS prod!", "r");
            return s;
        }, "Check USE + PSI first; use perf & eBPF in production, reserve strace for dev debugging", "g"),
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
