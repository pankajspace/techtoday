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
            at("zb", "rn>zb", "<b>Conclusion.</b> It stays a zombie until its parent collects the exit status. A process waiting for anything passes through ready before it runs again."),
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
                frame(live, [z(1), z(2), z(3)].map((j, i) => (i === 0 ? { t: "kill -9 → job 1", c: "is-act" } : j)), "Dev sends <code>SIGKILL</code> to job 1."),
                frame(live, [z(1), z(2), z(3)], "Nothing changes: a zombie is already dead."),
                frame({ t: "launcher, still not waiting", c: "is-out" }, [z(1), z(2), z(3)], "<b>Conclusion.</b> Signals cannot remove a zombie. Only a wait can."),
            ]);
        }
        if (option === "parent") {
            return start.concat([
                frame({ t: "launcher exits", c: "is-act" }, [z(1), z(2), z(3)], "Dev stops the launcher."),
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
        const base = ["code", "sold = 0", "fd 7: bookings.log"];
        const sh = (v, cls) => ["code", cls ? { text: "sold = " + v, cls } : "sold = " + v, "fd 7: bookings.log"];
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
        const map = (at, state) => ({ at, width: 0.12, label: "map", state });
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
        const frame = (jobs, hot, prod, cons, note) => {
            const cells = Array.from({ length: 8 }, (_, i) => (jobs[i] === undefined ? "-" : String(jobs[i])));
            const marks = {};
            jobs.forEach((_, i) => { marks[i] = "is-done"; });
            if (hot >= 0) marks[hot] = "is-active";
            const chip = (p) => ({ t: p[0], c: p[1] });
            return { stage: stackHTML(rowHTML("boxoffice", [chip(prod)]), rowHTML("queue (head on the left)", cellsHTML(cells, marks)), rowHTML("ticketd", [chip(cons)]), rowHTML("semaphores", ["empty = " + (8 - jobs.length), "full = " + jobs.length])), note };
        };
        const run = ["running", "is-act"], idle = ["busy elsewhere", ""], sleepFull = ["asleep on full", "is-out"], sleepEmpty = ["asleep on empty", "is-out"];
        const q = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
        return [
            frame([], -1, idle, ["starting", ""], "The queue is empty: <code>empty = 8</code>, <code>full = 0</code>."),
            frame([], -1, idle, sleepFull, "<code>ticketd</code> calls <code>wait(full)</code>. The value is 0, so it sleeps."),
            frame([417], 0, run, sleepFull, "A booking is paid. <code>boxoffice</code> takes a free slot, locks, writes job 417 and unlocks."),
            frame([417], -1, idle, ["woken", "is-act"], "<code>post(full)</code> wakes <code>ticketd</code>."),
            frame([], -1, idle, ["renders 417", "is-act"], "<code>ticketd</code> removes job 417, then posts <code>empty</code>. Rendering takes 40 ms of CPU."),
            frame(q(418, 420), 2, run, ["renders 417", "is-act"], "The premiere sale starts. Jobs 418 to 420 arrive during that render."),
            frame(q(418, 425), 7, run, ["renders 417", "is-act"], "Jobs keep coming. All 8 slots are taken: <code>empty = 0</code>."),
            frame(q(418, 425), -1, sleepEmpty, ["renders 417", "is-act"], "<code>boxoffice</code>'s producer thread calls <code>wait(empty)</code> for job 426 and sleeps. This is back-pressure."),
            frame(q(419, 425), -1, sleepEmpty, ["takes 418", "is-act"], "<code>ticketd</code> finishes 417 and takes job 418 from the head."),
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
    title: "Where Did the 30 GB Go?",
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
        const held = { t: "holds log, 30 GB, no name", c: "is-act" };
        const start = [
            frame(236, 206, held, "is-out", "<code>df</code> says 236 GB are used. <code>du</code> can account for only 206 GB."),
            frame(236, 206, held, "is-out", "The difference is 30 GB: the size the log had when it was deleted.", "gap: 236 − 206 = 30 GB"),
        ];
        if (!release) return start.concat([
            frame(236, 206, held, "is-act", "Asha looks for something else to delete, say 2 GB of old reports.", "removing 2 GB of reports"),
            frame(234, 204, held, "is-out", "Both numbers fall by 2 GB. The gap is still 30 GB.", "gap: 234 − 204 = 30 GB"),
            frame(234, 204, held, "is-out", "<code>boxoffice</code> keeps writing into the nameless file, so <code>df</code> would climb again.", { t: "the hidden log keeps growing", c: "is-out" }),
            frame(234, 204, held, "is-out", "<b>Conclusion.</b> Deleting other files never frees a file that is deleted but open.", "wrong target: the space has no name"),
        ]);
        return start.concat([
            frame(236, 206, { t: "PID 4100: log (deleted)", c: "is-cmp" }, "is-out", "<code>lsof +L1</code> lists open files with no name left, and shows PID 4100."),
            frame(236, 206, { t: "restart requested", c: "is-act" }, "is-act", "Restart <code>boxoffice</code>, or empty the file through <code>/proc/4100/fd</code>."),
            frame(236, 206, { t: "old descriptor closed", c: "is-act" }, "is-act", "The last descriptor closes: links 0 and opens 0."),
            frame(206, 206, { t: "writes a new log", c: "is-done" }, "is-done", "<b>Conclusion.</b> 30 GB come back, and <code>df</code> agrees with <code>du</code> again."),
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
        const at = (n, e = {}, sub = {}) => scene(600, 215, nodes, edges, { n, e, sub });
        return [
            { stage: at({}), note: "<code>boxoffice</code> wants the seat map of Screen 1. The page cache does not hold it yet." },
            { stage: at({ app: "n-act" }, { "app>fs": "e-act" }, { app: "read(fd)" }), note: "A pool thread calls <code>read()</code> and enters the kernel." },
            { stage: at({ fs: "n-act" }, { "fs>pc": "e-act" }, { fs: "screen1.map" }), note: "The kernel finds the file and looks in the page cache." },
            { stage: at({ pc: "n-out", app: "n-cmp" }, {}, { pc: "miss", app: "asleep" }), note: "<b>Miss.</b> The data is not in RAM. The thread will have to sleep." },
            { stage: at({ fs: "n-act", app: "n-cmp" }, { "fs>pc": "e-done" }, { fs: "which blocks?", app: "asleep" }), note: "The file system translates the file position into disk blocks." },
            { stage: at({ bl: "n-act", app: "n-cmp" }, { "pc>bl": "e-act" }, { bl: "queued", app: "asleep" }), note: "The block layer queues the request." },
            { stage: at({ drv: "n-act", app: "n-cmp" }, { "bl>drv": "e-act" }, { drv: "submit", app: "asleep" }), note: "The driver hands the request to the device." },
            { stage: at({ ssd: "n-act", app: "n-cmp" }, { "drv>ssd": "e-act" }, { ssd: "copying (DMA)", app: "asleep" }), note: "The SSD copies the blocks into RAM by itself. The CPU runs other work." },
            { stage: at({ drv: "n-act", ssd: "n-done", app: "n-cmp" }, { "drv>ssd": "e-done" }, { drv: "interrupt!", app: "asleep" }), note: "An interrupt says the request is finished. The driver handles it." },
            { stage: at({ pc: "n-done", app: "n-act" }, { "fs>pc": "e-done" }, { pc: "holds the data", app: "woken" }), note: "The page is now in the cache and the thread is woken." },
            { stage: at({ pc: "n-done", app: "n-done" }, { "app>fs": "e-done", "fs>pc": "e-done" }, { app: "got 120 bytes" }), note: "The kernel copies the 120 bytes into the program's buffer." },
            { stage: at({ app: "n-act", pc: "n-done", bl: "n-idle" }, { "app>fs": "e-act", "fs>pc": "e-act" }, { app: "read again", pc: "hit" }), note: "A second <code>read()</code> finds the data in the page cache: a <b>hit</b>." },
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
    title: "125 Jobs In, 25 Tickets Out, Every Second",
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
                q(16, 2, 0, "A booking arrives every 8 ms. <code>ticketd</code> needs 40 ms for one."),
                q(40, 4, 0, "At 40 ms five jobs have arrived and one ticket is done: 4 wait."),
                q(72, 8, 0, "At 72 ms the queue is full."),
                q(88, 8, 1, "At 80 ms one place frees up and is taken at once. The booking at 88 ms is told to retry."),
                q(1000, 8, 92, "After one second: 33 accepted, 92 refused, still only 8 waiting."),
                q(1000, 8, 92, "<b>Conclusion.</b> The wait stays at most 8 × 40 = <b>320 ms</b>, and overload is visible at once."),
            ].map((f, i) => i === 6 ? { stage: stackHTML(f.stage, rowHTML("longest wait", [{ t: "320 ms", c: "is-done" }])), note: f.note } : f);
        }
        const p = (sec, jobs, state, wait, note) => ({
            stage: stackHTML(rowHTML("time", [sec]), rowHTML("jobs in the pipe", [{ t: jobs + " of 1024", c: state }]), rowHTML("wait for a new job", [wait]), rowHTML("boxoffice", [{ t: state === "is-out" ? "blocked in write()" : "running", c: state === "is-out" ? "is-out" : "is-done" }])),
            note,
        });
        return [
            p("0 s", 0, "is-done", "0 s", "The pipe is empty."),
            p("1 s", 100, "is-act", "4 s", "After one second 125 jobs went in and 25 came out: <b>100</b> wait."),
            p("2 s", 200, "is-act", "8 s", "Every second adds 100 more."),
            p("5 s", 500, "is-act", "20 s", "Half a thousand jobs. Each needs 40 ms, so a new one waits 20 s."),
            p("8 s", 800, "is-act", "32 s", "Nobody has seen an error yet."),
            p("10.24 s", 1024, "is-out", "about 41 s", "The pipe is full. <code>boxoffice</code> now sleeps inside <code>write()</code>."),
            p("after that", 1024, "is-out", "about 41 s", "<b>Conclusion.</b> The pipe only delayed the problem by 10 s. Bookings now move at 25 per second."),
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
            f([act("kill 4100")], [], ["serving Mira"], "Dev runs <code>kill 4100</code>. With no signal named, that is <code>SIGTERM</code> (15)."),
            f([done("kill 4100")], [act("check user IDs")], ["serving Mira"], "The kernel checks that the sender may signal this process."),
            f([done("kill 4100")], [cmp("SIGTERM pending")], ["serving Mira"], "The signal is now <b>pending</b>. <code>kill</code> is finished: it does not wait for any reaction."),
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
            f({ i: "n-out" }, { "d>i": "e-done" }, { i: "exit 137" }, "<b>Conclusion.</b> Ten slow seconds, then a forced kill with no cleanup."),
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
            frame("top -H -p 4100", ["requests queue behind one thread"], [x, d, d, d], "<b>Conclusion.</b> The suspect is CPU, in <b>one thread</b>. The fix is more processes or workers, or cheaper requests."),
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
                { stage: at({ c: "n-act", ct: "n-act" }, {}, { c: "calls exec", ct: "new, empty" }, { ct: "new mapping" }), note: "The child calls <code>exec</code>. Its old mappings are thrown away and the new program is mapped. Same PID." },
                { stage: at({ p: "n-cmp", c: "n-act", ct: "n-idle" }, {}, { p: "waitpid()", c: "runs renderer" }, { ct: "new mapping" }), note: "The parent waits. The child runs the new program." },
                { stage: at({ p: "n-cmp", c: "n-out", ct: "hide" }, {}, { p: "waitpid()", c: "zombie, status 0" }), note: "The child calls <code>_exit</code>. Its memory goes; a zombie keeps the status." },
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
            frame(done, [sp ? "100 bookings a second" : "jobs queue in ticketd (8)"], ms(3), sp ? "At 100 bookings a second this adds up to about 350 ms of every second." : "The queue of 8 jobs limits how much work piles up."),
            frame({ t: "idle", c: "is-ghost" }, [], sp ? "about 350 ms per second" : "no fork per booking", sp ? "<b>Conclusion.</b> Spawning from a large process on the main thread steals time from every request." : "<b>Conclusion.</b> A long-lived worker is created once, so bookings pay no fork."),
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
            stage: splitHTML(stackHTML(rowHTML("parent buffer", [pb]), rowHTML("child buffer", [cb]), rowHTML("log file", out)), "nightly.c", lines, i < 0 ? {} : { [i]: "is-act" }),
            note,
        });
        const none = { t: "no child yet", c: "is-ghost" };
        const gone = { t: "child gone", c: "is-ghost" };
        const nothing = [{ t: "nothing yet", c: "is-ghost" }];
        const start = [
            f(empty, none, nothing, -1, "<code>nightly</code> writes to a file, so stdout is buffered in memory."),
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
            f(counts[3], user ? { t: "seats not sold", c: "is-out" } : { t: "keeps selling", c: "is-done" }, user ? "<b>Conclusion.</b> A per-user limit lets one service starve its neighbours." : "<b>Conclusion.</b> A per-service limit keeps the damage inside the faulty service.", "EAGAIN"),
        ];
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
            f(["G1"], { text: "M0: asleep, no P", cls: "is-ghost" }, [], run("M1 (P1): runs G4"), run("M2 (P0): runs G5"), "The read returns. <code>G1</code> is runnable again and waits in a queue. M0 has no P, so it sleeps."),
            f([], { text: "M0: asleep, no P", cls: "is-ghost" }, [], fin("M1: G4 done"), run("M2 (P0): runs G1"), "M2 picks up <code>G1</code>. It continues on a different thread than before."),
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
    title: "Two render permits for five workers",
    legend: [["lg-act", "acting"], ["lg-done", "rendering"], ["lg-out", "rule broken"]],
    options: [{ value: "cas", label: "CAS the count" }, { value: "read", label: "Read, then subtract" }],
    build(option = "cas") {
        const s = (p, inside, wait, note, cls = "is-done") => ({ stage: stackHTML(rowHTML("free permits", [{ t: String(p), c: p < 0 ? "is-out" : "is-act" }]),
            rowHTML("rendering", inside.length ? inside.map((t) => ({ t, c: cls })) : [{ t: "nobody", c: "is-ghost" }]),
            rowHTML("waiting", wait.length ? wait : [{ t: "nobody", c: "is-ghost" }])), note });
        if (option === "read") return [
            s(2, [], ["W1", "W2", "W3"], "Two permits, three workers shown."),
            s(1, ["W1"], ["W2", "W3"], "W1 takes a permit."),
            s(1, ["W1"], ["W2 saw 1", "W3"], "W2 reads 1: there is a permit."),
            s(1, ["W1"], ["W2 saw 1", "W3 saw 1"], "W3 reads 1 before W2 subtracts."),
            s(0, ["W1", "W2"], ["W3 saw 1"], "W2 subtracts."),
            s(-1, ["W1", "W2", "W3"], [], "<b>Conclusion.</b> W3 subtracts too: count -1 and three renders at once.", "is-out"),
        ];
        return [
            s(2, [], ["W1", "W2", "W3", "W4", "W5"], "Five workers, two permits."),
            s(1, ["W1"], ["W2", "W3", "W4", "W5"], "W1 swaps 2 for 1."),
            s(0, ["W1", "W2"], ["W3", "W4", "W5"], "W2 swaps 1 for 0."),
            s(0, ["W1", "W2"], ["W3 asleep", "W4 asleep", "W5 asleep"], "The others see 0 and sleep."),
            s(1, ["W2"], ["W3 asleep", "W4 asleep", "W5 asleep"], "W1 releases: add 1, wake one."),
            s(0, ["W2", "W3"], ["W4 asleep", "W5 asleep"], "W3 wakes and swaps 1 for 0."),
            s(0, ["W3", "W4"], ["W5 asleep"], "W2 releases and W4 gets in."),
            s(0, ["W4", "W5"], [], "W3 releases and W5 gets in."),
            s(2, [], [], "<b>Conclusion.</b> All five rendered, never more than two at once."),
        ];
    },
};
})();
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

    VIZ["t37-q-readers"] = {
        title: "A Writer Arrives at 5,000 µs",
        legend: [["lg-act", "reading"], ["lg-cmp", "waiting"], ["lg-done", "writing"]],
        options: [{ value: "readers", label: "Readers preferred" }, { value: "block", label: "New readers blocked" }],
        build(option = "readers") {
            const block = option === "block";
            const f = (now, inside, waitingW, waitingR, writing, note) => ({
                stage: stackHTML(rowHTML("time", [`${now} µs`]), rowHTML("reading", inside.length ? inside.map((t) => ({ t: `from ${t}`, c: "is-act" })) : ["nobody"]),
                    rowHTML("writer", [writing ? { t: "writing", c: "is-done" } : waitingW ? { t: "waiting", c: "is-cmp" } : "not here"]),
                    rowHTML("held back", waitingR.length ? waitingR.map((t) => ({ t: `from ${t}`, c: "is-cmp" })) : ["nobody"])),
                note,
            });
            const head = [
                f("3,333", ["2222", "3333"], false, [], false, "A read starts every 1,111 µs and lasts 2,000 µs."),
                f("4,444", ["3333", "4444"], false, [], false, "Two reads overlap. The count is not 0."),
                f("5,000", ["3333", "4444"], true, [], false, "A booking arrives and must wait."),
            ];
            if (!block) return head.concat([
                f("5,333", ["4444"], true, [], false, "One reader leaves; one remains."),
                f("5,555", ["4444", "5555"], true, [], false, "A new reader is let in, because readers are already reading."),
                f("6,666", ["5555", "6666"], true, [], false, "The same pattern repeats."),
                f("59,999,555", ["59999555"], true, [], false, "Still waiting when the last read of the rush starts."),
                f("60,001,555", [], false, [], true, "<b>Conclusion.</b> The writer runs only when the rush ends: it starved for about 60 seconds."),
            ]);
            return head.concat([
                f("5,333", ["4444"], true, [], false, "One reader leaves."),
                f("5,555", ["4444"], true, ["5555"], false, "The new reader is held back behind the writer."),
                f("6,444", [], false, ["5555"], true, "The last old reader leaves. The writer starts after 1,444 µs."),
                f("after the write", ["5555"], false, [], false, "Then the held reader goes in."),
                f("steady state", ["new reads"], false, [], false, "<b>Conclusion.</b> Blocking new readers bounds the writer's wait to the reads already inside."),
            ]);
        },
    };

    VIZ["t37-q-seats"] = {
        title: "Three Moves, Three Seat Locks",
        legend: [["lg-act", "holds"], ["lg-cmp", "waiting"], ["lg-out", "deadlock"], ["lg-done", "done"]],
        options: [{ value: "source", label: "Source first" }, { value: "lower", label: "Lower screen first" }, { value: "gate", label: "Admit two" }],
        build(option = "source") {
            const f = (a, b, c, locks, note) => ({
                stage: stackHTML(rowHTML("A: 1 to 2", [a]), rowHTML("B: 2 to 3", [b]), rowHTML("C: 3 to 1", [c]), rowHTML("locks 1, 2, 3", cellsHTML(locks, Object.fromEntries(locks.map((v, i) => [i, v === "-" ? "is-ghost" : "is-active"]))))),
                note,
            });
            const h = (t) => ({ t, c: "is-act" }), w = (t) => ({ t, c: "is-cmp" }), o = (t) => ({ t, c: "is-out" }), d = { t: "done", c: "is-done" };
            const start = f("ready", "ready", "ready", ["-", "-", "-"], "A cell shows which job holds that screen's lock.");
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
    title: "What Each Action Tells You",
    legend: [["lg-act", "looking"], ["lg-out", "blocked"], ["lg-done", "explained"]],
    options: [
        { value: "restart", label: "Restart and raise the timeout" },
        { value: "stacks", label: "Read stacks and follow owners" },
    ],
    build(option = "restart") {
        const nodes = {
            b: { x: 30, y: 40, w: 120, h: 40, label: "booking" },
            p: { x: 250, y: 40, w: 140, h: 40, label: "paymentLock" },
            r: { x: 490, y: 40, w: 120, h: 40, label: "refund" },
            s: { x: 260, y: 170, w: 120, h: 40, label: "seatLock" },
        };
        const edges = [{ a: "b", b: "p" }, { a: "p", b: "r" }, { a: "r", b: "s" }, { a: "s", b: "b" }];
        const at = (n, e, sub, cap) => scene(640, 260, nodes, edges, { n, e, sub, caps: [[320, 248, cap]] });
        const hidden = { "b>p": "hide", "p>r": "hide", "r>s": "hide", "s>b": "hide" };
        const stuck = { b: "n-out", r: "n-out" };
        const loop = { "b>p": "e-act", "p>r": "e-act", "r>s": "e-act", "s>b": "e-act" };
        if (option === "restart") {
            return [
                { stage: at(stuck, hidden, {}, "requests time out"), note: "The service answers nothing and the CPU is idle." },
                { stage: at(stuck, hidden, { b: "asleep", r: "asleep" }, "cause unknown"), note: "Two threads sleep, but nobody has looked at what they wait for." },
                { stage: at({ b: "n-idle", r: "n-idle" }, hidden, {}, "restarted"), note: "A restart clears the memory, and with it the evidence." },
                { stage: at({ b: "n-done", r: "n-done" }, hidden, {}, "works again"), note: "Requests succeed. It looks fixed." },
                { stage: at({ b: "n-act", r: "n-act", p: "n-cmp", s: "n-cmp" }, hidden, { b: "holds seat", r: "holds payment" }, "the two paths overlap again"), note: "Later a booking and a refund overlap once more." },
                { stage: at(stuck, hidden, { b: "asleep", r: "asleep" }, "requests time out"), note: "<b>Conclusion.</b> The same hang returns, because the lock order never changed." },
            ];
        }
        const to = (k) => ({ ...hidden, ...Object.fromEntries(Object.entries(loop).slice(0, k)) });
        return [
            { stage: at(stuck, hidden, {}, "process state S, CPU idle"), note: "Do not restart yet. <code>ps -L</code> shows threads asleep in <code>futex_wait</code>." },
            { stage: at({ ...stuck, b: "n-act" }, to(1), {}, "thread apply all bt"), note: "The stack of <b>booking</b> ends in <code>__lll_lock_wait</code> on <code>paymentLock</code>." },
            { stage: at({ ...stuck, p: "n-act" }, to(2), {}, "print paymentLock.__data.__owner"), note: "The owner field says <b>refund</b> holds <code>paymentLock</code>." },
            { stage: at({ ...stuck, r: "n-act" }, to(3), {}, "thread apply all bt"), note: "<b>refund</b> itself sleeps on <code>seatLock</code>." },
            { stage: at({ ...stuck, s: "n-act" }, to(4), {}, "print seatLock.__data.__owner"), note: "<code>seatLock</code> is held by <b>booking</b>, where we started." },
            { stage: at({ b: "n-out", r: "n-out", p: "n-out", s: "n-out" }, loop, {}, "a closed loop"), note: "Four arrows form a cycle with one instance of each lock: a deadlock." },
            { stage: at({ b: "n-done", r: "n-done", p: "n-done", s: "n-done" }, hidden, { b: "seat, then payment", r: "seat, then payment" }, "one order for both paths"), note: "<b>Conclusion.</b> The refund path now takes <code>seatLock</code> first, so the loop cannot form." },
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
        const i = QUEUE.indexOf(c);
        s += nodeHTML(X(c), 80, "", c === head ? "n-act" : state, 5);
        s += capHTML(X(c), (i % 2 ? 130 : 108) , String(c));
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
            trim ? "<b>Conclusion.</b> With TRIM only 2 pages were copied and 6 pages of new room appeared in the spare block."
                : "<b>Conclusion.</b> Without TRIM all 8 pages were copied, so this cleaning gained no room at all."));
        return frames;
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
            f("main code", open, none, "no signal yet", "<code>boxoffice</code> (PID 4100) has a handler for <code>SIGTERM</code>."),
            f({ t: "sigprocmask()", c: "is-act" }, blk, none, "no signal yet", "It blocks <code>SIGTERM</code> while it writes a booking."),
            f("writing a booking", blk, term, { t: "generated", c: "is-act" }, "Asha runs <code>kill 4100</code>. The kernel marks the signal <b>pending</b>."),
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
        const mem = { t: "memory.max 512M", c: "is-done" }, tasks = { t: "pids.max 64", c: "is-done" };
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
            { stage: at({ k: "n-out" }, {}, { k: "dropped", t: h }), note: "No. The signal is thrown away, and the sender gets no error." },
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
            frame(["4100"], [{ text: "+memory ?", cls: "is-act" }], [t], "Dev writes <code>+memory</code>."),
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
            frame(run, run, run, "kill 5300", "The signal names one process."),
            frame(term, run, run, "kill 5300", "Only the parent receives it."),
            frame(gone, left, left, "kill 5300", "The parent exits. The helpers are adopted and keep running."),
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
    title: "Filling a Cache Under a 256 MiB Limit",
    legend: [["lg-act", "allocating"], ["lg-out", "killed"], ["lg-done", "fits"]],
    options: [
        { value: "host", label: "From os.totalmem()" },
        { value: "limit", label: "From constrainedMemory()" },
    ],
    build(option = "host") {
        const host = option === "host";
        const goal = host ? "about 4 GB" : "64 MiB";
        const f = (budget, used, cl, note) => ({ stage: stackHTML(rowHTML("cgroup limit", ["256 MiB"]), rowHTML("cache budget", [budget]), rowHTML("cache so far", [{ t: used, c: cl }])), note });
        const ask = host ? "<code>os.totalmem()</code> answers with the host: about 16 GB." : "<code>constrainedMemory()</code> answers with the limit: 256 MiB.";
        const start = [
            f("not set", "0", "", "<code>ticketd</code> starts inside a 256 MiB cgroup."),
            f("asking...", "0", "", ask),
            f(goal, "0", "", "A quarter of that answer becomes the budget."),
            f(goal, "8 MiB", "is-act", "Buffers of 8 MiB are filled one by one, outside the V8 heap."),
            f(goal, "32 MiB", "is-act", "Resident memory grows and is charged to the cgroup."),
        ];
        return start.concat(host ? [
            f(goal, "128 MiB", "is-act", "Still allowed, and far below the budget."),
            f(goal, "near 256 MiB", "is-out", "Node's own memory plus the cache reaches the limit. Nothing can be reclaimed."),
            f(goal, "killed: 137", "is-out", "<b>Conclusion.</b> The budget came from the host, the limit from the cgroup: the kernel enforces the limit."),
        ] : [
            f(goal, "64 MiB", "is-done", "The budget is reached and the loop ends."),
            f(goal, "64 MiB, exit 0", "is-done", "<b>Conclusion.</b> Size from the limit and leave room for everything else."),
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
    title: "30% Steal Turns Enough CPU Into Too Little",
    legend: [["lg-act", "demand"], ["lg-out", "lost or queued"], ["lg-done", "delivered"]],
    build() {
        const frame = (demand, cap, queue, note) => ({
            stage: stackHTML(
                rowHTML("demand per second", [{ t: demand, c: "is-act" }]),
                rowHTML("4 vCPUs deliver", [{ t: cap[0], c: cap[1] }]),
                rowHTML("work waiting", [{ t: queue, c: queue === "0.0 s" ? "is-done" : "is-out" }])),
            note,
        });
        const full = ["4.0 CPU s", "is-done"];
        const less = ["2.8 CPU s", "is-out"];
        return [
            frame("1.8 CPU s", full, "0.0 s", "Seat maps alone: <code>900 × 2 ms = 1.8</code> CPU-seconds each second."),
            frame("3.0 CPU s", full, "0.0 s", "Tickets add <code>30 × 40 ms = 1.2</code>. Total 3.0, which fits in 4."),
            frame("3.0 CPU s", less, "0.0 s", "The host takes 30% away: <code>4 × 0.70 = 2.8</code>."),
            frame("3.0 CPU s", less, "0.2 s", "After 1 second, 0.2 CPU-seconds of work is waiting."),
            frame("3.0 CPU s", less, "1.0 s", "After 5 seconds, a full CPU-second is waiting."),
            frame("3.0 CPU s", less, "12.0 s", "After a minute, 12 CPU-seconds wait. Requests feel slower and slower."),
            frame("3.0 CPU s", full, "12.0 s", "Moved to a quiet host: steal drops to 0 and capacity returns."),
            frame("3.0 CPU s", full, "0.0 s", "<b>Conclusion.</b> Spare capacity of 1.0 CPU clears the backlog in 12 s. Check <code>st</code> before blaming code."),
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
});
