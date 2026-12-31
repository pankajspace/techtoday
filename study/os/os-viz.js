/* ==========================================================================
   TechToday - Operating Systems Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before os-study.js mounts them.
   One block per topic; each widget is VIZ["key"] = { title, legend, options, build }.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const {
        VIZ, esc, clone, cellsHTML, barsHTML, gridHTML, dataGridHTML, svgHTML, nodeHTML, edgeHTML,
        boxHTML, capHTML, bandHTML, pathHTML, arrowHTML, seqHTML, codeHTML, panesHTML, timelineHTML,
        linkHTML, classHTML, headlineHTML, scene, chipHTML, chipsHTML, rowHTML, stackHTML, rectSVG,
        textSVG,
    } = api;

    /* ---- shared by several topics */
    /* Picture on the left, code panel on the right, both inside one stage.
       lines: array of source lines; marks: { lineIndex: "is-act" }; pill: ["text", "is-act"] */
    const splitHTML = (visual, title, lines, marks = {}, pill = null) =>
        `<div class="viz-split"><div class="viz-visual-col">${visual}</div><div class="viz-code-col"><div class="viz-code-panel">` +
        `<div class="viz-code-head"><span>${esc(title)}</span>${pill ? `<span class="viz-code-pill ${pill[1]}">${esc(pill[0])}</span>` : ""}</div>` +
        `${codeHTML(lines, marks)}</div></div></div>`;

    // ── Topic 1: What an Operating System Does ──
    {
const t01Nodes = {
    bo: { x: 20, y: 40, w: 190, h: 40, label: "boxoffice" },
    td: { x: 390, y: 40, w: 190, h: 40, label: "ticketd" },
    net: { x: 30, y: 190, w: 130, h: 40, label: "socket" },
    file: { x: 190, y: 190, w: 140, h: 40, label: "files" },
    pipe: { x: 360, y: 190, w: 100, h: 40, label: "pipe" },
    cpu: { x: 480, y: 190, w: 100, h: 40, label: "4 cores" },
};
const t01Edges = [{ a: "net", b: "bo", off: 8 }, { a: "bo", b: "net", off: 8 }, { a: "bo", b: "file" }, { a: "bo", b: "pipe" }, { a: "pipe", b: "td" }];
const t01Scene = (n, e, sub = {}) => {
    // what a program is doing goes inside its box, so no arrow crosses it
    const { bo, td, ...below } = sub;
    const label = {};
    if (bo) label.bo = "boxoffice: " + bo;
    if (td) label.td = "ticketd: " + td;
    return scene(600, 270, t01Nodes, t01Edges, {
    n, e: { "bo>net": "hide", ...e }, sub: below, label,
    caps: [[300, 18, "user space: programs"], [540, 134, "- - the line - -"], [540, 164, "kernel space"]],
    });
};

VIZ["t01-booking-flow"] = {
    title: "Mira Books Seat F7: Who Does What",
    legend: [["lg-act", "working now"], ["lg-done", "finished"], ["lg-cmp", "waiting"]],
    build() {
        const f = (n, e, note, sub) => ({ stage: t01Scene(n, e, sub), note });
        return [
            f({}, {}, "Two programs run above the line. The kernel and what it offers sit below."),
            f({ bo: "n-cmp", td: "n-cmp", net: "n-idle" }, {}, "Both programs are asleep. They use no CPU while they wait for work.", { bo: "asleep", td: "asleep" }),
            f({ bo: "n-cmp", td: "n-cmp", net: "n-act" }, {}, "Mira's request arrives. The network card tells the kernel, which holds the bytes in a <b>socket</b>.", { net: "request: F7" }),
            f({ bo: "n-act", td: "n-cmp", net: "n-done", cpu: "n-act" }, { "net>bo": "e-act" }, "The kernel wakes <code>boxoffice</code>, gives it a core and copies the request to it.", { bo: "running", cpu: "1 in use" }),
            f({ bo: "n-act", td: "n-cmp", file: "n-act", cpu: "n-act" }, { "bo>file": "e-act" }, "<code>boxoffice</code> asks to read the seat map. The kernel checks its permission, then returns byte <code>.</code> for F7: free.", { file: "screen1.map" }),
            f({ bo: "n-act", td: "n-cmp", file: "n-act", cpu: "n-act" }, { "bo>file": "e-act" }, "It writes <code>X</code> and appends the booking record. It asks the kernel to make sure the record is on the disk.", { file: "bookings.log" }),
            f({ bo: "n-act", td: "n-cmp", pipe: "n-act", file: "n-done", cpu: "n-act" }, { "bo>pipe": "e-act", "bo>file": "e-done" }, "It writes a ticket job into a <b>pipe</b>, a small queue of bytes inside the kernel.", { pipe: "job 417" }),
            f({ bo: "n-done", td: "n-act", pipe: "n-done", cpu: "n-act" }, { "pipe>td": "e-act" }, "The job wakes <code>ticketd</code>. The kernel gives it a core to render the ticket, 40 ms of CPU.", { td: "rendering", cpu: "shared" }),
            f({ bo: "n-act", td: "n-act", net: "n-act", cpu: "n-act" }, { "net>bo": "hide", "bo>net": "e-act" }, "Meanwhile <code>boxoffice</code> sends Mira her answer through the socket. Both programs can run at once, on different cores.", { cpu: "2 in use", net: "reply" }),
            f({ bo: "n-done", td: "n-done", net: "n-done", file: "n-done", pipe: "n-done", cpu: "n-done" }, {}, "<b>Conclusion.</b> The programs decide <i>what</i> to do. The kernel carries out every touch of hardware, shares the cores and checks each request.", { bo: "asleep again", td: "asleep again" }),
        ];
    },
};

VIZ["t01-q-crash"] = {
    title: "Where the Bad Pointer Is Decides What Dies",
    legend: [["lg-act", "running"], ["lg-out", "failed"], ["lg-idle", "stopped"]],
    options: [
        { value: "user", label: "Bug in ticketd (user space)" },
        { value: "kernel", label: "Bug in a disk driver (kernel space)" },
    ],
    build(option = "user") {
        const user = option === "user";
        const frame = (bo, td, ni, kern, note) => ({
            stage: stackHTML(
                rowHTML("user space", [{ t: "boxoffice: " + bo[0], c: bo[1] }, { t: "ticketd: " + td[0], c: td[1] }, { t: "Asha's bash: " + ni[0], c: ni[1] }]),
                rowHTML("kernel space", [{ t: "kernel: " + kern[0], c: kern[1] }])
            ),
            note,
        });
        const run = ["running", "is-act"];
        const ok = ["healthy", "is-done"];
        const stop = ["stopped", "is-ghost"];
        if (user) return [
            frame(run, run, ["waiting", ""], ok, "Friday, 18:00:30. The sale is on."),
            frame(run, ["bad pointer", "is-out"], ["waiting", ""], ok, "<code>ticketd</code> uses an address it has no right to use."),
            frame(run, ["stopped by CPU", "is-out"], ["waiting", ""], ["takes control", "is-act"], "The processor refuses the access and hands control to the kernel."),
            frame(run, ["SIGSEGV", "is-out"], ["waiting", ""], ["ends ticketd", "is-act"], "The kernel ends that one process with signal 11."),
            frame(run, stop, ["waiting", ""], ["frees memory", "is-act"], "The kernel takes back its memory and open files. No other process is touched."),
            frame(run, stop, ["waiting", ""], ok, "<b>Conclusion.</b> The website stays up. Only ticket making stops until <code>ticketd</code> is started again."),
        ];
        return [
            frame(run, run, ["waiting", ""], ok, "Friday, 18:00:30. The sale is on."),
            frame(run, run, ["waiting", ""], ["driver runs", "is-act"], "A write reaches the disk driver, which is part of the kernel."),
            frame(run, run, ["waiting", ""], ["bad pointer", "is-out"], "The driver uses a bad address while in kernel mode. No layer below it can contain this."),
            frame(["may hang", "is-out"], ["may hang", "is-out"], ["waiting", ""], ["oops logged", "is-out"], "Linux logs an oops and may try to go on, with data it can no longer trust."),
            frame(stop, stop, stop, ["panic", "is-out"], "If the damage is fatal, the kernel panics and the machine stops."),
            frame(stop, stop, stop, ["panic", "is-out"], "<b>Conclusion.</b> A fault below the line can take every program with it, so kernel code needs far more care."),
        ].map((fr, i) => (i === 5 ? { stage: stackHTML(fr.stage, chipsHTML(["every program stopped"], { 0: "is-out" })), note: fr.note } : fr));
    },
};

VIZ["t01-q-cores"] = {
    title: "30 Ticket Jobs a Second, One Thread or Two",
    legend: [["lg-done", "within capacity"], ["lg-out", "over capacity"]],
    options: [
        { value: "one", label: "One render thread" },
        { value: "two", label: "Two render threads" },
    ],
    build(option = "one") {
        const two = option === "two";
        const rate = two ? 50 : 25;
        const frames = [0, 0.4, 0.8, 1.2, 1.6, 2].map((t, i) => {
            const waiting = Math.min(8, Math.round(Math.max(0, 30 - rate) * t));
            const cells = Array.from({ length: 8 }, (_, k) => (k < waiting ? "job" : "-"));
            const marks = Object.fromEntries(cells.map((c, k) => [k, c === "-" ? "is-ghost" : waiting === 8 ? "is-out" : "is-active"]));
            const notes = two
                ? ["The sale starts. Jobs arrive at 30 per second and two threads can render 50.", "After 0.4 s about 12 jobs have arrived. Two threads keep up.", "After 0.8 s nothing has piled up.", "After 1.2 s there is still no backlog.", "After 1.6 s each thread is busy only 60% of the time.", "<b>Conclusion.</b> Capacity 50 per second beats arrivals of 30, so no backlog forms."]
                : ["The sale starts. Jobs arrive at 30 per second and one thread can render 25.", "After 0.4 s the backlog is 5 × 0.4 = <b>2</b> jobs.", "After 0.8 s the backlog is <b>4</b> jobs.", "After 1.2 s the backlog is <b>6</b> jobs.", "After 1.6 s the backlog is <b>8</b>: the queue is full.", "<b>Conclusion.</b> One thread is too slow even though other cores are idle. New jobs must now wait in <code>boxoffice</code>."];
            const busy = two ? [{ t: "core 0: render", c: "is-done" }, { t: "core 1: render", c: "is-done" }] : [{ t: "core 0: render", c: "is-out" }, { t: "core 1: no render", c: "is-ghost" }];
            return {
                stage: stackHTML(
                    rowHTML("time", [t.toFixed(1) + " s"]),
                    rowHTML("queue of 8", cellsHTML(cells, marks)),
                    rowHTML("ticketd", busy)
                ),
                note: notes[i],
            };
        });
        return frames;
    },
};
    }

    // ── Topic 2: User Mode, Kernel Mode and System Calls ──
    {
VIZ["t02-call-steps"] = {
    title: "Follow One write() Into the Kernel and Back",
    legend: [["lg-act", "active now"], ["lg-done", "finished"]],
    build() {
        const code = ["write(fd, record, 64);", "// load number 1 and arguments", "syscall", "// kernel: look up number 1", "// kernel: check fd and buffer", "// kernel: copy 64 bytes", "// return to ring 3"];
        const frame = (mode, line, where, regs, result, note) => ({
            stage: splitHTML(stackHTML(
                rowHTML("CPU mode", [{ t: mode, c: mode === "ring 0" ? "is-act" : "is-cmp" }]),
                rowHTML("running", [{ t: where, c: "is-act" }]),
                rowHTML("registers", regs),
                rowHTML("result", [result])
            ), "one call", code, line < 0 ? {} : { [line]: "is-act" }),
            note,
        });
        const empty = ["not loaded"];
        const loaded = ["number 1", "fd", "buffer address", "64"];
        const none = "none yet";
        return [
            frame("ring 3", -1, "boxoffice", empty, none, "<code>boxoffice</code> has a 64-byte record for seat F7 in its own memory."),
            frame("ring 3", 0, "boxoffice", empty, none, "It calls <code>write()</code>. This is an ordinary function call into the C library."),
            frame("ring 3", 1, "library wrapper", loaded, none, "The wrapper puts the call number and the three arguments into registers."),
            frame("ring 0", 2, "kernel entry code", loaded, none, "<code>syscall</code> switches to <b>ring 0</b> and jumps to the address the kernel chose at start-up."),
            frame("ring 0", 3, "table lookup", loaded, none, "The kernel finds entry 1 in its table: <code>write</code>."),
            frame("ring 0", 4, "write checks", loaded, none, "Is <code>fd</code> open for writing? Is the buffer really the caller's memory?"),
            frame("ring 0", 5, "file system code", loaded, { t: "64 bytes accepted", c: "is-done" }, "The bytes are copied into kernel memory. They reach the disk later."),
            frame("ring 3", 6, "library wrapper", ["64 returned"], { t: "64", c: "is-done" }, "The CPU drops back to <b>ring 3</b> with one number. A negative one would mean an error."),
            frame("ring 3", 0, "boxoffice", empty, { t: "write() returned 64", c: "is-done" }, "<b>Conclusion.</b> One program, two mode changes, one result. No other thread had to run."),
        ];
    },
};

VIZ["t02-q-buffer"] = {
    title: "Where Is the Line When the Program Crashes?",
    legend: [["lg-act", "running"], ["lg-out", "lost"], ["lg-done", "safe"]],
    options: [{ value: "full", label: "Pipe, default buffering" }, { value: "line", label: "Line buffered (setvbuf)" }],
    build(option = "full") {
        const line = option === "line";
        const code = [line ? "setvbuf(stdout, NULL, _IOLBF, 0);" : "// default: fully buffered in a pipe", 'printf("seat F7 sold\\n");', "*broken = 1;   // crash", "// exit flush would be here"];
        const text = "seat F7 sold";
        const frame = (l, buf, kern, note) => ({
            stage: splitHTML(stackHTML(rowHTML("process buffer", [buf]), rowHTML("pipe in kernel", [kern])), "report.c", code, l < 0 ? {} : { [l]: "is-act" }),
            note,
        });
        const held = { t: text, c: "is-act" }, safe = { t: text, c: "is-done" };
        const frames = [
            frame(-1, "empty", "empty", "The output goes into a pipe, not a terminal."),
            frame(0, "empty", "empty", line ? "The stream is told to flush at every newline." : "Nothing is changed, so the library waits for a full buffer."),
            frame(1, "empty", "empty", "<code>printf</code> builds the text."),
            frame(1, held, "empty", "The text is placed in the buffer, inside the process."),
        ];
        if (line) {
            frames.push(frame(1, "empty", safe, "It ends with a newline, so the library calls <code>write</code> now."));
            frames.push(frame(2, "gone with the process", safe, "The crash destroys the process memory, but the line is already in the kernel."));
            frames.push(frame(-1, "gone with the process", safe, "<b>Conclusion.</b> What reached the kernel survives the crash of the program."));
        } else {
            frames.push(frame(2, held, "empty", "The buffer is not full, so no <code>write</code> has happened when the bug strikes."));
            frames.push(frame(2, { t: "gone with the process", c: "is-out" }, { t: "empty", c: "is-out" }, "The kernel ends the process. The exit flush never runs."));
            frames.push(frame(3, { t: "gone with the process", c: "is-out" }, { t: "empty", c: "is-out" }, "<b>Conclusion.</b> The pipe lost nothing: it never received the line."));
        }
        return frames;
    },
};

VIZ["t02-q-blocks"] = {
    title: "Crossings for the Same Bytes",
    legend: [["lg-act", "this call"], ["lg-done", "already read"]],
    options: [{ value: "record", label: "One record per call" }, { value: "block", label: "64 KiB per call" }],
    build(option = "record") {
        const block = option === "block";
        const per = block ? 1024 : 1;
        const calls = block ? "30,519" : "31,250,001";
        const cost = block ? "about 3 ms" : "about 3.1 s";
        const frame = (done, active, note, work = "waiting") => ({
            stage: stackHTML(
                rowHTML("log, first records", cellsHTML(["r1", "r2", "r3", "r4"], Object.fromEntries([0, 1, 2, 3].filter((i) => i < done || active.includes(i)).map((i) => [i, i < done ? "is-done" : "is-active"])))),
                rowHTML("calls so far", [String(done === 0 ? 0 : block ? 1 : done)]),
                rowHTML("records received", [String(done === 0 ? 0 : block ? per : done)]),
                rowHTML("program", [work])
            ),
            note,
        });
        const start = frame(0, [], "The log holds 31,250,000 records of 64 bytes. Four are drawn.");
        const end = (done) => [
            { stage: stackHTML(rowHTML("whole file", [{ t: calls + " calls", c: "is-act" }]), rowHTML("crossing overhead", [{ t: cost, c: block ? "is-done" : "is-out" }])), note: "Counting the final read that returns 0, at about 100 ns each." },
            { stage: stackHTML(rowHTML("per call", [block ? "1,024 records" : "1 record"]), rowHTML("total overhead", [{ t: cost, c: block ? "is-done" : "is-out" }])), note: block ? "<b>Conclusion.</b> Larger reads cut the crossings about a thousand times." : "<b>Conclusion.</b> Tiny reads spend seconds just going in and out of the kernel." },
        ];
        if (block) {
            return [start, frame(0, [0, 1, 2, 3], "One <code>read</code> asks for 65,536 bytes."), frame(4, [], "It returns 1,024 records at once; the four drawn are among them."),
                frame(4, [], "The program splits the block in its own memory: no system call.", { t: "splitting records", c: "is-act" }), ...end()];
        }
        return [start, frame(0, [0], "<code>read</code> asks for 64 bytes: one crossing."), frame(1, [], "One record arrives."), frame(2, [], "A second crossing brings the second record."), frame(3, [], "A third for the third."), frame(4, [], "Four records have cost four crossings."), ...end()];
    },
};
    }

    // ── Topic 3: Interrupts, the Timer and Start-Up ──
    {
VIZ["t03-interrupt-steps"] = {
    title: "A Disk Read on One CPU",
    legend: [["lg-act", "running"], ["lg-cmp", "asleep or waiting"], ["lg-done", "ready"]],
    build() {
        const frame = (cpu, box, tic, disk, note) => ({
            stage: stackHTML(
                rowHTML("CPU runs", [cpu]),
                rowHTML("boxoffice", [box]),
                rowHTML("ticketd", [tic]),
                rowHTML("SSD", [disk]),
            ),
            note,
        });
        const A = (t) => ({ t, c: "is-act" }), W = (t) => ({ t, c: "is-cmp" }), R = (t) => ({ t, c: "is-done" });
        return [
            frame(A("boxoffice"), A("running"), R("ready"), "idle", "One CPU. <code>boxoffice</code> runs and <code>ticketd</code> is ready."),
            frame(A("kernel: read()"), A("in system call"), R("ready"), "idle", "<code>boxoffice</code> calls <code>read()</code>. This is a <b>system call</b>."),
            frame(A("kernel: read()"), A("in system call"), R("ready"), A("fetching"), "The data is not in memory, so the kernel asks the SSD for it."),
            frame(A("kernel: switch"), W("asleep"), R("ready"), A("fetching"), "The kernel puts the thread to sleep instead of waiting."),
            frame(A("ticketd"), W("asleep"), A("running"), A("fetching"), "<code>ticketd</code> renders a ticket while the SSD works."),
            frame(A("kernel: timer tick"), W("asleep"), W("paused"), A("fetching"), "A <b>timer interrupt</b> arrives. The kernel updates its accounts."),
            frame(A("ticketd"), W("asleep"), A("running"), A("fetching"), "Nobody else is ready, so <code>ticketd</code> continues."),
            frame(A("kernel: disk handler"), W("asleep"), W("paused"), R("done"), "The SSD raises an <b>interrupt</b>. The CPU jumps to its handler."),
            frame(A("kernel: disk handler"), R("ready"), W("paused"), R("done"), "The handler marks <code>boxoffice</code> ready. It does not sleep or do long work."),
            frame(A("kernel: switch"), R("ready"), R("ready"), "idle", "On the way out, the scheduler may pick either thread. Here it picks <code>boxoffice</code>."),
            frame(A("boxoffice"), A("running"), R("ready"), "idle", "<code>read()</code> returns with the bytes."),
            frame(A("boxoffice"), A("running"), R("ready"), "idle", "<b>Conclusion.</b> A thread sleeps through the wait, and the interrupt tells the kernel when to wake it."),
        ].map((f, i) => (i === 11 ? { stage: stackHTML(f.stage, chipsHTML(["CPU never waited for the SSD"], { 0: "is-done" })), note: f.note } : f));
    },
};

VIZ["t03-q-loop"] = {
    title: "Can Mira's Request Run?",
    legend: [["lg-act", "running"], ["lg-out", "stuck"], ["lg-done", "served"]],
    options: [
        { value: "coop", label: "The CPU is lost (cooperative)" },
        { value: "timer", label: "The timer takes it back" },
    ],
    build(option = "coop") {
        const frame = (cpu, box, mira, note) => ({
            stage: stackHTML(rowHTML("CPU0", [cpu]), rowHTML("boxoffice", [box]), rowHTML("Mira's request", [mira])),
            note,
        });
        const loop = { t: "ticketd loop", c: "is-out" };
        const ready = { t: "ready", c: "is-cmp" };
        const start = [
            frame({ t: "ticketd", c: "is-act" }, ready, "waiting", "<code>ticketd</code> starts job 417."),
            frame(loop, ready, "waiting", "It enters <code>while (true)</code> and never calls the kernel."),
        ];
        if (option === "coop") {
            return start.concat([
                frame(loop, ready, { t: "waiting for CPU0", c: "is-cmp" }, "Suppose the kernel waits for the program to give up the CPU."),
                frame(loop, ready, { t: "still waiting", c: "is-cmp" }, "<code>ticketd</code> never does."),
                frame(loop, { t: "starved", c: "is-out" }, { t: "timed out", c: "is-out" }, "<code>boxoffice</code> is ready but never runs."),
                frame(loop, { t: "starved", c: "is-out" }, { t: "lost", c: "is-out" }, "<b>Conclusion.</b> Under cooperative scheduling one loop can hang the machine. Linux does not work this way."),
            ]);
        }
        return start.concat([
            frame({ t: "kernel: timer tick", c: "is-act" }, ready, "waiting", "The timer interrupts. The kernel is in control again."),
            frame({ t: "boxoffice", c: "is-act" }, { t: "running", c: "is-act" }, { t: "being booked", c: "is-act" }, "The scheduler picks <code>boxoffice</code>."),
            frame({ t: "boxoffice", c: "is-act" }, { t: "running", c: "is-act" }, { t: "F7 booked", c: "is-done" }, "Mira's booking completes."),
            frame(loop, ready, { t: "F7 booked", c: "is-done" }, "<b>Conclusion.</b> The loop still burns CPU time, but the timer stops it from keeping the CPU."),
        ]);
    },
};

VIZ["t03-q-boot"] = {
    title: "Which Start-Up Stage Stopped?",
    legend: [["lg-done", "proven to work"], ["lg-act", "checking"], ["lg-out", "failed"]],
    build() {
        const names = ["firmware", "boot loader", "kernel", "initramfs", "PID 1", "sshd", "boxoffice"];
        const frame = (cls, note) => ({
            stage: stackHTML(chipsHTML(names, cls)),
            note,
        });
        const upTo = (n, extra = {}) => {
            const m = {};
            for (let i = 0; i < n; i++) m[i] = "is-done";
            return Object.assign(m, extra);
        };
        return [
            frame({}, "The website refuses connections. Nothing is proven yet."),
            frame({ 5: "is-act" }, "Asha logs in with <code>ssh</code>."),
            frame({ 5: "is-done" }, "So <code>sshd</code> is running."),
            frame(upTo(3, { 5: "is-done" }), "Firmware, boot loader and kernel must have worked."),
            frame(upTo(6), "The initramfs reached the real disk and PID 1 started the services."),
            frame(upTo(6, { 6: "is-act" }), "One stage is left, the unit that starts <code>boxoffice</code> at boot: <code>systemctl status boxoffice.service</code>."),
            frame(upTo(6, { 6: "is-out" }), "It is not running. The journal for this boot says why, or shows nothing because it was never enabled."),
            frame(upTo(7), "<b>Conclusion.</b> Fix and enable the unit. Cross off proven stages before touching anything."),
        ];
    },
};
    }

    // ── Topic 4: Processes ──
    {
VIZ["t04-states-life"] = {
    title: "The Life of One ticketd Process",
    legend: [["lg-act", "where ticketd is now"], ["lg-done", "move just made"]],
    build() {
        const nodes = {
            nw: { x: 10, y: 100, w: 90, h: 40, label: "new" },
            rd: { x: 160, y: 100, w: 100, h: 40, label: "ready R" },
            rn: { x: 340, y: 100, w: 110, h: 40, label: "running R" },
            zb: { x: 520, y: 100, w: 110, h: 40, label: "zombie Z" },
            bl: { x: 250, y: 190, w: 110, h: 40, label: "blocked S" },
            st: { x: 250, y: 10, w: 110, h: 40, label: "stopped T" },
        };
        const edges = [{ a: "nw", b: "rd" }, { a: "rd", b: "rn", off: 8 }, { a: "rn", b: "rd", off: 8 }, { a: "rn", b: "zb" }, { a: "rn", b: "bl" }, { a: "bl", b: "rd" }, { a: "rn", b: "st" }, { a: "st", b: "rd" }];
        const at = (node, edge, note) => ({ stage: scene(640, 250, nodes, edges, { n: node ? { [node]: "n-act" } : {}, e: edge ? { [edge]: "e-done" } : {} }), note });
        return [
            at("", "", "Follow <code>ticketd</code> (PID 4200) from birth to exit."),
            at("nw", "", "It is being created: memory and a kernel record are set up."),
            at("rd", "nw>rd", "It could run now, but waits for a free core."),
            at("rn", "rd>rn", "The scheduler picks it. Its instructions run."),
            at("bl", "rn>bl", "It reads its pipe and no job is there, so it sleeps."),
            at("rd", "bl>rd", "<code>boxoffice</code> writes a job. <code>ticketd</code> becomes ready, not yet running."),
            at("rn", "rd>rn", "A core is free, so it renders the ticket (40 ms of CPU)."),
            at("rd", "rn>rd", "Its turn ends before the work does. The kernel takes the core back."),
            at("rn", "rd>rn", "It is picked again and carries on where it left off."),
            at("st", "rn>st", "Someone sends <code>SIGSTOP</code>. It is frozen."),
            at("rd", "st>rd", "<code>SIGCONT</code> makes it ready again (it was stopped while it had work)."),
            at("rn", "rd>rn", "It runs, finishes and calls <code>exit</code>."),
            at("zb", "rn>zb", "<b>Conclusion.</b> It stays a zombie until its parent, <code>boxoffice</code>, collects the exit status. A process waiting for anything passes through ready before it runs again."),
        ];
    },
};

VIZ["t04-q-switches"] = {
    title: "Who Holds the Core?",
    legend: [["lg-act", "on the core"], ["lg-done", "earlier work"]],
    build() {
        const B = [[0, 5], [7, 8]];
        const T = [[5, 7], [8, 46]];
        const frame = (now, switches, note) => {
            const marks = (list) => list.filter(([a]) => a < now).map(([a, b]) => ({ at: a / 46, width: (Math.min(b, now) - a) / 46, label: Math.min(b, now) - a >= 5 ? (Math.min(b, now) - a) + " ms" : "", state: Math.min(b, now) === now ? "n-act" : "n-done" }));
            return {
                stage: stackHTML(timelineHTML(640, [{ label: "boxoffice", marks: marks(B) }, { label: "ticketd", marks: marks(T) }], [{ at: 0, label: "0" }, { at: 7 / 46, label: "7" }, { at: 1, label: "46 ms" }], now / 46), rowHTML("switches counted", [String(switches)])),
                note,
            };
        };
        return [
            frame(0, 0, "Both sleep and the core is idle. A booking arrives."),
            frame(5, 0, "<code>boxoffice</code> computes for 5 ms."),
            frame(6, 1, "<code>fsync</code> must wait: switch 1, voluntary, to <code>ticketd</code>."),
            frame(7, 1, "<code>ticketd</code> has used 2 ms of its 40 ms."),
            frame(8, 2, "The disk finishes. Switch 2: <code>boxoffice</code> takes the core from <code>ticketd</code> (non-voluntary) and replies."),
            frame(20, 3, "<code>boxoffice</code> waits for requests: switch 3, voluntary. <code>ticketd</code> continues."),
            frame(46, 3, "<code>ticketd</code> runs the last of its 38 remaining ms."),
            frame(46, 4, "<b>Conclusion.</b> <code>ticketd</code> waits for a new job: switch 4. There were 4 switches, about 8 µs of direct cost in 46 ms."),
        ];
    },
};

VIZ["t04-q-owner"] = {
    title: "Two Copies of boxoffice, One Seat",
    legend: [["lg-act", "acting now"], ["lg-done", "sold"], ["lg-out", "wrong or refused"]],
    options: [
        { value: "variable", label: "Seat map in a variable" },
        { value: "owner", label: "One owner process" },
    ],
    build(option = "variable") {
        const chip = (t, c) => ({ t, c });
        const frame = (a, b, third, note) => ({
            stage: stackHTML(rowHTML("copy A (Mira)", [a]), rowHTML("copy B (Dev)", [b]), ...(third ? [rowHTML("owner", [third])] : [])),
            note,
        });
        if (option === "owner") {
            const free = chip("F7 free", "is-ghost");
            const mira = chip("F7 Mira", "is-done");
            return [
                frame("starting", "starting", free, "Only the owner holds the seat map."),
                frame(chip("wants F7", "is-act"), "idle", free, "Copy A asks the owner for F7."),
                frame(chip("wants F7", "is-act"), chip("wants F7", "is-act"), free, "Copy B asks too. Its message waits in line."),
                frame(chip("wants F7", "is-act"), chip("wants F7", "is-cmp"), chip("checks F7: free", "is-act"), "The owner handles Mira's message first."),
                frame(chip("sold", "is-done"), chip("wants F7", "is-cmp"), mira, "It writes Mira into F7 and answers copy A."),
                frame(chip("sold", "is-done"), chip("wants F7", "is-act"), chip("checks F7: Mira", "is-act"), "Now it handles Dev's message and sees the sale."),
                frame(chip("sold", "is-done"), chip("refused", "is-out"), mira, "<b>Conclusion.</b> One owner that checks and writes in one step sells F7 once."),
            ];
        }
        return [
            frame("starting", "starting", null, "Two processes run the same program."),
            frame("array: F7 free", "array: F7 free", null, "Each loads the seat map into its own memory."),
            frame(chip("reads free", "is-act"), "array: F7 free", null, "Mira's request reaches copy A."),
            frame(chip("writes Mira", "is-act"), "array: F7 free", null, "Copy A changes its own array only."),
            frame(chip("sold to Mira", "is-done"), chip("reads free", "is-act"), null, "Dev's request reaches copy B, whose array still says free."),
            frame(chip("sold to Mira", "is-done"), chip("writes Dev", "is-act"), null, "Copy B writes into its own array."),
            frame(chip("sold to Mira", "is-out"), chip("sold to Dev", "is-out"), null, "<b>Conclusion.</b> Private memory means private copies: seat F7 was sold twice."),
        ];
    },
};
    }

    // ── Topic 5: fork, exec, wait and exit ──
    {
VIZ["t05-lifecycle"] = {
    title: "boxoffice Starts ticketd, and Later Collects It",
    legend: [["lg-act", "running now"], ["lg-done", "collected"], ["lg-out", "zombie"]],
    build() {
        const frame = (p, c, lines, mark, note) => {
            const row = (label, list) => rowHTML(label, list);
            const rows = [row("parent", p)];
            rows.push(row("child", c));
            return { stage: splitHTML(stackHTML(...rows), "steps", lines, mark < 0 ? {} : { [mark]: "is-act" }), note };
        };
        const code = ["fork()", "execve(node ticketd.js)", "ticketd runs", "exit(1)", "wait → status"];
        const box = (c) => ({ t: "boxoffice 4100", c });
        const busy = "serving requests";
        return [
            frame([box("is-act")], ["none yet"], code, -1, "<code>boxoffice</code> (PID 4100) needs a ticket renderer."),
            frame([box("is-act"), "calls fork"], ["none yet"], code, 0, "It calls <code>fork()</code>. In Node, <code>spawn()</code> does this for you."),
            frame([box("is-act"), "fork gave 4200"], [{ t: "PID 4200", c: "is-act" }, "program: node", "copy of boxoffice"], code, 0, "Now there are <b>two</b> processes. The child is a copy of <code>boxoffice</code>; pages are shared until written."),
            frame([box("is-act"), "fork gave 4200"], [{ t: "PID 4200", c: "is-act" }, "sets up its pipes"], code, 0, "Still the copy. The child arranges its standard input and output for the new program."),
            frame([box(""), busy], [{ t: "PID 4200", c: "is-act" }, "program: node ticketd.js"], code, 1, "<code>execve</code> replaces the program. The PID stays <b>4200</b>."),
            frame([box(""), busy], [{ t: "PID 4200", c: "is-act" }, "renders tickets"], code, 2, "Both run on their own. <code>ticketd</code> renders, <code>boxoffice</code> serves."),
            frame([box(""), busy], [{ t: "PID 4200", c: "is-act" }, "hits an error"], code, 2, "Something goes wrong inside <code>ticketd</code>."),
            frame([box(""), busy], [{ t: "PID 4200", c: "is-out" }, "exit status 1"], code, 3, "<code>ticketd</code> exits with code 1. Its memory and open files are freed."),
            frame([box(""), "gets SIGCHLD"], [{ t: "zombie 4200", c: "is-out" }, "status 1 kept"], code, 3, "The entry stays as a <b>zombie</b>, and the kernel signals the parent with <code>SIGCHLD</code>."),
            frame([box("is-act"), "calls wait"], [{ t: "zombie 4200", c: "is-out" }, "status 1 kept"], code, 4, "Node's library waits for the child from the event loop."),
            frame([box("is-done"), "has status 1"], [{ t: "4200 removed", c: "is-done" }, "PID free again"], code, 4, "The status is delivered and the entry disappears."),
            frame([box("is-done"), "'exit' event, code 1"], [{ t: "4200 removed", c: "is-done" }], code, 4, "<b>Conclusion.</b> fork makes the process, exec gives it a program, exit leaves a status, wait collects it."),
        ];
    },
};

VIZ["t05-q-redirect"] = {
    title: "Whose Descriptor 1 Changes?",
    legend: [["lg-act", "changing"], ["lg-done", "as wanted"], ["lg-out", "wrong"]],
    options: [
        { value: "parent", label: "Redirect in the shell" },
        { value: "child", label: "Redirect in the child" },
    ],
    build(option = "parent") {
        const inChild = option === "child";
        const term = "terminal", file = "report.txt";
        const frame = (sh, kid, mark, note, shc = "", kc = "") => {
            const lines = inChild
                ? ["fork()", "child: open file as fd 1", "child: execve(node)", "shell: wait()", "shell: print prompt"]
                : ["shell: open file as fd 1", "fork()", "child: execve(node)", "shell: wait()", "shell: print prompt"];
            const rows = stackHTML(rowHTML("shell fd 1", [{ t: sh, c: shc }]), rowHTML("child fd 1", [{ t: kid, c: kc }]));
            return { stage: splitHTML(rows, "order of steps", lines, mark < 0 ? {} : { [mark]: "is-act" }), note };
        };
        if (inChild) {
            return [
                frame(term, "no child", -1, "The shell writes to the terminal."),
                frame(term, term, 0, "<code>fork()</code>: the child gets its own copy of the descriptor table."),
                frame(term, file, 1, "The <b>child</b> opens the file as descriptor 1. The shell's table is untouched.", "", "is-act"),
                frame(term, file, 2, "<code>execve</code> keeps open descriptors, so <code>node</code> writes into the file.", "", "is-done"),
                frame(term, "exited", 3, "The shell waits until the program ends."),
                frame(term, "gone", 4, "<b>Conclusion.</b> The prompt appears on the terminal; only the child was redirected.", "is-done"),
            ];
        }
        return [
            frame(term, "no child", -1, "The shell writes to the terminal."),
            frame(file, "no child", 0, "The shell changes its <b>own</b> descriptor 1.", "is-act"),
            frame(file, file, 1, "The child inherits the file. So far so good.", "", "is-act"),
            frame(file, file, 2, "The program writes its report into the file.", "", "is-done"),
            frame(file, "exited", 3, "The shell waits until the program ends."),
            frame(file, "gone", 4, "<b>Conclusion.</b> The prompt goes into <code>report.txt</code> too: the shell never got its terminal back.", "is-out"),
        ];
    },
};

VIZ["t05-q-zombies"] = {
    title: "Three Print Jobs End: What Happens to Them?",
    legend: [["lg-act", "running"], ["lg-out", "zombie"], ["lg-done", "collected"]],
    options: [
        { value: "kill", label: "kill -9 the zombies" },
        { value: "parent", label: "End the parent" },
        { value: "reap", label: "Reap in a loop" },
    ],
    build(option = "kill") {
        const run = (n) => ({ t: `job ${n} running`, c: "is-act" });
        const z = (n) => ({ t: `job ${n} zombie`, c: "is-out" });
        const ok = (n) => ({ t: `job ${n} collected`, c: "is-done" });
        const frame = (parent, jobs, note) => ({ stage: stackHTML(rowHTML("parent", [parent]), rowHTML("process table", jobs)), note });
        const live = { t: "launcher, never waits", c: "" };
        const start = [
            frame(live, [run(1), run(2), run(3)], "The launcher forked three print jobs."),
            frame(live, [z(1), run(2), run(3)], "Job 1 ends. Nobody waits, so it becomes a zombie."),
            frame(live, [z(1), z(2), z(3)], "Jobs 2 and 3 end too. Three PIDs are held."),
        ];
        if (option === "kill") {
            return start.concat([
                frame(live, [z(1), z(2), z(3)].map((j, i) => (i === 0 ? { t: "kill -9 → job 1", c: "is-act" } : j)), "Asha sends <code>SIGKILL</code> to job 1 with <code>sudo</code>."),
                frame(live, [z(1), z(2), z(3)], "Nothing changes: a zombie is already dead."),
                frame({ t: "launcher, still not waiting", c: "is-out" }, [z(1), z(2), z(3)], "<b>Conclusion.</b> Signals cannot remove a zombie. Only a wait can."),
            ]);
        }
        if (option === "parent") {
            return start.concat([
                frame({ t: "launcher exits", c: "is-act" }, [z(1), z(2), z(3)], "Asha stops the launcher with <code>sudo</code>."),
                frame({ t: "PID 1 or subreaper", c: "is-act" }, [z(1), z(2), z(3)], "The zombies are handed to a new parent."),
                frame({ t: "PID 1 or subreaper", c: "is-done" }, [ok(1), ok(2), ok(3)], "<b>Conclusion.</b> The new parent waits and they vanish, but the bug returns with the next launcher."),
            ]);
        }
        const fixed = { t: "launcher reaps with WNOHANG", c: "is-done" };
        return start.concat([
            frame({ t: "launcher gets SIGCHLD", c: "is-act" }, [z(1), z(2), z(3)], "The fixed launcher is told that children ended. One signal may stand for several."),
            frame(fixed, [ok(1), z(2), z(3)], "First <code>waitpid</code> collects job 1."),
            frame(fixed, [ok(1), ok(2), z(3)], "The loop goes on: job 2."),
            frame(fixed, [ok(1), ok(2), ok(3)], "Job 3. The next call finds nothing and the loop stops."),
            frame(fixed, ["table empty"], "<b>Conclusion.</b> A loop that waits until nothing is left keeps the table clean."),
        ]);
    },
};
    }

    // ── Topic 6: Threads ──
    {
const t06Panes = (main, t2, shared, cores) => stackHTML(
    panesHTML([
        { title: "Shared by the process", items: shared, empty: "-" },
        { title: "Main thread (TID 4100)", items: main, empty: "-" },
        { title: "Second thread (TID 4101)", items: t2, empty: "does not exist" },
    ]),
    rowHTML("cores", cores),
);

VIZ["t06-life"] = {
    title: "A Second Thread Is Born, Works and Ends",
    legend: [["lg-act", "running"], ["lg-done", "changed or finished"], ["lg-cmp", "waiting"]],
    build() {
        const base = ["code", "sold = 0", "fd 21: bookings.log"];
        const sh = (v, cls) => ["code", cls ? { text: "sold = " + v, cls } : "sold = " + v, "fd 21: bookings.log"];
        const run = (t) => ({ text: t, cls: "is-act" });
        const wait = (t) => ({ text: t, cls: "is-cmp" });
        const c = (a, b) => [a ? { t: "cpu0: " + a, c: "is-act" } : "cpu0: free", b ? { t: "cpu1: " + b, c: "is-act" } : "cpu1: free"];
        const f = (m, t, s, k, note) => ({ stage: t06Panes(m, t, s, k), note });
        return [
            f([run("running"), "own registers", "own stack"], [], base, c("main"), "A process starts with one thread. In this picture it has PID <code>4100</code>, so the main thread has TID <code>4100</code>."),
            f([run("calls pthread_create"), "own registers", "own stack"], [], base, c("main"), "The main thread asks for a second thread."),
            f([run("running"), "own registers", "own stack"], ["new registers", "new 8 MiB stack", "TID 4101"], base, c("main"), "The kernel creates one new task. It gets <b>new registers, a new stack and a new TID</b>. Code, data and files are not copied."),
            f([run("running"), "own registers", "own stack"], [run("running"), "own registers", "own stack"], base, c("main", "second"), "Both threads can now run at the same instant on two cores."),
            f([run("running"), "own stack"], [run("sold = sold + 1"), "own stack"], sh(1, "is-done"), c("main", "second"), "The second thread writes the global <code>sold</code>. There is only one copy."),
            f([run("reads sold = 1"), "own stack"], [run("running"), "own stack"], sh(1, "is-cmp"), c("main", "second"), "The main thread sees the new value without any message being sent. Real programs protect this with a lock."),
            f([run("running"), "own stack"], [wait("read() from disk"), "own stack"], sh(1), c("main"), "The second thread waits for the disk. It sleeps and uses no core; the main thread carries on."),
            f([run("running"), "own stack"], [run("data arrived"), "own stack"], sh(1), c("main", "second"), "The data arrives and the scheduler runs the second thread again."),
            f([wait("pthread_join"), "own stack"], [run("finishing"), "own stack"], sh(1), c(null, "second"), "The main thread waits for the second one with <code>pthread_join</code>."),
            f([run("running"), "own stack"], [{ text: "ended", cls: "is-done" }], sh(1), c("main"), "The second thread returns. Its registers and stack go away; the shared data stays."),
            f([run("returns from main")], [{ text: "gone", cls: "is-done" }], sh(1), c("main"), "<b>Conclusion.</b> A thread adds execution state to a process, nothing more. Returning from <code>main</code> ends the whole process with every thread still in it."),
        ];
    },
};

VIZ["t06-q-render"] = {
    title: "Where Does the 40 ms Ticket Run?",
    legend: [["lg-act", "running"], ["lg-out", "kept waiting"], ["lg-done", "answered"]],
    options: [
        { value: "inline", label: "Render in the handler" },
        { value: "async", label: "async function" },
        { value: "worker", label: "Worker thread" },
    ],
    build(option = "inline") {
        const worker = option === "worker";
        const lanes = (mainMarks, wMarks, now) => timelineHTML(640,
            [{ label: "main thread", marks: mainMarks }, { label: worker ? "worker" : "no worker", marks: wMarks }],
            [{ at: 0, label: "0 ms" }, { at: 0.1, label: "5 ms" }, { at: 0.8, label: "40 ms" }, { at: 1, label: "50 ms" }], now);
        const render = (w) => ({ at: 0, width: w, label: "ticket", state: "n-act" });
        const map = (at, state) => ({ at, width: 0.05, label: "map", state });
        const arrive = { at: 0.1, label: "!", state: "n-out" };
        const first = option === "async" ? "The handler calls an <code>async</code> render function." : worker ? "The handler sends the job to a worker." : "The handler calls <code>render()</code> directly.";
        const out = [
            { stage: lanes([], [], 0), note: "A paid booking needs a ticket: 40 ms of CPU. " + first },
        ];
        if (!worker) {
            out.push(
                { stage: lanes([render(0.11)], [], 0.08), note: option === "async" ? "The code after <code>await</code> starts a moment later, on the <b>same</b> thread." : "Rendering starts on the only JavaScript thread." },
                { stage: lanes([render(0.1), arrive], [], 0.1), note: "At 5 ms a seat-map request is ready. Nobody can take it." },
                { stage: lanes([render(0.4), arrive], [], 0.4), note: "20 ms: the loop is inside the rendering function and cannot look at new events." },
                { stage: lanes([render(0.8), arrive], [], 0.8), note: "40 ms: rendering returns." },
                { stage: lanes([render(0.8), arrive, map(0.8, "n-act")], [], 0.86), note: "Only now does the seat map run (2 ms of CPU)." },
                { stage: lanes([render(0.8), arrive, map(0.8, "n-done")], [], 1), note: option === "async" ? "<b>Conclusion.</b> <code>async</code> moved the start, not the work: the request still waited about 35 ms." : "<b>Conclusion.</b> The request waited about 35 ms for a 2 ms job." },
            );
        } else {
            out.push(
                { stage: lanes([], [render(0.11)], 0.08), note: "The worker renders on another core. The main thread is free. (Workers already started.)" },
                { stage: lanes([arrive], [render(0.1)], 0.1), note: "At 5 ms a seat-map request is ready." },
                { stage: lanes([map(0.1, "n-act")], [render(0.22)], 0.22), note: "The main thread answers it at once." },
                { stage: lanes([map(0.1, "n-done")], [render(0.5)], 0.5), note: "The worker keeps rendering in parallel." },
                { stage: lanes([map(0.1, "n-done")], [render(0.8)], 0.8), note: "40 ms: the ticket is ready and a message goes back." },
                { stage: lanes([map(0.1, "n-done")], [{ at: 0, width: 0.8, label: "ticket done", state: "n-done" }], 1), note: "<b>Conclusion.</b> The seat map did not wait, because the computation ran on a second thread and a second core." },
            );
        }
        return out;
    },
};

VIZ["t06-q-pool"] = {
    title: "Eight Tickets in the Queue",
    legend: [["lg-act", "rendering"], ["lg-done", "ticket ready"], ["lg-idle", "idle"]],
    options: [
        { value: "uv", label: "Bigger libuv pool" },
        { value: "workers", label: "4 worker threads" },
    ],
    build(option = "uv") {
        const n = option === "workers" ? 4 : 1;
        const all = [1, 2, 3, 4, 5, 6, 7, 8];
        const view = (step, running) => {
            const startOf = (j) => Math.floor((j - 1) / n);
            const tickets = all.map((j) => ({ t: "T" + j, c: startOf(j) < step ? "is-done" : running && startOf(j) === step ? "is-act" : "" }));
            const cores = [0, 1, 2, 3].map((k) => {
                const j = step * n + k + 1;
                return running && k < n && j <= 8 ? { t: "cpu" + k + ": T" + j, c: "is-act" } : "cpu" + k + ": idle";
            });
            return stackHTML(rowHTML("queue", tickets), rowHTML("cores", cores), rowHTML("time", [step * 40 + " ms"]));
        };
        const out = [
            { stage: view(0, false), note: "Eight ticket jobs wait. Each needs 40 ms of CPU. lantern-01 has 4 cores." },
            { stage: view(0, true), note: n === 4 ? "Four workers each take one job: <code>T1</code> to <code>T4</code> run at the same time." : "The pool has more threads, but they cannot run JavaScript. Only <code>T1</code> renders, on one core." },
        ];
        if (n === 4) {
            out.push(
                { stage: view(1, false), note: "40 ms: four tickets are ready." },
                { stage: view(1, true), note: "The free workers take <code>T5</code> to <code>T8</code>." },
                { stage: view(2, false), note: "80 ms: all eight are ready." },
                { stage: view(2, false) + rowHTML("rate", [{ t: "ideal: 100 tickets per second", c: "is-done" }]), note: "<b>Conclusion.</b> Four threads on four cores finish in 80 ms instead of 320 ms." },
            );
        } else {
            for (let s = 1; s <= 7; s++) out.push({ stage: view(s, true), note: `${s * 40} ms: ${s} ${s === 1 ? "ticket is" : "tickets are"} ready. Three cores are still idle.` });
            out.push({ stage: view(8, false), note: "<b>Conclusion.</b> 320 ms for eight tickets: 25 per second, however large the libuv pool is." });
        }
        return out;
    },
};
    }

    // ── Topic 7: CPU Scheduling: The Classic Algorithms ──
    {
(() => {
    const JOBS = ["report", "seatmap", "ticket", "booking"];
    const BURST = { report: 8, seatmap: 4, ticket: 9, booking: 5 };
    const bar = (parts, cls = "n-done") => timelineHTML(640,
        JOBS.map((job) => ({ label: job, marks: parts.filter((p) => p[0] === job).map(([, a, b], i, all) => ({ at: a / 26, width: (b - a) / 26, label: String(b - a), state: cls === "n-act" && parts[parts.length - 1][1] !== a ? "n-done" : cls })) })),
        [0, 4, 8, 12, 16, 20, 26].map((t) => ({ at: t / 26, label: t + " ms" })), parts.length ? parts[parts.length - 1][2] / 26 : 0);

    const play = (slices, notes, queues) => {
        const frames = [{ stage: stackHTML(bar([]), rowHTML("ready queue", ["report"]), rowHTML("time left", JOBS.map((j) => `${j} ${BURST[j]}`))), note: notes[0] }];
        slices.forEach((_, i) => {
            const done = slices.slice(0, i + 1);
            const left = JOBS.map((j) => {
                const rest = BURST[j] - done.filter((p) => p[0] === j).reduce((s, p) => s + p[2] - p[1], 0);
                return { t: `${j} ${rest}`, c: rest === 0 ? "is-done" : slices[i][0] === j ? "is-act" : "" };
            });
            frames.push({ stage: stackHTML(bar(done, "n-act"), rowHTML("ready queue", queues[i].length ? queues[i] : ["empty"]), rowHTML("time left", left)), note: notes[i + 1] });
        });
        frames.push({ stage: stackHTML(bar(slices), rowHTML("all finished", JOBS.map((j) => ({ t: j, c: "is-done" })))), note: notes[slices.length + 1] });
        return frames;
    };

    VIZ["t07-rr-steps"] = {
        title: "Round Robin With a 4 ms Quantum",
        legend: [["lg-done", "time on the CPU"], ["lg-act", "ran in this step"]],
        build() {
            return play(
                [["report", 0, 4], ["seatmap", 4, 8], ["ticket", 8, 12], ["booking", 12, 16], ["report", 16, 20], ["ticket", 20, 24], ["booking", 24, 25], ["ticket", 25, 26]],
                [
                    "Time 0: only <code>report</code> has arrived. The others arrive at 1, 2 and 3 ms.",
                    "0–4: <code>report</code> runs one quantum. The others arrived meanwhile and queued ahead of it.",
                    "4–8: <code>seatmap</code> needs exactly 4 ms, so it finishes. Turnaround 7.",
                    "8–12: <code>ticket</code> runs 4 of 9 ms and goes to the back.",
                    "12–16: <code>booking</code> gets its first turn. Response 9.",
                    "16–20: <code>report</code> uses its last 4 ms. Turnaround 20.",
                    "20–24: <code>ticket</code> runs again and still has 1 ms left.",
                    "24–25: <code>booking</code> needs 1 ms only and gives up the rest of its slice.",
                    "25–26: <code>ticket</code> finishes. Turnaround 24.",
                    "<b>Conclusion.</b> Average response 4.50 ms, but average turnaround 18.25 ms: everyone starts soon and finishes late.",
                ],
                [["seatmap", "ticket", "booking", "report"], ["ticket", "booking", "report"], ["booking", "report", "ticket"], ["report", "ticket", "booking"], ["ticket", "booking"], ["booking", "ticket"], ["ticket"], []]);
        },
    };

    VIZ["t07-q-srtf"] = {
        title: "Two Policies, Decision by Decision",
        legend: [["lg-done", "time on the CPU"], ["lg-act", "ran in this step"]],
        options: [{ value: "first", label: "Count to the first run" }, { value: "srtf", label: "Turnaround minus burst (SRTF)" }],
        build(option = "first") {
            const slices = [["report", 0, 1], ["seatmap", 1, 5], ["booking", 5, 10], ["report", 10, 17], ["ticket", 17, 26]];
            const queues = [["report"], ["report", "ticket", "booking"], ["report", "ticket"], ["ticket"], []];
            const notes = option === "first" ? [
                "Count only the time before each first run.",
                "<code>report</code> starts at 0: counted wait 0.",
                "<code>seatmap</code> starts at 1, on arrival: counted wait 0.",
                "<code>booking</code> starts at 5: counted wait 2.",
                "<code>report</code> runs again. Its 9 ms in the queue were never counted.",
                "<code>ticket</code> starts at 17: counted wait 15.",
                "<b>Conclusion.</b> 0 + 0 + 15 + 2 gives 4.25, which is the response time. The 9 ms of <code>report</code> are missing.",
            ] : [
                "SRTF runs the job with the least time left.",
                "0–1: <code>report</code> is alone. At 1 <code>seatmap</code> (4 ms) beats 7 ms left.",
                "1–5: <code>seatmap</code> finishes. Turnaround 4, waiting 0.",
                "5–10: <code>booking</code> finishes. Turnaround 7, waiting 2.",
                "10–17: <code>report</code> finishes. Turnaround 17, waiting 9.",
                "17–26: <code>ticket</code> finishes. Turnaround 24, waiting 15.",
                "<b>Conclusion.</b> (9 + 0 + 15 + 2) / 4 = 6.50 ms average waiting.",
            ];
            return play(slices, notes, queues);
        },
    };

    VIZ["t07-q-convoy"] = {
        title: "A 40 ms Render and Three 2 ms Seat Maps",
        legend: [["lg-act", "on the CPU"], ["lg-done", "finished"], ["lg-cmp", "waiting"]],
        options: [{ value: "inline", label: "Render inline" }, { value: "pieces", label: "4 ms pieces" }, { value: "process", label: "Separate process" }],
        build(option = "inline") {
            const show = (main, other, queue, done, note) => ({
                stage: stackHTML(rowHTML("event loop", [main]), rowHTML("another core", [other]), rowHTML("waiting", queue.length ? queue.map((t) => ({ t, c: "is-cmp" })) : ["nobody"]), rowHTML("finished", done.length ? done.map((t) => ({ t, c: "is-done" })) : ["none yet"])),
                note,
            });
            const run = (t) => ({ t, c: "is-act" });
            const maps = ["map A", "map B", "map C"];
            if (option === "inline") return [
                show(run("render 40 ms"), "idle", [], [], "Time 0: the render starts on the main thread."),
                show(run("render"), "idle", ["map A"], [], "1 ms: <code>map A</code> arrives and must queue."),
                show(run("render"), "idle", maps, [], "3 ms: all three maps are queued behind the render."),
                show(run("render (half done)"), "idle", maps, [], "20 ms: still rendering. The loop cannot interrupt a function."),
                show(run("map A"), "idle", ["map B", "map C"], ["render at 40"], "40 ms: the render ends. <code>map A</code> has waited 39 ms."),
                show(run("map B"), "idle", ["map C"], ["render at 40", "A at 42"], "42 ms: <code>map B</code> starts after 40 ms of waiting."),
                show(run("map C"), "idle", [], ["render at 40", "A at 42", "B at 44"], "44 ms: <code>map C</code> starts after 41 ms of waiting."),
                show("idle", "idle", [], ["render at 40", "A at 42", "B at 44", "C at 46"], "<b>Conclusion.</b> One long burst in front: 40 ms average wait for 2 ms requests."),
            ];
            if (option === "pieces") return [
                show(run("render piece 1"), "idle", [], [], "Time 0: the first 4 ms piece starts."),
                show(run("render piece 1"), "idle", maps, [], "By 3 ms all three maps have arrived."),
                show(run("map A"), "idle", ["map B", "map C", "render (36 left)"], [], "4 ms: the render yields. <code>map A</code> waited 3 ms."),
                show(run("map B"), "idle", ["map C", "render (36 left)"], ["A at 6"], "6 ms: <code>map B</code> waited 4 ms."),
                show(run("map C"), "idle", ["render (36 left)"], ["A at 6", "B at 8"], "8 ms: <code>map C</code> waited 5 ms."),
                show(run("render piece 2"), "idle", [], ["A at 6", "B at 8", "C at 10"], "10 ms: the render goes on with its remaining 36 ms."),
                show("idle", "idle", [], ["A at 6", "B at 8", "C at 10", "render at 46"], "<b>Conclusion.</b> Maps wait 4 ms on average; the render ends 6 ms later."),
            ];
            return [
                show("idle", run("render 40 ms"), [], [], "Time 0: the render runs in <code>ticketd</code> on another core."),
                show(run("map A"), run("render"), [], [], "1 ms: <code>map A</code> starts at once."),
                show(run("map A"), run("render"), ["map B"], [], "2 ms: <code>map B</code> arrives while A runs."),
                show(run("map B"), run("render"), ["map C"], ["A at 3"], "3 ms: B starts after 1 ms of waiting; C arrives."),
                show(run("map C"), run("render"), [], ["A at 3", "B at 5"], "5 ms: C starts after 2 ms of waiting."),
                show("idle", run("render"), [], ["A at 3", "B at 5", "C at 7"], "7 ms: all maps are done. The render is still going."),
                show("idle", "idle", [], ["A at 3", "B at 5", "C at 7", "render at 40"], "<b>Conclusion.</b> Maps wait 1 ms on average and the render still ends at 40 ms."),
            ];
        },
    };

    VIZ["t07-q-aging"] = {
        title: "Which Job Does ticketd Pick Next?",
        legend: [["lg-act", "picked"], ["lg-cmp", "waiting"], ["lg-done", "started"]],
        options: [{ value: "strict", label: "Strict priority" }, { value: "aging", label: "With aging" }],
        build(option = "strict") {
            const aging = option === "aging";
            const steps = [0, 1, 2, 3, 4, 5];
            const frames = steps.map((sec) => {
                const level = aging ? Math.max(1, 5 - sec) : 5;
                const picked = aging && sec === 4;
                const started = aging && sec > 4;
                return {
                    stage: stackHTML(
                        rowHTML("time", [`${sec} s`]),
                        rowHTML("tickets waiting", [sec ? { t: `about ${5 * sec} at level 1`, c: "is-cmp" } : "none yet"]),
                        rowHTML("summary", [{ t: started ? "already started" : `level ${level}`, c: started ? "is-done" : picked ? "is-act" : "is-cmp" }]),
                        rowHTML("CPU", [{ t: picked ? "summary" : "a ticket", c: "is-act" }])),
                    note: aging
                        ? ["The summary joins at level 5.", "After 1 s it has risen to level 4. Tickets still win.", "After 2 s: level 3.", "After 3 s: level 2.", "After 4 s it is level 1 and older than every waiting ticket, so it is picked.", "Tickets carry on. The summary had its turn."][sec]
                        : ["The summary joins at level 5.", "30 tickets arrived and 25 were rendered: 5 are waiting.", "The queue has grown to about 10.", "About 15 wait. There is always a level 1 job.", "About 20 wait. The summary has not moved.", "About 25 wait."][sec],
                };
            });
            frames.push({
                stage: stackHTML(rowHTML("rule", [aging ? "level improves while waiting" : "level never changes"]), rowHTML("summary", [{ t: aging ? "started at 4 s" : "never starts", c: aging ? "is-done" : "is-out" }])),
                note: aging ? "<b>Conclusion.</b> Aging guarantees that a waiting job reaches the best level in bounded time." : "<b>Conclusion.</b> While level 1 work arrives faster than it is served, level 5 never runs.",
            });
            return frames;
        },
    };
})();
    }

    // ── Topic 8: Scheduling on Linux: Priorities, Time Slices and Load ──
    {
VIZ["t08-turns"] = {
    title: "Turns on One Core (Simplified Model)",
    legend: [["lg-act", "on the CPU"], ["lg-cmp", "runnable"], ["lg-idle", "sleeping"]],
    build() {
        const frame = (on, box, counts, note) => {
            const state = (name) => (on === name ? { t: name + " (running)", c: "is-act" }
                : name === "boxoffice" && !box ? { t: name + " (sleeping)", c: "is-ghost" }
                : { t: name + " (runnable)", c: "is-cmp" });
            return {
                stage: stackHTML(
                    rowHTML("core 0", [state("boxoffice"), state("ticketd"), state("nightly")]),
                    rowHTML("turns had", [`boxoffice ${counts[0]}`, `ticketd ${counts[1]}`, `nightly ${counts[2]}`])),
                note,
            };
        };
        return [
            frame("", false, [0, 0, 0], "<code>ticketd</code> (nice 0, weight 1024) and <code>nightly</code> (nice 10, weight 110) both want core 0. <code>boxoffice</code> sleeps. This model ignores timer ticks."),
            frame("ticketd", false, [0, 1, 0], "Both start with nothing owed. <code>ticketd</code> takes a turn of one slice."),
            frame("nightly", false, [0, 1, 1], "Now <code>nightly</code> has had less than its share, so it gets a turn."),
            frame("ticketd", false, [0, 2, 1], "A light task is charged heavily for a turn: <code>nightly</code> is now far ahead of its share."),
            frame("ticketd", false, [0, 4, 1], "<code>ticketd</code> keeps winning turns while <code>nightly</code> waits."),
            frame("ticketd", true, [0, 5, 1], "Mira opens the seat map. <code>boxoffice</code> wakes up and becomes runnable."),
            frame("boxoffice", true, [1, 5, 1], "<code>boxoffice</code> is owed CPU, so it is picked at the next chance."),
            frame("ticketd", false, [1, 6, 1], "<code>boxoffice</code> sends the reply and sleeps: a <b>voluntary</b> switch."),
            frame("ticketd", false, [1, 8, 1], "Back to two runnable tasks. Each time <code>ticketd</code>'s turn ends while <code>nightly</code> is owed, the switch is <b>involuntary</b>."),
            frame("ticketd", false, [1, 10, 1], "<code>ticketd</code> has had ten turns to <code>nightly</code>'s one, close to 1024 : 110."),
            frame("nightly", false, [1, 10, 2], "<code>nightly</code> is behind its share again and gets another turn. It is never shut out."),
            frame("ticketd", false, [1, 11, 2], "<b>Conclusion.</b> Weights set how often each runnable task gets a turn. A sleeper costs nothing and is served soon after it wakes."),
        ];
    },
};

VIZ["t08-q-ticket"] = {
    title: "One 40 ms Ticket on a Shared Core",
    legend: [["lg-act", "ticket in progress"], ["lg-done", "ticket finished"]],
    options: [
        { value: "ten", label: "nightly at nice 10" },
        { value: "zero", label: "nightly at nice 0" },
    ],
    build(option = "ten") {
        const ten = option === "ten";
        const weights = [1024, 1024, ten ? 110 : 1024];
        const total = weights.reduce((a, b) => a + b, 0);
        const share = 1024 / total;
        const end = 40 / share;
        const times = [0];
        for (let t = 20; t < end - 0.5; t += 20) times.push(t);
        times.push(end);
        const frames = times.map((t) => {
            const got = Math.min(40, t * share);
            const done = t === end;
            return {
                stage: stackHTML(
                    rowHTML("weights", ["ticketd 1024", "boxoffice 1024", `nightly ${weights[2]}`]),
                    rowHTML("wall time", [`${done ? t.toFixed(1) : t} ms`]),
                    rowHTML("ticket CPU", [{ t: `${got.toFixed(1)} of 40 ms`, c: done ? "is-done" : "is-act" }])),
                note: t === 0 ? `All three are busy on one core. <code>ticketd</code>'s share is 1024 / ${total} = ${(100 * share).toFixed(1)}%.`
                    : done ? `<b>Conclusion.</b> The ticket needs ${end.toFixed(1)} ms of wall time, against 40 ms on a free core.`
                    : `After ${t} ms of wall time, <code>ticketd</code> has had about ${got.toFixed(1)} ms of CPU.`,
            };
        });
        return frames;
    },
};

VIZ["t08-q-load"] = {
    title: "The 1-Minute Load Climbs After a Disk Stall",
    legend: [["lg-out", "stuck in D"], ["lg-act", "runnable"]],
    build() {
        const frame = (t, note) => {
            const load = 9 - 8 * Math.exp(-t / 60);
            return {
                stage: stackHTML(
                    rowHTML("tasks", [{ t: "1 runnable", c: "is-act" }, { t: "8 in D", c: "is-out" }]),
                    rowHTML("seconds since stall", [String(t)]),
                    rowHTML("1-min load", [load.toFixed(2)])),
                note,
            };
        };
        const before = {
            stage: stackHTML(
                rowHTML("tasks", [{ t: "1 runnable", c: "is-act" }, { t: "0 in D", c: "is-ghost" }]),
                rowHTML("seconds since stall", ["-"]),
                rowHTML("1-min load", ["1.00"])),
            note: "Before the stall one task is busy and the load has settled at <code>1.00</code>.",
        };
        return [
            before,
            frame(0, "Eight tasks block on the disk and enter <code>D</code>. The count is now 9, but the average has not moved yet."),
            frame(30, "After 30 s the average has covered about 39% of the gap."),
            frame(60, "After 60 s it has covered about 63%: the load shows 6.06, not 9."),
            frame(120, "After 2 minutes it is close."),
            frame(180, "The CPUs are still idle. Only the count of waiting tasks is high."),
            frame(300, "<b>Conclusion.</b> The load approaches 9.00 over minutes. It measures demand including disk waits, not CPU use."),
        ];
    },
};
    }

    // ── Topic 9: Race Conditions and Locks ──
    {
const panes = (a, mem, b) => panesHTML([
    { title: "thread A", items: a, empty: "not started" },
    { title: "shared memory", items: mem },
    { title: "thread B", items: b, empty: "not started" },
]);

VIZ["t09-mutex-play"] = {
    title: "A Mutex Saves the Counter",
    legend: [["lg-act", "running"], ["lg-cmp", "asleep, waiting"], ["lg-done", "finished"]],
    build() {
        const act = (text) => ({ text, cls: "is-act" });
        const sleep = (text) => ({ text, cls: "is-cmp" });
        const done = (text) => ({ text, cls: "is-done" });
        const f = (a, count, owner, b, note) => ({ stage: panes(a, ["count = " + count, owner ? { text: "mutex: held by " + owner, cls: "is-act" } : { text: "mutex: free", cls: "is-done" }], b), note });
        return [
            f([], 41, "", [], "The counter holds <b>41</b>. Threads A and B each want to add 1. A mutex guards the counter."),
            f([act("lock()")], 41, "A", [], "A calls <code>lock()</code>. The mutex is free, so A takes it at once."),
            f([act("load: reg = 41")], 41, "A", [act("lock()")], "A loads 41. Now B calls <code>lock()</code>, and A holds the mutex."),
            f([act("load: reg = 41")], 41, "A", [sleep("asleep in lock()")], "B goes to sleep. It uses no CPU and it has <b>not</b> read the counter."),
            f([act("add: reg = 42")], 41, "A", [sleep("asleep in lock()")], "A adds 1 to its private copy. Even if A is paused here, B cannot get in."),
            f([act("store 42")], 42, "A", [sleep("asleep in lock()")], "A stores 42. The update is complete."),
            f([done("unlock()")], 42, "", [act("woken")], "A calls <code>unlock()</code>. The mutex is free and one sleeper is woken."),
            f([done("finished")], 42, "B", [act("lock() succeeds")], "B takes the mutex."),
            f([done("finished")], 42, "B", [act("load: reg = 42")], "B loads <b>42</b>, the fresh value, because it reads only after A has finished."),
            f([done("finished")], 43, "B", [act("store 43")], "B adds 1 and stores 43."),
            f([done("finished")], 43, "", [done("unlock()")], "<b>Conclusion.</b> The load happens inside the lock, so nobody works from a stale copy: the counter is <code>43</code>."),
        ];
    },
};

VIZ["t09-q-seat"] = {
    title: "Mira and Dev Book F7",
    legend: [["lg-act", "running"], ["lg-cmp", "waiting"], ["lg-done", "booked"], ["lg-out", "wrong or refused"]],
    options: [{ value: "none", label: "No lock" }, { value: "lock", label: "With seatLock" }],
    build(option = "none") {
        const c = (t, cls) => ({ t, c: cls });
        const f = (mira, seat, dev, lock, note) => ({
            stage: stackHTML(
                rowHTML("Mira's request", [mira]),
                rowHTML("seat F7", [seat === "." ? c("free  .", "is-done") : c("sold  X", "is-act")]),
                rowHTML("Dev's request", [dev]),
                rowHTML("seatLock", [lock]),
            ), note,
        });
        const wait = c("not started", "is-ghost");
        if (option === "none") {
            const no = c("not used", "is-ghost");
            return [
                f(wait, ".", wait, no, "Seat F7 is free. Both requests are on the way. No lock is used."),
                f(c("reads F7: sees .", "is-act"), ".", wait, no, "Mira's request reads the seat: <code>.</code>"),
                f(c("awaits disk, saw .", "is-cmp"), ".", wait, no, "Mira's request reaches <code>await</code> and steps aside."),
                f(c("awaits disk, saw .", "is-cmp"), ".", c("reads F7: sees .", "is-act"), no, "Dev's request runs on the same thread and also reads <code>.</code>"),
                f(c("writes X", "is-act"), "X", c("awaits disk, saw .", "is-cmp"), no, "Mira's request resumes, trusts what it saw, and writes <code>X</code>."),
                f(c("booked F7", "is-done"), "X", c("writes X", "is-out"), no, "Dev's request resumes. It still believes the seat is free and writes <code>X</code> again."),
                f(c("booked F7", "is-done"), "X", c("booked F7", "is-out"), no, "<b>Conclusion.</b> Two bookings, one seat: the check was stale by the time of the write."),
            ];
        }
        const held = (w) => c("held by " + w, "is-act");
        const free = c("free", "is-done");
        return [
            f(wait, ".", wait, free, "Seat F7 is free and so is <code>seatLock</code>."),
            f(c("takes seatLock", "is-act"), ".", wait, held("Mira"), "Mira's request takes the lock first."),
            f(c("reads F7: sees .", "is-act"), ".", c("queued for lock", "is-cmp"), held("Mira"), "Dev's request asks for the lock and must queue. It has read nothing yet."),
            f(c("awaits disk, saw .", "is-cmp"), ".", c("queued for lock", "is-cmp"), held("Mira"), "Mira's request waits for the disk. The lock stays held."),
            f(c("writes X", "is-act"), "X", c("queued for lock", "is-cmp"), held("Mira"), "Mira's request writes <code>X</code>."),
            f(c("booked F7", "is-done"), "X", c("takes seatLock", "is-act"), held("Dev"), "Mira's request is done and releases. Now Dev's request gets the lock."),
            f(c("booked F7", "is-done"), "X", c("reads F7: sees X", "is-act"), held("Dev"), "Dev's request reads the seat for the first time: <code>X</code>."),
            f(c("booked F7", "is-done"), "X", c("sold out", "is-out"), free, "<b>Conclusion.</b> Check and write sit inside one lock, so exactly one customer gets F7."),
        ];
    },
};

VIZ["t09-q-counter"] = {
    title: "Two Threads, Three Increments Each",
    legend: [["lg-act", "this step"], ["lg-out", "work overwritten"], ["lg-done", "final value"]],
    options: [{ value: "rounds", label: "In step: ends at 3" }, { value: "worst", label: "One stale store: ends at 2" }],
    build(option = "rounds") {
        const plans = {
            rounds: [["A", "load"], ["B", "load"], ["A", "store"], ["B", "store"], ["A", "load"], ["B", "load"], ["A", "store"], ["B", "store"], ["A", "load"], ["B", "load"], ["A", "store"], ["B", "store"]],
            worst: [["A", "load"], ["B", "load"], ["B", "store"], ["B", "load"], ["B", "store"], ["A", "store"], ["B", "load"], ["A", "load"], ["A", "store"], ["A", "load"], ["A", "store"], ["B", "store"]],
        };
        let count = 0;
        const reg = { A: "-", B: "-" };
        const made = { A: 0, B: 0 };
        const view = (who, label, done) => stackHTML(
            rowHTML("thread A", [{ t: "copy " + reg.A, c: who === "A" ? "is-act" : "" }, { t: made.A + " of 3 stored", c: "" }]),
            rowHTML("counter", [{ t: String(count), c: done ? "is-done" : "is-act" }]),
            rowHTML("thread B", [{ t: "copy " + reg.B, c: who === "B" ? "is-act" : "" }, { t: made.B + " of 3 stored", c: "" }]),
            rowHTML("step", [label]),
        );
        const frames = [{ stage: view("", "start", false), note: "The counter is 0. Each thread will do three rounds of <b>load</b> then <b>store</b>." }];
        plans[option].forEach(([who, what]) => {
            let note;
            if (what === "load") {
                reg[who] = count;
                note = `${who} loads <code>${count}</code> into its private copy.`;
            } else {
                const before = count;
                count = reg[who] + 1;
                made[who]++;
                note = count <= before ? `${who} stores <code>${count}</code> over ${before}: work is overwritten.` : `${who} stores <code>${count}</code>.`;
            }
            frames.push({ stage: view(who, who + ": " + what, false), note });
        });
        frames.push({ stage: view("", "end", true), note: `<b>Conclusion.</b> Six increments ran and the counter is <code>${count}</code>.` });
        return frames;
    },
};
    }

    // ── Topic 10: Semaphores and Condition Variables ──
    {
VIZ["t10-buffer-run"] = {
    title: "The Queue Fills and Drains",
    legend: [["lg-act", "changing now"], ["lg-done", "job waiting"], ["lg-out", "asleep"]],
    build() {
        // free / waiting are the two semaphore values; by default they follow the queue.
        const frame = (jobs, hot, prod, cons, note, free = 8 - jobs.length, waiting = jobs.length) => {
            const cells = Array.from({ length: 8 }, (_, i) => (jobs[i] === undefined ? "-" : String(jobs[i])));
            const marks = {};
            jobs.forEach((_, i) => { marks[i] = "is-done"; });
            if (hot >= 0) marks[hot] = "is-active";
            const chip = (p) => ({ t: p[0], c: p[1] });
            return { stage: stackHTML(rowHTML("boxoffice", [chip(prod)]), rowHTML("queue (head on the left)", cellsHTML(cells, marks)), rowHTML("ticketd", [chip(cons)]), rowHTML("semaphores", ["empty = " + free, "full = " + waiting])), note };
        };
        const run = ["running", "is-act"], idle = ["busy elsewhere", ""], sleepFull = ["asleep on full", "is-out"], sleepEmpty = ["asleep on empty", "is-out"];
        const q = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
        return [
            frame([], -1, idle, ["starting", ""], "The queue is empty: <code>empty = 8</code>, <code>full = 0</code>."),
            frame([], -1, idle, sleepFull, "<code>ticketd</code> calls <code>wait(full)</code>. The value is 0, so it sleeps."),
            frame([417], 0, run, sleepFull, "A booking is paid. <code>boxoffice</code> takes a free slot, locks, writes job 417 and unlocks.", 7, 0),
            frame([417], -1, idle, ["woken", "is-act"], "<code>post(full)</code> wakes <code>ticketd</code>."),
            frame([], -1, idle, ["renders 417", "is-act"], "<code>ticketd</code> removes job 417, then posts <code>empty</code>. Rendering takes 40 ms of CPU."),
            frame(q(418, 420), 2, run, ["renders 417", "is-act"], "The premiere sale starts. Jobs 418 to 420 arrive during that render."),
            frame(q(418, 425), 7, run, ["renders 417", "is-act"], "Jobs keep coming. All 8 slots are taken: <code>empty = 0</code>."),
            frame(q(418, 425), -1, sleepEmpty, ["renders 417", "is-act"], "<code>boxoffice</code>'s producer thread calls <code>wait(empty)</code> for job 426 and sleeps. This is back-pressure."),
            frame(q(419, 425), -1, sleepEmpty, ["takes 418", "is-act"], "<code>ticketd</code> finishes 417 and takes job 418 from the head.", 0, 7),
            frame(q(419, 425), -1, ["woken", "is-act"], ["renders 418", "is-act"], "<code>post(empty)</code> wakes the producer."),
            frame(q(419, 426), 7, run, ["renders 418", "is-act"], "The producer writes job 426 into the freed slot."),
            frame(q(419, 426), -1, idle, ["renders 418", "is-act"], "<b>Conclusion.</b> Each side sleeps only when it cannot make progress, and each post wakes the other side."),
        ];
    },
};

VIZ["t10-q-stolen"] = {
    title: "One Job, Two Workers",
    legend: [["lg-act", "running"], ["lg-out", "wrong"], ["lg-done", "correct"]],
    options: [{ value: "if", label: "if (count === 0)" }, { value: "while", label: "while (count === 0)" }],
    build(option = "if") {
        const loop = option === "while";
        const code = [(loop ? "while" : "if") + " (count === 0) wait(notEmpty);", "job = take();", "render(job);"];
        const frame = (count, t1, t2, line, note) => ({
            stage: splitHTML(stackHTML(rowHTML("queue", [count ? "job 417" : "empty"]), rowHTML("T1", [t1]), rowHTML("T2", [t2])), "worker", code, line < 0 ? {} : { [line]: "is-act" }),
            note,
        });
        const c = (t, k = "") => ({ t, c: k });
        const out = [
            frame(0, c("about to check"), c("not started"), -1, "The queue is empty."),
            frame(0, c("asleep"), c("not started"), 0, "T1 finds nothing and waits. The mutex is free while it sleeps."),
            frame(1, c("asleep"), c("not started"), -1, "<code>boxoffice</code> adds job 417 under the mutex."),
            frame(1, c("woken, needs mutex"), c("not started"), -1, "It signals. T1 is ready to run but does not hold the mutex yet."),
            frame(1, c("woken, needs mutex"), c("holds mutex", "is-act"), 0, "T2 arrives, gets the mutex first and sees one job."),
            frame(0, c("woken, needs mutex"), c("renders 417", "is-done"), 1, "T2 takes job 417. The queue is empty again."),
        ];
        if (loop) {
            out.push(frame(0, c("checks again", "is-act"), c("renders 417", "is-done"), 0, "T1 gets the mutex. The <code>while</code> test runs again: count is 0."));
            out.push(frame(0, c("asleep", "is-done"), c("renders 417", "is-done"), 0, "<b>Conclusion.</b> T1 goes back to sleep. The stolen wake-up costs one extra test and nothing breaks."));
        } else {
            out.push(frame(0, c("takes from empty", "is-out"), c("renders 417", "is-done"), 1, "T1 gets the mutex and goes straight past the <code>if</code>."));
            out.push(frame(0, c("renders undefined value", "is-out"), c("renders 417", "is-done"), 2, "<b>Conclusion.</b> T1 assumed the wake-up meant a job was there. It did not."));
        }
        return out;
    },
};

VIZ["t10-q-permits"] = {
    title: "Five Jobs, Three Permits",
    legend: [["lg-act", "rendering"], ["lg-out", "asleep"], ["lg-done", "finished"]],
    build() {
        const frame = (time, value, run, sleep, done, note) => ({
            stage: stackHTML(rowHTML("time", [time + " ms"]), rowHTML("value", [String(value)]), rowHTML("rendering", run.length ? run.map((t) => ({ t, c: "is-act" })) : ["nobody"]), rowHTML("asleep", sleep.length ? sleep.map((t) => ({ t, c: "is-out" })) : ["nobody"]), rowHTML("finished", done.length ? done.map((t) => ({ t, c: "is-done" })) : ["none"])),
            note,
        });
        return [
            frame(0, 3, [], [], [], "The semaphore starts at 3."),
            frame(0, 2, ["J1"], [], [], "J1 calls <code>wait</code> and passes."),
            frame(0, 0, ["J1", "J2", "J3"], [], [], "J2 and J3 pass too. No permit is left."),
            frame(0, 0, ["J1", "J2", "J3"], ["J4", "J5"], [], "J4 and J5 find 0 and sleep."),
            frame(40, 0, ["J2", "J3", "J4"], ["J5"], ["J1"], "J1 posts. The permit goes to J4."),
            frame(40, 0, ["J3", "J4", "J5"], [], ["J1", "J2"], "J2 posts. The permit goes to J5."),
            frame(40, 1, ["J4", "J5"], [], ["J1", "J2", "J3"], "J3 posts. Nobody waits, so the value becomes 1."),
            frame(80, 3, [], [], ["J1", "J2", "J3", "J4", "J5"], "<b>Conclusion.</b> J4 and J5 finish at 80 ms and the value is back at 3."),
        ];
    },
};

VIZ["t10-q-lost"] = {
    title: "Where Does the Ring Go?",
    legend: [["lg-act", "running"], ["lg-out", "stuck"], ["lg-done", "served"]],
    options: [{ value: "broken", label: "Bell value never changes" }, { value: "fixed", label: "Each ring adds 1" }],
    build(option = "broken") {
        const fixed = option === "fixed";
        const code = ["seen = bell", "if (flag == 0)", "  sleep while bell == " + (fixed ? "seen" : "0"), "render()"];
        const frame = (flag, bell, cons, prod, line, note) => ({
            stage: splitHTML(stackHTML(rowHTML("flag", [String(flag)]), rowHTML("bell", [String(bell)]), rowHTML("consumer", [cons]), rowHTML("producer", [prod])), "consumer", code, line < 0 ? {} : { [line]: "is-act" }),
            note,
        });
        const c = (t, k = "") => ({ t, c: k });
        const b = fixed ? 1 : 0;
        const out = [
            frame(0, 0, c("starting"), c("idle"), -1, "No job yet: flag 0, bell 0."),
            frame(0, 0, c("seen = 0", "is-act"), c("idle"), 0, "The consumer notes the bell value."),
            frame(0, 0, c("flag is 0", "is-act"), c("idle"), 1, "It checks the flag and decides to sleep. It has not slept yet."),
            frame(1, 0, c("not asleep yet"), c("sets flag", "is-act"), 1, "The producer runs in the gap and sets the flag."),
            frame(1, b, c("not asleep yet"), c("rings", "is-act"), 1, fixed ? "It adds 1 to the bell, then notifies. Nobody is asleep yet, but the bell now reads 1." : "It notifies. Nobody is asleep, so nothing happens."),
        ];
        if (fixed) {
            out.push(frame(1, 1, c("sleep refused", "is-act"), c("done"), 2, "The bell is 1, not 0: <code>Atomics.wait</code> returns <code>not-equal</code>."));
            out.push(frame(1, 1, c("renders", "is-done"), c("done"), 3, "<b>Conclusion.</b> A ring in the gap changes the value, so the sleep does not happen."));
        } else {
            out.push(frame(1, 0, c("asleep", "is-out"), c("done"), 2, "The bell is still 0, so the consumer goes to sleep."));
            out.push(frame(1, 0, c("asleep for ever", "is-out"), c("done"), 2, "<b>Conclusion.</b> The job is ready and the only ring is gone: a lost wakeup."));
        }
        return out;
    },
};
    }

    // ── Topic 11: Deadlock ──
    {
/* shared by the animations of this topic */
const abbaNodes = {
    b: { x: 20, y: 30, w: 120, h: 40, label: "booking" },
    s: { x: 240, y: 30, w: 140, h: 40, label: "seatLock" },
    p: { x: 20, y: 150, w: 120, h: 40, label: "paymentLock" },
    r: { x: 240, y: 150, w: 140, h: 40, label: "refund" },
};
const abbaEdges = [
    { a: "s", b: "b", label: "held by" },
    { a: "p", b: "r", label: "held by" },
    { a: "b", b: "p", label: "wants" },
    { a: "r", b: "s", label: "wants" },
];

VIZ["t11-abba-steps"] = {
    title: "How booking and refund lock each other up",
    legend: [["lg-act", "acting now"], ["lg-done", "owns a lock"], ["lg-out", "stuck"]],
    build() {
        const code = [
            "booking: lock(seatLock)",
            "booking: lock(paymentLock)",
            "refund:  lock(paymentLock)",
            "refund:  lock(seatLock)",
        ];
        const bSleep = [44, 90, "asleep"], rSleep = [346, 208, "asleep"];
        const hidden = { "s>b": "hide", "p>r": "hide", "b>p": "hide", "r>s": "hide" };
        const frame = (n, e, marks, note, sleepers = [], caps = []) => ({
            stage: splitHTML(
                scene(400, 220, abbaNodes, abbaEdges, { n, e: Object.assign({}, hidden, e), caps: caps.concat(sleepers) }),
                "the two paths", code, marks),
            note,
        });
        return [
            frame({}, {}, {}, "Two threads and two free locks. Booking and refund take them in <b>opposite</b> orders."),
            frame({ b: "n-act" }, {}, { 0: "is-act" }, "Booking runs <code>lock(seatLock)</code>. The lock is free."),
            frame({ b: "n-done", s: "n-done" }, { "s>b": "e-done" }, { 0: "is-done" }, "An arrow from lock to thread means <b>held by</b>. Booking owns <code>seatLock</code>."),
            frame({ b: "n-done", s: "n-done", r: "n-act" }, { "s>b": "e-done" }, { 0: "is-done", 2: "is-act" }, "The scheduler switches to the refund thread. It runs <code>lock(paymentLock)</code>."),
            frame({ b: "n-done", s: "n-done", r: "n-done", p: "n-done" }, { "s>b": "e-done", "p>r": "e-done" }, { 0: "is-done", 2: "is-done" }, "Refund owns <code>paymentLock</code>. Each thread holds one lock. Nothing is wrong yet."),
            frame({ b: "n-act", s: "n-done", r: "n-done", p: "n-done" }, { "s>b": "e-done", "p>r": "e-done", "b>p": "e-act" }, { 1: "is-act", 2: "is-done" }, "Booking asks for <code>paymentLock</code>. An arrow from thread to lock means <b>wants</b>."),
            frame({ b: "n-cmp", s: "n-done", r: "n-done", p: "n-done" }, { "s>b": "e-done", "p>r": "e-done", "b>p": "e-act" }, { 1: "is-cmp", 2: "is-done" }, "It is taken, so booking <b>sleeps</b> and keeps <code>seatLock</code>.", [bSleep]),
            frame({ b: "n-cmp", s: "n-done", r: "n-act", p: "n-done" }, { "s>b": "e-done", "p>r": "e-done", "b>p": "e-act", "r>s": "e-act" }, { 1: "is-cmp", 3: "is-act" }, "Refund asks for <code>seatLock</code>. Booking holds it.", [bSleep]),
            frame({ b: "n-out", s: "n-out", r: "n-out", p: "n-out" }, { "s>b": "e-act", "p>r": "e-act", "b>p": "e-act", "r>s": "e-act" }, { 1: "is-out", 3: "is-out" }, "Refund sleeps too. Follow the arrows: booking, <code>paymentLock</code>, refund, <code>seatLock</code>, booking. A <b>cycle</b>.", [bSleep, rSleep], [[200, 114, "cycle"]]),
            frame({ b: "n-out", s: "n-out", r: "n-out", p: "n-out" }, { "s>b": "e-act", "p>r": "e-act", "b>p": "e-act", "r>s": "e-act" }, { 1: "is-out", 3: "is-out" }, "<b>Conclusion.</b> Only a sleeping thread could release the lock the other needs. The wait never ends, and no CPU is used.", [[44, 90, "0 CPU"], [346, 208, "0 CPU"]], [[200, 114, "deadlock"]]),
        ];
    },
};

VIZ["t11-q-fix"] = {
    title: "Three proposed fixes on the same overlap",
    legend: [["lg-act", "acting now"], ["lg-done", "progress"], ["lg-out", "stuck"]],
    options: [
        { value: "recursive", label: "Recursive mutexes" },
        { value: "retry", label: "Retry while holding" },
        { value: "order", label: "One lock order" },
    ],
    build(option = "recursive") {
        const f = (bHold, bState, rHold, rState, note) => ({
            stage: stackHTML(
                rowHTML("booking", [{ t: "holds " + bHold, c: bHold === "nothing" ? "" : "is-done" }, bState]),
                rowHTML("refund", [{ t: "holds " + rHold, c: rHold === "nothing" ? "" : "is-done" }, rState])),
            note,
        });
        const act = (t) => ({ t, c: "is-act" });
        const wait = (t) => ({ t, c: "is-cmp" });
        const bad = (t) => ({ t, c: "is-out" });
        const ok = (t) => ({ t, c: "is-done" });
        if (option === "recursive") return [
            f("nothing", "starting", "nothing", "starting", "Both mutexes are now <b>recursive</b>: an owner may lock one again."),
            f("seat", act("locks seat"), "nothing", "ready", "Booking takes <code>seatLock</code>."),
            f("seat", "running", "payment", act("locks payment"), "Refund takes <code>paymentLock</code>."),
            f("seat", wait("wants payment"), "payment", "running", "Booking is <b>not</b> the owner of <code>paymentLock</code>, so recursion does not help."),
            f("seat", wait("wants payment"), "payment", wait("wants seat"), "Refund is not the owner of <code>seatLock</code> either."),
            f("seat", bad("stuck"), "payment", bad("stuck"), "<b>Conclusion.</b> All four conditions still hold. Recursion only cures a thread that blocks on itself."),
        ];
        if (option === "retry") return [
            f("seat", act("locks seat"), "nothing", "ready", "Booking takes <code>seatLock</code>."),
            f("seat", "running", "payment", act("locks payment"), "Refund takes <code>paymentLock</code>."),
            f("seat", wait("timed wait: payment"), "payment", wait("timed wait: seat"), "Each waits for the second lock with a deadline, <b>keeping</b> the first."),
            f("seat", bad("timed out"), "payment", wait("timed wait: seat"), "Booking's deadline passes. It still holds <code>seatLock</code>."),
            f("seat", act("tries again"), "payment", bad("timed out"), "Refund times out too. Neither gave anything back."),
            f("seat", wait("timed wait: payment"), "payment", wait("timed wait: seat"), "The same picture as before. The loop has not been cut."),
            f("seat", bad("no progress"), "payment", bad("no progress"), "<b>Conclusion.</b> A timeout helps only if the thread releases what it holds, then retries after a random pause."),
        ];
        return [
            f("nothing", "starting", "nothing", "starting", "Refund now takes <code>seatLock</code> <b>first</b>, like booking."),
            f("seat", act("locks seat"), "nothing", "ready", "Booking takes <code>seatLock</code>."),
            f("seat", "running", "nothing", wait("wants seat"), "Refund wants <code>seatLock</code> and sleeps. It holds <b>nothing</b>, so it blocks nobody."),
            f("seat and payment", ok("has both"), "nothing", wait("wants seat"), "Booking takes <code>paymentLock</code>. It is free."),
            f("nothing", ok("done"), "seat", act("wakes"), "Booking finishes and unlocks. Refund gets <code>seatLock</code>."),
            f("nothing", ok("done"), "seat and payment", ok("has both"), "Refund takes <code>paymentLock</code>."),
            f("nothing", ok("done"), "nothing", ok("done"), "<b>Conclusion.</b> Both finish. No arrow goes from payment back to seat, so no loop can form."),
        ];
    },
};

VIZ["t11-q-pool"] = {
    title: "5 tasks, each needs 3 connections",
    legend: [["lg-act", "just taken"], ["lg-done", "task finished"], ["lg-out", "stuck"]],
    options: [
        { value: "ten", label: "Pool of 10" },
        { value: "eleven", label: "Pool of 11" },
        { value: "atonce", label: "All 3 at once, pool of 10" },
    ],
    build(option = "ten") {
        const f = (held, free, note, marks = {}) => ({
            stage: stackHTML(
                rowHTML("tasks hold", held.map((n, i) => ({ t: `T${i + 1}: ${n}`, c: marks[i] || "" }))),
                rowHTML("free in pool", [{ t: String(free), c: free ? "is-done" : "is-out" }])),
            note,
        });
        const all = (c) => ({ 0: c, 1: c, 2: c, 3: c, 4: c });
        if (option === "atonce") return [
            f([0, 0, 0, 0, 0], 10, "A task now takes <b>3 connections in one step</b>, or none."),
            f([3, 0, 0, 0, 0], 7, "T1 takes 3.", { 0: "is-act" }),
            f([3, 3, 0, 0, 0], 4, "T2 takes 3.", { 1: "is-act" }),
            f([3, 3, 3, 0, 0], 1, "T3 takes 3. One connection is left.", { 2: "is-act" }),
            f([3, 3, 3, 0, 0], 1, "T4 asks for 3 and waits, <b>holding nothing</b>. So does T5.", { 3: "is-cmp", 4: "is-cmp" }),
            f([0, 3, 3, 0, 0], 4, "T1 finishes its booking and returns 3.", { 0: "is-done" }),
            f([0, 3, 3, 3, 0], 1, "T4 can now take 3.", { 0: "is-done", 3: "is-act" }),
            f([0, 0, 0, 0, 0], 10, "<b>Conclusion.</b> Every task finishes in turn. With no hold and wait, a pool of 10 is safe.", all("is-done")),
        ];
        const total = option === "ten" ? 10 : 11;
        const frames = [
            f([0, 0, 0, 0, 0], total, `The pool has <b>${total}</b> connections. Tasks take one at a time, in turn.`),
            f([1, 0, 0, 0, 0], total - 1, "T1 takes one.", { 0: "is-act" }),
            f([1, 1, 1, 1, 1], total - 5, "Every task has one."),
            f([2, 2, 1, 1, 1], total - 7, "Second round: T1 and T2 take another.", { 0: "is-act", 1: "is-act" }),
            f([2, 2, 2, 2, 2], total - 10, "Every task holds 2 and needs 1 more."),
        ];
        if (option === "ten") {
            frames.push(f([2, 2, 2, 2, 2], 0, "All five ask for a third. The pool is <b>empty</b>.", all("is-cmp")));
            frames.push(f([2, 2, 2, 2, 2], 0, "<b>Conclusion.</b> No task can finish, so none returns anything: deadlock with 10.", all("is-out")));
        } else {
            frames.push(f([3, 2, 2, 2, 2], 0, "The 11th connection goes to T1. It now has all 3.", { 0: "is-act" }));
            frames.push(f([0, 2, 2, 2, 2], 3, "T1 finishes and returns 3.", { 0: "is-done" }));
            frames.push(f([0, 3, 3, 3, 2], 0, "Three more tasks get their third.", { 0: "is-done", 1: "is-act", 2: "is-act", 3: "is-act" }));
            frames.push(f([0, 0, 0, 0, 0], 11, "<b>Conclusion.</b> <code>5 × (3 − 1) + 1 = 11</code>: one spare guarantees that somebody finishes.", all("is-done")));
        }
        return frames;
    },
};
    }

    // ── Topic 12: Virtual Memory and Address Spaces ──
    {
const regions = ["kernel half", "stack", "libc.so.6", "large mapping", "heap", "data + BSS", "text (code)", "address 0"];

/* one row per region, high addresses first; st: { region: [perms, state, cls] } */
function spaceTable(st) {
    const rows = [["region", "may", "now"]];
    const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };
    regions.forEach((name, i) => {
        const [perms, state, cls] = st[name] || ["", "not mapped", "is-empty"];
        rows.push([name, perms || "-", state]);
        for (let c = 0; c < 3; c++) if (cls) marks[(i + 1) + "," + c] = cls;
    });
    return dataGridHTML(rows, marks);
}

VIZ["t12-life"] = {
    title: "The Life of One Address Space",
    legend: [["lg-act", "changing now"], ["lg-done", "usable"], ["lg-out", "fault"]],
    build() {
        const st = { "kernel half": ["kernel only", "out of reach", ""] };
        const frames = [];
        const snap = (note, change = {}) => {
            const view = Object.assign({}, st, change);
            frames.push({ stage: spaceTable(view), note });
        };
        const set = (name, perms, state, note) => {
            snap(note, { [name]: [perms, state, "is-act"] });
            st[name] = [perms, state, "is-done"];
        };
        snap("A new program is about to start. Only the kernel half is there.");
        set("text (code)", "r x", "program file", "<code>exec</code> maps the machine code of the program: read and execute, no writing.");
        set("data + BSS", "r w", "globals", "Global variables get their own region: read and write.");
        set("stack", "r w", "main()", "A stack region is made near the top. <code>main()</code> gets the first frame.");
        set("libc.so.6", "r x, r w", "shared code", "The dynamic loader maps the C library. Its code pages are shared with other processes.");
        set("stack", "r w", "main() → draw()", "A function call pushes a frame. The stack grows <b>down</b>.");
        set("heap", "r w", "64 B used", "A small <code>malloc(64)</code> is served from the heap.");
        set("large mapping", "r w", "4 MiB, 1 page in RAM", "<code>malloc</code> of 4 MiB gets its own region. Only the page with <code>malloc</code>'s own small header is in RAM.");
        set("large mapping", "r w", "4 MiB, 2 pages in RAM", "A write far into the region causes a page fault. The kernel gives a frame and the write goes on.");
        snap("The program now reads through a <code>NULL</code> pointer: address 0.", { "address 0": ["-", "read attempted", "is-act"] });
        snap("No region holds address 0, so the kernel sends <code>SIGSEGV</code>.", { "address 0": ["-", "SIGSEGV", "is-out"] });
        snap("<b>Conclusion.</b> The process is a list of regions with permissions. Touching inside the rules works; anything else ends in SIGSEGV (status 139).", { "address 0": ["-", "killed: 139", "is-out"] });
        return frames;
    },
};

VIZ["t12-q-fork"] = {
    title: "Where Does the Child's Write Go?",
    legend: [["lg-act", "changing"], ["lg-done", "result"], ["lg-out", "wrong"]],
    options: [
        { value: "wrong", label: "Same address, same memory (wrong)" },
        { value: "right", label: "Each process has its own map" },
    ],
    build(option = "wrong") {
        const frame = (p, c, ram, note) => ({
            stage: stackHTML(
                rowHTML("parent map", p),
                rowHTML("child map", c),
                rowHTML("RAM", ram)),
            note,
        });
        const none = [{ t: "no child yet", c: "is-ghost" }];
        const toOne = ["address A → frame 1"];
        const one = (v, c = "") => [{ t: "frame 1: " + v, c }];
        if (option === "wrong") {
            const shared = [{ t: "address A", c: "is-act" }];
            return [
                frame(["address A"], none, one("."), "Seat F7 is free. The guess: <code>A</code> is one place in RAM."),
                frame(["address A"], shared, one("."), "<code>fork()</code> makes the child. It sees <code>A</code> too."),
                frame(["address A"], shared, one(".", "is-act"), "The child is about to write <code>X</code> at <code>A</code>."),
                frame(["address A"], shared, one("X", "is-act"), "The guess says the one box changes."),
                frame([{ t: "expects X", c: "is-out" }], shared, one("X"), "So the parent should read <code>X</code>."),
                frame([{ t: "really reads .", c: "is-out" }], shared, one("X"), "The real program prints a dot. The picture is wrong."),
                frame([{ t: "guess failed", c: "is-out" }], shared, [{ t: "one box was never true", c: "is-out" }], "<b>Conclusion.</b> An address is not a place in RAM. It needs a process to have a meaning."),
            ];
        }
        const two = (child, cls = "") => [{ t: "frame 1: ." }, { t: "frame 2: " + child, c: cls }];
        return [
            frame(toOne, none, one("."), "Seat F7 is free. The parent's table maps <code>A</code> to frame 1."),
            frame(toOne, [{ t: "address A → frame 1", c: "is-act" }], one("."), "<code>fork()</code> copies the map. Both point at frame 1, read-only for now."),
            frame(toOne, [{ t: "writes X at A", c: "is-act" }], one(".", "is-cmp"), "The child writes. The CPU stops because the page is read-only."),
            frame(toOne, [{ t: "address A → frame 1", c: "is-cmp" }], two(".", "is-act"), "The kernel copies the page into a new frame."),
            frame(toOne, [{ t: "address A → frame 2", c: "is-act" }], two("."), "Only the child's table changes. The address is still <code>A</code>."),
            frame(toOne, [{ t: "address A → frame 2", c: "is-done" }], two("X", "is-act"), "The write now lands in frame 2."),
            frame([{ t: "reads . at A", c: "is-done" }], [{ t: "reads X at A", c: "is-done" }], two("X", "is-done"), "<b>Conclusion.</b> Same address, two maps, two frames. The parent still sees a dot."),
        ];
    },
};

VIZ["t12-q-access"] = {
    title: "Check Six Accesses Against the Map",
    legend: [["lg-act", "checking"], ["lg-done", "allowed"], ["lg-out", "SIGSEGV"]],
    build() {
        const map = [["code", "r x"], ["data", "r w"], ["heap", "r w"], ["libc", "r x"], ["stack", "r w"]];
        const cases = [
            ["read 0x0", -1, "SEGV_MAPERR", "No region holds address 0."],
            ["write 0x00401000", 0, "SEGV_ACCERR", "It is in the code region, which has no <code>w</code>."],
            ["write 0x03000010", 2, "ok", "It is in the heap, which has <code>w</code>."],
            ["execute 0x03000010", 2, "SEGV_ACCERR", "Same place, but the heap has no <code>x</code>."],
            ["read 0x05000000", -1, "SEGV_MAPERR", "It lies above the heap and in no other region."],
            ["write 0x7ffbfffffff8", 4, "ok, stack grows", "It is just below the stack and within the limit."],
        ];
        const done = [];
        const draw = (cur, row, cls) => stackHTML(
            rowHTML("access", [{ t: cur, c: "is-act" }]),
            dataGridHTML([["region", "may"], ...map], Object.assign({ "0,0": "is-head", "0,1": "is-head" },
                row < 0 ? {} : { [(row + 1) + ",0"]: cls, [(row + 1) + ",1"]: cls })),
            rowHTML("results", done.length ? done.map((d) => ({ t: d[0], c: d[1] })) : [{ t: "none yet", c: "is-ghost" }]));
        const frames = [{ stage: draw("start", -1, ""), note: "Five regions. Every access needs a region and the right letter." }];
        cases.forEach(([name, row, result, why], i) => {
            const good = result.startsWith("ok");
            frames.push({ stage: draw(name, row, "is-act"), note: "Access " + (i + 1) + ": <code>" + name + "</code>. Find its region." });
            done.push([(i + 1) + ": " + result, good ? "is-done" : "is-out"]);
            frames.push({ stage: draw(name, row, good ? "is-done" : "is-out"), note: why + " Result: <b>" + result + "</b>." });
        });
        frames.push({ stage: draw("all checked", -1, ""), note: "<b>Conclusion.</b> Two checks decide every case: is there a region, and does it allow this action?" });
        return frames;
    },
};
    }

    // ── Topic 13: Paging, the TLB and Page Faults ──
    {
VIZ["t13-access"] = {
    title: "Three Memory Accesses Through the MMU",
    legend: [["lg-act", "being used"], ["lg-done", "found"], ["lg-out", "fault"]],
    build() {
        const f = (va, tlb, table, ram, note, pill) => ({
            stage: stackHTML(
                rowHTML("address", [va]),
                rowHTML("TLB", tlb),
                rowHTML("page table", table),
                rowHTML("result", [pill || ram])
            ),
            note,
        });
        const t = (hl = {}, p2 = "–") => [0, 1, 2, 3].map((p) => ({ t: `page ${p} → ${p === 2 ? p2 : "frame " + [5, 2, 0, 9][p]}`, c: hl[p] || "" }));
        const e3 = { t: "3 → 9", c: "" };
        const empty = [{ t: "empty", c: "is-ghost" }];
        const wait = { t: "waiting", c: "is-ghost" };
        return [
            f("none yet", empty, t(), wait, "The toy machine: 4 KiB pages, an empty TLB and a table with page 2 not present."),
            f({ t: "0x3A7C", c: "is-act" }, empty, t(), wait, "The program reads <code>0x3A7C</code>: <b>page 3</b>, offset <code>0xA7C</code>."),
            f({ t: "0x3A7C", c: "is-act" }, [{ t: "no page 3: miss", c: "is-cmp" }], t(), wait, "The MMU looks in the TLB first. Page 3 is not there: a <b>TLB miss</b>."),
            f({ t: "0x3A7C", c: "is-act" }, empty, t({ 3: "is-act" }), wait, "The hardware walks the page table and finds page 3 → frame 9."),
            f({ t: "0x3A7C", c: "is-act" }, [{ ...e3, c: "is-done" }], t({ 3: "is-done" }), { t: "0x9A7C", c: "is-done" }, "The answer goes into the TLB. The read goes to <code>0x9A7C</code>."),
            f({ t: "0x3A80", c: "is-act" }, [{ ...e3, c: "is-done" }], t(), { t: "0x9A80", c: "is-done" }, "Next, <code>0x3A80</code>: same page. A <b>TLB hit</b>, so the table is not read."),
            f({ t: "0x2010", c: "is-act" }, [e3, { t: "no page 2: miss", c: "is-cmp" }], t({ 2: "is-act" }), wait, "Now the program <b>writes</b> to <code>0x2010</code>: page 2. The TLB misses, so the table is walked."),
            f({ t: "0x2010", c: "is-act" }, [e3], t({ 2: "is-out" }), { t: "page fault", c: "is-out" }, "Page 2 is not present. The CPU cannot continue and enters the kernel."),
            f({ t: "0x2010", c: "is-cmp" }, [e3], t({ 2: "is-act" }, "frame 7"), { t: "kernel fixes the entry", c: "is-act" }, "Suppose page 2 is allowed memory, never touched. The kernel takes a free frame (here 7), zeroes it and fills the entry."),
            f({ t: "0x2010", c: "is-act" }, [e3, { t: "2 → 7", c: "is-done" }], t({ 2: "is-done" }, "frame 7"), { t: "0x7010", c: "is-done" }, "The same write instruction runs again. It now translates to <code>0x7010</code>."),
            f("done", [e3, { t: "2 → 7", c: "" }], t({}, "frame 7"), { t: "program continues", c: "is-done" }, "<b>Conclusion.</b> TLB first, then the page table, and only if that fails, the kernel."),
        ];
    },
};

VIZ["t13-q-translate"] = {
    title: "Where Do the Three Addresses Go?",
    legend: [["lg-act", "current"], ["lg-done", "translated"], ["lg-out", "fails"]],
    options: [
        { value: "half", label: "Split in half" },
        { value: "bits", label: "Cut at 12 bits" },
    ],
    build(option = "half") {
        const good = option === "bits";
        const rows = good
            ? [["0x3A7C", "3", "A7C", "0x9A7C"], ["0x1FFF", "1", "FFF", "0x2FFF"], ["0x2010", "2", "010", "page fault"]]
            : [["0x3A7C", "0x3A", "7C", "no such page"], ["0x1FFF", "0x1F", "FF", "no such page"], ["0x2010", "0x20", "10", "no such page"]];
        const frame = (done, step, note) => {
            const data = [["address", "page", "offset", "result"]];
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
            rows.forEach((r, i) => {
                const cur = i === done;
                data.push([r[0], i < done || (cur && step > 0) ? r[1] : "?", i < done || (cur && step > 0) ? r[2] : "?", i < done || (cur && step > 1) ? r[3] : "?"]);
                if (cur) marks[`${i + 1},0`] = "is-act";
                if (i < done || (cur && step > 1)) marks[`${i + 1},3`] = !good || r[3] === "page fault" ? "is-out" : "is-done";
            });
            return { stage: dataGridHTML(data, marks), note };
        };
        const out = [frame(-1, 0, good ? "Cut each address after the top 4 bits: 12 offset bits stay." : "Try cutting each address into two hex digits and two hex digits.")];
        rows.forEach((r, i) => {
            out.push(frame(i, 1, `<code>${r[0]}</code> gives page <b>${r[1]}</b> and offset <b>${r[2]}</b>.`));
            out.push(frame(i, 2, good ? (r[3] === "page fault" ? "Page 2 is not present, so the CPU raises a <b>page fault</b>." : `The frame replaces the page number: <code>${r[3]}</code>.`) : `Page <code>${r[1]}</code> is beyond the last page, <code>0x0F</code>.`));
        });
        out.push(frame(3, 0, good ? "<b>Conclusion.</b> Page size fixes the cut: 4 KiB means 12 offset bits." : "<b>Conclusion.</b> This cut is for 256-byte pages, so every lookup is wrong."));
        return out;
    },
};

VIZ["t13-q-prefault"] = {
    title: "When Are the Faults Paid?",
    legend: [["lg-act", "faulting now"], ["lg-done", "has a frame"], ["lg-idle", "no frame"]],
    options: [
        { value: "wait", label: "Allocate and wait" },
        { value: "touch", label: "Touch at start-up" },
    ],
    build(option = "wait") {
        const early = option === "touch";
        const frame = (phase, have, now, note, outcome) => ({
            stage: stackHTML(
                rowHTML("time", [{ t: phase, c: phase === "18:00 rush" ? "is-cmp" : "" }]),
                rowHTML("cache", cellsHTML(Array.from({ length: 8 }, (_, i) => "p" + i), Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i, now.includes(i) ? "is-active" : i < have ? "is-done" : "is-dim"])))),
                rowHTML("faults paid", [now.length ? { t: "now", c: "is-act" } : { t: have + " of 8", c: have === 8 ? "is-done" : "" }]),
                rowHTML("outcome", [outcome || { t: "not yet known", c: "is-ghost" }])
            ),
            note,
        });
        const list = [frame("start-up", 0, [], "Eight boxes stand for the pages of the cache. <code>Buffer.alloc</code> gives none a frame.")];
        if (early) {
            list.push(frame("start-up", 0, [0, 1], "<code>fill()</code> writes the first pages: each first write faults."));
            list.push(frame("start-up", 2, [2, 3, 4], "It moves on through the buffer."));
            list.push(frame("start-up", 5, [5, 6, 7], "The last pages get their frames."));
            list.push(frame("start-up", 8, [], "All frames exist before the server listens."));
            list.push(frame("18:00 rush", 8, [], "Mira opens the seat map. No fault on the cache."));
            list.push(frame("18:00 rush", 8, [], "Dev opens it too: still no fault.", { t: "Dev: served", c: "is-done" }));
            list.push(frame("18:00 rush", 8, [], "<b>Conclusion.</b> Touching early moves the faults to a quiet time.", { t: "no customer waits on a cache fault", c: "is-done" }));
        } else {
            list.push(frame("start-up", 0, [], "The server starts listening at once. Memory use looks tiny.", { t: "server listening", c: "is-done" }));
            list.push(frame("18:00 rush", 0, [0, 1], "Mira's request writes new pages. It stops for faults first."));
            list.push(frame("18:00 rush", 2, [2, 3], "Dev's request reaches more new pages: more faults."));
            list.push(frame("18:00 rush", 4, [4, 5], "Later requests keep finding untouched pages."));
            list.push(frame("18:00 rush", 6, [6, 7], "RSS keeps climbing during the rush."));
            list.push(frame("18:00 rush", 8, [], "Now every page has a frame."));
            list.push(frame("18:00 rush", 8, [], "<b>Conclusion.</b> Demand paging made customers pay the faults.", { t: "same faults, worse moment", c: "is-out" }));
        }
        return list;
    },
};
    }

    // ── Topic 14: Memory in Practice: Page Cache, Swap and the OOM Killer ──
    {
// A toy machine: 8 RAM slots and 3 swap slots.
const t14Cls = { file: "is-cmp", dirty: "is-active", anon: "is-done", out: "is-out" };
function t14Mem(ram, swap, log) {
    const cells = (list, n) => {
        const values = [], marks = {};
        for (let i = 0; i < n; i++) {
            const v = list[i];
            values.push(v ? v[0] : "free");
            marks[i] = v ? t14Cls[v[1]] : "is-ghost";
        }
        return cellsHTML(values, marks);
    };
    return stackHTML(rowHTML("RAM", cells(ram, 8)), rowHTML("swap", cells(swap, 3)), rowHTML("kernel", [log]));
}

VIZ["t14-memory-runs-short"] = {
    title: "A Toy Machine Runs Out of Memory",
    legend: [["lg-cmp", "clean file cache"], ["lg-act", "dirty file page"], ["lg-done", "program data"], ["lg-out", "being removed"]],
    build() {
        const B = ["box", "anon"], T = ["tkt", "anon"], N = ["night", "anon"], F = ["file", "file"], D = ["log", "dirty"];
        const f = (ram, swap, log, note) => ({ stage: t14Mem(ram, swap, log), note });
        return [
            f([B, T], [], "idle", "A toy machine has 8 slots of RAM and 3 slots of swap. <code>boxoffice</code> (box) and <code>ticketd</code> (tkt) hold one slot each."),
            f([B, T, F, F, F, F, D], [], "caching", "Files are read and one log line is written. The <b>page cache</b> fills slots that were free."),
            f([B, T, F, F, F, F, D, N], [], "RAM full", "<code>nightly</code> (night) starts and takes the last slot. A full RAM is normal."),
            f([B, T, ["file", "out"], ["file", "out"], F, F, D, N], [], "reclaim: drop clean", "<code>nightly</code> needs more. The kernel picks clean file pages first: the disk still has them."),
            f([B, T, N, N, F, F, D, N], [], "2 slots reused", "Two cache pages are gone and <code>nightly</code> got their slots. Nothing was written."),
            f([B, T, N, N, N, N, ["log", "out"], N], [], "write, then drop", "More demand: the other clean pages go too. The dirty page must be written to disk before its slot is free."),
            f([B, ["tkt", "out"], N, N, N, N, N, N], [], "swap out", "No file pages are left. <code>ticketd</code> has been idle, so its page is moved to swap to make room."),
            f([B, N, N, N, N, N, N, N], [T], "tkt is in swap", "<code>ticketd</code>'s data is safe on disk, and <code>nightly</code> has the slot."),
            f([T, N, N, N, N, N, N, N], [B], "box pushed out", "<code>ticketd</code> wakes and must read its page back from disk. To make room, the kernel pushes <code>boxoffice</code> out."),
            f([B, N, N, N, N, N, N, N], [T], "thrashing", "Now <code>boxoffice</code> gets a request and needs its page back. Each program waits for the disk in turn: this is <b>thrashing</b>."),
            f([B, T, N, N, N, N, N, N], [N, N, N], "swap full", "<code>nightly</code> keeps asking. Its own pages go to swap until swap is full."),
            f([B, T, ["night", "out"], ["night", "out"], ["night", "out"], ["night", "out"], ["night", "out"], ["night", "out"]], [["night", "out"], ["night", "out"], ["night", "out"]], "OOM: kill night", "RAM and swap are full and <code>nightly</code> still asks. It has the highest score, so the kernel sends it <code>SIGKILL</code>."),
            f([B, T], [], "free again", "<b>Conclusion.</b> Cheap pages go first, swapping comes at a cost, and killing is the last resort. A real kernel mixes these steps."),
        ];
    },
};

VIZ["t14-q-free"] = {
    title: "Where Would a 2,048 MiB Job Get Its Memory?",
    legend: [["lg-act", "being looked at"], ["lg-done", "enough"], ["lg-out", "not enough"]],
    options: [
        { value: "free", label: "Judge by free" },
        { value: "available", label: "Judge by available" },
    ],
    build(option = "free") {
        const wrong = option === "free";
        const f = (marks, chips, note) => ({
            stage: stackHTML(rowHTML("MiB", ["free 300", "cache 14500", "available 14000"].map((t, i) => ({ t, c: marks[i] || "" }))), rowHTML("verdict", chips)),
            note,
        });
        const start = f({}, ["job needs 2048"], "A job needs 2,048 MiB. There is no swap.");
        if (wrong) {
            return [
                start,
                f({ 0: "is-act" }, ["job needs 2048"], "This reading looks only at <code>free</code>."),
                f({ 0: "is-out" }, [{ t: "300 < 2048", c: "is-out" }], "300 MiB is far too little, so the machine seems full."),
                f({ 0: "is-out" }, [{ t: "restart boxoffice", c: "is-act" }], "Someone restarts <code>boxoffice</code>, which holds about 180 MiB."),
                f({ 0: "is-out" }, [{ t: "free about 480", c: "is-out" }], "<code>free</code> rises to about 480 MiB, still too little by this rule."),
                f({ 0: "is-out", 1: "is-ghost" }, [{ t: "false alarm", c: "is-out" }], "<b>Conclusion.</b> The rule ignores the cache, so it reports a problem that does not exist."),
            ];
        }
        return [
            start,
            f({ 2: "is-act" }, ["job needs 2048"], "This reading looks at <code>available</code>: 14,000 MiB."),
            f({ 2: "is-done" }, [{ t: "14000 >= 2048", c: "is-done" }], "The job fits without swapping."),
            f({ 0: "is-act", 2: "is-done" }, [{ t: "job starts", c: "is-act" }], "It first takes the free pages: 300 MiB."),
            f({ 1: "is-act", 2: "is-done" }, [{ t: "1748 from cache", c: "is-act" }], "The other <code>2048 - 300 = 1748</code> MiB come from clean cache that the kernel drops."),
            f({ 2: "is-done" }, [{ t: "no restart needed", c: "is-done" }], "<b>Conclusion.</b> <code>available</code> answers the question; <code>free</code> does not."),
        ];
    },
};

VIZ["t14-q-oom"] = {
    title: "Renders Against a 128 MiB Limit",
    legend: [["lg-done", "within the limit"], ["lg-out", "over the limit"], ["lg-act", "waiting in the queue"]],
    options: [
        { value: "raise", label: "Unbounded renders" },
        { value: "bound", label: "At most 4 at once" },
    ],
    build(option = "raise") {
        const bound = option === "bound";
        const f = (jobs, note) => {
            const running = bound ? Math.min(jobs, 4) : jobs;
            const mib = 60 + 12 * running;
            const over = mib > 128;
            return {
                stage: stackHTML(
                    rowHTML("jobs", [`arrived ${jobs}`, { t: `rendering ${running}`, c: over ? "is-out" : "is-done" }, { t: `waiting ${jobs - running}`, c: jobs > running ? "is-act" : "" }]),
                    rowHTML("memory", [{ t: `60 + 12 × ${running} = ${mib} MiB`, c: over ? "is-out" : "is-done" }, "limit 128 MiB"])),
                note,
            };
        };
        const notes = bound
            ? ["At rest <code>ticketd</code> uses 60 MiB.", "One render adds 12 MiB.", "Two renders: 84 MiB.", "Four renders: 108 MiB, 20 MiB under the limit.", "A fifth job arrives and <b>waits</b>. Memory stays at 108 MiB.", "Six jobs: two wait. Memory does not move.", "<b>Conclusion.</b> Eight jobs, still 108 MiB. The queue grows instead of the memory."]
            : ["At rest <code>ticketd</code> uses 60 MiB.", "One render adds 12 MiB.", "Two renders: 84 MiB.", "Four renders: 108 MiB. Still fine.", "Five renders: 120 MiB, only 8 MiB to spare.", "Six renders would need 132 MiB. The kernel cannot reclaim enough, so it sends <code>SIGKILL</code>.", "<b>Conclusion.</b> The process is dead with status 137. Eight renders would have needed 156 MiB."];
        return [0, 1, 2, 4, 5, 6, 8].map((jobs, i) => f(jobs, notes[i]));
    },
};
    }

    // ── Topic 15: Files, Directories and Inodes ──
    {
VIZ["t15-life-of-a-file"] = {
    title: "The Life of a File: Two Counters Decide",
    legend: [["lg-act", "changing now"], ["lg-done", "alive"], ["lg-out", "gone or broken"]],
    build() {
        const frame = ({ names, links, opens, data }, note) => ({
            stage: stackHTML(
                rowHTML("directory", names),
                rowHTML("inode 1207", [{ t: "links " + links[0], c: links[1] }, { t: "opens " + opens[0], c: opens[1] }]),
                rowHTML("disk space", [{ t: data[0], c: data[1] }])),
            note,
        });
        const log = { t: "bookings.log → 1207", c: "is-done" };
        const today = { t: "today.log → 1207", c: "is-done" };
        const latest = { t: "latest.log → “bookings.log”", c: "is-done" };
        const dangling = { t: "latest.log → “bookings.log”", c: "is-out" };
        return [
            frame({ names: ["empty"], links: [0, ""], opens: [0, ""], data: ["nothing allocated", "is-ghost"] }, "The directory <code>/var/lib/lantern</code> has no log yet."),
            frame({ names: [{ t: log.t, c: "is-act" }], links: [1, "is-act"], opens: [0, ""], data: ["data blocks used", "is-done"] }, "Creating the file makes inode 1207 and one name for it. <b>links = 1</b>."),
            frame({ names: [log, { t: today.t, c: "is-act" }], links: [2, "is-act"], opens: [0, ""], data: ["data blocks used", "is-done"] }, "<code>ln bookings.log today.log</code> adds a second name. No data is copied."),
            frame({ names: [log, today, { t: latest.t, c: "is-act" }], links: [2, ""], opens: [0, ""], data: ["data blocks used", "is-done"] }, "<code>ln -s bookings.log latest.log</code> stores a path. The link count of 1207 does not change."),
            frame({ names: [log, today, latest], links: [2, ""], opens: [1, "is-act"], data: ["data blocks used", "is-done"] }, "<code>boxoffice</code> opens <code>bookings.log</code>. <b>opens = 1</b>."),
            frame({ names: [today, dangling], links: [1, "is-act"], opens: [1, ""], data: ["data blocks used", "is-done"] }, "<code>rm bookings.log</code> removes one name. The symlink now points at a name that is gone."),
            frame({ names: [dangling], links: [0, "is-act"], opens: [1, ""], data: ["data blocks still used", "is-act"] }, "<code>rm today.log</code> removes the last name. The inode survives because it is open."),
            frame({ names: [dangling], links: [0, ""], opens: [1, "is-act"], data: ["data blocks still used", "is-act"] }, "<code>boxoffice</code> can still read and write. <code>ls</code> and <code>du</code> cannot see the file."),
            frame({ names: [dangling], links: [0, ""], opens: [0, "is-act"], data: ["data blocks still used", "is-act"] }, "<code>boxoffice</code> closes the descriptor. Both counters are now zero."),
            frame({ names: [dangling], links: [0, "is-out"], opens: [0, "is-out"], data: ["blocks freed", "is-ghost"] }, "<b>Conclusion.</b> The space is freed only when no name and no open descriptor remain."),
        ];
    },
};

VIZ["t15-q-full-disk"] = {
    title: "Where Did the 180 GB Go?",
    legend: [["lg-act", "changing now"], ["lg-out", "not helping"], ["lg-done", "solved"]],
    options: [
        { value: "delete", label: "Delete more files" },
        { value: "release", label: "Release the holder" },
    ],
    build(option = "delete") {
        const release = option === "release";
        const frame = (df, du, holder, cls, note, step) => ({
            stage: stackHTML(
                rowHTML("df used", [{ t: df + " GB", c: cls }]),
                rowHTML("du found", [du + " GB"]),
                rowHTML("boxoffice", [holder]),
                step ? rowHTML("clue", [step]) : ""),
            note,
        });
        const held = { t: "holds log, 180 GB, no name", c: "is-act" };
        const start = [
            frame(200, 20, held, "is-out", "<code>df</code> says 200 GB are used. <code>du</code> can account for only 20 GB."),
            frame(200, 20, held, "is-out", "The difference is 180 GB: the size the log had when it was deleted.", "gap: 200 − 20 = 180 GB"),
        ];
        if (!release) return start.concat([
            frame(200, 20, held, "is-act", "Asha looks for something else to delete, say 2 GB of old reports.", "removing 2 GB of reports"),
            frame(198, 18, held, "is-out", "Both numbers fall by 2 GB. The gap is still 180 GB.", "gap: 198 − 18 = 180 GB"),
            frame(198, 18, held, "is-out", "<code>boxoffice</code> keeps writing into the nameless file, so <code>df</code> would climb again.", { t: "the hidden log keeps growing", c: "is-out" }),
            frame(198, 18, held, "is-out", "<b>Conclusion.</b> Deleting other files never frees a file that is deleted but open.", "wrong target: the space has no name"),
        ]);
        return start.concat([
            frame(200, 20, { t: "PID 4100: log (deleted)", c: "is-cmp" }, "is-out", "<code>lsof +L1</code> lists open files with no name left, and shows PID 4100."),
            frame(200, 20, { t: "restart requested", c: "is-act" }, "is-act", "Restart <code>boxoffice</code>, or empty the file through <code>/proc/4100/fd</code>."),
            frame(200, 20, { t: "old descriptor closed", c: "is-act" }, "is-act", "The last descriptor closes: links 0 and opens 0."),
            frame(20, 20, { t: "writes a new log", c: "is-done" }, "is-done", "<b>Conclusion.</b> 180 GB come back, and <code>df</code> agrees with <code>du</code> again."),
        ]);
    },
};

VIZ["t15-q-backup"] = {
    title: "What Does the Backup Name Show in the Evening?",
    legend: [["lg-act", "changing now"], ["lg-out", "not a backup"], ["lg-done", "keeps the old state"]],
    options: [
        { value: "soft", label: "ln -s" },
        { value: "hard", label: "ln" },
        { value: "copy", label: "cp" },
    ],
    build(option = "soft") {
        const cmd = { soft: "ln -s bookings.log night.bak", hard: "ln bookings.log night.bak", copy: "cp bookings.log night.bak" }[option];
        const target = { soft: "path “bookings.log”", hard: "inode 1207", copy: "inode 1300" }[option];
        const frame = (live, bak, evening, cls, note, extra) => {
            const rows = [rowHTML("bookings.log", ["inode 1207", { t: live + " bytes", c: live === 64000 ? "" : "is-act" }])];
            if (bak) rows.push(rowHTML("night.bak", [target, { t: evening + " bytes", c: cls }]));
            if (extra) rows.push(rowHTML("note", [extra]));
            return { stage: stackHTML(...rows), note };
        };
        const copy = option === "copy";
        const good = copy ? "is-done" : "";
        return [
            frame(64000, false, 0, "", "At 02:00 the log holds 1,000 records of 64 bytes."),
            frame(64000, true, 64000, "is-act", "<code>" + cmd + "</code> creates <code>night.bak</code>."),
            frame(64000, true, 64000, good, { soft: "The new inode holds only the text of a path.", hard: "A second name for inode 1207. No bytes were copied.", copy: "A new inode with its own blocks, holding the same bytes." }[option]),
            frame(64000, true, 64000, good, "Right now all three methods would look the same when you read them.", "read night.bak: 1,000 records"),
            frame(70400, true, copy ? 64000 : 70400, copy ? "is-done" : "is-act", "100 more bookings are appended to inode 1207."),
            frame(76800, true, copy ? 64000 : 76800, copy ? "is-done" : "is-out", "After 200 records the live log holds 76,800 bytes."),
            frame(76800, true, copy ? 64000 : 76800, copy ? "is-done" : "is-out", { soft: "<b>Conclusion.</b> A symlink follows the live file and keeps nothing of its own.", hard: "<b>Conclusion.</b> A hard link is the same file, so it changes with it.", copy: "<b>Conclusion.</b> Only a copy keeps the 02:00 state, at the cost of 64,000 more bytes of data." }[option], { t: copy ? "02:00 state kept" : "02:00 state lost", c: copy ? "is-done" : "is-out" }),
        ];
    },
};
    }

    // ── Topic 16: File Descriptors and the File API ──
    {
VIZ["t16-tables-steps"] = {
    title: "Who Shares the Offset?",
    legend: [["lg-act", "changed now"], ["lg-done", "reused number"]],
    build() {
        const std = ["0, 1, 2: terminal"];
        const hi = (t, on) => (on ? { text: t, cls: "is-act" } : t);
        const f = (parent, child, descs, note) => ({
            stage: panesHTML([
                { title: "parent table", items: std.concat(parent) },
                { title: "child table", items: child, empty: "no child yet" },
                { title: "open file descriptions", items: descs, empty: "only the terminal" },
            ]),
            note,
        });
        const P3 = "3 → A", P4 = "4 → B", P5 = "5 → A";
        const C = ["0, 1, 2: terminal", P3, P4, P5];
        return [
            f([], [], [], "A C program starts with <code>0</code>, <code>1</code> and <code>2</code>. Each later <code>open</code> takes the lowest free number."),
            f([hi(P3, 1)], [], [hi("A: offset 0", 1)], "<code>open(\"bookings.log\")</code> makes description <b>A</b> and returns <code>3</code>."),
            f([P3, hi(P4, 1)], [], ["A: offset 0", hi("B: offset 0", 1)], "A second <code>open</code> of the same file makes its own description <b>B</b>."),
            f([P3, P4], [], [hi("A: offset 64", 1), "B: offset 0"], "<code>read(3, 64)</code> moves the offset in A. B does not move."),
            f([P3, P4, hi(P5, 1)], [], ["A: offset 64", "B: offset 0"], "<code>dup(3)</code> returns <code>5</code>, a second number for A."),
            f([P3, P4, P5], [], [hi("A: offset 128", 1), "B: offset 0"], "<code>read(5, 64)</code> starts at byte 64, because 3 and 5 share A."),
            f([P3, P4, P5], C.map((t, i) => hi(t, i > 0)), ["A: offset 128", "B: offset 0"], "<code>fork()</code> copies the table. The child's numbers point at the same A and B."),
            f([P3, P4, P5], C, [hi("A: offset 192", 1), "B: offset 0"], "The <b>child</b> reads 64 bytes from <code>3</code>. The parent's next read will start at 192."),
            f([P3, P5], C, ["A: offset 192", "B: offset 0"], "The parent closes <code>4</code>. B stays, because the child still points to it."),
            f([P3, { text: "4 → C", cls: "is-done" }, P5], C, ["A: offset 192", "B: offset 0", hi("C: offset 0", 1)], "The parent opens <code>screen1.map</code>. It gets <code>4</code> again, the lowest free number."),
            f([P3, "4 → C", P5], C, ["A: offset 192", "B: offset 0", "C: offset 0"], "<b>Conclusion.</b> <code>dup</code> and <code>fork</code> share a description and its offset. A new <code>open</code> does not."),
        ];
    },
};

VIZ["t16-q-redirect"] = {
    title: "Where Do 1 and 2 Point?",
    legend: [["lg-act", "changed now"], ["lg-out", "on screen by mistake"], ["lg-done", "in the file"]],
    options: [
        { value: "wrong", label: "2>&1 > report.txt" },
        { value: "right", label: "> report.txt 2>&1" },
    ],
    build(option = "wrong") {
        const right = option === "right";
        const lines = right ? ["fork()", "open report.txt, dup2 onto 1", "dup2(1, 2)", "exec nightly"]
            : ["fork()", "dup2(1, 2)", "open report.txt, dup2 onto 1", "exec nightly"];
        const T = { t: "terminal", c: "is-act" }, F = { t: "report.txt", c: "is-done" };
        const f = (one, two, screen, file, line, note) => ({
            stage: splitHTML(stackHTML(rowHTML("fd 1", [one]), rowHTML("fd 2", [two]), rowHTML("screen", screen), rowHTML("file", file)),
                "shell child", lines, line < 0 ? {} : { [line]: "is-act" }),
            note,
        });
        const t = "terminal";
        const none = ["empty"];
        const frames = [
            f(t, t, none, none, -1, "Asha presses Enter. Her shell's <code>1</code> and <code>2</code> point at the terminal."),
            f(t, t, none, none, 0, "The shell forks. The child starts with the same two targets."),
        ];
        if (right) {
            frames.push(f(F, t, none, none, 1, "<code>&gt; report.txt</code>: the file is opened and copied onto <code>1</code>."));
            frames.push(f(F, F, none, none, 2, "<code>2&gt;&amp;1</code>: <code>2</code> copies what <code>1</code> is now, the file."));
        } else {
            frames.push(f(t, T, none, none, 1, "<code>2&gt;&amp;1</code>: <code>2</code> copies what <code>1</code> is now, the terminal. Nothing really changes."));
            frames.push(f(F, t, none, none, 2, "<code>&gt; report.txt</code>: only <code>1</code> moves to the file."));
        }
        const two = right ? F : { t: "terminal", c: "is-out" };
        frames.push(f(F, two, none, none, 3, "<code>exec</code> starts <code>nightly</code>. The descriptors stay as arranged."));
        frames.push(f(F, two, none, ["daily report"], 3, "The report is written to <code>1</code> and lands in the file."));
        frames.push(f(F, two, right ? none : [{ t: "warning", c: "is-out" }], right ? ["daily report", { t: "warning", c: "is-done" }] : ["daily report"], 3,
            right ? "<b>Conclusion.</b> Move <code>1</code> first, then copy it: both streams are in the file." : "<b>Conclusion.</b> <code>2</code> was copied too early, so the warning stays on screen."));
        return frames;
    },
};

VIZ["t16-q-leak"] = {
    title: "Descriptors Held During the Rush",
    legend: [["lg-act", "in use"], ["lg-out", "leaked or failing"], ["lg-done", "healthy"]],
    options: [
        { value: "raise", label: "Raise the limit" },
        { value: "close", label: "Close on every path" },
    ],
    build(option = "raise") {
        const fixed = option === "close";
        const limit = fixed ? 4096 : 65536;
        const times = fixed ? [0, 5, 10, 15, 20, 23, 60] : [0, 10, 23, 60, 300, 600, 706];
        return times.map((s, i) => {
            const leaked = fixed ? 0 : Math.min(90 * s, limit - 2020);
            const held = 2020 + leaked;
            const full = held === limit;
            const note = i === times.length - 1
                ? (fixed ? "<b>Conclusion.</b> With <code>close</code> in <code>finally</code> the count stays near 2,020, far below 4,096."
                    : "<b>Conclusion.</b> A limit of 65,536 lasts about 706 seconds, then <code>EMFILE</code> returns. The leak is still there.")
                : i === 0 ? "The rush starts: about 2,000 connections plus 20 descriptors of Node's own."
                    : !fixed && s === 23 ? `At <code>23</code> seconds the process holds <code>${held}</code>. Under the old limit of <code>4096</code> it would be about to fail; now it goes on leaking.`
                    : `After <code>${s}</code> seconds the process holds <code>${held}</code> of <code>${limit}</code>.`;
            return {
                stage: stackHTML(
                    rowHTML("time", [`${s} s`]),
                    rowHTML("held", [{ t: String(held), c: full ? "is-out" : "is-act" }]),
                    rowHTML("leaked", [{ t: String(leaked), c: leaked ? "is-out" : "is-done" }]),
                    rowHTML("limit", [String(limit)]),
                ),
                note,
            };
        });
    },
};
    }

    // ── Topic 17: Users, Groups and Permissions ──
    {
const t17Who = (name, ids, cls) => rowHTML("process", [{ t: name, c: cls }, ids]);

VIZ["t17-walk"] = {
    title: "Opening bookings.log, One Path Step at a Time",
    legend: [["lg-act", "checking"], ["lg-done", "allowed"], ["lg-out", "denied"]],
    build() {
        const parts = [["/", "root:root 755"], ["var", "root:root 755"], ["lib", "root:root 755"], ["lantern", "lantern:lantern 750"], ["bookings.log", "lantern:lantern 640"]];
        const frame = (name, ids, states, verdict, note) => ({
            stage: stackHTML(
                t17Who(name, ids, "is-act"),
                dataGridHTML([["part of the path", "owner and mode", "check"], ...parts.map((p, i) => [p[0], p[1], states[i] ? states[i][0] : ""])],
                    Object.assign({ "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" }, ...states.map((s, i) => (s ? { [`${i + 1},2`]: s[1] } : {})))),
                rowHTML("result", [verdict])),
            note,
        });
        const ok = (t) => [t, "is-done"];
        const x3 = [ok("other x: yes"), ok("other x: yes"), ok("other x: yes")];
        const asha = (s, v, n) => frame("Asha's cat", "UID 1002, groups 1002, 1001", s, v, n);
        const bruno = (s, v, n) => frame("Bruno's cat", "UID 1003, groups 1003", s, v, n);
        const wait = { t: "not decided", c: "is-ghost" };
        return [
            asha([], wait, "Asha runs <code>cat /var/lib/lantern/bookings.log</code>. The kernel checks each part of the path."),
            asha([x3[0]], wait, "<code>/</code>: she is not the owner or in group root, so the <b>other</b> bits apply. <code>x</code> is set."),
            asha([x3[0], x3[1]], wait, "<code>var</code>: same class, <code>x</code> is set, go on."),
            asha(x3, wait, "<code>lib</code>: <code>x</code> again. So far anyone could get here."),
            asha([...x3, ok("group x: yes")], wait, "<code>lantern</code>: she is in group 1001, so the <b>group</b> digit 5 applies. It has <code>x</code>."),
            asha([...x3, ok("group x: yes"), ok("group r: yes")], { t: "open succeeds", c: "is-done" }, "The file: the group digit is 4, which is read. <code>cat</code> may open it."),
            asha([...x3, ok("group x: yes"), ["group w: no", "is-out"]], { t: "EACCES", c: "is-out" }, "Had she tried to append, the same digit 4 has no <code>w</code>: <b>Permission denied</b>."),
            bruno([], wait, "Now Bruno runs the same <code>cat</code>."),
            bruno(x3, wait, "<code>/</code>, <code>var</code> and <code>lib</code> let him through with their other bits."),
            bruno([...x3, ["other x: no", "is-out"]], { t: "EACCES", c: "is-out" }, "<code>lantern</code>: not owner, not in the group, and the other digit is 0. The walk stops here."),
            bruno([...x3, ["other x: no", "is-out"], ["never checked", "is-out"]], { t: "EACCES", c: "is-out" }, "<b>Conclusion.</b> One class per step, <code>x</code> on every directory, and the first refusal ends the open."),
        ];
    },
};

VIZ["t17-q-restore"] = {
    title: "The Restore That Broke Booking",
    legend: [["lg-act", "changed now"], ["lg-done", "as intended"], ["lg-out", "broken or unsafe"]],
    options: [
        { value: "wide", label: "chmod 777" },
        { value: "owner", label: "Give the file back" },
    ],
    build(option = "wide") {
        const frame = (owner, mode, read, write, asha, note, extra = null) => ({
            stage: stackHTML(
                rowHTML("screen1.map", [owner, mode]),
                ...(extra ? [rowHTML("screen1.map.new", extra)] : []),
                rowHTML("lantern reads", [read]),
                rowHTML("lantern writes", [write]),
                rowHTML("Asha writes", [asha])),
            note,
        });
        const yes = { t: "yes", c: "is-done" }, safe = { t: "no", c: "is-done" }, bad = { t: "EACCES", c: "is-out" };
        const own = { t: "lantern:lantern", c: "is-done" }, rootOwn = { t: "root:root", c: "is-out" };
        const start = [
            frame(own, "640", yes, yes, safe, "Before the restore: <code>lantern</code> owns the map and only it may write."),
            frame(own, "640", yes, yes, safe, "<code>sudo cp</code> writes <code>screen1.map.new</code>: a new file made by root.", [{ t: "root:root", c: "is-act" }, "644"]),
            frame(rootOwn, { t: "644", c: "is-act" }, yes, yes, safe, "<code>sudo mv</code> renames it over the map. The name now leads to root's file."),
            frame(rootOwn, "644", yes, bad, safe, "<code>boxoffice</code> is now in the <b>other</b> class (<code>r--</code>): seat maps load, bookings fail."),
        ];
        if (option === "wide") {
            return start.concat([
                frame(rootOwn, { t: "777", c: "is-act" }, yes, yes, { t: "yes", c: "is-out" }, "<code>sudo chmod 777</code> gives every class everything, and bookings work again."),
                frame(rootOwn, { t: "777", c: "is-out" }, yes, yes, { t: "yes", c: "is-out" }, "Asha can reach the directory, so she, and any program running as her, can now overwrite sold seats."),
                frame({ t: "owner still root", c: "is-out" }, { t: "777", c: "is-out" }, yes, yes, { t: "yes", c: "is-out" }, "<b>Conclusion.</b> The symptom is gone, the cause (wrong owner) is not, and the file has lost its protection."),
            ]);
        }
        return start.concat([
            frame({ t: "root:root", c: "is-act" }, "644", yes, bad, safe, "<code>stat</code> shows the cause: the owner and group are root."),
            frame({ t: "lantern:lantern", c: "is-act" }, "644", yes, yes, safe, "<code>sudo chown lantern:lantern</code>: the owner class applies again."),
            frame(own, { t: "640", c: "is-act" }, yes, yes, safe, "<code>sudo chmod 640</code> restores the agreed mode."),
            frame(own, { t: "640", c: "is-done" }, yes, yes, safe, "<b>Conclusion.</b> Fix the owner, not the lock. Next time copy with <code>sudo -u lantern</code>."),
        ]);
    },
};
    }

    // ── Topic 18: Devices, Drivers and Disks ──
    {
VIZ["t18-read-flow"] = {
    title: "One read(): a Miss, Then a Hit",
    legend: [["lg-act", "working"], ["lg-cmp", "asleep"], ["lg-done", "data here"]],
    build() {
        const nodes = {
            app: { x: 20, y: 30, w: 150, h: 40, label: "boxoffice" },
            fs: { x: 225, y: 30, w: 150, h: 40, label: "file system" },
            pc: { x: 430, y: 30, w: 150, h: 40, label: "page cache" },
            bl: { x: 430, y: 140, w: 150, h: 40, label: "block layer" },
            drv: { x: 225, y: 140, w: 150, h: 40, label: "driver" },
            ssd: { x: 20, y: 140, w: 150, h: 40, label: "SSD" },
        };
        const edges = [
            { a: "app", b: "fs" }, { a: "fs", b: "pc" }, { a: "pc", b: "bl" },
            { a: "bl", b: "drv" }, { a: "drv", b: "ssd" },
        ];
        // The page cache text goes inside its box, so it does not sit on the line below it.
        const at = (n, e = {}, sub = {}) => {
            const { pc, ...rest } = sub;
            return scene(600, 215, nodes, edges, { n, e, sub: rest, label: pc ? { pc } : {} });
        };
        return [
            { stage: at({}), note: "<code>boxoffice</code> wants the seat map of Screen 1. The page cache does not hold it yet." },
            { stage: at({ app: "n-act" }, { "app>fs": "e-act" }, { app: "read(fd)" }), note: "A pool thread calls <code>read()</code> and enters the kernel." },
            { stage: at({ fs: "n-act" }, { "fs>pc": "e-act" }, { fs: "screen1.map" }), note: "The kernel finds the file and looks in the page cache." },
            { stage: at({ pc: "n-out", app: "n-act" }, {}, { pc: "cache: miss", app: "in the kernel" }), note: "<b>Miss.</b> The data is not in RAM, so the device must be asked." },
            { stage: at({ fs: "n-act", app: "n-act" }, { "fs>pc": "e-done" }, { fs: "which blocks?", app: "in the kernel" }), note: "The file system translates the file position into disk blocks." },
            { stage: at({ bl: "n-act", app: "n-act" }, { "pc>bl": "e-act" }, { bl: "queued", app: "in the kernel" }), note: "The block layer queues the request." },
            { stage: at({ drv: "n-act", app: "n-act" }, { "bl>drv": "e-act" }, { drv: "submit", app: "in the kernel" }), note: "The driver hands the request to the device." },
            { stage: at({ ssd: "n-act", app: "n-cmp" }, { "drv>ssd": "e-act" }, { ssd: "copying (DMA)", app: "asleep" }), note: "The SSD copies the blocks into RAM by itself. The thread sleeps and the CPU runs other work." },
            { stage: at({ drv: "n-act", ssd: "n-done", app: "n-cmp" }, { "drv>ssd": "e-done" }, { drv: "interrupt!", app: "asleep" }), note: "An interrupt says the request is finished. The driver handles it." },
            { stage: at({ pc: "n-done", app: "n-act" }, { "fs>pc": "e-done" }, { pc: "data cached", app: "woken" }), note: "The page is now in the cache and the thread is woken." },
            { stage: at({ pc: "n-done", app: "n-done" }, { "app>fs": "e-done", "fs>pc": "e-done" }, { app: "got 120 bytes" }), note: "The kernel copies the 120 bytes into the program's buffer." },
            { stage: at({ app: "n-act", pc: "n-done", bl: "n-idle" }, { "app>fs": "e-act", "fs>pc": "e-act" }, { app: "read again", pc: "cache: hit" }), note: "A second <code>read()</code> finds the data in the page cache: a <b>hit</b>." },
            { stage: at({ app: "n-done", pc: "n-done" }, {}, { app: "done", ssd: "not touched" }), note: "<b>Conclusion.</b> A miss travels down every layer and waits for an interrupt. A hit is only a memory copy." },
        ];
    },
};

VIZ["t18-q-wait"] = {
    title: "Ten Milliseconds of Disk Time on cpu0",
    legend: [["lg-act", "running"], ["lg-out", "wasted"], ["lg-done", "useful work"]],
    options: [
        { value: "poll", label: "Polling" },
        { value: "irq", label: "Sleep + interrupt" },
    ],
    build(option = "poll") {
        const poll = option === "poll";
        const frame = (ms, cpu, disk, done, note) => ({
            stage: stackHTML(
                rowHTML("time", [`${ms} ms`]),
                rowHTML("cpu0", [cpu]),
                rowHTML("disk", [disk]),
                rowHTML("ticketd", [done]),
            ),
            note,
        });
        const need = "needs 40 ms";
        const busy = { t: "reading", c: "is-act" };
        const spin = { t: "nightly: done yet?", c: "is-out" };
        const tick = { t: "ticketd", c: "is-done" };
        if (poll) {
            return [
                frame(0, { t: "nightly: read()", c: "is-act" }, "idle", need, "<code>nightly</code> asks for a block. <code>ticketd</code> is ready to run."),
                frame(0, spin, busy, need, "The disk starts. <code>nightly</code> checks the status register in a loop."),
                frame(2, spin, busy, need, "Still busy. The CPU asks again."),
                frame(5, spin, busy, need, "Half way. <code>ticketd</code> is still waiting for the CPU."),
                frame(8, spin, busy, need, "Thousands of checks, all with the same answer."),
                frame(10, { t: "nightly: got it", c: "is-act" }, { t: "done", c: "is-done" }, need, "<b>Conclusion.</b> cpu0 did 10 ms of asking and <code>ticketd</code> did nothing."),
            ];
        }
        return [
            frame(0, { t: "nightly: read()", c: "is-act" }, "idle", need, "<code>nightly</code> asks for a block. <code>ticketd</code> is ready to run."),
            frame(0, { t: "kernel: sleep nightly", c: "is-act" }, busy, need, "The driver starts the disk and puts <code>nightly</code> to sleep."),
            frame(2, tick, busy, "38 ms left", "<code>ticketd</code> runs while the disk works."),
            frame(5, tick, busy, "35 ms left", "Half way, and useful work is being done."),
            frame(10, { t: "interrupt", c: "is-act" }, { t: "done", c: "is-done" }, "30 ms left", "The disk raises an interrupt. The kernel wakes <code>nightly</code>."),
            frame(10, { t: "nightly: got it", c: "is-act" }, "idle", "30 ms left", "<b>Conclusion.</b> <code>nightly</code> got its data and <code>ticketd</code> gained 10 ms on the same CPU."),
        ];
    },
};

VIZ["t18-q-devnull"] = {
    title: "Where Do the Bytes Written to /dev/null Go?",
    legend: [["lg-act", "writing"], ["lg-out", "broken"], ["lg-done", "correct"]],
    options: [
        { value: "empty", label: "Empty the file" },
        { value: "mknod", label: "Recreate the device" },
    ],
    build(option = "empty") {
        const fix = option === "mknod";
        const frame = (type, size, action, note) => ({
            stage: stackHTML(
                rowHTML("/dev/null is", [type]),
                rowHTML("stored bytes", [size]),
                rowHTML("now", [action]),
            ),
            note,
        });
        const bad = { t: "ordinary file", c: "is-out" };
        const good = { t: "character device 1,3", c: "is-done" };
        const grow = { t: "growing", c: "is-out" };
        const zero = { t: "0", c: "is-done" };
        const start = [
            frame(bad, grow, { t: "programs write noise", c: "is-act" }, "The name exists but it is an ordinary file, so every byte is kept."),
            frame(bad, grow, { t: "ls -l shows -", c: "is-act" }, "<code>ls -l</code> starts with <code>-</code>, not <code>c</code>. That is the cause."),
        ];
        if (!fix) {
            return start.concat([
                frame(bad, zero, { t: "truncate it", c: "is-act" }, "Emptying frees the space."),
                frame(bad, "11 bytes", { t: "echo more noise", c: "is-act" }, "The next write is kept again."),
                frame(bad, grow, { t: "more programs write", c: "is-act" }, "The file grows as before."),
                frame(bad, grow, "disk fills again", "<b>Conclusion.</b> Emptying treats the symptom. The name is still the wrong kind of file."),
            ]);
        }
        return start.concat([
            frame("removed", zero, { t: "rm /dev/null", c: "is-act" }, "Remove the ordinary file."),
            frame(good, zero, { t: "mknod c 1 3", c: "is-act" }, "Create a character device with major 1 and minor 3."),
            frame(good, zero, { t: "echo more noise", c: "is-act" }, "The memory driver receives the bytes and throws them away."),
            frame(good, zero, "disk is safe", "<b>Conclusion.</b> The type and the two numbers send writes to the right driver."),
        ]);
    },
};
    }

    // ── Topic 19: Saving Data Safely: The Page Cache, fsync and Journaling ──
    {
const t19Stores = (cache, drive, flash, journalNote = null) => [
    { title: "page cache (RAM)", items: cache, empty: "nothing" },
    { title: "drive cache", items: drive, empty: "nothing" },
    { title: "flash (durable)", items: journalNote ? flash.concat(journalNote) : flash, empty: "nothing" },
];
const t19View = (app, panes, verdict) => stackHTML(rowHTML("boxoffice", [app]), panesHTML(panes), rowHTML("if power fails now", [verdict]));
const t19Frame = (app, panes, verdict, note) => ({ stage: t19View(app, panes, verdict), note });
const t19Lost = { t: "booking lost", c: "is-out" };
const t19Kept = { t: "booking kept", c: "is-done" };
const t19None = { t: "nothing to lose yet", c: "is-ghost" };
const t19Rec = (c) => ({ text: "B-000417 F7", cls: c });

VIZ["t19-booking-save"] = {
    title: "One Booking's Journey to the Disk",
    legend: [["lg-act", "moving now"], ["lg-done", "durable"], ["lg-out", "would be lost"]],
    build() {
        const meta = (c) => ({ text: "size, block list", cls: c });
        const s = t19Stores;
        return [
            t19Frame("Mira clicks Book", s([], [], []), t19None, "Mira books seat <b>F7</b>. The record is 64 bytes."),
            t19Frame({ t: "write(fd, record)", c: "is-act" }, s([t19Rec("is-act")], [], []), t19Lost, "<code>write()</code> copies the record into a page of the page cache."),
            t19Frame({ t: "write() returned 64", c: "is-cmp" }, s([t19Rec("is-out")], [], []), t19Lost, "The call has returned. The page is <b>dirty</b>: it exists only in RAM."),
            t19Frame({ t: "fdatasync(fd)", c: "is-act" }, s([t19Rec("is-act")], [], []), t19Lost, "<code>boxoffice</code> now asks for durability and waits."),
            t19Frame({ t: "waiting", c: "is-cmp" }, s([t19Rec("is-cmp")], [t19Rec("is-act")], []), t19Lost, "The kernel sends the data to the drive. The drive's own cache is still not safe."),
            t19Frame({ t: "waiting", c: "is-cmp" }, s([t19Rec("is-cmp")], [t19Rec("is-act")], [], [meta("is-act")]), t19Lost, "The new file size is needed to read the record back, so ext4 journals that change."),
            t19Frame({ t: "waiting", c: "is-cmp" }, s([t19Rec("is-cmp")], [], [t19Rec("is-done")], [meta("is-done")]), { t: "kept, not yet confirmed", c: "is-cmp" }, "The drive is told to flush. Data and metadata are now on flash."),
            t19Frame({ t: "fdatasync returned 0", c: "is-done" }, s([{ text: "F7 (clean)", cls: "is-done" }], [], [t19Rec("is-done")], [meta("is-done")]), t19Kept, "The call returns without error. The page is now clean."),
            t19Frame({ t: "reply: F7 is yours", c: "is-done" }, s([{ text: "F7 (clean)", cls: "is-done" }], [], [t19Rec("is-done")], [meta("is-done")]), t19Kept, "Only now does Mira get her confirmation."),
            t19Frame({ t: "serving Dev", c: "is-cmp" }, s([{ text: "F7 (clean)", cls: "is-done" }], [], [t19Rec("is-done")], [meta("is-done")]), t19Kept, "<b>Conclusion.</b> <code>write()</code> reaches RAM; a successful <code>fdatasync</code> reaches flash. Confirm after the second one."),
        ];
    },
};

VIZ["t19-q-power-cut"] = {
    title: "Power Cut Ten Seconds After the Booking",
    legend: [["lg-act", "moving now"], ["lg-done", "durable"], ["lg-out", "lost"]],
    options: [{ value: "write", label: "Reply after write()" }, { value: "sync", label: "fdatasync, then reply" }],
    build(option = "write") {
        const s = t19Stores;
        const start = t19Frame("18:00:00 booking arrives", s([], [], []), t19None, "The machine is quiet. Mira asks for F7.");
        const wrote = t19Frame({ t: "write() returned", c: "is-act" }, s([t19Rec("is-out")], [], []), t19Lost, "The record is a dirty page in RAM.");
        if (option === "sync") {
            return [
                start, wrote,
                t19Frame({ t: "fdatasync(fd)", c: "is-act" }, s([t19Rec("is-act")], [t19Rec("is-act")], []), t19Lost, "Before replying, the program waits for the disk."),
                t19Frame({ t: "fdatasync returned 0", c: "is-done" }, s([t19Rec("is-done")], [], [t19Rec("is-done")]), t19Kept, "About 2 ms later the record is on flash."),
                t19Frame({ t: "18:00:00 reply sent", c: "is-done" }, s([t19Rec("is-done")], [], [t19Rec("is-done")]), t19Kept, "Mira is told the seat is hers."),
                t19Frame({ t: "18:00:10 POWER CUT", c: "is-out" }, s([], [], [t19Rec("is-done")]), t19Kept, "RAM is wiped. Flash keeps the record."),
                t19Frame({ t: "after reboot", c: "is-done" }, s([], [], [t19Rec("is-done")]), t19Kept, "<b>Conclusion.</b> The reply was true, because the sync came first."),
            ];
        }
        return [
            start, wrote,
            t19Frame({ t: "18:00:00 reply sent", c: "is-cmp" }, s([t19Rec("is-out")], [], []), t19Lost, "Mira is told the seat is hers, although only RAM has it."),
            t19Frame({ t: "18:00:05 flusher wakes", c: "is-cmp" }, s([t19Rec("is-out")], [], []), t19Lost, "The page is 5 s old, younger than 30 s, so it stays."),
            t19Frame({ t: "18:00:10 POWER CUT", c: "is-out" }, s([], [], []), t19Lost, "RAM is wiped before writeback."),
            t19Frame({ t: "after reboot", c: "is-out" }, s([], [], []), t19Lost, "<b>Conclusion.</b> Mira holds a confirmation for a booking the server no longer has."),
        ];
    },
};

VIZ["t19-q-replace"] = {
    title: "Saving the Seat Map Across a Power Cut",
    legend: [["lg-act", "happening now"], ["lg-done", "safe"], ["lg-out", "damaged"]],
    options: [{ value: "truncate", label: "Rewrite in place" }, { value: "rename", label: "rename, no fsync" }, { value: "full", label: "All four steps" }],
    build(option = "truncate") {
        const old = { text: "map: old 120 B", cls: "is-done" };
        const f = (call, ram, disk, note) => ({
            stage: stackHTML(rowHTML("call", [call]), panesHTML([{ title: "RAM (dirty)", items: ram, empty: "nothing" }, { title: "on disk", items: disk, empty: "nothing" }])),
            note,
        });
        const act = (t) => ({ t, c: "is-act" });
        const cut = { t: "POWER CUT", c: "is-out" };
        const fresh = { text: "new 120 B", cls: "is-act" };
        const start = f("before saving", [], [old], "The disk holds a complete old map.");
        if (option === "truncate") {
            const empty = { text: "map: 0 B", cls: "is-out" };
            return [
                start,
                f(act('open(..., "w")'), [{ text: "length = 0", cls: "is-act" }], [old], "Opening with <code>w</code> empties the file."),
                f(act("write(120 B)"), [fresh, "length = 120"], [old], "The new bytes are only in RAM."),
                f(act("journal commit"), [fresh], [empty], "In this unlucky run the emptying is committed before the new bytes are written."),
                f(cut, [], [empty], "RAM is lost."),
                f("after reboot", [], [empty], "<b>Conclusion.</b> The old map is gone and the new one never arrived."),
            ];
        }
        if (option === "rename") {
            const bad = { text: "map: new, 0 B", cls: "is-out" };
            return [
                start,
                f(act("write tmp"), [fresh], [old, "tmp: 0 B"], "The new map goes to a temporary file."),
                f(act("rename(tmp, map)"), [fresh, "new name"], [old], "Running programs see the new map at once."),
                f(act("journal commit"), [fresh], [bad], "Without ext4's safety net, the name can reach disk before the bytes."),
                f(cut, [], [bad], "RAM is lost."),
                f("after reboot", [], [bad], "<b>Conclusion.</b> Atomic for readers is not the same as durable."),
            ];
        }
        const tmp = { text: "tmp: new 120 B", cls: "is-done" };
        const now = { text: "map: new 120 B", cls: "is-done" };
        return [
            start,
            f(act("write tmp"), [fresh], [old, "tmp: 0 B"], "Step 1: write the temporary file."),
            f(act("fsync(tmp)"), [], [old, tmp], "Step 2: its content is now on disk."),
            f(act("rename(tmp, map)"), ["new name"], [old, tmp], "Step 3: swap the name. On disk the old name may still stand."),
            f(act("fsync(directory)"), [], [now], "Step 4: the new name is on disk."),
            f(cut, [], [now], "A cut now loses nothing. A cut before step 4 leaves the old map or the new one, both whole."),
            f("after reboot", [], [now], "<b>Conclusion.</b> Sync the content, rename, then sync the name."),
        ];
    },
};
    }

    // ── Topic 20: Pipes and Redirection ──
    {
const pipeView = (w, p, r, e1, e2, fill, subs = {}) => scene(560, 150, {
    w: { x: 14, y: 44, w: 130, h: 44, label: "writer" },
    p: { x: 215, y: 44, w: 130, h: 44, label: fill + " KiB" },
    r: { x: 416, y: 44, w: 130, h: 44, label: "reader" },
}, [{ a: "w", b: "p", id: "1" }, { a: "p", b: "r", id: "2" }], {
    n: { w, p, r }, e: { "w>p": e1, "p>r": e2 }, sub: subs, caps: [[280, 24, "pipe (holds 64 KiB)"]],
});

VIZ["t20-pipe-flow"] = {
    title: "A Full Pipe Stops the Writer, an Empty One Stops the Reader",
    legend: [["lg-act", "running"], ["lg-cmp", "asleep"], ["lg-done", "finished"]],
    build() {
        const f = (w, p, r, e1, e2, fill, ws, rs, note) => ({ stage: pipeView(w, p, r, e1, e2, fill, { w: ws, r: rs }), note });
        const I = "e-idle", A = "e-act";
        return [
            f("n-idle", "n-idle", "n-idle", I, I, 0, "nightly", "gzip", "<code>nightly</code> will write, <code>gzip</code> will read. The pipe is empty."),
            f("n-idle", "n-idle", "n-cmp", I, I, 0, "not writing yet", "asleep in read()", "The reader calls <code>read()</code> first. There is nothing to take, so it <b>sleeps</b>."),
            f("n-act", "n-act", "n-cmp", A, I, 32, "write(32 KiB)", "asleep in read()", "The writer puts <b>32 KiB</b> into the pipe."),
            f("n-act", "n-act", "n-act", I, A, 0, "making more", "takes 32 KiB", "The data wakes the reader. It takes all <b>32 KiB</b> and starts compressing."),
            f("n-act", "n-act", "n-act", A, I, 32, "write(32 KiB)", "compressing", "The reader is busy. The writer is faster and adds 32 KiB."),
            f("n-act", "n-cmp", "n-act", A, I, 64, "write(32 KiB)", "compressing", "Another 32 KiB arrives. The pipe is now <b>full</b>: 64 KiB."),
            f("n-cmp", "n-cmp", "n-act", I, I, 64, "asleep in write()", "compressing", "The next <code>write()</code> finds no room. The writer <b>sleeps</b>. This is back-pressure."),
            f("n-cmp", "n-act", "n-act", I, A, 32, "asleep in write()", "takes 32 KiB", "The reader takes 32 KiB. There is room again."),
            f("n-act", "n-act", "n-act", A, I, 64, "awake: writes 32", "compressing", "The writer wakes and writes its last 32 KiB."),
            f("n-done", "n-act", "n-act", I, I, 64, "closed, exited", "compressing", "The writer closes the write end and exits. The 64 KiB stay in the pipe."),
            f("n-done", "n-act", "n-act", I, A, 0, "closed, exited", "takes 64 KiB", "The reader still gets every byte that was waiting."),
            f("n-done", "n-idle", "n-done", I, I, 0, "closed, exited", "read() returns 0", "<b>Conclusion.</b> Empty and no write end left: <code>read()</code> returns 0, the end of file, and the reader finishes."),
        ];
    },
};

VIZ["t20-q-close"] = {
    title: "Who Still Holds a Write End?",
    legend: [["lg-act", "open"], ["lg-out", "stuck"], ["lg-done", "finished"]],
    options: [{ value: "keep", label: "Child keeps fd[1]" }, { value: "close", label: "Child closes fd[1]" }],
    build(option = "keep") {
        const closes = option === "close";
        const open = (t) => ({ t, c: "is-act" }), gone = (t) => ({ t, c: "is-ghost" });
        const frame = (pr, pw, cr, cw, writers, child, note) => ({
            stage: stackHTML(rowHTML("parent", [pr, pw]), rowHTML("child", [cr, cw]), rowHTML("write ends", [String(writers)]), rowHTML("child is", [child])),
            note,
        });
        const R = "fd[0] read", W = "fd[1] write", XR = "fd[0] closed", XW = "fd[1] closed";
        const run = { t: "running", c: "is-act" }, asleep = { t: "asleep in read()", c: "is-cmp" };
        const cw = closes ? gone(XW) : open(W);
        return [
            frame(open(R), open(W), "not born", "not born", 1, "not born", "<code>pipe()</code> gives the parent both ends."),
            frame(open(R), open(W), open(R), open(W), 2, run, "<code>fork()</code> copies both. Now <b>two</b> write ends exist."),
            frame(open(R), open(W), open(R), cw, closes ? 1 : 2, { t: closes ? "closing fd[1]" : "calling read()", c: "is-act" }, closes ? "The child closes its write end. It only reads." : "The child goes straight to reading. Its write end stays open."),
            frame(gone(XR), open(W), open(R), cw, closes ? 1 : 2, asleep, "The parent closes its read end. The child waits for data."),
            frame(gone(XR), open(W), open(R), cw, closes ? 1 : 2, run, "The parent writes <code>F7</code>. The child wakes and reads 3 bytes."),
            frame(gone(XR), gone(XW), open(R), cw, closes ? 0 : 1, asleep, "The parent closes its write end. The child calls <code>read()</code> again."),
            frame(gone(XR), gone(XW), open(R), cw, closes ? 0 : 1, closes ? { t: "read() returned 0", c: "is-done" } : { t: "still asleep", c: "is-out" },
                closes ? "No write end is left, so the kernel reports end of file." : "One write end is left: the child's own. No data will ever come from it."),
            frame(gone(XR), gone(XW), closes ? gone(XR) : open(R), cw, closes ? 0 : 1, closes ? { t: "exited", c: "is-done" } : { t: "hung", c: "is-out" },
                closes ? "<b>Conclusion.</b> Every unused end was closed, so the reader finishes." : "<b>Conclusion.</b> The reader waits for itself. Close every end a process does not use."),
        ];
    },
};

VIZ["t20-q-backlog"] = {
    title: "30 Jobs In, 25 Tickets Out, Every Second",
    legend: [["lg-act", "filling"], ["lg-out", "blocked or refused"], ["lg-done", "within limit"]],
    options: [{ value: "pipe", label: "Let the pipe absorb it" }, { value: "limit", label: "Queue limit of 8" }],
    build(option = "pipe") {
        if (option === "limit") {
            const q = (ms, n, refused, note) => ({
                stage: stackHTML(rowHTML("time", [ms + " ms"]), rowHTML("queue of 8", cellsHTML(Array.from({ length: 8 }, (_, i) => i < n ? "job" : "-"), Object.fromEntries(Array.from({ length: n }, (_, i) => [i, "is-done"])))), rowHTML("refused", [{ t: String(refused), c: refused ? "is-out" : "is-done" }])),
                note,
            });
            return [
                q(0, 0, 0, "The queue between the programs holds 8 jobs."),
                q(100, 1, 0, "A booking arrives about every 33 ms. <code>ticketd</code> needs 40 ms for one."),
                q(800, 4, 0, "Arrivals are a little faster than tickets. At 800 ms, 4 jobs wait."),
                q(1600, 8, 0, "At about 1.6 s the queue is full."),
                q(1700, 8, 1, "The booking that found no free place is told that its ticket will follow later."),
                q(60000, 8, 292, "After one minute: 1508 accepted, 292 refused, still only 8 waiting."),
                q(60000, 8, 292, "<b>Conclusion.</b> The wait stays at most 8 × 40 = <b>320 ms</b>, and overload is visible at once."),
            ].map((f, i) => i === 6 ? { stage: stackHTML(f.stage, rowHTML("longest wait", [{ t: "320 ms", c: "is-done" }])), note: f.note } : f);
        }
        const p = (sec, jobs, state, wait, note) => ({
            stage: stackHTML(rowHTML("time", [sec]), rowHTML("jobs in the pipe", [{ t: jobs + " of 1024", c: state }]), rowHTML("wait for a new job", [wait]), rowHTML("boxoffice", [{ t: state === "is-out" ? "blocked in write()" : "running", c: state === "is-out" ? "is-out" : "is-done" }])),
            note,
        });
        return [
            p("0 s", 0, "is-done", "0 s", "The pipe is empty."),
            p("1 s", 5, "is-act", "0.2 s", "After one second 30 jobs went in and 25 came out: <b>5</b> wait."),
            p("10 s", 50, "is-act", "2 s", "Every second adds 5 more."),
            p("60 s", 300, "is-act", "12 s", "After a minute a new job waits 12 s."),
            p("120 s", 600, "is-act", "24 s", "Still nobody has seen an error."),
            p("204.8 s", 1024, "is-out", "about 41 s", "The pipe is full. <code>boxoffice</code> now sleeps inside <code>write()</code>."),
            p("after that", 1024, "is-out", "about 41 s", "<b>Conclusion.</b> The pipe only delayed the problem. Bookings now move at 25 per second."),
        ];
    },
};

VIZ["t20-q-early-exit"] = {
    title: "What Each Fix Does With the Early Exit",
    legend: [["lg-act", "running"], ["lg-out", "failed or lost"], ["lg-done", "fine"]],
    options: [
        { value: "nopipefail", label: "Remove pipefail" },
        { value: "sed", label: "Read to the end" },
        { value: "accept", label: "Accept 141 here" },
    ],
    build(option = "nopipefail") {
        const early = option !== "sed";
        const reader = early ? "head -n 1" : "sed -n 1p";
        const line = { nopipefail: "set -eu", sed: "set -euo pipefail", accept: "first=$(...) || status=$?" }[option];
        const frame = (cat, rd, status, note) => ({
            stage: stackHTML(rowHTML("script", [line]), rowHTML("cat", [cat]), rowHTML(reader, [rd]), rowHTML("status", [status])),
            note,
        });
        const run = { t: "running", c: "is-act" }, ok = { t: "exit 0", c: "is-done" };
        const frames = [
            frame("not started", "not started", "-", "One line of the log is wanted."),
            frame(run, run, "-", "Both programs start. <code>cat</code> fills the pipe."),
            frame(run, { t: "got line 1", c: "is-act" }, "-", "The first line reaches the reader."),
        ];
        if (early) {
            frames.push(
                frame(run, ok, "-", "<code>head</code> has its line and exits. The read end is now closed."),
                frame({ t: "SIGPIPE: 141", c: "is-out" }, ok, "-", "The next write of <code>cat</code> gets <code>SIGPIPE</code>, which kills it."),
            );
        } else {
            frames.push(
                frame(run, { t: "reading on", c: "is-act" }, "-", "<code>sed</code> prints line 1 and keeps reading the rest."),
                frame(ok, ok, "-", "<code>cat</code> writes everything and ends. Then <code>sed</code> sees end of file."),
            );
        }
        const dead = { t: "SIGPIPE: 141", c: "is-out" };
        if (option === "nopipefail") {
            frames.push(
                frame(dead, ok, ok, "Without <code>pipefail</code> only the status of <code>head</code> counts."),
                frame({ t: "any failure", c: "is-out" }, ok, ok, "<b>Conclusion.</b> This line passes, but so would a <code>cat</code> that failed for a real reason."),
            );
        } else if (option === "sed") {
            frames.push(
                frame(ok, ok, ok, "Both stages ended with 0."),
                frame(ok, ok, { t: "0: no signal", c: "is-done" }, "<b>Conclusion.</b> No signal and no error. The price is reading the whole log."),
            );
        } else {
            frames.push(
                frame(dead, ok, { t: "141 saved", c: "is-act" }, "<code>pipefail</code> reports 141 and <code>||</code> catches it."),
                frame(dead, ok, { t: "141 allowed", c: "is-done" }, "<b>Conclusion.</b> Only 141 is let through here. Any other failure still stops the script."),
            );
        }
        return frames;
    },
};
    }

    // ── Topic 21: Signals ──
    {
const sigPanes = (kernel, process_, out) => panesHTML([
    { title: "sender", items: kernel[0], empty: "idle" },
    { title: "kernel: PID 4100", items: process_, empty: "nothing pending" },
    { title: "boxoffice", items: out, empty: "running" },
]);

VIZ["t21-delivery"] = {
    title: "From kill to the Node Listener",
    legend: [["lg-act", "active now"], ["lg-cmp", "waiting"], ["lg-done", "finished"]],
    build() {
        const act = (text) => ({ text, cls: "is-act" });
        const cmp = (text) => ({ text, cls: "is-cmp" });
        const done = (text) => ({ text, cls: "is-done" });
        const f = (s, k, p, note) => ({ stage: sigPanes([s], k, p), note });
        return [
            f([], [], ["serving Mira"], "<code>boxoffice</code> (PID 4100) has a <code>SIGTERM</code> listener and is busy with a request."),
            f([act("sudo kill 4100")], [], ["serving Mira"], "Asha runs <code>sudo kill 4100</code>. With no signal named, that is <code>SIGTERM</code> (15)."),
            f([done("sudo kill 4100")], [act("check user IDs")], ["serving Mira"], "The kernel checks that the sender may signal this process."),
            f([done("sudo kill 4100")], [cmp("SIGTERM pending")], ["serving Mira"], "The signal is now <b>pending</b>. <code>kill</code> is finished: it does not wait for any reaction."),
            f([], [act("disposition: handler")], ["serving Mira"], "Before the process runs its own code again, the kernel looks up the disposition of signal 15: a handler."),
            f([], [], [act("Node's C handler"), "serving Mira"], "The pending mark is cleared. A small handler inside Node runs first, not your JavaScript."),
            f([], [], [done("C handler wrote a note"), cmp("loop busy")], "The C handler writes a note into an internal pipe that the event loop watches."),
            f([], [], [act("loop reads the note")], "When the current JavaScript has finished, the event loop picks the note up."),
            f([], [], [act("your listener runs")], "Your <code>process.on('SIGTERM')</code> function runs as an ordinary callback."),
            f([], [], [done("close, reply, exit 0")], "<b>Conclusion.</b> Sending only marks the signal pending. The reaction happens later, inside the target."),
        ];
    },
};

VIZ["t21-q-shutdown"] = {
    title: "SIGTERM During Mira's Booking",
    legend: [["lg-act", "active now"], ["lg-done", "finished"], ["lg-out", "lost or forced"]],
    options: [
        { value: "none", label: "A: no listener" },
        { value: "log", label: "B: log only" },
        { value: "close", label: "C: close, then exit" },
    ],
    build(option = "none") {
        const act = (t) => ({ t, c: "is-act" });
        const done = (t) => ({ t, c: "is-done" });
        const out = (t) => ({ t, c: "is-out" });
        const f = (server, mira, dev, note, sig = "SIGTERM sent") => ({ stage: stackHTML(rowHTML("signal", [sig]), rowHTML("boxoffice", [server]), rowHTML("Mira, F7", [mira]), rowHTML("newcomer", [dev])), note });
        const start = [
            f(act("serving"), act("waiting"), "not yet", "Mira's booking is half done.", "none yet"),
            f(act("serving"), act("waiting"), "not yet", "<code>SIGTERM</code> is sent to <code>boxoffice</code>."),
        ];
        if (option === "none") return [...start,
            f(out("default: end"), act("waiting"), "not yet", "There is no listener, so the default action applies."),
            f(out("process gone"), act("waiting"), "not yet", "No line of your code runs. The kernel closes the process's sockets."),
            f(out("process gone"), out("no reply"), "not yet", "Mira's connection closes without an answer."),
            f(out("status 143"), out("no reply"), out("refused"), "<b>Conclusion.</b> The server stops fast, and the booking in flight is lost."),
        ];
        if (option === "log") return [...start,
            f(act("logs a line"), act("waiting"), "not yet", "The listener prints <code>got SIGTERM</code>. The default exit has been removed."),
            f(act("serving"), done("F7 booked"), "not yet", "The server carries on and answers Mira."),
            f(act("serving"), done("F7 booked"), act("accepted"), "It still accepts new requests, as if nothing had happened."),
            f(out("SIGKILL"), done("F7 booked"), out("cut off"), "The grace period ends. <code>SIGKILL</code> cannot be caught.", out("SIGKILL sent")),
            f(out("status 137"), done("F7 booked"), out("cut off"), "<b>Conclusion.</b> A listener that only logs turns a clean stop into a forced kill."),
        ];
        return [...start,
            f(act("server.close()"), act("waiting"), "not yet", "The listener arms a deadline and calls <code>server.close()</code>."),
            f(act("draining"), act("waiting"), out("refused"), "New connections are refused. The running request continues."),
            f(act("draining"), done("F7 booked"), out("refused"), "Mira gets her reply."),
            f(done("status 0"), done("F7 booked"), out("refused"), "<b>Conclusion.</b> Nothing is left to do, so Node exits by itself before the deadline."),
        ];
    },
};

VIZ["t21-q-pid1"] = {
    title: "docker stop and PID 1",
    legend: [["lg-act", "signal moving"], ["lg-done", "stopped cleanly"], ["lg-out", "no effect or forced"]],
    options: [
        { value: "bare", label: "node is PID 1" },
        { value: "fixed", label: "--init and a listener" },
    ],
    build(option = "bare") {
        const fixed = option === "fixed";
        const nodes = {
            d: { x: 20, y: 50, w: 150, h: 40, label: "docker stop" },
            i: { x: 230, y: 50, w: 140, h: 40, label: fixed ? "init: PID 1" : "node: PID 1" },
            n: { x: 440, y: 50, w: 140, h: 40, label: "node" },
        };
        if (!fixed) nodes.n.state = "hide";
        const edges = fixed ? [{ a: "d", b: "i" }, { a: "i", b: "n" }] : [{ a: "d", b: "i" }];
        const f = (n, e, sub, note) => ({ stage: scene(600, 140, nodes, edges, { n: fixed ? n : { ...n, n: "hide" }, e, sub }), note });
        if (!fixed) return [
            f({}, {}, {}, "The server itself is PID 1 in the container and has no listener."),
            f({ d: "n-act" }, { "d>i": "e-act" }, { d: "0 s" }, "<code>docker stop</code> sends <code>SIGTERM</code> to PID 1."),
            f({ d: "n-act", i: "n-out" }, { "d>i": "e-done" }, { i: "signal has no effect" }, "Node asks for the default action, and the kernel does not apply default actions to PID 1."),
            f({ i: "n-act" }, {}, { i: "still serving" }, "The server keeps serving, unaware that it should stop."),
            f({ d: "n-cmp", i: "n-act" }, {}, { d: "waiting 10 s" }, "Docker waits for the grace period."),
            f({ d: "n-act" }, { "d>i": "e-act" }, { d: "10 s: SIGKILL" }, "Docker sends <code>SIGKILL</code>, which is forced on PID 1 from outside."),
            f({ i: "n-out" }, {}, { i: "exit 137" }, "<b>Conclusion.</b> Ten slow seconds, then a forced kill with no cleanup."),
        ];
        return [
            f({}, {}, {}, "A small init program is PID 1. Node is its child and has a listener."),
            f({ d: "n-act" }, { "d>i": "e-act" }, { d: "0 s" }, "<code>docker stop</code> sends <code>SIGTERM</code> to PID 1."),
            f({ i: "n-act" }, { "d>i": "e-done" }, { i: "has a handler" }, "The init program receives it, because it installed a handler."),
            f({ i: "n-act" }, { "i>n": "e-act" }, { i: "passes it on" }, "It forwards <code>SIGTERM</code> to Node."),
            f({ n: "n-act" }, { "i>n": "e-done" }, { n: "server.close()" }, "Node's listener closes the server and lets requests finish."),
            f({ n: "n-done" }, {}, { n: "exit 0" }, "Node exits."),
            f({ i: "n-done", n: "n-done" }, {}, { i: "exits too", n: "exit 0" }, "<b>Conclusion.</b> The container stops as soon as the work is done, well inside 10 s."),
        ];
    },
};
    }

    // ── Topic 22: Looking Inside a Running System ──
    {
VIZ["t22-first-look"] = {
    title: "A First Look at a Slow boxoffice",
    legend: [["lg-act", "checking"], ["lg-done", "ruled out"], ["lg-out", "found the problem"]],
    build() {
        const names = ["CPU", "Memory", "Disk", "Waiting"];
        const frame = (cmd, out, states, note) => ({
            stage: stackHTML(
                rowHTML("command", [{ t: cmd, c: "is-act" }]),
                rowHTML("shows", out),
                rowHTML("suspects", names.map((n, i) => ({ t: n, c: states[i] })))),
            note,
        });
        const n = "is-ghost", a = "is-act", d = "is-done", x = "is-out";
        return [
            frame("(nothing yet)", ["Mira: the page is slow since 18:00"], [n, n, n, n], "Start with the facts: <b>what</b> is slow, <b>since when</b>, for whom. These are story figures."),
            frame("uptime", ["load 2.40, 0.90, 0.50"], [n, n, n, n], "Load is rising, but 2.40 is below the 4 CPUs. No verdict yet."),
            frame("dmesg -T | tail", ["no new messages"], [n, n, n, n], "No disk errors and no out-of-memory kill."),
            frame("vmstat -y 1 5", ["r 2, b 0", "si 0, so 0", "wa 0, id 47"], [a, n, a, n], "<code>r</code> is 2 on 4 CPUs. Nobody is blocked on I/O."),
            frame("vmstat -y 1 5", ["b 0, wa 0"], [n, n, d, n], "The disk is ruled out: <code>b</code> and <code>wa</code> stay at 0."),
            frame("free -h", ["available 14000 MiB of 16000", "swap 0"], [n, a, d, n], "Now memory."),
            frame("free -h", ["plenty available"], [n, d, d, n], "Memory is ruled out."),
            frame("df -h ; df -i", ["20% of bytes, 2% of inodes"], [n, d, d, n], "The disk is not full either."),
            frame("top", ["boxoffice 104%", "ticketd 99.7%", "id 47"], [a, d, d, n], "The total says half idle. Two processes each use about one whole CPU."),
            frame("top -H -p 4100", ["main thread near 100%", "pool threads only a few %"], [x, d, d, n], "The event-loop thread is pinned. It runs on one CPU at a time, so the idle CPUs cannot help it."),
            frame("top -H -p 4100", ["requests queue behind one thread"], [x, d, d, d], "<b>Conclusion.</b> The suspect is CPU, in <b>one thread</b>. The thread is busy, so it is not waiting. The fix is more processes or workers, or cheaper requests."),
        ];
    },
};

VIZ["t22-q-load"] = {
    title: "Load 9: Who Is Really Waiting?",
    legend: [["lg-act", "on a CPU or ready"], ["lg-out", "blocked on disk"], ["lg-done", "answer"]],
    options: [
        { value: "wrong", label: "Read load as CPU demand" },
        { value: "split", label: "Split it with r and b" },
    ],
    build(option = "wrong") {
        const split = option === "split";
        const run = [{ t: "boxoffice", c: "is-act" }];
        const blocked = Array.from({ length: 8 }, (_, i) => ({ t: "D" + (i + 1), c: "is-out" }));
        const frame = (r, b, verdict, note) => ({
            stage: stackHTML(rowHTML("r (CPU queue)", r.length ? r : ["?"]), rowHTML("b (I/O queue)", b.length ? b : ["?"]), rowHTML("verdict", [verdict])),
            note,
        });
        if (!split) {
            const all = Array.from({ length: 9 }, (_, i) => ({ t: "T" + (i + 1), c: "is-act" }));
            return [
                frame([], [], "not yet", "<code>uptime</code> says the load is 9."),
                frame(all.slice(0, 4), [], "not yet", "Picture 4 threads on the 4 CPUs."),
                frame(all, [], "not yet", "And 5 more in the CPU queue, so it seems."),
                frame(all, [], { t: "buy CPUs?", c: "is-cmp" }, "The tempting verdict: the CPU is too small."),
                frame(all, [], { t: "but us+sy = 10%", c: "is-out" }, "<code>vmstat</code> says the CPUs are 40% idle and 50% in <code>wa</code>. A CPU queue cannot exist beside idle CPUs like this."),
                frame(all, [], { t: "wrong", c: "is-out" }, "<b>Conclusion.</b> Load is not a CPU figure. More CPUs would sit idle too."),
            ];
        }
        return [
            frame([], [], "not yet", "Load 9 is a count of threads. Sort them into two queues."),
            frame(run, [], "not yet", "<code>r</code> = 1: one thread wants a CPU."),
            frame(run, blocked.slice(0, 3), "not yet", "<code>b</code> counts those blocked on I/O."),
            frame(run, blocked, "not yet", "<code>b</code> = 8. Together with <code>r</code> this matches the load of 9."),
            frame(run, blocked, { t: "disk is the queue", c: "is-cmp" }, "<code>wa</code> 50 and <code>bi</code> 52000 agree."),
            frame(run, blocked, { t: "find the reader", c: "is-done" }, "<b>Conclusion.</b> Find who is flooding the disk with <code>ps</code> and <code>iostat</code>. CPUs are not the problem."),
        ];
    },
};

VIZ["t22-q-deleted"] = {
    title: "Where Did 180 GB Go?",
    legend: [["lg-act", "looking"], ["lg-out", "missed"], ["lg-done", "found or freed"]],
    options: [
        { value: "du", label: "Search by name with du" },
        { value: "lsof", label: "Ask who holds it: lsof +L1" },
    ],
    build(option = "du") {
        const frame = (name, holder, blocks, result, note) => ({
            stage: stackHTML(rowHTML("name in /var/log", [name]), rowHTML("open by", [holder]), rowHTML("disk blocks", [blocks]), rowHTML("you see", [result])),
            note,
        });
        const gone = { t: "removed", c: "is-ghost" };
        const hold = { t: "boxoffice 4100", c: "is-act" };
        const big = { t: "180 GB used", c: "is-out" };
        const start = frame({ t: "boxoffice.log", c: "is-done" }, hold, big, "nothing odd", "The log is large and <code>boxoffice</code> writes to it.");
        const rm = frame(gone, hold, big, "df: still used", "<code>rm</code> removes the name. The program keeps its descriptor, so the blocks stay.");
        if (option === "du") {
            return [
                start, rm,
                frame(gone, hold, big, { t: "du walks /var", c: "is-act" }, "<code>du</code> starts at a directory and follows names."),
                frame(gone, hold, big, { t: "du: 20 GB", c: "is-cmp" }, "It adds up every file it can name: 20 GB."),
                frame(gone, hold, big, { t: "gap: 180 GB", c: "is-out" }, "<code>df</code> says 200 GB. The difference has no name."),
                frame(gone, hold, big, { t: "not found", c: "is-out" }, "<b>Conclusion.</b> Searching by name cannot find a file without a name."),
            ];
        }
        return [
            start, rm,
            frame(gone, hold, big, { t: "lsof +L1", c: "is-act" }, "<code>lsof +L1</code> lists open files that have fewer than 1 name."),
            frame(gone, hold, big, { t: "PID 4100, fd 7", c: "is-done" }, "It names the holder and the descriptor (7 is an example)."),
            frame(gone, hold, { t: "emptied", c: "is-done" }, "truncate fd 7", "Writing <code>: &gt; /proc/4100/fd/7</code> empties the file while the program runs."),
            frame(gone, hold, { t: "180 GB free", c: "is-done" }, { t: "df drops to 20 GB", c: "is-done" }, "<b>Conclusion.</b> Space returns when the data is truncated or the last descriptor is closed."),
        ];
    },
};
    }

    // ── Topic 23: Containers and Virtual Machines: The Short Version ──
    {
VIZ["t23-make-container"] = {
    title: "Turning ticketd Into a Container",
    legend: [["lg-act", "this step"], ["lg-done", "in place"], ["lg-out", "killed"]],
    build() {
        const names = ["PID namespace", "mount namespace + image", "other namespaces", "memory limit"];
        const frame = (done, act, process, mem, note) => ({
            stage: stackHTML(
                rowHTML("process", [process]),
                rowHTML("set up", names.map((n, i) => ({ t: n, c: i === act ? "is-act" : i < done ? "is-done" : "is-ghost" }))),
                rowHTML("memory", [mem]),
                rowHTML("kernel", [{ t: "host kernel 6.18", c: "is-done" }]),
            ),
            note,
        });
        const plain = { t: "ticketd, PID 4200", c: "" };
        const inside = { t: "host PID 4200 = inside PID 1", c: "is-done" };
        const free = { t: "no limit", c: "is-ghost" };
        return [
            frame(0, -1, plain, free, "<code>ticketd</code> is an ordinary process. It sees every other process and may use all 16 GB."),
            frame(0, 0, plain, free, "The tool asks the kernel for a new <b>PID namespace</b>. It applies to the child that is started."),
            frame(1, -1, inside, free, "Inside, the child is PID 1. The host still knows it by its own number."),
            frame(1, 1, inside, free, "A new <b>mount namespace</b> lets it switch to the image's file system."),
            frame(2, 2, inside, free, "Host name, network and other namespaces follow. These change what it <b>sees</b>."),
            frame(3, 3, inside, { t: "0 of 128 MiB", c: "is-act" }, "A <b>cgroup</b> sets a budget: 128 MiB. This changes what it may <b>use</b>."),
            frame(4, -1, inside, { t: "60 of 128 MiB", c: "is-done" }, "The program runs. No second kernel was booted."),
            frame(4, -1, inside, { t: "108 of 128 MiB", c: "is-done" }, "Four tickets render at once. It is still within budget."),
            frame(4, 3, inside, { t: "needs 132 of 128 MiB", c: "is-out" }, "More work needs more than the limit, and nothing can be freed."),
            frame(4, -1, { t: "ticketd killed, status 137", c: "is-out" }, { t: "group over limit", c: "is-out" }, "<b>Conclusion.</b> A container is a host process plus views and budgets. The host kernel enforces both."),
        ];
    },
};

VIZ["t23-q-oom"] = {
    title: "Renders Against a 128 MiB Limit",
    legend: [["lg-act", "new render"], ["lg-done", "rendering"], ["lg-out", "killed"]],
    options: [
        { value: "raise", label: "No cap on renders" },
        { value: "cap", label: "At most 4 at once" },
    ],
    build(option = "raise") {
        const cap = option === "cap" ? 4 : 8;
        const frame = (n, note, dead = false, fresh = true) => {
            const used = 60 + n * 12;
            const slots = Array.from({ length: 8 }, (_, i) => i < n ? "12" : "-");
            const marks = {};
            for (let i = 0; i < 8; i++) marks[i] = i >= n ? "is-ghost" : dead ? "is-out" : (fresh && i === n - 1) ? "is-active" : "is-done";
            return {
                stage: stackHTML(rowHTML("renders (MiB)", cellsHTML(slots, marks)),
                    rowHTML("used", [{ t: `60 + ${n} × 12 = ${used} MiB`, c: dead ? "is-out" : "is-done" }]),
                    rowHTML("limit", ["128 MiB"]),
                    rowHTML("ticketd", [dead && !fresh ? { t: "gone, status 137", c: "is-out" } : { t: "running", c: "is-act" }])),
                note,
            };
        };
        const out = [frame(0, "<code>ticketd</code> at rest uses 60 MiB. Eight jobs are about to arrive.")];
        for (let n = 1; n <= Math.min(cap, 5); n++) out.push(frame(n, `Render ${n} starts: <b>${60 + n * 12} MiB</b>, under the limit.`));
        if (cap === 4) {
            out.push(frame(4, "Jobs 5 to 8 wait in the queue. Memory stays at 108 MiB.", false, false));
            out.push(frame(3, "One render finishes and frees its 12 MiB.", false, false));
            out.push(frame(4, "The next waiting job starts: 108 MiB again."));
            out.push(frame(4, "<b>Conclusion.</b> A cap on concurrent work keeps the peak at 108 MiB, whatever the queue holds.", false, false));
        } else {
            out.push(frame(6, "Render 6 would need <b>132 MiB</b>. The kernel cannot free enough.", true));
            out.push(frame(6, "<b>Conclusion.</b> The OOM killer sends <code>SIGKILL</code>: status 137, and nothing in the log.", true, false));
        }
        return out;
    },
};

VIZ["t23-q-throttle"] = {
    title: "One 40 ms Ticket Under a CPU Quota",
    legend: [["lg-act", "running"], ["lg-done", "finished"], ["lg-cmp", "throttled"]],
    options: [
        { value: "20", label: "Quota 20 ms per 100 ms" },
        { value: "50", label: "Quota 50 ms per 100 ms" },
    ],
    build(option = "20") {
        const quota = Number(option);
        const ticks = [{ at: 0, label: "0" }, { at: 0.5, label: "100 ms" }, { at: 1, label: "200 ms" }];
        const frame = (now, marks, done, left, note) => ({
            stage: stackHTML(timelineHTML(600, [{ label: "ticket", marks }], ticks, now / 200),
                rowHTML("CPU still needed", [{ t: `${done} ms`, c: done === 0 ? "is-done" : "is-act" }]),
                rowHTML("quota left now", [`${left} ms`])),
            note,
        });
        const m = (from, to, label, state) => ({ at: from / 200, width: (to - from) / 200, label, state });
        const out = [frame(0, [], 40, quota, `The ticket needs 40 ms of CPU. The group may use ${quota} ms in each period.`)];
        if (quota === 20) {
            const a = m(0, 10, "", "n-act"), b = m(0, 20, "", "n-act"), w = m(20, 100, "wait", "n-cmp");
            out.push(frame(10, [a], 30, 10, "It runs at full speed on one CPU."));
            out.push(frame(20, [b], 20, 0, "At 20 ms the quota is used up."));
            out.push(frame(60, [b, m(20, 60, "wait", "n-cmp")], 20, 0, "<b>Throttled.</b> Idle CPUs do not help."));
            out.push(frame(100, [b, w], 20, 20, "A new period starts and the quota is refilled."));
            out.push(frame(110, [b, w, m(100, 110, "", "n-act")], 10, 10, "The ticket runs again."));
            out.push(frame(120, [b, w, m(100, 120, "", "n-done")], 0, 0, "<b>Conclusion.</b> 40 ms of work took 120 ms of wall-clock time."));
        } else {
            for (const t of [10, 20, 30]) out.push(frame(t, [m(0, t, "", "n-act")], 40 - t, 50 - t, `After ${t} ms it is still running, with quota to spare.`));
            out.push(frame(40, [m(0, 40, "run", "n-done")], 0, 10, "The work ends before the quota does."));
            out.push(frame(40, [m(0, 40, "40 ms", "n-done")], 0, 10, "<b>Conclusion.</b> No throttling: 40 ms of work took 40 ms."));
        }
        return out;
    },
};
    }

    // ── Topic 24: Basic Recap ──
    {
VIZ["t24-run-walk"] = {
    title: "node report.js > report.txt, from Enter to the Prompt",
    legend: [["lg-act", "changing now"], ["lg-done", "finished"], ["lg-cmp", "waiting"]],
    build() {
        const lines = ["Enter", "fork", "redirect fd 1", "execve", "page faults", "scheduled", "open and check", "read", "write", "exit and wait"];
        const chip = (t, c) => ({ t, c });
        const frame = (line, bash, child, fd1, mem, disk, note) => ({
            stage: splitHTML(stackHTML(
                rowHTML("bash 3900", [bash]),
                rowHTML("new process", [child]),
                rowHTML("its fd 1", [fd1]),
                rowHTML("its memory", [mem]),
                rowHTML("data", [disk]),
            ), "steps", lines, line < 0 ? {} : { [line]: "is-act" }),
            note,
        });
        const none = chip("none yet", "is-ghost");
        const waits = chip("waiting for child", "is-cmp");
        const tty = "terminal";
        const out = "report.txt";
        const log = "bookings.log on SSD";
        const node = "node, new address space";
        return [
            frame(-1, chip("asleep, reading", "is-cmp"), none, none, none, log, "Asha has typed the line. <code>bash</code> sleeps until the input arrives."),
            frame(0, chip("woken", "is-act"), none, none, none, log, "She presses Enter. Her input arrives over SSH, announced by an interrupt, and <code>bash</code> is woken."),
            frame(1, chip("calls fork", "is-act"), chip("bash code, PPID 3900", "is-act"), chip(tty), chip("shared, copy-on-write"), log, "<code>fork</code> makes a child. It inherits the descriptors, so fd 1 is still the terminal."),
            frame(2, waits, chip("bash code"), chip(out, "is-act"), chip("shared, copy-on-write"), log, "The child opens <code>report.txt</code> and moves it onto descriptor 1 with <code>dup2</code>."),
            frame(3, waits, chip("runs node", "is-act"), chip(out), chip(node, "is-act"), log, "<code>execve</code> replaces the program. PID and descriptor 1 stay the same."),
            frame(4, waits, chip("faulting pages in"), chip(out), chip("pages arrive on touch", "is-act"), log, "RAM is attached as pages are touched: minor faults from the cache, major faults from the SSD."),
            frame(5, waits, chip("running on a core", "is-act"), chip(out), chip("resident pages grow"), log, "The scheduler gives the task a core. Timer interrupts let other tasks have a turn."),
            frame(6, waits, chip("opens the log", "is-act"), chip(out), chip("resident pages grow"), chip("group may read: yes", "is-done"), "The kernel checks each directory and the file. Asha is in group <code>lantern</code>, so the open succeeds."),
            frame(7, waits, chip("asleep in read", "is-cmp"), chip(out), chip("resident pages grow"), chip("SSD to page cache", "is-act"), "Suppose the log is not cached. The thread sleeps; the device copies the data and interrupts."),
            frame(8, waits, chip("writes the summary", "is-act"), chip(out), chip("resident pages grow"), chip("report in page cache", "is-act"), "The summary goes to descriptor 1. It is in the page cache, maybe not yet on the SSD."),
            frame(9, chip("waiting for child", "is-cmp"), chip("zombie, status 0", "is-cmp"), chip("closed", "is-ghost"), chip("freed", "is-done"), chip("report in page cache"), "<code>node</code> exits. Its memory and descriptors are released; only the exit status remains."),
            frame(9, chip("wait, then prompt", "is-done"), chip("gone", "is-ghost"), chip("closed", "is-ghost"), chip("freed", "is-done"), chip("report readable", "is-done"), "<b>Conclusion.</b> <code>SIGCHLD</code> and <code>wait</code> finish the job: one command used processes, memory, scheduling, files and devices."),
        ];
    },
};
    }

    // ── Topic 25: System Calls in Depth ──
    {
VIZ["t25-entry"] = (() => {
    const code = ["mov $1, %eax        ; write", "mov $21, %edi", "lea record, %rsi", "mov $64, %edx", "syscall", "; --- kernel ---", "swapgs; kernel stack", "push pt_regs", "do_syscall_64", "sys_write", "sysret", "; --- user ---", "check rax range"];
    return {
        title: "One write() In and Out of the Kernel",
        legend: [["lg-act", "happening now"], ["lg-done", "done"]],
        build() {
            const f = (line, mode, rows, note) => ({
                stage: splitHTML(stackHTML(rowHTML("mode", [{ t: mode, c: mode === "kernel" ? "is-act" : "is-done" }]), ...rows.map(([l, ...c]) => rowHTML(l, c))), "boxoffice, PID 4100", code, line < 0 ? {} : { [line]: "is-act" }),
                note,
            });
            const regs = ["rax 1", "rdi 21", "rsi record", "rdx 64"];
            const saved = [{ t: "rcx = return address", c: "is-done" }, { t: "r11 = flags", c: "is-done" }];
            const frame = ["user rsp", "rip", "flags", "orig_ax 1", "registers"];
            return [
                f(-1, "user", [["goal", "append record B-000417, 64 bytes"]], "<code>boxoffice</code> wants to append one booking record to <code>bookings.log</code>, open as descriptor 21."),
                f(3, "user", [["registers", ...regs]], "The library puts the number in <code>rax</code> and the arguments in <code>rdi</code>, <code>rsi</code>, <code>rdx</code>."),
                f(4, "kernel", [["registers", ...regs], ["saved by CPU", ...saved]], "<code>syscall</code> saves the return address and flags, then jumps to the entry address set at boot."),
                f(6, "kernel", [["saved by CPU", ...saved], ["stack", { t: "kernel stack of this thread", c: "is-act" }]], "Entry code runs <code>swapgs</code> and moves to the kernel stack. With KPTI it also switches page tables."),
                f(7, "kernel", [["pt_regs", ...frame], ["result preset", "-ENOSYS"]], "The user registers are recorded in <code>pt_regs</code>. The result is preset to <code>-ENOSYS</code>."),
                f(8, "kernel", [["entry work", "ptrace", "seccomp", "tracepoint", "audit"], ["number", "1 is in range"]], "Any tracing or filtering runs first. Then the number is checked against the table size."),
                f(9, "kernel", [["descriptor 21", "bookings.log"], ["buffer", { t: "address checked, 64 bytes copied", c: "is-act" }]], "The handler looks up descriptor 21 and copies the record from user memory, checking the address."),
                f(9, "kernel", [["page cache", { t: "record stored", c: "is-done" }], ["rax in pt_regs", { t: "64", c: "is-done" }]], "The bytes reach the page cache, not necessarily the disk. The result is 64."),
                f(10, "kernel", [["pending work", "signals?", "reschedule?"], ["state", "ordinary, so sysret is allowed"]], "Before leaving, the kernel delivers signals or switches thread if needed. Then it picks the return instruction."),
                f(10, "user", [["registers", { t: "rax 64", c: "is-done" }, "other registers restored"]], "<code>sysret</code> drops back to user mode at the address kept in <code>rcx</code>."),
                f(12, "user", [["rax", { t: "64: not in -4095..-1", c: "is-done" }], ["returns", "64"]], "<b>Conclusion.</b> Registers in, fixed entry, checks, handler, one answer back. The thread never changed, only its privilege."),
            ];
        },
    };
})();

VIZ["t25-q-decode"] = {
    title: "Which Values in rax Are Errors?",
    legend: [["lg-done", "result"], ["lg-out", "treated as error"]],
    options: [{ value: "sign", label: "Negative means error" }, { value: "range", label: "Range -4095..-1" }],
    build(option = "sign") {
        const range = option === "range";
        const rows = [["write", "64", false], ["write", "20", false], ["write", "-28", true], ["read", "-4", true], ["mmap", "high address", !range]];
        const code = [range ? "if (rax >= -4095 && rax <= -1)" : "if (rax < 0)", "    return fail(-rax);", "return rax;"];
        const frame = (n, line, note) => ({
            stage: splitHTML(stackHTML(...rows.map(([call, v, bad], i) => rowHTML(call, [{ t: v, c: i < n ? (bad ? "is-out" : "is-done") : "is-ghost" }]))), "decode", code, line < 0 ? {} : { [line]: "is-act" }),
            note,
        });
        return [
            frame(0, -1, "Five raw values came back in <code>rax</code>."),
            frame(1, 2, "64 is an ordinary result: the whole record was accepted."),
            frame(2, 2, "20 is also a result: a short write. The caller must write the other 44 bytes."),
            frame(3, 1, "-28 is inside both tests: <code>ENOSPC</code>, the disk is full."),
            frame(4, 1, "-4 is <code>EINTR</code>. Call <code>read</code> again."),
            frame(5, range ? 2 : 1, range ? "The high address is far below -4095, so it is a result." : "The high address reads as negative, so this test throws away a valid mapping."),
            frame(5, 0, range ? "<b>Conclusion.</b> Only the range -4095..-1 means failure." : "<b>Conclusion.</b> Testing the sign alone misreads large unsigned results."),
        ];
    },
};

VIZ["t25-q-vdso"] = {
    title: "Why the Clock Read Shows Up in strace",
    legend: [["lg-act", "running"], ["lg-done", "fast path"], ["lg-out", "slow path"]],
    build() {
        const nodes = {
            app: { x: 20, y: 30, w: 120, h: 40, label: "boxoffice" },
            v: { x: 220, y: 30, w: 100, h: 40, label: "vDSO" },
            data: { x: 420, y: 30, w: 110, h: 40, label: "time data" },
            k: { x: 220, y: 140, w: 100, h: 40, label: "kernel" },
        };
        const edges = [{ a: "app", b: "v" }, { a: "v", b: "data" }, { a: "v", b: "k" }];
        const at = (n, e, sub = {}) => scene(560, 210, nodes, edges, { n, e, sub });
        return [
            { stage: at({}, {}), note: "<code>boxoffice</code> asks for the time. On x86-64 this goes to the vDSO first." },
            { stage: at({ app: "n-act", v: "n-act" }, { "app>v": "e-act" }), note: "lantern-01: an ordinary function call into the vDSO, still in user mode." },
            { stage: at({ v: "n-done", data: "n-done" }, { "v>data": "e-done" }, { data: "about 23 ns" }), note: "The vDSO reads the counter and the kernel's time data. <code>strace</code> sees nothing." },
            { stage: at({ app: "n-act", v: "n-cmp" }, { "app>v": "e-act" }, { app: "clock unusable" }), note: "Test copy: the same call, but the clock source cannot be used from user mode." },
            { stage: at({ v: "n-out", k: "n-out" }, { "v>k": "e-act" }, { k: "about 150 ns" }), note: "The vDSO falls back to the real system call. Now <code>strace</code> prints a line." },
            { stage: at({ v: "n-out", k: "n-out" }, { "v>k": "e-act" }, { k: "180,000 per s", app: "+23 ms per s" }), note: "200 reads × 900 requests = 180,000 a second: 27 ms of CPU instead of about 4 ms." },
            { stage: at({ app: "n-act", v: "n-out", k: "n-out" }, { "app>v": "e-act", "v>k": "e-act" }, { k: "check clocksource" }), note: "<b>Conclusion.</b> Time calls visible in <code>strace</code> mean the fallback is in use. Check the clock source." },
        ];
    },
};

VIZ["t25-q-rows"] = {
    title: "Eleven Pieces of One Seat Map",
    legend: [["lg-act", "in this call"], ["lg-done", "sent"]],
    options: [{ value: "each", label: "One write per piece" }, { value: "join", label: "Join, then write" }, { value: "vec", label: "writev" }],
    build(option = "each") {
        const pieces = ["head", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
        const mark = (from, to, cls) => Object.fromEntries(pieces.map((_, i) => i).filter((i) => i >= from && i < to).map((i) => [i, cls]));
        const frame = (marks, calls, sent, step, note) => ({
            stage: stackHTML(
                rowHTML("pieces", cellsHTML(pieces, marks)),
                rowHTML("in the program", [step]),
                rowHTML("write calls", [{ t: calls, c: "is-act" }]),
                rowHTML("pieces sent", [{ t: sent, c: "is-done" }])),
            note,
        });
        const start = frame({}, "0", "0", "11 buffers ready", "One reply for Screen 1: a header and 10 rows, all ready at once.");
        if (option === "each") return [
            start,
            frame(mark(0, 1, "is-active"), "1", "0", "write(header)", "The first call carries only the header."),
            frame({ ...mark(0, 1, "is-done"), ...mark(1, 2, "is-active") }, "2", "1", "write(row A)", "Row A needs a second crossing."),
            frame({ ...mark(0, 2, "is-done"), ...mark(2, 3, "is-active") }, "3", "2", "write(row B)", "Row B needs a third."),
            frame(mark(0, 11, "is-done"), "11", "11", "loop finished", "The loop ends after 11 calls."),
            frame(mark(0, 11, "is-done"), "9,570 per second", "11 per request", "870 requests per second", "<b>Conclusion.</b> Every piece pays its own way into the kernel."),
        ];
        const join = option === "join";
        return [
            start,
            frame(mark(0, 11, "is-active"), "0", "0", join ? "copy into one buffer" : "build a list of 11", join ? "The program copies the pieces together in user mode: no system call." : "The program only lists where the 11 buffers are. Nothing is copied together."),
            frame(mark(0, 11, "is-active"), "1", "0", join ? "write(joined)" : "writev(list)", "One crossing covers the whole reply."),
            frame(mark(0, 11, "is-done"), "1", "11", "the call returned", "The kernel has taken the data and the program is back in user mode."),
            frame(mark(0, 11, "is-done"), "1", "11", "check the count", "Compare the returned count with the total: a socket may accept only part."),
            frame(mark(0, 11, "is-done"), "870 per second", "11 per request", "870 requests per second", join ? "<b>Conclusion.</b> One small copy saves ten crossings." : "<b>Conclusion.</b> One call saves ten crossings without joining the buffers first."),
        ];
    },
};

VIZ["t25-q-eintr"] = {
    title: "A 200 ms Wait with a Signal Every 50 ms",
    legend: [["lg-act", "sleeping"], ["lg-out", "interrupted"], ["lg-done", "finished"]],
    options: [{ value: "ignore", label: "Ignore EINTR" }, { value: "full", label: "Retry full time" }, { value: "deadline", label: "Absolute deadline" }],
    build(option = "ignore") {
        const ticks = [0, 200, 400, 600, 800].map((ms) => ({ at: ms / 800, label: ms + " ms" }));
        const sig = (ms) => ({ at: ms / 800, label: "!", state: "n-out" });
        const sleep = (from, to, state, label) => ({ at: from / 800, width: (to - from) / 800, label, state });
        const frame = (marks, sigs, now, note) => ({ stage: timelineHTML(640, [{ label: "sleep", marks }, { label: "signal", marks: sigs.map(sig) }], ticks, now / 800), note });
        const all = [50, 100, 150, 200, 250, 300, 350, 400, 450, 500];
        if (option === "ignore") return [
            frame([], [], 0, "The helper wants to wait 200 ms."),
            frame([sleep(0, 25, "n-act", "")], [], 25, "It calls <code>nanosleep</code> for 200 ms."),
            frame([sleep(0, 50, "n-act", "")], [50], 50, "At 50 ms a signal arrives and the handler runs."),
            frame([sleep(0, 50, "n-out", "")], [50], 50, "<code>nanosleep</code> returns <code>-1</code> with <code>EINTR</code>. It is not restarted."),
            frame([sleep(0, 50, "n-out", ""), sleep(55, 135, "n-act", "retry")], [50], 55, "The code does not look at the result. It carries on as if the wait were over."),
            frame([sleep(0, 50, "n-out", ""), sleep(55, 200, "n-idle", "skipped")], [50], 55, "<b>Conclusion.</b> The retry starts at 50 ms, 150 ms early."),
        ];
        if (option === "full") return [
            frame([], [], 0, "The helper retries with the full 200 ms after every interruption."),
            frame([sleep(0, 50, "n-out", "")], [50], 50, "First signal at 50 ms: start again."),
            frame([sleep(0, 50, "n-out", ""), sleep(50, 100, "n-out", "")], all.slice(0, 2), 100, "Second signal: start again from zero."),
            frame(all.slice(0, 4).map((t) => sleep(t - 50, t, "n-out", "")), all.slice(0, 4), 200, "At 200 ms the wait should be over. It has just restarted again."),
            frame(all.map((t) => sleep(t - 50, t, "n-out", "")), all, 500, "The signals go on until 500 ms."),
            frame([...all.map((t) => sleep(t - 50, t, "n-out", "")), sleep(500, 700, "n-done", "200 ms")], all, 700, "<b>Conclusion.</b> Only now does one full sleep fit: 700 ms instead of 200, and without end if the signals never stop."),
        ];
        return [
            frame([], [], 0, "The helper fixes the deadline once: now + 200 ms."),
            frame([sleep(0, 50, "n-act", "")], [50], 50, "A signal interrupts at 50 ms."),
            frame([sleep(0, 50, "n-out", ""), sleep(50, 100, "n-act", "")], [50, 100], 100, "It sleeps again until the same deadline, so only the rest remains."),
            frame([sleep(0, 50, "n-out", ""), sleep(50, 100, "n-out", ""), sleep(100, 150, "n-act", "")], [50, 100, 150], 150, "Each interruption leaves the finish line where it was."),
            frame([sleep(0, 150, "n-out", ""), sleep(150, 200, "n-done", "")], [50, 100, 150], 200, "At 200 ms the call returns 0."),
            frame([sleep(0, 200, "n-done", "200 ms in total")], [50, 100, 150], 200, "<b>Conclusion.</b> An absolute deadline cannot drift."),
        ];
    },
};
    }

    // ── Topic 26: Interrupts, Deferred Work and Kernel Preemption ──
    {
VIZ["t26-disk-irq"] = {
    title: "From Disk Interrupt to a Running boxoffice",
    legend: [["lg-act", "active now"], ["lg-done", "done"], ["lg-cmp", "waiting"]],
    build() {
        const nodes = {
            d: { x: 10, y: 40, w: 100, h: 40, label: "vda" },
            c: { x: 160, y: 40, w: 110, h: 40, label: "APIC" },
            h: { x: 320, y: 40, w: 130, h: 40, label: "handler" },
            s: { x: 500, y: 40, w: 120, h: 40, label: "softirq" },
            t: { x: 160, y: 150, w: 130, h: 40, label: "ticketd" },
            b: { x: 360, y: 150, w: 140, h: 40, label: "boxoffice" },
        };
        const edges = [{ a: "d", b: "c" }, { a: "c", b: "h" }, { a: "h", b: "s" }, { a: "s", b: "b" }];
        // The arrow to boxoffice leaves from under "softirq", so its state is written above the box.
        const at = (n, e, sub) => {
            const { s: softirq, ...rest } = sub;
            return { stage: scene(630, 220, nodes, edges, { n, e, sub: rest, caps: softirq ? [[560, 28, softirq]] : [] }) };
        };
        const f = (n, e, sub, note) => Object.assign(at(n, e, sub), { note });
        return [
            f({ t: "n-act", b: "n-cmp" }, {}, { t: "on cpu1", b: "waits for fsync" }, "<code>boxoffice</code> sleeps until Mira's booking is on disk. <code>ticketd</code> runs."),
            f({ d: "n-act", t: "n-act", b: "n-cmp" }, {}, { d: "write done", t: "on cpu1", b: "waits for fsync" }, "The disk finishes and sends a message-signalled interrupt."),
            f({ c: "n-act", t: "n-act", b: "n-cmp" }, { "d>c": "e-act" }, { c: "vector + CPU", t: "on cpu1" }, "The interrupt controller delivers a <b>vector</b> to cpu1."),
            f({ h: "n-act", t: "n-cmp", b: "n-cmp" }, { "c>h": "e-act" }, { h: "interrupts off", t: "paused" }, "The CPU looks the vector up in the IDT and runs the driver's handler."),
            f({ h: "n-act", s: "n-cmp", t: "n-cmp", b: "n-cmp" }, { "h>s": "e-act" }, { s: "BLOCK pending", t: "paused" }, "The handler does the minimum and marks the <code>BLOCK</code> softirq as pending."),
            f({ h: "n-done", c: "n-done", s: "n-cmp", t: "n-cmp", b: "n-cmp" }, { "c>h": "e-done" }, { c: "EOI received", t: "paused" }, "<b>EOI</b>: the controller may deliver the next interrupt."),
            f({ s: "n-act", t: "n-cmp", b: "n-cmp" }, { "h>s": "e-done" }, { s: "interrupts on", t: "paused" }, "On the way out the softirq runs and completes the finished request."),
            f({ s: "n-done", t: "n-cmp", b: "n-act" }, { "s>b": "e-act" }, { b: "runnable", t: "paused" }, "Completion wakes the waiting thread. It is <b>runnable</b>, not yet running."),
            f({ t: "n-act", b: "n-cmp" }, {}, { t: "resumes", b: "runnable" }, "The interrupt returns. Whether to switch now depends on the preemption model."),
            f({ t: "n-cmp", b: "n-done" }, {}, { t: "runnable", b: "on cpu1" }, "<b>Conclusion.</b> The interrupt only made <code>boxoffice</code> runnable. The scheduler decides when it runs."),
        ];
    },
};

VIZ["t26-q-preempt"] = {
    title: "When Does boxoffice Run?",
    legend: [["lg-act", "running"], ["lg-cmp", "runnable, waiting"], ["lg-done", "got the CPU"]],
    options: [
        { value: "none", label: "No forced preemption" },
        { value: "full", label: "Full preemption" },
        { value: "lazy", label: "Lazy preemption" },
    ],
    build(option = "none") {
        const run = { t: "running", c: "is-act" }, wait = { t: "runnable", c: "is-cmp" }, got = { t: "running", c: "is-done" };
        const lines = ["enter system call (0 ms)", "disk interrupt wakes (1 ms)", "timer tick (4 ms)", "timer tick (8 ms)", "system call returns"];
        const f = (time, t, b, flag, line, note) => ({
            stage: splitHTML(stackHTML(rowHTML("time", [time]), rowHTML("ticketd", [t]), rowHTML("boxoffice", [b]), rowHTML("flag", [flag])), "events", lines, line < 0 ? {} : { [line]: "is-act" }),
            note,
        });
        const asleep = "asleep", none = "not set";
        const head = [
            f("0 ms", run, asleep, none, 0, "<code>ticketd</code> enters a system call that needs 10 ms in the kernel."),
            f("1 ms", { t: "interrupted", c: "is-cmp" }, asleep, none, 1, "The disk interrupt arrives on this CPU."),
        ];
        if (option === "full") return head.concat([
            f("1 ms", { t: "interrupted", c: "is-cmp" }, wait, "reschedule now", 1, "The handler's work wakes <code>boxoffice</code> and sets the flag."),
            f("1 ms", { t: "preempted", c: "is-cmp" }, got, none, 1, "Leaving the interrupt, the kernel sees that preemption is allowed and switches."),
            f("later", wait, got, none, -1, "<code>ticketd</code> waits with its system call half done."),
            f("later", run, { t: "asleep again" }, none, 4, "<b>Conclusion.</b> Full preemption: no wait, at the price of more switching."),
        ]);
        if (option === "lazy") return head.concat([
            f("1 ms", run, wait, "reschedule later", 1, "Only the lazy flag is set. The interrupt returns to <code>ticketd</code>."),
            f("3 ms", run, wait, "reschedule later", -1, "<code>ticketd</code> keeps running inside the kernel."),
            f("4 ms", { t: "interrupted", c: "is-cmp" }, wait, "reschedule now", 2, "The tick turns \"later\" into \"now\"."),
            f("4 ms", wait, got, none, 2, "<b>Conclusion.</b> Lazy preemption: the wait is at most about one tick, here 3 ms."),
        ]);
        return head.concat([
            f("1 ms", run, wait, "reschedule now", 1, "<code>boxoffice</code> is runnable and the flag is set, but no forced switch is allowed."),
            f("4 ms", run, wait, "reschedule now", 2, "A tick comes and goes. Kernel code is not interrupted for a switch."),
            f("8 ms", run, wait, "reschedule now", 3, "Another tick. Still no switch."),
            f("10 ms", wait, got, none, 4, "<b>Conclusion.</b> No forced preemption: <code>boxoffice</code> waited 9 ms for the system call to return."),
        ]);
    },
};

VIZ["t26-q-spin"] = {
    title: "A Lock Shared With an Interrupt Handler",
    legend: [["lg-act", "running"], ["lg-out", "stuck"], ["lg-done", "finished"]],
    options: [
        { value: "plain", label: "spin_lock" },
        { value: "mutex", label: "mutex" },
        { value: "irqsave", label: "spin_lock_irqsave" },
    ],
    build(option = "plain") {
        const take = option === "plain" ? "spin_lock(&q_lock);" : option === "mutex" ? "mutex_lock(&q_lock);" : "spin_lock_irqsave(&q_lock, f);";
        const lines = [take, "add_job(q);", "unlock", "-- handler --", "lock q_lock", "remove_job(q);"];
        const f = (w, h, lock, irq, line, note) => ({
            stage: splitHTML(stackHTML(rowHTML("write()", [w]), rowHTML("handler", [h]), rowHTML("q_lock", [lock]), rowHTML("interrupts", [irq])), "driver on cpu1", lines, { [line]: "is-act" }),
            note,
        });
        const act = { t: "running", c: "is-act" }, held = { t: "held by write()", c: "is-act" }, idle = "not started";
        const under = { t: "paused", c: "is-cmp" };
        const irqOff = option === "irqsave" ? "off" : "on";
        const head = [
            f(act, idle, "free", "on", 0, "<code>write()</code> is about to take the lock."),
            f(act, idle, held, irqOff, 0, option === "irqsave" ? "It takes the lock and turns interrupts off on cpu1." : "It takes the lock. Interrupts stay on."),
            f(act, idle, held, irqOff, 1, "The printer raises its interrupt while the job is being added."),
        ];
        if (option === "irqsave") return head.concat([
            f(act, { t: "held back", c: "is-cmp" }, held, "off", 2, "The interrupt stays pending while <code>write()</code> finishes."),
            f({ t: "done", c: "is-done" }, { t: "pending" }, "free", "on", 2, "Unlock, then restore interrupts."),
            f({ t: "done", c: "is-done" }, act, { t: "held by handler", c: "is-act" }, "off", 4, "Now the handler runs and gets the lock at once."),
            f({ t: "done", c: "is-done" }, { t: "done", c: "is-done" }, "free", "on", 5, "<b>Conclusion.</b> With interrupts off around the lock, the handler can never spin on its own CPU's holder."),
        ]);
        const bad = option === "plain";
        return head.concat([
            f(under, act, held, "off", 3, "The handler runs on top of <code>write()</code> on the same CPU. A hard handler runs with interrupts off."),
            f(under, { t: bad ? "spinning" : "tries to sleep", c: "is-out" }, held, "off", 4, bad ? "The lock is taken, so the handler loops." : "The mutex is taken, so it tries to sleep. A handler cannot."),
            f(under, { t: bad ? "still spinning" : "kernel BUG", c: "is-out" }, held, "off", 4, bad ? "<code>write()</code> cannot run until the handler returns." : "The kernel reports scheduling while atomic."),
            f({ t: bad ? "never resumes" : "may never resume", c: "is-out" }, { t: bad ? "never returns" : "broken", c: "is-out" }, held, "off", 4, bad ? "<b>Conclusion.</b> The CPU is stuck: each side waits for the other." : "<b>Conclusion.</b> A sleeping lock must never be taken in a hard handler."),
        ]);
    },
};
    }

    // ── Topic 27: Booting in Depth: Firmware to PID 1 ──
    {
VIZ["t27-boot"] = {
    title: "lantern-01 from Power-On to the First Booking",
    legend: [["lg-act", "running now"], ["lg-done", "finished"]],
    build() {
        const names = ["firmware", "boot loader", "kernel", "initramfs /init", "systemd (PID 1)", "services"];
        const frame = (at, memory, root, note) => ({
            stage: stackHTML(
                rowHTML("stage", names.map((n, i) => ({ t: n, c: i === at ? "is-act" : i < at ? "is-done" : "is-ghost" }))),
                rowHTML("in memory", memory.length ? memory : [{ t: "nothing yet", c: "is-ghost" }]),
                rowHTML("root /", [root])),
            note,
        });
        const none = { t: "none", c: "is-ghost" };
        const ram = { t: "RAM copy", c: "is-act" };
        const disk = { t: "SSD, ext4", c: "is-done" };
        return [
            frame(-1, [], none, "Power comes on. No program is in memory yet."),
            frame(0, ["firmware"], none, "The firmware sets up the hardware and picks a boot entry."),
            frame(1, ["loader"], none, "The loader is a file on the EFI System Partition. It shows the menu."),
            frame(1, ["loader", "kernel", "initramfs"], none, "It copies the kernel and the initramfs into memory and passes the command line."),
            frame(2, ["kernel", "initramfs"], none, "The kernel unpacks itself and sets up memory, interrupts and the scheduler."),
            frame(2, ["kernel", "initramfs files"], ram, "It unpacks the <code>cpio</code> archive into a file system in RAM."),
            frame(3, ["kernel", "/init"], ram, "<code>/init</code> runs as PID 1 and loads the disk driver."),
            frame(3, ["kernel", "/init"], disk, "It mounts the real root and switches <code>/</code> to it."),
            frame(4, ["kernel", "systemd"], disk, "<code>exec</code> replaces <code>/init</code> with systemd. The PID is still <b>1</b>."),
            frame(5, ["kernel", "systemd", "ticketd"], disk, "systemd starts units in the declared order; unrelated ones run together."),
            frame(5, ["kernel", "systemd", "ticketd", "boxoffice"], disk, "<code>boxoffice</code> listens on port 8080."),
            frame(6, ["kernel", "systemd", "ticketd", "boxoffice"], disk, "<b>Conclusion.</b> Each stage only had to find and start the next one."),
        ];
    },
};

VIZ["t27-q-panic"] = {
    title: "Who Turns UUID= into a Disk?",
    legend: [["lg-act", "working"], ["lg-done", "success"], ["lg-out", "failed"]],
    options: [
        { value: "missing", label: "Entry without an initrd line" },
        { value: "present", label: "Entry with an initrd line" },
    ],
    build(option = "missing") {
        const ok = option === "present";
        const frame = (kernel, helper, disk, note) => ({
            stage: stackHTML(rowHTML("kernel", [kernel]), rowHTML("initramfs", [helper]), rowHTML("disk", [disk])),
            note,
        });
        const helper = ok ? { t: "in memory", c: "is-done" } : { t: "not loaded", c: "is-out" };
        const idle = { t: "healthy, not yet opened" };
        const start = [
            frame({ t: "starting", c: "is-act" }, helper, idle, ok ? "The loader has put both files in memory." : "The loader has put only the kernel in memory."),
            frame({ t: "reads root=UUID=3f9c…", c: "is-act" }, helper, idle, "The command line names the file system by its <code>UUID</code>."),
        ];
        if (ok) return start.concat([
            frame({ t: "runs /init" }, { t: "loads driver", c: "is-act" }, idle, "<code>/init</code> loads the driver it needs."),
            frame({ t: "waiting" }, { t: "reads file system IDs", c: "is-act" }, idle, "Its tools look inside each partition for the UUID."),
            frame({ t: "waiting" }, { t: "found it", c: "is-done" }, { t: "match", c: "is-done" }, "The UUID matches one partition."),
            frame({ t: "root mounted", c: "is-done" }, { t: "done", c: "is-done" }, { t: "mounted as /", c: "is-done" }, "<b>Conclusion.</b> The lookup is user-space work, done in the initramfs."),
        ]);
        return start.concat([
            frame({ t: "no /init to run", c: "is-act" }, helper, idle, "There is no early <code>/init</code>, so the kernel must mount the root itself."),
            frame({ t: "UUID= unknown", c: "is-out" }, helper, idle, "It knows <code>/dev/</code>, <code>PARTUUID=</code> and device numbers, not <code>UUID=</code>."),
            frame({ t: "no device", c: "is-out" }, helper, idle, "It has no device to open: <code>unknown-block(0,0)</code>."),
            frame({ t: "panic", c: "is-out" }, helper, { t: "never touched", c: "is-done" }, "<b>Conclusion.</b> The disk is fine. Repairing it would change nothing."),
        ]);
    },
};

VIZ["t27-q-chain"] = {
    title: "Which Chain Sets the Boot Time?",
    legend: [["lg-act", "running"], ["lg-done", "finished"]],
    options: [
        { value: "add", label: "Add Up the Times" },
        { value: "chain", label: "Follow the Critical Chain" },
    ],
    build(option = "add") {
        const serial = option === "add";
        const starts = serial ? { "local-fs": 0, network: 2, cache: 7, ticketd: 11, boxoffice: 11.4 } : { "local-fs": 0, network: 2, cache: 2, ticketd: 2, boxoffice: 7 };
        const length = { "local-fs": 2, network: 5, cache: 4, ticketd: 0.4, boxoffice: 0.5 };
        const times = serial ? [0, 2, 7, 11, 11.4, 11.9] : [0, 2, 2.4, 6, 7, 7.5];
        const notes = serial
            ? ["The wrong model: one unit at a time.", "<code>local-fs</code> ends at 2.0 s.", "<code>network-online</code> alone until 7.0 s.", "Then <code>report-cache</code> alone until 11.0 s.", "Then <code>ticketd</code> until 11.4 s.", "<b>Conclusion.</b> 11.9 s is wrong: these units do not wait for each other."]
            : ["Time 0: only <code>local-fs</code> can start.", "At 2.0 s three units start together.", "<code>ticketd</code> is done at 2.4 s.", "<code>report-cache</code> is done at 6.0 s.", "The network is up at 7.0 s, so <code>boxoffice</code> starts.", "<b>Conclusion.</b> 7.5 s: <code>local-fs</code> → network → <code>boxoffice</code> is the longest path."];
        return times.map((now, f) => ({
            stage: timelineHTML(640, Object.keys(starts).map((n) => {
                const from = starts[n];
                const to = Math.min(now, from + length[n]);
                const marks = to > from ? [{ at: from / 12, width: (to - from) / 12, label: "", state: to < from + length[n] ? "n-act" : "n-done" }] : [];
                return { label: n, marks };
            }), [{ at: 0, label: "0 s" }, { at: 0.5, label: "6 s" }, { at: 1, label: "12 s" }], now / 12),
            note: notes[f],
        }));
    },
};

VIZ["t27-q-socket"] = {
    title: "Does boxoffice Find the Socket?",
    legend: [["lg-act", "starting"], ["lg-done", "ready"], ["lg-out", "failed"]],
    options: [
        { value: "requires", label: "Require the Service" },
        { value: "after", label: "Add the Order" },
        { value: "socket", label: "systemd Owns the Socket" },
    ],
    build(option = "requires") {
        const frame = (sock, ticketd, box, note) => ({
            stage: stackHTML(rowHTML("tickets.sock", [sock]), rowHTML("ticketd", [ticketd]), rowHTML("boxoffice", [box])),
            note,
        });
        const none = { t: "missing", c: "is-ghost" };
        const there = { t: "listening", c: "is-done" };
        const wait = { t: "not started", c: "is-ghost" };
        const run = { t: "starting", c: "is-act" };
        const ready = { t: "ready", c: "is-done" };
        const first = frame(none, wait, wait, "Boot reaches the Lantern services.");
        if (option === "requires") return [first,
            frame(none, run, run, "<code>Requires=</code> pulls <code>ticketd</code> in. With no order, both start now."),
            frame(none, { t: "loading Node", c: "is-act" }, { t: "loading Node", c: "is-act" }, "Both are still loading."),
            frame(none, run, { t: "connect()", c: "is-act" }, "<code>boxoffice</code> is quicker this time and calls <code>connect()</code>."),
            frame(none, run, { t: "ENOENT", c: "is-out" }, "The path does not exist yet."),
            frame(there, ready, { t: "logged an error", c: "is-out" }, "<b>Conclusion.</b> Requirement is not order. The winner changes between boots."),
        ];
        if (option === "after") return [first,
            frame(none, run, { t: "held back", c: "is-ghost" }, "<code>After=</code> holds <code>boxoffice</code> until <code>ticketd</code> counts as started."),
            frame(there, { t: "listening", c: "is-act" }, { t: "held back", c: "is-ghost" }, "<code>ticketd</code> creates the socket."),
            frame(there, { t: "sent READY=1", c: "is-done" }, { t: "held back", c: "is-ghost" }, "With <code>Type=notify</code> it now says it is ready."),
            frame(there, ready, run, "Only now does <code>boxoffice</code> start."),
            frame(there, ready, { t: "connected", c: "is-done" }, "<b>Conclusion.</b> Order plus a readiness signal closes the race, at the cost of waiting."),
        ];
        return [first,
            frame(there, wait, wait, "systemd creates the socket from <code>ticketd.socket</code>."),
            frame(there, wait, run, "<code>boxoffice</code> starts whenever it likes."),
            frame({ t: "1 job waiting", c: "is-act" }, wait, { t: "connected", c: "is-done" }, "Its first job waits in the socket's queue."),
            frame({ t: "1 job waiting", c: "is-act" }, run, { t: "connected", c: "is-done" }, "Traffic on the socket makes systemd start <code>ticketd</code>, which inherits it."),
            frame(there, ready, { t: "connected", c: "is-done" }, "<b>Conclusion.</b> The socket exists first, so there is no start order to get wrong."),
        ];
    },
};

VIZ["t27-q-reboot"] = {
    title: "Hard Reset or Orderly Reboot",
    legend: [["lg-act", "working"], ["lg-done", "safe"], ["lg-out", "lost or gone"]],
    options: [
        { value: "reset", label: "Reset the Machine" },
        { value: "orderly", label: "Shut Down in Order" },
    ],
    build(option = "reset") {
        const frame = (box, tix, jobs, data, note) => ({
            stage: stackHTML(rowHTML("boxoffice", [box]), rowHTML("ticketd", [tix]), rowHTML("queued tickets", [jobs]), rowHTML("unflushed writes", [data])),
            note,
        });
        const busy = { t: "serving", c: "is-act" };
        const render = { t: "rendering", c: "is-act" };
        const eight = { t: "8", c: "is-act" };
        const dirty = { t: "in page cache", c: "is-act" };
        const gone = { t: "gone", c: "is-out" };
        const start = frame(busy, render, eight, dirty, "The rush: bookings in flight, 8 tickets queued.");
        if (option === "reset") return [start,
            frame({ t: "no signal sent", c: "is-out" }, { t: "no signal sent", c: "is-out" }, eight, dirty, "Somebody presses reset. Neither service is told."),
            frame(gone, render, eight, dirty, "<code>boxoffice</code> stops in the middle of a request."),
            frame(gone, gone, eight, dirty, "<code>ticketd</code> stops in the middle of a ticket."),
            frame(gone, gone, { t: "lost", c: "is-out" }, dirty, "The queue was only in memory."),
            frame(gone, gone, { t: "lost", c: "is-out" }, { t: "lost", c: "is-out" }, "<b>Conclusion.</b> Whatever was not yet on the SSD is lost."),
        ];
        return [start,
            frame({ t: "SIGTERM: draining", c: "is-act" }, render, eight, dirty, "<code>boxoffice</code> is stopped first and takes no new bookings."),
            frame({ t: "exited", c: "is-done" }, render, eight, dirty, "It finishes its requests within 8000 ms and exits."),
            frame({ t: "exited", c: "is-done" }, { t: "SIGTERM: draining", c: "is-act" }, { t: "rendering the last 8", c: "is-act" }, dirty, "Now <code>ticketd</code> gets <code>SIGTERM</code> and finishes 320 ms of work."),
            frame({ t: "exited", c: "is-done" }, { t: "exited", c: "is-done" }, { t: "0", c: "is-done" }, dirty, "Both services are gone by their own choice."),
            frame({ t: "exited", c: "is-done" }, { t: "exited", c: "is-done" }, { t: "0", c: "is-done" }, { t: "written to SSD", c: "is-done" }, "<b>Conclusion.</b> File systems are unmounted and written out, then <code>reboot()</code> runs."),
        ];
    },
};
    }

    // ── Topic 28: Kernel Architectures: Monolithic, Microkernel and Beyond ──
    {
VIZ["t28-read-request"] = {
    title: "One Read, Two Kernel Designs",
    legend: [["lg-act", "running now"], ["lg-done", "answer delivered"]],
    options: [{ value: "mono", label: "Monolithic (Linux)" }, { value: "micro", label: "Microkernel" }],
    build(option = "mono") {
        const micro = option === "micro";
        const xs = { app: 20, fs: 195, drv: 370 };
        const low = micro ? {} : { sys: 20, fs: 195, drv: 370 };
        // One arrow for each direction, so a call and its return point the right way.
        const links = {};
        if (micro) {
            for (const [id, x] of Object.entries(xs)) {
                links[id + ">k"] = [x + 50, 78, x + 50, 148];
                links["k>" + id] = [x + 80, 148, x + 80, 78];
            }
        } else {
            Object.assign(links, {
                "app>sys": [70, 78, 70, 148], "sys>app": [100, 148, 100, 78],
                "sys>fs": [152, 162, 192, 162], "fs>sys": [192, 180, 152, 180],
                "fs>drv": [327, 162, 367, 162], "drv>fs": [367, 180, 327, 180],
            });
        }
        const names = micro
            ? { app: "boxoffice", fs: "file server", drv: "disk driver" }
            : { sys: "system call", fs: "file system", drv: "disk driver" };
        const frame = (n, e, count, note) => {
            let svg = capHTML(260, 16, "user mode above, kernel mode below") + capHTML(260, 224, count);
            for (const [id, p] of Object.entries(links)) svg += arrowHTML(...p, e[id] || "e-idle");
            if (micro) {
                for (const [id, x] of Object.entries(xs)) svg += boxHTML(x, 36, 130, 40, names[id], n[id] || "n-idle");
                svg += boxHTML(20, 150, 480, 40, "microkernel (IPC)", n.k || "n-idle");
            } else {
                svg += boxHTML(20, 36, 130, 40, "boxoffice", n.app || "n-idle");
                for (const [id, x] of Object.entries(low)) svg += boxHTML(x, 150, 130, 40, names[id], n[id] || "n-idle");
            }
            return { stage: svgHTML(520, 240, svg), note };
        };
        const c = (m, s) => `mode switches: ${m}, address-space changes: ${s}`;
        if (!micro) return [
            frame({}, {}, c(0, 0), "<code>boxoffice</code> wants a block of <code>bookings.log</code> that is not cached."),
            frame({ app: "n-act" }, {}, c(0, 0), "It calls <code>read()</code>."),
            frame({ sys: "n-act" }, { "app>sys": "e-act" }, c(1, 0), "<b>One switch</b> into kernel mode."),
            frame({ fs: "n-act" }, { "sys>fs": "e-act" }, c(1, 0), "The file system is reached by a plain <b>function call</b>."),
            frame({ drv: "n-act" }, { "fs>drv": "e-act" }, c(1, 0), "It calls the driver, again as a function."),
            frame({ drv: "n-cmp" }, {}, c(1, 0), "The disk works. The thread sleeps until the data arrives."),
            frame({ sys: "n-act" }, { "drv>fs": "e-done", "fs>sys": "e-done" }, c(1, 0), "The calls return, one by one."),
            frame({ app: "n-done" }, { "sys>app": "e-done" }, c(2, 0), "<b>Conclusion.</b> One system call: two mode switches. Every part inside shares one address space."),
        ];
        return [
            frame({}, {}, c(0, 0), "<code>boxoffice</code> wants the same block. The file system and driver are processes."),
            frame({ app: "n-act" }, { "app>k": "e-act" }, c(1, 0), "<code>boxoffice</code> sends a <b>message</b>: into the kernel."),
            frame({ fs: "n-act" }, { "k>fs": "e-act" }, c(2, 1), "The kernel switches to the file server's address space."),
            frame({ k: "n-act" }, { "fs>k": "e-act" }, c(3, 1), "The file server needs the disk, so it sends a second message."),
            frame({ drv: "n-act" }, { "k>drv": "e-act" }, c(4, 2), "The kernel switches to the driver process."),
            frame({ drv: "n-cmp" }, {}, c(4, 2), "The disk works. The driver waits for the data."),
            frame({ fs: "n-act" }, { "drv>k": "e-done", "k>fs": "e-done" }, c(6, 3), "The driver replies; the kernel returns to the file server."),
            frame({ app: "n-done" }, { "fs>k": "e-done", "k>app": "e-done" }, c(8, 4), "<b>Conclusion.</b> In this simple model: 8 mode switches and 4 address-space changes instead of 2 and 0. In return, each server is fenced off."),
        ];
    },
};

VIZ["t28-q-printer"] = {
    title: "The 418th Print Job",
    legend: [["lg-act", "running"], ["lg-out", "broken"], ["lg-done", "working"]],
    options: [{ value: "kernel", label: "Kernel module" }, { value: "user", label: "User process" }],
    build(option = "kernel") {
        const frame = (driver, kernel, app, note) => ({
            stage: stackHTML(rowHTML("printer driver", [driver]), rowHTML("kernel", [kernel]), rowHTML("boxoffice", [app])),
            note,
        });
        const ok = (t) => ({ t, c: "is-done" });
        const act = (t) => ({ t, c: "is-act" });
        const bad = (t) => ({ t, c: "is-out" });
        const where = option === "kernel" ? "inside the kernel" : "in its own process";
        const start = [
            frame(ok("idle"), ok("healthy"), ok("selling"), `The driver runs ${where}. Seats are selling.`),
            frame(act("job 417"), ok("healthy"), ok("selling"), "Job 417 prints normally."),
            frame(act("job 418"), ok("healthy"), ok("selling"), "Job 418 reaches the bug."),
        ];
        if (option === "kernel") return start.concat([
            frame(bad("bad write"), ok("healthy?"), ok("selling"), "The write is <b>privileged</b>. Nothing at the driver's edge stops it."),
            frame(bad("bad write"), bad("memory damaged"), ok("selling"), "It lands in other kernel data."),
            frame(bad("oops"), bad("panic (worst case)"), ok("selling"), "The kernel can no longer trust itself. It may kill a task, or stop."),
            frame(bad("gone"), bad("stopped"), bad("gone"), "<b>Conclusion.</b> In the worst case one printer bug ends the sales."),
        ]);
        return start.concat([
            frame(bad("bad write"), act("fault caught"), ok("selling"), "The hardware stops the access and enters the kernel."),
            frame(bad("process ended"), ok("healthy"), ok("selling"), "Only the driver process ends."),
            frame(act("restarting"), ok("healthy"), act("print timed out"), "A supervisor restarts it. <code>boxoffice</code> must not wait for ever."),
            frame(ok("job 419"), ok("healthy"), ok("selling"), "<b>Conclusion.</b> Printing paused and job 418 needs a decision, but sales went on."),
        ]);
    },
};

VIZ["t28-q-choose"] = {
    title: "Choosing by Requirements",
    legend: [["lg-act", "considering"], ["lg-done", "fits"], ["lg-out", "rejected"]],
    options: [{ value: "fashion", label: "One favourite for both" }, { value: "needs", label: "Start from needs" }],
    build(option = "fashion") {
        const frame = (a, b, note) => ({ stage: stackHTML(rowHTML("safety curtain", a), rowHTML("booking server", b)), note });
        const q = (t) => ({ t, c: "is-act" });
        const ok = (t) => ({ t, c: "is-done" });
        const no = (t) => ({ t, c: "is-out" });
        if (option === "fashion") return [
            frame(["?"], ["?"], "Two products, one question."),
            frame([q("microkernel")], [q("microkernel")], "The favourite is chosen first."),
            frame([ok("small trusted part")], [q("microkernel")], "It suits the curtain."),
            frame([ok("small trusted part")], [no("drivers missing?")], "The server needs ordinary drivers."),
            frame([ok("small trusted part")], [no("drivers missing?"), no("Node.js port?")], "It also needs Node.js and tools the staff know."),
            frame([ok("microkernel")], [no("rework needed")], "<b>Conclusion.</b> One choice for both serves only one of them."),
        ];
        return [
            frame(["?"], ["?"], "Write the needs before naming a kernel."),
            frame([q("fixed response time")], ["?"], "The curtain must react in bounded time."),
            frame([q("fixed response time"), q("certification")], ["?"], "It may need proof or certification."),
            frame([ok("small RTOS or microkernel")], ["?"], "A small real-time system fits."),
            frame([ok("small RTOS or microkernel")], [q("drivers, Node.js, staff skills")], "The server's needs are different."),
            frame([ok("small RTOS or microkernel")], [ok("monolithic (Linux)")], "A mainstream kernel fits."),
            frame([ok("small RTOS or microkernel")], [ok("monolithic (Linux)"), ok("isolate with processes")], "<b>Conclusion.</b> The unacceptable failure and the hard needs pick the design."),
        ];
    },
};
    }

    // ── Topic 29: Process Creation in Depth: clone, vfork, posix_spawn and pidfd ──
    {
(() => {
    const nodes = {
        p: { x: 20, y: 40, w: 150, h: 40, label: "parent 4100" },
        pt: { x: 20, y: 120, w: 150, h: 40, label: "page table" },
        f1: { x: 250, y: 100, w: 130, h: 40, label: "frame A" },
        f2: { x: 250, y: 170, w: 130, h: 40, label: "frame A copy" },
        c: { x: 460, y: 40, w: 150, h: 40, label: "child" },
        ct: { x: 460, y: 120, w: 150, h: 40, label: "page table" },
    };
    const edges = [{ a: "pt", b: "f1", id: "p1" }, { a: "ct", b: "f1", id: "c1" }, { a: "ct", b: "f2", id: "c2" }];
    VIZ["t29-fork-exec"] = {
        title: "fork, a Write Fault, then exec and wait",
        legend: [["lg-act", "working"], ["lg-done", "finished"], ["lg-cmp", "waiting"]],
        build() {
            const at = (n, e, sub = {}, label = {}) => scene(630, 240, nodes, edges, {
                n: Object.assign({ c: "hide", ct: "hide", f2: "hide" }, n),
                e: Object.assign({ c1: "hide", c2: "hide" }, e), sub, label,
            });
            const both = { c: "n-idle", ct: "n-idle" };
            return [
                { stage: at({ p: "n-act" }, {}, { f1: "read and write" }), note: "The parent has one page, in frame A. Its page table points there." },
                { stage: at({ p: "n-act", pt: "n-act" }, {}, { p: "calls fork()" }), note: "The parent calls <code>fork()</code>." },
                { stage: at({ c: "n-act", ct: "n-act" }, { c1: "e-act" }, { ct: "copy of parent" }), note: "The kernel creates a task and copies the <b>page table</b>, not the page." },
                { stage: at(both, { c1: "e-act" }, { f1: "read-only, 2 users" }), note: "Both tables point at frame A, now read-only for both." },
                { stage: at(Object.assign({}, both, { c: "n-act" }), { c1: "e-act" }, { c: "writes to page", f1: "read-only" }), note: "The child writes. The hardware refuses and raises a <b>page fault</b>." },
                { stage: at(Object.assign({}, both, { f2: "n-act" }), { c2: "e-act", c1: "hide" }, { f2: "private to child" }), note: "The kernel copies that one page and points the child at the copy." },
                { stage: at({ c: "n-act", ct: "n-act" }, {}, { c: "calls exec", ct: "for the new program" }, { ct: "new table" }), note: "The child calls <code>exec</code>. Its old mappings are thrown away and a new page table maps the new program. Same PID." },
                { stage: at({ p: "n-cmp", c: "n-act", ct: "n-idle" }, {}, { p: "waitpid()", c: "runs renderer" }, { ct: "new table" }), note: "The parent waits. The child runs the new program." },
                { stage: at({ p: "n-cmp", c: "n-idle", ct: "hide" }, {}, { p: "waitpid()", c: "zombie, status 0" }), note: "The child calls <code>_exit</code>. Its memory goes; a zombie keeps the status." },
                { stage: at({ p: "n-done" }, {}, { p: "got status 0" }), note: "<b>Conclusion.</b> <code>waitpid</code> collects the status and the zombie disappears." },
            ];
        },
    };
})();

VIZ["t29-q-spawn-cost"] = {
    title: "Where the Event Loop's Time Goes",
    legend: [["lg-act", "running"], ["lg-out", "blocking"], ["lg-done", "served"]],
    options: [{ value: "spawn", label: "Spawn per booking" }, { value: "worker", label: "Send to ticketd" }],
    build(option = "spawn") {
        const sp = option === "spawn";
        const frame = (loop, queue, blocked, note) => ({
            stage: stackHTML(rowHTML("event loop", [loop]), rowHTML("waiting", queue), rowHTML("blocked so far", [blocked])),
            note,
        });
        const wait = { t: "seat map", c: "is-ghost" };
        const done = { t: "seat map done", c: "is-done" };
        const work = sp ? { t: "fork ~3.5 ms", c: "is-out" } : { t: "socket write", c: "is-act" };
        const ms = (n) => (sp ? (n * 3.5) + " ms" : "0 ms of fork");
        return [
            frame({ t: "idle", c: "is-ghost" }, ["booking 1", "booking 2", "booking 3", wait], ms(0), "Three paid bookings and one seat-map request are waiting. <code>boxoffice</code> holds 180 MiB."),
            frame(work, ["booking 2", "booking 3", wait], ms(1), sp ? "Booking 1: <code>spawn</code> forks on the main thread and copies the page tables." : "Booking 1: one small message goes to <code>ticketd</code>."),
            frame(work, ["booking 3", wait], ms(2), sp ? "Booking 2 forks again. Nothing else can run." : "Booking 2: the same short write."),
            frame(work, [wait], ms(3), sp ? "Booking 3: the seat map is still waiting." : "Booking 3: done at once."),
            frame(done, [sp ? "30 bookings a second" : "jobs queue in ticketd (8)"], ms(3), sp ? "At 30 paid bookings a second this adds up to about 105 ms of every second." : "The queue of 8 jobs limits how much work piles up."),
            frame({ t: "idle", c: "is-ghost" }, [], sp ? "about 105 ms per second" : "no fork per booking", sp ? "<b>Conclusion.</b> Spawning from a large process on the main thread steals time from every request." : "<b>Conclusion.</b> A long-lived worker is created once, so bookings pay no fork."),
        ];
    },
};

VIZ["t29-q-buffer"] = {
    title: "The Buffer Is Copied Too",
    legend: [["lg-act", "running"], ["lg-out", "duplicate"], ["lg-done", "correct"]],
    options: [{ value: "exit", label: "Child calls exit" }, { value: "safe", label: "fflush and _exit" }],
    build(option = "exit") {
        const safe = option === "safe";
        const lines = safe ? ['printf("report started\\n");', "fflush(NULL);", "if (fork() == 0) _exit(0);", "wait(NULL); return 0;"]
            : ['printf("report started\\n");', "if (fork() == 0) exit(0);", "wait(NULL);", "return 0;"];
        const text = { t: "report started", c: "is-act" };
        const empty = { t: "empty", c: "is-ghost" };
        const bad = { t: "report started", c: "is-out" };
        const good = { t: "report started", c: "is-done" };
        const f = (pb, cb, out, i, note) => ({
            stage: splitHTML(stackHTML(rowHTML("parent buffer", [pb]), rowHTML("child buffer", [cb]), rowHTML("log file", out)), "backup.c", lines, i < 0 ? {} : { [i]: "is-act" }),
            note,
        });
        const none = { t: "no child yet", c: "is-ghost" };
        const gone = { t: "child gone", c: "is-ghost" };
        const nothing = [{ t: "nothing yet", c: "is-ghost" }];
        const start = [
            f(empty, none, nothing, -1, "The program writes to a file, so stdout is buffered in memory."),
            f(text, none, nothing, 0, "<code>printf</code> only puts the text in the buffer."),
        ];
        return start.concat(safe ? [
            f(empty, none, [good], 1, "<code>fflush</code> writes the text to the file and empties the buffer."),
            f(empty, empty, [good], 2, "<code>fork</code> copies an empty buffer."),
            f(empty, gone, [good], 2, "<code>_exit</code> ends the child without flushing."),
            f(empty, gone, [good], 3, "<b>Conclusion.</b> The line is written once."),
        ] : [
            f(text, text, nothing, 1, "<code>fork</code> copies the memory, and the buffer with it."),
            f(text, empty, [bad], 1, "The child calls <code>exit</code>, which flushes its copy."),
            f(text, gone, [bad], 2, "The parent collects the child."),
            f(empty, gone, [bad, bad], 3, "<b>Conclusion.</b> The parent returns, flushes its own copy, and the line appears twice."),
        ]);
    },
};

VIZ["t29-q-stale-pid"] = {
    title: "Which Process Gets the Signal?",
    legend: [["lg-act", "acting"], ["lg-out", "wrong target"], ["lg-done", "safe"]],
    options: [{ value: "kill", label: "kill by number" }, { value: "check", label: "Check name, then kill" }, { value: "pidfd", label: "pidfd, check, signal" }],
    build(option = "kill") {
        const f = (slot, script, note) => ({ stage: stackHTML(rowHTML("PID 4100 is", [slot]), rowHTML("stop script", [script])), note });
        const box = { t: "boxoffice", c: "is-done" };
        const free = { t: "free", c: "is-ghost" };
        const night = { t: "nightly", c: "is-act" };
        const hit = { t: "nightly: killed", c: "is-out" };
        const idle = { t: "not started", c: "is-ghost" };
        const act = (t) => ({ t, c: "is-act" });
        if (option === "kill") return [
            f(box, idle, "<code>boxoffice</code> writes 4100 to its PID file."),
            f(free, idle, "It crashes and is reaped. The number is free."),
            f(night, idle, "Later <code>nightly</code> is given PID 4100."),
            f(night, act("read file: 4100"), "The stop script reads the old file."),
            f(night, act("kill 4100"), "It signals whatever holds the number now."),
            f(hit, act("reports success"), "<b>Conclusion.</b> The wrong program was stopped, without any error."),
        ];
        if (option === "check") return [
            f(box, idle, "<code>boxoffice</code> runs as PID 4100."),
            f(box, act("read comm"), "The script checks the name: it is <code>boxoffice</code>."),
            f(free, act("check passed"), "Right after the check, the process exits and is reaped."),
            f(night, act("check passed"), "The number is handed to <code>nightly</code> in the gap."),
            f(night, act("kill 4100"), "The script acts on an answer that is now stale."),
            f(hit, act("reports success"), "<b>Conclusion.</b> Checking first makes the gap small but does not close it."),
        ];
        return [
            f(box, idle, "<code>boxoffice</code> runs as PID 4100."),
            f(box, act("pidfd_open(4100)"), "The script gets a descriptor bound to this one process."),
            f(box, act("check name"), "It checks the name. It matches."),
            f(free, act("holds pidfd"), "The process exits and is reaped."),
            f(night, act("holds pidfd"), "The number goes to <code>nightly</code>. The descriptor does not follow it."),
            f(night, { t: "send_signal: ESRCH", c: "is-done" }, "<b>Conclusion.</b> The signal fails harmlessly, and <code>nightly</code> keeps running."),
        ];
    },
};
    }

    // ── Topic 30: Sessions, Terminals and Job Control ──
    {
VIZ["t30-jobcontrol"] = {
    title: "Ctrl-Z, bg, fg, Ctrl-C: the Terminal Changes Hands",
    legend: [["lg-act", "holds the terminal"], ["lg-cmp", "running in background"], ["lg-out", "stopped or ended"]],
    build() {
        const nodes = {
            tty: { x: 250, y: 44, w: 140, h: 40, label: "pts/0" },
            sh: { x: 60, y: 150, w: 170, h: 44, label: "bash 3900" },
            job: { x: 400, y: 150, w: 180, h: 44, label: "nightly | tee" },
        };
        const edges = [{ a: "tty", b: "sh" }, { a: "tty", b: "job" }];
        const f = (fg, shState, jobState, sub, note) => ({
            stage: scene(640, 230, nodes, edges, {
                n: { sh: shState, job: jobState, tty: "n-idle" },
                e: fg === "sh" ? { "tty>sh": "e-act", "tty>job": "hide" } : { "tty>job": "e-act", "tty>sh": "hide" },
                sub: { job: sub },
                caps: [[320, 26, "foreground: group " + (fg === "sh" ? "3900" : "5300")]],
            }),
            note,
        });
        return [
            f("sh", "n-act", "n-ghost", "not started", "The shell waits at its prompt. Its group, 3900, is the foreground group."),
            f("sh", "n-act", "n-idle", "group 5300", "Asha runs <code>nightly | tee</code>. The shell forks two children and puts both in group <b>5300</b> with <code>setpgid()</code>."),
            f("job", "n-idle", "n-act", "running", "The shell calls <code>tcsetpgrp()</code>: group 5300 now holds the terminal. The shell waits."),
            f("job", "n-idle", "n-act", "gets SIGTSTP", "Asha presses <b>Ctrl-Z</b>. The line discipline sends <code>SIGTSTP</code> to every member of group 5300."),
            f("job", "n-idle", "n-out", "stopped (T)", "Both processes stop. The shell's <code>waitpid()</code> returns and reports the stop."),
            f("sh", "n-act", "n-out", "stopped (T)", "The shell takes the terminal back and prints <code>Stopped</code>."),
            f("sh", "n-act", "n-cmp", "running, background", "<code>bg</code> sends <code>SIGCONT</code>. The job runs, but the shell keeps the terminal."),
            f("job", "n-idle", "n-act", "running", "<code>fg</code> gives the terminal to group 5300 again."),
            f("job", "n-idle", "n-out", "gets SIGINT", "<b>Ctrl-C</b> sends <code>SIGINT</code> to group 5300. The shell is in another group and is not hit."),
            f("sh", "n-act", "n-out", "ended", "<b>Conclusion.</b> The shell moves groups, the terminal signals whichever group is in front, and the shell takes the terminal back."),
        ];
    },
};

VIZ["t30-q-logout"] = {
    title: "What Happens When the ssh Connection Drops",
    legend: [["lg-act", "signalled"], ["lg-out", "ended"], ["lg-done", "keeps running"]],
    options: [
        { value: "amp", label: "Trust the ampersand" },
        { value: "nohup", label: "Ignore the hang-up" },
        { value: "unit", label: "Service manager" },
    ],
    build(option = "amp") {
        const unit = option === "unit";
        const cmd = { amp: "./export.sh &", nohup: "nohup ./export.sh &", unit: "systemd-run export.sh" }[option];
        const owner = unit ? "started by systemd" : "job of bash, session 3900";
        const nohup = option === "nohup";
        const f = (sshd, bash, job, jobText, note) => ({
            stage: stackHTML(
                rowHTML("command", [cmd]),
                rowHTML("sshd", [sshd]),
                rowHTML("bash 3900", [bash]),
                rowHTML("export", [job, jobText])),
            note,
        });
        const up = { t: "holds pty master", c: "is-done" };
        const run = { t: "running", c: "is-done" };
        const end = unit ? { t: "running", c: "is-done" } : nohup ? { t: "running", c: "is-done" } : { t: "ended", c: "is-out" };
        return [
            f(up, "waiting at prompt", { t: "not started", c: "is-ghost" }, owner, "Asha is logged in. <code>sshd</code> holds the pty master."),
            f(up, "starts the export", run, owner, unit ? "systemd starts the export. It is <b>not</b> in Asha's session." : nohup ? "The job starts with <code>SIGHUP</code> ignored." : "The job starts in the background, in Asha's session."),
            f({ t: "connection lost", c: "is-out" }, "waiting at prompt", run, owner, "The laptop sleeps and the connection is torn down."),
            f({ t: "closes master", c: "is-act" }, { t: "gets SIGHUP", c: "is-act" }, run, owner, "Closing the master hangs up the terminal. The kernel sends <code>SIGHUP</code> to the session leader, bash."),
            f("gone", { t: "resends SIGHUP to jobs", c: "is-act" }, unit ? run : { t: "gets SIGHUP", c: "is-act" }, unit ? "not in bash's job table" : owner, unit ? "Bash signals its jobs. The export is not one of them." : "Bash resends <code>SIGHUP</code> to every job."),
            f("gone", { t: "exited", c: "is-out" }, end, nohup ? "SIGHUP ignored" : unit ? "writing sales.csv" : "sales.csv half written", unit ? "<b>Conclusion.</b> A service does not depend on any terminal. systemd writes its output where the unit says." : nohup ? "<b>Conclusion.</b> Ignoring the signal saves the job, but nothing restarts it if it fails." : "<b>Conclusion.</b> <code>&amp;</code> gives no protection: the job dies with the terminal."),
        ];
    },
};

VIZ["t30-q-ctrlc"] = {
    title: "Finding Who Receives Ctrl-C",
    legend: [["lg-act", "checked"], ["lg-done", "gets SIGINT"], ["lg-idle", "not signalled"]],
    options: [
        { value: "guess", label: "Guess by command" },
        { value: "group", label: "Select by group" },
        { value: "kill", label: "Signal the group" },
    ],
    build(option = "group") {
        const rows = [["bash", "3900"], ["tail", "4310"], ["grep", "4310"], ["nightly", "5300"], ["tee", "5300"], ["gzip", "5300"], ["boxoffice", "4100"]];
        const guess = option === "guess";
        const want = (i) => guess ? i === 3 : rows[i][1] === "5300";
        const stage = (upto, act) => {
            const cells = [["command", "PGID", "gets SIGINT?"]];
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };
            rows.forEach((r, i) => {
                cells.push([r[0], r[1], i < upto ? (want(i) ? "yes" : "no") : "…"]);
                if (i < upto && want(i)) marks[(i + 1) + ",2"] = "is-done";
                if (i === act) marks[(i + 1) + ",0"] = "is-act";
            });
            const head = option === "kill" ? "kill(-5300, SIGINT)" : "TPGID = 5300";
            return stackHTML(rowHTML("rule", [head]), dataGridHTML(cells, marks));
        };
        const why = (i) => guess
            ? (i === 3 ? "This is the command Asha has in mind, so the guess says yes." : "The guess says no.")
            : (want(i) ? "PGID 5300 matches: <b>signalled</b>." : "PGID " + rows[i][1] + " does not match 5300.");
        const frames = [{ stage: stage(0, -1), note: guess ? "The guess: Ctrl-C stops the command I typed." : option === "kill" ? "A negative PID addresses a whole group." : "The terminal knows one number: the foreground group, 5300." }];
        rows.forEach((r, i) => frames.push({ stage: stage(i + 1, i), note: "<code>" + r[0] + "</code>: " + why(i) }));
        frames.push({ stage: stackHTML(stage(rows.length, -1), capRow(guess ? "tee and gzip missed" : "3 processes signalled")), note: guess ? "<b>Conclusion.</b> The guess misses <code>tee</code> and <code>gzip</code>: the kernel signals a group, not a command." : "<b>Conclusion.</b> Three processes get the signal: <code>nightly</code>, <code>tee</code> and <code>gzip</code>." });
        return frames;
        function capRow(t) { return rowHTML("result", [{ t, c: guess ? "is-out" : "is-done" }]); }
    },
};

VIZ["t30-q-buffer"] = {
    title: "Where the Bytes Are When the Process Is Killed",
    legend: [["lg-act", "moving"], ["lg-out", "lost"], ["lg-done", "safe"]],
    options: [
        { value: "block", label: "Blame the pipe (default buffering)" },
        { value: "line", label: "Line buffered" },
    ],
    build(option = "block") {
        const line = option === "line";
        const f = (buf, pipe, file, state, note) => ({
            stage: stackHTML(rowHTML("process", [state]), rowHTML("C buffer", [buf]), rowHTML("pipe", [pipe]), rowHTML("render.log", [file])),
            note,
        });
        const empty = { t: "empty", c: "is-ghost" };
        const msg = { t: "rendering", c: "is-act" };
        const ok = { t: "rendering", c: "is-done" };
        const run = "running";
        const dead = { t: "killed", c: "is-out" };
        return [
            f(empty, empty, empty, run, "stdout is a pipe, not a terminal." + (line ? " The program asked for line buffering." : " C chooses block buffering.")),
            f(msg, empty, empty, "in printf()", "<code>printf()</code> copies the line into the buffer inside the process."),
            line ? f(empty, msg, empty, "in write()", "The line ends with a newline, so C calls <code>write()</code> at once.")
                 : f(msg, empty, empty, "working on the ticket", "The buffer is not full, so nothing is written yet."),
            line ? f(empty, empty, ok, "working on the ticket", "<code>tee</code> reads the pipe and writes the file.")
                 : f(msg, empty, { t: "tee waiting", c: "is-ghost" }, "working on the ticket", "<code>tee</code> waits on an empty pipe."),
            f(line ? empty : { t: "rendering", c: "is-out" }, empty, line ? ok : empty, dead, "<code>SIGKILL</code> ends the process. Its memory, including any buffer, is gone."),
            f(empty, empty, line ? ok : { t: "nothing", c: "is-out" }, { t: "gone", c: "is-out" }, line ? "<b>Conclusion.</b> Bytes already handed to the kernel survive the process." : "<b>Conclusion.</b> The pipe lost nothing: the bytes never reached it."),
        ];
    },
};
    }

    // ── Topic 31: Credentials, setuid and Resource Limits ──
    {
VIZ["t31-setuid-run"] = {
    title: "asha Runs a set-user-ID Helper",
    legend: [["lg-act", "changing now"], ["lg-done", "finished"], ["lg-out", "refused"]],
    build() {
        const lines = ["shell runs lantern-report", "kernel: execve, mode 4755", "seteuid(real)", "read asha's own file", "seteuid(1001)", "read bookings.log", "setresuid(1002,1002,1002)", "seteuid(1001)"];
        const f = (r, e, s, line, hot, note, extra = "") => ({
            stage: splitHTML(stackHTML(
                rowHTML("real", [{ t: String(r), c: hot.includes("r") ? "is-act" : "" }]),
                rowHTML("effective", [{ t: String(e), c: hot.includes("e") ? "is-act" : "" }]),
                rowHTML("saved", [{ t: String(s), c: hot.includes("s") ? "is-act" : "" }]),
                extra ? rowHTML("result", [{ t: extra, c: extra.startsWith("EPERM") ? "is-out" : "is-done" }]) : rowHTML("result", ["none yet"])
            ), "lantern-report", lines, line < 0 ? {} : { [line]: "is-act" }),
            note,
        });
        return [
            f(1002, 1002, 1002, -1, "", "<b>asha</b> is UID 1002. The helper belongs to <code>lantern</code> (1001) and has the set-user-ID bit."),
            f(1002, 1002, 1002, 0, "", "Her shell forks a child. The child has the same three IDs."),
            f(1002, 1001, 1001, 1, "es", "<code>execve</code> sets the effective ID to the file owner and copies it to saved."),
            f(1002, 1002, 1001, 2, "e", "The helper steps down first. Saved still holds 1001."),
            f(1002, 1002, 1001, 3, "", "It reads a file <b>asha</b> named. The kernel checks it as 1002, so no trick can reach more.", "read as asha"),
            f(1002, 1001, 1001, 4, "e", "<code>seteuid(1001)</code> is allowed because 1001 is the saved ID."),
            f(1002, 1001, 1001, 5, "", "Now it can read the bookings log, which belongs to <code>lantern</code>.", "log read as lantern"),
            f(1002, 1002, 1002, 6, "res", "<code>setresuid</code> overwrites all three with 1002."),
            f(1002, 1002, 1002, 7, "", "A later bug that calls <code>seteuid(1001)</code> gets refused.", "EPERM"),
            f(1002, 1002, 1002, -1, "", "<b>Conclusion.</b> Borrow the identity late, use it briefly, then change real, effective and saved together.", "EPERM for any return"),
        ];
    },
};

VIZ["t31-q-drop-order"] = {
    title: "Dropping root: Order Decides",
    legend: [["lg-act", "running"], ["lg-out", "failed or still root"], ["lg-done", "dropped"]],
    options: [{ value: "wrong", label: "User first" }, { value: "right", label: "Groups, group, user" }],
    build(option = "wrong") {
        const bad = option === "wrong";
        const lines = bad ? ["setuid(65534)", "setgid(65534)", "continue serving"] : ["setgroups([])", "setgid(65534)", "setuid(65534)", "setuid(0)"];
        const f = (uid, gid, grp, line, note, out = "none") => ({
            stage: splitHTML(stackHTML(
                rowHTML("user ID", [{ t: uid, c: uid === "0" ? "is-out" : "is-done" }]),
                rowHTML("group ID", [{ t: gid, c: gid === "0" ? "is-out" : "is-done" }]),
                rowHTML("group list", [{ t: grp, c: grp === "has root's" ? "is-out" : "is-done" }]),
                rowHTML("last result", [{ t: out, c: out === "none" ? "is-ghost" : out.startsWith("error") || out.startsWith("still") ? "is-out" : "is-done" }])
            ), "start-up code", lines, line < 0 ? {} : { [line]: "is-act" }),
            note,
        });
        if (bad) return [
            f("0", "0", "has root's", -1, "The server starts as <code>root</code>."),
            f("0", "0", "has root's", 0, "The first call asks to change the user."),
            f("65534", "0", "has root's", 0, "The user is now 65534, and the right to change groups is gone with it."),
            f("65534", "0", "has root's", 1, "<code>setgid</code> is tried.", "calling"),
            f("65534", "0", "has root's", 1, "It fails with <code>EPERM</code>. Nothing changes.", "error: EPERM"),
            f("65534", "0", "has root's", 2, "If the error is only logged, the server goes on.", "error only logged"),
            f("65534", "0", "has root's", -1, "<b>Conclusion.</b> A server that looks unprivileged still holds the root group.", "still in group 0"),
        ];
        return [
            f("0", "0", "has root's", -1, "The server starts as <code>root</code>."),
            f("0", "0", "empty", 0, "The extra groups go first, while there is still the right to do it."),
            f("0", "65534", "empty", 1, "Then the group."),
            f("65534", "65534", "empty", 2, "The user goes last."),
            f("65534", "65534", "empty", 3, "A test tries to return to UID 0.", "calling"),
            f("65534", "65534", "empty", 3, "The kernel answers <code>EPERM</code>.", "error: EPERM"),
            f("65534", "65534", "empty", -1, "<b>Conclusion.</b> Groups, group, user: every ID is dropped and there is no way back.", "drop is final"),
        ];
    },
};

VIZ["t31-q-emfile"] = {
    title: "Looking for the Limit That Bit",
    legend: [["lg-act", "looking here"], ["lg-out", "wrong or full"], ["lg-done", "fixed"]],
    options: [{ value: "shell", label: "Trust the shell" }, { value: "proc", label: "Read the process" }],
    build(option = "shell") {
        const f = (shell, service, used, note) => ({
            stage: stackHTML(rowHTML("your shell", [shell]), rowHTML("helper's limit", [service]), rowHTML("helper's use", [used])),
            note,
        });
        const sh = { t: "large number", c: "is-act" };
        const unk = { t: "not read", c: "is-ghost" };
        const full = { t: "1024 of 1024", c: "is-out" };
        if (option === "shell") return [
            f({ t: "not read" }, unk, unk, "The helper logs <code>Too many open files</code>."),
            f(sh, unk, unk, "<code>ulimit -n</code> in the shell shows a large number."),
            f({ t: "large number", c: "is-out" }, unk, unk, "That is the limit of the shell and its children only."),
            f({ t: "raised more", c: "is-act" }, unk, unk, "Raising it changes the shell again."),
            f({ t: "raised more" }, unk, { t: "still failing", c: "is-out" }, "The helper was started by systemd and is not affected."),
            f({ t: "raised more", c: "is-out" }, unk, { t: "still failing", c: "is-out" }, "<b>Conclusion.</b> The wrong process was checked, so nothing was learned."),
        ];
        return [
            f({ t: "not needed" }, unk, unk, "The helper logs <code>Too many open files</code>."),
            f({ t: "not needed" }, { t: "soft 1024", c: "is-act" }, unk, "<code>/proc/PID/limits</code> of the helper shows a soft limit of 1024."),
            f({ t: "not needed" }, { t: "soft 1024" }, full, "Counting <code>/proc/PID/fd</code> shows it is full."),
            f({ t: "not needed" }, { t: "soft 1024" }, { t: "20 files + 1004 sockets", c: "is-out" }, "About 20 descriptors are files, so only 1004 of 2000 connections fit."),
            f({ t: "not needed" }, { t: "soft 8192", c: "is-done" }, { t: "20 + 1004", c: "is-act" }, "<code>LimitNOFILE=8192</code> goes into the unit file, and the service restarts."),
            f({ t: "not needed" }, { t: "soft 8192", c: "is-done" }, { t: "2020 of 8192", c: "is-done" }, "<b>Conclusion.</b> Read the failing process, count its use, then raise the limit where it is started."),
        ];
    },
};

VIZ["t31-q-fork"] = {
    title: "A Runaway Worker Hits a Limit",
    legend: [["lg-act", "growing"], ["lg-out", "blocked"], ["lg-done", "healthy"]],
    options: [{ value: "user", label: "Limit the user (100)" }, { value: "unit", label: "TasksMax on ticketd (64)" }],
    build(option = "user") {
        const user = option === "user";
        const lim = user ? 100 : 64;
        const counts = user ? [11, 30, 60, 89] : [11, 25, 45, 64];
        const f = (t, box, note, worker = "spawning") => {
            const full = user ? t + 11 >= lim : t >= lim;
            return {
                stage: stackHTML(
                    rowHTML("ticketd tasks", [{ t: String(t), c: full ? "is-out" : "is-act" }]),
                    rowHTML("ticketd's fork", [{ t: worker, c: worker === "EAGAIN" ? "is-out" : "is-act" }]),
                    rowHTML("boxoffice tasks", ["11"]),
                    rowHTML(user ? "lantern total / limit" : "ticketd / limit", [{ t: (user ? t + 11 : t) + " / " + lim, c: full ? "is-out" : "" }]),
                    rowHTML("boxoffice new thread", [box])
                ),
                note,
            };
        };
        const ok = { t: "works", c: "is-done" };
        const idle = { t: "not asked yet", c: "is-ghost" };
        const last = user ? { t: "EAGAIN", c: "is-out" } : ok;
        return [
            f(counts[0], idle, "Both services run as <code>lantern</code> with 11 tasks each (figures for this exercise).", "not yet"),
            f(counts[1], idle, "The bug starts a new process on every retry."),
            f(counts[2], idle, "The old ones are never waited for, so the count only rises."),
            f(counts[3], idle, user ? "The user's total reaches 100." : "<code>ticketd</code> reaches its own ceiling of 64."),
            f(counts[3], idle, "<code>ticketd</code> now gets <code>EAGAIN</code> from <code>fork</code>.", "EAGAIN"),
            f(counts[3], last, user ? "<code>boxoffice</code> asks for a thread and is refused too." : "<code>boxoffice</code> asks for a thread and gets it.", "EAGAIN"),
            f(counts[3], user ? { t: "EAGAIN: no seats sold", c: "is-out" } : { t: "works: keeps selling", c: "is-done" }, user ? "<b>Conclusion.</b> A per-user limit lets one service starve its neighbours." : "<b>Conclusion.</b> A per-service limit keeps the damage inside the faulty service.", "EAGAIN"),
        ];
    },
};
    }

    // ── Topic 32: Programs on Disk: ELF, Linking and Loading ──
    {
VIZ["t32-exec-main"] = {
    title: "From execve to main()",
    legend: [["lg-act", "happening now"], ["lg-done", "in place"]],
    build() {
        const steps = [
            ["call", "boxoffice starts", "The service manager's child calls <code>execve</code> on the <code>node</code> binary. It still holds the old program's memory."],
            ["check", "permission, 256 bytes", "The kernel checks the execute permission and reads the first <b>256 bytes</b>."],
            ["format", "handler: ELF", "The bytes <code>7f 45 4c 46</code> select the ELF handler. A <code>#!</code> would select the script handler."],
            ["headers", "PT_INTERP found", "The program headers name the loader, <code>/lib64/ld-linux-x86-64.so.2</code>."],
            ["no return", "old memory dropped", "<b>Point of no return.</b> The old image, other threads and caught signal handlers are gone."],
            ["stack", "argv, envp, auxv", "A new stack gets the arguments, the environment and the auxiliary vector."],
            ["map", "program, loader, vDSO", "<code>PT_LOAD</code> segments, the loader and the vDSO are mapped. Little is read yet."],
            ["ld.so", "maps libraries", "User space starts in <code>ld.so</code>. It finds and maps each needed library."],
            ["ld.so", "patches addresses", "Relocations fill in addresses (all of them with <code>BIND_NOW</code>). RELRO becomes read-only."],
            ["ld.so", "constructors", "Thread-local storage is set up and library constructors run."],
            ["_start", "calls libc start", "<code>_start</code> calls <code>__libc_start_main</code>."],
            ["main", "V8 and libuv start", "<b>Conclusion.</b> <code>main</code> runs only after the file is mapped and the libraries are loaded; with lazy binding, a function gets its address at its first call."],
        ];
        return steps.map(([who, what, note], i) => ({
            stage: stackHTML(
                rowHTML("kernel", chipsHTML(steps.slice(0, 7).map((s) => s[0]), Object.fromEntries(steps.slice(0, 7).map((s, j) => [j, j === i ? "is-act" : j < i ? "is-done" : "is-ghost"])))),
                rowHTML("user space", chipsHTML(["libraries", "addresses", "constructors", "_start", "main"], Object.fromEntries([7, 8, 9, 10, 11].map((n, j) => [j, n === i ? "is-act" : n < i ? "is-done" : "is-ghost"])))),
                rowHTML("now", [{ t: who + ": " + what, c: "is-act" }]),
            ),
            note,
        }));
    },
};

VIZ["t32-q-search"] = {
    title: "Who Finds libqr.so.1?",
    legend: [["lg-act", "searching"], ["lg-done", "found"], ["lg-out", "failed"]],
    options: [
        { value: "program", label: "RUNPATH on program only" },
        { value: "env", label: "LD_LIBRARY_PATH=lib" },
        { value: "library", label: "RUNPATH on libtkt" },
    ],
    build(option = "program") {
        const env = option === "env", own = option === "library";
        const list = env ? "LD_LIBRARY_PATH: lib" : own ? "libtkt RUNPATH: $ORIGIN" : "libtkt has no RUNPATH";
        const frame = (tkt, qr, looking, note) => ({
            stage: stackHTML(
                rowHTML("render", [{ t: "needs libtkt.so.1", c: tkt }]),
                rowHTML("libtkt", [{ t: "needs libqr.so.1", c: qr }]),
                rowHTML("searching", [looking]),
            ),
            note,
        });
        const first = env ? "LD_LIBRARY_PATH: lib" : "render RUNPATH: $ORIGIN/lib";
        const out = [
            frame("is-ghost", "is-ghost", "nothing yet", "<code>render</code> needs one library, which needs another."),
            frame("is-act", "is-ghost", { t: first, c: "is-act" }, "The loader looks for <code>libtkt.so.1</code>."),
            frame("is-done", "is-ghost", { t: "found in lib", c: "is-done" }, "The direct dependency is found."),
            frame("is-done", "is-act", "reading libtkt", "Now <code>libtkt</code> asks for <code>libqr.so.1</code>."),
            frame("is-done", "is-act", { t: list, c: "is-act" }, env ? "The variable applies to <b>every</b> dependency." : own ? "<code>libtkt</code>'s own list is used; <code>$ORIGIN</code> is its folder." : "The program's <code>RUNPATH</code> does <b>not</b> apply here."),
        ];
        if (env || own) {
            out.push(frame("is-done", "is-done", { t: "found in lib", c: "is-done" }, "<code>libqr</code> is found."));
            out.push(frame("is-done", "is-done", { t: "main() runs: prints 25", c: "is-done" }, env ? "<b>Conclusion.</b> It works only while the variable is set." : "<b>Conclusion.</b> Each file names the folder of its own needs, so it works anywhere."));
        } else {
            out.push(frame("is-done", "is-act", { t: "ld.so.cache: no", c: "is-out" }, "The cache does not know this private library."));
            out.push(frame("is-done", "is-out", { t: "default folders: no", c: "is-out" }, "<b>Conclusion.</b> The start fails with exit 127, before <code>main</code>."));
        }
        return out;
    },
};

VIZ["t32-q-pages"] = {
    title: "Pages of the RW Segment",
    legend: [["lg-act", "being counted"], ["lg-done", "from file"], ["lg-out", "missed"]],
    options: [
        { value: "file", label: "File bytes only" },
        { value: "mem", label: "MemSiz and boundaries" },
    ],
    build(option = "file") {
        const full = option === "mem";
        const pages = ["0x21000", "0x22000", "0x23000", "0x24000"];
        const frame = (marks, fact, note) => ({ stage: stackHTML(rowHTML("pages", pages.map((t, i) => ({ t, c: marks[i] || "" }))), rowHTML("so far", [fact])), note });
        const out = [
            frame({}, "start 0x21f30", "The segment starts near the end of a page, at <code>0x21f30</code>."),
            frame({ 0: "is-act" }, "208 bytes in page 1", "Only <code>0x1000 - 0xf30</code> = 208 bytes of the segment are on the first page."),
            frame({ 0: "is-done", 1: "is-act" }, "4304 file bytes placed", "The second page is full of file bytes: 208 + 4096 = 4304."),
            frame({ 0: "is-done", 1: "is-done", 2: "is-act" }, "632 more file bytes", "The file part is 4936 bytes, so 632 spill onto <code>0x23000</code>."),
        ];
        if (full) {
            out.push(frame({ 0: "is-done", 1: "is-done", 2: "is-cmp" }, "rest of page: zeros", "<code>MemSiz</code> goes further: the rest of this page is zeroed."));
            out.push(frame({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-act" }, "ends at 0x24517", "The segment's last byte is <code>0x24517</code>, on a fourth page."));
            out.push(frame({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-cmp" }, "4 pages, 4768 zero bytes", "<b>Conclusion.</b> Count from <code>MemSiz</code> and round to page boundaries: 4 pages."));
        } else {
            out.push(frame({ 0: "is-done", 1: "is-done", 2: "is-done" }, "guess: 2 pages", "The guess said 2 pages, but the file bytes already touch 3."));
            out.push(frame({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-out" }, "4th page missed", "<b>Conclusion.</b> Zeroed variables reach a fourth page that <code>FileSiz</code> never mentions."));
        }
        return out;
    },
};
    }

    // ── Topic 33: Threading Models: Kernel Threads, Green Threads and Runtimes ──
    {
VIZ["t33-handoff"] = {
    title: "A Blocking Call in an M:N Runtime",
    legend: [["lg-act", "running"], ["lg-out", "blocked in the kernel"], ["lg-done", "finished"]],
    build() {
        const f = (p0q, m0, p1q, m1, spare, note) => ({
            stage: panesHTML([
                { title: "P0 queue", items: p0q, empty: "empty" },
                { title: "P1 queue", items: p1q, empty: "empty" },
                { title: "kernel threads", items: [m0, m1, spare] },
            ]),
            note,
        });
        const run = (t) => ({ text: t, cls: "is-act" });
        const blk = (t) => ({ text: t, cls: "is-out" });
        const fin = (t) => ({ text: t, cls: "is-done" });
        const idle = { text: "M2: asleep", cls: "is-ghost" };
        return [
            f(["G1", "G3", "G5"], "M0: no work yet", ["G2", "G4"], "M1: no work yet", idle, "Five goroutines, two Ps. Each kernel thread (M) needs a P to run one."),
            f(["G3", "G5"], run("M0 (P0): runs G1"), ["G4"], run("M1 (P1): runs G2"), idle, "Each M takes the next goroutine from its P. Two run in parallel."),
            f(["G3", "G5"], blk("M0: G1 in read() of a file"), ["G4"], run("M1 (P1): runs G2"), idle, "<code>G1</code> calls <code>read()</code> on a file. Thread M0 sleeps in the kernel, with G1."),
            f([{ text: "G3", cls: "is-out" }, { text: "G5", cls: "is-out" }], blk("M0: G1 in read() of a file"), ["G4"], run("M1 (P1): runs G2"), idle, "Without help, <code>G3</code> and <code>G5</code> would be stuck behind M0."),
            f(["G3", "G5"], blk("M0: G1 blocked, no P"), ["G4"], run("M1 (P1): runs G2"), { text: "M2 (P0): woken", cls: "is-cmp" }, "The runtime takes P0 from M0 and gives it to another thread, M2."),
            f(["G5"], blk("M0: G1 blocked, no P"), ["G4"], run("M1 (P1): runs G2"), run("M2 (P0): runs G3"), "M2 runs <code>G3</code>. The blocked call costs one thread, not the queue."),
            f(["G5"], blk("M0: G1 blocked, no P"), [], run("M1 (P1): runs G4"), run("M2 (P0): runs G3"), "<code>G2</code> finishes on M1, which moves on to <code>G4</code>."),
            f([], blk("M0: G1 blocked, no P"), [], run("M1 (P1): runs G4"), run("M2 (P0): runs G5"), "<code>G3</code> finishes and M2 starts <code>G5</code>."),
            f(["G1"], { text: "M0: asleep, no P", cls: "is-ghost" }, [], run("M1 (P1): runs G4"), run("M2 (P0): runs G5"), "The read returns. No P is free, so <code>G1</code> waits in a queue (in Go, the global one; drawn under P0) and M0 sleeps."),
            f([], { text: "M0: asleep, no P", cls: "is-ghost" }, [], fin("M1: G4 done"), run("M2 (P0): runs G1"), "<code>G5</code> and <code>G4</code> are done. M2 picks up <code>G1</code>, which continues on a different thread than before."),
            f([], { text: "M0: asleep, no P", cls: "is-ghost" }, [], fin("M1: idle"), fin("M2: all done"), "<b>Conclusion.</b> The P, not the thread, carries the queue, so it can be moved away from a blocked thread."),
        ];
    },
};

VIZ["t33-q-loop"] = {
    title: "Where Do the Ten Renders Run?",
    legend: [["lg-act", "running"], ["lg-out", "late"], ["lg-done", "answered"]],
    options: [{ value: "loop", label: "On the event loop" }, { value: "worker", label: "In a worker" }],
    build(option = "loop") {
        const worker = option === "worker";
        const lanes = (n, map, late, note) => {
            const render = n > 0 ? [{ at: 0.02, width: n * 0.09, label: n === 1 ? "R1" : n + " x 40 ms", state: "n-act" }] : [];
            const served = map ? [{ at: worker ? 0.045 : 0.93, width: 0.06, label: "map", state: worker ? "n-done" : "n-out" }] : [];
            const loop = worker ? served : render.concat(served);
            const rows = [{ label: "event loop", marks: loop }];
            if (worker) rows.push({ label: "worker", marks: render });
            return { stage: timelineHTML(640, rows, [{ at: 0.02, label: "0 ms" }, { at: 0.47, label: "200 ms" }, { at: 0.92, label: "400 ms" }], late), note };
        };
        const frames = [
            lanes(0, false, 0.02, "Ten paid bookings arrive. A seat-map request is due at 10 ms."),
            lanes(1, false, 0.11, worker ? "The worker thread starts the first render. The loop is idle." : "The loop thread starts the first render."),
        ];
        frames.push(lanes(worker ? 1 : 2, worker, worker ? 0.11 : 0.2, worker ? "At 10 ms the loop answers the seat map at once, on another core." : "At 10 ms the seat map is due, but the thread is busy rendering."));
        for (const n of [4, 7]) frames.push(lanes(n, worker, 0.02 + n * 0.09, `${n} renders done, ${n * 40} ms of CPU so far.` + (worker ? "" : " The seat map still waits.")));
        frames.push(lanes(10, worker, 0.92, "All ten renders end at about 400 ms."));
        frames.push(lanes(10, true, 0.99, worker ? "<b>Conclusion.</b> A second kernel thread keeps the loop free: the map was answered on time." : "<b>Conclusion.</b> The seat map runs only now, about 390 ms late: one thread, one queue."));
        return frames;
    },
};

VIZ["t33-q-pool"] = {
    title: "Bookings Arriving at 30 per Second",
    legend: [["lg-act", "holding a thread"], ["lg-out", "waiting for a thread"], ["lg-done", "finished"]],
    options: [{ value: "four", label: "4 threads" }, { value: "little", label: "7 threads" }],
    build(option = "four") {
        const n = option === "little" ? 7 : 4;
        const frames = [];
        for (const ms of [0, 100, 200, 250, 1000, 3000, 10000]) {
            const arrived = Math.floor((ms * 30) / 1000);
            let done = 0, busy = 0;
            const freeAt = new Array(n).fill(0);
            for (let i = 0; i < arrived; i++) {
                const a = (i * 1000) / 30, t = freeAt.indexOf(Math.min(...freeAt)), start = Math.max(a, freeAt[t]);
                freeAt[t] = start + 207;
                if (freeAt[t] <= ms) done++; else if (start <= ms) busy++;
            }
            const waiting = arrived - done - busy;
            let note;
            if (ms === 0) note = `The pool has <b>${n}</b> threads. Each booking holds one for 207 ms.`;
            else if (ms === 10000) note = n === 4 ? "<b>Conclusion.</b> Four threads finish about 19 a second, and the queue grows without end." : "<b>Conclusion.</b> About 6 bookings are in flight, so 7 threads are enough and nobody queues.";
            else note = `After ${ms} ms: ${arrived} arrived, ${done} finished, ${waiting} waiting.`;
            frames.push({ stage: stackHTML(rowHTML("arrived", [String(arrived)]), rowHTML("on a thread", [{ t: busy + " of " + n, c: "is-act" }]), rowHTML("waiting", [{ t: String(waiting), c: waiting ? "is-out" : "is-done" }]), rowHTML("finished", [{ t: String(done), c: "is-done" }])), note });
        }
        return frames;
    },
};

VIZ["t33-q-context"] = {
    title: "Two Requests on One Thread",
    legend: [["lg-act", "running"], ["lg-out", "wrong name"], ["lg-done", "correct"]],
    options: [{ value: "shared", label: "Module variable" }, { value: "local", label: "Per request" }],
    build(option = "shared") {
        const local = option === "local";
        const lines = local
            ? ["request.run(name, async () => {", "  await pay();", "  print(request.getStore());", "});"]
            : ["currentCustomer = name;", "await pay();", "print(currentCustomer);"];
        const f = (mira, dev, vars, line, note) => ({
            stage: splitHTML(stackHTML(rowHTML("Mira", [mira]), rowHTML("Dev", [dev]), rowHTML(local ? "stored values" : "currentCustomer", vars)), "book()", lines, line < 0 ? {} : { [line]: "is-act" }),
            note,
        });
        const act = (t) => ({ t, c: "is-act" });
        const p = "paying";
        const v1 = local ? ["Mira's: Mira"] : ["Mira"];
        const v2 = local ? ["Mira's: Mira", "Dev's: Dev"] : ["Dev"];
        return [
            f("not started", "not started", ["empty"], -1, "Both requests run on the same event-loop thread."),
            f(act("starts"), "not started", v1, 0, "Mira's request stores her name."),
            f(p, "not started", v1, local ? 1 : 1, "She reaches <code>await</code> and pauses."),
            f(p, act("starts"), v2, 0, local ? "Dev gets his own slot. Mira's is untouched." : "Dev's request runs and overwrites the variable."),
            f(p, p, v2, 1, "Dev pauses too. His payment takes 10 ms, Mira's 20 ms."),
            f(p, { t: "printed Dev", c: "is-done" }, v2, 2, "Dev resumes first and prints his own name."),
            f({ t: local ? "printed Mira" : "printed Dev", c: local ? "is-done" : "is-out" }, { t: "printed Dev", c: "is-done" }, v2, 2, local ? "<b>Conclusion.</b> The value travels with the request, so Mira gets her own ticket." : "<b>Conclusion.</b> Mira's ticket says Dev: one thread does not mean one request at a time."),
        ];
    },
};
    }

    // ── Topic 34: How Locks Are Built: Atomics, Spinlocks and Futexes ──
    {
(() => {
const pic = (word, threads, queue, code, mark, pill) => splitHTML(
    stackHTML(rowHTML("lock word", [{ t: String(word), c: word === 0 ? "is-done" : "is-act" }]),
        rowHTML("threads", threads.map(([t, c]) => ({ t, c }))),
        rowHTML("asleep in kernel", queue.length ? queue : [{ t: "nobody", c: "is-ghost" }])),
    "three-state mutex", code, mark >= 0 ? { [mark]: "is-act" } : {}, pill);

VIZ["t34-futex-mutex"] = {
    title: "Three threads share one futex mutex",
    legend: [["lg-act", "running this step"], ["lg-done", "free"]],
    build() {
        const code = ["CAS 0 -> 1 ? done", "else exchange(2)", "FUTEX_WAIT(2)", "woken: exchange(2)", "exchange(0) == 2 ?", "  FUTEX_WAKE(1)"];
        const f = (w, a, b, c, q, m, note, pill) => ({ stage: pic(w, [["T1 " + a, a === "holds" ? "is-done" : ""], ["T2 " + b, b === "holds" ? "is-done" : ""], ["T3 " + c, c === "holds" ? "is-done" : ""]], q, code, m, pill), note });
        return [
            f(0, "idle", "idle", "idle", [], -1, "The word is <code>0</code>: the lock is free."),
            f(1, "holds", "idle", "idle", [], 0, "<b>T1</b> swaps 0 for 1. No system call.", ["0 syscalls", "is-done"]),
            f(1, "holds", "CAS fails", "idle", [], 0, "<b>T2</b> expects 0 but finds 1."),
            f(2, "holds", "marks 2", "idle", [], 1, "T2 writes <code>2</code>: somebody may be asleep."),
            f(2, "holds", "asleep", "idle", ["T2"], 2, "The kernel sees 2 is still there, so T2 sleeps.", ["1 syscall", "is-act"]),
            f(2, "holds", "asleep", "asleep", ["T2", "T3"], 2, "<b>T3</b> does the same and sleeps behind T2.", ["2 syscalls", "is-act"]),
            f(0, "unlocks", "asleep", "asleep", ["T2", "T3"], 4, "T1 sets 0. The old value was 2, so it must wake someone."),
            f(0, "done", "waking", "asleep", ["T3"], 5, "<code>FUTEX_WAKE</code> wakes one thread, here T2.", ["3 syscalls", "is-act"]),
            f(2, "done", "holds", "asleep", ["T3"], 3, "T2 takes the lock by writing 2, because T3 may still sleep."),
            f(0, "done", "unlocks", "asleep", ["T3"], 4, "T2 releases a 2."),
            f(0, "done", "done", "waking", [], 5, "It wakes T3.", ["4 syscalls", "is-act"]),
            f(2, "done", "done", "holds", [], 3, "T3 takes the lock, again as 2."),
            f(0, "done", "done", "done", [], 5, "<b>Conclusion.</b> The last unlock wakes nobody. A free lock costs no call at all; only contention reaches the kernel.", ["5 syscalls", "is-done"]),
        ];
    },
};

const seatFrames = (opt) => {
    const s = (word, mira, dev, note) => ({ stage: stackHTML(rowHTML("lock word", [{ t: String(word), c: word ? "is-act" : "is-done" }]),
        rowHTML("Mira", [{ t: mira[0], c: mira[1] || "" }]), rowHTML("Dev", [{ t: dev[0], c: dev[1] || "" }])), note });
    const I = ["inside F7", "is-done"], W = ["waiting"];
    if (opt === "flag") return [
        s(0, W, W, "Both want the lock."),
        s(0, ["reads 0", "is-act"], W, "Mira tests the flag: free."),
        s(0, ["interrupted", "is-cmp"], ["reads 0", "is-act"], "The timer switches to Dev, who also sees 0."),
        s(1, ["interrupted", "is-cmp"], ["writes 1", "is-act"], "Dev takes the lock."),
        s(1, ["writes 1", "is-act"], ["inside F7", "is-out"], "Mira resumes after her test and writes 1 as well."),
        s(1, ["inside F7", "is-out"], ["inside F7", "is-out"], "<b>Conclusion.</b> Both are inside. Test and set must be one step."),
    ];
    if (opt === "spin") return [
        s(0, W, W, "Both want the lock."),
        s(1, ["CAS got 0", "is-act"], W, "Mira's CAS swaps 0 for 1."),
        s(1, I, ["CAS got 1", "is-cmp"], "Dev's CAS fails."),
        s(1, I, ["spinning", "is-out"], "Dev keeps trying and keeps a CPU busy."),
        s(0, ["unlocked", ""], ["spinning", "is-out"], "Mira stores 0."),
        s(1, ["done", ""], I, "<b>Conclusion.</b> One at a time, but the wait was paid in CPU time."),
    ];
    return [
        s(0, W, W, "Both want the lock."),
        s(1, ["CAS got 0", "is-act"], W, "Mira takes the free lock."),
        s(1, I, ["CAS got 1", "is-cmp"], "Dev's CAS fails."),
        s(2, I, ["sets 2", "is-act"], "Dev marks that somebody waits."),
        s(2, I, ["asleep", "is-ghost"], "<code>Atomics.wait</code> puts Dev to sleep."),
        s(0, ["unlocks", "is-act"], ["asleep", "is-ghost"], "Mira sees the old value was 2."),
        s(0, ["notify", "is-act"], ["waking", "is-cmp"], "She wakes one waiter."),
        s(2, ["done", ""], I, "<b>Conclusion.</b> One at a time, and the waiter used no CPU while it slept."),
    ];
};
VIZ["t34-q-seat"] = {
    title: "Three locks around seat F7",
    legend: [["lg-act", "acting"], ["lg-done", "safe"], ["lg-out", "wrong or wasteful"]],
    options: [{ value: "flag", label: "Check, then set" }, { value: "spin", label: "CAS spin" }, { value: "sleep", label: "CAS, then sleep" }],
    build(option = "flag") { return seatFrames(option); },
};

VIZ["t34-q-count"] = {
    title: "Counting futex calls",
    legend: [["lg-act", "system call"], ["lg-done", "no call"]],
    options: [{ value: "two", label: "Two states" }, { value: "three", label: "Three states" }],
    build(option = "two") {
        const three = option === "three";
        const hi = three ? 2 : 1;
        const s = (w, q, calls, note, alone = false, pairs = 0) => ({ stage: stackHTML(rowHTML("lock word", [{ t: String(w), c: w ? "is-act" : "is-done" }]),
            rowHTML("asleep", q.length ? q : [{ t: "nobody", c: "is-ghost" }]),
            rowHTML(alone ? "calls by one lone thread" : "calls so far", [{ t: String(calls), c: calls ? "is-act" : "is-done" }]),
            alone ? rowHTML("free pairs done", [String(pairs)]) : ""), note });
        const out = [
            s(1, [], 0, "T1 takes the free lock without a call."),
            s(hi, ["T2"], 1, "T2 fails and waits."),
            s(hi, ["T2", "T3"], 2, "T3 fails and waits."),
            s(hi, ["T3"], 3, "T1 unlocks and wakes T2, which retakes the lock."),
            s(hi, [], 4, "T2 unlocks and wakes T3."),
            s(0, [], 5, "T3 unlocks. Its wake finds nobody."),
            s(1, [], 0, "Now one thread alone locks the free word.", true),
        ];
        out.push(s(0, [], three ? 0 : 1, three ? "It unlocks a 1, so no wake is needed." : "It unlocks and must call wake in case someone sleeps.", true, 1));
        out.push(s(0, [], three ? 0 : 1000, three ? "<b>Conclusion.</b> 1,000 free pairs: 0 calls. Contended case: 5 calls." : "<b>Conclusion.</b> 1,000 free pairs: 1,000 useless calls. Contended case: 5 calls.", true, 1000));
        return out;
    },
};

VIZ["t34-q-permits"] = {
    title: "Three render permits for five workers",
    legend: [["lg-act", "acting"], ["lg-done", "rendering"], ["lg-out", "rule broken"]],
    options: [{ value: "cas", label: "CAS the count" }, { value: "read", label: "Read, then subtract" }],
    build(option = "cas") {
        const s = (p, inside, wait, note, cls = "is-done") => ({ stage: stackHTML(rowHTML("free permits", [{ t: String(p), c: p < 0 ? "is-out" : "is-act" }]),
            rowHTML("rendering", inside.length ? inside.map((t) => ({ t, c: cls })) : [{ t: "nobody", c: "is-ghost" }]),
            rowHTML("waiting", wait.length ? wait : [{ t: "nobody", c: "is-ghost" }])), note });
        if (option === "read") return [
            s(3, [], ["W1", "W2", "W3", "W4"], "Three permits, four of the workers shown."),
            s(1, ["W1", "W2"], ["W3", "W4"], "W1 and W2 each take a permit. One is left."),
            s(1, ["W1", "W2"], ["W3 saw 1", "W4"], "W3 reads 1: there is a permit."),
            s(1, ["W1", "W2"], ["W3 saw 1", "W4 saw 1"], "W4 reads 1 before W3 subtracts."),
            s(0, ["W1", "W2", "W3"], ["W4 saw 1"], "W3 subtracts."),
            s(-1, ["W1", "W2", "W3", "W4"], [], "<b>Conclusion.</b> W4 subtracts too: count -1 and four renders at once.", "is-out"),
        ];
        return [
            s(3, [], ["W1", "W2", "W3", "W4", "W5"], "Five workers, three permits."),
            s(2, ["W1"], ["W2", "W3", "W4", "W5"], "W1 swaps 3 for 2."),
            s(1, ["W1", "W2"], ["W3", "W4", "W5"], "W2 swaps 2 for 1."),
            s(0, ["W1", "W2", "W3"], ["W4", "W5"], "W3 swaps 1 for 0."),
            s(0, ["W1", "W2", "W3"], ["W4 asleep", "W5 asleep"], "W4 and W5 see 0 and sleep."),
            s(1, ["W2", "W3"], ["W4 asleep", "W5 asleep"], "W1 releases: add 1, wake one."),
            s(0, ["W2", "W3", "W4"], ["W5 asleep"], "W4 wakes and swaps 1 for 0."),
            s(1, ["W3", "W4"], ["W5 asleep"], "W2 releases: add 1, wake one."),
            s(0, ["W3", "W4", "W5"], [], "W5 wakes and swaps 1 for 0."),
            s(3, [], [], "<b>Conclusion.</b> All five rendered, never more than three at once."),
        ];
    },
};
})();
    }

    // ── Topic 35: Memory Ordering, False Sharing and Lock-Free Code ──
    {
const t35Frame = (rows, lines, mark, note, title = "code") => ({
    stage: splitHTML(stackHTML(...rows.map(([label, ...chips]) => rowHTML(label, chips))), title, lines, mark),
    note,
});
const t35c = (t, c) => ({ t, c });

VIZ["t35-sb-steps"] = {
    title: "Two Stores Wait, Two Loads Run",
    legend: [["lg-act", "running"], ["lg-out", "stale read"], ["lg-done", "in memory"]],
    build() {
        const code = ["core 0:  x = 1", "core 0:  r0 = y", "core 1:  y = 1", "core 1:  r1 = x"];
        const f = (b0, b1, mem, r0, r1, line, note) => t35Frame([["buffer of core 0", b0], ["buffer of core 1", b1], ["shared memory", ...mem], ["core 0 got", r0], ["core 1 got", r1]],
            code, line < 0 ? {} : { [line]: "is-act" }, note, "two threads");
        const zero = ["x = 0", "y = 0"], empty = "empty", none = "nothing yet";
        const x1 = t35c("x = 1", "is-act"), y1 = t35c("y = 1", "is-act"), bad0 = t35c("r0 = 0", "is-out"), bad1 = t35c("r1 = 0", "is-out");
        return [
            f(empty, empty, zero, none, none, -1, "Both flags start at 0. Each core has its own store buffer."),
            f(x1, empty, zero, none, none, 0, "Core 0 runs <code>x = 1</code>. The store goes into its buffer."),
            f(x1, y1, zero, none, none, 2, "Core 1 runs <code>y = 1</code>. That store waits in the other buffer."),
            f(x1, y1, zero, bad0, none, 1, "Core 0 reads <code>y</code>. It cannot see core 1's buffer, so it gets 0."),
            f(x1, y1, zero, bad0, bad1, 3, "Core 1 reads <code>x</code> and gets 0 too."),
            f(empty, y1, [t35c("x = 1", "is-done"), "y = 0"], bad0, bad1, -1, "Only now does <code>x = 1</code> reach memory."),
            f(empty, empty, [t35c("x = 1", "is-done"), t35c("y = 1", "is-done")], bad0, bad1, -1, "Then <code>y = 1</code> arrives. Too late for both reads."),
            f(empty, empty, ["x = 1", "y = 1"], bad0, bad1, -1, "A full fence between each store and load would force the buffer to drain first."),
            f(empty, empty, ["x = 1", "y = 1"], bad0, bad1, 1, "<b>Conclusion.</b> <code>r0 = 0</code> and <code>r1 = 0</code> is allowed on x86, although no order of the four lines gives it."),
        ];
    },
};

VIZ["t35-q-peterson"] = {
    title: "Peterson's Lock Under Three Memory Orders",
    legend: [["lg-act", "waiting in buffer"], ["lg-out", "failure"], ["lg-done", "safe"]],
    options: [{ value: "relaxed", label: "relaxed" }, { value: "acqrel", label: "release / acquire" }, { value: "seqcst", label: "seq_cst" }],
    build(option = "relaxed") {
        const safe = option === "seqcst";
        const st = option === "relaxed" ? "relaxed" : option === "acqrel" ? "release" : "seq_cst";
        const ld = option === "relaxed" ? "relaxed" : option === "acqrel" ? "acquire" : "seq_cst";
        const code = [`store flag[me] = 1  (${st})`, `store turn = other  (${st})`, `load flag[other]    (${ld})`, "enter if it is 0 or turn == me"];
        const f = (a, b, mem, where, line, note) => t35Frame([["thread 0", a], ["thread 1", b], ["shared memory", ...mem], ["inside", where]],
            code, line < 0 ? {} : { [line]: "is-act" }, note, "lock()");
        const start = ["flag0 = 0", "flag1 = 0"], both = ["flag0 = 1", "flag1 = 1"];
        const first = [
            f("outside", "outside", start, "nobody", -1, "Both threads want the critical section. Both flags are 0."),
            f(t35c("flag0 = 1", "is-act"), "outside", safe ? ["flag0 = 1", "flag1 = 0"] : start, "nobody", 0, safe ? "Thread 0 stores its flag. A seq_cst store is visible to all before the thread's next seq_cst load." : "Thread 0 stores its flag. It waits in the store buffer."),
            f(t35c("flag0 = 1", "is-act"), t35c("flag1 = 1", "is-act"), safe ? both : start, "nobody", 0, "Thread 1 stores its flag too."),
            f("turn = 1", "turn = 0", safe ? [...both, "turn = 0"] : start, "nobody", 1, "Each gives the turn to the other. Say thread 1 writes <code>turn</code> last."),
        ];
        const rest = safe ? [
            f(t35c("sees flag1 = 1", "is-cmp"), "turn = 0", [...both, "turn = 0"], "nobody", 2, "Thread 0 must see <code>flag1 = 1</code>."),
            f(t35c("turn is 0: go", "is-done"), "turn = 0", [...both, "turn = 0"], "thread 0", 3, "The turn is 0, so thread 0 enters."),
            f(t35c("in section", "is-done"), t35c("sees flag0 = 1, waits", "is-cmp"), [...both, "turn = 0"], "thread 0", 3, "Thread 1 sees the flag up and the turn not its own. It waits."),
            f("flag0 = 0", t35c("enters", "is-done"), ["flag0 = 0", "flag1 = 1"], "thread 1", 3, "Thread 0 leaves. Now thread 1 enters."),
            f("outside", t35c("in section", "is-done"), ["flag0 = 0", "flag1 = 1"], "thread 1", -1, "<b>Conclusion.</b> With <code>seq_cst</code> all threads agree on one order, so only one is ever inside."),
        ] : [
            f(t35c("reads flag1 = 0", "is-out"), "turn = 0", start, "nobody", 2, "Thread 0 loads <code>flag1</code> while that store is still hidden in the other buffer."),
            f(t35c("reads flag1 = 0", "is-out"), t35c("reads flag0 = 0", "is-out"), start, "nobody", 2, option === "acqrel" ? "Thread 1 does the same. Release and acquire do not stop a load passing an earlier store." : "Thread 1 does the same. Relaxed operations order nothing."),
            f(t35c("in section", "is-out"), t35c("in section", "is-out"), both, t35c("both threads", "is-out"), 3, "Both conditions are false, so both enter."),
            f("adds 1", "adds 1", both, t35c("both threads", "is-out"), -1, "Both read the same total and write it back. One ticket is lost."),
            f(t35c("left", "is-out"), t35c("left", "is-out"), ["flag0 = 0", "flag1 = 0"], t35c("lock failed", "is-out"), -1, "<b>Conclusion.</b> " + (option === "acqrel" ? "Release and acquire are too weak for this lock." : "Relaxed atomics are indivisible but give no order, so the lock does not lock.")),
        ];
        return [...first, ...rest];
    },
};

VIZ["t35-q-false-sharing"] = {
    title: "Who Holds the Cache Line?",
    legend: [["lg-act", "writing"], ["lg-out", "line taken away"], ["lg-done", "no conflict"]],
    options: [{ value: "packed", label: "Counters packed" }, { value: "local", label: "Count locally" }],
    build(option = "packed") {
        const local = option === "local";
        const code = local ? ["mine++            // private", "...5,000,000 times", "Atomics.add(total, 0, mine)"] : ["Atomics.add(counters, cpu, 1)", "counters[0..3]: bytes 0 to 15", "all in cache line 0"];
        const f = (cpus, extra, line, note) => t35Frame([...cpus.map((c, i) => ["cpu" + i, c]), extra], code, { [line]: "is-act" }, note, "worker");
        const idle = (t) => [t, t, t, t];
        if (!local) {
            const owner = (n) => [0, 1, 2, 3].map((i) => (i === n ? t35c("owns line, writes", "is-act") : t35c("no copy", "is-out")));
            const moves = (n) => ["line transfers", t35c(String(n), "is-cmp")];
            return [
                f(idle("waiting"), moves(0), 1, "Four counters, one per CPU, all inside one 64-byte line."),
                f(owner(0), moves(1), 0, "cpu0 must own the line before it can add 1."),
                f(owner(1), moves(2), 0, "cpu1 writes a different counter, yet must take the whole line from cpu0."),
                f(owner(2), moves(3), 0, "cpu2 takes it from cpu1."),
                f(owner(3), moves(4), 0, "cpu3 takes it from cpu2."),
                f(owner(0), moves(5), 0, "cpu0 wants it back. In this worst case every add moves the line."),
                f(owner(1), moves(6), 2, "<b>Conclusion.</b> No value is shared, but the line is, so the cores take turns."),
            ];
        }
        const n = (v) => idle(t35c("mine = " + v, "is-done"));
        const total = (v) => ["shared total", v];
        return [
            f(n("0"), total("0"), 0, "Each worker has a private variable. Nothing hot is shared."),
            f(n("1"), total("0"), 0, "All four add 1 at the same time."),
            f(n("5,000,000"), total("0"), 1, "They finish their counting without touching each other's lines."),
            f([t35c("published", "is-act"), "mine = 5,000,000", "mine = 5,000,000", "mine = 5,000,000"], total("5,000,000"), 2, "cpu0 publishes once."),
            f([t35c("published", "is-done"), t35c("published", "is-act"), "mine = 5,000,000", "mine = 5,000,000"], total("10,000,000"), 2, "cpu1 publishes."),
            f([t35c("published", "is-done"), t35c("published", "is-done"), t35c("published", "is-act"), "mine = 5,000,000"], total("15,000,000"), 2, "cpu2 publishes."),
            f(idle(t35c("published", "is-done")), total(t35c("20,000,000", "is-done")), 2, "<b>Conclusion.</b> Four shared writes replace twenty million."),
        ];
    },
};

VIZ["t35-q-aba"] = {
    title: "A Stale CAS on a Lock-Free Stack",
    legend: [["lg-act", "acting"], ["lg-out", "wrong"], ["lg-done", "safe"]],
    options: [{ value: "plain", label: "Head index only" }, { value: "tag", label: "Head with tag" }],
    build(option = "plain") {
        const tag = option === "tag";
        const code = ["old = head", "after = old.next", "...paused...", "CAS(head, old, after)"];
        const h = (n, v) => (tag ? `${n} (tag ${v})` : n);
        const f = (head, list, w1, w2, line, note) => t35Frame([["head", head], ["stack", ...list], ["worker 1", w1], ["worker 2 holds", w2]], code, line < 0 ? {} : { [line]: "is-act" }, note, "worker 1: pop()");
        const frames = [
            f(h("A", 0), ["A", "B", "C"], "idle", "nothing", -1, "Three free buffers: A, then B, then C."),
            f(h("A", 0), ["A", "B", "C"], t35c("old = " + h("A", 0), "is-act"), "nothing", 0, "Worker 1 reads the head."),
            f(h("A", 0), ["A", "B", "C"], t35c("after = B", "is-act"), "nothing", 1, "It reads <code>A.next</code>, then the scheduler pauses it."),
            f(h("B", 1), ["B", "C"], "paused", t35c("A", "is-act"), 2, "Worker 2 pops A."),
            f(h("C", 2), ["C"], "paused", t35c("A, B", "is-act"), 2, "Worker 2 pops B as well."),
            f(h("A", 3), ["A", "C"], "paused", t35c("B", "is-act"), 2, "Worker 2 returns A. The head is A again, and B is still in use."),
        ];
        return frames.concat(tag ? [
            f(h("A", 3), ["A", "C"], t35c("CAS fails: tag 0 is not 3", "is-done"), "B", 3, "Worker 1 compares index and tag together. The swap is refused."),
            f(h("C", 4), ["C"], t35c("retries, gets A", "is-done"), "B", 0, "It reads again, sees <code>A.next = C</code>, and takes A."),
            f(h("C", 4), ["C"], t35c("holds A", "is-done"), t35c("B", "is-done"), -1, "<b>Conclusion.</b> The tag records that the head changed, so stale work is thrown away."),
        ] : [
            f(h("B", 0), [t35c("B", "is-out"), "C"], t35c("CAS succeeds, gets A", "is-out"), "B", 3, "The head still says A, so the swap works and installs B."),
            f("C", ["C"], "holds A", t35c("B, and so does the next pop", "is-out"), -1, "The next <code>pop</code> returns B, which worker 2 already holds."),
            f("C", ["C"], "holds A", t35c("B (shared by two)", "is-out"), -1, "<b>Conclusion.</b> Comparing one value cannot show that the list changed and changed back."),
        ]);
    },
};

VIZ["t35-q-booking"] = {
    title: "Mira and Dev Go for F7",
    legend: [["lg-act", "acting"], ["lg-out", "double booking"], ["lg-done", "correct"]],
    options: [{ value: "check", label: "load then store" }, { value: "cas", label: "compareExchange" }, { value: "lock", label: "Lock for F7 and F8" }],
    build(option = "check") {
        const code = {
            check: ["free = load(F7) == 0", "if (free) store(F7, 1)"],
            cas: ["compareExchange(F7, 0, 1)", "won if it returned 0"],
            lock: ["lock()", "if F7 and F8 free: take both", "unlock()"],
        }[option];
        const f = (mira, dev, seats, line, note) => t35Frame([["Mira", mira], ["Dev", dev], ["seats", ...seats]], code, line < 0 ? {} : { [line]: "is-act" }, note, "worker");
        const free = ["F7 = 0", "F8 = 0"], a = (t) => t35c(t, "is-act"), ok = (t) => t35c(t, "is-done"), no = (t) => t35c(t, "is-out");
        const one = [ok("F7 = 1"), "F8 = 0"], two = [ok("F7 = 1"), ok("F8 = 1")];
        if (option === "check") return [
            f("ready", "ready", free, -1, "F7 is free and both workers are about to book it."),
            f(a("sees 0"), "ready", free, 0, "Mira's worker reads F7."),
            f("free = true", a("sees 0"), free, 0, "Dev's worker reads it before Mira writes."),
            f(a("stores 1"), "free = true", one, 1, "Mira's worker writes 1."),
            f("booked", a("stores 1"), one, 1, "Dev's worker acts on its old answer and writes 1 too."),
            f(no("booked"), no("booked"), one, -1, "<b>Conclusion.</b> Every access was atomic, yet one seat has two bookings."),
        ];
        if (option === "cas") return [
            f("ready", "ready", free, -1, "The check and the write are now one instruction."),
            f(a("swaps 0 to 1"), "ready", free, 0, "Mira's worker gets there first."),
            f("got back 0", "ready", one, 1, "The call returned 0, so the seat is hers."),
            f(ok("booked"), a("tries 0 to 1"), one, 0, "Dev's worker tries the same swap."),
            f(ok("booked"), "got back 1", one, 1, "The value was not 0, so nothing is written."),
            f(ok("booked"), "told: sold", one, -1, "<b>Conclusion.</b> Exactly one swap can change 0 into 1."),
        ];
        return [
            f("ready", "ready", free, -1, "Each buyer wants both F7 and F8."),
            f(a("takes lock"), "ready", free, 0, "Mira's worker gets the lock."),
            f("holds lock", t35c("sleeps", "is-cmp"), free, 0, "Dev's worker finds it taken and sleeps."),
            f(a("takes F7, F8"), t35c("sleeps", "is-cmp"), two, 1, "Mira's worker checks and writes both seats."),
            f(ok("unlocks"), "wakes", two, 2, "It releases the lock and wakes one waiter."),
            f(ok("has both"), a("checks seats"), two, 1, "Dev's worker sees both sold."),
            f(ok("has both"), "told: sold", two, 2, "<b>Conclusion.</b> A lock keeps several changes together. Nobody ends up with half a pair."),
        ];
    },
};
    }

    // ── Topic 36: Reader–Writer Locks, Seqlocks and RCU ──
    {
VIZ["t36-rcu-steps"] = {
    title: "RCU: Publish the New Map, Then Wait",
    legend: [["lg-act", "changing now"], ["lg-done", "current version"], ["lg-out", "freed"]],
    build() {
        const f = (cur, v1, v2, readers, note) => ({
            stage: stackHTML(
                rowHTML("current points to", [{ t: cur, c: "is-done" }]),
                rowHTML("memory", [v1, v2].filter(Boolean)),
                rowHTML("readers inside", readers)),
            note,
        });
        const one = { t: "v1: F7 free", c: "is-done" }, old = { t: "v1: F7 free (old)", c: "is-cmp" };
        const two = { t: "v2: F7 sold", c: "is-done" };
        const a = { t: "A holds v1", c: "is-cmp" }, b = { t: "B holds v1", c: "is-cmp" }, c = { t: "C holds v2", c: "is-done" };
        const none = { t: "nobody", c: "is-ghost" };
        return [
            f("v1", one, null, [none], "The seat map exists as version 1. <code>current</code> points to it."),
            f("v1", one, null, [a], "Reader A enters with <code>rcu_read_lock()</code> and follows the pointer to v1."),
            f("v1", one, null, [a, b], "Reader B enters too. Neither reader writes to any shared lock."),
            f("v1", one, { t: "v2: being built", c: "is-act" }, [a, b], "The writer copies v1 and changes the copy. No reader can see it yet."),
            f("v2", old, two, [a, b], "<code>rcu_assign_pointer()</code> swaps the pointer in one step. A and B still hold v1."),
            f("v2", old, two, [a, b, c], "Reader C starts after the swap, so it can only find v2."),
            f("v2", old, two, [{ t: "A: waited for", c: "is-act" }, { t: "B: waited for", c: "is-act" }, c], "The writer starts to wait for a <b>grace period</b>: A and B must finish. C does not count."),
            f("v2", old, two, [b, c], "A leaves. B may still be using v1, so v1 stays."),
            f("v2", old, two, [c], "B leaves. Every reader that could hold v1 is gone, so the grace period is over."),
            f("v2", { t: "v1: freed", c: "is-out" }, two, [c], "The writer frees v1. C is still reading v2 and is not disturbed."),
            f("v2", null, two, [none], "<b>Conclusion.</b> Publish first, wait for the old readers, then free."),
        ];
    },
};

VIZ["t36-q-starve"] = {
    title: "Does the Writer Ever Get In?",
    legend: [["lg-act", "writer waiting"], ["lg-done", "writer runs"], ["lg-cmp", "reader inside"]],
    options: [{ value: "reader", label: "Readers first (default)" }, { value: "writer", label: "Writers first" }],
    build(option = "reader") {
        const frames = [{ stage: stackHTML(rowHTML("time", ["before 0 ms"]), rowHTML("readers inside", [{ t: "none", c: "is-ghost" }]), rowHTML("lock", [{ t: "free", c: "is-done" }])), note: "A reader arrives every 1 ms and holds the lock for 2 ms. The writer asks at t = 3 ms." }];
        let inside = [];
        let ran = false;
        for (let t = 0; t <= 8 && !ran; t++) {
            inside = inside.filter((r) => r.end > t);
            const waiting = t >= 3;
            if (waiting && inside.length === 0) ran = true;
            const blocked = option === "writer" && waiting;
            if (!ran && !blocked) inside.push({ id: t, end: t + 2 });
            const w = ran ? { t: "writer runs", c: "is-done" } : waiting ? { t: "writer waits", c: "is-act" } : { t: "writer not yet here", c: "is-ghost" };
            const rows = inside.length ? inside.map((r) => ({ t: `R${r.id} until ${r.end}`, c: "is-cmp" })) : [{ t: "none", c: "is-ghost" }];
            const note = ran ? `<b>Conclusion.</b> At t = ${t} the last reader has left and the writer runs, 1 ms after asking.`
                : !waiting ? `t = ${t} ms: a new reader enters and will stay 2 ms.`
                : blocked ? `t = ${t} ms: a writer is waiting, so new readers must queue. One old reader is still inside.`
                : `t = ${t} ms: the writer waits, yet a new reader is let in. ${inside.length} inside.`;
            frames.push({ stage: stackHTML(rowHTML("time", [`${t} ms`]), rowHTML("readers inside", rows), rowHTML("lock", [w])), note });
        }
        if (!ran) {
            frames.push({ stage: stackHTML(rowHTML("time", ["every later ms"]), rowHTML("readers inside", [{ t: "always 1 or 2", c: "is-cmp" }]), rowHTML("lock", [{ t: "writer still waits", c: "is-out" }])),
                note: "<b>Conclusion.</b> Each reader arrives before the one before it has left, so the count never reaches 0." });
        }
        return frames;
    },
};

VIZ["t36-q-upgrade"] = {
    title: "Upgrading a Read Lock",
    legend: [["lg-cmp", "holds read lock"], ["lg-act", "waiting"], ["lg-done", "writing"]],
    options: [{ value: "upgrade", label: "Upgrade in place" }, { value: "recheck", label: "Release and check again" }],
    build(option = "upgrade") {
        const f = (mira, dev, seat, note) => ({
            stage: stackHTML(rowHTML("Mira", [mira]), rowHTML("Dev", [dev]), rowHTML("seat F7", [seat])),
            note,
        });
        const idle = { t: "not started", c: "is-ghost" }, rd = { t: "read lock", c: "is-cmp" };
        const free = { t: "free", c: "is-done" }, sold = { t: "sold to Mira", c: "is-cmp" };
        const start = [
            f(idle, idle, free, "Both buyers want seat F7."),
            f(rd, idle, free, "Mira takes the read lock."),
            f(rd, rd, free, "Dev takes the read lock too. Readers share."),
            f({ t: "read lock, saw free", c: "is-cmp" }, { t: "read lock, saw free", c: "is-cmp" }, free, "Both see that F7 is free."),
        ];
        if (option === "upgrade") {
            const wm = { t: "read lock, wants write", c: "is-act" };
            return start.concat([
                f(wm, rd, free, "Mira asks for the write lock. She must wait until no reader is left, including herself."),
                f(wm, wm, free, "Dev asks for it too and waits for Mira to leave."),
                f({ t: "waits for Dev", c: "is-act" }, { t: "waits for Mira", c: "is-act" }, free, "Nothing can change: each waits for a lock that the other will not release."),
                f({ t: "timed out", c: "is-out" }, { t: "timed out", c: "is-out" }, free, "<b>Conclusion.</b> Upgrading in place deadlocks. Only the timeout ends it, and F7 is unsold."),
            ]);
        }
        const out = { t: "released", c: "is-ghost" }, w = { t: "write lock", c: "is-done" }, wait = { t: "waits", c: "is-act" };
        return start.concat([
            f(out, out, free, "Both release the read lock before asking to write."),
            f(w, wait, free, "Mira gets the write lock. Dev waits, holding nothing."),
            f(w, wait, sold, "Mira checks F7 again, finds it free and sells it."),
            f(out, w, sold, "Mira unlocks. Dev gets the write lock."),
            f(out, { t: "sees sold", c: "is-out" }, sold, "Dev checks again. His earlier answer is out of date."),
            f(out, out, sold, "<b>Conclusion.</b> Release, lock, check again: one seat, one sale."),
        ]);
    },
};

VIZ["t36-q-seq"] = {
    title: "Seqlock: Which Copy Can the Reader Trust?",
    legend: [["lg-act", "write in progress"], ["lg-done", "accepted"], ["lg-out", "rejected"]],
    options: [{ value: "same", label: "Compare only" }, { value: "even", label: "Even and unchanged" }],
    build(option = "same") {
        const f = (seq, sold, free, reader, note) => ({
            stage: stackHTML(
                rowHTML("counter", [{ t: String(seq), c: seq % 2 ? "is-act" : "is-done" }]),
                rowHTML("data", [`sold ${sold}`, `free ${free}`]),
                rowHTML("reader", [reader])),
            note,
        });
        const idle = { t: "not reading", c: "is-ghost" };
        const even = option === "even";
        return [
            f(40, 7, 113, idle, "Start: counter 40, 7 sold and 113 free."),
            f(40, 7, 113, { t: "R1: 40, 7+113, 40: accept", c: "is-done" }, "R1 sees 40 twice. Its copy is consistent."),
            f(41, 7, 113, idle, "The writer makes the counter odd."),
            f(41, 8, 113, idle, "It updates <code>sold</code>. For now the total is 121."),
            f(41, 8, 113, { t: even ? "R2: first value 41 is odd: retry" : "R2: 41 = 41: accept 8+113", c: even ? "is-cmp" : "is-out" },
                even ? "R2 rejects the odd value." : "R2 compares 41 with 41 and accepts a torn copy."),
            f(41, 8, 113, { t: "R3: first value 41", c: "is-act" }, "R3 reads the counter in the middle of the write."),
            f(41, 8, 112, { t: "R3: still copying", c: "is-act" }, "The writer updates <code>free</code>. The total is 120 again."),
            f(42, 8, 112, { t: "R3: 41 then 42: retry", c: "is-cmp" }, "The writer finishes. R3 sees two different values and retries."),
            f(42, 8, 112, { t: "R3 again: 42, 8+112, 42: accept", c: "is-done" }, "The retry sees an even, unchanged counter."),
            f(42, 8, 112, idle, even ? "<b>Conclusion.</b> Accept a copy only if the first value is even and both values match."
                : "<b>Conclusion.</b> Comparing alone let R2 report 121 seats. Also reject odd values."),
        ];
    },
};
    }

    // ── Topic 37: Classic Synchronisation Problems ──
    {
{
    const slots = (n) => cellsHTML(Array.from({ length: 8 }, (_, i) => (i < n ? "job" : "-")), Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i, i < n ? "is-done" : "is-ghost"])));
    VIZ["t37-buffer-run"] = {
        title: "Filling and Draining the 8-Slot Job Queue",
        legend: [["lg-act", "running"], ["lg-cmp", "asleep"], ["lg-done", "job"]],
        build() {
            const f = (jobs, empty, full, mutex, p, c, note) => ({
                stage: stackHTML(rowHTML("queue", slots(jobs)), rowHTML("semaphores", [`empty = ${empty}`, `full = ${full}`, `mutex = ${mutex}`]), rowHTML("boxoffice", [p]), rowHTML("ticketd", [c])),
                note,
            });
            const run = (t) => ({ t, c: "is-act" });
            const sleep = (t) => ({ t, c: "is-cmp" });
            return [
                f(7, 1, 7, 1, "making a booking", "rendering a ticket", "Seven jobs wait. <code>ticketd</code> is busy with one it took earlier."),
                f(7, 0, 7, 1, run("P(empty) passed"), "rendering a ticket", "<code>boxoffice</code> reserves the last free slot."),
                f(7, 0, 7, 0, run("P(mutex) passed"), "rendering a ticket", "Now it locks the buffer."),
                f(8, 0, 7, 0, run("adds the job"), "rendering a ticket", "The eighth slot is filled."),
                f(8, 0, 8, 1, run("V(mutex), V(full)"), "rendering a ticket", "It unlocks and announces one more job."),
                f(8, 0, 8, 1, sleep("P(empty): asleep"), "rendering a ticket", "The next booking finds <code>empty = 0</code> and sleeps, holding no lock."),
                f(8, 0, 7, 1, sleep("P(empty): asleep"), run("P(full) passed"), "<code>ticketd</code> finishes and asks for the next job."),
                f(8, 0, 7, 0, sleep("P(empty): asleep"), run("P(mutex) passed"), "The mutex is free, so the consumer gets it."),
                f(7, 0, 7, 1, sleep("P(empty): asleep"), run("takes a job, V(mutex)"), "A job leaves the queue."),
                f(7, 1, 7, 1, run("wakes up"), run("V(empty)"), "<code>V(empty)</code> counts the free slot and wakes the producer."),
                f(7, 0, 7, 1, run("P(empty) passed"), "rendering a ticket", "The producer takes the slot and continues."),
                f(8, 0, 8, 1, run("job added"), "rendering a ticket", "<b>Conclusion.</b> <code>empty</code> and <code>full</code> make each side sleep; <code>mutex</code> only protects the short change."),
            ];
        },
    };

    VIZ["t37-q-swap"] = {
        title: "Full Queue: Which Wait Comes First?",
        legend: [["lg-act", "running"], ["lg-out", "stuck"], ["lg-done", "done"]],
        options: [{ value: "lock", label: "Lock first" }, { value: "reserve", label: "Reserve first" }],
        build(option = "lock") {
            const good = option === "reserve";
            const lines = good ? ["P(empty)", "P(mutex)", "add job", "V(mutex)", "V(full)"] : ["P(mutex)", "P(empty)", "add job", "V(mutex)", "V(full)"];
            const f = (empty, mutex, p, c, line, note) => ({
                stage: splitHTML(stackHTML(rowHTML("semaphores", [`empty = ${empty}`, `mutex = ${mutex}`]), rowHTML("boxoffice", [p]), rowHTML("ticketd", [c])), "producer", lines, line < 0 ? {} : { [line]: "is-act" }),
                note,
            });
            const a = (t) => ({ t, c: "is-act" }), o = (t) => ({ t, c: "is-out" }), d = (t) => ({ t, c: "is-done" });
            const start = f(0, 1, "has a job", "busy", -1, "The queue is full: <code>empty = 0</code>.");
            if (!good) return [
                start,
                f(0, 0, a("holds mutex"), "busy", 0, "The producer locks first."),
                f(0, 0, o("asleep on empty"), "busy", 1, "No free slot, so it sleeps with the mutex in its hand."),
                f(0, 0, o("asleep on empty"), a("P(full) passed"), 1, "The consumer finishes and sees a job."),
                f(0, 0, o("asleep on empty"), o("asleep on mutex"), 1, "It needs the mutex to take the job."),
                f(0, 0, o("never woken"), o("never woken"), 1, "<b>Conclusion.</b> Each waits for the other: deadlock, 0% CPU."),
            ];
            return [
                start,
                f(0, 1, { t: "asleep on empty", c: "is-cmp" }, "busy", 0, "The producer waits for a slot and holds no lock."),
                f(0, 1, "asleep on empty", a("P(full) passed"), 0, "The consumer finishes and sees a job."),
                f(0, 0, "asleep on empty", a("takes a job"), 0, "The mutex is free, so it takes the job."),
                f(1, 1, a("wakes"), d("V(empty) done"), 0, "A slot is free again."),
                f(0, 0, a("adds job"), d("rendering"), 2, "The producer takes the slot, then the lock."),
                f(0, 1, d("done"), d("rendering"), 4, "<b>Conclusion.</b> Sleeping happens before locking, so no cycle can form."),
            ];
        },
    };

    VIZ["t37-q-onecv"] = {
        title: "Capacity 1: Who Gets Woken?",
        legend: [["lg-act", "running"], ["lg-cmp", "asleep"], ["lg-out", "stuck"], ["lg-done", "done"]],
        options: [{ value: "signal", label: "One CV, signal" }, { value: "broadcast", label: "One CV, broadcast" }, { value: "two", label: "Two CVs" }],
        build(option = "signal") {
            const two = option === "two";
            const f = (jobs, left, right, ready, note) => {
                const chips = (a, c) => (a.length ? a.map((t) => ({ t, c })) : ["nobody"]);
                const rows = [rowHTML("buffer", [jobs ? { t: "1 job", c: "is-done" } : "empty"]), rowHTML("ready to run", chips(ready, "is-act"))];
                if (two) rows.push(rowHTML("asleep on notEmpty", chips(left, "is-cmp")), rowHTML("asleep on notFull", chips(right, "is-cmp")));
                else rows.push(rowHTML("asleep", chips(left.concat(right), "is-cmp")));
                return { stage: stackHTML(...rows), note };
            };
            const frames = [
                f(0, [], [], ["C1", "C2", "P"], `Setup: ${two ? "two condition variables" : "one condition variable"}, capacity 1.`),
                f(0, ["C1", "C2"], [], ["P"], "Both consumers find nothing and sleep."),
                f(1, ["C2"], [], ["C1", "P"], option === "broadcast" ? "P adds job 1 and wakes everyone. C1 runs first." : "P adds job 1 and signals C1."),
            ];
            if (option === "signal") frames.push(
                f(1, ["C2"], ["P"], ["C1"], "P finds the buffer full and sleeps behind C2."),
                f(0, [], ["P"], ["C1", "C2"], "C1 takes the job and signals. First in line is C2, a consumer."),
                f(0, [], ["P", "C1"], ["C2"], "C1 finds nothing and sleeps."),
                f(0, [], ["P", "C1", "C2"], [], "<b>Conclusion.</b> C2 sleeps too. The slot is free and nobody will ever wake P."));
            else if (two) frames.push(
                f(1, ["C2"], ["P"], ["C1"], "P finds the buffer full and sleeps on <code>notFull</code>."),
                f(0, ["C2"], [], ["C1", "P"], "C1 takes the job and signals <code>notFull</code>: only P can be woken."),
                f(0, ["C2", "C1"], [], ["P"], "C1 finds nothing and sleeps on <code>notEmpty</code>."),
                f(1, ["C1"], [], ["P", "C2"], "P adds job 2 and wakes C2 through <code>notEmpty</code>."),
                f(1, ["C1"], ["P"], ["C2"], "P finds the buffer full and sleeps."),
                f(0, ["C1", "C2"], [], ["P"], "C2 takes job 2, wakes P and sleeps."),
                f(0, ["C1", "C2"], [], [], "<b>Conclusion.</b> P adds job 3 and a consumer takes it. Only idle consumers sleep, which is normal."));
            else frames.push(
                f(1, [], ["P"], ["C1", "C2"], "P finds the buffer full and sleeps."),
                f(0, [], [], ["C1", "C2", "P"], "C1 takes the job and wakes everyone, so P is woken."),
                f(0, ["C1", "C2"], [], ["P"], "C1 and C2 find nothing and sleep. C2 was woken for nothing."),
                f(1, [], [], ["P", "C1", "C2"], "P adds job 2 and wakes both consumers."),
                f(1, [], ["P"], ["C1", "C2"], "P finds the buffer full and sleeps again."),
                f(0, [], [], ["C1", "C2", "P"], "C1 takes job 2 and wakes P. Each thread re-checks, so nothing is lost."),
                f(0, ["C1", "C2"], [], [], "<b>Conclusion.</b> All 3 jobs get through. Correct, at the price of extra wake-ups."));
            return frames;
        },
    };

    VIZ["t37-q-room"] = {
        title: "Who Is in the Room With the Writer?",
        legend: [["lg-act", "reading"], ["lg-cmp", "waiting"], ["lg-done", "writing"], ["lg-out", "bug"]],
        options: [{ value: "each", label: "Each reader releases" }, { value: "last", label: "Last one releases" }, { value: "gate", label: "Turnstile" }],
        build(option = "each") {
            const rd = (t) => ({ t, c: "is-act" }), w = (t) => ({ t, c: "is-cmp" }), wr = { t: "W writing", c: "is-done" }, none = { t: "nobody", c: "is-ghost" };
            const f = (inside, waiting, room, note) => ({
                stage: stackHTML(rowHTML("inside", inside.length ? inside : [none]), rowHTML("waiting", waiting.length ? waiting : [none]), rowHTML("semaphore room", [room])),
                note,
            });
            const free = { t: "1: free", c: "is-done" }, taken = { t: "0: taken", c: "is-cmp" };
            const head = [
                f([], [], free, "The map is free. <code>room</code> is 1."),
                f([rd("R1")], [], taken, "R1 is the first reader, so it takes <code>room</code>."),
                f([rd("R1"), rd("R2")], [], taken, "R2 is not the first. It only counts itself in."),
                f([rd("R1"), rd("R2")], [w("W")], taken, "The booking W asks for <code>room</code> and sleeps."),
            ];
            if (option === "each") return head.concat([
                f([rd("R2"), { t: "W writing", c: "is-out" }], [], taken, "R1 leaves and releases <code>room</code>. W walks in while R2 is still reading."),
                f([rd("R2"), { t: "W writing", c: "is-out" }, rd("R3")], [], taken, "R3 enters too: the reader count was already above 0."),
                f([rd("R3"), { t: "W writing", c: "is-out" }], [], { t: "1: free", c: "is-out" }, "R2 leaves and releases <code>room</code> again, although W is inside."),
                f([], [], { t: "3: broken", c: "is-out" }, "<b>Conclusion.</b> Extra releases let a writer share the room and leave the count at 3."),
            ]);
            const one = f([rd("R2")], [w("W")], taken, "R1 leaves. R2 is still inside, so <code>room</code> stays taken.");
            if (option === "last") return head.concat([
                one,
                f([rd("R2"), rd("R3")], [w("W")], taken, "R3 arrives and walks past the waiting writer."),
                f([rd("R3")], [w("W")], taken, "R2 leaves. R3 is now the one keeping W out."),
                f([wr], [], taken, "Only when R3, the last reader, leaves does W get in."),
                f([], [], free, "<b>Conclusion.</b> No torn page, but readers that keep arriving can starve W."),
            ]);
            return head.concat([
                one,
                f([rd("R2")], [w("W"), w("R3 at turnstile")], taken, "W holds the turnstile, so R3 must queue there."),
                f([wr], [w("R3 at turnstile")], taken, "R2 is the last one out. It releases <code>room</code> and W enters."),
                f([rd("R3")], [], taken, "W opens the turnstile and frees <code>room</code>. R3 enters and takes it."),
                f([], [], free, "<b>Conclusion.</b> No torn page, and W goes before readers that came after it."),
            ]);
        },
    };

    VIZ["t37-q-seats"] = {
        title: "Three Moves, Three Seat Locks",
        legend: [["lg-act", "holds"], ["lg-cmp", "waiting"], ["lg-out", "deadlock"], ["lg-done", "done"]],
        options: [{ value: "source", label: "Source first" }, { value: "lower", label: "Lower screen first" }, { value: "gate", label: "Admit two" }],
        build(option = "source") {
            const f = (a, b, c, locks, note) => ({
                stage: stackHTML(rowHTML("A: 1 to 2", [a]), rowHTML("B: 2 to 3", [b]), rowHTML("C: 3 to 1", [c]), rowHTML("screen locks", locks.map((v, i) => ({ t: `lock ${i + 1}: ${v === "-" ? "free" : v}`, c: v === "-" ? "is-ghost" : "is-act" })))),
                note,
            });
            const h = (t) => ({ t, c: "is-act" }), w = (t) => ({ t, c: "is-cmp" }), o = (t) => ({ t, c: "is-out" }), d = { t: "done", c: "is-done" };
            const start = f("ready", "ready", "ready", ["-", "-", "-"], "Each lock chip shows which job holds that screen's lock.");
            if (option === "source") return [
                start,
                f(h("holds 1"), "ready", "ready", ["A", "-", "-"], "A locks its source."),
                f(h("holds 1"), h("holds 2"), "ready", ["A", "B", "-"], "B locks its source."),
                f(h("holds 1"), h("holds 2"), h("holds 3"), ["A", "B", "C"], "C locks its source."),
                f(w("wants 2"), h("holds 2"), h("holds 3"), ["A", "B", "C"], "A wants lock 2, held by B."),
                f(w("wants 2"), w("wants 3"), h("holds 3"), ["A", "B", "C"], "B wants lock 3, held by C."),
                f(o("wants 2"), o("wants 3"), o("wants 1"), ["A", "B", "C"], "<b>Conclusion.</b> C wants lock 1, held by A. The ring is closed."),
            ];
            if (option === "lower") return [
                start,
                f(h("holds 1"), "ready", "ready", ["A", "-", "-"], "A takes lock 1."),
                f(h("holds 1"), h("holds 2"), "ready", ["A", "B", "-"], "B takes lock 2."),
                f(h("holds 1"), h("holds 2"), w("wants 1"), ["A", "B", "-"], "C asks for lock 1 first and waits while holding nothing."),
                f(w("wants 2"), h("holds 2, 3"), w("wants 1"), ["A", "B", "B"], "B gets lock 3."),
                f(h("holds 1, 2"), d, w("wants 1"), ["A", "A", "-"], "B finishes, so A gets lock 2."),
                f(d, d, h("holds 1, 3"), ["C", "-", "C"], "A finishes and C gets both."),
                f(d, d, d, ["-", "-", "-"], "<b>Conclusion.</b> One global order means no ring of waits."),
            ];
            return [
                start,
                f(h("holds 1"), "ready", "ready", ["A", "-", "-"], "A passes the gate and takes lock 1."),
                f(h("holds 1"), h("holds 2"), "ready", ["A", "B", "-"], "B passes the gate. No places are left."),
                f(h("holds 1"), h("holds 2"), w("at the gate"), ["A", "B", "-"], "C waits outside with no lock."),
                f(w("wants 2"), h("holds 2, 3"), w("at the gate"), ["A", "B", "B"], "Lock 3 is free, so B can finish."),
                f(h("holds 1, 2"), d, w("at the gate"), ["A", "A", "-"], "A gets lock 2."),
                f(d, d, h("holds 3, 1"), ["C", "-", "C"], "C is admitted and gets both."),
                f(d, d, d, ["-", "-", "-"], "<b>Conclusion.</b> With at most two inside, somebody can always finish."),
            ];
        },
    };
}
    }

    // ── Topic 38: Deadlock Avoidance, Detection and Recovery ──
    {
const T38 = {
    ids: ["P0", "P1", "P2", "P3", "P4"],
    alloc: [[1, 1, 0], [2, 0, 1], [3, 1, 2], [1, 2, 1], [1, 0, 2]],
    need: [[6, 3, 3], [1, 2, 1], [5, 1, 2], [1, 1, 1], [3, 3, 3]],
    table(alloc, need, marks = {}) {
        const rows = [["proc", "holds A B C", "needs A B C", "status"]];
        T38.ids.forEach((id, i) => rows.push([id, alloc[i].join(" "), need[i].join(" "), marks[i] ? marks[i][1] : "waiting"]));
        const cls = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
        Object.entries(marks).forEach(([i, [c]]) => [0, 1, 2, 3].forEach((k) => (cls[`${+i + 1},${k}`] = c)));
        return dataGridHTML(rows, cls);
    },
};

VIZ["t38-banker-safety"] = {
    title: "The Safety Algorithm on Five Processes",
    legend: [["lg-act", "being tested"], ["lg-done", "can finish"], ["lg-out", "does not fit yet"]],
    build() {
        const done = {};
        const frames = [];
        const show = (work, extra, note) => frames.push({
            stage: stackHTML(rowHTML("Work (A B C)", [{ t: work, c: "is-act" }]), T38.table(T38.alloc, T38.need, { ...done, ...extra })),
            note,
        });
        show("2 2 2", {}, "<code>Work</code> starts as the free pool, <code>2 2 2</code>. Nobody is marked finished.");
        const step = (i, work, after) => {
            const need = T38.need[i].join(" ");
            if (!after) {
                show(work, { [i]: ["is-out", "too big"] }, `<b>P${i}</b> needs <code>${need}</code>. That is more than <code>${work}</code> in at least one type, so skip it.`);
                return;
            }
            show(work, { [i]: ["is-act", "fits"] }, `<b>P${i}</b> needs <code>${need}</code>, which fits inside <code>${work}</code>.`);
            done[i] = ["is-done", "finished"];
            show(after, {}, `P${i} finishes and returns <code>${T38.alloc[i].join(" ")}</code>. <code>Work</code> becomes <code>${after}</code>.`);
        };
        step(0, "2 2 2");
        step(1, "2 2 2", "4 2 3");
        step(2, "4 2 3");
        step(3, "4 2 3", "5 4 4");
        step(4, "5 4 4", "6 4 6");
        step(0, "6 4 6", "7 5 6");
        step(2, "7 5 6", "10 6 8");
        frames[frames.length - 1].note = "<b>Conclusion.</b> P2 finishes and <code>Work</code> is <code>10 6 8</code>. All five finished, so the state is safe: order <code>P1 P3 P4 P0 P2</code>, after 7 row tests.";
        return frames;
    },
};

VIZ["t38-q-request"] = {
    title: "Grant on Paper, Then Test",
    legend: [["lg-act", "asking"], ["lg-done", "can finish"], ["lg-out", "stuck"]],
    options: [
        { value: "fits", label: "Grant because it fits (P4 asks 2 2 0)" },
        { value: "check", label: "Safety test (P1 asks 1 1 1)" },
    ],
    build(option = "fits") {
        const bad = option === "fits";
        const who = bad ? 4 : 1;
        const alloc = clone(T38.alloc);
        const need = clone(T38.need);
        const frames = [];
        const show = (free, marks, note) => frames.push({
            stage: stackHTML(rowHTML("free (A B C)", [{ t: free, c: "is-act" }]), T38.table(alloc, need, marks)),
            note,
        });
        const ask = bad ? "2 2 0" : "1 1 1";
        show("2 2 2", {}, "The starting state. It is safe.");
        show("2 2 2", { [who]: ["is-act", "asks " + ask] }, `<b>P${who}</b> asks for <code>${ask}</code>. It is within its <code>Need</code> and within the free pool.`);
        alloc[who] = bad ? [3, 2, 2] : [3, 1, 2];
        need[who] = bad ? [1, 1, 3] : [0, 1, 0];
        const free = bad ? "0 0 2" : "1 1 1";
        show(free, { [who]: ["is-act", "granted?"] }, `Write the grant down: free becomes <code>${free}</code>, and P${who} now needs <code>${need[who].join(" ")}</code>.`);
        if (bad) {
            [0, 1, 2, 3].forEach((i) => show(free, { [i]: ["is-out", "too big"] }, `P${i} needs <code>${need[i].join(" ")}</code>: it does not fit in <code>${free}</code>.`));
            const all = {};
            [0, 1, 2, 3, 4].forEach((i) => (all[i] = ["is-out", "stuck"]));
            show(free, all, "<b>Conclusion.</b> No process is sure to finish, so the state is unsafe. P4 must wait.");
            return frames;
        }
        const marks = {};
        [[1, "4 2 3"], [3, "5 4 4"], [4, "6 4 6"], [0, "7 5 6"], [2, "10 6 8"]].forEach(([i, work]) => {
            marks[i] = ["is-done", "finished"];
            show(work, { ...marks }, `P${i} can finish and returns what it holds. Free grows to <code>${work}</code>.`);
        });
        frames[frames.length - 1].note = "<b>Conclusion.</b> Free is <code>10 6 8</code> and everyone can finish, so the state is safe and P1 gets its <code>1 1 1</code>.";
        return frames;
    },
};

VIZ["t38-q-gdb"] = {
    title: "Mutex Owners Alone Miss One Edge",
    legend: [["lg-act", "looking"], ["lg-out", "blocked"], ["lg-done", "explained"]],
    options: [
        { value: "owners", label: "Ask only the mutexes" },
        { value: "stacks", label: "Read every stack" },
    ],
    build(option = "owners") {
        const nodes = {
            b: { x: 30, y: 40, w: 120, h: 40, label: "booking" },
            c: { x: 260, y: 40, w: 120, h: 40, label: "receipt" },
            p: { x: 480, y: 40, w: 140, h: 40, label: "paymentLock" },
            r: { x: 490, y: 180, w: 120, h: 40, label: "refund" },
            s: { x: 30, y: 180, w: 120, h: 40, label: "seatLock" },
        };
        const edges = [
            { a: "b", b: "c", label: "joins" }, { a: "c", b: "p", label: "wants" },
            { a: "p", b: "r", label: "held by" }, { a: "r", b: "s", label: "wants" },
            { a: "s", b: "b", label: "held by" },
        ];
        const all = ["b>c", "c>p", "p>r", "r>s", "s>b"];
        const show = (on) => Object.fromEntries(all.map((k) => [k, on.includes(k) ? "e-act" : "hide"]));
        const f = (n, on, cap, note) => ({ stage: scene(640, 260, nodes, edges, { n, e: show(on), caps: [[320, 248, cap]] }), note });
        const stuck = { b: "n-out", c: "n-out", r: "n-out" };
        const start = f(stuck, [], "no CPU, no errors", "Three threads sleep. Nothing is known yet about why.");
        if (option === "owners") {
            return [
                start,
                f({ ...stuck, s: "n-act" }, ["s>b"], "print seatLock.__data.__owner", "<code>seatLock</code> is held by <b>booking</b>."),
                f({ ...stuck, p: "n-act" }, ["s>b", "p>r"], "print paymentLock.__data.__owner", "<code>paymentLock</code> is held by <b>refund</b>."),
                f({ ...stuck, r: "n-act" }, ["s>b", "p>r", "r>s"], "stack of refund", "<b>refund</b> waits for <code>seatLock</code>."),
                f({ ...stuck, c: "n-act" }, ["s>b", "p>r", "r>s", "c>p"], "stack of receipt", "<b>receipt</b> waits for <code>paymentLock</code>."),
                f({ ...stuck, b: "n-cmp" }, ["s>b", "p>r", "r>s", "c>p"], "no loop visible", "<b>booking</b> waits for no mutex, so the chain stops at it."),
                f({ ...stuck, b: "n-cmp" }, ["s>b", "p>r", "r>s", "c>p"], "cause still unknown", "<b>Conclusion.</b> Mutex owners cannot show a wait for a thread to end."),
            ];
        }
        const chain = ["c>p", "p>r", "r>s", "s>b"];
        return [
            start,
            f({ ...stuck, c: "n-act" }, chain.slice(0, 1), "thread apply all bt", "<b>receipt</b> sleeps on <code>paymentLock</code>."),
            f({ ...stuck, r: "n-act" }, chain.slice(0, 3), "owner of paymentLock, stack of refund", "<b>refund</b> holds <code>paymentLock</code> and wants <code>seatLock</code>."),
            f({ ...stuck, s: "n-act" }, chain, "owner of seatLock", "<code>seatLock</code> is held by <b>booking</b>."),
            f({ ...stuck, b: "n-act" }, all, "stack of booking", "The stack of <b>booking</b> shows <code>pthread_join</code> on <b>receipt</b>."),
            f({ b: "n-out", c: "n-out", p: "n-out", r: "n-out", s: "n-out" }, all, "a closed loop", "Five arrows form a cycle: a deadlock with one join in it."),
            f({ b: "n-done", c: "n-done", p: "n-done", r: "n-done", s: "n-done" }, [], "seat before payment, join after unlock", "<b>Conclusion.</b> Refund takes <code>seatLock</code> first, and booking unlocks before it joins."),
        ];
    },
};

VIZ["t38-q-pipe"] = {
    title: "Waiting for a Child That Waits for You",
    legend: [["lg-act", "working"], ["lg-out", "blocked"], ["lg-done", "finished"]],
    options: [
        { value: "wait", label: "Wait for exit, then read" },
        { value: "drain", label: "Drain while it runs" },
    ],
    build(option = "wait") {
        const nodes = {
            c: { x: 30, y: 50, w: 120, h: 44, label: "child" },
            q: { x: 255, y: 50, w: 130, h: 44, label: "channel" },
            p: { x: 490, y: 50, w: 120, h: 44, label: "parent" },
        };
        const edges = [{ a: "c", b: "q" }, { a: "q", b: "p" }];
        const at = (n, e, sub, cap) => scene(640, 170, nodes, edges, { n, e, sub, caps: [[320, 156, cap]] });
        const f = (n, e, sub, cap, note) => ({ stage: at(n, e, sub, cap), note });
        if (option === "wait") {
            return [
                f({}, {}, { q: "empty" }, "4 MiB to send", "The child has a 4 MiB report to write. The channel holds far less."),
                f({ c: "n-act", p: "n-cmp" }, {}, { q: "empty", p: "waits for exit" }, "parent does not read", "The parent waits for the child to exit and reads nothing."),
                f({ c: "n-act", p: "n-cmp" }, { "c>q": "e-act" }, { q: "filling", p: "waits for exit" }, "bytes go in", "The child writes. Bytes pile up."),
                f({ c: "n-out", p: "n-cmp", q: "n-out" }, {}, { c: "asleep in write", q: "full", p: "waits for exit" }, "no room left", "The channel is full, so <code>write()</code> blocks."),
                f({ c: "n-out", p: "n-out", q: "n-out" }, {}, { c: "needs a read", q: "full", p: "needs an exit" }, "each waits for the other", "Neither side will ever act. CPU use is zero."),
                f({ c: "n-idle", p: "n-act" }, {}, { c: "killed", q: "discarded", p: "watchdog fired" }, "report lost", "<b>Conclusion.</b> Only something from outside, here a timer, ends it, and the report is lost."),
            ];
        }
        return [
            f({}, {}, { q: "empty" }, "4 MiB to send", "The same report, the same small channel."),
            f({ c: "n-act", p: "n-act" }, {}, { q: "empty", p: "reading" }, "reader ready first", "The parent registers a reader as soon as the child starts."),
            f({ c: "n-act", p: "n-act" }, { "c>q": "e-act" }, { q: "has bytes", p: "reading" }, "bytes go in", "The child writes a chunk."),
            f({ c: "n-act", p: "n-act" }, { "q>p": "e-act" }, { q: "has room", p: "reading" }, "bytes come out", "The parent takes it out, which makes room again."),
            f({ c: "n-done", p: "n-act" }, { "q>p": "e-act" }, { c: "exit 0", q: "last bytes" }, "child is done", "After many such rounds the child has written everything and exits."),
            f({ c: "n-done", p: "n-done", q: "n-done" }, {}, { c: "exit 0", q: "closed", p: "4194304 bytes" }, "all read", "<b>Conclusion.</b> Reading while the child runs means neither side can block for ever."),
        ];
    },
};
    }

    // ── Topic 39: Priority Inversion and Real-Time Locking ──
    {
VIZ["t39-inversion"] = {
    title: "Three Threads, One Lock, One CPU",
    legend: [["lg-act", "on the CPU"], ["lg-out", "waiting for the lock"], ["lg-done", "finished"], ["lg-idle", "not running"]],
    options: [
        { value: "none", label: "No protocol" },
        { value: "inherit", label: "Priority inheritance" },
        { value: "ceiling", label: "Immediate ceiling 30" },
    ],
    build(option = "none") {
        const chip = (text, c) => ({ t: text, c });
        const frame = (now, owner, h, m, l, note) => ({
            stage: stackHTML(rowHTML("time", [now]), rowHTML("seatLock", [owner]), rowHTML("H", [h]), rowHTML("M", [m]), rowHTML("L", [l])),
            note,
        });
        const off = chip("not awake yet", "");
        const start = [
            frame("0 ms", "free", off, off, chip("priority 10, on CPU", "is-act"), "Only <b>L</b> is awake. H is priority 30, M is 20, L is 10."),
            option === "ceiling"
                ? frame("0 ms", "owner L", off, off, chip("priority 30, on CPU", "is-act"), "L takes <code>seatLock</code> and is raised to the ceiling, 30, at once. It needs 50 ms.")
                : frame("0 ms", "owner L", off, off, chip("priority 10, on CPU", "is-act"), "L takes <code>seatLock</code>. It needs 50 ms of CPU under it."),
        ];
        const done = chip("finished", "is-done");
        if (option === "none") return start.concat([
            frame("10 ms", "owner L", chip("asks for the lock", "is-act"), off, chip("priority 10, preempted", ""), "H wakes and preempts L. It wants the lock."),
            frame("10 ms", "owner L", chip("asleep on lock", "is-out"), off, chip("priority 10, on CPU", "is-act"), "H sleeps. L runs again. So far the wait is <b>bounded</b>."),
            frame("20 ms", "owner L", chip("asleep on lock", "is-out"), chip("priority 20, on CPU", "is-act"), chip("30 ms left, preempted", ""), "M wakes. It needs no lock, but it outranks L."),
            frame("220 ms", "owner L", chip("asleep on lock", "is-out"), chip("priority 20, on CPU", "is-act"), chip("30 ms left, preempted", ""), "M keeps running. H waits for a thread ranked below it."),
            frame("420 ms", "owner L", chip("asleep on lock", "is-out"), done, chip("priority 10, on CPU", "is-act"), "M ends after 400 ms. Only now does L get the CPU back."),
            frame("450 ms", "owner H", chip("has the lock", "is-act"), done, done, "<b>Conclusion.</b> H waited 440 ms from its arrival, mostly for M."),
        ]);
        const inherit = option === "inherit";
        return start.concat([
            inherit
                ? frame("10 ms", "owner L", chip("asks for the lock", "is-act"), off, chip("priority 10, preempted", ""), "H wakes and preempts L. It wants the lock.")
                : frame("10 ms", "owner L", chip("ready, not running", ""), off, chip("priority 30, on CPU", "is-act"), "H wakes. It does not outrank L, which is at 30, so L keeps the CPU."),
            inherit
                ? frame("10 ms", "owner L", chip("asleep on lock", "is-out"), off, chip("priority 30, on CPU", "is-act"), "H sleeps. L <b>borrows</b> priority 30 and runs.")
                : frame("15 ms", "owner L", chip("ready, not running", ""), off, chip("priority 30, on CPU", "is-act"), "H never has to block on the lock."),
            frame("20 ms", "owner L", inherit ? chip("asleep on lock", "is-out") : chip("ready, not running", ""), chip("ready, not running", ""), chip("priority 30, on CPU", "is-act"), "M wakes, but 20 is below 30. It cannot preempt L."),
            frame("50 ms", "free", chip("ready", ""), chip("ready, not running", ""), chip("back to 10", ""), "L unlocks and drops to 10."),
            frame("50 ms", "owner H", chip("on CPU", "is-act"), chip("ready, not running", ""), chip("done with lock", "is-done"), "H takes the lock."),
            frame("60 ms", "free", done, chip("priority 20, on CPU", "is-act"), chip("done with lock", "is-done"), "<b>Conclusion.</b> H waited 40 ms: only the rest of L's critical section."),
        ]);
    },
};

VIZ["t39-q-chain"] = {
    title: "How Long Does booking Wait?",
    legend: [["lg-act", "on the CPU"], ["lg-out", "asleep on a lock"], ["lg-done", "finished"]],
    options: [
        { value: "none", label: "No inheritance" },
        { value: "direct", label: "Direct owner only" },
        { value: "chain", label: "Whole chain" },
    ],
    build(option = "none") {
        const full = option === "chain";
        const sleep = (t) => ({ t, c: "is-out" });
        const run = (t) => ({ t, c: "is-act" });
        const ok = (t) => ({ t, c: "is-done" });
        const frame = (now, b, rep, ref, log, note) => ({
            stage: stackHTML(rowHTML("time", [now]), rowHTML("booking", [b]), rowHTML("report", [rep]), rowHTML("refund", [ref]), rowHTML("logger", [log])),
            note,
        });
        const first = [
            frame("0 ms", "30, asks seatLock", "25, ready", "20, holds seatLock", "10, holds paymentLock", "Who owns what, before anyone moves."),
            frame("0 ms", sleep("30, asleep"), "25, ready", sleep("20, waits paymentLock"), "10, ready", "<code>booking</code> and <code>refund</code> are both asleep."),
        ];
        const ref = option === "none" ? "20" : "30";
        const boost = frame("0 ms", sleep("30, asleep"), "25, ready", sleep(`${ref}, waits paymentLock`), full ? { t: "30, borrowed", c: "is-act" } : { t: "10, not raised", c: "" },
            option === "none" ? "Nothing is lent. <code>report</code> is the most urgent runnable thread." : full ? "The loan follows the chain: <code>logger</code> also gets 30." : "Only <code>refund</code> gets 30. It is asleep, so this changes nothing.");
        if (full) return first.concat([boost,
            frame("0 ms", sleep("asleep"), "25, ready", sleep("30, waits paymentLock"), run("30, on CPU"), "<code>logger</code> outranks <code>report</code> and runs."),
            frame("30 ms", sleep("asleep"), "25, ready", run("30, on CPU"), ok("unlocked, back to 10"), "<code>logger</code> unlocks <code>paymentLock</code>. <code>refund</code> runs."),
            frame("50 ms", run("has seatLock"), "25, ready", ok("unlocked, back to 20"), ok("done"), "<b>Conclusion.</b> The wait is 30 + 20 = 50 ms."),
        ]);
        return first.concat([boost,
            frame("0 ms", sleep("asleep"), run("25, on CPU"), sleep(`${ref}, asleep`), "10, ready", "<code>report</code> starts its 300 ms."),
            frame("300 ms", sleep("asleep"), ok("done"), sleep(`${ref}, asleep`), run("10, on CPU"), "Now <code>logger</code> can do its last 30 ms."),
            frame("330 ms", sleep("asleep"), ok("done"), run(`${ref}, on CPU`), ok("done"), "<code>refund</code> gets <code>paymentLock</code> and needs 20 ms."),
            frame("350 ms", run("has seatLock"), ok("done"), ok("unlocked"), ok("done"), "<b>Conclusion.</b> The wait is 300 + 30 + 20 = 350 ms."),
        ]);
    },
};

VIZ["t39-q-nice"] = {
    title: "10 ms of Work Under the Lock",
    legend: [["lg-act", "working"], ["lg-out", "waiting"], ["lg-done", "served"]],
    options: [
        { value: "pi", label: "Turn on inheritance" },
        { value: "weight", label: "Run the export at nice 0" },
        { value: "snapshot", label: "Lock only for the size" },
    ],
    build(option = "pi") {
        const frame = (now, booking, holder, note) => ({
            stage: stackHTML(rowHTML("time", [now]), rowHTML("booking", [booking]), rowHTML("export", [holder])),
            note,
        });
        const wait = { t: "asleep on lock", c: "is-out" };
        const served = { t: "has the lock", c: "is-done" };
        if (option === "snapshot") return [
            frame("before", "not yet asking", "starts, nice 19", "The log is append-only, so old records never change."),
            frame("lock", "not yet asking", { t: "holds lock", c: "is-act" }, "The export takes the lock."),
            frame("lock", "not yet asking", { t: "reads file size", c: "is-act" }, "It only reads the size."),
            frame("unlock", "not yet asking", "lock released", "It unlocks before doing the work."),
            frame("later", served, { t: "copies, unlocked", c: "is-act" }, "A booking arrives. The lock is free."),
            frame("later", { t: "served", c: "is-done" }, { t: "still copying", c: "is-act" }, "<b>Conclusion.</b> The slow work no longer blocks anyone."),
        ];
        const fixed = option === "weight";
        const holder = { t: fixed ? "nice 0, share 50%" : "nice 19, share 1.4%", c: "is-act" };
        const end = fixed ? 20 : 693;
        return [
            frame("0 ms", "not yet asking", { t: "holds lock", c: "is-act" }, "The export holds the lock. One nice-0 thread is busy on the same CPU."),
            frame("0 ms", wait, { t: "holds lock", c: "is-act" }, "A booking asks for the lock and sleeps."),
            frame("0 ms", wait, holder, fixed ? "At nice 0 the export has the same weight as the busy thread." : "Inheritance is on, but no <code>nice</code> value is lent. The share stays 1.4%."),
            frame(`${Math.round(end / 3)} ms`, wait, holder, "About a third of the 10 ms of work is done."),
            frame(`${Math.round((2 * end) / 3)} ms`, wait, holder, "About two thirds are done."),
            frame(`${end} ms`, served, "unlocked", fixed ? "<b>Conclusion.</b> 20 ms instead of 693 ms, but the export now competes harder." : "<b>Conclusion.</b> Inheritance changed nothing: the booking waited about 693 ms."),
        ];
    },
};
    }

    // ── Topic 40: Concurrency Bugs and How to Find Them ──
    {
VIZ["t40-happens-before"] = {
    title: "How a Race Detector Decides: Happens-Before",
    legend: [["lg-act", "current step"], ["lg-done", "ordered"], ["lg-out", "race"]],
    options: [{ value: "lock", label: "Both lock seatLock" }, { value: "nolock", label: "T2 skips the lock" }],
    build(option = "lock") {
        const ok = option === "lock";
        const lines = ["T1: lock(seatLock)", "T1: seat = 'h'", "T1: unlock(seatLock)", ok ? "T2: lock(seatLock)" : "T2: (no lock)", "T2: seat = 'X'", ok ? "T2: unlock(seatLock)" : "T2: (no unlock)"];
        const f = (i, t1, t2, lock, last, verdict, note) => ({
            stage: splitHTML(stackHTML(
                rowHTML("T1 knows", [{ t: t1, c: i >= 0 && i < 3 ? "is-act" : "" }]),
                rowHTML("T2 knows", [{ t: t2, c: i >= 3 ? "is-act" : "" }]),
                rowHTML("seatLock carries", [{ t: lock, c: "" }]),
                rowHTML("last write of seat", [{ t: last, c: "" }]),
                rowHTML("verdict", [verdict])), "steps", lines, i < 0 ? {} : { [i]: "is-act" }),
            note,
        });
        const none = { t: "nothing yet", c: "is-ghost" };
        const fine = { t: "ordered", c: "is-done" };
        const frames = [
            f(-1, "T1=1 T2=0", "T1=0 T2=1", "nothing", "none", none, "Each thread keeps a counter per thread: how much of each it <b>knows about</b>."),
            f(0, "T1=1 T2=0", "T1=0 T2=1", "nothing", "none", none, "T1 takes the lock. Nobody has left knowledge in it yet."),
            f(1, "T1=1 T2=0", "T1=0 T2=1", "nothing", "T1 at step 1", none, "T1 writes the seat. The detector records <code>T1 at 1</code>."),
            f(2, "T1=2 T2=0", "T1=0 T2=1", "T1=1", "T1 at step 1", none, "Unlock copies T1's knowledge into the lock. T1 moves to its next count."),
        ];
        const t2 = ok ? "T1=1 T2=1" : "T1=0 T2=1";
        frames.push(f(3, "T1=2 T2=0", t2, "T1=1", "T1 at step 1", none, ok ? "T2 locks and <b>picks up</b> what the lock carries. It now knows T1's step 1." : "T2 takes no lock, so it picks up nothing. It still knows <code>T1=0</code>."));
        frames.push(f(4, "T1=2 T2=0", t2, "T1=1", "T1 at step 1", { t: ok ? "compare: 1 ≤ 1" : "compare: 1 > 0", c: "is-act" }, "T2 writes. The detector asks: does T2 know about the last write?"));
        frames.push(f(4, "T1=2 T2=0", t2, "T1=1", "T2 at step 1", ok ? fine : { t: "data race", c: "is-out" }, ok ? "It does. T1's write <b>happens before</b> T2's write. No report." : "It does not. The two writes are unordered, so this is a <b>data race</b>."));
        frames.push(f(5, "T1=2 T2=0", ok ? "T1=1 T2=2" : t2, ok ? "T1=1 T2=1" : "T1=1", "T2 at step 1", ok ? fine : { t: "report printed", c: "is-out" }, ok ? "<b>Conclusion.</b> A release and a later acquire of the same lock form an ordering chain, even if the threads ran far apart." : "<b>Conclusion.</b> The detector reports the race even if this run produced the right data. It judges ordering, not results."));
        return frames;
    },
};

VIZ["t40-q-await"] = {
    title: "Two Requests Across an await",
    legend: [["lg-act", "running"], ["lg-done", "success"], ["lg-out", "wrong"]],
    options: [{ value: "bad", label: "Check, then await" }, { value: "claim", label: "Claim before await" }],
    build(option = "bad") {
        const claim = option === "claim";
        const lines = claim ? ["if (seat !== '.') return", "seat = 'h'", "await pay()", "seat = 'X'"] : ["if (seat !== '.') return", "await pay()", "seat = 'X'"];
        const pay = claim ? 2 : 1, write = claim ? 3 : 2;
        const f = (line, mira, dev, seat, tickets, note) => ({
            stage: splitHTML(stackHTML(
                rowHTML("Mira", [mira]), rowHTML("Dev", [dev]),
                rowHTML("seat F7", cellsHTML([seat], { 0: seat === "X" ? "is-done" : seat === "h" ? "is-active" : "" })),
                rowHTML("tickets", [{ t: String(tickets), c: tickets > 1 ? "is-out" : "" }])), "book()", lines, line < 0 ? {} : { [line]: "is-act" }),
            note,
        });
        const idle = { t: "waiting to start", c: "is-ghost" };
        const run = (t) => ({ t, c: "is-act" });
        const wait = { t: "paused at await", c: "is-cmp" };
        const done = { t: "has a ticket", c: "is-done" };
        const start = f(-1, idle, idle, ".", 0, "Both requests are queued on the one JavaScript thread.");
        const check = f(0, run("sees free"), idle, ".", 0, "Mira's function checks the seat and finds <code>.</code>");
        if (!claim) return [
            start, check,
            f(pay, wait, idle, ".", 0, "Mira reaches <code>await</code> and gives up the thread. The seat still says free."),
            f(0, wait, run("sees free"), ".", 0, "Dev checks. He also sees <code>.</code>"),
            f(pay, wait, wait, ".", 0, "Both payments are in progress for the same seat."),
            f(write, done, wait, "X", 1, "Mira resumes and writes <code>X</code> without looking again."),
            f(write, done, { t: "has a ticket", c: "is-out" }, "X", 2, "<b>Conclusion.</b> Dev acted on an answer that was no longer true: two tickets for one seat."),
        ];
        return [
            start, check,
            f(1, run("claims the seat"), idle, "h", 0, "Still in the same step, Mira marks the seat held."),
            f(pay, wait, idle, "h", 0, "Now she pauses. The claim stays visible."),
            f(0, wait, run("sees h"), "h", 0, "Dev checks and finds the seat taken."),
            f(0, wait, { t: "told: held", c: "" }, "h", 0, "Dev's function returns at once. He can try another seat."),
            f(write, done, { t: "told: held", c: "" }, "X", 1, "<b>Conclusion.</b> Check and claim with no <code>await</code> between them, so only one request wins."),
        ];
    },
};

VIZ["t40-q-lockfile"] = {
    title: "Three Ways to Allow One nightly",
    legend: [["lg-act", "acting"], ["lg-done", "correct"], ["lg-out", "wrong"]],
    options: [{ value: "look", label: "Look, then create" }, { value: "excl", label: "O_EXCL" }, { value: "flock", label: "flock" }],
    build(option = "look") {
        const f = (a, b, file, next, note) => ({
            stage: stackHTML(rowHTML("copy A", [a]), rowHTML("copy B", [b]), rowHTML("nightly.lock", [file]), rowHTML("next night", [next])),
            note,
        });
        const c = (t, k = "") => ({ t, c: k });
        const start = c("starting"), none = c("no file", "is-ghost"), later = c("not yet", "is-ghost");
        if (option === "look") return [
            f(start, start, none, later, "Two copies start at 02:00."),
            f(c("looks: no file", "is-act"), start, none, later, "A checks for the lock file."),
            f(c("looks: no file"), c("looks: no file", "is-act"), none, later, "B checks before A has created it."),
            f(c("creates it", "is-act"), c("about to create"), c("made by A"), later, "A creates the file and starts."),
            f(c("running"), c("creates it", "is-act"), c("overwritten by B"), later, "B creates it too. Writing over a file is not an error."),
            f(c("running", "is-out"), c("running", "is-out"), c("B's"), later, "<b>Conclusion.</b> Both copies write the report: the check and the create were two steps."),
        ];
        if (option === "excl") return [
            f(start, start, none, later, "Two copies start at 02:00."),
            f(c("open with O_EXCL", "is-act"), start, c("made by A"), later, "A's single call checks and creates."),
            f(c("running"), c("gets EEXIST", "is-act"), c("made by A"), later, "B's call fails because the name exists."),
            f(c("running"), c("stopped", "is-done"), c("made by A"), later, "Exactly one copy runs."),
            f(c("killed", "is-out"), c("stopped"), c("left behind", "is-out"), later, "A is killed before it can remove the file."),
            f(c("gone"), c("gone"), c("still there", "is-out"), c("refuses to start", "is-out"), "<b>Conclusion.</b> Mutual exclusion works, but a crash leaves a stale lock."),
        ];
        return [
            f(start, start, none, later, "Two copies start at 02:00."),
            f(c("flock -n: granted", "is-act"), start, c("locked by A"), later, "A opens the file and asks the kernel for a lock on it."),
            f(c("running"), c("flock -n: refused", "is-act"), c("locked by A"), later, "B opens the same file. The lock is refused without waiting."),
            f(c("running"), c("stopped", "is-done"), c("locked by A"), later, "Exactly one copy runs."),
            f(c("killed", "is-act"), c("stopped"), c("exists, unlocked"), later, "A is killed. The kernel closes its descriptors, which drops the lock."),
            f(c("gone"), c("gone"), c("locked by new run"), c("starts normally", "is-done"), "<b>Conclusion.</b> The file may stay. What matters is the lock, and the kernel releases it."),
        ];
    },
};

VIZ["t40-q-schedules"] = {
    title: "Which Orders of R, W, A Sell F7 Twice?",
    legend: [["lg-act", "current step"], ["lg-done", "safe"], ["lg-out", "sold twice"]],
    options: [{ value: "bad", label: "Overlapping order" }, { value: "safe", label: "Write before the other reads" }],
    build(option = "bad") {
        const order = option === "bad" ? "MDMDMD" : "MMDMDD";
        const names = ["R", "W", "A"];
        const step = { M: 0, D: 0 }, free = {};
        let seat = ".", sold = 0;
        const marks = () => order.split("");
        const view = (i, note) => {
            const n = { M: 0, D: 0 };
            const chips = marks().map((w, j) => ({ t: (w === "M" ? "Mira " : "Dev ") + names[n[w]++], c: j === i ? "is-act" : j < i ? "" : "is-ghost" }));
            return {
                stage: stackHTML(rowHTML("schedule", chips), rowHTML("seat F7", cellsHTML([seat], { 0: seat === "X" ? "is-done" : "" })), rowHTML("times sold", [{ t: String(sold), c: sold > 1 ? "is-out" : sold === 1 ? "is-done" : "" }])),
                note,
            };
        };
        const frames = [view(-1, "One of the 20 schedules. Each booking does <b>R</b>ead, <b>W</b>rite, <b>A</b>ppend in that order.")];
        order.split("").forEach((w, i) => {
            const who = w === "M" ? "Mira" : "Dev";
            const s = step[w]++;
            let note;
            if (s === 0) { free[w] = seat === "."; note = who + " reads the seat: " + (free[w] ? "it looks <b>free</b>." : "it is <b>sold</b>, so " + who + " will not write."); }
            else if (s === 1) {
                if (free[w]) { seat = "X"; sold++; note = who + " writes <code>X</code>, trusting the earlier read."; }
                else note = who + " skips the write: the seat was already sold at the read.";
            } else note = who + (free[w] ? " appends the booking to the log." : " has nothing to append.");
            frames.push(view(i, note));
        });
        frames.push(view(order.length, sold > 1 ? "<b>Conclusion.</b> Both read before either wrote, so F7 was sold twice. 12 of the 20 schedules do this." : "<b>Conclusion.</b> Mira wrote before Dev read, so F7 was sold once. Only 8 of the 20 schedules are safe."));
        return frames;
    },
};
    }

    // ── Topic 41: Event Loops, Thread Pools and Async Runtimes ──
    {
const LOOP = ["poll", "check", "close", "timers"];
const turn = (on, queues, js, pool) => stackHTML(
    rowHTML("phase", LOOP.map((p) => ({ t: p, c: p === on ? "is-act" : "" }))),
    panesHTML([
        { title: "running JavaScript", items: js ? [{ text: js, cls: "is-act" }] : [], empty: "nothing" },
        { title: "waiting callbacks", items: queues, empty: "none" },
        { title: "libuv pool", items: pool, empty: "idle" },
    ]));

VIZ["t41-loop-turn"] = {
    title: "boxoffice: one booking through the event loop",
    legend: [["lg-act", "running now"], ["lg-done", "finished"]],
    build() {
        return [
            { stage: turn("poll", [], "", []), note: "<code>boxoffice</code> sleeps in the <b>poll</b> phase inside <code>epoll_pwait</code>." },
            { stage: turn("poll", ["poll: Mira's request"], "", []), note: "Mira's request arrives on a socket. <code>epoll</code> reports it." },
            { stage: turn("poll", [], "handle Mira's request", []), note: "The handler runs on the one JavaScript thread. Nothing else can run until it returns." },
            { stage: turn("poll", [], "handle Mira's request", ["read screen1.map"]), note: "It calls <code>fs.readFile</code>. The work goes to a pool thread; the call returns at once." },
            { stage: turn("poll", ["poll: Dev's request"], "", ["read screen1.map"]), note: "The handler returns. Dev's request is already waiting." },
            { stage: turn("poll", [], "handle Dev's request", ["read screen1.map"]), note: "Dev is served while the file is being read. Two waits overlap, one callback runs." },
            { stage: turn("poll", ["poll: file data"], "", []), note: "The pool thread finishes and wakes the loop through an <code>eventfd</code> that <code>epoll</code> watches." },
            { stage: turn("poll", [], "use the seat map, call setImmediate", []), note: "The read callback runs. It answers Mira and schedules a small log task with <code>setImmediate</code>." },
            { stage: turn("check", [], "write the log line task", []), note: "<b>Check</b> phase: the <code>setImmediate</code> callback runs, right after poll." },
            { stage: turn("close", [], "socket close handler", []), note: "<b>Close</b> phase: Mira's browser closed its connection." },
            { stage: turn("timers", [], "release an expired seat hold", []), note: "<b>Timers</b> phase: a hold that ran out is released." },
            { stage: turn("poll", [], "", []), note: "<b>Conclusion.</b> The loop goes round again. Waiting happens outside JavaScript; each callback runs alone and must be short." },
        ];
    },
};

VIZ["t41-q-starve"] = {
    title: "Four pool threads, six logins, one seat map read",
    legend: [["lg-act", "hashing"], ["lg-out", "stuck"], ["lg-done", "finished"]],
    options: [{ value: "all", label: "All hashes to the pool" }, { value: "cap", label: "At most 3 hashes" }],
    build(option = "all") {
        const h = (n) => ({ t: "hash " + n, c: "is-act" });
        const ok = (t) => ({ t, c: "is-done" });
        const bad = (t) => ({ t, c: "is-out" });
        const view = (pool, queue, parked, done) => stackHTML(
            rowHTML("4 pool threads", pool),
            rowHTML("pool queue", queue.length ? queue : ["empty"]),
            rowHTML("JavaScript list", parked.length ? parked : ["empty"]),
            rowHTML("finished", done.length ? done : ["none"]));
        const free = { t: "free", c: "" };
        let f;
        if (option === "all") {
            f = [
                [[free, free, free, free], [], [], [], "Six customers log in, then one seat map is read."],
                [[h(1), h(2), free, free], [], [], [], "The first hashes take threads."],
                [[h(1), h(2), h(3), h(4)], [], [], [], "Four hashes fill all four threads."],
                [[h(1), h(2), h(3), h(4)], ["hash 5", "hash 6"], [], [], "Hashes 5 and 6 wait in libuv's single queue."],
                [[h(1), h(2), h(3), h(4)], ["hash 5", "hash 6", bad("readFile")], [], [], "<code>readFile</code> joins the back of the queue, although it needs almost no time."],
                [[h(5), h(2), h(3), h(4)], ["hash 6", bad("readFile")], [], [ok("hash 1")], "Hash 1 ends. The thread takes the next task in line: hash 5."],
                [[h(5), h(6), h(3), h(4)], [bad("readFile")], [], [ok("hash 1"), ok("hash 2")], "Hash 2 ends. Hash 6 goes first too."],
                [[h(5), h(6), ok("readFile"), h(4)], [], [], [ok("hash 1"), ok("hash 2"), ok("hash 3")], "Only now does a thread reach the read."],
                [[h(5), h(6), free, h(4)], [], [], [ok("hash 1"), ok("hash 2"), ok("hash 3"), ok("readFile")], "<b>Conclusion.</b> The read waited for slow work it has nothing to do with. That is pool starvation."],
            ];
        } else {
            f = [
                [[free, free, free, free], [], [], [], "Six customers log in, then one seat map is read. The limit is 3 hashes."],
                [[h(1), h(2), free, free], [], [], [], "The first hashes take threads."],
                [[h(1), h(2), h(3), free], [], [], [], "Three run. That is the limit."],
                [[h(1), h(2), h(3), free], [], ["hash 4", "hash 5", "hash 6"], [], "The others wait in a JavaScript list and hold no thread."],
                [[h(1), h(2), h(3), ok("readFile")], [], ["hash 4", "hash 5", "hash 6"], [], "<code>readFile</code> finds the fourth thread free and runs at once."],
                [[h(1), h(2), h(3), free], [], ["hash 4", "hash 5", "hash 6"], [ok("readFile")], "The seat map is answered while all hashing goes on."],
                [[h(4), h(2), h(3), free], [], ["hash 5", "hash 6"], [ok("readFile"), ok("hash 1")], "Hash 1 ends and its callback starts hash 4."],
                [[h(4), h(5), h(6), free], [], [], [ok("readFile"), ok("hash 1"), ok("hash 2"), ok("hash 3")], "The rest follow, never more than three at once."],
                [[free, free, free, free], [], [], [ok("readFile"), "6 hashes done"], "<b>Conclusion.</b> The logins finish a little later; file reads never queue behind them."],
            ];
        }
        return f.map(([p, q, l, d, note]) => ({ stage: view(p, q, l, d), note }));
    },
};

VIZ["t41-q-offload"] = {
    title: "A 300 ms report while seat maps arrive",
    legend: [["lg-act", "report"], ["lg-done", "seat map served"], ["lg-out", "seat map waiting"]],
    options: [{ value: "promise", label: "Inside a promise" }, { value: "pieces", label: "In pieces" }, { value: "worker", label: "Worker thread" }],
    build(option = "promise") {
        const lanes = (main, worker, seats, now) => timelineHTML(640, [
            { label: "loop", marks: main },
            { label: "worker", marks: worker },
            { label: "requests", marks: seats },
        ], [{ at: 0, label: "0 ms" }, { at: 0.5, label: "150 ms" }, { at: 0.96, label: "300 ms+" }], now);
        const frames = [];
        const arrivals = [0.1, 0.3, 0.5, 0.7, 0.9];
        for (let k = 0; k <= 5; k++) {
            const t = arrivals[k - 1] || 0;
            const main = [], worker = [], seats = [];
            if (option === "promise" && k) main.push({ at: 0, width: t, label: "report", state: "n-act" });
            if (option === "pieces" && k) for (let i = 0; i < k; i++) main.push({ at: i * 0.2, width: 0.13, label: "part", state: "n-act" });
            if (option === "worker" && k) worker.push({ at: 0, width: t, label: "report", state: "n-act" });
            arrivals.slice(0, k).forEach((a, i) => seats.push({ at: a, width: 0.06, label: "s" + (i + 1), state: option === "promise" ? "n-out" : "n-done" }));
            const notes = {
                promise: k ? "Seat map " + k + " arrives, but the loop thread is still inside the report." : "Asha opens the report. Wrapped in a promise, it starts on the loop thread.",
                pieces: k ? "A short piece of the report runs, then the loop serves seat map " + k + "." : "Asha opens the report. It is cut into short pieces (drawn larger than 10 ms).",
                worker: k ? "Seat map " + k + " is served at once; the worker computes on another core." : "Asha opens the report. The loop sends it to a worker thread.",
            };
            frames.push({ stage: lanes(main, worker, seats, t), note: notes[option] });
        }
        const end = {
            promise: [[{ at: 0, width: 0.92, label: "report", state: "n-act" }, { at: 0.93, width: 0.07, label: "s1-5", state: "n-done" }], [], "<b>Conclusion.</b> All five seat maps are answered only after the report ends. A promise did not move the work."],
            pieces: [[0, 1, 2, 3, 4].map((i) => ({ at: i * 0.2, width: 0.13, label: "part", state: "n-act" })), [], "<b>Conclusion.</b> Each seat map waits at most about one piece. Still one core, so the report takes slightly longer."],
            worker: [[], [{ at: 0, width: 1, label: "report", state: "n-done" }], "<b>Conclusion.</b> The loop stays free and two cores work at the same time."],
        }[option];
        frames.push({ stage: lanes(end[0], end[1], arrivals.map((a, i) => ({ at: a, width: 0.06, label: "s" + (i + 1), state: "n-done" })), 1), note: end[2] });
        return frames;
    },
};

VIZ["t41-q-queue"] = {
    title: "The ticket queue during one minute of rush",
    legend: [["lg-act", "in memory"], ["lg-done", "safe in the log"], ["lg-out", "over the limit"]],
    options: [{ value: "endless", label: "No limit" }, { value: "bounded", label: "Limit of 8" }],
    build(option = "endless") {
        const times = [0, 1.6, 5, 10, 20, 30, 45, 60];
        const frames = times.map((s) => {
            const backlog = Math.round(5 * s);
            const mem = option === "endless" ? backlog : Math.min(8, backlog);
            const disk = backlog - mem;
            const stage = stackHTML(
                rowHTML("time", [s + " s"]),
                rowHTML("queue in memory", [{ t: mem + " jobs", c: mem > 8 ? "is-out" : mem ? "is-act" : "" }]),
                rowHTML("waiting in bookings.log", [{ t: disk + " jobs", c: disk ? "is-done" : "" }]),
                rowHTML("rendering time queued", [(backlog * 40 / 1000) + " s"]));
            let note;
            if (s === 0) note = "The rush starts: 30 jobs a second arrive, 25 are rendered.";
            else if (s === 1.6) note = "After 1.6 s the difference of 5 a second has made <b>8</b> waiting jobs.";
            else if (option === "endless") note = "The list in memory now holds <b>" + mem + "</b> jobs. Nothing tells the sender to stop.";
            else note = "Memory stays at 8 jobs. The other <b>" + disk + "</b> are bookings on disk, fed in as room appears.";
            return { stage, note };
        });
        frames.push({
            stage: stackHTML(rowHTML("after the rush", ["no new jobs"]), rowHTML("time to catch up", [{ t: "300 / 25 = 12 s", c: "is-done" }]),
                rowHTML("lost if the process restarts", [option === "endless" ? { t: "all jobs in memory", c: "is-out" } : { t: "nothing: the log has them", c: "is-done" }])),
            note: option === "endless" ? "<b>Conclusion.</b> The work is the same, but it sat in memory, where it grows without limit and dies with the process." : "<b>Conclusion.</b> The limit keeps memory flat and the waiting work durable. It does not make rendering faster.",
        });
        return frames;
    },
};
    }

    // ── Topic 42: Feedback Queues and Proportional-Share Scheduling ──
    {
function panes42(q2, q1, q0, cpu) {
    const items = (a) => a.map((x) => (typeof x === "string" ? x : x));
    return stackHTML(
        rowHTML("CPU", [cpu || { t: "idle", c: "is-ghost" }]),
        panesHTML([
            { title: "Q2 (top, 2 ms)", items: items(q2), empty: "empty" },
            { title: "Q1 (4 ms)", items: items(q1), empty: "empty" },
            { title: "Q0 (8 ms)", items: items(q0), empty: "empty" },
        ]),
    );
}

VIZ["t42-mlfq-play"] = {
    title: "A Feedback Queue Learns Who Is Long",
    legend: [["lg-act", "running"], ["lg-done", "finished"]],
    build() {
        const run = (t) => ({ t, c: "is-act" });
        const f = (q2, q1, q0, cpu, note) => ({ stage: panes42(q2, q1, q0, cpu), note });
        return [
            f([], [], [], null, "Three queues. A job enters at the top. The allotment is one slice. A boost comes every 20 ms (far too often for real use)."),
            f([], [], [], run("nightly Q2 0/2"), "<b>t = 0.</b> <code>nightly</code> arrives and starts in Q2."),
            f([], [], [], run("nightly Q1 0/4"), "<b>t = 2.</b> It used its 2 ms, so it moves down to Q1 and keeps running: nobody else is ready."),
            f([], [], [], run("nightly Q0 0/8"), "<b>t = 6.</b> Another 4 ms used: down to Q0."),
            f([], [], ["nightly 4/8"], run("seat map Q2 0/2"), "<b>t = 10.</b> A seat-map request (2 ms) arrives in Q2 and preempts. <code>nightly</code> keeps its count of 4 ms."),
            f([], [], [], run("nightly Q0 4/8"), "<b>t = 12.</b> " + "The request finished inside its first slice. <code>nightly</code> resumes."),
            f([], [], ["nightly 5/8"], run("log tail Q2 0/2"), "<b>t = 13.</b> A log follower arrives. It runs 1 ms, then sleeps."),
            f([], [], [], run("nightly Q0 5/8"), "<b>t = 14.</b> The follower sleeps with <code>1/2</code> used. The count is kept."),
            f([], [], ["nightly 7/8"], run("log tail Q2 1/2"), "<b>t = 16.</b> It wakes, preempts and runs 1 ms more."),
            f([], ["tail asleep 0/4"], [], run("nightly Q0 7/8"), "<b>t = 17.</b> Total used is 2 ms, so it drops to Q1, although it never ran a full slice at once."),
            f([], ["tail asleep 0/4"], [], run("nightly Q0 0/8"), "<b>t = 18.</b> <code>nightly</code> used 8 ms. There is no lower queue, so it stays in Q0."),
            f(["tail asleep 0/2"], [], [], run("nightly Q2 0/2"), "<b>t = 20.</b> Boost: every job returns to Q2 with a fresh count."),
            f(["tail asleep 0/2"], [], [], run("nightly Q2 1/2"), "<b>Conclusion.</b> Short jobs finish near the top, long jobs sink, added-up time stops tricks, and the boost stops starvation."),
        ];
    },
};

VIZ["t42-q-trace"] = {
    title: "Four Jobs Through Three Queues",
    legend: [["lg-act", "running"], ["lg-done", "finished"]],
    build() {
        const run = (t) => ({ t, c: "is-act" });
        const f = (q2, q1, q0, cpu, note) => ({ stage: panes42(q2, q1, q0, cpu), note });
        return [
            f([], [], [], null, "Nothing has arrived yet. Each job starts in Q2."),
            f([], [], [], run("report 8 left"), "<b>t = 0.</b> <code>report</code> runs from Q2."),
            f(["ticket 9"], ["report 6"], [], run("seatmap 4 left"), "<b>t = 2.</b> <code>report</code> drops to Q1. <code>seatmap</code> runs; <code>ticket</code> has arrived."),
            f(["booking 5"], ["report 6", "seatmap 2"], [], run("ticket 9 left"), "<b>t = 4.</b> <code>seatmap</code> drops to Q1. <code>ticket</code> runs; <code>booking</code> arrived at 3."),
            f([], ["report 6", "seatmap 2", "ticket 7"], [], run("booking 5 left"), "<b>t = 6.</b> <code>booking</code> gets its first 2 ms."),
            f([], ["seatmap 2", "ticket 7", "booking 3"], [], run("report 6 left"), "<b>t = 8.</b> Q2 is empty, so Q1 runs, 4 ms each."),
            f([], ["ticket 7", "booking 3"], ["report 2"], run("seatmap 2 left"), "<b>t = 12.</b> <code>report</code> drops to Q0. <code>seatmap</code> runs."),
            f([], ["booking 3"], ["report 2"], run("ticket 7 left"), "<b>t = 14.</b> <code>seatmap</code> is done. <code>ticket</code> runs."),
            f([], [], ["report 2", "ticket 3"], run("booking 3 left"), "<b>t = 18.</b> <code>ticket</code> drops to Q0. <code>booking</code> runs."),
            f([], [], ["ticket 3"], run("report 2 left"), "<b>t = 21.</b> <code>booking</code> is done. Only Q0 is left."),
            f([], [], [], run("ticket 3 left"), "<b>t = 23.</b> <code>report</code> is done."),
            f([], [], [], { t: "all done at 26", c: "is-done" }, "<b>Conclusion.</b> Average turnaround 19.5 ms, average response 1.5 ms."),
        ];
    },
};

VIZ["t42-q-gaming"] = {
    title: "Who Keeps the Top Queue?",
    legend: [["lg-act", "running"], ["lg-out", "exploits the rule"], ["lg-done", "demoted"]],
    options: [
        { value: "old", label: "Count reset on sleep" },
        { value: "new", label: "Count adds up" },
    ],
    build(option = "old") {
        const old = option === "old";
        // [start, end, job, greedy level, greedy used at end, note]
        const rows = old
            ? [[0, 10, "honest", 2, 0, "<code>honest</code> runs its 10 ms slice and drops to Q1."], [10, 19, "greedy", 2, 0, "<code>greedy</code> runs 9 ms and sleeps. Its count is reset to 0."], [19, 20, "honest", 2, 0, "<code>honest</code> gets the 1 ms gap."], [20, 29, "greedy", 2, 0, "<code>greedy</code> wakes into Q2, above <code>honest</code>, and preempts."], [29, 30, "honest", 2, 0, "Again 1 ms for <code>honest</code>."], [30, 39, "greedy", 2, 0, "Again 9 ms for <code>greedy</code>. The pattern repeats."]]
            : [[0, 10, "honest", 2, 0, "<code>honest</code> runs its 10 ms slice and drops to Q1."], [10, 19, "greedy", 2, 9, "<code>greedy</code> runs 9 ms and sleeps. Its count stays 9."], [19, 20, "honest", 2, 9, "<code>honest</code> gets the 1 ms gap."], [20, 21, "greedy", 1, 0, "One more millisecond makes 10: <code>greedy</code> drops to Q1."], [21, 30, "honest", 1, 0, "<code>honest</code> finishes its own slice in Q1."], [30, 38, "greedy", 1, 8, "<code>honest</code> has used 10 ms in Q1 and fell to Q0. <code>greedy</code> is still in Q1 and runs first."], [38, 39, "honest", 1, 8, "<code>greedy</code> sleeps with 8 ms counted, so <code>honest</code> runs from Q0."], [39, 41, "greedy", 0, 0, "Two more milliseconds make 10: <code>greedy</code> drops to Q0. From now on the two take turns."]];
        const stage = (i) => {
            const r = i >= 0 ? rows[i] : null;
            const level = r ? r[3] : 2, used = r ? r[4] : 0;
            return stackHTML(
                rowHTML("CPU", [r ? { t: `${r[2]} ${r[0]}-${r[1]} ms`, c: "is-act" } : { t: "idle", c: "is-ghost" }]),
                rowHTML("greedy", [{ t: `queue Q${level}`, c: level === 2 ? (old ? "is-out" : "is-act") : "is-done" }, { t: `used ${used} of 10 ms` }]),
                rowHTML("finishes", [r && i === rows.length - 1 ? { t: old ? "greedy at 121 ms" : "greedy at 280 ms", c: old ? "is-out" : "is-done" } : { t: "not yet", c: "is-ghost" }]),
            );
        };
        const frames = [{ stage: stage(-1), note: "Both jobs start in Q2 with a 10 ms slice. <code>greedy</code> sleeps 1 ms after every 9 ms." }];
        rows.forEach((r, i) => frames.push({ stage: stage(i), note: (i === rows.length - 1 ? (old ? "<b>Conclusion.</b> " : "<b>Conclusion.</b> ") : "") + r[5] + (i === rows.length - 1 ? (old ? " <code>greedy</code> never leaves Q2." : " The sleep trick no longer pays.") : "") }));
        return frames;
    },
};

VIZ["t42-q-newcomer"] = {
    title: "Where Does a Newcomer Start?",
    legend: [["lg-act", "chosen"], ["lg-out", "monopolising"], ["lg-done", "fair"]],
    options: [
        { value: "zero", label: "Start at pass 0" },
        { value: "lowest", label: "Start at lowest pass" },
    ],
    build(option = "zero") {
        const zero = option === "zero";
        const stride = [40, 100, 200], names = ["boxoffice", "ticketd", "nightly"];
        const pass = [2000, 2000, zero ? 0 : 2000];
        const frames = [];
        const table = (chosen) => dataGridHTML([["job", "stride", "pass"], ...names.map((n, i) => [n, String(stride[i]), String(pass[i])])],
            Object.assign({ "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" }, chosen < 0 ? {} : { [`${chosen + 1},0`]: "is-act", [`${chosen + 1},2`]: chosen === 2 && zero ? "is-out" : "is-done" }));
        frames.push({ stage: table(-1), note: "<code>nightly</code> joins after 70 slices. " + (zero ? "Its pass starts at 0." : "Its pass starts at 2000, the lowest present.") });
        const count = zero ? 11 : 8;
        for (let k = 0; k < count; k++) {
            let c = 0;
            for (let i = 1; i < 3; i++) if (pass[i] < pass[c]) c = i;
            pass[c] += stride[c];
            const last = k === count - 1;
            frames.push({ stage: table(c), note: (last ? "<b>Conclusion.</b> " : "") + `Slice ${k + 1}: <code>${names[c]}</code> had the lowest pass and now has ${pass[c]}.` + (last ? (zero ? " <code>nightly</code> took the first 10 slices in a row." : " The three now share in ratio 5 : 2 : 1.") : "") });
        }
        return frames;
    },
};
    }

    // ── Topic 43: The Linux Scheduler Inside: Classes, CFS and EEVDF ──
    {
// A tiny EEVDF stepper used by two animations (equal weights: lag = V - vruntime).
function t43Trace(slices, turns) {
    const names = ["boxoffice", "ticketd", "nightly"];
    const q = names.map((name, i) => ({ name, slice: slices[i], v: 0, ran: 0, dl: slices[i] }));
    const avg = () => q.reduce((s, t) => s + t.v, 0) / q.length;
    const steps = [{ q: q.map((t) => ({ ...t })), V: 0, pick: -1 }];
    for (let i = 0; i < turns; i++) {
        const V = avg();
        let pick = -1;
        q.forEach((t, j) => {
            if (t.v <= V + 1e-9 && (pick < 0 || t.dl < q[pick].dl - 1e-9)) pick = j;
        });
        steps.push({ q: q.map((t) => ({ ...t })), V, pick, choosing: true });
        const t = q[pick];
        t.v += t.slice;
        t.ran += t.slice;
        t.dl = t.v + t.slice;
        steps.push({ q: q.map((x) => ({ ...x })), V: avg(), pick });
    }
    return steps;
}

function t43Table(step) {
    const n = (x) => String(Math.round(x * 100) / 100);
    const rows = [["task", "slice", "vruntime", "lag", "deadline", "ran"]];
    const marks = {};
    for (let c = 0; c < 6; c++) marks["0," + c] = "is-head";
    step.q.forEach((t, i) => {
        const lag = step.V - t.v;
        rows.push([t.name, n(t.slice), n(t.v), (lag > 0.001 ? "+" : "") + n(lag), n(t.dl), n(t.ran)]);
        if (lag < -0.001) marks[`${i + 1},3`] = "is-out";
        if (i === step.pick) marks[`${i + 1},0`] = step.choosing ? "is-act" : "is-done";
    });
    return stackHTML(dataGridHTML(rows, marks), rowHTML("average V", [n(step.V) + " ms"]));
}

VIZ["t43-eevdf-pick"] = {
    title: "EEVDF Picks: Eligible First, Then Earliest Deadline",
    legend: [["lg-act", "picked"], ["lg-done", "just ran"], ["lg-out", "not eligible"]],
    build() {
        const names = ["boxoffice", "ticketd", "nightly"];
        const steps = t43Trace([1, 3, 3], 5);
        const frames = [{ stage: t43Table(steps[0]), note: "Three tasks of equal weight. <code>boxoffice</code> asks for 1 ms slices, the others for 3 ms. Deadline = vruntime + slice." }];
        for (let i = 1; i < steps.length; i++) {
            const s = steps[i];
            const who = `<code>${names[s.pick]}</code>`;
            frames.push({
                stage: t43Table(s),
                note: s.choosing
                    ? `Cross out tasks with negative lag. Of the rest, ${who} has the earliest deadline.`
                    : `${who} runs its slice. Its vruntime and deadline move on, and V rises.`,
            });
        }
        frames.push({ stage: t43Table({ ...steps[steps.length - 1], pick: -1 }), note: "<b>Conclusion.</b> The short request gets more turns. Over time each task still gets one third, because eligibility holds back whoever is ahead." });
        return frames;
    },
};

VIZ["t43-q-trace"] = {
    title: "Three Picks, Then the Short-Slice Variant",
    legend: [["lg-act", "picked"], ["lg-done", "just ran"], ["lg-out", "not eligible"]],
    options: [
        { value: "cfs", label: "Smallest vruntime" },
        { value: "eevdf", label: "EEVDF, boxoffice asks 1 ms" },
    ],
    build(option = "cfs") {
        const names = ["boxoffice", "ticketd", "nightly"];
        const short = option === "eevdf";
        const steps = t43Trace(short ? [1, 3, 3] : [3, 3, 3], 3);
        const frames = [{ stage: t43Table(steps[0]), note: short ? "Now <code>boxoffice</code> asks for 1 ms: its deadline is 1." : "Equal slices. All vruntimes are 0, so the tie order decides." }];
        for (let i = 1; i < steps.length; i++) {
            const s = steps[i];
            const who = `<code>${names[s.pick]}</code>`;
            frames.push({
                stage: t43Table(s),
                note: s.choosing
                    ? (short ? `${who} is eligible and has the earliest deadline.` : `${who} has the smallest vruntime.`)
                    : `${who} has run. The lags still add up to zero.`,
            });
        }
        frames.push({
            stage: t43Table({ ...steps[steps.length - 1], pick: -1 }),
            note: short
                ? "<b>Conclusion.</b> <code>boxoffice</code> used 1 ms and got back in line early. It will be served sooner, but not more in total."
                : "<b>Conclusion.</b> Each ran once and every lag is zero. With equal requests both rules agree.",
        });
        return frames;
    },
};

VIZ["t43-q-autogroup"] = {
    title: "Where the Nice Value Is Compared",
    legend: [["lg-act", "being split"], ["lg-done", "result"], ["lg-out", "no effect"]],
    options: [
        { value: "renice", label: "Renice the task to 19" },
        { value: "group", label: "Weigh the session" },
    ],
    build(option = "renice") {
        const group = option === "group";
        const nodes = {
            cpu: { x: 240, y: 20, w: 150, h: 40, label: "CPU 3" },
            a: { x: 80, y: 110, w: 170, h: 40, label: "session A" },
            b: { x: 380, y: 110, w: 170, h: 40, label: "session B" },
            t: { x: 80, y: 200, w: 170, h: 40, label: "ticketd" },
            n: { x: 380, y: 200, w: 170, h: 40, label: "nightly" },
        };
        const edges = [{ a: "cpu", b: "a" }, { a: "cpu", b: "b" }, { a: "a", b: "t" }, { a: "b", b: "n" }];
        // The group weight goes inside the box, so that no line crosses it.
        const at = (n, e, sub) => scene(630, 270, nodes, edges, {
            n, e, sub: { t: sub.t, n: sub.n }, label: { a: "A: " + sub.a, b: "B: " + sub.b },
        });
        const base = { a: "nice 0", b: "nice 0", t: "nice 0", n: "nice 10" };
        const changed = group ? { ...base, b: "nice 10" } : { ...base, n: "nice 19" };
        const result = group ? { ...changed, t: "about 90%", n: "about 10%" } : { ...changed, t: "about 50%", n: "about 50%" };
        return [
            { stage: at({}, {}, base), note: "Two sessions, one CPU. Each session is its own autogroup." },
            { stage: at({ cpu: "n-act" }, { "cpu>a": "e-act", "cpu>b": "e-act" }, base), note: "The CPU is split between the groups first. Both groups have the same weight." },
            { stage: at({ b: "n-cmp" }, { "b>n": "e-act" }, base), note: "Inside session B, <code>nightly</code> competes with nobody." },
            group
                ? { stage: at({ b: "n-act" }, { "cpu>b": "e-act" }, changed), note: "Write 10 to <code>/proc/&lt;pid&gt;/autogroup</code>: the weight of session B drops." }
                : { stage: at({ n: "n-out" }, { "b>n": "e-act" }, changed), note: "<code>renice -n 19</code> lowers the task inside its group." },
            { stage: at({ a: "n-act", b: "n-act" }, { "cpu>a": "e-act", "cpu>b": "e-act" }, changed), note: group ? "The groups now weigh 1024 and 110." : "The groups still weigh the same." },
            { stage: at(group ? { t: "n-done", n: "n-done" } : { t: "n-done", n: "n-out" }, {}, result), note: group ? "<b>Conclusion.</b> Set the weight at the level where the two tasks meet." : "<b>Conclusion.</b> Nice is compared only inside a group, so the split stays even." },
        ];
    },
};

VIZ["t43-q-latency"] = {
    title: "boxoffice Wakes While ticketd Runs",
    legend: [["lg-act", "running"], ["lg-cmp", "waiting"], ["lg-out", "shut out"]],
    options: [
        { value: "fifo", label: "SCHED_FIFO" },
        { value: "nice", label: "nice -5" },
        { value: "slice", label: "0.5 ms slice" },
    ],
    build(option = "fifo") {
        const view = (box, tick, extra, state) => stackHTML(
            rowHTML("CPU", [box === "run" ? { t: "boxoffice", c: "is-act" } : { t: "ticketd", c: "is-act" }]),
            rowHTML("waiting", [
                ...(box === "wait" ? [{ t: "boxoffice", c: "is-cmp" }] : []),
                ...(box === "run" ? [{ t: "ticketd", c: tick }] : []),
                ...(box === "asleep" ? ["nobody"] : []),
            ]),
            rowHTML("setting", [extra]),
            rowHTML("request", [state]),
        );
        const setting = { fifo: "SCHED_FIFO priority 1", nice: "weight 3121, slice 2.1 ms", slice: "weight 1024, slice 0.5 ms" }[option];
        const f = (box, state, note, tick = "is-cmp") => ({ stage: view(box, tick, setting, state), note });
        const start = [
            f("asleep", "none", "<code>ticketd</code> is rendering. <code>boxoffice</code> sleeps, waiting for a request."),
            f("wait", "2 ms to do", "A seat-map request arrives. <code>boxoffice</code> wakes and needs 2 ms."),
        ];
        if (option === "fifo") return [...start,
            f("run", "running", "A real-time task outranks the fair class: it runs at once."),
            f("run", "almost done", "The request is served quickly."),
            f("run", "looping", "Now suppose a bug makes it loop.", "is-out"),
            f("run", "looping for ever", "<b>Conclusion.</b> Fast, but a looping real-time task leaves the others only the small reserved share.", "is-out")];
        if (option === "nice") return [...start,
            f("wait", "not started", "Same slice as <code>ticketd</code>, so the running task keeps its protection."),
            f("wait", "still not started", "<code>ticketd</code> goes on until its protected time ends."),
            f("run", "running", "Then <code>boxoffice</code> is picked: its deadline is near."),
            f("run", "served", "<b>Conclusion.</b> More weight buys a bigger share, about 75% under load. It is not a promise to start at once.")];
        return [...start,
            f("run", "running", "Eligible and with a shorter slice: the protection is cancelled and it cuts in."),
            f("run", "0.5 ms done", "It runs a short turn."),
            f("wait", "1.5 ms left", "With a precise slice timer its turn ends here, and <code>ticketd</code> may run before the request is finished."),
            f("run", "2 of 2 ms done", "<code>boxoffice</code> returns and finishes."),
            f("asleep", "done, asleep again", "<b>Conclusion.</b> It started sooner and its weight never changed, at the price of more switches.")];
    },
};
    }

    // ── Topic 44: Multiprocessor Scheduling: Affinity, Balancing, NUMA and Power ──
    {
const cpuPanes = (queues, hot = {}) => panesHTML(queues.map((q, i) => ({
    title: `cpu${i}`,
    items: q.map((t, k) => ({ text: k > 0 ? `${t} (waiting)` : t, cls: hot[t] || "" })),
    empty: "idle",
})));

VIZ["t44-balance"] = {
    title: "Wake-Up Placement and Idle Balancing on Four CPUs",
    legend: [["lg-act", "waking or moving"], ["lg-done", "placed"], ["lg-cmp", "waiting"]],
    build() {
        const f = (q, hot, pill, note) => ({ stage: stackHTML(cpuPanes(q, hot), rowHTML("event", [pill])), note });
        return [
            f([["boxoffice"], ["nightly"], [], []], {}, "start", "lantern-01 has four run queues. The top entry of a queue is running. cpu2 and cpu3 are idle. A model: render threads T1 to T3 are about to wake."),
            f([["boxoffice"], ["nightly"], ["T1"], []], { T1: "is-act" }, "T1 wakes", "T1 wakes. Wake-up placement finds an idle CPU: <code>cpu2</code>."),
            f([["boxoffice"], ["nightly"], ["T1"], ["T2"]], { T2: "is-act" }, "T2 wakes", "T2 wakes and goes to the other idle CPU, <code>cpu3</code>."),
            f([["boxoffice", "T3"], ["nightly"], ["T1"], ["T2"]], { T3: "is-cmp" }, "T3 wakes", "T3 wakes. No CPU is idle, so it joins a queue, here behind <code>boxoffice</code>."),
            f([["boxoffice", "T3"], ["nightly"], [], ["T2"]], { T3: "is-cmp" }, "T1 sleeps", "T1 finishes its ticket and sleeps. <code>cpu2</code> is about to go idle."),
            f([["boxoffice", "T3"], ["nightly"], [], ["T2"]], { T3: "is-act" }, "cpu2 searches", "Before idling, cpu2 looks for the busiest queue. <code>cpu0</code> has a task waiting."),
            f([["boxoffice", "T3"], ["nightly"], [], ["T2"]], { T3: "is-act" }, "hot test", "T3 last ran more than <code>0.5 ms</code> ago, so it does not count as cache-hot. It may move."),
            f([["boxoffice"], ["nightly"], ["T3"], ["T2"]], { T3: "is-done" }, "pull", "cpu2 <b>pulls</b> T3 and runs it at once. The kernel locks <code>cpu0</code>'s queue to take T3 off, then <code>cpu2</code>'s queue to add it."),
            f([["boxoffice"], ["nightly"], ["T3"], ["T2"]], {}, "balanced", "<b>Conclusion.</b> Wake-up placement and idle balancing keep four CPUs busy without one shared queue."),
        ];
    },
};

VIZ["t44-q-pinned"] = {
    title: "Four Workers in the Rush: Pinned or Free",
    legend: [["lg-act", "rendering"], ["lg-out", "queue full"], ["lg-done", "keeping up"]],
    options: [
        { value: "pinned", label: "Pinned to cpu0" },
        { value: "free", label: "All four CPUs" },
    ],
    build(option = "pinned") {
        const free = option === "free";
        const where = free
            ? [["W1"], ["W2"], ["W3"], ["W4"]]
            : [["W1", "W2", "W3", "W4"], [], [], []];
        const f = (t, depth, note) => ({
            stage: stackHTML(cpuPanes(where), rowHTML("time", [`${t} s`]),
                rowHTML("job queue (8)", cellsHTML(Array.from({ length: 8 }, (_, i) => (i < depth ? "job" : "-")),
                    Object.fromEntries(Array.from({ length: depth }, (_, i) => [i, depth === 8 ? "is-out" : "is-active"]))))),
            note,
        });
        if (free) {
            return [
                f(0, 0, "All threads may use all four CPUs. The rush starts: 30 jobs per second arrive."),
                f(0.4, 0, "12 jobs have arrived. Four CPUs could render 40 in this time."),
                f(0.8, 0, "24 arrived, capacity 80. The queue does not build up."),
                f(1.2, 0, "36 arrived, capacity 120."),
                f(1.6, 0, "48 arrived, capacity 160. This is a fluid model that ignores short bursts."),
                f(2, 0, "<b>Conclusion.</b> Up to <code>100</code> tickets per second against 30 arriving: the queue stays short."),
            ];
        }
        return [
            f(0, 0, "Every thread inherited the mask <code>0</code>. The rush starts: 30 jobs per second arrive."),
            f(0.4, 2, "One CPU renders 25 per second, so the queue grows by 5 per second: 2 jobs."),
            f(0.8, 4, "4 jobs wait. cpu1 to cpu3 are not allowed to take any thread."),
            f(1.2, 6, "6 jobs wait."),
            f(1.6, 8, "The queue of 8 is full after <code>1.6 s</code>."),
            f(2, 8, "<b>Conclusion.</b> Pinning capped <code>ticketd</code> at 25 tickets per second while three CPUs sat idle."),
        ];
    },
};

VIZ["t44-q-numa"] = {
    title: "Where the Eight Blocks Land",
    legend: [["lg-done", "local read"], ["lg-out", "remote read"], ["lg-cmp", "half and half"]],
    options: [
        { value: "main", label: "Main thread fills" },
        { value: "inter", label: "Interleave" },
        { value: "worker", label: "Workers fill" },
    ],
    build(option = "main") {
        const state = (filled, reading) => {
            const n0 = [], n1 = [];
            for (let b = 0; b < filled; b++) {
                if (option === "main") n0.push(b);
                else if (option === "worker") (b < 4 ? n0 : n1).push(b);
                else { n0.push(`half of ${b}`); n1.push(`half of ${b}`); }
            }
            const cls = (node) => (b) => {
                const text = typeof b === "number" ? `block ${b}` : b;
                if (!reading) return { text };
                if (option === "inter") return { text, cls: "is-cmp" };
                return { text, cls: (b < 4 ? 0 : 1) === node ? "is-done" : "is-out" };
            };
            return panesHTML([
                { title: "memory, node 0", items: n0.map(cls(0)), empty: "empty" },
                { title: "memory, node 1", items: n1.map(cls(1)), empty: "empty" },
            ]);
        };
        const f = (filled, reading, avg, note) => ({ stage: stackHTML(state(filled, reading), rowHTML("average miss", [avg])), note });
        const who = option === "main" ? "The main thread, on node 0, writes" : option === "worker" ? "Each block's own worker writes" : "Under interleave, pages go to the nodes in turn as someone writes";
        const end = {
            main: "<b>Conclusion.</b> Workers 4 to 7 always read remote memory, so the average is <code>125 ns</code>.",
            inter: "<b>Conclusion.</b> Every worker is remote half the time: still <code>125 ns</code>, but the load is even.",
            worker: "<b>Conclusion.</b> Each block sits beside its reader: <code>100 ns</code> for every miss.",
        }[option];
        return [
            f(0, false, "?", "The memory is reserved but not written. No page has a home yet."),
            f(2, false, "?", `${who} blocks 0 and 1. First write places the pages.`),
            f(4, false, "?", `${who} blocks 2 and 3.`),
            f(6, false, "?", `${who} blocks 4 and 5.`),
            f(8, false, "?", "All 8 blocks are now placed."),
            f(8, true, "?", "Workers start reading. Colour shows whether the reader is on the same node."),
            f(8, true, option === "worker" ? "100 ns" : "125 ns", end),
        ];
    },
};

VIZ["t44-q-power"] = {
    title: "One Seat-Map Request at 03:00",
    legend: [["lg-act", "running"], ["lg-out", "waking"], ["lg-done", "replied"]],
    options: [
        { value: "deep", label: "Deep sleep allowed" },
        { value: "limit", label: "Latency limit set" },
    ],
    build(option = "deep") {
        const deep = option === "deep";
        const lanes = (marks, now) => timelineHTML(640, [{ label: "cpu0", marks }],
            [{ at: 0, label: "0 ms" }, { at: 0.5, label: "2.5 ms" }, { at: 1, label: "5 ms" }], now);
        const sleep = { at: 0, width: 0.02, label: "", state: "n-out" };
        const f = (marks, now, note) => ({ stage: lanes(marks, now), note });
        if (deep) {
            const run = (w) => ({ at: 0.02, width: w, label: "run", state: "n-act" });
            return [
                f([], 0, "cpu0 is in its deepest idle state. A request arrives at 0 ms."),
                f([sleep], 0.01, "The CPU needs about <code>0.1 ms</code> to leave the state (assumed)."),
                f([sleep, run(0.2)], 0.22, "It runs at half speed: after 1 ms of running, only 0.5 ms of work is done."),
                f([sleep, run(0.4)], 0.42, "2 ms of running, 1 ms of work done."),
                f([sleep, run(0.6)], 0.62, "3 ms of running, 1.5 ms of work done."),
                f([sleep, run(0.8)], 0.82, "The 2 ms of work is finished after 4 ms of running."),
                f([sleep, { at: 0.02, width: 0.8, label: "replied", state: "n-done" }], 0.82, "<b>Conclusion.</b> 0.1 + 4 = <code>4.1 ms</code>. The program did nothing different."),
            ];
        }
        const run = (w) => ({ at: 0, width: w, label: "run", state: "n-act" });
        return [
            f([], 0, "Deep states are ruled out and the frequency policy favours speed. A request arrives at 0 ms."),
            f([run(0.08)], 0.08, "The CPU is ready almost at once."),
            f([run(0.16)], 0.16, "At full speed, 0.8 ms of running is 0.8 ms of work."),
            f([run(0.24)], 0.24, "1.2 ms done."),
            f([run(0.32)], 0.32, "1.6 ms done."),
            f([{ at: 0, width: 0.4, label: "replied", state: "n-done" }], 0.4, "<b>Conclusion.</b> About <code>2 ms</code> again, paid for with more power all night."),
        ];
    },
};
    }

    // ── Topic 45: Real-Time Scheduling: FIFO, RR, DEADLINE, RM and EDF ──
    {
VIZ["t45-rt-queues"] = {
    title: "Which Thread Gets the CPU?",
    legend: [["lg-act", "on the CPU"], ["lg-cmp", "ready, waiting"], ["lg-done", "finished or blocked"]],
    build() {
        const f = (cpu, q20, q10, fair, rest, note) => ({
            stage: stackHTML(
                rowHTML("CPU", [cpu]),
                rowHTML("RT priority 20", q20.length ? q20 : [{ t: "empty", c: "is-ghost" }]),
                rowHTML("RT priority 10", q10.length ? q10 : [{ t: "empty", c: "is-ghost" }]),
                rowHTML("fair class", fair),
                rowHTML("blocked", rest.length ? rest : [{ t: "none", c: "is-ghost" }])
            ),
            note,
        });
        const act = (t) => ({ t, c: "is-act" }), w = (t) => ({ t, c: "is-cmp" }), d = (t) => ({ t, c: "is-done" });
        const box = [w("boxoffice")], A = "A (FIFO)", B = "B (RR)", C = "C (RR)";
        return [
            f(act("boxoffice"), [], [], [{ t: "nothing else", c: "is-ghost" }], [d("A"), d("B"), d("C")], "Only <code>boxoffice</code> is ready. It runs in the fair class."),
            f(act(A), [], [], box, [d("B"), d("C")], "<code>A</code> wakes with priority 10. It preempts <code>boxoffice</code> at once."),
            f(act(A), [], [w(B), w(C)], box, [], "<code>B</code> and <code>C</code> wake at priority 10. They join the back. <code>A</code> is FIFO, so it keeps the CPU."),
            f(act("H (FIFO)"), [], [w(A), w(B), w(C)], box, [], "<code>H</code> wakes with priority 20 and preempts. <code>A</code> goes to the <b>front</b> of its list."),
            f(act(A), [], [w(B), w(C)], box, [d("H")], "<code>H</code> blocks. <code>A</code> resumes before the others."),
            f(act(B), [], [w(C)], box, [d("H"), d(A)], "<code>A</code> blocks. The next at priority 10 is <code>B</code>."),
            f(act(C), [], [w(B)], box, [d("H"), d(A)], "<code>B</code> used its 100 ms slice. RR sends it to the back. <code>C</code> runs."),
            f(act(B), [], [w(C)], box, [d("H"), d(A)], "<code>C</code> used 100 ms, so <code>B</code> runs again with what is left."),
            f(act("boxoffice"), [], [], [{ t: "nothing else", c: "is-ghost" }], [d("H"), d("A"), d("B"), d("C")], "All real-time threads block or finish. Only now does <code>boxoffice</code> get the CPU again."),
            f(d("boxoffice"), [], [], [{ t: "nothing else", c: "is-ghost" }], [d("H"), d("A"), d("B"), d("C")], "<b>Conclusion.</b> Highest priority first; FIFO keeps the CPU, RR takes turns among equals, fair threads get what is left."),
        ];
    },
};

VIZ["t45-q-rm-edf"] = {
    title: "Two Cues on One CPU, Millisecond by Millisecond",
    legend: [["lg-act", "S = sound runs"], ["lg-cmp", "L = lights runs"], ["lg-out", "deadline missed"]],
    options: [{ value: "rm", label: "Rate-monotonic" }, { value: "edf", label: "EDF" }],
    build(option = "rm") {
        const rm = option === "rm";
        const line = rm ? "ssLLLssL" : "ssLLLLss";
        const view = (t, miss, done) => {
            const cells = Array.from({ length: 8 }, (_, i) => (i < t ? (line[i] === "s" ? "S" : "L") : "·"));
            const marks = {};
            for (let i = 0; i < t; i++) marks[i] = line[i] === "s" ? "is-active" : "is-cmp";
                        const tags = { 0: "0 ms", 5: "5 ms", 7: "7 ms" };
            const due = [t < 5 ? "sound due 5" : "sound due 10", t < 7 || (rm && !miss) ? "lights due 7" : "lights due 14"];
            return stackHTML(cellsHTML(cells, marks, tags), rowHTML("deadlines", due), miss ? rowHTML("result", [{ t: "lights missed at 7 ms", c: "is-out" }]) : "", !rm && t === 8 && done ? rowHTML("result", [{ t: "no miss", c: "is-done" }]) : "");
        };
        const f = (t, note, miss, done) => ({ stage: view(t, miss, done), note });
        const start = [
            f(0, rm ? "RM fixes priorities: <code>sound</code> (period 5) above <code>lights</code> (period 7)." : "EDF compares the deadlines of the ready jobs: 5 ms against 7 ms."),
            f(2, "<code>sound</code> runs its 2 ms and is done."),
            f(4, "<code>lights</code> runs 2 of its 4 ms."),
            f(5, "At 5 ms a new <code>sound</code> job arrives. <code>lights</code> has 1 ms left."),
        ];
        return start.concat(rm ? [
            f(6, "<code>sound</code> has the higher fixed priority, so it preempts."),
            f(7, "<code>sound</code> finishes at 7 ms."),
            f(7, "At 7 ms the <code>lights</code> deadline arrives with 1 ms undone. <b>Missed.</b>", true),
            f(8, "<b>Conclusion.</b> Rate-monotonic misses: <code>U = 0.971</code> was above its bound and this set does fail.", true),
        ] : [
            f(6, "<code>lights</code> has deadline 7, the new <code>sound</code> job 10. <code>lights</code> continues and finishes at 6 ms."),
            f(7, "Now <code>sound</code> starts, with plenty of time before 10 ms."),
            f(8, "<code>sound</code> finishes at 8 ms. The next <code>lights</code> job is already waiting."),
            f(8, "<b>Conclusion.</b> EDF meets the deadlines because <code>U = 0.971 ≤ 1</code>.", false, true),
        ]);
    },
};

VIZ["t45-q-runaway"] = {
    title: "A FIFO Loop on the Same CPU as boxoffice",
    legend: [["lg-act", "FIFO loop runs"], ["lg-done", "boxoffice runs"], ["lg-out", "boxoffice stalled"]],
    build() {
        const view = (hog, box, cpu) => stackHTML(
            rowHTML("CPU 3", [cpu]),
            rowHTML("test script", [hog]),
            rowHTML("boxoffice", [box])
        );
        const f = (hog, box, cpu, note) => ({ stage: view(hog, box, cpu), note });
        const loop = { t: "FIFO 10, spinning", c: "is-act" };
        return [
            f({ t: "not started", c: "is-ghost" }, { t: "serving", c: "is-done" }, { t: "boxoffice", c: "is-done" }, "<code>boxoffice</code> is pinned to CPU 3. It runs whenever a request arrives."),
            f(loop, { t: "ready, waiting", c: "is-out" }, { t: "test script", c: "is-act" }, "The script starts with <code>chrt -f 10</code> and takes the CPU."),
            f(loop, { t: "waiting 500 ms", c: "is-out" }, { t: "test script", c: "is-act" }, "Requests arrive. <code>boxoffice</code> is ready but outranked."),
            f(loop, { t: "waiting 950 ms", c: "is-out" }, { t: "test script", c: "is-act" }, "Almost a second has passed: requests pile up."),
            f({ t: "held back", c: "is-cmp" }, { t: "runs about 50 ms", c: "is-done" }, { t: "boxoffice", c: "is-done" }, "The fair server lets ordinary threads run for about 50 ms in each second."),
            f(loop, { t: "ready, waiting", c: "is-out" }, { t: "test script", c: "is-act" }, "Then the loop takes over again. The page stutters in one-second beats."),
            f({ t: "killed", c: "is-ghost" }, { t: "serving", c: "is-done" }, { t: "boxoffice", c: "is-done" }, "Asha finds class <code>FF</code> with <code>ps</code> and kills the script."),
            f({ t: "killed", c: "is-ghost" }, { t: "backlog cleared", c: "is-done" }, { t: "boxoffice", c: "is-done" }, "<b>Conclusion.</b> The 5% reserve keeps the machine reachable; it does not keep the service healthy."),
        ];
    },
};

VIZ["t45-q-admission"] = {
    title: "Deadline Admission on 4 CPUs (each task 0.9)",
    legend: [["lg-done", "admitted"], ["lg-out", "refused (EBUSY)"], ["lg-idle", "not yet asked"]],
    build() {
        const view = (asked) => {
            const tasks = [1, 2, 3, 4, 5, 6].map((i) => ({ t: "task " + i, c: i > asked ? "is-ghost" : i <= 4 ? "is-done" : "is-out" }));
            const used = (0.2 + 0.9 * Math.min(asked, 4)).toFixed(1);
            return stackHTML(rowHTML("requests", tasks), rowHTML("reserved of 3.8", [used + " CPUs"]), barsHTML([Number(used), 3.8], { 0: "is-act", 1: "is-aux" }));
        };
        const f = (n, note) => ({ stage: view(n), note });
        return [
            f(0, "The limit is <code>4 × 0.95 = 3.8</code>. The four fair servers already hold <code>0.2</code>."),
            f(1, "Task 1 adds 0.9: total 1.1. Admitted."),
            f(2, "Task 2: total 2.0. Admitted."),
            f(3, "Task 3: total 2.9. Admitted."),
            f(4, "Task 4: total 3.8. It fits exactly."),
            f(5, "Task 5 would make 4.7. The kernel returns <code>EBUSY</code> and reserves nothing."),
            f(6, "<b>Conclusion.</b> Admission control refuses at request time, so accepted tasks keep their reservations."),
        ];
    },
};
    }

    // ── Topic 46: CPU Limits for Containers: cgroups, Throttling and sched_ext ──
    {
const t46Threads = (states) => panesHTML(states.map(([title, text, cls]) => ({ title, items: [{ text, cls }] })));

VIZ["t46-throttle"] = {
    title: "One Quota Pool, Four Threads",
    legend: [["lg-act", "running"], ["lg-out", "throttled"], ["lg-done", "finished"]],
    build() {
        const frame = (period, t, quota, text, cls, note) => ({
            stage: stackHTML(
                rowHTML("clock", [`period ${period}`, `${t} ms`]),
                rowHTML("quota left", [{ t: `${quota} ms of 100`, c: quota ? "is-done" : "is-out" }]),
                t46Threads([["CPU 0: T1", text, cls], ["CPU 1: T2", text, cls], ["CPU 2: T3", text, cls], ["CPU 3: T4", text, cls]])),
            note,
        });
        return [
            frame(1, 0, 100, "ready", "is-ghost", "A group has <code>cpu.max</code> = <code>100000 100000</code>: one CPU. It has 4 busy threads."),
            frame(1, 0, 100, "running", "is-act", "The period starts with 100 ms in the pool. All four threads run."),
            frame(1, 5, 80, "running", "is-act", "After 5 ms of wall time they have used <b>20 ms</b> of CPU."),
            frame(1, 15, 40, "running", "is-act", "The pool drains four times as fast as the clock."),
            frame(1, 25, 0, "throttled", "is-out", "At 25 ms the pool is empty. <b>All four stop</b>."),
            frame(1, 60, 0, "throttled", "is-out", "The CPUs may be idle, but the group still may not run."),
            frame(1, 99, 0, "throttled", "is-out", "A request arriving now waits for the next period."),
            frame(2, 100, 100, "running", "is-act", "The pool is refilled. <code>nr_periods</code> and <code>nr_throttled</code> have each gone up."),
            frame(2, 125, 0, "throttled", "is-out", "The same thing happens again 25 ms later."),
            frame(2, 200, 100, "running", "is-act", "<b>Conclusion.</b> The group averages 1 CPU, yet is frozen 75 ms out of every 100 ms."),
        ];
    },
};

VIZ["t46-q-threads"] = {
    title: "Four Tickets Under a One-CPU Limit",
    legend: [["lg-act", "running"], ["lg-out", "throttled"], ["lg-done", "ready"], ["lg-idle", "queued"]],
    options: [{ value: "four", label: "4 render threads" }, { value: "one", label: "1 render thread" }],
    build(option = "four") {
        const frame = (t, quota, cells, note) => ({
            stage: stackHTML(
                rowHTML("time", [`${t} ms`]),
                rowHTML("quota left", [{ t: `${quota} ms`, c: quota ? "is-done" : "is-out" }]),
                t46Threads(cells.map(([text, cls], i) => [`ticket ${417 + i}`, text, cls]))),
            note,
        });
        const all = (text, cls) => [0, 1, 2, 3].map(() => [text, cls]);
        if (option === "four") {
            return [
                frame(0, 100, all("0 of 40", "is-ghost"), "Four tickets arrive at the start of a period."),
                frame(10, 60, all("10 of 40", "is-act"), "All four render at once, so quota drains at 4 ms per ms."),
                frame(20, 20, all("20 of 40", "is-act"), "At 20 ms only 20 ms of quota is left."),
                frame(25, 0, all("25 of 40", "is-out"), "At 25 ms the pool is empty. No ticket is finished."),
                frame(75, 0, all("25 of 40", "is-out"), "All stay throttled, although the CPUs are free."),
                frame(100, 100, all("25 of 40", "is-act"), "A new period refills the pool."),
                frame(115, 40, all("40 of 40", "is-done"), "<b>Conclusion.</b> All four are ready at 115 ms: average 115 ms."),
            ];
        }
        const row = (done, run, have) => [0, 1, 2, 3].map((i) =>
            i < done ? ["40 of 40", "is-done"] : i === run ? [`${have} of 40`, "is-act"] : ["0 of 40", "is-ghost"]);
        return [
            frame(0, 100, row(0, -1, 0), "The same four tickets, with one thread."),
            frame(20, 80, row(0, 0, 20), "Quota drains at 1 ms per ms, no faster than the clock."),
            frame(40, 60, row(1, -1, 0), "Ticket 417 is ready at 40 ms."),
            frame(80, 20, row(2, -1, 0), "Ticket 418 is ready at 80 ms."),
            frame(100, 100, row(2, 2, 20), "The period ends just as its quota does. The refill arrives in time."),
            frame(120, 80, row(3, -1, 0), "Ticket 419 is ready at 120 ms."),
            frame(160, 40, row(4, -1, 0), "<b>Conclusion.</b> Ready at 40, 80, 120 and 160 ms: average 100 ms, never throttled."),
        ];
    },
};

VIZ["t46-q-nightly"] = {
    title: "nightly: A Cap or a Low Weight",
    legend: [["lg-act", "running"], ["lg-done", "finished"], ["lg-idle", "idle"]],
    options: [{ value: "max", label: "Cap with cpu.max" }, { value: "weight", label: "Low cpu.weight" }],
    build(option = "max") {
        const cap = option === "max";
        const frame = (clock, done, pct, booking, note) => ({
            stage: stackHTML(
                rowHTML("clock", [clock]),
                rowHTML("boxoffice", [{ t: booking ? "wants the CPU" : "asleep", c: booking ? "is-act" : "is-ghost" }]),
                rowHTML("nightly gets", [{ t: `${pct} % of the CPU`, c: pct ? "is-act" : "is-done" }]),
                rowHTML("work done", [{ t: `${done} of 360 s`, c: done === 360 ? "is-done" : "is-cmp" }])),
            note,
        });
        if (cap) {
            return [
                frame("02:00:00", 0, 50, false, "One CPU. <code>nightly</code> is capped at <code>50000 100000</code>."),
                frame("02:02:00", 60, 50, false, "Nobody else wants the CPU, but the cap holds it at half."),
                frame("02:04:00", 120, 50, false, "Half of the time the CPU sits idle."),
                frame("02:06:00", 180, 50, false, "With a full CPU the job would be done by now."),
                frame("02:08:00", 240, 50, true, "A booking arrives. It has the other half available."),
                frame("02:10:00", 300, 50, false, "The pace never changes."),
                frame("02:12:00", 360, 0, false, "<b>Conclusion.</b> The cap protects others and costs 12 minutes."),
            ];
        }
        return [
            frame("02:00:00", 0, 100, false, "One CPU. <code>nightly</code> has weight 20 and no cap."),
            frame("02:02:00", 120, 100, false, "The CPU is free, so the low weight costs nothing."),
            frame("02:04:00", 240, 100, false, "It runs at full speed."),
            frame("02:04:00", 240, 9, true, "<code>boxoffice</code> becomes busy: parts are 200 and 20, so <code>nightly</code> drops to 9 %."),
            frame("02:04:00", 240, 100, false, "The burst ends (it was brief) and <code>nightly</code> takes the CPU back."),
            frame("02:05:00", 300, 100, false, "Little time was lost."),
            frame("02:06:00", 360, 0, false, "<b>Conclusion.</b> A low weight gives way under load and finishes in about 6 minutes when idle."),
        ];
    },
};
    }

    // ── Topic 47: Segmentation, Fragmentation and Free-Space Management ──
    {
/* blocks: [label, size, state]; drawn as one row of memory to scale */
const memRow = (blocks, total, y = 34) => {
    let x = 20;
    return blocks.map(([label, size, state]) => {
        const w = 600 * size / total;
        const out = rectSVG(x, y, w - 3, 40, state) + textSVG(x + w / 2, y + 20, label);
        x += w;
        return out;
    }).join("");
};

VIZ["t47-heap-life"] = {
    title: "A Free List Splits and Merges",
    legend: [["lg-act", "just changed"], ["lg-done", "free"], ["lg-cmp", "allocated"], ["lg-out", "request fails"]],
    build() {
        const pic = (blocks, extra) => svgHTML(640, 120, capHTML(320, 20, "toy heap: 12 units (like a row of 12 seats)") + memRow(blocks, 12) + headlineHTML(320, 100, extra));
        const U = (n, s, c = "is-cmp") => [n + " " + s, s, c];
        const F = (s, c = "is-done") => ["free " + s, s, c];
        return [
            { stage: pic([F(12)], "one hole of 12"), note: "The whole region is one free block." },
            { stage: pic([U("A", 3, "is-act"), F(9)], "free 9, largest 9"), note: "<code>alloc(3)</code> <b>splits</b> the hole: A gets 3, the rest stays free." },
            { stage: pic([U("A", 3), U("B", 3, "is-act"), F(6)], "free 6, largest 6"), note: "B takes 3 more, from the front of what is left." },
            { stage: pic([U("A", 3), U("B", 3), U("C", 2, "is-act"), F(4)], "free 4, largest 4"), note: "C takes 2." },
            { stage: pic([U("A", 3), U("B", 3), U("C", 2), U("D", 3, "is-act"), F(1)], "free 1, largest 1"), note: "D takes 3. One unit is left." },
            { stage: pic([F(3, "is-act"), U("B", 3), U("C", 2), U("D", 3), F(1)], "free 4, largest 3"), note: "A is freed. Its neighbour B is in use, so there is nothing to merge with." },
            { stage: pic([F(3), U("B", 3), F(2, "is-act"), U("D", 3), F(1)], "free 6, largest 3"), note: "C is freed. Now there are three separate holes." },
            { stage: pic([["free 3", 3, "is-out"], U("B", 3), ["free 2", 2, "is-out"], U("D", 3), ["1", 1, "is-out"]], "alloc(4) fails: 6 free, largest 3"), note: "<b>External fragmentation:</b> 6 units are free, but no 4 are neighbours." },
            { stage: pic([F(8, "is-act"), U("D", 3), F(1)], "free 9, largest 8"), note: "B is freed. It <b>coalesces</b> with the hole on each side: 3 + 3 + 2 = 8." },
            { stage: pic([U("E", 4, "is-act"), F(4), U("D", 3), F(1)], "free 5, largest 4"), note: "Now <code>alloc(4)</code> succeeds." },
            { stage: pic([U("E", 4), F(8, "is-act")], "free 8, largest 8"), note: "D is freed and merges with both neighbours." },
            { stage: pic([F(12, "is-act")], "one hole of 12 again"), note: "<b>Conclusion.</b> E is freed. Splitting serves requests; coalescing rebuilds large holes. Without merging the heap would decay into small pieces." },
        ];
    },
};

VIZ["t47-q-translate"] = {
    title: "Translating a Segmented Address",
    legend: [["lg-act", "this step"], ["lg-done", "access allowed"], ["lg-out", "wrong or fault"]],
    options: [{ value: "wrong", label: "Add the base to the whole address" }, { value: "right", label: "Split, check, then add" }],
    build(option = "wrong") {
        const table = (hl) => dataGridHTML([["segment", "base", "size", "perms"], ["code (00)", "32768", "2048", "r-x"], ["heap (01)", "34816", "3072", "rw-"], ["stack (11)", "28672", "2048", "rw-"]], Object.assign({ "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" }, hl));
        const frame = (hl, chips, note) => ({ stage: stackHTML(table(hl), chipsHTML(chips.map(c => c[0]), Object.fromEntries(chips.map((c, i) => [i, c[1]])))), note });
        const heap = { "2,0": "is-act", "2,1": "is-act", "2,2": "is-act" };
        if (option === "wrong") return [
            frame({}, [["read 4200", "is-act"]], "The program reads virtual address 4200."),
            frame({ "2,0": "is-act" }, [["read 4200", "is-act"]], "4200 is in the heap, because the heap starts at 4096."),
            frame({ "2,1": "is-act" }, [["34816 + 4200", "is-act"]], "The wrong step: add the base to the <b>whole</b> address."),
            frame({ "2,1": "is-act" }, [["= 39016", "is-out"]], "The result is 39016."),
            frame(heap, [["= 39016", "is-out"], ["heap ends at 37888", "is-cmp"]], "The heap occupies 34816 up to 37888 in RAM. 39016 is outside it."),
            frame(heap, [["4096 counted twice", "is-out"]], "<b>Conclusion.</b> The segment bits are not part of the offset. Adding them to the base gives someone else's memory."),
        ];
        return [
            frame({}, [["read 4200", "is-act"]], "The program reads virtual address 4200."),
            frame({ "2,0": "is-act" }, [["segment 4200 >> 12 = 1", "is-act"]], "The top two bits are <code>01</code>: the heap."),
            frame({ "2,0": "is-act" }, [["offset 4200 & 0xFFF = 104", "is-act"]], "The low 12 bits are the offset."),
            frame({ "2,2": "is-act", "2,3": "is-act" }, [["104 < 3072", "is-done"], ["read allowed", "is-done"]], "The size check and the permission check both pass."),
            frame({ "2,1": "is-done" }, [["34816 + 104 = 34920", "is-done"]], "Only now is the base added."),
            frame({ "1,0": "is-act" }, [["write 100", "is-act"], ["segment 0, offset 100", "is-cmp"]], "Next, a write to address 100: the code segment."),
            frame({ "1,2": "is-act", "1,3": "is-out" }, [["100 < 2048", "is-done"], ["write refused: r-x", "is-out"]], "In range, but code is not writable."),
            frame({ "1,3": "is-out" }, [["fault", "is-out"]], "<b>Conclusion.</b> Split, check size and permission, then add. A failed check faults before RAM is touched."),
        ];
    },
};

VIZ["t47-q-fits"] = {
    title: "Placing 212, 417, 112 and 426 KiB",
    legend: [["lg-act", "chosen hole"], ["lg-out", "nothing fits"]],
    options: [{ value: "first", label: "First fit" }, { value: "best", label: "Best fit" }],
    build(option = "first") {
        const frame = (holes, hit, text, note, cls = "is-act") => {
            const marks = {};
            const cell = cls === "is-act" ? "is-active" : cls;
            if (hit === "all") holes.forEach((_, i) => { marks[i] = cell; }); else if (hit >= 0) marks[hit] = cell;
            return { stage: stackHTML(rowHTML("holes", cellsHTML(holes, marks)), chipsHTML([text], { 0: hit === "all" ? cls : "is-act" })), note };
        };
        const start = frame([100, 500, 200, 300, 600], -1, "4 requests waiting", "Five free holes, in address order. Sizes are in KiB.");
        if (option === "first") return [
            start,
            frame([100, 500, 200, 300, 600], 1, "212 goes to 500", "The first hole that holds 212 is the 500."),
            frame([100, 288, 200, 300, 600], 1, "288 left", "The hole shrinks to 288."),
            frame([100, 288, 200, 300, 600], 4, "417 goes to 600", "Only the 600 holds 417."),
            frame([100, 288, 200, 300, 183], 4, "183 left", "It shrinks to 183."),
            frame([100, 288, 200, 300, 183], 1, "112 goes to 288", "The first hole that holds 112 is the 288."),
            frame([100, 176, 200, 300, 183], 1, "176 left", "It shrinks to 176."),
            frame([100, 176, 200, 300, 183], "all", "426 fits nowhere", "<b>Conclusion.</b> 959 KiB are free but the largest hole is 300 KiB, so 426 fails.", "is-out"),
        ];
        return [
            start,
            frame([100, 500, 200, 300, 600], 3, "212 goes to 300", "300 is the smallest hole that holds 212."),
            frame([100, 500, 200, 88, 600], 3, "88 left", "A small sliver remains."),
            frame([100, 500, 200, 88, 600], 1, "417 goes to 500", "500 is the smallest hole that holds 417."),
            frame([100, 83, 200, 88, 600], 1, "83 left", "Another sliver."),
            frame([100, 83, 200, 88, 600], 2, "112 goes to 200", "200 is the smallest hole that holds 112."),
            frame([100, 83, 88, 88, 600], 2, "88 left", "The 600 is still whole."),
            frame([100, 83, 88, 88, 600], 4, "426 goes to 600", "Only the 600 holds 426."),
            frame([100, 83, 88, 88, 174], 4, "all four placed", "<b>Conclusion.</b> Best fit serves all four here because it saved the largest hole. Other inputs make it lose.", "is-done"),
        ];
    },
};

VIZ["t47-q-buddy"] = {
    title: "Buddy Allocator on 1024 KiB",
    legend: [["lg-act", "just changed"], ["lg-cmp", "allocated"], ["lg-done", "free"]],
    build() {
        /* each block: "name:size", name "-" means free; a trailing * marks the change */
        const frame = (spec, text, note) => {
            const blocks = spec.split(" ").map(t => {
                const [name, rest] = t.split(":");
                const size = parseInt(rest, 10);
                const label = size <= 64 ? (name === "-" ? "64" : name) : (name === "-" ? "" : name + " ") + size;
                return [label, size, rest.endsWith("*") ? "is-act" : name === "-" ? "is-done" : "is-cmp"];
            });
            return { stage: svgHTML(640, 120, capHTML(320, 20, "offsets 0 to 1024 KiB, sizes shown in KiB") + memRow(blocks, 1024) + headlineHTML(320, 100, text)), note };
        };
        return [
            frame("-:1024", "all free", "One block of 1024."),
            frame("A:128* -:128 -:256 -:512", "A = 100 gets 128 at 0", "Split 1024, 512, 256. A takes the first 128."),
            frame("A:128 -:128 B:256* -:512", "B = 240 gets 256 at 256", "A free 256 already exists, so no split is needed."),
            frame("A:128 C:64* -:64 B:256 -:512", "C = 64 gets 64 at 128", "Split the free 128 into two halves of 64."),
            frame("A:128 C:64 -:64 B:256 D:256* -:256", "D = 256 gets 256 at 512", "Split the free 512."),
            frame("A:128 C:64 -:64 -:256* D:256 -:256", "free B: no merge", "B's buddy is at 256 XOR 256 = 0, which is split. No merge."),
            frame("-:128* C:64 -:64 -:256 D:256 -:256", "free A: no merge", "A's buddy is at 0 XOR 128 = 128. It is split, because C uses half of it."),
            frame("E:128* C:64 -:64 -:256 D:256 -:256", "E = 75 gets 128 at 0", "E reuses A's block. 53 KiB are wasted inside it."),
            frame("E:128 -:128* -:256 D:256 -:256", "free C: 128 + 192", "C's buddy 128 XOR 64 = 192 is free, so they become a 128 at 128."),
            frame("-:512* D:256 -:256", "free E: 0 + 128, then 0 + 256", "E merges with 128, and the new 256 merges with the free 256 at 256."),
            frame("-:1024*", "free D: back to 1024", "<b>Conclusion.</b> D merges with 768, then with 0. Each merge needed only one XOR to find the partner."),
        ];
    },
};
    }

    // ── Topic 48: Multi-Level Page Tables and the x86-64 Address Space ──
    {
{
    const walkNodes = {
        cr3: { x: 10, y: 60, w: 70, h: 40, label: "CR3" },
        pgd: { x: 115, y: 60, w: 70, h: 40, label: "PGD" },
        pud: { x: 220, y: 60, w: 70, h: 40, label: "PUD" },
        pmd: { x: 325, y: 60, w: 70, h: 40, label: "PMD" },
        pte: { x: 430, y: 60, w: 70, h: 40, label: "PTE" },
        ram: { x: 535, y: 60, w: 80, h: 40, label: "frame" },
    };
    const ids = Object.keys(walkNodes);
    const walkEdges = ids.slice(1).map((b, i) => ({ a: ids[i], b }));
    const idx = { pgd: "255", pud: "500", pmd: "145", pte: "330" };
    const walk = (upto, reads, extra = "") => {
        const n = {}, e = {}, sub = {};
        ids.forEach((id, i) => {
            if (i <= upto) { n[id] = i === upto ? "n-act" : "n-done"; if (idx[id]) sub[id] = "[" + idx[id] + "]"; }
            if (i > 0 && i <= upto) e[ids[i - 1] + ">" + id] = i === upto ? "e-act" : "e-done";
        });
        return scene(630, 150, walkNodes, walkEdges, { n, e, sub, caps: [[315, 28, "0x00007ffd1234abcd"], [315, 140, "memory reads so far: " + reads + extra]] });
    };
    VIZ["t48-walk-steps"] = {
        title: "The Hardware Walks Four Tables",
        legend: [["lg-act", "being read"], ["lg-done", "already read"]],
        build() {
            return [
                { stage: walk(-1, 0), note: "A load uses a virtual address, and the TLB does not know it." },
                { stage: walk(0, 0), note: "<code>CR3</code> holds the physical address of this process's top table." },
                { stage: walk(1, 1), note: "Bits 47-39 are <b>255</b>. Entry 255 of the PGD points to a PUD table." },
                { stage: walk(2, 2), note: "Bits 38-30 are <b>500</b>. Entry 500 of the PUD points to a PMD table." },
                { stage: walk(3, 3), note: "Bits 29-21 are <b>145</b>. Entry 145 of the PMD points to a PTE table." },
                { stage: walk(4, 4), note: "Bits 20-12 are <b>330</b>. Entry 330 is the PTE: it holds the frame number and the flags." },
                { stage: walk(5, 4, ", offset 0xbcd"), note: "The frame number is joined with offset <code>0xbcd</code>. The offset was never translated." },
                { stage: walk(5, 5, " (data included)"), note: "The data is read. The TLB now remembers page to frame." },
                { stage: walk(5, 5, "; next access: 1"), note: "<b>Conclusion.</b> A miss costs extra reads, one per level. A TLB hit skips them all." },
            ];
        },
    };
}

VIZ["t48-q-toy"] = {
    title: "Flat Table and Two Levels on the Toy Machine",
    legend: [["lg-act", "looked at"], ["lg-done", "translated"], ["lg-out", "fault"]],
    options: [{ value: "flat", label: "Flat table" }, { value: "two", label: "Two levels" }],
    build(option = "flat") {
        const two = option === "two";
        const leaf = ["5", "2", "-", "9"];
        const draw = (dirMark, rowMark, result, cls = "is-done") => {
            const rows = [];
            if (two) {
                rows.push(rowHTML("directory", cellsHTML(["table", "-", "-", "-"], dirMark, { 0: "0", 1: "1", 2: "2", 3: "3" })));
                rows.push(rowHTML("table 0", cellsHTML(leaf, rowMark, { 0: "0", 1: "1", 2: "2", 3: "3" })));
            } else {
                const all = leaf.concat(Array(12).fill("-"));
                [0, 8].forEach((from) => {
                    const tags = {}, marks = {};
                    for (let i = 0; i < 8; i++) { tags[i] = String(from + i); if (rowMark[from + i]) marks[i] = rowMark[from + i]; }
                    rows.push(rowHTML("pages " + from + "-" + (from + 7), cellsHTML(all.slice(from, from + 8), marks, tags)));
                });
            }
            rows.push(rowHTML("result", [{ t: result, c: cls }]));
            return stackHTML(...rows);
        };
        return [
            { stage: draw({}, {}, "waiting", ""), note: two ? "Directory of 4 entries plus one table of 4: <b>8 entries</b>." : "One table of <b>16 entries</b>, 13 of them empty." },
            { stage: draw({}, {}, "0x3A7C: page 3, offset 0xA7C", "is-act"), note: "Split <code>0x3A7C</code>: page 3, offset <code>0xA7C</code>." },
            { stage: draw(two ? { 0: "is-active" } : {}, two ? {} : { 3: "is-active" }, two ? "directory index 0" : "read entry 3", "is-act"), note: two ? "Page 3 is <code>0011</code> in binary. The top two bits, 0, pick the directory entry." : "Page 3 picks entry 3 directly." },
            { stage: draw(two ? { 0: "is-done" } : {}, { 3: "is-done" }, "0x9A7C"), note: two ? "The low two bits, 3, pick entry 3 of table 0: frame 9. Physical <code>0x9A7C</code>." : "Frame 9. Physical <code>0x9A7C</code>." },
            { stage: draw(two ? { 0: "is-active" } : {}, two ? {} : { 2: "is-active" }, "0x2010: page 2", "is-act"), note: "Now <code>0x2010</code>: page 2, offset <code>0x010</code>." },
            { stage: draw(two ? { 0: "is-done" } : {}, { 2: "is-out" }, "page fault", "is-out"), note: "<b>Conclusion.</b> Page 2 is not present: page fault. " + (two ? "Two levels give the same answers with half the entries and one more read." : "A flat table answers in one read but stores every row.") },
        ];
    },
};

VIZ["t48-q-split"] = {
    title: "Cutting 48 Bits Into Four Indexes",
    legend: [["lg-act", "current group"], ["lg-done", "done"]],
    build() {
        const bits = ["011111111", "111110100", "010010001", "101001010", "101111001101"];
        const names = ["PGD", "PUD", "PMD", "PTE", "offset"];
        const vals = ["255", "500", "145", "330", "0xbcd"];
        const draw = (cur) => {
            const state = (i) => (i < cur ? "is-done" : i === cur ? "is-act" : "");
            return stackHTML(...names.map((n, i) => rowHTML(n, [{ t: bits[i], c: state(i) }, { t: i <= cur ? "= " + vals[i] : "= ?", c: state(i) }])));
        };
        return [
            { stage: draw(-1), note: "The low 48 bits of <code>0x00007ffd1234abcd</code>, cut as 9+9+9+9+12." },
            { stage: draw(0), note: "First group: <code>011111111</code> = <b>255</b>. It skips 255 blocks of 512 GiB." },
            { stage: draw(1), note: "Second group: <b>500</b>, in steps of 1 GiB." },
            { stage: draw(2), note: "Third group: <b>145</b>, in steps of 2 MiB." },
            { stage: draw(3), note: "Fourth group: <b>330</b>, in steps of 4 KiB." },
            { stage: draw(4), note: "The last 12 bits are the offset, <code>0xbcd</code> = 3021." },
            { stage: draw(5), note: "<b>Conclusion.</b> Four table reads plus one data read: five reads when nothing is cached." },
        ];
    },
};

VIZ["t48-q-tables"] = {
    title: "Who Pays for the Page Tables",
    legend: [["lg-act", "building tables"], ["lg-done", "shared"], ["lg-out", "cost"]],
    options: [
        { value: "rss", label: "Add up RSS" },
        { value: "pte", label: "Count page tables" },
        { value: "fix", label: "Threads or huge pages" },
    ],
    build(option = "rss") {
        const draw = (workers, cells, total, cls) => stackHTML(
            rowHTML("RAM", [{ t: "1 GiB file, one copy", c: "is-done" }]),
            rowHTML("workers", workers.map((w, i) => ({ t: w, c: cells[i] || "" }))),
            rowHTML("total", [{ t: total, c: cls }]));
        const w = ["W1", "W2", "W3 ... W100"];
        if (option === "rss") {
            const g = ["W1 1 GiB", "W2 1 GiB", "W3 ... W100 1 GiB each"];
            return [
                { stage: draw(w, [], "not counted yet", ""), note: "100 workers map the same 1 GiB file." },
                { stage: draw([g[0], w[1], w[2]], ["is-act"], "1 GiB", "is-act"), note: "Worker 1 reads it all, so its RSS shows 1 GiB." },
                { stage: draw([g[0], g[1], w[2]], ["is-act", "is-act"], "2 GiB?", "is-act"), note: "Worker 2 shows 1 GiB too, though these are the same frames." },
                { stage: draw(g, ["is-act", "is-act", "is-act"], "100 GiB?", "is-out"), note: "The sum is 100 GiB." },
                { stage: draw(g, ["is-out", "is-out", "is-out"], "impossible: RAM is 16 GiB", "is-out"), note: "A 16 GiB machine cannot hold that. Shared pages were counted 100 times." },
                { stage: draw(w, [], "page tables are missing from RSS", "is-out"), note: "<b>Conclusion.</b> RSS counts shared data many times and page tables not at all." },
            ];
        }
        if (option === "pte") {
            const t = ["W1 2 MiB tables", "W2 2 MiB tables", "W3 ... W100 2 MiB each"];
            return [
                { stage: draw(w, [], "0 MiB of tables", ""), note: "The data is in RAM once. Each process has its own page tables." },
                { stage: draw([t[0], w[1], w[2]], ["is-act"], "about 2 MiB", "is-act"), note: "Worker 1: 512 PTE tables of 4 KiB, plus a few upper tables, about 2,060 KiB." },
                { stage: draw([t[0], t[1], w[2]], ["is-act", "is-act"], "about 4 MiB", "is-act"), note: "Worker 2 builds the same tables again." },
                { stage: draw(t, ["is-act", "is-act", "is-act"], "about 201 MiB", "is-out"), note: "100 workers: about <b>201 MiB</b> of tables." },
                { stage: draw(t, ["is-out", "is-out", "is-out"], "PageTables in /proc/meminfo", "is-out"), note: "It appears in <code>PageTables</code>, and per process in <code>VmPTE</code>." },
                { stage: draw(t, ["is-out", "is-out", "is-out"], "about 201 MiB beside 1 GiB of data", "is-out"), note: "<b>Conclusion.</b> Many processes over one large region multiply the tables." },
            ];
        }
        const h = ["W1 12 KiB", "W2 12 KiB", "W3 ... W100 12 KiB each"];
        return [
            { stage: draw(w, [], "about 201 MiB today", "is-out"), note: "Two ways to stop paying 100 times." },
            { stage: draw(["thread 1", "thread 2", "threads 3 ... 100"], ["is-done", "is-done", "is-done"], "one set of tables", "is-done"), note: "Threads share one address space, so one set of tables." },
            { stage: draw(["thread 1", "thread 2", "threads 3 ... 100"], ["is-done", "is-done", "is-done"], "about 2 MiB", "is-done"), note: "The total falls to about 2 MiB." },
            { stage: draw([h[0], w[1], w[2]], ["is-act"], "12 KiB so far", "is-act"), note: "Or keep processes and use 2 MiB pages: about 3 tables each." },
            { stage: draw(h, ["is-done", "is-done", "is-done"], "about 1.2 MiB", "is-done"), note: "100 workers then need about 1.2 MiB." },
            { stage: draw(h, ["is-done", "is-done", "is-done"], "from about 201 MiB to 1.2 MiB", "is-done"), note: "<b>Conclusion.</b> Share the tables with threads, or need fewer of them with huge pages." },
        ];
    },
};
    }

    // ── Topic 49: The TLB, PCID and Huge Pages ──
    {
const t49table = (rows, marks = {}) => dataGridHTML([["CPU", "ASID", "page", "frame"], ...rows], Object.assign({ "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" }, marks));
const t49row = (i, cls) => ({ [`${i},0`]: cls, [`${i},1`]: cls, [`${i},2`]: cls, [`${i},3`]: cls });

VIZ["t49-life"] = {
    title: "The Life of One Translation",
    legend: [["lg-act", "working"], ["lg-done", "hit or done"], ["lg-out", "stale or removed"]],
    build() {
        const e = ["-", "-", "-", "-"];
        const a = ["0", "1", "0x12", "5"], t = ["0", "2", "0x12", "9"], b = ["1", "1", "0x12", "5"];
        const f = (rows, marks, status, note) => ({ stage: stackHTML(rowHTML("now", [status]), t49table(rows, marks)), note });
        return [
            f([e, e, e], {}, "TLBs are empty", "<code>boxoffice</code> runs on CPU 0 with ASID 1. Its page <code>0x12</code> is in frame 5 (example numbers)."),
            f([e, e, e], {}, { t: "CPU 0: miss on 0x12", c: "is-act" }, "The first read of page <code>0x12</code> finds nothing: a <b>miss</b>."),
            f([e, e, e], {}, { t: "walk: 4 table reads", c: "is-act" }, "The hardware walks the four levels and finds frame 5."),
            f([a, e, e], t49row(1, "is-act"), "entry filled", "The answer is stored with the tag of <code>boxoffice</code>."),
            f([a, e, e], t49row(1, "is-done"), { t: "CPU 0: hit", c: "is-done" }, "The next read of the same page is a <b>hit</b>. No walk."),
            f([a, t, e], t49row(2, "is-act"), "CPU 0 switches to ticketd", "<code>ticketd</code> gets ASID 2. Its page <code>0x12</code> is frame 9. Both entries stay: no flush."),
            f([a, t, e], t49row(1, "is-done"), { t: "back to boxoffice: hit", c: "is-done" }, "The tag 1 entry is still there, so <code>boxoffice</code> hits at once."),
            f([a, t, b], t49row(3, "is-act"), "a boxoffice thread runs on CPU 1", "CPU 1 has its own TLB. After one miss it holds the same translation."),
            f([a, t, b], { ...t49row(1, "is-out"), ...t49row(3, "is-out") }, { t: "CPU 0 unmaps page 0x12", c: "is-act" }, "The page table changes. Both cached copies are now <b>stale</b>."),
            f([e, t, b], t49row(3, "is-out"), { t: "IPI to CPU 1", c: "is-act" }, "CPU 0 flushes its own entry and interrupts CPU 1."),
            f([e, t, e], {}, { t: "CPU 1 flushed, acknowledged", c: "is-done" }, "This was a <b>shootdown</b>. Now the frame may be reused."),
            f([e, t, e], t49row(2, "is-done"), "ticketd untouched", "<b>Conclusion.</b> Tags keep entries across switches. Changes to a page table still have to be chased on every CPU that may hold them."),
        ];
    },
};

VIZ["t49-q-switch"] = {
    title: "Three Time Slices, With and Without Tags",
    legend: [["lg-act", "running"], ["lg-done", "hit"], ["lg-out", "miss"]],
    options: [{ value: "flush", label: "Flush on switch" }, { value: "tag", label: "Tagged entries" }],
    build(option = "flush") {
        const tagged = option === "tag";
        const names = ["boxoffice", "ticketd", "boxoffice"];
        const frames = [];
        let tlb = [], misses = 0;
        const push = (running, status, note) => {
            const slots = Array.from({ length: 8 }, (_, i) => tlb[i] || "-");
            frames.push({ stage: stackHTML(rowHTML("running", [running]), rowHTML("TLB", cellsHTML(slots)), rowHTML("result", [status]), rowHTML("misses", [String(misses)])), note });
        };
        push("nobody", "start", tagged ? "Each entry carries an owner: <code>B</code> or <code>T</code>." : "Entries carry no owner.");
        names.forEach((name, i) => {
            const k = name[0].toUpperCase();
            if (!tagged && i > 0) tlb = [];
            push({ t: name, c: "is-act" }, "switch", !tagged && i > 0 ? `Switch to <code>${name}</code>: the TLB is <b>wiped</b>.` : `Slice ${i + 1}: <code>${name}</code> starts.`);
            for (const half of [[0, 1], [2, 3]]) {
                let missed = 0;
                for (const p of half) {
                    const key = `${k}${p}`;
                    if (!tlb.includes(key)) { tlb.push(key); missed++; }
                }
                misses += missed;
                push({ t: name, c: "is-act" }, missed ? { t: `pages ${half[0]},${half[1]}: ${missed} misses`, c: "is-out" } : { t: `pages ${half[0]},${half[1]}: hits`, c: "is-done" }, missed ? "A walk fills each missing entry." : "The entries from slice 1 are still here.");
            }
        });
        push("done", { t: `${misses} misses`, c: "is-done" }, `<b>Conclusion.</b> ${tagged ? "With tags the third slice is free: 8 misses." : "Without tags every slice starts cold: 12 misses."}`);
        return frames;
    },
};

VIZ["t49-q-pool"] = {
    title: "4 GiB of Cache for 100 Processes",
    legend: [["lg-act", "working"], ["lg-done", "good"], ["lg-out", "problem"]],
    options: [{ value: "thp", label: "THP set to always" }, { value: "pool", label: "Reserved pool" }],
    build(option = "thp") {
        const pool = option === "pool";
        const f = (chips, note) => ({ stage: stackHTML(...chips.map(([l, t, c]) => rowHTML(l, [{ t, c }]))), note });
        if (pool) return [
            f([["cache", "4 GiB", ""], ["pool", "0 pages", ""]], "Nothing is reserved yet."),
            f([["cache", "4 GiB", ""], ["pool", "2,100 pages reserved", "is-act"]], "The administrator sets 2,100 pages of 2 MiB aside."),
            f([["cache", "asks for MAP_HUGETLB", "is-act"], ["pool", "2,100 free", ""]], "The server asks for its shared memory from the pool."),
            f([["cache", "2,048 huge pages", "is-done"], ["pool", "52 free", ""]], "4 GiB / 2 MiB = 2,048 pages."),
            f([["per process", "16 KiB of entries", "is-done"], ["100 processes", "about 1.6 MiB", "is-done"]], "Each process needs 2,048 entries of 8 bytes."),
            f([["boxoffice", "unchanged", "is-done"], ["ticketd", "unchanged", "is-done"]], "<b>Conclusion.</b> The pool is guaranteed and affects only the programs that ask for it."),
        ];
        return [
            f([["cache", "4 GiB", ""], ["mode", "madvise", ""]], "The machine starts in <code>madvise</code> mode."),
            f([["cache", "4 GiB", ""], ["mode", "always", "is-act"]], "The switch changes for <b>every</b> program."),
            f([["cache", "shared memory", "is-act"], ["mode", "always", ""]], "The database cache is shared memory, which has its own <code>shmem_enabled</code> switch (here <code>never</code>)."),
            f([["per process", "8 MiB of entries", "is-out"], ["100 processes", "up to 800 MiB", "is-out"]], "The cache stays on 4 KiB pages: 1,048,576 entries of 8 bytes per process."),
            f([["boxoffice", "now gets 2 MiB pages", "is-out"], ["ticketd", "now gets 2 MiB pages", "is-out"]], "Other programs are changed instead, with possible bloat and stalls."),
            f([["result", "cost moved, problem stays", "is-out"]], "<b>Conclusion.</b> <code>always</code> does not do the job that the reserved pool does."),
        ];
    },
};
    }

    // ── Topic 50: Page Faults, Demand Paging and Copy-on-Write in Depth ──
    {
const lineStage = (nodes, edges, st, w = 640, h = 250) => scene(w, h, nodes, edges, st);

VIZ["t50-fault-path"] = {
    title: "One Write to an Untouched Page",
    legend: [["lg-act", "working now"], ["lg-done", "done"]],
    build() {
        const nodes = {
            cpu: { x: 20, y: 40, w: 130, h: 40, label: "CPU: write" },
            exc: { x: 250, y: 40, w: 140, h: 40, label: "exception" },
            vma: { x: 480, y: 40, w: 140, h: 40, label: "find VMA" },
            perm: { x: 480, y: 160, w: 140, h: 40, label: "check rights" },
            frame: { x: 250, y: 160, w: 140, h: 40, label: "zeroed frame" },
            pte: { x: 20, y: 160, w: 130, h: 40, label: "set entry" },
        };
        const edges = [{ a: "cpu", b: "exc" }, { a: "exc", b: "vma" }, { a: "vma", b: "perm" }, { a: "perm", b: "frame" }, { a: "frame", b: "pte" }, { a: "pte", b: "cpu" }];
        const order = ["cpu", "exc", "vma", "perm", "frame", "pte"];
        const at = (i, sub = {}, caps = []) => {
            const n = {}, e = {};
            order.forEach((id, k) => { n[id] = k < i ? "n-done" : k === i ? "n-act" : "n-idle"; });
            order.forEach((id, k) => { const next = order[(k + 1) % 6]; e[id + ">" + next] = k + 1 === i ? "e-act" : k < i ? "e-done" : "e-idle"; });
            return lineStage(nodes, edges, { n, e, sub, caps: [[320, 20, "address in a read-write VMA, no entry yet"], ...caps] });
        };
        return [
            { stage: at(-1), note: "<code>boxoffice</code> has mapped a region. Its page table has <b>no entry</b> for this page." },
            { stage: at(0), note: "An instruction writes to the address. The CPU walks the page table and finds nothing." },
            { stage: at(1, { exc: "CR2 = address" }), note: "The CPU raises a page fault. The address goes to <code>CR2</code>; the error code says: write, user mode, page not present." },
            { stage: at(2, {}, [[320, 135, "VMA found"]]), note: "The kernel looks up the VMA that covers the address, using the per-VMA lock when it can." },
            { stage: at(3, { perm: "write allowed" }), note: "The VMA allows writing, so this is a fault to repair, not a signal." },
            { stage: at(4, { frame: "all zeroes" }), note: "First touch by a write: the kernel takes a free frame and fills it with zeroes. No disk is involved, so it is a <b>minor</b> fault." },
            { stage: at(5, { pte: "present, writable" }), note: "The page-table entry now points at the frame and is writable." },
            { stage: at(6, {}, [[320, 135, "same instruction runs again"], [320, 232, "minor fault count +1"]]), note: "The kernel returns and the CPU runs <b>the same instruction</b> again. It succeeds." },
            { stage: lineStage(nodes, edges, { n: { cpu: "n-done", pte: "n-done", frame: "n-done" }, e: {}, sub: {}, caps: [[320, 20, "the second write to this page"], [320, 135, "next write: no fault"]] }), note: "<b>Conclusion.</b> The fault happened once, on first touch. Later accesses go straight to the frame." },
        ];
    },
};

VIZ["t50-q-snapshot"] = {
    title: "Fork, Then the Parent Writes",
    legend: [["lg-act", "written now"], ["lg-done", "private copy"], ["lg-cmp", "shared"]],
    build() {
        const pages = ["p0", "p1", "p2", "p3", "p4", "p5"];
        const frame = (parent, child, extra, note) => {
            const row = (vals) => cellsHTML(vals.map(v => v[0]), Object.fromEntries(vals.map((v, i) => [i, v[1]])));
            return { stage: stackHTML(rowHTML("parent", row(parent)), rowHTML("child", child ? row(child) : ["not yet"]), rowHTML("extra memory", [extra])), note };
        };
        const own = pages.map(p => [p, "is-done"]);
        const sh = pages.map(p => [p, "is-cmp"]);
        const after = (w) => sh.map((v, i) => w.includes(i) ? [v[0] + "'", "is-done"] : v);
        const act = (base, i) => base.map((v, k) => k === i ? [v[0], "is-active"] : v);
        return [
            frame(own, null, "0 KiB", "Six pages stand for the 46,080 pages of the 180 MiB process."),
            frame(sh, sh, "0 KiB", "<code>fork()</code>: the child gets a page table with the same frames. All entries become read-only."),
            frame(act(sh, 1), sh, "0 KiB", "The parent writes page 1. The entry is read-only, so the CPU faults."),
            frame(after([1]), sh, "4 KiB", "The kernel copies that one page. The parent gets the writable copy; the child keeps the old frame."),
            frame(act(after([1]), 1), sh, "4 KiB", "The parent writes page 1 again. It already owns the copy, so there is <b>no fault</b>."),
            frame(act(after([1]), 4), sh, "4 KiB", "The parent writes page 4: a second fault."),
            frame(after([1, 4]), sh, "8 KiB", "A second copy. Pages that nobody writes stay shared."),
            frame(after([1, 4]), sh, "18 MiB at full size", "At full size, 10% of 46,080 pages is 4,608 pages, so 4,608 × 4 KiB = 18 MiB."),
            frame(after([1, 4]), sh, "18 MiB, not 180 MiB", "<b>Conclusion.</b> Extra memory follows the pages written while the child lives, not the size of the process."),
        ];
    },
};

VIZ["t50-q-six-touches"] = {
    title: "Judge Each Touch in Turn",
    legend: [["lg-act", "judged now"], ["lg-done", "repaired"], ["lg-out", "signal"]],
    build() {
        const rows = [
            ["1. read heap", "VMA allows read, nothing attached", "minor: zero page", "is-done"],
            ["2. write heap", "VMA allows write, zero page attached", "minor: new frame", "is-done"],
            ["3. write code", "VMA is read-only", "SEGV_ACCERR", "is-out"],
            ["4. read 0", "no VMA covers it", "SEGV_MAPERR", "is-out"],
            ["5. read file p0", "page not cached", "major: disk read", "is-done"],
            ["6. read file p1", "wholly past end of file", "SIGBUS", "is-out"],
        ];
        const table = (shown, active) => dataGridHTML(
            [["touch", "what the kernel sees", "outcome"], ...rows.map((r, i) => [r[0], i < shown || i === active ? r[1] : "?", i < shown ? r[2] : "?"])],
            Object.assign({ "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" },
                active >= 0 ? { [(active + 1) + ",0"]: "is-act" } : {},
                Object.fromEntries(rows.slice(0, shown).map((r, i) => [(i + 1) + ",2", r[3]]))));
        const out = [{ stage: table(0, -1), note: "Two questions for each touch: does a VMA allow it, and what is attached now?" }];
        const notes = [
            "Reading untouched anonymous memory maps the shared zero page.",
            "The zero page is read-only, so the first write faults again and gets a private frame.",
            "The area exists but forbids writing.",
            "Nothing is mapped at address 0.",
            "Allowed, but the data is only on disk, so the thread sleeps.",
            "The address is inside the mapping, but the file has no data for that page.",
        ];
        rows.forEach((r, i) => {
            out.push({ stage: table(i, i), note: "Judge <b>" + r[0] + "</b>: " + r[1] + "." });
            out.push({ stage: table(i + 1, -1), note: notes[i] });
        });
        out.push({ stage: stackHTML(table(6, -1), chipsHTML(["2 minor", "1 major", "3 signals"])), note: "<b>Conclusion.</b> Permission decides between fault and signal. What is attached decides the kind of fault." });
        return out;
    },
};

VIZ["t50-q-prefault"] = {
    title: "When Are the Faults Paid?",
    legend: [["lg-act", "faulting"], ["lg-done", "resident"], ["lg-idle", "not attached"]],
    options: [{ value: "lazy", label: "Leave it lazy" }, { value: "populate", label: "Populate at start-up" }, { value: "lock", label: "Lock the range" }],
    build(option = "lazy") {
        const n = 6;
        const pages = (map) => cellsHTML(Array.from({ length: n }, (_, i) => "p" + i), map);
        const fill = (k, cls) => Object.fromEntries(Array.from({ length: k }, (_, i) => [i, cls]));
        const f = (map, when, faultsAt, note) => ({ stage: stackHTML(rowHTML("time", [when]), rowHTML("seat data", pages(map)), rowHTML("faults during requests", [faultsAt])), note });
        if (option === "lazy") {
            const out = [f({}, "17:55", "0", "The service maps the data. Nothing is attached yet. These six cells stand for all the pages.")];
            out.push(f({}, "17:59", "0", "Start-up took almost no time. The pages are still missing."));
            for (let i = 1; i <= n / 2; i++) {
                out.push(f(Object.assign(fill(i - 1, "is-done"), { [i - 1]: "is-active" }), "18:00", { t: String(i), c: "is-out" }, "A visitor asks for a row on page " + (i - 1) + ". The single thread faults while everyone waits."));
            }
            out.push(f(fill(3, "is-done"), "18:01", { t: "grows", c: "is-out" }, "Every new page costs a visitor a fault, possibly a disk read."));
            out.push(f(fill(3, "is-done"), "18:01", { t: "on live traffic", c: "is-out" }, "<b>Conclusion.</b> Lazy attaching saves start-up time and charges it to the busiest minute."));
            return out;
        }
        const lock = option === "lock";
        const call = lock ? "mlock()" : "MADV_POPULATE_READ";
        const done = fill(n, "is-done");
        return [
            f({}, "17:55", "0", "The service maps the data. Nothing is attached yet."),
            f(fill(2, "is-active"), "17:55", "0", "It calls <code>" + call + "</code>. The kernel starts attaching pages."),
            f(Object.assign(fill(2, "is-done"), { 2: "is-active", 3: "is-active" }), "17:55", "0", "Reads from disk happen now, with no visitor waiting."),
            f(done, "17:56", "0", "All pages are attached. Only now does the service say it is ready."),
            f(done, "18:00", { t: "0", c: "is-done" }, "The rush arrives and finds every page in place."),
            f(done, "18:01", { t: "0", c: "is-done" }, lock ? "Even if memory gets tight, locked pages stay in RAM." : "If memory gets tight later, the kernel may still take pages back."),
            f(done, "18:01", { t: "none expected", c: "is-done" }, "<b>Conclusion.</b> " + (lock ? "Locking guarantees residence, at the price of RAM nothing else can use and a limit to raise." : "Populating moves the cost to start-up without promising that pages stay forever.")),
        ];
    },
};
    }

    // ── Topic 51: mmap, Shared Mappings and Process Memory Maps ──
    {
VIZ["t51-life"] = {
    title: "The Life of One Mapping: 4 Pages of Anonymous Memory",
    legend: [["lg-act", "changing now"], ["lg-done", "in RAM"], ["lg-out", "not allowed"]],
    build() {
        const frame = (call, vmas, pages, marks, note) => ({
            stage: stackHTML(
                rowHTML("call", [{ t: call, c: "is-act" }]),
                rowHTML("VMAs", vmas.length ? vmas : [{ t: "none", c: "is-ghost" }]),
                rowHTML("pages 0 to 3", cellsHTML(pages, marks))
            ),
            note,
        });
        const none = ["–", "–", "–", "–"];
        const one = ["pages 0-3 rw"];
        const three = ["page 0 rw", "page 1 r--", "pages 2-3 rw"];
        return [
            frame("(before)", [], none, {}, "Nothing is mapped. Touching these addresses would give <code>SIGSEGV</code>. (The steps assume one 4 KiB page per fault.)"),
            frame("mmap 16 KiB", one, none, {}, "<code>mmap</code> writes down one VMA. No page of RAM yet."),
            frame("read page 0", one, ["zero", "–", "–", "–"], { 0: "is-active" }, "The first read faults. The kernel maps the shared page of zeros."),
            frame("write page 0", one, ["A", "–", "–", "–"], { 0: "is-active" }, "The first write faults again. Now page 0 gets its own frame."),
            frame("write page 1", one, ["A", "B", "–", "–"], { 0: "is-done", 1: "is-active" }, "Page 1 gets a frame. Pages 2 and 3 still cost no data frame."),
            frame("mprotect page 1", three, ["A", "B", "–", "–"], { 0: "is-done", 1: "is-active" }, "Page 1 becomes read-only. One VMA splits into <b>three</b>. A write there now faults."),
            frame("MADV_DONTNEED page 0", three, ["–", "B", "–", "–"], { 0: "is-active", 1: "is-done" }, "The frame of page 0 is freed. The VMA stays."),
            frame("read page 0", three, ["zero", "B", "–", "–"], { 0: "is-active", 1: "is-done" }, "The next read gives zero. The letter <code>A</code> is gone."),
            frame("munmap pages 2-3", ["page 0 rw", "page 1 r--"], ["zero", "B", "✕", "✕"], { 1: "is-done", 2: "is-out", 3: "is-out" }, "<code>munmap</code> removes the range. Two VMAs remain."),
            frame("read page 2", ["page 0 rw", "page 1 r--"], ["zero", "B", "✕", "✕"], { 2: "is-out" }, "No VMA covers page 2, so the read raises <code>SIGSEGV</code> (<code>SEGV_MAPERR</code>)."),
            frame("(rule)", ["page 0 rw", "page 1 r--"], ["zero", "B", "✕", "✕"], { 1: "is-done" }, "<b>Conclusion.</b> The VMA list says what is allowed. Page faults supply the pages, and advice can take them back."),
        ];
    },
};

VIZ["t51-q-f7"] = {
    title: "Where Does Mira's X Go?",
    legend: [["lg-act", "writing"], ["lg-done", "sold"], ["lg-out", "wrong"]],
    options: [{ value: "private", label: "MAP_PRIVATE" }, { value: "shared", label: "MAP_SHARED" }],
    build(option = "private") {
        const shared = option === "shared";
        const frame = (view, cache, disk, note) => ({
            stage: stackHTML(
                rowHTML("tool sees", [view]),
                rowHTML("page cache (file)", [cache]),
                rowHTML("disk", [disk])
            ),
            note,
        });
        const free = { t: "F7 = .", c: "is-ghost" };
        const x = { t: "F7 = X", c: "is-done" };
        const act = { t: "F7 = X", c: "is-act" };
        const bad = { t: "F7 = .", c: "is-out" };
        const base = [
            frame("not mapped", free, free, "F7 is free in the file, byte 66 of <code>screen1.map</code>."),
            frame(free, free, free, "The tool maps the file. The mapping points at the page cache page."),
        ];
        return base.concat(shared ? [
            frame(act, act, free, "The write goes straight into the page cache page."),
            frame(x, x, free, "Dev's <code>read()</code> uses the same page and sees <code>X</code>. The disk is still old."),
            frame(x, x, act, "<code>msync(MS_SYNC)</code> writes the page to disk and waits."),
            frame(x, x, x, "<b>Conclusion.</b> A shared mapping changes the file itself. <code>msync</code> makes it durable."),
        ] : [
            frame(act, free, free, "The write faults. The kernel copies the page for this process only."),
            frame(x, bad, free, "Dev's <code>read()</code> uses the file's page and finds F7 free."),
            frame(x, free, free, "<code>msync</code> returns 0, but the private copy is not part of the file."),
            frame({ t: "gone", c: "is-out" }, bad, bad, "<b>Conclusion.</b> When the tool exits, its copy is thrown away. The sale never reached the file."),
        ]);
    },
};

VIZ["t51-q-limit"] = {
    title: "VMA Count While Guarded Buffers Are Created",
    legend: [["lg-act", "new"], ["lg-done", "working"], ["lg-out", "failed"]],
    options: [{ value: "mprotect", label: "mprotect guard" }, { value: "guard", label: "Guard region" }],
    build(option = "mprotect") {
        const lazy = option === "guard";
        const steps = [0, 1, 2, 3, 10000, 20000, 30000, lazy ? 40000 : 32750];
        const frames = steps.map((n, i) => {
            const vmas = lazy ? 1 : Math.max(1, 2 * n);
            const full = !lazy && n === 32750;
            const notes = [
                "One large area is mapped. It is one VMA (the rest of the program's areas are not counted here).",
                lazy ? "The guard is a mark on page 1. The area stays one VMA." : "Page 1 becomes <code>PROT_NONE</code>. The area splits.",
                "A second buffer and its guard.",
                "A third buffer and its guard.",
                "10,000 buffers.",
                "20,000 buffers.",
                "30,000 buffers.",
                lazy ? "<b>Conclusion.</b> All 40,000 buffers are guarded and the area is still one VMA." : "<b>Conclusion.</b> At about 32,750 buffers, these areas plus the program's own reach 65530, and <code>mprotect</code> returns <code>ENOMEM</code>.",
            ];
            return {
                stage: stackHTML(
                    rowHTML("buffers", [{ t: String(n), c: "is-act" }]),
                    rowHTML("VMAs (about)", [{ t: String(vmas), c: full ? "is-out" : "is-done" }]),
                    rowHTML("limit", [{ t: "65530", c: "is-ghost" }]),
                    rowHTML("first pages", cellsHTML(
                        [0, 1, 2, 3, 4, 5].map((p) => (p % 2 === 0 ? "buf" : p < 2 * n ? (lazy ? "guard" : "none") : "rw")),
                        n === 0 ? {} : { 1: "is-out", ...(n > 1 ? { 3: "is-out" } : {}), ...(n > 2 ? { 5: "is-out" } : {}) }
                    ))
                ),
                note: notes[i],
            };
        });
        return frames;
    },
};

VIZ["t51-q-trunc"] = {
    title: "The Log Is Emptied While nightly Reads It",
    legend: [["lg-act", "reading"], ["lg-done", "read"], ["lg-out", "gone"]],
    options: [{ value: "mmap", label: "Mapped file" }, { value: "read", label: "read() loop" }],
    build(option = "mmap") {
        const map = option === "mmap";
        const frame = (file, marks, job, cls, note) => ({
            stage: stackHTML(
                rowHTML(map ? "mapped window" : "file, in 4 chunks", cellsHTML(["1", "2", "3", "4"], marks)),
                rowHTML("file on disk", [file]),
                rowHTML("nightly", [{ t: job, c: cls }])
            ),
            note,
        });
        const full = "4 parts", cut = { t: "0 bytes", c: "is-out" };
        const gone = { 0: "is-done", 1: "is-done", 2: "is-out", 3: "is-out" };
        const common = [
            frame(full, {}, "starting", "is-act", "The log has four parts. " + (map ? "The whole file is mapped." : "The job has one small buffer.")),
            frame(full, { 0: "is-active" }, "part 1", "is-act", "The job reads part 1."),
            frame(full, { 0: "is-done", 1: "is-active" }, "part 2", "is-act", "Then part 2."),
            frame(cut, gone, "part 2 done", "is-act", "The cleanup job truncates the file to 0 bytes."),
        ];
        return common.concat(map ? [
            frame(cut, { ...gone, 2: "is-active" }, "loads part 3", "is-act", "The window is still there, so the job loads from part 3."),
            frame(cut, gone, "SIGBUS", "is-out", "No file page is behind that address. The kernel sends <code>SIGBUS</code>."),
            frame(cut, gone, "dead", "is-out", "<b>Conclusion.</b> A truncated file turns an ordinary memory load into a crash."),
        ] : [
            frame(cut, { ...gone, 2: "is-active" }, "read()", "is-act", "The job asks for the next chunk."),
            frame(cut, gone, "returns 0", "is-cmp", "<code>read()</code> returns 0: end of file. No signal."),
            frame(cut, gone, "fails cleanly", "is-done", "<b>Conclusion.</b> Half the expected bytes were read, so the job reports the failure and retries."),
        ]);
    },
};
    }

    // ── Topic 52: Page Replacement Algorithms ──
    {
const refsT52 = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
const stripT52 = (items, at) => {
    const marks = {};
    items.forEach((_, i) => { if (i < at) marks[i] = "is-dim"; if (i === at) marks[i] = "is-active"; });
    return cellsHTML(items, marks);
};

VIZ["t52-clock"] = {
    title: "Clock Replacement with 3 Frames",
    legend: [["lg-act", "current reference"], ["lg-done", "hit"], ["lg-out", "fault"]],
    build() {
        const frames = [null, null, null];
        let hand = 0, faults = 0;
        const draw = (at, pill) => stackHTML(
            rowHTML("references", stripT52(refsT52, at)),
            rowHTML("frames", frames.map((f, i) => ({ t: (i === hand ? "hand: " : "") + (f ? "page " + f.p + " R=" + f.r : "empty"), c: i === hand ? "is-cmp" : "" }))),
            rowHTML("faults", [{ t: String(faults), c: "" }, pill])
        );
        const out = [{ stage: draw(-1, { t: "start", c: "" }), note: "Three empty frames. The hand points at the first. A newly loaded page gets <code>R = 1</code>." }];
        refsT52.forEach((p, t) => {
            const found = frames.find((f) => f && f.p === p);
            let text;
            if (found) {
                found.r = 1;
                text = "Page " + p + " is in RAM. The hardware sets its bit; the hand does not move.";
            } else {
                faults++;
                const empty = frames.indexOf(null);
                if (empty >= 0) {
                    frames[empty] = { p, r: 1 };
                    hand = (empty + 1) % 3;
                    text = "Page " + p + " faults and takes a free frame.";
                } else {
                    const cleared = [];
                    while (frames[hand].r) { frames[hand].r = 0; cleared.push(frames[hand].p); hand = (hand + 1) % 3; }
                    const victim = frames[hand].p;
                    frames[hand] = { p, r: 1 };
                    hand = (hand + 1) % 3;
                    text = "Page " + p + " faults. " + (cleared.length ? "The hand clears the bit of " + (cleared.length > 1 ? "pages " : "page ") + cleared.join(", ") + ", then " : "The hand ") + "finds <code>R = 0</code> on page " + victim + " and replaces it.";
                }
            }
            out.push({ stage: draw(t, found ? { t: "hit", c: "is-done" } : { t: "fault", c: "is-out" }), note: text });
        });
        out.push({ stage: draw(12, { t: "done", c: "is-done" }), note: "<b>Conclusion.</b> Clock faults 9 times here, using one bit per page and no work on hits." });
        return out;
    },
};

VIZ["t52-q-belady"] = {
    title: "3 Frames Against 4 Frames",
    legend: [["lg-done", "hit"], ["lg-out", "fault"]],
    options: [{ value: "fifo", label: "FIFO" }, { value: "lru", label: "LRU" }],
    build(option = "fifo") {
        const sets = [{ n: 3, list: [], f: 0 }, { n: 4, list: [], f: 0 }];
        const draw = (at, hits) => stackHTML(
            rowHTML("references", stripT52(refsT52, at)),
            ...sets.map((s, i) => rowHTML(s.n + " frames", [...s.list.map((p) => ({ t: String(p), c: "" })), { t: s.f + " faults", c: hits[i] === null ? "" : hits[i] ? "is-done" : "is-out" }]))
        );
        const order = option === "fifo" ? "oldest load first" : "least recently used first";
        const out = [{ stage: draw(-1, [null, null]), note: "Both memories start empty. Each row is listed " + order + "." }];
        refsT52.forEach((p, t) => {
            const hits = sets.map((s) => {
                const hit = s.list.includes(p);
                if (hit && option === "lru") s.list.splice(s.list.indexOf(p), 1);
                if (!hit) { s.f++; if (s.list.length === s.n) s.list.shift(); }
                if (!hit || option === "lru") s.list.push(p);
                return hit;
            });
            out.push({ stage: draw(t, hits), note: "Reference " + (t + 1) + ", page " + p + ": 3 frames <b>" + (hits[0] ? "hit" : "fault") + "</b>, 4 frames <b>" + (hits[1] ? "hit" : "fault") + "</b>." });
        });
        out.push({ stage: draw(12, [null, null]), note: option === "fifo" ? "<b>Conclusion.</b> FIFO: 9 faults with 3 frames, 10 with 4. This is Belady's anomaly." : "<b>Conclusion.</b> LRU: 10 faults with 3 frames, 8 with 4. More frames cannot hurt a stack algorithm." });
        return out;
    },
};

VIZ["t52-q-scan"] = {
    title: "A One-Off Scan Meets Two Hot Pages",
    legend: [["lg-done", "hit"], ["lg-out", "fault"]],
    options: [{ value: "one", label: "One LRU List" }, { value: "two", label: "Two Lists: Inactive and Active" }],
    build(option = "one") {
        const refs = "H1 H2 H1 H2 S1 S2 S3 S4 S5 S6 H1 H2".split(" ");
        const two = option === "two";
        const inactive = [], active = [];
        let faults = 0;
        const chips = (list) => (list.length ? list.map((p) => ({ t: p, c: p[0] === "H" ? "is-cmp" : "" })) : [{ t: "empty", c: "is-ghost" }]);
        const draw = (at, pill) => stackHTML(
            rowHTML("references", stripT52(refs, at)),
            ...(two ? [rowHTML("active (2)", chips(active)), rowHTML("inactive (2)", chips(inactive))] : [rowHTML("LRU list (4)", chips(inactive))]),
            rowHTML("faults", [{ t: String(faults), c: "" }, pill])
        );
        const out = [{ stage: draw(-1, { t: "start", c: "" }), note: two ? "Two short lists. A new page enters the inactive one." : "One list of 4 frames, least recently used on the left." }];
        refs.forEach((p, t) => {
            let hit = true, text = p + " is found.";
            const i = inactive.indexOf(p);
            if (two && active.includes(p)) {
                text = p + " is in the active list: a hit, and the scan could not touch it.";
            } else if (i >= 0) {
                inactive.splice(i, 1);
                (two ? active : inactive).push(p);
                text = two ? "Second use of " + p + ": promoted to the active list." : p + " is a hit and moves to the recent end.";
            } else {
                hit = false;
                faults++;
                const size = two ? 2 : 4;
                const victim = inactive.length === size ? inactive.shift() : null;
                inactive.push(p);
                text = p + " faults" + (victim ? " and evicts " + victim + "." : " and takes a free frame.");
            }
            out.push({ stage: draw(t, hit ? { t: "hit", c: "is-done" } : { t: "fault", c: "is-out" }), note: text });
        });
        out.push({ stage: draw(refs.length, { t: "done", c: "is-done" }), note: two ? "<b>Conclusion.</b> 8 faults: the hot pages stayed because they had been used twice." : "<b>Conclusion.</b> 10 faults: pages read once pushed out pages that were in constant use." });
        return out;
    },
};

VIZ["t52-q-dirty"] = {
    title: "Victim Choice with Dirty Pages",
    legend: [["lg-done", "hit"], ["lg-out", "fault"]],
    options: [{ value: "plain", label: "Plain Clock" }, { value: "enhanced", label: "Enhanced Second Chance" }],
    build(option = "plain") {
        const ops = "1 2w 3 4 2 5w 1 4 3".split(" ");
        const enhanced = option === "enhanced";
        const f = [];
        let hand = 0, faults = 0, writes = 0;
        const draw = (at, pill) => stackHTML(
            rowHTML("references", stripT52(ops, at)),
            rowHTML("frames (RM)", [0, 1, 2].map((i) => ({ t: (i === hand ? "hand: " : "") + (f[i] ? f[i].page + ":" + f[i].R + f[i].M : "empty"), c: i === hand ? "is-cmp" : "" }))),
            rowHTML("count", [{ t: faults + " faults", c: "" }, { t: writes + " writes", c: "" }, pill])
        );
        const out = [{ stage: draw(-1, { t: "start", c: "" }), note: "Each frame shows <code>page:RM</code>: referenced bit, then modified bit." }];
        ops.forEach((op, t) => {
            const page = parseInt(op), dirty = op.endsWith("w") ? 1 : 0;
            const hit = f.find((x) => x.page === page);
            let text;
            if (hit) {
                hit.R = 1;
                hit.M |= dirty;
                text = "Page " + page + " is a hit; its referenced bit is set.";
            } else {
                faults++;
                const entry = { page, R: 1, M: dirty };
                if (f.length < 3) {
                    f.push(entry);
                    text = "Page " + page + " faults into a free frame" + (dirty ? " and is written to." : ".");
                } else {
                    let v = -1;
                    if (!enhanced) {
                        while (f[hand].R) { f[hand].R = 0; hand = (hand + 1) % 3; }
                        v = hand;
                    }
                    while (v < 0) {
                        for (let k = 0; k < 3 && v < 0; k++) { const i = (hand + k) % 3; if (!f[i].R && !f[i].M) v = i; }
                        for (let k = 0; k < 3 && v < 0; k++) { const i = (hand + k) % 3; if (!f[i].R && f[i].M) v = i; else f[i].R = 0; }
                    }
                    const old = f[v];
                    writes += old.M;
                    f[v] = entry;
                    hand = (v + 1) % 3;
                    text = "Page " + page + " faults and replaces page " + old.page + (old.M ? ", which is dirty and must be written out." : ", which is clean.");
                }
            }
            out.push({ stage: draw(t, hit ? { t: "hit", c: "is-done" } : { t: "fault", c: "is-out" }), note: text });
        });
        out.push({ stage: draw(ops.length, { t: "done", c: "is-done" }), note: "<b>Conclusion.</b> " + (enhanced ? "Enhanced second chance: 8 faults and 2 writes. Preferring clean pages cost one fault here." : "Plain Clock: 7 faults and 2 writes, deciding on the referenced bit alone.") });
        return out;
    },
};
    }

    // ── Topic 53: Linux Reclaim: LRU Lists, MGLRU, Swap and zswap ──
    {
VIZ["t53-reclaim-walk"] = {
    title: "nightly Streams a Log Past the Two Lists",
    legend: [["lg-act", "just used"], ["lg-done", "active: proven useful"], ["lg-out", "evicted"]],
    build() {
        const show = (act, ina, gone, free, note, hot = "") => {
            const item = (p) => (p === hot ? { text: p, cls: "is-act" } : act.includes(p) ? { text: p, cls: "is-done" } : p);
            return {
                stage: stackHTML(
                    panesHTML([
                        { title: "active list", items: act.map(item), empty: "empty" },
                        { title: "inactive list", items: ina.map(item), empty: "empty" },
                        { title: "evicted", items: gone.map((t) => ({ text: t, cls: "is-out" })), empty: "nothing" },
                    ]),
                    rowHTML("free frames", [{ t: String(free), c: free === 0 ? "is-out" : "is-cmp" }])
                ),
                note,
            };
        };
        return [
            show([], [], [], 5, "A toy machine with 5 frames for file pages. <code>boxoffice</code> will use a seat map and its config again and again."),
            show([], ["map"], [], 4, "The seat <code>map</code> is read for the first time. A new page starts on the <b>inactive</b> list.", "map"),
            show([], ["conf", "map"], [], 3, "<code>conf</code> is read once. It joins the inactive list too.", "conf"),
            show(["map"], ["conf"], [], 3, "<code>map</code> is used again. A second use promotes it to the <b>active</b> list.", "map"),
            show(["conf", "map"], [], [], 3, "<code>conf</code> is used again and is promoted.", "conf"),
            show(["conf", "map"], ["log1"], [], 2, "<code>nightly</code> starts to stream the bookings log. Each block is new.", "log1"),
            show(["conf", "map"], ["log2", "log1"], [], 1, "Another block arrives on the inactive list.", "log2"),
            show(["conf", "map"], ["log3", "log2", "log1"], [], 0, "The third block takes the last free frame. Reclaim has to find room.", "log3"),
            show(["conf", "map"], ["log4", "log3", "log2"], ["log1"], 0, "The oldest <b>inactive</b> page, <code>log1</code>, is clean, so it is simply dropped.", "log4"),
            show(["conf", "map"], ["log5", "log4", "log3"], ["log1", "log2"], 0, "The stream goes on. It only pushes out its own earlier blocks.", "log5"),
            show(["map", "conf"], ["log5", "log4", "log3"], ["log1", "log2"], 0, "<code>boxoffice</code> asks for the seat <code>map</code>. It is still cached: no disk read.", "map"),
            show(["map", "conf"], ["log5", "log4", "log3"], ["log1", "log2"], 0, "<b>Conclusion.</b> Pages used once stay on probation, so a long one-off read cannot push out the pages used repeatedly."),
        ];
    },
};

VIZ["t53-q-limit"] = {
    title: "200 MiB Inside a 64 MiB Group, No Swap",
    legend: [["lg-act", "running"], ["lg-done", "reclaimed or finished"], ["lg-out", "stuck or killed"]],
    options: [
        { value: "file", label: "Write a 200 MiB file" },
        { value: "anon", label: "Allocate 200 MiB" },
    ],
    build(option = "file") {
        const file = option === "file";
        const fr = (made, held, disk, state, note, extra = null) => ({
            stage: stackHTML(
                rowHTML("process", [extra || { t: "running", c: "is-act" }]),
                rowHTML("done so far", [{ t: made + " MiB", c: "is-cmp" }]),
                rowHTML("in the group (limit 64)", [{ t: held + " MiB", c: state }]),
                rowHTML(file ? "safe on disk" : "in swap", [{ t: disk + " MiB", c: disk ? "is-done" : "is-ghost" }])
            ),
            note,
        });
        if (file) return [
            fr(0, 0, 0, "is-ghost", "<code>dd</code> starts inside the group. Nothing is charged yet. (Figures are rounded.)"),
            fr(30, 30, 0, "is-act", "Writes go into the page cache. These pages are <b>dirty</b>."),
            fr(60, 60, 0, "is-act", "The group is nearly full."),
            fr(60, 60, 40, "is-act", "Reclaim starts. Dirty pages are written to disk, which makes them <b>clean</b>."),
            fr(90, 60, 70, "is-act", "Clean pages are dropped, and <code>dd</code> writes more in their place."),
            fr(200, 60, 160, "is-done", "The loop repeats until all 200 MiB are written. The group never needs more than its limit.", { t: "write finished", c: "is-done" }),
            fr(200, 60, 160, "is-done", "<b>Conclusion.</b> File pages have somewhere to go, so reclaim succeeds and <code>dd</code> exits with 0.", { t: "exit 0", c: "is-done" }),
        ];
        return [
            fr(0, 0, 0, "is-ghost", "Node starts inside the group and begins to fill buffers. (Figures are rounded.)"),
            fr(10, 50, 0, "is-act", "Node itself needs memory, assumed about 40 MiB here, plus the first 10 MiB buffer."),
            fr(20, 60, 0, "is-act", "A second buffer. These pages are <b>anonymous</b>: no file holds a copy."),
            fr(24, 64, 0, "is-out", "The group reaches its limit, so reclaim runs.", { t: "stopped at the limit", c: "is-cmp" }),
            fr(24, 64, 0, "is-out", "Reclaim looks for a way out. There is no swap, and there is almost no file cache to drop.", { t: "nothing to reclaim", c: "is-out" }),
            fr(24, 0, 0, "is-out", "The OOM killer sends <code>SIGKILL</code>. The group's memory is freed.", { t: "SIGKILL", c: "is-out" }),
            fr(24, 0, 0, "is-out", "<b>Conclusion.</b> Anonymous memory without swap cannot be reclaimed: exit status <code>137</code>.", { t: "exit 137", c: "is-out" }),
        ];
    },
};

VIZ["t53-q-watermarks"] = {
    title: "Free Pages Fall Through the Watermarks",
    legend: [["lg-act", "kswapd at work"], ["lg-out", "caller stalls"], ["lg-done", "calm"]],
    options: [
        { value: "def", label: "Factor 10 (default)" },
        { value: "wide", label: "Factor 100" },
    ],
    build(option = "def") {
        const wide = option === "wide";
        const low = wide ? 22856 : 13006, high = wide ? 35307 : 15607, min = 10405;
        const fr = (free, ks, caller, note, result = null) => ({
            stage: stackHTML(
                ...(result ? [rowHTML("result", [result])] : []),
                rowHTML("marks", ["min " + min, "low " + low, "high " + high]),
                rowHTML("free pages", [{ t: String(free), c: free < min ? "is-out" : free < low ? "is-act" : "is-done" }]),
                rowHTML("kswapd", [{ t: ks, c: ks === "asleep" ? "is-ghost" : "is-act" }]),
                rowHTML("allocating task", [{ t: caller, c: caller === "stalled" ? "is-out" : "is-done" }])
            ),
            note,
        });
        // The same burst in both settings: it takes free pages 4006 below low, faster than kswapd refills.
        const start = high + 2000, above = low + 500, below = low - 500;
        return [
            fr(start, "asleep", "running", "Plenty of free pages in the Normal zone."),
            fr(above, "asleep", "running", "A burst of allocations eats into the free pages. They are still above <code>low</code>."),
            fr(below, "reclaiming", "running", "Free pages drop under <code>low</code>. <b>kswapd wakes</b>; the task does not wait."),
            fr(low - 2000, "reclaiming", "running", wide ? "The burst is faster than kswapd, but the wide gap still leaves room." : "The burst is faster than kswapd, and the narrow gap is nearly gone."),
            wide
                ? fr(low - 4006, "reclaiming", "running", "The burst ends while free pages are still above <code>min</code>.")
                : fr(low - 4006, "reclaiming", "stalled", "Below <code>min</code>: the task must do <b>direct reclaim</b> before it gets its page."),
            fr(low + 500, "reclaiming", "running", "Pages come back. kswapd keeps going past <code>low</code>."),
            fr(high, "asleep", "running", "At <code>high</code> kswapd goes back to sleep."),
            fr(high, "asleep", "running", wide ? "<b>Conclusion.</b> The same burst caused no stall, at the price of more memory kept free." : "<b>Conclusion.</b> kswapd works from <code>low</code> to <code>high</code>; only below <code>min</code> does the program itself pay.", wide ? { t: "no stall", c: "is-done" } : { t: "one stall", c: "is-out" }),
        ];
    },
};
    }

    // ── Topic 54: Allocators: Buddy, SLUB and malloc ──
    {
const heapRow = (chunks) => rowHTML("heap", chunks.map(([t, c]) => ({ t, c })));
const list = (name, items) => rowHTML(name, items.length ? items : [{ t: "empty", c: "is-ghost" }]);

VIZ["t54-path-steps"] = {
    title: "One Thread's Chunks: Heap, tcache and Unsorted Bin",
    legend: [["lg-act", "changing now"], ["lg-done", "free, on a list"], ["lg-idle", "top chunk"]],
    build() {
        const frame = (heap, tc, un, large, note) => ({
            stage: stackHTML(heapRow(heap), list("tcache 112", tc), list("unsorted", un), list("large bin", large)),
            note,
        });
        const top = ["top", "is-ghost"];
        const A = (s) => ["A 112", s], B = (s) => ["B 112", s];
        const use = "", hot = "is-act", fr = "is-done";
        const C = ["C 4016", use], D = ["D 112", use], freeC = ["free 4016", fr], E = ["E 2016", use], rest = ["free 2000", fr];
        return [
            frame([top], [], [], [], "A fresh thread: take every list as empty. The heap is one <b>top chunk</b>."),
            frame([A(hot), top], [], [], [], "<code>A = malloc(100)</code>: no list has a chunk, so 112 bytes are cut from the top."),
            frame([A(use), B(hot), top], [], [], [], "<code>B = malloc(100)</code>: cut from the top again."),
            frame([A(use), B(use), ["C 4016", hot], ["D 112", hot], top], [], [], [], "<code>C = malloc(4000)</code> and <code>D = malloc(100)</code> are cut from the top too."),
            frame([A(fr), B(use), C, D, top], [{ t: "A", c: "is-act" }], [], [], "<code>free(A)</code>: it fits the tcache, so it goes there. No lock, no merging."),
            frame([A(hot), B(use), C, D, top], [], [], [], "<code>malloc(100)</code> takes A straight back from the tcache."),
            frame([A(use), B(use), freeC, D, top], [], [{ t: "4016", c: "is-act" }], [], "<code>free(C)</code>: too big for the tcache. D lies between it and the top, so it waits in the <b>unsorted bin</b>."),
            frame([A(use), B(use), freeC, D, top], [], [], [{ t: "4016", c: "is-act" }], "<code>E = malloc(2000)</code> first sorts the unsorted chunk into a large bin."),
            frame([A(use), B(use), ["E 2016", hot], rest, D, top], [], [{ t: "2000", c: "is-done" }], [], "The 4016-byte chunk is split: 2016 bytes become E, and the 2000-byte rest goes back to the unsorted bin."),
            frame([A(fr), B(fr), E, rest, D, top], [{ t: "B", c: "is-act" }, { t: "A", c: "is-done" }], [{ t: "2000", c: "is-done" }], [], "<code>free(A)</code>, then <code>free(B)</code>: both go to the tcache, last in, first out."),
            frame([A(fr), B(hot), E, rest, D, top], [{ t: "A", c: "is-done" }], [{ t: "2000", c: "is-done" }], [], "<b>Conclusion.</b> <code>malloc(100)</code> gets B, the chunk freed last. Freed memory stays in the heap, ready for reuse."),
        ];
    },
};

VIZ["t54-q-trim"] = {
    title: "Free 99,999 Rows: With and Without malloc_trim",
    legend: [["lg-act", "changing"], ["lg-done", "returned to the kernel"], ["lg-out", "pinning block"]],
    options: [
        { value: "leak", label: "Call it a leak (free only)" },
        { value: "trim", label: "Free, then malloc_trim" },
    ],
    build(option = "leak") {
        const trim = option === "trim";
        const frame = (rows, last, rss, inside, note) => ({
            stage: stackHTML(rowHTML("heap", [{ t: rows[0], c: rows[1] }, { t: last[0], c: last[1] }]), rowHTML("RSS", [rss]), rowHTML("free inside malloc", [inside])),
            note,
        });
        const live = ["last row in use", "is-out"];
        const frames = [
            frame(["empty", "is-ghost"], ["no rows yet", "is-ghost"], "a few MiB", "almost none", "The helper starts with a tiny heap."),
            frame(["99,999 rows in use", "is-act"], live, "about 100 MiB", "almost none", "100,000 rows of 1,040-byte chunks: about 99 MiB, grown with <code>brk</code>."),
            frame(["99,999 rows being freed", "is-act"], live, "about 100 MiB", "rising", "The loop calls <code>free()</code> on every row but the highest."),
            frame(["all free", "is-cmp"], live, "about 100 MiB", "about 99 MiB", "The chunks merge into large free areas. RSS has not moved."),
            frame(["all free", "is-cmp"], ["last row pins brk", "is-out"], "about 100 MiB", "about 99 MiB", "The top of the heap is the live row, so <code>brk</code> cannot shrink."),
        ];
        if (trim) {
            frames.push(frame(["free pages released", "is-done"], live, "a few MiB", "about 99 MiB (not resident)", "<code>malloc_trim(0)</code> releases whole free pages with <code>madvise</code>."));
            frames.push(frame(["nothing leaked", "is-done"], live, "a few MiB", "about 99 MiB (not resident)", "<b>Conclusion.</b> Nothing leaked: the memory was free all along, and one call returned it."));
        } else {
            frames.push(frame(["searching for a lost free()", "is-act"], live, "about 100 MiB", "about 99 MiB", "Searching the code for a missing <code>free</code> finds nothing: every other row was freed."));
            frames.push(frame(["all free", "is-cmp"], live, "about 100 MiB", "about 99 MiB", "<b>Conclusion.</b> RSS alone cannot show a leak. Read the allocator's counters first."));
        }
        return frames;
    },
};

VIZ["t54-q-buddy"] = {
    title: "One Busy Frame in a 512-Page Block",
    legend: [["lg-act", "found now"], ["lg-done", "free block"], ["lg-out", "busy"]],
    build() {
        const found = [["201", 1], ["202-203", 2], ["204-207", 4], ["192-199", 8], ["208-223", 16], ["224-255", 32], ["128-191", 64], ["0-127", 128], ["256-511", 256]];
        const frame = (count, note, last = false) => {
            const blocks = found.slice(0, count).map(([range, n], i) => ({ t: `${range} (${n})`, c: i === count - 1 && !last ? "is-act" : "is-done" }));
            const free = found.slice(0, count).reduce((sum, [, n]) => sum + n, 0);
            return {
                stage: stackHTML(
                    rowHTML("busy", [{ t: "frame 200", c: "is-out" }]),
                    rowHTML("orders 0-3", count ? blocks.slice(0, 4) : [{ t: "none yet", c: "is-ghost" }]),
                    rowHTML("orders 4-8", count > 4 ? blocks.slice(4) : [{ t: "none yet", c: "is-ghost" }]),
                    rowHTML("free pages", [String(free)]),
                ),
                note,
            };
        };
        return [
            frame(0, "512 frames, all free except <code>200</code>. Start there and climb."),
            frame(1, "Order 0: the buddy of 200 is <code>201</code>. It is free, but 200 is not, so it cannot merge."),
            frame(2, "Order 1: the block 200-201 is not free. Its buddy 202-203 is."),
            frame(3, "Order 2: 200-203 is not free. Its buddy 204-207 is."),
            frame(4, "Order 3: the buddy of 200-207 is <code>200 XOR 8 = 192</code>, to the left."),
            frame(5, "Order 4: the buddy of 192-207 is 208-223."),
            frame(6, "Order 5: the buddy of 192-223 is 224-255."),
            frame(7, "Order 6: the buddy of 192-255 is 128-191."),
            frame(8, "Order 7: the buddy of 128-255 is 0-127."),
            frame(9, "Order 8: the buddy of 0-255 is 256-511. Nothing can merge to order 9."),
            frame(9, "<b>Conclusion.</b> 511 pages are free, but the largest block is 256 pages (1 MiB). The 2 MiB request fails here.", true),
        ];
    },
};

VIZ["t54-q-leak"] = {
    title: "The Heap Grows 220 MiB per Hour",
    legend: [["lg-act", "now"], ["lg-out", "crashed"], ["lg-done", "stable"]],
    options: [
        { value: "raise", label: "Raise the limit to 2,048 MiB" },
        { value: "fix", label: "Bound the cache" },
    ],
    build(option = "raise") {
        const fix = option === "fix";
        const frame = (hours, mib, limit, state, note) => ({
            stage: stackHTML(rowHTML("hour", [String(hours)]), rowHTML("old space", [{ t: mib + " MiB", c: state }]), rowHTML("limit", [limit + " MiB"])),
            note,
        });
        const frames = [
            frame(0, 60, 512, "", "Story assumption: 60 MiB of old space in normal use, limit 512 MiB."),
            frame(1, 280, 512, "is-act", "One hour later the old space holds 280 MiB."),
            frame(2, 500, 512, "is-act", "After two hours it is at 500 MiB, just under the limit."),
        ];
        if (!fix) {
            frames.push(frame(2, 500, 2048, "is-act", "The limit is raised to 2,048 MiB. Nothing else changes."));
            frames.push(frame(5, 1160, 2048, "is-act", "Five hours: 1,160 MiB, and garbage collections take longer."));
            frames.push(frame(9, 2040, 2048, "is-act", "Nine hours: 2,040 MiB, almost full."));
            frames.push(frame(10, 2048, 2048, "is-out", "<b>Conclusion.</b> The crash only moved from about hour 2 to about hour 9."));
        } else {
            frames.push(frame(2, 500, 512, "is-cmp", "Two snapshots show which objects multiplied: cache entries keyed by request."));
            frames.push(frame(3, 60, 512, "is-done", "The cache is now keyed by screen; after a restart the heap starts at 60 MiB."));
            frames.push(frame(6, 60, 512, "is-done", "Three hours later it is still at about 60 MiB."));
            frames.push(frame(10, 60, 512, "is-done", "<b>Conclusion.</b> The line is level, so the leak is gone and the limit was never the problem."));
        }
        return frames;
    },
};
    }

    // ── Topic 55: Overcommit, the OOM Killer and Memory Cgroups ──
    {
const t55Procs = (cls, extra) => rowHTML("processes", [
    { t: "boxoffice 840 MiB", c: cls.b || "" },
    { t: "nightly 600 MiB, +200", c: cls.n || "" },
    { t: "ticketd 60 MiB", c: cls.t || "" },
    { t: "sshd -1000", c: cls.s || "" },
]) + (extra || "");

VIZ["t55-oom-run"] = {
    title: "From a Page Fault to a Kill",
    legend: [["lg-act", "working"], ["lg-out", "short or killed"], ["lg-done", "satisfied"]],
    build() {
        const f = (path, ram, procs, note) => ({
            stage: stackHTML(
                rowHTML("free RAM", [ram]),
                rowHTML("kernel path", path),
                t55Procs(procs)),
            note,
        });
        const p = (i, c = "is-act") => ["fault", "reclaim", "compaction", "select", "kill"].map((t, j) => ({ t, c: j === i ? c : j < i ? "is-done" : "" }));
        return [
            f(p(-1), { t: "plenty", c: "is-done" }, {}, "lantern-01 runs normally. Each program holds more promises than pages."),
            f(p(-1), { t: "almost none", c: "is-out" }, { b: "is-act" }, "Suppose <code>boxoffice</code> leaks, the night job runs, and other data fills the rest of the RAM."),
            f(p(0), { t: "almost none", c: "is-out" }, { t: "is-act" }, "<code>ticketd</code> writes to a new page. That causes a <b>page fault</b>, and a free page is needed."),
            f(p(1), { t: "almost none", c: "is-out" }, { t: "is-act" }, "<b>Reclaim</b> drops file cache. Here there is almost none left to drop."),
            f(p(2), { t: "almost none", c: "is-out" }, { t: "is-act" }, "<b>Compaction</b> can only move pages. It cannot create memory."),
            f(p(3), { t: "almost none", c: "is-out" }, { s: "is-ghost" }, "The OOM killer scores the candidates. <code>sshd</code> at -1000 is skipped."),
            f(p(3), { t: "almost none", c: "is-out" }, { n: "is-cmp", s: "is-ghost" }, "<code>nightly</code> has the highest badness, although <code>ticketd</code> asked for the page."),
            f(p(4), { t: "almost none", c: "is-out" }, { n: "is-out", s: "is-ghost" }, "The kernel sends <code>SIGKILL</code> to <code>nightly</code>."),
            f(p(5), { t: "about 600 MiB back", c: "is-done" }, { n: "is-ghost", t: "is-done", s: "is-ghost" }, "Its memory is freed, and the fault of <code>ticketd</code> can be served."),
            f(p(5), { t: "shrinking again", c: "is-out" }, { n: "is-ghost", b: "is-act", s: "is-ghost" }, "<b>Conclusion.</b> The killer buys room but fixes nothing: the leak in <code>boxoffice</code> is still there."),
        ];
    },
};

VIZ["t55-q-malloc"] = {
    title: "Promised Versus Used",
    legend: [["lg-act", "filling"], ["lg-out", "killed"], ["lg-done", "ok"]],
    options: [{ value: "big", label: "One 10 GiB buffer" }, { value: "small", label: "Bounded buffer" }],
    build(option = "big") {
        const big = option === "big";
        const f = (promised, used, state, note) => ({
            stage: stackHTML(
                rowHTML("promised to nightly", [promised]),
                rowHTML("pages in use by nightly", [used]),
                rowHTML("nightly", [state])),
            note,
        });
        const run = { t: "running", c: "is-act" };
        if (!big) {
            const one = "4 KiB";
            return [
                f("0", "0", "starting", "The job needs to read about 2 GB, but only piece by piece."),
                f(one, "0", run, "It asks for one small buffer."),
                f(one, { t: one, c: "is-act" }, run, "The first read touches the page."),
                f(one, { t: one + ", refilled", c: "is-act" }, run, "The next read <b>reuses</b> the same buffer."),
                f(one, { t: one + ", refilled", c: "is-act" }, { t: "halfway through the log", c: "is-act" }, "Hundreds of thousands of reads later the footprint is unchanged."),
                f(one, { t: one, c: "is-done" }, { t: "finished", c: "is-done" }, "<b>Conclusion.</b> Memory use depends on the buffer, not on the size of the file."),
            ];
        }
        return [
            f("0", "0", "starting", "Suppose other programs already use 8 of the 16 GB."),
            f({ t: "10 GiB", c: "is-act" }, "0", run, "<code>malloc</code> succeeds: 10 GiB is less than RAM plus swap."),
            f("10 GiB", { t: "2 GiB", c: "is-act" }, run, "The fill touches pages, and each touch takes a real page."),
            f("10 GiB", { t: "5 GiB", c: "is-act" }, run, "The fill goes on. The pointer check is long past."),
            f("10 GiB", { t: "near 8 GiB", c: "is-out" }, { t: "stalled in reclaim", c: "is-cmp" }, "Free memory is gone and reclaim finds little."),
            f("10 GiB", { t: "near 8 GiB", c: "is-out" }, { t: "SIGKILL, 137", c: "is-out" }, "<b>Conclusion.</b> The failure arrived at a memory write, where there is no error to return."),
        ];
    },
};

VIZ["t55-q-victim"] = {
    title: "Scoring the Candidates",
    legend: [["lg-act", "being scored"], ["lg-out", "victim"], ["lg-done", "safe"]],
    options: [{ value: "plain", label: "Size only (wrong)" }, { value: "adj", label: "With adjustment" }],
    build(option = "adj") {
        const adj = option === "adj";
        const vals = ["215,040", adj ? "977,200" : "153,600", "15,360", "skipped"];
        const f = (shown, marks, note) => ({
            stage: dataGridHTML([["process", "badness (pages)"], ...["boxoffice", "nightly", "ticketd", "sshd"].map((n, i) => [n, i < shown ? vals[i] : "?"])],
                Object.assign({ "0,0": "is-head", "0,1": "is-head" }, marks)),
            note,
        });
        const win = adj ? 2 : 1;
        return [
            f(0, {}, "The machine is out of memory. Four candidates are listed."),
            f(1, { "1,1": "is-act" }, "<code>boxoffice</code>: 840 MiB is 215,040 pages; adjustment 0."),
            f(2, { "2,1": "is-act" }, adj ? "<code>nightly</code>: 153,600 pages plus 200 x 4,118 = 823,600." : "<code>nightly</code>: only its 153,600 pages are counted."),
            f(3, { "3,1": "is-act" }, "<code>ticketd</code>: 15,360 pages."),
            f(4, { "4,1": "is-done" }, "<code>sshd</code> is at -1000, so it is never a candidate."),
            f(4, { [win + ",0"]: "is-out", [win + ",1"]: "is-out", "4,1": "is-done" }, adj
                ? "<b>Conclusion.</b> <code>nightly</code> dies: the adjustment outweighs the size difference."
                : "<b>Conclusion.</b> This guess names <code>boxoffice</code>. The kernel would not pick it, because the guess ignores the adjustment."),
        ];
    },
};

VIZ["t55-q-ticketd"] = {
    title: "Renders Inside a 128 MiB Limit",
    legend: [["lg-act", "rendering"], ["lg-out", "over the limit"], ["lg-done", "fits"]],
    options: [{ value: "ram", label: "Add host RAM" }, { value: "cap", label: "Cap renders at 4" }],
    build(option = "cap") {
        const cap = option === "cap";
        const f = (renders, host, state, note) => {
            const need = 60 + 12 * renders;
            return {
                stage: stackHTML(
                    rowHTML("host RAM", [host]),
                    rowHTML("group usage", [{ t: need + " of 128 MiB", c: need > 128 ? "is-out" : need > 60 ? "is-act" : "" }]),
                    rowHTML("renders", [String(renders)]),
                    rowHTML("ticketd", [state])),
                note,
            };
        };
        const host = cap ? "16 GB" : { t: "32 GB", c: "is-cmp" };
        const run = { t: "running", c: "is-act" };
        const frames = [
            f(0, host, "idle", cap ? "The fix limits parallel renders to 4." : "Someone doubles the host's RAM. The group limit stays 128 MiB."),
            f(1, host, run, "One render: 72 MiB."),
            f(2, host, run, "Two renders: 84 MiB."),
            f(3, host, run, "Three renders: 96 MiB."),
            f(4, host, run, "Four renders: 108 MiB, still inside the limit."),
        ];
        if (cap) {
            frames.push(f(4, host, { t: "job waits", c: "is-cmp" }, "A fifth job arrives. It waits for a permit and uses no render memory."));
            frames.push(f(4, host, { t: "healthy", c: "is-done" }, "<b>Conclusion.</b> The peak stays at 108 MiB, 20 MiB under the limit."));
        } else {
            frames.push(f(5, host, run, "Five renders: 120 MiB."));
            frames.push(f(6, host, { t: "SIGKILL, 137", c: "is-out" }, "<b>Conclusion.</b> A sixth render needs 132 MiB. Host RAM never mattered: the group's limit did."));
        }
        return frames;
    },
};
    }

    // ── Topic 56: Inside a File System: Layout, Inodes, Extents and Directories ──
    {
VIZ["t56-open-read"] = {
    title: "Open and Read One Record, Block by Block",
    legend: [["lg-act", "reading now"], ["lg-done", "already read"]],
    build() {
        const names = ["root inode", "root data", "var inode", "var data", "lib inode", "lib data", "lantern inode", "lantern data", "bookings.log inode", "data block 6"];
        const notes = [
            "Read the <b>root inode</b>. Its place is fixed (inode 2 in ext4), so no lookup is needed.",
            "Read the root directory data and find the entry <code>var</code> with its inode number.",
            "Read the <code>var</code> inode. It says where the data of <code>var</code> is.",
            "Search the <code>var</code> entries for <code>lib</code>.",
            "Read the <code>lib</code> inode.",
            "Search the <code>lib</code> entries for <code>lantern</code>.",
            "Read the <code>lantern</code> inode and check permissions on the way.",
            "Search the <code>lantern</code> entries for <code>bookings.log</code>.",
            "Read the file's inode. <code>open()</code> can now return a descriptor: <b>9 reads</b>.",
            "<code>read</code> at byte 26,624: the inode maps file block 6 to a disk block, which is read.",
        ];
        const view = (done, active) => {
            const items = names.map((t, i) => ({ t, c: i === active ? "is-act" : i < done ? "is-done" : "is-ghost" }));
            return stackHTML(rowHTML("blocks to fetch", chipsHTML(names, Object.fromEntries(items.map((it, i) => [i, it.c])))), rowHTML("reads so far", [String(done)]));
        };
        const frames = [{ stage: view(0, -1), note: "Cold cache. A program calls <code>open(\"/var/lib/lantern/bookings.log\")</code>." }];
        names.forEach((_, i) => frames.push({ stage: view(i + 1, i), note: notes[i] }));
        frames.push({ stage: view(10, -1), note: "<b>Conclusion.</b> 9 reads to open, 1 more for the record. Caches make later opens far cheaper." });
        return frames;
    },
};

VIZ["t56-q-offset"] = {
    title: "Finding File Block 1280",
    legend: [["lg-act", "reading"], ["lg-done", "found"]],
    options: [{ value: "map", label: "Block map" }, { value: "extent", label: "Extent" }],
    build(option = "map") {
        const map = option === "map";
        const chain = map ? ["inode (in memory)", "double indirect block", "indirect block", "data block"] : ["inode (in memory)", "extent: blocks 0 and up", "data block"];
        const view = (at, reads) => stackHTML(rowHTML("path", chain.map((t, i) => ({ t, c: i === at ? "is-act" : i < at ? "is-done" : "is-ghost" }))), rowHTML("disk reads", [String(reads)]));
        const frames = [
            { stage: view(-1, 0), note: "Offset 5,242,880 is wanted." },
            { stage: stackHTML(view(-1, 0), rowHTML("file block", ["5242880 / 4096 = 1280"])), note: "Divide by the block size: file block <code>1280</code>." },
            { stage: view(0, 0), note: "The inode is already in memory, so it costs nothing." },
        ];
        if (map) {
            frames.push(
                { stage: view(1, 1), note: "1280 is past 1035, so use the <b>double indirect</b> block. Entry 0 names the next block." },
                { stage: view(2, 2), note: "Read that indirect block. Entry 244 names the data block." },
                { stage: view(3, 3), note: "Read the data block." },
                { stage: view(4, 3), note: "<b>Conclusion.</b> A block map needs 3 reads for this byte." });
        } else {
            frames.push(
                { stage: view(1, 0), note: "The extent in the inode says: disk block = <code>start + 1280</code>. No extra read." },
                { stage: view(2, 1), note: "Read the data block." },
                { stage: view(3, 1), note: "<b>Conclusion.</b> A contiguous extent needs 1 read." });
        }
        return frames;
    },
};

VIZ["t56-q-inodes"] = {
    title: "Two Supplies: Blocks and Inodes",
    legend: [["lg-act", "changing"], ["lg-out", "empty"], ["lg-done", "fine"]],
    options: [{ value: "bytes", label: "Delete a big file" }, { value: "count", label: "Delete small files" }],
    build(option = "bytes") {
        const view = (ino, blk, ic, bc, extra) => stackHTML(rowHTML("free inodes", [{ t: ino, c: ic }]), rowHTML("free blocks", [{ t: blk, c: bc }]), rowHTML("new ticket", [extra]));
        const frames = [
            { stage: view("21", "plenty", "is-done", "is-done", { t: "waiting", c: "is-ghost" }), note: "A fresh 32-inode file system: 21 inodes are free." },
            { stage: view("10", "plenty", "is-act", "is-done", { t: "created", c: "is-done" }), note: "Tickets are tiny. Each takes one inode." },
            { stage: view("0", "991", "is-out", "is-done", { t: "created", c: "is-done" }), note: "The 21st ticket takes the last inode. 991 blocks are still free." },
            { stage: view("0", "991", "is-out", "is-done", { t: "No space left", c: "is-out" }), note: "The 22nd <code>create</code> fails." },
        ];
        if (option === "bytes") {
            frames.push(
                { stage: view("1", "1000 or more", "is-act", "is-done", { t: "waiting", c: "is-ghost" }), note: "Deleting one large file would free many blocks but only <b>one</b> inode." },
                { stage: view("0", "1000 or more", "is-out", "is-done", { t: "No space left", c: "is-out" }), note: "<b>Conclusion.</b> After one more ticket you are stuck again: bytes were never the problem." });
        } else {
            frames.push(
                { stage: view("15", "991 or more", "is-act", "is-done", { t: "waiting", c: "is-ghost" }), note: "Packing or deleting 15 old tickets frees 15 inodes." },
                { stage: view("14", "991 or more", "is-done", "is-done", { t: "created", c: "is-done" }), note: "<b>Conclusion.</b> Cutting the file count fixes it. A larger inode count needs a new format." });
        }
        return frames;
    },
};

VIZ["t56-q-create"] = {
    title: "Creating report.txt and Writing One Block",
    legend: [["lg-act", "now"], ["lg-done", "counted"]],
    build() {
        const groups = [["walk the path", 8], ["read inode bitmap", 1], ["write inode bitmap", 1], ["write directory data", 1], ["read new inode", 1], ["write new inode", 1], ["write directory inode", 1], ["read inode", 1], ["read data bitmap", 1], ["write data bitmap", 1], ["write data", 1], ["write inode", 1]];
        const labels = groups.map((g) => g[0]);
        const view = (done) => {
            const marks = {};
            labels.forEach((_, i) => { marks[i] = i === done - 1 ? "is-act" : i < done ? "is-done" : "is-ghost"; });
            const total = groups.slice(0, done).reduce((t, g) => t + g[1], 0);
            return stackHTML(rowHTML("steps", chipsHTML(labels, marks)), rowHTML("I/Os", [String(total)]));
        };
        const why = [
            "Inode and data of the root, <code>var</code>, <code>lib</code> and <code>lantern</code>: 8 reads.",
            "Find a free inode.", "Mark it used.", "Add the name <code>report.txt</code> to <code>lantern</code>.",
            "Read the block that holds the new inode.", "Fill in the new inode.", "The directory changed, so update its inode. The file now exists: 14.",
            "The write starts: read the file's inode.", "Find a free data block.", "Mark it used.", "Store the 4 KiB.", "Record the new pointer and size.",
        ];
        const frames = [{ stage: view(0), note: "Cold cache, vsfs design." }];
        groups.forEach((_, i) => frames.push({ stage: view(i + 1), note: why[i] }));
        frames.push({ stage: view(12), note: "<b>Conclusion.</b> 19 I/Os for one 4 KiB write. Caching removes many of the reads." });
        // the closing frame repeats the totals with every step marked done
        frames[frames.length - 1].stage = stackHTML(rowHTML("steps", chipsHTML(labels, Object.fromEntries(labels.map((_, i) => [i, "is-done"])))), rowHTML("I/Os", ["19"]));
        return frames;
    },
};
    }

    // ── Topic 57: The VFS, Caches and Mounts ──
    {
VIZ["t57-walk"] = {
    title: "One Path, Looked Up Twice",
    legend: [["lg-act", "being looked up"], ["lg-done", "found in cache"], ["lg-out", "asked ext4"]],
    build() {
        const names = ["/", "var", "lib", "lantern", "seats", "screen1.map"];
        const frame = (marks, cache, asked, note) => ({
            stage: stackHTML(
                rowHTML("path", chipsHTML(asked === 4 ? names.slice(0, 5).concat("screen4.map") : names, marks)),
                rowHTML("dentry cache", cache.length ? chipsHTML(cache) : "empty of these names"),
                rowHTML("questions to ext4", [String(asked)]),
            ),
            note,
        });
        const c = ["/", "var", "lib"];
        return [
            frame({}, c, 0, "<code>boxoffice</code> opens a seat map. The root, <code>var</code> and <code>lib</code> are already cached."),
            frame({ 0: "is-act" }, c, 0, "The path starts with <code>/</code>, so the walk starts at the process's root."),
            frame({ 0: "is-done", 1: "is-done" }, c, 0, "<code>var</code> is a <b>hit</b>. Search permission is checked and the walk goes on."),
            frame({ 0: "is-done", 1: "is-done", 2: "is-done" }, c, 0, "<code>lib</code> is a hit too."),
            frame({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-out" }, c.concat("lantern"), 1, "<code>lantern</code> is a <b>miss</b>. ext4's <code>lookup</code> searches the directory and the answer is cached."),
            frame({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-out" }, c.concat("lantern", "seats"), 2, "<code>seats</code> is a miss: ext4 is asked again."),
            frame({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-out" }, c.concat("lantern", "seats", "screen1.map"), 3, "<code>screen1.map</code> is the last miss. Its inode is loaded and a file object is created."),
            frame({}, c.concat("lantern", "seats", "screen1.map"), 3, "The next request opens the same path."),
            frame({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" }, c.concat("lantern", "seats", "screen1.map"), 3, "Every directory is now a hit."),
            frame({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-done" }, c.concat("lantern", "seats", "screen1.map"), 3, "The file is found without asking ext4 at all."),
            frame({ 5: "is-out" }, c.concat("lantern", "seats", "screen1.map", "screen4.map: none"), 4, "A request for <code>screen4.map</code> misses once. ext4 says no, and a <b>negative</b> dentry is stored."),
            frame({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" }, c.concat("lantern", "seats", "screen1.map", "screen4.map: none"), 4, "<b>Conclusion.</b> The file system is asked only for names the cache has not seen, including names that do not exist."),
        ];
    },
};

VIZ["t57-q-hidden"] = {
    title: "A Forgotten Mount Hides the Seat Map",
    legend: [["lg-act", "visible on top"], ["lg-idle", "hidden"], ["lg-done", "restored"]],
    build() {
        const frame = (top, under, sees, note) => ({
            stage: stackHTML(
                rowHTML("mounted on seats/", top),
                rowHTML("ext4 directory seats/", under),
                rowHTML("boxoffice sees", [sees]),
            ),
            note,
        });
        const map = { t: "screen1.map", c: "is-done" };
        const hid = { t: "screen1.map (hidden)", c: "is-ghost" };
        const tmp = { t: "empty tmpfs", c: "is-act" };
        return [
            frame(["nothing"], [map], map, "Before the test, <code>seats/</code> is a plain ext4 directory."),
            frame([tmp], [map], map, "Somebody runs <code>mount -t tmpfs</code> on the directory."),
            frame([tmp], [hid], { t: "empty directory", c: "is-out" }, "Every lookup of <code>seats</code> now crosses into the tmpfs."),
            frame([tmp], [hid], { t: "no seat map", c: "is-out" }, "<code>boxoffice</code> reports that the map is missing."),
            frame([tmp], [hid], { t: "type: tmpfs", c: "is-act" }, "<code>findmnt -T seats</code> shows the wrong file system type. The cause is a mount."),
            frame(["nothing"], [map], map, "<code>umount seats</code> removes the cover."),
            frame(["nothing"], [map], { t: "screen1.map, 120 bytes", c: "is-done" }, "<b>Conclusion.</b> The file was never touched. A mount changes what a path means, not what is on disk."),
        ];
    },
};

VIZ["t57-q-overlay"] = {
    title: "Where Do the Writes Go?",
    legend: [["lg-act", "being written"], ["lg-done", "stored"], ["lg-out", "large copy or hidden"]],
    options: [
        { value: "guess", label: "Only changed bytes (wrong)" },
        { value: "copyup", label: "Whole-file copy-up" },
        { value: "volume", label: "Data on a volume" },
    ],
    build(option = "guess") {
        const vol = option === "volume";
        const frame = (upper, data, note) => ({
            stage: stackHTML(
                rowHTML("upper layer", upper),
                rowHTML(vol ? "volume (ordinary directory)" : "lower layers (read-only)", data),
            ),
            note,
        });
        const base = ["boxoffice.conf", "bookings.log 2 GB", "screen3.map"];
        const none = [{ t: "empty", c: "is-ghost" }];
        if (option === "guess") {
            const rec = { t: "64 bytes?", c: "is-act" };
            return [
                frame(none, base, "The guess: upper stores only what changed."),
                frame(none, [{ t: base[0], c: "is-act" }, base[1], base[2]], "Reading <code>boxoffice.conf</code> writes nothing."),
                frame([rec], base, "The guess says one 64-byte piece lands in upper."),
                frame([{ t: "a piece of a file?", c: "is-out" }], base, "But a file in upper is a complete file. overlayfs has no format for a piece of one."),
                frame([{ t: "bookings.log: 64 bytes only", c: "is-out" }], base, "Such a file would hide the whole log below it and lose 2 GB of bookings."),
                frame([{ t: "bookings.log 2 GB + 64 B", c: "is-done" }], base, "<b>Conclusion.</b> The real system must copy the whole file first."),
            ];
        }
        if (option === "copyup") {
            const log = { t: "bookings.log 2 GB + 64 B", c: "is-done" };
            const white = { t: "whiteout screen3.map", c: "is-out" };
            return [
                frame(none, base, "The container starts with an empty upper layer."),
                frame(none, [{ t: base[0], c: "is-act" }, base[1], base[2]], "A read is served from the lower layer. Nothing is copied."),
                frame([{ t: "copying 2 GB", c: "is-out" }], [base[0], { t: base[1], c: "is-act" }, base[2]], "Opening the log to append triggers <b>copy-up</b> of the whole file."),
                frame([log], base, "Then the 64-byte record is added to the upper copy."),
                frame([log, white], [base[0], base[1], { t: "screen3.map (hidden)", c: "is-ghost" }], "The delete adds a whiteout. The lower file stays."),
                frame([{ t: "about 2 GB copied", c: "is-out" }, white], [base[0], base[1], { t: "screen3.map (hidden)", c: "is-ghost" }], "<b>Conclusion.</b> Upper holds about 2 GB plus a tiny marker, for a 64-byte change."),
            ];
        }
        const data = (x) => ["bookings.log " + x, "screen3.map"];
        return [
            frame(none, data("2 GB"), "The log and seat maps live on a volume mounted at <code>/var/lib/lantern</code>."),
            frame([{ t: "empty: config read from image", c: "is-act" }], data("2 GB"), "Reading the config still comes from the image."),
            frame(none, [{ t: "bookings.log 2 GB", c: "is-act" }, "screen3.map"], "The append goes straight to the volume. No copy-up."),
            frame(none, [{ t: "bookings.log 2 GB + 64 B", c: "is-done" }, "screen3.map"], "Only 64 bytes are added."),
            frame(none, [{ t: "bookings.log 2 GB + 64 B", c: "is-done" }], "The delete removes the file for real. No whiteout."),
            frame([{ t: "still empty", c: "is-done" }], [{ t: "bookings.log 2 GB + 64 B", c: "is-done" }], "<b>Conclusion.</b> Changing data on a volume costs what you write and survives the container."),
        ];
    },
};

VIZ["t57-q-beneath"] = {
    title: "Three Ways to Open a Poster Name",
    legend: [["lg-act", "current step"], ["lg-out", "unsafe or refused"], ["lg-done", "safe result"]],
    options: [
        { value: "text", label: "Check the text" },
        { value: "real", label: "Resolve, then open" },
        { value: "beneath", label: "RESOLVE_BENEATH" },
    ],
    build(option = "text") {
        const frame = (link, step, result, note) => ({
            stage: stackHTML(
                rowHTML("posters/new.png", [link]),
                rowHTML("boxoffice", [step]),
                rowHTML("result", [result]),
            ),
            note,
        });
        const evil = { t: "link to ../secret.conf", c: "is-out" };
        const fine = { t: "regular file", c: "is-done" };
        const wait = "not yet";
        if (option === "text") {
            return [
                frame(evil, "receives the name", wait, "The request asks for <code>new.png</code>."),
                frame(evil, { t: "joins the strings", c: "is-act" }, wait, "The program builds <code>posters/new.png</code>."),
                frame(evil, { t: "prefix test", c: "is-act" }, "passes", "The string starts with the folder's path, so the test passes."),
                frame(evil, { t: "open()", c: "is-act" }, "walking", "<code>open</code> walks the path and meets the link."),
                frame(evil, { t: "open()", c: "is-act" }, { t: "secret.conf opened", c: "is-out" }, "The link leads outside the folder."),
                frame(evil, "replies", { t: "config sent", c: "is-out" }, "<b>Conclusion.</b> Testing the string says nothing about where the walk ends."),
            ];
        }
        if (option === "real") {
            return [
                frame(fine, "receives the name", wait, "This time <code>new.png</code> is an ordinary file at first."),
                frame(fine, { t: "realpath()", c: "is-act" }, "inside posters", "Walk 1 finds it inside the folder."),
                frame(fine, { t: "prefix test", c: "is-act" }, "passes", "The check is correct at this moment."),
                frame(evil, "between two calls", "passes (stale)", "Before the open, another process replaces the file with a link."),
                frame(evil, { t: "open()", c: "is-act" }, { t: "secret.conf opened", c: "is-out" }, "Walk 2 follows the new link."),
                frame(evil, "replies", { t: "config sent", c: "is-out" }, "<b>Conclusion.</b> Two walks leave a gap between check and use."),
            ];
        }
        return [
            frame(evil, "opens posters/ once", wait, "The folder is opened first and becomes the fence."),
            frame(evil, { t: "openat2()", c: "is-act" }, wait, "The name is resolved beneath that descriptor, in one call."),
            frame(evil, { t: "kernel reads the link", c: "is-act" }, "walking", "The walk meets <code>../secret.conf</code>."),
            frame(evil, { t: "step would leave posters", c: "is-out" }, "stopped", "The kernel sees the step go above the starting directory."),
            frame(evil, "gets EXDEV", { t: "refused", c: "is-done" }, "No descriptor is created."),
            frame(evil, "replies 404", { t: "nothing leaked", c: "is-done" }, "<b>Conclusion.</b> The check happens during the walk, so there is no gap."),
        ];
    },
};
    }

    // ── Topic 58: Crash Consistency: fsck, Journaling, Copy-on-Write and Log-Structured Designs ──
    {
VIZ["t58-journal"] = {
    title: "An Append Through the Journal (data=ordered)",
    legend: [["lg-act", "being written"], ["lg-done", "safely stored"], ["lg-out", "lost"]],
    build() {
        const d = v => ({ t: v, c: "is-done" }), a = v => ({ t: v, c: "is-act" });
        const f = (mem, log, home, verdict, note) => ({
            stage: stackHTML(rowHTML("memory", mem), rowHTML("journal", log), rowHTML("home", home), rowHTML("crash now gives", [verdict])),
            note,
        });
        const old = { t: "old file", c: "is-cmp" }, neu = { t: "new file", c: "is-done" };
        const oldHome = ["I[v1]", "B[v1]", "block free"];
        return [
            f(["record 449"], ["empty"], oldHome, old, "The log has 448 records, 28,672 bytes. Mira's record is in memory only."),
            f([a("Db"), a("I[v2]"), a("B[v2]")], ["empty"], oldHome, old, "Three blocks must change: data, inode and bitmap."),
            f(["I[v2]", "B[v2]"], ["empty"], ["I[v1]", "B[v1]", a("Db")], old, "Ordered mode writes the data block to its home first."),
            f(["I[v2]", "B[v2]"], [a("begin"), a("I[v2]"), a("B[v2]")], ["I[v1]", "B[v1]", d("Db")], old, "The new inode and bitmap go to the journal."),
            f(["I[v2]", "B[v2]"], [d("begin"), d("I[v2]"), d("B[v2]")], ["I[v1]", "B[v1]", d("Db")], old, "No commit block yet. Replay would throw this transaction away."),
            f(["I[v2]", "B[v2]"], [d("begin"), d("I[v2]"), d("B[v2]"), a("commit")], ["I[v1]", "B[v1]", d("Db")], old, "After a flush, the commit block is written. Until it is stored, the old state still counts."),
            f(["I[v2]", "B[v2]"], [d("begin"), d("I[v2]"), d("B[v2]"), d("commit")], ["I[v1]", "B[v1]", d("Db")], neu, "The commit block is stored. From here on, replay produces the new file."),
            f(["nothing pending"], [d("begin"), d("I[v2]"), d("B[v2]"), d("commit")], [a("I[v2]"), "B[v1]", d("Db")], neu, "Checkpoint begins. A half-done checkpoint is fine: replay writes both again."),
            f(["nothing pending"], [d("begin"), d("I[v2]"), d("B[v2]"), d("commit")], [d("I[v2]"), d("B[v2]"), d("Db")], neu, "Both metadata blocks are home."),
            f(["nothing pending"], ["free"], [d("I[v2]"), d("B[v2]"), d("Db")], neu, "<b>Conclusion.</b> The journal space is reused. The commit block was the single write that decided."),
        ];
    },
};

VIZ["t58-q-fsck"] = {
    title: "Reading the Sign in a Bitmap Difference",
    legend: [["lg-act", "being compared"], ["lg-out", "disagrees"], ["lg-done", "repaired"]],
    options: [{ value: "a", label: "Image a: +1292" }, { value: "b", label: "Image b: -1292" }],
    build(option = "a") {
        const a = option === "a";
        const f = (ptr, bit, extra, note) => ({
            stage: stackHTML(rowHTML("inode points to", ptr), rowHTML("bitmap says", [bit]), rowHTML("e2fsck", [extra])),
            note,
        });
        const ptr = a ? ["1291", "1292"] : ["1291"];
        const hot = a ? ["1291", { t: "1292", c: "is-act" }] : [{ t: "1291", c: "is-act" }];
        const bad = a ? { t: "1292 free", c: "is-out" } : { t: "1292 used", c: "is-out" };
        const good = a ? { t: "1292 used", c: "is-done" } : { t: "1292 free", c: "is-done" };
        return [
            f(ptr, "not read yet", "starts", "The power failed between the writes of one append."),
            f(hot, "not read yet", "pass 1", "The check first collects every block that an inode points to."),
            f(ptr, bad, "compare", a ? "The bitmap calls 1292 free, yet the file points to it." : "The bitmap calls 1292 used, yet no inode points to it."),
            f(ptr, bad, { t: a ? "+1292" : "-1292", c: "is-act" }, a ? "A plus sign: the bit should be set." : "A minus sign: the bit should be cleared."),
            f(ptr, bad, a ? "risk: given out twice" : "harm: space leak", a ? "Left alone, another file could receive the same block." : "Left alone, the block is never used again."),
            f(ptr, good, { t: "fixed", c: "is-done" }, "The repair changes the bitmap and leaves the inode's pointers as they are."),
            f(ptr, good, { t: "exit 1", c: "is-done" }, a ? "<b>Conclusion.</b> Metadata now agrees. Whether block 1292 holds Mira's record must be checked in the file itself." : "<b>Conclusion.</b> The leaked block is free again. The file never received the append."),
        ];
    },
};

VIZ["t58-q-modes"] = {
    title: "Power Fails: Which File Comes Back?",
    legend: [["lg-act", "just stored"], ["lg-done", "old or new, correct"], ["lg-out", "stale bytes"]],
    options: [{ value: "writeback", label: "data=writeback" }, { value: "ordered", label: "data=ordered" }, { value: "journal", label: "data=journal" }],
    build(option = "writeback") {
        const steps = { writeback: ["J", "C", "Db"], ordered: ["Db", "J", "C"], journal: ["J+Db", "C", "Db home"] }[option];
        const names = { "J": "inode and bitmap logged", "C": "commit block", "Db": "data block home", "J+Db": "data and metadata logged", "Db home": "data copied home" };
        const frames = [{ stage: stackHTML(rowHTML("order", steps), rowHTML("stored", ["nothing"])), note: `Mode <code>${option}</code>. The append is about to start.` }];
        for (let done = 0; done <= steps.length; done++) {
            const have = steps.slice(0, done);
            const committed = have.includes("C");
            const data = option === "journal" ? committed : have.includes("Db");
            const res = !committed ? { t: "old file", c: "is-done" } : data ? { t: "new file", c: "is-done" } : { t: "new size, stale bytes", c: "is-out" };
            const view = stackHTML(rowHTML("order", steps.map((s, i) => ({ t: s, c: i === done - 1 ? "is-act" : i < done ? "is-done" : "is-ghost" }))), rowHTML("stored", [done ? names[steps[done - 1]] : "nothing"]), rowHTML("after reboot", [res]));
            frames.push({ stage: view, note: done ? `Crash after ${done} step${done > 1 ? "s" : ""}: ${committed ? "the transaction is replayed." : "no commit, so the old file remains."}` : "Crash before anything is stored: the old file remains." });
        }
                const final = { t: "new file", c: "is-done" };
        const end = { writeback: "Because the commit may beat the data, a crash in between shows stale bytes.", ordered: "The data is always home before the commit, so you get the old or the new file.", journal: "One commit covers data and metadata, at the price of writing the data twice." }[option];
        frames.push({ stage: stackHTML(rowHTML("order", steps.map(s => ({ t: s, c: "is-done" }))), rowHTML("after reboot", [final]), rowHTML("verdict", [option === "writeback" ? { t: "can show stale data", c: "is-out" } : { t: "old or new", c: "is-done" }])), note: `<b>Conclusion.</b> ${end}` });
        return frames;
    },
};

VIZ["t58-q-clean"] = {
    title: "What Does One Free Segment Cost?",
    legend: [["lg-act", "victim"], ["lg-done", "free or copied"]],
    options: [{ value: "even", label: "6, 6, 6, 6 live" }, { value: "mixed", label: "2, 1, 6, 7 live" }],
    build(option = "even") {
        const live = option === "even" ? [6, 6, 6, 6] : [2, 1, 6, 7];
        const k = option === "even" ? 4 : 2;
        const order = live.map((n, i) => [n, i]).sort((x, y) => x[0] - y[0]).slice(0, k).map(x => x[1]);
        const freed = new Set();
        let copied = 0;
        const view = (active, ...extra) => {
            const seg = live.map((n, i) => rowHTML(`segment ${i + 1}`, [freed.has(i) ? { t: "free", c: "is-done" } : { t: `${n} of 8 live`, c: i === active ? "is-act" : "" }]));
            return stackHTML(...seg, rowHTML("copied so far", [`${copied} blocks`]), ...extra);
        };
        const frames = [{ stage: view(-1), note: "Four segments of 8 blocks. None is free." }];
        frames.push({ stage: view(-1, rowHTML("victims", order.map(i => ({ t: `segment ${i + 1}`, c: "is-act" })))), note: `The cleaner picks the emptiest first: ${k} victims.` });
        order.forEach(i => {
            frames.push({ stage: view(i), note: `Read segment ${i + 1}. Its ${live[i]} live blocks must be kept.` });
            copied += live[i];
            freed.add(i);
            frames.push({ stage: view(-1), note: `Its live blocks join the end of the log, and segment ${i + 1} is free.` });
        });
        const used = Math.ceil(copied / 8);
        frames.push({ stage: view(-1, rowHTML("new segments used", [`${used}`])), note: `The copies fill ${used} segment${used > 1 ? "s" : ""}.` });
        frames.push({ stage: view(-1, rowHTML("net gain", [{ t: `${k - used} segment`, c: "is-done" }])), note: `<b>Conclusion.</b> ${copied} blocks were copied to gain ${k - used} free segment.` });
        return frames;
    },
};
    }

    // ── Topic 59: Durable Writes: fsync, rename and I/O Errors ──
    {
const t59Layers = (cache, disk, lines, at, pill) => splitHTML(
    stackHTML(rowHTML("page cache", cache.length ? cache : [{ t: "empty", c: "is-ghost" }]), rowHTML("disk", disk)),
    "steps", lines, at < 0 ? {} : { [at]: "is-act" }, pill || null);
const t59Old = { t: "name → old map", c: "is-done" };
const t59Tmp = { t: "tmp: new data", c: "is-act" };

VIZ["t59-replace-crash"] = {
    title: "Atomic Replace, Step by Step, With a Power Cut in Mind",
    legend: [["lg-act", "changing"], ["lg-done", "safe on disk"], ["lg-out", "lost if power fails"]],
    build() {
        const L = ["open screen1.map.tmp", "write new map", "fsync(tmp)", "rename(tmp, map)", "fsync(directory)", "reply OK"];
        const f = (cache, disk, at, note, pill) => ({ stage: t59Layers(cache, disk, L, at, pill), note });
        const newIno = { t: "tmp data", c: "is-done" };
        return [
            f([], [t59Old], -1, "The old map is on disk. We want to replace it."),
            f([{ t: "tmp: empty", c: "is-act" }], [t59Old], 0, "<code>open</code> creates a second file beside it, in the same directory."),
            f([t59Tmp], [t59Old], 1, "<code>write()</code> returns. The new bytes are only in RAM.", ["cut now: old map", "is-done"]),
            f([t59Tmp], [t59Old], 2, "<code>fsync</code> starts: data and size go to the drive and its cache is flushed."),
            f([], [t59Old, newIno], 2, "The new data is stable, but the real name still points to the old file."),
            f([{ t: "name → new map", c: "is-out" }], [t59Old, newIno], 3, "<code>rename</code> switches the name at once for every running program.", ["cut now: old or new", "is-cmp"]),
            f([{ t: "name → new map", c: "is-out" }], [t59Old, newIno], 4, "The directory change is still only in RAM, so <code>fsync</code> the directory.", ["cut now: old or new", "is-cmp"]),
            f([], [{ t: "name → new map", c: "is-done" }], 4, "The new name is on disk. The old data can be freed."),
            f([], [{ t: "name → new map", c: "is-done" }], 5, "Only now does <code>boxoffice</code> answer.", ["cut now: new", "is-done"]),
            f([], [{ t: "name → new map", c: "is-done" }], -1, "<b>Conclusion.</b> Data first, then the name, then the directory, then the reply."),
        ];
    },
};

VIZ["t59-q-power"] = {
    title: "What Does Each Crash Test Lose?",
    legend: [["lg-act", "in RAM"], ["lg-done", "on disk"], ["lg-out", "lost"]],
    options: [{ value: "kill", label: "kill -9, no flush" }, { value: "cut", label: "Power cut, no flush" }, { value: "flush", label: "Power cut, flushed" }],
    build(option = "kill") {
        const L = {
            kill: ["write(record)", "reply 200 OK", "kill -9", "restart program"],
            cut: ["write(record)", "reply 200 OK", "power cut", "reboot"],
            flush: ["write(record)", "fdatasync", "reply 200 OK", "power cut", "reboot"],
        }[option];
        const rec = { t: "B-000417", c: "is-act" }, done = { t: "B-000417", c: "is-done" };
        const empty = { t: "older records", c: "is-ghost" };
        const f = (c, d, at, note) => ({ stage: t59Layers(c, [d], L, at), note });
        const start = [f([], empty, -1, "The test books F7."), f([rec], empty, 0, "The record is in the page cache.")];
        if (option === "kill") return start.concat([
            f([rec], empty, 1, "The reply goes out. The disk has nothing yet."),
            f([rec], empty, 2, "The process dies. The page cache belongs to the kernel and stays."),
            f([rec], empty, 3, "The restarted program reads the file and finds the record in the cache."),
            f([], done, -1, "<b>Conclusion.</b> Later the kernel writes it back anyway. The test passes with or without a flush."),
        ]);
        if (option === "cut") return start.concat([
            f([rec], empty, 1, "The reply goes out. The disk has nothing yet."),
            f([{ t: "erased", c: "is-out" }], empty, 2, "In this run the power fails before writeback."),
            f([], { t: "no record", c: "is-out" }, 3, "After the reboot the booking does not exist."),
            f([], { t: "answered: yes, stored: no", c: "is-out" }, -1, "<b>Conclusion.</b> This test fails, as it should."),
        ]);
        return start.concat([
            f([rec], empty, 1, "<code>fdatasync</code> waits for the drive."),
            f([], done, 2, "The record is stable. Only now does the reply go out."),
            f([], done, 3, "The power fails. RAM is erased."),
            f([], done, 4, "After the reboot the record is there."),
            f([], done, -1, "<b>Conclusion.</b> The promise was made after the flush, so it holds."),
        ]);
    },
};

VIZ["t59-q-replace"] = {
    title: "Which Order: Log or Seat Map First?",
    legend: [["lg-act", "only in RAM"], ["lg-done", "on disk"], ["lg-out", "bad state"]],
    options: [{ value: "none", label: "Map first, no flush" }, { value: "both", label: "Map first, flush both" }, { value: "log", label: "Log, flush, map" }],
    build(option = "none") {
        const map = (c) => ({ t: "map: F7 sold", c }), log = (c) => ({ t: "log: B-000417", c });
        const ghost = { t: "nothing new", c: "is-ghost" };
        const L = {
            none: ["write map", "write log", "power cut"],
            both: ["write map", "fdatasync map", "write log", "fdatasync log"],
            log: ["write log", "fdatasync log", "write map"],
        }[option];
        const f = (c, d, at, note) => ({ stage: t59Layers(c, d.length ? d : [ghost], L, at), note });
        if (option === "none") return [
            f([], [], -1, "Neither change is made yet."),
            f([map("is-act")], [], 0, "The map byte changes in RAM."),
            f([map("is-act"), log("is-act")], [], 1, "The record is appended in RAM."),
            f([log("is-act")], [map("is-out")], -1, "Writeback happens to write the map page first."),
            f([], [map("is-out")], 2, "The power fails before the log page is written."),
            f([], [map("is-out")], -1, "<b>Conclusion.</b> A seat is sold and no record says to whom."),
        ];
        if (option === "both") return [
            f([], [], -1, "Neither change is made yet."),
            f([map("is-act")], [], 0, "The map byte changes in RAM."),
            f([], [map("is-out")], 1, "The map is now durable, and alone. A cut here leaves a seat with no owner."),
            f([log("is-act")], [map("is-out")], 2, "The record is appended in RAM. The bad window is still open."),
            f([], [map("is-done"), log("is-done")], 3, "Both are durable."),
            f([], [map("is-done"), log("is-done")], -1, "<b>Conclusion.</b> Two flushes, and there is still a moment when the files disagree for good."),
        ];
        return [
            f([], [], -1, "Neither change is made yet."),
            f([log("is-act")], [], 0, "The record is appended in RAM."),
            f([], [log("is-done")], 1, "The booking now exists. This is the commit point."),
            f([map("is-act")], [log("is-done")], 2, "The map is updated in RAM, with no flush."),
            f([{ t: "erased", c: "is-out" }], [log("is-done")], -1, "A power cut loses the map update only."),
            f([], [log("is-done"), map("is-done")], -1, "<b>Conclusion.</b> Start-up rebuilds the map from the log. One flush, and every crash state can be repaired."),
        ];
    },
};

VIZ["t59-q-group"] = {
    title: "How Many Flushes for Eight Bookings?",
    legend: [["lg-act", "flushing"], ["lg-done", "answered"], ["lg-cmp", "written, waiting"]],
    options: [{ value: "sync", label: "fsyncSync each" }, { value: "async", label: "async each" }, { value: "group", label: "group of 8" }],
    build(option = "sync") {
        const each = option !== "group";
        const row = (done, act, wait) => Array.from({ length: 8 }, (_, i) => ({ t: "B" + (i + 1), c: i < done ? "is-done" : act.includes(i) ? "is-act" : i < wait ? "is-cmp" : "is-ghost" }));
        const f = (cells, info, note) => ({ stage: stackHTML(rowHTML("bookings", cells), rowHTML("so far", [info])), note });
        if (!each) return [
            f(row(0, [], 0), "0 flushes", "Eight bookings arrive together."),
            f(row(0, [], 2), "0 flushes", "Two records are appended and wait."),
            f(row(0, [], 5), "0 flushes", "Three more join."),
            f(row(0, [], 8), "0 flushes", "All eight are written. Nobody is answered yet."),
            f(row(0, [0, 1, 2, 3, 4, 5, 6, 7], 8), "flush 1 running", "One <code>datasync</code> starts after all eight writes returned."),
            f(row(8, [], 8), "1 flush, 2 ms", "All eight are answered."),
            f(row(8, [], 8), "120 seats: 15 flushes, 30 ms", "<b>Conclusion.</b> Group commit shares the flush without weakening the promise."),
        ];
        const sync = option === "sync";
        const cost = sync ? 7 : 2;
        const frames = [f(row(0, [], 0), "0 flushes", "Eight bookings arrive together.")];
        for (const n of [1, 2, 3, 4, 8]) {
            frames.push(f(row(n, [], sync ? n : 8), n + " flushes, " + n * cost + (sync ? " ms blocked" : " ms of disk"),
                sync ? "Booking " + n + " is done. The event loop stood still during each flush." : "Flush " + n + " is done. Meanwhile the event loop was free to compute."));
        }
        frames.push(f(row(8, [], 8), sync ? "120 seats: 840 ms blocked" : "120 seats: 240 ms of flushing", sync ? "<b>Conclusion.</b> CPU time and flush time add up on one thread: about 142 bookings per second." : "<b>Conclusion.</b> The loop is free, but the disk still does one flush per booking."));
        return frames;
    },
};

VIZ["t59-q-eio"] = {
    title: "Retry or Give Up After EIO?",
    legend: [["lg-act", "current"], ["lg-done", "good copy"], ["lg-out", "bad or lost"]],
    options: [{ value: "retry", label: "Retry fsync" }, { value: "fail", label: "Fail the job" }],
    build(option = "retry") {
        const retry = option === "retry";
        const L = retry ? ["write backup.new", "fsync: EIO", "fsync: 0", "rename over backup"] : ["write backup.new", "fsync: EIO", "remove backup.new", "exit 1 and alert"];
        const good = { t: "old, good", c: "is-done" };
        const f = (tmp, bak, at, note) => ({ stage: splitHTML(stackHTML(rowHTML("backup.new", [tmp]), rowHTML("backup", [bak])), "nightly", L, at < 0 ? {} : { [at]: "is-act" }), note });
        const none = { t: "not there", c: "is-ghost" }, ram = { t: "in page cache", c: "is-act" }, lost = { t: "page lost", c: "is-out" };
        const start = [
            f(none, good, -1, "Last night's backup is good."),
            f(ram, good, 0, "Tonight's copy is written to RAM."),
            f(lost, good, 1, "The disk rejects the write. <code>fsync</code> returns <code>EIO</code>, once."),
        ];
        return start.concat(retry ? [
            f(lost, good, 2, "The retry has nothing to write, so it returns 0."),
            f(none, { t: "damaged", c: "is-out" }, 3, "The damaged file replaces the good one."),
            f(none, { t: "damaged", c: "is-out" }, -1, "<b>Conclusion.</b> A successful retry proves nothing."),
        ] : [
            f(none, good, 2, "The temporary file cannot be trusted, so it goes."),
            f(none, good, 3, "A person is told, and the next run starts from the source."),
            f(none, good, -1, "<b>Conclusion.</b> Keep the old copy until a new one is flushed without error."),
        ]);
    },
};
    }

    // ── Topic 60: File Systems Compared: ext4, XFS, Btrfs, ZFS, NTFS and APFS ──
    {
VIZ["t60-cow-write"] = {
    title: "Copy-on-Write Overwrite With a Snapshot",
    legend: [["lg-act", "being written"], ["lg-done", "live tree"], ["lg-cmp", "kept by the snapshot"]],
    build() {
        const nodes = {
            snap: { x: 20, y: 30, w: 100, h: 40, label: "snapshot" },
            live: { x: 20, y: 100, w: 100, h: 40, label: "live" },
            r1: { x: 190, y: 30, w: 110, h: 40, label: "root v1" },
            r2: { x: 190, y: 170, w: 110, h: 40, label: "root v2" },
            b: { x: 400, y: 30, w: 150, h: 40, label: "B: F7 free" },
            a: { x: 400, y: 100, w: 150, h: 40, label: "A: F6 free" },
            b2: { x: 400, y: 170, w: 150, h: 40, label: "B2: F7 sold" },
        };
        const edges = [{ a: "live", b: "r1" }, { a: "live", b: "r2" }, { a: "snap", b: "r1" }, { a: "r1", b: "a" }, { a: "r1", b: "b" }, { a: "r2", b: "a" }, { a: "r2", b: "b2" }];
        const none = { "live>r2": "hide", "snap>r1": "hide", "r2>a": "hide", "r2>b2": "hide" };
        const at = (n, e) => scene(570, 230, nodes, edges, { n: { r2: "hide", b2: "hide", snap: "hide", ...n }, e: { ...none, ...e } });
        const snapOn = { snap: "n-cmp" };
        const kept = { "snap>r1": "e-idle" };
        return [
            { stage: at({}, { "live>r1": "e-done", "r1>a": "e-done", "r1>b": "e-done" }), note: "A small tree: the root points to two data blocks, A and B." },
            { stage: at(snapOn, { "live>r1": "e-done", "r1>a": "e-done", "r1>b": "e-done", ...kept }), note: "Take a <b>snapshot</b>: one more pointer to the same root. No data is copied." },
            { stage: at({ ...snapOn, b2: "n-act" }, { "live>r1": "e-done", "r1>a": "e-done", "r1>b": "e-done", ...kept }), note: "F7 is sold. Block B is in use, so the new contents go to a free block, B2." },
            { stage: at({ ...snapOn, b2: "n-done", r2: "n-act" }, { "live>r1": "e-done", "r1>a": "e-done", "r1>b": "e-done", "r2>a": "e-act", "r2>b2": "e-act", ...kept }), note: "The parent changed, so it is copied too: <b>root v2</b> points to A and B2." },
            { stage: at({ ...snapOn, b2: "n-done", r2: "n-done" }, { "live>r1": "e-done", "r2>a": "e-idle", "r2>b2": "e-idle", ...kept }), note: "A crash now is harmless: <code>live</code> still points to the complete old tree." },
            { stage: at({ ...snapOn, b2: "n-done", r2: "n-done", live: "n-act" }, { "live>r1": "hide", "live>r2": "e-act", "r2>a": "e-done", "r2>b2": "e-done", ...kept }), note: "One pointer switch makes the whole change visible at once." },
            { stage: at({ ...snapOn, b2: "n-done", r2: "n-done", r1: "n-cmp", b: "n-cmp" }, { "live>r1": "hide", "live>r2": "e-done", "r2>a": "e-done", "r2>b2": "e-done", "r1>a": "e-idle", "r1>b": "e-idle", ...kept }), note: "The snapshot still reaches root v1 and B, so they are not freed." },
            { stage: at({ b2: "n-done", r2: "n-done", r1: "hide", b: "hide" }, { "live>r1": "hide", "live>r2": "e-done", "r2>a": "e-done", "r2>b2": "e-done", "r1>a": "hide", "r1>b": "hide" }), note: "Delete the snapshot: nothing points to root v1 or B any more, so their space is free." },
            { stage: at({ b2: "n-done", r2: "n-done", r1: "hide", b: "hide", a: "n-done" }, { "live>r1": "hide", "live>r2": "e-done", "r2>a": "e-done", "r2>b2": "e-done", "r1>a": "hide", "r1>b": "hide" }), note: "<b>Conclusion.</b> CoW never overwrites a live block, so crash safety and cheap snapshots come from the same rule." },
        ];
    },
};

VIZ["t60-q-choose"] = {
    title: "Choosing for lantern-01",
    legend: [["lg-act", "checking"], ["lg-done", "met"], ["lg-out", "problem"]],
    options: [{ value: "list", label: "Longest feature list" }, { value: "needs", label: "Start from needs" }],
    build(option = "list") {
        const needs = option === "needs";
        const rows = needs
            ? [["survive a power cut", "fsync"], ["survive a dead SSD", "backup elsewhere"], ["undo a delete", "kept backups"], ["clone, shrink", "not needed"]]
            : [["checksums", "no second copy"], ["snapshots", "nobody manages them"], ["compression", "not asked for"], ["seat map bytes", "CoW on each rewrite"]];
        const frames = [];
        const draw = (shown, active, choice, note) => frames.push({
            stage: stackHTML(...rows.map(([k, v], i) => rowHTML(k, i < shown ? [{ t: v, c: needs ? "is-done" : "is-out" }] : [{ t: i === active ? "checking" : "?", c: i === active ? "is-act" : "is-ghost" }])), rowHTML("choice", [choice])),
            note,
        });
        const open = { t: "not yet", c: "is-ghost" };
        draw(0, -1, open, needs ? "Start with what must not happen." : "Start with everything Btrfs offers.");
        rows.forEach(([k], i) => {
            draw(i, i, open, "Look at <b>" + k + "</b>.");
            draw(i + 1, -1, open, needs ? "This is covered without any special file system feature." : "The feature brings a gap or a cost here.");
        });
        draw(4, -1, needs ? { t: "ext4", c: "is-done" } : { t: "Btrfs, unmanaged", c: "is-out" }, needs ? "<b>Conclusion.</b> ext4 meets every need, so the default stays." : "<b>Conclusion.</b> A long feature list is not a reason: choose from needs.");
        return frames;
    },
};

VIZ["t60-q-extents"] = {
    title: "Mapping a 2 GB File",
    legend: [["lg-act", "new step"], ["lg-done", "counted"]],
    options: [{ value: "map", label: "Block map" }, { value: "ext", label: "Extents" }],
    build(option = "map") {
        const steps = option === "map"
            ? [["data blocks", "488,282", "0", "Cut 2,000,000,000 bytes into 4 KiB blocks."], ["direct", "12 mapped", "0", "The inode holds 12 pointers itself."], ["single indirect", "1,024 mapped", "1", "One indirect block maps the next 1,024."], ["left over", "487,246", "1", "The rest needs a double indirect tree."], ["second level", "476 blocks", "477", "487,246 / 1,024 rounds up to 476 blocks."], ["double root", "1 block", "478", "One more block points at those 476."]]
            : [["data blocks", "488,282", "0", "Cut 2,000,000,000 bytes into 4 KiB blocks."], ["one extent", "32,768 blocks", "0", "One extent covers up to 128 MiB."], ["extents needed", "15", "0", "488,282 / 32,768 rounds up to 15."], ["inline room", "4", "0", "15 do not fit in the inode."], ["leaf block", "holds 340", "1", "ext4 adds one leaf block and lists all 15 there."], ["inode", "points to leaf", "1", "The inode now holds a pointer to the leaf."]];
        const frames = [{ stage: stackHTML(rowHTML("file", ["2 GB"]), rowHTML("metadata blocks", ["0"])), note: "How much bookkeeping does this file need?" }];
        steps.forEach((st, i) => frames.push({
            stage: stackHTML(rowHTML("file", ["2 GB"]), ...steps.slice(0, i + 1).map((p, j) => rowHTML(p[0], [{ t: p[1], c: j === i ? "is-act" : "is-done" }])), rowHTML("metadata blocks", [st[2]])),
            note: st[3],
        }));
        const last = steps[steps.length - 1];
        frames.push({ stage: stackHTML(rowHTML("file", ["2 GB"]), rowHTML("metadata blocks", [{ t: last[2], c: "is-done" }])), note: "<b>Conclusion.</b> " + (option === "map" ? "One pointer per block costs 478 blocks." : "Extents need 1 block, if the runs are long.") });
        return frames;
    },
};

VIZ["t60-q-reflink"] = {
    title: "What a Copy Costs on Disk",
    legend: [["lg-act", "copying"], ["lg-done", "shared"], ["lg-out", "refused or wasted"]],
    options: [{ value: "plain", label: "Plain copy" }, { value: "auto", label: "reflink=auto on XFS" }],
    build(option = "plain") {
        const clone = option === "auto";
        const s = (names, blocks, use, note) => ({ stage: stackHTML(rowHTML("files", names), rowHTML("disk blocks", blocks), rowHTML("space used", [use])), note });
        const one = [{ t: "data 1", c: "is-done" }];
        const src = "cache/app.tar";
        const dst = "work/app.tar";
        const two = [{ t: "data 1", c: "is-done" }, { t: "data 1 again", c: "is-out" }];
        return [
            s([src], one, "1 copy", "One cached archive, one set of blocks."),
            s([src, { t: dst, c: "is-act" }], one, "1 copy", "<code>cp</code> creates the new name."),
            clone ? s([src, dst], one, "1 copy", "XFS points the new file at the <b>same blocks</b>.")
                : s([src, dst], two, "copying", "Every block is read and written again."),
            clone ? s([src, dst], one, { t: "still 1 copy", c: "is-done" }, "Disk use for data has not grown.")
                : s([src, dst], two, { t: "2 copies", c: "is-out" }, "Disk use for this data has doubled."),
            s([src, { t: dst + " changed", c: "is-act" }], clone ? [{ t: "data 1", c: "is-done" }, { t: "new block", c: "is-act" }] : two, clone ? "1 copy + changed block" : "2 copies", clone ? "A change writes only the changed block elsewhere. The source is untouched." : "A change overwrites part of the second copy."),
            s([src, dst], clone ? [{ t: "data 1", c: "is-done" }, { t: "new block", c: "is-done" }] : two, clone ? { t: "only the difference extra", c: "is-done" } : { t: "full size twice", c: "is-out" }, "<b>Conclusion.</b> " + (clone ? "A reflink costs space only for what differs." : "A plain copy works everywhere but pays the full size each time.")),
        ];
    },
};
    }

    // ── Topic 61: File Locking, Change Notification and Quotas ──
    {
VIZ["t61-flock-life"] = {
    title: "Who Holds the flock on nightly.lock",
    legend: [["lg-act", "acting"], ["lg-done", "holds the lock"], ["lg-out", "refused"]],
    build() {
        const frame = (a, b, c, lock, note) => ({
            stage: stackHTML(rowHTML("run 1", [a]), rowHTML("its child", [b]), rowHTML("run 2", [c]), rowHTML("kernel lock", [lock])),
            note,
        });
        const none = { t: "not started", c: "is-ghost" };
        const free = "free";
        const held1 = { t: "held by description 1", c: "is-done" };
        const holds = { t: "fd 9 → description 1", c: "is-done" };
        const gone = { t: "exited", c: "is-ghost" };
        return [
            frame({ t: "open()", c: "is-act" }, none, none, free, "Run 1 opens the file. This makes open file description 1."),
            frame({ t: "flock LOCK_EX", c: "is-act" }, none, none, held1, "The lock hangs on description 1, not on the process."),
            frame(holds, none, { t: "open()", c: "is-act" }, held1, "Run 2 opens the same file and gets its own description 2."),
            frame(holds, none, { t: "LOCK_NB: refused", c: "is-out" }, held1, "Description 2 conflicts with description 1: <code>EWOULDBLOCK</code>."),
            frame(holds, holds, gone, held1, "Run 1 forks. The child's <code>fd 9</code> points at the <b>same</b> description."),
            frame(gone, holds, none, held1, "Run 1 exits. One descriptor is still open, so the lock stays."),
            frame(gone, holds, { t: "LOCK_NB: refused", c: "is-out" }, held1, "A new run is still refused, although the script has ended."),
            frame(gone, gone, none, free, "The child exits. The last descriptor closes and the lock is released."),
            frame(gone, gone, { t: "flock: granted", c: "is-done" }, { t: "held by description 3", c: "is-done" }, "<b>Conclusion.</b> A <code>flock</code> lives as long as any descriptor of its open file description."),
        ];
    },
};

VIZ["t61-q-nightly"] = {
    title: "Two Nightly Runs and a Crash",
    legend: [["lg-act", "acting"], ["lg-done", "running alone"], ["lg-out", "wrong"]],
    options: [
        { value: "check", label: "Check, then create" },
        { value: "excl", label: "O_EXCL lock file" },
        { value: "flock", label: "flock" },
    ],
    build(option = "check") {
        const f = (a, b, state, note) => ({ stage: stackHTML(rowHTML("run A", [a]), rowHTML("run B", [b]), rowHTML("on disk / kernel", [state])), note });
        const idle = { t: "waiting", c: "is-ghost" };
        const run = { t: "running", c: "is-done" };
        const dead = { t: "killed", c: "is-out" };
        if (option === "check") {
            return [
                f(idle, idle, "no marker", "No marker file exists."),
                f({ t: "exists? no", c: "is-act" }, idle, "no marker", "A asks whether the marker exists."),
                f({ t: "exists? no", c: "is-act" }, { t: "exists? no", c: "is-act" }, "no marker", "B asks before A has created anything."),
                f({ t: "create", c: "is-act" }, "believes it is alone", "marker A", "A creates the marker."),
                f("believes it is alone", { t: "create", c: "is-act" }, "marker B", "B overwrites it. No error is raised."),
                f({ t: "running", c: "is-out" }, { t: "running", c: "is-out" }, "marker B", "<b>Conclusion.</b> Check and create are two steps, so both runs go on."),
            ];
        }
        if (option === "excl") {
            const file = { t: "nightly.lock exists", c: "is-act" };
            return [
                f(idle, idle, "no lock file", "No lock file exists."),
                f({ t: "open 'wx'", c: "is-act" }, idle, file, "A creates the file in one step."),
                f(run, { t: "open 'wx'", c: "is-act" }, file, "B tries the same call."),
                f(run, { t: "EEXIST, exits", c: "is-ghost" }, file, "B is refused. So far so good."),
                f(dead, idle, { t: "nightly.lock stays", c: "is-out" }, "A is killed. Its cleanup never runs."),
                f(dead, { t: "next night: EEXIST", c: "is-out" }, { t: "stale file", c: "is-out" }, "<b>Conclusion.</b> No backup until a person removes the stale file."),
            ];
        }
        const held = { t: "locked by A", c: "is-done" };
        return [
            f(idle, idle, "unlocked", "The lock file exists and is never deleted."),
            f({ t: "flock -n", c: "is-act" }, idle, held, "A takes the lock."),
            f(run, { t: "flock -n", c: "is-act" }, held, "B asks for it."),
            f(run, { t: "refused, exits", c: "is-ghost" }, held, "B is refused at once and exits."),
            f(dead, idle, { t: "unlocked", c: "is-act" }, "A is killed. The kernel closes its descriptors, which releases the lock."),
            f(dead, { t: "next night: running", c: "is-done" }, { t: "locked by B", c: "is-done" }, "<b>Conclusion.</b> <code>flock</code> survives crashes with no repair."),
        ];
    },
};

VIZ["t61-q-close"] = {
    title: "What close(fdB) Does to the Lock",
    legend: [["lg-act", "this step"], ["lg-done", "protected"], ["lg-out", "unprotected"]],
    options: [
        { value: "posix", label: "F_SETLK (classic)" },
        { value: "ofd", label: "F_OFD_SETLK" },
    ],
    build(option = "posix") {
        const ofd = option === "ofd";
        const set = ofd ? "F_OFD_SETLK" : "F_SETLK";
        const lines = ["fdA = open(map)", set + "(fdA, byte 66)", "fdB = open(map)", "close(fdB)", "write seat via fdA", set + " unlock"];
        const owner = ofd ? "lock on fdA's description" : "lock owned by process";
        const f = (step, lock, cls, fds, note) => ({
            stage: splitHTML(stackHTML(rowHTML("open fds", fds), rowHTML("byte 66 (F7)", [{ t: lock, c: cls }])), "transfer tool", lines, { [step]: "is-act" }),
            note,
        });
        const later = ofd ? [owner, "is-done"] : ["not locked", "is-out"];
        return [
            f(0, "not locked", "is-ghost", ["fdA"], "The tool opens the seat map."),
            f(1, owner, "is-done", ["fdA"], ofd ? "The lock belongs to the open file description behind <code>fdA</code>." : "The lock belongs to the process."),
            f(2, owner, "is-done", ["fdA", "fdB"], "A helper opens the same file again."),
            f(3, later[0], later[1], ["fdA"], ofd ? "Only <code>fdB</code>'s description goes away. The lock stays." : "Any close of this file drops all of the process's locks on it."),
            f(4, later[0], later[1], ["fdA"], ofd ? "The seat is written under the lock." : "The seat is written while another process may hold the byte."),
            f(5, ofd ? "unlocked on purpose" : "nothing left to unlock", "is-ghost", ["fdA"], ofd ? "<b>Conclusion.</b> An OFD lock ends at unlock or at the last close of its description." : "<b>Conclusion.</b> The classic lock was gone at step 4, and no call reported it."),
        ];
    },
};

VIZ["t61-q-watch"] = {
    title: "Two Saves by Rename, Two Kinds of Watch",
    legend: [["lg-act", "changing"], ["lg-done", "reloaded"], ["lg-out", "missed"]],
    options: [
        { value: "file", label: "Watch the file" },
        { value: "dir", label: "Watch the directory" },
    ],
    build(option = "file") {
        const dir = option === "dir";
        const watched = dir ? "directory /etc/lantern" : "inode 5211";
        const f = (name, app, cls, note) => ({
            stage: stackHTML(rowHTML("boxoffice.conf →", [name]), rowHTML("watch is on", [watched]), rowHTML("boxoffice", [{ t: app, c: cls }])),
            note,
        });
        return [
            f("inode 5211", "seats=120 loaded", "is-done", "The watch is set on " + (dir ? "the directory." : "the inode that the name leads to now.")),
            f({ t: "inode 5211 (.tmp is 5388)", c: "is-act" }, "seats=120 loaded", "is-done", "The editor writes the new content into a temporary file."),
            f({ t: "inode 5388", c: "is-act" }, "event arrives", "is-act", "It renames the temporary file over the name. One event arrives."),
            f("inode 5388", "seats=80 loaded", "is-done", "The handler reads the name again and loads the new content."),
            f({ t: "inode 5440", c: "is-act" }, dir ? "event arrives" : "no event", dir ? "is-act" : "is-out", dir ? "The second save replaces the name again. The directory reports it." : "The second save replaces 5388. Nothing touches 5211, so nothing is reported."),
            f("inode 5440", dir ? "seats=40 loaded" : "still seats=80", dir ? "is-done" : "is-out", dir ? "<b>Conclusion.</b> A directory watch keeps following the name." : "<b>Conclusion.</b> A file watch follows one inode and goes deaf."),
        ];
    },
};
    }

    // ── Topic 62: Disks, SSDs and Disk Scheduling ──
    {
const QUEUE = [98, 183, 37, 122, 14, 124, 65, 67];

/* Number line of cylinders with the waiting, served and current positions. */
function line(head, waiting, served, prev = null) {
    const X = (c) => 30 + c * (560 / 199);
    let s = pathHTML("M30 80 L590 80", "e-idle") + capHTML(30, 108, "0") + capHTML(590, 108, "199");
    if (prev !== null && prev !== head) s += arrowHTML(X(prev), 46, X(head), 46, "e-act");
    const marks = [...waiting.map((c) => [c, "n-cmp"]), ...served.map((c) => [c, "n-done"])];
    marks.forEach(([c, state]) => {
        const low = c === 67 || c === 124;          // its close neighbour sits on the upper row
        s += nodeHTML(X(c), 80, "", c === head ? "n-act" : state, 5);
        s += capHTML(X(c), low ? 130 : 108, String(c));
    });
    s += nodeHTML(X(head), 80, "", "n-act", 8) + headlineHTML(Math.min(560, Math.max(60, X(head))), 24, "head " + head);
    return svgHTML(620, 144, s);
}

function walk(order, note, stops = []) {
    const frames = [{
        stage: stackHTML(line(53, QUEUE, []), rowHTML("total", ["0"])),
        note: note.start,
    }];
    let head = 53, total = 0;
    const served = [];
    order.forEach((c) => {
        const prev = head, step = Math.abs(c - prev);
        total += step;
        head = c;
        if (QUEUE.includes(c)) served.push(c);
        const waiting = QUEUE.filter((q) => !served.includes(q));
        frames.push({
            stage: stackHTML(line(head, waiting, served, prev), rowHTML("total", [`+ ${step}`, `= ${total}`])),
            note: stops.includes(c) ? `No request here: SCAN still travels to the end, <code>${prev} → ${c}</code>, then turns.` : `Move <code>${prev} → ${c}</code> and serve it: ${step} more cylinders.`,
        });
    });
    frames.push({
        stage: stackHTML(line(head, [], served), rowHTML("total", [{ t: `${total} cylinders`, c: "is-done" }])),
        note: note.end,
    });
    return frames;
}

VIZ["t62-scan"] = {
    title: "SCAN Sweeps to 0, Turns and Sweeps Up",
    legend: [["lg-act", "head"], ["lg-cmp", "waiting"], ["lg-done", "served"]],
    build() {
        return walk([37, 14, 0, 65, 67, 98, 122, 124, 183], {
            start: "Eight requests wait. The head is at 53 and moving towards 0.",
            end: "<b>Conclusion.</b> One turn at the end of the disk, 236 cylinders. Turning at 14 instead (LOOK) would save 28.",
        }, [0]);
    },
};

VIZ["t62-q-trace"] = {
    title: "Three Orders for the Same Queue",
    legend: [["lg-act", "head"], ["lg-cmp", "waiting"], ["lg-done", "served"]],
    options: [
        { value: "fcfs", label: "FCFS" },
        { value: "sstf", label: "SSTF" },
        { value: "look", label: "LOOK" },
    ],
    build(option = "fcfs") {
        const run = {
            fcfs: { order: QUEUE, start: "FCFS takes requests in arrival order, starting with 98.", end: "<b>Conclusion.</b> FCFS walks 640 cylinders: fair, but it zigzags." },
            sstf: { order: [65, 67, 37, 14, 98, 122, 124, 183], start: "SSTF takes the nearest waiting request each time.", end: "<b>Conclusion.</b> SSTF walks 236 cylinders, but a far request can starve if new near ones keep coming." },
            look: { order: [37, 14, 65, 67, 98, 122, 124, 183], start: "LOOK sweeps towards 0 as far as the last request, then turns.", end: "<b>Conclusion.</b> LOOK walks 208 cylinders and each sweep reaches everyone." },
        }[option];
        return walk(run.order, run);
    },
};

VIZ["t62-q-starve"] = {
    title: "Does the Request at 183 Ever Get Served?",
    legend: [["lg-act", "served now"], ["lg-out", "starving"], ["lg-done", "done"]],
    options: [
        { value: "sstf", label: "SSTF" },
        { value: "look", label: "LOOK" },
    ],
    build(option = "sstf") {
        const show = (head, queue, age, note, event = "waiting") => ({
            stage: stackHTML(rowHTML("head at", [{ t: String(head), c: "is-act" }]), rowHTML("waiting", queue.length ? queue : ["empty"]), rowHTML("183 has waited", [age]), rowHTML("event", [event])),
            note,
        });
        const far = { t: "183", c: "is-out" };
        const start = show(53, [far, "60"], "0 turns", "The head is at 53. Requests for 183 and 60 wait.");
        if (option === "sstf") {
            const frames = [start];
            let head = 53;
            let near = 60;
            for (let turn = 1; turn <= 5; turn++) {
                const next = near === 60 ? 50 : 60;
                const gap = Math.abs(near - head);
                frames.push(show(near, [far, String(next)], { t: `${turn} turns`, c: "is-out" },
                    `<code>${near}</code> is ${gap} away and <code>183</code> is ${183 - head} away, so SSTF takes ${near}. A new request for ${next} arrives.`));
                head = near;
                near = next;
            }
            frames.push(show(head, [far, String(near)], { t: "no limit", c: "is-out" },
                "<b>Conclusion.</b> While near requests keep arriving, 183 is never the nearest. It starves."));
            return frames;
        }
        return [
            start,
            show(53, [far, "60"], "0 turns", "LOOK is moving up. Both requests are ahead of the head.", "direction: up"),
            show(60, [far, "50"], "1 turn", "It serves <code>60</code>, the next one ahead. A request for 50 arrives behind the head.", "50 arrives"),
            show(60, [far, "50"], "1 turn", "50 is nearer, but it is behind. LOOK keeps its direction.", "keep going up"),
            show(183, ["50", "60"], { t: "done", c: "is-done" }, "It serves <code>183</code>. A new request for 60 arrives meanwhile."),
            show(60, ["50"], { t: "done", c: "is-done" }, "Nothing is above 183, so LOOK turns and serves 60 on the way down."),
            show(50, [], { t: "done", c: "is-done" }, "<b>Conclusion.</b> A sweep bounds the wait: nobody is passed over for being far."),
        ];
    },
};

VIZ["t62-q-trim"] = {
    title: "Cleaning a Block After a File Is Deleted",
    legend: [["lg-act", "copied"], ["lg-done", "erased or free"], ["lg-idle", "dead"]],
    options: [
        { value: "off", label: "No TRIM" },
        { value: "on", label: "With TRIM" },
    ],
    build(option = "off") {
        const trim = option === "on";
        const block = ["log", "log", "old1", "old2", "old3", "old4", "old5", "old6"];
        const dead = { 2: "is-dim", 3: "is-dim", 4: "is-dim", 5: "is-dim", 6: "is-dim", 7: "is-dim" };
        const show = (a, aMarks, b, bMarks, writes, note, drive = "drive sees: 8 valid") => ({
            stage: stackHTML(rowHTML("block A", cellsHTML(a, aMarks)), rowHTML("spare block", cellsHTML(b, bMarks)), rowHTML("pages copied", [writes]), rowHTML("state", [drive])),
            note,
        });
        const empty = ["", "", "", "", "", "", "", ""];
        const frames = [
            show(block, {}, empty, {}, "0", "Block A holds 2 pages of the log and 6 pages of an old backup."),
            show(block, {}, empty, {}, "0", "<code>rm</code> deletes the old backup. The file system marks the space free.", "file system: 6 free"),
            trim
                ? show(block, dead, empty, {}, "0", "A discard tells the drive that the 6 backup pages are dead.", "drive sees: 2 valid")
                : show(block, {}, empty, {}, "0", "Nothing tells the drive. To it, all 8 pages still hold data.", "drive still sees: 8 valid"),
        ];
        const copies = trim ? 2 : 8;
        for (let n = 1; n <= copies; n += trim ? 1 : 2) {
            const spare = empty.map((v, i) => (i < n ? block[i] : ""));
            const marks = {};
            for (let i = 0; i < n; i++) marks[i] = "is-active";
            frames.push(show(block, { ...(trim ? dead : {}), ...marks }, spare, marks, String(n), `Garbage collection copies valid pages to the spare block: ${n} so far.`));
        }
        const after = empty.map((v, i) => (i < copies ? block[i] : ""));
        const allDone = { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-done", 6: "is-done", 7: "is-done" };
        frames.push(show(empty, allDone, after, {}, String(copies), "Block A is erased and can take new writes."));
        frames.push(show(empty, allDone, after, {}, { t: `${copies} of 8`, c: trim ? "is-done" : "is-out" },
            trim ? "<b>Conclusion.</b> With TRIM only 2 pages were copied: erasing block A gained a net 6 pages of room."
                : "<b>Conclusion.</b> Without TRIM all 8 pages were copied, so this cleaning gained no room at all."));
        return frames;
    },
};
    }

    // ── Topic 63: The Block Layer, I/O Schedulers and iostat ──
    {
VIZ["t63-journey"] = {
    title: "One Read of bookings.log, from read() to Wake-Up",
    legend: [["lg-act", "working now"], ["lg-cmp", "waiting"], ["lg-done", "finished"]],
    build() {
        const at = (where, cache, items, note) => {
            const names = ["nightly", "page cache", "plug", "scheduler", "hardware queue", "vda"];
            return {
                stage: stackHTML(
                    rowHTML("path", names.map((n) => ({ t: n, c: where[n] || "" }))),
                    rowHTML("128 KiB of pages", [{ t: cache[0], c: cache[1] }]),
                    rowHTML("in the block layer", items)),
                note,
            };
        };
        const none = [{ t: "nothing", c: "is-ghost" }];
        const two = [{ t: "bio A: 64 KiB", c: "is-act" }, { t: "bio B: 64 KiB", c: "is-act" }];
        const req = (c, tag) => [{ t: "request: 128 KiB" + tag, c }];
        return [
            at({ nightly: "is-act" }, ["not cached", ""], none, "<code>nightly</code> calls <code>read()</code> on the bookings log."),
            at({ nightly: "is-cmp", "page cache": "is-act" }, ["miss", "is-out"], none, "The <b>page cache</b> does not have the data. <code>nightly</code> must wait."),
            at({ nightly: "is-cmp", "page cache": "is-act" }, ["being filled", "is-act"], none, "<b>Readahead</b> allocates pages for 128 KiB, the limit on <code>vda</code>."),
            at({ nightly: "is-cmp", plug: "is-act" }, ["being filled", "is-cmp"], two, "Suppose ext4 sends the range as <b>two bios</b> for neighbouring sectors."),
            at({ nightly: "is-cmp", plug: "is-act" }, ["being filled", "is-cmp"], req("is-act", ""), "They touch and have the same direction, so they <b>merge</b> into one request."),
            at({ nightly: "is-cmp", scheduler: "is-act" }, ["being filled", "is-cmp"], req("is-act", ""), "The plug is released. <code>mq-deadline</code> gives the read a deadline 500 ms ahead."),
            at({ nightly: "is-cmp", "hardware queue": "is-act" }, ["being filled", "is-cmp"], req("is-act", ", tag 17"), "The request is dispatched to the hardware queue with a <b>tag</b> (17 is an example)."),
            at({ nightly: "is-cmp", vda: "is-act" }, ["being filled", "is-cmp"], req("is-cmp", ", tag 17"), "The virtio driver passes it to the device. The CPU is free to run other tasks."),
            at({ nightly: "is-cmp", vda: "is-done", "hardware queue": "is-act" }, ["filled", "is-done"], req("is-done", ", tag 17"), "The data is in the pages. An <b>interrupt</b> returns tag 17."),
            at({ nightly: "is-act", "page cache": "is-done" }, ["up to date", "is-done"], none, "<code>nightly</code> wakes and the bytes are copied into its buffer."),
            at({ nightly: "is-done", "page cache": "is-done" }, ["cached", "is-done"], none, "<b>Conclusion.</b> A miss travels bio → request → queue → device. The next read of these bytes can stop at the page cache."),
        ];
    },
};

VIZ["t63-q-nightly"] = {
    title: "A Booking fsync Arrives While nightly Uses the Disk",
    legend: [["lg-act", "at the disk"], ["lg-cmp", "waiting"], ["lg-done", "done"]],
    options: [
        { value: "nice", label: "nice 10 only" },
        { value: "gentle", label: "Idle class and small flushes" },
        { value: "cgroup", label: "cgroup io.max" },
    ],
    build(option = "nice") {
        const q = (disk, waiting, done, note) => ({
            stage: stackHTML(rowHTML("at the disk", disk), rowHTML("waiting", waiting), rowHTML("booking", [done])),
            note,
        });
        const R = (c) => ({ t: "nightly read", c });
        const W = (c) => ({ t: "backup write", c });
        const B = (c) => ({ t: "booking write", c });
        const idle = { t: "not arrived", c: "is-ghost" };
        const wait = { t: "waiting", c: "is-cmp" };
        const ok = { t: "fsync returned", c: "is-done" };
        const empty = [{ t: "nothing", c: "is-ghost" }];
        if (option === "nice") return [
            q([R("is-act")], empty, idle, "<code>nightly</code> reads at nice 10. Its I/O class is still best effort."),
            q([R("is-act")], [W("is-cmp"), W("is-cmp"), W("is-cmp")], idle, "Its buffered writes pile up. Writeback threads queue them."),
            q([R("is-act"), W("is-act")], [W("is-cmp"), W("is-cmp"), B("is-cmp")], wait, "The booking write arrives and joins the queue."),
            q([W("is-act"), W("is-act")], [B("is-cmp"), R("is-cmp")], wait, "Nice did not mark the writeback writes as less important."),
            q([W("is-act")], [B("is-cmp")], wait, "The booking still waits for earlier work."),
            q([B("is-act")], empty, wait, "Now the booking write is served."),
            q(empty, empty, ok, "<b>Conclusion.</b> Nice mainly shapes CPU time. The queue of writes still delays the booking."),
        ];
        if (option === "gentle") return [
            q([R("is-act")], empty, idle, "<code>nightly</code> starts under <code>ionice -c 3</code>: its reads are in the idle class."),
            q([R("is-act")], [W("is-cmp")], idle, "It writes one small piece and calls <code>fdatasync</code>, so little writeback can queue."),
            q([W("is-act")], empty, idle, "The piece goes to disk while <code>nightly</code> waits."),
            q([W("is-act")], [B("is-cmp")], wait, "The booking arrives. Only one small piece is ahead."),
            q([B("is-act")], [R("is-cmp")], wait, "The idle-class read gives way to the best-effort booking."),
            q(empty, [R("is-cmp")], ok, "The <code>fsync</code> returns."),
            q([R("is-act")], empty, ok, "<b>Conclusion.</b> A short queue and a low class keep the booking fast; the night job takes longer."),
        ];
        return [
            q([R("is-act")], empty, idle, "<code>nightly</code> runs in a group limited to 50 MiB/s each way."),
            q([R("is-act")], [{ t: "throttled: nightly", c: "is-cmp" }], idle, "Above the ceiling, its next requests are held back before they reach the disk."),
            q(empty, [{ t: "throttled: nightly", c: "is-cmp" }], idle, "The disk has idle gaps, although <code>nightly</code> wants more."),
            q([B("is-act")], [{ t: "throttled: nightly", c: "is-cmp" }], wait, "The booking is in another group with no limit. It goes straight in."),
            q(empty, [{ t: "throttled: nightly", c: "is-cmp" }], ok, "The <code>fsync</code> returns."),
            q([R("is-act")], empty, ok, "<b>Conclusion.</b> A ceiling protects the booking, but holds <code>nightly</code> back even on an idle disk."),
        ];
    },
};

VIZ["t63-q-diskstats"] = {
    title: "From Counter Differences to iostat Columns",
    legend: [["lg-act", "computing"], ["lg-done", "known"]],
    build() {
        const rows = [
            ["r/s", "2000 / 10", "200"], ["rkB/s", "512000 / 2 / 10", "25600"], ["rareq-sz", "256000 / 2000", "128"],
            ["r_await", "4000 / 2000", "2 ms"], ["w_await", "5000 / 500", "10 ms"], ["aqu-sz", "9000 / 10000", "0.9"], ["%util", "3000 / 10000", "30%"],
        ];
        const frame = (n, note) => {
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };
            if (n > 0) marks[`${n},2`] = "is-act";
            for (let i = 1; i < n; i++) marks[`${i},2`] = "is-done";
            return { stage: dataGridHTML([["column", "difference", "value"], ...rows.map((r, i) => (i < n ? r : [r[0], "?", "?"]))], marks), note };
        };
        return [
            frame(0, "Two samples, 10 s apart. Every column is one division."),
            frame(1, "Requests per second: completed reads over the interval."),
            frame(2, "A sector is 512 bytes, so 512000 sectors are 256000 KiB."),
            frame(3, "Average size: 128 KiB per read. These are large, sequential-looking reads."),
            frame(4, "<code>r_await</code>: milliseconds spent reading, per completed read."),
            frame(5, "Writes wait longer: 10 ms each."),
            frame(6, "Weighted milliseconds over the interval give the average queue length."),
            frame(7, "Busy time over the interval gives <code>%util</code>."),
            { stage: frame(7, "").stage + chipsHTML(["250 req/s × 3.6 ms = 0.9 in flight"], { 0: "is-done" }), note: "<b>Conclusion.</b> Little's law agrees with <code>aqu-sz</code>. The disk has idle time." },
        ];
    },
};

VIZ["t63-q-util"] = {
    title: "Load Rises on a Drive with 32 Lanes",
    legend: [["lg-act", "busy"], ["lg-cmp", "queued"]],
    options: [
        { value: "util", label: "Watch %util only" },
        { value: "all", label: "Watch throughput and await" },
    ],
    build(option = "util") {
        const full = option === "all";
        const loads = [0, 1, 8, 32, 48, 64];
        const frames = loads.map((n, i) => {
            const busy = Math.min(n, 32);
            const chips = [{ t: `lanes busy: ${busy} of 32`, c: busy ? "is-act" : "" }, { t: `queued: ${n - busy}`, c: n > 32 ? "is-cmp" : "" }];
            const metrics = [{ t: `%util ${n ? 100 : 0}`, c: n ? "is-out" : "" }];
            if (full) metrics.push({ t: `${busy * 10000}/s`, c: "is-done" }, { t: `await ${n ? (Math.max(n, 32) / 320).toFixed(2) : "0"} ms`, c: n > 32 ? "is-out" : "is-done" });
            const texts = full
                ? ["No load yet.", "One request: 10,000 per second, 0.10 ms each.", "Eight: throughput grows 8 times, await is unchanged.", "All lanes busy: 320,000 per second. This is the limit.", "More load adds no throughput, only waiting.", "Twice the lanes' worth of load: await doubles."]
                : ["No load yet.", "One request already shows <code>%util</code> 100.", "Still 100.", "Still 100.", "Still 100, although requests now queue.", "Still 100."];
            return { stage: stackHTML(rowHTML(`load ${n}`, chips), rowHTML("you see", metrics)), note: texts[i] };
        });
        const last = frames[frames.length - 1];
        frames.push({
            stage: last.stage + chipsHTML([full ? "saturated past 32" : "cannot tell 1 from 64"], { 0: full ? "is-done" : "is-out" }),
            note: full ? "<b>Conclusion.</b> Saturation shows where throughput stops and await rises." : "<b>Conclusion.</b> <code>%util</code> alone cannot tell a lightly used drive from a full one.",
        });
        return frames;
    },
};
    }

    // ── Topic 64: RAID, Checksums and Backups ──
    {
VIZ["t64-raid5-life"] = {
    title: "One RAID 5 Stripe: Write, Lose a Disk, Rebuild",
    legend: [["lg-act", "being read or written"], ["lg-done", "rebuilt or finished"], ["lg-out", "failed"]],
    build() {
        const f = (vals, marks, rows, note) => ({
            stage: stackHTML(rowHTML("disks: D0, D1, D2, parity", cellsHTML(vals, marks, { 0: "D0", 1: "D1", 2: "D2", 3: "P" })), rowHTML("working", rows)),
            note,
        });
        const ok = ["0x0A", "0x0C", "0x05", "0x03"];
        const neu = ["0x0A", "0x07", "0x05", "0x08"];
        const gone = ["0x0A", "gone", "0x05", "0x08"];
        return [
            f(ok, {}, ["0x0A ⊕ 0x0C ⊕ 0x05 = 0x03"], "One stripe: three data chunks and their parity."),
            f(ok, { 1: "is-active", 3: "is-active" }, ["read old D1 = 0x0C", "read old P = 0x03"], "A small write to <code>D1</code> starts with <b>two reads</b>."),
            f(ok, {}, ["0x03 ⊕ 0x0C ⊕ 0x07 = 0x08"], "The new parity is computed in memory."),
            f(neu, { 1: "is-active", 3: "is-active" }, ["write D1", "write P"], "Then <b>two writes</b>: four disk I/Os in total."),
            f(gone, { 1: "is-out" }, ["array is degraded"], "The disk holding <code>D1</code> dies. No data is lost yet, but nothing spare remains."),
            f(gone, { 0: "is-active", 1: "is-out", 2: "is-active", 3: "is-active" }, ["read D1: read the three others"], "A read of <code>D1</code> now costs three disk reads."),
            f(gone, { 1: "is-out" }, ["0x0A ⊕ 0x05 ⊕ 0x08 = 0x07"], "XOR gives the lost chunk back."),
            f(["0x0A", "empty", "0x05", "0x08"], { 1: "is-window" }, ["spare disk fitted"], "A replacement disk joins. The rebuild must visit <b>every</b> stripe."),
            f(["0x0A", "empty", "0x05", "0x08"], { 0: "is-active", 2: "is-active", 3: "is-active" }, ["rebuilding stripe 0"], "A second failure or unreadable sector now would lose data."),
            f(neu, { 1: "is-done" }, ["redundancy restored"], "<b>Conclusion.</b> RAID 5 hides one failed disk, and it is unprotected until the rebuild finishes."),
        ];
    },
};

VIZ["t64-q-write-hole"] = {
    title: "Power Cut During a Stripe Update",
    legend: [["lg-act", "being written"], ["lg-out", "wrong or lost"], ["lg-done", "correct"]],
    options: [{ value: "plain", label: "Trust the resync" }, { value: "journal", label: "Write journal" }],
    build(option = "plain") {
        const j = option === "journal";
        const f = (vals, marks, log, note) => ({
            stage: stackHTML(rowHTML("stripe", cellsHTML(vals, marks, { 0: "D0", 1: "D1", 2: "D2", 3: "P" })), rowHTML("journal", [log])),
            note,
        });
        const empty = j ? "empty" : "not used";
        const rec = { t: j ? "D1=0x07, P=0x08" : "not used", c: j ? "is-done" : "" };
        const frames = [
            f(["0x0A", "0x0C", "0x05", "0x03"], {}, empty, "The stripe is consistent."),
            f(["0x0A", "0x0C", "0x05", "0x03"], j ? {} : { 1: "is-cmp" }, rec, j ? "The new data and parity are made durable in the journal <b>first</b>." : "The program asks for <code>D1 = 0x07</code>. Nothing is logged."),
            f(["0x0A", "0x07", "0x05", "0x03"], { 1: "is-active" }, rec, "<code>D1</code> reaches its disk."),
            f(["0x0A", "0x07", "0x05", "0x03"], { 3: "is-out" }, rec, "<b>Power fails.</b> The parity is still old."),
        ];
        if (j) {
            frames.push(f(["0x0A", "0x07", "0x05", "0x08"], { 3: "is-active" }, rec, "At start-up the journal is replayed: parity becomes <code>0x08</code>. This works even with a disk missing."));
            frames.push(f(["gone", "0x07", "0x05", "0x08"], { 0: "is-out" }, rec, "The disk holding <code>D0</code> turns out to be dead, so it must be computed from the others."));
            frames.push(f(["0x0A", "0x07", "0x05", "0x08"], { 0: "is-done" }, rec, "<b>Conclusion.</b> Logging first keeps data and parity in step, so <code>D0</code> rebuilds correctly."));
        } else {
            frames.push(f(["gone", "0x07", "0x05", "0x03"], { 0: "is-out", 3: "is-out" }, "not used", "At start-up the disk holding <code>D0</code> is dead, so no resync has run. There is nothing to recompute parity from."));
            frames.push(f(["0x01", "0x07", "0x05", "0x03"], { 0: "is-out" }, "not used", "<code>0x07 ⊕ 0x05 ⊕ 0x03 = 0x01</code> is returned as <code>D0</code>."));
            frames.push(f(["0x01", "0x07", "0x05", "0x03"], { 0: "is-out", 3: "is-out" }, "no error", "<b>Conclusion.</b> An untouched chunk is now silently wrong: this is the write hole."));
        }
        return frames;
    },
};

VIZ["t64-q-recovery"] = {
    title: "Friday 20:00: What Is Left?",
    legend: [["lg-act", "working"], ["lg-out", "lost"], ["lg-done", "safe"]],
    options: [{ value: "mirror", label: "Mirror the disk" }, { value: "nightly", label: "Nightly copy" }, { value: "ship", label: "Mirror, copy and shipping" }],
    build(option = "mirror") {
        const mirror = option !== "nightly";
        const off = option !== "mirror";
        const ship = option === "ship";
        const f = (a, b, c, note) => {
            const rows = [rowHTML("SSD 1", [a])];
            if (mirror) rows.push(rowHTML("SSD 2", [b]));
            if (off) rows.push(rowHTML("other machine", c));
            return { stage: stackHTML(...rows), note };
        };
        const log = (t, c = "") => ({ t, c });
        const old = log("copy of 02:00", "is-done");
        const sold = log("4-min copy: to 19:56", "is-done");
        const remote = ship ? [old, sold] : [old];
        const before = [old];
        return [
            f(log("log up to 02:00"), log("same"), before, "02:00 on Friday. " + (off ? "A full copy has just left the machine." : "Both disks hold the same log.")),
            f(log("sales growing", "is-act"), log("same", "is-act"), before, "18:00: the sale opens. New bookings are appended."),
            f(log("log up to 20:00", "is-act"), log("same", "is-act"), remote, ship ? "By 20:00 the shipped records reach 19:56." : "20:00: the log holds all of tonight's sales."),
            f(log("dead", "is-out"), log("log up to 20:00", "is-done"), remote, mirror ? "<b>Disaster 1:</b> SSD 1 dies. The mirror carries on." : "<b>Disaster 1:</b> the only SSD dies. The machine is down."),
            f(log("file deleted", "is-out"), log("file deleted", "is-out"), remote, mirror ? "<b>Disaster 2,</b> taken on its own with a healthy pair: a wrong <code>rm</code> reaches both disks at once." : "<b>Disaster 2,</b> taken on its own with a healthy SSD: a wrong <code>rm</code> removes the only live copy."),
            f(log(off ? "restoring" : "nothing to restore", off ? "is-act" : "is-out"), log(off ? "restoring" : "nothing to restore", off ? "is-act" : "is-out"), remote, off ? "Restore from the other machine onto good disks." : "No older copy exists anywhere."),
            f(log(ship ? "back to 19:56" : off ? "back to 02:00" : "empty", ship ? "is-done" : "is-out"), log(ship ? "back to 19:56" : off ? "back to 02:00" : "empty", ship ? "is-done" : "is-out"), remote,
                ship ? "<b>Conclusion.</b> The dead SSD costs nothing and the deletion at most 4 minutes, inside the 5-minute RPO." : off ? "<b>Conclusion.</b> The data is back, but 18 hours of bookings are missing." : "<b>Conclusion.</b> A mirror survives a dead disk, never a deletion."),
        ];
    },
};
    }

    // ── Topic 65: I/O Models: Blocking, Non-Blocking, select, poll and epoll ──
    {
function t65Loop(interest, ready, app, extra) {
    return stackHTML(
        panesHTML([
            { title: "interest list (kernel)", items: interest },
            { title: "ready list (kernel)", items: ready, empty: "empty" },
            { title: "boxoffice", items: app },
        ]),
        rowHTML("sockets", extra),
    );
}

VIZ["t65-loop"] = {
    title: "One Turn and a Half of an epoll Loop",
    legend: [["lg-act", "active"], ["lg-done", "handled"], ["lg-cmp", "waiting"]],
    build() {
        const act = (t) => ({ text: t, cls: "is-act" });
        const done = (t) => ({ text: t, cls: "is-done" });
        const wait = (t) => ({ text: t, cls: "is-cmp" });
        const all = ["Mira", "Dev", "Asha"];
        const quiet = ["Mira: quiet", "Dev: quiet", "Asha: quiet"];
        const f = (i, r, a, s, note) => ({ stage: t65Loop(i, r, a, s), note });
        return [
            f([], [], ["start"], quiet, "Three browsers are connected: Mira's, Dev's and Asha's. <code>boxoffice</code> has made an epoll instance."),
            f(["Mira"], [], [act("ADD Mira")], quiet, "<code>epoll_ctl(ADD)</code> puts Mira's socket on the interest list. This is done once."),
            f(all, [], [act("ADD Dev, Asha")], quiet, "Dev and Asha are added the same way."),
            f(all, [], [wait("asleep")], quiet, "<code>epoll_wait</code> finds the ready list empty, so the thread sleeps and uses no CPU."),
            f(all, [act("Dev")], [wait("asleep")], ["Mira: quiet", { t: "Dev: data", c: "is-act" }, "Asha: quiet"], "Dev's request arrives. A callback adds Dev to the <b>ready list</b>."),
            f(all, [act("Dev")], [act("got [Dev]")], ["Mira: quiet", { t: "Dev: data", c: "is-act" }, "Asha: quiet"], "The thread wakes. <code>epoll_wait</code> returns one event, not three."),
            f(all, [], [act("read(Dev)")], ["Mira: quiet", { t: "Dev: read", c: "is-done" }, "Asha: quiet"], "<code>boxoffice</code> reads all of Dev's bytes itself. Nothing is left, so Dev is not reported again."),
            f(all, [act("Mira"), act("Asha")], [done("replied to Dev")], [{ t: "Mira: data", c: "is-act" }, "Dev: quiet", { t: "Asha: data", c: "is-act" }], "While it replied, two more requests arrived. They queue on the ready list."),
            f(all, [], [act("got [Mira, Asha]")], [{ t: "Mira: data", c: "is-act" }, "Dev: quiet", { t: "Asha: data", c: "is-act" }], "The next <code>epoll_wait</code> returns both at once, without sleeping."),
            f(all, [], [done("served Mira"), done("served Asha")], [{ t: "Mira: read", c: "is-done" }, "Dev: quiet", { t: "Asha: read", c: "is-done" }], "Each is handled in turn, on one thread."),
            f(all, [], [wait("asleep")], quiet, "<b>Conclusion.</b> You register once, then receive only what is ready. The interest list stays in the kernel between calls."),
        ];
    },
};

VIZ["t65-q-drain"] = {
    title: "192 Bytes Under Edge-Triggered epoll",
    legend: [["lg-act", "being read"], ["lg-done", "handled"], ["lg-out", "stranded"]],
    options: [{ value: "once", label: "One read per event" }, { value: "drain", label: "Read until EAGAIN" }],
    build(option = "once") {
        const jobs = ["417", "418", "419"];
        const lines = option === "once"
            ? ["epoll_wait()", "read(fd, rec, 64)", "handle(rec)", "// back to wait"]
            : ["epoll_wait()", "while (read(fd, rec, 64) == 64)", "    handle(rec)", "// EAGAIN: wait"];
        const frame = (left, done, line, pill, note, marks = {}) => ({
            stage: splitHTML(stackHTML(
                rowHTML("in socket", left.length ? cellsHTML(left, marks) : chipHTML("empty")),
                rowHTML("handled", done.length ? cellsHTML(done, Object.fromEntries(done.map((_, i) => [i, "is-done"]))) : chipHTML("none")),
            ), "ticketd", lines, { [line]: "is-act" }, pill),
            note,
        });
        const start = [
            frame([], [], 0, ["asleep", "is-cmp"], "<code>ticketd</code> waits with <code>EPOLLET</code>."),
            frame(jobs, [], 0, ["1 event", "is-act"], "Three records arrive in one write. That is one change, so one event."),
            frame(jobs, [], 1, ["reading 417", "is-act"], "The handler reads the first 64 bytes.", { 0: "is-active" }),
            frame(["418", "419"], ["417"], 2, ["job 417 done", "is-done"], "Job 417 is handled. 128 bytes remain."),
        ];
        if (option === "once") {
            const stuck = { 0: "is-out", 1: "is-out" };
            return start.concat([
                frame(["418", "419"], ["417"], 3, ["to sleep", "is-cmp"], "The handler returns to <code>epoll_wait</code> with data still buffered.", stuck),
                frame(["418", "419"], ["417"], 0, ["no event", "is-out"], "Nothing changes on the socket, so no new event comes.", stuck),
                frame(["418", "419"], ["417"], 0, ["stalled", "is-out"], "<b>Conclusion.</b> Both sides wait: <code>boxoffice</code> for tickets, <code>ticketd</code> for an event.", stuck),
            ]);
        }
        return start.concat([
            frame(["418", "419"], ["417"], 1, ["reading 418", "is-act"], "The loop reads again at once.", { 0: "is-active" }),
            frame(["419"], ["417", "418"], 1, ["reading 419", "is-act"], "Job 418 is handled, then 419 is read.", { 0: "is-active" }),
            frame([], ["417", "418", "419"], 1, ["EAGAIN", "is-cmp"], "One more <code>read</code> finds nothing and returns <code>EAGAIN</code>."),
            frame([], ["417", "418", "419"], 3, ["asleep", "is-done"], "<b>Conclusion.</b> Draining to <code>EAGAIN</code> leaves nothing behind, so the next arrival is a new edge."),
        ]);
    },
};

VIZ["t65-q-closed"] = {
    title: "Why a Closed Descriptor Still Reports Events",
    legend: [["lg-act", "changing"], ["lg-out", "ghost"], ["lg-done", "gone"]],
    options: [{ value: "close", label: "close() only" }, { value: "del", label: "DEL, then close()" }],
    build(option = "close") {
        const frame = (parent, helper, file, watch, note) => ({
            stage: stackHTML(rowHTML("parent fd 7", [parent]), rowHTML("helper fd 7", [helper]), rowHTML("open file", [file]), rowHTML("epoll watch", [watch])),
            note,
        });
        const open = { t: "open", c: "is-done" };
        const none = { t: "none", c: "is-ghost" };
        const shut = { t: "closed", c: "is-ghost" };
        const start = [
            frame(open, none, "1 reference", "watching 7", "The connection is fd 7, and epoll watches it."),
            frame(open, { t: "copied", c: "is-act" }, { t: "2 references", c: "is-act" }, "watching 7", "<code>fork()</code> gives the helper a copy that points to the same open file."),
        ];
        if (option === "close") {
            return start.concat([
                frame({ t: "close(7)", c: "is-act" }, open, "2 references", "watching 7", "The parent closes its descriptor and frees the connection state."),
                frame(shut, open, { t: "1 reference", c: "is-act" }, { t: "still there", c: "is-out" }, "The open file survives, so the watch survives."),
                frame(shut, open, "data arrives", { t: "event for 7", c: "is-out" }, "Data arrives. <code>epoll_wait</code> reports fd 7, which the parent no longer has."),
                frame(shut, open, "data unread", { t: "event again", c: "is-out" }, "<b>Conclusion.</b> The parent cannot read it away, so a level-triggered watch reports it again and again."),
            ]);
        }
        return start.concat([
            frame({ t: "DEL 7", c: "is-act" }, open, "2 references", { t: "removed", c: "is-done" }, "While fd 7 is still valid, the parent removes the watch."),
            frame({ t: "close(7)", c: "is-act" }, open, "2 references", none, "Only then does it close the descriptor."),
            frame(shut, open, "1 reference", none, "The open file lives on in the helper, but nothing watches it."),
            frame(shut, open, "data arrives", { t: "no event", c: "is-done" }, "<b>Conclusion.</b> Delete first, then close. No ghost events."),
        ]);
    },
};
    }

    // ── Topic 66: io_uring, Asynchronous I/O and Zero Copy ──
    {
const sq66 = (items, marks = {}) => rowHTML("SQ", cellsHTML(items, marks));
const cq66 = (items, marks = {}) => rowHTML("CQ", cellsHTML(items, marks));

VIZ["t66-rings-steps"] = {
    title: "Two Reads Through the Rings",
    legend: [["lg-act", "being handled"], ["lg-done", "completed"], ["lg-idle", "free slot"]],
    build() {
        const f = (sq, sm, cq, cm, who, note) => ({
            stage: stackHTML(rowHTML("running", [who]), sq66(sq, sm), cq66(cq, cm)),
            note,
        });
        const e = ["-", "-", "-", "-"];
        return [
            f(e, {}, e, {}, { t: "program", c: "is-act" }, "Both rings are empty and shared between the program and the kernel."),
            f(["A", "-", "-", "-"], { 0: "is-active" }, e, {}, { t: "program", c: "is-act" }, "The program fills SQE <b>A</b>: read record 417, with <code>user_data = A</code>."),
            f(["A", "B", "-", "-"], { 1: "is-active" }, e, {}, { t: "program", c: "is-act" }, "It fills SQE <b>B</b>: read record 418. No system call yet."),
            f(["A", "B", "-", "-"], { 0: "is-window", 1: "is-window" }, e, {}, { t: "program", c: "is-act" }, "It moves the SQ tail by 2. The entries are now published."),
            f(["A", "B", "-", "-"], { 0: "is-active", 1: "is-active" }, e, {}, { t: "kernel", c: "is-cmp" }, "One <code>io_uring_enter</code> call: the kernel takes both."),
            f(e, {}, e, {}, "program and disk", "The SQ slots are free again. The program can do other work while the disk reads."),
            f(e, {}, ["B", "-", "-", "-"], { 0: "is-done" }, { t: "kernel", c: "is-cmp" }, "<b>B</b> finishes first and its CQE is posted with <code>res = 64</code>."),
            f(e, {}, ["B", "A", "-", "-"], { 0: "is-done", 1: "is-done" }, { t: "kernel", c: "is-cmp" }, "<b>A</b> follows. Order of completion differs from order of submission."),
            f(e, {}, ["B", "A", "-", "-"], { 0: "is-active" }, { t: "program", c: "is-act" }, "The program reads CQE <b>B</b> and uses <code>user_data</code> to find the request."),
            f(e, {}, ["-", "A", "-", "-"], { 1: "is-active" }, { t: "program", c: "is-act" }, "It reads <b>A</b> and moves the CQ head past each entry."),
            f(e, {}, e, {}, { t: "program", c: "is-done" }, "<b>Conclusion.</b> Two reads, one system call, and the results matched by label, not by order."),
        ];
    },
};

VIZ["t66-q-epoll"] = {
    title: "Who Waits for the Disk?",
    legend: [["lg-act", "working"], ["lg-out", "stuck"], ["lg-done", "served"]],
    options: [
        { value: "sock", label: "1. Like a socket" },
        { value: "pool", label: "2. Pool thread" },
        { value: "ring", label: "3. Ring" },
    ],
    build(option = "sock") {
        const f = (loop, helper, map, note) => ({
            stage: stackHTML(rowHTML("event loop", [loop]), rowHTML(option === "ring" ? "kernel" : "pool thread", [helper]), rowHTML("seat-map request", [map])),
            note,
        });
        const act = (t) => ({ t, c: "is-act" }), out = (t) => ({ t, c: "is-out" }), ok = (t) => ({ t, c: "is-done" }), idle = (t) => ({ t, c: "is-ghost" });
        const start = f(act("needs old bookings"), idle("idle"), idle("not yet here"), "The log page is not in memory: the disk must be read.");
        if (option === "sock") return [
            start,
            f(act("epoll_ctl(file)"), idle("unused"), idle("not yet here"), "The loop tries to watch the file."),
            f(out("EPERM"), idle("unused"), idle("not yet here"), "epoll refuses a regular file."),
            f(act("poll(file)"), idle("unused"), idle("not yet here"), "<code>poll</code> answers <b>readable</b> at once."),
            f(out("asleep in read()"), idle("unused"), idle("not yet here"), "The read sleeps until the disk answers."),
            f(out("asleep in read()"), idle("unused"), out("waiting"), "A seat-map request arrives. Nobody can take it."),
            f(ok("read returns"), idle("unused"), act("served late"), "<b>Conclusion.</b> A file cannot be waited for by readiness: the whole loop paid for the disk."),
        ];
        const who = option === "pool" ? "a pool thread" : "the kernel";
        return [
            start,
            f(act(option === "pool" ? "queues a job" : "fills an SQE"), idle("idle"), idle("not yet here"), "The loop describes the read and hands it to " + who + "."),
            f(ok("free"), act(option === "pool" ? "asleep in read()" : "reading"), idle("not yet here"), "The wait happens away from the event loop."),
            f(act("takes request"), act("reading"), act("arrived"), "A seat-map request arrives while the disk is still busy."),
            f(ok("free"), act("reading"), ok("served"), "The seat map is served at once."),
            f(act("gets result"), ok("finished"), ok("served"), option === "pool" ? "The thread reports back to the loop." : "The loop finds a CQE with the byte count."),
            f(ok("free"), idle("idle"), ok("served"), "<b>Conclusion.</b> " + (option === "pool" ? "It works, but at most as many file reads wait at once as there are pool threads." : "The read completes without a pool in your program.")),
        ];
    },
};

VIZ["t66-q-copies"] = {
    title: "Follow One 64 KiB Chunk",
    legend: [["lg-act", "data arrives here"], ["lg-done", "holds the data"]],
    options: [
        { value: "rw", label: "1. read + write" },
        { value: "sf", label: "2. sendfile" },
    ],
    build(option = "rw") {
        const names = ["disk", "page cache", "your buffer", "socket buffer", "card"];
        const f = (at, have, calls, copies, note) => {
            const marks = {};
            have.forEach((i) => (marks[i] = "is-done"));
            if (at >= 0) marks[at] = "is-act";
            return { stage: stackHTML(chipsHTML(names, marks), rowHTML("calls", [String(calls)]), rowHTML("CPU copies", [copies + " x 64 KiB"])), note };
        };
        if (option === "rw") return [
            f(-1, [0], 0, 0, "The chunk is on disk."),
            f(1, [0], 1, 0, "<code>read()</code> starts. The disk copies into the page cache by DMA."),
            f(2, [0, 1], 1, 1, "The CPU copies it into your buffer."),
            f(3, [0, 1, 2], 2, 2, "<code>write()</code>: the CPU copies it into the socket buffer."),
            f(4, [0, 1, 2, 3], 2, 2, "The card takes it by DMA."),
            f(-1, [0, 1, 4], 61036, 2, "Over 30,518 chunks that is 61,036 calls."),
            f(-1, [4], 61036, 2, "<b>Conclusion.</b> Two calls and two CPU copies per chunk: 4 GB copied for 2 GB."),
        ];
        return [
            f(-1, [0], 0, 0, "The chunk is on disk."),
            f(0, [0], 1, 0, "<code>sendfile()</code> is called once for a very large range."),
            f(1, [0], 1, 0, "The disk copies into the page cache by DMA."),
            f(3, [0, 1], 1, 1, "Without scatter-gather the CPU copies into the socket buffer. With it, only references are passed."),
            f(4, [0, 1, 3], 1, 1, "The card takes the data by DMA. Your buffer was never used."),
            f(-1, [0, 1, 4], 1, 1, "All 2 GB fits under the per-call limit of 2,147,479,552 bytes."),
            f(-1, [4], 1, 1, "<b>Conclusion.</b> 1 call instead of 61,036, and at most one CPU copy (none with a gathering card)."),
        ];
    },
};

VIZ["t66-q-link"] = {
    title: "Write and fsync in One Batch",
    legend: [["lg-act", "running"], ["lg-done", "succeeded"], ["lg-out", "unsafe"]],
    options: [
        { value: "free", label: "1. Not linked" },
        { value: "link", label: "2. Linked" },
    ],
    build(option = "free") {
        const linked = option === "link";
        const f = (w, s, mem, disk, note) => ({
            stage: stackHTML(rowHTML("write", [w]), rowHTML("fsync", [s]), rowHTML("page cache", [mem]), rowHTML("disk", [disk])),
            note,
        });
        const wait = { t: "waiting", c: "is-ghost" }, run = { t: "running", c: "is-act" }, ok = { t: "done", c: "is-done" }, no = "no record";
        const rec = { t: "B-000417", c: "is-done" };
        if (linked) return [
            f(wait, wait, no, no, "Two SQEs, with <code>IOSQE_IO_LINK</code> on the write."),
            f(run, wait, no, no, "Only the write starts."),
            f(ok, wait, rec, no, "It succeeds: the record is in memory."),
            f(ok, run, rec, no, "Now the fsync starts."),
            f(ok, run, rec, rec, "The record reaches the disk."),
            f(ok, ok, rec, rec, "<b>Conclusion.</b> Both succeeded, so confirming seat F7 is now safe."),
        ];
        return [
            f(wait, wait, no, no, "Two SQEs, no link."),
            f(run, run, no, no, "Both may start at once."),
            f(run, ok, no, no, "The fsync finds nothing of this record and finishes."),
            f(run, { t: "seat confirmed", c: "is-out" }, no, no, "The program sees the fsync CQE and tells Mira her seat is booked."),
            f(ok, ok, rec, no, "The write finishes. The record is only in memory."),
            f(ok, ok, { t: "power cut", c: "is-out" }, { t: "no record", c: "is-out" }, "<b>Conclusion.</b> Order in the queue is not order of execution: the booking is gone."),
        ];
    },
};
    }

    // ── Topic 67: Network File Systems and RPC ──
    {
VIZ["t67-stateless"] = {
    title: "Retry Carries a Client Through a Server Crash",
    legend: [["lg-act", "in flight"], ["lg-done", "done"], ["lg-out", "server down"]],
    build() {
        const frame = (client, server, msg, note) => ({
            stage: stackHTML(
                panesHTML([{ title: "client memory", items: client, empty: "nothing" }, { title: "server memory about this client", items: [], empty: "nothing" }]),
                rowHTML("on the wire", [msg]),
                rowHTML("server", [server])),
            note,
        });
        const up = { t: "running", c: "is-done" };
        const down = { t: "crashed", c: "is-out" };
        const idle = { t: "quiet", c: "is-ghost" };
        const act = (t) => ({ t, c: "is-act" });
        const ok = (t) => ({ t, c: "is-done" });
        const lost = (t) => ({ t, c: "is-out" });
        const fh = "handle of screen1.map";
        return [
            frame([], up, idle, "The client wants to read and change <code>screen1.map</code>. The server keeps no notes about clients."),
            frame([], up, act("LOOKUP(dir, screen1.map)"), "<code>open()</code> turns into a <code>LOOKUP</code> of the name in its directory."),
            frame([fh], up, ok("reply: handle"), "The server returns a <b>file handle</b>. The client stores it."),
            frame([fh, "position 0"], up, act("READ(handle, 0, 64)"), "Each <code>READ</code> names the handle, offset and count."),
            frame([fh, "position 64"], up, ok("reply: 64 bytes"), "The <b>client</b> moves its file position. The server does not know it."),
            frame([fh, "position 64"], down, idle, "The server crashes. It had no open-file table to lose."),
            frame([fh, "position 64", "WRITE pending"], down, lost("WRITE(handle, 66, 1, X): no reply"), "A write gets no reply. The client cannot tell why."),
            frame([fh, "position 64", "WRITE pending"], down, act("same WRITE again"), "A <code>hard</code> mount keeps retrying, waiting longer each time."),
            frame([fh, "position 64", "WRITE pending"], up, act("same WRITE again"), "The server restarts. The handle still names the same inode."),
            frame([fh, "position 64"], up, ok("reply: written"), "Writing <code>X</code> at byte 66 is idempotent, so it does not matter whether an earlier copy ran."),
            frame([fh, "position 64"], up, idle, "<b>Conclusion.</b> No server state plus idempotent requests means crash recovery is just retry."),
        ];
    },
};

VIZ["t67-q-retry"] = {
    title: "The Reply Is Lost: What Does the Retry Do?",
    legend: [["lg-act", "in flight"], ["lg-done", "correct"], ["lg-out", "wrong"]],
    options: [
        { value: "blind", label: "Just send it again" },
        { value: "check", label: "Refuse if sold" },
        { value: "id", label: "Request ID" },
    ],
    build(option = "blind") {
        const lines = {
            blind: ["map[66] = 'X'", "append record"],
            check: ["if sold: reply 'sold out'", "map[66] = 'X'; append record", "reply 'booked'"],
            id: ["if id seen: replay answer", "map[66] = 'X'; append record", "save id -> answer"],
        }[option];
        const frame = (wire, seat, records, answer, line, note) => ({
            stage: splitHTML(stackHTML(
                rowHTML("wire", [wire]),
                rowHTML("seat F7", [{ t: seat, c: seat === "X" ? "is-done" : "is-ghost" }]),
                rowHTML("log records", [{ t: String(records), c: records > 1 ? "is-out" : "is-done" }]),
                rowHTML("outcome for Mira", [answer])), "lantern-01", lines, line < 0 ? {} : { [line]: "is-act" }),
            note,
        });
        const none = { t: "nothing yet", c: "is-ghost" };
        const act = (t) => ({ t, c: "is-act" });
        const req = option === "id" ? "book(F7, id mira-1)" : "book(F7)";
        const first = option === "blind" ? 0 : 1;
        const out = [
            frame({ t: "idle", c: "is-ghost" }, ".", 0, none, -1, "Seat F7 is free and the log has no record for Mira."),
            frame(act(req), ".", 0, none, -1, "<code>lantern-02</code> sends the booking."),
            frame({ t: "running", c: "is-act" }, "X", 1, none, first, "lantern-01 sells the seat and appends one record."),
            frame({ t: "reply lost", c: "is-out" }, "X", 1, none, -1, "The reply never arrives. The work is already done."),
            frame(act("retry: " + req), "X", 1, none, -1, "The timer fires and the client sends again."),
        ];
        if (option === "blind") {
            out.push(frame(act("running again"), "X", 2, none, 1, "The procedure runs a second time. The byte is unchanged, but a second record appears."));
            out.push(frame(act("reply: booked"), "X", 2, { t: "booked", c: "is-done" }, -1, "Mira sees success and does not know about the extra record."));
            out.push(frame({ t: "idle", c: "is-ghost" }, "X", 2, { t: "charged twice", c: "is-out" }, -1, "<b>Conclusion.</b> Retrying a non-idempotent call duplicates its effect."));
        } else if (option === "check") {
            out.push(frame(act("checking"), "X", 1, none, 0, "The server finds <code>X</code> and cannot know who bought it."));
            out.push(frame(act("reply: sold out"), "X", 1, { t: "sold out", c: "is-out" }, 0, "Mira is told the seat is gone."));
            out.push(frame({ t: "idle", c: "is-ghost" }, "X", 1, { t: "wrong answer", c: "is-out" }, -1, "<b>Conclusion.</b> One record, but the retry gets a different answer from the first call."));
        } else {
            out.push(frame(act("id mira-1 seen"), "X", 1, none, 0, "The server finds the ID and does not run the booking again."));
            out.push(frame(act("reply: booked"), "X", 1, { t: "booked", c: "is-done" }, 0, "It replays the saved answer."));
            out.push(frame({ t: "idle", c: "is-ghost" }, "X", 1, { t: "booked once", c: "is-done" }, -1, "<b>Conclusion.</b> A remembered ID gives at-most-once execution with the same answer."));
        }
        return out;
    },
};

VIZ["t67-q-stale"] = {
    title: "When Does lantern-02 See the Sale?",
    legend: [["lg-act", "acting"], ["lg-done", "fresh"], ["lg-out", "stale"]],
    options: [
        { value: "open", label: "Keep the file open" },
        { value: "reopen", label: "Open per request" },
        { value: "owner", label: "One owner sells" },
    ],
    build(option = "open") {
        const frame = (server, cache, action, note) => ({
            stage: stackHTML(
                rowHTML("files-01 byte 66", [{ t: server, c: server === "X" ? "is-done" : "is-ghost" }]),
                rowHTML("lantern-02 sees", [cache]),
                rowHTML("step", [action])),
            note,
        });
        const act = (t) => ({ t, c: "is-act" });
        const fresh = (t) => ({ t, c: "is-done" });
        const stale = (t) => ({ t, c: "is-out" });
        const out = [
            frame(".", { t: "nothing", c: "is-ghost" }, act("18:00 start"), "F7 is free on the server."),
            frame(".", fresh("."), act("lantern-02 reads"), "<code>lantern-02</code> opens the map and reads <code>.</code>, which it caches."),
            frame(".", fresh("."), act("lantern-01 writes X"), "lantern-01 has <code>X</code> in its own memory only."),
            frame("X", stale("."), act("lantern-01 closes"), "<code>close()</code> pushes the byte to the server. The other cache is now old."),
        ];
        if (option === "open") {
            out.push(frame("X", stale("."), act("read again, same open"), "No new <code>open()</code>, so no promise of a check."));
            out.push(frame("X", stale("still may be ."), act("waiting"), "It stays possible until the client revalidates."));
            out.push(frame("X", stale("."), act("shows F7 as free"), "<b>Conclusion.</b> A file held open can show old data after another machine has closed its write."));
        } else if (option === "reopen") {
            out.push(frame("X", stale("."), act("open()"), "The new <code>open()</code> asks the server for attributes."));
            out.push(frame("X", fresh("X"), act("cache dropped, read"), "The file changed, so the client fetches the byte again."));
            out.push(frame("X", fresh("X"), act("shows F7 as sold"), "<b>Conclusion.</b> Open after close sees the write, at the cost of a round trip."));
        } else {
            out.push(frame("X", stale("."), act("Dev asks for F7"), "<code>lantern-02</code> does not decide from its cache."));
            out.push(frame("X", act("asks the owner"), act("request to lantern-01"), "The owner checks and writes under <code>seatLock</code>."));
            out.push(frame("X", fresh("sold out"), act("reply to Dev"), "<b>Conclusion.</b> With one owner of the seat data, a stale cache cannot sell a seat twice."));
        }
        return out;
    },
};
    }

    // ── Topic 68: Sockets and the Kernel Network Path ──
    {
const t68Stages = [
    ["NIC", "ring buffer"], ["CPU", "IRQ, then softirq"], ["stack", "IP, TCP"], ["socket", "receive queue"], ["boxoffice", "read()"],
];
function t68Path(active, done, info, extra) {
    const chips = t68Stages.map(([a, b], i) => ({ t: a + ": " + b, c: i === active ? "is-act" : i < done ? "is-done" : "" }));
    return stackHTML(rowHTML("path", chips), rowHTML("request", [info]), rowHTML("CPU / process", [extra]));
}
VIZ["t68-packet-in"] = {
    title: "Mira's Request Travels from the Card to boxoffice",
    legend: [["lg-act", "working now"], ["lg-done", "finished"]],
    build() {
        const f = (a, d, info, extra, note) => ({ stage: t68Path(a, d, info, extra), note });
        return [
            f(-1, 0, "on the wire", "boxoffice asleep in epoll", "Mira clicks seat F7. Her request is on the way. <code>boxoffice</code> sleeps in <code>epoll</code>."),
            f(0, 0, "frame in RAM", "not involved yet", "The NIC writes the frame into a ring buffer in RAM by DMA. No CPU copies it."),
            f(1, 1, "frame in RAM", "hard interrupt", "The NIC raises an interrupt. The handler only schedules NAPI and masks further interrupts for that queue."),
            f(1, 1, "batch of frames", "NET_RX softirq polls", "The <b>softirq</b> polls the ring and takes a batch. <b>GRO</b> may merge segments of one connection."),
            f(2, 2, "IP packet", "softirq", "IP checks the packet and netfilter rules apply. Then TCP looks up the socket by the four address values."),
            f(3, 3, "bytes queued", "softirq", "TCP appends the bytes to the socket's <b>receive queue</b>. The queue has a size limit."),
            f(3, 3, "bytes queued", "epoll marks fd ready", "The socket wakes its waiter: <code>epoll</code> reports the descriptor as readable."),
            f(4, 4, "copied out", "event loop runs", "The event loop calls <code>read()</code>. The bytes are copied into <code>boxoffice</code>'s memory."),
            f(-1, 5, "parsed", "request handler runs", "Node's HTTP parser builds the request and calls your handler."),
            f(-1, 5, "parsed", "request handler runs", "<b>Conclusion.</b> Interrupt, softirq, queue, wake-up, copy: a slow reader or a busy CPU shows up as a queue filling somewhere on this path."),
        ].map((x, i) => (i === 9 ? { ...x, stage: stackHTML(x.stage, rowHTML("check", [{ t: "queue full? that is where to look", c: "is-done" }])) } : x));
    },
};

VIZ["t68-q-queue"] = {
    title: "The Accept Queue During a 2 s Stall",
    legend: [["lg-act", "filling"], ["lg-out", "dropped"], ["lg-done", "drained"]],
    options: [
        { value: "raise", label: "Raise the backlog" },
        { value: "unblock", label: "Unblock and add workers" },
    ],
    build(option = "raise") {
        const raise = option === "raise";
        const rows = raise
            ? [[0, 0, 0, "Backlog 511: the queue holds 512. The loop is about to block."],
               [0.25, 225, 0, "Arrivals: 900 per second. After 0.25 s, 225 wait."],
               [0.5, 450, 0, "After 0.5 s the queue is nearly full."],
               [0.57, 512, 1, "At 0.57 s it is full: 512 places."],
               [1, 512, 388, "New handshakes are now dropped. After 1 s, 900 arrived and 388 were dropped."],
               [2, 512, 1288, "After 2 s, 1,800 arrived: 512 waiting and 1,288 dropped."],
               [2.5, 512, 1288, "A larger backlog would keep them, but a saturated loop fills it again."],
               [2.5, 512, 1288, "<b>Conclusion.</b> A longer queue absorbs a burst. It does not make <code>accept()</code> faster."]]
            : [[0, 0, 0, "The slow job now runs off the event loop, and 3 workers share the port."],
               [0.25, 3, 0, "Arrivals: 900 per second, spread over 3 workers."],
               [0.5, 2, 0, "Each worker needs about 630 ms of CPU per second, so it keeps up."],
               [0.57, 3, 0, "At 0.57 s, where the old queue was full, only a few wait."],
               [1, 2, 0, "After 1 s nothing has been dropped."],
               [2, 3, 0, "After 2 s all 1,800 arrivals were accepted or are about to be."],
               [2.5, 2, 0, "The backlog is now only a cushion for bursts."],
               [2.5, 2, 0, "<b>Conclusion.</b> Fix the slow accepter; then a modest backlog is enough."]];
        return rows.map(([t, waiting, dropped, note]) => ({
            stage: stackHTML(
                ...(note.startsWith("<b>Conclusion.") ? [rowHTML("result", [{ t: raise ? "1,288 dropped" : "0 dropped", c: raise ? "is-out" : "is-done" }])] : []),
                rowHTML("time", [t + " s"]),
                rowHTML("accept queue", [{ t: waiting + " waiting (holds 512)", c: waiting >= 512 ? "is-act" : raise ? "" : "is-done" }]),
                rowHTML("dropped", [{ t: dropped.toLocaleString("en-US"), c: dropped ? "is-out" : "is-done" }]),
                rowHTML("arrived", [t >= 2 ? "1,800" : String(Math.round(t * 900))]),
            ),
            note,
        }));
    },
};

VIZ["t68-q-slow"] = {
    title: "Where the 16 MiB Goes",
    legend: [["lg-act", "producing"], ["lg-out", "piling up"], ["lg-done", "delivered"]],
    options: [
        { value: "write", label: "Write everything at once" },
        { value: "pipeline", label: "pipeline() with drain" },
    ],
    build(option = "write") {
        const loop = option === "write";
        // figures in MiB: [made, in Node, in kernel, at phone, note]; rounded model, kernel holds about 4
        const rows = loop
            ? [[0, 0, 0, 0, "The phone connects but does not read."],
               [1, 0, 1, 0, "The first chunks fit in the kernel's buffer."],
               [4, 0, 4, 0, "The kernel buffer is full at about 4 MiB."],
               [8, 4, 4, 0, "<code>write()</code> returns <code>false</code>, but the loop goes on. Node keeps the extra."],
               [16, 12, 4, 0, "All 16 MiB are produced at once: about 12 MiB sit in Node."],
               [16, 8, 4, 4, "The phone reads slowly; the memory stays held until it is sent."],
               [16, 0, 0, 16, "<b>Conclusion.</b> Memory peaked at about 12 MiB per client: 2,000 clients would need about 24,000 MiB."]]
            : [[0, 0, 0, 0, "The phone connects but does not read."],
               [1, 0, 1, 0, "<code>pipeline()</code> asks the generator for chunks."],
               [4, 0, 4, 0, "The kernel buffer is full at about 4 MiB."],
               [4.1, 0.1, 4, 0, "<code>write()</code> returns <code>false</code>: the generator pauses."],
               [8, 0.1, 4, 4, "The phone reads. Room opens, <code>'drain'</code> fires, more chunks are made."],
               [12, 0.1, 4, 8, "The same cycle repeats at the phone's speed."],
               [16, 0, 0, 16, "<b>Conclusion.</b> Node held only a little per client; the reader set the pace."]];
        return rows.map(([made, node, kern, phone, note]) => ({
            stage: stackHTML(
                rowHTML("produced", [{ t: made + " MiB", c: "is-act" }]),
                rowHTML("in Node", [{ t: node + " MiB", c: node > 1 ? "is-out" : "" }]),
                rowHTML("in kernel", [kern + " MiB"]),
                rowHTML("at phone", [{ t: phone + " MiB", c: phone ? "is-done" : "" }]),
            ),
            note,
        }));
    },
};

VIZ["t68-q-namespace"] = {
    title: "Two Ways from boxoffice to a Container",
    legend: [["lg-act", "trying"], ["lg-out", "fails"], ["lg-done", "works"]],
    options: [
        { value: "tcp", label: "TCP to 127.0.0.1" },
        { value: "uds", label: "UNIX socket path" },
    ],
    build(option = "tcp") {
        const tcp = option === "tcp";
        const nodes = {
            b: { x: 40, y: 40, w: 150, h: 40, label: "boxoffice" },
            h: { x: 40, y: 140, w: 150, h: 40, label: tcp ? "host lo" : "mounted dir" },
            i: { x: 370, y: 140, w: 150, h: 40, label: tcp ? "its own lo" : "socket file" },
            t: { x: 370, y: 40, w: 150, h: 40, label: "ticketd" },
        };
        const edges = [{ a: "b", b: "h" }, { a: "h", b: "i" }, { a: "t", b: "i" }];
        const at = (n, e, sub = {}) => scene(560, 220, nodes, edges, { n, e, sub, caps: [[115, 20, "host"], [445, 20, "container"]] });
        const f = (n, e, sub, note) => ({ stage: at(n, e, sub), note });
        const end = tcp ? "n-out" : "n-done";
        return [
            f({}, {}, {}, "<code>ticketd</code> has its own network namespace. <code>boxoffice</code> is on the host."),
            f({ t: "n-act" }, { "t>i": "e-act" }, { i: tcp ? "listening" : "bound here" }, tcp ? "<code>ticketd</code> listens on a TCP port inside its namespace." : "<code>ticketd</code> creates a socket file in a shared directory."),
            f({ t: "n-done", b: "n-act" }, { "t>i": "e-done" }, {}, "<code>boxoffice</code> wants to send a job."),
            f({ b: "n-act", h: "n-act" }, { "b>h": "e-act" }, {}, tcp ? "It connects to <code>127.0.0.1</code>. On the host that means the <i>host's</i> loopback." : "It connects to the path. The lookup goes through the file system."),
            f({ b: "n-act", h: end }, { "b>h": "e-act", "h>i": tcp ? "e-idle" : "e-act" }, { h: tcp ? "nothing there" : "same file" }, tcp ? "Each namespace has its own loopback. The connection never reaches the container." : "The mount makes the same socket file visible on both sides."),
            f({ b: end, h: end, i: tcp ? "n-idle" : "n-done" }, { "h>i": tcp ? "e-idle" : "e-done" }, { b: tcp ? "ECONNREFUSED" : "connected" }, tcp ? "The call fails with <code>ECONNREFUSED</code>." : "The connection is made, if the file's permissions allow."),
            f({ b: end, t: tcp ? "n-idle" : "n-done", i: tcp ? "n-idle" : "n-done", h: end }, {}, { b: tcp ? "job not sent" : "ticket ready" }, tcp ? "<b>Conclusion.</b> Loopback is private to a namespace; TCP needs a veth route instead." : "<b>Conclusion.</b> A UNIX path socket crosses network namespaces and is guarded by file permissions."),
        ];
    },
};
    }

    // ── Topic 69: Pipes in Depth, FIFOs and UNIX Domain Sockets ──
    {
VIZ["t69-ring-steps"] = {
    title: "A Writer Fills the Ring, Sleeps and Wakes",
    legend: [["lg-act", "just changed"], ["lg-done", "holds data"], ["lg-out", "asleep"]],
    build() {
        const frame = (tail, used, writer, reader, note, fresh = []) => {
            const vals = Array(16).fill("free"), marks = {};
            for (let i = 0; i < used; i++) { const k = (tail + i) % 16; vals[k] = "4K"; marks[k] = "is-done"; }
            fresh.forEach((k) => { marks[k] = "is-act"; });
            return {
                stage: stackHTML(rowHTML("pipe slots", chipsHTML(vals.map((x, i) => i + ": " + x), marks)), rowHTML("state", [`used ${used} of 16`, `next to empty: slot ${tail}`]), rowHTML("writer", [writer]), rowHTML("reader", [reader])),
                note,
            };
        };
        const run = { t: "writing", c: "is-act" }, idle = "not reading", sleep = { t: "asleep: pipe full", c: "is-out" }, rd = { t: "reading", c: "is-act" };
        return [
            frame(0, 0, "ready", idle, "An empty pipe has 16 free slots, one page each."),
            frame(0, 1, run, idle, "A <code>write()</code> of 4,096 bytes fills slot 0.", [0]),
            frame(0, 4, run, idle, "Three more writes fill slots 1 to 3.", [1, 2, 3]),
            frame(0, 10, run, idle, "The reader is busy, so the data piles up.", [4, 5, 6, 7, 8, 9]),
            frame(0, 16, run, idle, "All 16 slots are used: 65,536 bytes.", [10, 11, 12, 13, 14, 15]),
            frame(0, 16, sleep, idle, "The next <code>write()</code> finds no free slot. The writer sleeps in the kernel."),
            frame(1, 15, sleep, rd, "The reader takes a page from slot 0. The slot becomes free."),
            frame(1, 15, { t: "woken", c: "is-act" }, "has 4,096 bytes", "The reader's side wakes the sleeping writer."),
            frame(1, 16, run, "working", "The writer reuses slot 0: the ring has wrapped round.", [0]),
            frame(5, 12, run, rd, "The reader empties four more slots, always the oldest first."),
            frame(5, 12, "ready", "working", "<b>Conclusion.</b> A pipe is a bounded ring: a fast writer is slowed to the reader's pace."),
        ];
    },
};

VIZ["t69-q-backlog"] = {
    title: "The Rush: 30 Jobs In, 25 Out Each Second",
    legend: [["lg-act", "growing"], ["lg-out", "full"], ["lg-done", "handled"]],
    options: [{ value: "bigger", label: "Bigger pipe" }, { value: "bounded", label: "Bounded queue of 8" }],
    build(option = "bigger") {
        const frame = (rows, note) => ({ stage: stackHTML(...rows.map(([l, c]) => rowHTML(l, c))), note });
        if (option === "bounded") {
            const f = (time, q, held, state, note) => frame([["time", [time]], ["queue", cellsHTML(Array.from({ length: 8 }, (_, i) => (i < q ? "job" : "-")), Object.fromEntries(Array.from({ length: q }, (_, i) => [i, "is-done"])))], ["deferred", [{ t: held, c: state }]]], note);
            return [
                f("0 s", 0, "0 jobs", "is-done", "The queue holds at most 8 jobs."),
                f("0.4 s", 2, "0 jobs", "is-done", "Arrivals are 5 per second faster than rendering."),
                f("0.8 s", 4, "0 jobs", "is-done", "After 0.8 s the backlog is 4 jobs."),
                f("1.2 s", 6, "0 jobs", "is-done", "After 1.2 s it is 6 jobs."),
                f("1.6 s", 8, "0 jobs", "is-done", "After 8 / 5 = 1.6 s the queue is full."),
                f("2.6 s", 8, "about 5 jobs", "is-act", "From now on <code>boxoffice</code> defers about 5 jobs a second and can say so."),
                f("3 s", 8, "7 jobs", "is-out", "<b>Conclusion.</b> The shortage shows in under 2 s, and a queued job waits at most 8 × 40 ms = 320 ms."),
            ];
        }
        const f = (time, jobs, wait, state, note) => frame([["time", [time]], ["pipe", [{ t: jobs, c: state }]], ["newest job waits", [wait]]], note);
        return [
            f("0 s", "0 jobs of 16,384", "0 s", "is-done", "The pipe has been enlarged to 1 MiB: room for 16,384 records."),
            f("60 s", "300 jobs", "12 s", "is-act", "After one minute 300 jobs wait. Nothing reports an error."),
            f("204.8 s", "1,024 jobs", "41 s", "is-act", "A default pipe would be full here. The big one keeps absorbing."),
            f("600 s", "3,000 jobs", "120 s", "is-act", "After ten minutes a ticket takes two minutes to appear."),
            f("1,800 s", "9,000 jobs", "360 s", "is-act", "After half an hour the wait is six minutes."),
            f("3,276.8 s", "16,384 jobs: full", "about 655 s", "is-out", "The 1 MiB pipe is full. The problem is back, now with an 11-minute queue."),
            f("later", "full, and staying full", "about 11 minutes", "is-out", "<b>Conclusion.</b> A bigger buffer only delays the moment and lengthens every wait."),
        ];
    },
};

VIZ["t69-q-deadlock"] = {
    title: "Two Pipes Between Parent and Child",
    legend: [["lg-act", "moving"], ["lg-out", "asleep"], ["lg-done", "finished"]],
    options: [{ value: "writefirst", label: "Write everything first" }, { value: "poll", label: "Both directions with poll" }],
    build(option = "writefirst") {
        const frame = (p, inp, c, out, note) => ({ stage: stackHTML(rowHTML("parent", [p]), rowHTML("input pipe", [inp]), rowHTML("child", [c]), rowHTML("result pipe", [out])), note });
        const a = (t) => ({ t, c: "is-act" }), o = (t) => ({ t, c: "is-out" }), d = (t) => ({ t, c: "is-done" });
        if (option === "poll") {
            return [
                frame("has 1 MiB to send", "empty", "waiting", "empty", "The parent watches both pipes with <code>poll()</code>."),
                frame(a("writes 4,096"), a("4,096"), "waiting", "empty", "The input pipe has room, so the parent writes one chunk."),
                frame("in poll", "empty", a("reads, converts"), "empty", "The child takes the chunk."),
                frame("in poll", "empty", a("writes result"), a("4,096"), "The child writes the result."),
                frame(a("reads result"), a("more chunks"), "working", "empty", "The parent drains the result pipe whenever it has data."),
                frame(a("closes input"), "end of file", "working", "last results", "After 1,048,576 bytes the parent closes its write end."),
                frame(d("got 1,048,576"), "closed", d("exited"), d("drained"), "<b>Conclusion.</b> No side waits on a full pipe while the other one is ignored."),
            ];
        }
        return [
            frame("has 1 MiB to send", "empty", "waiting", "empty", "The parent plans to write all of it and read afterwards."),
            frame(a("writing"), a("filling"), a("reads 4,096"), "empty", "Chunks move through the child."),
            frame(a("writing"), a("filling"), a("writes results"), a("filling"), "Results pile up because nobody reads them."),
            frame(a("writing"), a("filling"), o("asleep in write"), o("full: 65,536"), "The result pipe is full. The child sleeps, holding 4,096 bytes."),
            frame(a("writing"), o("full: 65,536"), o("asleep in write"), o("full: 65,536"), "Without a reader, the input pipe fills too."),
            frame(o("asleep in write"), o("full: 65,536"), o("asleep in write"), o("full: 65,536"), "The parent sleeps after 135,168 bytes."),
            frame(o("asleep for ever"), o("full"), o("asleep for ever"), o("full"), "<b>Conclusion.</b> Each side waits for the other: a deadlock."),
        ];
    },
};

VIZ["t69-q-handle"] = {
    title: "Taking Over a Listening Socket",
    legend: [["lg-act", "changing"], ["lg-out", "failed"], ["lg-done", "working"]],
    options: [{ value: "number", label: "Send the number" }, { value: "handle", label: "Pass the socket" }],
    build(option = "number") {
        const frame = (oldT, newT, sock, note) => ({ stage: stackHTML(rowHTML("old process", [oldT]), rowHTML("new process", [newT]), rowHTML("kernel socket :8080", [sock])), note });
        const a = (t) => ({ t, c: "is-act" }), o = (t) => ({ t, c: "is-out" }), d = (t) => ({ t, c: "is-done" });
        const good = option === "handle";
        const start = [
            frame(d("fd 22 → socket"), "not started", d("1 reference"), "The old process listens. Its descriptor number for the socket is 22."),
            frame(d("fd 22 → socket"), a("started"), d("1 reference"), "The new process starts with its own descriptor table."),
        ];
        if (good) {
            return start.concat([
                frame(a("sends the socket"), "waiting", d("1 reference"), "The old process calls <code>send(message, server)</code>."),
                frame(d("fd 22 → socket"), a("new fd → socket"), a("2 references"), "The kernel adds an entry to the receiver's table, pointing to the same socket."),
                frame(d("fd 22 → socket"), d("accepting, says ready"), d("2 references"), "The new process confirms that it serves connections."),
                frame(a("closes its copy"), d("accepting"), d("1 reference"), "Closing the old copy does not close the socket."),
                frame("drains and exits", d("accepting"), d("still listening"), "<b>Conclusion.</b> The port never stopped listening."),
            ]);
        }
        return start.concat([
            frame(a("sends the number 22"), "waiting", d("1 reference"), "Only the integer travels."),
            frame(d("fd 22 → socket"), a("looks up fd 22"), d("1 reference"), "The new process looks in its own table."),
            frame(d("fd 22 → socket"), o("fd 22: nothing"), d("1 reference"), "There is no such entry: <code>EBADF</code>."),
            frame(a("exits anyway"), o("has no socket"), o("closed"), "If the old process now exits, the last reference goes."),
            frame("gone", o("has no socket"), o("connection refused"), "<b>Conclusion.</b> A number is not a socket. The kernel must pass the reference."),
        ]);
    },
};
    }

    // ── Topic 70: Shared Memory, Message Queues and Semaphores Between Processes ──
    {
VIZ["t70-shm-handoff"] = {
    title: "Job 417 Crosses Shared Memory",
    legend: [["lg-act", "running"], ["lg-cmp", "sleeping"], ["lg-done", "done"]],
    build() {
        const f = (p, job, sem, c, note) => ({
            stage: stackHTML(
                rowHTML("boxoffice", [p]),
                rowHTML("shared region", [{ t: "job = " + job[0], c: job[1] }, { t: "ready = " + sem[0], c: sem[1] }]),
                rowHTML("ticketd", [c])),
            note,
        });
        const run = (t) => ({ t, c: "is-act" }), wait = (t) => ({ t, c: "is-cmp" }), ok = (t) => ({ t, c: "is-done" });
        return [
            f("not started", ["0", ""], ["0", ""], "not started", "A new object is made with <code>shm_open</code> and sized with <code>ftruncate</code>. Its bytes are zero."),
            f(ok("mapped"), ["0", ""], ["0", ""], ok("mapped"), "Both processes <code>mmap</code> it. <code>ready</code> is a semaphore inside the region, starting at 0."),
            f("busy", ["0", ""], ["0", ""], run("sem_wait()"), "<code>ticketd</code> asks for a job."),
            f("busy", ["0", ""], ["0", ""], wait("asleep in futex"), "The count is 0, so <code>ticketd</code> sleeps in the kernel and uses no CPU."),
            f(run("store 417"), ["417", "is-act"], ["0", ""], wait("asleep in futex"), "<code>boxoffice</code> stores the job. This is a plain memory write."),
            f(run("sem_post()"), ["417", "is-done"], ["1", "is-act"], wait("asleep in futex"), "<code>sem_post</code> raises the count. The job was written <b>before</b> this."),
            f(ok("back to work"), ["417", "is-done"], ["1", "is-act"], run("woken"), "Somebody was waiting, so the kernel wakes it."),
            f(ok("back to work"), ["417", "is-done"], ["0", ""], run("takes 1 permit"), "<code>sem_wait</code> takes the permit and returns. The count is 0 again."),
            f(ok("back to work"), ["417", "is-act"], ["0", ""], run("reads 417"), "<code>ticketd</code> reads the job where it lies. Nothing was copied through the kernel."),
            f(ok("back to work"), ["417", "is-done"], ["0", ""], ok("renders"), "<b>Conclusion.</b> The region carries the bytes; the semaphore carries the timing."),
        ];
    },
};

VIZ["t70-q-permits"] = {
    title: "Who Gives the Permits Back?",
    legend: [["lg-act", "holds"], ["lg-out", "lost"], ["lg-done", "free"]],
    options: [
        { value: "restart", label: "Restart only" },
        { value: "unlink", label: "Unlink, then create" },
        { value: "flock", label: "flock on slot files" },
    ],
    build(option = "restart") {
        const flock = option === "flock";
        const free = { t: "free", c: "is-done" }, held = { t: "held", c: "is-act" }, lost = { t: "lost", c: "is-out" };
        const f = (slots, proc, note) => ({
            stage: stackHTML(rowHTML(flock ? "slot files" : "permits", slots), rowHTML("renderers", [proc])),
            note,
        });
        const start = [
            f([free, free, free], "starting", flock ? "Three slot files, all unlocked." : "The named semaphore holds 3 permits."),
            f([held, held, held], { t: "one renderer holds 3", c: "is-act" }, "A buggy renderer takes all three."),
        ];
        if (flock) return start.concat([
            f([held, held, held], { t: "it crashes", c: "is-out" }, "It dies without unlocking anything."),
            f([free, held, held], { t: "kernel cleans up", c: "is-act" }, "The kernel closes its descriptors. Closing the last one drops the lock."),
            f([free, free, free], "kernel cleaned up", "All three locks are gone."),
            f([held, free, free], { t: "new renderer", c: "is-act" }, "A new renderer locks the first free slot."),
            f([free, free, free], { t: "rendered", c: "is-done" }, "<b>Conclusion.</b> A lock tied to a descriptor cannot outlive its holder."),
        ]);
        const crash = start.concat([
            f([lost, lost, lost], { t: "it crashes", c: "is-out" }, "Nobody calls <code>sem_post</code>. The kernel does not do it for you."),
            f([lost, lost, lost], "restarting", "The name <code>/dev/shm/sem.lantern-render70</code> is still there, with count 0."),
        ]);
        if (option === "restart") return crash.concat([
            f([lost, lost, lost], "sem_open(O_CREAT, 3)", "The name exists, so the value 3 is ignored."),
            f([lost, lost, lost], { t: "asleep in sem_wait", c: "is-cmp" }, "Every renderer waits for a post that never comes."),
            f([lost, lost, lost], { t: "hung", c: "is-out" }, "<b>Conclusion.</b> Restarting programs does not reset kernel-lifetime objects."),
        ]);
        return crash.concat([
            f([{ t: "gone", c: "is-out" }], "parent: sem_unlink", "The parent removes the old name."),
            f([free, free, free], "parent: sem_open(3)", "<code>O_CREAT | O_EXCL</code> makes a new semaphore with 3 permits."),
            f([held, free, free], { t: "rendering", c: "is-done" }, "<b>Conclusion.</b> This repairs a restart, but not a crash while the service runs."),
        ]);
    },
};

VIZ["t70-q-robust"] = {
    title: "The Lock Holder Dies",
    legend: [["lg-act", "holds lock"], ["lg-cmp", "waiting"], ["lg-out", "dead or stuck"], ["lg-done", "fine"]],
    options: [
        { value: "stalled", label: "Default mutex" },
        { value: "robust", label: "Robust mutex" },
    ],
    build(option = "stalled") {
        const act = (t) => ({ t, c: "is-act" }), wait = (t) => ({ t, c: "is-cmp" }), bad = (t) => ({ t, c: "is-out" }), ok = (t) => ({ t, c: "is-done" });
        const f = (w1, w2, lock, map, note) => ({
            stage: stackHTML(rowHTML("worker 1", [w1]), rowHTML("worker 2", [w2]), rowHTML("shared", [lock, map])),
            note,
        });
        const head = [
            f("idle", "idle", ok("mutex free"), "F7 = .", "Two workers share the mutex and the seat map."),
            f(act("lock()"), "idle", act("owner: worker 1"), "F7 = .", "Worker 1 takes the lock."),
            f(act("writes F7"), wait("lock() waits"), act("owner: worker 1"), act("F7 = X"), "It marks F7. Worker 2 waits for the lock."),
            f(bad("killed"), wait("lock() waits"), bad("owner: dead"), bad("half done booking"), "Worker 1 dies before writing the booking record."),
        ];
        if (option === "stalled") return head.concat([
            f(bad("gone"), wait("still waits"), bad("still locked"), bad("half done booking"), "The mutex is <code>STALLED</code>: nobody is told."),
            f(bad("gone"), bad("hung"), bad("still locked"), bad("half done booking"), "<b>Conclusion.</b> Every later booking on this screen hangs."),
        ]);
        return head.concat([
            f(bad("gone"), act("EOWNERDEAD"), act("owner: worker 2"), bad("half done booking"), "The kernel marks the lock. Worker 2 gets it, with the error code <code>EOWNERDEAD</code>."),
            f(bad("gone"), act("repair"), act("owner: worker 2"), act("check bookings.log"), "It rebuilds the seat from the log: no record, so F7 is free."),
            f(bad("gone"), act("consistent()"), act("owner: worker 2"), ok("F7 = ."), "<code>pthread_mutex_consistent</code> says the data is sound again."),
            f(bad("gone"), ok("unlock()"), ok("mutex free"), ok("F7 = ."), "<b>Conclusion.</b> Robust mutex plus a repair step turns a hang into a recovery."),
        ]);
    },
};

VIZ["t70-q-mq"] = {
    title: "What Fills Up First?",
    legend: [["lg-act", "waiting job"], ["lg-out", "no room"], ["lg-done", "free"]],
    options: [
        { value: "bytes", label: "Count bytes (wrong)" },
        { value: "slots", label: "Count messages" },
    ],
    build(option = "bytes") {
        const bytes = option === "bytes";
        const f = (sec, note) => {
            const used = Math.min(10, sec * 5);
            const cells = Array.from({ length: 10 }, (_, i) => (i < used ? "J" : "-"));
            const marks = {};
            cells.forEach((c, i) => (marks[i] = c === "J" ? "is-active" : "is-dim"));
            const claimed = bytes ? (sec * 5) + " of 1280 (imagined)" : used + " of 10";
            return { stage: stackHTML(rowHTML("10 real slots", cellsHTML(cells, marks)), rowHTML("after " + sec + " s", [{ t: "jobs counted: " + claimed, c: used === 10 && !bytes ? "is-out" : "is-act" }])), note };
        };
        const g = (title, t, c, note) => ({ stage: stackHTML(rowHTML(title, [{ t, c }])), note });
        const head = [
            f(0, "The queue starts empty. Each job needs one slot."),
            f(1, "After 1 s the backlog is 5 jobs: 30 arrive, 25 are rendered."),
        ];
        if (bytes) return head.concat([
            f(2, "The sum says 10 of 1,280 places are used. In fact all 10 slots are taken."),
            g("mq_send", "EAGAIN or sleeps", "is-out", "The 11th waiting job is refused, although only 640 bytes are stored."),
            g("plan said", "safe for 256 s", "is-out", "The plan assumed bytes. The limit counts messages."),
            g("real life", "full after 2 s", "is-out", "<b>Conclusion.</b> A small message still costs a whole slot."),
        ]);
        return head.concat([
            f(2, "After 2 s all 10 slots are used."),
            g("mq_send", "EAGAIN or sleeps", "is-out", "The sender must now wait or handle the error."),
            g("after 60 s", "300 jobs owed", "is-act", "5 per second for 60 s is 300 jobs, or 12 s of rendering."),
            g("design", "rebuild from bookings.log", "is-done", "<b>Conclusion.</b> Keep the queue short and the paid bookings safe on disk."),
        ]);
    },
};

VIZ["t70-q-batch"] = {
    title: "Where Are the 8 MiB?",
    legend: [["lg-act", "in use"], ["lg-done", "usable"], ["lg-idle", "empty"]],
    options: [
        { value: "clone", label: "Clone" },
        { value: "transfer", label: "Transfer" },
        { value: "share", label: "Share" },
    ],
    build(option = "clone") {
        const on = (t) => ({ t, c: "is-act" }), ok = (t) => ({ t, c: "is-done" }), off = (t) => ({ t, c: "is-ghost" });
        const f = (a, b, total, note) => ({ stage: stackHTML(rowHTML("T1", [a]), rowHTML("worker", [b]), rowHTML("buffer memory", [total])), note });
        const head = [
            f(off("no buffer yet"), off("waiting"), "0 MiB", "T1 is about to render a batch."),
            f(on("8 MiB of PDFs"), off("waiting"), "8 MiB", "The batch is ready in T1."),
        ];
        if (option === "clone") return head.concat([
            f(on("8 MiB, copying"), off("waiting"), "8 MiB", "<code>postMessage(buffer)</code> starts a structured clone."),
            f(ok("8 MiB, mine"), ok("8 MiB, a copy"), on("16 MiB"), "There are now two separate blocks."),
            f(on("changes byte 0"), ok("unchanged copy"), "16 MiB", "A change in T1 does not reach the worker."),
            f(ok("free to reuse"), ok("sends PDFs"), "16 MiB", "<b>Conclusion.</b> Safe and simple, at the price of a copy."),
        ]);
        if (option === "transfer") return head.concat([
            f(on("8 MiB, hand over"), off("waiting"), "8 MiB", "The buffer is listed in the transfer list."),
            f(off("0 bytes"), off("waiting"), "8 MiB", "It is detached in T1 at once."),
            f(off("0 bytes"), ok("8 MiB, mine"), "8 MiB", "The worker receives the same bytes. No copy."),
            f(off("0 bytes"), ok("sends PDFs"), "8 MiB", "<b>Conclusion.</b> Ownership moves, so only one side can touch the data."),
        ]);
        return head.concat([
            f(on("view of block"), off("waiting"), "8 MiB", "The block is a <code>SharedArrayBuffer</code>."),
            f(ok("view of block"), ok("view of same block"), "8 MiB", "Posting it gives the worker a view of the same memory."),
            f(on("writes byte 0"), ok("sees the write"), "8 MiB", "A write by T1 is visible to the worker."),
            f(ok("notify"), ok("reads when told"), "8 MiB", "<b>Conclusion.</b> No copy, but the two threads must agree on who reads and writes when."),
        ]);
    },
};
    }

    // ── Topic 71: Signals in Depth ──
    {
VIZ["t71-delivery"] = {
    title: "SIGTERM to a Blocked Process: Pending, Then Delivered",
    legend: [["lg-act", "happening now"], ["lg-done", "finished"], ["lg-out", "held back"]],
    build() {
        const f = (who, blocked, pending, extra, note) => ({
            stage: stackHTML(
                rowHTML("thread runs", [who]),
                rowHTML("mask", [blocked]),
                rowHTML("pending", pending),
                rowHTML("result", [extra])
            ),
            note,
        });
        const none = [{ t: "empty" }];
        const term = [{ t: "SIGTERM", c: "is-cmp" }];
        const blk = { t: "SIGTERM blocked", c: "is-out" };
        const open = { t: "nothing blocked" };
        return [
            f("main code", open, none, "no signal yet", "A C booking helper has a handler for <code>SIGTERM</code>."),
            f({ t: "sigprocmask()", c: "is-act" }, blk, none, "no signal yet", "It blocks <code>SIGTERM</code> while it writes a booking."),
            f("writing a booking", blk, term, { t: "generated", c: "is-act" }, "Asha runs <code>sudo kill</code> with the helper's PID. The kernel marks the signal <b>pending</b>."),
            f("writing a booking", blk, term, "handler has not run", "A blocked signal is not lost. It waits."),
            f("writing a booking", blk, term, { t: "second send: merged", c: "is-out" }, "A second <code>kill</code> finds the bit already set. Nothing is added."),
            f({ t: "sigprocmask()", c: "is-act" }, open, term, "about to return to user code", "The booking is done. It unblocks the signal."),
            f({ t: "kernel", c: "is-act" }, blk, none, { t: "frame built on user stack", c: "is-act" }, "On the way back to user code, the kernel takes the signal and blocks it again for the handler."),
            f({ t: "handler", c: "is-act" }, blk, none, "writes 1 byte to a pipe", "The handler does the minimum, using only async-signal-safe calls."),
            f({ t: "sigreturn", c: "is-act" }, open, none, "old mask restored", "A small return stub calls <code>rt_sigreturn</code>, which restores the old state."),
            f({ t: "main loop", c: "is-done" }, open, none, { t: "reads byte, shuts down", c: "is-done" }, "<b>Conclusion.</b> Generation, pending and delivery are separate steps, and the mask controls the gap."),
        ];
    },
};

VIZ["t71-q-reap"] = {
    title: "Three Children Exit While SIGCHLD Is Blocked",
    legend: [["lg-act", "happening now"], ["lg-done", "reaped"], ["lg-out", "zombie"]],
    options: [{ value: "once", label: "One wait per signal" }, { value: "loop", label: "Reap until empty" }],
    build(option = "once") {
        const loop = option === "loop";
        const f = (states, pending, call, note) => ({
            stage: stackHTML(
                rowHTML("children", states.map((s, i) => ({ t: "worker " + (i + 1) + ": " + s, c: s === "zombie" ? "is-out" : s === "reaped" ? "is-done" : "" }))),
                rowHTML("pending", [pending]),
                rowHTML("handler", [call])
            ),
            note,
        });
        const none = "empty";
        const chld = { t: "SIGCHLD", c: "is-cmp" };
        const act = (t) => ({ t, c: "is-act" });
        const frames = [
            f(["running", "running", "running"], none, "not run", "<code>SIGCHLD</code> is blocked and three workers run."),
            f(["zombie", "running", "running"], chld, "not run", "Worker 1 exits. The signal becomes pending."),
            f(["zombie", "zombie", "running"], chld, "not run", "Worker 2 exits. The bit is already set."),
            f(["zombie", "zombie", "zombie"], chld, "not run", "Worker 3 exits. Still one pending bit for three dead children."),
            f(["zombie", "zombie", "zombie"], none, act("runs once"), "The signal is unblocked. The handler runs once."),
            f(["reaped", "zombie", "zombie"], none, act("waitpid: worker 1"), "The first <code>waitpid</code> reaps one child."),
        ];
        if (!loop) {
            frames.push(f(["reaped", "zombie", "zombie"], none, "returned", "<b>Conclusion.</b> Two zombies remain, and no further signal will come for them."));
        } else {
            frames.push(f(["reaped", "reaped", "zombie"], none, act("waitpid: worker 2"), "The loop calls again."));
            frames.push(f(["reaped", "reaped", "reaped"], none, act("waitpid: worker 3"), "And again."));
            frames.push(f(["reaped", "reaped", "reaped"], none, "returned", "<b>Conclusion.</b> The next call returns no child, so the loop ends with nothing left behind."));
        }
        return frames;
    },
};

VIZ["t71-q-pending"] = {
    title: "Six Sends While Blocked",
    legend: [["lg-act", "just sent"], ["lg-done", "delivered"], ["lg-out", "lost or wrong"]],
    options: [{ value: "count", label: "Count every send" }, { value: "bits", label: "Bits plus queues" }],
    build(option = "count") {
        const bits = option === "bits";
        const sends = ["TERM", "RT+1 (7)", "INT", "TERM", "RT+0 (3)", "RT+1 (8)"];
        const sim = (n) => {
            if (!bits) return sends.slice(0, n);
            const got = sends.slice(0, n);
            return ["INT", "TERM", "RT+0 (3)", "RT+1 (7)", "RT+1 (8)"].filter((x) => got.includes(x));
        };
        const f = (sent, waiting, done, note) => ({
            stage: stackHTML(
                rowHTML("sent", sent.length ? sent : ["nothing"]),
                rowHTML(bits ? "pending, delivery order" : "imagined queue", waiting.length ? waiting : ["empty"]),
                rowHTML("delivered", done.length ? done : ["nothing"])
            ),
            note,
        });
        const chips = (n) => sends.slice(0, n).map((t, i) => ({ t, c: i === n - 1 ? "is-act" : "" }));
        const frames = [f([], [], [], "All four signals are blocked.")];
        for (let n = 1; n <= 6; n++) {
            const merged = bits && n === 4;
            frames.push(f(chips(n), sim(n), [], merged ? "The second <code>SIGTERM</code> is merged into the bit already set." : "<code>" + sends[n - 1] + "</code> is sent."));
        }
        const all = sim(6);
        frames.push(f(chips(0).concat(sends), all.slice(2), all.slice(0, 2).map((t) => ({ t, c: "is-done" })), "The signals are unblocked and delivery starts."));
        frames.push(f(sends, [], all.map((t) => ({ t, c: bits ? "is-done" : "is-out" })), bits
            ? "<b>Conclusion.</b> Five deliveries: one per standard signal, then 34, then 35 twice."
            : "<b>Conclusion.</b> This predicts six deliveries in send order, which is wrong: the real answer is five."));
        return frames;
    },
};
    }

    // ── Topic 72: Protection and Access Control: DAC, MAC, Capabilities, seccomp and Landlock ──
    {
VIZ["t72-open-path"] = {
    title: "One open() Passes Several Gates",
    legend: [["lg-act", "checking"], ["lg-done", "passed"], ["lg-out", "refused"]],
    build() {
        const code = ["open('tickets/417.pdf', write)", "open('bookings.log', write)"];
        const gates = ["seccomp: call allowed?", "DAC: owner, group, mode, ACL", "LSM: Landlock or MAC"];
        const frame = (line, states, result, note) => ({
            stage: splitHTML(stackHTML(
                ...gates.map((g, i) => rowHTML("gate " + (i + 1), [{ t: g, c: states[i] }])),
                rowHTML("result", [result])), "ticketd (user lantern)", code, line < 0 ? {} : { [line]: "is-act" }),
            note,
        });
        const wait = { t: "waiting", c: "is-ghost" };
        const run = "is-act", ok = "is-done", no = "is-out", idle = "is-ghost";
        return [
            frame(-1, [idle, idle, idle], wait, "<code>ticketd</code> runs as <code>lantern</code>, with a seccomp filter and a Landlock rule that allows writing only under <code>tickets/</code>."),
            frame(0, [run, idle, idle], wait, "First call. seccomp sees the call number of <code>openat</code>. It cannot see the file name."),
            frame(0, [ok, run, idle], wait, "<code>openat</code> is allowed. The kernel now looks up the path and checks DAC."),
            frame(0, [ok, ok, run], wait, "The directory lets <code>lantern</code> create the file. Now the LSM hooks run."),
            frame(0, [ok, ok, ok], { t: "file descriptor", c: ok }, "Every gate said yes, so <code>ticketd</code> gets a descriptor."),
            frame(1, [run, idle, idle], wait, "Second call: a hijacked <code>ticketd</code> tries the bookings log. seccomp sees the same <code>openat</code>."),
            frame(1, [ok, run, idle], wait, "The log is <code>lantern:lantern 640</code>, so the owner may write it."),
            frame(1, [ok, ok, run], wait, "DAC said yes. Landlock has no rule that gives write access to this path."),
            frame(1, [ok, ok, no], { t: "EACCES", c: no }, "The open fails with <code>EACCES</code>. A later gate can refuse, but it can never undo an earlier refusal."),
            frame(-1, [ok, ok, no], { t: "log untouched", c: ok }, "<b>Conclusion.</b> Each gate asks a different question, and all of them must say yes."),
        ];
    },
};

VIZ["t72-q-acl"] = {
    title: "bruno Reads the Report",
    legend: [["lg-act", "being checked"], ["lg-done", "allowed"], ["lg-out", "denied"]],
    options: [
        { value: "acl", label: "With the ACL, mask r--" },
        { value: "chmod", label: "After chmod 600" },
    ],
    build(option = "acl") {
        const after = option === "chmod";
        const mask = after ? "---" : "r--";
        const entries = ["user::rw-", "user:bruno:r--", "group::r--", "mask::" + mask, "other::---"];
        const frame = (marks, mode, out, note) => ({
            stage: splitHTML(stackHTML(rowHTML("mode shown", [mode]), rowHTML("bruno gets", [out])), "ACL of report", entries, marks),
            note,
        });
        const shown = after ? "-rw-------+" : "-rw-r-----+";
        const q = { t: "?", c: "is-ghost" };
        return [
            frame({}, shown, q, after ? "A script ran <code>chmod 600</code> on the file. The named entry is still there." : "The file has an ACL: note the <code>+</code>."),
            frame({ 3: "is-cmp" }, shown, q, "The middle three mode bits show the <b>mask</b>, here <code>" + mask + "</code>."),
            frame({ 0: "is-act" }, shown, q, "Rung 1: is <code>bruno</code> the owner? No, the owner is <code>lantern</code>."),
            frame({ 1: "is-act" }, shown, q, "Rung 2: is there a named entry for him? Yes. The search stops here."),
            frame({ 1: "is-act", 3: "is-act" }, shown, { t: "r-- AND " + mask, c: "is-act" }, "His entry is limited by the mask."),
            frame({ 1: after ? "is-act" : "is-cmp", 3: after ? "is-out" : "is-cmp" }, shown, after ? { t: "denied", c: "is-out" } : { t: "read", c: "is-done" },
                after ? "<b>Conclusion.</b> <code>chmod</code> closed the mask, so the named entry grants nothing." : "<b>Conclusion.</b> <code>bruno</code> may read, and nothing else changed for others."),
        ];
    },
};

VIZ["t72-q-bind"] = {
    title: "Who Holds net_bind_service?",
    legend: [["lg-act", "step"], ["lg-done", "safe"], ["lg-out", "too much or failed"]],
    options: [
        { value: "root", label: "Run as root" },
        { value: "file", label: "setcap on node" },
        { value: "ambient", label: "Ambient in the unit" },
    ],
    build(option = "ambient") {
        const data = {
            root: { start: "root, all capabilities", file: "plain node", box: ["every capability", "is-out"], other: ["nothing changes", "is-ghost"], end: "Port 80 works, but a bug in <code>boxoffice</code> now has every capability." },
            file: { start: "lantern, no capabilities", file: "node marked =ep", box: ["net_bind_service", "is-done"], other: ["net_bind_service too", "is-out"], end: "Port 80 works, but any user's script gets the same right by running <code>node</code>." },
            ambient: { start: "lantern, ambient {N}", file: "plain node", box: ["net_bind_service", "is-done"], other: ["nothing", "is-done"], end: "One right goes to one service. Other users of <code>node</code> get nothing." },
        }[option];
        const q = ["not started", "is-ghost"];
        const frame = (step, box, other, port, note) => ({
            stage: stackHTML(
                rowHTML("systemd starts", [{ t: data.start, c: step === 0 ? "is-act" : "" }]),
                rowHTML("execve", [{ t: data.file, c: step === 1 ? "is-act" : "" }]),
                rowHTML("boxoffice", [{ t: box[0], c: box[1] }]),
                rowHTML("another user's script", [{ t: other[0], c: other[1] }]),
                rowHTML("bind port 80", [{ t: port[0], c: port[1] }])),
            note,
        });
        const none = ["not tried", "is-ghost"];
        return [
            frame(-1, q, q, none, "The goal: <code>boxoffice</code> listens on port 80."),
            frame(0, q, q, none, "systemd prepares the process before it runs the program."),
            frame(1, q, q, none, "<code>execve</code> combines the process sets with what the file carries."),
            frame(2, data.box, q, none, "These are the effective capabilities of <code>boxoffice</code>."),
            frame(2, data.box, q, ["ok", "is-done"], "The bind to port 80 succeeds."),
            frame(2, data.box, data.other, ["ok", "is-done"], "Now ask what another user gets when running <code>node</code>."),
            { stage: stackHTML(frame(2, data.box, data.other, ["ok", "is-done"], "").stage, rowHTML("verdict", [{ t: option === "ambient" ? "least privilege" : "more than needed", c: option === "ambient" ? "is-done" : "is-out" }])), note: "<b>Conclusion.</b> " + data.end },
        ];
    },
};

VIZ["t72-q-sandbox"] = {
    title: "A Hijacked ticketd Tries Four Things",
    legend: [["lg-act", "trying"], ["lg-done", "blocked"], ["lg-out", "succeeds"]],
    options: [
        { value: "chroot", label: "chroot only" },
        { value: "seccomp", label: "seccomp only" },
        { value: "layers", label: "All layers" },
    ],
    build(option = "layers") {
        const tries = ["write bookings.log", "open a network socket", "run a setuid helper", "write a ticket"];
        // true = the attempt goes through
        const table = {
            chroot: [true, true, true, true],
            seccomp: [true, false, false, true],
            layers: [false, false, false, true],
        }[option];
        const why = {
            chroot: ["The log is assumed to be inside the new root, and <code>lantern</code> owns it.", "<code>chroot</code> does not touch the network.", "A helper inside the new root still gets its owner's ID.", "Normal work still works."],
            seccomp: ["The filter cannot read the file name, so <code>openat</code> passes.", "The filter refuses <code>socket</code>.", "An unprivileged filter needs <code>no_new_privs</code>, so the helper gains nothing.", "Normal work still works."],
            layers: ["Its own account and Landlock both refuse.", "seccomp refuses <code>socket</code>.", "<code>no_new_privs</code> grants nothing on <code>execve</code>.", "The one allowed directory still works."],
        }[option];
        const frame = (done, active, note, verdict) => ({
            stage: stackHTML(...tries.map((t, i) => {
                const last = i === 3;
                const state = i < done ? { t: table[i] ? "succeeds" : "blocked", c: table[i] && !last ? "is-out" : "is-done" }
                    : { t: i === active ? "trying" : "not yet", c: i === active ? "is-act" : "is-ghost" };
                return rowHTML(t, [state]);
            }), verdict ? rowHTML("verdict", [verdict]) : ""),
            note,
        });
        const frames = [frame(0, -1, "Assume the attacker already controls <code>ticketd</code>.")];
        tries.forEach((t, i) => {
            frames.push(frame(i, i, "Attempt " + (i + 1) + ": " + t + "."));
            frames.push(frame(i + 1, -1, why[i]));
        });
        const end = {
            chroot: ["<code>chroot</code> alone stopped none of the three attacks.", { t: "3 attacks succeed", c: "is-out" }],
            seccomp: ["Calls are limited, but the bookings log is still open to it.", { t: "log still writable", c: "is-out" }],
            layers: ["Only the job it was built for still works.", { t: "3 attacks blocked", c: "is-done" }],
        }[option];
        frames.push(frame(4, -1, "<b>Conclusion.</b> " + end[0], end[1]));
        return frames;
    },
};
    }

    // ── Topic 73: Memory-Safety Attacks and Kernel Defences ──
    {
VIZ["t73-overflow-walk"] = {
    title: "One Overflow Meets the Defences",
    legend: [["lg-act", "being written or checked"], ["lg-out", "damaged"], ["lg-done", "defence worked"]],
    build() {
        const f = (label, pad, can, ret, guard, note) => ({
            stage: stackHTML(
                panesHTML([{ title: "stack, top is higher", items: [ret, can, pad, label].map((x) => ({ text: x[0], cls: x[1] })) }]),
                rowHTML("check", [guard]),
            ),
            note,
        });
        const L = ["label[16]: empty", ""], P = ["padding", ""], C = ["canary: secret", ""], R = ["return address: caller", ""];
        const full = ["label[16]: full", "is-act"];
        const badP = ["padding: name bytes", "is-out"], badC = ["canary: name bytes", "is-out"], badR = ["return address: name bytes", "is-out"];
        return [
            f(L, P, C, R, "nothing to check yet", "A function starts. It saved where to return, then placed a secret <b>canary</b> below it."),
            f(["label[16]: copying", "is-act"], P, C, R, { t: "length not checked", c: "is-act" }, "An unchecked copy starts writing a 40-character name into <code>label</code>."),
            f(full, P, C, R, "16 bytes written", "The array is full. The copy does not stop."),
            f(full, badP, C, R, "still going up", "The next bytes land in the padding. Nothing has noticed."),
            f(full, badP, badC, R, "still going up", "Now the canary is overwritten."),
            f(full, badP, badC, badR, "damage is in memory only", "The return address is overwritten too. It has <b>not been used yet</b>."),
            f(full, badP, ["canary: compared", "is-act"], badR, { t: "compare with the saved secret", c: "is-act" }, "Before returning, the function compares the canary with the original."),
            f(full, badP, ["canary: wrong", "is-out"], badR, { t: "abort: stack smashing detected", c: "is-done" }, "It differs, so the program aborts. The damaged address is never used."),
            f(full, badP, ["canary: somehow intact", "is-act"], badR, { t: "shadow stack: copies differ", c: "is-done" }, "Suppose a write skipped the canary. A CPU with a <b>shadow stack</b> compares its own copy of the return address and faults."),
            f(full, badP, C, badR, { t: "NX and ASLR limit the target", c: "is-done" }, "Without a shadow stack, <code>NX</code> still refuses to run the name as code, and <b>ASLR</b> hides where existing code is."),
            f(full, badP, C, badR, { t: "bug still there", c: "is-out" }, "<b>Conclusion.</b> The defences decide how the failure ends. Only checking the length removes it."),
        ];
    },
};

VIZ["t73-q-canary"] = {
    title: "How Far Did the Name Reach?",
    legend: [["lg-act", "writing"], ["lg-out", "damaged"], ["lg-done", "safe"]],
    options: [
        { value: "off", label: "Canary switched off" },
        { value: "fixed", label: "Size-limited copy" },
    ],
    build(option = "off") {
        const fixed = option === "fixed";
        const I = (text, cls = "") => ({ text, cls });
        const f = (items, state, note) => ({ stage: stackHTML(panesHTML([{ title: "stack, top is higher", items }]), rowHTML("result", [state])), note });
        const ret = I("return address: caller"), mid = I(fixed ? "canary: intact" : "saved registers"), pad = I("padding");
        const head = [
            f([ret, mid, pad, I("label[16]: empty")], "not started", fixed ? "The canary stays on, and the copy is told the array holds 16 bytes." : "Somebody rebuilt with <code>-fno-stack-protector</code>. There is no canary."),
            f([ret, mid, pad, I("label[16]: copying", "is-act")], "copying 40 characters", "The 40-character name arrives."),
        ];
        if (fixed) return head.concat([
            f([ret, mid, pad, I("label[16]: 15 chars + zero", "is-done")], "stopped at the limit", "<code>snprintf</code> writes at most 16 bytes, including the ending zero."),
            f([ret, mid, pad, I("label[16]: cut name", "is-done")], { t: "needed 41 bytes", c: "is-act" }, "Its return value says the name did not fit, so the program can reject it."),
            f([I("return address: caller", "is-done"), I("canary: intact", "is-done"), pad, I("label[16]: cut name")], { t: "normal return", c: "is-done" }, "The canary check passes and the function returns to its caller."),
            f([ret, mid, pad, I("label[16]: released")], { t: "worker keeps running", c: "is-done" }, "<b>Conclusion.</b> Bound the write. The canary then never has to fire."),
        ]);
        const full = I("label[16]: full", "is-act"), badPad = I("padding: name bytes", "is-out"), badMid = I("saved registers: name bytes", "is-out");
        return head.concat([
            f([ret, mid, badPad, full], "past the end", "The copy runs past the array."),
            f([ret, badMid, badPad, full], "no check here", "Data above the array is overwritten and nothing watches it."),
            f([I("return address: name bytes", "is-out"), badMid, badPad, full], { t: "input now picks the target", c: "is-out" }, "The return address holds bytes that came from the booking form."),
            f([I("return address: used", "is-out"), badMid, badPad, full], { t: "jump to a bad address", c: "is-out" }, "<b>Conclusion.</b> Without the canary the program acts on the damaged value. At best it crashes later, with a clue that points nowhere."),
        ]);
    },
};

VIZ["t73-q-mitigations"] = {
    title: "Sizing the Cost Before Removing the Defence",
    legend: [["lg-act", "this step"], ["lg-done", "decided"]],
    build() {
        const steps = [
            ["requests per second", "900"],
            ["system calls per second", "900 x 20 = 18,000"],
            ["switch cycles per second", "18,000 x 2 x 100 = 3,600,000"],
            ["share of a 3 GHz core", "0.12%"],
            ["CPU the rush needs", "1,890 ms per second"],
            ["test machine, Meltdown", "Not affected"],
        ];
        const notes = [
            "Start from the load: 900 requests per second.",
            "Each request is assumed to make 20 system calls.",
            "With page table isolation, each call switches tables going in and coming out.",
            "That is a very small part of one core. TLB misses add some more.",
            "The event loop needs more than one core, and that is the slowness.",
            "This CPU does not need the Meltdown fix at all.",
        ];
        const stage = (n, verdict) => stackHTML(
            dataGridHTML(steps.map((r, i) => (i < n ? r : [r[0], "?"])), n ? { [(n - 1) + ",1"]: "is-act" } : {}),
            rowHTML("decision", [verdict]),
        );
        const frames = [{ stage: stage(0, "open"), note: "Proposal: boot with <code>mitigations=off</code>. What would it win?" }];
        steps.forEach((r, i) => frames.push({ stage: stage(i + 1, "open"), note: notes[i] }));
        frames.push({ stage: stage(6, { t: "keep mitigations, add workers", c: "is-done" }), note: "<b>Conclusion.</b> Measure first. Here the defence costs little and the real fix is elsewhere." });
        return frames;
    },
};
    }

    // ── Topic 74: Namespaces and Control Groups ──
    {
VIZ["t74-build-box"] = {
    title: "Putting ticketd in a Box",
    legend: [["lg-act", "this step"], ["lg-done", "in place"], ["lg-out", "refused"]],
    build() {
        const frame = (ns, limits, state, note) => ({
            stage: stackHTML(
                rowHTML("process", [{ t: state[0], c: state[1] }]),
                rowHTML("sees", ns),
                rowHTML("may use", limits)),
            note,
        });
        const host = [{ t: "host PIDs" }, { t: "host net" }, { t: "host name" }];
        const pid = { t: "own PIDs", c: "is-done" }, net = { t: "own net", c: "is-done" }, uts = { t: "own name", c: "is-done" };
        const none = [{ t: "no limit" }];
        const mem = { t: "memory.max 128M", c: "is-done" }, tasks = { t: "pids.max 64", c: "is-done" };
        const act = (x) => ({ t: x.t, c: "is-act" });
        return [
            frame(host, none, ["ticketd", ""], "A new process sees what its parent sees and has no extra limit."),
            frame(host, [act(mem)], ["ticketd", ""], "A cgroup is made and <code>memory.max</code> is set. The process is not inside yet."),
            frame(host, [mem, act(tasks)], ["ticketd", ""], "<code>pids.max</code> is set on the same group."),
            frame(host, [mem, tasks], ["join cgroup", "is-act"], "Its PID is written to <code>cgroup.procs</code>. From now on the limits count it and its children."),
            frame([act(uts), host[0], host[1]], [mem, tasks], ["unshare UTS", "is-act"], "A new UTS namespace gives it a host name of its own."),
            frame([uts, act(net), host[0]], [mem, tasks], ["unshare net", "is-act"], "A new network namespace: it has only a loopback device until something is added."),
            frame([uts, net, act(pid)], [mem, tasks], ["fork child", "is-act"], "A new PID namespace applies to the next child. That child becomes PID 1."),
            frame([uts, net, pid], [mem, tasks], ["ticketd = PID 1", "is-done"], "<code>ticketd</code> runs. On the host it is still a normal process with an ordinary PID."),
            frame([uts, net, pid], [mem, { t: "pids 64 of 64", c: "is-out" }], ["fork() fails", "is-out"], "A bug forks without end. At 64 tasks the next <code>fork()</code> returns <code>EAGAIN</code>."),
            frame([uts, net, pid], [mem, tasks], ["boxoffice unhurt", "is-done"], "<b>Conclusion.</b> Namespaces gave a private view; the cgroup kept the damage inside its budget."),
        ];
    },
};

VIZ["t74-q-pid1"] = {
    title: "SIGTERM Arrives at PID 1",
    legend: [["lg-act", "moving"], ["lg-done", "clean exit"], ["lg-out", "dropped"]],
    options: [{ value: "default", label: "No handler" }, { value: "handler", label: "With a handler" }],
    build(option = "default") {
        const has = option === "handler";
        const nodes = {
            d: { x: 30, y: 50, w: 130, h: 44, label: "deploy.sh" },
            k: { x: 250, y: 50, w: 130, h: 44, label: "kernel" },
            t: { x: 470, y: 50, w: 130, h: 44, label: "PID 1" },
        };
        const edges = [{ a: "d", b: "k" }, { a: "k", b: "t" }];
        const at = (n, e, sub) => scene(630, 140, nodes, edges, { n, e, sub });
        const h = has ? "handler set" : "no handler";
        const common = [
            { stage: at({}, {}, { t: h }), note: "<code>ticketd</code> is PID 1 of its namespace." },
            { stage: at({ t: "n-act" }, {}, { t: h }), note: has ? "It registers <code>process.on(\"SIGTERM\")</code>." : "It registers nothing for <code>SIGTERM</code>." },
            { stage: at({ d: "n-act" }, { "d>k": "e-act" }, { t: h, d: "kill -TERM 1" }), note: "The deploy script sends the signal." },
            { stage: at({ k: "n-act" }, { "d>k": "e-done" }, { t: h, k: "PID 1 check" }), note: "The kernel asks: does PID 1 have a handler for this signal?" },
        ];
        const rest = has ? [
            { stage: at({ k: "n-done", t: "n-act" }, { "k>t": "e-act" }, { t: "handler runs" }), note: "Yes. The signal is delivered." },
            { stage: at({ t: "n-act" }, { "k>t": "e-done" }, { t: "finish ticket" }), note: "The handler finishes the current ticket." },
            { stage: at({ t: "n-done" }, { "k>t": "e-done" }, { t: "exit 0" }), note: "<b>Conclusion.</b> A handler gives PID 1 a clean, quick stop." },
        ] : [
            { stage: at({ k: "n-done", t: "n-act" }, { "k>t": "e-act" }, { t: "Node's own handler" }), note: "Yes: Node has a small built-in handler, so the signal is delivered to it." },
            { stage: at({ k: "n-act", t: "n-act" }, { "k>t": "e-done" }, { t: "default, resends" }), note: "That handler switches back to the default action and sends <code>SIGTERM</code> to itself again." },
            { stage: at({ k: "n-out" }, {}, { k: "dropped", t: h }), note: "PID 1 is now on the default action, so the kernel throws the signal away. No error is reported." },
            { stage: at({ t: "n-cmp" }, {}, { t: "still running" }), note: "<code>ticketd</code> carries on and the script waits." },
            { stage: at({ t: "n-out" }, {}, { t: "SIGKILL" }), note: "<b>Conclusion.</b> Only <code>SIGKILL</code> from outside stops it, with no clean-up." },
        ];
        return [...common, ...rest];
    },
};

VIZ["t74-q-uidmap"] = {
    title: "Translating IDs Through uid_map",
    legend: [["lg-act", "line in use"], ["lg-done", "answer"], ["lg-out", "unmapped"]],
    build() {
        const table = (hit) => dataGridHTML(
            [["inside", "outside", "length"], ["0", "1001", "1"], ["1", "100000", "65535"]],
            Object.assign({ "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" },
                hit ? { [hit + ",0"]: "is-act", [hit + ",1"]: "is-act", [hit + ",2"]: "is-act" } : {}));
        const frame = (hit, ask, result, note) => ({
            stage: stackHTML(table(hit), rowHTML("question", [ask]), rowHTML("answer", [result])),
            note,
        });
        const q = { t: "-" };
        return [
            frame(0, q, q, "The map has two lines. Each covers a range of IDs."),
            frame(1, { t: "inside 0", c: "is-act" }, q, "(a) ID 0 falls in the first line, offset 0."),
            frame(1, { t: "inside 0" }, { t: "host 1001", c: "is-done" }, "Container root is the user <code>lantern</code> on the host."),
            frame(2, { t: "inside 33", c: "is-act" }, q, "(b) ID 33 falls in the second line: offset 33 − 1 = 32."),
            frame(2, { t: "inside 33" }, { t: "host 100032", c: "is-done" }, "100000 + 32 = 100032."),
            frame(0, { t: "outside 1002", c: "is-act" }, q, "(c) Now search the outside column for 1002."),
            frame(0, { t: "outside 1002" }, { t: "no line", c: "is-out" }, "Line 1 covers only 1001. Line 2 covers 100000 to 165534."),
            frame(0, { t: "outside 1002" }, { t: "inside 65534", c: "is-out" }, "<b>Conclusion.</b> Unmapped IDs show up as 65534."),
        ];
    },
};

VIZ["t74-q-ebusy"] = {
    title: "No Processes in Inner Groups",
    legend: [["lg-act", "acting"], ["lg-done", "done"], ["lg-out", "refused"]],
    build() {
        const frame = (own, control, leaves, note) => ({
            stage: panesHTML([
                { title: "lantern: own processes", items: own, empty: "none" },
                { title: "lantern: subtree_control", items: control, empty: "empty" },
                { title: "child groups", items: leaves },
            ]),
            note,
        });
        const t = "ticketd: empty";
        return [
            frame(["4100"], [], [t], "<code>lantern</code> holds <code>boxoffice</code> itself and has one empty child."),
            frame(["4100"], [{ text: "+memory ?", cls: "is-act" }], [t], "Asha writes <code>+memory</code>."),
            frame([{ text: "4100", cls: "is-act" }], [{ text: "EBUSY", cls: "is-out" }], [t], "The group has its own process, so the write fails."),
            frame(["4100"], [], [t, { text: "boxoffice: empty", cls: "is-act" }], "Fix, step 1: make a leaf for <code>boxoffice</code>."),
            frame([], [], [t, { text: "boxoffice: 4100", cls: "is-act" }], "Step 2: write 4100 to the leaf's <code>cgroup.procs</code>."),
            frame([], [{ text: "memory", cls: "is-done" }], [t, "boxoffice: 4100"], "Step 3: the same write now succeeds."),
            frame([], ["memory"], [{ text: "ticketd: memory.max", cls: "is-done" }, { text: "boxoffice: memory.max", cls: "is-done" }], "<b>Conclusion.</b> Both leaves now have memory files. Processes live in leaves."),
        ];
    },
};

VIZ["t74-q-stop-job"] = {
    title: "Stopping a Job That Has Helpers",
    legend: [["lg-act", "signalled"], ["lg-done", "gone"], ["lg-out", "still running"]],
    options: [{ value: "pid", label: "kill the parent PID" }, { value: "cg", label: "cgroup.kill" }],
    build(option = "pid") {
        const group = option === "cg";
        const frame = (a, b, c, cmd, note) => ({
            stage: stackHTML(
                rowHTML("command", [{ t: cmd }]),
                rowHTML("cgroup nightly", [{ t: "nightly " + a[0], c: a[1] }, { t: "gzip " + b[0], c: b[1] }, { t: "gzip " + c[0], c: c[1] }])),
            note,
        });
        const run = ["running", ""], sig = ["SIGKILL", "is-act"], term = ["SIGTERM", "is-act"], gone = ["gone", "is-done"], left = ["running", "is-out"];
        const start = [
            frame(run, run, run, "17:55", "The job and two helpers share one cgroup."),
            frame(run, run, run, "17:56", "Sales open at 18:00, so the job must stop."),
        ];
        const rest = group ? [
            frame(run, run, run, "echo 1 > cgroup.kill", "One write names the group, not a PID."),
            frame(sig, sig, sig, "echo 1 > cgroup.kill", "Every process in the subtree gets <code>SIGKILL</code>, including one forked at this moment."),
            frame(gone, gone, gone, "echo 1 > cgroup.kill", "All three exit."),
            frame(gone, gone, gone, "cat cgroup.events", "<b>Conclusion.</b> <code>populated 0</code>: nothing is left."),
        ] : [
            frame(run, run, run, "sudo kill 5300", "The signal names one process."),
            frame(term, run, run, "sudo kill 5300", "Only the parent receives it."),
            frame(gone, left, left, "sudo kill 5300", "The parent exits. The helpers are adopted and keep running."),
            frame(gone, left, left, "cat cgroup.procs", "<b>Conclusion.</b> Two helpers still use CPU when sales open."),
        ];
        return [...start, ...rest];
    },
};
    }

    // ── Topic 75: How Containers Are Built ──
    {
VIZ["t75-build"] = {
    title: "From Ordinary Process to Container",
    legend: [["lg-act", "changing now"], ["lg-done", "set"]],
    build() {
        const base = () => ({ sees: ["all host processes", "host network", "host mounts"], uses: ["no limit"], files: ["host root /"], may: ["all capabilities", "every system call"] });
        const st = base();
        const hot = {};
        const frames = [];
        const snap = (note, key) => {
            if (key) hot[key] = (hot[key] || 0) + 1;
            const pane = (title, k) => ({ title, items: st[k].map((t) => ({ text: t, cls: key === k ? "is-act" : hot[k] ? "is-done" : "" })) });
            frames.push({ stage: panesHTML([pane("can see", "sees"), pane("can use", "uses"), pane("files", "files"), pane("may do", "may")]), note });
        };
        snap("A new process of the runtime, running as root. It sees and may do what the host can.");
        st.uses = ["memory 512 MiB", "pids 20"];
        snap("The runtime creates a <b>cgroup</b>, writes the limits and puts the process in it.", "uses");
        st.sees = ["own PID numbers", "own network", "own host name, IPC"];
        snap("<code>clone</code> or <code>unshare</code> gives it new <b>namespaces</b>. The first child becomes PID 1.", "sees");
        st.files = ["host root / (private)", "overlay: layers + upper"];
        snap("Mounts are made private, then <b>overlayfs</b> joins the image layers with a writable layer.", "files");
        st.files = ["new root /", "old root at /old"];
        snap("<code>pivot_root</code> makes the merged directory the root.", "files");
        st.files = ["new root /", "fresh /proc, /dev"];
        snap("A fresh <code>/proc</code> is mounted and the old root is unmounted. The host tree is gone from view.", "files");
        st.may = ["14 capabilities", "every system call"];
        snap("<b>Capabilities</b> are cut to a short list (Docker keeps 14).", "may");
        st.may = ["14 capabilities", "every system call", "LSM profile"];
        snap("An <b>LSM profile</b> is attached: rules about which objects may be touched.", "may");
        st.may = ["14 capabilities", "seccomp filter", "LSM profile"];
        snap("The <b>seccomp</b> filter goes on late, because the steps above need calls it may block.", "may");
        st.sees = ["own PID numbers", "own network", "own host name, IPC", "runs boxoffice"];
        snap("<code>execve</code> replaces the setup code with <code>boxoffice</code>. All settings stay.", "sees");
        snap("<b>Conclusion.</b> A container is one process with a narrower view, budget, file tree and set of powers. The kernel is still the host's.");
        return frames;
    },
};

VIZ["t75-q-stop"] = {
    title: "docker stop: What PID 1 Does",
    legend: [["lg-act", "now"], ["lg-out", "lost or killed"], ["lg-done", "finished"]],
    options: [
        { value: "ignore", label: "No listener (longer timeout)" },
        { value: "handle", label: "SIGTERM listener" },
        { value: "init", label: "Init in front" },
    ],
    build(option = "ignore") {
        const f = (pid1, app, req, note) => ({ stage: stackHTML(rowHTML("PID 1", [pid1]), rowHTML("node", [app]), rowHTML("Mira's booking", [req])), note });
        const c = (t, cl = "") => ({ t, c: cl });
        const run = c("serving", "is-act");
        const fly = c("being written", "is-act");
        if (option === "handle") return [
            f(c("node"), run, fly, "Node is PID 1 and has a listener. A booking is in flight."),
            f(c("node gets SIGTERM", "is-act"), run, fly, "<code>docker stop</code> sends <code>SIGTERM</code>."),
            f(c("node"), c("listener runs", "is-act"), fly, "The signal has a handler, so the kernel delivers it even to PID 1."),
            f(c("node"), c("no new connections", "is-act"), fly, "<code>server.close()</code> refuses new work."),
            f(c("node"), c("waiting"), c("done", "is-done"), "The booking is finished and answered."),
            f(c("exited", "is-done"), c("exit 0", "is-done"), c("done", "is-done"), "<b>Conclusion.</b> Handling the signal stops at once and loses nothing."),
        ];
        if (option === "init") return [
            f(c("tini"), run, fly, "An init is PID 1; Node is its child with no listener."),
            f(c("tini gets SIGTERM", "is-act"), run, fly, "<code>docker stop</code> signals PID 1, the init."),
            f(c("tini forwards", "is-act"), run, fly, "The init sends <code>SIGTERM</code> on to its child."),
            f(c("tini"), c("default: terminate", "is-out"), fly, "Node is not PID 1, so the default action applies."),
            f(c("tini reaps", "is-act"), c("status 143", "is-out"), c("cut off", "is-out"), "The init collects the status. The booking was not finished."),
            f(c("exited", "is-done"), c("gone", "is-out"), c("cut off", "is-out"), "<b>Conclusion.</b> Stopping is fast without code changes, but work in flight still needs a listener."),
        ];
        return [
            f(c("node"), run, fly, "Node is PID 1 and registered no listener."),
            f(c("node gets SIGTERM", "is-act"), run, fly, "<code>docker stop</code> sends <code>SIGTERM</code>."),
            f(c("node"), c("signal ignored", "is-out"), fly, "For PID 1 the default action does nothing."),
            f(c("node"), c("serving: 5 s", "is-act"), c("done", "is-done"), "The server carries on as if nothing happened and even takes new work."),
            f(c("node"), c("serving: 10 s", "is-act"), c("next one in flight", "is-act"), "The default grace period ends. With <code>-t 60</code> this would only come later."),
            f(c("SIGKILL", "is-out"), c("status 137", "is-out"), c("cut off", "is-out"), "<b>Conclusion.</b> A longer timeout does not help a signal that is ignored."),
        ];
    },
};

VIZ["t75-q-copyup"] = {
    title: "Three Containers Append a Booking",
    legend: [["lg-act", "writing"], ["lg-done", "shared"], ["lg-out", "private copy or lost"]],
    options: [
        { value: "layer", label: "File in the image" },
        { value: "volume", label: "File in a volume" },
    ],
    build(option = "layer") {
        const vol = option === "volume";
        const c = (t, cl = "") => ({ t, c: cl });
        const f = (where, a, b, d, total, note) => ({ stage: stackHTML(rowHTML(vol ? "volume" : "image", [where]), rowHTML("container 1", [a]), rowHTML("container 2", [b]), rowHTML("container 3", [d]), rowHTML("extra disk", [total])), note });
        const base = vol ? c("log, about 2 GB", "is-done") : c("log, about 2 GB, read-only");
        const none = c(vol ? "uses the volume" : "empty layer");
        if (vol) return [
            f(base, none, none, none, c("0"), "The log lives in a volume, outside every image layer."),
            f(base, c("append 64 B", "is-act"), none, none, c("64 B"), "Container 1 writes straight into the file."),
            f(base, c("done", "is-done"), c("append 64 B", "is-act"), none, c("128 B"), "Container 2 appends to the same file."),
            f(base, c("done", "is-done"), c("done", "is-done"), c("append 64 B", "is-act"), c("192 B"), "Container 3 does the same."),
            f(base, c("removed"), c("done", "is-done"), c("done", "is-done"), c("192 B"), "Container 1 is replaced during a redeploy."),
            f(base, c("new: sees all 3", "is-done"), c("done", "is-done"), c("done", "is-done"), c("192 B"), "<b>Conclusion.</b> One log, 64 bytes per booking, nothing lost with a container."),
        ];
        return [
            f(base, none, none, none, c("0"), "Three containers share one read-only copy."),
            f(base, c("copy-up: 2 GB", "is-act"), none, none, c("about 2 GB", "is-out"), "The first append in container 1 copies the whole file up."),
            f(base, c("copy + 64 B", "is-out"), c("copy-up: 2 GB", "is-act"), none, c("about 4 GB", "is-out"), "Container 2 makes its own copy."),
            f(base, c("copy + 64 B", "is-out"), c("copy + 64 B", "is-out"), c("copy-up: 2 GB", "is-act"), c("about 6 GB", "is-out"), "Container 3 too. The three logs now differ."),
            f(base, c("removed: booking lost", "is-out"), c("copy + 64 B", "is-out"), c("copy + 64 B", "is-out"), c("about 4 GB", "is-out"), "A redeploy deletes container 1 and its upper layer."),
            f(base, c("new: empty layer"), c("copy + 64 B", "is-out"), c("copy + 64 B", "is-out"), c("about 4 GB", "is-out"), "<b>Conclusion.</b> The writable layer is private and temporary: data does not belong there."),
        ];
    },
};

VIZ["t75-q-memory"] = {
    title: "Filling a Cache Under a 128 MiB Limit",
    legend: [["lg-act", "allocating"], ["lg-out", "killed"], ["lg-done", "fits"]],
    options: [
        { value: "host", label: "From os.totalmem()" },
        { value: "limit", label: "From constrainedMemory()" },
    ],
    build(option = "host") {
        const host = option === "host";
        const goal = host ? "about 4 GB" : "20 MiB";
        const f = (budget, used, cl, note) => ({ stage: stackHTML(rowHTML("cgroup limit", ["128 MiB"]), rowHTML("cache budget", [budget]), rowHTML("cache so far", [{ t: used, c: cl }])), note });
        const ask = host ? "<code>os.totalmem()</code> answers with the host: about 16 GB." : "<code>constrainedMemory()</code> answers with the limit: 128 MiB.";
        const start = [
            f("not set", "0", "", "<code>ticketd</code> starts inside a 128 MiB cgroup."),
            f("asking...", "0", "", ask),
            f(goal, "0", "", host ? "A quarter of that answer becomes the budget." : "The budget is the limit minus <code>ticketd</code>'s peak: 128 − 108 = 20 MiB."),
            f(goal, "4 MiB", "is-act", "Buffers of 4 MiB are filled one by one, outside the V8 heap."),
            f(goal, "12 MiB", "is-act", "Resident memory grows and is charged to the cgroup."),
        ];
        return start.concat(host ? [
            f(goal, "48 MiB", "is-act", "Still allowed, and far below the budget."),
            f(goal, "near the limit", "is-out", "Node's own memory plus the cache reaches 128 MiB. Without swap nothing can be freed."),
            f(goal, "killed: 137", "is-out", "<b>Conclusion.</b> The budget came from the host, the limit from the cgroup: the kernel enforces the limit."),
        ] : [
            f(goal, "20 MiB", "is-done", "The budget is reached and the loop ends."),
            f(goal, "20 MiB, exit 0", "is-done", "<b>Conclusion.</b> Size from the limit and leave room for everything else."),
        ]);
    },
};
    }

    // ── Topic 76: Virtualisation: Hypervisors, KVM and virtio ──
    {
VIZ["t76-kvm-run"] = {
    title: "The KVM Run Loop: One Guest Writes One Byte",
    legend: [["lg-act", "running now"], ["lg-done", "handled"]],
    build() {
        const nodes = {
            v: { x: 20, y: 50, w: 150, h: 44, label: "VMM thread" },
            k: { x: 245, y: 50, w: 150, h: 44, label: "KVM module" },
            g: { x: 470, y: 50, w: 150, h: 44, label: "guest vCPU" },
        };
        const edges = [{ a: "v", b: "k", off: 7 }, { a: "k", b: "v", off: 7 }, { a: "k", b: "g", off: 7 }, { a: "g", b: "k", off: 7 }];
        const at = (n, e, sub = {}) => scene(640, 140, nodes, edges, { n, e, sub });
        return [
            { stage: at({ v: "n-act" }, {}, { v: "opens /dev/kvm" }), note: "The VMM creates a VM with <code>KVM_CREATE_VM</code>, gives it memory and creates a vCPU." },
            { stage: at({ v: "n-act" }, { "v>k": "e-act" }, { v: "ioctl KVM_RUN" }), note: "The vCPU thread calls <code>ioctl(vcpu, KVM_RUN)</code>." },
            { stage: at({ k: "n-act" }, { "v>k": "e-done" }, { k: "loads guest state" }), note: "KVM prepares the control block and performs <b>VM entry</b>." },
            { stage: at({ g: "n-act" }, { "k>g": "e-act" }, { g: "runs natively" }), note: "The guest runs on the real CPU at full speed." },
            { stage: at({ g: "n-act" }, {}, { g: "out to a port" }), note: "The guest writes a byte to a port. There is no real device there." },
            { stage: at({ k: "n-act" }, { "g>k": "e-act" }, { k: "VM exit" }), note: "The CPU performs a <b>VM exit</b> and records why." },
            { stage: at({ v: "n-act" }, { "k>v": "e-act" }, { v: "KVM_EXIT_IO" }), note: "<code>KVM_RUN</code> returns. <code>struct kvm_run</code> says <code>KVM_EXIT_IO</code>." },
            { stage: at({ v: "n-done" }, {}, { v: "prints the byte" }), note: "The VMM plays the device: it takes the byte and prints it." },
            { stage: at({ v: "n-act" }, { "v>k": "e-act" }, { v: "ioctl KVM_RUN" }), note: "It calls <code>KVM_RUN</code> again." },
            { stage: at({ g: "n-act" }, { "k>g": "e-act" }, { g: "next instruction" }), note: "The guest continues after the port write, unaware of the detour." },
            { stage: at({ g: "n-done", k: "n-done", v: "n-done" }, {}, { g: "running", v: "loop again" }), note: "<b>Conclusion.</b> A VM is a loop in a process: run, exit, handle, run again. Fewer exits means a faster guest." },
        ];
    },
};

VIZ["t76-q-virtio"] = {
    title: "Eight Writes, Three Device Designs",
    legend: [["lg-act", "working"], ["lg-out", "exit"], ["lg-done", "done"]],
    options: [
        { value: "emulated", label: "Emulated disk" },
        { value: "virtio", label: "virtio ring" },
        { value: "vhost", label: "virtio with vhost" },
    ],
    build(option = "emulated") {
        const frame = (done, exits, who, note, queued = "empty") => ({
            stage: stackHTML(
                rowHTML("requests", cellsHTML([1, 2, 3, 4, 5, 6, 7, 8], Object.fromEntries(Array.from({ length: done }, (_, i) => [i, "is-done"])))),
                rowHTML("exits", [{ t: String(exits), c: exits ? "is-out" : "is-ghost" }]),
                rowHTML("handled by", [{ t: who, c: "is-act" }]),
                ...(option === "emulated" ? [] : [rowHTML("virtqueue", [{ t: queued, c: queued === "empty" ? "is-ghost" : "is-cmp" }])])),
            note,
        });
        if (option === "emulated") {
            return [
                frame(0, 0, "guest driver", "Eight booking records wait to be written."),
                frame(0, 4, "VMM", "Request 1: four register writes, each an exit."),
                frame(1, 5, "VMM", "One status read, one more exit. Request 1 is done."),
                frame(2, 10, "VMM", "Request 2 costs the same 5 exits."),
                frame(4, 20, "VMM", "After four requests: 20 exits."),
                frame(8, 40, "VMM", "<b>Conclusion.</b> An emulated disk costs <code>8 × 5 = 40</code> exits in this exercise."),
            ];
        }
        const who = option === "vhost" ? "host kernel thread" : "VMM process";
        const end = option === "vhost"
            ? "<b>Conclusion.</b> Still 1 exit, but the kick is served in the host kernel without a trip through the VMM."
            : "<b>Conclusion.</b> One kick covers all eight requests: <code>40</code> exits became <code>1</code>.";
        return [
            frame(0, 0, "guest driver", "Eight booking records wait to be written."),
            frame(0, 0, "guest driver", "The driver fills eight descriptors in shared memory. No exit.", "8 descriptors filled"),
            frame(0, 0, "guest driver", "It adds them to the available ring. Still no exit.", "8 in available ring"),
            frame(0, 1, who, "One kick: a single exit.", "kick sent"),
            frame(4, 1, who, `The ${who} reads the ring and handles the first four.`, "4 left in ring"),
            frame(8, 1, who, "All eight are marked in the used ring.", "8 in used ring"),
            frame(8, 1, "guest driver", end),
        ];
    },
};

VIZ["t76-q-walk"] = {
    title: "Average Memory Access Time at 99% and 90% TLB Hits",
    legend: [["lg-act", "new bar"], ["lg-done", "best nested"]],
    build() {
        const labels = ["native 99%", "nested 99%", "2 MiB 99%", "native 90%", "nested 90%", "2 MiB 90%"];
        const values = [104, 124, 115, 140, 340, 250];
        const notes = [
            "Bare metal, 99% hits: <code>100 + 0.01 × 4 × 100 = 104</code> ns.",
            "Nested, 4 KiB pages: <code>100 + 0.01 × 24 × 100 = 124</code> ns.",
            "Nested, 2 MiB pages: 15 reads per miss gives <code>115</code> ns.",
            "Bare metal, 90% hits: <code>140</code> ns.",
            "Nested, 90% hits: <code>100 + 0.10 × 24 × 100 = 340</code> ns.",
            "Nested with 2 MiB pages, 90% hits: <code>250</code> ns.",
        ];
        const frame = (n, note, marks) => ({
            stage: stackHTML(...labels.map((l, i) => rowHTML(l, [i < n ? { t: values[i] + " ns", c: marks[i] || "" } : { t: "?", c: "is-ghost" }]))),
            note,
        });
        const out = [frame(0, "Each miss adds walk reads of 100 ns to the 100 ns data read.", {})];
        for (let i = 0; i < 6; i++) out.push(frame(i + 1, notes[i], { [i]: "is-act" }));
        out.push(frame(6, "<b>Conclusion.</b> The nested penalty grows with the miss rate, and huge pages shrink it.", { 2: "is-done", 5: "is-done" }));
        return out;
    },
};

VIZ["t76-q-steal"] = {
    title: "30% Steal Leaves One Render Thread Too Slow",
    legend: [["lg-act", "arriving"], ["lg-out", "slowed or full"], ["lg-done", "keeps up"]],
    build() {
        const frame = (rate, queued, note) => ({
            stage: stackHTML(
                rowHTML("bookings per second", [{ t: "20", c: "is-act" }]),
                rowHTML("thread renders per second", [{ t: rate, c: rate === "25" ? "is-done" : "is-out" }]),
                rowHTML("queue (8 places)", cellsHTML([1, 2, 3, 4, 5, 6, 7, 8],
                    Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i, i < queued ? (queued === 8 ? "is-out" : "is-active") : "is-ghost"]))))),
            note,
        });
        return [
            frame("25", 0, "No steal: one thread renders <code>1000 / 40 = 25</code> tickets per second, enough for 20."),
            frame("17.5", 0, "The host takes 30%: the thread gets 0.70 CPU s per second, so <code>17.5</code> tickets."),
            frame("17.5", 2, "20 arrive and 17.5 leave: the backlog grows by 2.5 jobs each second."),
            frame("17.5", 5, "After 2 s, 5 jobs wait."),
            frame("17.5", 8, "After 3.2 s all 8 places are full. Further jobs have to wait outside the queue."),
            frame("25", 8, "Moved to a quiet host: the thread renders 25 per second again."),
            frame("25", 0, "<b>Conclusion.</b> The spare 5 per second clears 8 jobs in 1.6 s. Check <code>st</code> before blaming code."),
        ];
    },
};

VIZ["t76-q-migrate"] = {
    title: "Moving an 8 GiB VM Over a 1 GiB/s Link",
    legend: [["lg-act", "copying"], ["lg-out", "paused or growing"], ["lg-done", "moved"]],
    options: [
        { value: "stop", label: "Pause and copy" },
        { value: "pre", label: "Pre-copy, 0.25 GiB/s dirty" },
        { value: "fail", label: "Pre-copy, 1.2 GiB/s dirty" },
    ],
    build(option = "stop") {
        const frame = (state, left, sent, note, cls = "is-act") => ({
            stage: stackHTML(
                rowHTML("guest", [{ t: state, c: state === "paused" ? "is-out" : "is-done" }]),
                rowHTML("still to send", [{ t: left, c: cls }]),
                rowHTML("sent so far", [sent])),
            note,
        });
        if (option === "stop") {
            return [
                frame("running", "8 GiB", "0 GiB", "The VM serves bookings on the old host."),
                frame("paused", "8 GiB", "0 GiB", "Pause it. Customers now wait."),
                frame("paused", "6 GiB", "2 GiB", "After 2 s."),
                frame("paused", "4 GiB", "4 GiB", "After 4 s."),
                frame("paused", "0 GiB", "8 GiB", "After 8 s all memory has arrived.", "is-done"),
                frame("running", "0 GiB", "8 GiB", "<b>Conclusion.</b> Simple, but the pause is 8 s.", "is-done"),
            ];
        }
        if (option === "pre") {
            return [
                frame("running", "8 GiB", "0 GiB", "Round 1 starts while the guest keeps working."),
                frame("running", "2 GiB", "8 GiB", "Round 1 took 8 s. In that time <code>8 × 0.25 = 2</code> GiB got dirty."),
                frame("running", "0.5 GiB", "10 GiB", "Round 2 took 2 s and leaves 0.5 GiB."),
                frame("running", "0.125 GiB", "10.5 GiB", "Round 3 took 0.5 s and leaves 0.125 GiB."),
                frame("running", "32 MiB", "10.625 GiB", "Round 4 took 0.125 s and leaves 32 MiB."),
                frame("paused", "32 MiB", "10.625 GiB", "Now pause and send the last pages and CPU state."),
                frame("running", "0 MiB", "10.66 GiB", "<b>Conclusion.</b> About 31 ms of pause, for 10.66 GiB sent in total.", "is-done"),
            ];
        }
        return [
            frame("running", "8 GiB", "0 GiB", "Round 1 starts. This time the rush dirties 1.2 GiB/s."),
            frame("running", "8 GiB", "4 GiB", "Half way: 4.8 GiB has been dirtied, some of it already sent."),
            frame("running", "8 GiB", "8 GiB", "Round 1 ends. 9.6 GiB of writes: up to the whole 8 GiB is dirty again.", "is-out"),
            frame("running", "8 GiB", "16 GiB", "Round 2 ends the same way.", "is-out"),
            frame("running", "8 GiB", "24 GiB", "Round 3: still no progress.", "is-out"),
            frame("running", "never shrinks", "24 GiB and rising", "<b>Conclusion.</b> Faster dirtying than the link never converges. Throttle, wait, or use post-copy.", "is-out"),
        ];
    },
};
    }

    // ── Topic 77: Time, Clocks and Timers ──
    {
VIZ["t77-timer-life"] = {
    title: "The Life of a 10 ms Timer",
    legend: [["lg-act", "active now"], ["lg-done", "done"], ["lg-cmp", "waiting"]],
    build() {
        const nodes = {
            t: { x: 20, y: 40, w: 150, h: 42, label: "thread" },
            q: { x: 240, y: 40, w: 160, h: 42, label: "timer queue" },
            h: { x: 470, y: 40, w: 150, h: 42, label: "timer chip" },
            c: { x: 240, y: 160, w: 160, h: 42, label: "CPU" },
        };
        const edges = [{ a: "t", b: "q" }, { a: "q", b: "h" }, { a: "h", b: "c" }, { a: "c", b: "t" }];
        const at = (n, e, sub, cap) => scene(640, 240, nodes, edges, { n, e, sub, caps: [[320, 20, cap]] });
        return [
            { stage: at({ t: "n-act" }, {}, { t: "running" }, "time 0 ms"), note: "A <code>boxoffice</code> thread has nothing to do for 10 ms." },
            { stage: at({ t: "n-act", q: "n-act" }, { "t>q": "e-act" }, { t: "epoll_wait", q: "expiry 10 ms" }, "time 0 ms"), note: "It calls <code>epoll_wait()</code> with a 10 ms timeout. The kernel creates a high-resolution timer." },
            { stage: at({ t: "n-cmp", q: "n-cmp" }, { "t>q": "e-done" }, { t: "sleeping", q: "10 to 10.05" }, "time 0 ms"), note: "The thread sleeps. With <b>timer slack</b> of 50 µs, any moment from 10 to 10.05 ms is acceptable." },
            { stage: at({ t: "n-cmp", q: "n-cmp", h: "n-act" }, { "q>h": "e-act" }, { t: "sleeping", q: "10 to 10.05", h: "armed" }, "time 0 ms"), note: "Timers are sorted by expiry. The timer chip is programmed for the next one." },
            { stage: at({ t: "n-cmp", h: "n-cmp", c: "n-idle" }, { "q>h": "e-done" }, { t: "sleeping", h: "counting", c: "idle, no tick" }, "time 0 to 10 ms"), note: "Nothing else to run, so the CPU idles. A tickless kernel stops the periodic tick." },
            { stage: at({ t: "n-cmp", h: "n-act", c: "n-act" }, { "h>c": "e-act" }, { t: "sleeping", h: "fires", c: "interrupt" }, "time 10.05 ms"), note: "The chip raises an <b>interrupt</b> and the CPU enters the kernel." },
            { stage: at({ t: "n-act", c: "n-act" }, { "c>t": "e-act" }, { t: "runnable", c: "kernel" }, "time 10.05 ms"), note: "The handler marks the thread <b>runnable</b>. It is not running yet." },
            { stage: at({ t: "n-done", c: "n-done" }, { "c>t": "e-done" }, { t: "runs", c: "running it" }, "time 10.07 ms"), note: "The scheduler picks it. It runs at about 10.07 ms (an illustrative figure)." },
            { stage: at({ t: "n-done" }, {}, { t: "late 0.07 ms" }, "10 ms asked, 10.07 ms got"), note: "<b>Conclusion.</b> A timeout is a lower bound: slack and scheduling add to it." },
        ];
    },
};

VIZ["t77-q-hold"] = {
    title: "A 300 s Seat Hold Across a Clock Step",
    legend: [["lg-act", "changing"], ["lg-done", "seat safe"], ["lg-out", "seat lost"]],
    options: [
        { value: "wall", label: "Wall-clock deadline" },
        { value: "mono", label: "Monotonic deadline" },
    ],
    build(option = "wall") {
        const w = option === "wall";
        const frame = (wall, mono, hold, cls, note, asking = "Mira") => ({
            stage: stackHTML(
                rowHTML("wall clock", [{ t: wall, c: w ? "is-act" : "" }]),
                rowHTML("monotonic", [{ t: mono, c: w ? "" : "is-act" }]),
                rowHTML("deadline", [w ? "wall 17:55:00" : "monotonic 300 s"]),
                rowHTML("asking now", [asking]),
                rowHTML("seat F7", [{ t: hold, c: cls }])),
            note,
        });
        return [
            frame("17:50:00", "0 s", "free", "", "Mira asks for seat F7. The wall clock is 10 minutes slow."),
            frame("17:50:00", "0 s", "held for Mira", "is-done", w ? "The deadline is stored as a wall time: 17:55:00." : "The deadline is stored on the monotonic clock: 300 s."),
            frame("17:50:59", "59 s", "held for Mira", "is-done", "Mira is typing her card number."),
            frame("18:01:00", "60 s", "held for Mira", "is-done", "The time service steps the wall clock forward by 600 s. The monotonic clock moves only 1 s."),
            frame("18:01:00", "60 s", w ? "expired" : "held for Mira", w ? "is-out" : "is-done", w ? "Dev asks for F7. 18:01:00 is past 17:55:00, so the hold looks expired." : "Dev asks for F7. 60 s is below 300 s, so the seat stays held.", "Dev"),
            frame("18:05:00", "300 s", w ? "sold to Dev" : "expired", w ? "is-out" : "is-act", w ? "<b>Conclusion.</b> A wall-clock deadline cut a 300 s hold to 60 s." : "<b>Conclusion.</b> The hold ended after exactly 300 s, whatever the wall clock said.", w ? "Dev" : "nobody"),
        ];
    },
};

VIZ["t77-q-drift"] = {
    title: "Relative Sleeps Drift, Absolute Deadlines Do Not",
    legend: [["lg-act", "this refresh"], ["lg-out", "behind"], ["lg-done", "on time"]],
    options: [
        { value: "rel", label: "Sleep a fixed time" },
        { value: "abs", label: "Absolute deadlines" },
    ],
    build(option = "rel") {
        const rel = option === "rel";
        const startOf = (n) => (rel ? n * 1001 + (n - 1) * 2 : n * 1000 + 1);
        const rows = [1, 2, 3, 100, 600];
        const frames = [{ stage: dataGridHTML([["refresh", "due (ms)", "starts (ms)", "behind"], ["-", "-", "-", "-"]], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" }), note: "Period 1000 ms, rebuild 2 ms, wake-up 1 ms late." }];
        const done = [];
        rows.forEach((n) => {
            done.push([String(n), String(n * 1000), String(startOf(n)), (startOf(n) - n * 1000) + " ms"]);
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
            marks[done.length + ",3"] = rel && n > 1 ? "is-out" : "is-done";
            frames.push({ stage: dataGridHTML([["refresh", "due (ms)", "starts (ms)", "behind"], ...done], marks), note: rel ? "Refresh " + n + ": lateness is <b>1 ms</b> plus 3 ms for every earlier round." : "Refresh " + n + ": only this round's own <b>1 ms</b> of lateness." });
        });
        frames.push({ stage: stackHTML(rowHTML("after 600 refreshes", [{ t: (startOf(600) - 600000) + " ms behind", c: rel ? "is-out" : "is-done" }])), note: rel ? "<b>Conclusion.</b> Small errors add up to about 1.8 s in ten minutes." : "<b>Conclusion.</b> Measured from the start, the error never accumulates." });
        return frames;
    },
};
    }

    // ── Topic 78: Tracing and Profiling: strace, perf, ftrace and eBPF ──
    {
VIZ["t78-ebpf-life"] = {
    title: "Life of an eBPF Program That Counts System Calls",
    legend: [["lg-act", "working now"], ["lg-done", "done"], ["lg-out", "stopped"]],
    build() {
        const nodes = {
            tool: { x: 20, y: 30, w: 130, h: 40, label: "your tool" },
            ver: { x: 210, y: 30, w: 120, h: 40, label: "verifier" },
            jit: { x: 390, y: 30, w: 120, h: 40, label: "JIT" },
            prog: { x: 390, y: 140, w: 120, h: 40, label: "program" },
            hook: { x: 390, y: 240, w: 120, h: 40, label: "syscall hook" },
            map: { x: 210, y: 140, w: 120, h: 40, label: "map" },
        };
        const edges = [{ a: "tool", b: "ver" }, { a: "ver", b: "jit" }, { a: "jit", b: "prog" }, { a: "hook", b: "prog" }, { a: "prog", b: "map" }, { a: "map", b: "tool", id: "back" }];
        const at = (n, e, sub = {}) => scene(540, 310, nodes, edges, { n, e, sub });
        const map = (a, b) => ({ map: `boxoffice ${a}, ticketd ${b}` });
        return [
            { stage: at({ tool: "n-act" }, {}), note: "A tool wants to know how many system calls each program makes. It builds a small program as <b>bytecode</b>." },
            { stage: at({ tool: "n-done", ver: "n-act" }, { "tool>ver": "e-act" }), note: "The <code>bpf()</code> system call hands the bytecode to the kernel." },
            { stage: at({ tool: "n-done", ver: "n-act" }, { "tool>ver": "e-done" }, { ver: "checks all paths" }), note: "The <b>verifier</b> follows every path: no unset registers, no wild memory access, no endless loop. A failure stops here." },
            { stage: at({ ver: "n-done", jit: "n-act" }, { "ver>jit": "e-act" }), note: "Accepted. The <b>JIT</b> turns the bytecode into native instructions." },
            { stage: at({ jit: "n-done", prog: "n-act", hook: "n-act" }, { "jit>prog": "e-act" }), note: "The program is <b>attached</b> to the system-call entry tracepoint. Nothing in <code>boxoffice</code> changes." },
            { stage: at({ hook: "n-act", prog: "n-act", map: "n-act" }, { "hook>prog": "e-act", "prog>map": "e-act" }, map(1, 0)), note: "<code>boxoffice</code> makes a call. The program runs inside the kernel and adds 1 to its map entry." },
            { stage: at({ hook: "n-act", prog: "n-act", map: "n-act" }, { "hook>prog": "e-act", "prog>map": "e-act" }, map(1, 1)), note: "<code>ticketd</code> makes a call. Same program, another key." },
            { stage: at({ hook: "n-act", prog: "n-act", map: "n-act" }, { "hook>prog": "e-done", "prog>map": "e-done" }, map(5000, 800)), note: "Thousands of calls later the map holds only two numbers. No event was copied out." },
            { stage: at({ tool: "n-act", map: "n-cmp" }, {}, map(5000, 800)), note: "Once a second the tool <b>reads the map</b> from user space and prints it." },
            { stage: at({ tool: "n-done", hook: "n-idle", prog: "n-idle", map: "n-idle" }, {}), note: "The tool exits. Its program is detached and freed, unless it was pinned." },
            { stage: at({ tool: "n-done", ver: "n-done", jit: "n-done" }, {}), note: "<b>Conclusion.</b> Verify once, run at every event in the kernel, and send out only the summary." },
        ];
    },
};

VIZ["t78-q-strace-cost"] = {
    title: "What Stops at Each System Call",
    legend: [["lg-act", "current call"], ["lg-out", "stopped for strace"], ["lg-done", "ran freely"]],
    options: [
        { value: "all", label: "strace -f" },
        { value: "filter", label: "-e trace=openat" },
        { value: "seccomp", label: "--seccomp-bpf" },
    ],
    build(option = "all") {
        const calls = ["open", "write", "write", "write", "write"];
        const stops = calls.map((c) => option !== "seccomp" || c === "open");
        const printed = calls.map((c) => option === "all" || c === "open");
        const time = { all: "2.005 s", filter: "1.106 s", seccomp: "0.027 s" }[option];
        const frame = (i, note) => {
            const marks = {}, tags = {};
            calls.forEach((c, k) => {
                if (k < i) { marks[k] = stops[k] ? "is-out" : "is-done"; tags[k] = stops[k] ? "2 stops" : "0 stops"; }
                if (k === i) marks[k] = "is-active";
            });
            const done = Math.max(0, Math.min(i, calls.length));
            const s = stops.slice(0, done).filter(Boolean).length * 2;
            const p = printed.slice(0, done).filter(Boolean).length;
            return { stage: stackHTML(rowHTML("calls", cellsHTML(calls, marks, tags)), rowHTML("totals", [`${s} stops`, `lines printed: ${p}`])), note };
        };
        const frames = [frame(-1, "A tiny program: one <code>openat</code> (shown as open), then writes. Watch how often the thread is stopped.")];
        calls.forEach((c, i) => {
            const why = stops[i] ? (printed[i] ? "stops at entry and exit, and a line is printed" : "still stops at entry and exit, then the line is thrown away") : "is let through by the kernel filter without a stop";
            frames.push(frame(i, `<code>${c}</code> ${why}.`));
        });
        frames.push(frame(calls.length, `<b>Conclusion.</b> For 200,000 writes this setting took ${time}; untraced, the job takes 0.027 s.`));
        return frames;
    },
};

VIZ["t78-q-offcpu"] = {
    title: "What Each Method Sees in a 47 ms Booking",
    legend: [["lg-act", "running on CPU"], ["lg-cmp", "asleep"], ["lg-done", "explained"]],
    options: [
        { value: "profile", label: "CPU profile" },
        { value: "clocks", label: "Wall vs CPU" },
        { value: "strace", label: "strace -T" },
    ],
    build(option = "profile") {
        const lane = (upto) => {
            const marks = [];
            if (upto >= 1) marks.push({ at: 0, width: Math.min(upto, 5) / 47, label: "", state: "n-act" });
            if (upto > 5) marks.push({ at: 5 / 47, width: (upto - 5) / 47, label: "fsync", state: "n-cmp" });
            return timelineHTML(600, [{ label: "boxoffice", marks }], [{ at: 0, label: "0 ms" }, { at: 1, label: "47 ms" }], upto / 47);
        };
        const view = {
            profile: (t) => [`samples only while running: ${Math.min(t, 5)} ms seen`],
            clocks: (t) => [`wall ${t} ms`, `CPU ${Math.min(t, 5)} ms`],
            strace: (t) => [t <= 5 ? "no fsync line yet" : t < 47 ? "fsync not returned yet" : "fsync = 0 <0.042>"],
        }[option];
        const frame = (t, note) => ({ stage: stackHTML(lane(t), rowHTML("you see", view(t))), note });
        const last = {
            profile: "<b>Conclusion.</b> The profile accounts for 5 ms. The other 42 ms left no sample.",
            clocks: "<b>Conclusion.</b> 47 ms of wall time against 5 ms of CPU proves waiting, but does not name the call.",
            strace: "<b>Conclusion.</b> The <code>&lt;0.042&gt;</code> after <code>fsync</code> names the call that waited.",
        }[option];
        return [
            frame(0, "A booking starts while <code>nightly</code> writes its backup."),
            frame(2, "<code>boxoffice</code> parses the request and updates the seat map. It is on a CPU."),
            frame(5, "5 ms of CPU used. Now it calls <code>fsync</code>."),
            frame(15, "The thread sleeps while the busy disk works. A sleeping thread uses no CPU."),
            frame(30, "Still asleep."),
            frame(47, "The disk finishes and the thread wakes. Total: 47 ms."),
            frame(47, last),
        ].map((f, i) => (i === 6 ? { stage: stackHTML(lane(47), rowHTML("you see", view(47)), rowHTML("verdict", [{ t: option === "profile" ? "42 ms missing" : option === "clocks" ? "42 ms waiting" : "fsync: 42 ms", c: option === "profile" ? "is-out" : "is-done" }])), note: f.note } : f));
    },
};

VIZ["t78-q-exec"] = {
    title: "Catching a Process That Lives for Milliseconds",
    legend: [["lg-act", "alive now"], ["lg-done", "recorded"], ["lg-out", "missed"]],
    build() {
        const frame = (live, seen, looks, note) => ({
            stage: stackHTML(rowHTML("running", [live ? { t: "printf", c: "is-act" } : { t: "nothing short-lived", c: "is-ghost" }]), rowHTML("ps looks", looks.length ? looks.map((t) => ({ t, c: "is-out" })) : ["not yet"]), rowHTML("exec events", seen.length ? seen.map((t) => ({ t, c: "is-done" })) : ["none"])),
            note,
        });
        return [
            frame(false, [], [], "A script starts a very short command again and again."),
            frame(false, [], ["no printf"], "<code>ps</code> looks between two runs and sees nothing."),
            frame(true, ["run 1"], ["no printf"], "The first run starts. The kernel fires <code>sched_process_exec</code> at that moment."),
            frame(false, ["run 1"], ["no printf", "no printf"], "It is gone before <code>ps</code> looks again."),
            frame(true, ["run 1", "run 2"], ["no printf", "no printf"], "Second run: a second event."),
            frame(true, ["run 1", "run 2", "run 3"], ["no printf", "no printf"], "Third run: a third event."),
            frame(false, ["run 1", "run 2", "run 3"], ["no printf", "no printf", "no printf"], "<b>Conclusion.</b> Hooks on the event itself miss nothing that polling would skip over."),
        ];
    },
};
    }

    // ── Topic 79: A Method for Slow Systems: USE, Pressure and Saturation ──
    {
VIZ["t79-method"] = {
    title: "The premiere rush, one question at a time",
    legend: [["lg-act", "checking now"], ["lg-done", "cleared"], ["lg-out", "the cause"]],
    build() {
        const names = ["CPU", "memory", "disk", "network", "descriptors", "locks"];
        const frame = (st, seen, note) => ({
            stage: stackHTML(
                rowHTML("symptom", [{ t: "boxoffice answers slowly at 18:00", c: "is-cmp" }]),
                dataGridHTML([["resource", "what was read"], ...names.map((n) => [n, seen[n] || "not checked"])],
                    Object.assign({ "0,0": "is-head", "0,1": "is-head" }, ...names.map((n, i) => st[n] ? { [(i + 1) + ",0"]: st[n], [(i + 1) + ",1"]: st[n] } : {}))),
            ),
            note,
        });
        const st = {}, seen = {};
        const f = [frame(st, seen, "<b>Start with the symptom.</b> Slow answers in the first minute of the rush: 900 requests per second instead of 30. Story figures throughout.")];
        const step = (name, cls, text, note) => { st[name] = cls; seen[name] = text; f.push(frame(st, seen, note)); };
        step("CPU", "is-act", "total 47% idle, load 2.40", "<b>CPU, machine-wide.</b> <code>us 44</code>, <code>id 47</code>. The average looks comfortable, so do not clear the row yet.");
        step("memory", "is-done", "14000 MiB available, no swap", "<b>Memory.</b> <code>available</code> is 14000 MiB and <code>si</code>, <code>so</code> are 0. Cleared.");
        step("disk", "is-done", "wa 0, await normal", "<b>Disk.</b> No tasks in <code>b</code>, no I/O wait. Cleared.");
        step("network", "is-done", "no drops, no errors", "<b>Network.</b> Traffic is well below the link speed and the drop counters do not move. Cleared.");
        step("descriptors", "is-done", "about 2020 of 4096", "<b>Descriptors.</b> About 20 of its own plus 2,000 connections, below the limit of 4,096. Cleared.");
        step("locks", "is-done", "seatLock: 30 × 7 ms = 21%", "<b>Locks.</b> 30 bookings per second × 7 ms holds <code>seatLock</code> at most 21% of the time. Not the queue we see.");
        step("CPU", "is-act", "event-loop thread: one full core", "<b>Back to CPU, per thread.</b> One row is left open. <code>boxoffice</code> shows 104% CPU, and <code>top -H</code> shows that its event-loop thread fills one core.");
        step("CPU", "is-out", "demand 1890 ms/s, loop gives 1000", "<b>Do the sum.</b> 870 × 2 ms + 30 × 5 ms = <b>1,890 ms</b> of work per second for one thread that has 1,000 ms.");
        seen.CPU = "cause: one event loop is full";
        f.push(frame(st, seen, "<b>Conclusion.</b> The event loop is saturated although the machine is half idle. Run more <code>boxoffice</code> workers, then measure response time again."));
        return f;
    },
};

VIZ["t79-q-rush"] = {
    title: "One second of work on four cores",
    legend: [["lg-act", "busy"], ["lg-out", "overloaded"], ["lg-done", "keeps up"]],
    options: [{ value: "total", label: "Read the machine total" }, { value: "thread", label: "Look at the one thread" }],
    build(option = "total") {
        const pane = (cores) => panesHTML(cores.map(([t, items]) => ({ title: t, items, empty: "idle" })));
        const c = (b, t, x = "", y = "") => [["core 0", b], ["core 1", t], ["core 2", x ? [x] : []], ["core 3", y ? [y] : []]];
        const full = { text: "boxoffice 100%", cls: "is-act" }, tk = { text: "ticketd 100%", cls: "is-act" };
        const fr = (cores, row, note) => ({ stage: stackHTML(pane(cores), rowHTML("reading", [row])), note });
        if (option === "total") {
            return [
                fr(c([], []), "4 cores, nothing measured", "<b>The machine.</b> Four cores and two busy programs."),
                fr(c([full], []), "boxoffice runs", "<code>boxoffice</code> runs its JavaScript on one thread, so it uses about one core."),
                fr(c([full], [tk]), "ticketd runs", "<code>ticketd</code> renders on one thread and uses another."),
                fr(c([full], [tk]), "2 of 4 cores busy", "The total says about half of the CPU time is idle."),
                fr(c([full], [tk]), { t: "conclusion: CPU is fine", c: "is-out" }, "The average says nothing about the queue in front of core 0."),
                fr(c([{ text: "queue grows", cls: "is-out" }, full], [tk]), { t: "customers still wait", c: "is-out" }, "<b>Conclusion.</b> A machine total cannot clear the CPU. Requests keep queueing for one thread."),
            ];
        }
        const w = { text: "worker 63%", cls: "is-done" };
        return [
            fr(c([], []), "one second = 1000 ms per thread", "<b>The budget.</b> One thread can do 1,000 ms of work in a second."),
            fr(c([{ text: "seat maps 1740 ms", cls: "is-act" }], []), "870 × 2 ms", "Seat maps alone ask for <code>870 × 2 = 1740 ms</code>."),
            fr(c([{ text: "seat maps 1740 ms", cls: "is-act" }, { text: "bookings 150 ms", cls: "is-act" }], []), "30 × 5 ms", "Bookings add <code>30 × 5 = 150 ms</code>."),
            fr(c([{ text: "asked 1890 ms", cls: "is-out" }], [tk]), { t: "189% of one thread", c: "is-out" }, "The loop is saturated. The unserved work waits in a queue that grows each second."),
            fr(c([w], [tk], w, w), "3 workers", "Three workers split the 1,890 ms: <code>630 ms</code> each."),
            fr(c([w], [tk], w, w), { t: "keeps up", c: "is-done" }, "<b>Conclusion.</b> Each worker is at 63% and one core stays with <code>ticketd</code>. The workers need a shared lock between processes for seats."),
        ];
    },
};

VIZ["t79-q-amdahl"] = {
    title: "One shorter ticket, or four tickets at once",
    legend: [["lg-act", "parallel part"], ["lg-idle", "serial part"], ["lg-done", "finished"]],
    options: [{ value: "split", label: "Split rsEncode" }, { value: "workers", label: "Four workers" }],
    build(option = "split") {
        const fr = (cores, row, note) => ({ stage: stackHTML(...cores.map((items, i) => rowHTML("core " + i, items.length ? items : ["idle"])), rowHTML("result", [row])), note });
        const s = (t) => ({ t, c: "is-cmp" }), a = (t) => ({ t, c: "is-act" }), d = (t) => ({ t, c: "is-done" });
        if (option === "split") {
            return [
                fr([[], [], [], []], "one ticket waiting", "<b>One ticket.</b> 22 ms must run alone, 18 ms of <code>rsEncode</code> can be split."),
                fr([[s("serial 22 ms")], [], [], []], "running", "The serial part runs on one core while three wait."),
                fr([[d("serial 22 ms"), a("4.5 ms")], [a("4.5 ms")], [a("4.5 ms")], [a("4.5 ms")]], "split", "Then <code>rsEncode</code> runs on four cores: <code>18 / 4 = 4.5 ms</code>."),
                fr([[d("serial 22 ms"), d("4.5 ms")], [d("4.5 ms")], [d("4.5 ms")], [d("4.5 ms")]], d("done at 26.5 ms"), "The ticket is ready after 26.5 ms instead of 40 ms."),
                fr([[s("next: serial 22 ms")], [], [], []], d("37.7 per second"), "Tickets still go one after another: <code>1000 / 26.5 = 37.7</code> per second."),
                fr([[s("serial 22 ms")], [], [], []], { t: "cores often idle", c: "is-out" }, "<b>Conclusion.</b> Latency falls to 26.5 ms, but the serial part keeps three cores idle most of the time."),
            ];
        }
        const t = (n, f) => [f("ticket " + n + ": 40 ms")];
        return [
            fr([[], [], [], []], "four tickets waiting", "<b>Four tickets</b>, numbered from 417, and four workers."),
            fr([t(417, a), [], [], []], "1 running", "Worker 1 takes ticket 417."),
            fr([t(417, a), t(418, a), [], []], "2 running", "Worker 2 takes ticket 418. Nothing inside a ticket is shared."),
            fr([t(417, a), t(418, a), t(419, a), t(420, a)], "4 running", "All four cores render at once."),
            fr([t(417, d), t(418, d), t(419, d), t(420, d)], d("4 done at 40 ms"), "After 40 ms four tickets are ready. Each still took 40 ms."),
            fr([t(421, a), t(422, a), t(423, a), t(424, a)], d("100 per second"), "<b>Conclusion.</b> Throughput is 100 per second while latency stays 40 ms. In real life keep one core for <code>boxoffice</code>."),
        ];
    },
};

VIZ["t79-q-throttle"] = {
    title: "A 20 ms quota in every 100 ms",
    legend: [["lg-act", "running"], ["lg-out", "throttled"], ["lg-done", "finished"]],
    options: [{ value: "util", label: "Watch CPU utilisation" }, { value: "stat", label: "Watch the group counters" }],
    build(option = "util") {
        const stat = option === "stat";
        const steps = [
            [0, 0, 20, "idle", "<b>Start.</b> A 40 ms ticket, a full quota of 20 ms."],
            [10, 10, 10, "running", "The ticket runs. Half of the quota is used."],
            [20, 20, 0, "throttled", "The quota is gone after 20 ms of running."],
            [60, 20, 0, "throttled", "Nothing runs for this group, although CPUs are free."],
            [100, 20, 20, "running", "A new period starts and the quota is refilled."],
            [110, 30, 10, "running", "The ticket runs again."],
            [120, 40, 0, "done", ""],
        ];
        return steps.map(([t, done, left, state, note], i) => {
            const cls = state === "running" ? "is-act" : state === "throttled" ? "is-out" : state === "done" ? "is-done" : "";
            const view = stat
                ? [["wall ms", "CPU ms used", "quota left", "nr_throttled"], [String(t), String(done), String(left), t >= 20 ? "1" : "0"]]
                : [["wall ms", "machine CPU", "disk wait"], [String(t), "mostly idle", "none"]];
            const last = i === steps.length - 1;
            return {
                stage: stackHTML(rowHTML("ticket", [{ t: state, c: cls }]), dataGridHTML(view, Object.fromEntries(view[0].map((_, k) => ["0," + k, "is-head"])))),
                note: last
                    ? (stat ? "<b>Conclusion.</b> 120 ms of wall time, 40 ms of CPU, and <code>nr_throttled</code> went up: the limit caused the delay." : "<b>Conclusion.</b> The ticket took 120 ms, yet the machine looked idle the whole time. Utilisation cannot show a quota.")
                    : note,
            };
        });
    },
};

VIZ["t79-q-twotimes"] = {
    title: "One complaint, two sets of readings",
    legend: [["lg-act", "checking now"], ["lg-done", "cleared"], ["lg-out", "the cause"]],
    build() {
        const rows = ["CPU thread", "disk", "seatLock"];
        const seen = {}, st = {};
        const frame = (note) => ({
            stage: stackHTML(
                dataGridHTML([["read", "18:20", "02:00"], ...rows.map((n, i) => [n, seen[i + ",1"] || "?", seen[i + ",2"] || "?"])],
                    Object.assign({ "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" },
                        ...Object.keys(st).map((k) => { const [r, c] = k.split(",").map(Number); return { [(r + 1) + "," + c]: st[k] }; }))),
            ),
            note,
        });
        const f = [frame("<b>Same words, twice.</b> Customers say bookings are slow at 18:20 and at 02:00. Story figures throughout.")];
        const step = (row, col, text, cls, note) => { seen[row + "," + col] = text; st[row + "," + col] = cls; f.push(frame(note)); };
        step(0, 1, "1890 of 1000 ms", "is-out", "<b>18:20, event-loop thread.</b> It is asked for 1,890 ms of work in each second, so requests queue.");
        step(1, 1, "fsync 2 ms", "is-done", "<b>18:20, disk.</b> <code>30 × 2 = 60 ms</code> of <code>fsync</code> per second and low I/O pressure. Cleared.");
        step(2, 1, "at most 21%", "is-done", "<b>18:20, lock.</b> <code>30 × 7 ms</code> holds it at most 21% of the time. A decoy, not the cause.");
        step(0, 2, "5 of 47 ms", "is-done", "<b>02:00, CPU.</b> A booking runs for only 5 of its 47 ms. Cleared.");
        step(1, 2, "fsync 42 ms", "is-out", "<b>02:00, disk.</b> <code>fsync</code> takes 42 ms and I/O pressure is up: it waits behind the backup.");
        step(2, 2, "not the source", "is-done", "<b>02:00, lock.</b> A booking may hold <code>seatLock</code> longer now, but the added time comes from <code>fsync</code>.");
        Object.keys(st).forEach((k) => { if (st[k] === "is-done") delete st[k]; });   // leave only the two causes
        f.push(frame("<b>Conclusion.</b> Two causes behind one sentence: add workers for 18:20, and calm the backup's writes for 02:00."));
        return f;
    },
};
    }

    // ── Topic 80: Crashes and Hangs: Core Dumps, gdb, Oops and Panics ──
    {
VIZ["t80-crash-flow"] = {
    title: "From a Bad Pointer to a Core File",
    legend: [["lg-act", "active"], ["lg-out", "failed"], ["lg-done", "saved"]],
    build() {
        const nodes = {
            p: { x: 20, y: 30, w: 130, h: 40, label: "process" },
            k: { x: 240, y: 30, w: 130, h: 40, label: "kernel" },
            f: { x: 460, y: 30, w: 120, h: 40, label: "core file" },
            s: { x: 20, y: 130, w: 130, h: 40, label: "parent shell" },
        };
        const edges = [{ a: "p", b: "k" }, { a: "k", b: "f" }, { a: "k", b: "s" }];
        const at = (n, e, sub = {}) => scene(600, 190, nodes, edges, { n: { f: "n-ghost", ...n }, e, sub });
        return [
            { stage: at({}, {}), note: "A helper process of <code>ticketd</code> runs, started from a shell." },
            { stage: at({ p: "n-act" }, {}, { p: "seat = NULL" }), note: "Job 417 has no seat. The code reads <code>seat[0]</code>." },
            { stage: at({ p: "n-act", k: "n-act" }, { "p>k": "e-act" }, { k: "page fault" }), note: "The CPU faults. Control jumps into the kernel." },
            { stage: at({ p: "n-out", k: "n-act" }, { "p>k": "e-done" }, { k: "address 0 not mapped" }), note: "The kernel finds no mapping for address 0." },
            { stage: at({ p: "n-out", k: "n-act" }, {}, { k: "SIGSEGV queued" }), note: "It sends <code>SIGSEGV</code>. No handler is installed, so the default action is <b>core</b>." },
            { stage: at({ p: "n-out", k: "n-act" }, {}, { k: "check limit, pattern" }), note: "It checks <code>ulimit -c</code> and <code>core_pattern</code>." },
            { stage: at({ p: "n-out", k: "n-act", f: "n-act" }, { "k>f": "e-act" }, { f: "writing memory" }), note: "Memory and registers go into the file <code>core</code>." },
            { stage: at({ p: "n-out", f: "n-done" }, { "k>f": "e-done" }, { f: "ELF file" }), note: "The core is complete. The process is gone." },
            { stage: at({ p: "n-out", f: "n-done", s: "n-act" }, { "k>s": "e-act" }, { s: "signal 11" }), note: "The parent's wait returns: killed by signal 11, core dumped." },
            { stage: at({ p: "n-out", f: "n-done", s: "n-done" }, { "k>s": "e-done" }, { s: "$? = 139" }), note: "<b>Conclusion.</b> The number 139 names the signal. The core explains the cause." },
        ];
    },
};

VIZ["t80-q-core"] = {
    title: "Reading the Core of Job 417",
    legend: [["lg-act", "looking here"], ["lg-out", "bad value"]],
    build() {
        const code = ["#include <stdio.h>", "", "struct job { int id; const char *seat; };", "", "/* Reads the seat's row letter. Crashes when seat is NULL. */", "static int render(const struct job *j) { return j->seat[0] + j->id; }", "", "int main(void) {", "    struct job j = { 417, NULL };   /* the bad job: no seat */", "    printf(\"%d\\n\", render(&j));", "    return 0;", "}"];
        const frame = (stack, marks, values, note) => ({
            stage: splitHTML(stackHTML(rowHTML("stack", stack), rowHTML("values", values)), "ticket.c", code, marks),
            note,
        });
        const idle = [{ t: "no core loaded", c: "is-ghost" }];
        const f0 = { t: "#0 render", c: "is-act" }, f1 = "#1 main";
        const id = "id = 417", bad = { t: "seat = 0x0", c: "is-out" };
        return [
            frame(idle, {}, ["?"], "The program died with exit 139. The core file is on disk."),
            frame([{ t: "gdb ./ticket core", c: "is-act" }], {}, ["?"], "Load the program and the core together."),
            frame([f0], { 5: "is-act" }, ["?"], "gdb opens at frame <code>#0</code>: the line that faulted."),
            frame([f0, f1], { 5: "is-act", 9: "is-cmp" }, ["?"], "<code>bt</code> shows that <code>main</code> called <code>render</code>."),
            frame([f0, f1], { 5: "is-act" }, [id, bad], "<code>print *j</code> shows the job: the seat pointer is zero."),
            frame(["#0 render", { t: "#1 main", c: "is-act" }], { 8: "is-out" }, [id, bad], "<code>frame 1</code> looks at the caller, where the bad job was built."),
            frame(["#0 render", "#1 main"], { 8: "is-out" }, [id, bad], "<b>Conclusion.</b> Reject a job without a seat where it enters, and log its id."),
        ];
    },
};

VIZ["t80-q-hang"] = {
    title: "Two Lock Orders Make a Circle",
    legend: [["lg-act", "running"], ["lg-out", "blocked"], ["lg-done", "held"]],
    options: [
        { value: "stacks", label: "Read states, then stacks" },
        { value: "kill", label: "Kill and restart" },
    ],
    build(option = "stacks") {
        const nodes = {
            b: { x: 20, y: 95, w: 130, h: 40, label: "booking" },
            r: { x: 400, y: 95, w: 130, h: 40, label: "refund" },
            s: { x: 210, y: 25, w: 130, h: 40, label: "seatLock" },
            p: { x: 210, y: 165, w: 130, h: 40, label: "paymentLock" },
        };
        const edges = [{ a: "b", b: "s", label: "holds" }, { a: "r", b: "p", label: "holds" }, { a: "b", b: "p", label: "wants" }, { a: "r", b: "s", label: "wants" }];
        const none = { "b>s": "hide", "r>p": "hide", "b>p": "hide", "r>s": "hide" };
        const held = { ...none, "b>s": "e-done", "r>p": "e-done" };
        const half = { ...held, "b>p": "e-act" };
        const full = { ...half, "r>s": "e-act" };
        const at = (n, e, sub = {}) => scene(550, 225, nodes, edges, { n, e, sub });
        const stuck = { b: "n-out", r: "n-out" };
        const start = [
            { stage: at({}, none), note: "Two threads and two locks. Both are free." },
            { stage: at({ b: "n-act", s: "n-done" }, { ...none, "b>s": "e-done" }), note: "<code>booking</code> takes <code>seatLock</code>." },
            { stage: at({ b: "n-act", r: "n-act", s: "n-done", p: "n-done" }, held), note: "<code>refund</code> takes <code>paymentLock</code>." },
            { stage: at({ b: "n-out", r: "n-act", s: "n-done", p: "n-done" }, half), note: "<code>booking</code> asks for <code>paymentLock</code> and sleeps." },
            { stage: at({ ...stuck, s: "n-done", p: "n-done" }, full), note: "<code>refund</code> asks for <code>seatLock</code> and sleeps. The circle is closed." },
        ];
        if (option === "kill") {
            return start.concat([
                { stage: at({ b: "n-idle", r: "n-idle" }, none), note: "The process is killed. The locks and all evidence vanish." },
                { stage: at({ b: "n-act", s: "n-done" }, { ...none, "b>s": "e-done" }), note: "It restarts and sales go on." },
                { stage: at({ ...stuck, s: "n-done", p: "n-done" }, full), note: "<b>Conclusion.</b> The next refund that meets a booking hangs it again." },
            ]);
        }
        return start.concat([
            { stage: at({ ...stuck, s: "n-done", p: "n-done" }, full, { b: "state S, futex", r: "state S, futex" }), note: "<code>/proc</code> shows both threads in <code>S</code>, waiting on a futex. No CPU is used." },
            { stage: at({ ...stuck, s: "n-done", p: "n-done" }, full, { b: "hang.c:10", r: "hang.c:15" }), note: "<code>thread apply all bt</code> gives the two waiting lines." },
            { stage: at({ b: "n-done", r: "n-done" }, none, { b: "seat, then payment", r: "seat, then payment" }), note: "<b>Conclusion.</b> One lock order for both paths removes the circle." },
        ]);
    },
};
    }

    // ── Topic 81: Windows, macOS, BSD, Android and Real-Time Systems ──
    {
VIZ["t81-memory-answers"] = {
    title: "Memory Runs Short: Three Answers",
    legend: [["lg-act", "asking"], ["lg-done", "granted"], ["lg-out", "refused or killed"]],
    build() {
        const frame = (linux, win, ios, note) => ({
            stage: panesHTML([
                { title: "Linux (default)", items: linux, empty: "no requests yet" },
                { title: "Windows", items: win, empty: "no requests yet" },
                { title: "iOS", items: ios, empty: "no apps yet" },
            ]),
            note,
        });
        const ok = (t) => ({ text: t, cls: "is-done" });
        const act = (t) => ({ text: t, cls: "is-act" });
        const bad = (t) => ({ text: t, cls: "is-out" });
        return [
            frame([], [], [], "Three systems, each with little memory to spare. Programs now ask for more."),
            frame([act("program asks")], [act("program commits")], [act("app starts")], "The same event on each system: someone wants memory."),
            frame([ok("request granted")], [ok("charged to the limit")], [ok("app runs")], "Windows writes the full size against <b>RAM + page files</b> at once."),
            frame([ok("request granted"), act("another asks")], [ok("charged to the limit"), act("another commits")], [ok("app runs"), act("another app starts")], "A second request arrives while the first pages are mostly untouched."),
            frame([ok("request granted"), ok("also granted")], [ok("charged to the limit"), ok("charged, nearly full")], [ok("app runs"), ok("second app runs")], "Linux in its default mode usually grants more than it could back if all pages were used."),
            frame([ok("request granted"), ok("also granted"), act("third asks")], [ok("charged to the limit"), ok("charged, nearly full"), act("third commits")], [ok("app runs"), ok("second app runs"), act("memory pressure")], "The third request is the one that does not fit."),
            frame([ok("request granted"), ok("also granted"), ok("third granted")], [ok("charged to the limit"), ok("charged, nearly full"), bad("commit fails")], [ok("app runs"), ok("second app runs"), act("jetsam ranks apps")], "Windows <b>refuses now</b>. The program can handle the error."),
            frame([ok("pages get touched"), ok("pages get touched"), act("RAM runs out")], [ok("still running"), ok("still running"), bad("third handles error")], [bad("lowest band killed"), ok("second app runs")], "iOS kills the least important app first, using priority bands."),
            frame([bad("OOM killer picks one"), ok("others go on")], [ok("still running"), ok("still running"), bad("third got an error")], [ok("foreground app lives")], "Linux may only find out <b>later</b>, and then ends a process."),
            frame([bad("fails late: a kill")], [bad("fails early: an error")], [bad("fails by rank: a kill")], "<b>Conclusion.</b> The shortage is the same. The systems differ in <b>when</b> you learn of it and <b>who</b> pays."),
        ];
    },
};

VIZ["t81-q-commit"] = {
    title: "The Windows Commit Ledger",
    legend: [["lg-act", "asking"], ["lg-done", "charged"], ["lg-out", "refused"]],
    options: [
        { value: "touched", label: "Count touched memory (wrong)" },
        { value: "commit", label: "Count commit charge (right)" },
    ],
    build(option = "touched") {
        const wrong = option === "touched";
        const per = wrong ? 1 : 10;
        const limit = wrong ? 16 : 24;
        const word = wrong ? "touched" : "charged";
        const slots = (n, cls) => {
            const v = [], m = {};
            for (let i = 0; i < 3; i++) {
                v.push(i < n ? "ABC"[i] : "-");
                m[i] = i < n ? "is-done" : "is-ghost";
            }
            if (cls) { v[n] = "ABC"[n]; m[n] = cls; }
            return cellsHTML(v, m);
        };
        const f = (n, cls, note) => ({
            stage: stackHTML(rowHTML("ledger", slots(n, cls)), rowHTML(word + " / limit", [n * per + " GB / " + limit + " GB"])),
            note,
        });
        const out = [
            f(0, "", wrong ? "This view counts only pages that are used, against 16 GB of RAM." : "The limit is 16 GB of RAM plus an 8 GB page file: <code>24 GB</code>."),
            f(0, "is-active", "Cache A commits 10 GB and touches 1 GB."),
            f(1, "", "The total is now <code>" + per + " GB</code>."),
            f(1, "is-active", "Cache B does the same."),
            f(2, "", "The total is now <code>" + 2 * per + " GB</code>."),
            f(2, "is-active", "Cache C asks to commit 10 GB."),
        ];
        out.push(wrong
            ? f(3, "", "<b>Conclusion.</b> This view says all three fit at 3 GB. Windows does not count this way, so the prediction is wrong.")
            : f(2, "is-out", "<b>Conclusion.</b> 20 + 10 = 30 GB is over 24 GB, so the third commit <b>fails</b>, with only 2 GB touched."));
        return out;
    },
};

VIZ["t81-q-tick"] = {
    title: "Does the Door Task Ever Sleep?",
    legend: [["lg-act", "running"], ["lg-cmp", "waiting"], ["lg-done", "gets CPU"]],
    options: [
        { value: "zero", label: "Delay of 5 ms (0 ticks)" },
        { value: "two", label: "Delay of 20 ms (2 ticks)" },
    ],
    build(option = "zero") {
        const zero = option === "zero";
        const act = (t) => ({ t, c: "is-act" }), wait = (t) => ({ t, c: "is-cmp" }), ok = (t) => ({ t, c: "is-done" });
        const f = (time, door, screen, note) => ({
            stage: stackHTML(rowHTML("time", [time]), rowHTML("door (3)", [door]), rowHTML("screen (2)", [screen])),
            note,
        });
        const head = [
            f("0 ms", act("check()"), wait("ready"), "Both tasks are ready. The door task is more urgent, so it runs."),
        ];
        if (zero) return head.concat([
            f("just after 0 ms", act("vTaskDelay(0)"), wait("ready"), "5 ms became 0 ticks. The call only asks for a new choice."),
            f("just after 0 ms", act("still ready"), wait("ready"), "The scheduler looks for the most urgent ready task."),
            f("just after 0 ms", act("chosen again"), wait("ready"), "The door task never left the ready list, and nothing outranks it."),
            f("10 ms (tick)", act("check()"), wait("ready"), "A tick arrives. The door task is still the most urgent ready task."),
            f("any later time", act("loops"), wait("starved"), "<b>Conclusion.</b> A delay of 0 ticks is no delay: everything below priority 3 starves."),
        ]);
        return head.concat([
            f("just after 0 ms", wait("blocked"), ok("runs"), "2 ticks: the door task is blocked, so the screen task gets the CPU."),
            f("10 ms (tick)", wait("blocked"), ok("runs"), "One tick has passed. One more to go."),
            f("20 ms (tick)", act("wakes"), wait("ready"), "The second tick has come, so the door task is ready again."),
            f("20 ms (tick)", act("check()"), wait("ready"), "The second tick wakes the door task, and it takes the CPU back."),
            f("after the check", wait("blocked"), ok("runs"), "<b>Conclusion.</b> A real delay gives lower tasks the time between checks."),
        ]);
    },
};
    }

    // ── Topic 82: Case Study: The Premiere Rush at the Lantern Cinema ──
    {
VIZ["t82-evening-steps"] = {
    title: "The Whole Evening, One Limit at a Time",
    legend: [["lg-out", "failing"], ["lg-done", "fixed"], ["lg-act", "happening now"]],
    build() {
        const names = ["descriptors", "seat F7", "CPU", "disk flush", "memory", "stop", "disk queue", "locks"];
        const frame = (time, states, facts, note) => ({
            stage: stackHTML(
                rowHTML("time", [{ t: time, c: "is-act" }]),
                rowHTML("limits", names.map((n, i) => ({ t: n, c: states[i] || "is-ghost" }))),
                rowHTML("seen", facts)
            ),
            note,
        });
        const O = "is-out", D = "is-done", A = "is-act";
        const s = (bad, done) => names.map((_, i) => (i === bad ? O : i < done ? D : ""));
        return [
            frame("17:59", [], ["30 requests/s"], "A normal evening. Nothing is near a limit."),
            frame("18:00", [A], ["900 requests/s", "2,000 connections"], "Sales open. Every shared thing is now under load."),
            frame("18:00", s(0, 0), ["4,096 of 4,096", "EMFILE"], "<b>1.</b> A missing <code>close</code> fills the descriptor table in about 23 s."),
            frame("18:10", s(1, 1), ["Mira: F7", "Dev: F7"], "<b>2.</b> Fixed: close on every path. Next, two bookings interleave at an <code>await</code>."),
            frame("18:20", s(2, 2), ["1,890 ms/s", "one core full"], "<b>3.</b> Fixed: a seat lock. Next, one event loop cannot do the work."),
            frame("18:40", s(3, 3), ["120 bookings", "240 ms of flushes"], "<b>4.</b> Fixed: three workers and one writer. Next, one flush per booking queues up in a burst."),
            frame("22:03", s(4, 4), ["primary at 996 MiB", "oom_kill 1"], "<b>5.</b> Fixed: group commit. A leak reaches the group limit and the writer is killed."),
            frame("22:20", s(5, 5), ["SIGTERM", "Mira: error"], "<b>6.</b> Fixed: a bounded cache. The deploy of that fix cuts a booking in half."),
            frame("02:00", s(6, 6), ["booking 47 ms", "fsync 42 ms"], "<b>7.</b> Fixed: drain and flush on <code>SIGTERM</code>. Now <code>nightly</code> fills the disk queue."),
            frame("02:05", s(7, 7), ["booking waits", "refund waits"], "<b>8.</b> Fixed: I/O class and weights. A refund takes the locks in the other order."),
            frame("later", names.map(() => D), ["3 workers at 63%", "one lock order"], "Every limit now has a number and an owner."),
            frame("next week", names.map(() => D), ["load test", "measure 02:00"], "<b>Conclusion.</b> Each fix moved the pressure to the next shared thing. Check the chain, not one part."),
        ];
    },
};

VIZ["t82-q-flush"] = {
    title: "A Slow Disk, With and Without Group Commit",
    legend: [["lg-act", "being flushed"], ["lg-out", "waiting"], ["lg-done", "answered"]],
    options: [{ value: "each", label: "One flush each" }, { value: "group", label: "Group commit" }],
    build(option = "each") {
        const A = (t) => ({ t, c: "is-act" }), W = (t) => ({ t, c: "is-out" }), D = (t) => ({ t, c: "is-done" });
        const none = [{ t: "none", c: "is-ghost" }];
        const frame = (time, disk, wait, done, note) => ({
            stage: stackHTML(rowHTML("time", [{ t: time, c: "" }]), rowHTML("flushing", disk), rowHTML("waiting", wait), rowHTML("answered", done)),
            note,
        });
        if (option === "each") {
            return [
                frame("0 ms", [A("B1")], none, none, "A flush takes 42 ms. A booking arrives about every 33 ms."),
                frame("33 ms", [A("B1")], [W("B2")], none, "B2 arrives and waits."),
                frame("42 ms", [A("B2")], none, [D("B1")], "B1 is answered. B2 gets its own flush."),
                frame("100 ms", [A("B3")], [W("B4")], [D("B1"), D("B2")], "B4 arrived at 100 ms and waits for B3."),
                frame("133 ms", [A("B4")], [W("B5")], [D("B1"), D("B2"), D("B3")], "Each booking now starts later than the one before."),
                frame("60 s", [A("B1429")], [W("371 bookings")], [D("1,428")], "<b>Conclusion.</b> About 23 flushes a second cannot serve 30 bookings one by one. After a minute, 371 wait."),
            ];
        }
        return [
            frame("0 ms", [A("B1")], none, none, "The same disk and the same arrivals."),
            frame("33 ms", [A("B1")], [W("B2")], none, "B2 arrives during the flush and waits."),
            frame("42 ms", [A("B2")], none, [D("B1")], "The next flush takes everything waiting: here only B2."),
            frame("67 ms", [A("B2")], [W("B3")], [D("B1")], "B3 waits for the rest of this flush."),
            frame("167 ms", [A("B4")], [W("B5"), W("B6")], [D("B1 to B3")], "B6 arrives while B4 is still being flushed. B5 is already waiting."),
            frame("200 ms", [A("B5"), A("B6")], [W("B7")], [D("B1 to B4")], "One flush now carries two records. B7 waits for the next one."),
            frame("60 s", [A("a small batch")], [W("1 or 2")], [D("nearly all")], "<b>Conclusion.</b> Nobody waits more than two flushes, so the queue never grows."),
        ];
    },
};

VIZ["t82-q-handover"] = {
    title: "Two Primaries and One Seat",
    legend: [["lg-act", "working"], ["lg-out", "wrong"], ["lg-done", "correct"]],
    options: [{ value: "both", label: "Both run" }, { value: "turns", label: "One after the other" }],
    build(option = "both") {
        const A = (t) => ({ t, c: "is-act" }), B = (t) => ({ t, c: "is-out" }), D = (t) => ({ t, c: "is-done" }), G = (t) => ({ t, c: "is-ghost" });
        const frame = (oldP, seat, newP, note) => ({
            stage: stackHTML(rowHTML("old primary", [oldP]), rowHTML("seat F7", [seat]), rowHTML("new primary", [newP])),
            note,
        });
        if (option === "both") {
            return [
                frame(A("serving"), D("free"), A("serving"), "Two processes listen on port 8080."),
                frame(A("Mira: reads ."), D("free"), G("idle"), "The old primary checks F7 for Mira."),
                frame(A("Mira: reads ."), D("free"), A("Dev: reads ."), "Before it writes, the new one checks F7 for Dev."),
                frame(A("writes X"), B("X"), A("Dev: reads ."), "Mira's seat is written."),
                frame(D("tells Mira: yours"), B("X"), A("writes X"), "Dev's answer was already decided."),
                frame(D("tells Mira: yours"), B("sold twice"), B("tells Dev: yours"), "<b>Conclusion.</b> Each process was alone inside itself, not on the seat."),
            ];
        }
        return [
            frame(A("draining"), D("free"), G("not started"), "New requests wait in a socket queue held by the service manager."),
            frame(A("Mira: claims F7"), A("X"), G("not started"), "The old primary finishes Mira's claim."),
            frame(D("tells Mira: yours"), D("X"), G("not started"), "Mira gets her answer. Dev's request is still waiting."),
            frame(G("exited"), D("X"), G("starting"), "The old primary has exited."),
            frame(G("exited"), D("X"), A("Dev: reads X"), "The new primary takes Dev's waiting request."),
            frame(G("exited"), D("sold once"), D("tells Dev: taken"), "<b>Conclusion.</b> One writer at a time, and no connection refused."),
        ];
    },
};

VIZ["t82-q-drain"] = {
    title: "SIGTERM While Eight Replies Wait",
    legend: [["lg-act", "in progress"], ["lg-done", "answered"], ["lg-out", "lost"]],
    options: [{ value: "exit", label: "Exit at once" }, { value: "drain", label: "Drain and flush" }],
    build(option = "exit") {
        const drain = option === "drain";
        const frame = (proc, flush, replies, note) => ({
            stage: stackHTML(rowHTML("primary", [proc]), rowHTML("flush", [flush]), rowHTML("8 customers", [replies])),
            note,
        });
        const up = { t: "serving", c: "is-act" }, wait = { t: "waiting", c: "is-cmp" };
        const start = [
            frame(up, { t: "not started", c: "is-ghost" }, wait, "Eight records are appended. Eight customers wait."),
            frame(up, { t: "running", c: "is-act" }, wait, "One <code>fdatasync</code> starts for all eight."),
            frame({ t: "SIGTERM arrives", c: "is-out" }, { t: "running", c: "is-act" }, wait, "A deploy sends <code>SIGTERM</code> before the flush returns."),
        ];
        if (!drain) {
            return start.concat([
                frame({ t: "gone", c: "is-out" }, { t: "unwatched", c: "is-ghost" }, wait, "The default action ends the process."),
                frame({ t: "gone", c: "is-out" }, { t: "data likely on disk later", c: "is-cmp" }, wait, "The page cache still holds the records."),
                frame({ t: "gone", c: "is-out" }, { t: "data likely on disk later", c: "is-cmp" }, { t: "errors", c: "is-out" }, "<b>Conclusion.</b> The bookings may exist, but no customer was told."),
            ]);
        }
        return start.concat([
            frame({ t: "stop accepting", c: "is-act" }, { t: "running", c: "is-act" }, wait, "The listener refuses new work and starts an 8,000 ms timer."),
            frame({ t: "draining", c: "is-act" }, { t: "done", c: "is-done" }, { t: "replies sent", c: "is-done" }, "The flush returns, and only then do the eight replies go out."),
            frame({ t: "exit 0", c: "is-done" }, { t: "done", c: "is-done" }, { t: "answered", c: "is-done" }, "<b>Conclusion.</b> Stop accepting, finish, flush, reply, exit."),
        ]);
    },
};
    }

    // ── Topic 83: How to Approach Different Kinds of Operating Systems Problems ──
    {
VIZ["t83-pivot"] = {
    title: "The Server Is Slow: Test One Suspect at a Time",
    legend: [["lg-act", "checking now"], ["lg-done", "ruled out"], ["lg-out", "fault"]],
    build() {
        const names = ["errors", "memory", "CPU total", "one thread"];
        const frame = (cmd, seen, states, note) => ({
            stage: stackHTML(
                rowHTML("command", [{ t: cmd, c: "is-act" }]),
                rowHTML("it shows", seen),
                rowHTML("suspects", names.map((n) => ({ t: n, c: states[n] || "" })))
            ),
            note,
        });
        const done = { errors: "is-done", memory: "is-done" };
        return [
            frame("none yet", ["\"booking is slow since 18:00\""], {}, "The complaint arrives during the premiere rush. Write down what is slow and since when."),
            frame("uptime", ["load 2.40, 0.90, 0.50"], {}, "Load is rising. It is still below the 4 CPUs, so this alone proves nothing."),
            frame("dmesg -T | tail", ["no errors, no kills"], { errors: "is-act" }, "Cheap check first: has the kernel reported an error or killed anything?"),
            frame("free", ["14000 MiB available"], { errors: "is-done", memory: "is-act" }, "A first guess is <b>not enough memory</b>. The number says no: most of the 16000 MiB is available."),
            frame("top", ["CPU 47% idle"], { ...done, "CPU total": "is-act" }, "Next guess: the CPU is full. The total says <b>no</b>: 47% is idle. Do not stop here."),
            frame("top", ["boxoffice 104 %CPU", "ticketd 99.7 %CPU"], { ...done, "CPU total": "is-done", "one thread": "is-act" }, "Totals hide single threads. <code>boxoffice</code> uses about one whole core."),
            frame("top -H -p 4100", ["main thread is the busy one"], { ...done, "CPU total": "is-done", "one thread": "is-out" }, "Prediction: if the event loop is full, its main thread is the hot one. It is."),
            frame("arithmetic", ["870 × 2 + 30 × 5 = 1890 ms/s", "one loop has 1000 ms/s"], { ...done, "CPU total": "is-done", "one thread": "is-out" }, "The work asked for each second does not fit on one thread, so requests queue."),
            frame("change one thing", ["3 boxoffice workers", "63% of a core each"], { ...done, "CPU total": "is-done", "one thread": "is-act" }, "Run three workers and leave the fourth core to <code>ticketd</code>. The in-memory <code>seatLock</code> must now become a cross-process lock."),
            frame("measure again", ["the response time in the complaint"], { ...done, "CPU total": "is-done", "one thread": "is-done" }, "<b>Conclusion.</b> Each failed guess removed a suspect. The fix counts only when the number from the complaint improves."),
        ];
    },
};
    }

    // ── Topic 84: Mental Models & Visualisation Guide ──
    {
VIZ["t84-clock"] = {
    title: "The Clock Hand Gives a Second Chance",
    legend: [["lg-act", "under the hand"], ["lg-done", "just loaded or hit"], ["lg-out", "victim"]],
    build() {
        const pos = [[200, 50], [290, 190], [110, 190]];
        const ring = (pages, bits, hand, state, ask) => {
            let s = capHTML(400, 30, ask, "start");
            s += arrowHTML(200, 140, 200 + (pos[hand][0] - 200) * 0.55, 140 + (pos[hand][1] - 140) * 0.55, "e-act");
            s += capHTML(200, 160, "hand");
            pos.forEach(([x, y], i) => {
                s += nodeHTML(x, y, String(pages[i]), state[i] || "n-idle", 28, "");
                s += capHTML(x + 56, y + 4, "bit " + bits[i]);
                s += capHTML(x - 54, y + 4, "f" + i);
            });
            return svgHTML(520, 240, s);
        };
        const f = (pages, bits, hand, state, ask, note) => ({ stage: ring(pages, bits, hand, state, ask), note });
        return [
            f([1, 2, 3], [1, 1, 1], 0, {}, "loaded: 1, 2, 3", "Three frames hold pages 1, 2 and 3. Each was just loaded, so each reference bit is 1."),
            f([1, 2, 3], [1, 1, 1], 0, { 0: "n-act" }, "want page 4", "Page 4 is missing. The hand looks at frame f0: bit 1."),
            f([1, 2, 3], [0, 1, 1], 1, { 1: "n-act" }, "want page 4", "It clears that bit and moves on. Frame f1 also has bit 1."),
            f([1, 2, 3], [0, 0, 1], 2, { 2: "n-act" }, "want page 4", "Cleared too. Frame f2 has bit 1."),
            f([1, 2, 3], [0, 0, 0], 0, { 0: "n-out" }, "want page 4", "The hand is back at f0, whose bit is now 0. Page 1 is the victim."),
            f([4, 2, 3], [1, 0, 0], 1, { 0: "n-done" }, "page 4 loaded", "Page 4 goes into f0 with bit 1. The hand moves past it."),
            f([4, 2, 3], [1, 1, 0], 1, { 1: "n-done" }, "use page 2", "A hit on page 2. The hardware sets its bit; the hand does not move."),
            f([4, 2, 3], [1, 1, 0], 1, { 1: "n-act" }, "want page 5", "Page 5 is missing. The hand is at page 2: bit 1, so it gets a second chance."),
            f([4, 2, 3], [1, 0, 0], 2, { 2: "n-out" }, "want page 5", "Bit cleared. Page 3 has bit 0, so it is the victim."),
            f([4, 2, 5], [1, 0, 1], 0, { 2: "n-done" }, "page 5 loaded", "<b>Conclusion.</b> Page 2 survived because it was used. Track three things: pages, bits and the hand."),
        ];
    },
};
    }

    // ── Topic 85: Tips, Heuristics & Common Pitfalls ──
    {
// Topic 85 is a toolkit page: diagrams only, no animation.
    }
});
