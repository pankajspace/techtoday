/* ==========================================================================
   TechToday - Operating Systems Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before os-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const { main, esc, highlight, VIZ, cellsHTML, gridHTML, svgHTML, nodeHTML, edgeHTML, clone,
        boxHTML, capHTML, bandHTML, pathHTML } = api;

/* ---- 1. A system call ---- */

VIZ["syscall"] = {
    title: "read() crossing into the kernel",
    legend: [["lg-act", "executing now"], ["lg-done", "already done"], ["lg-idle", "idle"]],
    build() {
        const W = 680;
        const H = 330;
        const draw = (st) => {
            let s = bandHTML(14, 12, W - 28, 118, "USER MODE - ring 3, no privileged instructions");
            s += bandHTML(14, 182, W - 28, 132, "KERNEL MODE - ring 0, full hardware access");
            s += `<line x1="14" y1="158" x2="${W - 14}" y2="158" class="e-idle" stroke-dasharray="3 7"/>`;
            s += capHTML(W / 2, 152, "the privilege boundary");
            s += pathHTML("M453 106 V138 H32 V240 H50", st.down || "e-idle");
            s += pathHTML("M564 240 H650 V82 H518", st.up || "e-idle");
            s += edgeHTML(190, 82, 224, 82, st.e1 || "e-idle");
            s += edgeHTML(354, 82, 388, 82, st.e2 || "e-idle");
            s += edgeHTML(200, 240, 234, 240, st.e3 || "e-idle");
            s += edgeHTML(390, 240, 424, 240, st.e4 || "e-idle");
            s += boxHTML(50, 58, 140, 48, "your program", st.app || "n-idle");
            s += boxHTML(224, 58, 130, 48, "libc read()", st.libc || "n-idle");
            s += boxHTML(388, 58, 130, 48, "syscall", st.trap || "n-idle", "the trap instruction");
            s += boxHTML(50, 216, 150, 48, "trap handler", st.handler || "n-idle");
            s += boxHTML(234, 216, 156, 48, "sys_read()", st.sys || "n-idle");
            s += boxHTML(424, 216, 140, 48, "disk driver", st.drv || "n-idle");
            return svgHTML(W, H, s);
        };

        return [
            {
                stage: draw({ app: "n-act" }),
                note: "Your program calls <code>read(fd, buf, 4096)</code>. So far this is an ordinary function call — same stack, same privilege level, nothing special has happened.",
            },
            {
                stage: draw({ app: "n-done", libc: "n-act", e1: "e-act" }),
                note: "Control reaches the C library, which is <em>still user code</em>. Its entire job is plumbing: put the call number <code>__NR_read</code> in <code>rax</code> and the three arguments in <code>rdi, rsi, rdx</code>.",
            },
            {
                stage: draw({ app: "n-done", libc: "n-done", trap: "n-act", e1: "e-done", e2: "e-act" }),
                note: "Now the <code>syscall</code> instruction. This is the only way a user program can raise its own privilege — and crucially it does <em>not</em> get to choose where it lands.",
            },
            {
                stage: draw({ app: "n-done", libc: "n-done", trap: "n-done", down: "e-act", handler: "n-act", e1: "e-done", e2: "e-done" }),
                note: "The CPU flips to ring 0, switches to the kernel stack, and jumps to an address the kernel registered at boot. Picking the entry point is the kernel's privilege, not yours — that is the whole security model in one sentence.",
            },
            {
                stage: draw({ app: "n-done", libc: "n-done", trap: "n-done", down: "e-done", handler: "n-done", sys: "n-act", e3: "e-act" }),
                note: "The handler dispatches through the syscall table to <code>sys_read</code>, which then distrusts everything: is <code>fd</code> actually open? Does <code>buf</code> really live inside this process's address space?",
            },
            {
                stage: draw({ app: "n-done", libc: "n-done", trap: "n-done", down: "e-done", handler: "n-done", sys: "n-done", drv: "n-act", e3: "e-done", e4: "e-act" }),
                note: "The request reaches the block layer. A disk needs milliseconds, so the kernel marks your process <strong>blocked</strong> and runs somebody else. This is where the context switch usually happens.",
            },
            {
                stage: draw({ app: "n-idle", libc: "n-done", trap: "n-done", down: "e-done", handler: "n-done", sys: "n-done", drv: "n-done", up: "e-act", e3: "e-done", e4: "e-done" }),
                note: "The disk raises an interrupt when the data lands. The kernel copies it into your buffer and moves the process from <em>waiting</em> back to <em>ready</em>.",
            },
            {
                stage: draw({ app: "n-act", libc: "n-done", trap: "n-done", down: "e-done", handler: "n-done", sys: "n-done", drv: "n-done", up: "e-done", e1: "e-done", e2: "e-done", e3: "e-done", e4: "e-done" }),
                note: "<code>sysret</code> drops back to ring 3 at the instruction right after <code>syscall</code>, and <code>read()</code> returns a byte count. From the program's point of view nothing unusual occurred.",
            },
            {
                stage: draw({ app: "n-done", libc: "n-done", trap: "n-done", handler: "n-done", sys: "n-done", drv: "n-done", down: "e-done", up: "e-done", e1: "e-done", e2: "e-done", e3: "e-done", e4: "e-done" }),
                note: "Even when the data was already in the page cache, the boundary crossing alone costs roughly <code>0.1-1 µs</code>. That is why high-throughput software batches: <code>readv</code>, <code>sendmmsg</code>, <code>io_uring</code> — one crossing, many operations.",
            },
        ];
    },
};

/* ---- 2. Process state machine ---- */

VIZ["process-states"] = {
    title: "The five states of a process",
    legend: [["lg-act", "current state"], ["lg-done", "already visited"], ["lg-idle", "not yet reached"]],
    build() {
        const W = 680;
        const H = 300;
        const draw = (st, caption) => {
            let s = pathHTML("M152 108 H182 V78 H208", st.eNewReady || "e-idle");
            s += pathHTML("M330 74 Q374 34 418 74", st.eDispatch || "e-idle");
            s += pathHTML("M418 96 Q374 136 330 96", st.ePreempt || "e-idle");
            s += pathHTML("M480 110 V178 H372", st.eBlock || "e-idle");
            s += pathHTML("M300 202 H252 V110", st.eWake || "e-idle");
            s += pathHTML("M542 86 H600 V186", st.eExit || "e-idle");
            s += capHTML(374, 30, "dispatch");
            s += capHTML(374, 128, "preempt (timer)");
            s += capHTML(430, 172, "blocks on I/O");
            s += capHTML(232, 152, "wakes up", "end");
            s += capHTML(614, 130, "exit()", "start");
            s += boxHTML(40, 84, 112, 48, "new", st.sNew || "n-idle", "PCB created");
            s += boxHTML(208, 62, 122, 48, "ready", st.sReady || "n-idle", "has everything but a CPU");
            s += boxHTML(418, 62, 124, 48, "running", st.sRun || "n-idle", "owns a core right now");
            s += boxHTML(300, 178, 148, 48, "waiting", st.sWait || "n-idle", "blocked on an event");
            s += boxHTML(548, 186, 108, 48, "terminated", st.sTerm || "n-idle", "zombie until reaped");
            return svgHTML(W, H, s + capHTML(W / 2, H - 8, caption || ""));
        };
        const done = {};
        const at = (key, extra = {}) => {
            const st = { ...done, ...extra, [key]: "n-act" };
            done[key] = "n-done";
            return st;
        };

        return [
            {
                stage: draw(at("sNew"), "fork() has returned"),
                note: "<strong>New.</strong> The process exists — it has a PID, an address space and a PCB — but the scheduler has not considered it yet.",
            },
            {
                stage: draw(at("sReady", { eNewReady: "e-act" }), "admitted to the run queue"),
                note: "<strong>Ready.</strong> It has everything it needs except one thing: a CPU. On a busy server most processes spend most of their life here.",
            },
            {
                stage: draw(at("sRun", { eDispatch: "e-act" }), "the scheduler dispatched it"),
                note: "<strong>Running.</strong> On a 4-core machine exactly four processes are in this state at any instant. Everything else that <em>could</em> run is queued behind them.",
            },
            {
                stage: draw({ ...done, sReady: "n-act", ePreempt: "e-act" }, "time slice expired"),
                note: "A timer interrupt fires at the end of the slice and the kernel puts it back on the ready queue. It did nothing wrong — its turn simply ended. This is what <em>preemptive</em> means.",
            },
            {
                stage: draw({ ...done, sRun: "n-act", eDispatch: "e-act" }, "dispatched again"),
                note: "Dispatched again a few milliseconds later. Each round trip through ready→running→ready is one context switch.",
            },
            {
                stage: draw(at("sWait", { eBlock: "e-act" }), "read() found no data"),
                note: "<strong>Waiting.</strong> It asked for socket data that has not arrived. A waiting process burns no CPU at all and the scheduler skips it entirely — this is why 10,000 idle connections cost almost nothing.",
            },
            {
                stage: draw({ ...done, sReady: "n-act", eWake: "e-act" }, "the packet arrived"),
                note: "The NIC interrupt handler wakes it. Notice it goes back to <strong>ready</strong>, not straight to running: waking up does not let you jump the queue.",
            },
            {
                stage: draw({ ...done, sRun: "n-act", eDispatch: "e-act" }, "running again"),
                note: "Back on a core, resuming at the exact instruction after <code>read()</code>. It has no idea that four other processes ran in between.",
            },
            {
                stage: draw(at("sTerm", { eExit: "e-act" }), "exit status waiting to be collected"),
                note: "<strong>Terminated.</strong> Memory and file descriptors are released immediately, but the PCB survives as a <em>zombie</em> until the parent calls <code>wait()</code>. A parent that never reaps leaks PIDs.",
            },
            {
                stage: draw(done, "only two edges are the scheduler's decision"),
                note: "The whole diagram in one line: only <em>dispatch</em> and <em>preempt</em> are the scheduler's choice. Every other arrow is forced by the program itself or by hardware.",
            },
        ];
    },
};

/* ---- 3. Context switch ---- */

VIZ["context-switch"] = {
    title: "What a context switch actually copies",
    legend: [["lg-act", "being written"], ["lg-done", "saved / restored"], ["lg-idle", "untouched"]],
    build() {
        const W = 680;
        const H = 320;
        const regRow = (x, y, name, value, state) =>
            `<text x="${x}" y="${y}" class="n-sub" style="text-anchor:start">${esc(name)}</text>` +
            `<text x="${x + 54}" y="${y}" class="n-sub" style="text-anchor:start;fill:${state === "act" ? "#e0af68" : "#94a0ad"}">${esc(value)}</text>`;
        const draw = (st) => {
            let s = boxHTML(24, 40, 170, 34, "PCB of process A", st.pcbA || "n-idle");
            s += `<rect x="24" y="82" width="170" height="98" rx="8" class="n-idle" stroke-width="1.5"/>`;
            s += regRow(40, 104, "pc", st.saveA ? "0x4011f0" : "-", st.saveA);
            s += regRow(40, 126, "sp", st.saveA ? "0x7ffd20" : "-", st.saveA);
            s += regRow(40, 148, "regs", st.saveA ? "saved" : "-", st.saveA);
            s += regRow(40, 170, "cr3", st.saveA ? "0x1a000" : "-", st.saveA);

            s += boxHTML(486, 40, 170, 34, "PCB of process B", st.pcbB || "n-idle");
            s += `<rect x="486" y="82" width="170" height="98" rx="8" class="n-idle" stroke-width="1.5"/>`;
            s += regRow(502, 104, "pc", "0x7f2a08", st.loadB);
            s += regRow(502, 126, "sp", "0x7ffc90", st.loadB);
            s += regRow(502, 148, "regs", "stored", st.loadB);
            s += regRow(502, 170, "cr3", "0x2c000", st.loadB);

            s += boxHTML(258, 40, 164, 34, "CPU", st.cpu || "n-idle");
            s += `<rect x="258" y="82" width="164" height="98" rx="8" class="n-idle" stroke-width="1.5"/>`;
            s += regRow(274, 104, "pc", st.regs ? st.regs[0] : "-", "act");
            s += regRow(274, 126, "sp", st.regs ? st.regs[1] : "-", "act");
            s += regRow(274, 148, "regs", st.regs ? st.regs[2] : "-", "act");
            s += regRow(274, 170, "cr3", st.regs ? st.regs[3] : "-", "act");

            s += pathHTML("M258 131 H198", st.arrowSave || "e-idle");
            s += pathHTML("M422 131 H482", st.arrowLoad || "e-idle");
            s += boxHTML(230, 224, 220, 44, st.phase || "process A is running", st.phaseState || "n-act");
            s += capHTML(W / 2, 296, st.cost || "");
            return svgHTML(W, H, s);
        };
        const aRegs = ["0x4011f0", "0x7ffd20", "live", "0x1a000"];
        const bRegs = ["0x7f2a08", "0x7ffc90", "live", "0x2c000"];

        return [
            {
                stage: draw({ cpu: "n-act", regs: aRegs, phase: "A is running" }),
                note: "Process A owns the core. Its entire visible state is the register file — program counter, stack pointer, general registers, and <code>cr3</code>, the pointer to its page tables.",
            },
            {
                stage: draw({ cpu: "n-act", regs: aRegs, phase: "timer interrupt", phaseState: "n-out" }),
                note: "The timer interrupt fires. Hardware alone pushes the program counter and flags, switches to the kernel stack and enters ring 0. Nothing has been scheduled yet.",
            },
            {
                stage: draw({ cpu: "n-act", regs: aRegs, pcbA: "n-act", saveA: "act", arrowSave: "e-act", phase: "saving A's context", phaseState: "n-act" }),
                note: "The kernel copies the rest of A's registers into A's PCB. This is the literal meaning of <em>saving context</em> — a struct copy of a few hundred bytes.",
            },
            {
                stage: draw({ pcbA: "n-done", saveA: "done", regs: ["-", "-", "-", "0x1a000"], phase: "scheduler picks the next task", phaseState: "n-cmp" }),
                note: "Now the scheduler runs. On Linux this is <code>pick_next_task()</code>, which walks the run queue and returns whichever task has fallen furthest behind its fair share.",
            },
            {
                stage: draw({ pcbA: "n-done", saveA: "done", pcbB: "n-act", regs: ["-", "-", "-", "0x2c000"], phase: "switch address space", phaseState: "n-act" }),
                note: "Loading B's <code>cr3</code> switches the whole address space. On older CPUs this flushed the entire TLB; with PCIDs the entries survive but the caches still cool down.",
            },
            {
                stage: draw({ pcbA: "n-done", saveA: "done", pcbB: "n-act", loadB: "act", arrowLoad: "e-act", regs: bRegs, phase: "restoring B's context", phaseState: "n-act" }),
                note: "B's saved registers are copied back into the CPU. The program counter is restored last, and it points at the instruction B was about to execute when it was preempted.",
            },
            {
                stage: draw({ pcbA: "n-done", saveA: "done", pcbB: "n-done", loadB: "done", cpu: "n-done", regs: bRegs, phase: "B is running", phaseState: "n-done" }),
                note: "<code>iret</code> returns to ring 3 and B continues, completely unaware that it was ever stopped. That illusion is the point of the whole mechanism.",
            },
            {
                stage: draw({ pcbA: "n-done", saveA: "done", pcbB: "n-done", loadB: "done", cpu: "n-done", regs: bRegs, phase: "B is running", phaseState: "n-done", cost: "direct cost ~1-3 µs   +   cold caches for far longer" }),
                note: "The register copy is cheap. The expensive part is invisible: B starts with A's data still in L1/L2, so it stalls on cache misses for thousands of cycles. That indirect cost is usually the bigger half.",
            },
        ];
    },
};

/* ---- 4. CPU scheduling ---- */

const SCHED_JOBS = [
    { id: "P1", at: 0, bt: 4, pr: 2 },
    { id: "P2", at: 1, bt: 3, pr: 1 },
    { id: "P3", at: 2, bt: 3, pr: 3 },
    { id: "P4", at: 3, bt: 2, pr: 1 },
];

const simulateSchedule = (mode) => {
    const jobs = SCHED_JOBS.map((j) => ({ ...j, left: j.bt, done: -1 }));
    const byId = Object.fromEntries(jobs.map((j) => [j.id, j]));
    const queue = [];
    const seen = new Set();
    const slices = [];
    let t = 0;
    let guard = 0;
    const admit = () => {
        jobs.forEach((j) => {
            if (j.at <= t && !seen.has(j.id)) {
                seen.add(j.id);
                queue.push(j);
            }
        });
    };
    while (jobs.some((j) => j.left > 0) && guard++ < 100) {
        admit();
        if (!queue.length) {
            slices.push({ id: "--", from: t, to: t + 1, why: "no job has arrived yet, so the CPU idles" });
            t += 1;
            continue;
        }
        let idx = 0;
        let why = `<code>${queue[0].id}</code> has waited longest, so it runs to completion`;
        if (mode === "sjf") {
            idx = queue.reduce((best, j, i) => (j.left < queue[best].left ? i : best), 0);
            why = `of the jobs that have arrived, <code>${queue[idx].id}</code> has the shortest burst (<code>${queue[idx].left}</code>)`;
        } else if (mode === "priority") {
            idx = queue.reduce((best, j, i) => (j.pr < queue[best].pr ? i : best), 0);
            why = `<code>${queue[idx].id}</code> holds the best priority (<code>${queue[idx].pr}</code>) among the arrived jobs`;
        } else if (mode === "rr") {
            why = `<code>${queue[0].id}</code> is at the head of the queue and gets one quantum`;
        }
        const ready = queue.map((j) => j.id);
        const job = queue.splice(idx, 1)[0];
        const run = mode === "rr" ? Math.min(2, job.left) : job.left;
        slices.push({ id: job.id, from: t, to: t + run, why, left: job.left - run, ready });
        job.left -= run;
        t += run;
        admit();
        if (job.left > 0) queue.push(job);
        else job.done = t;
    }
    return { jobs, byId, slices, total: t };
};

VIZ["scheduling"] = {
    title: "Four schedulers, same four jobs",
    legend: [["lg-act", "running now"], ["lg-done", "already executed"], ["lg-idle", "not scheduled yet"]],
    options: [
        { value: "fcfs", label: "First-come first-served" },
        { value: "sjf", label: "Shortest job first" },
        { value: "rr", label: "Round robin (q = 2)" },
        { value: "priority", label: "Priority (lower = better)" },
    ],
    build(option) {
        const mode = option || "fcfs";
        const { jobs, slices, total } = simulateSchedule(mode);
        const arr = new Array(total).fill("");
        slices.forEach((s) => {
            for (let i = s.from; i < s.to; i++) arr[i] = s.id;
        });
        const frames = [];
        const prio = mode === "priority";
        const head = ["job", "at", "need"].concat(prio ? ["prio"] : [], ["end", "wait", "turn"]);
        const endCol = head.length - 3;
        const stack = (...parts) => `<div style="display:flex;flex-direction:column;gap:18px;min-width:min-content">${parts.join("")}</div>`;

        /* Job table. t = time reached, show = 0 nothing, 1 the wait column, 2 wait and turnaround, hot = id of the job on the CPU */
        const table = (t, show, hot) => {
            const rows = [head].concat(
                jobs.map((j) =>
                    [j.id, j.at, j.bt].concat(prio ? [j.pr] : [], [j.done <= t ? j.done : "", show >= 1 ? j.done - j.at - j.bt : "", show >= 2 ? j.done - j.at : ""])
                )
            );
            const marks = {};
            head.forEach((_, c) => (marks[`0,${c}`] = "is-head"));
            jobs.forEach((j, r) => {
                marks[`${r + 1},0`] = j.id === hot ? "is-act" : j.done <= t ? "is-done" : "is-head";
                if (show) marks[`${r + 1},${endCol + show}`] = "is-cmp";
            });
            return gridHTML(rows, marks);
        };
        /* Time line. Cells before `from` are done, from..upto are running now, the rest are still unknown */
        const timeline = (from, upto) => {
            const marks = {};
            arr.forEach((_, i) => (marks[i] = i >= upto ? "is-ghost" : i >= from ? "is-active" : "is-done"));
            return cellsHTML(arr.map((v, i) => (i < upto ? v : "?")), marks, upto > from ? { [from]: `t=${from}` } : {});
        };

        const rule = {
            fcfs: "run the jobs in arrival order, each one to completion",
            sjf: "among the jobs that have arrived, run the one with the shortest burst, to completion",
            rr: "run the job at the head of the queue for at most <code>2</code> units, then send it to the back",
            priority: "among the jobs that have arrived, run the one with the best (lowest) priority number, to completion",
        }[mode];

        frames.push({
            stage: stack(table(-1, 0), timeline(0, 0)),
            note: `Four jobs, one CPU, <code>${total}</code> time units of work. The table says when each job arrives (<code>at</code>) and how long it needs${prio ? ", plus its priority" : ""}. The row of cells is <em>time</em>, not jobs: cell <code>3</code> is the fourth time unit. The rule here: ${rule}.`,
        });

        slices.forEach((slice, n) => {
            const rest = slice.left > 0 ? ` It still has <code>${slice.left}</code> unit${slice.left === 1 ? "" : "s"} left, so it goes to the back of the queue.` : " It finishes here.";
            const late = n === 0 ? " <code>P2</code>, <code>P3</code> and <code>P4</code> have not arrived yet, so there is nothing to choose between." : "";
            frames.push({
                stage: stack(table(slice.to, 0, slice.id), timeline(slice.from, slice.to)),
                note: `At <code>t=${slice.from}</code> the ready queue holds <code>${slice.ready.join(", ")}</code>.${late} Decision ${n + 1}: ${slice.why}. It holds the CPU from <code>${slice.from}</code> to <code>${slice.to}</code>.${rest}`,
            });
        });

        const stats = (m) => {
            const run = m === mode ? { jobs, slices } : simulateSchedule(m);
            const first = run.jobs.map((j) => run.slices.find((s) => s.id === j.id).from - j.at);
            const avg = (list) => (list.reduce((a, b) => a + b, 0) / list.length).toFixed(2);
            return {
                wait: avg(run.jobs.map((j) => j.done - j.at - j.bt)),
                turn: avg(run.jobs.map((j) => j.done - j.at)),
                first: avg(first),
                lastStart: Math.max(...run.jobs.map((j) => run.slices.find((s) => s.id === j.id).from)),
            };
        };
        const all = { fcfs: stats("fcfs"), sjf: stats("sjf"), rr: stats("rr"), priority: stats("priority") };
        const mine = all[mode];

        frames.push({
            stage: stack(table(total, 1), timeline(total, total)),
            note: `All four jobs are done. <strong>Waiting time</strong> is the time a job sat ready but not running: <code>end − at − need</code>. ${jobs
                .map((j) => `${j.id}: <code>${j.done} − ${j.at} − ${j.bt} = ${j.done - j.at - j.bt}</code>`)
                .join(", ")}. Average <code>${mine.wait}</code>.`,
        });
        frames.push({
            stage: stack(table(total, 2), timeline(total, total)),
            note: `<strong>Turnaround</strong> is what the user feels, from arrival to finish: <code>end − at</code>. ${jobs
                .map((j) => `${j.id}: <code>${j.done} − ${j.at} = ${j.done - j.at}</code>`)
                .join(", ")}. Average <code>${mine.turn}</code>.`,
        });

        const names = [["fcfs", "FCFS"], ["sjf", "SJF"], ["rr", "RR"], ["priority", "Prio"]];
        const cmpMarks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };
        names.forEach(([m], r) => {
            cmpMarks[`${r + 1},0`] = "is-head";
            if (m === mode) cmpMarks[`${r + 1},0`] = cmpMarks[`${r + 1},1`] = cmpMarks[`${r + 1},2`] = "is-act";
        });
        const contrast = {
            fcfs: `FCFS lands in the middle only because the first job is short. If <code>P1</code> needed <code>40</code> units instead of <code>4</code>, the other three would each wait <code>36</code> longer.`,
            sjf: `SJF has the lowest average wait, because the 2-unit <code>P4</code> jumps ahead of <code>P2</code> and <code>P3</code>.`,
            rr: `Round robin has the worst averages, because every job is paused and finishes late. What it buys: every job has started by <code>t=${mine.lastStart}</code> (under FCFS the last one starts at <code>t=${all.fcfs.lastStart}</code>), and the average wait for a <em>first</em> turn is <code>${mine.first}</code> instead of <code>${all.fcfs.first}</code>.`,
            priority: `Priority looks close to FCFS on average, but look at who paid: <code>P3</code> (priority <code>3</code>) waited <code>7</code>, the longest of all.`,
        }[mode];
        frames.push({
            stage: gridHTML([["", "wait", "turn"]].concat(names.map(([m, label]) => [label, all[m].wait, all[m].turn])), cmpMarks),
            note: `Now the contrast: the same four jobs under each picker. Average wait is <code>${all.fcfs.wait}</code> for FCFS, <code>${all.sjf.wait}</code> for SJF, <code>${all.rr.wait}</code> for round robin and <code>${all.priority.wait}</code> for priority. ${contrast}`,
        });

        const verdict = {
            fcfs: "FCFS is simple and starvation-free, but one long job at the front delays everybody behind it: the <em>convoy effect</em>.",
            sjf: "SJF gives the best average waiting time of any non-preemptive scheduler, but it needs to know burst lengths in advance, and a steady stream of short jobs can starve a long one forever.",
            rr: "With round robin nobody waits more than <code>(n-1) × q</code> before their next slice, which is what makes a machine feel responsive. The price is more context switches and a worse average turnaround.",
            priority: "Priority scheduling is responsive for the work you care about, but a steady stream of high-priority work starves the low-priority jobs. Real systems fix this with <em>ageing</em>: raise a job's priority the longer it waits.",
        }[mode];
        frames.push({
            stage: stack(table(total, 2), timeline(total, total)),
            note: `<b>Conclusion.</b> ${verdict}`,
        });
        return frames;
    },
};

/* ---- 5. Address translation ---- */

VIZ["page-translation"] = {
    title: "Turning a virtual address into a physical one",
    legend: [["lg-act", "current step"], ["lg-done", "resolved"], ["lg-idle", "not touched"]],
    build() {
        const W = 680;
        const H = 330;
        const PTE = [
            { frame: "0x011", valid: 1 },
            { frame: "0x2f4", valid: 1 },
            { frame: "-----", valid: 0 },
            { frame: "0x009", valid: 1 },
            { frame: "0x0c2", valid: 1 },
            { frame: "-----", valid: 0 },
        ];
        const draw = (st) => {
            let s = capHTML(200, 30, "virtual address  0x00003ABC  (4 KB pages -> 12-bit offset)");
            s += boxHTML(60, 44, 150, 44, "0x00003", st.vpn || "n-idle", "page number");
            s += boxHTML(216, 44, 118, 44, "0xABC", st.off || "n-idle", "offset");

            s += boxHTML(60, 128, 274, 40, st.tlbText || "TLB", st.tlb || "n-idle");

            s += capHTML(510, 30, "page table of this process (cr3 = 0x1a000)");
            PTE.forEach((e, i) => {
                const y = 40 + i * 34;
                const state = st.row === i ? st.rowState || "n-act" : "n-idle";
                const dark = state !== "n-idle" ? " n-label-dark" : "";
                s += `<rect x="400" y="${y}" width="234" height="28" rx="5" class="${state}" stroke-width="1.5"/>`;
                s += `<text x="414" y="${y + 14}" class="n-label${dark}" style="text-anchor:start;font-size:12px">[${i}]  frame ${e.frame}   valid=${e.valid}</text>`;
            });

            s += pathHTML("M334 66 H370 V54 H396", st.toTable || "e-idle");
            s += pathHTML("M400 250 H360 V268 H334", st.toPhys || "e-idle");
            s += capHTML(200, 226, "physical address");
            s += boxHTML(60, 240, 150, 44, st.frameText || "?", st.pframe || "n-idle", "frame number");
            s += boxHTML(216, 240, 118, 44, st.offText || "?", st.poff || "n-idle", "same offset");
            s += capHTML(W / 2, 320, st.caption || "");
            return svgHTML(W, H, s);
        };

        return [
            {
                stage: draw({ vpn: "n-act", off: "n-act", caption: "the program only ever sees this number" }),
                note: "Your code dereferences a pointer holding <code>0x00003ABC</code>. This address is a <em>fiction</em> — no DRAM chip has a cell with that number. Every process gets its own private numbering.",
            },
            {
                stage: draw({ vpn: "n-act", off: "n-done", caption: "split by hardware, for free" }),
                note: "Because pages are <code>4096 = 2^12</code> bytes, the split is free: the bottom 12 bits are the <strong>offset</strong> within the page, everything above is the <strong>virtual page number</strong>. <code>0x00003ABC >> 12 = 3</code>.",
            },
            {
                stage: draw({ vpn: "n-done", off: "n-done", tlb: "n-out", tlbText: "TLB lookup - MISS", caption: "the fast path did not fire" }),
                note: "First the MMU checks the <strong>TLB</strong>, a ~1500-entry cache of recent translations. A hit costs about one cycle. This time it misses, so we have to do it the slow way.",
            },
            {
                stage: draw({ vpn: "n-done", off: "n-done", tlb: "n-out", tlbText: "TLB lookup - MISS", toTable: "e-act", row: 3, rowState: "n-act", caption: "index the table with the page number" }),
                note: "The MMU walks the page table whose base sits in <code>cr3</code> and indexes entry <code>[3]</code>. On real x86-64 this is four levels deep, so a miss costs <em>four</em> memory accesses, not one.",
            },
            {
                stage: draw({ vpn: "n-done", off: "n-done", tlb: "n-out", tlbText: "TLB lookup - MISS", toTable: "e-done", row: 3, rowState: "n-done", caption: "valid=1, so the page is resident" }),
                note: "Entry 3 says frame <code>0x009</code>, <code>valid=1</code>. If that bit had been <code>0</code> — as it is for entries 2 and 5 — the hardware would raise a <strong>page fault</strong> and hand control to the kernel instead.",
            },
            {
                stage: draw({ vpn: "n-done", off: "n-done", tlb: "n-out", tlbText: "TLB lookup - MISS", toTable: "e-done", row: 3, rowState: "n-done", toPhys: "e-act", pframe: "n-act", frameText: "0x009", poff: "n-done", offText: "0xABC", caption: "0x009 << 12 | 0xABC = 0x00009ABC" }),
                note: "The physical address is just the frame number with the <em>untouched</em> offset glued back on. The offset never gets translated — that is precisely why page sizes are powers of two.",
            },
            {
                stage: draw({ vpn: "n-done", off: "n-done", tlb: "n-done", tlbText: "TLB: vpn 0x00003 -> frame 0x009", toTable: "e-done", row: 3, rowState: "n-done", toPhys: "e-done", pframe: "n-done", frameText: "0x009", poff: "n-done", offText: "0xABC", caption: "next access to this page costs one cycle" }),
                note: "The translation is cached in the TLB. The next 4095 bytes of this page — and every later visit — skip the walk entirely. Sequential access is fast partly for this reason.",
            },
            {
                stage: draw({ vpn: "n-done", off: "n-done", tlb: "n-done", tlbText: "TLB: vpn 0x00003 -> frame 0x009", row: 2, rowState: "n-out", toTable: "e-done", toPhys: "e-done", pframe: "n-done", frameText: "0x009", poff: "n-done", offText: "0xABC", caption: "what a page fault looks like" }),
                note: "Contrast entry <code>[2]</code>: <code>valid=0</code>. Touching that page traps into the kernel, which decides whether to load it from disk, allocate a zero page, or kill you with <code>SIGSEGV</code>. Same mechanism, three very different outcomes.",
            },
        ];
    },
};

/* ---- 6. Page replacement ---- */

const PR_REFS = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3];

VIZ["page-replacement"] = {
    title: "Which page do we throw out?",
    legend: [["lg-done", "hit"], ["lg-act", "page loaded"], ["lg-cmp", "reference"]],
    options: [
        { value: "fifo", label: "FIFO" },
        { value: "lru", label: "LRU" },
        { value: "optimal", label: "Optimal (Belady)" },
    ],
    build(option) {
        const policy = option || "lru";
        const slots = [null, null, null];
        const loadedAt = [-1, -1, -1];
        const usedAt = [-1, -1, -1];
        const snaps = [];
        const log = [];

        PR_REFS.forEach((page, t) => {
            const found = slots.indexOf(page);
            if (found >= 0) {
                usedAt[found] = t;
                log.push({ page, hit: true, slot: found, victim: null });
            } else {
                let slot = slots.indexOf(null);
                let victim = null;
                if (slot < 0) {
                    if (policy === "fifo") {
                        slot = loadedAt.indexOf(Math.min(...loadedAt));
                    } else if (policy === "lru") {
                        slot = usedAt.indexOf(Math.min(...usedAt));
                    } else {
                        let farthest = -1;
                        slot = 0;
                        slots.forEach((resident, i) => {
                            let next = PR_REFS.indexOf(resident, t + 1);
                            if (next === -1) next = Infinity;
                            if (next > farthest) {
                                farthest = next;
                                slot = i;
                            }
                        });
                    }
                    victim = slots[slot];
                }
                slots[slot] = page;
                loadedAt[slot] = t;
                usedAt[slot] = t;
                log.push({ page, hit: false, slot, victim });
            }
            snaps.push(slots.slice());
        });

        const render = (upto, mark) => {
            const rows = [["ref"].concat(PR_REFS.map(String))];
            for (let i = 0; i < 3; i++) {
                rows.push(
                    [`f${i}`].concat(
                        PR_REFS.map((_, c) => (c <= upto && snaps[c][i] !== null ? String(snaps[c][i]) : ""))
                    )
                );
            }
            const marks = {};
            PR_REFS.forEach((_, c) => (marks[`0,${c + 1}`] = "is-head"));
            marks["0,0"] = "is-head";
            for (let r = 1; r <= 3; r++) marks[`${r},0`] = "is-head";
            if (upto >= 0) marks[`0,${upto + 1}`] = "is-cmp";
            if (mark) marks[`${mark.slot + 1},${upto + 1}`] = mark.hit ? "is-done" : "is-act";
            return gridHTML(rows, marks);
        };

        const label = { fifo: "FIFO", lru: "LRU", optimal: "Optimal" }[policy];
        const frames = [
            {
                stage: render(-1, null),
                note: `Three page frames, twelve page references, policy <strong>${label}</strong>. Every column is one memory access; the three rows below are the physical frames. Empty means "nothing loaded yet".`,
            },
        ];

        let faults = 0;
        log.forEach((entry, t) => {
            if (!entry.hit) faults++;
            let why;
            if (entry.hit) {
                why = `Page <code>${entry.page}</code> is already in frame <code>f${entry.slot}</code> — a <strong>hit</strong>, costing one memory access and nothing else.`;
            } else if (entry.victim === null) {
                why = `Page <code>${entry.page}</code> is not resident, but frame <code>f${entry.slot}</code> is empty — a <strong>compulsory miss</strong>. Every page costs one of these exactly once.`;
            } else if (policy === "fifo") {
                why = `Miss on page <code>${entry.page}</code>, and all frames are full. FIFO evicts <code>${entry.victim}</code> purely because it arrived first — it does not care that it may be about to be used again.`;
            } else if (policy === "lru") {
                why = `Miss on page <code>${entry.page}</code>. LRU evicts <code>${entry.victim}</code>, the page untouched for the longest time, betting that the recent past predicts the near future.`;
            } else {
                why = `Miss on page <code>${entry.page}</code>. Optimal evicts <code>${entry.victim}</code> because it looks <em>forward</em> and sees that page is needed furthest away — or never again.`;
            }
            frames.push({
                stage: render(t, entry),
                note: `<code>t=${t}</code>, reference <code>${entry.page}</code>. ${why} Faults so far: <code>${faults}</code>.`,
            });
        });

        const verdict = {
            fifo: "FIFO is trivial to implement and genuinely bad: it can even fault <em>more</em> when you add frames, which is Belady's anomaly. Nothing in production uses plain FIFO.",
            lru: "LRU is what real systems approximate. Exact LRU needs a timestamp on every access, so Linux instead keeps two lists and a per-page reference bit — a cheap 'second chance' that behaves almost as well.",
            optimal: "Optimal needs to see the future, so it cannot be implemented. It exists as the lower bound you measure real policies against — LRU within 10-15% of this number is a good result.",
        }[policy];

        frames.push({
            stage: render(PR_REFS.length - 1, null),
            note: `Final tally: <code>${faults}</code> page faults out of <code>${PR_REFS.length}</code> references. ${verdict}`,
        });
        return frames;
    },
};

/* ---- 7. External fragmentation ---- */

VIZ["fragmentation"] = {
    title: "Why contiguous allocation fails",
    legend: [["lg-done", "allocated"], ["lg-act", "just changed"], ["lg-out", "request refused"], ["lg-idle", "free"]],
    build() {
        const N = 16;
        const mem = new Array(N).fill(".");
        const frames = [];
        const snap = (note, act = [], bad = false) => {
            const marks = {};
            const tags = {};
            for (let i = 0; i < N; i++) {
                if (mem[i] === ".") marks[i] = "is-ghost";
                else marks[i] = act.includes(i) ? (bad ? "is-out" : "is-active") : "is-done";
                if (act.includes(i) && mem[i] === ".") marks[i] = bad ? "is-out" : "is-window";
            }
            frames.push({ stage: cellsHTML(clone(mem), marks, tags), note });
        };
        const place = (name, from, len) => {
            const at = [];
            for (let i = from; i < from + len; i++) {
                mem[i] = name;
                at.push(i);
            }
            return at;
        };
        const release = (name) => {
            const at = [];
            mem.forEach((v, i) => {
                if (v === name) {
                    mem[i] = ".";
                    at.push(i);
                }
            });
            return at;
        };

        snap("16 blocks of free physical memory and a rule we are about to regret: <strong>every allocation must be contiguous</strong>.");
        snap("Process <code>A</code> asks for 3 blocks and gets 0-2.", place("A", 0, 3));
        snap("<code>B</code> asks for 4 and gets 3-6. Allocation is trivial while memory is still one big run.", place("B", 3, 4));
        snap("<code>C</code> takes 7-9.", place("C", 7, 3));
        snap("<code>D</code> takes 10-13.", place("D", 10, 4));
        snap("<code>E</code> takes the last 2. Memory is now completely full and perfectly packed.", place("E", 14, 2));
        snap("<code>B</code> exits and its 4 blocks return to the free pool.", release("B"));
        snap("<code>D</code> exits too. There are now <code>8</code> free blocks — half of memory.", release("D"));
        snap("<code>F</code> requests <code>6</code> blocks. There is plenty of free memory, but the largest contiguous run is only <code>4</code>, so the allocation <strong>fails</strong>. This is <strong>external fragmentation</strong>: the memory exists, in the wrong shape.", [3, 4, 5, 6, 10, 11, 12, 13], true);
        release("C");
        release("E");
        place("C", 0, 3);
        place("E", 3, 2);
        snap("One fix is <strong>compaction</strong>: stop everybody, slide the live blocks down, rebuild one big hole. It works and it is brutally expensive — you copy live memory and freeze every process while you do it.", [0, 1, 2, 3, 4]);
        snap("Now <code>F</code> fits at 5-10.", place("F", 5, 6));
        snap("The real fix is not to compact but to <strong>drop the contiguity requirement altogether</strong>. Split memory into fixed-size pages, let a process's pages sit anywhere, and let the page table hide the scattering. External fragmentation disappears by construction — which is the single best argument for paging.");
        return frames;
    },
};

/* ---- 8. Copy-on-write fork ---- */

VIZ["copy-on-write"] = {
    title: "fork() without copying memory",
    legend: [["lg-act", "changing now"], ["lg-done", "settled"], ["lg-out", "faulting"]],
    build() {
        const W = 680;
        const H = 300;
        const draw = (st) => {
            let s = capHTML(96, 26, "parent page table");
            let out = "";
            for (let i = 0; i < 3; i++) {
                const y = 44 + i * 56;
                const state = (st.parent || {})[i] || "n-idle";
                const dark = state !== "n-idle" ? " n-label-dark" : "";
                out += `<rect x="24" y="${y}" width="150" height="40" rx="6" class="${state}" stroke-width="1.5"/>`;
                out += `<text x="36" y="${y + 20}" class="n-label${dark}" style="text-anchor:start;font-size:12px">page ${i}  ${(st.pflag || {})[i] || "rw"}</text>`;
            }
            s += out;
            s += capHTML(584, 26, "child page table");
            if (st.childExists) {
                for (let i = 0; i < 3; i++) {
                    const y = 44 + i * 56;
                    const state = (st.child || {})[i] || "n-idle";
                    const dark = state !== "n-idle" ? " n-label-dark" : "";
                    s += `<rect x="506" y="${y}" width="150" height="40" rx="6" class="${state}" stroke-width="1.5"/>`;
                    s += `<text x="518" y="${y + 20}" class="n-label${dark}" style="text-anchor:start;font-size:12px">page ${i}  ${(st.cflag || {})[i] || "rw"}</text>`;
                }
            } else {
                s += capHTML(584, 130, "(no child yet)");
            }
            s += capHTML(340, 26, "physical frames");
            for (let i = 0; i < 4; i++) {
                const y = 44 + i * 56;
                if (i === 3 && !st.newFrame) continue;
                const state = (st.frames || {})[i] || "n-idle";
                s += boxHTML(272, y, 136, 40, i === 3 ? "frame 0x77" : `frame 0x1${i}`, state);
            }
            for (let i = 0; i < 3; i++) {
                const y = 64 + i * 56;
                s += pathHTML(`M174 ${y} H272`, (st.pedge || {})[i] || "e-idle");
                if (st.childExists) {
                    const target = st.copied && i === 1 ? 240 : y;
                    s += pathHTML(`M506 ${y} H460 V${target} H408`, (st.cedge || {})[i] || "e-idle");
                }
            }
            s += capHTML(W / 2, 292, st.caption || "");
            return svgHTML(W, H, s);
        };

        return [
            {
                stage: draw({ parent: { 0: "n-done", 1: "n-done", 2: "n-done" }, frames: { 0: "n-done", 1: "n-done", 2: "n-done" }, pedge: { 0: "e-done", 1: "e-done", 2: "e-done" }, caption: "one process, three mapped pages" }),
                note: "A parent process with three pages of memory. Each page-table entry points at a physical frame and is writable.",
            },
            {
                stage: draw({ childExists: true, parent: { 0: "n-done", 1: "n-done", 2: "n-done" }, child: { 0: "n-act", 1: "n-act", 2: "n-act" }, frames: { 0: "n-done", 1: "n-done", 2: "n-done" }, pedge: { 0: "e-done", 1: "e-done", 2: "e-done" }, cedge: { 0: "e-act", 1: "e-act", 2: "e-act" }, caption: "fork() copied the table, not the data" }),
                note: "<code>fork()</code> runs. The kernel copies the <em>page table</em> — tiny next to the data, about 2 MB per GB — and points every child entry at the parent's existing frames. No user data has been copied at all.",
            },
            {
                stage: draw({ childExists: true, parent: { 0: "n-cmp", 1: "n-cmp", 2: "n-cmp" }, child: { 0: "n-cmp", 1: "n-cmp", 2: "n-cmp" }, pflag: { 0: "ro", 1: "ro", 2: "ro" }, cflag: { 0: "ro", 1: "ro", 2: "ro" }, frames: { 0: "n-done", 1: "n-done", 2: "n-done" }, pedge: { 0: "e-done", 1: "e-done", 2: "e-done" }, cedge: { 0: "e-done", 1: "e-done", 2: "e-done" }, caption: "every shared page is marked read-only" }),
                note: "The trick: both tables mark every shared page <strong>read-only</strong>, even the ones that were writable. Reads work normally; a write will now trap.",
            },
            {
                stage: draw({ childExists: true, parent: { 0: "n-cmp", 1: "n-cmp", 2: "n-cmp" }, child: { 0: "n-done", 1: "n-cmp", 2: "n-cmp" }, pflag: { 0: "ro", 1: "ro", 2: "ro" }, cflag: { 0: "ro", 1: "ro", 2: "ro" }, frames: { 0: "n-act", 1: "n-done", 2: "n-done" }, pedge: { 0: "e-done", 1: "e-done", 2: "e-done" }, cedge: { 0: "e-act", 1: "e-done", 2: "e-done" }, caption: "child reads page 0 - nothing happens" }),
                note: "The child reads page 0. It is shared and read-only, which is exactly what a read wants. No fault, no copy, no cost.",
            },
            {
                stage: draw({ childExists: true, parent: { 0: "n-cmp", 1: "n-cmp", 2: "n-cmp" }, child: { 0: "n-done", 1: "n-out", 2: "n-cmp" }, pflag: { 0: "ro", 1: "ro", 2: "ro" }, cflag: { 0: "ro", 1: "ro", 2: "ro" }, frames: { 1: "n-out" }, pedge: { 0: "e-done", 1: "e-done", 2: "e-done" }, cedge: { 1: "e-act" }, caption: "child writes page 1 -> protection fault" }),
                note: "Now the child <em>writes</em> page 1. The read-only bit turns that into a protection fault and the CPU traps into the kernel — which is the whole point of setting the bit.",
            },
            {
                stage: draw({ childExists: true, newFrame: true, copied: true, parent: { 0: "n-cmp", 1: "n-cmp", 2: "n-cmp" }, child: { 0: "n-done", 1: "n-act", 2: "n-cmp" }, pflag: { 0: "ro", 1: "rw", 2: "ro" }, cflag: { 0: "ro", 1: "rw", 2: "ro" }, frames: { 1: "n-done", 3: "n-act" }, pedge: { 0: "e-done", 1: "e-done", 2: "e-done" }, cedge: { 1: "e-act" }, caption: "one 4 KB copy, only for the page actually written" }),
                note: "The kernel sees the page is copy-on-write, allocates a fresh frame, copies <strong>4 KB</strong>, repoints the child's entry, restores write permission and re-runs the faulting instruction.",
            },
            {
                stage: draw({ childExists: true, newFrame: true, copied: true, parent: { 0: "n-cmp", 1: "n-done", 2: "n-cmp" }, child: { 0: "n-done", 1: "n-done", 2: "n-cmp" }, pflag: { 0: "ro", 1: "rw", 2: "ro" }, cflag: { 0: "ro", 1: "rw", 2: "ro" }, frames: { 1: "n-done", 3: "n-done" }, pedge: { 0: "e-done", 1: "e-done", 2: "e-done" }, cedge: { 1: "e-done" }, caption: "pages 0 and 2 are still shared" }),
                note: "Pages 0 and 2 were never written, so they are still one physical copy serving two processes. Only the page that was actually modified got duplicated.",
            },
            {
                stage: draw({ childExists: true, newFrame: true, copied: true, parent: { 0: "n-done", 1: "n-done", 2: "n-done" }, child: { 0: "n-done", 1: "n-done", 2: "n-done" }, frames: { 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-done" }, pedge: { 0: "e-done", 1: "e-done", 2: "e-done" }, cedge: { 0: "e-done", 1: "e-done", 2: "e-done" }, caption: "forking a 4 GB process costs kilobytes" }),
                note: "This is why <code>fork()</code> on a 4 GB Redis is fast and why the usual <code>fork()</code>-then-<code>exec()</code> pair is not wasteful: <code>exec()</code> throws the address space away before most pages are ever touched.",
            },
        ];
    },
};

/* ---- 9. The memory hierarchy ---- */

VIZ["memory-hierarchy"] = {
    title: "Latency, drawn to scale",
    legend: [["lg-act", "current level"], ["lg-done", "already shown"], ["lg-idle", "not yet"]],
    build() {
        const LEVELS = [
            ["CPU register", 0.3, "0.3 seconds", "the value is already in your hand"],
            ["L1 cache", 1, "1 second", "the note is on your desk"],
            ["L2 cache", 4, "4 seconds", "the folder is in your drawer"],
            ["L3 cache", 20, "20 seconds", "walk to the shelf across the room"],
            ["Main memory (DRAM)", 100, "1.5 minutes", "walk to the filing room down the corridor"],
            ["NVMe SSD", 100000, "1 day", "order the file and wait until tomorrow"],
            ["Spinning disk seek", 10000000, "4 months", "request it from the national archive"],
            ["Cross-region network", 150000000, "5 years", "post a letter and wait for a reply by sea"],
        ];
        const W = 680;
        const H = 40 + LEVELS.length * 34;
        const draw = (upto) => {
            let s = "";
            LEVELS.forEach(([name, ns], i) => {
                const y = 24 + i * 34;
                const w = Math.round(24 + 38 * Math.log10(ns / 0.3));
                const state = i > upto ? "n-idle" : i === upto ? "n-act" : "n-done";
                s += `<text x="196" y="${y + 14}" class="n-sub" style="text-anchor:end">${esc(name)}</text>`;
                s += `<rect x="206" y="${y}" width="${w}" height="22" rx="4" class="${state}" stroke-width="1"/>`;
                if (i <= upto) {
                    s += `<text x="${216 + w}" y="${y + 15}" class="n-sub" style="text-anchor:start">${ns < 1000 ? ns + " ns" : ns / 1000000 >= 1 ? ns / 1000000 + " ms" : ns / 1000 + " µs"}</text>`;
                }
            });
            s += capHTML(W / 2, H - 6, "bar length is logarithmic - a linear chart would be unreadable");
            return svgHTML(W, H, s);
        };

        const frames = LEVELS.map(([name, ns, human, story], i) => ({
            stage: draw(i),
            note: `<strong>${name}</strong> — about <code>${ns < 1000 ? ns + " ns" : ns / 1000000 + " ms"}</code>. If an L1 hit took one second, this would take <strong>${human}</strong>: ${story}.`,
        }));
        frames.push({
            stage: draw(LEVELS.length - 1),
            note: "Nothing in this list is a small difference. Every OS mechanism you will meet — page cache, TLB, readahead, buffered writes, scheduling for cache locality — exists to keep work on the short bars and off the long ones.",
        });
        return frames;
    },
};

/* ---- 10. Threads: what is shared, what is private ---- */

VIZ["threads"] = {
    title: "One address space, three threads",
    legend: [["lg-done", "shared by every thread"], ["lg-act", "private to one thread"], ["lg-out", "the danger zone"]],
    build() {
        const W = 680;
        const H = 300;
        const draw = (st) => {
            let s = bandHTML(20, 16, 640, 268, "one process - one address space - one page table");
            s += boxHTML(48, 56, 250, 44, "code (text)", st.code || "n-idle", "the instructions - read-only, shared");
            s += boxHTML(48, 128, 250, 44, "globals / static data", st.data || "n-idle", "shared, and therefore dangerous");
            s += boxHTML(48, 200, 250, 44, "heap (malloc)", st.heap || "n-idle", "shared - one free list for all threads");
            s += boxHTML(360, 56, 128, 44, "thread 1 stack", (st.stacks || {})[0] || "n-idle");
            s += boxHTML(360, 128, 128, 44, "thread 2 stack", (st.stacks || {})[1] || "n-idle");
            s += boxHTML(360, 200, 128, 44, "thread 3 stack", (st.stacks || {})[2] || "n-idle");
            s += boxHTML(510, 56, 128, 44, "registers + pc", (st.regs || {})[0] || "n-idle");
            s += boxHTML(510, 128, 128, 44, "registers + pc", (st.regs || {})[1] || "n-idle");
            s += boxHTML(510, 200, 128, 44, "registers + pc", (st.regs || {})[2] || "n-idle");
            return svgHTML(W, H, s);
        };
        const all = { 0: "n-act", 1: "n-act", 2: "n-act" };

        return [
            {
                stage: draw({}),
                note: "A process is two things bundled together: a <strong>resource container</strong> (address space, file descriptors, permissions) and a <strong>schedulable thread of execution</strong>. Threads split those apart.",
            },
            {
                stage: draw({ code: "n-done" }),
                note: "The <strong>code</strong> is shared. All three threads execute the same binary, and often the same function at the same time.",
            },
            {
                stage: draw({ code: "n-done", data: "n-done", heap: "n-done" }),
                note: "Globals and the heap are shared too. A pointer that thread 1 obtains from <code>malloc</code> is a perfectly valid pointer inside thread 2 — which is exactly why threads are fast to communicate and easy to break.",
            },
            {
                stage: draw({ code: "n-done", data: "n-done", heap: "n-done", stacks: all }),
                note: "Each thread gets its <strong>own stack</strong>, because each is in the middle of its own chain of function calls. Local variables are therefore private by default — no synchronisation needed.",
            },
            {
                stage: draw({ code: "n-done", data: "n-done", heap: "n-done", stacks: all, regs: all }),
                note: "And its own <strong>registers and program counter</strong>, saved and restored on every switch. Stack + registers is essentially the whole per-thread cost: a few kilobytes against a few megabytes for a process.",
            },
            {
                stage: draw({ code: "n-done", data: "n-out", heap: "n-out", stacks: all, regs: all }),
                note: "The shared half is the entire subject of concurrency. Two threads writing one global need a lock; two threads writing their own locals never do. When you hunt a data race, this diagram is the map: <em>which side of it does this variable live on?</em>",
            },
            {
                stage: draw({ code: "n-done", data: "n-done", heap: "n-done", stacks: all, regs: all }),
                note: "One more consequence: there is no memory protection <em>between</em> threads. A wild pointer in thread 3 corrupts thread 1's stack and takes the whole process down. Processes give you isolation; threads trade it away for speed.",
            },
        ];
    },
};

/* ---- 11. The race condition, with and without a lock ---- */

VIZ["race-condition"] = {
    title: "counter++ from two threads",
    legend: [["lg-act", "this step"], ["lg-cmp", "shared memory"], ["lg-done", "completed"]],
    options: [
        { value: "racy", label: "No lock" },
        { value: "mutex", label: "With a mutex" },
    ],
    build(option) {
        const mode = option || "racy";
        const script =
            mode === "racy"
                ? {
                    a: ["ld", "+1", "", "", "st", ""],
                    b: ["", "", "ld", "+1", "", "st"],
                    mem: ["0", "0", "0", "0", "1", "1"],
                    notes: [
                        "Thread <b>A</b> loads <code>counter</code> into a register. It reads <code>0</code>. <code>counter++</code> was never one instruction — it is load, add, store.",
                        "A adds 1 <em>in its own register</em>. Memory still holds <code>0</code>; nothing is visible to anyone else yet.",
                        "The scheduler preempts A right here and runs <b>B</b>. B loads <code>counter</code> — and reads the stale <code>0</code>, because A never got to store.",
                        "B adds 1 in its register. Two threads now both believe the answer is <code>1</code>.",
                        "A is rescheduled and stores <code>1</code>. Correct, as far as A knows.",
                        "B stores <code>1</code> on top of it. Two increments happened; the counter went up by one. This is a <strong>lost update</strong>.",
                    ],
                    verdict:
                        "Final value <code>1</code>, expected <code>2</code>. Nothing here was a bug in either thread — each ran a perfectly correct sequence. The bug is the <em>interleaving</em>, which is why races are intermittent and why they hide from you in testing.",
                }
                : {
                    a: ["lock", "ld+1", "st", "unlk", "", ""],
                    b: ["", "wait", "wait", "wait", "lock", "ld+1"],
                    mem: ["0", "0", "1", "1", "1", "2"],
                    notes: [
                        "A acquires the mutex first. The lock is now held; the critical section belongs to A alone.",
                        "B reaches the same <code>lock()</code> call and finds it taken. It does not spin and burn CPU — the kernel moves it to the <em>waiting</em> state.",
                        "A loads, adds and stores under the lock. Nobody can observe the half-finished state.",
                        "B is still asleep. It costs nothing while it waits; the scheduler does not even consider it runnable.",
                        "A unlocks. The kernel wakes B, which acquires the lock and enters the critical section.",
                        "B loads <code>1</code> — the value it should have seen all along — adds 1 and stores <code>2</code>.",
                    ],
                    verdict:
                        "Final value <code>2</code>. The mutex did not make the code faster or smarter; it removed the interleavings that produce wrong answers, by making load-add-store <strong>atomic with respect to other threads</strong>.",
                };

        const render = (upto) => {
            const head = ["", "t1", "t2", "t3", "t4", "t5", "t6"];
            const rowA = ["A"].concat(script.a.map((v, i) => (i <= upto ? v : "")));
            const rowB = ["B"].concat(script.b.map((v, i) => (i <= upto ? v : "")));
            const rowM = ["mem"].concat(script.mem.map((v, i) => (i <= upto ? v : "")));
            const marks = {};
            for (let c = 0; c < head.length; c++) marks[`0,${c}`] = "is-head";
            for (let r = 1; r <= 3; r++) marks[`${r},0`] = "is-head";
            for (let c = 1; c <= upto + 1; c++) marks[`3,${c}`] = "is-cmp";
            if (upto >= 0) {
                if (script.a[upto]) marks[`1,${upto + 1}`] = "is-act";
                if (script.b[upto]) marks[`2,${upto + 1}`] = mode === "mutex" && script.b[upto] === "wait" ? "is-empty" : "is-act";
            }
            return gridHTML([head, rowA, rowB, rowM], marks);
        };

        const frames = [
            {
                stage: render(-1),
                note: `Two threads, one shared <code>counter</code> starting at <code>0</code>, and each thread runs <code>counter++</code> exactly once. The correct answer is <code>2</code>. Columns are time; the bottom row is what memory actually holds.`,
            },
        ];
        script.notes.forEach((note, i) => frames.push({ stage: render(i), note: `<code>t${i + 1}</code> — ${note}` }));
        frames.push({ stage: render(5), note: script.verdict });
        return frames;
    },
};

/* ---- 12. Bounded buffer ---- */

VIZ["producer-consumer"] = {
    title: "Producer and consumer over a bounded buffer",
    legend: [["lg-done", "item waiting"], ["lg-act", "just written"], ["lg-out", "blocked"], ["lg-idle", "empty slot"]],
    build() {
        const N = 5;
        const buf = new Array(N).fill("");
        let head = 0;
        let tail = 0;
        let count = 0;
        const frames = [];
        const snap = (note, act = -1, bad = false) => {
            const marks = {};
            const tags = { [tail % N]: "in", [head % N]: "out" };
            if (tail % N === head % N) tags[head % N] = count === 0 ? "in/out" : "in/out";
            for (let i = 0; i < N; i++) {
                if (i === act) marks[i] = bad ? "is-out" : "is-active";
                else marks[i] = buf[i] === "" ? "is-ghost" : "is-done";
            }
            frames.push({ stage: cellsHTML(buf.map((v) => (v === "" ? "." : v)), marks, tags), note });
        };
        const produce = (item) => {
            const at = tail % N;
            buf[at] = item;
            tail++;
            count++;
            return at;
        };
        const consume = () => {
            const at = head % N;
            const item = buf[at];
            buf[at] = "";
            head++;
            count--;
            return [at, item];
        };

        snap("Five slots shared by a producer thread and a consumer thread. <code>in</code> is where the next item is written, <code>out</code> is where the next item is read.");
        snap("Producer writes <code>a</code>. Before writing it does <code>sem_wait(empty)</code> — 'claim a free slot' — and afterwards <code>sem_post(full)</code> — 'announce an item'.", produce("a"));
        snap("Two more items. The producer is running ahead; the consumer has not been scheduled yet.", produce("b"));
        snap("Still room, so the producer never blocks.", produce("c"));
        {
            const [at, item] = consume();
            snap(`Consumer wakes and takes <code>${item}</code> from slot <code>${at}</code>. It does the mirror image: <code>sem_wait(full)</code>, read, <code>sem_post(empty)</code>.`, at);
        }
        snap("Producer adds <code>d</code>. Note <code>in</code> wraps around the end of the array — the buffer is a ring, so no data ever moves.", produce("d"));
        snap("And <code>e</code>. Four items are queued.", produce("e"));
        snap("<code>f</code> fills the last slot.", produce("f"));
        snap("The producer tries to write <code>g</code>. <code>sem_wait(empty)</code> finds the counter at zero, so the <strong>producer blocks</strong>. This is the whole point: a bounded buffer applies back-pressure instead of consuming all your memory.", tail % N, true);
        {
            const [at, item] = consume();
            snap(`The consumer takes <code>${item}</code> and calls <code>sem_post(empty)</code>, which wakes the sleeping producer.`, at);
        }
        snap("The producer's <code>sem_wait</code> returns and <code>g</code> lands in the freed slot.", produce("g"));
        snap("Two semaphores did all of it: <code>empty</code> counts free slots, <code>full</code> counts items, and a mutex (not drawn) protects the indices when there are several producers. Get the order wrong — mutex before the counting semaphore — and you deadlock.");
        return frames;
    },
};

/* ---- 13. Deadlock ---- */

VIZ["deadlock"] = {
    title: "A resource-allocation graph closing into a cycle",
    legend: [["lg-done", "held"], ["lg-act", "requested"], ["lg-out", "deadlocked"]],
    build() {
        const W = 660;
        const H = 300;
        const draw = (st) => {
            let s = "";
            s += pathHTML("M140 186 V106", (st.eR1P1 || "e-idle"));
            s += pathHTML("M420 186 V106", (st.eR2P2 || "e-idle"));
            s += pathHTML("M172 92 L392 186", (st.eP1R2 || "e-idle"));
            s += pathHTML("M388 92 L168 186", (st.eP2R1 || "e-idle"));
            s += pathHTML("M600 130 V186", (st.eR3P3 || "e-idle"));
            s += capHTML(280, 60, st.tag1 || "", "middle");
            s += nodeHTML(140, 78, "P1", st.p1 || "n-idle", 28);
            s += nodeHTML(420, 78, "P2", st.p2 || "n-idle", 28);
            s += nodeHTML(600, 210, "P3", st.p3 || "n-idle", 28);
            s += boxHTML(96, 186, 88, 44, "R1", st.r1 || "n-idle", "the mutex");
            s += boxHTML(376, 186, 88, 44, "R2", st.r2 || "n-idle", "the file lock");
            s += boxHTML(556, 86, 88, 44, "R3", st.r3 || "n-idle", "free");
            s += capHTML(W / 2, 288, st.caption || "arrow into a process = held    arrow out of a process = wanted");
            return svgHTML(W, H, s);
        };

        return [
            {
                stage: draw({}),
                note: "Two processes and three resources. An arrow <em>from</em> a resource <em>to</em> a process means it is held; an arrow from a process to a resource means it is being requested.",
            },
            {
                stage: draw({ p1: "n-done", r1: "n-done", eR1P1: "e-done" }),
                note: "<code>P1</code> acquires <code>R1</code> — say, a mutex guarding an account balance. Completely normal so far.",
            },
            {
                stage: draw({ p1: "n-done", r1: "n-done", eR1P1: "e-done", p2: "n-done", r2: "n-done", eR2P2: "e-done" }),
                note: "<code>P2</code> acquires <code>R2</code>, a lock on a different account. Still fine — different resources, no interaction.",
            },
            {
                stage: draw({ p1: "n-act", r1: "n-done", eR1P1: "e-done", p2: "n-done", r2: "n-done", eR2P2: "e-done", eP1R2: "e-act" }),
                note: "<code>P1</code> now needs <code>R2</code> as well, to move money between the accounts. <code>R2</code> is taken, so <code>P1</code> blocks — <em>while still holding <code>R1</code></em>. That last clause is the dangerous part.",
            },
            {
                stage: draw({ p1: "n-act", r1: "n-done", eR1P1: "e-done", p2: "n-act", r2: "n-done", eR2P2: "e-done", eP1R2: "e-act", eP2R1: "e-act" }),
                note: "Symmetrically, <code>P2</code> asks for <code>R1</code>. It blocks too. Each holds exactly what the other is waiting for.",
            },
            {
                stage: draw({ p1: "n-out", r1: "n-out", eR1P1: "e-act", p2: "n-out", r2: "n-out", eR2P2: "e-act", eP1R2: "e-act", eP2R1: "e-act", caption: "P1 -> R2 -> P2 -> R1 -> P1  :  a cycle" }),
                note: "The graph now contains a <strong>cycle</strong>, and with one instance per resource a cycle <em>is</em> deadlock. Neither process will ever run again, and neither has crashed — they are simply both waiting forever.",
            },
            {
                stage: draw({ p1: "n-out", r1: "n-out", eR1P1: "e-act", p2: "n-out", r2: "n-out", eR2P2: "e-act", eP1R2: "e-act", eP2R1: "e-act", p3: "n-done", r3: "n-done", eR3P3: "e-done", caption: "P3 holds R3 and wants nothing - no cycle, no problem" }),
                note: "<code>P3</code> also holds a resource, but it is asking for nothing, so it never joins the cycle. Deadlock is a property of the <em>waiting graph</em>, not of how much is locked.",
            },
            {
                stage: draw({ p1: "n-done", r1: "n-done", eR1P1: "e-done", p2: "n-cmp", r2: "n-done", eR2P2: "e-idle", eP2R1: "e-act", p3: "n-done", r3: "n-done", eR3P3: "e-done", caption: "fix: everybody takes R1 before R2" }),
                note: "The practical fix is <strong>lock ordering</strong>. Number every resource and always acquire in increasing order. <code>P2</code> must now take <code>R1</code> first, so it waits <em>before</em> holding anything — and a process that holds nothing cannot be part of a cycle.",
            },
        ];
    },
};

/* ---- 14. Interrupt handling ---- */

VIZ["interrupt"] = {
    title: "A keypress interrupting your program",
    legend: [["lg-act", "active"], ["lg-done", "finished"], ["lg-idle", "idle"]],
    build() {
        const W = 660;
        const H = 300;
        const draw = (st) => {
            let s = boxHTML(30, 60, 130, 48, "keyboard", st.dev || "n-idle", "raises IRQ 1");
            s += boxHTML(210, 60, 150, 48, "interrupt ctrl", st.pic || "n-idle", "APIC");
            s += boxHTML(420, 60, 200, 48, "CPU - running your loop", st.cpu || "n-idle");
            s += boxHTML(420, 180, 200, 48, "interrupt handler", st.isr || "n-idle", "runs in kernel mode");
            s += boxHTML(210, 180, 150, 48, "IDT", st.idt || "n-idle", "vector -> handler");
            s += boxHTML(30, 180, 130, 48, "input queue", st.queue || "n-idle", "byte delivered");
            s += edgeHTML(160, 84, 206, 84, st.e1 || "e-idle");
            s += edgeHTML(360, 84, 416, 84, st.e2 || "e-idle");
            s += pathHTML("M520 108 V180", st.e3 || "e-idle");
            s += pathHTML("M416 204 H364", st.e4 || "e-idle");
            s += pathHTML("M210 204 H164", st.e5 || "e-idle");
            s += capHTML(W / 2, 268, st.caption || "");
            return svgHTML(W, H, s);
        };

        return [
            {
                stage: draw({ cpu: "n-act", caption: "your program is running normally" }),
                note: "Your program is in the middle of a loop. Nothing is polling the keyboard — polling would waste the entire CPU waiting for something that happens a few times a second.",
            },
            {
                stage: draw({ cpu: "n-act", dev: "n-act", e1: "e-act", caption: "the key is pressed" }),
                note: "A key goes down. The controller raises an electrical line: <strong>interrupt request 1</strong>. This is hardware asking for attention, entirely outside the instruction stream.",
            },
            {
                stage: draw({ cpu: "n-act", dev: "n-done", pic: "n-act", e1: "e-done", e2: "e-act", caption: "delivered as vector 33" }),
                note: "The interrupt controller prioritises the request against everything else pending and delivers it to a core as an interrupt <em>vector</em>.",
            },
            {
                stage: draw({ dev: "n-done", pic: "n-done", cpu: "n-cmp", e1: "e-done", e2: "e-done", caption: "current instruction finishes, then the CPU traps" }),
                note: "The CPU finishes the instruction it is on, pushes the program counter and flags, switches to ring 0 and the kernel stack. Your program is frozen mid-loop and does not know it.",
            },
            {
                stage: draw({ dev: "n-done", pic: "n-done", cpu: "n-cmp", idt: "n-act", e3: "e-act", caption: "look up the vector in the interrupt descriptor table" }),
                note: "The vector indexes the <strong>IDT</strong>, a table the kernel filled in at boot. Same idea as the syscall table: the hardware decides <em>when</em>, the kernel decides <em>what runs</em>.",
            },
            {
                stage: draw({ dev: "n-done", pic: "n-done", cpu: "n-cmp", idt: "n-done", isr: "n-act", e3: "e-done", e4: "e-done", caption: "handler runs - keep it short" }),
                note: "The handler runs with interrupts disabled on this core, so it must be brief: read the scan code, drop it in a queue, acknowledge the device. Anything slow is deferred to a softirq or a kernel thread.",
            },
            {
                stage: draw({ dev: "n-done", pic: "n-done", cpu: "n-cmp", idt: "n-done", isr: "n-done", queue: "n-act", e3: "e-done", e4: "e-done", e5: "e-act", caption: "the byte is queued for whoever is reading" }),
                note: "The byte goes into the terminal's input queue. If a process was blocked in <code>read()</code> on that terminal, it is moved from waiting to ready right here.",
            },
            {
                stage: draw({ dev: "n-done", pic: "n-done", cpu: "n-done", idt: "n-done", isr: "n-done", queue: "n-done", e1: "e-done", e2: "e-done", e3: "e-done", e4: "e-done", e5: "e-done", caption: "iret - your loop continues" }),
                note: "<code>iret</code> restores the saved state and your loop resumes at the exact next instruction. Interrupts are what let one CPU serve dozens of devices without ever asking any of them 'are you ready yet?'.",
            },
        ];
    },
};

/* ---- 15. Disk scheduling ---- */

const DISK_REQS = [98, 183, 37, 122, 124, 65, 67, 14];
const DISK_HEAD = 53;

VIZ["disk-scheduling"] = {
    title: "Ordering seeks on a spinning disk",
    legend: [["lg-act", "this seek"], ["lg-done", "already served"], ["lg-idle", "still pending"]],
    options: [
        { value: "fcfs", label: "FCFS" },
        { value: "sstf", label: "Shortest seek time first" },
        { value: "scan", label: "SCAN (elevator)" },
    ],
    build(option) {
        const mode = option || "fcfs";
        let order;
        if (mode === "fcfs") {
            order = DISK_REQS.slice();
        } else if (mode === "sstf") {
            const pend = DISK_REQS.slice();
            let cur = DISK_HEAD;
            order = [];
            while (pend.length) {
                let best = 0;
                pend.forEach((t, i) => {
                    if (Math.abs(t - cur) < Math.abs(pend[best] - cur)) best = i;
                });
                cur = pend.splice(best, 1)[0];
                order.push(cur);
            }
        } else {
            const up = DISK_REQS.filter((t) => t >= DISK_HEAD).sort((a, b) => a - b);
            const down = DISK_REQS.filter((t) => t < DISK_HEAD).sort((a, b) => b - a);
            order = up.concat([199]).concat(down);
        }
        const points = [DISK_HEAD].concat(order);
        const W = 660;
        const rowH = 24;
        const H = 86 + points.length * rowH;
        const px = (t) => 30 + (t / 199) * 600;
        const draw = (upto) => {
            let s = `<line x1="30" y1="36" x2="630" y2="36" class="e-idle"/>`;
            DISK_REQS.forEach((t, i) => {
                const served = order.slice(0, upto).includes(t);
                s += `<circle cx="${px(t)}" cy="36" r="4" class="${served ? "n-done" : "n-idle"}" stroke-width="1.5"/>`;
                s += `<text x="${px(t)}" y="${i % 2 ? 14 : 27}" class="n-sub">${t}</text>`;
            });
            for (let i = 0; i <= upto; i++) {
                const y = 58 + i * rowH;
                const state = i === upto ? "n-act" : "n-done";
                s += `<circle cx="${px(points[i])}" cy="${y}" r="5" class="${state}" stroke-width="1.5"/>`;
                if (i > 0) {
                    s += pathHTML(`M${px(points[i - 1])} ${58 + (i - 1) * rowH} L${px(points[i])} ${y}`, i === upto ? "e-act" : "e-done");
                }
                s += `<text x="${px(points[i]) + 12}" y="${y - 8}" class="n-sub" style="text-anchor:start">${points[i]}</text>`;
            }
            s += capHTML(W / 2, H - 10, "left edge = track 0 (outer)   ·   right edge = track 199 (inner)   ·   each row is one seek");
            return svgHTML(W, H, s);
        };

        const frames = [
            {
                stage: draw(0),
                note: `The head sits at track <code>${DISK_HEAD}</code> with eight requests queued: <code>${DISK_REQS.join(", ")}</code>. On a spinning disk the seek dominates everything — moving the arm costs milliseconds, reading the sector costs microseconds.`,
            },
        ];
        let moved = 0;
        for (let i = 1; i < points.length; i++) {
            const d = Math.abs(points[i] - points[i - 1]);
            moved += d;
            const boundary = points[i] === 199 && mode === "scan";
            frames.push({
                stage: draw(i),
                note: boundary
                    ? `The elevator continues to the end of the disk at track <code>199</code> before reversing — costing <code>${d}</code> tracks with nothing to serve. Total so far <code>${moved}</code>. (LOOK, the variant everyone actually implements, turns around at the last request instead.)`
                    : `Seek from <code>${points[i - 1]}</code> to <code>${points[i]}</code>: <code>${d}</code> tracks. Running total <code>${moved}</code>.`,
            });
        }
        const verdict = {
            fcfs: "FCFS is fair and terrible — the head ping-pongs across the platter because the queue order has nothing to do with geography.",
            sstf: "SSTF cuts the movement dramatically by always taking the nearest request, but it can starve the edges of the disk: a steady stream of nearby requests means a far one waits forever.",
            scan: "SCAN sweeps in one direction like a lift, so nothing starves and movement stays low. This is why the classic Linux elevator, and the deadline scheduler that replaced it, are built on this shape.",
        }[mode];
        frames.push({
            stage: draw(points.length - 1),
            note: `Total head movement: <strong>${moved} tracks</strong>. ${verdict} On an SSD none of this matters — there is no arm — which is why the sensible I/O scheduler for NVMe is usually <code>none</code>.`,
        });
        return frames;
    },
};

/* ---- 16. Inode block lookup ---- */

VIZ["inode"] = {
    title: "Finding byte 1,000,000 of a file",
    legend: [["lg-act", "current hop"], ["lg-done", "followed"], ["lg-idle", "not used"]],
    build() {
        const W = 660;
        const H = 310;
        const draw = (st) => {
            let s = capHTML(96, 26, "inode");
            s += `<rect x="24" y="36" width="156" height="240" rx="8" class="n-idle" stroke-width="1.5"/>`;
            const line = (i, text, state) => {
                const y = 58 + i * 26;
                const on = state && state !== "n-idle";
                return (
                    (on ? `<rect x="30" y="${y - 15}" width="144" height="22" rx="4" class="${state}" stroke-width="1"/>` : "") +
                    `<text x="38" y="${y}" class="n-label${on ? " n-label-dark" : ""}" style="text-anchor:start;font-size:11px">${esc(text)}</text>`
                );
            };
            s += line(0, "mode  0644", st.meta);
            s += line(1, "uid   1000", st.meta);
            s += line(2, "size  4194304", st.meta);
            s += line(3, "direct[0..11]", st.direct);
            s += line(4, "single indirect", st.single);
            s += line(5, "double indirect", st.dbl);
            s += line(6, "triple indirect", st.triple);

            s += boxHTML(250, 60, 150, 44, "indirect block", st.iblock || "n-idle", "1024 block numbers");
            s += boxHTML(250, 170, 150, 44, "data block 244", st.dblock || "n-idle", "4 KB of your file");
            s += boxHTML(470, 60, 160, 44, "page cache", st.cache || "n-idle", "checked first");
            s += boxHTML(470, 170, 160, 44, "byte 1,000,000", st.byte || "n-idle", "offset 2560 in the block");

            s += pathHTML("M180 136 H250 V104", st.eSingle || "e-idle");
            s += pathHTML("M325 104 V170", st.eData || "e-idle");
            s += pathHTML("M400 192 H470", st.eByte || "e-idle");
            s += pathHTML("M400 82 H470", st.eCache || "e-idle");
            s += capHTML(W / 2, 300, st.caption || "4 KB blocks, 4-byte block numbers -> 1024 pointers per indirect block");
            return svgHTML(W, H, s);
        };

        return [
            {
                stage: draw({ meta: "n-act" }),
                note: "Everything the file system knows about a file lives in its <strong>inode</strong>: permissions, owner, timestamps, size, link count — and the block pointers. Notice what is <em>not</em> there: the file name. Names live in directories.",
            },
            {
                stage: draw({ meta: "n-done", caption: "byte 1,000,000 / 4096 = block index 244" }),
                note: "We want byte <code>1,000,000</code>. With 4 KB blocks that is block index <code>244</code> of the file, at offset <code>2560</code> inside it. All file I/O reduces to this division.",
            },
            {
                stage: draw({ meta: "n-done", direct: "n-out", caption: "direct pointers only cover blocks 0-11" }),
                note: "The twelve <strong>direct</strong> pointers cover blocks 0-11, i.e. the first 48 KB. Block 244 is well past that, so they cannot help. Small files — the vast majority — never leave this row.",
            },
            {
                stage: draw({ meta: "n-done", direct: "n-done", single: "n-act", eSingle: "e-act", caption: "blocks 12-1035 live behind the single indirect" }),
                note: "The <strong>single indirect</strong> pointer covers blocks 12 to 1035. Block 244 is in range, so we read one extra block from disk to find out where our data is.",
            },
            {
                stage: draw({ meta: "n-done", direct: "n-done", single: "n-done", iblock: "n-act", eSingle: "e-done", caption: "index 244 - 12 = 232 of the indirect block" }),
                note: "The indirect block is 1024 block numbers. We want entry <code>244 - 12 = 232</code>, which holds the physical block address of the data we are after.",
            },
            {
                stage: draw({ meta: "n-done", direct: "n-done", single: "n-done", iblock: "n-done", dblock: "n-act", eSingle: "e-done", eData: "e-act", caption: "one more read for the data itself" }),
                note: "Now read the data block. Two disk reads for one byte — and the reason the <strong>page cache</strong> exists: keep the indirect block in RAM and the next hundred reads cost one access, not two.",
            },
            {
                stage: draw({ meta: "n-done", direct: "n-done", single: "n-done", iblock: "n-done", dblock: "n-done", cache: "n-done", byte: "n-done", eSingle: "e-done", eData: "e-done", eByte: "e-done", eCache: "e-done", caption: "small files stay cheap, huge files stay possible" }),
                note: "The design is deliberately asymmetric: direct pointers keep small files fast, while double and triple indirection push the maximum file size into terabytes. Modern file systems replace the pointer tree with <strong>extents</strong> — start block plus length — because contiguous files are the common case.",
            },
        ];
    },
};

/* ---- 17. fork and exec ---- */

VIZ["fork-exec"] = {
    title: "How a shell runs a command",
    legend: [["lg-act", "acting now"], ["lg-done", "done"], ["lg-out", "gone"]],
    build() {
        const W = 660;
        const H = 280;
        const draw = (st) => {
            let s = boxHTML(60, 50, 190, 52, st.parentLabel || "shell  pid 4021", st.parent || "n-idle", st.parentSub || "");
            if (st.childShown) {
                s += boxHTML(400, 50, 200, 52, st.childLabel || "child  pid 4092", st.child || "n-idle", st.childSub || "");
                s += pathHTML("M250 76 H400", st.edge || "e-idle");
            }
            s += boxHTML(60, 170, 190, 52, st.stateLabel || "", st.state || "n-idle");
            if (st.childShown) s += boxHTML(400, 170, 200, 52, st.cstateLabel || "", st.cstate || "n-idle");
            s += capHTML(W / 2, 264, st.caption || "");
            return svgHTML(W, H, s);
        };

        return [
            {
                stage: draw({ parent: "n-act", stateLabel: "running: read a command", state: "n-act", caption: "you typed: ls -l" }),
                note: "The shell has read your command line. It cannot simply become <code>ls</code> — it has to survive to print the next prompt. So it must create a second process.",
            },
            {
                stage: draw({ parent: "n-done", childShown: true, child: "n-act", edge: "e-act", stateLabel: "fork() returns 4092", state: "n-done", cstateLabel: "fork() returns 0", cstate: "n-act", childSub: "an exact copy of the shell", caption: "one call, two returns" }),
                note: "<code>fork()</code> is the strangest call in the API: it returns <em>twice</em>. The child gets <code>0</code>, the parent gets the child's PID. That difference is the only way each half knows who it is.",
            },
            {
                stage: draw({ parent: "n-done", childShown: true, child: "n-cmp", edge: "e-done", stateLabel: "waitpid(4092)  - blocked", state: "n-cmp", cstateLabel: "still running shell code", cstate: "n-cmp", childSub: "same code, same fds, own memory", caption: "the child is a duplicate, not a new program" }),
                note: "Right now the child is a copy of the <em>shell</em>: same instructions, same open file descriptors, a copy-on-write clone of the memory. Nothing about <code>ls</code> has happened yet. Meanwhile the parent blocks in <code>waitpid</code>.",
            },
            {
                stage: draw({ parent: "n-done", childShown: true, child: "n-act", edge: "e-done", childLabel: "child  pid 4092", childSub: "redirects stdout, sets signals", stateLabel: "waitpid(4092)  - blocked", state: "n-cmp", cstateLabel: "adjusting fds before exec", cstate: "n-act", caption: "the gap between fork and exec is where redirection happens" }),
                note: "This gap is the reason the API is split in two. The child is still the shell, so it can rearrange file descriptors — <code>ls &gt; out.txt</code> is just <code>open()</code> plus <code>dup2()</code> here — before becoming anything else.",
            },
            {
                stage: draw({ parent: "n-done", childShown: true, child: "n-act", edge: "e-done", childLabel: "/bin/ls  pid 4092", childSub: "same PID, brand-new address space", stateLabel: "waitpid(4092)  - blocked", state: "n-cmp", cstateLabel: "execvp(\"ls\", ...)", cstate: "n-act", caption: "exec replaces the program, not the process" }),
                note: "<code>execvp()</code> throws the entire address space away and loads <code>/bin/ls</code> in its place. Same PID, same descriptors, completely different program. On success it <strong>never returns</strong> — there is nothing left to return to.",
            },
            {
                stage: draw({ parent: "n-done", childShown: true, child: "n-done", edge: "e-done", childLabel: "/bin/ls  pid 4092", childSub: "printing the listing", stateLabel: "waitpid(4092)  - blocked", state: "n-cmp", cstateLabel: "writing to stdout", cstate: "n-done", caption: "the child does the work" }),
                note: "<code>ls</code> runs, writing to the descriptor it inherited — which is why redirection set up before <code>exec</code> still applies to a program that knows nothing about it.",
            },
            {
                stage: draw({ parent: "n-act", childShown: true, child: "n-out", edge: "e-done", childLabel: "zombie  pid 4092", childSub: "exit status 0 held for the parent", stateLabel: "waitpid returns 0", state: "n-act", cstateLabel: "exit(0)", cstate: "n-out", caption: "the exit status outlives the process" }),
                note: "<code>ls</code> calls <code>exit(0)</code>. Its memory is freed at once, but the PCB lingers as a <strong>zombie</strong> holding the exit status. <code>waitpid</code> collects it and the entry disappears — a parent that forgets to reap leaks process table slots.",
            },
            {
                stage: draw({ parent: "n-done", stateLabel: "print the next prompt", state: "n-done", caption: "fork + exec + wait = every command you have ever run" }),
                note: "The shell prints the next prompt. Pipelines are the same three calls with a <code>pipe()</code> in between; a web server accepting connections is the same shape; containers are this plus namespaces. It is the most reused pattern in the whole system.",
            },
        ];
    },
};

/* ---- 18. Boot sequence ---- */

VIZ["boot-sequence"] = {
    title: "From power-on to a login prompt",
    legend: [["lg-act", "current stage"], ["lg-done", "handed off"], ["lg-idle", "not reached"]],
    build() {
        const STAGES = [
            ["power on", "the CPU starts at a fixed reset address"],
            ["firmware (UEFI)", "self-test, enumerate hardware, find the boot device"],
            ["boot loader", "GRUB reads its config and loads a kernel image"],
            ["kernel init", "decompress, set up paging, start the scheduler"],
            ["mount root", "initramfs loads drivers, then pivots to the real root fs"],
            ["init  pid 1", "systemd starts services in dependency order"],
            ["login", "the machine is now doing your work, not its own"],
        ];
        const W = 660;
        const H = 300;
        const draw = (upto) => {
            let s = "";
            STAGES.forEach(([name, sub], i) => {
                const y = 20 + i * 38;
                const state = i > upto ? "n-idle" : i === upto ? "n-act" : "n-done";
                const dark = state !== "n-idle" ? " n-label-dark" : "";
                s += `<rect x="180" y="${y}" width="200" height="30" rx="6" class="${state}" stroke-width="1.5"/>`;
                s += `<text x="280" y="${y + 15}" class="n-label${dark}" style="font-size:12px">${esc(name)}</text>`;
                if (i <= upto) s += `<text x="394" y="${y + 19}" class="n-sub" style="text-anchor:start">${esc(sub)}</text>`;
                if (i > 0) s += pathHTML(`M280 ${y - 8} V${y}`, i <= upto ? "e-done" : "e-idle");
            });
            return svgHTML(W, H, s);
        };
        const notes = [
            "Power arrives and the CPU begins executing at a hard-wired address, in a primitive mode with no paging, no protection and no idea what a file is.",
            "Firmware runs from flash: it tests the hardware, initialises RAM, and looks for something bootable. On UEFI that means reading a file from a small FAT partition — the firmware understands one file system so the rest of the chain does not have to.",
            "The boot loader is the first thing that reads your configuration. It loads the kernel image and the initramfs into memory and jumps to the kernel's entry point.",
            "The kernel decompresses itself, builds its page tables, discovers CPUs and memory, initialises the scheduler and starts handling interrupts. From here on, every abstraction in this course exists.",
            "The initramfs is a tiny RAM file system holding just enough drivers to reach the real disk — which may need RAID, LVM or encryption. Once the real root is mounted, the kernel pivots to it.",
            "The kernel starts exactly one user process, <strong>PID 1</strong>. Everything else on the machine is descended from it by <code>fork()</code>. If PID 1 dies, the kernel panics.",
            "Services come up in dependency order and a login prompt appears. Note the shape of the whole sequence: each stage's only job is to load something more capable than itself and get out of the way.",
        ];
        return notes.map((note, i) => ({ stage: draw(i), note }));
    },
};

/* ---- 19. Fair scheduling by virtual runtime ---- */

VIZ["vruntime"] = {
    title: "Fair scheduling: always run the smallest vruntime",
    legend: [["lg-act", "running this millisecond"], ["lg-done", "past slices"], ["lg-idle", "waiting"]],
    build() {
        const SLOTS = 12;
        const tasks = [
            { name: "A", nice: "nice 0", weight: 1024, vruntime: 0, cpu: 0 },
            { name: "B", nice: "nice 5", weight: 335, vruntime: 0, cpu: 0 },
        ];
        const line = new Array(SLOTS).fill("");
        const draw = (running, slot) => {
            const marks = {};
            line.forEach((v, i) => {
                marks[i] = v === "" ? "is-ghost" : i === slot ? "is-active" : "is-done";
            });
            let s = "";
            tasks.forEach((t, i) => {
                const y = 14 + i * 58;
                const on = t.name === running;
                s += boxHTML(10, y, 120, 36, `${t.name} (${t.nice})`, on ? "n-act" : "n-idle");
                s += `<rect x="150" y="${y + 6}" width="${Math.max(4, t.vruntime * 34)}" height="24" rx="5" class="${on ? "n-act" : "n-idle"}" stroke-width="2"/>`;
                s += capHTML(150, y + 48, `vruntime ${t.vruntime.toFixed(1)}   ·   real CPU ${t.cpu} ms`, "start");
            });
            return cellsHTML(clone(line), marks) + svgHTML(560, 130, s);
        };

        const frames = [
            {
                stage: draw("", -1),
                note: "Two tasks that both want the CPU all the time. <code>A</code> has weight <code>1024</code> and <code>B</code>, being nicer, has <code>335</code>. The cells are milliseconds; the bars are <code>vruntime</code>, the bill each task has run up.",
            },
        ];
        for (let ms = 0; ms < SLOTS; ms++) {
            const [a, b] = tasks;
            const tie = a.vruntime === b.vruntime;
            const next = b.vruntime < a.vruntime ? b : a;
            const before = next.vruntime;
            const charge = 1024 / next.weight;
            next.vruntime += charge;
            next.cpu += 1;
            line[ms] = next.name;
            const why = tie
                ? `Both bills are equal, so either may go. Take <code>${next.name}</code>.`
                : `<code>${next.name}</code> has the smallest vruntime (${before.toFixed(1)}), so it runs.`;
            frames.push({
                stage: draw(next.name, ms),
                note: `${why} It uses 1 ms of real time and is charged <code>1024 / ${next.weight} = ${charge.toFixed(1)}</code>.`,
            });
        }
        frames.push({
            stage: draw("", -1),
            note: `<strong>Result:</strong> A ran for ${tasks[0].cpu} ms and B for ${tasks[1].cpu} ms — the 3:1 ratio of their weights — while their vruntimes stayed almost level. Nobody computed a ratio and nobody starved. It falls out of one rule: run whoever has the smallest bill.`,
        });
        return frames;
    },
};

/* ---- 20. The buddy allocator ---- */

VIZ["buddy"] = {
    title: "Buddy allocator: split on the way down, merge on the way up",
    legend: [["lg-act", "just changed"], ["lg-done", "allocated"], ["lg-idle", "free, labelled with its block size"]],
    build() {
        const frames = [];
        /* blocks: [size, owner] from page 0 upwards; changed: start pages to highlight */
        const snap = (blocks, changed, note) => {
            const cells = [], marks = {}, tags = {};
            let start = 0;
            blocks.forEach(([size, owner]) => {
                for (let i = start; i < start + size; i++) {
                    cells[i] = owner || size;
                    marks[i] = changed.includes(start) ? "is-active" : owner ? "is-done" : "";
                }
                tags[start] = "&#x25BC;";
                start += size;
            });
            frames.push({ stage: cellsHTML(cells, marks, tags), note });
        };
        snap([[16]], [], "Sixteen free pages held as one block. Every block has a power-of-two size, and &#x25BC; marks where each one begins.");
        snap([[4], [4], [8]], [0, 4], "<code>A</code> asks for 1 page. 16 is far too big, so split it into two buddies of <code>8</code>, then split the left one into two of <code>4</code>.");
        snap([[1, "A"], [1], [2], [4], [8]], [0, 1, 2], "Keep splitting the left block: <code>4</code> into <code>2 + 2</code>, then <code>2</code> into <code>1 + 1</code>. <code>A</code> gets page 0.");
        snap([[1, "A"], [1], [2, "B"], [4], [8]], [2], "<code>B</code> asks for 2 pages. A free block of exactly <code>2</code> is waiting at page 2, so no split is needed: <code>B</code> gets pages 2-3.");
        snap([[1, "A"], [1], [2, "B"], [4, "C"], [8]], [4], "<code>C</code> asks for 3 pages, rounded up to <code>4</code>. It gets pages 4-7 and wastes 1: <strong>internal</strong> fragmentation, the price of powers of two.");
        snap([[1], [1], [2, "B"], [4, "C"], [8]], [0], "<code>A</code> is freed. Its buddy is at <code>0 XOR 1 = 1</code>, and page 1 is free with the same size.");
        snap([[2], [2, "B"], [4, "C"], [8]], [0], "Merge them into a block of <code>2</code> at page 0. Its buddy is at <code>0 XOR 2 = 2</code>, held by <code>B</code>, so merging stops.");
        snap([[2], [2], [4, "C"], [8]], [2], "<code>B</code> is freed. Its buddy is at <code>2 XOR 2 = 0</code>: a free block of the same size.");
        snap([[4], [4, "C"], [8]], [0], "Merge them into <code>4</code> pages at page 0. The next buddy, at <code>0 XOR 4 = 4</code>, is held by <code>C</code>, so merging stops.");
        snap([[4], [4], [8]], [4], "<code>C</code> is freed. Its buddy is at <code>4 XOR 4 = 0</code>, which is free and also 4 pages.");
        snap([[8], [8]], [0], "Merge into <code>8</code> pages at page 0. Its buddy at <code>0 XOR 8 = 8</code> has been free all along.");
        snap([[16]], [0], "<b>Conclusion.</b> Back to one block of 16. No list was searched for a neighbour: flipping one bit of the start page finds the buddy, so a request or a free takes at most <code>log2(n)</code> splits or merges.");
        return frames;
    },
};

/* ---- 21. Journalling, crashed at every point ---- */

VIZ["journal"] = {
    title: "Appending one block, with a crash after every write",
    legend: [["lg-done", "safely on disk"], ["lg-out", "lost in the crash"], ["lg-act", "the commit record"]],
    build() {
        const steps = [
            ["data block", "final place"],
            ["log: inode", "journal"],
            ["log: bitmap", "journal"],
            ["COMMIT", "journal"],
            ["inode", "final place"],
            ["bitmap", "final place"],
        ];
        const W = 680;
        const draw = (done, crashed, verdict, good) => {
            let s = "";
            steps.forEach(([label, where], i) => {
                const x = 8 + i * 112;
                const state = i < done ? (i === 3 ? "n-act" : "n-done") : crashed ? "n-out" : "n-idle";
                s += capHTML(x + 52, 18, `write ${i + 1}`);
                s += boxHTML(x, 30, 104, 44, label, state, where);
            });
            if (crashed) {
                const x = 4 + done * 112;
                s += `<line x1="${x}" y1="22" x2="${x}" y2="96" stroke="#ff6b6b" stroke-width="3" stroke-dasharray="6 4"/>`;
            }
            if (verdict) s += boxHTML(120, 122, 440, 40, verdict, good ? "n-done" : "n-cmp");
            return svgHTML(W, 176, s);
        };
        return [
            {
                stage: draw(0, false),
                note: "Ordered mode, the ext4 default. The data goes to its final place first. Then the metadata changes are written to the <strong>journal</strong> and sealed with a commit record. Only after that are the real inode and bitmap touched.",
            },
            {
                stage: draw(1, true, "no commit: file unchanged", false),
                note: "<strong>Crash after write 1.</strong> The new data is on disk but nothing points at it, and the bitmap still calls that block free. The file is exactly as it was before the append.",
            },
            {
                stage: draw(2, true, "no commit: log entry ignored", false),
                note: "<strong>Crash after write 2.</strong> The journal holds half a transaction. Recovery finds no commit record, so it throws the entry away. Half a plan is never carried out.",
            },
            {
                stage: draw(3, true, "no commit: log entry ignored", false),
                note: "<strong>Crash after write 3.</strong> Every change is in the log, but it was never sealed. The disk may have reordered the writes, so without the commit record nothing in the log can be trusted. Still ignored.",
            },
            {
                stage: draw(4, true, "committed: replay the log", true),
                note: "<strong>Crash after write 4.</strong> This is the turning point. The real inode and bitmap have not changed at all, yet the append <strong>will</strong> survive, because recovery reads the sealed entry and performs both writes itself.",
            },
            {
                stage: draw(5, true, "committed: replay the log", true),
                note: "<strong>Crash after write 5.</strong> The inode is updated and the bitmap is not. Without a journal this is the dangerous case: the same block could be given to two files. Recovery replays <em>both</em> writes, and writing the inode a second time does no harm.",
            },
            {
                stage: draw(6, true, "complete: replay changes nothing", true),
                note: "<strong>Crash after write 6.</strong> Everything is in place. The entry may be replayed again if its journal space was not yet released, and the result is identical.",
            },
            {
                stage: draw(6, false, "one record decides everything", true),
                note: "<strong>Result:</strong> at every possible crash point the append either happened completely or did not happen at all. The commit record is one small write that a disk performs atomically, and it turns six separate writes into a single yes-or-no event. Databases use exactly the same trick.",
            },
        ];
    },
};

/* ---- 22. Stack and heap growing toward each other ---- */

VIZ["stack-heap-growth"] = {
    title: "The stack grows down, the heap grows up",
    legend: [["lg-act", "changed in this step"], ["lg-done", "live memory"], ["lg-out", "freed or crashed"], ["lg-idle", "fixed, or free to reuse"]],
    build() {
        const W = 690;
        const H = 352;
        const draw = (st) => {
            const stack = st.stack || [];
            const heap = st.heap || [];
            const spY = 20 + 28 * stack.length;
            const topY = 272 - 28 * heap.length;
            let s = capHTML(230, 15, "high addresses");
            s += capHTML(100, 40, "stack", "end") + capHTML(100, 54, "grows down", "end");
            s += capHTML(100, 250, "heap", "end") + capHTML(100, 264, "grows up", "end");
            stack.forEach(([label, state], i) => { s += boxHTML(110, 24 + i * 28, 240, 24, label, state); });
            s += boxHTML(110, 166, 240, 18, "guard page", st.guard || "n-idle");
            s += capHTML(230, 206, "unmapped gap - enormous on a 64-bit machine");
            heap.forEach(([label, state], i) => { s += boxHTML(110, 244 - i * 28, 240, 24, label, state); });
            s += boxHTML(110, 276, 240, 24, ".data / .bss - globals", "n-idle");
            s += boxHTML(110, 304, 240, 24, ".text - your code", "n-idle");
            s += capHTML(230, 344, "low addresses");
            s += edgeHTML(356, spY, 400, spY, st.spEdge || "e-idle") + capHTML(406, spY + 4, "sp", "start");
            s += edgeHTML(356, topY, 400, topY, st.topEdge || "e-idle") + capHTML(406, topY + 4, "heap top", "start");
            s += boxHTML(476, 40, 200, 44, st.stmt, st.stmtState || "n-act", "the line that just ran");
            s += boxHTML(476, 136, 200, 40, st.stackLabel || `stack: ${stack.length} ${stack.length === 1 ? "frame" : "frames"}`, st.stackBox || "n-idle");
            s += boxHTML(476, 204, 200, 40, `heap: ${st.live || 0} bytes live`, st.heapBox || "n-idle");
            s += capHTML(576, 300, st.caption || "");
            return svgHTML(W, H, s);
        };
        const MAIN = ["main()", "n-done"];
        const F = ["f(3)", "n-done"];
        const P = ["p: 64 bytes", "n-done"];
        const FREED = ["freed 4096 bytes: reusable", "n-idle"];

        return [
            {
                stage: draw({ stack: [["main()", "n-act"]], stmt: "main() starts", caption: "one frame, an empty heap" }),
                note: "The program has just been loaded. Code and globals sit at the bottom and never move. The stack holds <code>1</code> frame, for <code>main()</code>, near the top of the address space. The heap is empty: <code>0</code> bytes live.",
            },
            {
                stage: draw({ stack: [MAIN, ["f(3)", "n-act"]], stmt: "main calls f(3)", spEdge: "e-act", stackBox: "n-act", caption: "a call pushes a frame" }),
                note: "<code>main</code> calls <code>f(3)</code>. A new frame is pushed <em>below</em> the old one: it holds the argument <code>3</code>, the locals and the return address. The stack pointer <code>sp</code> moves down. No system call is needed.",
            },
            {
                stage: draw({ stack: [MAIN, F, ["g()", "n-act"]], stmt: "f calls g()", spEdge: "e-act", stackBox: "n-act", caption: "3 nested calls = 3 frames" }),
                note: "<code>f</code> calls <code>g()</code>. Three nested calls means <code>3</code> frames, each at a lower address than its caller. That is all \"the stack grows down\" means.",
            },
            {
                stage: draw({ stack: [MAIN, F, ["g()", "n-done"]], heap: [["p: 64 bytes", "n-act"]], live: 64, stmt: "p = malloc(64)", topEdge: "e-act", heapBox: "n-act", caption: "the heap gets its first block" }),
                note: "<code>g</code> runs <code>p = malloc(64)</code>. The 64 bytes come from the bottom of the heap. The pointer <code>p</code> itself is a local in <code>g</code>'s frame on the stack; the bytes it points to live in the heap.",
            },
            {
                stage: draw({ stack: [MAIN, F, ["g()", "n-done"]], heap: [P, ["q: 4096 bytes", "n-act"]], live: 4160, stmt: "q = malloc(4096)", topEdge: "e-act", heapBox: "n-act", caption: "heap top moves up" }),
                note: "<code>q = malloc(4096)</code> lands <em>above</em> the first block, so the heap top moves up: <code>64 + 4096 = 4160</code> bytes live. The stack and the heap now grow toward each other, with the huge gap in between.",
            },
            {
                stage: draw({ stack: [MAIN, F, ["g()", "n-done"]], heap: [P, ["q: 4096 bytes freed", "n-out"]], live: 64, stmt: "free(q)", heapBox: "n-act", caption: "heap memory is freed by hand" }),
                note: "<code>free(q)</code> gives the 4096 bytes back. Nothing does this for you: heap blocks live until you free them. Live bytes drop to <code>64</code>, but the heap top usually stays put, and the hole is kept for the next <code>malloc</code>.",
            },
            {
                stage: draw({ stack: [MAIN, ["f(3)", "n-act"]], heap: [P, FREED], live: 64, stmt: "g returns p", spEdge: "e-act", stackBox: "n-act", caption: "the frame is gone, the block is not" }),
                note: "<code>g</code> returns <code>p</code>. Its frame vanishes just by moving <code>sp</code> back up, so its locals are gone. The 64-byte block survives the function that made it. That is the reason the heap exists.",
            },
            {
                stage: draw({ stack: [["main()", "n-act"]], heap: [P, FREED], live: 64, stmt: "f returns to main", spEdge: "e-act", stackBox: "n-act", caption: "stack back to 1 frame" }),
                note: "<code>f</code> returns too. The stack is back to <code>1</code> frame, and stack memory was never \"freed\": it is simply reused by the next call. The heap still holds <code>64</code> live bytes.",
            },
            {
                stage: draw({ stack: [MAIN, ["recurse(1)", "n-done"], ["recurse(2)", "n-done"], ["recurse(3)", "n-act"]], heap: [P, FREED], live: 64, stmt: "recurse() calls itself", spEdge: "e-act", stackBox: "n-act", caption: "a bug: no base case" }),
                note: "Now a bug: <code>recurse()</code> calls itself with no base case. Every call pushes one more frame and nothing ever returns, so <code>sp</code> only moves down, toward the guard page.",
            },
            {
                stage: draw({ stack: [MAIN, ["recurse(1)", "n-done"], ["recurse(2)", "n-done"], ["... many thousands more ...", "n-done"], ["recurse(n)", "n-out"]], stackLabel: "stack: 8 MB, the cap", heap: [P, FREED], live: 64, guard: "n-out", stmt: "SIGSEGV: stack overflow", stmtState: "n-out", stackBox: "n-out", caption: "the heap had room to spare" }),
                note: "After many thousands of frames the stack reaches its <code>8 MB</code> limit and touches the unmapped <strong>guard page</strong>. The kernel sends <code>SIGSEGV</code> (Python stops earlier with <code>RecursionError</code>). The heap still has only <code>64</code> bytes live, and free RAM does not help.",
            },
            {
                stage: draw({ stack: [MAIN], heap: [P, FREED], live: 64, stmt: "two regions, two rules", stmtState: "n-done", spEdge: "e-done", topEdge: "e-done", caption: "stack: automatic. heap: yours to free" }),
                note: "<b>Conclusion.</b> The stack grows down one frame per call and shrinks by itself on return, but it is capped (8 MB by default). The heap grows up on <code>malloc</code> and keeps a block until you <code>free</code> it. Use the stack for short-lived locals and the heap for anything that must outlive the call.",
            },
        ];
    },
};

/* ---- 23. A pipe: two copies, back-pressure and EOF ---- */

VIZ["pipe-backpressure"] = {
    title: "A pipe: copy in, copy out, and a writer that must wait",
    legend: [["lg-act", "running this step"], ["lg-cmp", "data waiting in the kernel"], ["lg-out", "asleep (blocked)"], ["lg-done", "finished"]],
    build() {
        const W = 680;
        const H = 300;
        const draw = (st) => {
            const fresh = st.fresh || 0;
            let s = bandHTML(222, 20, 236, 128, "KERNEL: pipe buffer, 64 KB");
            s += boxHTML(24, 60, 156, 48, "writer", st.writer || "n-idle", `sent ${st.sent} KB`);
            s += boxHTML(500, 60, 156, 48, "reader", st.reader || "n-idle", `received ${st.got} KB`);
            for (let i = 0; i < 4; i++) {
                const filled = i < st.fill;
                const state = !filled ? "n-idle" : i >= st.fill - fresh ? "n-act" : "n-cmp";
                s += boxHTML(232 + i * 55, 60, 49, 48, filled ? "16K" : "", state);
            }
            s += capHTML(340, 136, `${st.fill * 16} KB of 64 KB used${st.fill === 4 ? " - FULL" : st.fill === 0 ? " - empty" : ""}`);
            s += edgeHTML(180, 84, 228, 84, st.e1 || "e-idle") + capHTML(200, 50, "copy 1");
            s += edgeHTML(452, 84, 496, 84, st.e2 || "e-idle") + capHTML(480, 50, "copy 2");
            s += boxHTML(24, 186, 156, 44, st.wState, st.writer || "n-idle");
            s += boxHTML(236, 186, 208, 44, `write ends open: ${st.ends}`, st.endsBox || "n-idle");
            s += boxHTML(500, 186, 156, 44, st.rState, st.reader || "n-idle");
            s += capHTML(W / 2, 274, st.caption || "");
            return svgHTML(W, H, s);
        };

        return [
            {
                stage: draw({ fill: 0, sent: 0, got: 0, ends: 1, wState: "ready", rState: "ready", caption: "two processes, one kernel buffer between them" }),
                note: "A writer and a reader are joined by a pipe. The pipe is a <code>64 KB</code> buffer inside the kernel, drawn here as four 16 KB slots. It is empty, and <code>1</code> process holds the write end open.",
            },
            {
                stage: draw({ fill: 0, sent: 0, got: 0, ends: 1, reader: "n-out", wState: "ready", rState: "asleep: empty", caption: "read() on an empty pipe sleeps" }),
                note: "The reader calls <code>read(r, 16 KB)</code> first. The pipe is empty but a writer still exists, so the kernel puts the reader to sleep. It burns no CPU while it waits.",
            },
            {
                stage: draw({ fill: 1, fresh: 1, sent: 16, got: 0, ends: 1, writer: "n-act", reader: "n-out", e1: "e-act", wState: "write(w, 16 KB)", rState: "being woken", caption: "copy 1: writer's memory -> kernel buffer" }),
                note: "The writer calls <code>write(w, 16 KB)</code>. <strong>Copy 1</strong>: the kernel copies the bytes from the writer's memory into the pipe buffer, now <code>16 KB</code> of 64 KB. Then it wakes the sleeping reader.",
            },
            {
                stage: draw({ fill: 0, sent: 16, got: 16, ends: 1, reader: "n-act", e2: "e-act", wState: "ready", rState: "read() returns 16 KB", caption: "copy 2: kernel buffer -> reader's memory" }),
                note: "The reader wakes and its <code>read()</code> returns. <strong>Copy 2</strong>: the kernel copies the same 16 KB into the reader's memory, in the order it was written. The buffer is back to <code>0 KB</code>. Two copies per byte is the price of a pipe.",
            },
            {
                stage: draw({ fill: 2, fresh: 2, sent: 48, got: 16, ends: 1, writer: "n-act", e1: "e-act", wState: "2 more writes", rState: "busy with its data", caption: "the writer is faster than the reader" }),
                note: "The reader is now busy processing what it got. The writer keeps going: two more 16 KB writes return at once, because the buffer has room. It holds <code>32 KB</code>; the writer has sent <code>48 KB</code> in total.",
            },
            {
                stage: draw({ fill: 4, fresh: 2, sent: 80, got: 16, ends: 1, writer: "n-act", e1: "e-act", wState: "2 more writes", rState: "busy with its data", caption: "64 KB of 64 KB: no room left" }),
                note: "Two more writes fill the last two slots: <code>64 KB</code> of 64 KB. The writer has sent <code>80 KB</code>, the reader has taken only <code>16 KB</code>, and the difference is sitting in the kernel.",
            },
            {
                stage: draw({ fill: 4, sent: 80, got: 16, ends: 1, writer: "n-out", wState: "asleep: pipe full", rState: "busy with its data", caption: "back-pressure: a full pipe stops the writer" }),
                note: "The writer calls <code>write(w, 16 KB)</code> again, but the pipe is full. The kernel does not drop data and does not grow the buffer: it puts the <em>writer</em> to sleep. This is <strong>back-pressure</strong>, and you get it for free.",
            },
            {
                stage: draw({ fill: 3, sent: 80, got: 32, ends: 1, writer: "n-out", reader: "n-act", e2: "e-act", wState: "being woken", rState: "read() returns 16 KB", caption: "draining makes room and wakes the writer" }),
                note: "The reader comes back and reads <code>16 KB</code>. The buffer drops to <code>48 KB</code>, so there is room again, and the kernel wakes the writer.",
            },
            {
                stage: draw({ fill: 4, fresh: 1, sent: 96, got: 32, ends: 0, writer: "n-done", e1: "e-done", endsBox: "n-act", wState: "close(w), exit", rState: "busy with its data", caption: "last write lands, then the write end closes" }),
                note: "The blocked <code>write</code> finishes: <code>96 KB</code> sent in total. The writer has nothing more to send, so it calls <code>close(w)</code>. The count of open write ends drops to <code>0</code>, but <code>64 KB</code> is still waiting in the buffer.",
            },
            {
                stage: draw({ fill: 0, sent: 96, got: 96, ends: 0, writer: "n-done", reader: "n-act", e1: "e-done", e2: "e-act", wState: "exited", rState: "reads the last 64 KB", caption: "closing does not throw buffered data away" }),
                note: "The reader keeps reading and gets the remaining <code>64 KB</code>, even though the writer is gone. Received <code>96 KB</code> = sent <code>96 KB</code>: nothing was lost and nothing arrived out of order.",
            },
            {
                stage: draw({ fill: 0, sent: 96, got: 96, ends: 0, writer: "n-done", reader: "n-act", e1: "e-done", endsBox: "n-done", wState: "exited", rState: "read() returns 0", caption: "empty pipe + 0 write ends = EOF" }),
                note: "One more <code>read()</code>. The pipe is empty <em>and</em> no write end is open, so this time the kernel does not put the reader to sleep: <code>read()</code> returns <code>0</code>, which means end of file. If any process still held <code>w</code> open, the reader would sleep forever.",
            },
            {
                stage: draw({ fill: 0, sent: 96, got: 96, ends: 0, writer: "n-done", reader: "n-done", e1: "e-done", e2: "e-done", endsBox: "n-done", wState: "exited", rState: "saw EOF, exits", caption: "a queue with the kernel in the middle" }),
                note: "<b>Conclusion.</b> A pipe is a small ordered queue inside the kernel. Every byte is copied twice, a full buffer puts the writer to sleep, an empty one puts the reader to sleep, and EOF arrives only when the buffer is empty and every write end is closed.",
            },
        ];
    },
};

/* ---- Containers: an ordinary process plus three kernel features ---- */

VIZ["container-start"] = {
    title: "Starting a container: one process, three kernel features",
    legend: [["lg-act", "happening now"], ["lg-done", "in place"], ["lg-out", "killed"], ["lg-idle", "not set up"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(240, 20, 200, 44, st.proc || "no process yet", st.p || "n-idle");
            s += edgeHTML(280, 66, 130, 100, st.e1 || "e-idle");
            s += edgeHTML(340, 66, 340, 100, st.e2 || "e-idle");
            s += edgeHTML(400, 66, 550, 100, st.e3 || "e-idle");
            s += boxHTML(30, 102, 200, 44, "namespaces", st.ns || "n-idle", st.see || "what it can see");
            s += boxHTML(240, 102, 200, 44, "cgroup", st.cg || "n-idle", st.use || "what it can use");
            s += boxHTML(450, 102, 200, 36, st.top || "writable layer", st.w || "n-idle");
            s += boxHTML(450, 144, 200, 36, "image layers (read-only)", st.ro || "n-idle");
            s += boxHTML(30, 204, 620, 44, "one shared host kernel", st.k || "n-idle");
            s += capHTML(340, 276, st.caption);
            return svgHTML(680, 290, s);
        };
        const on = { proc: "app process", p: "n-done", e1: "e-done", ns: "n-done", see: "sees itself as PID 1" };
        const cg = { ...on, e2: "e-done", cg: "n-done", use: "40 MB of 256 MB" };
        const fs = { ...cg, e3: "e-done", ro: "n-done", w: "n-done", top: "writable: empty" };
        return [
            { stage: draw({ k: "n-act", caption: "docker run --memory=256m my-app" }),
              note: "You run <code>docker run --memory=256m my-app</code>. There is one machine and one running kernel. No second kernel is going to boot." },
            { stage: draw({ proc: "app process", p: "n-act", caption: "host view: PID 4210" }),
              note: "The runtime asks the host kernel for a new process. On the host it is an ordinary process, say <code>PID 4210</code>." },
            { stage: draw({ ...on, ns: "n-act", e1: "e-act", caption: "host PID 4210 = container PID 1" }),
              note: "<strong>Namespaces</strong> give it a private view of PIDs, mounts and network. Inside, the same process is <code>PID 1</code> and cannot see the other host processes." },
            { stage: draw({ ...on, e2: "e-act", cg: "n-act", use: "limit 256 MB", caption: "a limit, written by the runtime" }),
              note: "A <strong>cgroup</strong> sets what it may use. Here the memory ceiling is <code>256 MB</code>, and every page the process touches is charged to it." },
            { stage: draw({ ...cg, e3: "e-act", ro: "n-act", w: "n-act", top: "writable: empty", caption: "OverlayFS stacks the layers into one tree" }),
              note: "<strong>OverlayFS</strong> builds its file system: the image layers stay read-only and shared, with an empty writable layer on top. Nothing is copied yet, so the start takes milliseconds." },
            { stage: draw({ ...fs, p: "n-act", ro: "n-act", caption: "read /etc/app.conf: no copy" }),
              note: "The app reads <code>/etc/app.conf</code>. The file comes straight from the read-only image layer, which other containers can share." },
            { stage: draw({ ...fs, p: "n-act", w: "n-act", top: "writable: app.conf", caption: "first write: copy the file up, then change it" }),
              note: "Now the app writes to <code>/etc/app.conf</code>. The file is first copied into the writable layer, then changed there. The image underneath stays untouched." },
            { stage: draw({ ...fs, top: "writable: app.conf", p: "n-act", cg: "n-act", use: "250 MB of 256 MB", caption: "close to the ceiling" }),
              note: "The app keeps allocating and reaches <code>250 MB</code> of 256 MB. The host may have gigabytes free, but the limit belongs to this cgroup." },
            { stage: draw({ ...fs, top: "writable: app.conf", proc: "SIGKILL, exit 137", p: "n-out", cg: "n-out", use: "over 256 MB", k: "n-act", caption: "128 + 9 = 137" }),
              note: "It asks for more than <code>256 MB</code> and cannot be given it. The kernel OOM killer sends <code>SIGKILL</code>, and the exit code is <code>137</code>. Other containers keep running." },
            { stage: draw({ ...fs, k: "n-done", caption: "see + use + files, on a shared kernel" }),
              note: "<b>Conclusion.</b> A container is a normal process with namespaces (see), a cgroup (use) and a layered file system, all on the <em>host's</em> kernel. That makes it fast to start, and it is also why a kernel bug affects every container." },
        ];
    },
};

/* ---- The timer interrupt takes the CPU back ---- */

VIZ["timer-preemption"] = {
    title: "while (true): how the kernel gets the CPU back",
    legend: [["lg-act", "active now"], ["lg-cmp", "ready, waiting"], ["lg-done", "set up"], ["lg-idle", "idle"]],
    build() {
        const draw = (st) => {
            let s = bandHTML(14, 10, 652, 100, "USER MODE - ring 3");
            s += bandHTML(14, 150, 652, 104, "KERNEL MODE - ring 0");
            s += boxHTML(60, 40, 200, 46, "A: while (true) {}", st.a || "n-cmp");
            s += boxHTML(420, 40, 200, 46, "program B", st.b || "n-cmp");
            s += boxHTML(40, 184, 190, 44, "trap entry", st.entry || "n-idle");
            s += boxHTML(250, 184, 180, 44, "tick handler", st.tick || "n-idle");
            s += boxHTML(450, 184, 190, 44, "scheduler", st.sched || "n-idle");
            s += edgeHTML(215, 90, 195, 180, st.down || "e-idle");
            s += edgeHTML(540, 180, 520, 90, st.up || "e-idle");
            s += boxHTML(240, 272, 200, 40, st.timer, st.t || "n-done");
            s += capHTML(340, 134, st.caption);
            return svgHTML(680, 322, s);
        };
        return [
            { stage: draw({ entry: "n-act", timer: "timer armed: 4 ms", t: "n-act", caption: "kernel arms the timer before leaving" }),
              note: "Before it returns to user code, the kernel arms a hardware timer. Only kernel mode may do this. Here it will fire in <code>4 ms</code>." },
            { stage: draw({ a: "n-act", timer: "timer: 4 ms left", caption: "mode bit = user, A is running" }),
              note: "The CPU drops to <strong>user mode</strong> and runs program A, which is stuck in <code>while (true) {}</code>. B is ready but has no CPU." },
            { stage: draw({ a: "n-act", timer: "timer: 2 ms left", caption: "no system call, no fault: A never enters" }),
              note: "A makes no system call and causes no fault. It also cannot switch the timer off, because that needs a privileged instruction." },
            { stage: draw({ a: "n-act", timer: "timer fires!", t: "n-act", down: "e-act", caption: "an interrupt from hardware" }),
              note: "The timer reaches zero and raises an <strong>interrupt</strong>. This does not depend on A doing anything." },
            { stage: draw({ a: "n-cmp", entry: "n-act", down: "e-act", timer: "timer fired", caption: "save state, kernel stack, mode bit = kernel" }),
              note: "The CPU saves A's state, switches to A's <strong>kernel stack</strong>, sets kernel mode and jumps to the address the kernel put in the trap table." },
            { stage: draw({ entry: "n-done", tick: "n-act", down: "e-done", timer: "timer fired", caption: "charge the time, check the turn" }),
              note: "The tick handler charges the <code>4 ms</code> to A and asks whether A's turn is over. B has been waiting, so the answer here is yes." },
            { stage: draw({ entry: "n-done", tick: "n-done", sched: "n-act", down: "e-done", b: "n-act", timer: "timer fired", caption: "pick the next task: B" }),
              note: "The scheduler picks <code>B</code>. The kernel switches from A's saved context to B's." },
            { stage: draw({ sched: "n-done", entry: "n-act", timer: "timer armed: 4 ms", t: "n-act", caption: "re-arm before returning" }),
              note: "The kernel arms the timer again for <code>4 ms</code>, so B cannot keep the CPU for ever either." },
            { stage: draw({ b: "n-act", up: "e-act", timer: "timer: 4 ms left", caption: "B runs in user mode, A is ready" }),
              note: "The CPU returns to user mode inside <strong>B</strong>. A is not broken or killed: it is ready and will continue its loop from the same instruction later." },
            { stage: draw({ b: "n-act", up: "e-done", down: "e-done", t: "n-done", timer: "timer keeps ticking", caption: "preemption rests on the timer" }),
              note: "<b>Conclusion.</b> A program can avoid system calls but it cannot avoid the timer interrupt. The kernel sets the timer, user code cannot turn it off, so the kernel always gets the CPU back." },
        ];
    },
};

/* ---- Monolithic vs microkernel: cost of a read, and a driver bug ---- */

VIZ["kernel-driver-crash"] = {
    title: "Monolithic vs microkernel: a read, then a driver bug",
    legend: [["lg-act", "working now"], ["lg-done", "healthy"], ["lg-out", "crashed"], ["lg-idle", "idle"]],
    build() {
        const draw = (st) => {
            let s = bandHTML(10, 10, 320, 270, "MONOLITHIC");
            s += bandHTML(350, 10, 320, 270, "MICROKERNEL - servers in user mode");
            s += boxHTML(100, 40, 140, 40, "app", st.ma || "n-idle");
            s += boxHTML(40, 130, 260, 40, "file system", st.mf || "n-idle");
            s += boxHTML(40, 180, 260, 40, "disk driver", st.md || "n-idle", "all in kernel mode");
            s += edgeHTML(170, 82, 170, 126, st.m1 || "e-idle");
            s += boxHTML(440, 40, 140, 40, "app", st.ua || "n-idle");
            s += boxHTML(362, 112, 140, 40, "FS server", st.uf || "n-idle");
            s += boxHTML(518, 112, 140, 40, "driver server", st.ud || "n-idle");
            s += boxHTML(390, 210, 240, 40, "kernel: IPC, scheduling", st.uk || "n-idle");
            s += edgeHTML(510, 82, 510, 206, st.u1 || "e-idle");
            s += edgeHTML(432, 154, 460, 206, st.u2 || "e-idle");
            s += edgeHTML(588, 154, 560, 206, st.u3 || "e-idle");
            s += capHTML(170, 266, st.left || "");
            s += capHTML(510, 266, st.right || "");
            return svgHTML(680, 290, s);
        };
        const ok = { ma: "n-done", mf: "n-done", md: "n-done", ua: "n-done", uf: "n-done", ud: "n-done", uk: "n-done" };
        return [
            { stage: draw({ ma: "n-act", ua: "n-act", left: "crossings: 0", right: "crossings: 0" }),
              note: "The same <code>read()</code> on two designs. On the left the file system and driver live inside the kernel. On the right they are ordinary user processes." },
            { stage: draw({ ma: "n-done", m1: "e-act", mf: "n-act", ua: "n-done", u1: "e-act", uk: "n-act", left: "crossings: 1", right: "crossings: 1" }),
              note: "Both apps enter the kernel. The monolithic kernel is already at the file system code. The microkernel only has a <strong>message</strong> to deliver." },
            { stage: draw({ ma: "n-done", mf: "n-done", md: "n-act", ua: "n-done", uk: "n-done", u2: "e-act", uf: "n-act", left: "a function call: still 1", right: "crossings: 2" }),
              note: "Left: the file system calls the driver with a <strong>function call</strong>. Right: the kernel switches to the FS server process and hands it the message." },
            { stage: draw({ ma: "n-done", mf: "n-done", md: "n-done", ua: "n-done", uf: "n-done", uk: "n-done", u2: "e-done", u3: "e-act", ud: "n-act", left: "driver is running", right: "crossings: 4" }),
              note: "The FS server cannot call the driver directly. It sends a message into the kernel (3), which switches to the driver server (4)." },
            { stage: draw({ ...ok, m1: "e-done", u1: "e-done", u2: "e-done", u3: "e-done", left: "total crossings: 2", right: "total crossings: 8" }),
              note: "The replies travel back the same way. Monolithic used <code>2</code> crossings (in and out), the microkernel <code>8</code>. That is the speed cost of isolation." },
            { stage: draw({ ...ok, md: "n-out", ud: "n-out", left: "bad pointer in driver", right: "bad pointer in driver" }),
              note: "Now the same bug hits both: the disk driver writes through a bad pointer." },
            { stage: draw({ ...ok, ma: "n-out", mf: "n-out", md: "n-out", left: "kernel panic", right: "only the driver died" }),
              note: "Left: the driver has full privilege in the kernel's address space, so the damage can <strong>panic the whole machine</strong>. Right: the hardware stops the driver process at its own boundary." },
            { stage: draw({ ...ok, ma: "n-out", mf: "n-out", md: "n-out", ud: "n-act", uk: "n-act", u3: "e-act", left: "reboot needed", right: "restarting the driver" }),
              note: "The microkernel system notices the dead process and <strong>restarts the driver</strong>. The app and the FS server are still alive." },
            { stage: draw({ ...ok, ma: "n-out", mf: "n-out", md: "n-out", u1: "e-done", u2: "e-done", u3: "e-done", left: "everything lost", right: "request retried" }),
              note: "The FS server sends the request again to the new driver and the app gets its data, a little late." },
            { stage: draw({ ...ok, left: "fast, shared fate", right: "isolated, more messages" }),
              note: "<b>Conclusion.</b> The question is how much code runs privileged. More in the kernel means cheap function calls and shared fate. Less means restartable services and many more boundary crossings." },
        ];
    },
};

/* ---- Per-CPU run queues and load balancing on two NUMA nodes ---- */

VIZ["load-balancing"] = {
    title: "Balancing per-CPU run queues on two sockets",
    legend: [["lg-act", "moved this step"], ["lg-cmp", "queued task"], ["lg-out", "slow remote memory"]],
    build() {
        const draw = (queues, st = {}) => {
            let s = bandHTML(10, 10, 320, 270, "NODE 0");
            s += bandHTML(350, 10, 320, 270, "NODE 1");
            queues.forEach((q, cpu) => {
                const x = 24 + (cpu % 2) * 156 + (cpu > 1 ? 340 : 0);
                s += boxHTML(x, 40, 136, 34, `CPU ${cpu}: ${q.length}`, (st.cpu || [])[cpu] || "n-idle");
                q.split("").forEach((t, i) => {
                    const state = (st.moved || "").includes(t) ? "n-act" : (st.remote || "").includes(t) ? "n-out" : "n-cmp";
                    s += boxHTML(x + (i % 3) * 47, 84 + Math.floor(i / 3) * 40, 42, 32, t, state);
                });
            });
            s += boxHTML(70, 224, 200, 40, "memory of node 0", st.mem0 || "n-idle");
            s += boxHTML(410, 224, 200, 40, "memory of node 1", st.mem1 || "n-idle");
            if (st.far) s += pathHTML("M432 118 L240 222", "e-act") + pathHTML("M588 118 L262 228", "e-act");
            s += capHTML(340, 298, st.caption || "");
            return svgHTML(680, 310, s);
        };
        return [
            { stage: draw(["ABCD", "", "E", "F"], { caption: "one queue and one lock per CPU" }),
              note: "Each CPU has its own run queue, so picking a task needs no shared lock. But the load can drift: CPU 0 holds <code>4</code> tasks and CPU 1 none." },
            { stage: draw(["ABCD", "", "E", "F"], { cpu: ["n-cmp", "n-act"], caption: "CPU 1 is idle: look nearby first" }),
              note: "CPU 1 goes idle and looks for work. It starts in its own <strong>scheduling domain</strong>, the CPUs on the same socket, and finds CPU 0 busy." },
            { stage: draw(["ABC", "D", "E", "F"], { moved: "D", caption: "pull D from CPU 0" }),
              note: "CPU 1 pulls <code>D</code>. D starts with a cold core cache, but its memory is still local on node 0." },
            { stage: draw(["AB", "DC", "E", "F"], { moved: "C", caption: "node 0 is now 2 + 2" }),
              note: "It pulls <code>C</code> too. Node 0 is balanced at <code>2</code> and <code>2</code>." },
            { stage: draw(["AB", "DC", "E", "F"], { mem0: "n-done", mem1: "n-done", caption: "node 0: 4 tasks, node 1: 2 tasks" }),
              note: "Node 0 has 4 tasks and node 1 has 2. Across sockets the balancer is reluctant: this small gap is not worth moving a task away from its memory." },
            { stage: draw(["ABGHIJ", "DC", "E", "F"], { moved: "GHIJ", caption: "a burst of new work on CPU 0" }),
              note: "Four new tasks <code>G H I J</code> start on CPU 0. Its queue jumps to <code>6</code>." },
            { stage: draw(["ABGH", "DCIJ", "E", "F"], { moved: "IJ", caption: "first balance inside the socket" }),
              note: "Again the near domain goes first: CPU 1 pulls <code>I</code> and <code>J</code>. Node 0 is even (4 and 4) but holds <code>8</code> tasks against 2 on node 1." },
            { stage: draw(["ABG", "DCI", "EJ", "FH"], { moved: "HJ", caption: "the gap is now large: cross the socket" }),
              note: "Now the imbalance is worth the cost. <code>J</code> and <code>H</code> move to node 1, giving queues of 3, 3, 2 and 2." },
            { stage: draw(["ABG", "DCI", "EJ", "FH"], { remote: "HJ", far: true, mem0: "n-out", caption: "H and J still read node 0's memory" }),
              note: "The catch: the pages of <code>H</code> and <code>J</code> are still on <strong>node 0</strong>. Every cache miss is now a remote access, slower until the pages are migrated too." },
            { stage: draw(["ABG", "DCI", "EJ", "FH"], { mem1: "n-done", mem0: "n-done", caption: "balance freely nearby, carefully across sockets" }),
              note: "<b>Conclusion.</b> Per-CPU queues remove lock contention, and balancing fills idle CPUs. It moves tasks readily inside a socket and only for a clear gain across sockets, because memory does not follow for free." },
        ];
    },
};

/* ---- Dining philosophers: deadlock, then resource ordering ---- */

VIZ["dining-philosophers"] = {
    title: "Dining philosophers: deadlock, then ordered forks",
    legend: [["lg-act", "eating"], ["lg-cmp", "holds one fork"], ["lg-out", "deadlocked"], ["lg-done", "fork in use or meal done"]],
    build() {
        const at = (deg, r) => [340 + r * Math.cos((deg * Math.PI) / 180), 180 + r * Math.sin((deg * Math.PI) / 180)];
        const seat = (i) => at(-90 + i * 72, 138);
        const forkAt = (f) => at(-126 + f * 72, 76);
        // held: fork -> philosopher, wants: [philosopher, fork]
        const draw = (held, st = {}) => {
            let s = "";
            const link = (p, f, cls, dash) => {
                const [a, b] = seat(p);
                const [c, d] = forkAt(f);
                return `<path d="M${a.toFixed(0)} ${b.toFixed(0)} L${c.toFixed(0)} ${d.toFixed(0)}" class="${cls}"${dash ? ' stroke-dasharray="5 5"' : ""}/>`;
            };
            Object.entries(held).forEach(([f, p]) => (s += link(p, +f, "e-done")));
            (st.wants || []).forEach(([p, f]) => (s += link(p, f, "e-act", true)));
            for (let i = 0; i < 5; i++) {
                const [x, y] = seat(i);
                const [fx, fy] = forkAt(i);
                s += boxHTML(x - 33, y - 19, 66, 38, `P${i}`, (st.p || [])[i] || "n-idle");
                s += boxHTML(fx - 19, fy - 15, 38, 30, `f${i}`, i in held ? "n-done" : "n-idle");
            }
            s += capHTML(340, 182, st.caption || "");
            return svgHTML(680, 344, s);
        };
        const all = (v) => [v, v, v, v, v];
        const ring = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]];
        const four = { 0: 0, 1: 1, 2: 2, 3: 3 };
        return [
            { stage: draw({}, { caption: "Pi needs f i and f i+1" }),
              note: "Five philosophers share five forks. <code>P0</code> needs <code>f0</code> and <code>f1</code>, and so on round the table, so <code>P4</code> needs <code>f4</code> and <code>f0</code>." },
            { stage: draw({ 0: 0 }, { p: ["n-cmp"], caption: "rule: left fork first" }),
              note: "Naive rule: take your left fork first. <code>P0</code> takes <code>f0</code>." },
            { stage: draw({ 0: 0, 1: 1, 2: 2, 3: 3, 4: 4 }, { p: all("n-cmp"), caption: "no fork is left" }),
              note: "Before anyone reaches for the right fork, <code>P1</code> to <code>P4</code> take their left forks too. Each holds one." },
            { stage: draw({ 0: 0, 1: 1, 2: 2, 3: 3, 4: 4 }, { p: all("n-out"), wants: ring, caption: "circular wait" }),
              note: "Each now waits for the fork its neighbour holds: P0 waits for P1, P1 for P2, and so on back to P0. Nobody can move. This is <strong>deadlock</strong>." },
            { stage: draw({}, { caption: "new rule: lower number first" }),
              note: "Start again with <strong>resource ordering</strong>: always take the lower-numbered fork first. Only <code>P4</code> changes: it must take <code>f0</code> before <code>f4</code>." },
            { stage: draw(four, { p: ["n-cmp", "n-cmp", "n-cmp", "n-cmp"], wants: [[4, 0]], caption: "P4 waits, holding nothing" }),
              note: "Same timing as before. <code>P0</code> to <code>P3</code> take their first fork, but <code>P4</code> needs <code>f0</code>, which is taken. It waits with empty hands, so <code>f4</code> stays free." },
            { stage: draw({ ...four, 4: 3 }, { p: ["n-cmp", "n-cmp", "n-cmp", "n-act"], wants: [[4, 0]], caption: "P3 eats" }),
              note: "<code>P3</code> takes the free <code>f4</code>, has both forks and eats. The cycle cannot form." },
            { stage: draw({ 0: 0, 1: 1, 2: 2, 3: 2 }, { p: ["n-cmp", "n-cmp", "n-act", "n-done"], wants: [[4, 0]], caption: "P2 eats" }),
              note: "<code>P3</code> puts down <code>f3</code> and <code>f4</code>. <code>P2</code> picks up <code>f3</code> and eats." },
            { stage: draw({ 0: 4, 4: 4 }, { p: ["n-done", "n-done", "n-done", "n-done", "n-act"], caption: "P1, then P0, then P4 ate" }),
              note: "The freed forks let <code>P1</code> eat, then <code>P0</code>. When <code>f0</code> is free, <code>P4</code> takes <code>f0</code> then <code>f4</code> and eats." },
            { stage: draw({}, { p: all("n-done"), caption: "everyone ate" }),
              note: "<b>Conclusion.</b> Deadlock needs a cycle of waiting. One global order for taking locks makes a cycle impossible, which is why it is the fix to use in real code." },
        ];
    },
};

/* ---- Thrashing: working sets stop fitting in RAM ---- */

VIZ["thrashing"] = {
    title: "Thrashing: when the working sets no longer fit",
    legend: [["lg-act", "loaded or changed now"], ["lg-done", "page in RAM"], ["lg-out", "missing page: waiting for disk"], ["lg-idle", "free frame"]],
    build() {
        const draw = (ram, st) => {
            let s = capHTML(340, 24, "physical memory: 12 frames (number = owning process)");
            ram.split("").forEach((c, i) => {
                const state = c === "." ? "n-idle" : (st.fresh || []).includes(i) ? "n-act" : "n-done";
                s += boxHTML(28 + i * 52, 40, 46, 40, c === "." ? "" : `P${c}`, state);
            });
            s += boxHTML(40, 108, 290, 42, `working sets need ${st.need} frames`, st.need > 12 ? "n-out" : "n-done");
            s += boxHTML(350, 108, 290, 42, st.wait, st.w || "n-idle");
            [["CPU doing work", st.cpu, 180], ["disk busy paging", st.disk, 228]].forEach(([label, v, y]) => {
                s += capHTML(170, y + 14, `${label}: ${v}%`, "end");
                s += `<rect x="186" y="${y}" width="440" height="20" rx="5" class="n-idle" stroke-width="2"/>`;
                s += `<rect x="186" y="${y}" width="${Math.round(4.4 * v)}" height="20" rx="5" class="${label[0] === "C" ? "n-done" : "n-act"}" stroke-width="2"/>`;
            });
            return svgHTML(680, 270, s);
        };
        return [
            { stage: draw("11112222....", { need: 8, wait: "no process waiting", cpu: 60, disk: 5 }),
              note: "Each process is actively using <code>4</code> pages: its working set. Two processes need <code>8</code> of the 12 frames. The percentages here are illustrative." },
            { stage: draw("111122223333", { need: 12, wait: "no process waiting", cpu: 90, disk: 5, fresh: [8, 9, 10, 11] }),
              note: "Start a third process. <code>12</code> pages fit in <code>12</code> frames, page faults stay rare and the CPU is well used." },
            { stage: draw("111122223333", { need: 16, wait: "P4 needs a page", w: "n-out", cpu: 90, disk: 10 }),
              note: "A fourth process starts. Together they need <code>16</code> frames but only <code>12</code> exist." },
            { stage: draw("411122223333", { need: 16, wait: "P1 just lost a page", w: "n-out", cpu: 60, disk: 40, fresh: [0] }),
              note: "To load a page for <code>P4</code>, the kernel must evict one. Every frame is in use, so it takes a page that <code>P1</code> still needs." },
            { stage: draw("414122223333", { need: 16, wait: "P1 and P2 waiting", w: "n-out", cpu: 35, disk: 70, fresh: [2] }),
              note: "<code>P1</code> soon touches the missing page and faults. Loading it back evicts something another process needs, and the next fault follows." },
            { stage: draw("414142423134", { need: 16, wait: "all 4 waiting on disk", w: "n-out", cpu: 5, disk: 100, fresh: [4, 6, 9, 11] }),
              note: "Soon every process is waiting for a page. The disk is at <code>100%</code> and the CPU has almost nothing to run. This is <strong>thrashing</strong>." },
            { stage: draw("514542423154", { need: 20, wait: "all 5 waiting on disk", w: "n-out", cpu: 2, disk: 100, fresh: [0, 3, 10] }),
              note: "The obvious reaction backfires: the CPU looks idle, so something starts a fifth worker. Now <code>20</code> frames are needed and paging gets worse." },
            { stage: draw("............", { need: 12, wait: "suspend P4 and P5", w: "n-act", cpu: 2, disk: 60 }),
              note: "The real fix is <strong>admission control</strong>: suspend or stop <code>P4</code> and <code>P5</code>. If swap runs out too, the kernel's OOM killer picks a process to kill." },
            { stage: draw("111122223333", { need: 12, wait: "no process waiting", cpu: 90, disk: 5, fresh: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }),
              note: "The three remaining working sets load and stay. Faults stop, and the CPU returns to <code>90%</code>." },
            { stage: draw("111122223333", { need: 12, wait: "P4 and P5 run later", w: "n-done", cpu: 90, disk: 5 }),
              note: "<b>Conclusion.</b> When working sets exceed RAM, pages are evicted just before they are needed. Run fewer processes, make them smaller or add memory. More workers only make it worse." },
        ];
    },
};

/* ---- Shared memory: a ring buffer you must synchronise yourself ---- */

VIZ["shm-ring"] = {
    title: "Shared memory: zero copies, but you do the signalling",
    legend: [["lg-act", "running or written now"], ["lg-cmp", "message ready"], ["lg-out", "unsafe or asleep"], ["lg-done", "set up"]],
    build() {
        const draw = (slots, st) => {
            let s = bandHTML(140, 90, 400, 150, "SHARED REGION: same frames in both processes");
            s += boxHTML(40, 20, 180, 42, "producer", st.pr || "n-idle");
            s += boxHTML(460, 20, 180, 42, "consumer", st.co || "n-idle");
            s += edgeHTML(150, 64, 180, 88, st.e1 || "e-idle");
            s += edgeHTML(530, 64, 500, 88, st.e2 || "e-idle");
            slots.forEach((v, i) => {
                const state = (st.bad || []).includes(i) ? "n-out" : (st.fresh || []).includes(i) ? "n-act" : v ? "n-cmp" : "n-idle";
                s += boxHTML(164 + i * 90, 124, 82, 40, v, state, `slot ${i}`);
            });
            s += boxHTML(180, 192, 150, 34, `head = ${st.head}`, st.h || "n-done");
            s += boxHTML(350, 192, 150, 34, `tail = ${st.tail}`, st.t || "n-done");
            s += capHTML(340, 266, st.caption);
            return svgHTML(680, 280, s);
        };
        const none = ["", "", "", ""];
        return [
            { stage: draw(none, { pr: "n-done", co: "n-done", e1: "e-done", e2: "e-done", head: 0, tail: 0, caption: "shm_open + mmap, once" }),
              note: "Both processes map the same physical frames. That takes system calls once, at setup. The region holds 4 slots, a <code>head</code> (written count) and a <code>tail</code> (read count)." },
            { stage: draw(["msg A", "", "", ""], { pr: "n-act", e1: "e-act", fresh: [0], head: 0, tail: 0, caption: "a plain memory write: no syscall, no copy" }),
              note: "The producer builds <code>msg A</code> directly in slot 0. The consumer can see the same bytes at once, but it has no idea that they are there." },
            { stage: draw(["ms??", "", "", ""], { pr: "n-act", co: "n-out", e2: "e-act", bad: [0], head: 1, h: "n-out", tail: 0, caption: "WRONG: published before the data was finished" }),
              note: "The danger: suppose <code>head = 1</code> becomes visible before the message is complete. The consumer would read half a message. Nothing in shared memory prevents this." },
            { stage: draw(["msg A", "", "", ""], { pr: "n-act", e1: "e-act", head: 1, h: "n-act", tail: 0, caption: "data first, then release-store head" }),
              note: "The rule: finish the data, <em>then</em> publish with an atomic <strong>release</strong> store of <code>head = 1</code>. The store cannot move ahead of the data writes." },
            { stage: draw(["msg A", "", "", ""], { co: "n-act", e2: "e-act", fresh: [0], head: 1, tail: 0, caption: "acquire-load head, then read" }),
              note: "The consumer loads <code>head</code> with <strong>acquire</strong> order, sees <code>1 &gt; tail</code>, and reads slot 0 in place. The whole message is guaranteed to be visible." },
            { stage: draw(none, { co: "n-act", e2: "e-done", head: 1, tail: 1, t: "n-act", caption: "slot 0 is free again" }),
              note: "It stores <code>tail = 1</code>, which tells the producer that slot 0 may be reused." },
            { stage: draw(none, { co: "n-out", head: 1, tail: 1, caption: "head == tail: empty, so sleep on a futex" }),
              note: "Now <code>head == tail</code>, so the ring is empty. Spinning would burn a core, so the consumer sleeps in the kernel with a <strong>futex</strong> wait on <code>head</code>." },
            { stage: draw(["", "msg B", "", ""], { pr: "n-act", co: "n-act", e1: "e-act", fresh: [1], head: 2, h: "n-act", tail: 1, caption: "publish, then futex wake" }),
              note: "The producer writes <code>msg B</code>, publishes <code>head = 2</code> and calls futex wake. A system call is needed only because someone is asleep." },
            { stage: draw(["msg E", "msg F", "msg C", "msg D"], { pr: "n-out", fresh: [], head: 6, tail: 2, caption: "head - tail = 4: full" }),
              note: "The consumer takes B (<code>tail = 2</code>), then works slowly. The producer writes C to F, so <code>head - tail = 4</code>. It must wait, or it would overwrite unread data." },
            { stage: draw(["msg E", "msg F", "msg C", "msg D"], { pr: "n-done", co: "n-done", e1: "e-done", e2: "e-done", head: 6, tail: 2, caption: "fast, and all the rules are yours" }),
              note: "<b>Conclusion.</b> Shared memory removes both copies and most system calls. In exchange you write the publishing order, the sleeping and waking, and the full and empty checks that a pipe gave you for free." },
        ];
    },
};

/* ---- Signals: the handler sets a flag, the main loop does the work ---- */

VIZ["signal-shutdown"] = {
    title: "SIGTERM: set a flag, then shut down in the main loop",
    legend: [["lg-act", "running now"], ["lg-cmp", "waiting"], ["lg-done", "finished safely"], ["lg-out", "unsafe or killed"]],
    build() {
        const draw = (st) => {
            let s = bandHTML(10, 10, 660, 92, "KERNEL");
            s += boxHTML(40, 42, 240, 40, st.pend || "no signal pending", st.pk || "n-idle");
            s += boxHTML(400, 42, 240, 40, st.sender || "orchestrator", st.sk || "n-idle");
            s += bandHTML(10, 116, 660, 134, "PROCESS");
            s += boxHTML(40, 150, 240, 44, st.main, st.mk || "n-act", "main code");
            s += boxHTML(400, 150, 240, 44, st.handler || "on_term: not running", st.hk || "n-idle", "signal handler");
            s += boxHTML(250, 208, 180, 32, `stop = ${st.stop}`, st.fk || (st.stop ? "n-done" : "n-idle"));
            s += edgeHTML(398, 62, 284, 62, st.in || "e-idle");
            s += capHTML(340, 274, st.caption);
            return svgHTML(680, 286, s);
        };
        return [
            { stage: draw({ stop: 0, main: "inside malloc()", caption: "malloc holds its lock, free list half updated" }),
              note: "The server is working. Right now it is inside <code>malloc</code>, halfway through updating the free list. The flag is <code>stop = 0</code>." },
            { stage: draw({ stop: 0, main: "inside malloc()", sender: "send SIGTERM (15)", sk: "n-act", pend: "SIGTERM pending", pk: "n-cmp", in: "e-act", caption: "the kernel only records it" }),
              note: "The orchestrator sends <code>SIGTERM</code> (15). The kernel marks it <strong>pending</strong>. A second SIGTERM sent now would not queue: it is still one pending signal." },
            { stage: draw({ stop: 0, main: "paused mid-malloc", mk: "n-cmp", pend: "delivered", pk: "n-done", handler: "on_term starts", hk: "n-act", caption: "runs on the same stack, at any instruction" }),
              note: "The kernel delivers it: the main code is paused wherever it is, and <code>on_term</code> runs on the same thread." },
            { stage: draw({ stop: 0, main: "holds malloc lock", mk: "n-cmp", handler: "printf()? deadlock", hk: "n-out", caption: "WRONG: unsafe call inside a handler" }),
              note: "What <em>not</em> to do: <code>printf</code> may call <code>malloc</code>, which wants the lock that the paused code still holds. The handler waits for code that cannot run until the handler returns." },
            { stage: draw({ stop: 1, fk: "n-act", main: "paused mid-malloc", mk: "n-cmp", handler: "stop = 1", hk: "n-act", caption: "async-signal-safe: one assignment" }),
              note: "The safe handler only sets the flag: <code>stop = 1</code>. No <code>printf</code>, no <code>malloc</code>, no locks." },
            { stage: draw({ stop: 1, main: "malloc resumes", handler: "returned", hk: "n-done", caption: "nothing was corrupted" }),
              note: "The handler returns and <code>malloc</code> carries on from the exact instruction where it was stopped." },
            { stage: draw({ stop: 1, fk: "n-act", main: "loop sees stop = 1", handler: "returned", hk: "n-done", caption: "normal code: any function is allowed" }),
              note: "At the top of the next loop turn the main code reads <code>stop = 1</code> and leaves the loop." },
            { stage: draw({ stop: 1, main: "drain, flush, close", handler: "returned", hk: "n-done", sender: "grace timer: 10 s", sk: "n-cmp", caption: "docker stop allows 10 s" }),
              note: "It stops accepting work, finishes requests in flight, flushes and closes. <code>docker stop</code> waits <code>10 s</code> for this." },
            { stage: draw({ stop: 1, main: "stuck request", mk: "n-out", handler: "never runs", hk: "n-idle", sender: "send SIGKILL (9)", sk: "n-out", pend: "SIGKILL", pk: "n-out", in: "e-act", caption: "the failure case: deadline passed" }),
              note: "If a stuck request runs past the deadline, <code>SIGKILL</code> (9) follows. No handler can catch it, so the process is removed with no cleanup." },
            { stage: draw({ stop: 1, main: "exit(0) in time", mk: "n-done", handler: "returned", hk: "n-done", caption: "handler: note it. main loop: do it" }),
              note: "<b>Conclusion.</b> A handler interrupts code at any instruction, so it should only record that the signal arrived. The main loop does the real shutdown, with its own deadline that is shorter than the one before <code>SIGKILL</code>." },
        ];
    },
};

/* ---- Descriptors: one shared offset against two separate offsets ---- */

VIZ["redirect-offsets"] = {
    title: ">log 2>&1 against >log 2>log: who owns the offset?",
    legend: [["lg-act", "changing now"], ["lg-cmp", "open file entry"], ["lg-done", "correct result"], ["lg-out", "data lost"], ["lg-idle", "not open"]],
    build() {
        const draw = (st) => {
            let s = capHTML(100, 22, "fd table") + capHTML(340, 22, "open file entries") + capHTML(580, 22, "file: log");
            s += boxHTML(30, 40, 140, 40, "fd 1 (stdout)", st.f1 || "n-idle");
            s += boxHTML(30, 130, 140, 40, "fd 2 (stderr)", st.f2 || "n-idle");
            if (st.a !== undefined) s += boxHTML(260, 40, 160, 40, `A: offset ${st.a}`, st.ak || "n-cmp");
            if (st.b !== undefined) s += boxHTML(260, 130, 160, 40, `B: offset ${st.b}`, st.bk || "n-cmp");
            if (st.a !== undefined) s += edgeHTML(172, 60, 256, 60, "e-done") + edgeHTML(422, 60, 486, 100, "e-done");
            if (st.to2 === "A") s += edgeHTML(172, 150, 256, 68, "e-done");
            if (st.to2 === "B") s += edgeHTML(172, 150, 256, 150, "e-done") + edgeHTML(422, 150, 486, 110, "e-done");
            s += boxHTML(490, 85, 180, 40, st.file, st.fk || "n-idle");
            s += capHTML(340, 208, st.caption);
            return svgHTML(680, 222, s);
        };
        return [
            { stage: draw({ file: "(empty)", caption: "cmd >log 2>&1, applied left to right" }),
              note: "The command prints <code>hello\\n</code> (6 bytes) to stdout and then <code>ERR\\n</code> (4 bytes) to stderr. First we run it as <code>cmd &gt;log 2&gt;&amp;1</code>." },
            { stage: draw({ a: 0, ak: "n-act", f1: "n-act", file: "(empty)", caption: ">log: open the file on fd 1" }),
              note: "<code>&gt;log</code> opens the file and puts it on <code>fd 1</code>. The kernel creates open file entry <code>A</code> with offset <code>0</code>." },
            { stage: draw({ a: 0, to2: "A", f2: "n-act", file: "(empty)", caption: "2>&1 is dup2(1, 2)" }),
              note: "<code>2&gt;&amp;1</code> copies the descriptor: <code>fd 2</code> now points at the <em>same</em> entry <code>A</code>. One entry, so one offset." },
            { stage: draw({ a: 6, ak: "n-act", to2: "A", f1: "n-act", file: "hello\\n", fk: "n-act", caption: "stdout writes 6 bytes" }),
              note: "stdout writes <code>hello\\n</code> at offset 0. The shared offset moves to <code>6</code>." },
            { stage: draw({ a: 10, ak: "n-act", to2: "A", f2: "n-act", file: "hello\\nERR\\n", fk: "n-done", caption: "stderr continues where stdout stopped" }),
              note: "stderr writes <code>ERR\\n</code> at offset <code>6</code>, not at 0. The file holds all 10 bytes and the offset is <code>10</code>." },
            { stage: draw({ a: 0, b: 0, to2: "B", f1: "n-act", f2: "n-act", file: "(empty)", caption: "now: cmd >log 2>log" }),
              note: "Now run <code>cmd &gt;log 2&gt;log</code>. There are two <code>open()</code> calls, so two entries, <code>A</code> and <code>B</code>, each with its own offset <code>0</code>." },
            { stage: draw({ a: 6, ak: "n-act", b: 0, to2: "B", f1: "n-act", file: "hello\\n", fk: "n-act", caption: "only A's offset moves" }),
              note: "stdout writes <code>hello\\n</code>. Entry <code>A</code> moves to <code>6</code>. Entry <code>B</code> still says <code>0</code>." },
            { stage: draw({ a: 6, b: 4, bk: "n-out", to2: "B", f2: "n-out", file: "ERR\\no\\n", fk: "n-out", caption: "stderr starts again at byte 0" }),
              note: "stderr writes at <code>B</code>'s offset <code>0</code>, on top of the first four bytes. The file now reads <code>ERR\\no\\n</code>: most of <code>hello</code> is gone." },
            { stage: draw({ a: 10, to2: "A", ak: "n-done", f1: "n-done", f2: "n-done", file: "hello\\nERR\\n", fk: "n-done", caption: "share the entry, share the offset" }),
              note: "<b>Conclusion.</b> The offset lives in the open file entry, not in the descriptor. <code>dup2</code> (and <code>fork</code>) share it, while a second <code>open()</code> gets its own and can overwrite." },
        ];
    },
};

/* ---- A stack overflow meets one defence after another ---- */

VIZ["overflow-defences"] = {
    title: "A stack overflow against canary, NX and ASLR",
    legend: [["lg-act", "being written or used"], ["lg-done", "defence holds"], ["lg-out", "attacker data"], ["lg-idle", "untouched"]],
    build() {
        const draw = (st) => {
            let s = capHTML(340, 24, "one stack frame, low address to high address");
            s += boxHTML(30, 40, 230, 46, st.buf || "char buf[8]", st.bk || "n-idle");
            s += boxHTML(270, 40, 150, 46, st.can || "(no canary)", st.ck || "n-idle");
            s += boxHTML(430, 40, 220, 46, st.ret || "return: caller", st.rk || "n-cmp");
            s += boxHTML(30, 140, 290, 44, "libc code", st.lk || "n-idle", st.where || "a known address");
            s += boxHTML(360, 140, 290, 44, st.out, st.ok || "n-idle", "result");
            s += capHTML(340, 232, st.caption);
            return svgHTML(680, 244, s);
        };
        return [
            { stage: draw({ out: "waiting for input", caption: "a function copies input into an 8-byte buffer" }),
              note: "A function copies network input into <code>buf[8]</code> without checking the length. The <strong>return address</strong> sits just above the buffer." },
            { stage: draw({ buf: "shellcode", bk: "n-out", ret: "return: &buf", rk: "n-out", out: "waiting for return", caption: "no defences yet" }),
              note: "The attacker sends a long input. It fills the buffer with machine code and keeps writing until the return address points back at <code>buf</code>." },
            { stage: draw({ buf: "shellcode runs", bk: "n-out", ret: "return: &buf", rk: "n-act", out: "attacker's code runs", ok: "n-out", caption: "the function returns into the data" }),
              note: "When the function returns, the CPU jumps into the buffer and runs the attacker's bytes. The service is taken over." },
            { stage: draw({ buf: "shellcode", bk: "n-out", can: "XXXX (was K7)", ck: "n-act", ret: "return: &buf", rk: "n-out", out: "abort", ok: "n-done", caption: "stack canary: check before returning" }),
              note: "Add a <strong>stack canary</strong>, a random value before the return address. The overflow must cross it. The function sees it changed and aborts before returning." },
            { stage: draw({ buf: "shellcode", bk: "n-out", can: "canary K7", ck: "n-out", ret: "return: &buf", rk: "n-act", out: "fault: stack not exec", ok: "n-done", caption: "NX: pages are writable or executable, not both" }),
              note: "Suppose the attacker leaks the canary and writes it back unchanged. With <strong>NX</strong> the stack is not executable, so jumping into <code>buf</code> faults." },
            { stage: draw({ buf: "padding", bk: "n-out", can: "canary K7", ck: "n-out", ret: "return: libc", rk: "n-act", lk: "n-act", where: "same address every run", out: "existing code is reused", ok: "n-out", caption: "return-oriented programming" }),
              note: "So the attacker injects no code. The return address points into code that is already executable, such as libc. NX does not stop this." },
            { stage: draw({ buf: "padding", bk: "n-out", can: "canary K7", ck: "n-out", ret: "return: old guess", rk: "n-out", lk: "n-done", where: "new random address", out: "wrong address: crash", ok: "n-done", caption: "ASLR: libraries move on each run" }),
              note: "<strong>ASLR</strong> loads the stack, heap and libraries at random places. The guessed address is wrong, so the process most likely just crashes." },
            { stage: draw({ buf: "padding", bk: "n-out", can: "leaked", ck: "n-out", ret: "return: real libc", rk: "n-out", lk: "n-act", where: "address leaked", out: "seccomp: no execve", ok: "n-done", caption: "assume they still get in" }),
              note: "With leaks, an attacker can still get through. Then limits such as <strong>seccomp</strong> decide what the hijacked process can do: here <code>execve</code> is refused, so no shell." },
            { stage: draw({ can: "canary K7", ck: "n-done", lk: "n-done", where: "random address", out: "layers stacked", ok: "n-done", caption: "harder to get in, less to gain" }),
              note: "<b>Conclusion.</b> Canaries, NX and ASLR make the break-in harder, but none is complete. Stack them, and also limit what the process may do afterwards." },
        ];
    },
};

/* ---- Hardware-assisted virtualisation: when does the guest leave? ---- */

VIZ["vm-exit"] = {
    title: "Inside a VM: what runs directly and what traps to the hypervisor",
    legend: [["lg-act", "running now"], ["lg-cmp", "paused"], ["lg-done", "handled"], ["lg-out", "fails"]],
    build() {
        const draw = (st) => {
            let s = bandHTML(10, 10, 660, 100, "GUEST MODE - the virtual machine");
            s += boxHTML(60, 44, 220, 42, "guest app", st.app || "n-idle");
            s += boxHTML(400, 44, 220, 42, "guest kernel", st.gk || "n-idle");
            s += bandHTML(10, 140, 660, 96, "HOST MODE");
            s += boxHTML(400, 176, 220, 42, "hypervisor", st.hv || "n-idle");
            s += boxHTML(60, 176, 220, 42, "real hardware", st.hw || "n-idle");
            s += edgeHTML(510, 88, 510, 174, st.exit || "e-idle");
            s += edgeHTML(284, 197, 398, 197, st.io || "e-idle");
            s += capHTML(340, 128, st.mid || "");
            s += capHTML(340, 262, st.caption);
            return svgHTML(680, 274, s);
        };
        return [
            { stage: draw({ hv: "n-act", caption: "VT-x / AMD-V add a guest mode" }),
              note: "The hypervisor runs in <strong>host mode</strong>. It prepares a virtual machine and tells the CPU which actions in it must be handed back." },
            { stage: draw({ app: "n-act", hv: "n-cmp", mid: "VM entry", exit: "e-done", caption: "guest code runs on the real CPU" }),
              note: "A <strong>VM entry</strong> switches the CPU to guest mode. The guest app's ordinary instructions run directly on the hardware at full speed." },
            { stage: draw({ app: "n-cmp", gk: "n-act", hv: "n-cmp", caption: "system call: no exit needed" }),
              note: "The app makes a system call. It goes straight to the <em>guest</em> kernel, which has its own privilege level inside guest mode. The hypervisor is not involved." },
            { stage: draw({ gk: "n-act", hv: "n-cmp", hw: "n-done", mid: "GVA page 4 -> GPA frame 9 -> HPA frame 57", caption: "nested paging (EPT), done by hardware" }),
              note: "The guest reads memory. The MMU translates guest-virtual page <code>4</code> to guest-physical frame <code>9</code>, then to host-physical frame <code>57</code>, with no exit." },
            { stage: draw({ gk: "n-act", hv: "n-cmp", exit: "e-act", caption: "a sensitive instruction: talk to a device" }),
              note: "Now the guest kernel writes to what it thinks is a disk controller. This instruction is on the list, so it <strong>traps</strong>." },
            { stage: draw({ gk: "n-cmp", hv: "n-act", exit: "e-act", mid: "VM exit: guest state saved", caption: "the CPU is back in host mode" }),
              note: "A <strong>VM exit</strong> saves the guest's registers and resumes the hypervisor, which reads why the guest stopped." },
            { stage: draw({ gk: "n-cmp", hv: "n-act", hw: "n-act", io: "e-act", caption: "emulate the virtual disk" }),
              note: "The hypervisor performs the request on a real file or device on the guest's behalf." },
            { stage: draw({ gk: "n-act", hv: "n-done", exit: "e-done", mid: "VM entry", caption: "the guest never noticed" }),
              note: "It updates the guest's state and does another VM entry. The guest continues at the next instruction, believing it owns a disk." },
            { stage: draw({ gk: "n-out", hv: "n-idle", caption: "old x86, without hardware assist" }),
              note: "Before this hardware, some sensitive instructions did not trap when deprivileged. <code>popf</code> silently ignored the interrupt flag, so the hypervisor never got a chance to emulate it." },
            { stage: draw({ app: "n-done", gk: "n-done", hv: "n-done", hw: "n-done", caption: "run directly, exit only when needed" }),
              note: "<b>Conclusion.</b> Most guest code and memory accesses run directly on the hardware. Only selected actions cause a VM exit, and each exit costs time, so fewer exits means a faster VM." },
        ];
    },
};

/* ---- Triage of a slow service with the USE method ---- */

VIZ["slow-service-triage"] = {
    title: "A request takes 800 ms: find the constraint",
    legend: [["lg-act", "measuring now"], ["lg-done", "ruled out"], ["lg-out", "the constraint"], ["lg-idle", "not checked"]],
    build() {
        const names = ["CPU", "memory", "disk", "network"];
        const draw = (vals, keys, st) => {
            let s = boxHTML(220, 14, 240, 42, st.top, st.tk || "n-cmp");
            names.forEach((n, i) => {
                const x = 14 + i * 166;
                s += boxHTML(x, 86, 154, 40, n, keys[i] || "n-idle", vals[i] || "?");
            });
            s += boxHTML(140, 170, 400, 42, st.why || "cause unknown", st.wk || "n-idle");
            s += capHTML(340, 244, st.caption);
            return svgHTML(680, 256, s);
        };
        const cpu = "8% busy";
        const mem = "no swapping";
        const disk = "4% util";
        const net = "no errors";
        const D = "n-done";
        return [
            { stage: draw([], [], { top: "latency: 800 ms", tk: "n-out", caption: "start from the symptom" }),
              note: "Users report that a request takes <code>800 ms</code>. Do not guess a fix. For each resource check utilisation, saturation and errors." },
            { stage: draw([cpu], ["n-act"], { top: "latency: 800 ms", caption: "mpstat -P ALL 1, vmstat 1" }),
              note: "CPU first: it is only <code>8%</code> busy and the run queue is empty. The request is not slow because of computing." },
            { stage: draw([cpu, mem], [D, "n-act"], { top: "latency: 800 ms", caption: "free -h, vmstat si/so" }),
              note: "Memory: plenty is available, <code>si</code> and <code>so</code> are 0, and <code>dmesg</code> shows no OOM kill." },
            { stage: draw([cpu, mem, disk], [D, D, "n-act"], { top: "latency: 800 ms", caption: "iostat -xz 1" }),
              note: "Disk: <code>4%</code> utilised with an empty queue and short waits." },
            { stage: draw([cpu, mem, disk, net], [D, D, D, "n-act"], { top: "latency: 800 ms", caption: "sar -n DEV 1, ss -ti" }),
              note: "Network: the link is far from full, with no drops or retransmits. The local resources are all healthy." },
            { stage: draw([cpu, mem, disk, net], [D, D, D, D], { top: "low CPU + slow", why: "hypothesis: the thread is waiting", wk: "n-act", caption: "running or waiting?" }),
              note: "Low CPU and slow means <strong>blocked</strong>. A CPU profiler would show almost nothing, so measure where the threads sleep." },
            { stage: draw([cpu, mem, disk, net], [D, D, D, D], { top: "40 ms running", why: "760 ms waiting on the database", wk: "n-out", caption: "off-CPU profile" }),
              note: "An off-CPU profile shows <code>760 ms</code> of the 800 spent waiting for a reply on the database socket, and only <code>40 ms</code> running." },
            { stage: draw([cpu, mem, disk, net], [D, D, D, D], { top: "predict: under 100 ms", tk: "n-act", why: "database query has no index", wk: "n-out", caption: "say what should change, then change it" }),
              note: "On the database, the query scans a whole table. Prediction: with an index the request drops below <code>100 ms</code>." },
            { stage: draw([cpu, mem, disk, net], [D, D, D, D], { top: "latency: 60 ms", tk: D, why: "index added, wait is now 20 ms", wk: D, caption: "measured again: prediction held" }),
              note: "After adding the index the wait is <code>20 ms</code>, so the request takes <code>40 + 20 = 60 ms</code>." },
            { stage: draw([cpu, mem, disk, net], [D, D, D, D], { top: "latency: 60 ms", tk: D, why: "measure, predict, change, check", wk: D, caption: "method before tools" }),
              note: "<b>Conclusion.</b> Start from the symptom, rule out resources one by one, decide whether the work is running or waiting, and predict the effect of a fix before you make it." },
        ];
    },
};

/* ---- question animations, batch 1 ---- */

VIZ["q-1-write-syscalls"] = {
    title: "1,000 one-byte writes: unbuffered, then buffered",
    legend: [["lg-act", "working now"], ["lg-cmp", "bytes waiting in RAM"], ["lg-done", "finished"], ["lg-idle", "idle"]],
    build() {
        const draw = (st) => {
            let s = bandHTML(10, 8, 500, 100, "USER MODE - ring 3");
            s += bandHTML(10, 134, 500, 100, "KERNEL MODE - ring 0");
            s += edgeHTML(180, 84, 180, 162, st.e1 || "e-idle");
            s += edgeHTML(385, 84, 385, 162, st.e2 || "e-idle");
            s += boxHTML(40, 40, 170, 42, st.loop || "write loop", st.l || "n-idle");
            s += boxHTML(300, 40, 170, 42, st.buf || "buffer: empty", st.b || "n-idle");
            s += boxHTML(40, 164, 170, 42, "write()", st.w || "n-idle");
            s += boxHTML(300, 164, 170, 42, st.cache || "file: 0 bytes", st.c || "n-idle", "page cache");
            s += edgeHTML(212, 185, 298, 185, st.e3 || "e-idle");
            s += capHTML(260, 260, `syscalls so far: ${st.n}`);
            return svgHTML(520, 272, s);
        };
        return [
            { stage: draw({ n: 0 }), note: "The task: put 1,000 bytes in a file. First the slow way, one <code>os.write</code> of 1 byte per loop turn." },
            { stage: draw({ n: 1, loop: "byte 1", l: "n-act", w: "n-act", e1: "e-act" }), note: "The first <code>write()</code> traps from ring 3 into ring 0. Crossing the boundary alone costs about 0.1 to 1 µs." },
            { stage: draw({ n: 1, loop: "byte 1", w: "n-act", e3: "e-act", cache: "file: 1 byte", c: "n-act" }), note: "The kernel checks the descriptor and pointer, copies <b>one</b> byte into the page cache, and returns. All that work moved a single byte." },
            { stage: draw({ n: 2, loop: "byte 2", l: "n-act", w: "n-act", e1: "e-act", cache: "file: 2 bytes" }), note: "Byte 2 pays the whole cost again: trap, check, copy, return." },
            { stage: draw({ n: 1000, loop: "loop done", l: "n-done", cache: "file: 1000 bytes", c: "n-done" }), note: "After 1,000 turns there were <b>1,000 syscalls</b>. The crossing tax alone adds up to about 0.1 to 1 ms." },
            { stage: draw({ n: 0, loop: "byte 1", l: "n-act", buf: "buffer: 1 byte", b: "n-cmp" }), note: "Now the buffered way. The file is reopened (emptied) and the count restarts. <code>f.write</code> only copies the byte into a 4096-byte buffer in user space." },
            { stage: draw({ n: 0, loop: "loop done", l: "n-done", buf: "buffer: 1000", b: "n-cmp" }), note: "All 1,000 bytes collect in the buffer, which is not full. So far the kernel has not been entered for any of them." },
            { stage: draw({ n: 1, loop: "close file", buf: "buffer: 1000", b: "n-act", w: "n-act", e2: "e-act" }), note: "Closing the file flushes the buffer. One trap carries all 1,000 bytes." },
            { stage: draw({ n: 1, loop: "close file", w: "n-done", e3: "e-done", cache: "file: 1000 bytes", c: "n-done" }), note: "The final size is 1000 again, but it took <b>1 syscall</b> instead of 1,000." },
            { stage: draw({ n: 1, loop: "1 syscall", l: "n-done", w: "n-done", cache: "file: 1000 bytes", c: "n-done" }), note: "<b>Conclusion.</b> The cost is per crossing far more than per byte. Batch small writes in user space, as <code>stdio</code> and <code>BufferedWriter</code> do, and pay the tax once." },
        ];
    },
};

VIZ["q-2-fork-exec-wait"] = {
    title: "fork, exec, wait: one call, two returns",
    legend: [["lg-act", "running now"], ["lg-cmp", "blocked or waiting"], ["lg-done", "finished"], ["lg-idle", "not created"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(20, 20, 220, 44, st.p || "python", st.ps || "n-idle", "parent");
            s += boxHTML(280, 20, 220, 44, st.c || "no child yet", st.cs || "n-idle", "child");
            s += edgeHTML(242, 42, 278, 42, st.e || "e-idle");
            s += boxHTML(20, 100, 220, 40, st.pv || "pid: not set", st.pvs || "n-idle");
            s += boxHTML(280, 100, 220, 40, st.cv || "pid: none", st.cvs || "n-idle");
            s += bandHTML(20, 160, 480, 82, "TERMINAL");
            s += capHTML(36, 202, st.o1 || "", "start");
            s += capHTML(36, 224, st.o2 || "", "start");
            return svgHTML(520, 252, s);
        };
        const two = { c: "child copy", pv: "pid: child's PID", cv: "pid: 0" };
        const hello = "hello from child";
        return [
            { stage: draw({ ps: "n-act" }), note: "One Python process is running. It flushes <code>stdout</code> first, so buffered text is not copied into a second process." },
            { stage: draw({ p: "fork()", ps: "n-act", c: "child copy", cs: "n-act", e: "e-act" }), note: "<code>fork()</code> duplicates the process. Both copies now stand at the same point, just returning from the call." },
            { stage: draw({ ...two, ps: "n-act", cs: "n-cmp", cv: "pid: none", pvs: "n-act" }), note: "First return, in the parent: <code>pid</code> is the child's PID, a positive number. So the parent takes the <code>else</code> branch." },
            { stage: draw({ ...two, ps: "n-cmp", cs: "n-act", cvs: "n-act" }), note: "Second return, in the child: <code>pid</code> is <code>0</code>. That single difference is how each copy knows who it is." },
            { stage: draw({ ...two, p: "waitpid()", ps: "n-cmp", cs: "n-act" }), note: "The parent calls <code>waitpid</code> and blocks until the child exits." },
            { stage: draw({ ...two, p: "waitpid()", ps: "n-cmp", c: "execvp(echo)", cs: "n-act", cv: "Python memory" }), note: "The child calls <code>execvp</code> to run <code>echo</code> with the argument <code>hello from child</code>." },
            { stage: draw({ ...two, p: "waitpid()", ps: "n-cmp", c: "echo program", cs: "n-act", cv: "old code gone" }), note: "Exec replaces the child's program image. The PID stays, the Python code is gone, and <code>sys.exit(1)</code> is never reached." },
            { stage: draw({ ...two, p: "waitpid()", ps: "n-cmp", c: "echo program", cs: "n-act", cv: "old code gone", o1: hello }), note: "<code>echo</code> writes its line to the terminal." },
            { stage: draw({ ...two, p: "waitpid()", ps: "n-cmp", c: "exit status 0", cs: "n-done", cv: "old code gone", o1: hello }), note: "<code>echo</code> finishes with exit status <code>0</code>. The kernel keeps that status until the parent collects it." },
            { stage: draw({ ...two, p: "status read", ps: "n-act", c: "reaped", cv: "old code gone", o1: hello, pvs: "n-act" }), note: "<code>waitpid</code> returns in the parent, which collects the status. The child is now fully removed." },
            { stage: draw({ ...two, p: "print status", ps: "n-done", c: "reaped", cv: "old code gone", o1: hello, o2: "child exited with 0" }), note: "<b>Conclusion.</b> <code>fork()</code> returns twice because there are two processes after it, one return each. The child replaces itself with <code>exec</code>, and the parent reaps it with <code>wait</code>." },
        ];
    },
};

VIZ["q-3-locked-counter"] = {
    title: "Two threads, one counter: lost update, then a lock",
    legend: [["lg-act", "running this step"], ["lg-cmp", "waiting"], ["lg-out", "update lost"], ["lg-done", "correct"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(20, 14, 170, 44, "thread A", st.a || "n-idle", `reads: ${st.ra ?? "-"}`);
            s += boxHTML(330, 14, 170, 44, "thread B", st.b || "n-idle", `reads: ${st.rb ?? "-"}`);
            s += edgeHTML(140, 78, 220, 112, st.ea || "e-idle");
            s += edgeHTML(380, 78, 300, 112, st.eb || "e-idle");
            s += boxHTML(175, 116, 170, 44, `counter = ${st.n}`, st.c || "n-idle");
            s += boxHTML(175, 180, 170, 38, st.lock || "no lock", st.l || "n-idle");
            s += capHTML(260, 244, st.cap || "");
            return svgHTML(520, 256, s);
        };
        return [
            { stage: draw({ n: 0, cap: "without a lock" }), note: "<code>counter += 1</code> is really three steps: load, add, store. Watch one increment from each thread, without a lock." },
            { stage: draw({ n: 0, a: "n-act", ea: "e-act", ra: 0, cap: "without a lock" }), note: "A loads <code>0</code>, then is preempted before it can store." },
            { stage: draw({ n: 0, a: "n-cmp", b: "n-act", eb: "e-act", ra: 0, rb: 0, cap: "without a lock" }), note: "B loads the counter and also sees <code>0</code>." },
            { stage: draw({ n: 1, a: "n-act", b: "n-cmp", ea: "e-act", ra: 0, rb: 0, c: "n-act", cap: "A stores 0 + 1" }), note: "A adds one to its <code>0</code> and stores <code>1</code>." },
            { stage: draw({ n: 1, b: "n-act", eb: "e-act", ra: 0, rb: 0, c: "n-out", cap: "B stores 0 + 1" }), note: "B also stores <code>1</code>. Two increments ran but the counter rose by one: an update vanished." },
            { stage: draw({ n: 0, lock: "lock: free", cap: "again, with a lock" }), note: "Start over with <code>with lock:</code> around the increment, so only one thread at a time may run the three steps." },
            { stage: draw({ n: 0, a: "n-act", lock: "A holds lock", l: "n-act", ra: 0, ea: "e-act", cap: "with a lock" }), note: "A takes the lock and loads <code>0</code>. It may still be preempted here." },
            { stage: draw({ n: 0, a: "n-act", b: "n-cmp", lock: "A holds lock", l: "n-act", ra: 0, cap: "B blocked" }), note: "B asks for the lock and must wait. It cannot read a value that is about to change." },
            { stage: draw({ n: 1, a: "n-done", b: "n-cmp", lock: "lock: free", ra: 0, ea: "e-done", c: "n-done", cap: "A stored and released" }), note: "A stores <code>1</code> and releases the lock." },
            { stage: draw({ n: 1, b: "n-act", lock: "B holds lock", l: "n-act", ra: 0, rb: 1, eb: "e-act", cap: "B reads the new value" }), note: "B takes the lock and loads <code>1</code>, the up-to-date value." },
            { stage: draw({ n: 2, b: "n-done", lock: "lock: free", ra: 0, rb: 1, eb: "e-done", c: "n-done", cap: "both updates kept" }), note: "B stores <code>2</code> and releases. Both increments count." },
            { stage: draw({ n: 200000, a: "n-done", b: "n-done", lock: "lock: free", c: "n-done", cap: "100,000 + 100,000" }), note: "<b>Conclusion.</b> With the lock every increment is indivisible, so the result is exactly <code>200000</code>. Without it anything up to that is possible, and a passing test proves nothing." },
        ];
    },
};

VIZ["q-4-quantum-cost"] = {
    title: "Round robin with 100 ms and with 1 ms",
    legend: [["lg-act", "running"], ["lg-cmp", "the tenth task"], ["lg-done", "had its turn"], ["lg-idle", "waiting"]],
    build() {
        const draw = (run, done, a, b) => {
            let s = "";
            for (let i = 1; i <= 10; i++) {
                const state = i === run ? "n-act" : i <= done ? "n-done" : i === 10 ? "n-cmp" : "n-idle";
                s += boxHTML(65 + ((i - 1) % 5) * 80, 8 + Math.floor((i - 1) / 5) * 46, 70, 36, `T${i}`, state);
            }
            s += boxHTML(10, 108, 240, 40, a, "n-idle") + boxHTML(270, 108, 240, 40, b, "n-idle");
            return svgHTML(520, 156, s);
        };
        return [
            { stage: draw(0, 0, "quantum: 100 ms", "switch cost: 5 µs"), note: "Ten tasks are ready, <code>T1</code> to <code>T10</code>. A switch costs <code>5 µs</code> plus cold caches. First try a long quantum of <code>100 ms</code>." },
            { stage: draw(1, 0, "quantum: 100 ms", "T10 waited: 0 ms"), note: "<code>T1</code> runs for up to 100 ms while the other nine wait." },
            { stage: draw(2, 1, "quantum: 100 ms", "T10 waited: 100 ms"), note: "<code>T2</code> runs next. <code>T10</code> has already waited 100 ms." },
            { stage: draw(6, 5, "quantum: 100 ms", "T10 waited: 500 ms"), note: "Five full turns later <code>T10</code> is at 500 ms. A key press it should handle would sit there all that time." },
            { stage: draw(10, 9, "switching: 0.005%", "T10 waited: 900 ms"), note: "<code>T10</code> starts after 900 ms, almost a second. Switching overhead is tiny, 5 µs per 100 ms, but typing would feel broken." },
            { stage: draw(1, 0, "quantum: 1 ms", "T10 waited: 0 ms"), note: "Now restart with a <code>1 ms</code> quantum." },
            { stage: draw(6, 5, "quantum: 1 ms", "T10 waited: 5 ms"), note: "Turns pass quickly: after five of them only about 5 ms have gone by." },
            { stage: draw(10, 9, "quantum: 1 ms", "T10 waited: 9 ms"), note: "<code>T10</code> gets its first turn after about 9 ms, so every task responds soon." },
            { stage: draw(1, 0, "switching: 0.5%+", "cold caches too"), note: "The price: 5 µs on every 1 ms is 0.5% in direct cost alone, and refilling cold caches after each switch adds much more." },
            { stage: draw(0, 0, "a few ms", "sleepers go first"), note: "<b>Conclusion.</b> The quantum trades throughput against response time. Real systems pick a few milliseconds and let tasks that sleep a lot jump ahead, so interactive work feels instant." },
        ];
    },
};

VIZ["q-5-where-variables-live"] = {
    title: "Which segment holds each variable?",
    legend: [["lg-act", "placing now"], ["lg-done", "placed"], ["lg-out", "crash"], ["lg-idle", "empty"]],
    build() {
        const segs = [["stack", "local"], ["heap", "malloc buffer"], [".bss", "unset global"], [".data", "global = 5"], ["read-only", "string literal"]];
        const draw = (n, cur, file, st = "n-idle", cap = "") => {
            let s = capHTML(160, 14, "process memory");
            segs.forEach(([name, what], i) => {
                const state = cur === i ? "n-act" : i < 0 || n.includes(i) ? "n-done" : "n-idle";
                const y = 26 + i * 46;
                s += boxHTML(20, y, 110, 36, name, state);
                s += boxHTML(140, y, 180, 36, n.includes(i) || cur === i ? what : "", cur === i && st === "n-out" ? "n-out" : state);
            });
            s += capHTML(425, 14, "executable file");
            s += boxHTML(350, 118, 150, 36, file[0], file[2] || "n-idle");
            s += boxHTML(350, 164, 150, 36, file[1], file[3] || "n-idle");
            s += capHTML(260, 270, cap);
            return svgHTML(520, 280, s);
        };
        const f = [".bss: size only", ".data: values"];
        return [
            { stage: draw([], -1, f), note: "Five things to place: a local, a <code>malloc</code> buffer, a global set to 5, an unset global and a string literal." },
            { stage: draw([], 0, f), note: "A local variable lives on the <b>stack</b>. It disappears when its function returns." },
            { stage: draw([0], 1, f), note: "A <code>malloc</code> buffer lives on the <b>heap</b>. It stays until you free it." },
            { stage: draw([0, 1], 3, [f[0], "holds the 5", "n-idle", "n-act"]), note: "A global set to <code>5</code> goes in <code>.data</code>. The value 5 must be stored in the executable file." },
            { stage: draw([0, 1, 3], 2, [f[0], "holds the 5", "n-act"]), note: "An unset global goes in <code>.bss</code>. The file records only its size, and the kernel supplies zeroed pages." },
            { stage: draw([0, 1, 2, 3], 4, [f[0], "holds the 5"]), note: "A string literal goes in <b>read-only data</b>." },
            { stage: draw([0, 1, 3, 4], 2, ["a[1000000]", "file: no growth", "n-act", "n-done"]), note: "<code>int a[1000000];</code> is in <code>.bss</code>, so the binary barely grows." },
            { stage: draw([0, 1, 2, 4], 3, ["a[] = {1}", "file: +4 MB", "n-act", "n-out"]), note: "<code>int a[1000000] = {1};</code> is in <code>.data</code>: every element is stored in the file, adding 4 MB." },
            { stage: draw([0, 1, 2, 3], 4, f, "n-out", "write to the literal: page fault"), note: "Writing into a string literal crashes, because its page is mapped read-only." },
            { stage: draw([0, 1, 2, 3, 4], -1, f), note: "<b>Conclusion.</b> Stack, heap, <code>.data</code>, <code>.bss</code>, read-only data. Lifetime decides stack or heap; for globals, an initial value decides whether the file must carry the bytes." },
        ];
    },
};

VIZ["q-6-lazy-allocation"] = {
    title: "Reserving 4 GiB without using RAM",
    legend: [["lg-act", "changing now"], ["lg-cmp", "reserved only"], ["lg-done", "real RAM"], ["lg-idle", "not mapped"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(20, 20, 220, 44, st.r || "no region yet", st.rs || "n-idle", "virtual addresses");
            s += boxHTML(280, 20, 220, 44, st.f || "no new frame", st.fs || "n-idle", "physical RAM");
            s += edgeHTML(242, 42, 278, 42, st.e || "e-idle");
            s += boxHTML(20, 108, 220, 40, st.vsz || "VmSize: small", st.vs || "n-idle");
            s += boxHTML(280, 108, 220, 40, st.rss || "VmRSS: ~12000 kB", st.ss || "n-idle");
            s += capHTML(260, 180, st.cap || "");
            return svgHTML(520, 192, s);
        };
        const big = { r: "4 GiB region", rs: "n-cmp", vsz: "VmSize: ~4200000" };
        return [
            { stage: draw({ cap: "before mmap" }), note: "Two counters matter. <code>VmSize</code> (VSZ) counts reserved addresses. <code>VmRSS</code> (RSS) counts pages really held in RAM." },
            { stage: draw({ ...big, vsz: "VmSize: small", rs: "n-act", cap: "mmap(-1, 4 * 1024 ** 3)" }), note: "The program asks <code>mmap</code> for 4 GiB. The kernel only notes that this address range is now valid." },
            { stage: draw({ ...big, vs: "n-act", cap: "the promise" }), note: "<code>VmSize</code> jumps to about <code>4200000</code> kB, the size of the promise." },
            { stage: draw({ ...big, ss: "n-done", cap: "the reality" }), note: "<code>VmRSS</code> is still about <code>12000</code> kB. No frame was given to the region, so it costs no RAM." },
            { stage: draw({ ...big, rs: "n-act", cap: "region[0] = 1" }), note: "Now the program writes one byte. That page has no frame yet, so the access causes a page fault." },
            { stage: draw({ ...big, f: "one 4 KB frame", fs: "n-act", e: "e-act", cap: "fault handled" }), note: "The kernel finds one free 4 KB frame, maps it at that page, and lets the write continue." },
            { stage: draw({ ...big, f: "one 4 KB frame", fs: "n-done", e: "e-done", rss: "VmRSS: ~12004 kB", ss: "n-act", cap: "up by 4 kB, not 4 GiB" }), note: "<code>VmRSS</code> rises by 4 kB to about <code>12004</code>. Only the touched page uses memory." },
            { stage: draw({ r: "12 GB VSZ", rs: "n-cmp", f: "8 GB machine", fs: "n-done", e: "e-done", vsz: "untouched pages", vs: "n-cmp", rss: "no swapping", ss: "n-done", cap: "the same effect at your scale" }), note: "So 12 GB of VSZ on 8 GB is fine: untouched pages, mapped files and shared libraries all raise VSZ without filling RAM." },
            { stage: draw({ r: "12 GB VSZ", rs: "n-cmp", f: "check RSS, PSS", fs: "n-done", e: "e-done", vsz: "VSZ: promise", vs: "n-cmp", rss: "RSS: real use", ss: "n-done" }), note: "<b>Conclusion.</b> Only resident pages use RAM. Watch RSS, not VSZ, and since RSS counts shared pages in full, use PSS for a fairer figure." },
        ];
    },
};

VIZ["q-7-array-vs-list"] = {
    title: "Summing an array and a linked list",
    legend: [["lg-act", "cache miss"], ["lg-done", "read from cache"], ["lg-cmp", "in cache, not read yet"], ["lg-idle", "in RAM only"]],
    build() {
        const array = (read, loaded, miss, cap) => {
            let s = capHTML(260, 14, "array: one 64-byte line = 16 ints");
            for (let i = 0; i < 16; i++) {
                const state = i === miss ? "n-act" : i < read ? "n-done" : i < loaded ? "n-cmp" : "n-idle";
                s += boxHTML(12 + (i % 8) * 62, 26 + Math.floor(i / 8) * 46, 56, 36, `a[${i}]`, state);
            }
            s += capHTML(260, 136, cap);
            return svgHTML(520, 148, s);
        };
        const spots = [[30, 26], [350, 96], [190, 26], [50, 110]];
        const list = (n, cap) => {
            let s = capHTML(260, 14, "linked list: nodes scattered in RAM");
            spots.forEach(([x, y], i) => {
                if (i && i < n) s += edgeHTML(spots[i - 1][0] + 60, spots[i - 1][1] + 18, x + 60, y + 18, "e-done");
            });
            spots.forEach(([x, y], i) => {
                s += boxHTML(x, y, 120, 36, `node ${i + 1}`, i === n - 1 ? "n-act" : i < n ? "n-done" : "n-idle");
            });
            s += capHTML(260, 170, cap);
            return svgHTML(520, 182, s);
        };
        return [
            { stage: array(0, 0, -1, "nothing cached yet"), note: "Both sums visit a million integers, so both are O(n). What differs is how often the CPU must wait for RAM, about <code>100 ns</code> per miss." },
            { stage: array(0, 16, 0, "misses so far: 1"), note: "Reading <code>a[0]</code> misses. The CPU fetches its whole 64-byte line, which also brings <code>a[1]</code> to <code>a[15]</code>." },
            { stage: array(8, 16, -1, "misses so far: 1"), note: "The next reads are already in the cache. No waiting." },
            { stage: array(16, 16, -1, "misses so far: 1"), note: "All 16 integers are read for a single miss: 1 miss, then 15 hits." },
            { stage: array(16, 16, -1, "million ints: at most 62,500 misses"), note: "So a million integers cost at most 62,500 misses. The prefetcher sees the straight pattern and hides most of those too." },
            { stage: list(1, "misses so far: 1"), note: "Now the list. Reading the first node misses, and the line it brings in need not hold the next node." },
            { stage: list(2, "misses so far: 2"), note: "Node 2's address is stored inside node 1, so its load could not start early. It is somewhere else and misses again." },
            { stage: list(3, "misses so far: 3"), note: "Node 3 is the same story: wait for one node, learn the next address, wait again." },
            { stage: list(4, "million nodes: up to 1,000,000 misses"), note: "Nearly every step can miss. At 100 ns each, a million misses is about 0.1 s of waiting." },
            { stage: array(16, 16, -1, "1 miss per 16, not per element"), note: "<b>Conclusion.</b> Same O(n), very different speed. Data packed side by side shares cache lines and can be prefetched; pointer chasing pays a wait at almost every element." },
        ];
    },
};

VIZ["q-8-bounded-buffer"] = {
    title: "A bounded buffer of 4 slots",
    legend: [["lg-act", "working now"], ["lg-done", "item in slot"], ["lg-out", "blocked"], ["lg-idle", "empty"]],
    build() {
        const draw = (slots, st) => {
            let s = boxHTML(20, 14, 150, 42, "producer", st.p || "n-idle");
            s += boxHTML(350, 14, 150, 42, "consumer", st.c || "n-idle");
            s += edgeHTML(95, 58, 130, 92, st.e1 || "e-idle");
            s += edgeHTML(390, 92, 425, 58, st.e2 || "e-idle");
            slots.forEach((v, i) => {
                s += boxHTML(44 + i * 110, 96, 102, 42, v, i === st.hot ? "n-act" : v ? "n-done" : "n-idle", `slot ${i}`);
            });
            s += boxHTML(20, 176, 150, 36, `empty = ${st.em}`, "n-idle");
            s += boxHTML(185, 176, 150, 36, `full = ${st.fu}`, "n-idle");
            s += boxHTML(350, 176, 150, 36, `total = ${st.t}`, "n-idle");
            return svgHTML(520, 224, s);
        };
        return [
            { stage: draw(["", "", "", ""], { em: 4, fu: 0, t: 0 }), note: "The buffer has <code>N = 4</code> slots. <code>empty</code> counts free slots, <code>full</code> counts waiting items. Suppose the producer is faster than the consumer." },
            { stage: draw(["1", "", "", ""], { p: "n-act", e1: "e-act", hot: 0, em: 3, fu: 1, t: 0 }), note: "The producer claims a free slot with <code>sem_wait(&amp;empty)</code>, locks, stores <code>1</code>, unlocks and posts <code>full</code>." },
            { stage: draw(["1", "2", "", ""], { p: "n-act", e1: "e-act", hot: 1, em: 2, fu: 2, t: 0 }), note: "It adds <code>2</code> before the consumer has taken anything." },
            { stage: draw(["1", "2", "3", "4"], { p: "n-act", e1: "e-act", hot: 3, em: 0, fu: 4, t: 0 }), note: "Items <code>3</code> and <code>4</code> fill the buffer. <code>empty</code> is now <code>0</code>." },
            { stage: draw(["1", "2", "3", "4"], { p: "n-out", em: 0, fu: 4, t: 0 }), note: "A producer with a fifth item would now sleep in <code>sem_wait(&amp;empty)</code>. That is back-pressure: the queue cannot grow." },
            { stage: draw(["", "2", "3", "4"], { c: "n-act", e2: "e-act", em: 1, fu: 3, t: 1 }), note: "The consumer takes <code>1</code> and posts <code>empty</code>. That post is what would wake a blocked producer." },
            { stage: draw(["", "", "3", "4"], { c: "n-act", e2: "e-act", em: 2, fu: 2, t: 3 }), note: "It takes <code>2</code>, so the total is <code>3</code>." },
            { stage: draw(["", "", "", "4"], { c: "n-act", e2: "e-act", em: 3, fu: 1, t: 6 }), note: "It takes <code>3</code>, so the total is <code>6</code>." },
            { stage: draw(["", "", "", ""], { c: "n-act", e2: "e-done", em: 4, fu: 0, t: 10 }), note: "It takes <code>4</code>. The buffer is empty again and the program prints <code>sum=10</code>." },
            { stage: draw(["", "", "", ""], { p: "n-done", c: "n-done", em: 4, fu: 0, t: 10 }), note: "<b>Conclusion.</b> A bound turns a speed mismatch into waiting by the producer. Without it, even a 1% faster producer grows the queue until the OOM killer ends the process." },
        ];
    },
};

VIZ["q-9-lock-order"] = {
    title: "Opposite transfers: deadlock, then lock ordering",
    legend: [["lg-act", "acting now"], ["lg-cmp", "held or waiting"], ["lg-out", "deadlocked"], ["lg-done", "finished"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(20, 20, 170, 44, "thread 1", st.t1 || "n-idle", "moves A to B");
            s += boxHTML(330, 20, 170, 44, "thread 2", st.t2 || "n-idle", "moves B to A");
            s += boxHTML(20, 150, 170, 44, st.a || "lock A: free", st.as || "n-idle");
            s += boxHTML(330, 150, 170, 44, st.b || "lock B: free", st.bs || "n-idle");
            s += edgeHTML(105, 84, 105, 148, st.e1a || "e-idle");
            s += edgeHTML(175, 84, 345, 148, st.e1b || "e-idle");
            s += edgeHTML(415, 84, 415, 148, st.e2b || "e-idle");
            s += edgeHTML(345, 84, 175, 148, st.e2a || "e-idle");
            s += capHTML(260, 226, st.cap);
            return svgHTML(520, 238, s);
        };
        const cross = { a: "A: thread 1", as: "n-cmp", b: "B: thread 2", bs: "n-cmp", e1a: "e-done", e2b: "e-done" };
        const rule = "rule: smaller account ID first";
        return [
            { stage: draw({ cap: "rule: source first" }), note: "Both threads run the same code: lock the source, then the destination. But the source differs for each call." },
            { stage: draw({ t1: "n-act", a: "A: thread 1", as: "n-cmp", e1a: "e-act", cap: "rule: source first" }), note: "Thread 1 locks its source, <code>A</code>." },
            { stage: draw({ ...cross, t2: "n-act", e2b: "e-act", cap: "rule: source first" }), note: "Before thread 1 gets further, thread 2 locks its source, <code>B</code>." },
            { stage: draw({ ...cross, t1: "n-cmp", e1b: "e-act", cap: "thread 1 wants B" }), note: "Thread 1 now asks for <code>B</code>. Thread 2 holds it, so thread 1 waits." },
            { stage: draw({ ...cross, t1: "n-out", t2: "n-out", e1b: "e-act", e2a: "e-act", as: "n-out", bs: "n-out", cap: "circular wait: deadlock" }), note: "Thread 2 asks for <code>A</code> and waits too. Each holds what the other needs, so neither ever continues." },
            { stage: draw({ cap: rule }), note: "Fix: order by something fixed. Assume <code>A</code> has the smaller ID, so <b>both</b> threads lock <code>A</code> first, whichever way the money moves." },
            { stage: draw({ t1: "n-act", a: "A: thread 1", as: "n-cmp", e1a: "e-act", cap: rule }), note: "Thread 1 locks <code>A</code>." },
            { stage: draw({ t1: "n-act", t2: "n-cmp", a: "A: thread 1", as: "n-cmp", e1a: "e-done", e2a: "e-act", cap: rule }), note: "Thread 2 also wants <code>A</code> first. It waits while holding nothing, so it blocks nobody." },
            { stage: draw({ t1: "n-act", t2: "n-cmp", a: "A: thread 1", as: "n-cmp", b: "B: thread 1", bs: "n-cmp", e1a: "e-done", e1b: "e-act", cap: rule }), note: "<code>B</code> is free, so thread 1 gets it and moves the money." },
            { stage: draw({ t1: "n-done", t2: "n-act", a: "A: thread 2", as: "n-cmp", e2a: "e-act", cap: rule }), note: "Thread 1 releases both locks, and thread 2 gets <code>A</code>." },
            { stage: draw({ t1: "n-done", t2: "n-act", a: "A: thread 2", as: "n-cmp", b: "B: thread 2", bs: "n-cmp", e2a: "e-done", e2b: "e-act", cap: rule }), note: "Thread 2 locks <code>B</code> and does its transfer." },
            { stage: draw({ t1: "n-done", t2: "n-done", cap: "both transfers completed" }), note: "<b>Conclusion.</b> A global lock order breaks circular wait. Order by a fixed property such as account ID, never by a role like source or destination." },
        ];
    },
};

VIZ["q-10-pipeline"] = {
    title: "Building a pipeline: one pipe, two forks",
    legend: [["lg-act", "acting now"], ["lg-cmp", "data or waiting"], ["lg-done", "finished"], ["lg-idle", "idle"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(185, 14, 150, 40, "parent", st.p || "n-idle", st.pf || "");
            s += boxHTML(10, 110, 140, 44, st.c1 || "no child 1", st.s1 || "n-idle", st.f1 || "");
            s += boxHTML(190, 110, 140, 44, st.pipe || "no pipe", st.ps || "n-idle", "kernel buffer");
            s += boxHTML(370, 110, 140, 44, st.c2 || "no child 2", st.s2 || "n-idle", st.f2 || "");
            s += edgeHTML(152, 132, 188, 132, st.e1 || "e-idle");
            s += edgeHTML(332, 132, 368, 132, st.e2 || "e-idle");
            s += boxHTML(370, 196, 140, 36, st.out || "terminal", st.os || "n-idle");
            s += edgeHTML(440, 172, 440, 194, st.e3 || "e-idle");
            return svgHTML(520, 244, s);
        };
        const both = { pipe: "empty", pf: "holds r, w", c1: "child 1", c2: "child 2" };
        const wired = { pipe: "empty", c1: "printf", c2: "wc -l", f1: "stdout: pipe", f2: "stdin: pipe", e1: "e-done", e2: "e-done" };
        return [
            { stage: draw({ p: "n-act" }), note: "The code plays the shell, with <code>printf</code> in the place of <code>ls</code>. The goal is to connect its output to <code>wc -l</code>." },
            { stage: draw({ p: "n-act", pipe: "empty", ps: "n-act", pf: "holds r, w" }), note: "<code>os.pipe()</code> creates a kernel buffer with a read end <code>r</code> and a write end <code>w</code>." },
            { stage: draw({ ...both, c2: "no child 2", s1: "n-act", f1: "has r, w" }), note: "First fork. Child 1 gets copies of both descriptors." },
            { stage: draw({ ...both, s2: "n-act", f1: "has r, w", f2: "has r, w" }), note: "Second fork. Child 2 gets copies too, so three processes now hold the pipe's ends." },
            { stage: draw({ ...both, c1: "printf", s1: "n-act", f1: "stdout: pipe", e1: "e-act", f2: "has r, w" }), note: "Child 1 closes <code>r</code>, does <code>dup2(w, 1)</code>, closes <code>w</code> and execs <code>printf</code>. Its standard output is now the pipe." },
            { stage: draw({ ...wired, pf: "holds r, w", s2: "n-act", e2: "e-act" }), note: "Child 2 closes <code>w</code>, does <code>dup2(r, 0)</code>, closes <code>r</code> and execs <code>wc -l</code>. Its standard input is now the pipe." },
            { stage: draw({ ...wired, p: "n-act", pf: "closed r, w" }), note: "The parent closes both ends. This is essential: while any write end stays open, <code>wc</code> can never see end of file." },
            { stage: draw({ ...wired, pf: "closed r, w", s1: "n-act", s2: "n-cmp", pipe: "a b c", ps: "n-cmp", e1: "e-act" }), note: "<code>printf</code> writes three lines, <code>a</code>, <code>b</code> and <code>c</code>, into the buffer." },
            { stage: draw({ ...wired, pf: "closed r, w", s1: "n-done", f1: "exited", s2: "n-act", pipe: "read: a b c", e2: "e-act" }), note: "<code>printf</code> exits, closing the last write end. <code>wc</code> reads the lines and then gets end of file." },
            { stage: draw({ ...wired, pf: "closed r, w", s1: "n-done", f1: "exited", s2: "n-act", pipe: "drained", out: "3", os: "n-done", e3: "e-act" }), note: "<code>wc -l</code> counts the lines and prints <code>3</code> to the terminal, which it still has as standard output." },
            { stage: draw({ ...wired, p: "n-done", pf: "waited twice", s1: "n-done", f1: "exited", s2: "n-done", f2: "exited", pipe: "gone", out: "3", os: "n-done", e3: "e-done" }), note: "<b>Conclusion.</b> A pipeline is <code>pipe</code>, two forks, <code>dup2</code> onto 1 and 0, then exec. Close every unused end, and the parent waits for both children." },
        ];
    },
};

VIZ["q-11-deleted-open-log"] = {
    title: "A deleted log that still fills the disk",
    legend: [["lg-act", "changing now"], ["lg-cmp", "still referenced"], ["lg-out", "problem"], ["lg-done", "reclaimed"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(20, 20, 190, 44, st.name || "access.log", st.ns || "n-idle", "name in /var/log");
            s += boxHTML(310, 20, 190, 44, "nginx, fd 7", st.p || "n-cmp", "PID 1234");
            s += edgeHTML(150, 84, 215, 112, st.e1 || "e-done");
            s += edgeHTML(370, 84, 305, 112, st.e2 || "e-done");
            s += boxHTML(165, 116, 190, 44, "inode 8421", st.i || "n-cmp", `links ${st.links}, opens 1`);
            s += boxHTML(20, 198, 190, 40, `data: ${st.size}`, st.d || "n-cmp");
            s += boxHTML(310, 198, 190, 40, `df: ${st.df}`, st.f || "n-out");
            s += capHTML(260, 262, st.cap || "");
            return svgHTML(520, 274, s);
        };
        const gone = { name: "(removed)", ns: "n-out", e1: "e-idle", links: 0, size: "40 GB", df: "100% full" };
        return [
            { stage: draw({ links: 1, size: "40 GB", df: "100% full" }), note: "The 40 GB log has two things pointing at its inode: the directory entry, and descriptor 7 held open by <code>nginx</code>." },
            { stage: draw({ links: 1, size: "40 GB", df: "100% full", ns: "n-act", cap: "rm access.log" }), note: "You run <code>rm</code> on the log. It works on the name, not on the data." },
            { stage: draw({ ...gone, i: "n-act", cap: "name removed" }), note: "The directory entry is gone and the link count drops to <code>0</code>." },
            { stage: draw({ ...gone, p: "n-act", e2: "e-act", cap: "the file is still open" }), note: "<code>nginx</code> still has it open, so the kernel must keep the inode and its blocks. <code>df</code> still counts them." },
            { stage: draw({ ...gone, p: "n-act", cap: "lsof +L1" }), note: "<code>lsof +L1</code> lists open files with no name left: PID <code>1234</code>, descriptor <code>7w</code>, link count <code>0</code>, marked <code>(deleted)</code>." },
            { stage: draw({ ...gone, p: "n-cmp", e2: "e-act", i: "n-act", cap: ": > /proc/1234/fd/7" }), note: "Without restarting anything, open the file through <code>/proc/1234/fd/7</code> and truncate it." },
            { stage: draw({ ...gone, size: "0 bytes", d: "n-done", f: "n-out", cap: "blocks released" }), note: "The file's length becomes 0, so its data blocks are released even though it is still open." },
            { stage: draw({ ...gone, size: "0 bytes", d: "n-done", df: "space back", f: "n-done", cap: "nginx keeps running" }), note: "<code>df</code> shows the space again, and <code>nginx</code> never stopped." },
            { stage: draw({ ...gone, size: "0 bytes", d: "n-done", df: "space back", f: "n-done", p: "n-act", cap: "or: restart or signal to reopen logs" }), note: "Where you can, restart or signal the daemon so it reopens its log. The nameless file is then closed and removed for good." },
            { stage: draw({ ...gone, name: "rm = unlink", ns: "n-idle", size: "0 bytes", d: "n-done", df: "space back", f: "n-done", p: "n-done", i: "n-done" }), note: "<b>Conclusion.</b> <code>rm</code> removes a name. Space is freed only when no links <b>and</b> no open descriptors remain, or when the content is truncated." },
        ];
    },
};

/* ---- Case study: the log collector ---- */

VIZ["case-log-backpressure"] = {
    title: "Log collector: a slow disk, then a clean stop",
    legend: [["lg-act", "working now"], ["lg-cmp", "holding data"], ["lg-out", "blocked"], ["lg-done", "finished"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(10, 40, 120, 48, "workers", st.w || "n-idle", st.ws || "3 processes");
            s += boxHTML(190, 40, 120, 48, "pipe", st.p || "n-idle", st.ps || "empty");
            s += boxHTML(370, 40, 120, 48, "queue", st.q || "n-idle", st.qs || "0 of 1000");
            s += boxHTML(550, 40, 120, 48, "writer", st.wr || "n-idle", st.wrs || "waiting");
            s += edgeHTML(132, 64, 188, 64, st.e1 || "e-idle");
            s += edgeHTML(312, 64, 368, 64, st.e2 || "e-idle");
            s += edgeHTML(492, 64, 548, 64, st.e3 || "e-idle");
            s += boxHTML(550, 148, 120, 48, "disk", st.d || "n-idle", st.ds || "fsynced: 0");
            s += edgeHTML(610, 90, 610, 146, st.e4 || "e-idle");
            s += capHTML(280, 178, st.cap);
            return svgHTML(680, 210, s);
        };
        return [
            { stage: draw({ w: "n-act", e1: "e-act", p: "n-cmp", ps: "a few lines", cap: "normal: one write per line" }),
              note: "Each worker sends one whole line with one <code>write</code>. The line is under <code>PIPE_BUF</code>, so it arrives unmixed." },
            { stage: draw({ e2: "e-act", q: "n-cmp", qs: "100 of 1000", wr: "n-act", wrs: "batch of 100", cap: "the reader empties the pipe" }),
              note: "The reader moves lines into the queue. The writer takes a batch of 100." },
            { stage: draw({ q: "n-cmp", qs: "0 of 1000", wr: "n-act", wrs: "fsync", e4: "e-act", d: "n-act", ds: "fsynced: 100", cap: "one wait for 100 lines" }),
              note: "The writer writes the batch and calls <code>fsync</code> once. Now these 100 lines survive a power cut." },
            { stage: draw({ w: "n-act", e1: "e-act", e2: "e-act", q: "n-cmp", qs: "600 of 1000", wr: "n-out", wrs: "fsync is slow", d: "n-cmp", ds: "fsynced: 100", cap: "the disk slows down" }),
              note: "The disk slows down. The writer waits in <code>fsync</code> while the queue keeps growing." },
            { stage: draw({ w: "n-act", e1: "e-act", q: "n-out", qs: "1000 of 1000", p: "n-cmp", ps: "filling", wr: "n-out", wrs: "fsync is slow", ds: "fsynced: 100", cap: "queue full: the reader blocks" }),
              note: "The queue reaches its limit. The reader blocks in <code>put</code>, so nothing empties the pipe." },
            { stage: draw({ w: "n-out", ws: "blocked", p: "n-out", ps: "64 KB full", q: "n-out", qs: "1000 of 1000", wr: "n-out", wrs: "fsync is slow", ds: "fsynced: 100", cap: "back-pressure reaches the source" }),
              note: "The pipe fills too, and the workers block in <code>write</code>. Memory use stays bounded." },
            { stage: draw({ w: "n-act", e1: "e-act", p: "n-cmp", ps: "draining", e2: "e-act", q: "n-cmp", qs: "900 of 1000", wr: "n-act", wrs: "batch of 100", e4: "e-act", d: "n-act", ds: "fsynced: 200", cap: "the disk recovers" }),
              note: "The disk recovers. Space appears in the queue, then in the pipe, and the workers continue." },
            { stage: draw({ w: "n-cmp", ws: "told to stop", p: "n-cmp", ps: "last lines", q: "n-cmp", qs: "300 of 1000", wr: "n-act", wrs: "batch of 100", ds: "fsynced: 900", cap: "SIGTERM arrives" }),
              note: "<code>SIGTERM</code> arrives. The collector tells the workers to stop and keeps reading." },
            { stage: draw({ w: "n-done", ws: "exited", p: "n-done", ps: "end of file", e2: "e-act", q: "n-cmp", qs: "100 of 1000", wr: "n-act", wrs: "batch of 100", ds: "fsynced: 1100", cap: "all write ends are closed" }),
              note: "The workers exit. The reader gets end of file, so no line is left in the pipe." },
            { stage: draw({ w: "n-done", ws: "exited", p: "n-done", ps: "closed", qs: "0 of 1000", wr: "n-act", wrs: "last batch", e4: "e-act", d: "n-act", ds: "fsynced: 1200", cap: "empty the queue, sync, exit" }),
              note: "The writer drains the queue and syncs the last batch. Only then does the collector exit." },
            { stage: draw({ w: "n-done", ws: "exited", p: "n-done", ps: "closed", q: "n-done", qs: "0 of 1000", wr: "n-done", wrs: "exited", d: "n-done", ds: "fsynced: 1200", cap: "nothing left in memory" }),
              note: "<b>Conclusion.</b> Limits turn a slow disk into waiting, not growth. A clean stop empties the pipe and queue and ends with <code>fsync</code>." },
        ];
    },
};


/* ---- question animations, batch 2 ---- */

VIZ["q-12-epoll-idle-sockets"] = {
    title: "One thread, 100,000 sockets",
    legend: [["lg-act", "working now"], ["lg-cmp", "waiting"], ["lg-done", "served"], ["lg-out", "costly"], ["lg-idle", "idle"]],
    build() {
        const draw = (st) => {
            let s = capHTML(260, 14, "100,000 connections (6 shown)");
            for (let i = 0; i < 6; i++) {
                s += boxHTML(12 + i * 84, 24, 76, 36, `sock ${i + 1}`, (st.socks || [])[i] || "n-idle");
            }
            s += edgeHTML(260, 66, 260, 96, st.e1 || "e-idle");
            s += boxHTML(150, 100, 220, 40, st.k || "kernel", st.ks || "n-idle");
            s += edgeHTML(260, 146, 260, 176, st.e2 || "e-idle");
            s += boxHTML(150, 180, 220, 40, st.t || "one thread", st.ts || "n-idle");
            s += capHTML(260, 246, st.cap);
            return svgHTML(520, 256, s);
        };
        const C = "n-cmp", A = "n-act", D = "n-done", O = "n-out", I = "n-idle";
        const all = [C, C, C, C, C, C];
        return [
            { stage: draw({ cap: "most connections are idle" }), note: "A server holds 100,000 open connections. At any instant most of them are only waiting for bytes from the network." },
            { stage: draw({ socks: [O, O, O, O, O, O], t: "100,000 threads", ts: O, cap: "thread per connection" }), note: "With a thread per connection, each idle socket still ties up a thread with its own stack, and the kernel has many threads to switch between." },
            { stage: draw({ t: "one thread", ts: A, k: "epoll / kqueue", e2: "e-act", cap: "register all sockets once" }), note: "Instead, one thread registers all 100,000 sockets with the kernel using <code>epoll</code> or <code>kqueue</code>." },
            { stage: draw({ socks: all, t: "asleep", ts: C, k: "watching all", ks: A, e1: "e-act", cap: "no CPU used while idle" }), note: "The thread then sleeps. The kernel watches the sockets for it, so the idle ones need no thread of their own." },
            { stage: draw({ socks: [C, A, C, C, A, C], t: "asleep", ts: C, k: "2 ready", ks: A, e1: "e-act", cap: "bytes arrive" }), note: "Bytes arrive on a few sockets, here <code>2</code> and <code>5</code>. The kernel marks just those as ready." },
            { stage: draw({ socks: [C, A, C, C, A, C], t: "wakes up", ts: A, k: "ready: 2, 5", ks: D, e2: "e-act", cap: "only ready sockets returned" }), note: "The kernel wakes the thread and hands back only the ready sockets, not all 100,000." },
            { stage: draw({ socks: [C, A, C, C, I, C], t: "serve sock 2", ts: A, k: "ready: 5 left", cap: "no blocking: data is there" }), note: "The thread reads from socket 2. The bytes are already there, so the read does not make it wait." },
            { stage: draw({ socks: [C, D, C, C, A, C], t: "serve sock 5", ts: A, k: "ready: 5", cap: "same thread, no switch" }), note: "The same thread moves straight on to socket 5. No context switch to another thread was needed." },
            { stage: draw({ socks: all, t: "asleep again", ts: C, k: "watching all", ks: A, e1: "e-act", cap: "loop back" }), note: "With nothing left to do, the thread asks the kernel again and sleeps. This loop repeats for as long as the server runs." },
            { stage: draw({ socks: all, t: "one thread", ts: D, k: "epoll / kqueue", ks: D, cap: "work follows active sockets" }), note: "<b>Conclusion.</b> Idle connections cost no thread. One thread does work only for sockets that have bytes, avoiding 100,000 stacks and constant switching." },
        ];
    },
};

VIZ["q-13-shared-kernel"] = {
    title: "One kernel bug: containers compared with VMs",
    legend: [["lg-act", "acting now"], ["lg-cmp", "a boundary"], ["lg-out", "compromised"], ["lg-done", "still safe"], ["lg-idle", "idle"]],
    build() {
        const draw = (vm, st) => {
            const [a, b, k, h] = st.s || [];
            let s = boxHTML(30, 14, 210, 42, vm ? "guest A" : "container A", a || "n-idle");
            s += boxHTML(280, 14, 210, 42, vm ? "guest B" : "container B", b || "n-idle");
            if (vm) {
                s += boxHTML(30, 84, 210, 42, "guest kernel A", k || "n-idle");
                s += boxHTML(280, 84, 210, 42, "guest kernel B", st.kb || "n-idle");
                s += boxHTML(30, 154, 460, 42, "hypervisor", h || "n-idle");
                s += edgeHTML(135, 58, 135, 82, st.e1 || "e-idle") + edgeHTML(135, 128, 135, 152, st.e2 || "e-idle");
            } else {
                s += boxHTML(30, 154, 460, 42, "one shared host kernel", k || "n-idle");
                s += edgeHTML(135, 58, 135, 152, st.e1 || "e-idle") + edgeHTML(385, 58, 385, 152, st.e3 || "e-idle");
            }
            s += capHTML(260, 226, st.cap);
            return svgHTML(520, 236, s);
        };
        const A = "n-act", C = "n-cmp", D = "n-done", O = "n-out";
        return [
            { stage: draw(false, { cap: "two containers on one host" }), note: "Containers on one host have separate namespaces and cgroups, but they all run on the same host kernel." },
            { stage: draw(false, { s: ["n-act", "n-act", "n-cmp"], e1: "e-act", e3: "e-act", cap: "every syscall goes to the host" }), note: "Every system call from either container goes directly into that one kernel." },
            { stage: draw(false, { s: [O, null, A], e1: "e-act", cap: "attacker in A uses a kernel bug" }), note: "An attacker in container A finds a vulnerability that a syscall can reach, and uses it against the kernel." },
            { stage: draw(false, { s: [O, null, O], e1: "e-act", cap: "the kernel is taken over" }), note: "The attack succeeds. The code now runs in the kernel that enforces the namespaces and limits." },
            { stage: draw(false, { s: [O, O, O], e3: "e-act", cap: "every container is exposed" }), note: "One bug was enough: container B, and every other container on the machine, is now reachable." },
            { stage: draw(true, { s: [null, null, C, C], kb: C, cap: "now two virtual machines" }), note: "Put the same two workloads in VMs. Each has its own guest kernel, and a hypervisor sits below them." },
            { stage: draw(true, { s: [O, null, A], e1: "e-act", cap: "the same kind of attack" }), note: "The attacker in guest A uses a syscall bug again. This time it only reaches guest kernel A." },
            { stage: draw(true, { s: [O, D, O, C], kb: D, e1: "e-act", cap: "guest B is not affected yet" }), note: "Guest kernel A falls. Guest B has a different kernel, so it is not reached." },
            { stage: draw(true, { s: [O, D, O, A], kb: D, e2: "e-act", cap: "a second escape is needed" }), note: "To get further, the attacker must now also escape the hypervisor. That is a second boundary to break." },
            { stage: draw(true, { s: [O, D, O, D], kb: D, cap: "hypervisor holds: damage stays in A" }), note: "If the hypervisor holds, the damage stays inside one VM." },
            { stage: draw(true, { s: [null, null, D, D], kb: D, cap: "Firecracker, Kata, gVisor" }), note: "<b>Conclusion.</b> A container shares the host kernel, so one kernel bug can free it. For untrusted tenants use stronger isolation: Firecracker, Kata Containers or gVisor." },
        ];
    },
};

VIZ["q-15-two-checks"] = {
    title: "Trying to jump into the middle of the kernel",
    legend: [["lg-act", "happening now"], ["lg-cmp", "a check"], ["lg-done", "allowed"], ["lg-out", "rejected"], ["lg-idle", "not reached"]],
    build() {
        const draw = (st) => {
            let s = bandHTML(10, 8, 500, 84, "USER MODE - ring 3");
            s += bandHTML(10, 112, 500, 150, "KERNEL MODE - ring 0");
            s += boxHTML(160, 36, 200, 40, st.p || "program", st.ps || "n-idle");
            s += edgeHTML(200, 80, 130, 146, st.e1 || "e-idle");
            s += edgeHTML(320, 80, 390, 146, st.e2 || "e-idle");
            s += boxHTML(30, 150, 210, 40, st.m || "middle of a function", st.ms || "n-idle", "supervisor-only page");
            s += boxHTML(280, 150, 210, 40, st.en || "fixed entry point", st.es || "n-idle", "set by ring 0 only");
            s += boxHTML(280, 212, 210, 36, st.h || "handler", st.hs || "n-idle");
            return svgHTML(520, 270, s);
        };
        return [
            { stage: draw({ ps: "n-act" }), note: "A program in ring 3 wants to run kernel code, but from a spot of its own choosing: the middle of a function." },
            { stage: draw({ p: "plain jmp", ps: "n-act", e1: "e-act", ms: "n-cmp" }), note: "First it tries a plain <code>jmp</code> to the kernel address. The page table is consulted before anything runs there." },
            { stage: draw({ p: "plain jmp", ps: "n-out", m: "page fault", ms: "n-out" }), note: "Check 1: the page is supervisor-only, or not mapped at all. The jump faults before a single instruction runs." },
            { stage: draw({ p: "syscall", ps: "n-act", es: "n-cmp" }), note: "So it uses the legal door: <code>syscall</code>. Only <code>syscall</code>, <code>int</code> or an exception can raise the privilege level." },
            { stage: draw({ p: "request number", ps: "n-act", es: "n-cmp" }), note: "The program may choose the request number. It may not choose the address: the destination comes from a register or table that only ring 0 can write." },
            { stage: draw({ p: "trap", ps: "n-cmp", e2: "e-act", es: "n-act" }), note: "Check 2: the CPU switches to ring 0 and jumps to the entry point the kernel set at boot." },
            { stage: draw({ p: "waiting", ps: "n-cmp", es: "n-done", h: "check arguments", hs: "n-act" }), note: "From there the kernel picks the handler by the request number and validates every argument." },
            { stage: draw({ p: "gets result", ps: "n-done", es: "n-done", h: "handler done", hs: "n-done" }), note: "The kernel does the work and returns to ring 3. The program never steered where kernel execution began." },
            { stage: draw({ p: "both checks", ps: "n-done", m: "jmp blocked", ms: "n-done", es: "n-done", h: "args checked", hs: "n-done" }), note: "<b>Conclusion.</b> Supervisor-only pages stop direct jumps, and fixed entry points control the one legal way in. Remove either check and the other is worthless." },
        ];
    },
};

VIZ["q-16-buffered-lines"] = {
    title: "200,000 lines: a syscall each, or batched",
    legend: [["lg-act", "working now"], ["lg-cmp", "waiting in buffer"], ["lg-done", "finished"], ["lg-idle", "idle"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(20, 16, 200, 42, st.loop || "200,000 lines", st.l || "n-idle");
            s += boxHTML(300, 16, 200, 42, st.buf || "no buffer", st.b || "n-idle", "user space");
            s += bandHTML(10, 92, 500, 100, "KERNEL");
            s += edgeHTML(120, 62, 120, 126, st.e1 || "e-idle");
            s += edgeHTML(400, 78, 400, 126, st.e2 || "e-idle");
            s += boxHTML(20, 130, 200, 42, "write()", st.w || "n-idle");
            s += boxHTML(300, 130, 200, 42, "page cache", st.c || "n-idle");
            s += edgeHTML(224, 151, 296, 151, st.e3 || "e-idle");
            s += capHTML(260, 224, st.cap);
            return svgHTML(520, 234, s);
        };
        return [
            { stage: draw({ cap: "each line: the quick brown fox" }), note: "Write the same 200,000 lines two ways and count how often the program enters the kernel." },
            { stage: draw({ loop: "line 1", l: "n-act", w: "n-act", e1: "e-act", cap: "unbuffered: syscalls 1" }), note: "Unbuffered: <code>os.write</code> sends line 1 to the kernel at once. That is one boundary crossing." },
            { stage: draw({ loop: "line 1", w: "n-done", c: "n-act", e3: "e-act", cap: "unbuffered: syscalls 1" }), note: "The kernel puts the line in the page cache and returns. The disk is not what the program waits for." },
            { stage: draw({ loop: "line 2", l: "n-act", w: "n-act", e1: "e-act", c: "n-done", cap: "unbuffered: syscalls 2" }), note: "Line 2 crosses the boundary again, and so does every later line." },
            { stage: draw({ loop: "all written", l: "n-done", w: "n-done", c: "n-done", cap: "unbuffered: about 200,000" }), note: "At the end the unbuffered loop has made about <code>200,000</code> syscalls, one per line." },
            { stage: draw({ loop: "line 1", l: "n-act", buf: "1 line held", b: "n-cmp", cap: "buffered: syscalls 0" }), note: "Buffered: <code>f.write</code> only copies the line into a buffer in user space. The kernel is not entered." },
            { stage: draw({ loop: "more lines", l: "n-act", buf: "buffer filling", b: "n-cmp", cap: "buffered: syscalls 0" }), note: "More lines collect in the buffer, each as cheap as a memory copy." },
            { stage: draw({ loop: "paused", buf: "buffer full", b: "n-act", e2: "e-act", c: "n-act", cap: "buffered: syscalls 1" }), note: "When the buffer is full, one <code>write()</code> carries the whole chunk, 4-8 KB or 128 KB in Python 3.14+, into the page cache." },
            { stage: draw({ loop: "all written", l: "n-done", buf: "buffer empty", b: "n-done", c: "n-done", cap: "buffered: about 1,000" }), note: "Closing the file flushes what is left. The total is roughly total bytes divided by buffer size, about <code>1,000</code> syscalls or fewer." },
            { stage: draw({ loop: "same data", l: "n-done", buf: "batched", b: "n-done", w: "n-done", c: "n-done", cap: "200,000 vs about 1,000" }), note: "<b>Conclusion.</b> Both runs put the same data in the page cache. The time difference is almost all boundary crossings, so batch small writes." },
        ];
    },
};

VIZ["q-17-driver-fault"] = {
    title: "A graphics driver crashes: Linux and microkernel",
    legend: [["lg-act", "happening now"], ["lg-cmp", "exposed"], ["lg-out", "crashed"], ["lg-done", "working"], ["lg-idle", "idle"]],
    build() {
        const mono = (st) => {
            let s = bandHTML(10, 8, 500, 160, "LINUX: one address space, ring 0");
            s += boxHTML(30, 46, 140, 42, "scheduler", st.s || "n-idle");
            s += boxHTML(190, 46, 140, 42, "file system", st.f || "n-idle");
            s += boxHTML(350, 46, 140, 42, "gfx driver", st.d || "n-idle");
            s += boxHTML(130, 108, 260, 40, st.m || "machine running", st.ms || "n-done");
            s += capHTML(260, 204, st.cap);
            return svgHTML(520, 214, s);
        };
        const micro = (st) => {
            let s = boxHTML(20, 20, 140, 42, "client", st.c || "n-idle");
            s += boxHTML(190, 20, 140, 42, "gfx driver", st.d || "n-idle", "a process");
            s += boxHTML(360, 20, 140, 42, "supervisor", st.s || "n-idle", "a process");
            s += edgeHTML(162, 41, 188, 41, st.e1 || "e-idle") + edgeHTML(358, 41, 332, 41, st.e2 || "e-idle");
            s += boxHTML(20, 112, 480, 42, "microkernel: passes messages", st.k || "n-idle");
            s += capHTML(260, 204, st.cap);
            return svgHTML(520, 214, s);
        };
        return [
            { stage: mono({ cap: "driver runs inside the kernel" }), note: "On Linux the driver runs in ring 0 and shares one address space with the scheduler, the file systems and everything else." },
            { stage: mono({ d: "n-act", cap: "a bad pointer" }), note: "The buggy driver follows a bad pointer. The kernel reports an oops." },
            { stage: mono({ d: "n-out", s: "n-cmp", f: "n-cmp", cap: "nothing walls the driver off" }), note: "No hardware wall separates the driver from the rest. It can write over other kernel data." },
            { stage: mono({ d: "n-out", s: "n-out", f: "n-out", m: "kernel panic", ms: "n-out", cap: "bad case: whole machine stops" }), note: "If it was in an interrupt handler or held a critical lock, the machine panics. Silent corruption may instead crash unrelated code later." },
            { stage: micro({ c: "n-act", e1: "e-act", k: "n-act", d: "n-done", cap: "microkernel: a driver call is a message" }), note: "On a microkernel the driver is an ordinary process. A client talks to it by sending a message through the small kernel." },
            { stage: micro({ c: "n-cmp", d: "n-out", cap: "same bad pointer" }), note: "The same bad pointer now just segfaults that one process. Its memory is its own." },
            { stage: micro({ c: "n-out", d: "n-out", k: "n-done", cap: "one request fails" }), note: "The client sees a failed request. The kernel and the other processes keep running." },
            { stage: micro({ c: "n-idle", d: "n-act", s: "n-act", e2: "e-act", k: "n-done", cap: "restart" }), note: "A supervisor notices the dead driver and restarts it." },
            { stage: micro({ c: "n-done", e1: "e-done", d: "n-done", s: "n-done", k: "n-done", cap: "service restored" }), note: "The client can try again and be served." },
            { stage: micro({ c: "n-act", e1: "e-act", k: "n-cmp", d: "n-act", cap: "the price: messages, not calls" }), note: "This safety costs speed: every driver call is a message between processes instead of a plain function call." },
            { stage: micro({ c: "n-done", d: "n-done", s: "n-done", k: "n-done", cap: "isolation versus speed" }), note: "<b>Conclusion.</b> Linux trades isolation for fast calls. It narrows the gap with Rust drivers, which remove classes of memory bugs, and with eBPF code verified before loading." },
        ];
    },
};

VIZ["q-18-sigterm-pid1"] = {
    title: "docker stop: why it takes ten seconds",
    legend: [["lg-act", "acting now"], ["lg-cmp", "waiting"], ["lg-out", "ignored or killed"], ["lg-done", "clean exit"], ["lg-idle", "idle"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(20, 16, 180, 42, "docker stop", st.d || "n-idle");
            s += boxHTML(320, 16, 180, 42, st.sig || "no signal yet", st.g || "n-idle");
            s += edgeHTML(204, 37, 316, 37, st.e1 || "e-idle");
            s += bandHTML(10, 82, 500, 130, "CONTAINER");
            s += edgeHTML(410, 60, 140, 118, st.e2 || "e-idle");
            s += boxHTML(30, 122, 200, 42, st.p || "shell", st.ps || "n-idle", "PID 1");
            s += boxHTML(290, 122, 200, 42, st.a || "your app", st.as || "n-idle", st.apid || "child");
            s += edgeHTML(234, 143, 286, 143, st.e3 || "e-idle");
            s += capHTML(260, 240, st.cap);
            return svgHTML(520, 250, s);
        };
        return [
            { stage: draw({ cap: "shell form: CMD npm start" }), note: "With the shell form <code>CMD npm start</code>, PID 1 is a shell or package-manager wrapper. Your app runs as its child." },
            { stage: draw({ d: "n-act", sig: "SIGTERM", g: "n-act", e1: "e-act", cap: "second 0" }), note: "<code>docker stop</code> sends <code>SIGTERM</code> and starts a ten-second wait." },
            { stage: draw({ d: "n-cmp", sig: "SIGTERM", ps: "n-act", e2: "e-act", cap: "signal reaches PID 1" }), note: "The signal is delivered to PID 1 only." },
            { stage: draw({ d: "n-cmp", sig: "SIGTERM", p: "no handler", ps: "n-out", cap: "default action: ignored for PID 1" }), note: "The kernel treats PID 1 specially: a signal still on its default action is ignored. Nothing is passed on to your app." },
            { stage: draw({ d: "n-cmp", sig: "waiting", g: "n-cmp", p: "still running", as: "n-cmp", a: "never told", cap: "seconds 1 to 10" }), note: "Docker waits. Your app keeps working and never learns it was asked to stop." },
            { stage: draw({ d: "n-act", sig: "SIGKILL", g: "n-act", e1: "e-act", p: "killed", ps: "n-out", a: "killed", as: "n-out", cap: "after ten seconds" }), note: "After ten seconds Docker sends <code>SIGKILL</code>. Everything dies at once, with no chance to clean up." },
            { stage: draw({ p: "node server.js", a: "SIGTERM handler", apid: "installed in PID 1", as: "n-idle", ps: "n-idle", cap: "fix: exec form CMD" }), note: "Fix: use the exec form <code>CMD [\"node\", \"server.js\"]</code> so your program is PID 1, and install a <code>SIGTERM</code> handler in it." },
            { stage: draw({ d: "n-act", sig: "SIGTERM", g: "n-act", e1: "e-act", e2: "e-act", p: "node server.js", ps: "n-act", a: "handler runs", apid: "in PID 1", as: "n-act", cap: "signal reaches your code" }), note: "Now <code>SIGTERM</code> lands in your own process and its handler runs." },
            { stage: draw({ d: "n-done", sig: "SIGTERM", g: "n-done", p: "exits cleanly", ps: "n-done", a: "cleanup done", apid: "in PID 1", as: "n-done", cap: "no ten-second wait" }), note: "The app finishes its work and exits, so the stop completes without waiting for the kill." },
            { stage: draw({ p: "tiny init", ps: "n-done", a: "your app", as: "n-done", e3: "e-done", cap: "or: docker run --init" }), note: "<b>Conclusion.</b> PID 1 ignores signals it does not handle. Make your app PID 1 with a handler, or use <code>docker run --init</code> so an init forwards signals and reaps zombies." },
        ];
    },
};

VIZ["q-19-three-forks"] = {
    title: "fork(); fork(); fork(); doubles every time",
    legend: [["lg-act", "just created"], ["lg-done", "printed"], ["lg-cmp", "already running"], ["lg-idle", "not created"]],
    build() {
        const draw = (states, cap) => {
            let s = "";
            states.forEach((st, i) => {
                const x = 20 + (i % 4) * 124, y = 14 + Math.floor(i / 4) * 66;
                s += boxHTML(x, y, 108, 42, st ? `P${i + 1}` : "-", st || "n-idle");
            });
            s += capHTML(260, 160, cap);
            return svgHTML(520, 170, s);
        };
        const C = "n-cmp", A = "n-act", D = "n-done", _ = "";
        return [
            { stage: draw([A, _, _, _, _, _, _, _], "1 process"), note: "One process is about to run three <code>fork()</code> calls in a row." },
            { stage: draw([C, A, _, _, _, _, _, _], "after fork 1: 2"), note: "Fork 1: the one process makes a child. There are now <code>2</code>." },
            { stage: draw([C, C, A, A, _, _, _, _], "after fork 2: 4"), note: "Fork 2 is reached by both, so each makes a child. There are now <code>4</code>." },
            { stage: draw([C, C, C, C, A, A, A, A], "after fork 3: 8"), note: "Fork 3 is reached by all four. There are now <code>8</code>, of which seven are new." },
            { stage: draw([D, C, C, C, C, C, C, C], "output: x"), note: "Each process now prints once. The first writes its <code>x</code>." },
            { stage: draw([D, D, D, D, C, C, C, C], "output: xxxx"), note: "The others write too, in whatever order the scheduler runs them." },
            { stage: draw([D, D, D, D, D, D, D, D], "output: xxxxxxxx"), note: "Eight processes give eight characters. In general, <code>n</code> forks in a row give 2ⁿ processes." },
            { stage: draw([A, _, _, _, _, _, _, _], "follow-up: fork() && fork()"), note: "Now the follow-up, <code>fork() && fork()</code>, starting again from one process." },
            { stage: draw([C, A, _, _, _, _, _, _], "first fork: 2"), note: "The first call makes a child. The child gets <code>0</code>, so <code>&&</code> stops and it skips the second call." },
            { stage: draw([C, C, A, _, _, _, _, _], "second fork: 3"), note: "Only the original parent saw a non-zero value, so only it forks again. That makes <code>3</code> processes." },
            { stage: draw([D, D, D, _, _, _, _, _], "8 versus 3"), note: "<b>Conclusion.</b> A fork runs in every process that reaches it, so three in a row give 8 processes and 8 lines. With <code>&&</code>, children skip the second call: 3, not 4." },
        ];
    },
};

VIZ["q-20-pipe-pingpong"] = {
    title: "Ping-pong through pipes, then too many threads",
    legend: [["lg-act", "running"], ["lg-cmp", "blocked or queued"], ["lg-done", "finished"], ["lg-out", "wasted work"], ["lg-idle", "idle"]],
    build() {
        const pipe = (st) => {
            let s = boxHTML(20, 40, 160, 46, "parent", st.p || "n-idle");
            s += boxHTML(340, 40, 160, 46, "child", st.c || "n-idle");
            s += boxHTML(200, 8, 120, 36, st.a || "pipe 1", st.as || "n-idle");
            s += boxHTML(200, 82, 120, 36, st.b || "pipe 2", st.bs || "n-idle");
            s += capHTML(260, 154, st.cap);
            return svgHTML(520, 164, s);
        };
        const cores = (st) => {
            let s = capHTML(260, 14, "2 cores (example)");
            s += boxHTML(100, 24, 150, 40, st.c1, st.s1);
            s += boxHTML(270, 24, 150, 40, st.c2, st.s1);
            for (let i = 0; i < 4; i++) s += boxHTML(20 + i * 124, 96, 108, 36, st.q[i] || "-", st.q[i] ? "n-cmp" : "n-idle");
            s += capHTML(260, 164, st.cap);
            return svgHTML(520, 174, s);
        };
        return [
            { stage: pipe({ p: "n-act", c: "n-cmp", cap: "20,000 round trips" }), note: "Two processes will pass one byte back and forth through two pipes. The child starts blocked in <code>read</code>." },
            { stage: pipe({ p: "n-act", c: "n-cmp", a: "byte x", as: "n-act", cap: "parent writes" }), note: "The parent writes the byte into pipe 1, which makes the child runnable." },
            { stage: pipe({ p: "n-cmp", c: "n-act", a: "byte x", as: "n-act", cap: "switches: 1" }), note: "The parent blocks in <code>read</code>, so the kernel switches to the child. That is a voluntary switch." },
            { stage: pipe({ p: "n-cmp", c: "n-act", b: "byte x", bs: "n-act", cap: "child replies" }), note: "The child reads the byte and writes one back into pipe 2." },
            { stage: pipe({ p: "n-act", c: "n-cmp", b: "byte x", bs: "n-act", cap: "switches: 2" }), note: "The child blocks on its next read and the parent runs again. One round trip costs 2 switches and 4 syscalls." },
            { stage: pipe({ p: "n-done", c: "n-done", cap: "time / 40,000" }), note: "After 20,000 round trips, divide the time by <code>2 × 20,000</code> to get the cost of one switch, including its syscalls." },
            { stage: cores({ c1: "thread 1", c2: "thread 2", s1: "n-act", q: [], cap: "threads = cores" }), note: "Next, run CPU-bound threads. When there are no more threads than cores, each keeps its core." },
            { stage: cores({ c1: "thread 1", c2: "thread 2", s1: "n-act", q: ["thread 3", "thread 4", "thread 5", "thread 6"], cap: "more threads than cores" }), note: "Add more threads than cores. The extra ones can only wait in the run queue." },
            { stage: cores({ c1: "switching", c2: "switching", s1: "n-out", q: ["thread 1", "thread 2", "thread 5", "thread 6"], cap: "nivcsw climbs" }), note: "The kernel preempts running threads to give others a turn. <code>nivcsw</code>, the involuntary switches, climbs." },
            { stage: cores({ c1: "thread 3", c2: "thread 4", s1: "n-act", q: ["thread 1", "thread 2", "thread 5", "thread 6"], cap: "cold caches after each switch" }), note: "Each thread that comes back may find its data gone from the cache. Time goes on switching and refilling, so throughput falls." },
            { stage: cores({ c1: "work", c2: "work", s1: "n-done", q: [], cap: "match threads to cores" }), note: "<b>Conclusion.</b> Every switch has a measurable cost. Blocking gives voluntary switches; too many busy threads force involuntary ones and lower throughput." },
        ];
    },
};

VIZ["q-21-libuv-pool"] = {
    title: "Four pool workers: hashes block a file read",
    legend: [["lg-act", "running on a worker"], ["lg-cmp", "queued"], ["lg-done", "finished"], ["lg-out", "stuck behind"], ["lg-idle", "free"]],
    build() {
        const draw = (w, ws, q, cap, net = "n-idle") => {
            let s = capHTML(260, 14, "libuv pool: 4 workers");
            w.forEach((label, i) => { s += boxHTML(20 + i * 124, 24, 108, 42, label, ws[i]); });
            s += capHTML(260, 92, "queue");
            for (let i = 0; i < 5; i++) {
                const item = q[i];
                s += boxHTML(8 + i * 102, 102, 96, 36, item || "-", item === "readFile" ? "n-out" : item ? "n-cmp" : "n-idle");
            }
            s += boxHTML(150, 156, 220, 36, "sockets: epoll", net);
            s += capHTML(260, 220, cap);
            return svgHTML(520, 230, s);
        };
        const free = ["free", "free", "free", "free"];
        const I = ["n-idle", "n-idle", "n-idle", "n-idle"], A = ["n-act", "n-act", "n-act", "n-act"], D = ["n-done", "n-done", "n-done", "n-done"];
        const first = ["job 1", "job 2", "job 3", "job 4"];
        const second = ["job 5", "job 6", "job 7", "job 8"];
        return [
            { stage: draw(free, I, [], "JavaScript runs on one thread"), note: "Node runs your JavaScript on one thread. File and async crypto work goes to a pool of worker threads, four by default." },
            { stage: draw(free, I, [...first], "8 pbkdf2 calls"), note: "The code starts eight <code>pbkdf2</code> jobs at once. The first four are about to take workers." },
            { stage: draw(first, A, [...second], "all four workers busy"), note: "Jobs 1 to 4 run. Jobs 5 to 8 must queue, because no worker is free." },
            { stage: draw(first, A, [...second, "readFile"], "a 50 µs read is queued"), note: "A <code>readFile</code> that needs only <code>50 µs</code> arrives. In this example it joins the queue behind jobs 5 to 8." },
            { stage: draw(first, A, [...second, "readFile"], "network still flows", "n-done"), note: "Network sockets are not affected. They are handled through <code>epoll</code>, not by the pool." },
            { stage: draw(first, D, [...second, "readFile"], "about 185 ms"), note: "At about <code>185 ms</code> (on 4 or more cores) the first four jobs finish together." },
            { stage: draw(second, A, ["readFile"], "read still waiting"), note: "The workers take jobs 5 to 8. The read has waited the whole first wave and is still not running." },
            { stage: draw(second, D, ["readFile"], "about 370 ms"), note: "At about <code>370 ms</code> the second wave finishes." },
            { stage: draw(["readFile", "free", "free", "free"], ["n-act", "n-idle", "n-idle", "n-idle"], [], "finally runs"), note: "Only now does the read get a worker. A tiny task waited hundreds of milliseconds behind slow hashes." },
            { stage: draw(["hash", "hash", "free", "free"], ["n-act", "n-act", "n-idle", "n-idle"], [], "separate or larger pool"), note: "<b>Conclusion.</b> Slow CPU jobs can fill the shared pool and stall file reads. Move hashing to your own <code>worker_threads</code> pool, or raise <code>UV_THREADPOOL_SIZE</code> towards the core count." },
        ];
    },
};

VIZ["q-22-four-policies"] = {
    title: "One workload, four scheduling policies",
    legend: [["lg-act", "picked in this policy"], ["lg-done", "result"], ["lg-out", "worst"], ["lg-idle", "not run yet"]],
    build() {
        const draw = (policy, runs, avg, avgState = "n-idle") => {
            let s = boxHTML(20, 8, 480, 36, "arrive: P1 0, P2 1, P3 2, P4 3", "n-idle");
            s += boxHTML(20, 52, 480, 36, "burst: P1 4, P2 3, P3 3, P4 2", "n-idle");
            s += capHTML(260, 108, policy);
            let t = 0;
            runs.forEach(([name, len], i) => {
                const x = 20 + t * 40;
                s += boxHTML(x, 118, len * 40 - 3, 40, name, i === runs.length - 1 && avg === null ? "n-act" : "n-done");
                t += len;
                s += capHTML(20 + t * 40, 174, String(t));
            });
            if (t < 12) s += boxHTML(20 + t * 40, 118, (12 - t) * 40 - 3, 40, "", "n-idle");
            s += capHTML(20, 174, "0");
            s += boxHTML(130, 190, 260, 38, avg === null ? "avg wait: ?" : `avg wait: ${avg}`, avgState);
            return svgHTML(520, 238, s);
        };
        const fcfs = [["P1", 4], ["P2", 3], ["P3", 3], ["P4", 2]];
        const sjf = [["P1", 4], ["P4", 2], ["P2", 3], ["P3", 3]];
        const pri = [["P1", 4], ["P2", 3], ["P4", 2], ["P3", 3]];
        const rr = [["P1", 2], ["P2", 2], ["P3", 2], ["P1", 2], ["P4", 2], ["P2", 1], ["P3", 1]];
        return [
            { stage: draw("the workload", [], null), note: "Four jobs, run by four policies. Only the line that picks from the ready queue differs. Priorities are 2, 1, 3, 1, and lower is better." },
            { stage: draw("FCFS: oldest first", fcfs.slice(0, 1), null), note: "FCFS takes the job at the front of the queue. <code>P1</code> is alone at time 0 and runs all 4 units." },
            { stage: draw("FCFS: oldest first", fcfs, "3.75", "n-done"), note: "Then <code>P2</code>, <code>P3</code>, <code>P4</code> in arrival order. Waits are 0, 3, 5 and 7, an average of <code>3.75</code>." },
            { stage: draw("SJF: shortest first", sjf.slice(0, 2), null), note: "SJF also starts with <code>P1</code>. At time 4 it picks the shortest waiting job, <code>P4</code> with 2 units." },
            { stage: draw("SJF: shortest first", sjf, "3.25", "n-done"), note: "<code>P2</code> and <code>P3</code> follow. Waits are P1 0, P2 5, P3 7, P4 1, an average of <code>3.25</code>." },
            { stage: draw("priority: lowest number", pri.slice(0, 2), null), note: "Priority scheduling picks by priority. At time 4, <code>P2</code> and <code>P4</code> both have 1, and <code>P2</code> is earlier in the queue." },
            { stage: draw("priority: lowest number", pri, "3.5", "n-done"), note: "Then <code>P4</code>, and <code>P3</code> last with priority 3. Waits are 0, 3, 7 and 4, an average of <code>3.5</code>." },
            { stage: draw("round robin, quantum 2", rr.slice(0, 1), null), note: "Round robin gives each job at most 2 units. <code>P1</code> runs, then goes to the back behind <code>P2</code> and <code>P3</code>." },
            { stage: draw("round robin, quantum 2", rr.slice(0, 3), null), note: "<code>P2</code> and <code>P3</code> each get 2 units. <code>P4</code> arrived at time 3 and is queued behind <code>P1</code>." },
            { stage: draw("round robin, quantum 2", rr.slice(0, 5), null), note: "<code>P1</code> finishes at 8 and <code>P4</code> at 10." },
            { stage: draw("round robin, quantum 2", rr, "5.75", "n-out"), note: "<code>P2</code> and <code>P3</code> finish at 11 and 12. Waits are 4, 7, 7 and 5, an average of <code>5.75</code>." },
            { stage: draw("SJF wins here", sjf, "3.25", "n-done"), note: "<b>Conclusion.</b> SJF waits least (3.25), then priority (3.5), FCFS (3.75) and round robin (5.75). Round robin pays in waiting time to give each job an early turn." },
        ];
    },
};

VIZ["q-23-nice-split"] = {
    title: "nice 0 and nice 5 share one core",
    legend: [["lg-act", "running this ms"], ["lg-cmp", "waiting"], ["lg-done", "final share"], ["lg-idle", "not started"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(20, 14, 220, 42, "nice 0, weight 1024", st.a || "n-idle");
            s += boxHTML(280, 14, 220, 42, "nice 5, weight 335", st.b || "n-idle");
            s += boxHTML(20, 72, 220, 40, `vruntime ${st.va}`, "n-idle");
            s += boxHTML(280, 72, 220, 40, `vruntime ${st.vb}`, "n-idle");
            s += boxHTML(20, 128, 220, 40, `CPU ${st.ca}`, st.cs || "n-idle");
            s += boxHTML(280, 128, 220, 40, `CPU ${st.cb}`, st.cs || "n-idle");
            s += capHTML(260, 200, st.cap);
            return svgHTML(520, 210, s);
        };
        const A = { a: "n-act", b: "n-cmp" }, B = { a: "n-cmp", b: "n-act" };
        return [
            { stage: draw({ va: "0", vb: "0", ca: "0 ms", cb: "0 ms", cap: "smallest vruntime runs next" }), note: "Both tasks want the CPU all the time. The scheduler always runs the one with the smallest <code>vruntime</code>." },
            { stage: draw({ ...A, va: "1.0", vb: "0", ca: "1 ms", cb: "0 ms", cap: "tie: the first runs" }), note: "They are tied at 0, so nice 0 runs for 1 ms and is billed <code>1024 / 1024 = 1</code>." },
            { stage: draw({ ...B, va: "1.0", vb: "3.1", ca: "1 ms", cb: "1 ms", cap: "0 < 1.0" }), note: "Now nice 5 is smaller. It runs 1 ms but is billed <code>1024 / 335</code>, about 3.1." },
            { stage: draw({ ...A, va: "2.0", vb: "3.1", ca: "2 ms", cb: "1 ms", cap: "1.0 < 3.1" }), note: "Nice 0 is now smaller and runs again, adding only 1." },
            { stage: draw({ ...A, va: "3.0", vb: "3.1", ca: "3 ms", cb: "1 ms", cap: "2.0 < 3.1" }), note: "It is still smaller, so it keeps the CPU for another millisecond." },
            { stage: draw({ ...A, va: "4.0", vb: "3.1", ca: "4 ms", cb: "1 ms", cap: "3.0 < 3.1" }), note: "One more millisecond takes its <code>vruntime</code> past 3.1." },
            { stage: draw({ ...B, va: "4.0", vb: "6.1", ca: "4 ms", cb: "2 ms", cap: "3.1 < 4.0" }), note: "Nice 5 gets its second turn and jumps ahead again. About three turns go to nice 0 for each one to nice 5." },
            { stage: draw({ va: "753", vb: "755", ca: "753 ms", cb: "247 ms", cs: "n-done", cap: "after 1000 ms" }), note: "After 1000 ms the <code>vruntime</code> values are almost equal, but the real CPU time is <code>753</code> against <code>247</code> ms." },
            { stage: draw({ va: "753", vb: "755", ca: "75%", cb: "25%", cs: "n-done", cap: "1024 / (1024 + 335)" }), note: "That matches the weights: <code>1024 / (1024 + 335)</code> is about 75%." },
            { stage: draw({ a: "n-cmp", b: "n-act", va: "753", vb: "755", ca: "asleep", cb: "whole core", cap: "nice is a share, not a cap" }), note: "<b>Conclusion.</b> The lighter task is billed about three times faster, so the split is about 75% and 25%. If the nice 0 task sleeps, the nice 5 task gets the whole core." },
        ];
    },
};

/* ---- question animations, batch 3 ---- */

VIZ["q-24-two-socket-slowdown"] = {
    title: "Slower on 2 sockets: what to check, in order",
    legend: [["lg-act", "checking now"], ["lg-cmp", "threads"], ["lg-out", "suspected cost"], ["lg-done", "local or confirmed"]],
    build() {
        const draw = (st) => {
            let s = bandHTML(5, 8, 160, 130, "SOCKET 0") + bandHTML(175, 8, 160, 130, st.s1 || "SOCKET 1");
            s += boxHTML(20, 36, 130, 36, "threads", st.t0 || "n-cmp");
            s += boxHTML(190, 36, 130, 36, st.l1 || "threads", st.t1 || "n-cmp");
            s += boxHTML(20, 88, 130, 36, st.h0 || "heap", st.m0 || "n-idle");
            s += boxHTML(190, 88, 130, 36, "memory 1", st.m1 || "n-idle");
            if (st.far) s += pathHTML("M190 62 L152 96", "e-act");
            ["remote memory", "shared lines", "pool sizes"].forEach((c, i) => {
                s += boxHTML(20, 154 + i * 42, 300, 32, `${i + 1}. ${c}`, (st.c || [])[i] || "n-idle");
            });
            s += capHTML(170, 298, st.cap);
            return svgHTML(340, 308, s);
        };
        return [
            { stage: draw({ t1: "n-idle", s1: "NOT PRESENT", l1: "no cores", cap: "before: 8 cores" }),
              note: "The service ran well on an <b>8-core</b> machine: a simple picture with one socket to think about." },
            { stage: draw({ cap: "after: 64 cores, 2 sockets" }),
              note: "On the <b>2-socket, 64-core</b> machine it got slower. More CPUs, yet worse, so look for what became expensive. Three checks, in order." },
            { stage: draw({ c: ["n-act"], m0: "n-act", h0: "heap", cap: "heap first touched on one socket" }),
              note: "Check 1, <b>remote memory</b>. Suppose the heap was first touched on socket 0, so its pages live in that socket's memory." },
            { stage: draw({ c: ["n-act"], far: true, m0: "n-out", cap: "half of misses cross over" }),
              note: "Threads run on both sockets, so half of all cache misses cross the interconnect. <code>numastat -p</code> shows it." },
            { stage: draw({ c: ["n-idle", "n-act"], t0: "n-out", t1: "n-out", cap: "one lock or counter bounces" }),
              note: "Check 2, <b>shared cache lines</b>. A lock or counter bouncing between 64 cores costs far more than between 8, and more still across sockets." },
            { stage: draw({ c: ["n-idle", "n-idle", "n-act"], l1: "8x threads", t1: "n-out", cap: "pools sized from core count" }),
              note: "Check 3, <b>pool sizing</b>. Pools derived from the core count grew eightfold (8 to 64 cores), and so did contention." },
            { stage: draw({ c: ["n-cmp", "n-cmp", "n-cmp"], s1: "UNUSED", t0: "n-act", t1: "n-idle", l1: "idle", m0: "n-done", cap: "numactl: socket 0 only" }),
              note: "A quick experiment: <code>numactl --cpunodebind=0 --membind=0 ./service</code> keeps both threads and memory on socket 0." },
            { stage: draw({ c: ["n-done", "n-done", "n-idle"], s1: "UNUSED", t0: "n-done", t1: "n-idle", l1: "idle", m0: "n-done", cap: "if one socket beats two" }),
              note: "If one socket is <b>faster</b> than two, the problem is locality or sharing. It is not a lack of CPU." },
            { stage: draw({ c: ["n-done", "n-done", "n-done"], m0: "n-done", m1: "n-done", h0: "local heap", cap: "keep data near, share less" }),
              note: "<b>Conclusion.</b> On a multi-socket machine, check remote memory first, then shared cache lines, then pool sizes. Pinning to one socket is a fast way to test it." },
        ];
    },
};

VIZ["q-25-futex-mutex"] = {
    title: "A mutex that enters the kernel only on contention",
    legend: [["lg-act", "running now"], ["lg-cmp", "asleep in kernel"], ["lg-done", "succeeded"], ["lg-out", "failed or wasted"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(10, 14, 145, 40, "thread A", st.a || "n-idle") + boxHTML(185, 14, 145, 40, "thread B", st.b || "n-idle");
            s += bandHTML(10, 70, 320, 84, "SHARED MEMORY");
            s += boxHTML(30, 100, 130, 40, `LOCK = ${st.lock}`, st.lk || "n-idle");
            s += boxHTML(180, 100, 130, 40, `COUNT = ${st.count}`, st.ck || "n-idle");
            s += bandHTML(10, 168, 320, 78, "KERNEL");
            s += boxHTML(70, 198, 200, 36, st.q || "no sleepers", st.qk || "n-idle");
            s += capHTML(170, 268, st.cap);
            return svgHTML(340, 278, s);
        };
        return [
            { stage: draw({ lock: 0, count: 0, cap: "0 = free, 1 = held" }),
              note: "The lock is one integer in shared memory: <code>0</code> means free, <code>1</code> means held. The kernel knows nothing about it yet." },
            { stage: draw({ lock: 1, count: 0, a: "n-done", lk: "n-act", cap: "CAS 0 to 1: success" }),
              note: "A runs <code>compareExchange(m, LOCK, 0, 1)</code>. It sees 0 and writes 1, so A owns the lock. <b>No system call.</b>" },
            { stage: draw({ lock: 1, count: 0, a: "n-act", b: "n-out", lk: "n-cmp", cap: "B: CAS fails" }),
              note: "B tries the same swap while the lock is held. It sees <code>1</code>, so the swap fails and B takes the slow path." },
            { stage: draw({ lock: 1, count: 0, a: "n-act", b: "n-cmp", q: "B asleep", qk: "n-cmp", cap: "wait(m, LOCK, 1)" }),
              note: "B calls <code>Atomics.wait(m, LOCK, 1)</code>: sleep only if LOCK still equals 1. It does, so the kernel puts B to sleep." },
            { stage: draw({ lock: 1, count: 1, a: "n-act", b: "n-cmp", ck: "n-act", q: "B asleep", qk: "n-cmp", cap: "plain ++ is safe here" }),
              note: "A does <code>mem[COUNT]++</code>. A plain increment is safe because only the lock holder touches the counter." },
            { stage: draw({ lock: 0, count: 1, a: "n-act", b: "n-cmp", lk: "n-act", q: "B asleep", qk: "n-cmp", cap: "store 0" }),
              note: "A unlocks by storing <code>0</code>. B is still asleep until someone wakes it." },
            { stage: draw({ lock: 0, count: 1, a: "n-done", b: "n-act", q: "no sleepers", qk: "n-act", cap: "notify(m, LOCK, 1)" }),
              note: "A calls <code>Atomics.notify(m, LOCK, 1)</code>, which wakes one sleeper: B." },
            { stage: draw({ lock: 1, count: 2, b: "n-done", lk: "n-act", ck: "n-act", cap: "B retries the CAS and wins" }),
              note: "B loops, swaps 0 to 1 successfully and increments the counter to 2. If A had unlocked just before B slept, the value check would have returned at once." },
            { stage: draw({ lock: 0, count: 2, b: "n-out", q: "nobody to wake", qk: "n-out", cap: "an unneeded system call" }),
              note: "B unlocks and still calls <code>notify</code> with no sleeper. A third state, locked with waiters, lets an uncontended unlock skip the kernel too." },
            { stage: draw({ lock: 0, count: 200000, lk: "n-done", ck: "n-done", cap: "4 workers x 50,000" }),
              note: "In the full program 4 workers each add 50,000 under this lock, and the counter ends at exactly <code>200000</code>." },
            { stage: draw({ lock: 0, count: 200000, a: "n-done", b: "n-done", lk: "n-done", ck: "n-done", cap: "futex: sleep only if still X" }),
              note: "<b>Conclusion.</b> Take the lock with compare-and-swap in user space and ask the kernel only to sleep or wake. \"Sleep only if it still equals X\" prevents lost wakeups." },
        ];
    },
};

VIZ["q-26-three-connections"] = {
    title: "10 requests, 3 permits, and a query that throws",
    legend: [["lg-act", "holds a permit"], ["lg-cmp", "waiting"], ["lg-done", "finished"], ["lg-out", "leaked or stuck"]],
    build() {
        const draw = (states, permits, cap, pk) => {
            let s = boxHTML(70, 12, 200, 40, `permits = ${permits}`, pk || (permits ? "n-done" : "n-idle"));
            const kind = { r: "n-act", w: "n-cmp", d: "n-done", x: "n-out", i: "n-idle" };
            states.split("").forEach((c, i) => {
                s += boxHTML(8 + (i % 5) * 66, 78 + Math.floor(i / 5) * 56, 58, 40, `q${i + 1}`, kind[c]);
            });
            s += capHTML(170, 206, cap);
            return svgHTML(340, 216, s);
        };
        return [
            { stage: draw("iiiiiiiiii", 3, "10 requests arrive at once"),
              note: "The database allows 3 connections, so use a counting semaphore with <code>3</code> permits." },
            { stage: draw("rrriiiiiii", 0, "q1-q3 acquire"),
              note: "<code>q1</code>, <code>q2</code> and <code>q3</code> each take a permit and run. The count drops to 0." },
            { stage: draw("rrrwwwwwww", 0, "q4-q10 queue in FIFO order"),
              note: "The other 7 find no permit and sleep in a FIFO queue inside <code>acquire</code>." },
            { stage: draw("drrrwwwwww", 0, "q1 releases to q4"),
              note: "<code>q1</code> finishes and releases. The permit is handed straight to <code>q4</code>, so the count stays 0." },
            { stage: draw("dxrrwwwwww", 0, "q2 throws"),
              note: "Now <code>q2</code>'s query throws. The question is whether its permit comes back." },
            { stage: draw("dxrrrwwwww", 0, "finally: release() runs"),
              note: "With <code>release()</code> in a <code>finally</code> block it still runs, and <code>q5</code> gets the permit." },
            { stage: draw("xxxwwwwwww", 0, "without finally: 3 errors", "n-out"),
              note: "Rewind and drop <code>finally</code>. If three queries throw, all 3 permits are leaked and never returned." },
            { stage: draw("xxxxxxxxxx", 0, "hung, yet looks idle", "n-out"),
              note: "The other 7 wait forever. No query is running, so the service looks perfectly idle while it hangs." },
            { stage: draw("dddddddddd", 3, "with finally: peak in flight 3"),
              note: "With <code>finally</code>, all 10 queries are served, never more than 3 at once, and all 3 permits return." },
            { stage: draw("dddddddddd", 3, "at most N at a time"),
              note: "<b>Conclusion.</b> A counting semaphore limits work to N at a time. Always release in <code>finally</code>, or each exception can leak a permit." },
        ];
    },
};

VIZ["q-27-writer-starvation"] = {
    title: "Writer starvation under a reader-preferring lock",
    legend: [["lg-act", "holds the lock"], ["lg-cmp", "waiting"], ["lg-done", "finished"], ["lg-out", "starved"]],
    build() {
        const kind = { r: "n-act", w: "n-cmp", d: "n-done", x: "n-out", i: "n-idle" };
        const draw = (readers, writer, cap, label) => {
            const n = readers.split("").filter((c) => c === "r").length;
            let s = boxHTML(60, 12, 220, 40, label || `readers inside = ${n}`, n ? "n-act" : "n-idle");
            readers.split("").forEach((c, i) => {
                s += boxHTML(8 + i * 66, 80, 58, 40, `R${i + 1}`, kind[c]);
            });
            s += boxHTML(100, 144, 140, 40, "writer W", kind[writer]);
            s += capHTML(170, 208, cap);
            return svgHTML(340, 218, s);
        };
        return [
            { stage: draw("riiii", "i", "R1 reads the cache"),
              note: "<code>R1</code> takes the read lock on the cache. Readers may share it." },
            { stage: draw("rriii", "i", "R2 joins"),
              note: "<code>R2</code> arrives and joins <code>R1</code>: two readers inside." },
            { stage: draw("rriii", "w", "W needs zero readers"),
              note: "The writer arrives. It needs the lock alone, so it waits for the reader count to reach 0." },
            { stage: draw("rrrii", "w", "new readers still get in"),
              note: "<code>R3</code> arrives. A reader-preferring lock lets it in, even though a writer is already waiting." },
            { stage: draw("drrri", "w", "R1 out, R4 in"),
              note: "<code>R1</code> leaves, but <code>R4</code> has already joined. The count does not fall." },
            { stage: draw("ddrrr", "x", "overlap never ends"),
              note: "Reads keep overlapping, so the count never reaches 0 and updates stop. That is <b>writer starvation</b>." },
            { stage: draw("ddrrw", "w", "writer-preferring lock"),
              note: "Fix: a writer-preferring or fair lock. New readers such as <code>R5</code> now queue behind the waiting writer." },
            { stage: draw("ddddw", "w", "old readers drain"),
              note: "The readers already inside finish. No newcomers slip in, so the count reaches 0." },
            { stage: draw("ddddw", "r", "W updates the cache", "writer inside"),
              note: "The writer takes the lock and updates the cache. <code>R5</code> waits its turn." },
            { stage: draw("ddddr", "d", "R5 reads the new data"),
              note: "Other fixes: a plain mutex if the critical section is short, or copy the data and swap one pointer (as RCU does) so readers take no lock." },
            { stage: draw("ddddd", "d", "writer got its turn"),
              note: "<b>Conclusion.</b> A reader-preferring lock can starve writers under steady reads. Use a mutex, a fair lock, or an immutable copy with a pointer swap." },
        ];
    },
};

VIZ["q-28-find-cycle"] = {
    title: "Depth-first search finds the cycle in a wait-for graph",
    legend: [["lg-act", "visiting now"], ["lg-cmp", "open on the path"], ["lg-out", "in the deadlock"], ["lg-done", "free to run"]],
    build() {
        const draw = (nodes, edges, cap) => {
            const e = (i, x1, y1, x2, y2) => {
                const state = edges[i] || "e-idle";
                const a = Math.atan2(y2 - y1, x2 - x1);
                const head = [-0.45, 0.45].map((d) => edgeHTML(x2, y2, Math.round(x2 - 12 * Math.cos(a + d)), Math.round(y2 - 12 * Math.sin(a + d)), state)).join("");
                return edgeHTML(x1, y1, x2, y2, state) + head;
            };
            let s = e(0, 122, 54, 218, 54) + e(1, 232, 78, 186, 160) + e(2, 154, 160, 108, 78) + e(3, 46, 168, 80, 76);
            s += nodeHTML(96, 54, "T1", nodes[0], 24) + nodeHTML(244, 54, "T2", nodes[1], 24);
            s += nodeHTML(170, 182, "T3", nodes[2], 24) + nodeHTML(36, 192, "T4", nodes[3], 24);
            s += capHTML(170, 240, cap);
            return svgHTML(340, 250, s);
        };
        const I = "n-idle", A = "n-act", C = "n-cmp", O = "n-out", D = "n-done";
        return [
            { stage: draw([I, I, I, I], [], "arrow = waits for"),
              note: "The wait-for graph: T1 waits for T2, T2 for T3, T3 for T1, and T4 waits for T1." },
            { stage: draw([A, I, I, I], [], "path: T1"),
              note: "Start a depth-first search at <code>T1</code>. Mark it <code>open</code>: it is on the current path." },
            { stage: draw([C, A, I, I], ["e-act"], "path: T1, T2"),
              note: "Follow T1's edge to <code>T2</code> and mark it open." },
            { stage: draw([C, C, A, I], ["e-done", "e-act"], "path: T1, T2, T3"),
              note: "Follow T2's edge to <code>T3</code> and mark it open." },
            { stage: draw([A, C, C, I], ["e-done", "e-done", "e-act"], "T3 leads back to open T1"),
              note: "T3 waits for <code>T1</code>, which is still open. Reaching an open node means the path has looped." },
            { stage: draw([O, O, O, I], ["e-act", "e-act", "e-act"], "cycle: T1, T2, T3, T1"),
              note: "Return <code>['T1','T2','T3','T1']</code>. With one owner per resource, this cycle is exactly a deadlock." },
            { stage: draw([O, O, O, C], ["e-act", "e-act", "e-act", "e-act"], "T4 is stuck, not in the cycle"),
              note: "<code>T4</code> is blocked too, but no edge leads back to it. Killing T4 would free nothing for the other three." },
            { stage: draw([O, O, D, C], ["e-act"], "victim taken from the cycle: T3"),
              note: "Pick a victim inside the cycle, say <code>T3</code>. It releases what it holds, so T2 is no longer blocked." },
            { stage: draw([D, D, D, D], [], "T2, then T1, then T4 proceed"),
              note: "T2 runs and releases, then T1, then T4. The whole chain drains." },
            { stage: draw([D, D, D, D], ["e-done", "e-done", "e-done", "e-done"], "detect, then pick from the cycle"),
              note: "<b>Conclusion.</b> Detect deadlock by finding a cycle in the wait-for graph with depth-first search, and choose the victim from that cycle." },
        ];
    },
};

VIZ["q-29-fragmented-huge-page"] = {
    title: "500 MB free, yet a 2 MB block is not available",
    legend: [["lg-act", "moved or checked"], ["lg-done", "new 2 MB run"], ["lg-out", "request fails"], ["lg-idle", "free or in use"]],
    build() {
        const draw = (mem, cap, st = {}) => {
            let s = boxHTML(45, 10, 250, 36, st.req || "500 MB free", st.rk || "n-idle");
            mem.split("").forEach((c, i) => {
                const state = (st.act || []).includes(i) ? "n-act" : (st.run || []).includes(i) ? "n-done" : (st.bad || []).includes(i) ? "n-out" : "n-idle";
                s += boxHTML(8 + (i % 4) * 82, 68 + Math.floor(i / 4) * 48, 74, 38, c === "u" ? "used" : "free", state);
            });
            s += capHTML(170, 232, cap);
            return svgHTML(340, 242, s);
        };
        const a = "ufufufufufuf";
        return [
            { stage: draw(a, "free memory is scattered"),
              note: "500 MB is free, but in small pieces between used memory. This small picture stands for that pattern." },
            { stage: draw(a, "paging: any free 4 KB frame will do", { req: "normal 4 KB page", rk: "n-done", act: [1] }),
              note: "For ordinary process memory this is harmless: the page table can map any free 4 KB frame to any page." },
            { stage: draw(a, "needs physically contiguous frames", { req: "need 2 MB", rk: "n-act" }),
              note: "But a 2 MB huge page, or a buffer for a device without an IOMMU, needs one <b>contiguous</b> run. Here, say that is 4 neighbouring slots." },
            { stage: draw(a, "largest run is too short", { req: "2 MB fails", rk: "n-out", bad: [1, 3, 5, 7, 9, 11] }),
              note: "No free neighbours are long enough, so the allocation fails. This is <b>external fragmentation</b>." },
            { stage: draw(a, "/proc/buddyinfo", { req: "small blocks only", rk: "n-cmp", bad: [1, 3, 5, 7, 9, 11] }),
              note: "<code>/proc/buddyinfo</code> shows the signature: plenty of small blocks in the left columns and zeros on the right." },
            { stage: draw("uuufffufufuf", "compaction: move one page", { req: "compacting", rk: "n-act", act: [1] }),
              note: "The kernel's remedy is <b>compaction</b>. It moves a used page into an earlier free slot." },
            { stage: draw("uuuuffffufuf", "a longer run appears", { req: "compacting", rk: "n-act", act: [3] }),
              note: "Another page is moved down, and the free slots behind it join into one run." },
            { stage: draw("uuuuffffufuf", "4 contiguous slots", { req: "2 MB succeeds", rk: "n-done", run: [4, 5, 6, 7] }),
              note: "Now there is a contiguous run, so the 2 MB request succeeds. The total free amount never changed." },
            { stage: draw("uuuuffffufuf", "copying takes time", { req: "latency spike", rk: "n-out", run: [4, 5, 6, 7] }),
              note: "Moving pages costs time. The latency spikes blamed on huge pages come from this compaction work." },
            { stage: draw("uuuuuuuuufuf", "shape matters, not only size", { req: "allocated", rk: "n-done", run: [4, 5, 6, 7] }),
              note: "<b>Conclusion.</b> A large allocation can fail with plenty free if no contiguous run exists. Paging hides this for normal pages; huge pages and some devices still feel it." },
        ];
    },
};

VIZ["q-30-split-address"] = {
    title: "Walking 0x7ffd4a1b0123 through four page tables",
    legend: [["lg-act", "used this step"], ["lg-done", "already read"], ["lg-cmp", "cached"], ["lg-idle", "not yet"]],
    build() {
        const names = ["PML4", "PDPT", "PD", "PT", "offset"];
        const vals = [255, 501, 80, 432, 291];
        const bits = [9, 9, 9, 9, 12];
        const draw = (split, st, cap, reads) => {
            let s = boxHTML(50, 8, 240, 34, "0x7ffd4a1b0123", split ? "n-idle" : "n-act");
            names.forEach((n, i) => {
                const y = 58 + i * 40;
                s += boxHTML(20, y, 140, 32, `${n}: ${bits[i]} bits`, st[i] || "n-idle");
                s += boxHTML(180, y, 140, 32, split > i ? String(vals[i]) : "?", st[i] || "n-idle");
            });
            s += capHTML(170, 274, cap);
            s += capHTML(170, 292, `memory reads: ${reads}`);
            return svgHTML(340, 302, s);
        };
        const A = "n-act", D = "n-done", C = "n-cmp", I = "n-idle";
        return [
            { stage: draw(0, [], "48 bits to split", 0),
              note: "The address is 48 bits. The hardware reads it as <code>9 + 9 + 9 + 9 + 12</code>." },
            { stage: draw(5, [], "four indexes and an offset", 0),
              note: "Splitting gives indexes <code>255</code>, <code>501</code>, <code>80</code>, <code>432</code> and offset <code>291</code> (0x123). Each index picks 1 of 512 entries." },
            { stage: draw(5, [A], "TLB miss: read 1", 1),
              note: "On a TLB miss, read entry <code>255</code> of the top table (PML4). It points to the next table." },
            { stage: draw(5, [D, A], "read 2", 2),
              note: "Read entry <code>501</code> of that PDPT table. It points one level down." },
            { stage: draw(5, [D, D, A], "read 3", 3),
              note: "Read entry <code>80</code> of the page directory (PD)." },
            { stage: draw(5, [D, D, D, A], "read 4", 4),
              note: "Read entry <code>432</code> of the page table (PT). It names the physical frame." },
            { stage: draw(5, [D, D, D, D, A], "offset passes through", 4),
              note: "Offset <code>291</code> is added to the frame untranslated. Only now can your own load happen: up to 4 extra reads first." },
            { stage: draw(5, [C, C, C, A, A], "page-walk cache hit", "1 or 2"),
              note: "In practice the CPU's page-walk caches nearly always hold the upper levels, leaving one or two reads." },
            { stage: draw(5, [A, A, A, A, I], "inside a virtual machine", "up to 24"),
              note: "In a VM each step is itself a guest address that needs translation, so the worst case rises to <b>24</b> reads." },
            { stage: draw(5, [D, D, D, D, D], "a TLB hit skips the walk", "up to 4 on a miss"),
              note: "<b>Conclusion.</b> A TLB miss on x86-64 costs up to four reads, more in a VM. That is why the TLB, walk caches and huge pages matter." },
        ];
    },
};

VIZ["q-31-rss-page-cache"] = {
    title: "A mapped file's RSS grows, and it is not a leak",
    legend: [["lg-act", "changing now"], ["lg-done", "clean, droppable"], ["lg-out", "needs swap"], ["lg-idle", "not resident"]],
    build() {
        const draw = (file, st = {}) => {
            let s = boxHTML(20, 10, 300, 36, "mapped file: 10 GB", st.map || "n-idle");
            s += bandHTML(10, 62, 320, 150, "PHYSICAL MEMORY (RSS)");
            s += boxHTML(30, 90, 280, 40, `file pages: ${file}`, st.fk || "n-idle");
            s += boxHTML(30, 150, 280, 40, "anonymous memory", st.an || "n-idle");
            s += boxHTML(95, 228, 150, 36, st.disk || "disk", st.dk || "n-idle");
            s += capHTML(170, 290, st.cap);
            return svgHTML(340, 300, s);
        };
        return [
            { stage: draw("none yet", { map: "n-act", cap: "mmap creates only the mapping" }),
              note: "<code>mmap</code> of a 10 GB file creates only the mapping. No file data is loaded yet." },
            { stage: draw("200 MB", { fk: "n-act", dk: "n-act", cap: "touched pages enter RSS" }),
              note: "Pages enter RSS when touched. 200 MB of file pages in RSS means 200 MB of the file has been read so far." },
            { stage: draw("growing", { fk: "n-act", dk: "n-act", cap: "more reads, more resident" }),
              note: "The process reads more of the file, and each newly touched page adds to RSS." },
            { stage: draw("6 GB", { fk: "n-done", cap: "page cache mapped here" }),
              note: "RSS reaches 6 GB. This is page cache that happens to be mapped into the process. It is clean and file-backed." },
            { stage: draw("6 GB", { fk: "n-act", cap: "memory pressure arrives" }),
              note: "Suppose memory runs short and the kernel needs frames back." },
            { stage: draw("fewer", { fk: "n-done", cap: "dropped without writing" }),
              note: "It simply drops clean file pages, with nothing to write, because the file on disk already has them." },
            { stage: draw("fewer", { fk: "n-done", an: "n-out", disk: "swap", dk: "n-out", cap: "anonymous can only go to swap" }),
              note: "Anonymous memory (heap, stacks) is different: it has no file behind it, so its only way out is swap." },
            { stage: draw("RssFile", { fk: "n-done", an: "n-act", cap: "/proc/PID/status" }),
              note: "<code>/proc/PID/status</code> splits the two into <code>RssFile</code> and <code>RssAnon</code>. Set the alert on <code>RssAnon</code>." },
            { stage: draw("RssFile", { fk: "n-done", an: "n-out", cap: "growth here is the warning sign" }),
              note: "<b>Conclusion.</b> A large RSS from a mapped file is mostly droppable page cache, not a leak. Watch anonymous memory, which cannot be discarded." },
        ];
    },
};

VIZ["q-32-belady"] = {
    title: "Belady's anomaly: FIFO with 3 and with 4 frames",
    legend: [["lg-act", "page fault: loaded"], ["lg-done", "hit"], ["lg-idle", "resident"]],
    build() {
        const refs = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
        const mem = [[], []], count = [0, 0];
        const draw = (i, touched) => {
            let s = "";
            refs.forEach((r, k) => {
                s += boxHTML(8 + (k % 6) * 55, 6 + Math.floor(k / 6) * 34, 48, 28, String(r), k === i ? "n-act" : k < i ? "n-done" : "n-idle");
            });
            [3, 4].forEach((size, m) => {
                const y = 80 + m * 82;
                s += bandHTML(5, y, 330, 70, `${size} FRAMES - faults: ${count[m]}`);
                for (let f = 0; f < size; f++) {
                    const page = mem[m][f];
                    const t = touched[m];
                    s += boxHTML(20 + f * 78, y + 28, 68, 32, page === undefined ? "-" : String(page), t && t.page === page ? t.state : "n-idle");
                }
            });
            s += capHTML(170, 258, "left box = oldest, evicted next");
            return svgHTML(340, 268, s);
        };
        const frames = [{ stage: draw(-1, []), note: "Run the same reference string through FIFO twice: once with 3 frames, once with 4. FIFO evicts the page loaded longest ago." }];
        refs.forEach((page, i) => {
            const said = [], touched = [3, 4].map((size, m) => {
                if (mem[m].includes(page)) { said.push(`${size} frames: hit`); return { page, state: "n-done" }; }
                count[m]++;
                const out = mem[m].length === size ? mem[m].shift() : null;
                mem[m].push(page);
                said.push(`${size} frames: fault${out === null ? "" : `, evicts ${out}`}`);
                return { page, state: "n-act" };
            });
            frames.push({ stage: draw(i, touched), note: `Page <code>${page}</code>. ${said.join(". ")}.` });
        });
        frames.push({ stage: draw(12, []), note: `<b>Conclusion.</b> FIFO faults ${count[0]} times with 3 frames but ${count[1]} with 4: more memory, more faults. LRU goes from 10 to 8, because what it keeps in 3 frames is always inside what it keeps in 4.` });
        return frames;
    },
};

VIZ["q-33-fault-rate"] = {
    title: "Effective access time as page faults get more common",
    legend: [["lg-act", "computing now"], ["lg-done", "computed"], ["lg-out", "painful"], ["lg-idle", "not yet"]],
    build() {
        const rows = [["1 in 1,000,000", "100.1 ns"], ["1 in 10,000", "110.0 ns"], ["1 in 1,000", "199.9 ns"], ["1 in 100", "1099.0 ns"]];
        const draw = (done, st, cap, top) => {
            let s = boxHTML(10, 10, 150, 36, "RAM 100 ns", (top || [])[0] || "n-idle");
            s += boxHTML(180, 10, 150, 36, "fault 100 µs", (top || [])[1] || "n-idle");
            s += capHTML(90, 68, "fault rate") + capHTML(250, 68, "average access");
            rows.forEach(([rate, ns], i) => {
                const state = st[i] || "n-idle";
                s += boxHTML(10, 78 + i * 42, 160, 34, rate, state);
                s += boxHTML(184, 78 + i * 42, 146, 34, done > i ? ns : "?", state);
            });
            s += capHTML(170, 264, cap);
            return svgHTML(340, 274, s);
        };
        const A = "n-act", D = "n-done", O = "n-out";
        return [
            { stage: draw(0, [], "how rare must a fault be?"),
              note: "A memory access costs about <code>100 ns</code>. A major fault from an SSD costs about <code>100 µs</code>." },
            { stage: draw(0, [], "a fault is 1,000 times slower", [A, A]),
              note: "That is a factor of <b>1,000</b>. The average is <code>(1 - p) x 100 + p x 100,000</code> ns, where p is the fault rate." },
            { stage: draw(1, [A], "1.0x"),
              note: "One fault per million accesses: the average is <code>100.1 ns</code>. Paging is invisible." },
            { stage: draw(2, [D, A], "1.1x"),
              note: "One per 10,000: <code>110.0 ns</code>, only 10% slower." },
            { stage: draw(2, [D, D, A], "hits: 0.999 x 100 = 99.9 ns"),
              note: "Now one per 1,000. The 999 hits contribute <code>99.9 ns</code> to the average." },
            { stage: draw(3, [D, D, A], "plus 0.001 x 100,000 = 100 ns"),
              note: "The single fault adds another <code>100 ns</code>. Total <code>199.9 ns</code>: the program runs at about half speed." },
            { stage: draw(4, [D, D, D, O], "11.0x slower"),
              note: "One per 100: <code>1099.0 ns</code>, eleven times slower." },
            { stage: draw(4, [D, D, O, O], "a cliff, not a slope"),
              note: "A working set slightly too big for RAM moves the fault rate by orders of magnitude. That is why thrashing feels sudden." },
            { stage: draw(4, [D, D, O, O], "keep the working set in RAM", ["n-done", "n-out"]),
              note: "<b>Conclusion.</b> Faults must be far rarer than 1 in 1,000 to go unnoticed. At that rate speed is already halved." },
        ];
    },
};

VIZ["q-34-buddy-xor"] = {
    title: "Finding a buddy by flipping one bit",
    legend: [["lg-act", "block in hand"], ["lg-cmp", "buddy checked"], ["lg-done", "merged, free"], ["lg-out", "busy"]],
    build() {
        const draw = (free, st) => {
            let s = boxHTML(10, 8, 320, 38, st.calc, st.ck || "n-idle");
            [1, 2, 4, 8, 16].forEach((size, i) => {
                const y = 60 + i * 38;
                const state = (st.hi || {})[size] || "n-idle";
                s += boxHTML(10, y, 100, 30, `size ${size}`, state);
                s += boxHTML(122, y, 208, 30, free[i] === "" ? "none free" : `start ${free[i]}`, state);
            });
            s += capHTML(170, 266, st.cap);
            return svgHTML(340, 276, s);
        };
        const after = [1, "", 4, 8, ""];
        return [
            { stage: draw(["", "", "", "", 0], { calc: "16 pages free", cap: "one block at page 0" }),
              note: "A block of size 2<sup>k</sup> always starts at a multiple of 2<sup>k</sup>. That rule makes the neighbour computable." },
            { stage: draw(after, { calc: "a = 0, b = 2", ck: "n-act", cap: "a has 1 page, b has 2 pages" }),
              note: "After <code>alloc(0)</code> and <code>alloc(1)</code>, splitting gives <code>a = 0</code> and <code>b = 2</code>. Free blocks: page 1, 4 pages at 4, 8 pages at 8." },
            { stage: draw(after, { calc: "free a: 0 XOR 1 = 1", ck: "n-act", hi: { 1: "n-cmp" }, cap: "0000 XOR 0001 = 0001" }),
              note: "Free <code>a</code> (start 0, size 1). Flip the size bit: its buddy starts at <code>1</code>, and page 1 is free." },
            { stage: draw(["", 0, 4, 8, ""], { calc: "0 XOR 2 = 2", ck: "n-act", hi: { 2: "n-act" }, cap: "merged: 2 pages at 0" }),
              note: "Merge into 2 pages at 0. Its buddy is at <code>0 XOR 2 = 2</code>, held by <code>b</code>, so merging stops." },
            { stage: draw(["", 0, 4, 8, ""], { calc: "free b: 2 XOR 2 = 0", ck: "n-act", hi: { 2: "n-cmp" }, cap: "0010 XOR 0010 = 0000" }),
              note: "Now free <code>b</code> (start 2, size 2). Flipping bit 2 gives start <code>0</code>, which is on the size-2 free list." },
            { stage: draw(["", "", "0, 4", 8, ""], { calc: "0 XOR 4 = 4", ck: "n-act", hi: { 4: "n-cmp" }, cap: "merged: 4 pages at 0" }),
              note: "Merge into 4 pages at 0 and repeat one level up. The buddy at <code>0 XOR 4 = 4</code> is free." },
            { stage: draw(["", "", "", "0, 8", ""], { calc: "0 XOR 8 = 8", ck: "n-act", hi: { 8: "n-cmp" }, cap: "merged: 8 pages at 0" }),
              note: "Merge into 8 pages. The buddy at <code>0 XOR 8 = 8</code> is free too." },
            { stage: draw(["", "", "", "", 0], { calc: "16 pages free again", ck: "n-done", hi: { 16: "n-done" }, cap: "no search was needed" }),
              note: "Merge into one block of 16. Each level took one XOR and one lookup, so at most log<sub>2</sub> steps." },
            { stage: draw(["", "", "", "", 0], { calc: "ask 5 pages, get 8", ck: "n-out", hi: { 8: "n-out" }, cap: "internal fragmentation" }),
              note: "The cost of power-of-two blocks: a request for 5 pages receives 8, wasting 3 inside the block." },
            { stage: draw(["", "", "", "", 0], { calc: "buddy = start XOR size", ck: "n-done", cap: "split down, merge up" }),
              note: "<b>Conclusion.</b> The buddy's start is the block's start XOR its size. Freeing merges upwards without searching, at the price of rounding sizes up." },
        ];
    },
};

/* ---- question animations, batch 4 ---- */

VIZ["q-35-false-sharing"] = {
    title: "Two counters, one cache line",
    legend: [["lg-act", "writing now"], ["lg-cmp", "holds a valid copy"], ["lg-out", "invalidated or missing"], ["lg-done", "no interference"], ["lg-idle", "empty"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(20, 14, 180, 42, "core 1: thread A", st.c1 || "n-idle");
            s += boxHTML(320, 14, 180, 42, "core 2: thread B", st.c2 || "n-idle");
            s += boxHTML(20, 82, 180, 36, st.l1 || "no copy", st.k1 || "n-idle", "its cache");
            s += boxHTML(320, 82, 180, 36, st.l2 || "no copy", st.k2 || "n-idle", "its cache");
            s += edgeHTML(202, 100, 318, 100, st.e || "e-idle");
            if (st.apart) {
                s += boxHTML(20, 162, 180, 40, "counter A", st.a || "n-done", "slot 0: one line");
                s += boxHTML(320, 162, 180, 40, "counter B", st.b || "n-done", "slot 64: other line");
            } else {
                s += bandHTML(60, 146, 400, 72, "one 64-byte line");
                s += boxHTML(90, 170, 160, 36, "counter A", st.a || "n-idle");
                s += boxHTML(270, 170, 160, 36, "counter B", st.b || "n-idle");
            }
            s += capHTML(260, 242, st.cap);
            return svgHTML(520, 254, s);
        };
        return [
            { stage: draw({ cap: "4 bytes apart" }), note: "Each thread increments only its own counter. But the two counters sit 4 bytes apart, inside the same 64-byte cache line." },
            { stage: draw({ c1: "n-act", l1: "line: owned", k1: "n-act", a: "n-act", cap: "coherence works on whole lines" }), note: "Core 1 takes <b>exclusive ownership</b> of the line and increments counter A." },
            { stage: draw({ c2: "n-act", l1: "invalid", k1: "n-out", l2: "line: owned", k2: "n-act", b: "n-act", e: "e-act", cap: "the line moves to core 2" }), note: "Core 2 wants to write B. It must own the whole line, so core 1's copy is <b>invalidated</b>, although core 2 never touches A." },
            { stage: draw({ c1: "n-out", l1: "miss", k1: "n-out", l2: "line: owned", k2: "n-cmp", a: "n-cmp", cap: "core 1 must fetch it again" }), note: "Core 1's next increment finds no valid copy. It is a <b>cache miss</b>, and the core waits for the line." },
            { stage: draw({ c1: "n-act", l1: "line: owned", k1: "n-act", l2: "invalid", k2: "n-out", a: "n-act", e: "e-act", cap: "the line moves back" }), note: "The line returns to core 1, and now core 2's copy is thrown away." },
            { stage: draw({ c1: "n-out", c2: "n-out", l1: "ping-pong", k1: "n-out", l2: "ping-pong", k2: "n-out", a: "n-out", b: "n-out", e: "e-act", cap: "measured: 2055 ms" }), note: "This repeats through 20,000,000 increments per thread, with the line bouncing between cores. The measured run takes <code>2055 ms</code>." },
            { stage: draw({ apart: true, cap: "256 bytes apart" }), note: "Fix: give thread B slot 64 instead of slot 1. The counters are now 256 bytes apart, so they are in different lines." },
            { stage: draw({ apart: true, c1: "n-act", l1: "line of A", k1: "n-act", a: "n-act", cap: "core 1 owns its line" }), note: "Core 1 takes ownership of the line that holds A. Counter B is not in it." },
            { stage: draw({ apart: true, c1: "n-done", c2: "n-act", l1: "line of A", k1: "n-done", l2: "line of B", k2: "n-act", b: "n-act", cap: "no invalidation" }), note: "Core 2 takes the line that holds B. Core 1 keeps its copy, so both can increment at the same time." },
            { stage: draw({ apart: true, c1: "n-done", c2: "n-done", l1: "line of A", k1: "n-done", l2: "line of B", k2: "n-done", cap: "measured: 240 ms" }), note: "<b>Conclusion.</b> The same logic now takes <code>240 ms</code> instead of <code>2055 ms</code>. Keep data written by different threads at least 64 bytes apart, and 128 is safer." },
        ];
    },
};

VIZ["q-36-pipe-deadlock"] = {
    title: "Two pipes, both full: nobody moves",
    legend: [["lg-act", "working now"], ["lg-cmp", "bytes waiting"], ["lg-out", "full or asleep"], ["lg-done", "finished"], ["lg-idle", "empty or idle"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(20, 90, 130, 46, "parent", st.p || "n-idle", st.pt || "");
            s += boxHTML(370, 90, 130, 46, "child", st.c || "n-idle", st.ct || "");
            s += boxHTML(185, 24, 150, 42, st.req || "empty", st.rq || "n-idle", "request pipe, 64 KB");
            s += boxHTML(185, 154, 150, 42, st.rep || "empty", st.rp || "n-idle", "reply pipe, 64 KB");
            s += edgeHTML(110, 88, 183, 50, st.e1 || "e-idle");
            s += edgeHTML(337, 50, 410, 88, st.e2 || "e-idle");
            s += edgeHTML(410, 138, 337, 172, st.e3 || "e-idle");
            s += edgeHTML(183, 172, 110, 138, st.e4 || "e-idle");
            return svgHTML(520, 224, s);
        };
        const full = { req: "full", rq: "n-out", rep: "full", rp: "n-out" };
        return [
            { stage: draw({}), note: "A parent and a child talk through two pipes, one in each direction. Each pipe holds only 64 KB." },
            { stage: draw({ p: "n-act", pt: "in write()", req: "filling", rq: "n-cmp", e1: "e-act" }), note: "The parent starts writing a large request. It plans to read the reply only after the whole request is written." },
            { stage: draw({ p: "n-act", pt: "in write()", c: "n-act", ct: "reads a part", req: "filling", rq: "n-cmp", e1: "e-done", e2: "e-act" }), note: "The child reads part of the request and starts to produce a large reply." },
            { stage: draw({ p: "n-act", pt: "in write()", c: "n-act", ct: "in write()", req: "filling", rq: "n-cmp", rep: "filling", rp: "n-cmp", e1: "e-done", e3: "e-act" }), note: "The child now writes its reply. While it does this, it is not reading the request pipe." },
            { stage: draw({ p: "n-act", pt: "in write()", c: "n-out", ct: "asleep", req: "filling", rq: "n-cmp", rep: "full", rp: "n-out", e1: "e-act" }), note: "The reply pipe reaches 64 KB. Nobody is reading it, so the child's <code>write</code> blocks." },
            { stage: draw({ ...full, p: "n-out", pt: "asleep", c: "n-out", ct: "asleep" }), note: "The request pipe fills too, and the parent blocks. Each waits for a reader that is itself asleep in <code>write</code>. This is a <b>pipe deadlock</b>." },
            { stage: draw({ p: "n-act", pt: "does both", req: "empty", e1: "e-act", e4: "e-act" }), note: "Fix, run again from the start: the parent reads replies <em>while</em> it writes, for example with <code>epoll</code> and non-blocking descriptors." },
            { stage: draw({ p: "n-act", pt: "drains reply", c: "n-act", ct: "in write()", req: "has data", rq: "n-cmp", rep: "has data", rp: "n-cmp", e3: "e-act", e4: "e-act" }), note: "When the child writes its reply, the parent takes the bytes out. The reply pipe does not stay full." },
            { stage: draw({ p: "n-act", pt: "writes more", c: "n-act", ct: "reads more", req: "has data", rq: "n-cmp", e1: "e-act", e2: "e-act", e4: "e-done" }), note: "So the child gets back to reading, which makes room for the parent to write the rest." },
            { stage: draw({ p: "n-done", pt: "all received", c: "n-done", ct: "all sent", e1: "e-done", e2: "e-done", e3: "e-done", e4: "e-done" }), note: "<b>Conclusion.</b> Drain the output while you write the input. Small messages fit in the buffers and hide this bug, so test with large ones, or use a helper such as <code>subprocess.communicate()</code>." },
        ];
    },
};

VIZ["q-37-drain-order"] = {
    title: "Graceful shutdown of an HTTP server, in order",
    legend: [["lg-act", "happening now"], ["lg-cmp", "in progress or armed"], ["lg-done", "finished"], ["lg-out", "closed or refused"], ["lg-idle", "idle"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(20, 14, 150, 42, "orchestrator", st.o || "n-idle", st.ot || "");
            s += boxHTML(185, 14, 150, 42, "new requests", st.n || "n-cmp", st.nt || "accepted");
            s += boxHTML(350, 14, 150, 42, "server", st.s || "n-act", st.st || "listening");
            s += boxHTML(20, 110, 230, 42, st.fl || "in-flight request", st.f || "n-cmp", "takes 200 ms");
            s += boxHTML(270, 110, 230, 42, st.il || "idle keep-alive", st.i || "n-idle");
            s += boxHTML(20, 184, 230, 42, st.tl || "safety timer: off", st.t || "n-idle");
            s += boxHTML(270, 184, 230, 42, st.xl || "process running", st.x || "n-idle");
            return svgHTML(520, 244, s);
        };
        const closed = { n: "n-out", nt: "refused", s: "n-cmp", st: "draining" };
        const gone = { il: "idle: closed", i: "n-done" };
        const armed = { tl: "timer: 8000 ms", t: "n-cmp" };
        return [
            { stage: draw({}), note: "The server is listening. One request is in flight and one idle keep-alive connection is open." },
            { stage: draw({ o: "n-act", ot: "SIGTERM" }), note: "The orchestrator sends <code>SIGTERM</code>. The example simulates this after 100 ms. The handler prints <code>SIGTERM: draining</code>." },
            { stage: draw({ o: "n-done", ot: "SIGTERM", ...closed }), note: "First, <code>server.close()</code> stops accepting new connections. Work already started is not cut off." },
            { stage: draw({ o: "n-done", ot: "SIGTERM", ...closed, ...gone, i: "n-act" }), note: "Second, <code>closeIdleConnections()</code> closes the idle connection, which would otherwise hold the server open." },
            { stage: draw({ o: "n-done", ot: "SIGTERM", ...closed, ...gone, ...armed, t: "n-act" }), note: "A deadline of 8 s is set as a safety net. It is shorter than <code>docker stop</code>'s 10 s and Kubernetes' 30 s, so you decide before <code>SIGKILL</code> does." },
            { stage: draw({ o: "n-done", ot: "SIGTERM", ...closed, ...gone, ...armed, fl: "response: ok", f: "n-act" }), note: "The in-flight request is allowed to finish and gets its <code>ok</code> response." },
            { stage: draw({ o: "n-done", ot: "SIGTERM", n: "n-out", nt: "refused", s: "n-done", st: "closed", ...gone, ...armed, fl: "request done", f: "n-done" }), note: "No connections remain, so the <code>close</code> callback runs and logs <code>last request done, exiting</code>." },
            { stage: draw({ o: "n-done", ot: "SIGTERM", n: "n-out", nt: "refused", s: "n-done", st: "closed", ...gone, tl: "timer: not needed", t: "n-idle", fl: "request done", f: "n-done", xl: "exits by itself", x: "n-done" }), note: "The timer was <code>unref()</code>'d, so it does not keep the process alive. The process exits long before 8 s." },
            { stage: draw({ o: "n-done", ot: "SIGTERM", ...closed, ...gone, fl: "stuck request", f: "n-out", tl: "timer fires at 8 s", t: "n-act", xl: "process.exit(1)", x: "n-out" }), note: "The other case: a request never finishes. The timer fires and calls <code>process.exit(1)</code>, still ahead of the <code>SIGKILL</code>." },
            { stage: draw({ o: "n-done", ot: "no SIGKILL", n: "n-out", nt: "refused", s: "n-done", st: "closed", ...gone, fl: "request done", f: "n-done", tl: "deadline kept", t: "n-done", xl: "clean exit", x: "n-done" }), note: "<b>Conclusion.</b> Stop accepting, finish in-flight work, close idle connections, then exit, all inside a deadline shorter than the orchestrator's." },
        ];
    },
};

VIZ["q-38-redirect-order"] = {
    title: ">log 2>&1 and 2>&1 >log, one step at a time",
    legend: [["lg-act", "changing now"], ["lg-done", "goes to the file"], ["lg-cmp", "goes to the terminal"], ["lg-idle", "not used"]],
    build() {
        const draw = (st) => {
            let s = capHTML(260, 18, st.cmd);
            s += boxHTML(40, 40, 160, 40, "fd 1 (stdout)", st.a || "n-cmp");
            s += boxHTML(40, 130, 160, 40, "fd 2 (stderr)", st.b || "n-cmp");
            s += boxHTML(320, 40, 160, 40, "terminal", st.t || "n-cmp", st.tt || "");
            s += boxHTML(320, 130, 160, 40, "log", st.f || "n-idle", st.ft || "");
            const line = (from, to, state) => edgeHTML(202, from === 1 ? 60 : 150, 318, to === "t" ? 60 : 150, state);
            s += line(1, st.to1, st.e1 || "e-done");
            s += line(2, st.to2, st.e2 || "e-done");
            return svgHTML(520, 200, s);
        };
        const A = "cmd >log 2>&1";
        const B = "cmd 2>&1 >log";
        return [
            { stage: draw({ cmd: A, to1: "t", to2: "t" }), note: "Start: both descriptors point at the terminal. The shell applies redirections from left to right. First take <code>&gt;log 2&gt;&amp;1</code>." },
            { stage: draw({ cmd: A, to1: "f", to2: "t", a: "n-act", f: "n-done", e1: "e-act" }), note: "<code>&gt;log</code> opens the file and puts it on fd 1." },
            { stage: draw({ cmd: A, to1: "f", to2: "f", a: "n-done", b: "n-act", f: "n-done", t: "n-idle", e2: "e-act" }), note: "<code>2&gt;&amp;1</code> makes fd 2 a copy of where fd 1 points <em>now</em>: the file. They share one offset." },
            { stage: draw({ cmd: A, to1: "f", to2: "f", a: "n-done", b: "n-done", f: "n-done", ft: "out, err", t: "n-idle" }), note: "The command writes <code>out</code> and <code>err</code>. Both lines land in <code>log</code>, and nothing shows on screen." },
            { stage: draw({ cmd: B, to1: "t", to2: "t" }), note: "Now the other order, <code>2&gt;&amp;1 &gt;log</code>, starting again with both descriptors on the terminal." },
            { stage: draw({ cmd: B, to1: "t", to2: "t", b: "n-act", e2: "e-act" }), note: "<code>2&gt;&amp;1</code> comes first. It copies fd 1 onto fd 2 while fd 1 is still the terminal, so nothing visible changes." },
            { stage: draw({ cmd: B, to1: "f", to2: "t", a: "n-act", f: "n-done", e1: "e-act" }), note: "<code>&gt;log</code> then moves only fd 1 to the file. fd 2 keeps its own copy, which is the terminal." },
            { stage: draw({ cmd: B, to1: "f", to2: "t", a: "n-done", f: "n-done", ft: "out", tt: "err" }), note: "<code>err</code> goes straight to the terminal, and only <code>out</code> reaches the file." },
            { stage: draw({ cmd: "2>&1 copies, it does not follow", to1: "f", to2: "t", a: "n-done", f: "n-done", ft: "stdout only", tt: "stderr" }), note: "<b>Conclusion.</b> <code>2&gt;&amp;1</code> means copy where fd 1 points right now. To send both streams to the file, write <code>&gt;log 2&gt;&amp;1</code>." },
        ];
    },
};

VIZ["q-39-locate-byte"] = {
    title: "Finding byte 1,000,000 through the inode",
    legend: [["lg-act", "looking or reading now"], ["lg-done", "covered or found"], ["lg-out", "not enough"], ["lg-idle", "not needed"]],
    build() {
        const draw = (st) => {
            let s = capHTML(260, 18, st.cap);
            s += boxHTML(20, 40, 150, 40, "12 direct", st.d || "n-idle", st.dt || "");
            s += boxHTML(185, 40, 150, 40, "single", st.s || "n-idle", st.st || "");
            s += boxHTML(350, 40, 70, 40, "double", st.db || "n-idle", st.dbt || "");
            s += boxHTML(430, 40, 70, 40, "triple", st.tr || "n-idle", st.trt || "");
            s += boxHTML(185, 130, 150, 40, st.ib || "indirect block", st.i || "n-idle", "1,024 pointers");
            s += boxHTML(185, 216, 150, 40, st.data || "data block", st.k || "n-idle");
            s += edgeHTML(260, 98, 260, 128, st.e1 || "e-idle");
            s += edgeHTML(260, 188, 260, 214, st.e2 || "e-idle");
            return svgHTML(520, 270, s);
        };
        const sizes = { d: "n-done", dt: "48 KB", s: "n-done", st: "+ 4 MB", db: "n-done", dbt: "4 GB", tr: "n-done", trt: "4 TB" };
        const found = { d: "n-out", dt: "ends at 11", s: "n-done" };
        return [
            { stage: draw({ cap: "block size 4 KB", i: "n-act" }), note: "An inode holds 12 direct pointers and then indirect ones. One 4 KB block holds <code>4096 / 4 = 1024</code> four-byte pointers." },
            { stage: draw({ cap: "largest file", d: "n-act", dt: "48 KB" }), note: "The 12 direct pointers reach <code>12 × 4 KB = 48 KB</code>." },
            { stage: draw({ cap: "largest file", d: "n-done", dt: "48 KB", s: "n-act", st: "+ 4 MB" }), note: "Single indirection adds 1,024 blocks, which is about 4 MB." },
            { stage: draw({ cap: "largest file: about 4 TB", ...sizes }), note: "Each further level multiplies by 1,024: double gives 4 GB and triple gives 4 TB. That is the size limit." },
            { stage: draw({ cap: "byte 1,000,000 / 4096 = block 244", k: "n-act", data: "block 244" }), note: "Now read byte 1,000,000. Dividing by 4096 and rounding down puts it in file block <code>244</code>." },
            { stage: draw({ cap: "244 is past the 12 direct blocks", d: "n-out", dt: "ends at 11", data: "block 244" }), note: "Direct pointers cover only blocks 0 to 11, so block 244 is beyond them." },
            { stage: draw({ cap: "244 - 12 = 232", ...found, s: "n-act", data: "block 244" }), note: "<code>244 - 12 = 232</code>, which is less than 1,024. So the pointer is entry 232 of the single indirect block." },
            { stage: draw({ cap: "disk read 1", ...found, i: "n-act", ib: "entry [232]", e1: "e-act", data: "block 244" }), note: "<b>Read 1:</b> load the indirect block from disk and take entry <code>232</code>." },
            { stage: draw({ cap: "disk read 2", ...found, i: "n-done", ib: "entry [232]", e1: "e-done", k: "n-act", data: "block 244", e2: "e-act" }), note: "<b>Read 2:</b> follow that pointer and load the data block. Uncached, the access costs two reads." },
            { stage: draw({ cap: "indirect block cached: 1 read", ...found, i: "n-done", ib: "in RAM", e1: "e-done", k: "n-done", data: "block 244", e2: "e-done" }), note: "If the indirect block is already cached, only the data block needs a disk read." },
            { stage: draw({ cap: "also watch inodes: df -i", d: "n-done", dt: "48 KB", s: "n-done", st: "+ 4 MB", db: "n-done", dbt: "4 GB", tr: "n-done", trt: "4 TB", i: "n-done", k: "n-done" }), note: "<b>Conclusion.</b> The pointer tree keeps small files cheap and still allows about 4 TB. Byte 1,000,000 costs two reads, or one with a cached indirect block." },
        ];
    },
};

VIZ["q-40-replay-log"] = {
    title: "Recovery: replay what committed, drop the rest",
    legend: [["lg-act", "processing now"], ["lg-cmp", "not yet replayed"], ["lg-done", "safe on disk"], ["lg-out", "discarded"], ["lg-idle", "not written"]],
    build() {
        const draw = (st) => {
            const m = st.m || ["n-cmp", "n-cmp", "n-cmp", "n-cmp"];
            const rows = ["tx1: bitmap[7]=1", "tx1: inode.ptr=7", "tx1: commit", "tx2: bitmap[8]=1"];
            let s = capHTML(125, 18, "journal") + capHTML(395, 18, "disk");
            rows.forEach((r, i) => { s += boxHTML(30, 32 + i * 46, 190, 36, r, m[i]); });
            s += boxHTML(300, 32, 190, 36, "bitmap[7] = 1", st.d1 || "n-done");
            s += boxHTML(300, 78, 190, 36, st.ptr || "inode.ptr: empty", st.d2 || "n-idle");
            s += boxHTML(300, 124, 190, 36, "bitmap[8]: empty", st.d3 || "n-idle");
            s += capHTML(260, 232, st.cap);
            return svgHTML(520, 244, s);
        };
        const done = { ptr: "inode.ptr = 7", d2: "n-done" };
        return [
            { stage: draw({ cap: "power failed" }), note: "After the crash, the journal has all of tx1 with its commit record, but tx2 has none. On disk, tx1 is only half applied." },
            { stage: draw({ cap: "scan for commit records", m: ["n-cmp", "n-cmp", "n-act", "n-cmp"] }), note: "On mount, the file system scans the log for commit records. Only tx1 has one, so <code>committed = {1}</code>." },
            { stage: draw({ cap: "redo record 1", m: ["n-act", "n-cmp", "n-done", "n-cmp"], d1: "n-act" }), note: "Replay record 1: set <code>bitmap[7]</code> to 1. It already was 1, and setting it again does no harm." },
            { stage: draw({ cap: "redo record 2", m: ["n-done", "n-act", "n-done", "n-cmp"], ...done, d2: "n-act" }), note: "Replay record 2: set <code>inode.ptr</code> to 7. This is the half that was missing." },
            { stage: draw({ cap: "check record 4", m: ["n-done", "n-done", "n-done", "n-act"], ...done }), note: "The next record belongs to tx2. There is no commit record for tx2." },
            { stage: draw({ cap: "tx2 never happened", m: ["n-done", "n-done", "n-done", "n-out"], ...done }), note: "So tx2 is discarded as if it had never started. <code>bitmap[8]</code> stays unwritten." },
            { stage: draw({ cap: "power fails again during recovery", m: ["n-cmp", "n-cmp", "n-cmp", "n-cmp"], ...done }), note: "Power could fail during recovery too. The next mount simply starts the scan from the beginning." },
            { stage: draw({ cap: "replay again: same result", m: ["n-done", "n-done", "n-done", "n-out"], ...done }), note: "Replaying twice changes nothing, because each record says <em>set this to X</em>, never <em>add one</em>. It is idempotent." },
            { stage: draw({ cap: "all of tx1, none of tx2", m: ["n-done", "n-done", "n-done", "n-out"], ...done, d3: "n-out" }), note: "<b>Conclusion.</b> No commit record, no change. The commit is written only after the rest is safely on disk, which is what the flush barriers guarantee." },
        ];
    },
};

VIZ["q-41-uring-or-epoll"] = {
    title: "epoll or io_uring: how to decide",
    legend: [["lg-act", "looking at this"], ["lg-cmp", "waiting"], ["lg-done", "works well"], ["lg-out", "fails or no gain"], ["lg-idle", "idle"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(20, 16, 140, 42, "your program", st.p || "n-idle");
            s += boxHTML(360, 16, 140, 42, "kernel", st.k || "n-idle");
            s += edgeHTML(162, 28, 358, 28, st.e1 || "e-idle");
            s += edgeHTML(358, 48, 162, 48, st.e2 || "e-idle");
            s += capHTML(260, 80, st.msg);
            s += boxHTML(20, 110, 230, 42, "epoll: ready", st.ep || "n-idle", st.et || "");
            s += boxHTML(270, 110, 230, 42, "io_uring: finished", st.ur || "n-idle", st.ut || "");
            return svgHTML(520, 178, s);
        };
        return [
            { stage: draw({ msg: "two different questions" }), note: "<code>epoll</code> answers <em>which descriptor is ready?</em> <code>io_uring</code> answers <em>which operation is finished?</em>" },
            { stage: draw({ msg: "descriptor is ready", p: "n-cmp", k: "n-act", e2: "e-act", ep: "n-act" }), note: "With <code>epoll</code>, the kernel only says a descriptor is ready. No data has moved yet." },
            { stage: draw({ msg: "now read() it yourself", p: "n-act", e1: "e-act", ep: "n-act", et: "one more syscall" }), note: "Your program must then make a syscall of its own to do the read or write." },
            { stage: draw({ msg: "submit several operations", p: "n-act", e1: "e-act", ur: "n-act", ut: "one crossing" }), note: "With <code>io_uring</code>, you submit many operations in one crossing into the kernel. This batching is the first real advantage." },
            { stage: draw({ msg: "results come back done", p: "n-done", k: "n-done", e2: "e-act", ur: "n-done", ut: "one crossing" }), note: "The kernel reports each operation as finished, with its result. No follow-up syscall is needed to do the I/O." },
            { stage: draw({ msg: "regular file: always 'ready'", p: "n-cmp", k: "n-cmp", ep: "n-out", et: "then it blocks", ur: "n-done", ut: "works on files" }), note: "The second advantage: a regular file always claims to be ready and then blocks, so <code>epoll</code> cannot handle it. <code>io_uring</code> can." },
            { stage: draw({ msg: "storage engine or proxy", ur: "n-done", ut: "clear gain", ep: "n-idle" }), note: "At hundreds of thousands of operations per second, as in storage engines and proxies, <code>io_uring</code> shines." },
            { stage: draw({ msg: "typical web service", ur: "n-out", ut: "no visible gain", ep: "n-done", et: "good enough" }), note: "In a typical web service the database takes most of the time, so you will not measure a difference." },
            { stage: draw({ msg: "Docker default seccomp", p: "n-act", k: "n-out", ur: "n-out", ut: "blocked", ep: "n-done", et: "allowed" }), note: "Check the platform too. Because of its record of kernel vulnerabilities, Docker's default seccomp profile blocks <code>io_uring</code>." },
            { stage: draw({ msg: "workload, then platform", ur: "n-done", ut: "heavy I/O, files", ep: "n-done", et: "ordinary servers" }), note: "<b>Conclusion.</b> Choose <code>io_uring</code> for very high operation rates or file I/O where the platform allows it. Otherwise <code>epoll</code> is enough." },
        ];
    },
};

VIZ["q-42-head-travel"] = {
    title: "Head travel: FCFS, SSTF and LOOK",
    legend: [["lg-act", "head now"], ["lg-done", "served"], ["lg-cmp", "start"], ["lg-idle", "waiting"]],
    build() {
        const queue = [98, 183, 37, 122, 124, 65, 67, 14];
        const X = (t) => 30 + t * 2.5;
        const draw = (name, order, n, total) => {
            let s = capHTML(260, 16, total === null ? name : `${name}: ${total} tracks`);
            s += edgeHTML(X(0), 46, X(199), 46, "e-idle");
            queue.forEach((t) => {
                const i = order.indexOf(t);
                s += `<circle cx="${X(t)}" cy="46" r="5" class="${i >= 0 && i < n ? "n-done" : "n-idle"}" stroke-width="2"/>`;
            });
            const path = [53, ...order.slice(0, n)];
            path.forEach((t, i) => {
                const y = 72 + i * 24;
                if (i) s += edgeHTML(X(path[i - 1]), y - 24, X(t), y, "e-done");
            });
            path.forEach((t, i) => {
                const y = 72 + i * 24;
                const state = i === path.length - 1 ? "n-act" : i ? "n-done" : "n-cmp";
                s += `<circle cx="${X(t)}" cy="${y}" r="5" class="${state}" stroke-width="2"/>`;
                const w = String(t).length * 7 + 4;
                s += `<rect x="${t > 170 ? X(t) - 9 - w : X(t) + 7}" y="${y - 7}" width="${w}" height="14" fill="#0a0c10"/>`;
                s += capHTML(X(t) + (t > 170 ? -11 : 9), y + 4, String(t), t > 170 ? "end" : "start");
            });
            return svgHTML(560, 280, s);
        };
        const fcfs = queue;
        const sstf = [65, 67, 37, 14, 98, 122, 124, 183];
        const look = [65, 67, 98, 122, 124, 183, 37, 14];
        return [
            { stage: draw("start", [], 0, 0), note: "The head is at track <code>53</code>. Eight requests wait: 98, 183, 37, 122, 124, 65, 67 and 14." },
            { stage: draw("FCFS", fcfs, 2, 130), note: "<b>FCFS</b> serves in arrival order: 53 to 98 is 45 tracks, then 98 to 183 is 85. Total so far: 130." },
            { stage: draw("FCFS", fcfs, 3, 276), note: "The next arrival is 37, so the head crosses back 146 tracks. Total: 276." },
            { stage: draw("FCFS", fcfs, 8, 477), note: "The rest are served in order: 122, 124, 65, 67, 14. FCFS travels <b>477</b> tracks." },
            { stage: draw("SSTF", sstf, 2, 14), note: "<b>SSTF</b> always takes the nearest request: 65 (12 tracks), then 67 (2 more)." },
            { stage: draw("SSTF", sstf, 4, 67), note: "From 67, track 37 is nearest (30), then 14 (23). Total: 67." },
            { stage: draw("SSTF", sstf, 8, 236), note: "Then 98, 122, 124 and 183. SSTF travels <b>236</b> tracks, but a far request can starve if near ones keep arriving." },
            { stage: draw("LOOK", look, 2, 14), note: "<b>LOOK</b> sweeps in one direction, here upwards first: 65 and 67." },
            { stage: draw("LOOK", look, 6, 130), note: "It continues to 98, 122, 124 and 183, the last request above. It does not go on to the end of the disk. Total: 130." },
            { stage: draw("LOOK", look, 8, 299), note: "Now it turns round and sweeps down to 37 and 14. LOOK travels <b>299</b> tracks." },
            { stage: draw("SSTF 236, LOOK 299, FCFS 477", look, 8, null), note: "<b>Conclusion.</b> SSTF moves least here but can starve. LOOK bounds every wait, which is why kernels shipped the elevator family. An SSD has no head, so the question disappears." },
        ];
    },
};

VIZ["q-43-shrink-reach"] = {
    title: "Containing code execution, one defence at a time",
    legend: [["lg-act", "adding now"], ["lg-out", "attacker can reach"], ["lg-done", "shut off"], ["lg-cmp", "extra hurdle only"]],
    build() {
        const draw = (st) => {
            const k = st.k;
            let s = boxHTML(160, 12, 200, 40, "attacker's code", st.a || "n-out", "inside image service");
            const boxes = ["root powers", "regain via setuid", "socket, execve", "files, network", "host kernel"];
            const pos = [[20, 110], [190, 110], [360, 110], [105, 180], [275, 180]];
            boxes.forEach((b, i) => {
                const [x, y] = pos[i];
                s += boxHTML(x, y, 140, 40, b, i < k ? "n-done" : i === st.now ? "n-act" : "n-out");
            });
            s += capHTML(260, 250, st.cap);
            return svgHTML(520, 262, s);
        };
        return [
            { stage: draw({ k: 0, cap: "assume the bug exists" }), note: "The attacker already runs code inside the service. The goal is to shrink what that code can reach." },
            { stage: draw({ k: 0, now: 0, cap: "1. unprivileged user, no capabilities" }), note: "Step 1: run as an unprivileged user with every capability dropped. It costs nothing, so it comes first." },
            { stage: draw({ k: 1, now: 1, cap: "2. no_new_privs" }), note: "Root powers are gone. Step 2: set <code>no_new_privs</code>, so no setuid binary can hand privilege back." },
            { stage: draw({ k: 2, now: 2, cap: "3. seccomp allowlist" }), note: "Step 3: a seccomp allowlist. An image decoder needs neither <code>socket</code> nor <code>execve</code>." },
            { stage: draw({ k: 3, cap: "no reverse shell" }), note: "Without those two system calls the attacker cannot open a reverse shell." },
            { stage: draw({ k: 3, now: 3, cap: "4. read-only root, no network" }), note: "Step 4: give it a read-only root file system and no network namespace access." },
            { stage: draw({ k: 4, now: 4, cap: "5. microVM for untrusted input" }), note: "One thing is left: a kernel bug. For untrusted input at scale, step 5 is to put the service in a microVM." },
            { stage: draw({ k: 5, a: "n-out", cap: "a kernel bug stops at the guest" }), note: "Now a bug in the guest kernel is not game over, because the host is behind the VM boundary." },
            { stage: draw({ k: 5, a: "n-cmp", cap: "ASLR, NX, canaries: before entry only" }), note: "ASLR, NX and stack canaries make the break-in harder. They never limit what happens after it succeeds." },
            { stage: draw({ k: 5, a: "n-out", cap: "least privilege comes first" }), note: "<b>Conclusion.</b> Layer in this order: drop privilege, block regaining it, filter system calls, restrict files and network, then isolate with a microVM." },
        ];
    },
};

VIZ["q-44-quota-throttle"] = {
    title: "A 2-CPU quota spent by 64 threads",
    legend: [["lg-act", "running now"], ["lg-out", "frozen (throttled)"], ["lg-done", "healthy"], ["lg-cmp", "waiting"], ["lg-idle", "idle"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(20, 14, 150, 40, st.th || "64 threads", st.t || "n-idle");
            s += boxHTML(185, 14, 150, 40, st.bud || "budget: 200 ms", st.b || "n-idle");
            s += boxHTML(350, 14, 150, 40, st.host || "64-core host", st.h || "n-idle");
            s += capHTML(20, 90, "one period = 100 ms", "start");
            s += boxHTML(20, 100, 60, 40, st.run || "0-3", st.r || "n-idle", "ms");
            s += boxHTML(84, 100, 416, 40, st.rest || "rest of period", st.f || "n-idle", "3 to 100 ms");
            s += boxHTML(135, 184, 250, 40, st.msg || "limit: 2 CPUs", st.m || "n-idle");
            return svgHTML(520, 236, s);
        };
        return [
            { stage: draw({}), note: "The container is limited to 2 CPUs, but the host has 64 cores." },
            { stage: draw({ b: "n-act", msg: "shared by all threads" }), note: "A limit of 2 CPUs means <code>200 ms</code> of CPU time in every 100 ms period, shared by all the threads together." },
            { stage: draw({ h: "n-act", t: "n-act", msg: "runtime sees 64 cores" }), note: "The runtime counts 64 cores, not the quota, and starts 64 threads." },
            { stage: draw({ t: "n-act", b: "n-act", r: "n-act", msg: "64 threads run at once" }), note: "All 64 run in parallel. Together they use 64 ms of CPU time for each millisecond that passes." },
            { stage: draw({ t: "n-out", bud: "budget: 0 ms", b: "n-out", r: "n-done", msg: "gone in about 3 ms" }), note: "After about <code>200 / 64 ≈ 3 ms</code> the whole budget is spent." },
            { stage: draw({ t: "n-out", bud: "budget: 0 ms", b: "n-out", r: "n-done", rest: "all threads frozen: 97 ms", f: "n-out", msg: "requests wait", m: "n-cmp" }), note: "Every thread is then frozen for the remaining <code>97 ms</code>. A request caught here simply waits, which gives the bad tail latency." },
            { stage: draw({ h: "n-done", host: "average: 60%", r: "n-done", rest: "freezes hidden in average", f: "n-cmp", msg: "looks healthy", m: "n-done" }), note: "The average CPU reads only 60%, because the frozen time is averaged in." },
            { stage: draw({ r: "n-done", rest: "throttled time", f: "n-out", msg: "cpu.stat: nr_throttled", m: "n-act" }), note: "Confirm the diagnosis with <code>nr_throttled</code> in <code>cpu.stat</code>." },
            { stage: draw({ th: "2 threads", t: "n-done", b: "n-done", run: "run", r: "n-act", rest: "2 threads keep running", f: "n-act", msg: "size pool from quota" }), note: "Fix: size the pools from the quota, not the host. Two threads can use at most 200 ms in a 100 ms period." },
            { stage: draw({ th: "2 threads", t: "n-done", bud: "budget: enough", b: "n-done", run: "run", r: "n-done", rest: "no throttling", f: "n-done", msg: "read cpu.max", m: "n-done" }), note: "<b>Conclusion.</b> A CPU quota is time per period, not a number of cores. Start as many workers as the quota allows, and threads stop being frozen." },
        ];
    },
};

VIZ["q-45-find-the-wait"] = {
    title: "2 s request, 30 ms CPU: finding the rest",
    legend: [["lg-act", "checking now"], ["lg-cmp", "possible cause"], ["lg-out", "ruled out or blind"], ["lg-done", "found"], ["lg-idle", "not checked"]],
    build() {
        const draw = (st) => {
            let s = boxHTML(20, 16, 120, 40, "CPU: 30 ms", st.c || "n-idle");
            s += boxHTML(146, 16, 354, 40, st.wait || "unexplained: 1.97 s", st.w || "n-cmp");
            s += boxHTML(20, 100, 150, 40, "S: sleeping", st.s || "n-idle", "socket, lock, timer");
            s += boxHTML(185, 100, 150, 40, "D: disk wait", st.d || "n-idle", "storage");
            s += boxHTML(350, 100, 150, 40, "R: runnable", st.r || "n-idle", "queued for a core");
            s += boxHTML(20, 190, 480, 40, st.tool || "tool: CPU profiler", st.t || "n-idle");
            return svgHTML(520, 242, s);
        };
        return [
            { stage: draw({}), note: "A request takes 2 seconds, and the CPU profile shows only 30 ms of work." },
            { stage: draw({ c: "n-act", w: "n-out", t: "n-out", tool: "profiler samples running only" }), note: "A CPU profiler samples only running threads, so it cannot see the 1.97 s of waiting." },
            { stage: draw({ s: "n-cmp", d: "n-cmp", r: "n-cmp", tool: "check the thread state", t: "n-act" }), note: "Work outward from the thread that handles the request. First look at its state." },
            { stage: draw({ s: "n-act", tool: "S: socket, lock or timer", t: "n-cmp" }), note: "<code>S</code> means it is waiting on a socket, a lock or a timer." },
            { stage: draw({ s: "n-idle", d: "n-act", r: "n-act", tool: "D: storage. R: run queue", t: "n-cmp" }), note: "<code>D</code> would point to storage. <code>R</code> would mean waiting for a core, so you would check the run queue and throttling." },
            { stage: draw({ s: "n-done", d: "n-out", r: "n-out", tool: "strace -f -T: time per syscall", t: "n-act" }), note: "In this trace the thread is sleeping in a system call. <code>strace -T</code> prints the time spent in each one." },
            { stage: draw({ s: "n-done", wait: "recvfrom(14): 1.941 s", w: "n-act", tool: "one long call", t: "n-done" }), note: "One line stands out: <code>recvfrom(14, ...)</code> took <code>1.941022</code> seconds." },
            { stage: draw({ s: "n-done", wait: "recvfrom(14): 1.941 s", w: "n-done", tool: "ss -tnp: who is on fd 14?", t: "n-act" }), note: "A long <code>recvfrom</code> is someone else's service. <code>ss -tnp</code> shows who is at the other end of fd 14." },
            { stage: draw({ c: "n-done", s: "n-done", wait: "waiting on a remote service", w: "n-done", tool: "off-CPU flame graph: which stack", t: "n-cmp" }), note: "An off-CPU flame graph would show the code path that led to the wait. A long <code>futex</code> would have meant a lock or an empty queue." },
            { stage: draw({ c: "n-done", s: "n-done", wait: "found: 1.94 s on fd 14", w: "n-done", tool: "state, then syscall, then peer", t: "n-done" }), note: "<b>Conclusion.</b> For missing time, measure waiting, not CPU: check the thread state, find the slow call, then find who it was waiting for." },
        ];
    },
};

});
