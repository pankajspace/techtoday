/* ==========================================================================
   TechToday - Operating Systems Crash Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before os-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const { VIZ, esc, scene, rowHTML, stackHTML } = api;

    /* Compact helper: builds a deterministic multi-frame chip-row animation */
    const registerFlow = (key, title, legend, steps) => {
        VIZ[key] = {
            title,
            legend,
            build() {
                return steps.map(([head, rows, note]) => ({
                    stage: stackHTML(
                        rowHTML("Stage", [{ t: head, c: "is-cmp" }]),
                        ...rows.map(([label, items]) =>
                            rowHTML(
                                label,
                                items.map(([t, c]) => (c ? { t, c } : { t }))
                            )
                        )
                    ),
                    note,
                }));
            },
        };
    };

    /* Helper: builds a deterministic multi-frame scene-graph animation */
    const registerScene = (key, title, legend, W, H, nodes, edges, steps) => {
        const edgeObjs = edges.map(([a, b]) => ({ a, b }));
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
                    return {
                        stage: scene(W, H, nodes, edgeObjs, { n, e }),
                        note,
                    };
                });
            },
        };
    };

    /* 1. OS in One Picture */
    registerScene(
        "t01-os-picture",
        "Booking Seat F7 End-to-End on lantern-01",
        [["lg-act", "active"], ["lg-cmp", "kernel"], ["lg-done", "done"]],
        640, 210,
        {
            user: { x: 20, y: 20, w: 130, h: 48, label: "boxoffice", sub: "user space" },
            sys: { x: 200, y: 20, w: 130, h: 48, label: "Syscall", sub: "Ring 3 -> 0" },
            vfs: { x: 380, y: 20, w: 120, h: 48, label: "VFS / ext4", sub: "page cache" },
            ssd: { x: 525, y: 20, w: 95, h: 48, label: "NVMe SSD", sub: "disk" },
            sched: { x: 200, y: 125, w: 130, h: 48, label: "Scheduler", sub: "4 cores" },
            tkt: { x: 380, y: 125, w: 120, h: 48, label: "ticketd", sub: "PDF worker" },
        },
        [
            ["user", "sys"], ["sys", "vfs"], ["vfs", "ssd"],
            ["sys", "sched"], ["sched", "tkt"],
        ],
        [
            [{ user: "n-act" }, "Mira clicks <b>Book F7</b>. <code>boxoffice</code> runs in user space (Ring 3) and cannot touch the disk directly."],
            [{ user: "n-done", sys: "n-act", "user->sys": "e-act" }, "<code>boxoffice</code> calls <code>write()</code>, crossing the syscall boundary into kernel mode (Ring 0)."],
            [{ user: "n-done", sys: "n-cmp", vfs: "n-act", "user->sys": "e-done", "sys->vfs": "e-act" }, "The kernel validates permissions and writes <code>B-417 F7</code> into the RAM page cache via VFS/ext4."],
            [{ user: "n-done", sys: "n-done", vfs: "n-done", ssd: "n-act", "user->sys": "e-done", "sys->vfs": "e-done", "vfs->ssd": "e-act" }, "<code>fsync()</code> flushes the dirty block to the 256 GB NVMe SSD so the booking survives power loss."],
            [{ user: "n-done", sys: "n-done", vfs: "n-done", ssd: "n-done", sched: "n-act", "sys->sched": "e-act" }, "<code>boxoffice</code> writes a job to the pipe; the kernel scheduler wakes <code>ticketd</code> on a free core."],
            [{ user: "n-done", sys: "n-done", vfs: "n-done", ssd: "n-done", sched: "n-done", tkt: "n-done", "sched->tkt": "e-done" }, "<b>Conclusion.</b> Every app action flows through the kernel, which virtualises CPU/RAM, shares hardware, and isolates programs."],
        ]
    );

    /* 2. Syscall & Interrupt */
    registerFlow("t02-syscall-interrupt", "Mode Switch (syscall) vs Timer Preemption", [["lg-act", "running"], ["lg-cmp", "kernel"], ["lg-done", "returned"]], [
        ["Step 1: User Mode (Ring 3)", [["CPU", [["boxoffice: write()", "is-act"], ["Kernel", ""]]]], "<code>boxoffice</code> executes in Ring 3 and loads syscall number <code>1</code> (write) into register <code>RAX</code>."],
        ["Step 2: syscall Trap", [["CPU", [["boxoffice (paused)", "is-cmp"], ["Kernel: entry", "is-act"]]]], "The <code>syscall</code> instruction flips the CPU to Ring 0 and jumps to the kernel entry vector."],
        ["Step 3: Kernel Validates & Copies", [["CPU", [["FD 1 valid", "is-done"], ["Kernel: copy_from_user", "is-act"]]]], "Kernel checks FD 1 permissions and copies 15 bytes (<code>seat F7 booked</code>) safely from user memory."],
        ["Step 4: sysret to User Mode", [["CPU", [["boxoffice: n=15", "is-done"], ["Kernel", ""]]]], "<code>sysret</code> returns to Ring 3 in the same thread — a fast <b>mode switch</b> (~150 ns)."],
        ["Step 5: Hardware Timer Interrupt", [["CPU", [["Timer IRQ!", "is-out"], ["Kernel: scheduler", "is-act"]]]], "4 ms later, the hardware timer fires an interrupt, forcing Ring 0 even if user code never called a syscall."],
        ["Step 6: Preemptive Context Switch", [["CPU", [["boxoffice (Ready)", "is-cmp"], ["ticketd (Running)", "is-done"]]]], "<b>Conclusion.</b> Syscalls let programs ask the kernel for services; timer interrupts guarantee the kernel stays in control."],
    ]);

    /* 3. fork / exec / wait */
    registerFlow("t03-fork-exec-wait", "Process Lifecycle: fork() -> execve() -> _exit() -> waitpid()", [["lg-act", "active"], ["lg-cmp", "waiting"], ["lg-done", "done"], ["lg-out", "zombie"]], [
        ["1. Parent boxoffice Running", [["Processes", [["PID 410 boxoffice (R)", "is-act"]]]], "<code>boxoffice</code> (PID 410) needs to launch <code>ticketd</code> as an isolated child process."],
        ["2. fork() Clones via COW", [["Processes", [["PID 410 boxoffice (R)", "is-cmp"], ["PID 411 clone (R, COW)", "is-act"]]]], "<code>fork()</code> creates PID 411 sharing the same physical pages Copy-on-Write (zero RAM copied yet)."],
        ["3. Child Calls execve('ticketd')", [["Processes", [["PID 410 boxoffice (S)", "is-cmp"], ["PID 411 ticketd (R)", "is-act"]]]], "PID 411 replaces its address space with the <code>ticketd</code> binary while parent blocks in <code>waitpid()</code>."],
        ["4. ticketd Finishes Work", [["Processes", [["PID 410 boxoffice (S)", "is-cmp"], ["PID 411 _exit(0)", "is-done"]]]], "<code>ticketd</code> renders seat F7's PDF, flushes stdout, and calls <code>_exit(0)</code>."],
        ["5. Zombie (Z) State", [["Processes", [["PID 410 boxoffice (R)", "is-act"], ["PID 411 Zombie (Z)", "is-out"]]]], "PID 411's memory is freed, but its PCB stays as a <b>zombie (Z)</b> holding exit code <code>0</code> until reaped."],
        ["6. waitpid() Reaps Zombie", [["Processes", [["PID 410 boxoffice (status=0)", "is-done"]]]], "<b>Conclusion.</b> <code>waitpid()</code> collects status <code>0</code> and deletes the zombie entry; forgetting it leaks PIDs."],
    ]);

    /* 4. Thread Stacks */
    registerFlow("t04-thread-stacks", "Two Threads Sharing One Heap with Private Stacks", [["lg-act", "running"], ["lg-cmp", "shared"], ["lg-done", "safe"]], [
        ["1. Main Thread Starts", [["Stacks", [["Main Stack", "is-act"]]], ["Heap", [["seats_sold = 0", "is-cmp"]]]], "Process begins with one stack and one shared heap holding <code>seats_sold = 0</code>."],
        ["2. pthread_create() Adds T1 & T2", [["Stacks", [["T1 Stack (own i)", "is-act"], ["T2 Stack (own i)", "is-act"]]], ["Heap", [["seats_sold = 0", "is-cmp"]]]], "Linux allocates a private stack + registers for each thread inside the same virtual address space."],
        ["3. T1 Locks Mutex & Increments", [["Stacks", [["T1 (holds lock)", "is-act"], ["T2 (waiting)", "is-cmp"]]], ["Heap", [["seats_sold = 1", "is-done"]]]], "T1 acquires <code>lock</code>, increments shared <code>seats_sold</code> to <code>1</code>, while T2 waits."],
        ["4. T1 Unlocks -> T2 Enters", [["Stacks", [["T1 (local i=1)", "is-cmp"], ["T2 (holds lock)", "is-act"]]], ["Heap", [["seats_sold = 2", "is-done"]]]], "T2 acquires <code>lock</code> and safely updates <code>seats_sold</code> to <code>2</code>."],
        ["5. Both Threads Finish Loop", [["Stacks", [["T1 done", "is-done"], ["T2 done", "is-done"]]], ["Heap", [["seats_sold = 20000", "is-done"]]]], "Each thread completes 10,000 increments on its private loop counter <code>i</code>."],
        ["6. pthread_join() Reclaims Stacks", [["Stacks", [["Main Stack", "is-done"]]], ["Heap", [["seats_sold = 20000", "is-done"]]]], "<b>Conclusion.</b> Threads share heap/code/FDs for fast collaboration, while private stacks keep local variables isolated."],
    ]);

    /* 5. Round Robin Scheduler */
    registerFlow("t05-rr-scheduler", "Round Robin Scheduling (q = 3 ms) on 1 Core", [["lg-act", "running"], ["lg-cmp", "ready"], ["lg-done", "finished"]], [
        ["t = 0 ms: All 3 Jobs Arrive", [["Queue", [["boxoffice (5)", "is-cmp"], ["ticketd (4)", "is-cmp"], ["nightly (6)", "is-cmp"]]]], "Three runnable jobs arrive: <code>boxoffice</code> (5 ms), <code>ticketd</code> (4 ms), <code>nightly</code> (6 ms)."],
        ["t = 0 -> 3 ms: boxoffice Runs", [["CPU", [["boxoffice (rem 2)", "is-act"]]], ["Queue", [["ticketd (4)", "is-cmp"], ["nightly (6)", "is-cmp"]]]], "<code>boxoffice</code> runs 3 ms, hits quantum limit, and is preempted to the back of the queue."],
        ["t = 3 -> 6 ms: ticketd Runs", [["CPU", [["ticketd (rem 1)", "is-act"]]], ["Queue", [["nightly (6)", "is-cmp"], ["boxoffice (2)", "is-cmp"]]]], "<code>ticketd</code> runs 3 ms (1 ms left) and moves behind <code>boxoffice</code>."],
        ["t = 6 -> 9 ms: nightly Runs", [["CPU", [["nightly (rem 3)", "is-act"]]], ["Queue", [["boxoffice (2)", "is-cmp"], ["ticketd (1)", "is-cmp"]]]], "<code>nightly</code> gets its 3 ms slice; every job has now made progress within 6 ms."],
        ["t = 9 -> 12 ms: Short Jobs Finish", [["CPU", [["box (9->11)", "is-done"], ["tkt (11->12)", "is-done"]]], ["Queue", [["nightly (3)", "is-cmp"]]]], "<code>boxoffice</code> finishes at <code>t=11</code> and <code>ticketd</code> finishes at <code>t=12</code>."],
        ["t = 12 -> 15 ms: nightly Finishes", [["CPU", [["nightly (12->15)", "is-done"]]], ["Done", [["box", "is-done"], ["tkt", "is-done"], ["nightly", "is-done"]]]], "<b>Conclusion.</b> Time slicing stops long jobs from blocking interactive ones; too small a quantum wastes CPU on switches."],
    ]);

    /* 6. Mutex & Condvar */
    registerFlow("t06-mutex-condvar", "Condition Variable: Producer Signals Waiting Worker", [["lg-act", "active"], ["lg-cmp", "sleeping"], ["lg-done", "done"]], [
        ["1. Worker Acquires Mutex", [["Threads", [["ticketd (has mu)", "is-act"], ["boxoffice", ""]]], ["State", [["ready = 0", "is-cmp"]]]], "<code>ticketd</code> locks <code>mu</code> and checks <code>while (!ready)</code>."],
        ["2. Worker Sleeps in cond_wait()", [["Threads", [["ticketd (SLEEP)", "is-cmp"], ["boxoffice", "is-act"]]], ["State", [["mu = FREE", "is-done"], ["ready = 0", "is-cmp"]]]], "<code>pthread_cond_wait(&cv, &mu)</code> atomically releases <code>mu</code> and puts <code>ticketd</code> to sleep (0% CPU)."],
        ["3. Producer Locks & Enqueues Job", [["Threads", [["ticketd (SLEEP)", "is-cmp"], ["boxoffice (has mu)", "is-act"]]], ["State", [["job_id = 417", "is-act"], ["ready = 1", "is-done"]]]], "<code>boxoffice</code> locks <code>mu</code>, sets <code>job_id = 417</code> and <code>ready = 1</code>."],
        ["4. Producer Signals & Unlocks", [["Threads", [["ticketd (WOKEN)", "is-act"], ["boxoffice (unlocked)", "is-done"]]], ["State", [["cv signalled", "is-act"]]]], "<code>pthread_cond_signal(&cv)</code> wakes <code>ticketd</code>; <code>boxoffice</code> releases <code>mu</code>."],
        ["5. Worker Re-checks while (!ready)", [["Threads", [["ticketd (has mu)", "is-act"]]], ["State", [["ready == 1 -> exit loop", "is-done"]]]], "<code>ticketd</code> re-acquires <code>mu</code> and verifies <code>ready == 1</code> (defending against spurious wakeups)."],
        ["6. Worker Prints Job & Unlocks", [["Threads", [["ticketd: printed 417", "is-done"]]], ["State", [["mu = FREE", "is-done"]]]], "<b>Conclusion.</b> Condition variables eliminate busy-waiting; always guard <code>cond_wait</code> with a <code>while</code> loop."],
    ]);

    /* 7. Deadlock vs Lock Order */
    registerFlow("t07-deadlock-order", "Deadlock Cycle vs Fixed Lock Ordering (seatLock -> paymentLock)", [["lg-act", "holding"], ["lg-out", "deadlocked"], ["lg-done", "safe"]], [
        ["1. Opposite Order: T1 Locks seat", [["T1", [["holds seatLock", "is-act"]]], ["T2", [["idle", ""]]]], "Without a lock order rule, Thread 1 grabs <code>seatLock</code> first."],
        ["2. Opposite Order: T2 Locks payment", [["T1", [["holds seatLock", "is-act"]]], ["T2", [["holds paymentLock", "is-act"]]]], "Meanwhile Thread 2 grabs <code>paymentLock</code> first."],
        ["3. Circular Wait -> DEADLOCK", [["T1", [["wants paymentLock (STUCK)", "is-out"]]], ["T2", [["wants seatLock (STUCK)", "is-out"]]]], "T1 waits for T2 and T2 waits for T1. Both threads hang forever."],
        ["4. Fix: Global Order (1: seat, 2: pay)", [["T1", [["locks seatLock", "is-act"]]], ["T2", [["waits on seatLock", "is-cmp"]]]], "With global order <code>seatLock -> paymentLock</code>, T2 must wait on <code>seatLock</code> first."],
        ["5. T1 Acquires Both & Releases", [["T1", [["seat + pay -> DONE", "is-done"]]], ["T2", [["wakes up", "is-act"]]]], "T1 grabs <code>paymentLock</code> immediately, books F7, and unlocks both."],
        ["6. T2 Acquires Both Cleanly", [["T1", [["done", "is-done"]]], ["T2", [["seat + pay -> DONE", "is-done"]]]], "<b>Conclusion.</b> A strict global lock order makes circular wait mathematically impossible with zero runtime cost."],
    ]);

    /* 8. Paging & TLB */
    registerFlow("t08-paging-tlb", "Translating Virtual Address 0x0040203A (4 KiB Pages)", [["lg-act", "active"], ["lg-cmp", "lookup"], ["lg-done", "translated"], ["lg-out", "miss"]], [
        ["1. CPU Issues Virtual Address", [["Address", [["VPN = 0x00402", "is-act"], ["Offset = 0x03A", "is-cmp"]]]], "<code>boxoffice</code> reads <code>0x0040203A</code>. Bottom 12 bits (<code>0x03A</code>) are the untouched page offset."],
        ["2. MMU Checks CPU TLB", [["TLB", [["0x00401 -> 0x09C2", ""], ["0x00402 -> MISS!", "is-out"]]]], "First access to VPN <code>0x00402</code> misses the on-chip TLB cache."],
        ["3. Walk Page Table in RAM", [["Page Table", [["0x00402 -> PFN 0x1A7B (RW, V)", "is-act"]]]], "Hardware page-table walker reads RAM and finds PFN <code>0x1A7B</code> with Read+Write permission."],
        ["4. Fill TLB & Build Physical Addr", [["TLB", [["0x00402 -> 0x1A7B", "is-done"]]], ["Physical", [["0x1A7B03A", "is-done"]]]], "MMU caches the mapping in the TLB and combines <code>PFN 0x1A7B</code> + offset <code>0x03A</code>."],
        ["5. Next Access to 0x00402040", [["TLB", [["0x00402 -> HIT (~1 ns)", "is-done"]]], ["Physical", [["0x1A7B040", "is-done"]]]], "Subsequent reads on the same 4 KiB page hit the TLB in ~1 cycle without touching RAM page tables."],
        ["6. Unmapped Access (NULL)", [["Page Table", [["0x00000 -> INVALID", "is-out"]]], ["Signal", [["SIGSEGV", "is-out"]]]], "<b>Conclusion.</b> Paging isolates processes; the TLB makes translation fast; unmapped pages trigger faults or <code>SIGSEGV</code>."],
    ]);

    /* 9. Memory Pressure & OOM */
    registerFlow("t09-memory-pressure", "How Linux Responds as RAM Fills on lantern-01", [["lg-done", "healthy"], ["lg-act", "reclaim"], ["lg-out", "OOM"]], [
        ["1. Normal Operation (16 GB RAM)", [["RAM", [["RSS 3G", "is-cmp"], ["Page Cache 11G", "is-done"], ["Free 2G", "is-done"]]]], "<code>free -h</code> shows 13 GB <code>available</code> because clean page cache can be reclaimed instantly."],
        ["2. Memory Leak Grows RSS to 12 GB", [["RAM", [["RSS 12G", "is-act"], ["Page Cache 4G", "is-cmp"], ["Free 0", ""]]]], "A buggy <code>nightly</code> job leaks RAM. Kernel immediately drops clean page cache to make room."],
        ["3. Page Cache Shrinks to Minimum", [["RAM", [["RSS 15G", "is-act"], ["Cache 1G", "is-cmp"]]], ["Swap", [["0 GB used", ""]]]], "Almost all reclaimable cache is gone; <code>kswapd</code> begins scanning cold anonymous pages."],
        ["4. Cold Anon Pages Move to Swap", [["RAM", [["RSS 15.5G", "is-act"]]], ["Swap", [["2.0 GB FULL", "is-out"]]]], "Swap fills up completely. Allocation latency spikes as the system starts thrashing."],
        ["5. OOM Killer Scores Processes", [["OOM", [["boxoffice (score 80)", "is-cmp"], ["nightly (score 890!)", "is-out"]]]], "No RAM or swap left. Kernel picks the highest <code>oom_score</code> offender (<code>nightly</code>)."],
        ["6. SIGKILL (Exit 137) Saves Host", [["RAM", [["RSS 3G", "is-done"], ["Free 12G", "is-done"]]], ["Log", [["nightly killed (137)", "is-out"]]]], "<b>Conclusion.</b> Watch <code>available</code> RAM and PSI; exit code 137 signals an OOM kill."],
    ]);

    /* 10. Inodes & Hard Links */
    registerFlow("t10-inode-links", "Deleting a File While Open: Link Count vs Open FD Count", [["lg-act", "changed"], ["lg-done", "alive"], ["lg-out", "freed"]], [
        ["1. Create seat.map", [["Names", [["seat.map -> #4821", "is-done"]]], ["Inode #4821", [["links=1", "is-act"], ["openFDs=0", ""]]]], "<code>echo F7=X > seat.map</code> allocates inode #4821 with link count 1."],
        ["2. Add Hard Link seat.hard", [["Names", [["seat.map -> #4821", "is-done"], ["seat.hard -> #4821", "is-act"]]], ["Inode #4821", [["links=2", "is-act"], ["openFDs=0", ""]]]], "<code>ln seat.map seat.hard</code> adds a second name pointing to the same inode (<code>links=2</code>)."],
        ["3. boxoffice Opens seat.map", [["Names", [["seat.map", "is-done"], ["seat.hard", "is-done"]]], ["Inode #4821", [["links=2", "is-done"], ["openFDs=1", "is-act"]]]], "<code>boxoffice</code> opens FD 3, bumping the kernel's in-memory open count to 1."],
        ["4. rm Both Filenames", [["Names", [["(none)", "is-out"]]], ["Inode #4821", [["links=0", "is-out"], ["openFDs=1 (STILL ALLOCATED!)", "is-act"]]]], "Both names vanish from <code>ls</code>, but disk blocks stay allocated because <code>openFDs=1</code>!"],
        ["5. lsof +L1 Spots Deleted Open File", [["Triage", [["lsof +L1 -> boxoffice FD 3 (deleted)", "is-act"]]], ["Inode #4821", [["links=0, openFDs=1", "is-cmp"]]]], "<code>lsof +L1</code> reveals the hidden unlinked file still consuming disk space."],
        ["6. boxoffice Closes FD 3 -> Freed", [["Inode #4821", [["links=0", "is-out"], ["openFDs=0 -> BLOCKS FREED", "is-done"]]]], "<b>Conclusion.</b> Linux frees an inode's disk blocks only when both link count and open FD count hit 0."],
    ]);

    /* 11. fsync & Atomic Rename */
    registerFlow("t11-fsync-rename", "Crash-Safe Atomic File Update: temp -> fsync -> rename", [["lg-act", "in progress"], ["lg-cmp", "RAM only"], ["lg-done", "durable"]], [
        ["1. Open bookings.tmp", [["RAM Cache", [["bookings.tmp (empty)", "is-cmp"]]], ["SSD", [["bookings.log (old)", "is-done"]]]], "Old <code>bookings.log</code> remains completely untouched on disk."],
        ["2. write('B-417 F7') to tmp", [["RAM Cache", [["bookings.tmp (dirty)", "is-act"]]], ["SSD", [["bookings.log (old)", "is-done"]]]], "Bytes sit dirty in RAM page cache. A power cut here leaves old <code>bookings.log</code> intact."],
        ["3. fsync(tmp_fd)", [["RAM Cache", [["bookings.tmp (clean)", "is-done"]]], ["SSD", [["bookings.tmp (durable)", "is-act"], ["bookings.log (old)", "is-done"]]]], "<code>fsync()</code> forces all dirty data and metadata of <code>bookings.tmp</code> onto non-volatile SSD storage."],
        ["4. rename('bookings.tmp', 'bookings.log')", [["Directory", [["bookings.log -> new inode", "is-act"]]], ["SSD", [["new data durable", "is-done"]]]], "POSIX <code>rename()</code> atomically switches the directory pointer — readers never see a half-written file."],
        ["5. fsync(parent_dir_fd)", [["SSD", [["dir entry durable", "is-done"], ["bookings.log = B-417 F7", "is-done"]]]], "Flushing the parent directory ensures the rename itself survives an immediate power cut."],
        ["6. Crash Recovery Safe", [["Result", [["Zero truncation, zero partial writes", "is-done"]]]], "<b>Conclusion.</b> Never overwrite critical files in place; use temp + <code>fsync</code> + <code>rename</code> + <code>fsync(dir)</code>."],
    ]);

    /* 12. Pipe Backpressure */
    registerFlow("t12-pipe-backpressure", "Pipe Streaming, Backpressure and EOF Between boxoffice & ticketd", [["lg-act", "active"], ["lg-cmp", "blocked"], ["lg-done", "done"]], [
        ["1. boxoffice Writes Job 417", [["Pipe (64 KiB)", [["job-417", "is-act"], ["free", ""], ["free", ""]]]], "<code>boxoffice</code> writes bytes into <code>fds[1]</code>; kernel buffers them in RAM."],
        ["2. ticketd Reads Job 417", [["Pipe (64 KiB)", [["empty", "is-done"]]], ["ticketd", [["rendering 417", "is-act"]]]], "<code>ticketd</code> consumes <code>job-417</code> from <code>fds[0]</code> in FIFO order."],
        ["3. Burst Fills 64 KiB Buffer", [["Pipe (64 KiB)", [["FULL (64 KiB)", "is-out"]]], ["boxoffice", [["write() BLOCKS", "is-cmp"]]]], "If <code>boxoffice</code> produces faster than <code>ticketd</code> renders, <code>write()</code> sleeps automatically (backpressure)."],
        ["4. ticketd Drains -> Writer Wakes", [["Pipe (64 KiB)", [["half full", "is-act"]]], ["boxoffice", [["resumed", "is-done"]]]], "As soon as <code>ticketd</code> reads bytes, kernel wakes <code>boxoffice</code>."],
        ["5. boxoffice Closes fds[1]", [["Pipe (64 KiB)", [["drained -> EOF", "is-done"]]], ["ticketd", [["read() returns 0", "is-act"]]]], "When all write ends close, <code>read()</code> returns <code>0</code> (EOF) so <code>ticketd</code> knows to exit."],
        ["6. Clean Shutdown", [["Result", [["Zero lost jobs, bounded 64 KiB RAM", "is-done"]]]], "<b>Conclusion.</b> Pipes give automatic flow control; always close unused pipe ends right after <code>fork()</code>."],
    ]);

    /* 13. /proc Triage */
    registerFlow("t13-proc-triage", "Four-Command Triage on a Misbehaving lantern-01", [["lg-act", "inspecting"], ["lg-out", "clue"], ["lg-done", "solved"]], [
        ["1. Check Listening Ports (ss -tulpn)", [["Command", [["ss -tulpn | grep 8080", "is-act"]]], ["Finding", [["PID 410 boxoffice :8080", "is-done"]]]], "Confirms <code>boxoffice</code> (PID 410) is bound and listening on TCP port 8080."],
        ["2. Check RAM Headroom (free -h)", [["Command", [["free -h", "is-act"]]], ["Finding", [["free=300M, available=12.4G", "is-done"]]]], "Low <code>free</code> is just healthy page cache; <code>available=12.4G</code> proves RAM is fine."],
        ["3. Check Stuck Process (ps)", [["Command", [["ps -o pid,stat,wchan", "is-act"]]], ["Finding", [["PID 512 nightly: D (io_schedule)", "is-out"]]]], "State <code>D</code> explains why <code>kill -9</code> did not kill <code>nightly</code> — it is waiting on disk I/O."],
        ["4. Check Disk Discrepancy (df vs du)", [["Command", [["df -h (100% full)", "is-out"], ["du -sh (40% used)", "is-cmp"]]]], "<code>df</code> and <code>du</code> disagree by 150 GB — classic sign of deleted open files."],
        ["5. Find Deleted Open Files (lsof +L1)", [["Command", [["lsof +L1", "is-act"]]], ["Finding", [["boxoffice FD 4: old.log (deleted)", "is-out"]]]], "<code>lsof +L1</code> pinpoints the exact unlinked log file still held open by <code>boxoffice</code>."],
        ["6. Reload Logs -> Space Freed", [["Result", [["df -h drops to 40%", "is-done"]]]], "<b>Conclusion.</b> Every Linux triage command reads live <code>/proc</code> state; combine <code>ss</code>, <code>free</code>, <code>ps</code>, and <code>lsof +L1</code>."],
    ]);

    /* 14. Container vs VM */
    registerFlow("t14-container-vs-vm", "Syscall Path: Container vs Virtual Machine", [["lg-act", "active"], ["lg-cmp", "boundary"], ["lg-done", "native"]], [
        ["1. Container Makes read() Syscall", [["Container", [["boxoffice (ns+cgroup)", "is-act"]]], ["Host", [["Linux Kernel", "is-cmp"]]]], "Inside a container, <code>boxoffice</code> calls <code>read()</code> directly."],
        ["2. Direct to Host Kernel", [["Container", [["boxoffice", "is-done"]]], ["Host", [["Host Kernel handles read()", "is-done"]]]], "Zero hypervisor exits — near-native speed, but shared kernel attack surface."],
        ["3. VM Makes read() Syscall", [["VM", [["App -> Guest Kernel", "is-act"]]], ["Host", [["KVM Hypervisor", ""]]]], "Inside a VM, the app first traps into its own isolated <b>Guest Kernel</b>."],
        ["4. Guest Triggers Hardware I/O", [["VM", [["Guest virtio driver", "is-act"]]], ["Host", [["VM-Exit -> KVM", "is-cmp"]]]], "When the guest touches virtual hardware, the CPU performs a <b>VM-Exit</b> to KVM."],
        ["5. Host Completes & Resumes Guest", [["VM", [["Guest resumes", "is-done"]]], ["Host", [["KVM -> Host SSD", "is-done"]]]], "KVM + QEMU complete the disk I/O and resume the guest VM."],
        ["6. Trade-off Clear", [["Summary", [["Container: ms start, shared kernel", "is-done"], ["VM: strong hardware isolation", "is-done"]]]], "<b>Conclusion.</b> Use containers for your own services; use VMs/microVMs for untrusted multi-tenant code."],
    ]);

    /* 15. Boot & ELF Chain */
    registerFlow("t15-boot-elf-chain", "From Power Button to boxoffice main()", [["lg-act", "running"], ["lg-done", "ready"]], [
        ["1. UEFI Firmware", [["Boot", [["UEFI init", "is-act"], ["GRUB", ""], ["Kernel", ""], ["PID 1", ""]]]], "Firmware checks hardware and loads the signed bootloader (GRUB / systemd-boot)."],
        ["2. Bootloader Loads Kernel + initramfs", [["Boot", [["UEFI", "is-done"], ["GRUB", "is-act"], ["vmlinuz + initramfs", "is-act"]]]], "GRUB places the Linux kernel and temporary in-RAM <code>initramfs</code> into memory."],
        ["3. initramfs Mounts Real Root Disk", [["Boot", [["Kernel + initramfs", "is-act"], ["ext4 /", "is-done"]]]], "Drivers inside <code>initramfs</code> unlock and mount the real NVMe root filesystem."],
        ["4. Kernel Starts PID 1 (systemd)", [["Boot", [["Kernel", "is-done"], ["PID 1 systemd", "is-act"]]]], "<code>systemd</code> starts system services, networking, and launches <code>boxoffice</code>."],
        ["5. execve() Maps ELF + ld-linux", [["ELF", [[".text (RX)", "is-done"], [".data (RW)", "is-done"], ["ld-linux -> libc.so", "is-act"]]]], "Kernel maps ELF segments and invokes <code>ld-linux</code> to resolve shared libraries."],
        ["6. main() Runs", [["ELF", [["boxoffice main() :8080", "is-done"]]]], "<b>Conclusion.</b> Understanding boot + ELF lets you diagnose missing drivers (<code>initramfs</code>) and missing <code>.so</code> libraries fast."],
    ]);

    /* 16. Futex CAS */
    registerFlow("t16-futex-cas", "Linux Futex: Fast User-Space CAS vs Contended Kernel Sleep", [["lg-act", "active"], ["lg-done", "acquired"], ["lg-cmp", "sleeping"]], [
        ["1. Lock Free (state = 0)", [["Futex Word", [["state = 0 (FREE)", "is-done"]]], ["Threads", [["T1", "is-act"], ["T2", ""]]]], "A futex is just a 32-bit integer in user RAM initialised to <code>0</code>."],
        ["2. T1 Fast Path: Atomic CAS(0 -> 1)", [["Futex Word", [["state = 1 (LOCKED)", "is-done"]]], ["Threads", [["T1 acquired (~10 ns, 0 syscalls!)", "is-done"]]]], "T1 flips <code>0 -> 1</code> with one CPU atomic instruction — never enters the kernel."],
        ["3. T2 Tries CAS(0 -> 1) -> Fails", [["Futex Word", [["state = 1 (BUSY)", "is-out"]]], ["Threads", [["T1 working", "is-act"], ["T2 CAS failed", "is-out"]]]], "T2 sees the lock is already held by T1."],
        ["4. T2 Enters Slow Path: FUTEX_WAIT", [["Futex Word", [["state = 2 (CONTENDED)", "is-cmp"]]], ["Threads", [["T1 working", "is-act"], ["T2 SLEEP (kernel)", "is-cmp"]]]], "T2 marks state <code>2</code> and calls <code>futex(FUTEX_WAIT)</code> to sleep with 0% CPU."],
        ["5. T1 Unlocks & Sees Waiter (2)", [["Futex Word", [["state = 0 (FREE)", "is-done"]]], ["Threads", [["T1 calls FUTEX_WAKE", "is-act"], ["T2 waking", "is-act"]]]], "Because state was <code>2</code>, T1 knows someone is asleep and calls <code>futex(FUTEX_WAKE)</code>."],
        ["6. T2 Acquires Lock", [["Futex Word", [["state = 1 (LOCKED)", "is-done"]]], ["Threads", [["T2 acquired", "is-done"]]]], "<b>Conclusion.</b> Futexes pay zero syscall cost when uncontended and zero CPU burn when contended."],
    ]);

    /* 17. Event Loop & Pool */
    registerFlow("t17-event-loop-pool", "Node.js Event Loop + libuv Thread Pool on boxoffice", [["lg-act", "running"], ["lg-cmp", "queued"], ["lg-done", "done"]], [
        ["1. Sync Code Runs First", [["Main Loop", [["1 sync: check F7", "is-act"]]], ["Queues", [["nextTick", ""], ["microtask", ""], ["timers", ""]]]], "Synchronous code always runs to completion before any callbacks fire."],
        ["2. Callbacks Registered", [["Main Loop", [["idle", ""]]], ["Queues", [["nextTick: audit", "is-act"], ["Promise: UI", "is-cmp"], ["timer: hold", "is-cmp"]]]], "Callbacks wait in priority queues: <code>nextTick</code> → microtasks → timers/I/O."],
        ["3. process.nextTick Fires", [["Main Loop", [["2 nextTick: audit log", "is-act"]]], ["Queues", [["Promise: UI", "is-cmp"], ["timer: hold", "is-cmp"]]]], "<code>nextTick</code> drains before Promises."],
        ["4. Promise Microtask Fires", [["Main Loop", [["3 microtask: update UI", "is-act"]]], ["Queues", [["timer: hold", "is-cmp"]]]], "All microtasks drain before the event loop moves to the next libuv phase."],
        ["5. Timer Fires + Disk Read Offloaded", [["Main Loop", [["4 timer: hold timeout", "is-done"]]], ["Pool (4 threads)", [["fs.readFile()", "is-act"]]]], "Timers fire; blocking disk I/O runs in the background 4-thread libuv pool."],
        ["6. All Callbacks Complete", [["Main Loop", [["Ready for next req", "is-done"]]], ["Pool (4 threads)", [["fs callback queued", "is-done"]]]], "<b>Conclusion.</b> Keep the event loop free of heavy CPU loops so socket callbacks stay millisecond-fast."],
    ]);

    /* 18. EEVDF & Throttling */
    registerFlow("t18-eevdf-throttling", "Container cpu.max Throttling (100 ms Quota / 100 ms Period)", [["lg-act", "burning quota"], ["lg-out", "throttled"], ["lg-done", "reset"]], [
        ["t = 0 ms: New 100 ms Period Starts", [["Quota Left", [["100 ms", "is-done"]]], ["4 Threads", [["T1", "is-act"], ["T2", "is-act"], ["T3", "is-act"], ["T4", "is-act"]]]], "A burst wakes all 4 threads inside <code>ticketd</code> at once."],
        ["t = 10 ms: 4 Cores Burn 40 ms CPU", [["Quota Left", [["60 ms", "is-act"]]], ["4 Threads", [["T1 10ms", "is-act"], ["T2 10ms", "is-act"], ["T3 10ms", "is-act"], ["T4 10ms", "is-act"]]]], "In 10 ms of wall time, 4 threads consume 40 ms of CPU quota."],
        ["t = 25 ms: Quota Hits ZERO!", [["Quota Left", [["0 ms (EMPTY!)", "is-out"]]], ["4 Threads", [["T1 25ms", "is-out"], ["T2 25ms", "is-out"], ["T3 25ms", "is-out"], ["T4 25ms", "is-out"]]]], "100 ms of CPU is spent in just 25 ms of wall time."],
        ["t = 25 -> 60 ms: Entire Cgroup Frozen", [["Quota Left", [["0 ms", "is-out"]]], ["4 Threads", [["THROTTLED", "is-out"]]]], "Even if host cores are idle, Linux freezes all 4 threads (<code>nr_throttled++</code>)."],
        ["t = 60 -> 100 ms: Still Waiting", [["Quota Left", [["0 ms", "is-out"]]], ["Latency", [["+75 ms p99 spike!", "is-out"]]]], "Requests stall until the 100 ms period ends."],
        ["t = 100 ms: Period Resets -> Resumed", [["Quota Left", [["100 ms (refilled)", "is-done"]]], ["4 Threads", [["Resumed", "is-done"]]]], "<b>Conclusion.</b> Match container thread count to <code>cpu.max</code> quota (or raise quota) to eliminate throttling spikes."],
    ]);

    /* 19. COW on fork */
    registerFlow("t19-cow-fork", "Copy-on-Write (COW) After boxoffice Calls fork()", [["lg-act", "write fault"], ["lg-cmp", "shared RO"], ["lg-done", "private RW"]], [
        ["1. Before fork()", [["boxoffice", [["Page A -> Frame 7 (RW)", "is-done"], ["Page B -> Frame 9 (RW)", "is-done"]]]], "<code>boxoffice</code> owns frames 7 and 9 read-write."],
        ["2. fork() Shares Frames Read-Only", [["boxoffice", [["Page A -> Frame 7 (RO)", "is-cmp"], ["Page B -> Frame 9 (RO)", "is-cmp"]]], ["child", [["Page A -> Frame 7 (RO)", "is-cmp"], ["Page B -> Frame 9 (RO)", "is-cmp"]]]], "Zero RAM copied! Both page tables point to the same physical frames marked <b>read-only</b>."],
        ["3. Both Read Page B (Zero Copies)", [["boxoffice", [["reads Frame 9", "is-done"]]], ["child", [["reads Frame 9", "is-done"]]]], "Reads succeed at full speed from the shared frame."],
        ["4. boxoffice Writes to Page A -> Fault!", [["CPU", [["Write Fault on RO Page A!", "is-act"]]], ["Frames", [["Frame 7 (shared)", "is-cmp"]]]], "Writing to a read-only COW page traps into the Linux page-fault handler."],
        ["5. Kernel Copies ONLY Page A", [["boxoffice", [["Page A -> Frame 14 (RW)", "is-done"]]], ["child", [["Page A -> Frame 7 (RW)", "is-done"]]]], "Kernel allocates Frame 14, copies 4 KiB from Frame 7, and marks both writable."],
        ["6. Page B Stays Shared", [["Summary", [["Page A: private copies", "is-done"], ["Page B: still shared (0 copy)", "is-done"]]]], "<b>Conclusion.</b> COW makes <code>fork()</code> instant; only pages actually modified pay the copy cost."],
    ]);

    /* 20. Clock / MGLRU Eviction */
    registerFlow("t20-clock-lru", "Clock (Second-Chance) Page Eviction", [["lg-act", "clock hand"], ["lg-done", "kept (ref=1)"], ["lg-out", "evicted (ref=0)"]], [
        ["1. RAM Full — Need 1 Free Frame", [["Frames", [["P1 (ref=1)", "is-done"], ["P2 (ref=0)", "is-cmp"], ["P3 (ref=1)", "is-done"]]]], "New page <code>P4</code> arrives; clock hand starts at <code>P1</code>."],
        ["2. Inspect P1: ref=1 -> Second Chance", [["Frames", [["P1 (ref->0)", "is-act"], ["P2 (ref=0)", "is-cmp"], ["P3 (ref=1)", "is-done"]]]], "<code>P1</code> was recently used, so Clock clears its bit to <code>0</code> and moves on."],
        ["3. Inspect P2: ref=0 -> Victim Found!", [["Frames", [["P1 (ref=0)", "is-cmp"], ["P2 (EVICT!)", "is-out"], ["P3 (ref=1)", "is-done"]]]], "<code>P2</code> has <code>ref=0</code>, meaning it was not touched since the last sweep."],
        ["4. Load P4 into P2's Frame", [["Frames", [["P1 (ref=0)", "is-cmp"], ["P4 (ref=1)", "is-done"], ["P3 (ref=1)", "is-done"]]]], "<code>P4</code> replaces <code>P2</code> with <code>ref=1</code>."],
        ["5. Hot Page P1 Touched Again", [["Frames", [["P1 (ref=1)", "is-done"], ["P4 (ref=1)", "is-done"], ["P3 (ref=1)", "is-done"]]]], "Hardware sets <code>P1</code>'s accessed bit back to <code>1</code> automatically."],
        ["6. Scan-Resistant Aging (MGLRU)", [["Result", [["Hot boxoffice kept; cold nightly evicted", "is-done"]]]], "<b>Conclusion.</b> Clock approximates LRU in O(1) using hardware bits; Linux MGLRU extends this into generations."],
    ]);

    /* 21. VFS Path Lookup */
    registerFlow("t21-vfs-lookup", "VFS Path Resolution: open('/var/lib/lantern/bookings.log')", [["lg-act", "checking"], ["lg-done", "cache hit"], ["lg-cmp", "disk"]], [
        ["1. Start at Root Dentry '/'", [["Path", [["/", "is-act"], ["var", ""], ["lib", ""], ["lantern", ""], ["bookings.log", ""]]]], "<code>openat()</code> enters VFS at the root dentry."],
        ["2. Walk '/var/lib' via Dentry Cache", [["Path", [["/", "is-done"], ["var (hit)", "is-done"], ["lib (hit)", "is-done"], ["lantern", "is-act"]]]], "Dentry cache hits in RAM resolve directory components in nanoseconds."],
        ["3. Resolve 'bookings.log' -> Inode", [["Path", [["/var/lib/lantern", "is-done"], ["bookings.log -> #9012", "is-act"]]]], "VFS finds inode #9012 in the inode cache (or asks ext4 to read it once)."],
        ["4. Permission Check", [["Inode #9012", [["owner=lantern, mode=0640 -> OK", "is-done"]]]], "VFS verifies <code>boxoffice</code>'s UID/GID against the inode's permission bits."],
        ["5. Allocate Open File Description & FD", [["Process", [["FD 4 -> offset 0 -> Inode #9012", "is-done"]]]], "Kernel links FD 4 to the open file description and returns <code>4</code> to user space."],
        ["6. Unified Across Any Filesystem", [["Result", [["Same open() works on ext4, XFS, ZFS, tmpfs", "is-done"]]]], "<b>Conclusion.</b> VFS caches paths and inodes in RAM so repeated opens avoid slow disk traversals."],
    ]);

    /* 22. epoll vs io_uring */
    registerFlow("t22-epoll-iouring", "Handling 3 Ready Sockets: epoll vs io_uring Batching", [["lg-act", "syscall"], ["lg-done", "completed"], ["lg-cmp", "shared ring"]], [
        ["1. epoll: Register 10,000 Sockets Once", [["epoll", [["RB-Tree: 10,000 FDs", "is-cmp"], ["Ready List: []", ""]]]], "<code>epoll_ctl</code> adds FDs once; no O(N) copying on every wait."],
        ["2. 3 Customers Send Bookings", [["epoll", [["Ready List: [fd7, fd12, fd19]", "is-act"]]]], "NIC interrupts append only the 3 active sockets to the kernel ready list."],
        ["3. epoll_wait() Returns 3 FDs", [["epoll", [["1 epoll_wait + 3 read() = 4 syscalls", "is-act"]]]], "<code>epoll</code> returns only the 3 ready FDs, then app calls <code>read()</code> on each."],
        ["4. io_uring: Push 3 SQEs into Shared Ring", [["io_uring", [["SQ Ring: [READ 7, READ 12, READ 19]", "is-cmp"]]]], "With <code>io_uring</code>, user space writes 3 read requests directly into shared memory."],
        ["5. Kernel Processes Batch Asynchronously", [["io_uring", [["1 io_uring_enter (or 0 with SQPOLL)", "is-act"], ["CQ Ring: [OK, OK, OK]", "is-done"]]]], "Kernel executes all 3 reads (files or sockets!) and writes results into the CQ ring."],
        ["6. App Reaps CQ Ring in User Space", [["Summary", [["epoll: O(ready) sockets", "is-done"], ["io_uring: batched async, ~0 syscalls", "is-done"]]]], "<b>Conclusion.</b> <code>epoll</code> scales sockets; <code>io_uring</code> unifies high-throughput async file and socket I/O."],
    ]);

    /* 23. NVMe & blk-mq */
    registerFlow("t23-nvme-blkmq", "How a 4 KiB Write Travels Through blk-mq to an NVMe SSD", [["lg-act", "active"], ["lg-done", "stored"]], [
        ["1. ext4 Submits 4 KiB Bio", [["Core 2", [["ext4 bio (4 KiB)", "is-act"]]], ["NVMe", [["idle", ""]]]], "Dirty page flush creates a block I/O (<code>bio</code>) request on Core 2."],
        ["2. Core 2 Software Queue (blk-mq)", [["Core 2", [["blk-mq sw-queue #2 (lockless)", "is-act"]]], ["NVMe", [["hw-queue #2", ""]]]], "<code>blk-mq</code> avoids cross-core locks by queuing directly on Core 2's private queue."],
        ["3. Direct to NVMe PCIe Queue", [["Core 2", [["scheduler: none", "is-done"]]], ["NVMe", [["hw-queue #2: doorbell rung", "is-act"]]]], "With scheduler <code>none</code>, the driver rings the NVMe hardware doorbell over PCIe."],
        ["4. SSD FTL Picks Fresh Flash Page", [["NVMe", [["FTL maps LBA -> clean flash page", "is-act"]]]], "Flash cannot overwrite in place; the FTL writes to a clean page and updates its mapping table."],
        ["5. Completion Interrupt (~40 µs)", [["Core 2", [["IRQ: write complete!", "is-done"]]], ["NVMe", [["durable on NAND", "is-done"]]]], "SSD signals completion in tens of microseconds — 100× faster than an HDD seek."],
        ["6. TRIM Keeps Free Pool Healthy", [["SSD", [["fstrim frees deleted blocks for GC", "is-done"]]]], "<b>Conclusion.</b> Per-core <code>blk-mq</code> queues + NVMe parallelism unlock 100k+ IOPS; keep <code>TRIM</code> enabled."],
    ]);

    /* 24. Kernel Socket RX Path */
    registerFlow("t24-socket-rx-path", "TCP Packet Arrival: NIC to boxoffice :8080", [["lg-act", "moving"], ["lg-done", "delivered"]], [
        ["1. Packet Arrives at NIC", [["Path", [["NIC Ring (DMA)", "is-act"], ["NAPI", ""], ["TCP", ""], ["boxoffice", ""]]]], "NIC writes Mira's HTTP booking packet straight into a kernel RAM ring via DMA."],
        ["2. NIC Raises IRQ -> NAPI Polls", [["Path", [["NIC Ring", "is-done"], ["NAPI batch poll", "is-act"], ["TCP", ""], ["boxoffice", ""]]]], "NAPI switches to polling during bursts so the CPU is not drowned by per-packet interrupts."],
        ["3. Kernel TCP/IP Validates Packet", [["Path", [["NIC", "is-done"], ["NAPI", "is-done"], ["TCP -> sk_buff", "is-act"], ["boxoffice", ""]]]], "Kernel checks checksums, sequence numbers, and routes payload to port 8080's socket buffer."],
        ["4. epoll Wakes boxoffice", [["Path", [["sk_buff ready", "is-done"], ["epoll_wait() wakes", "is-act"]]]], "Socket becomes readable; kernel wakes <code>boxoffice</code>."],
        ["5. boxoffice Calls read()", [["Path", [["sk_buff -> user buffer", "is-done"], ["boxoffice parses F7", "is-act"]]]], "Bytes are copied into Node.js user memory and the booking handler runs."],
        ["6. Local Alternative: AF_UNIX", [["Result", [["Local IPC skips TCP/IP headers completely", "is-done"]]]], "<b>Conclusion.</b> Network sockets traverse DMA → NAPI → TCP → <code>sk_buff</code>; use UNIX sockets when both ends are on one host."],
    ]);

    /* 25. Security Gates */
    registerFlow("t25-security-gates", "Four Security Gates Blocking a Compromised Worker", [["lg-act", "checked"], ["lg-done", "allowed"], ["lg-out", "blocked"]], [
        ["1. Exploit Attempts Stack Shellcode", [["Gate 1: NX + ASLR", [["Stack is Non-Executable (NX)", "is-out"]]]], "CPU refuses to execute bytes on the stack; ASLR randomises library addresses."],
        ["2. Attacker Tries mount() Syscall", [["Gate 2: seccomp-bpf", [["mount() NOT in allowlist -> EPERM", "is-out"]]]], "<code>seccomp</code> blocks dangerous syscalls before they ever reach kernel handlers."],
        ["3. Attacker Tries Reading /etc/shadow", [["Gate 3: Capabilities", [["Non-root user, no CAP_DAC_OVERRIDE -> DENIED", "is-out"]]]], "Because <code>boxoffice</code> dropped root and kept only <code>CAP_NET_BIND_SERVICE</code>, read fails."],
        ["4. Attacker Tries Writing Outside Data Dir", [["Gate 4: MAC (AppArmor)", [["Write outside /var/lib/lantern -> DENIED", "is-out"]]]], "Mandatory Access Control enforces strict path allowlists even against root."],
        ["5. Normal Booking Request Arrives", [["All 4 Gates", [["Port 443 OK", "is-done"], ["write bookings.log OK", "is-done"]]]], "Legitimate traffic passes all four gates with near-zero overhead."],
        ["6. Breach Contained", [["Summary", [["Defence in depth stops single-bug takeover", "is-done"]]]], "<b>Conclusion.</b> Stack non-root users, minimal capabilities, <code>seccomp</code>, MAC, and ASLR/NX together."],
    ]);

    /* 26. Container & KVM Layers */
    registerFlow("t26-container-kvm-layers", "Building a Container Step-by-Step in Linux", [["lg-act", "adding"], ["lg-done", "isolated"]], [
        ["1. clone() with New Namespaces", [["Container", [["pid ns (PID 1)", "is-act"], ["net ns (veth)", "is-act"], ["mnt ns", "is-act"]]]], "Process gets its own PID tree, network interface, and mount table."],
        ["2. Mount OverlayFS Root", [["Container", [["ro image layer", "is-done"], ["+ rw upper layer", "is-act"]]]], "Copy-on-write OverlayFS lets 20 containers share one read-only Node.js image."],
        ["3. Apply User Namespace Mapping", [["Container", [["UID 0 inside -> host UID 100000", "is-done"]]]], "Container 'root' has zero privileges on the host kernel."],
        ["4. Attach cgroup v2 Limits", [["cgroup v2", [["memory.max=512M", "is-done"], ["cpu.max=100ms", "is-done"], ["pids.max=256", "is-done"]]]], "Hard caps prevent memory leaks or fork bombs from hurting <code>lantern-01</code>."],
        ["5. Attach seccomp & Drop Capabilities", [["Security", [["seccomp active", "is-done"], ["caps dropped", "is-done"]]]], "Blocks unsafe syscalls and privileged host actions."],
        ["6. execve('ticketd') Starts in ~50 ms", [["Result", [["Isolated container running on host kernel", "is-done"]]]], "<b>Conclusion.</b> A container is simply a Linux process wrapped in namespaces, OverlayFS, cgroup v2, and <code>seccomp</code>."],
    ]);

    /* 27. USE & Tracing Triage */
    registerFlow("t27-use-triage", "Diagnosing a 95% CPU Spike on lantern-01 Safely", [["lg-act", "checking"], ["lg-out", "bottleneck"], ["lg-done", "fixed"]], [
        ["1. Step 1: USE + PSI Overview", [["PSI", [["cpu: 42% stalled!", "is-out"], ["mem: 0%", "is-done"], ["io: 1%", "is-done"]]]], "<code>/proc/pressure/*</code> immediately isolates the bottleneck to CPU saturation, not RAM or disk."],
        ["2. Skip strace in Production!", [["Tool Choice", [["strace (10-100x slowdown)", "is-out"], ["perf (1-2% overhead)", "is-done"]]]], "Never attach <code>strace</code> to a 1,500 req/s server; pick sampling profiler <code>perf</code>."],
        ["3. Sample Stacks with perf", [["perf", [["perf record -F 99 -g -p 410 -- sleep 10", "is-act"]]]], "Hardware counters capture 990 stack traces with negligible impact on customers."],
        ["4. Flame Graph Pinpoints Hot Function", [["Flame Graph", [["renderPdfSync(): 84% CPU!", "is-out"]]]], "Visualising stacks immediately exposes an accidental synchronous PDF render on the main loop."],
        ["5. Verify Kernel Latency with eBPF", [["eBPF", [["runqlat: p99 wait drops 80ms -> 1ms", "is-done"]]]], "After offloading PDFs to <code>ticketd</code>, an eBPF histogram confirms scheduling delay vanished."],
        ["6. Incident Resolved", [["Result", [["CPU 95% -> 22%, p99 800ms -> 4ms", "is-done"]]]], "<b>Conclusion.</b> Start with USE + PSI to locate the resource, then use <code>perf</code> / <code>eBPF</code> to find the exact code."],
    ]);
});
