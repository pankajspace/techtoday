<!--
Source: os-course.html
Title: Operating Systems Course | TechToday
Description: One Operating Systems course in two levels: Basic covers system calls, processes, threads, scheduling, locks, deadlock, virtual memory, files, permissions, pipes, signals and everyday Linux tools; Advanced covers kernel entry and boot, lock internals, EEVDF, page tables, reclaim, file-system internals, epoll and io_uring, containers, virtualisation, tracing and a full case study.
Theme-color: #0b0d10
Stylesheets: os-study.css, ../../site-header.css
Scripts: os-diagrams.js, os-viz.js, os-study.js
Back-href: os-courses.html
Back-label: Operating Systems Courses
Footer: Operating Systems Course
-->

Navigation: [TechToday](../../index.html) · [← Operating Systems Courses](os-courses.html)

<a id="os-course"></a>

# Operating Systems

An operating system is the program that runs all the other programs: it shares the CPU, the memory and the disk among them and keeps them from harming each other. The whole course follows one small machine, **lantern-01**, the booking server of the Lantern Cinema, and the three programs that run on it. Start with **Basic** (15 topics) to learn what the kernel does for every program and how to read a live Linux system, then continue to **Advanced** (15 topics) for how locks, schedulers, page tables, file systems, containers and virtual machines work inside, and how to trace and fix a system in trouble. Open any topic, solution or animation to go step by step.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

*Unit 2 — Processes, Threads and the CPU*

4. [Processes](#4-processes)
5. [fork, exec, wait and exit](#5-fork-exec-wait)
6. [Threads](#6-threads)
9. [Race Conditions and Locks](#9-race-conditions-and-locks)
10. [Semaphores and Condition Variables](#10-semaphores-and-condition-variables)
11. [Deadlock](#11-deadlock)

*Unit 4 — Files, Devices and Talking Between Programs*

15. [Files, Directories and Inodes](#15-files-and-inodes)
16. [File Descriptors and the File API](#16-file-descriptors)
17. [Users, Groups and Permissions](#17-users-and-permissions)
18. [Devices, Drivers and Disks](#18-devices-and-disks)
19. [Saving Data Safely: The Page Cache, fsync and Journaling](#19-safe-writes)
20. [Pipes and Redirection](#20-pipes-and-redirection)
21. [Signals](#21-signals)
22. [Looking Inside a Running System](#22-looking-inside)
23. [Containers and Virtual Machines: The Short Version](#23-containers-and-vms)

**Advanced**

*Unit 5 — Kernel Entry, Boot and Process Internals*

29. [Process Creation in Depth: clone, vfork, posix_spawn and pidfd](#29-process-creation-in-depth)
31. [Credentials, setuid and Resource Limits](#31-credentials-and-limits)

*Unit 6 — Concurrency in Depth*

33. [Threading Models: Kernel Threads, Green Threads and Runtimes](#33-threading-models)
34. [How Locks Are Built: Atomics, Spinlocks and Futexes](#34-building-locks)
36. [Reader–Writer Locks, Seqlocks and RCU](#36-rwlocks-seqlocks-rcu)
37. [Classic Synchronisation Problems](#37-classic-sync-problems)
38. [Deadlock Avoidance, Detection and Recovery](#38-deadlock-avoidance-and-detection)

*Unit 9 — Storage, File Systems and I/O in Depth*

56. [Inside a File System: Layout, Inodes, Extents and Directories](#56-file-system-layout)
62. [Disks, SSDs and Disk Scheduling](#62-disks-and-disk-scheduling)

*Unit 10 — IPC, Security and Isolation*

71. [Signals in Depth](#71-signals-in-depth)
74. [Namespaces and Control Groups](#74-namespaces-and-cgroups)
75. [How Containers Are Built](#75-how-containers-work)
76. [Virtualisation: Hypervisors, KVM and virtio](#76-virtualisation)

*Unit 11 — Observability, Other Systems and the Toolkit*

77. [Time, Clocks and Timers](#77-time-and-clocks)
78. [Tracing and Profiling: strace, perf, ftrace and eBPF](#78-tracing-and-profiling)

---

<a id="basic"></a>

## Basic

The everyday toolkit: what the kernel does for every program, how processes, threads, memory, files and signals behave, and the commands that show them. After Basic you can read `ps`, `top` and `free`, explain what happens when a program starts, blocks, crashes or runs out of memory, and write code that shares data and saves files safely.

<a id="unit-2"></a>

## Unit 2 — Processes, Threads and the CPU

How a program becomes a running process, how the kernel shares four cores among many of them, and what goes wrong when two threads touch the same data.

---

<a id="4-processes"></a>

## 4. Processes

### Theory

- **One process** `its own address space` <!-- great -->
- **States in `ps`** `R S D T Z I` <!-- good -->
- **First process** `PID 1` <!-- ok -->
- **One context switch** `microseconds` <!-- ok -->

A **program** is a file on disk that holds instructions and data. A **process** is one running copy of a program, together with everything the kernel keeps for it. The **kernel** is the part of the operating system that controls the hardware and shares it between processes.

Processes exist so that many programs can share one machine without trampling on each other. On lantern-01 the web server `boxoffice`, the ticket worker `ticketd` and the night job `nightly` run on the same 4 CPU cores and the same 16 GB of RAM. A bad pointer in `ticketd` can crash `ticketd`, but it cannot overwrite the seat map that `boxoffice` holds in memory.

> **Key idea**
>
> Each process gets a **private view of memory** and **one record in the kernel** that lists everything it owns. A process cannot reach another process's memory unless both ask the kernel to share some.

> **Analogy** 🍳
>
> **Picture it — one recipe, two cooks**
>
> The recipe card is the program: it sits in a drawer and does nothing. A cook following it is a process, with their own worktop, their own ingredients and their own finger on the current line. Two cooks can follow the same card and never touch each other's bowls. The head chef's clipboard, with one line per cook, is the kernel's process list.

In your head, keep two things for every process: a **box of memory** that only it can see, and a **one-letter state** that says what it is doing right now.

#### Program and Process

1. **A program is passive.** `/usr/bin/node` is a file. It has a size and permissions, but it uses no CPU.
2. **A process is active.** It has a current instruction, values in the CPU **registers** (the few very fast storage slots inside a core), and memory that changes as it runs.
3. **One program, many processes.** `boxoffice` and `ticketd` are two processes that both run the Node.js program. Each has its own variables.
4. **One process, different programs over time.** A process can replace the program it runs and keep the same number. [Topic 5](#5-fork-exec-wait) shows the calls that create processes and do this.
5. **A number names it.** The **PID** (process ID) is unique among the processes alive now. The kernel hands a PID out again after the old process is gone, so a PID saved in a file can end up naming a stranger.

> **Diagram:** `t04-program-process` — One Program File, Two Separate Processes. `/usr/bin/node` → `boxoffice` (PID 4100) and `ticketd` (PID 4200), each with its own memory.

The script below starts the same program twice. Both children have the same parent, but different PIDs and separate variables.

```javascript
const { spawnSync } = require("node:child_process");

// The child changes a variable, then reports who it is.
const program = `let sold = 0; sold++;
console.log(JSON.stringify({ pid: process.pid, ppid: process.ppid, sold }));`;

const run = () => JSON.parse(spawnSync(process.execPath, ["-e", program], { encoding: "utf8" }).stdout);
const first = run();
const second = run();

console.log("same PID:", first.pid === second.pid);        // same PID: false
console.log("both are my children:", first.ppid === process.pid && second.ppid === process.pid);
// both are my children: true
console.log("sold:", first.sold, second.sold);             // sold: 1 1   (no shared variable)
```

#### What a Process Owns

The textbook name for the kernel's record of a process is the **process control block** (PCB). In Linux it is a C structure called `task_struct`, and its definition is over a thousand lines long. Much of what a process owns hangs from it as pointers to smaller structures.

1. **Address space** (`mm`): the memory the process can see. The next part shows its layout.
2. **Threads**: each thread is one path of execution. It has its own registers and stack and shares the rest. See [topic 6](#6-threads).
3. **Open files** (`files`): a table of **file descriptors**, small numbers that stand for open files, pipes and network connections. 0 is input, 1 is output, 2 is error output. See [topic 16](#16-file-descriptors).
4. **Credentials** (`cred`): the user ID and group IDs that decide what the process may do. `boxoffice` runs as `lantern`, UID 1001. See [topic 17](#17-users-and-permissions).
5. **Identity and family**: the PID, and the parent's PID, called **PPID**.
6. **Surroundings**: the working directory, resource limits, and what to do when a [signal](#21-signals) (a short notice from the kernel or another process) arrives.
7. **Saved CPU state** (`thread`) and **scheduling data** (`se`): what the kernel needs to pause the process and resume it later.

> **Diagram:** `t04-task-struct` — The Kernel Keeps One Record per Task. `task_struct` for `boxoffice` → memory, open files, credentials, parent, state.

One detail surprises people. Linux schedules **tasks**, and every thread is a task with its own `task_struct`. A "process" is a group of tasks that share memory and files. What you call the PID is the group's ID, shown as `Tgid` in `/proc`. The field called `Pid` there is the ID of one thread. For a single-threaded process the two are equal.

`/proc` is a folder that the kernel makes up on the fly. It has one sub-folder per process, and `/proc/self` means "whoever is reading this".

```javascript
const fs = require("node:fs");

// Each line of status looks like "Name:<tab>value".
const status = fs.readFileSync("/proc/self/status", "utf8");
const field = (key) => status.match(new RegExp(`^${key}:\\s+(.*)$`, "m"))[1].trim();

console.log("name:", field("Name"));                        // name: node
console.log("state:", field("State"));                      // state: R (running)
console.log("Tgid is my PID:", Number(field("Tgid")) === process.pid);
// Tgid is my PID: true
console.log("PPid is my parent:", Number(field("PPid")) === process.ppid);
// PPid is my parent: true
console.log("more than one thread:", Number(field("Threads")) > 1);
// more than one thread: true
const open = [0, 1, 2].filter((fd) => fs.existsSync(`/proc/self/fd/${fd}`));
console.log("standard descriptors open:", open.join(" "));  // standard descriptors open: 0 1 2
```

Some of these entries are readable by everyone, and that matters for security. The command line of a process is public on a default system. Its **environment** (the `NAME=value` settings it was started with) is readable only by the same user and by root, the administrator account.

```bash
# -r--r--r-- means everyone may read; -r-------- means the owner only
stat -c '%A %n' /proc/self/cmdline /proc/self/environ
# -r--r--r-- /proc/self/cmdline
# -r-------- /proc/self/environ
```

> **Warning**
>
> Never pass a password as a command-line argument. Bruno, who is not in the `lantern` group, could read it with `ps` while the command runs.

#### Memory Layout in Overview

Every process sees its own range of **virtual addresses**. These are private numbers that the kernel and the CPU translate to places in real RAM. From low addresses to high, a typical 64-bit Linux process has:

1. **Text**: the program's instructions. It can be read and executed, but not written.
2. **Data and BSS**: global variables. Data holds those with a starting value; BSS holds those that start as zero.
3. **Heap**: memory requested while running. It grows upwards.
4. **Memory mappings** (the **mmap** region): shared libraries, large allocations and thread stacks.
5. **Stack**: one frame per active function call, with its local variables. It grows downwards.

> **Diagram:** `t04-layout` — One Process, Five Regions of Memory. Low addresses: text → data → heap → mappings → stack at the top.

The file `/proc/<pid>/maps` lists the real regions, one per line. The exact addresses change from run to run, because Linux randomises them to make attacks harder. The order stays. [Topic 12](#12-virtual-memory) reads this file in detail.

```javascript
const fs = require("node:fs");

const rows = fs.readFileSync("/proc/self/maps", "utf8").trim().split("\n").map((line) => {
    const [range, perms, , , , name = ""] = line.split(/\s+/);
    return { start: BigInt("0x" + range.split("-")[0]), perms, name };
});
const find = (test) => rows.find(test);

const heap = find((r) => r.name === "[heap]");
const lib = find((r) => r.name.includes("libc.so") && r.perms.includes("x"));
const stack = find((r) => r.name === "[stack]");

console.log("heap below the C library:", heap.start < lib.start);      // heap below the C library: true
console.log("C library below the stack:", lib.start < stack.start);    // C library below the stack: true
console.log("library code is", lib.perms);                             // library code is r-xp
console.log("stack is", stack.perms);                                  // stack is rw-p
```

In `r-xp` the letters mean readable, not writable, executable and private. The `[heap]` line is not all the memory a program asks for: large allocations often become separate mappings.

#### Process States

A process is not always running. There are 4 cores and far more processes than that. The textbook model has five states.

1. **New**: being created.
2. **Ready**: could run, but is waiting for a free core.
3. **Running**: its instructions are executing on a core now.
4. **Blocked** (waiting): it cannot go on until something happens, such as a request arriving or a disk finishing.
5. **Terminated**: it has finished.

A blocked process never jumps straight to running. When its event happens it becomes ready, and the **scheduler** (the kernel code that picks who runs next, see [topic 7](#7-cpu-scheduling)) picks it later.

> **Diagram:** `t04-states` — Five Textbook States and Their Linux Letters. new → ready ⇄ running → terminated, with blocked between running and ready.

> **Interactive animation:** `t04-states-life`

Linux does not use exactly these names. `ps` (the command that lists processes) shows one letter.

1. **R**, running or runnable. It covers both "ready" and "running".
2. **S**, interruptible sleep. It waits for an event, and a signal can wake it. An idle server spends its life here.
3. **D**, uninterruptible sleep. It waits inside the kernel, often for disk or network storage. Signals wait until the sleep ends. Some waits let a fatal signal through, but they print as `D` too.
4. **T**, stopped by a signal such as `SIGSTOP` or Ctrl-Z. `SIGCONT` resumes it. A lower-case **t** means a debugger has stopped it.
5. **Z**, **zombie**: it has exited, but its parent has not yet collected its exit status. It holds no memory, only its entry and PID.
6. **I**, idle kernel thread (a task that lives entirely inside the kernel). Added in Linux 4.14, so that idle waits do not count in the load figure.

`ps` often adds more characters after the letter: `l` for several threads, `s` for a session leader (a login shell is one), `+` for a foreground job, `N` for low priority and `<` for high priority. So `Sl` means "sleeping, multi-threaded".

The script below puts real processes into four of these states.

```bash
state() { ps -o stat= -p "$1" | cut -c1; }        # keep only the first letter

sleep 5 & nap=$!                                   # waits for a timer
timeout 4 bash -c 'while :; do :; done' & t=$!     # never waits
sleep 0.3
echo "sleeper: $(state $nap)"                      # sleeper: S
echo "busy loop: $(state $(pgrep -P $t))"          # busy loop: R
kill -STOP $nap; sleep 0.2
echo "after SIGSTOP: $(state $nap)"                # after SIGSTOP: T
kill -CONT $nap; sleep 0.2
echo "after SIGCONT: $(state $nap)"                # after SIGCONT: S

# The parent turns into "sleep", which never collects its child's exit status.
bash -c 'sleep 0.1 & exec sleep 2' & p=$!
sleep 0.5
echo "unreaped child: $(state $(pgrep -P $p))"     # unreaped child: Z

kill $nap $t; wait 2>/dev/null
```

#### The Process Tree and PID 1

Every process except the first is created by another one, its **parent**. So the processes form a tree.

1. **PID 1** is the first user-space process, started by the kernel at [start-up](#3-interrupts-and-boot). On Ubuntu it is `systemd`, which starts and supervises services. The course's test machine runs something else as PID 1.
2. **Kernel threads** form their own branch under PID 2. The full command column of `ps` prints their names in square brackets.
3. **An orphan**, a process whose parent has exited, is adopted and gets a new PPID. Often that is PID 1, though not always. [Topic 5](#5-fork-exec-wait) has the rule.
4. **PID 1 is special.** If it does not install a handler for a signal, that signal does not end it. This protects the system, and it surprises people who run a server as PID 1 inside a container.

> **Diagram:** `t04-tree` — Every Process on lantern-01 Traces Back to PID 1. PID 1 → services and login sessions → their children.

This script climbs from itself to the root of the tree, one `PPid` at a time.

```javascript
const fs = require("node:fs");

const parentOf = (pid) =>
    Number(fs.readFileSync(`/proc/${pid}/status`, "utf8").match(/^PPid:\s+(\d+)/m)[1]);

const chain = [process.pid];
while (chain.at(-1) > 1) chain.push(parentOf(chain.at(-1)));

console.log("first step is my parent:", chain[1] === process.ppid);  // first step is my parent: true
console.log("chain ends at PID:", chain.at(-1));                     // chain ends at PID: 1
console.log("parent of PID 1:", parentOf(1));                        // parent of PID 1: 0
```

`pstree -p` draws the same tree for the whole machine.

#### Reading `ps` and `/proc`

One command answers most first questions:

```bash
ps -eo pid,ppid,stat,ni,rss,time,comm | head -n 1    # drop "| head -n 1" to list every process
# PID  PPID STAT  NI   RSS     TIME COMMAND
```

Here is how it could look on lantern-01. This is an illustration with the story's numbers, not captured output, and it leaves out the RSS and TIME columns.

```text
  PID  PPID STAT  NI  COMMAND
 4100     1 Sl     0  boxoffice
 4200     1 Rl     0  ticketd
 5300   800 DN    10  nightly
 3900  3890 Ss     0  bash
```

1. **PID, PPID**: who it is and who started it.
2. **STAT**: the state letter and flags. `nightly` is `DN`: waiting on the disk, at low priority.
3. **NI**: the **nice** value. A higher number asks for a smaller share of the CPU. See [topic 8](#8-linux-scheduling).
4. **RSS**: resident set size, the memory that is in RAM now, in KiB. `boxoffice` uses about 180 MiB.
5. **TIME**: CPU time used so far, not time since start.
6. **COMM**: the short name. The kernel keeps at most 15 characters.

For one process, `/proc/<pid>/status` has more: `Threads`, `VmSize` (all reserved addresses), `VmRSS` (the part in RAM), and two switch counters explained below. The kernel documents these memory figures as approximate. When precision matters, read `/proc/<pid>/smaps_rollup`.

> **Tip**
>
> A large `VmSize` alone is not a problem. It counts addresses the process has reserved, much of which may never use RAM. Watch `VmRSS` and how it changes.

#### Context Switch: Changing Who Runs

A **context switch** is when a core stops running one task and starts running another.

1. **The kernel must be in control first.** A system call (a request to the kernel) or an [interrupt](#3-interrupts-and-boot) (a hardware signal, such as a timer tick) enters the kernel. That is a **mode switch**, not yet a context switch. The user registers are saved on the task's kernel stack.
2. **The scheduler picks the next task.** If it picks the same one, no context switch happens.
3. **Save the old task.** The kernel saves the registers it was using and its kernel stack pointer. It also handles the floating-point registers and the pointer to thread-local data.
4. **Load the new task.** The same items are restored from its record.
5. **Change address space if needed.** A task of another process has different memory, so the CPU is pointed at other translation tables. Between two threads of one process this step is skipped.

> **Diagram:** `t04-switch` — A Switch Saves One Task and Restores Another. `boxoffice` blocks → save → pick → restore → `ticketd` runs.

The cost has two parts.

1. **Direct cost**: the kernel's own work to save, pick and restore. It is in the range of microseconds.
2. **Indirect cost**: the new task finds the CPU **caches** (small fast copies of memory) full of the other task's data. It runs slowly until they warm up. This can cost more than the switch itself.

On the course's test machine, one switch cost about 2 µs including a small pipe read and write. When each task also walked 1 MiB of data, a switch cost about 30 µs more. Treat these as orders of magnitude from one virtual machine, not as constants.

Switching processes does not have to empty the **TLB** (the CPU's cache of address translations). Modern x86 CPUs can tag entries with an address-space ID, and Linux uses this. Older texts that say "every process switch flushes the TLB" are out of date.

Linux counts two kinds of switch for each task. A **voluntary** switch happens when the task gives up the core because it has to wait. A **non-voluntary** switch happens when the kernel takes the core away while the task could still run.

```javascript
// Atomics.wait puts this thread to sleep for the given time.
const cell = new Int32Array(new SharedArrayBuffer(4));
const count = () => process.resourceUsage().voluntaryContextSwitches;

const before = count();
for (let i = 0; i < 50; i++) Atomics.wait(cell, 0, 0, 2);   // 50 waits of 2 ms
const after = count();

console.log("gave up the CPU at least 50 times:", after - before >= 50);
// gave up the CPU at least 50 times: true
```

#### When to Use It & How to Approach Problems with It

Think in processes whenever the question is "what is running, who started it, and why is it not moving?"

1. **Something is slow or stuck.** Find the PID, then read the state letter.
   - `R`: it wants CPU. Check how busy the cores are.
   - `S`: it is waiting. Ask for what: a client, a lock, a pipe.
   - `D`: it is stuck in the kernel. Look at the disk or network storage.
   - `T`: somebody stopped it. `kill -CONT` resumes it.
   - `Z`: it is already dead. Look at its parent.
2. **Something is using memory.** Compare `VmRSS` over time, then read the maps.
3. **You must choose between processes and threads.** Use separate processes when a crash or a security hole in one part must not reach the other. Use [threads](#6-threads) when the parts share a lot of data and trust each other.
4. **You need stronger walls than a process gives.** Processes of the same machine still share the file system and process list. See [containers and virtual machines](#23-containers-and-vms).

Other systems have processes too, with different details. On Windows, a process is created with `CreateProcess`, and ending a parent does not end its children. There is no zombie that needs a `wait` call. macOS has `fork` and `exec` like Linux, and `launchd` starts and supervises its background services.

- **Strength — Isolation.** A crash or a wild pointer stays inside one address space.
- **Strength — Clear ownership.** When a process ends, the kernel closes its files and takes back its private memory.
- **Weakness — Sharing takes work.** Two processes need a [pipe](#20-pipes-and-redirection), a socket or shared memory to exchange data.
- **Weakness — Heavier than a thread.** Creating one and switching to it means more work than for a thread in the same process.

> **Interview**
>
> Expect "what happens in a context switch, and why is a thread switch cheaper?" and "why does `kill -9` not remove this process?". Name the saved registers and the address space for the first. For the second, check for `Z` (already dead) and `D` (cannot act yet).

### Questions

1. Why does `kill -9` seem to do nothing?

Asha wants to clean up two entries on lantern-01. She runs `kill -9` on both. One stays in the list, and she is not sure the other will ever leave.

```text
  PID  PPID STAT  COMMAND
 4200     1 Sl    ticketd
 4310  4200 Z     render <defunct>
 5300   800 DN    nightly
```

`render` is a helper that `ticketd` started. `nightly` is reading from a disk that has stopped answering.

#### 1. Send the Signal Again **Changes nothing**

It is tempting to think the first signal got lost. It did not. A zombie has already exited, so there is nothing left to kill. A task in `D` keeps the signal pending and acts on it only when the wait ends.

```bash
# A parent that never collects its child, so the child stays a zombie.
bash -c 'sleep 0.1 & exec sleep 3' & parent=$!
sleep 0.5
zombie=$(pgrep -P $parent)

for i in 1 2 3; do
    kill -9 $zombie
    echo "try $i: $(ps -o stat= -p $zombie | cut -c1)"
done
# try 1: Z
# try 2: Z
# try 3: Z

kill $parent; wait 2>/dev/null
```

- **Watch out:** `kill` reports success here. Success means "signal accepted", not "process gone".

#### 2. Read the Letter, Then Act on the Cause **Fixes each case**

The state letter tells you who can act.

1. `Z`: only the parent can clear it, by calling `wait`. Fix the parent. If you cannot, end the parent: the zombie is then adopted and collected.
2. `D`: find what it waits for. `cat /proc/5300/stack` (as root) shows the kernel functions it sleeps in, and `ps -o pid,stat,wchan:30,cmd -p 5300` names the wait. Here the disk is the problem.

```bash
bash -c 'sleep 0.1 & exec sleep 3' & parent=$!
sleep 0.5
zombie=$(pgrep -P $parent)

kill $parent                     # end the parent, which never calls wait
wait $parent 2>/dev/null
# Give the adopter up to 5 s to collect it.
for i in $(seq 50); do
    [ -e /proc/$zombie ] || break
    sleep 0.1
done
if [ -e /proc/$zombie ] && grep -q '^State:.Z' /proc/$zombie/status; then
    echo "still a zombie"
else
    echo "zombie collected"
fi
# zombie collected
```

- **Tip:** ending `ticketd` also stops ticket printing. On a sale night, one zombie costs less than an outage, so fix the code first.
- **Cost:** one zombie holds only a PID and a small record. Thousands can use up all PIDs.

2. How many context switches does one booking cause?

Pin `boxoffice` and `ticketd` to one core, and treat each as a single thread. Both start asleep, and the core is idle. Count the switches and the CPU time for this trace.

```text
t =  0 ms  a booking arrives; boxoffice wakes
t =  0 ms  boxoffice computes for 5 ms (a ticket job is already queued for ticketd)
t =  5 ms  boxoffice calls fsync (force the record to disk), which takes 2 ms
t =  7 ms  the disk finishes; boxoffice preempts ticketd and sends its reply in 1 ms
t =  8 ms  boxoffice waits for the next request
ticketd needs 40 ms of CPU for its ticket, then waits for a new job
```

Count a switch each time the core changes from one of these two processes to the other, or to idle.

#### 1. Count Every System Call **Overcounts**

`fsync`, sending the reply and waiting for a request are all system calls, so one might count one switch for each. A system call only switches the mode. The core changes tasks only if the caller must wait or is preempted. Sending the reply did neither.

#### 2. Follow Who Holds the Core **4 switches**

Draw one row for the core and mark every change of owner.

1. `t=5`: `boxoffice` must wait for the disk. Voluntary switch to `ticketd`.
2. `t=7`: `boxoffice` wakes and takes the core. `ticketd` could still run, so this switch is non-voluntary for it. It has used 2 ms.
3. `t=8`: `boxoffice` waits for requests. Voluntary switch back to `ticketd`.
4. `t=46`: `ticketd` finishes the other 38 ms and waits for a job. Voluntary switch to idle.

The first wake-up from idle at `t=0` is not counted, by the rule above. So `boxoffice` has 2 voluntary switches. `ticketd` has 1 non-voluntary and 1 voluntary. CPU time is 6 ms for `boxoffice` and 40 ms for `ticketd`, 46 ms in all.

With about 2 µs of direct cost per switch, 4 switches cost about 8 µs. That is under 0.02 % of 46 ms. Switching hurts when it happens many thousands of times a second, not four times.

- **Watch out:** in the `fsync` wait, the waiting thread would usually show `D`, not `S`, because it is a disk wait.

> **Interactive animation:** `t04-q-switches`

3. Why is seat F7 sold twice after adding a second server process?

On premiere night one `boxoffice` process is not enough, so Dev's colleague starts a second copy. Each copy loads the seat map into an array when it starts. Mira's request goes to copy A and Dev's to copy B. Both want F7.

#### 1. Keep the Seat Map in a Variable **Sells twice**

A variable lives in one process's address space. Copy B never sees what copy A wrote, even though both run the same code.

```javascript
// Goal: show that two processes each have their own "seats".
const { fork } = require("node:child_process");

if (process.argv[2] === "copy") {
    const seats = { F7: "free" };                 // private to this process
    process.on("message", (customer) => {
        const sold = seats.F7 === "free";
        seats.F7 = customer;
        process.send(`${customer}: ${sold ? "sold F7" : "refused"}`, () => process.disconnect());
    });
} else {
    const ask = (customer) => new Promise((done) => {
        const child = fork(__filename, ["copy"]);
        child.once("message", done);
        child.send(customer);
    });
    Promise.all([ask("Mira"), ask("Dev")]).then((lines) => console.log(lines.join("\n")));
    // Mira: sold F7
    // Dev: sold F7
}
```

- **Watch out:** this bug hides in testing, where only one copy runs.

#### 2. Give the Seat Map One Owner **Sells once**

Picture the copies as clerks and the seat map as one book that only one person writes in. Here the parent owns the map and the two children ask it over a message channel. It handles one message at a time, so the second request sees the first sale.

```javascript
// Goal: only one process may read and change the seat map.
const { fork } = require("node:child_process");

if (process.argv[2] === "copy") {
    process.once("message", (customer) => {
        process.send({ want: "F7", customer });   // ask the owner
        process.once("message", () => process.disconnect());
    });
} else {
    const seats = { F7: null };
    const results = {};
    const ask = (customer) => new Promise((done) => {
        const child = fork(__filename, ["copy"]);
        child.once("message", () => {
            const sold = seats.F7 === null;       // check and write in one step
            if (sold) seats.F7 = customer;
            results[customer] = sold;
            child.send("ok");
        });
        child.on("exit", done);
        child.send(customer);
    });
    Promise.all([ask("Mira"), ask("Dev")]).then(() => {
        console.log("seats sold:", Object.values(results).filter(Boolean).length); // seats sold: 1
    });
}
```

- **Trade-off:** every booking now crosses a process boundary, and the owner handles them one by one. In real systems the owner is often a database. [Topic 9](#9-race-conditions-and-locks) covers the race itself.

> **Interactive animation:** `t04-q-owner`

---

<a id="5-fork-exec-wait"></a>

## 5. fork, exec, wait and exit

### Theory

- **Start a program** `fork + exec` <!-- great -->
- **Exit code range** `0–255` <!-- ok -->
- **Killed by signal n** `$? = 128+n` <!-- ok -->
- **Dead but not waited for** `zombie` <!-- bad -->

UNIX does not have one everyday "start this program" step. It splits the job into small calls:

1. `fork()` makes a second [process](#4-processes) that is a copy of the caller. The caller is the **parent**, the copy is the **child**.
2. `exec` (the system call is `execve`) throws away the program in the current process and loads another one.
3. `exit` ends a process and leaves one small number, its **exit status**.
4. `wait` lets the parent collect that number.

A **system call** is a request to the kernel, the core of the operating system (see [topic 2](#2-system-calls)).

On lantern-01, `boxoffice` (PID 4100) starts `ticketd` (PID 4200) this way. Asha's shell (PID 3900) does the same for every command she types.

> **Key idea**
>
> Every process is made by a parent, and the parent is owed one answer: how the child ended. The kernel keeps that answer until somebody collects it.

> **Analogy** 🎭
>
> **Picture it — a photocopied job sheet**
>
> A manager photocopies her whole job sheet and hands the copy to a helper (`fork`). The helper crosses out the task and writes a new one on the same sheet (`exec`), keeping the name badge and the keys already in the pocket. At the end the helper leaves a slip saying "done" or "failed" (`exit`). The slip stays in the tray until the manager reads it (`wait`).
>
> Draw two boxes, parent and child, and next to each: its PID, its program, its open files and whether it is alive, dead or collected.

> **Interactive animation:** `t05-lifecycle`

#### fork: One Call, Two Processes

`fork()` is called once and returns twice, once in each process:

1. In the **parent** it returns the child's PID (a positive number).
2. In the **child** it returns `0`.
3. If it fails it returns `-1` in the parent and no child exists. Typical errors are `EAGAIN` (a limit on processes or threads was reached) and `ENOMEM` (not enough memory).

Both processes continue from the line after `fork()`. Nobody promises which one runs first, so never write code that relies on "the child prints first".

The child gets its own copy of the parent's memory, but Linux does not copy the bytes at once. It copies only the **page tables** (the map from the process's addresses to RAM) and marks the pages so that the first write by either side copies that one 4 KiB **page**. This is **copy-on-write**. For `boxoffice`, with about 180 MiB resident (46,080 pages), `fork` copies about 360 KiB of bottom-level page table entries (8 bytes each), not 180 MiB. The cost still grows with the size of the parent. [Topic 29](#29-process-creation-in-depth) measures it.

> **Diagram:** `t05-fork-cow` — Fork Copies the Map, Not the Memory. Parent and child point at the same pages until one of them writes.

Here are all the calls together in C, the only C program you need for the idea. The child turns into `echo`; the parent waits.

```c
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    int seats = 120;
    pid_t pid = fork();
    if (pid == -1) { perror("fork"); return 1; }  // never skip this check
    if (pid == 0) {                               // child
        seats = 119;                              // copies one page, for the child only
        printf("child sees %d seats\n", seats);   // child sees 119 seats
        fflush(stdout);                           // exec would discard unwritten output
        execlp("echo", "echo", "ticket for F7", (char *)NULL);
        _exit(127);                               // reached only if exec failed
    }
    int status;
    waitpid(pid, &status, 0);                     // ticket for F7  (printed by echo)
    printf("parent sees %d seats\n", seats);      // parent sees 120 seats
    if (WIFEXITED(status))
        printf("child exit code %d\n", WEXITSTATUS(status));  // child exit code 0
    return 0;
}
```

> **Warning**
>
> Check `fork()` for `-1` before you use the result as a PID. `kill(-1, SIGKILL)` does not mean "no process": it sends the signal to every process you are allowed to signal.

A program with several threads has one more trap: the child contains only the thread that called `fork`. A lock held by another thread stays locked for ever in the child. Call `exec` soon, and see [topic 29](#29-process-creation-in-depth).

#### What the Child Inherits

The child starts as a near twin. The main things it receives:

1. **Open files.** Each open file has a **file descriptor**, a small number such as 0 (input), 1 (output) or 2 (errors). The child gets the same numbers, and they point at the **same open file**, so both share one read/write position.
2. **Environment variables**, such as `PATH` and `HOME`. They are copies.
3. **Current working directory** (cwd), root directory and umask (the permission bits removed from new files).
4. **User and group identity**, resource limits and `nice` value (its CPU priority).
5. **Signal settings**: which signals are ignored, handled or blocked (see [topic 21](#21-signals)).

It does not receive the parent's PID, pending signals, timers or CPU time counts.

Copies go one way. A child that changes its cwd or a variable changes only its own. This is why `cd` and `export` must be built into the shell: run as separate programs, they would change a process that is about to exit.

The shared file position is different, and useful. When a script redirects a whole group of commands into one log, each child writes after the previous one instead of over it.

> **Diagram:** `t05-shared-offset` — Parent and Child Share One File Position. Both descriptors lead to one open file with one offset.

```javascript
const fs = require("node:fs");
const { spawnSync } = require("node:child_process");

const fd = fs.openSync("tickets.log", "w");
fs.writeSync(fd, "parent: F7 paid\n");
// Hand the open file to the child as its standard output (descriptor 1).
spawnSync("echo", ["child: F7 printed"], { stdio: ["ignore", fd, "inherit"] });
fs.writeSync(fd, "parent: done\n");   // lands after the child's line, not on top of it
fs.closeSync(fd);
process.stdout.write(fs.readFileSync("tickets.log", "utf8"));
// parent: F7 paid
// child: F7 printed
// parent: done
```

A descriptor marked **close-on-exec** is closed automatically when `exec` runs. Node opens files that way, which is why the example must pass `fd` on purpose. In C, open with `O_CLOEXEC`, or a child may keep a log file, pipe or listening socket open for longer than you expect. The environment is inherited too, so a secret put there travels to every child, and the same user (and root) can read it in `/proc/<pid>/environ`.

#### exec: Same Process, New Program

`exec` does not create a process. It replaces the program inside the one that calls it. If it succeeds it never returns, because the code that called it is gone. If the next line runs, `exec` failed.

1. **Survives:** PID and parent PID, open descriptors without close-on-exec, cwd, umask, environment (whatever the caller passes on), user identity (unless the new file is set-user-ID, see [topic 31](#31-credentials-and-limits)), limits, `nice` value, blocked and pending signals.
2. **Replaced or lost:** all memory (code, heap, stack, mappings), all other threads, handlers for caught signals (reset to default; ignored signals stay ignored), exit hooks registered by the old program.

> **Diagram:** `t05-exec-keeps` — exec Keeps the Process and Replaces the Program. PID 4200 runs `bash`, then `node`.

The same PID before and after is easy to see:

```bash
bash -c '
  before=$$
  export BEFORE=$before
  exec bash -c "[ \$\$ = \$BEFORE ] && echo same PID after exec"
  echo "never printed"
'
# same PID after exec
echo "status $?"   # status 0
```

The C library offers several spellings (`execl`, `execv`, `execvp`, `execve` and others). `l` takes the arguments as a list, `v` as an array, `p` searches `PATH`, and `e` takes an environment.

When `exec` fails, the error name points at the cause:

1. `ENOENT`: the file does not exist, **or** the interpreter named in its first line does not. A script saved with Windows line endings asks for `bash` followed by a carriage return, which does not exist.
2. `EACCES`: no execute permission.
3. `ENOEXEC`: the format is unknown, for example a script with no `#!` first line.
4. `E2BIG`: the arguments plus environment are too large.

#### exit and Exit Codes

A process ends by calling `exit` (returning from `main` does the same) or by being killed by a signal. `exit` first runs the program's cleanup hooks and writes out buffered output; `_exit` skips both. Either way the kernel closes the open descriptors and frees the memory.

Only the **low 8 bits** of the number reach the parent, so `exit(261)` arrives as 5. The meanings below are conventions, mostly the shell's:

1. `0`: success. Everything else is some kind of failure.
2. `1`: general failure. Node uses it for an uncaught exception.
3. `126`: the shell found the file but could not execute it.
4. `127`: the shell did not find the command.
5. `128 + n`: the command died from signal number `n`. So 130 is SIGINT (Ctrl-C), 137 is SIGKILL, 139 is SIGSEGV (a bad memory access) and 143 is SIGTERM.

> **Diagram:** `t05-status-path` — Two Ways to Die, One Number in the Shell. A normal exit carries a code; a signal death carries a signal number.

```bash
true;  echo "$?"                                        # 0
false; echo "$?"                                        # 1
/etc/hostname 2>/dev/null; echo "$?"                    # 126
no-such-renderer 2>/dev/null; echo "$?"                 # 127
bash -c 'exit 261'; echo "$?"                           # 5
{ bash -c 'kill -KILL $$'; } 2>/dev/null; echo "$?"     # 137
```

The number 137 is the shell's wording. The kernel records "killed by signal 9", not "exit code 137", and a program can also call `exit(137)` itself. A parent that uses `waitpid` can tell the two apart.

#### wait, Zombies and Orphans

`wait` and `waitpid` block until a child ends, then report which child and how. With the `WNOHANG` option `waitpid` returns at once if no child has ended. With no children left it fails with `ECHILD`. The kernel also sends the parent the signal `SIGCHLD` when a child ends.

1. A **zombie** is a child that has ended but has not been waited for. Its memory and open files are already freed. The kernel keeps only a small record: PID, exit status and resource usage. `ps` shows state `Z` and `<defunct>`.
2. You cannot kill a zombie, not even with `kill -9`, because it is already dead. The **parent** must wait, or must exit.
3. The cost is the PID. The test machine allows PIDs below 32768 (a normally booted Ubuntu 24.04 raises this to 4,194,304). A parent that leaks zombies long enough makes new processes impossible.
4. An **orphan** is a child whose parent ended first. It keeps running. It is **not** killed. The kernel gives it a new parent: PID 1 (the first process), or a nearer ancestor that has asked to adopt orphans, called a **subreaper** ([topic 29](#29-process-creation-in-depth)). The new parent waits for it when it ends.

> **Diagram:** `t05-zombie-orphan` — Zombie and Orphan Are Opposite Cases. The order in which parent and child end decides which one you get.

Node collects its own children from the event loop (the loop that runs your callbacks, [topic 41](#41-event-loops-and-thread-pools)). Block the loop and you can watch a zombie:

```javascript
const fs = require("node:fs");
const { spawn } = require("node:child_process");

// The one letter after the ")" in /proc/<pid>/stat is the process state.
const state = (pid) => {
    try { return fs.readFileSync(`/proc/${pid}/stat`, "utf8").split(") ")[1][0]; }
    catch (e) { return "gone"; }
};
const block = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

const child = spawn("true");
block(300);                       // the loop cannot run, so nobody calls waitpid
console.log(state(child.pid));    // Z
child.on("exit", (code) => {      // Node has waited for the child by now
    console.log(code, state(child.pid));   // 0 gone
});
```

A parent that never wants the status can set `SIGCHLD` to "ignore" explicitly; its children then vanish without becoming zombies. Linux 7.1 also added a flag for this at creation time, which the 6.18 machine does not have ([topic 29](#29-process-creation-in-depth)).

#### How a Shell Runs One Command

When Asha types `grep F7 bookings.log > f7.txt`, `bash` does this:

1. Splits the line into words and expands variables and wildcards.
2. Looks up the first word: a shell function, then a **built-in** (run inside the shell, no `fork`), then a search of the directories in `PATH`. `bash` remembers where it found each program.
3. Calls `fork`.
4. In the child: opens `f7.txt` and makes it descriptor 1.
5. In the child: calls `execve` on `grep`. The new program writes to descriptor 1 and never knows it is a file.
6. In the parent: waits, then stores the status in `$?`. With `&` at the end it does not wait.

> **Diagram:** `t05-shell-steps` — The Gap Between fork and exec Is Where Redirection Happens. Only the child changes its descriptor 1.

This is why the two calls are separate. Between them the child is still running the shell's code, so it can rearrange files, identity or limits for the new program only. [Pipes](#20-pipes-and-redirection) use the same gap. Terminals and job control are [topic 30](#30-sessions-and-job-control).

To watch it for real, run `strace -f -e trace=clone,execve,wait4 bash -c 'ls; true'` (`strace` prints system calls). Under the name `fork`, the C library issues the `clone` system call.

#### Node.js child_process

Node has no `fork()` or `wait()` of the UNIX kind. The `node:child_process` module does `fork`, `execve` and the waiting for you.

1. `spawn(file, args)`: runs the program with no shell. Output arrives as **streams**, chunk by chunk, with no size cap. Use it by default.
2. `execFile(file, args, callback)`: no shell, collects the whole output and hands it over at the end. The cap `maxBuffer` is 1 MiB; a child that writes more is killed.
3. `exec(commandString, callback)`: runs `/bin/sh -c "commandString"`. You get pipes and wildcards, and you also get **shell injection** if any part of the string came from a user.
4. `fork(modulePath)`: starts a **new** `node` running that file, with a message channel (`send` and `'message'`). It is **not** UNIX `fork`: no memory is copied from your program.
5. `spawnSync`, `execFileSync`, `execSync`: the same, but the whole Node process waits. Fine in a script, wrong inside a server.

> **Diagram:** `t05-node-map` — Four Node Functions, One Kernel Mechanism. Each one ends in `fork` and `execve`.

```javascript
const { execFileSync, execSync, spawn } = require("node:child_process");
const seat = "F7; echo INJECTED";   // pretend a customer typed this

// An argument array: the whole string is one argument, no shell reads it.
process.stdout.write(execFileSync("echo", ["seat", seat]));  // seat F7; echo INJECTED
// A command string: /bin/sh reads ";" and runs a second command.
process.stdout.write(execSync(`echo seat ${seat}`));
// seat F7
// INJECTED

const child = spawn("sh", ["-c", "exit 3"]);
child.on("exit", (code, signal) => console.log(code, signal));  // 3 null
```

Two events matter. `'exit'` fires when the process has ended. `'close'` fires later, when its output streams are also closed, so read collected output there. A program that cannot be started raises `'error'` (for example `ENOENT`); if nothing listens for it, your server crashes.

On Linux, `spawn` really forks on the thread that calls it, so a large server pauses while the page tables are copied. In one measurement on the test machine the pause was about 1.5 ms at 43 MiB of memory and 16 ms at 1 GiB.

> **Tip**
>
> **Other systems.** Windows has no `fork`. One call, `CreateProcess`, starts a new process running a named program. It takes the command line as a single string, and the child receives handles (Windows's descriptors) only when they are marked inheritable and the caller asks for inheritance. Exit codes are 32-bit, and 259 means "still running", so never exit with it. There are no zombies in the UNIX sense: the process object stays while somebody holds a handle to it. POSIX also offers `posix_spawn`, one call that does the work of `fork` plus `exec`; details are in [topic 29](#29-process-creation-in-depth). macOS has both.

#### When to Use It & How to Approach Problems with It

You need these calls, or need to reason about them, when:

1. **A server must run another program** (a renderer, a converter, a backup tool).
2. **A script reports success although something failed.**
3. **`ps` shows `<defunct>` entries**, or new processes fail with `Resource temporarily unavailable`.
4. **A port or file stays busy** after the program that opened it has gone: a child may still hold the descriptor.

The recipe for any of them:

1. **Draw the family.** Run `ps -o pid,ppid,stat,cmd` and note who is whose parent.
2. **Name the step that failed:** `fork` (limits, memory), `exec` (path, permission, format), the program itself (exit code), or `wait` (nobody collected).
3. **Read the status correctly:** code or signal, never only one of them.
4. **List what was inherited:** descriptors (`ls -l /proc/<pid>/fd`), environment, cwd.
5. **Fix at the parent.** Most child problems are a parent that does not check, wait or close.

For work that repeats every few milliseconds, do not start a process each time. A ticket costs 40 ms of CPU, so `ticketd` stays running and takes jobs from a queue. For parallel work that shares memory, use [threads](#6-threads).

- **Strength — Flexible.** Code between `fork` and `exec` can set up anything for the child with ordinary system calls.
- **Strength — Isolated.** A crash in the child cannot corrupt the parent's memory.
- **Weakness — Cost grows with the parent.** `fork` copies page tables; big programs use `posix_spawn` instead.
- **Weakness — Easy to misuse with threads.** Only the calling thread exists in the child.
- **Best Practice — Argument arrays.** Pass `execFile` or `spawn` a list, never a built-up command string.
- **Anti-Pattern — Fire and forget.** Starting a child and ignoring both errors and status hides failures.

> **Interview**
>
> Expect: "what happens when you type `ls`?", "why are `fork` and `exec` separate?", "how many processes after three `fork()` calls in a row?" (8 in total), and "what is the difference between a zombie and an orphan?". A good answer names who waits for whom.

### Questions

1. Where does the redirection happen?

Asha's shell (PID 3900) has the terminal as descriptor 1. She types:

```text
node report.js > report.txt
asha@lantern-01:~$           <- the next prompt must appear on the terminal
```

The report must go into `report.txt`, and the shell's own prompt must still reach the terminal. In which process, and at which moment, is the file opened and made descriptor 1?

#### 1. Redirect in the Shell Itself **Shell loses its terminal**

The tempting design: the shell opens the file, makes it its own descriptor 1, then forks. The child inherits the file, which is what you wanted. So does everything the shell prints afterwards. Picture one set of descriptors per process, and ask whose set you are changing.

`exec` with only a redirection does exactly this to a shell:

```bash
bash -c '
  exec > report.txt        # changes the descriptor of this shell
  echo "report for F7"
  echo "next prompt"       # also goes into the file
'
echo "file holds $(wc -l < report.txt) lines"   # file holds 2 lines
```

To repair it, the shell would have to save the old descriptor and restore it. Built-in commands, which run without `fork`, need exactly that.

#### 2. Redirect in the Child, Then exec **Correct, parent untouched**

Fork first. The child is a copy still running shell code, with its own descriptor table. It opens the file as descriptor 1 and then calls `execve`. The open descriptor survives `exec`, and the parent's table never changed. In bash, parentheses make such a child:

```bash
(
  exec > report.txt          # only this child is redirected
  exec echo "report for F7"  # exec keeps descriptor 1
)
echo "next prompt"                  # next prompt
echo "file holds: $(cat report.txt)"   # file holds: report for F7
```

- **Tip:** `>` is handled by the shell, not by the program. That is why `sudo echo x > /etc/f` fails: your own shell opens the file, before `sudo` starts.

> **Interactive animation:** `t05-q-redirect`

2. Zombies pile up after ticket printing

Dev's small launcher runs for weeks. For each printed ticket it forks a child that sends the job to the printer. It never waits. Tickets are printed about once a second. `ps` now shows thousands of lines like this:

```text
  PID  PPID STAT CMD
 9001  6000 Z    [print] <defunct>
 9002  6000 Z    [print] <defunct>
```

What are these entries, how long until the machine cannot start processes (PIDs below 32768, as on the test machine), and how do you fix it?

One zombie per second against about 32,000 free PIDs gives roughly 32,000 seconds, so **about 9 hours**. Find them with `ps -eo pid,ppid,stat,cmd | awk '$3 ~ /^Z/'` and look at the PPID column: it names the program that is not waiting.

#### 1. kill -9 the Zombies **Does nothing**

A zombie has no code left to run, so there is nothing to kill. The trick `sleep 0.1 & exec sleep 10` below builds one: the parent turns into `sleep`, which never waits.

```bash
bash -c 'sleep 0.1 & exec sleep 10' &
parent=$!
sleep 0.5
child=$(pgrep -P "$parent")
ps -o stat= -p "$child"            # Z
kill -9 "$child"
sleep 0.2
ps -o stat= -p "$child"            # Z
kill "$parent"; wait "$parent" 2>/dev/null || true
```

- **Watch out:** `kill` reports success here, which misleads people.

#### 2. End the Parent **Clears once**

When the parent exits, its zombies are handed to PID 1 or a subreaper, which waits for them, though not always at once (on the test machine it takes a few seconds). Good in an emergency. The bug is still there, and the entries will return after the restart.

```bash
bash -c 'sleep 0.1 & exec sleep 10' &
parent=$!
sleep 0.5
child=$(pgrep -P "$parent")
kill "$parent"; wait "$parent" 2>/dev/null
# give the new parent a few seconds to do its wait
for i in $(seq 80); do [ -e "/proc/$child" ] || break; sleep 0.1; done
[ -e "/proc/$child" ] || echo "zombie collected"   # zombie collected
```

#### 3. Reap in a Loop **Fixes the cause**

The parent collects every finished child without stopping its own work. Call `waitpid(-1, …, WNOHANG)` in a loop: several children can end while only one `SIGCHLD` is delivered, so one call per signal is not enough.

```c
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    for (int i = 0; i < 3; i++)
        if (fork() == 0) _exit(0);          // three print jobs that end at once
    siginfo_t info;
    for (int left = 3, status; left > 0; ) {
        waitid(P_ALL, 0, &info, WEXITED | WNOWAIT);   // sleep until one has ended
        while (waitpid(-1, &status, WNOHANG) > 0)     // collect all that have ended
            left--;
    }
    puts("all collected");                                   // all collected
    printf("children left: %d\n", waitpid(-1, NULL, 0) != -1);  // children left: 0
    return 0;
}
```

- **Tip:** in Node you get this for free for your own children. It does not cover processes your children start.

> **Interactive animation:** `t05-q-zombies`

3. A killed ticket render is reported as a success

`boxoffice` runs a renderer for Mira's ticket. The machine runs short of memory and the kernel kills the renderer with SIGKILL. The log still says the ticket was made. The code is:

```text
const r = spawnSync("render-ticket", ["B-000417"]);
if (!r.status) log("ticket ok");
```

Why, and what should the check be?

#### 1. Test Only the Exit Code **Signals read as success**

A process killed by a signal has **no** exit code. Node reports `status` as `null` and puts the signal name in `signal`. `!null` is `true`, so the test passes. The same happens for a program that could not be started at all.

```javascript
const { spawnSync } = require("node:child_process");
const r = spawnSync("bash", ["-c", "kill -KILL $$"]);   // stands in for the renderer
console.log(r.status, r.signal);        // null SIGKILL
if (!r.status) console.log("ticket ok");  // ticket ok
```

#### 2. Check Error, Signal, Then Code **Correct in all cases**

Ask three questions in order: did it start, was it killed, what did it return. Success is exactly `status === 0`.

```javascript
const { spawnSync } = require("node:child_process");

function outcome(cmd, args) {
    const r = spawnSync(cmd, args);
    if (r.error) return `not started: ${r.error.code}`;
    if (r.signal) return `killed by ${r.signal}`;
    return r.status === 0 ? "ticket ok" : `failed with code ${r.status}`;
}

console.log(outcome("bash", ["-c", "exit 0"]));         // ticket ok
console.log(outcome("bash", ["-c", "exit 261"]));       // failed with code 5
console.log(outcome("bash", ["-c", "kill -KILL $$"]));  // killed by SIGKILL
console.log(outcome("no-such-renderer", []));           // not started: ENOENT
```

- **Watch out:** if a shell sits in between, the signal can reach you as an exit code of 137 instead. Treat every non-zero value as failure.

---

<a id="6-threads"></a>

## 6. Threads

### Theory

- **On Linux** `1 thread = 1 kernel task` <!-- ok -->
- **Memory inside a process** `shared` <!-- great -->
- **Default stack** `8 MiB reserved` <!-- ok -->
- **Fresh Node.js 22 process** `7 threads` <!-- ok -->

A **thread** is one path of execution through a program: the instruction it is running now, its registers and its stack of unfinished function calls. A [process](#4-processes) is the container around it: the memory, the open files and the identity. Every process starts with one thread, the **main thread**, and can create more.

Threads exist for two reasons:

1. **To overlap waiting.** One thread waits for the disk while another answers a customer.
2. **To use more than one core.** On lantern-01, four threads can run at the same instant on cpu0–cpu3.

The one rule that explains everything else: **threads of one process share one address space and one set of open files; only the state of execution is private.** An **address space** is the set of memory addresses a process can use, and what is stored at them.

> **Key idea**
>
> Sharing is free and automatic. Protection between threads does not exist. A pointer that one thread has, every thread of that process can follow.

> **Diagram:** `t06-share-own` — One Process, Shared Memory, Private Execution State. Code, heap, globals and file descriptors are shared; each thread has its own registers, stack and thread id.

> **Analogy** 🍳
>
> **Picture it — cooks in one kitchen**
>
> A process is a kitchen with its fridge, shelves and order book. Each thread is a cook with their own hands and their own notes on the current dish. Any cook can take any ingredient, which is fast, and can also spoil a colleague's sauce. A second process is a second kitchen: safer, but to pass an egg across you have to go through a hatch.
>
> Keep two columns in your head: **one copy for everybody** and **one copy per thread**.

> **Interactive animation:** `t06-life`

#### What Threads Share and What Each Owns

Shared by all threads of a process (one copy):

1. **Memory:** program code, global variables, the **heap** (memory handed out while the program runs) and mapped files.
2. **Open files:** the table of **file descriptors** (the small numbers that stand for open files and sockets). If one thread closes descriptor 7, it is closed for all.
3. **Identity:** process ID (PID), parent, user and group IDs, current directory.
4. **Signal handlers:** what happens when a [signal](#21-signals) arrives is set once for the whole process.

Private to each thread:

1. **Registers**, including the instruction pointer (where it is) and the stack pointer.
2. **Stack:** the local variables of its unfinished calls.
3. **Thread ID (TID)**, unique across the whole system. The main thread's TID equals the PID.
4. **A few settings:** signal mask, the `errno` variable (the error code of the last failed call) and, on Linux, the [nice value](#8-linux-scheduling) and CPU affinity (which cores it may use).

"Private stack" is a convention, not a wall. All stacks live in the same address space, so a pointer to a local variable works in another thread for as long as that call has not returned.

The C program below starts two threads. Both change one global and one shared file, while each gets its own local variable and TID.

```c
#define _GNU_SOURCE
#include <fcntl.h>
#include <pthread.h>
#include <stdio.h>
#include <unistd.h>

int sold = 0, fd;                       // shared: globals and descriptors
pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;

void *clerk(void *arg) {
    int mine = 0;                       // private: lives on this thread's stack
    mine++;
    pthread_mutex_lock(&m);             // one thread at a time changes shared data
    sold++;
    write(fd, "X", 1);                  // one shared file offset: no overwrite
    pthread_mutex_unlock(&m);
    printf("local=%d same PID=%d own TID=%d\n", mine, getpid() == *(int *)arg, gettid() != getpid());
    return NULL;
}

int main(void) {
    int pid = getpid();
    pthread_t a, b;
    fd = open("seats", O_CREAT | O_RDWR | O_TRUNC, 0600);
    pthread_create(&a, NULL, clerk, &pid);
    pthread_create(&b, NULL, clerk, &pid);
    pthread_join(a, NULL);              // wait for both threads to finish
    pthread_join(b, NULL);
    printf("sold=%d file bytes=%ld\n", sold, (long)lseek(fd, 0, SEEK_END));
}
// local=1 same PID=1 own TID=1
// local=1 same PID=1 own TID=1
// sold=2 file bytes=2
```

The `lock` and `unlock` lines matter. Without them the two `sold++` could overlap and lose an update: see [race conditions and locks](#9-race-conditions-and-locks).

#### A Process or a Thread

1. **Memory.** A new process gets its own address space; `fork()` shares pages only until somebody writes to them ([topic 5](#5-fork-exec-wait)). A new thread gets a new stack inside the existing space.
2. **Talking to each other.** Processes need a pipe, a socket or shared memory set up on purpose. Threads read and write the same variables, and must coordinate.
3. **A crash.** A crashing process leaves other processes running. A crashing thread takes its whole process with it.
4. **Creation cost.** On the course's test machine (a virtual machine, rough figures) creating and joining a thread took 130–210 µs, and fork, exit and wait of a tiny program took 450–680 µs: about 3 times more. The gap grows with the parent's memory size, because `fork()` must copy the page tables.
5. **Switching.** A **context switch** saves one thread's registers and loads another's. Between two threads of one process the address space stays the same, so there is no page table to change.
6. **Security.** Separate processes can run as separate users with separate rights. Threads of one process trust each other completely.

> **Diagram:** `t06-cost` — A Thread Adds a Stack; fork() Adds a Whole Process. `pthread_create` → new stack and registers; `fork()` → new address space and descriptor table.

So `boxoffice`, `ticketd` and `nightly` are three processes: a bug in the ticket renderer cannot overwrite the seat map in the web server's memory.

#### Kernel Threads on Linux: One Thread, One Task

The Linux **scheduler** (the part of the kernel that picks what runs on each core) deals in **tasks**. Every thread is one task with its own entry in the kernel. This is called the **1:1 model**: one program thread, one kernel thread. Other models are covered in [threading models](#33-threading-models).

1. `pthread_create` uses the `clone3` system call with flags that say what to share: `CLONE_VM` (memory), `CLONE_FILES` (descriptor table), `CLONE_THREAD` (same PID) and more. `fork()` creates a task too, but shares none of these.
2. What `getpid()` returns is the ID of the **thread group**: all the threads of one process.
3. Each thread appears under `/proc/<pid>/task/<tid>/`.
4. `ps -eLf` lists one line per thread. `LWP` is the TID ("lightweight process") and `NLWP` is the number of threads in the process. `top -H` shows CPU use per thread.
5. One thread can block in a system call while the kernel runs the others.

> **Diagram:** `t06-one-to-one` — Linux Schedules Threads, Not Processes. PID 4100 with three threads → three tasks → cpu0, cpu1, a wait queue.

```bash
# A Node.js program that only waits, then a look at its threads
node -e 'setTimeout(() => {}, 1500)' &
pid=$!
sleep 0.5
echo "threads: $(ls /proc/$pid/task | wc -l)"                  # threads: 7
ps -L -o pid=,tid= -p $pid | awk '$1==$2{n++} END{print "main threads:", n}'  # main threads: 1
ps -L -o pid= -p $pid | sort -u | wc -l | awk '{print "distinct PIDs:", $1}'  # distinct PIDs: 1
wait
```

#### Stacks: 8 MiB Reserved, Not Used

Each new thread needs a stack, and the size is fixed when the thread is created.

1. **Default size** on Linux with glibc (the standard C library): the soft **stack limit** of the process (`ulimit -s`), commonly 8 MiB. If the limit is `unlimited`, it is 2 MB on most architectures.
2. **Reserved is not used.** The kernel sets aside addresses, not RAM. A page of physical memory is attached only when the thread first touches it.
3. **Guard page.** Below the stack sits one 4 KiB page that may not be accessed. Running off the end (usually endless recursion) hits it and raises `SIGSEGV`. A single very large local array can jump past a small guard.
4. **Creation can fail.** `pthread_create` returns `EAGAIN` when a limit is reached: the per-user process limit (`ulimit -u`, which counts threads), the system limits `threads-max` and `pid_max`, or a container's limit.

> **Diagram:** `t06-stack` — A Thread Stack Reserves 8 MiB and Uses Only What It Touches. Guard page, 8 MiB reservation, a few resident pages at the top.

```c
#define _GNU_SOURCE
#include <pthread.h>
#include <stdio.h>

int main(void) {
    pthread_attr_t attr;
    size_t stack, guard;
    pthread_getattr_default_np(&attr);        // what a new thread would get
    pthread_attr_getstacksize(&attr, &stack);
    pthread_attr_getguardsize(&attr, &guard);
    printf("stack=%zu MiB guard=%zu bytes\n", stack >> 20, guard);
    pthread_attr_destroy(&attr);
}
// stack=8 MiB guard=4096 bytes
```

> **Tip**
>
> A program with thousands of threads shows a huge `VSZ` (virtual size) in `ps`. Look at `RSS` (memory really held in RAM) before you worry.

#### Concurrency, Parallelism and Two Kinds of Work

1. **Concurrency** means several tasks are in progress during the same period. One core is enough: it switches between them.
2. **Parallelism** means several tasks run at the same instant. That needs several cores.
3. **CPU-bound** work spends its time computing: rendering a ticket (40 ms of CPU each). More threads help only up to the number of cores. In a measured run on 4 cores with a fixed total amount of work, 1 thread took 1.23 s, 4 took about 0.64 s, and 8 or 16 were no faster.
4. **I/O-bound** work spends its time waiting for a disk or network. A waiting thread uses no CPU, so far more tasks than cores can be in progress.

> **Diagram:** `t06-conc-par` — Concurrency Takes Turns; Parallelism Runs at the Same Time. Two 40 ms tickets: 80 ms on one core, 40 ms on two cores.

The difference between the two kinds of work shows up in **CPU time**, the time a process really spent on a core:

```javascript
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const spin = (ms) => { const end = performance.now() + ms; while (performance.now() < end); };

for (const [name, job] of [["waiting", sleep], ["computing", spin]]) {
    const before = process.cpuUsage();
    job(200);                                   // 200 ms of wall-clock time
    const used = process.cpuUsage(before);      // microseconds of CPU
    const ms = (used.user + used.system) / 1000;
    console.log(name, "used a lot of CPU:", ms > 60);
}
// waiting used a lot of CPU: false
// computing used a lot of CPU: true
```

#### Threads in Node.js

Your JavaScript in a Node.js program runs on **one** thread, which runs an **event loop**: take the next ready event, run its callback to the end, repeat. The process still has several threads.

1. A fresh Node.js 22.24 process on the test machine has 7: the main thread and 6 helpers for the V8 JavaScript engine and the debugger signal.
2. The first file read through the thread pool adds 4 **libuv pool** threads (libuv is the C library under Node's I/O). See [event loops and thread pools](#41-event-loops-and-thread-pools).
3. A `Worker` from `node:worker_threads` adds one thread with its own V8 instance, heap and event loop. It has the same PID.
4. Ordinary variables are **not** shared between workers. You send messages (copied), or share raw memory with a `SharedArrayBuffer`.
5. Node's documentation recommends workers for CPU-heavy JavaScript. They do not help much with I/O, which Node already does without blocking.

> **Diagram:** `t06-node-threads` — boxoffice Has Many Threads but One That Runs Its JavaScript. Main thread, V8 helpers, 4 libuv threads, optional workers.

```javascript
const { Worker } = require("node:worker_threads");
const fs = require("node:fs");
const threads = () => fs.readdirSync("/proc/self/task").length;

console.log("at start:", threads());        // at start: 7
let shared = 1;                             // an ordinary variable
const cell = new Int32Array(new SharedArrayBuffer(4));

const worker = new Worker(`
    const { workerData, parentPort } = require("node:worker_threads");
    let shared = 2;                         // the worker's own variable
    Atomics.store(workerData, 0, 7);        // visible to the main thread
    parentPort.postMessage(process.pid);
    parentPort.once("message", () => parentPort.close());`, { eval: true, workerData: cell });

worker.once("message", (pid) => {
    console.log("same PID:", pid === process.pid);      // same PID: true
    console.log("with one worker:", threads());         // with one worker: 8
    console.log("variable:", shared, "shared cell:", Atomics.load(cell, 0));
    // variable: 1 shared cell: 7
    worker.postMessage("done");
});
```

The thread counts belong to this Node version and machine. Treat them as an observation, not a promise.

#### When One Thread Goes Wrong

1. **Shared data without coordination** gives [race conditions](#9-race-conditions-and-locks): results that change from run to run. Locks that wait on each other give [deadlock](#11-deadlock).
2. **A fatal signal ends every thread.** A bad memory access in one thread kills the whole process.
3. **`exit()` or returning from `main` ends every thread**, even ones in the middle of a write.
4. **`fork()` in a threaded program copies only the calling thread.** A lock held by another thread stays locked in the child for ever. Call `exec` soon ([topic 29](#29-process-creation-in-depth)).
5. **Security:** code running in any thread can read passwords and keys held by any other. To isolate untrusted work, use a separate process with fewer rights.
6. **Debugging:** `ps -L -o pid,tid,stat,wchan:20,comm -p PID` shows each thread's state and what it waits for in the kernel. `gdb -p PID -batch -ex 'thread apply all bt'` prints every thread's call stack.

A JavaScript exception in a worker is contained: it arrives as an `error` event and the main thread carries on. A native crash (in C code) in any thread is not contained.

```javascript
const { Worker } = require("node:worker_threads");

const worker = new Worker(`throw new Error("bad QR code")`, { eval: true });
worker.on("error", (err) => console.log("worker failed:", err.message));
worker.on("exit", (code) => console.log("exit code", code, "- main thread still alive"));
// worker failed: bad QR code
// exit code 1 - main thread still alive
```

> **Warning**
>
> A real outage: on 25 November 2020, Amazon Kinesis front-end servers each kept one operating-system thread per other server in the fleet. A capacity addition pushed **all** of them past the operating system's thread limit, and the service was degraded for most of the day. A thread count that grows with the size of your system will hit a limit.

#### Other Systems and Recent Changes

1. **glibc 2.34** moved the thread library into the main C library, so new programs no longer need to link `-lpthread`.
2. **glibc 2.42** installs stack guard pages in a lighter way. Ubuntu 24.04 ships glibc 2.39, which does not.
3. **Windows** reserves a 1 MB stack per thread by default. It also has fibers, which the program switches by hand.
4. **macOS** gives the main thread 8 MB and other threads 512 KB by default, so deep recursion that works on the main thread can crash in another.

#### When to Use It & How to Approach Problems with It

Recognise the problem shape first:

1. **Long computations block quick requests.** Move the computation to another thread or process.
2. **Many connections that mostly wait.** Use an event loop: one thread can watch thousands of sockets.
3. **Work that must survive a crash, or must not be trusted.** Use a separate process.
4. **A large data structure that several cores must work on.** Use threads and shared memory, and plan the locking first.

The recipe:

1. Measure: is the program computing or waiting? Compare CPU time with elapsed time.
2. If it waits, make the waiting overlap (event loop, asynchronous calls) before adding threads.
3. If it computes, use about as many threads as free cores. Ask `os.availableParallelism()`.
4. Keep the pool fixed and put a limit on its queue. Never one thread per request or per peer without a ceiling.
5. Decide which data is shared and which lock protects it, or share nothing and send messages.

> **Diagram:** `t06-choose` — Choose by What the Work Does. Needs isolation → process; computes → worker threads; waits → event loop.

- **Strength — Cheap sharing.** No copying and no pipes: all threads see the same data.
- **Strength — Real parallelism.** The kernel can put each thread on its own core.
- **Weakness — No isolation.** One crash or one stray pointer affects all.
- **Weakness — Hard to get right.** Races depend on timing and may pass every test.

> **Interview**
>
> "What is the difference between a process and a thread?" Give the two lists (shared, private), then one consequence of each: sharing makes communication cheap and makes locking necessary. A strong answer adds that on Linux both are tasks created by `clone`, differing in what they share, and that "Node is single-threaded" is true of your JavaScript and not of the process.

### Questions

1. Why does the seat map freeze while a ticket renders?

A developer put ticket rendering inside `boxoffice` "to keep things simple". A ticket costs 40 ms of CPU and a seat-map request 2 ms. During the premiere rush, seat maps sometimes take over 40 ms although the server is otherwise idle. The test below starts a 5 ms timer (standing for a waiting seat-map request) and then renders one ticket.

#### 1. Render Where the Request Arrives **Blocks everything**

Picture one cook. While the cook renders the ticket, nobody takes the next order. The timer is due after 5 ms, but its callback can only run when the current function returns.

```javascript
const render = () => { const end = performance.now() + 40; while (performance.now() < end); };

let answered = false;
setTimeout(() => { answered = true; }, 5);   // a waiting seat-map request
render();
console.log("seat map answered during rendering:", answered);
// seat map answered during rendering: false
```

- **Watch out:** at 40 ms each, this one thread renders at most 25 tickets per second and does nothing else meanwhile.

#### 2. Make the Function `async` **Still blocks**

This is the tempting wrong answer. `async` and `await` choose **when** a piece of code runs, not **which thread** runs it. The 40 ms loop still occupies the only JavaScript thread.

```javascript
const render = () => { const end = performance.now() + 40; while (performance.now() < end); };
const renderAsync = async () => { await null; render(); };   // same thread, a moment later

let answered = false;
setTimeout(() => { answered = true; }, 5);
renderAsync().then(() => console.log("seat map answered during rendering:", answered));
// seat map answered during rendering: false
```

- **Tip:** `async` helps when the work is waiting that the system can do for you, such as a socket read. It does not help arithmetic.

#### 3. Render in a Worker Thread **Loop stays free**

Picture a second cook. The main thread hands over the job and goes back to taking orders. With a free core, both make progress at the same instant.

```javascript
const { Worker } = require("node:worker_threads");

let answered = false;
setTimeout(() => { answered = true; }, 5);
const worker = new Worker(`
    const end = performance.now() + 40; while (performance.now() < end);   // render
    require("node:worker_threads").parentPort.postMessage("pdf ready");`, { eval: true });
worker.once("message", () => console.log("seat map answered during rendering:", answered));
// seat map answered during rendering: true
```

- **Watch out:** starting a worker costs time and memory. Start a few once and reuse them. Keeping `ticketd` as a separate process is also right: a rendering crash then cannot stop bookings.

> **Interactive animation:** `t06-q-render`

2. Will 2,000 threads fit in 16 GB?

Asha asks whether `boxoffice` could be rewritten to use one thread per connection. The premiere brings 2,000 open connections. Each thread reserves an 8 MiB stack and a 4 KiB guard page. lantern-01 has 16 GB of RAM. How much memory is reserved, and how much is really used?

#### 1. Multiply by 8 MiB and Call It RAM **Wrong conclusion**

The sum is right: 2,000 × (8 MiB + 4 KiB) = 16,392,000 KiB, about 15.63 GiB. The conclusion "that is all our RAM, so it cannot start" is wrong, because this is reserved address space. Physical pages arrive only when a thread touches them.

#### 2. Separate Reserved from Resident **Measure both numbers**

Read `VmSize` (reserved) and `VmRSS` (resident, really in RAM) from `/proc/self/status`, create 200 sleeping threads, and read them again. A **barrier** keeps them alive until the reading is done.

```c
#include <pthread.h>
#include <stdio.h>
#include <string.h>
#define N 200

pthread_barrier_t all_up, done;

static long kb(const char *key) {           // one "Vm...: n kB" line
    FILE *f = fopen("/proc/self/status", "r");
    char line[128]; long v = -1;
    while (fgets(line, sizeof line, f))
        if (!strncmp(line, key, strlen(key))) sscanf(line + strlen(key), ": %ld", &v);
    fclose(f);
    return v;
}
static void *idle(void *a) { pthread_barrier_wait(&all_up); pthread_barrier_wait(&done); return a; }

int main(void) {
    pthread_t t[N];
    pthread_barrier_init(&all_up, NULL, N + 1);
    pthread_barrier_init(&done, NULL, N + 1);
    long size = kb("VmSize"), rss = kb("VmRSS");
    for (int i = 0; i < N; i++) pthread_create(&t[i], NULL, idle, NULL);
    pthread_barrier_wait(&all_up);
    printf("reserved at least N x 8 MiB: %d\n", kb("VmSize") - size >= N * 8192L);
    printf("resident grew by less than 20 MiB: %d\n", kb("VmRSS") - rss < 20480);
    pthread_barrier_wait(&done);
    for (int i = 0; i < N; i++) pthread_join(t[i], NULL);
}
// reserved at least N x 8 MiB: 1
// resident grew by less than 20 MiB: 1
```

A separate measured run with 1,000 idle threads went from 1,564 kB to 9,988 kB resident: about 8.4 kB of user memory per thread. So 2,000 idle threads need roughly 17 MB of user memory, plus the kernel's own stack and task record for each, not 16 GB.

- **Watch out:** busy threads touch more of their stacks, and the count still runs into `ulimit -u`, `threads-max` and container limits. For 2,000 mostly waiting connections an event loop is the simpler design.

3. `ticketd` uses one core out of four

On the premiere evening Dev sees `ticketd` at 100% CPU while three cores sit idle and the ticket queue (8 slots) is always full. `top -H -p 4200` shows one thread at nearly 100% and the others near zero. A ticket costs 40 ms of CPU.

```text
ps -L -o tid,pcpu,comm -p 4200   -> one thread busy, the rest idle   (story figures)
tickets per second on one core   = 1000 ms / 40 ms = 25
the 120 seats of Screen 1        = 120 x 40 ms = 4.8 s on one thread
```

#### 1. Raise `UV_THREADPOOL_SIZE` **Changes nothing**

The reasoning "more threads, more cores" forgets which threads run what. The libuv pool runs particular built-in operations (file access, some cryptography and compression). It never runs your JavaScript functions, so the rendering loop stays on the main thread. The extra threads sit idle.

#### 2. A Fixed Pool of Worker Threads **Uses all four**

The diagnosis is CPU-bound JavaScript on one thread. The fix is several workers that each take the next job when they finish one. Start one per core, or one fewer to leave room for `boxoffice`.

```javascript
// Goal: 8 ticket jobs, 4 workers, each worker takes the next job when it is free.
const { Worker } = require("node:worker_threads");
const code = `const { parentPort, threadId } = require("node:worker_threads");
    parentPort.on("message", (job) => {
        const end = performance.now() + 40; while (performance.now() < end);
        parentPort.postMessage({ job, threadId });
    });`;

const jobs = [1, 2, 3, 4, 5, 6, 7, 8];          // the full queue
const used = new Set();
let done = 0;
for (let i = 0; i < 4; i++) {
    const worker = new Worker(code, { eval: true });
    const next = () => (jobs.length ? worker.postMessage(jobs.shift()) : worker.terminate());
    worker.on("message", (m) => {
        used.add(m.threadId);
        if (++done === 8) console.log("tickets:", done, "workers used:", used.size);
        next();
    });
    next();
}
// tickets: 8 workers used: 4
// Cost: 4 extra V8 instances in memory. Ideal time for 8 jobs: 80 ms instead of 320 ms.
```

- **Tip:** with 4 workers on 4 free cores the ideal is 100 tickets per second and 1.2 s for 120 seats. Real figures are lower, because `boxoffice` needs CPU too.

> **Interactive animation:** `t06-q-pool`

---

<a id="9-race-conditions-and-locks"></a>

## 9. Race Conditions and Locks

### Theory

- **`count++`** `3 steps: load, add, store` <!-- ok -->
- **Mutex** `1 holder at a time` <!-- great -->
- **A race you did not see** `still a bug` <!-- bad -->

A **race condition** is a bug where the result depends on the timing of two or more things that run at once. The timing decides which step happens first. Sometimes the answer is right. Sometimes it is wrong. The code is the same both times.

A race needs three things:

1. **Shared data.** A variable, a byte in a file, a row in a database. On lantern-01 it is the byte for seat `F7` in `/var/lib/lantern/seats/screen1.map`.
2. **At least one writer.** Two readers cannot disturb each other.
3. **Interleaving.** The steps of one actor can fall between the steps of another. An actor can be a [thread](#6-threads), a [process](#4-processes), or two requests inside one program.

The cure is to make the group of steps behave as **one step** that nobody else can cut into. The invariant is short: **while one actor is between reading shared data and writing the result back, no other actor may change that data.**

> **Key idea**
>
> Shared data plus interleaving gives a race. Remove one of the two: do not share, or do not let the steps interleave.

> **Analogy** 🖊️
>
> **Picture it — one pen for the seat chart**
>
> The seat chart hangs on the wall and there is exactly one pen on a string. You may look and mark a seat only while you hold the pen. If someone else has it, you wait. Looking first and fetching the pen afterwards is useless: the seat may be taken in between.
>
> In your head, track three things: who holds the pen, who is waiting, and what each person **remembers** from their last look.

> **Interactive animation:** `t09-mutex-play`

#### The Lost Update, Step by Step

A thread cannot add to a number in memory in one step of your program. `count++` is three steps:

1. **Load:** copy the value from shared memory into a private register.
2. **Add:** add 1 to the private copy.
3. **Store:** write the private copy back to shared memory.

The scheduler may pause a thread after any of them ([topic 7](#7-cpu-scheduling)). On a machine with several cores, two threads also run at the same instant. Say the bookings counter holds 41, and two threads each add 1:

```text
time  thread A            thread B            counter
 1    load   -> 41                              41
 2                        load   -> 41          41
 3    add    -> 42                              41
 4                        add    -> 42          41
 5    store 42                                  42
 6                        store 42              42    <- should be 43
```

Both additions ran. One of them vanished. This is a **lost update**.

> **Diagram:** `t09-lost-update` — Two Loads of 41 Lose One Booking. A loads 41, B loads 41, both store 42, expected 43.

The program below really does it. Four worker threads add 1 to the same number a million times each. A `SharedArrayBuffer` is a block of memory that all of them can see. The "start gate" makes the four loops begin together, so that they overlap.

```javascript
const { Worker, isMainThread, workerData } = require('node:worker_threads');
const N = 1_000_000, THREADS = 4;

if (isMainThread) {
  const run = (atomic) => new Promise((done) => {
    const view = new Int32Array(new SharedArrayBuffer(8)); // [counter, start gate]
    let online = 0, exited = 0;
    for (let i = 0; i < THREADS; i++) {
      const w = new Worker(__filename, { workerData: { view, atomic } });
      w.on('online', () => {
        if (++online === THREADS) { Atomics.store(view, 1, 1); Atomics.notify(view, 1); }
      });
      w.on('exit', () => { if (++exited === THREADS) done(view[0]); });
    }
  });
  (async () => {
    console.log('plain ++ lost updates:', await run(false) < N * THREADS); // plain ++ lost updates: true
    console.log('Atomics.add total:', await run(true));                    // Atomics.add total: 4000000
  })();
} else {
  const { view, atomic } = workerData;
  Atomics.wait(view, 1, 0); // sleep until the gate opens
  if (atomic) for (let i = 0; i < N; i++) Atomics.add(view, 0, 1); // one indivisible step
  else for (let i = 0; i < N; i++) view[0]++;                      // load, add, store
}
```

The lost total is different on every run, so the program prints only whether anything was lost. On the course's test machine the plain loop ended between about 1.8 and 3.4 million instead of 4 million. It still lost updates when all threads were pinned to one CPU: being paused between load and store is enough.

Small tests hide the bug. With 1,000 additions per thread, four runs out of five on that machine gave the right total, because such short loops hardly overlap.

> **Warning**
>
> "It passed 1,000 times" does not show there is no race. A race depends on timing, and a test machine, a debugger or an added log line changes the timing.

#### Critical Sections and the Three Requirements

A **critical section** is a stretch of code that touches shared data and must not run in two actors at once. For the counter it is load, add, store. For the seat it is "read `F7`, see that it is free, write `X`".

Two words you will meet:

1. **Atomic** means indivisible: others see the data before the operation or after it, never halfway.
2. **Mutual exclusion** means at most one actor is inside the critical section at any moment.

A correct solution must give three guarantees:

1. **Mutual exclusion.** Never two inside at once. This is the safety rule.
2. **Progress.** If nobody is inside and somebody wants in, one of them gets in. Actors that are busy elsewhere cannot block the choice, and the choice cannot be put off for ever.
3. **Bounded waiting.** Once you ask to enter, others can go ahead of you only a limited number of times. Without this, one unlucky thread can wait for ever. That is **starvation**.

> **Diagram:** `t09-critical-section` — A Critical Section Lets One Thread In at a Time. A holds the lock and runs the section; B arrives, waits, then runs the same section.

The everyday lock gives the first two. It does not automatically give the third: POSIX leaves the choice of the next owner to the scheduling policy and makes no first-come, first-served promise.

Two "solutions" that fail these rules are worth knowing:

1. **A plain flag.** `if (!busy) { busy = true; ... }` is itself a check followed by an act. Two threads can both see `busy` as false.
2. **Strict turns.** "A, then B, then A" excludes correctly, but A cannot enter twice in a row even when B wants nothing. That breaks progress.

Real locks need help from the processor. [Topic 34](#34-building-locks) builds them.

#### The Mutex

A **mutex** (from "mutual exclusion") is a lock with two operations and one owner:

1. `lock()`: if the mutex is free, take it and go on. If another thread holds it, wait.
2. `unlock()`: release it. If somebody is waiting, wake one of them.
3. **Ownership:** only the thread that locked it may unlock it.

A waiting thread normally **sleeps**. The kernel takes it off the CPU and runs something else, so waiting costs almost no CPU time. On Linux, locking a free mutex needs no system call at all. The kernel is involved only when a thread has to sleep or be woken ([topic 34](#34-building-locks) shows how).

> **Diagram:** `t09-mutex-states` — A Mutex Is Free or Held, and Waiters Sleep. lock() on a free mutex takes it; lock() on a held one sleeps; unlock() wakes one sleeper.

The usual mistakes, with what the default POSIX-style mutex on Linux does:

1. **Locking it twice in one thread.** With glibc's default type, the thread waits for itself for ever.
2. **Unlocking a mutex you do not hold.** The result is undefined. An "error-checking" mutex returns an error instead.
3. **Leaving early.** A `return` or an exception between lock and unlock leaves it locked. In JavaScript put `unlock` in `finally`.

JavaScript has no built-in mutex in Node.js 22, but one can be made from `Atomics` in a few lines. The C tab does the same job with the standard pthread mutex.

```javascript
const { Worker, isMainThread, workerData } = require('node:worker_threads');
const LOCK = 0, COUNT = 1, N = 100_000, THREADS = 4; // lock word: 0 free, 1 held

function lock(a) { // if the word is 0, make it 1; if not, sleep while it is 1
  while (Atomics.compareExchange(a, LOCK, 0, 1) !== 0) Atomics.wait(a, LOCK, 1);
}
function unlock(a) { Atomics.store(a, LOCK, 0); Atomics.notify(a, LOCK, 1); }

if (isMainThread) {
  const a = new Int32Array(new SharedArrayBuffer(8));
  let exited = 0;
  for (let i = 0; i < THREADS; i++)
    new Worker(__filename, { workerData: a }).on('exit', () => {
      if (++exited === THREADS) console.log(a[COUNT]); // 400000
    });
} else {
  const a = workerData;
  for (let i = 0; i < N; i++) {
    lock(a);
    try { a[COUNT] = a[COUNT] + 1; } // plain read and write, safe under the lock
    finally { unlock(a); }
  }
}
```

```c
#include <pthread.h>
#include <stdio.h>

static pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;
static int count = 0;

static void *adder(void *unused) {
    for (int i = 0; i < 100000; i++) {
        pthread_mutex_lock(&m);    // sleeps if another thread holds m
        count++;                   // the critical section
        pthread_mutex_unlock(&m);
    }
    return NULL;
}

int main(void) {
    pthread_t t[4];
    for (int i = 0; i < 4; i++) pthread_create(&t[i], NULL, adder, NULL);
    for (int i = 0; i < 4; i++) pthread_join(t[i], NULL);
    printf("%d\n", count);         // 400000
    return 0;
}
```

On Windows the same-process choices are critical sections and slim reader/writer (SRW) locks, and macOS offers `os_unfair_lock` beside the pthread mutex. Microsoft documents that SRW locks are not first-in, first-out either.

#### One Lock per Piece of Data

A mutex protects nothing by itself. It works only because **every** piece of code that touches the data agrees to take **the same** lock first. One forgotten path brings the race back.

So write the pairing down next to the data: "`seatLock` for Screen 1 guards the Screen 1 seat map". Lantern Cinema has one `seatLock` per screen and a separate `paymentLock`.

How much data one lock covers is its **granularity**:

1. **Coarse:** one lock for all three screens. Easy to get right. But Mira booking Screen 1 makes a booking for Screen 3 wait for no reason.
2. **Fine:** one lock per screen. Unrelated bookings run side by side.
3. **Very fine:** one lock per seat, 120 for Screen 1 alone. More locks mean more memory, more code, and more ways to take two of them in the wrong order ([deadlock](#11-deadlock)).

> **Diagram:** `t09-lock-scope` — One Lock per Screen Lets Unrelated Bookings Run Together. One global lock queues all three; three locks let them run at once.

**Holding time** matters as much as the number of locks. While a thread holds a lock, everyone else who needs it is in a queue. A booking costs 5 ms of CPU plus an `fsync` (a forced write to disk) of about 2 ms. If `seatLock` covers all 7 ms, one screen can take at most 1000 / 7, about 142 bookings per second, however many cores the server has. So do slow work (rendering, network calls) **outside** the lock, and keep inside only what must be consistent.

Do not cut it too far. "Lock, check the seat, unlock, take the payment, lock, mark the seat, unlock" has no unprotected access, yet two customers can still buy `F7`. The check and the mark must be in one critical section. A program can guard every single access and still have a race condition. A common answer is to mark the seat as **held** inside the lock, take the payment outside, then confirm or release it in a second short critical section.

> **Tip**
>
> Start with one coarse lock. Split it only after measuring that threads really queue on it.

#### Atomic Operations for Small Cases

When the whole critical section is **one update of one number**, you may not need a lock. The processor has instructions that do a read, a change and a write as one indivisible step. In JavaScript they are the `Atomics` functions on shared memory:

1. `Atomics.add(view, i, 1)` adds and returns the old value.
2. `Atomics.exchange(view, i, v)` stores `v` and returns the old value.
3. `Atomics.compareExchange(view, i, expected, v)` stores `v` only if the value is still `expected`. It returns what it found.

The third one turns "check, then act" into one step, as long as the thing checked is that same number:

```javascript
const seats = new Int32Array(new SharedArrayBuffer(4)); // one seat: 0 free, else the buyer's number
const claim = (buyer) => Atomics.compareExchange(seats, 0, 0, buyer) === 0;

console.log('Mira (1) gets F7:', claim(1)); // Mira (1) gets F7: true
console.log('Dev  (2) gets F7:', claim(2)); // Dev  (2) gets F7: false
console.log('owner:', Atomics.load(seats, 0)); // owner: 1
```

Atomic operations have a hard limit. Two atomic steps in a row are **not** atomic together. `if (Atomics.load(v, 0) > 0) Atomics.sub(v, 0, 1)` still races, because another thread can act between the two. When the rule covers two values ("mark the seat **and** raise the sold count"), use a mutex.

> **Diagram:** `t09-fix-choice` — Choose the Fix by the Shape of the Update. Not shared: nothing; one number: an atomic; several steps: a mutex.

The deeper story, including how processors reorder memory accesses, is in [topic 35](#35-memory-ordering-and-lock-free).

#### Races Without Threads

Threads are only the most famous case.

**Inside one Node.js program.** `boxoffice` has one event-loop thread, so no two lines of its JavaScript run at the same instant. But every `await` is a point where another request can run. "Read the seat, `await`, write the seat" is a check-then-act race. The first question below plays it through.

**Between processes.** Two programs can share a file. **Check-then-act** means: ask whether something is true, then act as if it still were. "If the file does not exist, create it" has a gap between the two system calls. Here two shells both pass the check:

```bash
dir=$(mktemp -d); cd "$dir"
book() {                       # check, pause, then act
  if [ ! -e F7 ]; then
    sleep 0.3                  # widens the gap so the race shows every time
    echo "$1" > F7
    echo "$1: F7 is yours"
  fi
}
book Mira & book Dev & wait
# Dev: F7 is yours
# Mira: F7 is yours

rm F7
claim() {                      # set -C: ">" creates the file or fails, in one step
  if (set -C; echo "$1" > F7) 2>/dev/null; then echo "winner"; else echo "refused"; fi
}
claim Mira & claim Dev & wait
# winner
# refused
cd /; rm -r "$dir"
```

The fix is to ask the kernel to check and act in **one** system call. `open()` with `O_CREAT|O_EXCL` means "create this file, or fail if it exists"; in Node it is the `'wx'` flag. For longer critical sections between processes there is `flock`, a lock that the kernel releases by itself when the file is closed or the process dies. Its rules and traps are in [topic 61](#61-file-locking-and-notification).

> **Diagram:** `t09-check-then-act` — One Call Closes the Gap Between Check and Act. Check then create lets both win; create-or-fail lets one win.

Races can also be security holes. A program that checks a file and then opens it by name can be handed a different file in between. This is called **TOCTOU** (time of check to time of use). Act on the thing you opened, not on a name you looked at earlier. The Linux bug "Dirty COW" (CVE-2016-5195, fixed in 2016) was a race inside the kernel's memory code that let a local user gain root.

#### Finding and Debugging Races

Races rarely crash at the spot where they happen. You see the damage later: a total that does not add up, two bookings for one seat, a record that is half old and half new.

1. **Look for the pattern.** Find every place that reads shared data and later writes it. Ask: what can run in between?
2. **Make the gap wider** in a test: add a short sleep between check and act. A real race then fails almost every time.
3. **Load it.** Run many threads or requests at once, start them together, and check an invariant, such as "bookings for Screen 1 equals `X` bytes in its map".
4. **Use a detector** for C and C++: build with `gcc -g -fsanitize=thread`. ThreadSanitizer prints both conflicting accesses with their stacks. It only sees code that actually ran.
5. **Expect the opposite failure** after adding locks: a program that stops, with near-zero CPU, because threads wait for each other. See [deadlock](#11-deadlock).

C and JavaScript use a second term, **data race**: two threads access the same memory at once, at least one writes, and nothing synchronises them. In C that is undefined behaviour. A race condition is wider: the seat example through two `await`s is a race condition with no data race at all.

Famous failures with a race among their causes include the Therac-25 radiation machine (1985–1987, massive overdoses) and the 2003 North American blackout, where a race in alarm software left operators without alarms for over an hour. [Topic 40](#40-concurrency-bugs) collects the bug patterns.

> **Interview**
>
> Expect "is `count++` atomic?" (no: load, add, store), "name the three requirements of a critical section", and "what is the difference between a race condition and a data race?". A strong answer to "how would you fix this double booking?" names the invariant first, then the lock or single atomic step that protects it, then what that costs.

- **Best Practice — Name the guard.** Write down which lock protects which data, and take it on every path.
- **Best Practice — Short sections.** Keep slow input and output outside the lock when correctness allows.
- **Anti-Pattern — Check, then lock.** A value read before `lock()` may be stale. Read it again inside.
- **Anti-Pattern — Sleep to fix it.** A delay only changes how often the race happens.

#### When to Use It & How to Approach Problems with It

Think of a race when you see one of these shapes:

1. **Read, change, write back:** counters, balances, stock, "next ticket number".
2. **Check, then act:** "if the seat is free, book it", "if the file is missing, create it", "if the cache is empty, fill it".
3. **Several fields that must agree:** a seat map and a sold count, a list and its length.
4. **A symptom that comes and goes** with load, core count or logging.

Then work through this recipe:

1. **List the shared data.** For each item: who reads it, who writes it?
2. **State the invariant** in one sentence: "one seat, at most one booking".
3. **Mark the critical section:** from the first read you rely on to the last write that restores the invariant.
4. **Choose the smallest tool that covers all of it:** do not share the data; else one atomic operation; else a mutex; between processes, one kernel call or a file lock; in a database, a transaction or a unique constraint.
5. **Check the cost:** how long is it held, and who queues behind it?

Waiting for something to **become true** (a job in the queue, a free slot) needs more than a mutex: see [semaphores and condition variables](#10-semaphores-and-condition-variables). Data that is read very often and changed rarely has better tools in [topic 36](#36-rwlocks-seqlocks-rcu).

### Questions

1. Two customers, one seat, one thread

On Friday at 18:00 Mira and Dev both press "Book" for `F7`. `boxoffice` runs its JavaScript on one thread. Its handler is:

```text
seat = await readSeat("F7")        // "." = free, "X" = sold
if (seat !== ".") -> "sold out"
await writeSeat("F7", "X")
-> "booked F7"
```

Both customers are told "booked F7". Why, with only one thread? Fix it.

#### 1. Trust the Single Thread **Sells F7 twice**

The tempting idea: "one thread, so no race". Picture the handler cut at every `await`. Each piece runs without interruption, but another request runs between the pieces.

The stand-in `tick()` below plays the part of the disk access.

```javascript
let seat = '.';
const tick = () => new Promise((done) => setImmediate(done)); // stands for a disk access

async function book(name) {
  const seen = seat;                    // check
  await tick();                         // another request runs here
  if (seen !== '.') return `${name}: sold out`;
  seat = 'X';                           // act, on old information
  await tick();
  return `${name}: booked F7`;
}

Promise.all([book('Mira'), book('Dev')]).then((r) => console.log(r.join(' | ')));
// Mira: booked F7 | Dev: booked F7
```

- **Watch out:** moving the `if` closer to the read does not help while an `await` sits between the check and the write.

#### 2. A Lock per Screen **One winner**

Recognise the shape: check, wait, act. The whole stretch is one critical section, so put it behind `seatLock`. An async mutex is a queue of promises: each caller starts only when the one before it has finished.

```javascript
// Goal: at most one booking per seat, inside one Node.js process.
// Steps: queue on the screen's lock, then check and mark with nobody in between.
// Edge case: a failing booking must not jam the queue.
function createLock() {
  let tail = Promise.resolve();         // resolves when the last holder is done
  return (critical) => {
    const result = tail.then(critical);
    tail = result.catch(() => {});      // keep the queue alive after an error
    return result;
  };
}

let seat = '.';
const tick = () => new Promise((done) => setImmediate(done));
const seatLock = createLock();          // one per screen

const book = (name) => seatLock(async () => {
  const seen = seat;
  await tick();
  if (seen !== '.') return `${name}: sold out`;
  seat = 'X';
  await tick();
  return `${name}: booked F7`;
});

Promise.all([book('Mira'), book('Dev')]).then((r) => console.log(r.join(' | ')));
// Mira: booked F7 | Dev: sold out
// Cost: bookings for one screen now happen one after another.
```

- **Tip:** this lock lives in one process. If a second `boxoffice` process is started, each has its own lock and the race returns. The guard must live where the data lives: a file lock or a database constraint.

> **Interactive animation:** `t09-q-seat`

2. What can the counter be?

A shared counter starts at 0. Two threads each run `count++` **three times**, with no lock. Each `count++` is a load followed by a store of "loaded value + 1". Which final values are possible?

#### 1. Lose at Most One per Round **Says 3, wrongly**

The quick guess: "each round can lose one update at most, so three rounds leave at least 3". Picture the two threads running in step.

In every round both load the same value and both store that value plus 1. The counter goes 1, 2, 3. So "lockstep" gives 3, and it looks like the worst case. It is not, because a thread can sit on a stale copy for much longer than one round. The honest way is to try every order.

#### 2. Try Every Interleaving **2 to 6**

Each thread is a list of four steps. An **interleaving** is one way of merging the two lists while each keeps its own order. A short recursive function can visit all of them.

```javascript
// Goal: every final value of two threads doing count++ n times each.
// State: the counter, and per thread its next step and its private register.
function finals(n) {
  const seen = new Set();
  const step = (count, pc, reg) => {
    if (pc[0] === 2 * n && pc[1] === 2 * n) return seen.add(count);
    for (const t of [0, 1]) {
      if (pc[t] === 2 * n) continue;              // this thread has finished
      const next = [...pc], regs = [...reg];
      next[t]++;
      if (pc[t] % 2 === 0) { regs[t] = count; step(count, next, regs); } // load
      else step(reg[t] + 1, next, regs);                                // store
    }
  };
  step(0, [0, 0], [0, 0]);
  return [...seen].sort((a, b) => a - b);
}

for (const n of [1, 2, 3]) console.log(`${n}: ${finals(n).join(' ')}`);
// 1: 1 2
// 2: 2 3 4
// 3: 2 3 4 5 6
// Cost: the number of interleavings grows very fast, so this works only for tiny cases.
```

The surprise is that the minimum stays 2 as `n` grows. One stale store can wipe out many increments made by the other thread. The order for `n = 3` is: A loads 0; B does two increments (counter 2); A stores 1; B loads 1; A does its other two increments (counter 3); B stores 2.

- **Tip:** with a mutex around `count++` only one result is left: 6.

> **Interactive animation:** `t09-q-counter`

3. The nightly job ran twice

One morning the daily report contains every line twice. Someone had added a second cron entry, so two copies of `nightly` now start at 02:00 at the same moment. The script has a guard against that:

```text
[ -e nightly.busy ] && exit 0       # already running?
touch nightly.busy
... 6 minutes of work, appending to the report ...
rm nightly.busy
```

How do you confirm the cause, and what is the fix?

#### 1. Check a Marker File **Two can pass**

Confirm first. Look for two start lines at 02:00 in the job's log, and list every cron entry that names `nightly`. While it runs, `ps -eo pid,lstart,cmd` shows two copies with the same start time.

The cause is the gap between `-e` and `touch`: two copies that arrive together both see no marker, so both run. The marker has a second weakness. A `nightly` that is killed leaves `nightly.busy` behind, and every later run skips until a person deletes it. A marker file is not tied to the life of the process.

```bash
dir=$(mktemp -d); cd "$dir"
job() {
  if [ -e busy ]; then echo "skipped"; return; fi
  sleep 0.3                         # the gap, made wide
  touch busy; echo "ran"; rm -f busy
}
job & job & wait
# ran
# ran
cd /; rm -r "$dir"
```

- **Watch out:** `set -C` closes the gap but keeps the second problem: after a crash the file stays.

#### 2. Hold a Kernel Lock **One runs**

Recognise the need: "only one copy of this program, even after a crash". `flock` asks the kernel for a lock on an open file. The check and the take are one step. The kernel drops the lock when the file is closed, so a killed job cannot leave it behind.

```bash
dir=$(mktemp -d); cd "$dir"
job() {
  exec 9> nightly.lock              # fd 9 stays open while this copy runs
  flock -n 9 || { echo "skipped"; return; }
  sleep 0.3                         # the work
  echo "ran"
}
job & job & wait                    # each "&" is its own process
# skipped
# ran
cd /; rm -r "$dir"
```

The lock file itself stays on disk and that is fine: the lock is on the open file, not the file's existence. For a single command, `flock -n nightly.lock ./nightly` does the same.

- **Watch out:** `flock` is **advisory**: it only stops programs that also ask for the lock. A copy started without it runs anyway, so put the lock inside the script.

---

<a id="10-semaphores-and-condition-variables"></a>

## 10. Semaphores and Condition Variables

### Theory

- **Condition wait** `while, not if` <!-- ok -->
- **Signal with no waiter** `forgotten` <!-- bad -->
- **Semaphore post with no waiter** `remembered` <!-- great -->
- **Queue boxoffice → ticketd** `8 jobs` <!-- good -->

A lock answers one question: who may touch this data now? It does not answer a second one: what if the data is not ready yet? On lantern-01, `boxoffice` puts a ticket job in a queue for each paid booking, and `ticketd` takes jobs out and renders them. The queue holds 8 jobs. When it is empty, `ticketd` has nothing to do. When it is full, `boxoffice` has nowhere to put the next job.

A **condition variable** and a **semaphore** are two tools that let a thread sleep until another thread changes something. The invariant that makes them work is this: **checking the state and going to sleep must happen as one step**. If another thread can slip in between, its wake-up can be lost.

A **thread** is one path of execution inside a program; threads of one program share memory ([topic 6](#6-threads)). A **mutex** is a lock with one owner at a time ([topic 9](#9-race-conditions-and-locks)). This topic builds on both.

#### Waiting Without Spinning

1. **Spinning** (also called polling or busy waiting) means checking again and again: `while (queueIsEmpty()) {}`. It burns a whole CPU core while nothing happens.
2. **Sleeping between checks** burns less CPU, but every job now waits for the end of the nap. A nap of 100 ms adds up to 100 ms to a ticket that needs 40 ms of CPU.
3. **Blocking** means the thread asks to be put to sleep and woken when something changes. The scheduler does not give it CPU time while it sleeps ([topic 7](#7-cpu-scheduling)).

> **Diagram:** `t10-spin-sleep` — A Sleeping Waiter Leaves the CPU Free. Same empty queue: spinning keeps a core busy, blocking uses none until the job arrives.

In JavaScript the blocking call is `Atomics.wait(array, index, expected, timeout)`. The array lives in a `SharedArrayBuffer`, a block of memory that several threads can see. The call sleeps only if the slot still holds `expected`. Another thread wakes it with `Atomics.notify`.

```javascript
const { Worker, isMainThread, workerData, parentPort } = require('node:worker_threads');
// slot 0 = number of jobs waiting

if (isMainThread) {
  const jobs = new Int32Array(new SharedArrayBuffer(4));
  const w = new Worker(__filename, { workerData: jobs });
  w.on('message', (line) => console.log(line));
  w.on('online', () => setTimeout(() => {
    Atomics.store(jobs, 0, 1);      // change the state first
    Atomics.notify(jobs, 0, 1);     // then wake one sleeper
  }, 100));
} else {
  const jobs = workerData;
  let wakeups = 0;
  while (Atomics.load(jobs, 0) === 0) {
    Atomics.wait(jobs, 0, 0, 2000); // sleep only while the slot is still 0
    wakeups++;
  }
  parentPort.postMessage('jobs: ' + Atomics.load(jobs, 0));   // jobs: 1
  parentPort.postMessage('looked again fewer than 3 times: ' + (wakeups < 3)); // looked again fewer than 3 times: true
}
```

`boxoffice` must never call `Atomics.wait` on its main thread. Node allows it, but the event loop stops: no requests, no timers. On the main thread use `Atomics.waitAsync`, which gives back a promise ([topic 41](#41-event-loops-and-thread-pools)).

#### Condition Variables

A condition variable is a waiting room attached to a mutex. It holds no data and no count. The data is your own, for example `count`, the number of jobs in the queue. The **predicate** is the true-or-false test you care about, such as `count > 0`.

1. **`wait(cond, mutex)`**: you must hold the mutex. The call releases it and puts you to sleep as one step. When you wake, it takes the mutex again before it returns.
2. **`signal(cond)`**: wakes at least one sleeper. You do not choose which.
3. **`broadcast(cond)`**: wakes all sleepers. They then take the mutex one at a time.
4. **Change the state, then signal, while holding the mutex.** POSIX allows signalling without the mutex, but holding it is the safe habit.

> **Diagram:** `t10-cond-wait` — wait() Gives the Lock Back While It Sleeps. `ticketd` locks, sees 0 jobs, waits; `boxoffice` can now lock, add job 417 and signal.

The release matters. If `ticketd` slept while still holding the mutex, `boxoffice` could never get in to add a job. Both would wait for ever.

In C these are `pthread_cond_wait`, `pthread_cond_signal` and `pthread_cond_broadcast`. JavaScript has no built-in mutex or condition variable, so you build them from `Atomics`. The trick in `wait` below is a **sequence number**: every signal adds 1 to it. A signal that arrives after the unlock but before the sleep changes the number, so `Atomics.wait` returns at once.

```javascript
const { Worker, isMainThread, workerData } = require('node:worker_threads');
const LOCK = 0, NOT_FULL = 1, NOT_EMPTY = 2, COUNT = 3, HEAD = 4, TAIL = 5, SUM = 6, SLOT = 7;
const SIZE = 8, JOBS = 5000;
const lock = (a) => { while (Atomics.compareExchange(a, LOCK, 0, 1)) Atomics.wait(a, LOCK, 1); };
const unlock = (a) => { Atomics.store(a, LOCK, 0); Atomics.notify(a, LOCK, 1); };
function wait(a, cond) {            // release the lock, sleep, take it again
  const seq = Atomics.load(a, cond);
  unlock(a);
  Atomics.wait(a, cond, seq);       // returns at once if a signal came in between
  lock(a);
}
const signal = (a, cond) => { Atomics.add(a, cond, 1); Atomics.notify(a, cond, 1); };

if (isMainThread) {
  const a = new Int32Array(new SharedArrayBuffer((SLOT + SIZE) * 4));
  let left = 2;
  for (const role of ['boxoffice', 'ticketd'])
    new Worker(__filename, { workerData: { a, role } })
      .on('exit', () => { if (--left === 0) console.log('sum', a[SUM], 'left', a[COUNT]); }); // sum 12502500 left 0
} else {
  const { a, role } = workerData;
  for (let i = 1; i <= JOBS; i++) {
    lock(a);
    if (role === 'boxoffice') {
      while (a[COUNT] === SIZE) wait(a, NOT_FULL);
      a[SLOT + a[TAIL]] = i; a[TAIL] = (a[TAIL] + 1) % SIZE; a[COUNT]++;
      signal(a, NOT_EMPTY);
    } else {
      while (a[COUNT] === 0) wait(a, NOT_EMPTY);
      a[SUM] += a[SLOT + a[HEAD]]; a[HEAD] = (a[HEAD] + 1) % SIZE; a[COUNT]--;
      signal(a, NOT_FULL);
    }
    unlock(a);
  }
}
```

#### Why the Check Sits in a while Loop

Waking up is only a hint that something changed. It is not a promise that your predicate is true. So the pattern is always `while (!predicate) wait(cond, mutex);`.

1. **Spurious wakeup.** POSIX allows `wait` to return although you were not the intended target, or when one signal releases more than one thread.
2. **Stolen wakeup.** You are woken, but another thread takes the mutex first and uses up the job. This behaviour is called **Mesa semantics**: signal only makes the sleeper ready to run, and the signaller carries on.
3. **Several predicates on one condition variable.** A signal meant for a full-queue waiter can wake an empty-queue waiter. Use one condition variable per predicate, or `broadcast`.

> **Diagram:** `t10-stolen` — Woken Is Not the Same as Ready. T1 is signalled, T2 takes job 417 first, T1 must find `count = 0` and sleep again.

The opposite failure is the **lost wakeup**. A condition variable has no memory: a signal with nobody waiting does nothing. If the waiter checks the predicate without the mutex, the signal can fall between its check and its sleep. Then it sleeps although the job is there.

> **Diagram:** `t10-lost-wakeup` — A Signal Before the Sleep Is Lost. Without the lock the signal falls in the gap; with the lock it cannot.

`Atomics.wait` closes the same gap with the expected value. The Linux **futex** (a system call that sleeps on a number in memory, [topic 34](#34-building-locks)) does the same.

```javascript
const cell = new Int32Array(new SharedArrayBuffer(4));

// A signal with nobody waiting wakes nobody, and is not remembered.
console.log(Atomics.notify(cell, 0, 1));      // 0   (number of threads woken)

// The state changed before we tried to sleep, so we do not sleep.
Atomics.store(cell, 0, 1);
console.log(Atomics.wait(cell, 0, 0, 1000));  // not-equal

// The state still matches and nobody signals: only the timeout ends it.
console.log(Atomics.wait(cell, 0, 1, 50));    // timed-out
```

#### Semaphores

A **semaphore** is a whole number that never goes below zero, with two operations.

1. **`wait`**, also called **P** or down: if the number is above 0, take 1 and go on. If it is 0, sleep until it rises.
2. **`post`**, also called **V**, signal or up: add 1 and wake a sleeper if there is one.
3. **Counting semaphore**: starts at N and lets up to N holders in. Think of 3 printers, or 8 free queue slots.
4. **Binary semaphore**: the number is only 0 or 1. Start at 1 to use it as a lock. Start at 0 to use it as a "done" flag: one thread waits, another posts.

> **Diagram:** `t10-permits` — A Semaphore Counts Permits. Start at 3: three render jobs pass, the fourth sleeps until one posts.

Dijkstra invented semaphores in 1962 or 1963. **V** comes from the Dutch *verhogen*, "increase". **P** is usually traced to a word he coined for "try to decrease".

The big difference from a condition variable is memory. A `post` made before anyone waits stays in the number, so the later `wait` passes straight through.

> **Analogy** 🎟️
>
> **Picture it — tokens in a bowl**
>
> A semaphore is a bowl of tokens at the box office. To go in you take a token; if the bowl is empty you stand and wait. Leaving, you drop one back. A condition variable is a bell instead: it rings only for people already in the room. Keep one number in your head (tokens) and one list (who is asleep).

POSIX offers **unnamed** semaphores (`sem_init`, in shared memory) and **named** ones (`sem_open("/name", …)`), which unrelated processes can open. A named one appears as `/dev/shm/sem.name` and stays until `sem_unlink` or a shutdown. More on sharing between processes is in [topic 70](#70-shared-memory-and-queues).

#### Mutex or Semaphore: Who May Release

A binary semaphore looks like a mutex, but it has no **owner**. Any thread may post it, including one that never waited.

1. **Error checking.** A mutex can refuse an unlock from the wrong thread. A semaphore accepts every post, so one extra post lets two threads into a "locked" section.
2. **Priority inheritance.** A lock that knows its owner can lend it the priority of a waiter. A semaphore cannot, so it can suffer priority inversion ([topic 39](#39-priority-inversion)).
3. **Hand-off.** Posting from another thread is exactly what you want to say "a job is ready". A pthread mutex must not be used that way.

> **Diagram:** `t10-owner` — A Mutex Has an Owner, a Semaphore Does Not. A second thread tries to release: the mutex refuses, the semaphore accepts.

```c
#include <errno.h>
#include <pthread.h>
#include <semaphore.h>
#include <stdio.h>
#include <string.h>

static pthread_mutex_t m;
static sem_t s;

static void *other(void *unused) {   // a thread that never took either one
    printf("mutex unlock: %s\n", strerror(pthread_mutex_unlock(&m)));
    printf("sem_post: %s\n", sem_post(&s) == 0 ? "accepted" : strerror(errno));
    return unused;
}

int main(void) {
    pthread_mutexattr_t at;
    pthread_mutexattr_init(&at);
    pthread_mutexattr_settype(&at, PTHREAD_MUTEX_ERRORCHECK);
    pthread_mutex_init(&m, &at);
    sem_init(&s, 0, 0);              // 0 = shared by threads only, value 0
    pthread_mutex_lock(&m);
    pthread_t t;
    pthread_create(&t, NULL, other, NULL);
    pthread_join(t, NULL);
    sem_wait(&s);                    // passes: the post was remembered
    printf("main passed sem_wait\n");
    return 0;
}
// mutex unlock: Operation not permitted
// sem_post: accepted
// main passed sem_wait
```

#### The Bounded Buffer: boxoffice and ticketd

This is the **producer–consumer** problem. A producer adds items, a consumer removes them, and the space has a fixed size. Three rules: never add to a full buffer, never take from an empty one, and only one thread changes the buffer at a time.

With semaphores you need three:

1. `empty` starts at 8 and counts free slots.
2. `full` starts at 0 and counts waiting jobs.
3. `mutex` starts at 1 and protects the slots.

The producer does `wait(empty)`, `wait(mutex)`, add, `post(mutex)`, `post(full)`. The consumer mirrors it with `full` and `empty` swapped. **Wait for room before taking the mutex.** In the other order, a producer can sleep on a full queue while holding the mutex, and the consumer that would make room cannot get in.

> **Diagram:** `t10-buffer` — Three Semaphores Guard the 8-Slot Queue. With 3 jobs waiting: `empty = 5`, `full = 3`, `mutex = 1`.

> **Interactive animation:** `t10-buffer-run`

```javascript
const { Worker, isMainThread, workerData } = require('node:worker_threads');
const EMPTY = 0, FULL = 1, MUTEX = 2, SUM = 3, PEAK = 4, HEAD = 5, TAIL = 6, SLOT = 7;
function P(a, i) {                       // wait: take one permit
  for (;;) {
    const n = Atomics.load(a, i);
    if (n > 0 && Atomics.compareExchange(a, i, n, n - 1) === n) return;
    if (n === 0) Atomics.wait(a, i, 0);
  }
}
const V = (a, i) => { Atomics.add(a, i, 1); Atomics.notify(a, i, 1); };   // post

if (isMainThread) {
  const a = new Int32Array(new SharedArrayBuffer((SLOT + 8) * 4));
  a[EMPTY] = 8; a[FULL] = 0; a[MUTEX] = 1;
  let left = 2;
  for (const role of ['boxoffice', 'ticketd'])
    new Worker(__filename, { workerData: { a, role } }).on('exit', () => {
      if (--left === 0) console.log('sum', a[SUM], 'never over 8:', a[PEAK] <= 8); // sum 2001000 never over 8: true
    });
} else {
  const { a, role } = workerData;
  for (let i = 1; i <= 2000; i++) {
    if (role === 'boxoffice') {
      P(a, EMPTY); P(a, MUTEX);          // room first, then the lock
      a[SLOT + a[TAIL]] = i; a[TAIL] = (a[TAIL] + 1) % 8;
      a[PEAK] = Math.max(a[PEAK], 8 - Atomics.load(a, EMPTY));
      V(a, MUTEX); V(a, FULL);
    } else {
      P(a, FULL); P(a, MUTEX);
      a[SUM] += a[SLOT + a[HEAD]]; a[HEAD] = (a[HEAD] + 1) % 8;
      V(a, MUTEX); V(a, EMPTY);
    }
  }
}
```

The bound is a feature. A full queue makes the producer slow down, which is called **back-pressure**. One `ticketd` thread renders 1000 ms / 40 ms = 25 tickets per second, so 8 queued jobs are 320 ms of work. An unbounded queue would hide the overload and keep growing in memory.

The real `boxoffice` and `ticketd` are two **processes**, and `Atomics.wait` works only between threads of one process. Between processes, the pipe or socket between them plays the bounded buffer: a writer blocks when it is full and a reader blocks when it is empty ([topic 20](#20-pipes-and-redirection)). The thread version above is the model to keep in mind.

#### Monitors

A **monitor**, described by Brinch Hansen and Hoare, is a package of data, the functions that use it, a lock that every function takes by itself, and condition variables. You cannot forget to lock, because the language or the class does it. In **Hoare** style, signal hands the monitor straight to the waiter, so an `if` would be enough. pthreads, Java and JavaScript use **Mesa** style, so use `while`. In JavaScript you can write a monitor as a class whose every method locks on entry and unlocks in a `finally` block.

#### Failures, Cost, Safety and Platforms

1. **A stuck program uses no CPU.** Every thread is in state `S` (sleeping) and nothing moves. Look at `/proc/PID/task/*/status`, take stacks with a debugger, or trace `futex` calls with `strace -f`. Then ask of each sleeper: who was supposed to wake it? See [topic 11](#11-deadlock).
2. **A permit can leak.** If a holder throws or is killed between `wait` and `post`, the permit is gone and nobody can tell who had it. Release in `finally`, and prefer timed waits (`sem_timedwait`) so a bug is reported instead of hanging.
3. **Broadcast can stampede.** Waking 100 threads for one job makes 99 of them run, find nothing and sleep again. This is the **thundering herd**. Use it when you cannot know which waiter can go on.
4. **Cost.** On Linux an uncontended mutex or semaphore operation stays in user space; the kernel is needed to sleep and to wake ([topic 34](#34-building-locks)). Each real sleep and wake costs a context switch.
5. **Safety.** Anyone who can open a named semaphore can post it or drain it. Set its permission mode as tightly as for a file.
6. **Versions.** glibc 2.41 fixed a bug where `pthread_cond_signal` could fail to wake a waiter. Ubuntu 24.04 ships glibc 2.39 with its own workaround patch. POSIX.1-2024 added `pthread_cond_clockwait` and `sem_clockwait`, which let you pick the clock for a timeout.
7. **Windows** has condition variables (with spurious and stolen wakeups too) and semaphore objects with a maximum count. **macOS** 14.4 added `os_sync_wait_on_address`, a futex-like call.

#### When to Use It & How to Approach Problems with It

Recognise the shape first.

1. **"Wait until X is true"** where X involves your own data (queue not empty, all workers ready): mutex + condition variable.
2. **"At most N at once"** (3 renderers, 10 database connections): counting semaphore.
3. **"Tell one thread that something happened"**, maybe before it asks: binary semaphore starting at 0.
4. **Producer and consumer at different speeds**: bounded queue. In plain Node code, a stream, a pipe or a ready-made queue usually does this for you.
5. **Only protect data, never wait for a condition**: a mutex is enough.

Then follow this recipe.

1. Write the predicate in words and in code: `count > 0`.
2. Name the mutex that protects every variable in the predicate.
3. Waiter: lock, `while (!predicate) wait`, act, unlock.
4. Changer: lock, change, signal (or broadcast), unlock.
5. Decide how it ends: a `closed` flag in the predicate and a broadcast, so sleepers can leave at shutdown.

- **Best Practice — One condition per predicate.** `notEmpty` and `notFull` wake only those who can act.
- **Best Practice — Bound every queue.** Overload then shows up as waiting, not as memory growth.
- **Anti-Pattern — Sleep as synchronisation.** `setTimeout` or `sleep 1` to "give the other side time" fails on a loaded machine.
- **Anti-Pattern — Semaphore as a lock by default.** Without an owner, mistakes go unnoticed.

> **Key idea**
>
> State lives in your variables, protected by a mutex. A wake-up only means "look again". Check and sleep must be one step.

> **Tip**
>
> When you are unsure between `signal` and `broadcast`, use `broadcast` with a `while` loop. It is slower but not wrong.

> **Warning**
>
> `if (!ready) wait()` passes every quiet test and fails under load. Write `while`.

> **Interview**
>
> Expect: why does `wait` take the mutex? Why `while`? What is the difference between a mutex and a binary semaphore? What happens if the producer takes the mutex before `wait(empty)`? The harder classics are in [topic 37](#37-classic-sync-problems).

### Questions

1. Why did a ticket worker read a job that was not there?

`ticketd` is changed to run two render threads, T1 and T2, on one queue. Both use `if (count === 0) wait(notEmpty)`. The queue is empty and both are about to start. `boxoffice` adds one job, `417`, and signals once. Under load the log shows a worker rendering job `undefined`. Explain the order of events and fix it.

#### 1. Check with if **Reads empty queue**

Picture three actors and one job. A woken thread does not run at once: it must first get the mutex back, and someone else can get there before it. The program below plays one unlucky order with generator functions, so it gives the same result every run. `yield` means "sleep here".

```javascript
// Goal: replay the bad interleaving without real threads.
// Steps: T1 sleeps; boxoffice adds job 417; T2 takes it; T1 wakes.
const queue = [];
const log = [];

function* worker(name) {
  if (queue.length === 0) yield 'wait';        // bug: tested once
  log.push(name + ' renders ' + queue.shift());
}

const t1 = worker('T1');
t1.next();                 // T1 finds the queue empty and sleeps
queue.push(417);           // boxoffice adds the job and signals T1
worker('T2').next();       // T2 runs first and takes the job
t1.next();                 // T1 wakes and does not look again

console.log(log.join('\n'));
// T2 renders 417
// T1 renders undefined
```

The tempting wrong fix is a second signal or a short sleep. Neither makes the woken thread look again.

#### 2. Check with while **Correct, rechecks**

See the wake-up as a knock on the door, not as the parcel. After every return from `wait`, test the predicate again while holding the mutex. If T2 was quicker, T1 goes back to sleep.

```javascript
// Same order of events; only "if" became "while".
const queue = [];
const log = [];

function* worker(name) {
  while (queue.length === 0) yield 'wait';     // look again after every wake
  log.push(name + ' renders ' + queue.shift());
}

const t1 = worker('T1');
t1.next();
queue.push(417);
worker('T2').next();
console.log('T1 finished:', t1.next().done);   // T1 finished: false
console.log(log.join('\n'));                   // T2 renders 417

queue.push(418);                               // the next booking
t1.next();
console.log(log[1]);                           // T1 renders 418
// Cost: one extra test per wake-up, which is almost nothing.
```

- **Watch out:** the same `while` is needed on the producer side, around `count === 8`.

> **Interactive animation:** `t10-q-stolen`

2. Three permits and five tickets

To keep one of the 4 cores free for `boxoffice`, `ticketd` guards rendering with a semaphore that starts at 3. Five jobs, J1 to J5, call `wait` at time 0, in that order. Each render takes 40 ms of CPU on its own core and then calls `post`. Assume waiters are woken in arrival order.

1. What is the value and who sleeps right after the five calls?
2. When does the last job finish?
3. What is the value at the end?

#### 1. Trace the Counter **80 ms in total**

Keep two things on paper: the number and the list of sleepers. The number never goes below 0, so sleepers are not shown as a negative value on Linux (`sem_getvalue` reports 0).

```text
time   event             value   inside       asleep
0      J1 wait           2       J1           -
0      J2 wait           1       J1 J2        -
0      J3 wait           0       J1 J2 J3     -
0      J4 wait           0       J1 J2 J3     J4
0      J5 wait           0       J1 J2 J3     J4 J5
40     J1 post           0       J2 J3 J4     J5
40     J2 post           0       J3 J4 J5     -
40     J3 post           1       J4 J5        -
80     J4 post           2       J5           -
80     J5 post           3       -            -
```

The answers: value 0 with J4 and J5 asleep; the last job ends at 80 ms; the value returns to 3. In this trace the woken job takes the permit at once, so the number reads 0. With a real semaphore, a new caller could slip in before the woken one.

```javascript
let permits = 3;
const asleep = [], running = [], done = [];
let now = 0;
const start = (job) => running.push({ job, end: now + 40 });

for (const job of ['J1', 'J2', 'J3', 'J4', 'J5']) {
  if (permits > 0) { permits--; start(job); } else asleep.push(job);
}
console.log(permits, asleep.join(' '));        // 0 J4 J5
while (running.length) {
  const r = running.shift();                   // earliest finisher
  now = r.end;
  done.push(r.job + '@' + now);
  if (asleep.length) start(asleep.shift()); else permits++;   // post
}
console.log(done.join(' '));                   // J1@40 J2@40 J3@40 J4@80 J5@80
console.log(permits);                          // 3
```

- **Watch out:** POSIX does not promise arrival order for ordinary threads. The total stays 80 ms here, but which job waits can differ.

> **Interactive animation:** `t10-q-permits`

3. ticketd sometimes sleeps through its first job

After some restarts, the ticket for the first booking appears only when a second booking arrives. CPU use of `ticketd` is 0% meanwhile. Its thread version waits like this:

```text
consumer: if flag == 0 -> sleep on "doorbell" (expected value 0)
producer: set flag = 1, ring doorbell (notify)
```

Find the cause, say how you would confirm it, and fix it.

#### 1. Look at the Sleeping Threads **Confirms a hang**

No CPU and no progress means everyone is asleep, not looping. So look at thread states before reading code. The script starts a program that waits for a ring that never comes, then asks the kernel what its threads are doing.

```bash
# A stand-in for the stuck ticketd: it sleeps (at most 3 s) on a bell nobody rings.
node -e 'const a = new Int32Array(new SharedArrayBuffer(4)); Atomics.wait(a, 0, 0, 3000)' &
pid=$!
sleep 1
ticks() { awk '{ sub(/.*\) /, ""); n += $12 + $13 } END { print n }' /proc/$pid/task/*/stat; }
before=$(ticks)
sleep 0.5
echo "states: $(awk '/^State/ { print $2 }' /proc/$pid/task/*/status | sort -u | tr '\n' ' ')"
echo "CPU used in 0.5 s is near zero: $(( $(ticks) - before < 3 ))"
kill $pid; wait $pid 2>/dev/null || true
# states: S
# CPU used in 0.5 s is near zero: 1
```

Next step on a real server: `strace -f -p PID -e trace=futex` shows threads parked in a `futex` wait. `Atomics.wait` appears as a futex call too.

#### 2. Fix the Gap Between Check and Sleep **No lost wakeup**

Draw the two threads on a time line and put the producer between "check" and "sleep". The ring finds nobody, and the doorbell's value never changed, so the consumer sleeps on. The fix is to make the value that `wait` compares change with every ring. The `gate` array below only forces that unlucky order.

```javascript
// Goal: force "ring between check and sleep", once broken and once fixed.
const { Worker, isMainThread, workerData, parentPort } = require('node:worker_threads');
const FLAG = 0, BELL = 1, GATE = 2;

if (isMainThread) {
  const run = (fixed) => new Promise((done) => {
    const a = new Int32Array(new SharedArrayBuffer(12));
    new Worker(__filename, { workerData: { a, fixed } }).on('message', done);
    Atomics.wait(a, GATE, 0, 2000);        // until the consumer has checked
    Atomics.store(a, FLAG, 1);
    if (fixed) Atomics.add(a, BELL, 1);    // the ring leaves a trace
    Atomics.notify(a, BELL, 1);
    Atomics.store(a, GATE, 2);
    Atomics.notify(a, GATE);
  });
  run(false).then((r) => { console.log('broken:', r); return run(true); })  // broken: timed-out
    .then((r) => console.log('fixed:', r));                                 // fixed: not-equal
} else {
  const { a, fixed } = workerData;
  const seen = Atomics.load(a, BELL);      // read BEFORE checking the flag
  const empty = Atomics.load(a, FLAG) === 0;
  Atomics.store(a, GATE, 1);
  Atomics.notify(a, GATE);
  Atomics.wait(a, GATE, 1, 2000);          // the producer runs right here
  if (empty) parentPort.postMessage(Atomics.wait(a, BELL, fixed ? seen : 0, 200));
}
// Cost: one extra counter. In C, the mutex plus condition variable does this for you.
```

The simplest design here is to sleep on the flag itself: `Atomics.wait(flag, 0, 0)` returns at once if the flag is already 1. With pthreads, hold the mutex for both the check and the wait.

> **Interactive animation:** `t10-q-lost`

---

<a id="11-deadlock"></a>

## 11. Deadlock

### Theory

- **Conditions needed** `all 4` <!-- ok -->
- **CPU used by a stuck pair** `about 0` <!-- bad -->
- **Usual cure** `one lock order` <!-- great -->

A **deadlock** is a set of threads (or processes) in which each one waits for something that only another member of the set can provide. Nobody can move first, so nobody ever moves.

On lantern-01 it looks like this. The booking path holds `seatLock` and waits for `paymentLock`. At the same time the refund path holds `paymentLock` and waits for `seatLock`. Each is waiting for the other to let go. Neither will.

Locks exist for a good reason: they stop two threads changing the same data at once (see [topic 9](#9-race-conditions-and-locks)). Deadlock is the price you can pay when a thread holds one lock and asks for a second. The invariant that keeps you safe is short: **the "who waits for whom" arrows must never form a loop.**

Deadlocks are not rare textbook puzzles. One study of 105 concurrency bugs in MySQL, Apache, Mozilla and OpenOffice found that 31 were deadlocks. The textbook OSTEP reports the figures.

> **Analogy** 🚗
>
> **Picture it — two cars on a one-lane bridge**
>
> A car drives on from each end and they meet in the middle. Each needs the piece of road the other is standing on, and neither driver will reverse. Picture arrows: "I am on this piece" and "I want that piece". When the arrows make a circle, traffic has stopped for good.

> **Interactive animation:** `t11-abba-steps`

#### The Four Conditions

A deadlock over locks or other resources needs all four of these at the same time. They are often called the **Coffman conditions**, after one of the authors of a 1971 survey.

1. **Mutual exclusion.** Only one thread can use the thing at a time. `seatLock` has one owner.
2. **Hold and wait.** A thread keeps what it has while it asks for more. Booking keeps `seatLock` and asks for `paymentLock`.
3. **No preemption.** Nobody can take the thing away by force. Only the owner unlocks `paymentLock`.
4. **Circular wait.** There is a closed loop: booking waits for refund, and refund waits for booking.

Remove any one of them and this kind of deadlock cannot happen. That is why the list is useful: each line is a separate place where you can cut the problem.

> **Diagram:** `t11-four-conditions` — All Four Must Hold, So Breaking One Is Enough. Four conditions on the two lantern locks, each with the fix that removes it.

The four are **necessary**, but not always **sufficient**. If a resource has several identical copies (three printers, ten connections), a thread outside the loop may return a copy and set the loop free. With one copy of each resource, such as a mutex, a loop really is a deadlock.

#### The Resource-Allocation Graph

A **resource-allocation graph** is a drawing of who holds what and who wants what. You can draw it on paper during an incident.

1. Draw one node for each thread and one node for each resource.
2. Draw an arrow **from a resource to a thread** when the thread holds it.
3. Draw an arrow **from a thread to a resource** when the thread is waiting for it.
4. Follow the arrows. If you return to where you started, you have found a **cycle**.

No cycle means no deadlock. A cycle, with one copy of each resource, means deadlock. With several copies a cycle only means deadlock is possible; [topic 38](#38-deadlock-avoidance-and-detection) covers that case.

> **Diagram:** `t11-rag-cycle` — A Loop of Arrows Is the Deadlock. booking → paymentLock → refund → seatLock → booking.

Mutexes are not the only resources. The same loop can be made from a full pipe, a full job queue, a `join` on a thread, or a single thread locking a normal mutex twice. [Topic 38](#38-deadlock-avoidance-and-detection) walks through those.

#### The ABBA Case: Seat Lock and Payment Lock

The most common shape has two locks, A and B, taken in opposite orders. It is nicknamed **ABBA**: one path takes A then B, the other takes B then A.

1. The booking path takes `seatLock`, then `paymentLock`.
2. The refund path has a bug. It takes `paymentLock`, then `seatLock`.
3. Run one at a time, both work. Tests usually pass.
4. The hang needs one unlucky overlap: each path gets its first lock before the other asks for its second.
5. From then on, every new booking and refund queues behind the two stuck threads.

> **Diagram:** `t11-abba-timeline` — The Hang Needs One Unlucky Overlap. Two threads, time going down: each takes its first lock, then asks for the other's.

The program below forces the unlucky overlap, so it happens on every run. Each thread waits until both hold their first lock. A one-second timeout lets the demo end instead of hanging.

```javascript
const { Worker, isMainThread, workerData, parentPort } = require("node:worker_threads");
const names = ["seatLock", "paymentLock"];   // indexes 0 and 1 of a shared array
if (isMainThread) {
    const s = new Int32Array(new SharedArrayBuffer(12));   // 2 locks + 1 arrival counter
    const start = (who, order) => new Promise((done) =>
        new Worker(__filename, { workerData: { s, who, order } }).once("message", done));
    Promise.all([start("booking", [0, 1]), start("refund", [1, 0])])
        .then((lines) => console.log(lines.join("\n")));
} else {
    const { s, who, order: [first, second] } = workerData;
    Atomics.compareExchange(s, first, 0, 1);       // take the first lock
    Atomics.add(s, 2, 1);                          // say "I hold one"
    while (Atomics.load(s, 2) < 2);                // wait until both do
    Atomics.notify(s, 2);
    // the second lock is busy: sleep on it, but give up after 1 s
    const result = Atomics.wait(s, second, 1, 1000);
    parentPort.postMessage(`${who}: holds ${names[first]}, waited for ${names[second]}: ${result}`);
    Atomics.wait(s, 2, 2, 300);                    // keep the first lock a little longer
}
// booking: holds seatLock, waited for paymentLock: timed-out
// refund: holds paymentLock, waited for seatLock: timed-out
```

#### Four Ways to Deal with Deadlock

A deadlock is also a security matter: if outsiders can trigger the bad overlap, they can stop your service. There are four strategies. They differ in **when** they act.

1. **Prevent.** Write the code so that one of the four conditions can never hold. It costs design effort and nothing clever at run time.
2. **Avoid.** Before granting a request, check that it cannot lead into a corner. The classic method is the Banker's algorithm. It needs every thread to declare its maximum needs in advance.
3. **Detect and recover.** Let it happen, find the loop, then break it by cancelling someone. Databases do this: they abort one transaction, and the application retries it.
4. **Ignore.** Assume it will not happen, and restart the program if it does. This is nicknamed the **ostrich** approach.

> **Diagram:** `t11-strategies` — Four Strategies, Acting at Four Different Moments. Prevent at design time, avoid at each request, detect after the hang, or ignore.

General-purpose systems such as Linux mostly **prevent** or **ignore**:

- Inside the kernel, developers follow agreed lock orders. A debug tool called lockdep checks them.
- For your program's mutexes, Linux does not look for loops. A deadlocked `boxoffice` stays deadlocked until something restarts it.
- There are a few exceptions. For example, a traditional `fcntl` file lock request that would close a loop can fail with the error `EDEADLK` instead of sleeping.

Why not avoid or detect everywhere? Avoidance needs maximum needs that programs rarely know, and it checks every request. Detection needs a way to undo a thread's half-finished work, and ordinary code has none. A database can roll a transaction back; a thread stopped halfway through a payment cannot be "rolled back" by the kernel. The algorithms are in [topic 38](#38-deadlock-avoidance-and-detection).

#### Lock Ordering: The Usual Fix

Give every lock a **rank**. Always take locks from low rank to high rank. A loop would need someone to go from high to low, so no loop can form. This removes circular wait.

On lantern-01 the rule is: **seat locks first (screen 1, then 2, then 3), then `paymentLock`.**

1. Write the order next to the lock declarations. It is part of each function's contract.
2. Route multi-lock code through one helper that sorts by rank.
3. Unlock order does not matter for deadlock. Releasing in reverse order is a tidy habit.
4. If two locks have no natural rank, order them by a fixed value, such as a seat number or a memory address. Handle the case where both are the same lock.
5. Do not call unknown code (a callback, a plugin) while holding a lock. It may take locks you cannot see.

> **Diagram:** `t11-order` — One Global Order Means No Arrow Ever Points Back. Ranks 1 to 4 for the three seat locks and the payment lock.

```javascript
// One helper owns the rule, so no caller can get the order wrong.
const RANK = { seatLock1: 1, seatLock2: 2, seatLock3: 3, paymentLock: 4 };

function lockOrder(...wanted) {
    // a Set drops duplicates: asking twice for one lock would self-deadlock
    return [...new Set(wanted)].sort((a, b) => RANK[a] - RANK[b]);
}

console.log(lockOrder("seatLock1", "paymentLock").join(" -> "));  // seatLock1 -> paymentLock
console.log(lockOrder("paymentLock", "seatLock1").join(" -> "));  // seatLock1 -> paymentLock
// moving a booking from screen 3 to screen 2 needs two seat locks
console.log(lockOrder("paymentLock", "seatLock3", "seatLock2").join(" -> "));
// seatLock2 -> seatLock3 -> paymentLock
```

Sorting a few locks costs very little. The real cost is that you may take a lock earlier than you need it, and hold it longer. Ordering is also only a convention. The compiler and the kernel do not enforce it for your mutexes.

#### Trylock, Back-Off and Timeouts

Sometimes you cannot know the order in advance. Then attack **no preemption** from the inside: take the first lock, **try** the second, and if it is busy, **give up what you hold** and start again.

1. `pthread_mutex_trylock()` never sleeps. It returns the error `EBUSY` if the lock is taken.
2. `pthread_mutex_timedlock()` sleeps, but only until a deadline, then returns `ETIMEDOUT`.
3. `Atomics.wait()` in Node.js takes a timeout and returns `"timed-out"`.
4. The `flock` command has `-n` (do not wait) and `-w seconds` (wait that long).

A timeout alone fixes nothing. The thread must release its locks, undo any half-done change, wait, and retry. Add a **random** pause before retrying, so two threads do not collide again and again.

```bash
cd "$(mktemp -d)"
# booking: takes seat.lock, then waits at most 1 s for payment.lock
flock seat.lock sh -c 'sleep 0.3
    flock -w 1 payment.lock true || echo "booking: gave up, releasing seat.lock"' &
# refund: takes them the other way round and is more patient
flock payment.lock sh -c 'sleep 0.3
    flock -w 3 seat.lock true && echo "refund: got seat.lock"' &
wait
rm -f seat.lock payment.lock
# booking: gave up, releasing seat.lock
# refund: got seat.lock
```

One side backed out, so the other could finish. Booking still has to retry, or tell Mira that her booking failed.

> **Tip**
>
> Best of all, do not hold two locks. Copy what you need, release the first lock, then take the second. Or cover both pieces of data with one lock if contention is low.

#### Deadlock, Livelock and Starvation

Three different ways to make no progress. They need different fixes.

1. **Deadlock.** Threads sleep, waiting for each other. No CPU is used. Fix the lock order.
2. **Livelock.** Threads keep running and keep reacting to each other, but no work gets done. Two threads that back off and retry in step are the classic case. CPU is busy. Fix it with random delays or a single decider.
3. **Starvation.** The system makes progress, but one thread never gets its turn. For example, a constant stream of seat-map readers could keep a writer out of a read/write lock. Fix it with a fair queue.

> **Diagram:** `t11-three` — Sleeping, Spinning, or Left Out. Deadlock, livelock and starvation compared by what runs and what finishes.

Code that cannot deadlock can still starve someone. These are separate properties.

#### Spotting a Deadlocked Program

A deadlocked program is quiet. It does not crash and it logs nothing. Look for this combination:

1. Requests that need the locked path hang. Others may still work.
2. The stuck threads are in state `S` (sleeping).
3. Their CPU time does not grow.
4. For user-space mutexes they sit in the `futex` system call, the kernel's "sleep until woken" call (system call 202 on x86-64). See [topic 34](#34-building-locks).

A sleeping thread alone proves nothing: idle servers sleep too. The proof is the **loop** of owners and waiters. Save this program as `abba.c`:

```c
#define _GNU_SOURCE
#include <pthread.h>

pthread_mutex_t seatLock = PTHREAD_MUTEX_INITIALIZER;
pthread_mutex_t paymentLock = PTHREAD_MUTEX_INITIALIZER;
pthread_barrier_t bothHoldOne;

static void *booking(void *arg) {
    pthread_setname_np(pthread_self(), "booking");
    pthread_mutex_lock(&seatLock);
    pthread_barrier_wait(&bothHoldOne);
    pthread_mutex_lock(&paymentLock);      // never returns
    return arg;
}

static void *refund(void *arg) {
    pthread_setname_np(pthread_self(), "refund");
    pthread_mutex_lock(&paymentLock);
    pthread_barrier_wait(&bothHoldOne);
    pthread_mutex_lock(&seatLock);         // never returns
    return arg;
}

int main(void) {
    pthread_t a, b;
    pthread_barrier_init(&bothHoldOne, NULL, 2);
    pthread_create(&a, NULL, booking, NULL);
    pthread_create(&b, NULL, refund, NULL);
    pthread_join(a, NULL);                 // main waits for ever too
    pthread_join(b, NULL);
    return 0;
}
```

Then start it and look at it from outside, through `/proc` (see [topic 22](#22-looking-inside)):

```bash
gcc -g -pthread abba.c -o abba
./abba & pid=$!
sleep 0.5
# one line per thread: name, state, number of the system call it is inside
for t in /proc/$pid/task/*; do
    read -r name < $t/comm
    read -r call rest < $t/syscall
    echo "$name state=$(awk '/^State/ {print $2}' $t/status) syscall=$call"
done | sort
# CPU time of the whole process, in clock ticks, one second apart
ticks() { awk '{print $14 + $15}' /proc/$pid/stat; }
before=$(ticks); sleep 1; after=$(ticks)
echo "CPU ticks used in 1 s: $((after - before))"
kill $pid; wait $pid 2>/dev/null || true
# abba state=S syscall=202
# booking state=S syscall=202
# refund state=S syscall=202
# CPU ticks used in 1 s: 0
```

Question 1 below finds the loop with `gdb`. Windows has a built-in interface for this, **Wait Chain Traversal**, which lets a debugger follow which thread waits on which object and who owns it.

Single-threaded JavaScript can deadlock too, with `async` locks. There is no stuck thread to inspect. Two promises just never settle. In a server those requests hang; a short script exits with code 0 and no error.

```javascript
// a tiny async lock: each caller waits for the previous one to release
function makeLock() {
    let tail = Promise.resolve();
    return function acquire() {
        let release;
        const previous = tail;
        tail = new Promise((r) => (release = r));
        return previous.then(() => release);
    };
}
const seat = makeLock(), payment = makeLock();
let finished = 0;
async function run(first, second) {
    const releaseFirst = await first();
    await null;                        // let the other task take its lock
    const releaseSecond = await second();
    finished++;
    releaseSecond(); releaseFirst();
}
run(seat, payment);
run(payment, seat);
process.on("exit", (code) => console.log(`exit ${code}, tasks finished: ${finished}`));
// exit 0, tasks finished: 0
```

#### When to Use It & How to Approach Problems with It

Think "deadlock" when you see one of these shapes:

1. A service is up and uses almost no CPU, but some requests never return.
2. Code holds one lock and takes another, or waits for something while holding a lock.
3. A transfer between two things of the same kind: two accounts, two seats, two screens.
4. A fixed pool (threads, connections, queue slots) whose holders need a second item from the same pool.

Then work through this recipe:

1. **List** every lock and every other thing a thread can wait for.
2. **Write down** each path as a sequence: take A, take B, wait for reply.
3. **Draw** an edge from each held item to each item wanted while holding it.
4. **Look for a loop.** A loop is a bug, even if it has never hung.
5. **Cut** it: fix the order, hold less, or back off and retry.
6. **In production**, capture thread stacks before you restart. A restart destroys the evidence.

- **Best Practice — One written lock order.** Ranks in code, one helper that takes several locks.
- **Best Practice — Hold little, briefly.** No network calls, callbacks or slow disk writes under a lock if you can avoid it.
- **Anti-Pattern — Timeout without back-off.** Retrying while still holding the first lock changes nothing.
- **Anti-Pattern — "It passed the tests".** The bad overlap may need real load to appear.

> **Key idea**
>
> Deadlock is a loop in the waiting arrows. Make one of the four conditions impossible, most often the loop itself, by taking locks in one global order.

> **Warning**
>
> A recursive mutex (one that its owner may lock again) only cures a thread blocking on **itself**. It does nothing for two threads in an ABBA loop.

> **Interview**
>
> Expect: name the four conditions, say which one lock ordering breaks (circular wait), and tell deadlock from livelock and starvation. A strong answer adds how to prove it on a live process: thread states, stacks, and who owns each lock.

### Questions

1. The box office stops taking bookings

At 18:05 on premiere Friday, bookings and refunds on a C version of the payment service hang. Seat maps still load. CPU is near zero and the log shows no error. You have root on lantern-01. Use the `abba.c` program above as the stuck service and prove what is wrong.

#### 1. Restart It **Hides the bug**

A restart releases every lock, so bookings work again. It also destroys the thread states and owners that would tell you why. The same overlap will come back at the next busy moment.

Restarting is often right for the customers. Capture evidence first: it takes seconds.

#### 2. Follow the Owners **Finds the loop**

Picture the resource-allocation graph and fill in its two kinds of arrow. A glibc mutex records its owner's thread id, so `gdb` can say who **holds** each lock. A sleeping thread's `/proc/.../syscall` file shows the address it sleeps on, so you can say who **wants** which lock.

```c
#define _GNU_SOURCE
#include <pthread.h>

pthread_mutex_t seatLock = PTHREAD_MUTEX_INITIALIZER;
pthread_mutex_t paymentLock = PTHREAD_MUTEX_INITIALIZER;
pthread_barrier_t bothHoldOne;

static void *booking(void *arg) {
    pthread_setname_np(pthread_self(), "booking");
    pthread_mutex_lock(&seatLock);
    pthread_barrier_wait(&bothHoldOne);
    pthread_mutex_lock(&paymentLock);
    return arg;
}

static void *refund(void *arg) {
    pthread_setname_np(pthread_self(), "refund");
    pthread_mutex_lock(&paymentLock);
    pthread_barrier_wait(&bothHoldOne);
    pthread_mutex_lock(&seatLock);
    return arg;
}

int main(void) {
    pthread_t a, b;
    pthread_barrier_init(&bothHoldOne, NULL, 2);
    pthread_create(&a, NULL, booking, NULL);
    pthread_create(&b, NULL, refund, NULL);
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    return 0;
}
```

```bash
# Goal: print "who holds" and "who waits for" each lock of a stuck process.
gcc -g -pthread abba.c -o abba
./abba & pid=$!
sleep 0.5
ask() { gdb -batch -nx -p $pid -ex "$1" 2>/dev/null | sed -n 's/^\$1 = //p'; }
for lock in seatLock paymentLock; do
    owner=$(ask "print $lock.__data.__owner")      # thread id of the holder
    address=$(ask "print/x (long)&$lock")
    echo "$lock is held by $(cat /proc/$pid/task/$owner/comm)"
    for t in /proc/$pid/task/*; do
        read -r call first rest < $t/syscall       # first = address slept on
        [ "$first" = "$address" ] && echo "  and wanted by $(cat $t/comm)"
    done
done
kill $pid; wait $pid 2>/dev/null || true
# seatLock is held by booking
#   and wanted by refund
# paymentLock is held by refund
#   and wanted by booking
```

Read it as a chain: booking wants `paymentLock`, held by refund, which wants `seatLock`, held by booking. That is a closed loop. The fix is to make the refund path take `seatLock` first. `gdb -p PID` followed by `thread apply all bt` shows the source line of each waiter too.

On a normal Ubuntu system a non-root user is often not allowed to attach to another running process, so use `sudo`. Attaching pauses the process for a moment.

2. Choosing a fix for the ABBA bug

Three people propose fixes for the refund path:

1. Asha's contractor: "Make both mutexes recursive."
2. A colleague: "Use a timed lock on the second mutex and, if it times out, try again."
3. You: "Make refund take `seatLock` before `paymentLock`."

Which of the four conditions does each one break?

#### 1. Recursive Mutexes **Still deadlocks**

Ask whether any condition has gone. A recursive mutex lets the **owner** lock it again. Here booking and refund are different threads, so both still wait. All four conditions still hold.

#### 2. Retry While Still Holding **Still stuck**

Look at what the thread keeps during the retry. If it keeps the first lock, the other thread's wait never ends either. It may time out and retry too, so the program now stays busy now and then but does the same nothing.

The version that works releases the first lock before it retries. That breaks hold and wait, but two threads in step can then livelock. The simulation shows both.

```javascript
// Goal: two tasks, opposite lock order, moving in lock-step.
// Steps each round: (1) both take their first lock, (2) both try their second.
// Edge case: identical back-off can collide for ever, so stop after 1000 rounds.
function simulate({ releaseFirst, delays }) {
    const owner = {};
    const tasks = [["seat", "payment"], ["payment", "seat"]].map((locks, i) =>
        ({ locks, delay: delays[i], holding: false, sleep: 0, done: false }));
    let failed = 0;
    for (let round = 0; round < 1000; round++) {
        for (const t of tasks) {                     // phase 1
            if (t.done || t.holding) continue;
            if (t.sleep > 0) t.sleep--;
            else if (!owner[t.locks[0]]) { owner[t.locks[0]] = t; t.holding = true; }
        }
        for (const t of tasks) {                     // phase 2
            if (t.done || !t.holding) continue;
            const [a, b] = t.locks;
            if (!owner[b]) { t.done = true; delete owner[a]; continue; }
            failed++;
            if (releaseFirst) t.backOff = true;
        }
        for (const t of tasks.filter((x) => x.backOff)) {   // release together
            delete owner[t.locks[0]];
            Object.assign(t, { backOff: false, holding: false, sleep: t.delay });
        }
    }
    return `finished ${tasks.filter((t) => t.done).length}/2, failed tries ${failed}`;
}
console.log(simulate({ releaseFirst: false, delays: [0, 0] }));  // finished 0/2, failed tries 2000
console.log(simulate({ releaseFirst: true, delays: [0, 0] }));   // finished 0/2, failed tries 2000
console.log(simulate({ releaseFirst: true, delays: [0, 2] }));   // finished 2/2, failed tries 2
// Trade-off: unequal (in real code, random) delays break the lock-step.
```

#### 3. One Lock Order **Removes the loop**

Picture the arrows: every thread goes from `seatLock` to `paymentLock`, never back. The thread that loses the race waits for `seatLock` while holding nothing, so the winner can always finish. This breaks circular wait.

Watch for paths that reach the locks through helper functions. Every one must follow the order.

> **Interactive animation:** `t11-q-fix`

3. How many connections guarantee no deadlock?

`boxoffice` runs 5 booking tasks. Each may need up to 3 connections to the payment provider, takes them one at a time, and keeps them until it has all it needs. The connections are identical. How large must the pool be so that this can never deadlock?

#### 1. A Pool of 10 **Can deadlock**

The tempting reasoning is "10 is well over 3". Picture the worst moment instead: hand connections out so that every task gets as many as possible without finishing. With 10, all 5 tasks hold 2 each. The pool is empty, everyone wants one more, and nobody gives one back.

#### 2. A Pool of 11 **Never deadlocks**

Give every task one less than its maximum, then add one. That is `5 × (3 − 1) + 1 = 11`. In the worst case 10 connections are spread 2 each, and the 11th lets one task finish. It returns 3, and the others follow. The general rule for `n` tasks that need at most `k` identical units is `n(k − 1) + 1`.

```javascript
// Goal: find the smallest safe pool by building the worst case.
// Steps: deal units round-robin, never completing a task; if a unit is left, someone can finish.
function canDeadlock(pool, tasks, max) {
    const held = new Array(tasks).fill(0);
    let free = pool;
    for (let pass = 0; pass < max - 1; pass++)
        for (let i = 0; i < tasks && free > 0; i++) { held[i]++; free--; }
    return free === 0;          // nothing left and nobody has reached max
}
let pool = 3;
while (canDeadlock(pool, 5, 3)) pool++;
console.log(canDeadlock(10, 5, 3));  // true
console.log(pool);                   // 11
// Cost: the formula is O(1); it assumes identical units and known maximums.
```

#### 3. Take All Three at Once **Safe with 10**

Change the rule: a task asks for all 3 connections in one step, or takes none and waits. Nobody holds some while waiting for more, so hold and wait is gone. A pool of 10 then serves 3 tasks at once, with 1 connection idle.

The price is that connections sit unused while a task holds all three, and a task needing three can starve behind smaller requests if the pool also serves those.

> **Interactive animation:** `t11-q-pool`

---

<a id="unit-4"></a>

## Unit 4 — Files, Devices and Talking Between Programs

Where data lives and how programs reach it and each other: files and inodes, file descriptors, permissions, disks, safe writes, pipes and signals — and the tools that show a live system.

---

<a id="15-files-and-inodes"></a>

## 15. Files, Directories and Inodes

### Theory

- **A name lives in** `a directory` <!-- great -->
- **Metadata lives in** `the inode` <!-- great -->
- **Space is freed at** `0 links and 0 opens` <!-- ok -->

On lantern-01, Asha types `cat /var/lib/lantern/bookings.log`. The program reads bookings, one per line. To the kernel, that file is two separate things.

1. **The inode** is a small record kept by the file system. It says what kind of file this is, who owns it, how big it is and where its data sits on the disk. It has a number, the **inode number**.
2. **A name** is an entry in a directory. It says only "this word means inode number such and such".

The name is not stored in the inode, and the inode does not know what you call it. That one split explains hard links, renaming, safe deletion and the classic "the disk is full but I cannot find the file" incident.

Why split them? The data can stay where it is while names change around it. Renaming a 2 GB file inside one file system edits directory entries and moves no data.

The invariant: **an inode, and its data, stay alive as long as at least one name points to it or at least one program has it open.**

> **Diagram:** `t15-name-inode` — A Name Points to an Inode, and the Inode Points to the Data. Directory entry `bookings.log → 1207` → inode 1207 (type, owner, size) → data blocks on disk.

> **Analogy** 📇
>
> **Picture it — a library card catalogue**
>
> A catalogue card carries a title and a shelf number. The book on the shelf is the thing itself. Two cards can give the same shelf number. Tearing up one card does not burn the book. In your head, track two counters for each file: how many cards point at it, and how many readers hold it right now.

> **Interactive animation:** `t15-life-of-a-file`

#### Inodes: What the Kernel Keeps About a File

The `stat` command, the `stat()` system call and Node's `fs.statSync` all read the inode. The fields worth knowing:

1. **Inode number** (`ino`) and **device** (`dev`). Numbers are unique only inside one file system, so the pair `(dev, ino)` identifies a file.
2. **Mode**: the file type plus the permission bits. See [users and permissions](#17-users-and-permissions).
3. **Link count** (`nlink`): how many names point here.
4. **Owner and group**, as numbers (`uid`, `gid`).
5. **Size** in bytes, and **blocks**: the space really allocated, counted in units of 512 bytes, whatever the file system's block size is.
6. **Three times.** `atime` is the last read. `mtime` is the last change of the content. `ctime` is the last change of the inode (mode, owner, link count, and also content). `ctime` is not the creation time.

Size and space can differ. The file system hands out space in whole blocks (4 KiB on lantern-01), so a 120-byte seat map occupies 4096 bytes. A **sparse file** has holes that take no space, so its size can be far larger than its space.

The kernel does not write every read to `atime`. The default mount option, `relatime`, updates it only when it is not newer than `mtime` or `ctime`, or is more than a day old.

```javascript
const fs = require("node:fs");

const record = "B-000417".padEnd(63, " ") + "\n";      // every booking is 64 bytes
fs.writeFileSync("bookings.log", record.repeat(1000), { flush: true });

const a = fs.statSync("bookings.log");
console.log(a.size, a.nlink);                          // 64000 1
console.log(a.blocks, a.blocks * 512);                 // 128 65536   (16 blocks of 4 KiB, on ext4)

Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 30);  // let the clock move on
fs.chmodSync("bookings.log", 0o640);                   // changes the inode, not the content
const b = fs.statSync("bookings.log");
console.log(b.mtimeMs === a.mtimeMs);                  // true
console.log(b.ctimeMs > a.ctimeMs);                    // true
console.log(b.ino === a.ino);                          // true
```

How the inode finds the data blocks on disk is the subject of [file system layout](#56-file-system-layout).

#### Directories and Path Resolution

A **directory** is itself a file with its own inode. Its content is a list of pairs: name and inode number. Every directory also has two special entries: `.` means this directory and `..` means its parent. In the root directory, `..` is the root again.

A **path** is a route through these lists. The kernel reads it one part at a time:

1. An **absolute path** starts with `/`. The walk starts at the root directory.
2. A **relative path** does not. The walk starts at the process's **current working directory**. `process.cwd()` shows it and `cd` changes it.
3. For each part, the kernel looks the name up in the current directory and moves to that inode.
4. It needs **search permission** (the `x` bit) on every directory on the way. Without it you get `EACCES`. A missing name gives `ENOENT`. A file used as a directory, as in `bookings.log/x`, gives `ENOTDIR`.

> **Diagram:** `t15-path-walk` — One Path Is a Chain of Directory Lookups. `/` (inode 2) → `var` 120 → `lib` 121 → `lantern` 1200 → `bookings.log` 1207.

A file name can be up to 255 bytes and may hold any byte except `/` and the zero byte. A whole path passed to a system call is limited to 4096 bytes on Linux. On ext4 names are case-sensitive unless a directory was set up otherwise, so `F7.pdf` and `f7.pdf` are two files.

The kernel keeps recent lookups in memory, so the walk rarely touches the disk. That cache, and the layer that lets one walk cross many file systems, belong to [the VFS and mounts](#57-vfs-and-mounts).

```bash
mkdir -p lantern/seats
cd lantern
echo "conf" > boxoffice.conf

test . -ef ./seats/.. && echo "seats/.. is lantern"       # seats/.. is lantern
test /.. -ef / && echo "/.. is /"                         # /.. is /
realpath --relative-to=. seats/../seats/./../boxoffice.conf   # boxoffice.conf

cat boxoffice.conf/x 2>&1     # cat: boxoffice.conf/x: Not a directory
cat missing/x 2>&1 || true    # cat: missing/x: No such file or directory
```

#### File Types and the First Letter of ls -l

Seven kinds of thing can have a name. The first character of an `ls -l` line says which.

1. `-` **Regular file**: a sequence of bytes. The kernel does not care whether it is text or a PDF.
2. `d` **Directory**: the name list above.
3. `l` **Symbolic link**: a small file that holds another path.
4. `c` **Character device**: a stream of bytes to a driver, such as `/dev/null`.
5. `b` **Block device**: a disk-like device read in blocks, such as `/dev/vda`. See [devices](#18-devices-and-disks).
6. `p` **FIFO** (named pipe): bytes go in at one end and out at the other. See [pipes](#20-pipes-and-redirection).
7. `s` **Socket**: a meeting point for two programs, such as `/run/lantern/tickets.sock`.

```bash
touch regular
mkdir dir
ln -s regular link
mkfifo fifo
node -e 'require("net").createServer().listen("sock", () => {
  for (const f of ["regular", "dir", "link", "fifo", "sock", "/dev/null"]) {
    const first = require("child_process").execSync(`ls -ld ${f}`).toString()[0];
    console.log(first, f);
  }
  process.exit();
})'
# - regular
# d dir
# l link
# p fifo
# s sock
# c /dev/null
```

People say "everything is a file" in Unix. It is half true. These kinds share the same [descriptor calls](#16-file-descriptors), but you cannot `open()` a socket by its path, pipes and sockets cannot seek, and processes and signals are not files at all.

#### Hard Links and Symbolic Links

A **hard link** is a second directory entry for the same inode. `ln bookings.log today.log` makes one. There is no "original" and no "copy": both names are equal, and the link count becomes 2.

A **symbolic link** (symlink, soft link) is a separate inode of its own type. Its content is a path, stored as text. `ln -s bookings.log latest.log` makes one. When the kernel meets it during a walk, it continues with the stored path.

1. **What it points to.** A hard link points to an inode. A symlink points to a path.
2. **Removing the target name.** Hard link: the data stays. Symlink: it now **dangles**, and opening it gives `ENOENT`.
3. **Across file systems.** Hard link: no (`EXDEV`), because inode numbers are local. Symlink: yes.
4. **To a directory.** Hard link: no. Symlink: yes.
5. **Permissions.** The symlink's own `rwxrwxrwx` is not used. The target's permissions decide.
6. **Relative targets** are read from the directory that holds the link, not from your current directory.

> **Diagram:** `t15-hard-vs-soft` — A Hard Link Names the Inode, a Symlink Names a Path. After `rm bookings.log`: `today.log` still reaches inode 1207, `latest.log` points at a name that is gone.

The kernel follows at most 40 symlinks in one path walk, then fails with `ELOOP`. That stops two links that point at each other. `stat` follows a symlink, `lstat` looks at the link itself, and `rm` removes the link, never its target.

```javascript
const fs = require("node:fs");
fs.writeFileSync("bookings.log", "B-000417 F7\n");
fs.linkSync("bookings.log", "today.log");       // second name, same inode
fs.symlinkSync("bookings.log", "latest.log");   // new inode holding a path

const a = fs.statSync("bookings.log");
const h = fs.statSync("today.log");
const s = fs.lstatSync("latest.log");           // lstat: the link itself
console.log(h.ino === a.ino, a.nlink);          // true 2
console.log(s.ino === a.ino, s.size);           // false 12   (12 = length of "bookings.log")

fs.unlinkSync("bookings.log");
console.log(fs.statSync("today.log").nlink);    // 1
console.log(fs.existsSync("latest.log"));       // false   (dangling)
console.log(fs.readlinkSync("latest.log"));     // bookings.log
```

Symlinks matter for security. A program running as `lantern` that writes to a predictable name in a shared directory such as `/tmp` can be steered to another file by a link someone else put there first. Ubuntu turns on kernel protections for links (`fs.protected_symlinks`, `fs.protected_hardlinks`). Your own defence is a private directory, or the `wx` flag, which refuses to open a name that already exists.

#### Deleting Is Unlinking

The system call behind `rm` is called `unlink`. The name says it exactly: it removes one directory entry and lowers the link count by one.

The kernel frees the inode and its blocks only when **both** of these are true:

1. The link count is 0: no name is left.
2. No process still has the file open (or mapped into memory).

So a program can go on reading and writing a file that has no name. The space stays taken until the last close, or until the process ends. `rm` also does not overwrite the old bytes, so it is not a secure erase.

> **Diagram:** `t15-deleted-open` — rm Removes the Name; the Space Waits for the Last Close. Open → `rm` (links 0, opens 1, space still used) → `close` (opens 0, space freed).

Linux shows such files under `/proc`. Each entry in `/proc/PID/fd/` leads to the file a process holds, and a removed one is marked `(deleted)`.

```bash
echo "boxoffice started" > boxoffice.log
exec 3< boxoffice.log              # this shell now holds the file open
rm boxoffice.log                   # the name is gone
ls boxoffice.log 2>&1              # ls: cannot access 'boxoffice.log': No such file or directory

link=$(readlink /proc/$$/fd/3)
echo "${link##*/}"                 # boxoffice.log (deleted)
stat -L -c 'links=%h size=%s' /proc/$$/fd/3   # links=0 size=18
cat /proc/$$/fd/3                  # boxoffice started
exec 3<&-                          # close: now the space is freed
```

The same rule makes upgrades safe. When a new version of a program is renamed over the old one, processes that already opened the old file keep the old inode until they close it. How to replace a file so that a crash cannot lose it is in [saving data safely](#19-safe-writes).

#### One Tree: Mount Points and the Standard Layout

Windows gives each volume a drive letter. Linux has **one tree** that starts at `/`. To **mount** a file system is to attach it to a directory, the **mount point**. From then on, walking into that directory enters the other file system. Anything that was in the directory before is hidden until you unmount.

1. `/` is the root file system: ext4 on lantern-01's SSD.
2. `/proc` and `/sys` are not on any disk. The kernel makes their content when you read it: processes under `/proc`, devices and drivers under `/sys`.
3. A **tmpfs** keeps its files in memory, so they vanish at reboot. `/dev/shm` is one. Some distributions also put `/tmp` or `/run` on tmpfs.

> **Diagram:** `t15-one-tree` — One Tree, Several File Systems. `/` on ext4, with proc mounted at `/proc`, sysfs at `/sys` and tmpfs at `/dev/shm`.

The usual layout, so you know where to look:

1. `/etc`: configuration, such as `/etc/lantern/boxoffice.conf`.
2. `/var`: data that changes. `/var/lib/lantern` for bookings, `/var/log/lantern` for logs.
3. `/run`: facts about the running system, such as PID files and sockets. It starts empty at boot.
4. `/tmp`: temporary files that may be deleted.
5. `/usr`: programs and libraries. On Ubuntu 24.04, `/bin`, `/sbin` and `/lib` are symlinks into `/usr`.
6. `/home` and `/root`: home directories. `/dev`: device files. `/opt`: add-on software.

Two tools measure space, and they ask different questions.

1. `df` asks the **file system** how many blocks are in use and free.
2. `du` **walks names** and adds up the blocks of each file it finds. A file with two hard links is counted once.

They disagree when space has no name (deleted but open), when files are hidden under a mount point, when you cannot read some directories, or because of the file system's own structures and reserved blocks (ext4 reserves 5% for root by default).

```bash
stat -f -c '%T' /proc        # proc
stat -f -c '%T' /dev/shm     # tmpfs
findmnt -n -o FSTYPE /       # ext4     (inside a container often: overlay)
df -h --output=size,used,avail /
#  Size  Used Avail
#  252G   14G   56G           (one real run; reserved blocks explain the gap)
```

#### When to Use It & How to Approach Problems with It

The name and inode model answers these problem shapes:

1. **"The disk is full but `du` finds nothing."** Think: space without a name. Look for deleted files that are still open.
2. **"No space left on device" with free gigabytes.** Think: inodes, a second limit. Run `df -i`. See [file system layout](#56-file-system-layout).
3. **"I changed the file but the program still sees the old one."** Think: it holds the old inode. The file was replaced, not edited. Compare `stat -c %i` with `/proc/PID/fd`.
4. **"This path works here and not there."** Think: relative path, a different working directory, or a symlink read from its own directory.
5. **"Cannot rename or link between these folders."** Think: two mounts, `EXDEV`. Copy, then rename inside the target directory.

The recipe for any file puzzle:

1. Find the **name**: `ls -li` shows the inode number and type.
2. Find the **inode**: `stat` shows link count, size, blocks and times.
3. Find who holds it **open**: `lsof`, or `ls -l /proc/PID/fd`.
4. Find which **file system** it is on: `findmnt -T path`, then `df` and `df -i`.

- **Strength — Names are cheap to change.** A rename inside one file system moves no data, however big the file.
- **Strength — Safe removal.** A running program never has a file pulled out from under it.
- **Weakness — Space can hide.** A deleted file that stays open is invisible to `ls` and `du`.
- **Weakness — A symlink is only text.** Nothing checks that its target exists.
- **Best Practice — Use absolute paths in services.** A daemon's working directory is rarely what you expect.
- **Anti-Pattern — A hard link as a backup.** Both names are the same data, so damage to one is damage to both.

Other systems differ in the details. NTFS on Windows has hard links and symlinks too, but uses drive letters and backslashes, compares names without regard to case by default, and by default lets only administrators (or Developer Mode) create symlinks. Deleting an open file there depends on how the other program opened it. APFS on macOS is case-insensitive by default.

> **Key idea**
>
> A file is an inode. A name is only a pointer to it. Data is freed when no name and no open descriptor refer to the inode.

> **Tip**
>
> `ls -li` puts the inode number first. Two lines with the same number on the same file system are the same file.

> **Warning**
>
> Deleting a huge log that a running service still writes to frees nothing. The service keeps the nameless file and keeps filling it. Make the service reopen its log, or restart it.

> **Interview**
>
> Expect "What is in an inode, and what is not?" (the name is not), "Hard link or symlink?" and "Why does `df` show a full disk when `du` does not?". Answer each with the two counters: links and opens.

### Questions

1. The disk fills up but du cannot find the space

On Friday, before tickets go on sale, lantern-01 warns that its disk is nearly full. Asha had already deleted a huge `/var/log/lantern/boxoffice.log` with `sudo rm`. `boxoffice` (PID 4100) has been running all week.

```text
df -h /      used 236G
du -xsh /    206G
missing       30G  (the size the log had when it was deleted)
```

Where is the 30 GB, and how do you get it back?

#### 1. Delete More Files **Frees the wrong thing**

It is tempting to think `rm` failed, and to delete old reports until the warning stops. Picture the two counters instead. The log has 0 links but 1 open: `boxoffice` still holds its descriptor. No amount of deleting other files touches it.

`du` walks names, and this file has none. `df` asks the file system, which still counts its blocks. The gap between them is the clue.

- **Watch out:** `ls /var/log/lantern` showing nothing proves only that the name is gone.

#### 2. Find the Holder and Release It **30 GB back**

Look for open files with no name. `lsof +L1` lists them, or search the descriptor links for `(deleted)`. Then make the holder close the file. Restarting `boxoffice` is the clean way. If you cannot restart before the sale, you can empty the file through its `/proc` entry: the descriptor stays valid and the blocks are released.

```bash
# Goal: find a deleted file that is still held open, then release its space.
# 1. hold a file open for appending   2. delete its name
# 3. find it through /proc            4. empty it in place
exec 3>> boxoffice.log
head -c 1000000 /dev/zero >&3
rm boxoffice.log

# the holder here is this shell; on a server, search /proc/[0-9]*/fd
for fd in /proc/$$/fd/*; do
  case $(readlink "$fd") in
    *'boxoffice.log (deleted)') echo "found, $(stat -L -c %s "$fd") bytes" ;;
  esac
done                                     # found, 1000000 bytes

: > /proc/$$/fd/3                        # truncate the nameless file
stat -L -c '%s bytes' /proc/$$/fd/3      # 0 bytes
echo "next line" >&3                     # the writer carries on
stat -L -c '%s bytes' /proc/$$/fd/3      # 10 bytes
exec 3>&-
# Cost: truncating throws the old log lines away. Copy them out first if needed.
```

- **Tip:** truncating works neatly here because the log is opened for appending, so the next write lands at the new end. A writer that is not appending keeps its old offset and leaves a hole.
- **Watch out:** to read another user's `/proc/4100/fd` you need the right to inspect that process, usually by being root.

> **Interactive animation:** `t15-q-full-disk`

2. How should nightly keep yesterday's bookings?

At 02:00 `nightly` wants to keep the state of `bookings.log` as it is now. `boxoffice` will go on **appending** to the log. The log currently holds 1,000 records of 64 bytes, so 64,000 bytes. By evening 200 more records arrive. Which command gives a file that still holds 64,000 bytes: `ln -s`, `ln` or `cp`?

#### 1. Make a Symbolic Link **Only a signpost**

A symlink stores the text `bookings.log`. It holds no data at all. Opening it in the evening walks to the live log, with 1,200 records, or 76,800 bytes. If someone removes the log, the link dangles.

#### 2. Make a Hard Link **Same data, still growing**

A hard link feels safer because it survives `rm` of the other name. But both names reach one inode. Appends change that inode, so the "backup" grows to 76,800 bytes too. It protects against deleting the name and nothing else.

- **Watch out:** a hard link does keep the old content if the program never edits the file and only replaces it, by writing a new file and renaming it over the old name. That is not how an append-only log works.

#### 3. Copy the Bytes **A real second file**

`cp` makes a new inode with its own blocks. Later appends go to the old inode only. The price is 16 blocks of 4 KiB and the time to copy.

```javascript
const fs = require("node:fs");
const records = (n) => ("x".repeat(63) + "\n").repeat(n);
fs.writeFileSync("bookings.log", records(1000));

fs.symlinkSync("bookings.log", "soft.bak");
fs.linkSync("bookings.log", "hard.bak");
fs.copyFileSync("bookings.log", "copy.bak");

fs.appendFileSync("bookings.log", records(200));   // the day's sales

for (const name of ["soft.bak", "hard.bak", "copy.bak"]) {
  const s = fs.statSync(name);                     // follows the symlink
  console.log(name, s.size, s.ino === fs.statSync("bookings.log").ino);
}
// soft.bak 76800 true
// hard.bak 76800 true
// copy.bak 64000 false
```

- **Tip:** a copy on the same SSD does not survive the SSD failing. Real backups go to another device, see [RAID and backups](#64-raid-and-data-integrity).

> **Interactive animation:** `t15-q-backup`

3. A new symlink that opens nothing

Dev wants a stable name for tonight's seat map. From `/var/lib/lantern` he runs:

```text
$ ln -s seats/screen1.map seats/today.map
$ cat seats/today.map
cat: seats/today.map: No such file or directory
$ ls seats
screen1.map  today.map
```

Both names are listed. Why does opening `today.map` fail, and what is the fix?

#### 1. Read the Target from Where You Typed It **Wrong starting point**

It looks right: from `/var/lib/lantern`, the path `seats/screen1.map` exists. But `ln -s` does not check or convert the target. It stores the characters as they are.

#### 2. Read It from the Link's Directory **Correct rule**

A relative target is resolved from the directory that holds the link. The link sits in `seats/`, so the kernel looks for `seats/seats/screen1.map`. Picture standing inside `seats/` and reading the signpost from there. The target should be just `screen1.map`.

```bash
mkdir -p seats
printf '.%.0s' {1..120} > seats/screen1.map      # 120 free seats

ln -s seats/screen1.map seats/today.map
readlink seats/today.map                         # seats/screen1.map
test -e seats/today.map || echo dangling         # dangling

ln -sfn screen1.map seats/today.map              # replace the link
wc -c < seats/today.map                          # 120
```

- **Tip:** `ln -sr target linkname` takes the target as you see it now and works out the right relative path.
- **Watch out:** an absolute target also works, but breaks if the whole tree is moved or mounted somewhere else, for instance inside a container.

---

<a id="16-file-descriptors"></a>

## 16. File Descriptors and the File API

### Theory

- **Standard descriptors** `0, 1, 2` <!-- great -->
- **A new descriptor gets** `the lowest free number` <!-- good -->
- **One read or write moves at most** `0x7ffff000 bytes` <!-- ok -->

A **file descriptor** is a small whole number that stands for something your process has open. You ask the kernel to open a file, and it hands back a number such as `3`. Every later request names that number, not the path.

The number exists so that the kernel can do the hard work once. It finds the file, checks your permission and remembers your position when you open it. After that, each call is short: "read 64 bytes from number 3".

The one rule that makes it all work: **a descriptor is an index into a table that belongs to your process, and the table lives in the kernel**. Your program cannot forge an entry. It can only use the ones it was given.

#### The Five Calls

Five system calls do most file work. A **system call** is a request to the kernel, covered in [topic 2](#2-system-calls).

1. **`open(path, flags, mode)`** finds the file and returns a new descriptor. Node: `fs.openSync`.
2. **`read(fd, buffer, count)`** copies up to `count` bytes into your buffer. It returns how many it copied, and `0` means end of file. Node: `fs.readSync`.
3. **`write(fd, buffer, count)`** copies bytes out of your buffer and returns how many it took. Node: `fs.writeSync`.
4. **`lseek(fd, offset, whence)`** moves the **file offset**, the position where the next read or write starts.
5. **`close(fd)`** gives the number back. Node: `fs.closeSync`.

`read` and `write` move the offset forward by the number of bytes they transferred. Node has no `lseek` of its own. Instead, `readSync` and `writeSync` take a `position` argument. A number reads or writes at that place and leaves the offset alone, like the C calls `pread` and `pwrite`. `null` uses the offset and advances it.

The seat map for Screen 1 is 120 bytes, one per seat. There are 12 seats in a row, so seat `F7` is byte 5 × 12 + 6 = 66.

> **Diagram:** `t16-offset` — The Offset Is a Bookmark That read and write Move. `screen1.map` → offset 60 → `read` 6 bytes → offset 66, which is seat F7.

```javascript
const fs = require('node:fs');

fs.writeFileSync('screen1.map', '.'.repeat(120));     // 120 free seats
const fd = fs.openSync('screen1.map', 'r+');          // read and write
const F7 = 5 * 12 + 6;                                // row F, seat 7

fs.writeSync(fd, 'X', F7);                            // write at a position
const seat = Buffer.alloc(1);
fs.readSync(fd, seat, 0, 1, F7);                      // read it back
console.log(F7, seat.toString());                     // 66 X
console.log(fs.fstatSync(fd).size);                   // 120

fs.closeSync(fd);
try { fs.readSync(fd, seat, 0, 1, F7); }
catch (e) { console.log(e.code); }                    // EBADF (bad descriptor)
```

The asynchronous forms in `node:fs` and `node:fs/promises` run on a small pool of helper threads. The `Sync` forms run on the thread that calls them and make it wait.

`close` frees the number, but it does not push your data to the disk. That needs `fsync`, covered in [topic 19](#19-safe-writes). On Linux, never call `close` again after it returns an error. The number is already free, and another thread may have been given it.

#### Numbers 0, 1, 2 and the Lowest Free Rule

A program normally starts with three descriptors already open.

1. **`0` is standard input.** Where the program reads from by default.
2. **`1` is standard output.** Where normal results go.
3. **`2` is standard error.** Where complaints go, so they do not get mixed into the results.

These meanings are a convention. The kernel treats 0, 1 and 2 like any other number. When you open something, you get the **lowest number that is not in use**. Close 1 and open a file, and the file becomes standard output.

A C program's first `open` returns 3. A Node program's does not: Node has already opened several descriptors for its own machinery. On the course's test machine its first file got 20. So never write a descriptor number into your code. Keep the value that `open` returned.

```javascript
const fs = require('node:fs');

const a = fs.openSync(__filename, 'r');
const b = fs.openSync(__filename, 'r');
console.log(a > 2, b === a + 1);        // true true
fs.closeSync(a);                        // a is now the lowest free number
const c = fs.openSync(__filename, 'r');
console.log(c === a);                   // true (reused)

// A stale copy of a number now points at whatever was opened next.
```

#### Three Tables, Not One

Between your number and the file there are two more layers.

1. **Descriptor table.** One per process. Each entry points to an open file description, and holds one flag of its own, close-on-exec.
2. **Open file description.** One per successful `open`, kept by the kernel for the whole system. It holds the **file offset**, the access mode and status flags such as `O_APPEND`.
3. **Inode.** The kernel's record of the file itself: size, owner, permissions and where the data is. See [topic 15](#15-files-and-inodes).

> **Diagram:** `t16-three-tables` — Sharing Happens in the Middle Table. fd table → open file description (offset) → inode of `bookings.log`.

This layering decides who shares a position.

1. **Two calls to `open`** on one path make two descriptions. Each has its own offset.
2. **`dup` and `dup2`** make a second number for the **same** description. A read through one moves the other.
3. **`fork`** gives the child a copy of the table that points at the same descriptions. Parent and child share the offsets. See [topic 5](#5-fork-exec-wait).
4. **Threads** of one process share one table. A `close` in one thread closes it for all.

`exec` replaces the program but keeps the descriptors open, except those marked **close-on-exec** (`O_CLOEXEC`). Node opens files with that mark. In C, ask for it yourself, or a helper program may inherit your open bookings file. For a sweep before `exec`, Linux 5.9 added `close_range`, as in `close_range(3, ~0U, 0)`.

> **Analogy** 🎟️
>
> **Picture it — a cloakroom ticket**
>
> You hand over a coat and get ticket number 3. The ticket is your descriptor. The attendant's hook card, which notes how far you have got, is the open file description. The coat is the file. A copy of the ticket leads to the same hook card. A second visit gets a new card, even for the same coat.

> **Interactive animation:** `t16-tables-steps`

The C program below asks the kernel for the offset after each step.

```c
#include <errno.h>
#include <fcntl.h>
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    int w = open("log", O_WRONLY | O_CREAT | O_TRUNC, 0644);
    if (write(w, "0123456789", 10) != 10) return 1;
    close(w);
    int a = open("log", O_RDONLY), b = open("log", O_RDONLY), d = dup(a);
    char buf[4];
    if (read(a, buf, 4) != 4) return 1;
    printf("dup %ld, second open %ld\n",        // dup 4, second open 0
           (long)lseek(d, 0, SEEK_CUR), (long)lseek(b, 0, SEEK_CUR));
    fflush(stdout);
    if (fork() == 0) { _exit(read(a, buf, 4) != 4); }
    wait(NULL);
    printf("parent after child read %ld\n", (long)lseek(a, 0, SEEK_CUR));
    // parent after child read 8
    int p[2];
    if (pipe(p)) return 1;
    if (lseek(p[0], 0, SEEK_CUR) < 0)
        printf("pipe: ESPIPE %d\n", errno == ESPIPE);   // pipe: ESPIPE 1
}
```

#### Short Reads and Short Writes

`read` and `write` may move **fewer bytes than you asked for**. That is called a short read or short write, and it is not an error.

1. **A short read** happens near the end of a file, or when a pipe, socket or terminal holds only part of what you want.
2. **A short write** happens when the disk fills, a size limit is reached, or a signal interrupts a waiting call. A pipe or socket can also accept only part of your data.
3. **`0` from `read`** means end of file. An error is `-1` in C and an exception in Node.
4. **`EINTR`** means a signal arrived before any byte moved. Call again. See [topic 21](#21-signals).

The answer is a loop: move the start forward by what was done, and ask for the rest. `fs.readFileSync` and `fs.writeFileSync` loop for you. `readSync` and `writeSync` do not.

> **Diagram:** `t16-read-loop` — One Request, Several Reads. Ask for 192 bytes → get 128 → ask for the other 64 → get 64.

```javascript
const fs = require('node:fs');

const record = 'B-000417 F7 Mira'.padEnd(63, ' ') + '\n';   // 64 bytes
fs.writeFileSync('bookings.log', record.repeat(3));         // 192 bytes

const fd = fs.openSync('bookings.log', 'r');
const chunk = Buffer.alloc(128);
let total = 0;
for (;;) {
  // null position: use the offset and move it forward
  const n = fs.readSync(fd, chunk, 0, chunk.length, null);
  console.log('asked 128, got', n);
  if (n === 0) break;                                       // end of file
  total += n;
}
console.log(total / 64, 'records');
// asked 128, got 128
// asked 128, got 64
// asked 128, got 0
// 3 records
fs.closeSync(fd);
```

A loop fixes lost bytes, not mixed records. If two programs write to one file, another write can land between your first part and your second.

#### Flags That Change What open and write Do

Every `open` names one access mode: `O_RDONLY`, `O_WRONLY` or `O_RDWR`. Extra flags change the behaviour. Node spells the common ones as letters.

1. **`O_CREAT`** creates the file if it is missing. It needs a `mode` such as `0644`. The process's **umask** removes bits from it, see [topic 17](#17-users-and-permissions).
2. **`O_EXCL`** with `O_CREAT` means "create it, or fail with `EEXIST`". The check and the creation are one step. Node: `'wx'`.
3. **`O_TRUNC`** empties an existing file as you open it. Node: `'w'` is create plus truncate.
4. **`O_APPEND`** moves to the end of the file before **each** write, in one step with the write. Node: `'a'`.

Without `O_APPEND`, two writers that opened the log separately each keep their own offset. The second one writes over the first. With it, both records survive.

> **Diagram:** `t16-append` — Without O_APPEND the Second Writer Overwrites the First. Two descriptions, offset 0 each, against two appenders.

```javascript
const fs = require('node:fs');

for (const flag of ['w', 'a']) {
  fs.writeFileSync('log', '');
  const one = fs.openSync('log', flag), two = fs.openSync('log', flag);
  fs.writeSync(one, 'AAAA');
  fs.writeSync(two, 'BB');
  console.log(flag, fs.readFileSync('log', 'utf8'));
  fs.closeSync(one); fs.closeSync(two);
}
// w BBAA     (two offsets, the second writer overwrote)
// a AAAABB   (every write went to the end)

// O_EXCL: only the first start of boxoffice gets the pid file
fs.closeSync(fs.openSync('boxoffice.pid', 'wx'));
try { fs.openSync('boxoffice.pid', 'wx'); }
catch (e) { console.log(e.code); }   // EEXIST
```

Three limits matter. `O_APPEND` is not atomic on NFS, the Network File System. On Linux, a positional write on an append descriptor ignores the position and appends. POSIX says it should use the position. And `O_EXCL` leaves the file behind if your program crashes, so a restart must cope with a stale pid file.

For security, `O_EXCL` also refuses to follow a symbolic link in the last part of the path. That stops a planted link from redirecting your new file.

#### Redirection Is Just dup2

`dup2(old, new)` makes number `new` refer to the same open file description as `old`. If `new` was open, it is closed first, all in one step. The shell builds redirection from this. It forks, rearranges the child's descriptors, then calls `exec`. The program never knows.

1. **`> report.txt`**: open with `O_WRONLY|O_CREAT|O_TRUNC`, then `dup2` onto 1.
2. **`>> report.txt`**: the same with `O_APPEND` in place of `O_TRUNC`.
3. **`< bookings.log`**: open with `O_RDONLY`, then `dup2` onto 0.
4. **`2>&1`**: `dup2(1, 2)`. Descriptor 2 becomes a copy of whatever 1 is **at that moment**.

Redirections are applied from left to right, so the order changes the result.

> **Diagram:** `t16-redirect` — 2>&1 Copies Where 1 Points Now. `>f 2>&1` sends both to the file; `2>&1 >f` leaves errors on the terminal.

```bash
job() { echo "report ready"; echo "warning: 2 refunds" >&2; }

job > all.txt 2>&1                  # both lines go to the file
echo "first: $(wc -l < all.txt)"    # first: 2

# 2 copies the old stdout first (here: the pipe into tr), then 1 moves
{ job 2>&1 > only.txt; } | tr a-z A-Z    # WARNING: 2 REFUNDS
cat only.txt                             # report ready
```

`>` empties the target before the program runs, so `sort f > f` destroys `f`. Pipes use the same `dup2` trick and are covered in [topic 20](#20-pipes-and-redirection).

#### Limits, EMFILE and Leaks

Each process has a limit on open descriptors, called `RLIMIT_NOFILE`. `ulimit -n` shows it in a shell.

1. **Soft and hard limit.** The soft limit is the one enforced. A process may raise it up to the hard limit.
2. **Typical values.** systemd, the usual service manager on Linux, starts services with a soft limit of 1024 and a hard limit of 524288. Other setups differ, so read `/proc/PID/limits`.
3. **Node raises its own soft limit** to the hard limit when it starts.
4. **`EMFILE`** ("too many open files") means this process hit its limit.
5. **`ENFILE`** means the whole system ran out of open file descriptions (`fs.file-max`).

A **descriptor leak** is an `open` with no matching `close`. Nothing goes wrong at first. The count climbs until every `open`, new connection or new pipe fails. A leaked descriptor also keeps a deleted file's space in use, see [topic 15](#15-files-and-inodes).

> **Diagram:** `t16-leak` — A Leak Climbs Until open Fails. A healthy count stays flat; a leaking one reaches the limit of 4,096.

To debug, list the table with `ls -l /proc/PID/fd` or `lsof -p PID`. Hundreds of entries naming the same file point at the leaking code. To test the failure path, lower the limit and watch.

```javascript
const fs = require('node:fs');
const fds = [];
try {
  for (;;) fds.push(fs.openSync(__filename, 'r'));   // never closed
} catch (e) {
  console.log(e.code, '| highest number:', Math.max(...fds));
}
fds.forEach((fd) => fs.closeSync(fd));
console.log('after closing, open works:', fs.openSync(__filename, 'r') < 64);
```

Plain `ulimit -n` sets both limits. With `-S` alone, Node would raise the soft limit again.

```bash
ulimit -n 64
node leak.js
# EMFILE | highest number: 63
# after closing, open works: true
```

Inherited descriptors are also a security matter. A child that receives an open file can use it even if it could not open the path itself. Mark descriptors close-on-exec unless you mean to hand them over.

#### Everything Is a File, Up to a Point

Unix reuses `read`, `write` and `close` for many things. Regular files, pipes, sockets, terminals and devices such as `/dev/null` all sit behind descriptors. That is why one redirection or one loop works on all of them. `/proc` even shows kernel information as files.

> **Diagram:** `t16-everything` — One Interface, With Gaps. `read`, `write`, `close` work on many objects; some need other calls.

The idea stops in several places.

1. **Sockets** are created with `socket()`. `open` on a socket's path fails with `ENXIO`. See [topic 68](#68-sockets-and-network-path).
2. **Pipes, FIFOs and sockets cannot seek.** `lseek` fails with `ESPIPE`.
3. **Device settings** go through `ioctl`, a catch-all call whose meaning depends on the device. See [topic 18](#18-devices-and-disks).
4. **Processes and signals** are not files. A process is named by its PID or a pidfd, a signal by its number.

macOS offers the same POSIX calls. Windows programs use **handles** from `CreateFile`, closed with `CloseHandle`. As on Linux, a duplicated or inherited handle shares one file object. Waiting on thousands of descriptors at once is a topic of its own: [topic 65](#65-io-models).

#### When to Use It & How to Approach Problems with It

Think in descriptors when a problem has one of these shapes.

1. **"Output went to the wrong place."** Redirection order, or a child inherited something.
2. **"Records are missing or overwritten."** Two descriptions with separate offsets. Ask whether `O_APPEND` was used.
3. **"Too many open files."** A leak, or a limit too small for the number of connections.
4. **"Disk space did not come back."** A process still holds a deleted file open.
5. **"Data arrived cut in half."** A short read that was treated as the whole message.

The recipe:

1. List the table: `ls -l /proc/PID/fd`.
2. For the odd entry, read `/proc/PID/fdinfo/N` for its offset (`pos`) and flags.
3. Draw the three tables and mark which numbers share a description.
4. Find the call that created each one: `open`, `dup`, `fork` or `socket`.
5. Check that every path, including the error path, closes it. In Node, use `try` and `finally`.

Use the low-level calls when you need a position, a flag or control over each transfer. For "read this whole small file", `fs.readFileSync` or `readFile` is shorter and cannot forget to close a descriptor it opened.

- **Strength — One small interface.** The same calls serve files, pipes, sockets and devices.
- **Strength — Easy to rewire.** The shell redirects any program without changing it.
- **Weakness — Manual cleanup.** Every `open` needs a `close` on every path.
- **Weakness — Numbers are reused.** A stale number can silently reach the wrong file.

> **Key idea**
>
> A descriptor is a per-process number that points to an open file description. The **offset lives in the description**, so whoever shares the description shares the position.

> **Tip**
>
> `ls -l /proc/$$/fd` shows what your own shell has open. Run it before and after `exec 3< file` to watch a descriptor appear.

> **Warning**
>
> One `write` that returns is not a promise that all your bytes were taken, or that any of them are on disk. Check the count, and use `fsync` when the data must survive a crash.

> **Interview**
>
> Expect "what do `fork`, `dup` and a second `open` share?" and "why does `2>&1 >f` differ from `>f 2>&1`?". Answer both by drawing the three tables.

### Questions

1. Where do the errors of the nightly job go?

Asha tests the `nightly` job by hand on lantern-01. It prints the report on descriptor 1 and warnings on descriptor 2. She wants both in `report.txt`, but the warnings still appear on her screen.

```text
nightly 2>&1 > report.txt
```

Say where descriptors 1 and 2 point after each step, and fix the line.

#### 1. Copy Before Moving **Errors stay on screen**

Picture two arrows that both start at the terminal. `2>&1` does not tie 2 to 1 for ever. It copies the arrow that 1 has right now.

1. Start: 1 → terminal, 2 → terminal.
2. `2>&1`: 2 gets a copy of 1, which is the terminal. Nothing visible changes.
3. `> report.txt`: 1 moves to the file. 2 stays on the terminal.

```bash
nightly() { echo "daily report"; echo "warning: late refund" >&2; }

# the outer 2>&1 | sed stands for the terminal: it labels what arrives there
{ nightly 2>&1 > report.txt; } 2>&1 | sed 's/^/screen: /'
# screen: warning: late refund
echo "file: $(cat report.txt)"      # file: daily report
```

- **Watch out:** reading `2>&1` as "join the two streams" leads to this bug. Read it as "2 now goes where 1 goes".

#### 2. Move 1 First, Then Copy **Both in file**

Point 1 at the file first. The copy then picks up the file. Both numbers share one open file description, so they share one offset and do not overwrite each other.

```bash
nightly() { echo "daily report"; echo "warning: late refund" >&2; }

nightly > report.txt 2>&1
cat report.txt
# daily report
# warning: late refund
```

- **Tip:** `> report.txt 2> report.txt` is not the same. It opens the file twice, with two offsets, and the outputs overwrite each other.

> **Interactive animation:** `t16-q-redirect`

2. Trace the numbers and the offsets

`bookings.log` holds several 64-byte records. A C program that has only 0, 1 and 2 open runs these calls in order.

```text
a = open(log, O_RDONLY)
b = open(log, O_RDONLY)
c = dup(a)
read(a, 64 bytes); read(c, 64 bytes); read(b, 64 bytes)
close(a)
d = open(log, O_RDONLY)
close(0)
e = open(log, O_RDONLY)
```

What numbers are `a` to `e`, and where is the next read through `b`, `c` and `d`?

#### 1. Follow the Pointers **Exact, step by step**

Draw one box for each `open`. `dup` adds an arrow to an existing box. Each `open` takes the lowest free number.

1. `a` = 3 points to box P, and `b` = 4 points to box Q.
2. `c` = 5 points to box P too.
3. Reads through `a` and `c` both move P: 0 → 64 → 128. The read through `b` moves Q to 64.
4. `close(a)` frees 3. Box P lives on, because 5 still points to it.
5. `d` = 3, a new box at offset 0.
6. `close(0)` frees 0, so `e` = 0.

So the next read starts at byte 64 through `b`, byte 128 through `c` and byte 0 through `d`.

```c
#include <fcntl.h>
#include <stdio.h>
#include <unistd.h>

int main(void) {
    int w = open("log", O_WRONLY | O_CREAT, 0644);
    if (ftruncate(w, 640)) return 1;          // ten empty records
    close(w);
    char r[64];
    int a = open("log", O_RDONLY), b = open("log", O_RDONLY), c = dup(a);
    if (read(a, r, 64) != 64 || read(c, r, 64) != 64 || read(b, r, 64) != 64) return 1;
    close(a);
    int d = open("log", O_RDONLY);
    close(0);
    int e = open("log", O_RDONLY);
    printf("a=%d b=%d c=%d d=%d e=%d\n", a, b, c, d, e);
    // a=3 b=4 c=5 d=3 e=0
    printf("b@%ld c@%ld d@%ld\n", (long)lseek(b, 0, SEEK_CUR),
           (long)lseek(c, 0, SEEK_CUR), (long)lseek(d, 0, SEEK_CUR));
    // b@64 c@128 d@0
}
```

- **Watch out:** after `e`, anything that reads "standard input" reads the log. The number 0 has no special protection.

3. boxoffice fails with "too many open files"

This is a made-up incident. `boxoffice` runs with a limit of 4,096 descriptors. A new release opens the seat map for each booking, and forgets to close it when the seat is already sold.

```text
Error: EMFILE: too many open files, open '/var/lib/lantern/seats/screen1.map'
```

At 900 requests per second, suppose 1 request in 10 is such a refused booking. About 2,000 connections are open, plus about 20 descriptors for Node itself. How long until the failure, and what is the fix?

#### 1. Raise the Limit **Only delays it**

The tempting answer is a bigger number. Do the arithmetic first.

1. Free slots: 4,096 - 2,000 - 20 = 2,076.
2. Leak rate: 900 / 10 = 90 descriptors per second.
3. Time left: 2,076 / 90 ≈ 23 seconds.
4. With a limit of 65,536: (65,536 - 2,020) / 90 ≈ 706 seconds, about 12 minutes.

- **Watch out:** a limit that matches real need is good. A limit raised to hide a leak only moves the crash to a later time.

#### 2. Find the Leak and Close on Every Path **Stops the growth**

First look at what the process holds. These commands need the real PID, so they are shown, not run.

```text
ls /proc/4100/fd | wc -l                          how many, run it twice
ls -l /proc/4100/fd | awk '{print $NF}' | sort | uniq -c | sort -rn | head
lsof -p 4100                                      names, types and modes
```

Thousands of entries for `screen1.map` name the culprit. The program below copies the bug and the fix, and counts the table the same way.

```javascript
const fs = require('node:fs');
fs.writeFileSync('screen1.map', 'X'.repeat(120));   // every seat sold

const openOnMap = () => fs.readdirSync('/proc/self/fd').filter((n) => {
  try { return fs.readlinkSync(`/proc/self/fd/${n}`).endsWith('screen1.map'); }
  catch { return false; }
}).length;

function bookLeaky(seat) {
  const fd = fs.openSync('screen1.map', 'r+');
  const b = Buffer.alloc(1);
  fs.readSync(fd, b, 0, 1, seat);
  if (b[0] === 88) return 'sold';          // early return: no close
  fs.closeSync(fd);
}
function bookFixed(seat) {
  const fd = fs.openSync('screen1.map', 'r+');
  try {
    const b = Buffer.alloc(1);
    fs.readSync(fd, b, 0, 1, seat);
    if (b[0] === 88) return 'sold';
  } finally { fs.closeSync(fd); }          // runs on every way out
}

for (let i = 0; i < 50; i++) bookFixed(66);
console.log('fixed:', openOnMap());        // fixed: 0
for (let i = 0; i < 50; i++) bookLeaky(66);
console.log('leaky:', openOnMap());        // leaky: 50
```

- **Tip:** graph the number of entries in `/proc/PID/fd`. A count that only rises under steady load is a leak.

> **Interactive animation:** `t16-q-leak`

---

<a id="17-users-and-permissions"></a>

## 17. Users, Groups and Permissions

### Theory

- **Root** `UID 0` <!-- ok -->
- **Classes checked** `exactly 1` <!-- great -->
- **Common file mode** `644` <!-- good -->
- **Private file mode** `600` <!-- good -->

Lantern Cinema has one booking server, lantern-01, and several people and programs share it. `boxoffice` must write bookings. Asha, the manager, must read them. Bruno, the projectionist, has no business with them. **Permissions** are how the operating system enforces this.

Every process runs *as* some user. Every file belongs to one user and one group, and carries a short list of what is allowed. When a process opens a file, the kernel compares the two. The invariant is this: **the kernel decides from numbers held by the process and numbers stored with the file, never from names, and the program cannot skip the check.**

#### Users and Groups Are Numbers

A **user ID (UID)** is a number that stands for a user. A **group ID (GID)** is a number that stands for a named set of users. The kernel stores and compares only these numbers. Names are a convenience that programs look up.

1. **`/etc/passwd`** has one user per line, with seven fields split by `:`. They are name, password, UID, GID, comment, home directory and shell. Everyone can read it.
2. **The password field holds `x`.** The real password hash (a one-way scrambled form) is in `/etc/shadow`, which ordinary users cannot read.
3. **`/etc/group`** has one group per line: name, password, GID and a comma-separated member list.
4. **One primary group, many supplementary groups.** The primary group is the GID in `passwd`. Extra memberships come from `/etc/group`. Linux allows up to 65536 supplementary groups per process.
5. **UID 0 is root**, the administrator.
6. **The files are only one source.** Users can also come from a network directory such as LDAP. Programs should ask the C library (`getpwnam`) or run `getent`, not parse the files.

> **Diagram:** `t17-names-numbers` — The Kernel Sees Numbers; Names Are Looked Up. `asha` → `/etc/passwd` → UID 1002 → her shell runs with UID 1002 and groups 1002, 1001.

A process gets its numbers at login and passes a copy to every child it starts. So adding Bruno to a group changes nothing in the shells he already has open. He has to log in again.

The script below reads text in the `passwd` and `group` format and works out each person's numbers.

```javascript
// Sample lines in the /etc/passwd and /etc/group format.
const passwd = `lantern:x:1001:1001::/var/lib/lantern:/usr/sbin/nologin
asha:x:1002:1002:Asha:/home/asha:/bin/bash
bruno:x:1003:1003:Bruno:/home/bruno:/bin/bash`;
const group = `lantern:x:1001:asha
asha:x:1002:
bruno:x:1003:`;

const groups = group.split("\n").map((l) => l.split(":"));
for (const line of passwd.split("\n")) {
  const [name, , uid, gid, , , shell] = line.split(":");
  // Supplementary groups: every group whose member list names this user.
  const extra = groups.filter((g) => g[3].split(",").includes(name)).map((g) => g[2]);
  console.log(`${name} uid=${uid} gid=${gid} extra=[${extra}] ${shell.split("/").pop()}`);
}
// lantern uid=1001 gid=1001 extra=[] nologin
// asha uid=1002 gid=1002 extra=[1001] bash
// bruno uid=1003 gid=1003 extra=[] bash
```

#### Reading the Mode Bits

Each file has an **owner** (a UID), a **group** (a GID) and a **mode**. The mode has nine main bits: read (`r`), write (`w`) and execute (`x`), once each for the owner, the group and everyone else ("other"). The name, owner, group and mode you see in `ls -l` come from the directory entry and the file's [inode](#15-files-and-inodes).

In **octal** (base 8) each class is one digit: add 4 for read, 2 for write and 1 for execute.

1. `644` is `rw-r--r--`: the owner reads and writes, everyone else reads.
2. `600` is `rw-------`: only the owner. Use it for private keys and secrets.
3. `640` is `rw-r-----`: the owner writes, the group reads, others get nothing.
4. `755` is `rwxr-xr-x`: the usual mode for programs and public directories.

> **Diagram:** `t17-octal` — Three Octal Digits Are Nine Yes/No Bits. `640` → owner `rw-` (4+2), group `r--` (4), other `---` (0).

The letters mean something different on a directory. A directory is a table of names that point to files.

1. **`r`: list the names** in it.
2. **`w`: add, delete and rename names.** It works only together with `x`.
3. **`x`: search.** You may use a name inside it to reach the file. Opening `/var/lib/lantern/bookings.log` needs `x` on `/`, `var`, `lib` and `lantern`.

So **deleting a file is a change to its directory**. You need `w` and `x` on the directory, and no permission at all on the file.

> **Diagram:** `t17-dir-bits` — On a Directory, r Lists Names and x Opens the Way Through. The same directory with modes `700`, `744`, `711` and `755`, tried by an unrelated user.

The next commands run that experiment. The test machine runs them as root, so `setpriv` starts each command as an unrelated user (65534, `nobody`). On your own computer, a normal account sees the same errors directly.

```bash
d=$(mktemp -d /tmp/os.XXXXXX); chmod 755 "$d"
mkdir "$d/box"; echo seats > "$d/box/f"; chmod 644 "$d/box/f"
as_other="setpriv --reuid 65534 --regid 65534 --clear-groups"

for m in 700 744 711 755; do
  chmod "$m" "$d/box"
  # Try to list the names, then to read one file by its name.
  if $as_other ls "$d/box" >/dev/null 2>&1; then l=yes; else l=no; fi
  if $as_other cat "$d/box/f" >/dev/null 2>&1; then r=yes; else r=no; fi
  echo "$m list=$l read=$r"
done
rm -rf "$d"
# 700 list=no read=no
# 744 list=yes read=no
# 711 list=no read=yes
# 755 list=yes read=yes
```

#### How the Kernel Decides

The kernel picks **one** class and looks only at that class's three bits.

1. Is the process's user ID the file's owner? Use the **owner** bits, and stop.
2. Otherwise, is the file's group the process's group or one of its supplementary groups? Use the **group** bits, and stop.
3. Otherwise use the **other** bits.

Strictly, Linux compares the **effective** user ID, which is usually the same as the user who started the process. [Topic 31](#31-credentials-and-limits) explains when they differ.

Classes never add up. A file with mode `077` refuses its own owner while letting everyone else in.

> **Diagram:** `t17-decide` — First Matching Class Wins. Owner? → owner bits. Else in the group? → group bits. Else other bits.

The check happens on every directory in the path and then on the file. It happens when the file is **opened**. A process that already holds an open [file descriptor](#16-file-descriptors) keeps its access even if someone later runs `chmod`.

**Root skips the check.** Root may read and write a file with mode `000`. It still cannot execute a file unless at least one `x` bit is set. Other things also stop root, such as a read-only file system or the *immutable* file flag.

> **Analogy** 🎟️
>
> **Picture it — badges at the cinema's doors**
>
> Each door has a card: "owner", "staff group", "anyone else". The doorman reads your badge and picks the **first** line that describes you. He does not then look for a kinder line further down. To reach the back office you must also get through every corridor door on the way. That is `x` on each directory.

> **Interactive animation:** `t17-walk`

Here is the whole rule as a few lines of code, run on the bookings log (`lantern:lantern`, mode `640`).

```javascript
// Goal: apply the one-class rule to one file (root's bypass is left out).
const log = { uid: 1001, gid: 1001, mode: 0o640 };
const people = {
  lantern: { uid: 1001, groups: [1001] },
  asha: { uid: 1002, groups: [1002, 1001] },
  bruno: { uid: 1003, groups: [1003] },
};

function classFor(p, f) {
  if (p.uid === f.uid) return ["owner", 6]; // shift by 6 bits
  if (p.groups.includes(f.gid)) return ["group", 3];
  return ["other", 0];
}

for (const [name, p] of Object.entries(people)) {
  const [cls, shift] = classFor(p, log);
  const bits = (log.mode >> shift) & 7; // only this class's three bits
  console.log(`${name}: ${cls} read=${Boolean(bits & 4)} write=${Boolean(bits & 2)}`);
}
// lantern: owner read=true write=true
// asha: group read=true write=false
// bruno: other read=false write=false
// Cost: a few comparisons for each component of the path.
```

#### Creating Files: umask, chmod and chown

A program that creates a file asks for a mode, commonly `666` for data and `777` for directories and programs. The process's **umask** then removes bits: the result is `requested & ~umask`.

1. **umask `022`** gives files `644` and directories `755`.
2. **umask `027`** gives `640` and `750`: nothing for "other".
3. **umask `077`** gives `600` and `700`: owner only.
4. **It only removes.** A umask never adds `x` to a data file.
5. **Children inherit it.** Set it in the program or in whatever starts the service.
6. **One exception:** a directory with a *default ACL* (a longer permission list, see [topic 72](#72-access-control)) replaces the umask.

> **Diagram:** `t17-umask` — umask Can Only Take Bits Away. Asked `666`, umask `027` → `640`.

Two commands change an existing file.

1. **`chmod`** changes the mode. Only the owner or root may do it. Both `chmod 640 f` and `chmod g+w f` work.
2. **`chown user:group f`** changes owner and group. Only root can give a file to another user. The owner may change the group to another group they belong to.
3. **A symbolic link's own permissions are ignored.** The check uses the target.

```javascript
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "os-"));
const mode = (p) => (fs.statSync(p).mode & 0o777).toString(8);

for (const mask of [0o022, 0o027, 0o077]) {
  process.umask(mask); // affects every file this process creates from now on
  const f = path.join(dir, `f${mask}`), d = path.join(dir, `d${mask}`);
  fs.writeFileSync(f, "B-000417\n"); // Node asks for 666
  fs.mkdirSync(d); // Node asks for 777
  console.log(`umask ${mask.toString(8).padStart(3, "0")}: file ${mode(f)} dir ${mode(d)}`);
}
fs.rmSync(dir, { recursive: true });
// umask 022: file 644 dir 755
// umask 027: file 640 dir 750
// umask 077: file 600 dir 700
```

#### setuid, setgid and the Sticky Bit

A fourth, leading octal digit holds three special bits.

1. **setuid (`4000`)** on a program: it runs with the **file owner's** user ID, whoever starts it. `/usr/bin/passwd` is `-rwsr-xr-x` and owned by root, so you can change your own password although you cannot write `/etc/shadow`. Linux ignores the bit on scripts, and on mounts with the `nosuid` option.
2. **setgid (`2000`)** on a program: it runs with the file's group. On a **directory** it means something else: new files get the directory's group, and new subdirectories get setgid too.
3. **Sticky (`1000`)** on a directory: you may delete or rename a file there only if you own the file or the directory (root may too). `/tmp` is `1777`, shown as `drwxrwxrwt`.

> **Diagram:** `t17-special` — Three Special Bits Change Who You Act As or What You May Remove. `4755` on `passwd`, `2770` on a shared directory, `1777` on `/tmp`.

A setuid root program is a door into root. The person who starts it controls its arguments, environment, open files and working directory. Each such program must treat all of them as hostile. So keep the number small. Changing a file's owner with `chown` clears the setuid bit, so a handed-over file does not silently keep that power.

This demo is harmless: it gives a copy of `id` to user 1001 and lets user 1002 run it.

```bash
d=$(mktemp -d /tmp/os.XXXXXX); chmod 755 "$d"
cp /usr/bin/id "$d/whoami-demo"
chown 1001:1001 "$d/whoami-demo"   # chown first: it would clear setuid
chmod 4755 "$d/whoami-demo"
stat -c '%A %a' "$d/whoami-demo"
as_asha="setpriv --reuid 1002 --regid 1002 --clear-groups"
echo "real user:      $($as_asha "$d/whoami-demo" -ru)"
echo "effective user: $($as_asha "$d/whoami-demo" -u)"
rm -rf "$d"
# -rwsr-xr-x 4755
# real user:      1002
# effective user: 1001
```

The **real** user ID still says who started the program. The **effective** one, used for the permission check, is now the owner's.

#### sudo, Service Accounts and Least Privilege

**Least privilege** means each user and program gets only what its job needs. A bug or a break-in can then do only that much damage.

1. **Do not log in as root.** `sudo command` runs one command as root (or as another user with `-u`) if the rules in `/etc/sudoers` allow it. Edit those rules with `visudo`, which checks the syntax.
2. **sudo asks for your own password** by default, not root's. It remembers you for 5 minutes unless configured otherwise.
3. **sudo logs** successful and failed attempts, and by default starts the command with a new, minimal environment.
4. **`su` is different:** it starts a shell as another user and asks for *that* account's password.
5. **A service account** is a user for a program, not a person. `boxoffice`, `ticketd` and `nightly` run as `lantern` (UID 1001). Its shell is `nologin`, so nobody logs in with it.

> **Diagram:** `t17-least` — A Broken Web Server Reaches Only What Its User Reaches. As root: every file. As `lantern`: its own data, not `/etc/shadow`, not Bruno's home.

The files on lantern-01 follow from this.

1. `/etc/lantern/boxoffice.conf`: `root:lantern`, `640`. The service reads its settings and cannot change them.
2. `/var/lib/lantern/`: `lantern:lantern`, `750`. Only the service writes. Asha can look.
3. `bookings.log` and `seats/screen1.map`: `lantern:lantern`, `640`.

A server that needs a port below 1024 does not have to stay root. Linux can grant just that one power, called a **capability**. A container shows the same idea: "root" inside it usually has only some of root's capabilities and is **not all-powerful**. See [containers](#23-containers-and-vms) and [access control](#72-access-control).

Other systems use other models. Windows gives each process an **access token** and each object an access-control list (a list of who may do what), so there is no nine-bit mode. macOS uses the same UNIX modes and adds further protections, such as System Integrity Protection, that restrict root too.

#### When to Use It & How to Approach Problems with It

You need this topic when you see `EACCES` ("Permission denied") or `EPERM` ("Operation not permitted"), when you set up a service, or when people share a directory. Work in this order.

1. **Who is the process?** Run `id`, or read the `Uid:` and `Groups:` lines of `/proc/PID/status`. Do not assume it is you.
2. **What path, what action?** Read, write, execute, or create and delete (which checks the directory).
3. **Check every step of the path** with `namei -l /var/lib/lantern/bookings.log`. It prints the owner and mode of each part.
4. **Pick the one class** that applies, and read its bits.
5. **If the bits allow it**, look elsewhere: a read-only or `noexec` mount, a `+` after the mode (an ACL), or a security module such as AppArmor or SELinux.
6. **Fix the smallest thing:** usually ownership or group membership, not a wider mode.

```bash
# Who am I, in numbers?  The kernel reports it for every process.
setpriv --reuid 1002 --regid 1002 --groups 1001 \
  grep -E '^(Uid|Gid|Groups):' /proc/self/status | tr -s '\t' ' ' | sed 's/ *$//'
# Uid: 1002 1002 1002 1002
# Gid: 1002 1002 1002 1002
# Groups: 1001
```

The four numbers are the real, effective, saved and file-system IDs. In an ordinary process they are all equal.

- **Strength — Small and fast.** An owner, a group and a few bits per file, checked with a handful of comparisons.
- **Weakness — Only three classes.** "Asha may read, Bruno may write, nobody else" does not fit. Use an ACL or another group.
- **Best Practice — One account per service.** Give it only the files it needs.
- **Anti-Pattern — `chmod 777`.** Every user and every broken program that can reach the file can now change it.

> **Key idea**
>
> A process carries numbers, a file carries numbers, and the kernel checks **one** class: owner, else group, else other. Every directory on the way needs `x`.

> **Tip**
>
> `stat -c '%U:%G %a %n' file` prints owner, group and octal mode on one line. `namei -l path` does it for the whole path.

> **Warning**
>
> Removing write permission from a file does not protect it from deletion. Whoever has `w` and `x` on the directory can delete it or rename another file over it.

> **Interview**
>
> Be ready to explain what `x` means on a directory, why you can delete a read-only file, and how `passwd` changes a root-owned file. Then say why a service should not run as root.

### Questions

1. Who can read and who can append to the bookings log?

The log is `/var/lib/lantern/bookings.log`, `lantern:lantern`, mode `640`, inside a `lantern:lantern` directory of mode `750`. Three processes try to read it and then to append a 64-byte record: `boxoffice` (UID 1001), Asha's shell (UID 1002, also in group 1001) and Bruno's shell (UID 1003).

Predict all six results before you look.

#### 1. Add Up Every Line That Fits **Wrong model**

A tempting reading: "Asha is a staff member, and staff are also 'anyone', so she gets the best of both." Here it gives the right answer by luck, because the "other" digit is `0`. With mode `604` it would claim that Asha, a group member, can read. She cannot: the group class matches first and its digit is `0`.

- **Watch out:** classes are alternatives, never a sum.

#### 2. Pick One Class, Then Test It **Correct rule**

For each process find the first class that fits: `boxoffice` is the owner, Asha is in the group, Bruno is "other". Then read only that digit: `6`, `4`, `0`. The script builds the same layout with the real numbers and tries it.

```bash
d=$(mktemp -d /tmp/os.XXXXXX); chmod 755 "$d"
mkdir "$d/lantern"; : > "$d/lantern/bookings.log"
chown -R 1001:1001 "$d/lantern"
chmod 750 "$d/lantern"; chmod 640 "$d/lantern/bookings.log"

try() { # name, uid, supplementary groups
  run="setpriv --reuid $2 --regid $2 $3"
  if $run cat "$d/lantern/bookings.log" >/dev/null 2>&1; then r=ok; else r=denied; fi
  if $run sh -c 'echo x >> "$1"' sh "$d/lantern/bookings.log" 2>/dev/null; then w=ok; else w=denied; fi
  echo "$1 read=$r append=$w"
}
try boxoffice 1001 --clear-groups
try asha      1002 "--groups 1001"
try bruno     1003 --clear-groups
rm -rf "$d"
# boxoffice read=ok append=ok
# asha read=ok append=denied
# bruno read=denied append=denied
```

Bruno is stopped twice: he has no `x` on the directory, so he never reaches the file.

2. What mode do the nightly job's files get?

`nightly` runs as `lantern`. It creates a report file (asking for `666`), a backup directory (asking for `777`) and a copy of the log (asking for `666`). Asha must be able to read all three. Bruno must read none. Which umask should the job use: `022`, `027` or `077`?

#### 1. Subtract the Digits **Fails on some masks**

Many people compute `666 - 027` and get `637`. The umask does not subtract. It **clears bits**. In the last digit, `6` is read and write, and `7` clears all of it, giving `0`, not `-1` or `7`.

#### 2. Clear the Bits, Digit by Digit **Correct, choose 027**

Write each digit as `r w x` bits and cross out the ones the umask has. For `666` with `027`: owner keeps `6`, group loses write (`6` becomes `4`), other loses everything (`0`). The result is `640`.

```javascript
const apply = (asked, mask) => (asked & ~mask).toString(8).padStart(3, "0");

for (const mask of [0o022, 0o027, 0o077]) {
  const file = apply(0o666, mask), dir = apply(0o777, mask);
  // Digit 1 is the group, digit 2 is everyone else.
  const staff = file[1] >= "4" && dir[1] >= "5";
  const others = file[2] >= "4" && dir[2] >= "5";
  console.log(`${apply(0o777 & mask, 0)}: file ${file}, dir ${dir}, asha=${staff}, bruno=${others}`);
}
// 022: file 644, dir 755, asha=true, bruno=true
// 027: file 640, dir 750, asha=true, bruno=false
// 077: file 600, dir 700, asha=false, bruno=false
```

Only `027` meets both demands. It relies on the files having group `lantern`, which they do because `lantern` is the job's primary group.

- **Tip:** if a file must be private whatever the umask says, ask for `600` when you create it.

3. Seat maps load, but every booking fails

On Friday at 17:40 Asha, who may use `sudo`, restores the seat map from a backup:

```text
sudo cp /tmp/screen1.map.bak /var/lib/lantern/seats/screen1.map.new
sudo mv /var/lib/lantern/seats/screen1.map.new /var/lib/lantern/seats/screen1.map
```

Seat maps still display. Every booking now logs `EACCES: permission denied, open '/var/lib/lantern/seats/screen1.map'`. `boxoffice` runs as `lantern`. Find the cause and repair it before 18:00.

```text
$ stat -c '%U:%G %a %n' /var/lib/lantern/seats/screen1.map
root:root 644 /var/lib/lantern/seats/screen1.map
```

#### 1. chmod 777 **Works, opens the door**

The error says permission, so give everyone every permission. Bookings work again, but now any account that can get into the directory, such as Asha's, can mark sold seats free. The owner is still wrong, and the next restore breaks it again.

- **Watch out:** a "fix" that widens "other" is almost never the fix.

#### 2. Give the File Back to Its Service **Correct, least access**

Read the `stat` line against the rule. The process is UID 1001. The file's owner is root and its group is root, so `lantern` falls into "other", with `r--`: reading works, writing fails.

The cause is the restore. `sudo cp` created a **new** file, owned by root, and `mv` put it in place of the old one.

```bash
d=$(mktemp -d /tmp/os.XXXXXX); chmod 755 "$d"; mkdir "$d/seats"
chown 1001:1001 "$d/seats"; chmod 750 "$d/seats"
umask 022
echo '...X' > "$d/seats/screen1.map"     # created by root, like the restore
as_lantern="setpriv --reuid 1001 --regid 1001 --clear-groups"
book() { if $as_lantern sh -c 'echo X >> "$1"' sh "$d/seats/screen1.map" 2>/dev/null; then echo "book: ok"; else echo "book: denied"; fi; }

stat -c '%u:%g %a' "$d/seats/screen1.map"
book
chown 1001:1001 "$d/seats/screen1.map"; chmod 640 "$d/seats/screen1.map"
stat -c '%u:%g %a' "$d/seats/screen1.map"
book
rm -rf "$d"
# 0:0 644
# book: denied
# 1001:1001 640
# book: ok
```

So the repair is `sudo chown lantern:lantern` and `sudo chmod 640` on the map. Next time run the restore as the service user, `sudo -u lantern cp ...`, so the new file starts with the right owner. The backup must then be readable by `lantern`.

> **Interactive animation:** `t17-q-restore`

---

<a id="18-devices-and-disks"></a>

## 18. Devices, Drivers and Disks

### Theory

- **Memory access** `about 100 ns` <!-- great -->
- **SSD read** `about 0.1 ms` <!-- ok -->
- **Hard-disk random read** `about 10 ms` <!-- bad -->

A **device** is any hardware the computer uses to move or keep data: the SSD, the network card, the keyboard. Programs do not touch hardware. They ask the kernel, and the kernel uses a **driver**: a piece of kernel code that knows how to talk to one kind of device.

Why this exists: thousands of different devices are sold, and `boxoffice` must not know which SSD lantern-01 has. The invariant is **one set of calls for programs, one driver per kind of hardware**. `read()` and `write()` look the same whether the bytes come from a disk or a terminal.

The figures above are typical orders of magnitude, not measurements. Real devices differ widely.

#### How the Kernel Talks to a Device

A device has its own small computer on board, called the **controller**. The kernel talks to it through **registers**: tiny storage slots inside the controller.

1. **Status register.** The driver reads it: "are you busy or done?"
2. **Command register.** The driver writes it: "read this block".
3. **Data register** (or an address in memory). The data to move, or where to put it.

The CPU reaches these registers in one of two ways:

1. **Memory-mapped I/O.** The registers appear at special physical addresses. Ordinary load and store instructions reach the device instead of RAM.
2. **Port I/O.** Special instructions (`in` and `out` on x86) use a separate address space. Only the kernel may run them.

The driver is the only code that knows which register means what. A driver can be built into the kernel or loaded later as a **module**. Drivers are a very large part of a kernel: one older study of Linux counted over 70% of the code.

> **Diagram:** `t18-driver-layers` — One Call, a Different Driver for Each Device. `boxoffice` → `write(fd)` → kernel → disk driver, terminal driver or `null` driver.

A driver runs in kernel mode with full power. A bug in it can stop the whole machine, not only one program. In July 2024 a faulty update to a CrowdStrike security product made its kernel driver read memory out of bounds, and about 8.5 million Windows machines crashed. How monolithic kernels and microkernels differ on this is in [topic 28](#28-kernel-architectures).

#### Waiting for the Device: Polling, Interrupts and DMA

A device is far slower than the CPU. There are three ideas for coping with that.

1. **Polling.** The CPU reads the status register again and again until it says "done". It reacts fast, but the CPU does nothing else.
2. **Interrupts.** The driver starts the request and puts the calling thread to sleep. The CPU runs someone else. When the device is done it sends an **interrupt**: a signal that makes the CPU jump into the driver, which wakes the sleeper. [Topic 3](#3-interrupts-and-boot) explains interrupts.
3. **DMA** (direct memory access). The device copies the data to or from RAM by itself. The CPU only says where, and gets one interrupt at the end. Without DMA the CPU copies every byte through the data register.

DMA and interrupts work together: DMA moves the data, the interrupt says it has arrived. DMA does not make the CPU cost zero, because it still sets up the request and handles the completion.

> **Diagram:** `t18-poll-vs-interrupt` — Sleeping Frees the CPU While the Disk Works. Polling keeps cpu0 busy checking; with an interrupt and DMA cpu0 runs `ticketd`.

Interrupts are not always better. Each one costs a switch into the kernel and often a task switch. If a device answers in a few microseconds, polling can be cheaper. A flood of network packets can also keep a CPU busy handling interrupts only. So Linux network drivers switch to polling under load, and some devices group several completions into one interrupt. [Topic 26](#26-interrupts-in-depth) goes into this.

#### Device Files in /dev: Block and Character

Linux shows most devices as special files in `/dev`. You open them and call `read()` and `write()` like any file.

1. **Block device.** Stores data in fixed-size blocks that you can address in any order. Disks and SSDs. It goes through the kernel's block layer and page cache. `ls -l` shows `b`.
2. **Character device.** A stream of bytes with rules set by the driver. Terminals, `/dev/null`. `ls -l` shows `c`.
3. **Network interfaces** are the exception: they have no file in `/dev`. Programs use sockets.

A device file holds no data. It holds a type (`b` or `c`) and two numbers. The **major** number picks the driver and the **minor** number picks which device that driver should use. On the course's test machine the disk `/dev/vda` is block device 254,0. On other machines a disk has a name such as `/dev/sda` or `/dev/nvme0n1`.

> **Diagram:** `t18-device-node` — A Device File Is Only a Type and Two Numbers. `/dev/null` → character, major 1, minor 3 → the memory driver.

Four character devices are used every day. All have major number 1:

1. **`/dev/null`** (1,3). Writes are thrown away. Reads return end of file at once.
2. **`/dev/zero`** (1,5). Reads return zero bytes for ever.
3. **`/dev/full`** (1,7). Writes fail with "no space left" (`ENOSPC`). Use it to test error handling.
4. **`/dev/urandom`** (1,9). Reads return random bytes. `/dev/random` (1,8) is the older twin. Since Linux 5.6 it blocks only during early boot. New code should prefer the `getrandom()` system call; in Node.js use `node:crypto`.

```javascript
const fs = require("node:fs");

// A device file has no contents: stat() gives its type and two numbers.
for (const path of ["/dev/null", "/dev/zero", "/dev/full", "/dev/urandom"]) {
    const st = fs.statSync(path);
    console.log(path, st.isCharacterDevice(), st.rdev >> 8, st.rdev & 255);
}
// /dev/null true 1 3
// /dev/zero true 1 5
// /dev/full true 1 7
// /dev/urandom true 1 9

const buf = Buffer.alloc(8, 0xff);
console.log(fs.readSync(fs.openSync("/dev/null", "r"), buf));    // 0   (end of file)
console.log(fs.readSync(fs.openSync("/dev/zero", "r"), buf), buf.every((b) => b === 0));  // 8 true
try {
    fs.writeSync(fs.openSync("/dev/full", "w"), "B-000417");
} catch (err) {
    console.log(err.code);    // ENOSPC
}
```

Who creates these files? The kernel fills `/dev` as drivers register devices, and a background service (udev on most distributions) sets owners and permissions. The same devices are described as a tree under `/sys`.

#### The Path of a Read

`boxoffice` reads the seat map of Screen 1. In overview, the request goes down these layers:

1. **System call.** `read()` enters the kernel ([topic 2](#2-system-calls)).
2. **File system.** The kernel finds which file the descriptor means.
3. **Page cache.** The kernel keeps recently used file data in free RAM. If the bytes are there (a **hit**), it copies them to the program. The disk is not touched.
4. On a **miss**, the file system translates "this part of the file" into "these blocks of the disk".
5. **Block layer.** It queues the request and may merge it with neighbouring ones ([topic 63](#63-block-layer)).
6. **Driver.** It writes the request where the device can see it and tells the device to start.
7. **Device.** It copies the blocks into RAM with DMA, then raises an interrupt.
8. The kernel wakes the thread and copies the bytes into the program's buffer.

> **Diagram:** `t18-read-path` — A Cache Hit Stops Early; a Miss Goes All the Way Down. `read()` → page cache → hit: copy back. Miss: file system → block layer → driver → SSD.

> **Analogy** 📚
>
> **Picture it — the library counter**
>
> You never walk into the store room (the hardware). You ask at the counter (the system call). If the book is on the trolley behind the desk (the page cache), you get it at once. If not, a runner who knows that store room (the driver) fetches it and rings a bell when back (the interrupt).
>
> Track two things: how far down the request has to go, and who is asleep while it is there.

> **Interactive animation:** `t18-read-flow`

You can see hits and misses from inside a program. In `/proc/self/io`, `rchar` counts bytes your program asked for, and `read_bytes` counts bytes that had to come from storage.

```javascript
const fs = require("node:fs");
const counter = (name) =>
    Number(fs.readFileSync("/proc/self/io", "utf8").match(new RegExp(`^${name}: (\\d+)`, "m"))[1]);

const size = 1024 * 1024;
fs.writeFileSync("seats.bin", Buffer.alloc(size, "."));   // now in the page cache

const asked = counter("rchar");
const fromDisk = counter("read_bytes");
fs.readFileSync("seats.bin");

console.log(counter("rchar") - asked >= size);     // true   (we asked for 1 MiB)
console.log(counter("read_bytes") - fromDisk);     // 0      (none of it came from the disk)
fs.rmSync("seats.bin");
```

A thread that waits for a disk sleeps in a state that `ps` shows as `D` (uninterruptible sleep). A signal, even `kill -9`, normally takes effect only when the wait ends. Many processes stuck in `D` point to slow or broken storage. Check the kernel log with `dmesg` for I/O errors. The program itself sees such an error as `EIO`.

In Node.js, file reads run on the libuv thread pool (4 threads), so the event loop keeps serving while one thread waits. See [topic 41](#41-event-loops-and-thread-pools).

#### Buffers on the Way

Data does not go straight from your variable to the disk. It waits in several places.

1. **Program buffer.** Memory inside your process: a C `FILE*`, a Node stream, your own array of log lines. If the process dies, it is lost.
2. **Page cache.** Kernel memory. After `write()` returns, the data is here and other programs can read it. It survives a program crash, not a power cut.
3. **Device cache.** Memory inside the drive. Many drives keep it only while powered.
4. **Storage.** Flash cells or magnetic platters.

> **Diagram:** `t18-buffer-layers` — Each Stop on the Way Down Survives a Different Failure. program buffer → page cache → device cache → storage.

`fsync()` asks the kernel to push a file through the page cache and the device cache to storage. It costs time, so programs call it only when the data matters. [Topic 19](#19-safe-writes) covers it.

```javascript
const fs = require("node:fs");
const { spawnSync } = require("node:child_process");

// The child keeps one line in its own memory and hands one to the kernel.
const child = `
  const fs = require("node:fs");
  const mine = ["booking kept in the program\\n"];          // program buffer
  fs.writeFileSync("log.txt", "booking handed to the kernel\\n");  // page cache
  process.kill(process.pid, "SIGKILL");                    // dies before using 'mine'
`;
const result = spawnSync(process.execPath, ["-e", child]);
console.log(result.signal);                             // SIGKILL
process.stdout.write(fs.readFileSync("log.txt", "utf8"));  // booking handed to the kernel
fs.rmSync("log.txt");
```

#### Hard Disks and SSDs

A **hard disk** (HDD) has spinning platters and a moving arm. Reading a random block means waiting for two things:

1. **Seek.** The arm moves to the right track. A typical desktop figure is about 9 ms.
2. **Rotation.** The platter turns until the block passes under the head. At 7200 rpm one turn takes 8.33 ms, so half a turn on average is 4.17 ms.
3. **Transfer.** Reading the bytes. For 4 KiB at 150 MB/s this is only 0.027 ms.

An **SSD** has no moving parts. It keeps data in flash memory, read and written in **pages** of a few KiB. A page cannot be overwritten in place: a much larger **erase block** must be erased first. A controller inside the SSD hides this. **NVMe** is the modern way to connect an SSD: over PCIe, with many request queues. Flash and disk scheduling are in [topic 62](#62-disks-and-disk-scheduling).

```javascript
// One random 4 KiB read on a 7200 rpm disk (typical figures, not measured).
const seekMs = 9;
const rotationMs = (60000 / 7200) / 2;          // half a turn on average
const transferMs = (4096 / 150e6) * 1000;
const total = seekMs + rotationMs + transferMs;

console.log(rotationMs.toFixed(2));             // 4.17
console.log(total.toFixed(2));                  // 13.19   (ms per read)
console.log(Math.round(1000 / total));          // 76      (reads per second)
console.log((1000 * total / 1000).toFixed(1));  // 13.2    (seconds for 1000 random reads)
// The same 4,000 KiB in one run: one seek, one wait, then only transfer.
console.log((seekMs + rotationMs + 1000 * transferMs).toFixed(1));  // 40.5   (ms)
```

> **Diagram:** `t18-random-vs-sequential` — On a Hard Disk, Random Reads Pay for the Arm Every Time. 1000 random 4 KiB reads take about 13.2 s; the same bytes in one run about 40.5 ms.

So **random I/O** (small reads in scattered places) was painfully slow, and much software was designed to read and write in long runs. SSDs remove the seek and the rotation, so random reads are far cheaper. Sequential and large requests are still faster than small scattered ones. Do not assume the two are equal.

Typical time for one random read: a hard disk, about 3–12 ms; an SSD, about 0.05–0.2 ms for consumer drives. RAM, about 100 ns, is still roughly a thousand times faster than an SSD.

#### Looking at Disks: lsblk, df and iostat

1. **`lsblk`** lists block devices: name, major and minor numbers, size, where mounted.
2. **`df -h`** shows used and free space per mounted file system. `df -i` shows **inodes** (one per file). A disk with free space but no free inodes also says "No space left" ([topic 15](#15-files-and-inodes)).
3. **`iostat -dx 1`** (from the `sysstat` package) shows traffic per device. The first report is an average since boot, so read the later ones.
   - `r/s`, `w/s`: requests per second.
   - `r_await`, `w_await`: milliseconds per request, queueing included.
   - `aqu-sz`: average number of requests waiting or in service.
   - `%util`: share of time the device had a request. On SSDs, which work on many requests at once, 100% does not mean it is full.

```bash
lsblk -d -o NAME,MAJ:MIN,SIZE,TYPE /dev/vda
df -h --output=size,used,avail,pcent /
df --output=itotal,iused,ipcent /
# One captured run on the course's test machine:
# NAME MAJ:MIN SIZE TYPE
# vda  254:0   256G disk
#  Size  Used Avail Use%
#  252G   14G   56G  20%
#   Inodes  IUsed IUse%
# 16777216 271651    2%
```

Raw device files bypass file permissions: whoever can read `/dev/vda` can read every file on it. So only root (and on many systems a `disk` group) may open them. Treat access to a disk device like root access.

Windows has drivers and device objects too, but no `/dev` tree; its null device is called `NUL`. macOS has a `/dev` directory with `/dev/null` and `/dev/zero`.

#### When to Use It & How to Approach Problems with It

Use this topic when a program is "slow on I/O", a disk is "full", or a device "is not there".

1. **Slow.** Ask first: does the request reach the device at all? A cached read is memory speed.
2. **Watch the device.** Run `iostat -dx 1`. High `await` means each request is slow or queued.
3. **Look at the pattern.** Many small scattered requests? Batch them, or read in long runs.
4. **Stuck.** Look for `D` state with `ps -eo pid,stat,comm`, then read `dmesg`.
5. **Full.** Run `df -h` and `df -i`.
6. **Strange device file.** Run `ls -l` on it: check the letter `b` or `c`, the two numbers and the permissions.

- **Best Practice — Let the cache work.** Keep free RAM available; it makes repeated reads cheap.
- **Best Practice — Write in larger runs.** One 64 KiB write costs less than a thousand 64-byte writes.
- **Anti-Pattern — Polling in your own program.** A loop that keeps asking "is it done?" burns a core. Use blocking calls or events.
- **Anti-Pattern — Treating 100% util as full.** On an SSD, check latency (`await`) before you buy a new disk.

> **Key idea**
>
> Programs make the same few calls for every device. The driver does the hardware-specific work, and a sleeping thread plus an interrupt lets the CPU do other work while the device is busy.

> **Tip**
>
> Send unwanted output to `/dev/null`, and test your disk-full handling with `/dev/full` without filling a real disk.

> **Warning**
>
> Writing to the wrong block device overwrites the file system directly, with no file permission or recycle bin to save you. Check the name with `lsblk` before any command that writes to `/dev/...`.

> **Interview**
>
> "What happens when a program calls `read()`?" Walk down the layers, say where a cache hit returns early, and say who sleeps and who wakes it. "When is polling better than interrupts?" When the device answers faster than the cost of sleeping and waking.

### Questions

1. What does the CPU do while nightly waits for the disk?

At 02:00 `nightly` (PID 5300) reads a block of `bookings.log` that is not cached. Suppose the disk needs 10 ms. `ticketd` has a ticket to render (40 ms of CPU) and only cpu0 is free. What happens in those 10 ms with each way of waiting?

#### 1. Spin on the Status Register **Burns a core**

Picture someone asking "ready?" without a pause. It is the easiest to write. But cpu0 is busy for the whole wait and `ticketd` cannot use it. The snippet copies the idea inside one program: a second thread plays the device and finishes after 200 ms.

```javascript
// Goal: measure the CPU time spent while waiting by polling.
// Steps: start a fake device, then check its flag in a tight loop.
const { Worker } = require("node:worker_threads");
const flag = new Int32Array(new SharedArrayBuffer(4));
const device = new Worker(`
  const { workerData, parentPort } = require("node:worker_threads");
  parentPort.once("message", () => {
    Atomics.wait(workerData, 0, 0, 200);   // "the disk is working"
    Atomics.store(workerData, 0, 1);
  });
  parentPort.postMessage("ready");
`, { eval: true, workerData: flag });

device.once("message", () => {
    const start = process.cpuUsage();
    device.postMessage("go");
    while (Atomics.load(flag, 0) === 0) {}   // poll until done
    const cpuMs = process.cpuUsage(start).user / 1000;
    console.log(cpuMs > 80);    // true   (most of the 200 ms was spent asking)
});
// Cost: one whole core for the whole wait.
```

- **Watch out:** polling is right only when the answer comes very soon.

#### 2. Sleep Until the Interrupt **Core free for others**

Here the waiter leaves its number and goes to sleep. The kernel does this inside `read()`: the thread sleeps, `ticketd` gets cpu0, and the device's interrupt wakes the reader. `ticketd` gets 10 ms of its 40 ms done for free.

```javascript
// Same fake device, but the waiting thread sleeps until it is woken.
const { Worker } = require("node:worker_threads");
const flag = new Int32Array(new SharedArrayBuffer(4));
const device = new Worker(`
  const { workerData, parentPort } = require("node:worker_threads");
  parentPort.once("message", () => {
    Atomics.wait(workerData, 0, 0, 200);
    Atomics.store(workerData, 0, 1);
    Atomics.notify(workerData, 0);       // the "interrupt": wake the sleeper
  });
  parentPort.postMessage("ready");
`, { eval: true, workerData: flag });

device.once("message", () => {
    const start = process.cpuUsage();
    device.postMessage("go");
    Atomics.wait(flag, 0, 0, 5000);      // sleep, with a safety timeout
    const cpuMs = process.cpuUsage(start).user / 1000;
    console.log(Atomics.load(flag, 0));  // 1
    console.log(cpuMs < 80);             // true   (asleep, so almost no CPU)
});
// Cost: one sleep and one wake-up per request.
```

> **Interactive animation:** `t18-q-wait`

2. How long does nightly need to read 2 GB?

`nightly` reads about 2 GB (take 2,000,000,000 bytes). Compare reading it as random 4 KiB requests, one at a time, with reading it from start to end. Use a hard disk with 13.19 ms per random read and 150 MB/s, and an SSD that takes 0.1 ms per random read (an assumed typical figure).

#### 1. Random 4 KiB Reads **About 107 minutes on HDD**

Count the requests first, then multiply by the time of one. This is the pattern you get when a program jumps around a large file.

```javascript
const bytes = 2e9;
const reads = Math.ceil(bytes / 4096);
console.log(reads);                                  // 488282
console.log(Math.round(reads * 13.19 / 1000 / 60));  // 107   (minutes, hard disk)
console.log(Math.round(reads * 0.1 / 1000));         // 49    (seconds, SSD)
```

- **Watch out:** the SSD is over 100 times faster here, yet 49 s of waiting is still a lot.

#### 2. One Sequential Read **About 13 seconds on HDD**

A log is read from start to end anyway. Then the arm stays put, and only the transfer speed counts.

```javascript
const bytes = 2e9;
console.log((bytes / 150e6).toFixed(1));   // 13.3   (seconds, hard disk)
```

The kernel also reads ahead when it sees sequential access, so data is often cached before `nightly` asks. `nightly`'s 6 minutes of CPU are then far more than its disk time.

- **Tip:** an append-only log is friendly to every kind of disk.

3. Why is the disk filling through /dev/null?

A cleanup script run as root on a test copy of lantern-01 removed `/dev/null`. The next program that wrote to it created an ordinary file of that name. Now free space keeps shrinking, and `cat /dev/null` prints old log lines. `ls -l /dev/null` starts with `-` and not `c`.

The snippets rehearse this in a scratch folder. They need root (`mknod` needs the `CAP_MKNOD` capability).

#### 1. Empty the File **Fills up again**

Truncating frees the space, so it looks fixed. But the name is still an ordinary file, and it keeps whatever is written to it.

```bash
cd "$(mktemp -d)"
echo "old log line" > null              # the broken "null": an ordinary file
: > null                                # empty it
echo "more noise" > null
stat -c '%F' null                       # regular file
cat null                                # more noise
rm null
```

#### 2. Recreate the Device File **Correct repair**

Make a character device with the right numbers, 1 and 3, readable and writable by everyone. On the real system the command is `mknod -m 666 /dev/null c 1 3` after removing the file.

```bash
cd "$(mktemp -d)"
mknod -m 666 null c 1 3                 # character device, major 1, minor 3
echo "more noise" > null                # the driver throws it away
stat -c '%F %t,%T %a' null              # character special file 1,3 666
wc -c < null                            # 0
rm null
```

- **Tip:** `stat` prints the two numbers in hexadecimal; for 1 and 3 that looks the same.

> **Interactive animation:** `t18-q-devnull`

---

<a id="19-safe-writes"></a>

## 19. Saving Data Safely: The Page Cache, fsync and Journaling

### Theory

- **Old dirty data is written after** `30 s` <!-- ok -->
- **Flusher wakes every** `5 s` <!-- ok -->
- **ext4 journal commit** `5 s` <!-- ok -->
- **One fsync (story figure)** `2 ms` <!-- good -->

When `boxoffice` calls `write()` to record a booking, the call returns almost at once. The booking is **not on the SSD yet**. It sits in RAM, in the kernel's **page cache**: a store of file contents, kept in blocks of memory called pages (4 KiB each on lantern-01). The kernel writes it to disk later.

This makes writes fast and lets the kernel combine many small writes into one. The price is a gap: if the power fails inside the gap, the booking is gone, although `write()` reported success.

The one rule to keep: **data is safe against a power cut only after `fsync` (or `fdatasync`) has returned without an error**. A new or renamed file also needs an `fsync` of its directory.

> **Analogy** 📮
>
> **Picture it — the out-tray on the box office desk**
>
> You drop a booking slip into the tray and serve the next customer. A runner empties the tray into the safe now and then. If the building burns first, the slips in the tray are lost. `fsync` means walking to the safe yourself and waiting until the door is shut.
>
> Track one thing in your head for every record: is it in the tray (RAM) or in the safe (disk)?

> **Interactive animation:** `t19-booking-save`

#### The Page Cache: Where write() Stops

A `write()` to a normal file does this:

1. It copies your bytes from the program's buffer into page-cache pages.
2. It marks those pages **dirty**: changed in RAM, not yet written to disk.
3. It returns the number of bytes copied.

Any program that reads the file now gets the new bytes, because reads look in the same cache. So "I can read it back" says nothing about the disk. `close()` does not force the data out either.

> **Diagram:** `t19-write-path` — write() Ends in RAM. Booking → program buffer → dirty page in the page cache → (later) drive → flash.

The kernel shows the total of dirty pages in `/proc/meminfo`. Write 64 MiB and watch the number go up, then down after `fsync`.

```javascript
const fs = require("node:fs");
const dirtyMiB = () =>
    Number(fs.readFileSync("/proc/meminfo", "utf8").match(/^Dirty:\s+(\d+)/m)[1]) / 1024;

const fd = fs.openSync("report.tmp", "w");
const start = dirtyMiB();
fs.writeSync(fd, Buffer.alloc(64 * 1024 * 1024, "x")); // returns: bytes are in RAM
const written = dirtyMiB();
fs.fsyncSync(fd);                                      // wait for the disk
const synced = dirtyMiB();

console.log("dirty grew by over 40 MiB:", written - start > 40);
console.log("fsync brought it down by over 40 MiB:", written - synced > 40);
// dirty grew by over 40 MiB: true
// fsync brought it down by over 40 MiB: true
fs.closeSync(fd);
fs.unlinkSync("report.tmp");
```

#### Writeback and What a Crash Can Lose

Writing dirty pages to disk is called **writeback**. Kernel threads called **flushers** do it. Four settings in `/proc/sys/vm` control when. These are the defaults:

1. `dirty_expire_centisecs = 3000`: a page that has been dirty for more than 30 s is old enough to write.
2. `dirty_writeback_centisecs = 500`: the flushers wake every 5 s to look for old pages.
3. `dirty_background_ratio = 10`: when dirty pages pass 10% of available memory, flushers start at once.
4. `dirty_ratio = 20`: past 20%, the program that is writing must do writeback itself, so it slows down.

So on a quiet evening a booking can stay only in RAM for about 30 to 35 seconds.

> **Diagram:** `t19-writeback-timeline` — A Quiet Write Waits About 30 Seconds in RAM. Write at 0 s → flushers skip it while young → written after 30 s.

What you lose depends on **what** fails:

1. **Your program crashes** (even `kill -9`). The page cache belongs to the kernel, so data that `write()` accepted is still there and will be written. Data still in your program's own buffer is lost.
2. **The kernel crashes or the power fails.** Everything still dirty in RAM is lost.
3. **The disk itself fails.** `fsync` cannot help. You need a backup.

> **Diagram:** `t19-what-survives` — What Survives Depends on What Failed. Program crash keeps the page cache; power cut empties RAM.

```javascript
const fs = require("node:fs");
const { spawnSync } = require("node:child_process");

// The child writes a booking, then kills itself. No close, no fsync.
const child = `
  const fs = require("node:fs");
  const fd = fs.openSync("bookings.log", "a");
  fs.writeSync(fd, "B-000417 F7 Mira\\n");
  process.kill(process.pid, "SIGKILL");
`;
const result = spawnSync(process.execPath, ["-e", child]);

console.log("child ended by:", result.signal);       // child ended by: SIGKILL
console.log(fs.readFileSync("bookings.log", "utf8").trim()); // B-000417 F7 Mira
// The kernel kept the bytes. A power cut at this moment could still lose them.
```

#### Reading Through the Cache

Reads use the same cache. The first read of a file fetches its blocks from disk and keeps them in pages. The kernel also reads a little ahead when it sees you reading in order (**readahead**). The next read copies from RAM and never touches the disk.

This is why `nightly` can be slow on its first pass over the bookings log and much faster on a second pass. It also explains why a healthy Linux machine shows little "free" memory: spare RAM holds cached files. The kernel can drop clean pages when programs need room, so read `MemAvailable`, not `MemFree` (see [topic 14](#14-memory-in-practice)).

> **Diagram:** `t19-cached-read` — The Second Read Never Reaches the Disk. First read: disk → cache → program. Second read: cache → program.

`/proc/self/io` has a counter, `read_bytes`, of bytes really fetched from storage. `dd` with `iflag=nocache` asks the kernel to drop one file from the cache, so we can see a cold read and a warm read.

```bash
dd if=/dev/zero of=log.bin bs=1M count=8 conv=fsync status=none
dd if=log.bin iflag=nocache count=0 status=none   # drop this file from the cache

cat > twice.js <<'JS'
const fs = require("node:fs");
const fetched = () => Number(fs.readFileSync("/proc/self/io", "utf8").match(/^read_bytes: (\d+)/m)[1]);
for (const name of ["first", "second"]) {
    const before = fetched();
    fs.readFileSync("log.bin");
    console.log(name, "read fetched", (fetched() - before) / 1048576, "MiB from disk");
}
JS
node twice.js
# first read fetched 8 MiB from disk
# second read fetched 0 MiB from disk
rm log.bin twice.js
```

#### fsync and fdatasync: Asking for Durability

**Durable** means "still there after a power cut". You ask for it with a system call:

1. `fsync(fd)`: writes the file's dirty data **and** its metadata (size, times and so on) to the device, tells the drive to empty its own cache, and blocks until the drive reports success.
2. `fdatasync(fd)`: the same, but skips metadata that is not needed to read the data back, such as the modification time. A changed file size is still saved.
3. Opening with `O_SYNC` or `O_DSYNC`: every `write()` then behaves as if followed by `fsync` or `fdatasync`.

In Node these are `fs.fsyncSync`, `fs.fdatasyncSync`, `filehandle.sync()` and the `flush: true` option of `writeFileSync`.

The cost is waiting for hardware. In the story a booking takes 5 ms of CPU and then one `fsync` of about 2 ms. One writer doing one `fsync` after another cannot pass 500 per second. Several bookings written before one shared `fsync` share that 2 ms; [topic 59](#59-durable-writes) covers this **group commit**.

A synchronous `fsync` in `boxoffice` also stops its event loop for those 2 ms. Prefer the asynchronous form, which waits in the thread pool.

```javascript
const fs = require("node:fs");
const record = Buffer.alloc(64, "b");

function timeMs(syncEach) {
    const fd = fs.openSync(syncEach ? "safe.log" : "fast.log", "a");
    const start = process.hrtime.bigint();
    for (let i = 0; i < 200; i++) {
        fs.writeSync(fd, record);
        if (syncEach) fs.fdatasyncSync(fd); // wait for the disk every time
    }
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    fs.closeSync(fd);
    return ms;
}

const fast = timeMs(false);
const safe = timeMs(true);
console.log("waiting for the disk is over 5x slower:", safe > 5 * fast);
// waiting for the disk is over 5x slower: true
fs.unlinkSync("fast.log");
fs.unlinkSync("safe.log");
```

The course's test machine is a virtual machine with drive cache barriers turned off, so do not take its timings as real hardware figures.

`fsync` can fail. Treat that as "the data may be lost". Calling it again and getting success does not prove the old data arrived. [Topic 59](#59-durable-writes) explains why.

#### Replacing a File Safely

Sometimes you must rewrite a whole file, for example `bookings.log` after removing a refunded booking. Opening it with `"w"` empties it first. A crash at that point leaves an empty or half-written file.

Use four steps instead:

1. **Write** the new content to a temporary file in the **same directory**.
2. **`fsync` the temporary file**, so its content is on disk.
3. **`rename`** it over the old name. Anyone opening the name gets the old file or the new one, never a mixture.
4. **`fsync` the directory**, so the new name is on disk.

> **Diagram:** `t19-safe-replace` — Four Steps Keep One Whole File at Every Moment. Write `.tmp` → fsync file → rename → fsync directory.

```javascript
const fs = require("node:fs");
const path = require("node:path");

function replaceFile(target, text) {
    const tmp = target + ".tmp";                    // same directory as the target
    fs.writeFileSync(tmp, text, { flush: true });   // steps 1 and 2: write, fsync
    fs.renameSync(tmp, target);                     // step 3: swap the name
    const dir = fs.openSync(path.dirname(target), "r");
    fs.fsyncSync(dir);                              // step 4: persist the name
    fs.closeSync(dir);
}

fs.writeFileSync("bookings.log", "F7 Mira\nF8 Dev\n");
const oldReader = fs.openSync("bookings.log", "r"); // nightly is still reading
replaceFile("bookings.log", "F7 Mira\n");

console.log(JSON.stringify(fs.readFileSync("bookings.log", "utf8")));
// "F7 Mira\n"
console.log(JSON.stringify(fs.readFileSync(oldReader, "utf8")));
// "F7 Mira\nF8 Dev\n"   (the old file lives on until it is closed)
fs.closeSync(oldReader);
```

Details that matter:

1. `rename` is **atomic** (all or nothing) for programs running now. That alone does not make it durable: steps 2 and 4 do.
2. The temporary file must be on the same file system, or `rename` fails with `EXDEV`.
3. The result is a **new file**, so it has the temporary file's owner and permissions. Set them before the rename.
4. ext4 has a safety net, `auto_da_alloc` (on by default), that pushes out the new data when it sees a replace-by-rename. It is a mitigation for careless programs, not a promise. Keep the `fsync`.

#### O_APPEND: Adding to a Log

A log only grows. Open it with `O_APPEND` (flag `"a"` in Node, `>>` in the shell). Before every `write()`, the kernel moves to the current end of the file, and the move and the write are **one atomic step**. Two writers cannot land on the same spot.

Without it, each opener keeps its own position and they overwrite each other.

> **Diagram:** `t19-append` — O_APPEND Stops Writers Overwriting Each Other. Two writers at offset 0 → one record lost; with append → both kept.

```javascript
const fs = require("node:fs");

function twoWriters(flag) {
    fs.writeFileSync("bookings.log", "");
    const a = fs.openSync("bookings.log", flag); // boxoffice
    const b = fs.openSync("bookings.log", flag); // a second program
    fs.writeSync(a, "F7 Mira\n");
    fs.writeSync(b, "F8 Dev\n");
    fs.closeSync(a);
    fs.closeSync(b);
    return JSON.stringify(fs.readFileSync("bookings.log", "utf8"));
}

console.log("r+ :", twoWriters("r+")); // r+ : "F8 Dev\n\n"
console.log("a  :", twoWriters("a"));  // a  : "F7 Mira\nF8 Dev\n"
```

`O_APPEND` decides **where** the bytes go. It does not make them durable, and it does not promise that a record is never cut short (a full disk or a crash can do that). On NFS, a network file system, it does not protect concurrent writers. Fixed 64-byte records, as in `bookings.log`, make a cut-off tail easy to spot.

#### Why File Systems Journal

Appending one new block to a file changes three things on an ext4-like disk:

1. The **data block**: your bytes.
2. The **inode**: the file's record of its size and which blocks it uses.
3. The **block bitmap**: the map of which blocks are taken.

The drive may complete them in any order. If power fails after only some, the file system contradicts itself: for example, the inode points to a block that the bitmap calls free, so another file may get it too.

> **Diagram:** `t19-three-writes` — A Crash Between Three Writes Leaves Contradictions. Data, inode, bitmap: each partial mix has its own damage.

A **journaling** file system first writes a note of the changes into a reserved area, the **journal**, then a **commit record** that says "this note is complete". Only after that does it change the real places. After a crash it replays complete notes and throws away incomplete ones. This takes far less time than checking the whole disk with `fsck`.

ext4 by default uses `data=ordered`:

1. Write the data blocks to their real places.
2. Write the changed metadata (inode, bitmap) to the journal.
3. Write the commit record.
4. Later, copy the metadata to its real places (**checkpoint**).

A commit happens at least every 5 s (`commit=` mount option). The order means a committed inode does not point at blocks whose data never arrived, so you do not see another user's old bytes.

> **Diagram:** `t19-journal-order` — ext4 Ordered Mode: Data First, Then the Metadata Note, Then the Commit.

What journaling does **not** do:

1. It protects the file system's **structure**. In the default mode your data is not in the journal.
2. It does not keep recent writes. Because ext4 picks disk blocks late (**delayed allocation**), data still waiting for writeback is lost even after several commits.
3. It does not make your multi-write update all-or-nothing. Half a booking update can survive.
4. It does not protect against disk failure or `rm`. That needs a backup.

Other modes and systems: `data=writeback` drops the ordering, so recently written files may show stale data after a crash. `data=journal` also journals your data; it is deprecated (Linux 7.3 warns, removal is planned for January 2028). [Topic 58](#58-crash-consistency) covers these designs in depth.

- **Windows:** the matching call is `FlushFileBuffers`. NTFS journals its metadata.
- **macOS:** `fsync` may leave data in the drive's own cache. Programs that need more use `fcntl` with `F_FULLFSYNC`. Its APFS file system copies on write instead of journaling.

#### When to Use It & How to Approach Problems with It

Recognise the problem by the question "what if the power fails right after this line?".

1. **"We told the customer yes."** A booking or payment must survive. Call `fdatasync` before you reply.
2. **"The config or state file came back empty."** Someone rewrote it in place or renamed without syncing. Use the four steps.
3. **"Several programs append to one log."** Open with `O_APPEND` and write each record in one `write()` call.
4. **"The job is slow only the first time."** That is a cold page cache, not a bug.
5. **"It is only a cache or a report we can rebuild."** Skip `fsync`. Losing it costs little.

The recipe for any file you write:

1. Say what may be lost: nothing, the last few seconds, or the whole file.
2. Choose: append to a log, or replace the whole file.
3. Add the syncs that choice needs, including the directory for new or renamed files.
4. Check the result of every call, including `fsync` and `close`.
5. Decide what startup does with a half-written tail or a leftover `.tmp` file.

- **Best Practice — Sync before you promise.** Reply to Mira only after `fdatasync` succeeds.
- **Best Practice — Temp, sync, rename, sync.** Use it for every whole-file rewrite.
- **Anti-Pattern — Trusting close.** A successful `close()` does not mean the data is on disk.
- **Anti-Pattern — Sync after every tiny write.** A debug log does not need it, and it is far slower.

> **Key idea**
>
> `write()` promises that the kernel has your bytes. Only a successful `fsync` promises that the disk has them. Names are data too: sync the directory.

> **Tip**
>
> Run `strace -f -y -e trace=openat,write,fsync,fdatasync,rename node app.js` to see whether a program really syncs, and what.

> **Warning**
>
> In 2009, programs that replaced files by write and rename without `fsync` found **zero-length files** after crashes on ext4. The name had been committed before the data was written.

> **Warning**
>
> Journaling is not a backup, and `data=ordered` is not a promise about your latest writes.

> **Interview**
>
> "Is the data on disk when `write()` returns?" Say no, explain the page cache, then give the replace recipe with both `fsync` calls. Follow-ups: the difference between `fsync` and `fdatasync`, and what journaling protects.

### Questions

1. The power fails ten seconds after Mira books F7

`boxoffice` appends Mira's 64-byte record to `bookings.log` at 18:00:00 and replies "Seat F7 is yours". The machine is otherwise quiet. At 18:00:10 the power fails. After reboot, is the booking there?

#### 1. Reply Right After write() **Can lose the booking**

Picture the record in the out-tray. It is 10 s old, and the flushers leave pages alone until they are 30 s old. Nothing else forced it out, so the safe answer is: it may well be gone. `kill -9` on `boxoffice` would not have lost it, which is why testing with `kill` gives false comfort.

```javascript
// Model of one record: where is it when the power fails?
function afterPowerCut({ ageSeconds, synced }) {
    if (synced) return "kept";
    return ageSeconds < 30 ? "lost" : "probably written";
}
console.log(afterPowerCut({ ageSeconds: 10, synced: false })); // lost
// A model only: a journal commit or memory pressure can write data earlier.
```

- **Watch out:** "I read it back and it was there" only proves it was in the cache.

#### 2. fdatasync Before Replying **Safe, about 2 ms**

The promise to Mira must not come before the disk has the record. `fdatasync` is enough: the new file size is saved, and unneeded times are skipped. The log already exists, so the directory needs no sync.

```javascript
const fs = require("node:fs/promises");

// Append, wait for the disk, and only then report success.
async function book(line) {
    const file = await fs.open("bookings.log", "a");
    try {
        await file.writeFile(line);
        await file.datasync();       // about 2 ms in the story, off the event loop
        return "Seat F7 is yours";
    } finally {
        await file.close();
    }
}

book("B-000417 F7 Mira\n").then(console.log); // Seat F7 is yours
// Cost: one disk wait per booking. If datasync throws, do not confirm.
```

- **Tip:** create `bookings.log` once at set-up, then `fsync` its directory once.

> **Interactive animation:** `t19-q-power-cut`

2. The seat map came back empty

After a power cut, `/var/lib/lantern/seats/screen1.map` has size 0. It should hold 120 bytes. The code that saves it is:

```text
fs.writeFileSync("screen1.map", newMap);   // flag "w": truncate, then write
```

Find the cause and choose a fix.

#### 1. Rewrite in Place **Can leave nothing**

Flag `"w"` cuts the file to zero and then writes. The empty state can reach the disk while the new bytes are still dirty in RAM. You can confirm the pattern with `strace`: `openat` with `O_TRUNC`, a `write`, and no `fsync`.

```javascript
const fs = require("node:fs");
fs.writeFileSync("screen1.map", ".".repeat(120));
const fd = fs.openSync("screen1.map", "w"); // truncates at once
console.log(fs.statSync("screen1.map").size); // 0
fs.closeSync(fd); // a crash here leaves no seat map at all
```

#### 2. Temp File and rename Only **Atomic, not durable**

Readers now see a whole old or whole new map. But the rename may reach the disk before the new bytes do, and then the name points at an empty file. ext4's `auto_da_alloc` makes that much less likely. Other file systems give no such help.

```text
write screen1.map.tmp      (bytes only in RAM)
rename over screen1.map    (name change committed)
power cut                  -> new name, content not written
```

#### 3. Sync the File and the Directory **Atomic and durable**

Add both syncs. At every moment the disk holds one complete map.

```javascript
const fs = require("node:fs");
const map = ".".repeat(66) + "X" + ".".repeat(53); // F7 sold

fs.writeFileSync("screen1.map.tmp", map, { flush: true }); // write + fsync
fs.renameSync("screen1.map.tmp", "screen1.map");
const dir = fs.openSync(".", "r");
fs.fsyncSync(dir);                                         // persist the name
fs.closeSync(dir);

console.log(fs.statSync("screen1.map").size, map.indexOf("X")); // 120 66
// Cost: two disk waits per save. F7 is byte 5 * 12 + 6 = 66.
```

- **Tip:** at startup, delete a leftover `screen1.map.tmp`. It was never renamed, so it was never the real map.

> **Interactive animation:** `t19-q-replace`

3. The log ends in the middle of a record

`bookings.log` holds 64-byte records. After a disk-full incident its size is 26,662 bytes. How many whole records are there, what is wrong, and what should startup do before appending again?

#### 1. Cut Back to a Whole Record **Keeps records aligned**

Divide by the record size: 26,662 = 416 × 64 + 38. There are 416 whole records and a 38-byte piece of the next one. A `write()` may write fewer bytes than asked, for example when the disk fills. If you append after the piece, every later record is shifted by 38 bytes. So truncate to 416 × 64 = 26,624 bytes. A booking whose write or sync failed was never confirmed, so nothing promised is lost. Do this at startup, before the server accepts requests, so nobody appends while you cut.

```javascript
const fs = require("node:fs");
// Build the damaged log: 416 whole records and 38 bytes of the next.
const rec = (n) => `B-${String(n).padStart(6, "0")}`.padEnd(63) + "\n";
let text = "";
for (let n = 1; n <= 416; n++) text += rec(n);
fs.writeFileSync("bookings.log", text + rec(417).slice(0, 38));

const size = fs.statSync("bookings.log").size;
const tail = size % 64;
console.log(size, Math.floor(size / 64), tail); // 26662 416 38

if (tail !== 0) {
    const fd = fs.openSync("bookings.log", "r+");
    fs.ftruncateSync(fd, size - tail);
    fs.fsyncSync(fd);                            // make the repair durable
    fs.closeSync(fd);
}
console.log(fs.statSync("bookings.log").size);   // 26624
```

- **Watch out:** length alone does not prove a record is good. A real log also stores a checksum in each record.

---

<a id="20-pipes-and-redirection"></a>

## 20. Pipes and Redirection

### Theory

- **Default pipe capacity** `64 KiB` <!-- good -->
- **All readers gone** `SIGPIPE` <!-- bad -->
- **Status after SIGPIPE** `141` <!-- ok -->

A **pipe** is a one-way channel between programs. It is a small buffer that lives in kernel memory, with two [file descriptors](#16-file-descriptors): one to write into it and one to read from it. The bytes come out in the order they went in, and each byte is read once.

Pipes exist because each [process](#4-processes) has its own private memory. `boxoffice` cannot hand a variable to `ticketd`. It has to ask the kernel to carry the bytes across.

> **Key idea**
>
> A pipe ties the two programs together. A full pipe makes the writer wait. An empty pipe makes the reader wait. The reader sees **end of file** only when **no** write end is open in **any** process.

> **Analogy** 🚰
>
> **Picture it — the ticket rail in a kitchen**
>
> The waiter clips orders on at one end. The cook takes them off at the other, oldest first. The rail has a fixed length. When it is full, the waiter stands and waits. When the last waiter has gone home and the rail is empty, the cook knows the shift is over. In your head, track two things: how full the buffer is, and who still holds each end.

> **Interactive animation:** `t20-pipe-flow`

#### Two Ends, One Byte Stream

The system call `pipe()` creates the buffer and gives back two descriptors.

1. `fd[0]` is the **read end**. `fd[1]` is the **write end**. On Linux data moves one way only. For two directions you need two pipes.
2. A pipe is a **byte stream**. It has no idea where one message ends. Two writes of 5 and 6 bytes can arrive as one read of 11 bytes. To send messages, mark their ends yourself, for example with a newline or a fixed record length.
3. You cannot seek in a pipe. Once a byte is read, it is gone.
4. A child made by [`fork`](#5-fork-exec-wait) gets copies of both descriptors. That is how two processes come to share one pipe.
5. When several programs write to one pipe, a write of at most **4,096 bytes** (the limit called `PIPE_BUF`) is never mixed with another writer's bytes. A longer write may be. The details are in [topic 69](#69-pipes-fifos-unix-sockets).

> **Diagram:** `t20-two-ends` — A Pipe Is a Buffer in the Kernel With Two Descriptors. `boxoffice` writes to fd 1 → buffer in the kernel → `ticketd` reads from fd 0.

In the program below the parent plays `boxoffice` and the child plays `ticketd`.

```c
#include <stdio.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    int fd[2];
    if (pipe(fd)) return 1;          // fd[0] is the read end, fd[1] the write end

    if (fork() == 0) {               // child: the reader
        close(fd[1]);                // it never writes
        char buf[64];
        ssize_t n;
        while ((n = read(fd[0], buf, sizeof buf)) > 0)
            printf("ticketd got %zd bytes: %.*s", n, (int)n, buf);
            // ticketd got 10 bytes: ticket F7
        printf("end of file, read() returned %zd\n", n);
        // end of file, read() returned 0
        return 0;
    }
    close(fd[0]);                    // parent: the writer, never reads
    const char *job = "ticket F7\n";
    if (write(fd[1], job, strlen(job)) < 0) return 1;
    close(fd[1]);                    // last write end gone: the child sees end of file
    wait(NULL);
    return 0;
}
```

#### How the Shell Builds a | b

A pipe has no name. So somebody must create it **before** the two programs start, and hand each one its end. The shell does that. For `printf 'F7\nA1\nC3\n' | sort`:

1. The shell calls `pipe()`. It now holds both ends.
2. It calls `fork()` once for each command. Each child also holds both ends.
3. The left child calls `dup2(fd[1], 1)`: descriptor 1, its standard output, now means the write end. The right child calls `dup2(fd[0], 0)`: its standard input now means the read end.
4. Each child closes the original two descriptors. Then it calls `exec` to become the program. The program just reads fd 0 and writes fd 1. It does not need to know that a pipe is there.
5. The shell closes **its own** two copies and waits for both children.

Both programs run **at the same time**. The left one does not finish first. For `a | b | c` the shell makes 2 pipes and 3 children.

> **Diagram:** `t20-wiring` — The Shell Rewires fd 1 and fd 0 Before exec. `pipe` → `fork` twice → `dup2` → `close` → `exec`.

The flag `O_CLOEXEC` in the code means "close this descriptor at `exec`". The copy that `dup2` makes does not carry the flag, so only fd 0 or fd 1 survives.

```c
#define _GNU_SOURCE
#include <fcntl.h>
#include <sys/wait.h>
#include <unistd.h>

// Goal: run `printf 'F7\nA1\nC3\n' | sort` the way a shell does it.
int main(void) {
    int fd[2];
    if (pipe2(fd, O_CLOEXEC)) return 1;   // both ends close by themselves at exec

    if (fork() == 0) {                    // left side: stdout becomes the pipe
        dup2(fd[1], 1);                   // the copy on fd 1 survives exec
        execlp("printf", "printf", "F7\\nA1\\nC3\\n", (char *)NULL);
        _exit(127);
    }
    if (fork() == 0) {                    // right side: stdin becomes the pipe
        dup2(fd[0], 0);
        execlp("sort", "sort", (char *)NULL);
        _exit(127);
    }
    close(fd[0]);                         // the shell must drop its own copies,
    close(fd[1]);                         // or sort never sees end of file
    while (wait(NULL) > 0) { }
    // A1
    // C3
    // F7
    return 0;
}
```

Redirection to a file uses the same `dup2` step, with a file instead of a pipe: see [file descriptors](#16-file-descriptors). The two combine. `|` carries only standard output. Error messages (fd 2) still go to the terminal unless you add `2>&1`, which means "make fd 2 point where fd 1 points now". The pipe is connected first, so `a 2>&1 | b` sends both streams into it.

```bash
# one program that writes to both of its output streams
report() { echo "seats sold: 97"; echo "warning: log is large" >&2; }

echo '--- report | sed'                    # --- report | sed
report 2>/dev/null | sed 's/^/pipe: /'       # only stdout enters the pipe
# pipe: seats sold: 97
echo '--- report 2>&1 | sed'               # --- report 2>&1 | sed
report 2>&1 | sed 's/^/pipe: /'              # fd 2 now points where fd 1 points: the pipe
# pipe: seats sold: 97
# pipe: warning: log is large
```

#### Waiting, End of File and Broken Pipes

Four rules cover nearly every surprise with pipes.

1. **Read from an empty pipe:** the reader sleeps until bytes arrive. It uses no CPU while it sleeps.
2. **Read when all write ends are closed:** the reader first gets the bytes still in the buffer. Then `read()` returns 0. This is end of file.
3. **Write to a full pipe:** the writer sleeps until the reader makes room.
4. **Write when all read ends are closed:** the kernel sends the writer the [signal](#21-signals) `SIGPIPE`, which kills it by default. A program that ignores the signal gets the error `EPIPE` ("Broken pipe") from `write()`.

"All ends" counts every copy in every process. A copy that was inherited through `fork` counts, even one in the reader itself.

> **Diagram:** `t20-rules` — The Pipe's State Decides What read and write Do. Bytes waiting and ends open → return, sleep, end of file or `SIGPIPE`.

Rule 4 is useful. In `seq 100000 | head -n 1`, `head` needs one line. When it exits, the next write kills `seq`, so it stops producing numbers that nobody wants.

```bash
seq 100000 | head -n 1              # head takes one line and exits
# 1
echo "${PIPESTATUS[@]}"             # 141 0   (seq was killed by signal 13: 128 + 13)

# With SIGPIPE ignored, the write fails with EPIPE instead and seq exits with 1.

(trap '' PIPE; seq 100000 2>/dev/null | head -n 1; echo "${PIPESTATUS[@]}")
# 1
# 1 0
```

> **Warning**
>
> The **forgotten close** is the classic pipe hang. If any process keeps a spare write end open, the reader never gets end of file. It waits for ever, and no error is reported. After `fork` and `dup2`, close every descriptor you do not use, and create the pipe with `pipe2(fd, O_CLOEXEC)` so that `exec` closes any copy you missed.

To find the culprit, look in `/proc`. The command `ls -l /proc/4200/fd` shows each pipe as `pipe:[number]`. Both ends show the same number, so search every process for it: `ls -l /proc/*/fd 2>/dev/null | grep 'pipe:\[number\]'`. A writer stuck on a full pipe shows a wait point with "pipe" in its name in `/proc/<pid>/wchan`.

#### Back-Pressure and Deadlock

A pipe holds **65,536 bytes** by default on Linux with 4 KiB pages (16 pages). Programs should not depend on that number, and it can be changed ([topic 69](#69-pipes-fifos-unix-sockets)).

The limit is a feature. A fast producer cannot fill all of RAM. It is slowed to the speed of the consumer. This is called **back-pressure**.

1. If `nightly` reads the log faster than `gzip` can compress it, `nightly` sleeps in `write()` part of the time. Memory use stays flat.
2. A pipeline therefore runs at about the speed of its slowest stage. To make it faster, find the stage that is busy, not the ones that wait.
3. A producer that writes 100 MB/s into a pipe whose reader has stopped fills it in well under a millisecond.
4. Each byte is copied into the kernel and out again. For a very high data rate, that copying costs CPU. Shared memory avoids it ([topic 70](#70-shared-memory-and-queues)).

> **Diagram:** `t20-backpressure` — A Slow Reader Slows the Writer. Writer 100 MB/s, pipe 64 KiB, reader 10 MB/s → the writer runs at 10 MB/s.

```c
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <signal.h>
#include <stdio.h>
#include <string.h>
#include <unistd.h>

int main(void) {
    int fd[2];
    char record[64] = {0};           // one booking record
    if (pipe2(fd, O_NONBLOCK)) return 1;   // non-blocking: report "full" instead of sleeping

    long n = 0;
    while (write(fd[1], record, sizeof record) == sizeof record) n++;
    printf("pipe full after %ld records = %ld bytes\n", n, n * 64);
    // pipe full after 1024 records = 65536 bytes
    printf("next write: %s\n", strerror(errno));   // next write: Resource temporarily unavailable

    signal(SIGPIPE, SIG_IGN);        // otherwise the next write would kill us
    close(fd[0]);                    // the only reader goes away
    if (write(fd[1], record, sizeof record) < 0)
        printf("no reader: %s\n", strerror(errno));   // no reader: Broken pipe
    return 0;
}
```

The danger is waiting in a circle. A parent writes a large input to a child, and reads the child's output only afterwards. The child fills its output pipe and sleeps. Then it stops reading its input, so the parent fills that pipe and sleeps too. Neither can move: this is a [deadlock](#11-deadlock). The fix is to write and read at the same time.

#### Exit Status of a Pipeline

Every command in a pipeline ends with its own [exit code](#5-fork-exec-wait). The shell keeps only one for `$?`.

1. By default it is the status of the **last** command. In `dump | gzip > backup.gz`, a failed dump goes unnoticed, because `gzip` happily compresses nothing.
2. `set -o pipefail` makes the pipeline report the **rightmost non-zero** status, or 0 when all succeed.
3. In Bash, the array `PIPESTATUS` holds every status. Read it at once: the next command overwrites it.
4. `pipefail` is part of POSIX.1-2024, but Ubuntu 24.04's `sh` (dash) rejects it. Start such scripts with `#!/bin/bash`.
5. With `pipefail`, a harmless early exit counts too: `yes | head -n 1` reports 141 (128 + 13, the number of `SIGPIPE`).

> **Diagram:** `t20-status` — Without pipefail the Last Command Hides the Failure. `dump` exits 1, `gzip` exits 0 → `$?` is 0, or 1 with `pipefail`.

```bash
# `false` stands for a database dump that fails
false | gzip > backup.gz
echo "status $?  parts ${PIPESTATUS[*]}"           # status 0  parts 1 0

set -o pipefail
false | gzip > backup.gz
echo "status $?"                                   # status 1
echo "backup.gz: $(wc -c < backup.gz) bytes"       # backup.gz: 20 bytes
```

The 20-byte file is a valid gzip file with nothing in it. A backup job that only checks `$?` would keep it and report success.

> **Tip**
>
> Begin a Bash script with `set -euo pipefail`: stop on a failed command, on an unset variable, and on a failed pipeline stage. `set -e` has exceptions, such as commands tested by `if` or `||`, so still check the steps that matter.

#### Pipes in Node.js

`child_process.spawn` connects the child's standard input, output and error to the parent. The option is `stdio: "pipe"`, and it is the default. These channels act like pipes: limited capacity, waiting, end of file.

1. On Linux they are **not** created with `pipe()`. Node's library libuv makes a pair of connected UNIX sockets instead. In `/proc/<pid>/fd` the child shows `socket:[number]`. So do not expect Node's channel to have the pipe capacity or the `PIPE_BUF` rule.
2. `a.stdout.pipe(b.stdin)` reads every byte into the Node process and writes it out again. A shell `a | b` joins the two programs directly. If you want that, run `sh -c` with a **fixed** command string. Never paste user input into it.
3. `write()` on a stream returns `false` when the buffer is full. Stop and wait for the `drain` event, or the data piles up in your memory. `stream.pipeline` does this for you. It also ends the destination, reports errors and destroys the other streams when one fails.
4. Node ignores `SIGPIPE`, so a vanished reader becomes an `error` event with code `EPIPE`. Without a listener it crashes the program. `node report.js | head -n 1` can do that to a program that is still writing.
5. If you never read a child's output, the child blocks when the buffer fills. `exec` collects output for you, but kills the child when it passes `maxBuffer` (1 MiB by default).

> **Diagram:** `t20-node` — Node Relays the Bytes; the Shell Connects Directly. Shell: `a` → pipe → `b`. Node: `a` → socket → Node → socket → `b`.

This program shows which kind of channel each parent gives its child.

```javascript
const { execFileSync } = require("node:child_process");

// each command asks: what kind of thing is my own standard input?
const fromNode = execFileSync("readlink", ["/proc/self/fd/0"], { encoding: "utf8" });
const fromShell = execFileSync("sh", ["-c", "echo | readlink /proc/self/fd/0"], { encoding: "utf8" });

console.log("stdin given by Node:     ", fromNode.split(":")[0]);   // stdin given by Node:      socket
console.log("stdin given by the shell:", fromShell.split(":")[0]);  // stdin given by the shell: pipe
```

The next one shows back-pressure. The reader starts 0.3 s late, so the producer has to pause.

```javascript
const { spawn } = require("node:child_process");
const { Readable } = require("node:stream");
const { pipeline } = require("node:stream/promises");

// Goal: feed 4 MiB of booking records to a reader that starts late.
let made = 0;
function* records() {
    const chunk = Buffer.alloc(64 * 1024, "x");     // 64 KiB at a time
    while (made < 64) { made++; yield chunk; }
}
async function main() {
    const reader = spawn("sh", ["-c", "sleep 0.3; wc -c"], { stdio: ["pipe", "pipe", "inherit"] });
    let out = "";
    reader.stdout.on("data", (d) => (out += d));
    const closed = new Promise((resolve) => reader.on("close", resolve));
    setTimeout(() => console.log("producer paused:", made < 64), 150);   // producer paused: true
    await pipeline(Readable.from(records()), reader.stdin);              // waits, then ends stdin
    await closed;
    console.log("chunks made:", made);                                   // chunks made: 64
    console.log("reader counted:", out.trim());                          // reader counted: 4194304
}
main();
```

#### Other Ways for Programs to Talk

Pipes are one choice among several. Pick by who must talk and what they send.

1. **Anonymous pipe:** one way, between a parent and its children. No name.
2. **FIFO (named pipe):** a pipe with a name in the file system, made with `mkfifo`. Unrelated programs can open it ([topic 69](#69-pipes-fifos-unix-sockets)).
3. **UNIX domain socket:** two ways, named, one connection per client. A good fit for `boxoffice` and `ticketd` as separate services ([topic 69](#69-pipes-fifos-unix-sockets)).
4. **Shared memory:** both programs see the same bytes. No copy through the kernel, but you must do the locking ([topic 70](#70-shared-memory-and-queues)).
5. **A file:** survives restarts and can be read later. Readers must learn when new data is there, and half-written files are a risk ([safe writes](#19-safe-writes)).
6. **A signal:** carries only the fact that something happened ([topic 21](#21-signals)).
7. **TCP:** works between machines as well as on one ([sockets](#68-sockets-and-network-path)).

> **Diagram:** `t20-choose` — Choose a Channel by Who Talks and What Is Sent. Related programs → pipe; same machine → UNIX socket or shared memory; two machines → TCP.

Windows has anonymous pipes too: one way, local, and a write waits while the buffer is full. Its named pipes can carry data both ways and can keep message boundaries, so they are not the same thing as a UNIX FIFO.

#### When to Use It & How to Approach Problems with It

Use a pipe when one program's output is the next one's input, the data flows one way, and both run on one machine. Recognise pipe problems by these symptoms:

1. **A pipeline never ends.** Someone still holds a write end. List the descriptors of every process involved.
2. **A producer is slow for no reason.** It may be sleeping in `write()`. Look for the busy stage further right.
3. **A script reports success with empty output.** A left-hand command failed. Turn on `pipefail`.
4. **Status 141 or `EPIPE`.** The reader left first. Decide whether that was expected.
5. **Parent and child freeze together.** Both are writing and neither is reading. Drain the output while you feed the input.

To design one, answer four questions in order: who writes, where one message ends, what happens when the reader is slow, and what happens when either side dies.

- **Strength — Very little code.** Two small programs become one tool, and neither knows about the other.
- **Strength — Built-in flow control.** A slow reader slows the writer, with no extra code.
- **Weakness — One way and nameless.** Unrelated programs cannot join an anonymous pipe.
- **Weakness — Nothing is stored.** Bytes still in the buffer are lost when the processes die.
- **Best Practice — Keep secrets off the command line.** Send a password through standard input. Command-line arguments can be read by other users in `/proc/<pid>/cmdline` on a default Linux system.
- **Anti-Pattern — One read, one message.** It works in tests and breaks under load, when two writes arrive together or one is split.

> **Interview**
>
> "What happens when you type `ls | grep x`?" Say it in order: `pipe`, `fork` twice, `dup2` onto fd 1 and fd 0, close all spare ends, `exec`, parent closes and waits. Then add what shows depth: both run at once, a full pipe blocks the writer, and end of file needs every write end closed.

### Questions

1. Why does the ticket program never finish?

The evening script on lantern-01 sends job `F7` to a helper through a pipe and then closes its end. The helper prints the job, but never prints "end of file" and never exits. A `ps` listing shows it asleep and using no CPU.

```text
parent: pipe(fd) -> fork() -> close(fd[0]) -> write(fd[1], "F7\n") -> close(fd[1])
child:  loop on read(fd[0]) until it returns 0
```

The child was created by `fork`, so it started with a copy of **both** descriptors. Which line is missing?

#### 1. Close Only in the Parent **Hangs for ever**

It looks complete: the writer has closed, so the reader should see end of file. But rule 2 counts write ends in **every** process. The child still holds `fd[1]`. The kernel cannot know that the child will never write to it, so `read()` keeps waiting.

To recognise this case, list `/proc/<pid>/fd` of the stuck reader. If it shows the same `pipe:[number]` twice, it is holding the other end itself.

#### 2. Close Every Unused End **Ends cleanly**

Draw the descriptor tables after `fork`: four entries point at the pipe. Cross out the two that the design never uses. The child closes `fd[1]`, the parent closes `fd[0]`. Now the parent's `close(fd[1])` removes the **last** write end.

The program runs both versions. It uses `poll` with a time limit, so the broken one reports that it is stuck instead of hanging.

```c
#include <poll.h>
#include <signal.h>
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

// Parent sends one job and closes. Does the child ever reach end of file?
static void run(int child_closes_write_end) {
    int fd[2];
    if (pipe(fd)) return;
    pid_t pid = fork();
    if (pid == 0) {
        if (child_closes_write_end) close(fd[1]);
        struct pollfd p = { .fd = fd[0], .events = POLLIN };
        char buf[64];
        // wait at most 300 ms each time, so the demo cannot hang for ever
        while (poll(&p, 1, 300) == 1) {
            ssize_t n = read(fd[0], buf, sizeof buf);
            if (n == 0) { printf("  end of file\n"); _exit(0); }
            printf("  read %zd bytes\n", n);
        }
        printf("  still waiting: a write end is open\n");
        _exit(0);
    }
    close(fd[0]);
    if (write(fd[1], "F7\n", 3) != 3) return;
    close(fd[1]);                       // the parent has done its part
    waitpid(pid, NULL, 0);
}

int main(void) {
    setvbuf(stdout, NULL, _IONBF, 0);   // no buffered text copied by fork
    printf("child keeps fd[1]:\n");      // child keeps fd[1]:
    run(0);
    //   read 3 bytes
    //   still waiting: a write end is open
    printf("child closes fd[1]:\n");     // child closes fd[1]:
    run(1);
    //   read 3 bytes
    //   end of file
    return 0;
}
```

- **Watch out:** with two pipes and two children, each child inherits the other's ends as well. `O_CLOEXEC` handles this for programs that call `exec`.

> **Interactive animation:** `t20-q-close`

2. When does a booking start to wait?

The staff start the two services as `boxoffice | ticketd` for the premiere. `boxoffice` writes one 64-byte job per paid booking, and its write is an ordinary blocking one. `ticketd` reads one job, spends 40 ms of CPU on it, then reads the next. Suppose paid bookings arrive at **125 per second**. The pipe is empty at the start. After how long does `boxoffice` block, and how long would the last job in the full pipe wait?

#### 1. Let the Pipe Absorb the Rush **Hides the overload**

The tempting answer is "the pipe is a queue, so nothing is lost". Nothing is lost, but work it out. `ticketd` handles 1000 / 40 = 25 tickets per second. The backlog grows by 125 - 25 = 100 jobs every second. The pipe holds 65,536 / 64 = 1,024 jobs.

So `boxoffice` blocks after about 10 seconds. A job that joins a full pipe then waits about 41 seconds for its ticket. A blocked `write` also stops whatever thread made it.

```javascript
// Goal: when does a shell pipeline `boxoffice | ticketd` make boxoffice wait?
const PIPE_BYTES = 65536;          // default capacity
const JOB_BYTES = 64;              // one job = one 64-byte record
const arrive = 125;                // bookings per second (given in the question)
const service = 1000 / 40;         // ticketd: one ticket per 40 ms of CPU

const slots = PIPE_BYTES / JOB_BYTES;
const growth = arrive - service;
console.log("tickets per second:", service);              // tickets per second: 25
console.log("jobs that fit in the pipe:", slots);         // jobs that fit in the pipe: 1024
console.log("backlog grows per second:", growth);         // backlog grows per second: 100
console.log("seconds until write blocks:", slots / growth);   // seconds until write blocks: 10.24
console.log("wait of the last job, seconds:", slots / service); // wait of the last job, seconds: 40.96
```

- **Watch out:** in a Node program, `write()` to a stream does not block. It returns `false` and queues the data in memory, so you must react to that value.

#### 2. Limit the Queue and Say No Early **Bounded 320 ms wait**

A buffer only helps with a short burst. When arrivals stay higher than the service rate, any size fills up. So choose the longest wait you accept and size the queue from it. The course's job queue holds 8 jobs, which is 8 x 40 ms = 320 ms of work. When it is full, tell the customer at once that the ticket will follow later, or add `ticketd` workers.

The program plays one second of the rush.

```javascript
// Goal: keep at most 8 jobs waiting and say "try again" to the rest.
const LIMIT = 8;
let waiting = 0, accepted = 0, refused = 0;

// one second of rush in 1 ms steps: a booking every 8 ms, ticketd done every 40 ms
for (let ms = 1; ms <= 1000; ms++) {
    if (ms % 40 === 0 && waiting > 0) waiting--;       // one ticket finished
    if (ms % 8 === 0) {                                // one booking arrives
        if (waiting < LIMIT) { waiting++; accepted++; }
        else refused++;
    }
}
console.log({ accepted, refused, waiting });           // { accepted: 33, refused: 92, waiting: 8 }
console.log("longest wait, ms:", LIMIT * 40);          // longest wait, ms: 320
// Cost: some customers must retry. Gain: nobody waits 40 seconds without being told.
```

- **Tip:** to keep up with 125 tickets per second you need at least 5 cores' worth of rendering (125 x 40 ms = 5 s of CPU each second). lantern-01 has 4, so more workers alone cannot solve it.

> **Interactive animation:** `t20-q-backlog`

3. The nightly job fails with status 141

Dev adds `set -euo pipefail` to the `nightly` script. The next run stops at a line that worked for months, with no error message:

```text
first=$(cat /var/lib/lantern/bookings.log | head -n 1)
exit status: 141
```

The log is large. What happened, and what is the right fix?

#### 1. Remove pipefail **Hides real failures**

The line works again. So does every other pipeline that fails for a real reason, including the backup whose dump step dies. You have traded a loud problem for a silent one.

#### 2. Stop Closing the Reader Early **Status 0, reads all**

Recognise the pattern: 141 is 128 + 13, so a process was killed by `SIGPIPE`. `head` took one line and exited while `cat` still had data to write. Nothing went wrong with the data.

The cleanest fix is often to remove the pipeline: `head -n 1 /var/lib/lantern/bookings.log`. When the left side is a real program, use a reader that consumes everything.

```bash
set -o pipefail
log() { seq 100000; }                 # stands for a long bookings log

first=$(log | head -n 1)
echo "status $?  first=$first"        # status 141  first=1   (the reader left early)

first=$(log | sed -n '1p')            # status 0  first=1     (sed reads to the end)
echo "status $?  first=$first"
```

- **Watch out:** reading to the end costs time. On a 2 GB log it is a full pass.

#### 3. Accept 141 on That Line Only **Keeps the early exit**

When the left side is expensive and you want it to stop early, keep `head`, and say in the code that 141 is expected there. Every other status still ends the script.

```bash
set -euo pipefail
log() { seq 100000; }
status=0
first=$(log | head -n 1) || status=$?
# 141 means "the reader had enough". Anything else is a real failure.
if [ "$status" -ne 0 ] && [ "$status" -ne 141 ]; then exit "$status"; fi
echo "first=$first  accepted status $status"    # first=1  accepted status 141
```

- **Tip:** write the reason in a comment. The next reader cannot guess why one number is allowed.

> **Interactive animation:** `t20-q-early-exit`

---

<a id="21-signals"></a>

## 21. Signals

### Theory

- **Polite stop** `SIGTERM (15)` <!-- great -->
- **Forced stop** `SIGKILL (9)` <!-- bad -->
- **Shell status after a signal** `128 + n` <!-- ok -->

A **signal** is a very small message to a process. It is only a number. It can arrive at any moment, so it is called **asynchronous**: the program did not ask for it and does not choose when it comes.

Signals exist so that something outside a program can say "stop", "the terminal is gone" or "your child has ended" without the program having to keep asking. The rule that holds it all together: **for each signal number, a process has one disposition**. The disposition is what happens on arrival: the default action, nothing, or a function of your own.

#### Where Signals Come From

1. **The terminal.** When Asha presses `Ctrl-C`, the terminal driver sends `SIGINT`.
2. **Another process.** The `kill` command and the `kill()` system call send any signal you name. The name is misleading: `kill` only sends.
3. **The kernel, because of your own mistake.** `boxoffice` touches memory it may not use and gets `SIGSEGV`. It writes to a pipe that nobody reads and gets `SIGPIPE`.
4. **The kernel, as news.** When a child of a process ends or stops, the parent gets `SIGCHLD`.

> **Diagram:** `t21-sources` — Three Senders, One Kind of Message. Terminal, another process or the kernel → signal number → `boxoffice` (PID 4100).

Sending needs permission. A normal user may signal a process only if the user IDs match: the sender's real or effective user ID must equal the target's real or saved user ID. So `asha` (UID 1002) cannot stop `boxoffice`, which runs as `lantern` (UID 1001). Root can, through the `CAP_KILL` privilege. See [users and permissions](#17-users-and-permissions).

#### The Signals You Will Meet

Numbers below are for x86-64. Some differ on other processor types, so write names in scripts and code.

1. **`SIGHUP` (1), ends the process.** The terminal closed. Many servers with no terminal treat it as "reload your settings". That is a habit, not a kernel rule.
2. **`SIGINT` (2), ends.** `Ctrl-C`: please stop what you are doing.
3. **`SIGKILL` (9), ends.** Cannot be caught, blocked or ignored.
4. **`SIGUSR1` (10), ends.** No fixed meaning; each program may choose one. Node.js takes it to start its debugger.
5. **`SIGSEGV` (11), ends with a core dump.** An invalid memory access. A **core dump** is a file holding the memory of the dead process, written only if the limits allow it.
6. **`SIGPIPE` (13), ends.** A write to a pipe or socket with no reader. See [pipes](#20-pipes-and-redirection).
7. **`SIGTERM` (15), ends.** The normal request to shut down. It is what `kill 4100` sends.
8. **`SIGCHLD` (17), ignored.** A child changed state. The dead child still stays as a zombie until you [wait for it](#5-fork-exec-wait).
9. **`SIGCONT` (18), continues** a stopped process.
10. **`SIGSTOP` (19), stops (freezes)** the process. Cannot be caught, blocked or ignored. `Ctrl-Z` sends its catchable cousin, `SIGTSTP` (20).

> **Diagram:** `t21-default-actions` — Five Default Actions. Signal → end, end with core dump, ignore, stop or continue.

A stopped process is not dead. It keeps its memory and open files, and runs again after `SIGCONT`.

```bash
sleep 5 &
pid=$!
state() { awk '/^State/ {print $2}' /proc/$pid/status; }

kill -STOP $pid
until [ "$(state)" = T ]; do sleep 0.01; done
echo "after STOP: $(state)"     # after STOP: T   (stopped)

kill -CONT $pid
until [ "$(state)" = S ]; do sleep 0.01; done
echo "after CONT: $(state)"     # after CONT: S   (sleeping again)

kill -0 $pid && echo "still exists"    # still exists   (signal 0 only checks)
kill -KILL $pid
wait $pid 2>/dev/null
echo "status $?"                # status 137
```

#### How a Signal Is Delivered

Sending and receiving are two separate moments.

1. **Generated.** The kernel records the signal against the target process. It is now **pending**.
2. **Held, if blocked.** A process can **block** a signal, which means "not now". It stays pending until the block is removed.
3. **Delivered.** When the process is about to run its own code again, the kernel applies the disposition.

**Ignoring** and **blocking** differ. An ignored signal is thrown away. A blocked signal waits.

Pending is a yes-or-no mark for each ordinary signal number. If `SIGUSR1` arrives five times while blocked, it is delivered once. So never count events with signals. [Signals in depth](#71-signals-in-depth) covers blocking masks and the queued "real-time" signals.

> **Diagram:** `t21-pending` — Ordinary Signals Do Not Queue. Five `SIGUSR1` while blocked → one pending mark → one delivery.

> **Analogy** 🔔
>
> **Picture it — a doorbell with a small light**
>
> Someone presses the bell. A light comes on. Pressing again changes nothing, because the light is already on. When you are free, you see the light, do one thing about it and switch it off. In your head, track one light per signal number and one rule per light: default, ignore or your own function.

> **Interactive animation:** `t21-delivery`

Node.js lets you set the disposition with `process.on()`. You can see the result in `/proc/self/status`: `SigIgn` and `SigCgt` (caught) are bit masks, where bit `n - 1` stands for signal `n`.

```javascript
const fs = require("node:fs");
const { signals } = require("node:os").constants;

// Turn a hex bit mask from /proc into signal names
function names(field) {
    const status = fs.readFileSync("/proc/self/status", "utf8");
    const mask = BigInt("0x" + status.match(new RegExp(field + ":\\s+(\\w+)"))[1]);
    return Object.entries(signals)
        .filter(([name, n]) => name !== "SIGIOT" && (mask >> BigInt(n - 1)) & 1n)
        .sort((a, b) => a[1] - b[1])
        .map(([name]) => name)
        .join(" ");
}

console.log("ignored:", names("SigIgn"));   // ignored: SIGPIPE SIGXFSZ
console.log("caught: ", names("SigCgt"));   // caught:  SIGINT SIGUSR1 SIGSEGV SIGTERM
process.on("SIGHUP", () => {});             // our own function for SIGHUP
console.log("caught: ", names("SigCgt"));   // caught:  SIGHUP SIGINT SIGUSR1 SIGSEGV SIGTERM
```

Node ignores `SIGPIPE`, so a write to a closed pipe gives you an `EPIPE` error instead of a sudden death.

> **Key idea**
>
> A signal carries a number, not data. You choose the reaction in advance. `SIGKILL` and `SIGSTOP` leave no choice, so the system can always stop a program.

#### Sending: Ctrl-C and kill

`Ctrl-C` does not go to one program. The terminal sends `SIGINT` to the whole **foreground process group**: the set of processes started by the command you are waiting on. In `tail -f boxoffice.log | grep F7`, both programs get it. `Ctrl-\` sends `SIGQUIT` (end with core dump) and `Ctrl-Z` sends `SIGTSTP` in the same way. [Sessions and job control](#30-sessions-and-job-control) explains groups.

> **Diagram:** `t21-ctrl-c` — Ctrl-C Reaches the Whole Foreground Group. Keyboard → terminal driver → `SIGINT` → `tail` and `grep`; `boxoffice` is not in the group.

From the shell:

1. `kill 4100` sends `SIGTERM`.
2. `kill -HUP 4100` sends the signal you name.
3. `kill -0 4100` sends nothing. It only checks that the process exists and that you may signal it.
4. `kill -TERM -- -3900` sends to every process in group 3900: note the minus sign.

A saved PID can be reused by a new process after the old one has ended. Do not signal a PID from an old file without checking what it is now.

#### Graceful Shutdown of boxoffice

Killing a web server in the middle of a booking can leave Mira with no reply, or a seat marked sold with no record. A **graceful shutdown** finishes the work first:

1. Receive `SIGTERM`.
2. Stop accepting new connections.
3. Finish the requests already running.
4. Close files and other connections.
5. Exit with status 0.

Whoever sent `SIGTERM` waits for a **grace period**, then sends `SIGKILL`.

1. **systemd:** 90 seconds by default (`TimeoutStopSec=`). This is the upstream default; a system can be built with another.
2. **`docker stop`:** 10 seconds for Linux containers (`-t` changes it).
3. **Kubernetes:** 30 seconds (`terminationGracePeriodSeconds`). A `preStop` hook, a command run before `SIGTERM`, uses up part of the same 30 seconds.

> **Diagram:** `t21-grace` — The Grace Period Depends on Who Stops You. Docker 10 s, Kubernetes 30 s, systemd 90 s, then `SIGKILL`.

In Node.js, adding a `SIGTERM` listener **removes the default exit**. From then on your code must end the process. `server.close()` stops accepting, closes idle connections (since Node 19) and lets active requests finish. A deadline shorter than the grace period guards against a request that never ends.

```javascript
const { spawn } = require("node:child_process");
const http = require("node:http");
const lines = require("node:readline");

const boxoffice = `
const server = require("node:http").createServer((req, res) => {
    console.log("booking F7 started");
    setTimeout(() => res.end("F7 booked"), 200);   // stands for the booking work
});
server.listen(0, "127.0.0.1", () => console.log("port " + server.address().port));
process.on("SIGTERM", () => {
    console.log("SIGTERM: stop accepting");
    setTimeout(() => process.exit(1), 8000).unref();  // deadline below Docker's 10 s
    server.close(() => console.log("requests finished"));
});`;

const child = spawn(process.execPath, ["-e", boxoffice]);
let reply = "";
lines.createInterface({ input: child.stdout }).on("line", (line) => {
    if (line.startsWith("port ")) {
        const options = { host: "127.0.0.1", port: line.slice(5), agent: false };
        http.get(options, (res) => res.on("data", (d) => (reply += d)));
        return;
    }
    console.log(line);
    if (line === "booking F7 started") child.kill("SIGTERM");  // stop mid-request
});
child.on("close", (code) => console.log(`reply: ${reply}, exit code ${code}`));
// booking F7 started
// SIGTERM: stop accepting
// requests finished
// reply: F7 booked, exit code 0
```

> **Warning**
>
> In a container, your program may run as **PID 1**, the first process of its own process ID space. The kernel does not apply default actions to PID 1: it gets only signals it has a handler for. Without a `SIGTERM` listener, Node tries to end itself through the default action, so as PID 1 it keeps running until `docker stop` sends `SIGKILL` after 10 seconds. Add the listener, or run with `docker run --init`. See [containers](#23-containers-and-vms).

#### Exit Status 128 + n

A process ends in one of two ways: it **exits** with a code, or a signal **kills** it. The kernel tells the parent which. A shell folds both into the single number `$?`, using `128 + n` for signal `n`.

1. `130` is `SIGINT` (2).
2. `137` is `SIGKILL` (9). The out-of-memory killer is one sender, but not the only one.
3. `139` is `SIGSEGV` (11).
4. `141` is `SIGPIPE` (13).
5. `143` is `SIGTERM` (15).

```bash
# each inner shell sends itself one signal; the outer shell reports $?
for sig in HUP INT KILL SEGV PIPE TERM; do
    { bash -c "kill -s $sig \$\$"; } 2>/dev/null
    echo "$sig $?"
done
# HUP 129
# INT 130
# KILL 137
# SEGV 139
# PIPE 141
# TERM 143
```

#### When It Goes Wrong

1. **The handler never runs in Node.** Node runs your listener on the event loop. A long synchronous loop, such as building a huge report, delays it until the loop is free. See [event loops](#41-event-loops-and-thread-pools).
2. **The server will not stop.** You added a listener that only logs. Check that the handler ends the process, or closes everything that keeps it alive.
3. **`kill -9` seems to do nothing.** Look at the `State` line. `Z` is a zombie: it is already dead, and its parent must wait for it. `D` is an uninterruptible wait inside the kernel, often for a device: the process acts on the signal when the wait ends. (Some kernel waits are "killable" and let `SIGKILL` through.)
4. **You do not know who sent it.** `strace -p 4100` prints each signal that arrives, with the sender's PID in `si_pid`.
5. **Windows is different.** It has no Unix signals. It has console control events, and Node only imitates some signals: `process.kill()` with `SIGTERM` ends the process outright. macOS has signals, so the same code works there.

`SIGKILL` (`kill -9`) is the **last resort**. The program gets no chance to flush data, remove its lock or PID file, or finish a booking. Send `SIGTERM`, wait, and only then use it.

A signal handler in C is much more restricted than a Node listener: it may call only a short list of safe functions. Breaking that rule in OpenSSH caused a remote security hole in 2024, known as regreSSHion (CVE-2024-6387). The details belong to [signals in depth](#71-signals-in-depth).

#### When to Use It & How to Approach Problems with It

Use a signal to tell a process to **do something now**: stop, reload, freeze or wake. Do not use it to send data or to count events: use a [pipe](#20-pipes-and-redirection) or a socket.

Problem shapes you can recognise:

1. "Deploys cut off requests" or "stopping takes exactly 10, 30 or 90 seconds": shutdown handling.
2. "The job ended with 137 or 143 and no error message": a signal ended it.
3. "A process is frozen": state `T`, so someone sent a stop signal.

The recipe:

1. Name the signal: from `$?` minus 128, or from the parent's view of the child.
2. Find the sender: the terminal, a supervisor's time limit, the kernel, or a person.
3. Look at the disposition: `SigCgt` and `SigIgn` in `/proc/<pid>/status`.
4. Write the handler to **start** the shutdown, then let normal code finish it.
5. Test it: send `SIGTERM` while a slow request is running, and check the reply arrives.

- **Strength — Works on any process.** The target needs no socket or protocol to be stopped or ended.
- **Weakness — Almost no content.** One number; repeats can merge.
- **Best Practice — SIGTERM first.** Handle it, set a deadline, exit 0.
- **Anti-Pattern — Reflex `kill -9`.** It skips all cleanup and hides why the program would not stop.

> **Tip**
>
> `kill -l 15` prints `TERM`, and `kill -l 143` does too in bash: it turns a status back into a name.

> **Interview**
>
> Expect: the difference between `SIGTERM`, `SIGINT` and `SIGKILL`; which signals cannot be caught; what exit status 137 means; why a container takes 10 seconds to stop. A strong answer says 137 means `SIGKILL`, which is not proof of running out of memory.

### Questions

1. A deploy cuts off Mira's booking

At 18:00 on Friday, Dev restarts `boxoffice` while Mira's booking of seat F7 is half done. The server gets `SIGTERM`. Three versions of the code exist:

```text
A  no SIGTERM listener
B  process.on("SIGTERM", () => console.log("got SIGTERM"))
C  listener calls server.close() and sets a deadline
```

What does Mira see in each case, and does the server stop?

#### 1. Keep the Default **Booking cut off**

Picture the default as pulling the plug. No line of your code runs. The process ends at once by `SIGTERM`, the connection closes, and Mira gets no reply. She cannot tell whether F7 is hers.

- **Watch out:** the shell shows `143`, which looks like an ordinary stop in the logs.

#### 2. Log the Signal Only **Never stops**

The listener replaces the default exit. The message is printed and nothing else happens. Mira's booking completes, but the server keeps accepting new ones. When the grace period ends, `SIGKILL` cuts off whoever is being served then.

```javascript
// Wrong: this removes the default exit and adds no exit of its own
process.on("SIGTERM", () => console.log("got SIGTERM"));
setTimeout(() => {
    console.log("still alive after SIGTERM");  // still alive after SIGTERM
    process.exit(0);
}, 100);
process.kill(process.pid, "SIGTERM");          // got SIGTERM
// got SIGTERM
// still alive after SIGTERM
```

- **Watch out:** `process.exit()` inside the listener is the opposite mistake. It stops at once and cuts Mira off again.

#### 3. Close, Then Exit **Finishes, then stops**

Recognise the need: there is work in flight, so the signal should only **start** the shutdown. `server.close()` refuses new connections and waits for Mira's reply to be sent. With nothing left to do, Node exits by itself with status 0.

```javascript
// Goal: finish running requests, then leave. Edge case: a request that never ends.
function shutdownOn(server, limitMs) {
    process.on("SIGTERM", () => {
        setTimeout(() => process.exit(1), limitMs).unref();  // safety net only
        server.close();                                      // no new connections
    });
}
const server = require("node:http").createServer((req, res) => res.end("ok"));
server.listen(0, "127.0.0.1", () => {
    shutdownOn(server, 8000);
    process.kill(process.pid, "SIGTERM");
});
process.on("exit", (code) => console.log("exit code", code));  // exit code 0
// Cost: the stop takes as long as the slowest running request, up to the limit.
```

- **Tip:** keep the limit below the grace period of whatever stops you.

> **Interactive animation:** `t21-q-shutdown`

2. docker stop always takes ten seconds

`boxoffice` now runs in a container started with `CMD ["node", "server.js"]`. It has no signal listener. Every deploy is slow:

```text
$ time docker stop boxoffice     real 0m10.3s
$ docker inspect -f '{{.State.ExitCode}}' boxoffice
137
```

(The output shows the shape of the problem; it is not a captured run.) Why, and what fixes it?

#### 1. Raise the Timeout **Slower, not fixed**

The tempting idea is that the server needs more time. But `137` is `128 + 9`: Docker gave up and sent `SIGKILL`. With `-t 60` it would wait 60 seconds and then do the same.

#### 2. Let PID 1 Receive the Signal **Stops at once**

Picture the chain: `docker stop` → `SIGTERM` → PID 1. The server is PID 1 and has no listener. Node's built-in handling of `SIGTERM` restores the terminal and then asks for the default action to end the process. The kernel does not apply default actions to PID 1, so nothing happens.

Two fixes, best used together:

1. Add `process.on("SIGTERM", ...)` with the shutdown of question 1.
2. Run with `docker run --init`, which puts a tiny init program at PID 1. It passes the signal on to Node, which is then an ordinary process.

Also use the list form of `CMD`, as above. With the plain string form, a shell becomes PID 1 and may not pass the signal on.

```bash
# inside a real container: check what PID 1 is and what it catches
cat /proc/1/comm
grep -E 'SigCgt|SigIgn' /proc/1/status
# the output depends on the container, so none is shown
```

- **Watch out:** `--init` alone stops the container quickly, but running requests are still cut off without a listener.

> **Interactive animation:** `t21-q-pid1`

3. What ended the nightly job?

Dev's wrapper script reports that `nightly` ended with status `143` on Tuesday and `137` on Wednesday. Dev says: "143 means someone sent SIGTERM, 137 means we ran out of memory." Check both claims.

#### 1. Read the Number Alone **Guesses the cause**

Subtract 128: `143 - 128 = 15` is `SIGTERM` and `137 - 128 = 9` is `SIGKILL`. That is the usual reading, but it has two gaps. A program can call `exit(143)` itself, with no signal at all. And `SIGKILL` says nothing about **why**: an out-of-memory kill, `kill -9` and an expired grace period look the same. For Wednesday, read the kernel log with `dmesg` to see whether the [out-of-memory killer](#55-overcommit-and-oom) acted.

#### 2. Ask the Parent **Separates exit from signal**

The parent gets the two facts apart. In Node, a child's result has `status` (exit code) and `signal`, and one of them is always `null`. Spot this approach whenever `$?` is ambiguous.

```javascript
// Two children that a shell would both report as 143
const { spawnSync } = require("node:child_process");

function ending(script) {
    const r = spawnSync("bash", ["-c", script]);
    return `status=${r.status} signal=${r.signal}`;
}

console.log(ending("exit 143"));        // status=143 signal=null
console.log(ending("kill -TERM $$"));   // status=null signal=SIGTERM
console.log(ending("kill -KILL $$"));   // status=null signal=SIGKILL
```

- **Tip:** make your job runner log both fields, not one merged number.

---

<a id="22-looking-inside"></a>

## 22. Looking Inside a Running System

### Theory

- **Load is compared with** `number of CPUs` <!-- ok -->
- **Memory left to use** `available, not free` <!-- great -->
- **First vmstat line** `average since boot` <!-- bad -->

Linux already counts what every program does. The tools in this topic only **read those counts** and print them. Most of them read `/proc`, a directory that looks like files but is made up by the kernel each time you read it.

The one rule that makes the output readable: a number is either a **value right now** (memory in use, processes waiting) or a **difference between two readings** (CPU %, context switches per second). Before you trust a number, ask which kind it is, and over how long.

> **Diagram:** `t22-proc-source` — Every Tool Reads the Same Kernel Counts. kernel counters → `/proc` files → `ps`, `top`, `free`, `vmstat` → your screen.

> **Analogy** 🚗
>
> **Picture it — a car dashboard**
>
> The speed needle shows now. The trip meter only grows. To know your average speed you read the meter twice and divide by the time between. `top` does the same with CPU time.

> **Key idea**
>
> No tool sees more than the kernel counts. When two tools disagree, they usually measure **different intervals** or divide by **different totals**.

#### Where the Numbers Come From: `/proc`

Each process has a directory `/proc/PID`. A few files cover most questions:

1. `/proc/cpuinfo`: one block per CPU, with model and flags.
2. `/proc/meminfo`: the system's memory, in kB.
3. `/proc/loadavg`: the three load averages, then runnable threads / all threads, then the last PID created.
4. `/proc/PID/status`: name, state, memory (`VmSize`, `VmRSS`), thread count, context switches. A **context switch** is the CPU changing from one thread to another. **Voluntary** means the thread had to wait. **Nonvoluntary** means the kernel took the CPU away.
5. `/proc/PID/fd`: one link for each open [file descriptor](#16-file-descriptors), pointing at the file, pipe or socket.

```javascript
const fs = require("node:fs");
const os = require("node:os");

// /proc/self means "the process that is reading": here, this program.
const status = fs.readFileSync("/proc/self/status", "utf8");
const field = (name) => status.match(new RegExp("^" + name + ":\\s+(.*)$", "m"))[1];
console.log("state:", field("State"));                   // state: R (running)
console.log("threads > 1:", Number(field("Threads")) > 1); // threads > 1: true

// Every open file is a link inside /proc/self/fd.
const fd = fs.openSync("bookings.log", "a");
const target = fs.readlinkSync(`/proc/self/fd/${fd}`);
console.log("fd points at:", target.split("/").pop());   // fd points at: bookings.log
fs.closeSync(fd);

// os.totalmem() and /proc/meminfo report the same total.
const kB = Number(fs.readFileSync("/proc/meminfo", "utf8").match(/^MemTotal:\s+(\d+)/m)[1]);
console.log("same total:", os.totalmem() === kB * 1024);  // same total: true
```

#### `ps`: A Snapshot of Processes

`ps` prints one line per process at one moment. Ask for the columns you need with `-o`:

```text
ps -eo pid,ppid,stat,ni,pcpu,rss,nlwp,etime,wchan:20,comm --sort=-pcpu
```

1. `pid`, `ppid`: the process and its parent.
2. `stat`: the state. `R` running or ready to run, `S` sleeping (can be woken by a signal), `D` uninterruptible sleep (usually waiting for a disk), `T` stopped, `Z` zombie (dead, not yet collected), `I` idle kernel thread.
3. `ni`: the nice value. `nightly` runs at 10.
4. `rss`: memory in RAM, in KiB. `nlwp`: number of threads.
5. `etime`: how long ago it started. `wchan`: the kernel function a sleeper waits in.
6. `pcpu`: CPU time divided by the **whole life** of the process. It is not "now".

Extra letters may follow the state: `l` has several threads, `+` is in the terminal's foreground, `<` high priority, `N` low priority. You will also meet `ps aux` (the BSD style) and `ps -ef` (the UNIX style). Do not write `ps -aux`; the manual warns against it.

```bash
sleep 5 &                                  # waits for a timer
waiter=$!
sh -c 'while :; do :; done' &              # computes forever
spinner=$!
sleep 0.3
echo "waiter:  $(ps -o stat= -p $waiter | cut -c1)"    # waiter:  S
echo "spinner: $(ps -o stat= -p $spinner | cut -c1)"   # spinner: R
kill -STOP $spinner; sleep 0.2
echo "stopped: $(ps -o stat= -p $spinner | cut -c1)"   # stopped: T
kill -KILL $waiter $spinner
wait 2>/dev/null                           # collect both, so no zombie stays
```

#### `top` and `uptime`: Reading the Header

`uptime` prints one line: the time, how long the machine has been up, the users, and the **load average** over 1, 5 and 15 minutes. `top` starts with the same line and refreshes.

**Load** is the average number of threads that are running, ready to run, **or** in uninterruptible sleep (`D`). It is not a percentage, and it is not divided by the CPU count. On the 4 CPUs of `lantern-01`, a load of 4.00 made of CPU work means "just full". A load of 1.00 means three CPUs have nothing to do.

> **Diagram:** `t22-top-header` — Read the Header of `top` Line by Line. load → tasks → CPU split → memory, in the premiere's first minute.

1. **Tasks**: how many are running, sleeping, in `d-sleep`, stopped and zombie.
2. **`us`**: CPU time in programs. **`sy`**: in the kernel. **`ni`**: programs with a raised nice value.
3. **`id`**: idle. **`wa`**: idle while some disk or other I/O is still unfinished.
4. **`hi`, `si`**: handling hardware and software [interrupts](#3-interrupts-and-boot).
5. **`st`** (steal): time a virtual machine wanted to run but the host ran something else.
6. The CPU line covers only the time since the last refresh, averaged over all CPUs. Press `1` to see each CPU.

The load figures are **damped**: every 5 seconds the kernel blends the old value with the current count. So the "1-minute" figure is not a plain mean of the last 60 seconds.

```javascript
// The kernel's 1-minute load, in its own fixed-point numbers.
const ONE = 2048;    // 1.0
const EXP_1 = 1884;  // how much of the old value survives one 5 s step

function step(load, runnable) {
    const active = runnable * ONE;
    let next = load * EXP_1 + active * (ONE - EXP_1);
    if (active >= load) next += ONE - 1;   // round up while rising
    return Math.floor(next / ONE);
}

// One busy thread starts on an idle machine.
let load = 0;
for (let second = 5; second <= 180; second += 5) {
    load = step(load, 1);
    if (second % 60 === 0) console.log(`${second} s: ${(load / ONE).toFixed(2)}`);
}
// 60 s: 0.63
// 120 s: 0.87
// 180 s: 0.95
```

Below the header, each process has its own line. Three memory columns are often confused:

> **Diagram:** `t22-virt-res` — `VIRT`, `RES` and `SHR` Are Nested Ideas. address space mapped → part in RAM → part others may share.

1. **`VIRT`**: everything the process has mapped, including pages never touched and pages swapped out. It can be huge and harmless.
2. **`RES`**: the part in physical RAM now. This is the one to watch.
3. **`SHR`**: the part of `RES` that other processes may use too, such as library code. Adding up `RES` over processes counts shared pages several times.

**`%CPU` can pass 100.** By default 100% means one full CPU, so a process with two busy threads shows about 200%. Press `I` to divide by the number of CPUs instead. Press `H` to list threads. This program measures the same thing for itself:

```javascript
const { Worker } = require("node:worker_threads");

// Each worker just computes for 600 ms.
const spin = "const end = Date.now() + 600; while (Date.now() < end) {}";

const cpu0 = process.cpuUsage();            // first reading
const t0 = process.hrtime.bigint();
const jobs = [1, 2].map(() => new Promise((done) =>
    new Worker(spin, { eval: true }).on("exit", done)));

Promise.all(jobs).then(() => {
    const used = process.cpuUsage(cpu0);    // second reading minus first
    const wallUs = Number(process.hrtime.bigint() - t0) / 1000;
    const percent = 100 * (used.user + used.system) / wallUs;
    console.log("over 100%:", percent > 100);   // over 100%: true
});
// Needs at least 2 free CPUs. With one CPU the same work stays near 100%.
```

#### `free` and `vmstat`: Memory Now, and Flow over Time

`free -h` shows memory. The column that answers "can I start something bigger?" is **`available`**: the kernel's estimate of what new programs can use without swapping.

> **Diagram:** `t22-free-available` — Low `free` Is Normal; Read `available`. total RAM → used + file cache + free → `available` covers free and most of the cache.

Linux keeps file data it has read in spare RAM. This is the [page cache](#14-memory-in-practice), counted under `buff/cache`. So `free` near zero is healthy. `used` is worked out as `total - available`, which is why the columns do not add up to the total.

```bash
# Columns of the Mem: line: total used free shared buff/cache available
free -b | awk '/^Mem:/ {
    print "used == total - available:", ($2 - $7 == $3 ? "yes" : "no")
}'
# used == total - available: yes
```

`vmstat 1` prints a new line every second. Read these columns:

1. `r`: threads running or waiting for a CPU. Many more than the CPU count means a CPU queue.
2. `b`: processes blocked, waiting for I/O to finish.
3. `si`, `so`: memory swapped **in** and **out** per second. Steady non-zero values mean memory is short.
4. `bi`, `bo`: data read from and written to block devices.
5. `in`, `cs`: interrupts and context switches per second.
6. `us`, `sy`, `id`, `wa`, `st`: the same split as in `top`.

**Skip the first line.** It is the average since boot. `vmstat -y 1` leaves it out.

```bash
vmstat -w 1 3 | cut -c1-60
# --procs-- -----------------------memory---------------------
#    r    b         swpd         free         buff        cach
#   10    0            0     10280192        65032      539168
#    1    0            0     10405800        65044      537983
#    2    0            0     10384296        65068      539410
# (the output is cut at 60 characters; the si, so, cs and CPU columns follow)
```

#### Disks and Open Files: `df`, `du`, `lsof`

1. `df -h` asks each **file system** how full it is.
2. `du -sh DIR` walks a directory tree and adds up the files **it can find by name**.
3. `df -i` counts [inodes](#15-files-and-inodes), the fixed stock of file records. A disk with free bytes and no free inodes still says "No space left on device".
4. `lsof -p PID` lists what one process has open. `lsof -i` lists network connections. `lsof +L1` lists files that are **open but deleted**.

`df` and `du` can disagree. The usual reason is a deleted file that a process still holds open: it has no name, so `du` misses it, but its blocks stay in use.

> **Diagram:** `t22-deleted-open` — A Deleted File Still Takes Space While It Is Open. `du` walks names → none; `df` counts blocks → still used.

```bash
head -c 1000000 /dev/zero > boxoffice.log
exec 7< boxoffice.log          # this shell keeps the file open
rm boxoffice.log               # the name goes; the data stays

echo "names left: $(ls boxoffice.log 2>/dev/null | wc -l)"   # names left: 0
readlink /proc/$$/fd/7 | grep -o '(deleted)'     # (deleted)
echo "bytes still held: $(stat -L -c %s /proc/$$/fd/7)"   # bytes still held: 1000000
exec 7<&-                      # closing the last descriptor frees the space
```

Other reasons for a gap: blocks that ext4 reserves for the administrator (5% by default), files hidden under a mount point, and directories you are not allowed to read.

#### Kernel Messages and `strace`: What Is It Doing?

1. `dmesg -T` prints the kernel's own messages: disk errors, the [out-of-memory killer](#14-memory-in-practice), crashed programs. `journalctl -k` shows the same kind of message on systems that run systemd's journal.
2. `strace -p PID` shows each [system call](#2-system-calls) a running program makes, with its result. `-f` follows every thread and child. `-T` adds the time spent in each call. `-e trace=%file` keeps only file calls. `-c` prints a count table instead.

A program that "does nothing" is often blocked in one call: `strace` shows which. A program that fails with a vague message often shows the real error as `ENOENT` (no such file) or `EACCES` (not allowed).

```bash
# Why did it fail? Watch only the files it tries to open.
strace -e trace=openat -o trace.txt cat boxoffice.conf 2>/dev/null
grep boxoffice trace.txt
# openat(AT_FDCWD, "boxoffice.conf", O_RDONLY) = -1 ENOENT (No such file or directory)
```

> **Warning**
>
> `strace` stops the program at every system call. On the course's test machine a loop made of little but system calls ran about 74 times slower under it. Do not attach it to a busy `boxoffice` casually. [Topic 78](#78-tracing-and-profiling) covers lighter tools.

#### Limits, Privacy and Other Systems

1. **Snapshots miss short events.** A process that lives 20 ms may never appear in `top`. Recording and sampling tools are in [topic 78](#78-tracing-and-profiling).
2. **`wa` is a weak signal.** It is idle time with I/O outstanding, so a busy CPU hides it. The manual for `/proc/stat` calls the underlying counter unreliable. Confirm with `b`, with `D` states and with [`iostat`](#63-block-layer).
3. **Command lines are public by default.** Any user can usually read another's arguments, so never pass a password as an argument. Open files and environment variables are protected. The `hidepid` mount option of `/proc` can hide other users' processes.
4. **Other restrictions.** A system may limit `dmesg` to administrators. Ubuntu by default lets `strace` attach only to your own descendants, unless you are root.
5. **Versions.** `MemAvailable` exists since Linux 3.14. The two context-switch counts in `status` exist since 2.6.23.
6. **Elsewhere.** macOS has no `/proc`; its `ps`, `top` and `lsof` take different options, and `dtruss` plays the part of `strace`. Windows uses Task Manager and Process Monitor. In Node.js, `os.loadavg()` is always `[0, 0, 0]` on Windows.

```bash
# Run as root, then look as the unprivileged user "nobody" (UID 65534).
as_nobody="setpriv --reuid 65534 --regid 65534 --clear-groups"
$as_nobody cat /proc/$$/cmdline >/dev/null 2>&1 && echo "cmdline: readable" || echo "cmdline: refused"
$as_nobody cat /proc/$$/environ >/dev/null 2>&1 && echo "environ: readable" || echo "environ: refused"
# cmdline: readable
# environ: refused
```

#### When to Use It & How to Approach Problems with It

"The server is slow" is not yet a problem you can solve. First get **what** is slow, **since when**, and **for whom**. Then look at four suspects in turn. This is a typical first pass; [topic 79](#79-performance-method) turns it into a full method.

> **Diagram:** `t22-symptom-map` — Map Each Symptom to CPU, Memory, Disk or Waiting. "slow" → four suspects → the column that gives each away.

1. `uptime`: is the load high for 4 CPUs, and rising or falling?
2. `dmesg -T | tail`: any errors or killed processes?
3. `vmstat -y 1 5`: `r` for a CPU queue, `b` and `wa` for disk, `si`/`so` for swapping.
4. `free -h`: is `available` low? `df -h` and `df -i`: is a disk full?
5. `top`, then `1` and `H`: is one process, or one thread, at 100%?
6. Nothing is busy, yet it is slow: it is **waiting**. Check `stat` and `wchan` in `ps`, then `strace -f -T -p PID`, briefly.

> **Interactive animation:** `t22-first-look`

Use this routine for slowness, a full disk, growing memory or a hung process. Do not use these tools to find **which line of code** is hot: that needs a profiler. Do not use them to explain last night's outage unless something recorded the numbers then.

- **Best Practice — Know the normal.** Run the same commands on a calm evening and keep the output.
- **Best Practice — Two readings.** Watch several intervals before you decide.
- **Anti-Pattern — Reading `free` alone.** A full page cache is not a leak.
- **Anti-Pattern — Trusting the total.** "50% idle" can hide one thread pinned at 100%.

> **Tip**
>
> `ps -eo stat,pid,wchan:32,comm | awk '$1 ~ /D/'` lists only the processes in uninterruptible sleep. It is the quickest check when load is high and the CPUs are idle.

> **Interview**
>
> Expect: "Load is 8. Is that bad?" Answer: compared with how many CPUs, and is it `r` or `D`? Then: "Why is free memory near zero?" and "How can a process use 400% CPU?"

### Questions

1. Load is 9 on a 4-CPU server. Buy more CPUs?

At 18:05 Mira's booking page takes seconds to open. Asha runs two commands on `lantern-01` (story figures):

```text
$ uptime
 18:05:00 up 12 days,  load average: 9.00, 6.10, 2.80

$ vmstat -y 1 1
 r  b  swpd    free  si  so     bi    bo  us  sy  id  wa  st
 1  8     0  900000   0   0  52000  9000   6   4  40  50   0
```

What is going on, and would more CPUs help?

#### 1. Read Load as CPU Demand **Wrong conclusion**

The tempting picture: 9 waiting on 4 CPUs, so more than twice too little CPU. But look at the CPU line: `us + sy` is only 10%. The CPUs are mostly doing nothing.

- **Watch out:** load also counts threads in `D` state. It is not a CPU figure.

#### 2. Split the Load with `r` and `b` **Waiting on disk**

Picture two queues. `r` is the queue for a CPU: 1. `b` is the queue for I/O: 8. Together they account for the load of about 9. `wa` at 50 and a large `bi` point the same way: the disk is the queue.

Next, name the waiters and the reader:

```text
ps -eo stat,pid,wchan:32,comm | awk '$1 ~ /D/'    # who waits, and where in the kernel
iostat -xz 1                                      # which disk, and how long each request takes
```

If `nightly` turns out to be reading the 2 GB bookings log at rush time, the fix is to move or slow that job, not to buy CPUs.

- **Tip:** `si` and `so` are 0, so this is not swapping.

> **Interactive animation:** `t22-q-load`

2. Half the CPU is idle, yet tickets are late

During the rush, `top` shows this (story figures):

```text
%Cpu(s): 44.0 us,  8.0 sy,  0.0 ni, 47.0 id,  0.0 wa,  0.0 hi,  1.0 si,  0.0 st

  PID USER     S   %CPU  COMMAND
 4100 lantern  R  104.0  boxoffice
 4200 lantern  R   99.7  ticketd
```

Paid bookings arrive at 30 per second. A ticket costs 40 ms of CPU in `ticketd`, which renders on one thread. The queue between the two programs holds 8 jobs. How can tickets be late, and how soon is the queue full?

#### 1. Trust the Total **Misses the limit**

"47% idle, so there is spare CPU." That line is an average over 4 CPUs. About 2 CPUs' worth is idle, but `ticketd` cannot use it: one thread runs on one CPU at a time.

#### 2. Read per Process, then Do the Sums **One thread saturated**

`ticketd` sits at about 100%, which is one whole CPU. Confirm with `top -H -p 4200` that one thread does the work. Then picture a tap and a drain.

```javascript
const costMs = 40, arriving = 30, queueSize = 8;
const served = 1000 / costMs;            // tickets one thread finishes per second
const growth = arriving - served;        // jobs added to the queue per second
console.log(served, growth);             // 25 5
console.log(queueSize / growth, "s");    // 1.6 s
console.log(Math.ceil(arriving * costMs / 1000), "threads needed");  // 2 threads needed
```

The queue is full after 1.6 seconds. Run two renderers, for example two worker threads or two processes. The idle CPUs can take them.

- **Tip:** 2 workers can serve 50 tickets per second, which leaves room above 30.

3. `df` says the disk is filling up, `du` cannot find the files

A night warning arrives. `df -h /var` shows 200 GB used. `du -sh` over the same file system adds up to 20 GB. Someone deleted a huge `/var/log/lantern/boxoffice.log` yesterday, and `boxoffice` (PID 4100) has not restarted.

#### 1. Hunt for Big Files by Name **Finds nothing**

`du -ah /var | sort -h | tail` lists the largest files that still have names. The missing 180 GB has no name, so no search of the tree can show it.

#### 2. Ask Who Holds Deleted Files **Finds the holder**

Picture a file as data plus names that point at it. `rm` removes a name. The data goes only when the last name **and** the last open descriptor are gone. So ask for open files with no name left: `lsof +L1`. It gives the PID and the descriptor number.

Restarting `boxoffice` frees the space. If it must keep running, empty the file through `/proc`:

```bash
head -c 500000 /dev/zero > boxoffice.log
exec 7>> boxoffice.log                 # the logger still has it open
rm boxoffice.log
echo "before: $(stat -L -c %s /proc/$$/fd/7)"   # before: 500000
: > /proc/$$/fd/7                      # truncate the deleted file in place
echo "after: $(stat -L -c %s /proc/$$/fd/7)"    # after: 0
exec 7>&-
# The old log lines are lost for good: copy them out first if you need them.
```

- **Watch out:** a log rotation tool must make the program reopen its log, usually with a [signal](#21-signals).

> **Interactive animation:** `t22-q-deleted`

---

<a id="23-containers-and-vms"></a>

## 23. Containers and Virtual Machines: The Short Version

### Theory

- **A virtual machine** `own kernel` <!-- good -->
- **A container** `shared kernel` <!-- ok -->
- **Killed at the memory limit** `exit 137` <!-- bad -->

lantern-01 runs three programs: `boxoffice`, `ticketd` and `nightly`. They share everything. A leak in `ticketd` can eat the memory that `boxoffice` needs. Each program also sees all the others. There are two common ways to put walls between workloads on one machine.

1. **Virtual machine (VM).** A pretend computer made by software. It boots its own complete operating system, called the **guest**. The program that creates and runs VMs is the **hypervisor**. The real system underneath is the **host**.
2. **Container.** An ordinary process of the host. The kernel shows it a private view of the system and gives it a limited budget. No second operating system starts.

The fact that explains almost everything else: **a VM brings its own kernel, and a container borrows the host's kernel.** The kernel is the core of the operating system, the part that controls the hardware.

> **Diagram:** `t23-two-stacks` — A VM Adds a Kernel; a Container Does Not. VM: app, guest kernel, hypervisor, hardware. Container: app, host kernel, hardware.

> **Analogy** 🏢
>
> **Picture it — separate houses and flats in one block**
>
> A VM is a separate house: its own walls, boiler and fuse box. A container is a flat in one block: its own front door and its own electricity meter, but one shared boiler. If the boiler breaks, every flat is cold. Track two things for each workload: **which kernel** serves it, and **which limit** it can hit.

> **Interactive animation:** `t23-make-container`

#### A Virtual Machine Runs a Whole Second Computer

The hypervisor gives each guest **virtual hardware**: virtual CPUs, memory, disk and network card.

1. Most guest instructions run directly on the real CPU, so plain calculation stays fast.
2. When the guest does something sensitive, such as talking to a device, the CPU hands control to the hypervisor. The hypervisor does the job and resumes the guest.
3. The guest has its own scheduler, memory manager and file systems. It can be a different operating system from the host.
4. On Linux the kernel part of the hypervisor is called **KVM**. A second program supplies the virtual devices.
5. A **microVM** is a VM with very few virtual devices, built to start fast. Firecracker is one.

The course's test machine is itself a VM. A program can often tell, because the virtual CPU reports a `hypervisor` flag.

```bash
# Does this CPU say that a hypervisor is underneath?
if grep -qw hypervisor /proc/cpuinfo; then
  echo "running under a hypervisor: yes"
else
  echo "no hypervisor flag"
fi
# running under a hypervisor: yes   (on the course's test machine)
```

How hypervisors work inside is in [topic 76](#76-virtualisation).

#### A Container Is a Process With a Private View

The kernel has no object called "container". A tool combines ordinary kernel features around a process.

1. **Namespaces** decide what the process can **see**. Each kind hides one thing: process IDs, mounted file systems, host name, network, user IDs and a few more.
2. **Control groups (cgroups)** decide how much it can **use**: CPU time, memory, number of processes.
3. **A root file system** from an image gives it its own `/usr`, `/etc` and so on.
4. **Extra restrictions** take away privileges and block some system calls.

In a new **PID namespace** (a private list of process IDs), the first process is number 1. The host still sees the same process under another number.

> **Diagram:** `t23-private-view` — One Process, Two Numbers. Host: `ticketd` is PID 4200 among all processes. Inside its PID namespace: PID 1, alone.

The `unshare` command starts a program in new namespaces. This needs root, or a user namespace (a namespace that makes you "root" only inside it).

```bash
before=$(hostname)
kernel=$(uname -r)
# new process-ID, mount and host-name namespaces
unshare --pid --fork --mount-proc --uts bash -c '
  echo "inside: my PID is $$"
  hostname ticket-box
  echo "inside: host name is $(hostname)"
  [ "$(uname -r)" = "$1" ] && echo "inside: same kernel as the host"
' _ "$kernel"
[ "$(hostname)" = "$before" ] && echo "outside: host name unchanged"
# inside: my PID is 1
# inside: host name is ticket-box
# inside: same kernel as the host
# outside: host name unchanged
```

This is not yet a full container: it has no limits and no separate root file system. [Topic 74](#74-namespaces-and-cgroups) covers every namespace, and [topic 75](#75-how-containers-work) builds a container by hand.

#### Budgets: Memory Limits and CPU Throttling

A cgroup limit is enforced by the kernel on all processes in the group together. The two common limits fail in very different ways.

1. **Memory is a hard wall.** Usage reaches the limit, the kernel tries to free some, and if it cannot, the **OOM killer** (out of memory) kills a process in the group with `SIGKILL`. A shell reports 128 + 9 = **137**.
2. **CPU is a meter.** The group gets a **quota** of CPU time in each **period**, often 100 ms. When the quota is used up, its threads wait for the next period. This is **throttling**. Nothing dies; things get slower.
3. **The defaults are no limit.** In cgroup v2, the current design, `memory.max` is `max` and `cpu.max` is `max 100000` (no quota, 100,000 µs period).
4. **Docker sets the same limits** with `--memory` and `--cpus`. `--cpus=".5"` means 50 ms of CPU in every 100 ms.

> **Diagram:** `t23-budgets` — Memory Kills, CPU Waits. Memory over limit → `SIGKILL` → 137. CPU quota used → pause until the next period.

The test machine uses the older cgroup v1 file names. This script needs root and cgroup v1.

```bash
g=/sys/fs/cgroup/memory/t23-mem-$$
mkdir "$g"
echo $((64 * 1024 * 1024)) > "$g/memory.limit_in_bytes"   # 64 MiB
# the inner shell joins the group, then becomes node
{ sh -c "echo \$\$ > $g/cgroup.procs
  exec node -e 'Buffer.alloc(200 * 1024 * 1024, 1)'"; } 2>/dev/null
echo "exit status: $?"
grep '^oom_kill ' "$g/memory.oom_control"
rmdir "$g"
# exit status: 137
# oom_kill 1
```

On a normal Ubuntu 24.04 system (cgroup v2) you set and read the same things like this.

```bash
# Documentation-derived. $g is a cgroup v2 directory.
echo 256M > "$g/memory.max"
echo "50000 100000" > "$g/cpu.max"   # 50 ms of CPU per 100 ms
cat "$g/memory.events"               # oom_kill counts the kills
grep throttled "$g/cpu.stat"         # nr_throttled, throttled_usec
```

A program may not notice its limit. `/proc/meminfo` and `/proc/cpuinfo` describe the host even inside a container, and Node's `os.totalmem()` can report the host's memory. Ask `process.constrainedMemory()` for the limit.

```bash
g=/sys/fs/cgroup/memory/t23-see-$$
mkdir "$g"
echo $((256 * 1024 * 1024)) > "$g/memory.limit_in_bytes"
sh -c "echo \$\$ > $g/cgroup.procs; exec node -e '
  const os = require(\"os\");
  const limit = process.constrainedMemory();
  console.log(\"limit:\", limit / 1048576, \"MiB\");
  console.log(\"totalmem is larger than the limit:\", os.totalmem() > limit);
'"
rmdir "$g"
# limit: 256 MiB
# totalmem is larger than the limit: true
```

#### PID 1 Inside the Container

The first process of a PID namespace is its **init**. Linux treats it specially.

1. A signal from inside the namespace reaches PID 1 **only if PID 1 has a handler** for it. A handler is a function the program registers to run when the signal arrives.
2. The same holds for signals from the host, except `SIGKILL` and `SIGSTOP`, which are always delivered.
3. Orphaned processes in the namespace are handed to PID 1. It must collect them with `wait()`, or they stay as zombies (dead, but still listed).
4. When PID 1 exits, the kernel kills every other process in the namespace.

So a program with no `SIGTERM` handler ignores a polite stop request when it is PID 1. Either write the handler, or start a tiny init in front of it (`docker run --init`). Signals are in [topic 21](#21-signals).

> **Diagram:** `t23-pid1` — PID 1 Ignores What It Does Not Handle. `SIGTERM`, no handler → dropped; with handler → clean exit; `SIGKILL` from host → always works.

```bash
unshare --pid --fork --mount-proc sh -c '
  kill -TERM $$
  echo "PID $$ had no handler: still alive"
  trap "echo handler ran; exit 0" TERM
  kill -TERM $$
'
# PID 1 had no handler: still alive
# handler ran
```

#### Files Come in Layers

A container starts from an **image**: a packaged root file system, stored as a stack of read-only **layers**. Linux commonly joins them with **overlayfs**, a file system that shows several directories as one.

1. The image layers are **lower** directories. Nothing writes to them, so many containers share one copy.
2. Each container gets one empty **upper** directory for its changes.
3. Changing a file from a lower layer first copies the whole file up. This is **copy-up**. It makes the first write to a big file slow.
4. Deleting such a file leaves a **whiteout** in the upper layer: a marker that hides the lower file.
5. The upper layer goes away with the container. Data you must keep, such as `bookings.log`, belongs on a **volume**: a host directory mounted into the container.

> **Diagram:** `t23-layers` — Changes Land in the Upper Layer Only. Edit `screen1.conf` → copy in upper; delete `notes.txt` → whiteout; image unchanged.

```bash
# needs root; everything happens in a private mount namespace
unshare --mount bash -c '
  mount --make-rprivate /
  d=$(mktemp -d); mount -t tmpfs t "$d"; cd "$d"
  mkdir image upper work merged
  echo "seats=120" > image/screen1.conf
  echo "draft" > image/notes.txt
  mount -t overlay o -o lowerdir=image,upperdir=upper,workdir=work merged
  echo "seats=110" > merged/screen1.conf
  rm merged/notes.txt
  echo "container sees: $(cat merged/screen1.conf)"
  echo "image still has: $(cat image/screen1.conf)"
  echo "upper holds: $(echo upper/*)"
  stat -c "notes.txt in upper: %F" upper/notes.txt
  cd /; umount "$d/merged" "$d"; rmdir "$d"
'
# container sees: seats=110
# image still has: seats=120
# upper holds: upper/notes.txt upper/screen1.conf
# notes.txt in upper: character special file
```

#### Start-up, Isolation and the Kernel You Get

1. **Start-up.** A container starts by creating a process and doing some set-up. A VM must also boot a kernel. MicroVMs shrink that: Firecracker's specification promises at most 125 ms to the guest's first program, with a tuned guest kernel, 1 virtual CPU and 128 MiB, on its reference hardware.
2. **Overhead.** A container costs about what its processes cost. A VM also needs memory for its guest kernel. Firecracker's own overhead is specified as at most 5 MiB, not counting the guest.
3. **Isolation.** A container's wall is the host kernel's system call interface. One exploitable kernel bug can cross it. A VM's wall is the hardware virtualisation and a smaller set of virtual devices. It is stronger, but not perfect: some CPU side-channel attacks cross VMs too.
4. **Kernel version.** `uname -r` in a container shows the **host's** kernel, whatever distribution the image holds. A feature the host kernel lacks is missing in the container. A VM shows its guest kernel.
5. **Other systems.** A Linux container needs a Linux kernel, so on macOS, Docker Desktop runs containers inside a Linux VM. WSL 2 on Windows also runs a real Linux kernel in a VM. Windows has its own containers, either sharing the Windows kernel (process isolation) or each in a small VM (Hyper-V isolation).

The two also combine. A common arrangement is containers inside VMs: the VM separates customers, and containers package the programs.

> **Key idea**
>
> A container is a normal host process with a private view and a budget. It is not a small computer. Whatever depends on the kernel (version, bugs, features) is shared with the host.

> **Warning**
>
> "Root in a container" is not automatically harmless. Without a user namespace it is the same user ID 0 as root on the host, held back only by the other restrictions. A `--privileged` container can take control of the host. So can one that is given the Docker socket: it can ask Docker to start a new container with the host's whole file system inside.

#### When to Use It & How to Approach Problems with It

1. **Ship a program with its libraries, on a Linux host.** Use a container.
2. **Stop one service from starving another.** Use cgroup limits, with or without a container.
3. **Run a different operating system or kernel version.** Use a VM.
4. **Run code you do not trust, such as code uploaded by strangers.** Use a VM, microVM or another stronger sandbox ([topic 75](#75-how-containers-work)). A plain container is not enough.

When a containerised program misbehaves, go in this order.

1. **How did it end?** 137 means `SIGKILL`: check the cgroup's `oom_kill` count.
2. **Is it slow, not dead?** Check `nr_throttled` in `cpu.stat`.
3. **Does it ignore a stop request?** Check which program is PID 1.
4. **Did a file vanish when the container was replaced?** It was in the upper layer, not on a volume.
5. **Does a feature not exist?** Check the host's kernel version.

- **Strength — Containers are light.** They are processes, so they start quickly and share image layers.
- **Weakness — Containers share one kernel.** A kernel crash or exploit affects all of them.
- **Strength — VMs isolate well.** Each has its own kernel and can run another operating system.
- **Weakness — VMs cost more.** Each boots a kernel and reserves memory for it.

> **Tip**
>
> Every container process is visible from the host. `ps`, `/proc` and the tools of [topic 22](#22-looking-inside) work on it as on any process.

> **Interview**
>
> "What is the difference between a container and a VM?" Answer with the kernel first: shared or own. Then namespaces (what it sees), cgroups (what it may use), and what that means for isolation. "A lightweight VM" is the answer to avoid.

### Questions

1. Where should each workload run?

Lantern Cinema has three new needs on lantern-01 (Linux 6.18, Ubuntu 24.04).

```text
A. ticketd        our own code; must not starve boxoffice of memory
B. poster plugin  code uploaded by an outside company
C. an old till program that runs only on Windows
```

For each, pick a container or a VM.

#### 1. Containers for Everything **Unsafe or impossible**

It is tempting: one tool, quick starts. Picture all three as processes on one Linux kernel, then ask what that kernel has to do for each.

1. A works: `ticketd` is our Linux program and needs only a memory limit.
2. B is risky: the stranger's code talks straight to the host kernel. One kernel bug reaches `bookings.log`.
3. C cannot work: a Windows program needs Windows, and the only kernel here is Linux.

- **Watch out:** "it is in a container" says nothing about how much you trust the code.

#### 2. Choose by Kernel and Trust **Matches each need**

Ask two questions in order: does it need another kernel, and do I trust the code?

1. A: **container** (or just a cgroup). Same kernel, trusted code. A limit of 128 MiB protects `boxoffice`.
2. B: **VM or microVM**. The code is not trusted, so it gets its own kernel. It receives only the files it needs.
3. C: **VM** with a Windows guest.

- **Tip:** a VM is also the answer for "I must test on an older kernel".

2. `ticketd` keeps dying with exit status 137

`ticketd` runs in a container with a memory limit of 128 MiB. On a normal evening it is fine. In the premiere rush it disappears, its log ends mid-ticket with no error, and the exit status is 137.

```text
ticketd at rest            60 MiB
each ticket being rendered 12 MiB
jobs that can be waiting   8
current code               starts rendering every job as soon as it arrives
```

#### 1. Restart It and Raise the Limit **Hides the cause**

A restart makes the symptom go away for a while, so it feels like a fix. Raising the limit to 160 MiB covers 8 jobs today: 60 + 8 × 12 = 156 MiB.

But nothing in the code stops a ninth render. The queue holds 8 jobs, yet the code empties it as fast as jobs arrive, so more than 8 renders can run at once. The next bigger rush hits the new limit.

- **Watch out:** no error message is expected. `SIGKILL` cannot be caught, so the program never gets to log anything.

#### 2. Read the Counters, Then Bound the Work **Finds the cause**

137 is 128 + 9, so something sent `SIGKILL`. Check whether it was the memory limit, then work out what fills it.

```bash
# Documentation-derived. $g is the container's cgroup directory.
cat "$g/memory.max"             # 134217728
grep oom_kill "$g/memory.events"  # a count above 0 confirms it
```

The arithmetic: 5 renders use 120 MiB, and the 6th needs 132 MiB, which is over 128. Allow at most 4 at once: 60 + 4 × 12 = 108 MiB, with room to spare.

```javascript
// Goal: see where the limit is crossed, with and without a cap on renders.
const LIMIT = 128, BASE = 60, PER_TICKET = 12;

function run(jobs, maxAtOnce) {
    let peak = BASE;
    for (let i = 1; i <= jobs; i++) {
        const active = Math.min(i, maxAtOnce);
        const used = BASE + active * PER_TICKET;
        if (used > LIMIT) return `killed when render ${active} starts (${used} MiB)`;
        peak = Math.max(peak, used);
    }
    return `survives, peak ${peak} MiB`;
}

console.log(run(8, Infinity));  // killed when render 6 starts (132 MiB)
console.log(run(8, 4));         // survives, peak 108 MiB
// Cost: waiting jobs stay in the queue a little longer.
```

- **Tip:** set the cap from the limit, using `process.constrainedMemory()`, so that both change together.

> **Interactive animation:** `t23-q-oom`

3. Why does a 40 ms ticket take 120 ms?

`ticketd` needs 40 ms of CPU per ticket. Its container has `cpu.max` set to `20000 100000`: 20 ms of CPU in every 100 ms. The machine is idle otherwise, and monitoring shows low CPU use. One ticket starts at the beginning of a period. When is it done?

#### 1. Count Only CPU Time **Predicts 40 ms**

It is natural to reason: 4 free CPUs, 40 ms of work, so 40 ms. This ignores the meter. Idle CPUs do not give the group more quota.

- **Watch out:** low average CPU use and heavy throttling can happen together.

#### 2. Walk Through the Periods **120 ms, correct**

Spend the quota period by period. Period 1 runs 20 ms, then waits until 100 ms. Period 2 runs the other 20 ms, from 100 to 120 ms.

```javascript
// Goal: wall-clock finish time of one thread under a CPU quota.
// Assumes the work starts at the beginning of a period.
function finish(cpuMs, quotaMs, periodMs = 100) {
    let left = cpuMs, start = 0;
    while (left > quotaMs) {   // the quota runs out: wait for the next period
        left -= quotaMs;
        start += periodMs;
    }
    return start + left;
}

console.log("ticket, 20 ms quota:", finish(40, 20), "ms");   // ticket, 20 ms quota: 120 ms
console.log("ticket, 50 ms quota:", finish(40, 50), "ms");   // ticket, 50 ms quota: 40 ms
const night = finish(360000, 50) / 60000;
console.log("nightly, 50 ms quota:", night.toFixed(1), "min"); // nightly, 50 ms quota: 12.0 min
// A quota caps the rate, even when other CPUs sit idle.
```

You can watch the same effect for real on the test machine (root, cgroup v1).

```bash
g=/sys/fs/cgroup/cpu/t23-cpu-$$
mkdir "$g"
echo 20000 > "$g/cpu.cfs_quota_us"     # 20 ms per 100 ms
sh -c "echo \$\$ > $g/cgroup.procs; exec node -e '
  const t = Date.now(), c = process.cpuUsage();
  while (process.cpuUsage(c).user + process.cpuUsage(c).system < 200000);
  console.log(\"waited much longer than it ran:\", Date.now() - t > 500);
'"
awk '/nr_throttled/ { print "throttled:", ($2 > 0 ? "yes" : "no") }' "$g/cpu.stat"
rmdir "$g"
# waited much longer than it ran: true
# throttled: yes
```

- **Tip:** for short jobs that must answer quickly, raise the quota or remove it. See [topic 46](#46-cpu-cgroups-and-sched-ext) for the details.

> **Interactive animation:** `t23-q-throttle`

---

<a id="advanced"></a>

## Advanced

Everything underneath: how the kernel is entered and booted, how locks and schedulers are built, how memory and file systems work inside, how containers and virtual machines are assembled, and how to trace, measure and debug a live system. Advanced builds on Basic and does not repeat it.

<a id="unit-5"></a>

## Unit 5 — Kernel Entry, Boot and Process Internals

The exact path into and out of the kernel, how a machine starts, how kernels are structured, and the full story of process creation, identity and executables.

---

<a id="29-process-creation-in-depth"></a>

## 29. Process Creation in Depth: clone, vfork, posix_spawn and pidfd

### Theory

- **One primitive** `clone` <!-- great -->
- **fork cost grows with** `resident memory` <!-- ok -->
- **Exit value the parent sees** `8 bits` <!-- ok -->
- **A stored PID** `can be reused` <!-- bad -->

[Topic 5](#5-fork-exec-wait) showed the four calls: `fork`, `exec`, `wait`, `exit`. This topic opens them up. It shows what is really copied, what it costs, and which newer calls avoid the cost and the races.

The idea that holds it together: **the kernel only creates tasks**. A task is one schedulable flow of execution. When it creates one, a set of flags says, resource by resource, whether the new task **shares** it with the creator or gets its own **copy**. A "process" and a "thread" are two common choices of flags.

#### What fork Copies

`fork()` makes a child that looks like the parent at that instant. It does not copy the data pages. Linux uses **copy-on-write**: both processes point at the same physical pages (frames), marked read-only. The first write by either side triggers a page fault, and the kernel copies that one page. The manual names the remaining cost: copying the parent's **page tables** (the map from virtual addresses to frames) and creating a new task structure.

1. **Copied: page tables.** Every mapped page has an entry, so the work grows with memory size.
2. **Copied: the file descriptor table.** The child gets its own table. Each slot points at the same **open file description** (the kernel object that holds the file offset and flags), so a read in the child moves the parent's offset too.
3. **Copied: signal dispositions and the signal mask.** A handler installed in the parent is installed in the child. Pending signals are not copied.
4. **Also inherited:** environment, working directory, umask, credentials, resource limits, nice value, process group and session.
5. **Reset in the child:** its PID and parent PID, CPU times, pending signals, timers, memory locks and `fcntl` record locks.

> **Diagram:** `t29-fork-copies` — fork Copies the Maps, Not the Data. Page table and descriptor table are duplicated; frames and open file descriptions are shared.

```c
#include <fcntl.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/wait.h>
#include <unistd.h>

static void on_usr1(int s) { (void)s; }

int main(void) {
    int seats = 120;                          // private after the first write
    FILE *f = fopen("log", "w"); fputs("B-000417", f); fclose(f);
    int fd = open("log", O_RDONLY);           // one open file description
    signal(SIGUSR1, on_usr1);
    pid_t pid = fork();
    if (pid == 0) {
        char c[2]; struct sigaction sa;
        read(fd, c, 2);                       // moves the shared offset
        sigaction(SIGUSR1, NULL, &sa);
        seats--;                              // copy-on-write: child only
        printf("child:  seats %d, handler copied %d\n", seats, sa.sa_handler == on_usr1);
        exit(0);
    }
    waitpid(pid, NULL, 0);
    printf("parent: seats %d, file offset %ld\n", seats, (long)lseek(fd, 0, SEEK_CUR));
    // child:  seats 119, handler copied 1
    // parent: seats 120, file offset 2
    return 0;
}
```

In a multithreaded process, **only the calling thread exists in the child**. The memory is copied, including every lock, but the threads that held those locks are gone. So the child may call only **async-signal-safe** functions (the short list that is safe inside a signal handler) until it calls `exec`. `printf` and `malloc` are not on that list. `_Fork()` (glibc 2.34, POSIX 2024) is a fork that skips the `pthread_atfork` handlers and is safe to call from a signal handler.

#### What fork Costs

The copy of the page tables is proportional to the memory the parent has touched. With 4 KiB pages and 8 bytes per entry, `boxoffice` at 180 MiB has 46,080 lowest-level entries, which is 360 KiB of tables to build. A 24 GiB process has about 48 MiB.

Measured on the course's test machine, the time until `fork` returned in the parent was:

1. About 67 µs for a tiny program.
2. About 0.8 ms with 100 MiB more memory.
3. About 7 ms with 1000 MiB more memory. `vfork` and `posix_spawn` did not grow this way.

Redis, which forks to save a snapshot, reports about 9 to 13 ms per GB on good hardware and virtual machines, and far more on old Xen. Huge pages change the trade: there are fewer entries to copy, but a later write may have to copy 2 MiB instead of 4 KiB.

> **Diagram:** `t29-cost-bars` — fork Gets Slower as the Parent Grows. Measured call time for +0, +100 MiB and +1000 MiB of resident memory.

There is a second bill after `fork` returns. Each page written by either side now takes one fault and one copy. The program below counts them.

```c
#include <stdio.h>
#include <string.h>
#include <sys/mman.h>
#include <sys/resource.h>
#include <sys/wait.h>
#include <unistd.h>

static long pte_kib(void) {                   // size of this process's page tables
    char line[128]; long kib = 0;
    FILE *f = fopen("/proc/self/status", "r");
    while (fgets(line, sizeof line, f)) sscanf(line, "VmPTE: %ld", &kib);
    fclose(f); return kib;
}

int main(void) {
    size_t n = 100UL << 20, page = 4096;
    long before = pte_kib();
    char *p = mmap(NULL, n, PROT_READ | PROT_WRITE, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
    madvise(p, n, MADV_NOHUGEPAGE);           // keep 4 KiB pages so the count is clean
    memset(p, 1, n);
    long grew = pte_kib() - before;
    printf("page tables grew by about 200 KiB: %d\n", grew >= 196 && grew <= 220);
    fflush(stdout);
    if (fork() == 0) {
        struct rusage a, b;
        getrusage(RUSAGE_SELF, &a);
        for (size_t i = 0; i < n; i += page) p[i] = 2;
        getrusage(RUSAGE_SELF, &b);
        long faults = b.ru_minflt - a.ru_minflt;
        printf("%zu pages written, one fault each: %d\n", n / page,
               faults >= (long)(n / page) && faults < (long)(n / page) + 100);
        fflush(stdout); _exit(0);
    }
    wait(NULL);
    // page tables grew by about 200 KiB: 1
    // 25600 pages written, one fault each: 1
    return 0;
}
```

The fault path itself is the subject of [topic 50](#50-page-faults-and-cow).

#### vfork, clone and clone3

`vfork()` skips the copy. The child **borrows** the parent's memory, stack included, and the calling thread sleeps until the child calls `exec` or `_exit`. Until then the child must not return from the function, call `exit`, or change data. POSIX removed `vfork` in 2008; Linux and glibc still have it.

`clone` is the general call. `vfork` is `clone` with `CLONE_VM | CLONE_VFORK | SIGCHLD`, and glibc's `fork` is essentially `clone` with `SIGCHLD`. `clone3` is the newer form: it takes a `struct clone_args`, which has room for more flags and fields.

1. `CLONE_VM`: share the memory.
2. `CLONE_FILES`: share the descriptor table, so a `close` in one is a close in both. `CLONE_FS` shares root, working directory and umask.
3. `CLONE_SIGHAND`: share the handler table; needs `CLONE_VM`. `CLONE_THREAD`: join the caller's thread group, so both report one PID; needs `CLONE_SIGHAND`.
4. `CLONE_VFORK`: suspend the caller until the child calls `exec` or `_exit`.
5. `CLONE_NEWNS`, `NEWPID`, `NEWNET`, `NEWUSER`, `NEWUTS`, `NEWIPC`, `NEWCGROUP`: give the child new **namespaces** (private views of system resources). All but the user one need `CAP_SYS_ADMIN`. They are the base of [containers](#74-namespaces-and-cgroups).
6. `CLONE_PIDFD`: return a file descriptor that names the child. `CLONE_CLEAR_SIGHAND`: reset caught signals in the child.

Linux 7.1 added four `clone3` flags, which the 6.18 machine does not have. `CLONE_AUTOREAP` reaps the child automatically, with no zombie and no `SIGCHLD`. `CLONE_PIDFD_AUTOKILL` kills the child when its pidfd is closed; it needs the two flags `CLONE_PIDFD` and `CLONE_AUTOREAP`, plus `CLONE_NNP` or `CAP_SYS_ADMIN`. `CLONE_NNP` sets `no_new_privs` (exec can no longer add privileges). `CLONE_EMPTY_MNTNS` starts the child with an empty mount namespace.

> **Diagram:** `t29-clone-flags` — Flags Decide: Share or Copy. fork, vfork and a POSIX thread are three flag sets of one call.

```c
#define _GNU_SOURCE
#include <fcntl.h>
#include <sched.h>
#include <signal.h>
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

static int seats, fd;
static char stack[1 << 16];

static int child(void *arg) {
    (void)arg; seats = 119; close(fd);
    return 0;
}

static void run(const char *name, int flags) {
    seats = 120; fd = open("/dev/null", O_RDONLY);
    pid_t pid = clone(child, stack + sizeof stack, flags | SIGCHLD, NULL);
    waitpid(pid, NULL, 0);
    printf("%-12s seats %d, fd %s\n", name, seats, fcntl(fd, F_GETFD) < 0 ? "closed" : "open");
    close(fd);
}

int main(void) {
    run("no flags", 0);                  // seats 120, fd open: two copies
    run("CLONE_VM", CLONE_VM);           // seats 119, fd open: shared memory
    run("CLONE_FILES", CLONE_FILES);     // seats 120, fd closed: shared table
    // no flags     seats 120, fd open
    // CLONE_VM     seats 119, fd open
    // CLONE_FILES  seats 120, fd closed
    return 0;
}
```

#### posix_spawn and How Node.js Spawns

`posix_spawn()` does "start this program with these settings" in one library call. You pass a path, arguments, environment, a list of **file actions** (open, close, `dup2`) and **attributes** (signal mask, process group, `POSIX_SPAWN_SETSID`). Since glibc 2.24 it uses `CLONE_VM | CLONE_VFORK`, and glibc 2.39 calls `clone3` with `CLONE_CLEAR_SIGHAND` as well. No page tables are copied, so the cost does not grow with the parent. That is why large programs prefer it; Go made the same move in Go 1.9.

It returns an error number, not `-1`. glibc 2.39 reports a failed `exec` directly, although POSIX also allows the child to exit with status 127, so portable code checks both. `pthread_atfork` handlers do not run. If you need a step it does not offer, you still need `fork` or `clone`.

```c
#include <errno.h>
#include <fcntl.h>
#include <spawn.h>
#include <stdio.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>

extern char **environ;

int main(void) {
    posix_spawn_file_actions_t fa;
    posix_spawn_file_actions_init(&fa);
    // in the child only: stdout goes to the file "out"
    posix_spawn_file_actions_addopen(&fa, 1, "out", O_WRONLY | O_CREAT | O_TRUNC, 0644);
    char *argv[] = { "echo", "ticket for F7", NULL };
    pid_t pid;
    int rc = posix_spawn(&pid, "/bin/echo", &fa, NULL, argv, environ);
    int st; waitpid(pid, &st, 0);
    char buf[64] = ""; FILE *f = fopen("out", "r"); fgets(buf, sizeof buf, f);
    printf("spawn %d, exit %d, file: %s", rc, WEXITSTATUS(st), buf);
    rc = posix_spawn(&pid, "/no/such/renderer", NULL, NULL, argv, environ);
    printf("missing program: %s\n", strerror(rc));
    // spawn 0, exit 0, file: ticket for F7
    // missing program: No such file or directory
    return 0;
}
```

Node.js does **not** use this on Linux. libuv, the library under Node, calls `fork()` on the thread that called `spawn`, which is the main thread, and learns about `exec` errors through a pipe. So `spawn()` blocks the event loop while the page tables are copied: measured at about 1.5 ms when the Node process held 43 MiB, and 16 ms at about 1 GiB. On macOS libuv uses `posix_spawn`. Also note that `child_process.fork()` is not Unix `fork`: it starts a fresh Node with a message channel.

Windows has no `fork`. `CreateProcess` builds a new process from a program file, and killing a Windows parent does not kill its children.

#### What exec Resets

`exec` replaces the program inside the **same process**. The PID does not change. The rule of thumb: whatever lived in the old program's memory is gone, and whatever the kernel holds about the process stays.

1. **Gone:** memory mappings, other threads, caught handlers (back to default), the alternate signal stack, `atexit` handlers, POSIX timers, memory locks.
2. **Kept:** PID, parent, process group, session, working directory, umask, resource limits, nice value, signal mask, pending signals, ignored signals, and open descriptors **without close-on-exec**.

**Close-on-exec** is a per-descriptor flag: close this one when `exec` happens. Set it at creation time (`O_CLOEXEC`, `pipe2`, `SOCK_CLOEXEC`). Setting it later with `fcntl` leaves a window in which another thread can fork. libuv opens files with it, so Node children do not receive your files by accident.

> **Diagram:** `t29-exec-keeps` — exec Keeps the Process and Drops the Program. Kernel-held state survives; in-memory state does not.

```javascript
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");

const fd = fs.openSync("bookings.log", "a");       // libuv sets close-on-exec
const look = (n, stdio) =>
  spawnSync("sh", ["-c", `test -e /proc/self/fd/${n} && echo open || echo closed`],
            { encoding: "utf8", stdio }).stdout.trim();

console.log("by number:", look(fd, "pipe"));                     // by number: closed
console.log("listed in stdio[3]:", look(3, ["pipe", "pipe", "pipe", fd])); // listed in stdio[3]: open

const a = spawnSync("sh", ["-c", "exit 261"]);     // only the low 8 bits survive
console.log(a.status, a.signal);                   // 5 null
const b = spawnSync("sh", ["-c", "kill -TERM $$"]);
console.log(b.status, b.signal);                   // null SIGTERM
```

The kernel also decides **how** to run a file. A script starting `#!` runs its interpreter as `interpreter [optional-arg] path args`. On Linux the rest of the first line is **one** argument. Only the first 255 characters count, interpreters can be nested four deep, and set-user-ID on a script is ignored. `env -S` splits one argument into several.

```bash
printf '#!/bin/echo one two  three\n' > s.sh
chmod +x s.sh
./s.sh argX        # one two  three ./s.sh argX
printf '#!/bin/sh\r\necho hi\r\n' > win.sh     # Windows line endings
chmod +x win.sh
./win.sh 2>/dev/null || echo "failed: the interpreter name ends in \\r"
# failed: the interpreter name ends in \r
```

**binfmt_misc** extends the same idea. You register a magic number or file extension together with an interpreter under `/proc/sys/fs/binfmt_misc`, and `exec` then runs such files through it, for example ARM programs through `qemu-user`. Linux 7.3 added a BPF handler type and new flags.

Errors to recognise: `ENOENT` can mean the file **or its interpreter or loader** is missing; `E2BIG` means arguments plus environment are too long; `ENOEXEC` means an unknown format. If `exec` fails after the old program is already torn down, the kernel kills the process with `SIGSEGV`. Loading ELF files belongs to [topic 32](#32-elf-linking-loading).

#### exit, wait and the Status Word

`exit()` runs `atexit` handlers and flushes the C library's buffers, then calls `_exit()`. `_exit()` does neither: the kernel closes the descriptors and ends all threads. A child created by `fork` that does not `exec` should end with `_exit`, or it flushes a copy of the parent's buffers (question 2).

`waitpid` returns a 16-bit **status word**. Read it with the macros, never by hand in real code. On Linux it is laid out like this:

1. **Normal exit:** the low byte is 0 and the next byte is the exit value. `exit(7)` gives `0x0700`.
2. **Killed by a signal:** the low 7 bits are the signal; bit `0x80` says a core dump was written. `SIGKILL` gives `0x0009`.
3. **Stopped:** the low byte is `0x7f` and the next byte is the stop signal. **Continued:** the whole word is `0xffff`.

> **Diagram:** `t29-wait-status` — One Word Says How the Child Ended. exit(7) → 0x0700; SIGKILL → 0x0009; SIGSTOP → 0x137f.

The shell's `128 + signal` (137 for `SIGKILL`) is a shell convention, not part of this word. `waitid` returns the same news as separate fields, and `WNOWAIT` lets you look without reaping. POSIX 2024 asks for the full exit value there, but Linux 6.18 still gives only 8 bits.

#### Reapers, PID Reuse and pidfd

A dead child stays as a **zombie** until its parent waits. It has no memory or open files, only a PID slot, the status and usage figures. `kill -9` does nothing to it.

1. **Reap in a loop.** Several exits can produce one `SIGCHLD`, so call `waitpid(-1, &st, WNOHANG)` until it returns 0 or fails.
2. **Or opt out.** Setting `SIGCHLD` to `SIG_IGN` or using `SA_NOCLDWAIT` means no zombies, and `wait` then fails with `ECHILD`.
3. **Orphans** move to another thread of the dying parent, else to the nearest ancestor marked as **subreaper** (`PR_SET_CHILD_SUBREAPER`), else to PID 1.
4. **PID 1 duties.** It must reap whatever is handed to it. It receives a signal from inside its namespace only if it has a handler, and when it exits the whole namespace is killed. Node as PID 1 does not reap orphans it did not start, so run containers with an init such as `tini` (`docker run --init`).

PIDs are reused. They are handed out in order, up to `pid_max`, then start again at 300. The kernel default is 32,768 (raised on very large machines); systemd sets 4,194,304. At 1,000 new processes per second, 32,768 wraps in about 33 seconds. Since Linux 6.14 `pid_max` is set per PID namespace.

So a stored PID may one day name a stranger. A **pidfd** is a file descriptor that names one particular process and can never move to another.

1. Get it from `pidfd_open` (5.3), atomically from `clone3` with `CLONE_PIDFD` (5.2), or from glibc 2.39's `pidfd_spawn`.
2. Signal with `pidfd_send_signal`; once the target is reaped it fails with `ESRCH` instead of hitting someone else.
3. Wait with `waitid(P_PIDFD, ...)`, or put it in `poll`/`epoll`: it turns readable when the process exits.

Calling `pidfd_open` on your own child is race-free only if nothing else can reap it first. Node has no pidfd API in core.

> **Diagram:** `t29-pidfd-reuse` — A PID Can Change Owner, a pidfd Cannot. The number 4100 is reused; the old descriptor answers ESRCH.

> **Analogy** 🎟️
>
> **Picture it — a cloakroom ticket**
>
> A PID is the number on a cloakroom hook. When the coat is collected, the hook is given to the next guest. A pidfd is a tag sewn to one coat. Draw two boxes for parent and child, and between them what they point at: pages, descriptor table, handlers. For each, ask "shared or copied?".

> **Interactive animation:** `t29-fork-exec`

#### When to Use It & How to Approach Problems with It

1. **"Start another program."** Use `posix_spawn` (or your runtime's spawn). Recognise it: nothing happens in the child except setup and `exec`.
2. **"The child needs unusual setup."** Use `fork` or `clone`, call only async-signal-safe functions, then `exec`; leave with `_exit`.
3. **"I want many workers quickly."** Start them once and send jobs, as `boxoffice` does with `ticketd`, or start a small helper early, while the process is still small, and ask it to spawn.
4. **"Spawning got slow."** Check the parent's resident size and `VmPTE` in `/proc/<pid>/status`, then trace with `strace -f -e trace=clone,clone3,vfork,execve`.
5. **"Fork fails with `Resource temporarily unavailable`."** Check `ulimit -u`, `pid_max`, `threads-max`, the cgroup `pids.max`, and look for zombies.
6. **"I must signal a process I did not just start."** Use a pidfd, or let a supervisor do it.

The recipe: decide what the child must share, pick the narrowest call that does it, mark descriptors close-on-exec, plan who reaps, and never trust an old PID.

- **Strength — Full control with fork.** Any setup code can run between creating the child and `exec`.
- **Weakness — fork scales with memory.** A large parent pays for page tables it will throw away at `exec`.
- **Strength — posix_spawn.** Flat cost and no unsafe code in the child.
- **Weakness — fixed menu.** Only the listed attributes and file actions are possible.
- **Best Practice — create with flags.** `O_CLOEXEC`, `CLONE_PIDFD`: nothing can slip into the gap.
- **Anti-Pattern — PID files plus `kill`.** The number can belong to another process by now.

> **Key idea**
>
> Creating a process means choosing, resource by resource, what is shared and what is copied. `fork` copies the maps, `exec` replaces the program, and the parent owes the child a `wait`.

> **Tip**
>
> Before a `fork` that will not `exec`, call `fflush(NULL)` in the parent and end the child with `_exit`.

> **Warning**
>
> Never pass an unchecked `fork` result to `kill`. A failed `fork` returns `-1`, and `kill(-1, SIGKILL)` signals every process you are allowed to signal.

> **Interview**
>
> "What does fork copy?" Say: page tables, the task structure and the descriptor table; data pages are copied on write. Then add that the cost still grows with memory, which is why spawn paths use `vfork`-style calls.

### Questions

1. Why does a busy boxoffice stall when it starts helpers?

Suppose a new version of `boxoffice` (180 MiB resident) starts a fresh ticket program with `child_process.spawn` for every paid booking, instead of sending the job to `ticketd`. In a test, 100 bookings arrive in one second and seat maps freeze. Node calls `fork` on the main thread. It was measured at about 1.5 ms per `spawn` at 43 MiB and 16 ms at about 1 GiB. Estimate the blocking and choose a design.

#### 1. Spawn per Booking **Blocks the event loop**

Picture the event loop as one person who must stop and photocopy an index before each helper. A straight line between the two measurements puts 180 MiB at about 3.5 ms. This is an estimate, not a measurement.

```javascript
const at = (mib) => 1.5 + ((mib - 43) / (1069 - 43)) * (16.4 - 1.5);  // ms per spawn
const perSpawn = at(180);
console.log(perSpawn.toFixed(1), "ms per spawn");                  // 3.5 ms per spawn
console.log(Math.round(perSpawn * 100), "ms blocked per second");  // 349 ms blocked per second
console.log((180 * 1024) / 4, "page-table entries");               // 46080 page-table entries
```

About a third of each second goes into creating processes, before any ticket is drawn. A 2 ms seat-map request has to wait its turn behind them.

- **Watch out:** a `spawn` call that looks asynchronous still does the `fork` before it returns.

#### 2. Keep a Worker and Send Jobs **No fork per job**

Start `ticketd` once. Each booking writes a small message to its socket. The page tables are copied zero times per booking, and the 8-job queue limits how much work piles up. If a fresh process per job is required, let a small spawner process do the spawning: its own tables are small.

- **Tip:** in C, `posix_spawn` removes the dependence on parent size; Node on Linux gives you no switch for it.

> **Interactive animation:** `t29-q-spawn-cost`

2. Why is "report started" in the log twice?

`nightly` prints a header, forks a helper that compresses the backup, and the helper ends with `exit(0)`. On a terminal the header shows once. Redirected to a file, it shows twice. The data: when stdout is a pipe or file, the C library **buffers** output, which means it keeps the text in the program's own memory and writes it later in one go. On a terminal it writes at every newline. Explain the extra line and fix it. Nothing else about the helper needs to change.

#### 1. Child Leaves with exit **Prints twice**

Picture the buffer as a page of text not yet posted. `fork` photocopies the page, and both sides post their copy.

```c
#include <stdio.h>
#include <stdlib.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    printf("report started\n");      // stays in the buffer: stdout is not a terminal
    if (fork() == 0)
        exit(0);                     // flushes the child's copy of the buffer
    wait(NULL);
    return 0;                        // flushes the parent's copy
}
```

```bash
gcc -o twice twice.c && ./twice | cat
# report started
# report started
```

#### 2. Flush Before, _exit After **Prints once**

Empty the buffer before the copy is made, and do not let the child flush at all.

```c
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    printf("report started\n");
    fflush(NULL);                    // empty every stdio buffer before the copy
    if (fork() == 0)
        _exit(0);                    // no atexit handlers, no flush
    wait(NULL);
    return 0;
}
```

```bash
gcc -o once once.c && ./once | cat
# report started
```

- **Tip:** `_exit` also skips `atexit` handlers, so the child cannot delete the parent's temporary files by mistake.

> **Interactive animation:** `t29-q-buffer`

3. The stop script killed the wrong program

A script reads `/run/lantern/boxoffice.pid` (it says 4100) and runs `kill 4100`. `boxoffice` had crashed hours ago, and 4100 now belongs to `nightly`. Make the stop step safe.

#### 1. Trust the PID File **Kills a stranger**

A PID is only a number. This simulation of a PID table shows the failure.

```javascript
const table = new Map([[4100, "boxoffice"]]);
const pidFile = 4100;
table.delete(4100);                  // boxoffice crashes and is reaped
table.set(4100, "nightly");          // later the number is handed out again
console.log("kill hits:", table.get(pidFile));   // kill hits: nightly
```

#### 2. Check the Name, Then kill **Smaller window, still racy**

Read `/proc/4100/comm` first and signal only if it says the right name. This catches the old stale case. The process can still exit between the check and the `kill`, and the number can be reused in that gap.

```javascript
const table = new Map([[4100, "boxoffice"]]);
const ok = table.get(4100) === "boxoffice";      // check
table.set(4100, "nightly");                      // the gap: exit, reap, reuse
if (ok) console.log("kill hits:", table.get(4100));  // kill hits: nightly
```

#### 3. Open a pidfd, Check, Then Signal **Race-free**

Open the descriptor **first**. It now holds one process. Check that process's name, then signal through the descriptor. If it died in between, the call fails with `ESRCH` and nothing else is touched. The program below uses its own child as the target.

```c
#include <errno.h>
#include <signal.h>
#include <stdio.h>
#include <sys/pidfd.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    pid_t pid = fork();
    if (pid == 0) { pause(); _exit(0); }
    int fd = pidfd_open(pid, 0);                  // bind to this process
    printf("first signal: %d\n", pidfd_send_signal(fd, SIGTERM, NULL, 0));
    siginfo_t si = {0};
    waitid(P_PIDFD, fd, &si, WEXITED);            // reap through the descriptor
    printf("ended by signal %d\n", si.si_status);
    int rc = pidfd_send_signal(fd, SIGTERM, NULL, 0);
    printf("after reaping: %d, ESRCH %d\n", rc, errno == ESRCH);
    // first signal: 0
    // ended by signal 15
    // after reaping: -1, ESRCH 1
    return 0;
}
```

- **Tip:** better still, let the supervisor that started `boxoffice` stop it: it is the parent, so the PID cannot be reused until it reaps.

> **Interactive animation:** `t29-q-stale-pid`

4. The helper hangs right after fork

A C extension of the ticket renderer runs threads. Now and then a forked child freezes before `exec`, in the logging function. `strace -f -p` shows it waiting in `futex`. No thread in the child will ever release the lock. Why, and what should replace this code?

#### 1. Fork and Log in the Child **Hangs sometimes**

The child has one thread and a copy of memory, including a locked mutex whose owner does not exist there. The demo takes the lock in another thread first, so the result is certain. It tries the lock instead of waiting, to avoid hanging.

```c
#include <errno.h>
#include <pthread.h>
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

static pthread_mutex_t log_lock = PTHREAD_MUTEX_INITIALIZER;
static int ready[2], done[2];

static void *logger(void *arg) {
    pthread_mutex_lock(&log_lock);
    write(ready[1], "x", 1);                 // tell main the lock is held
    char c; read(done[0], &c, 1);
    pthread_mutex_unlock(&log_lock);
    return arg;
}

int main(void) {
    pthread_t t; char c;
    pipe(ready); pipe(done);
    pthread_create(&t, NULL, logger, NULL);
    read(ready[0], &c, 1);
    if (fork() == 0)                          // only this thread exists in the child
        _exit(pthread_mutex_trylock(&log_lock) == EBUSY);
    int st; wait(&st);
    printf("child found the lock taken: %d\n", WEXITSTATUS(st));
    write(done[1], "x", 1); pthread_join(t, NULL);
    // child found the lock taken: 1
    return 0;
}
```

#### 2. Spawn Instead of Fork **No code in the child**

Do not run your own code between `fork` and `exec`. `posix_spawn` performs the redirections for you, and the new program starts with fresh memory and no inherited locks. `pthread_atfork` can take and release your own locks around `fork`, but it cannot cover every lock inside every library.

```c
#include <spawn.h>
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

extern char **environ;

int main(void) {
    char *argv[] = { "sh", "-c", "exit 0", NULL };
    pid_t pid; int st;
    posix_spawn(&pid, "/bin/sh", NULL, NULL, argv, environ);
    waitpid(pid, &st, 0);
    printf("helper exit code: %d\n", WEXITSTATUS(st));  // helper exit code: 0
    return 0;
}
```

- **Watch out:** `fork` was removed from the POSIX list of async-signal-safe functions in the 2024 edition; `_Fork` is on it.

---

<a id="31-credentials-and-limits"></a>

## 31. Credentials, setuid and Resource Limits

### Theory

- **User IDs per process** `4` <!-- ok -->
- **Common soft open-file limit** `1024` <!-- ok -->
- **Exit status for a stack overflow** `139` <!-- bad -->

Every process carries two kinds of labels that the kernel reads on its behalf. **Credentials** are the user and group numbers that say who the process is. **Resource limits** (rlimits) are per-process ceilings that say how much it may take. Both are copied into a child by `fork()` and both survive `exec`.

The invariant for credentials: the kernel judges a request by the IDs of the process that makes it, not by the name of the person at the keyboard. The invariant for limits: without extra privilege a process may tighten its limits, but never lift a ceiling again.

[Topic 17](#17-users-and-permissions) covers users, groups and file permission bits. This topic covers how a running process changes identity, and how it is held back.

> **Analogy** 🎫
>
> **Picture it — a staff badge and an allowance card**
>
> Asha wears a badge with her own name. A locked cabinet opens only to the `lantern` badge. Some tools are built to lend that badge to whoever runs them. Separately, everyone carries an allowance card: at most so many open drawers, so many helpers. Track two things in your head: which badge is showing now, and which numbers are on the card.

> **Interactive animation:** `t31-setuid-run`

#### The Identities a Process Carries

A **UID** is a user number and a **GID** is a group number. On lantern-01 the service account `lantern` is UID 1001, `asha` is 1002 and `bruno` is 1003. Each process holds several of them at once.

1. **Real UID and GID.** Who owns the process: the person or service that started it.
2. **Effective UID and GID.** The IDs used for most permission checks.
3. **Saved set-user-ID and set-group-ID.** A spare copy of the effective ID, taken at `exec`. It lets a program step down and later step back.
4. **File-system UID and GID** (Linux only). The IDs used to check file access. They follow the effective IDs automatically. Only `setfsuid()` and `setfsgid()` make them differ.
5. **Supplementary groups.** Extra groups, up to 65,536 since Linux 2.6.4. `asha` has `lantern` in this list, so she can use files that the group may use.

`/proc/<pid>/status` shows the four IDs on the `Uid:` and `Gid:` lines, always in the order real, effective, saved, file system.

> **Diagram:** `t31-four-ids` — One Process, Four User IDs and a Group List. A shell of `asha` runs a set-user-ID helper: real stays 1002, effective, saved and file-system become 1001.

```bash
# Run as root: start a process as asha (1002) with the extra group 1001
setpriv --reuid=1002 --regid=1002 --groups=1001 \
  grep -E '^(Uid|Gid|Groups):' /proc/self/status | tr -s '\t ' ' '
# Uid: 1002 1002 1002 1002
# Gid: 1002 1002 1002 1002
# Groups: 1001
```

#### How a setuid Program Changes Identity, and Drops It

A file can carry the **set-user-ID** bit (mode `4000`, shown as `s` in `-rwsr-xr-x`). `/usr/bin/passwd` has it, so that an ordinary user can change a password stored in a file that only `root` may write.

When such a file is executed:

1. The effective UID becomes the **owner of the file**.
2. The new effective UID is copied into the saved set-user-ID.
3. The real UID and the supplementary groups do not change.

The set-group-ID bit (`2000`) does the same with the group. The kernel ignores both bits if the file system is mounted `nosuid`, if the process is being traced by a debugger, or if `no_new_privs` is set (below). Linux also ignores them on scripts.

> **Diagram:** `t31-exec-setuid` — exec of a set-user-ID File Changes the Effective ID. `asha` (1002) runs a helper owned by `lantern` (1001) with mode 4755.

A careful program holds the borrowed identity only while it needs it. It has two ways to step down.

1. **Temporarily:** `seteuid(real)`. The saved ID still holds 1001, so `seteuid(1001)` brings it back.
2. **Permanently:** `setresuid(real, real, real)` sets all three. Nothing is left to return to.

`setuid()` is a trap, because its effect depends on who calls it. With the `CAP_SETUID` capability (normally `root`) it sets real, effective and saved, so the drop is final. Without it, `setuid()` changes only the effective ID. So a helper that is set-user-ID to `lantern`, not `root`, must use `setresuid()` to give the identity up for good. Always check the return value: the manual page warns that these calls can fail even for `root`.

The program below is made set-user-ID to `lantern`, then run as `asha`.

```c
#define _GNU_SOURCE
#include <stdio.h>
#include <unistd.h>

static void show(const char *when) {
    uid_t r, e, s;
    getresuid(&r, &e, &s);
    printf("%-9s real=%u effective=%u saved=%u\n", when, r, e, s);
}

int main(void) {
    uid_t real = getuid(), owner = geteuid();
    show("start");
    if (seteuid(real)) return 1;            /* step down for a while */
    show("dropped");
    if (seteuid(owner)) return 1;           /* allowed: saved ID holds it */
    show("regained");
    if (setresuid(real, real, real)) return 1;   /* for good */
    show("gone");
    if (seteuid(owner)) puts("cannot return");
    return 0;
}
```

```bash
d=$(mktemp -d /tmp/t31.XXXXXX); trap 'rm -rf "$d"' EXIT
gcc -o "$d/ids" ids.c
chmod 755 "$d"
chown 1001 "$d/ids"       # owner: lantern (chown first, it clears the bit)
chmod 4755 "$d/ids"       # set-user-ID
setpriv --reuid=1002 --regid=1002 --clear-groups "$d/ids"
# start     real=1002 effective=1001 saved=1001
# dropped   real=1002 effective=1002 saved=1001
# regained  real=1002 effective=1001 saved=1001
# gone      real=1002 effective=1002 saved=1002
# cannot return
```

A service that starts as `root` goes the other way once. It opens what only `root` can, then drops in this order: **supplementary groups, then GID, then UID**. After the UID is gone, the process no longer has the right to change groups. Question 1 shows what happens in the wrong order.

#### Why setuid Is Dangerous, and What Replaced Much of It

A set-user-ID program runs with more power than the person who starts it, and that person controls almost everything around it.

1. **Environment variables.** `PATH` decides which program a bare name such as `tar` runs. `LD_PRELOAD` and `LD_LIBRARY_PATH` decide which libraries are loaded. For set-ID programs the kernel sets a flag (`AT_SECURE`) and the dynamic loader strips these loader variables. It does not fix `PATH`: the program must set its own and use full paths.
2. **Arguments, open descriptors, working directory, `umask`, limits, signals.** All are inherited from the caller.
3. **Check then use (TOCTOU, time of check to time of use).** `access()` asks "may the real user read this?" and `open()` happens later. In between, the user can swap the file for a link to another one. The manual page of `access()` says to avoid this pattern. Switch the effective ID to the real user, call `open()`, and let the kernel check at that moment. [Topic 72](#72-access-control) covers the safe open calls.
4. **Any bug counts double.** In January 2022 a flaw in polkit's set-user-ID `pkexec` (CVE-2021-4034, present since 2009) gave local users `root`.

> **Diagram:** `t31-caller-controls` — The Caller Sets the Stage for a set-user-ID Program. Everything on the left is chosen by `bruno`; the program on the right runs with another identity.

There are narrower tools for most jobs that once needed a set-user-ID program.

1. **Capabilities** split the power of `root` into pieces. A server can hold only the right to bind a port below 1024. See [topic 72](#72-access-control).
2. **`sudo` rules** name who may run which command as whom: `asha ALL=(lantern) /usr/local/bin/lantern-report`. `sudo` is itself set-user-ID, but it is one well-reviewed program, and with its `env_reset` setting it gives the command a small, clean environment.
3. **polkit** lets a privileged service ask a separate authority whether an unprivileged caller may do one action.
4. **No privileged program at all.** A service that already runs as `lantern` takes requests over a UNIX socket and checks who is asking. See [topic 69](#69-pipes-fifos-unix-sockets).

Windows has no set-user-ID bit: each process carries an access token, and elevated work runs under a second, fuller token after a consent prompt. macOS keeps the UNIX bit and adds mandatory controls on top.

#### no_new_privs: Switch Off Gaining Privilege

`no_new_privs` is a one-way flag on a thread, set with `prctl(PR_SET_NO_NEW_PRIVS, 1, ...)`. With it on, `execve()` may not grant anything the process could not already do: set-user-ID bits, set-group-ID bits and file capabilities stop working.

1. It cannot be cleared.
2. `fork`, `clone` and `execve` all pass it on.
3. It does not take away what you already have. A process that is already `root` can still call `setuid()`.
4. An unprivileged process must set it before it may install a seccomp filter or a Landlock sandbox ([topic 72](#72-access-control)).
5. A systemd service gets it with `NoNewPrivileges=yes`. Since Linux 7.1, `clone3` can also set it on the new child (`CLONE_NNP`).

`/proc/<pid>/status` shows it as `NoNewPrivs: 0` or `1`.

> **Diagram:** `t31-nnp` — no_new_privs Makes the set-user-ID Bit Do Nothing. The same file and the same caller, with and without the flag.

```bash
# Run as root: a copy of `id` that is set-user-ID to lantern (1001)
d=$(mktemp -d /tmp/t31.XXXXXX); trap 'rm -rf "$d"' EXIT
chmod 755 "$d"; cp /usr/bin/id "$d/id"
chown 1001 "$d/id"; chmod 4755 "$d/id"
as_asha="setpriv --reuid=1002 --regid=1002 --clear-groups"
$as_asha "$d/id" -u                   # 1001   (the bit works)
$as_asha --no-new-privs "$d/id" -u    # 1002   (the bit is ignored)
```

#### Resource Limits: Soft and Hard

Each limit has two numbers. The **soft limit** is the one the kernel enforces. The **hard limit** is the ceiling for the soft one.

1. Any process may move its soft limit anywhere from 0 up to the hard limit.
2. Any process may lower its hard limit. It cannot raise it again without the `CAP_SYS_RESOURCE` capability.
3. A child inherits both, and `execve` keeps both.
4. All threads of a process share them.

> **Diagram:** `t31-soft-hard` — The Soft Limit Moves Under the Hard Limit. Open files with soft 1,024 and hard 524,288.

The shell built-in `ulimit` changes the shell's own limits, which its later commands inherit. `-S` means soft, `-H` means hard, and with neither a new value sets both. `prlimit --pid N` reads or changes a **running** process. `/proc/<pid>/limits` shows what a process really has.

Where the values come from matters. A login session gets them from the `pam_limits` module, which reads `/etc/security/limits.conf` and `limits.d`. A systemd service does not log in: it takes `LimitNOFILE=`, `LimitCORE=` and the like from its unit file.

```bash
# Run as an unprivileged user (UID 65534), so the kernel rules apply
setpriv --reuid=65534 --regid=65534 --clear-groups bash -c '
  ulimit -S -n 100; ulimit -H -n 200
  echo "soft=$(ulimit -Sn) hard=$(ulimit -Hn)"
  ulimit -S -n 200 && echo "soft raised to $(ulimit -Sn)"
  ulimit -S -n 201 2>/dev/null || echo "soft above hard: refused"
  ulimit -H -n 300 2>/dev/null || echo "raising hard: refused"
  prlimit --pid $$ --nofile=50:200      # the same job from outside
  grep "open files" /proc/$$/limits | tr -s " "
'
# soft=100 hard=200
# soft raised to 200
# soft above hard: refused
# raising hard: refused
# Max open files 50 200 files
```

#### The Limits That Matter and What Each One Breaks

"Default" below means soft:hard from the kernel, with the changes systemd 255 (Ubuntu 24.04) makes for services. A login session or a container can differ, so read `/proc/<pid>/limits`.

1. **`NOFILE`** (`ulimit -n`), open descriptors. Kernel 1024:4096, systemd services 1024:524,288. The number is one more than the highest descriptor allowed. Error: `EMFILE`, "Too many open files". A full system-wide table is a different error, `ENFILE`.
2. **`NPROC`** (`-u`), processes and threads of the **real user ID**, all programs together. Default: half of `kernel.threads-max`. Error: `fork` fails with `EAGAIN`. Not enforced for real UID 0, `CAP_SYS_ADMIN` or `CAP_SYS_RESOURCE`.
3. **`AS`** (`-v`), total address space. Unlimited. Error: `mmap` and `brk` fail with `ENOMEM`; a stack that cannot grow gets `SIGSEGV`. It limits addresses, not memory used, so systemd advises `MemoryMax=` instead.
4. **`STACK`** (`-s`), main stack size. 8 MiB:unlimited. Error: `SIGSEGV`. It also sets how much space arguments and environment may take, and is the default stack size of new threads.
5. **`CORE`** (`-c`), size of a core dump file. 0:unlimited (systemd services: 0 with an unlimited hard value), so no file is written. It is not applied when `core_pattern` pipes dumps to a program.
6. **`MEMLOCK`** (`-l`), memory locked into RAM. 8 MiB:8 MiB. Error: `mlock` fails with `ENOMEM` for an unprivileged process.
7. **`CPU`** (`-t`), seconds of CPU time. Unlimited. `SIGXCPU` at the soft limit, then once a second; `SIGKILL` at the hard limit.
8. **`FSIZE`** (`-f`), largest file it may create. Unlimited. `SIGXFSZ`; if that signal is caught or ignored, the write fails with `EFBIG`. Bash counts this one in 1024-byte blocks.
9. **Others:** `DATA` (heap and, since 4.7, `mmap`; `ENOMEM`), `SIGPENDING` (queued signals), `MSGQUEUE` (bytes in POSIX message queues, 819,200), `NICE` and `RTPRIO` (how far priority may be raised, 0), `RTTIME` (real-time CPU without blocking). `RSS` and `LOCKS` have no effect on current kernels.

> **Diagram:** `t31-limit-errors` — Each Limit Fails in Its Own Way. A call returns an error for some limits; a signal ends the process for others.

#### Node.js, systemd and Counting Processes

Node.js does something at start-up that surprises people: it raises its **soft** `NOFILE` limit to the **hard** limit. So `ulimit -S -n 64` has no effect on a Node program. `ulimit -n 64` sets both, and then the limit holds. This is why `boxoffice`, with 2,000 open connections in the premiere rush, is not stopped at 1,024.

The soft default stays at 1,024 for a reason. The old `select()` call cannot handle descriptors above 1023, so programs that avoid it are expected to raise the limit themselves ([topic 65](#65-io-models)).

```javascript
const { execFileSync } = require("node:child_process");

// Child program: report the soft limit, then open files until it fails
const child = `
const fs = require("node:fs");
const row = fs.readFileSync("/proc/self/limits", "utf8")
  .split("\\n").find(l => l.startsWith("Max open files"));
const [soft, hard] = row.split(/\\s+/).slice(3, 5);
console.log("soft == hard:", soft === hard);
let n = 0;
try { for (;;) { fs.openSync("/dev/null"); n++; } }
catch (e) { console.log(e.code, "after fewer than 64 opens:", n < 64); }
`;
const run = cmd => execFileSync("bash", ["-c", cmd + ' && "$0" -e "$1"',
  process.execPath, child], { encoding: "utf8" });

process.stdout.write(run("ulimit -S -n 32; ulimit -H -n 64"));
// soft == hard: true
// EMFILE after fewer than 64 opens: true
```

A **fork bomb** is a program that keeps creating copies of itself until no more processes can be made. Two limits contain it.

1. **`RLIMIT_NPROC`** counts per user. It does not apply to `root`, and one runaway service can use up the allowance of every program run by the same user.
2. **The pids controller** of cgroups counts per group. In systemd this is `TasksMax=` on a unit. Its default is 15% of the smallest of `kernel.pid_max`, `kernel.threads-max` and the root group's limit: 4,915 with `pid_max` at 32,768.

Cgroups are [topic 74](#74-namespaces-and-cgroups). Both limits count every thread, not only every process, so a limit that looks generous for processes can be small for a multithreaded server.

> **Diagram:** `t31-nproc-vs-tasks` — A User Limit Spreads the Damage, a Service Limit Contains It. `boxoffice` and `ticketd` both run as `lantern`.

Windows has no rlimits of this kind. Its **job objects** group processes, limit them and end them together.

#### When to Use It & How to Approach Problems with It

Recognise the problem shapes:

1. **"Permission denied", but the person has the right.** Read the `Uid:`, `Gid:` and `Groups:` lines of the failing process. A group added after login is not in a process that is already running.
2. **One job must run as another user.** Prefer a `sudo` rule or a request to a service over a new set-user-ID file.
3. **"Too many open files", "Resource temporarily unavailable", an odd exit status.** Suspect a limit.

The recipe for a limit problem:

1. Find the process that failed, not your shell.
2. Read `/proc/<pid>/limits`.
3. Measure the use: `ls /proc/<pid>/fd | wc -l` for descriptors, `ps -eLf` for threads.
4. Decide: a leak (fix the code) or a real need (raise the limit where the process is started).

The recipe for privilege: ask which single action needs it, give only that, take it as late as possible, drop it for good as early as possible, and set `no_new_privs` if nothing below you should ever gain more.

- **Best Practice — Run services as their own user.** `boxoffice` runs as `lantern`, never as `root`.
- **Best Practice — Set limits in the unit file.** It is versioned and applies at every start.
- **Anti-Pattern — A set-user-ID shell script.** Linux ignores the bit on scripts, and the workarounds are unsafe.
- **Anti-Pattern — Raising a limit to hide a leak.** The failure only comes later.

> **Key idea**
>
> The kernel judges the **effective** (file-system) IDs now, remembers the **real** ID, and keeps the **saved** ID as the way back. Dropping privilege is complete only when all three are changed. A limit works the same way in one direction: the hard ceiling only goes down.

> **Tip**
>
> `grep -E 'Uid|Gid|Groups|NoNewPrivs' /proc/PID/status` and `cat /proc/PID/limits` answer most questions on this page without guessing.

> **Warning**
>
> `ulimit -u` is not "processes of this shell". It counts all threads of your real user ID, and it is not applied to `root`. A test run as `root` can pass while the service user fails.

> **Interview**
>
> Expect: "What is the difference between real and effective UID?", "Why can a program regain privilege after `seteuid` but not after `setresuid` to the real ID?", "How do you stop a fork bomb?" (a pids limit on the group; `ulimit -u` helps only for non-root users).

### Questions

1. The server that drops privileges in the wrong order

A small Node.js status server is started as `root`. It should give up `root` and continue as the unprivileged user 65534. A review finds two versions of the start-up code.

```text
version A: setuid(65534), then setgid(65534)
version B: setgroups([]), then setgid(65534), then setuid(65534)
```

What does each one leave behind?

#### 1. User First **Fails, keeps root group**

Picture a person who hands back the master key and then asks to use it once more. After `setuid(65534)` the process no longer has the right to change groups, so `setgid` fails with `EPERM`.

```javascript
const { execFileSync } = require("node:child_process");

// Goal: see what setuid-before-setgid leaves behind (run as root)
const child = `
process.setuid(65534);                 // the user goes first
try { process.setgid(65534); }
catch (e) { console.log("setgid:", e.code); }
console.log("uid", process.getuid(), "gid", process.getgid());
`;
process.stdout.write(execFileSync(process.execPath, ["-e", child]));
// setgid: EPERM
// uid 65534 gid 0
// Cost: if the error is swallowed, the server keeps the root group.
```

- **Watch out:** a `try` block that only logs the error turns this into a server that runs on with group 0.

#### 2. Groups, Group, User **Correct, drop is final**

Give up things in the order that keeps you able to give up the rest: the group list, the group, and the user last. Then check the result and try to get back.

```javascript
const { execFileSync } = require("node:child_process");

// Goal: a full, permanent drop, then prove it (run as root)
const child = `
process.setgroups([]);                 // 1. supplementary groups
process.setgid(65534);                 // 2. group
process.setuid(65534);                 // 3. user, last
console.log("uid", process.geteuid(), "gid", process.getegid());
try { process.setuid(0); }
catch (e) { console.log("back to root:", e.code); }
`;
process.stdout.write(execFileSync(process.execPath, ["-e", child]));
// uid 65534 gid 65534
// back to root: EPERM
// Trade-off: open privileged files and ports before the drop.
```

- **Tip:** if a step throws, exit. Never continue with a half-dropped identity.

> **Interactive animation:** `t31-q-drop-order`

2. Too many open files during the rush

On Friday at 18:00 a new helper service on lantern-01, written in C, starts logging `accept: Too many open files`. The on-call person types `ulimit -n` in an SSH shell, sees a large number, and says the limit cannot be the cause. The unit file has no `LimitNOFILE=`.

```text
premiere rush:            2,000 open connections
helper's other files:     about 20 descriptors
systemd service default:  soft 1024, hard 524288
```

#### 1. Trust the Shell **Checks wrong process**

The shell and the service are two separate process trees. The shell got its limits from the login, the service from systemd. A number read in one says nothing about the other.

- **Watch out:** raising `ulimit -n` in the shell changes nothing in a service that is already running.

#### 2. Read the Failing Process **Finds the cause**

Ask the kernel about the process itself, then count what it holds. With a soft limit of 1,024 and about 20 descriptors in use, about 1,004 connections fit. The other 996 of 2,000 are refused.

```bash
pid=$$                        # use the service's PID; this demo reads itself
grep -c "^Max open files" /proc/$pid/limits          # 1
ls /proc/$pid/fd | wc -l | awk '{print ($1 >= 3)}'   # 1   (descriptors in use)
echo "room for connections: $((1024 - 20))"          # room for connections: 1004
echo "refused of 2000: $((2000 - (1024 - 20)))"      # refused of 2000: 996
```

The fix is `LimitNOFILE=8192` (a value chosen with room to spare) in the unit file, then a restart. First check that the count does not grow while traffic is flat: that would be a leak. And check that the program does not use `select()`.

- **Tip:** for an emergency without a restart, `prlimit --pid N --nofile=8192:524288` changes the running process. It needs privilege.

> **Interactive animation:** `t31-q-emfile`

3. A ticket worker that spawns without end

A bug makes `ticketd` start a new QR-code process for every retry and never wait for the old ones to end. `boxoffice` runs as the same user, `lantern`. For this exercise, say each service has 11 threads when healthy. Where should the limit go?

#### 1. Limit the User **Hurts both services**

`ulimit -u 100` for `lantern` sounds right. But the count is per real user ID, so the runaway worker fills the whole allowance. `boxoffice` then cannot create a thread or a child either. Run by `root`, it would not be limited at all.

```bash
# nproc=1 with one process already running: the next fork must fail
setpriv --reuid=65534 --regid=65534 --clear-groups \
  prlimit --nproc=1:1 sh -c 'sleep 0 & wait' 2>&1   # sh: 0: Cannot fork
prlimit --nproc=1:1 sh -c 'sleep 0 & wait; echo "root is not limited"'
# root is not limited
```

- **Watch out:** the error appears in whichever program tries next, not only in the guilty one.

#### 2. Limit the Service **Contains the damage**

`TasksMax=` counts only the tasks of one unit. The worker hits its own ceiling and `boxoffice` keeps selling.

```ini
# ticketd.service (documentation-derived; this machine has no systemd)
[Service]
User=lantern
TasksMax=64
NoNewPrivileges=yes
```

- **Tip:** still fix the missing wait. A limit bounds the damage; it does not repair the bug ([topic 5](#5-fork-exec-wait)).

> **Interactive animation:** `t31-q-fork`

4. Four jobs that died with four numbers

A test harness runs batch jobs under `ulimit` and reports only `$?`. Four jobs of the night run failed: the first ended with 152, the second with 137, the third with 153 and the fourth with 139. None of them printed an error of its own, because a process that a signal ends gets no chance to say anything. A colleague reads the list and says "out of memory" for all four. What happened to each job, and which limit would produce each number?

#### 1. Decode the Status **128 plus signal**

A shell reports death by signal as 128 plus the signal number ([topic 21](#21-signals)). So the four are signals 24 (`SIGXCPU`), 9 (`SIGKILL`), 25 (`SIGXFSZ`) and 11 (`SIGSEGV`). Each limit below produces one of them.

```bash
bash -c 'ulimit -S -t 1; while :; do :; done' 2>/dev/null
echo "soft CPU limit: $?"            # soft CPU limit: 152
bash -c 'ulimit -t 1; while :; do :; done' 2>/dev/null
echo "hard CPU limit: $?"            # hard CPU limit: 137
d=$(mktemp -d); trap 'rm -rf "$d"' EXIT
bash -c 'ulimit -f 1; exec head -c 4096 /dev/zero > "$0/big"' "$d" 2>/dev/null
echo "file size limit: $?"           # file size limit: 153
echo "bytes written: $(stat -c %s "$d/big")"   # bytes written: 1024
bash -c 'ulimit -s 512; f() { f; }; f' 2>/dev/null
echo "stack limit: $?"               # stack limit: 139
# Cost: a status names a signal, not its cause. 137 is any SIGKILL.
```

- **Watch out:** 137 also appears when the OOM killer or a person sends `SIGKILL` ([topic 55](#55-overcommit-and-oom)). Check the kernel log before blaming a limit.
- **Tip:** Node.js ignores `SIGXFSZ`, so a Node program sees the file-size limit as an `EFBIG` error from the write, not as status 153.

---

<a id="unit-6"></a>

## Unit 6 — Concurrency in Depth

How threads and locks are really built, the classic problems and their wrong solutions, and how deadlocks, priority inversion and concurrency bugs are found and fixed.

---

<a id="33-threading-models"></a>

## 33. Threading Models: Kernel Threads, Green Threads and Runtimes

### Theory

- **Linux threads** `1:1` <!-- great -->
- **Default stack reserved** `8 MiB` <!-- ok -->
- **Go goroutine starts at** `2 KiB` <!-- great -->
- **CPU-bound pool** `about 1 per core` <!-- ok -->

A **thread** is one path of execution inside a process: its own registers and its own stack, but the same memory and open files as its siblings. [Topic 6](#6-threads) introduces them. This topic asks a deeper question: **who schedules the thread?**

The answer is either the kernel, or a **runtime** (a library or virtual machine inside your own program), or both. The invariant that explains every model is this: **the kernel only sees, and only schedules, kernel threads.** Anything a runtime builds on top is invisible to it.

> **Key idea**
>
> A task that blocks a kernel thread blocks everything queued behind it on that thread. Every threading model is an answer to that one problem.

> **Analogy** 🍽️
>
> **Picture it — waiters and tables**
>
> A kernel thread is a waiter. A green thread is a table that needs serving. With one waiter per table, a slow kitchen order holds up only that table, but you pay many wages. With four waiters for hundreds of tables, each waiter must leave a waiting table and serve another. Track two things: who is carrying which table, and who is standing still.

> **Interactive animation:** `t33-handoff`

#### User Threads and Kernel Threads: 1:1, N:1 and M:N

A **kernel thread** is created and scheduled by the operating system. A **user-level thread** (often called a **green thread**) is created and switched by code in your process, without asking the kernel. The three models say how user threads map onto kernel threads.

1. **1:1.** Each thread you create is one kernel thread. Linux (NPTL), Windows threads, Java platform threads and Node workers work this way.
   - Can: run on several cores; a blocking call stops only that thread.
   - Cannot: be very cheap. Creating and switching both go through the kernel, and each thread reserves a stack.
2. **N:1.** Many user threads share one kernel thread. Switching is a function call, with no kernel entry.
   - Can: hold a huge number of tasks cheaply.
   - Cannot: use a second core. One blocking system call stops all of them.
3. **M:N.** Many user tasks run on a few kernel threads. Go, Java virtual threads, Rust's Tokio and Erlang's VM do this.
   - Can: use all cores and stay cheap.
   - Cannot: avoid a complicated runtime. It must notice blocking and move the other tasks away.

> **Diagram:** `t33-three-models` — Who Does the Kernel See?. In 1:1 it sees every task; in N:1 it sees one thread; in M:N it sees a few carriers.

The term "green threads" is old: Java 1.1 used them and later dropped them. Java 21 brought the idea back as virtual threads, this time M:N.

#### How Linux Builds a Thread (NPTL)

**NPTL** (Native POSIX Thread Library) is the threads code inside glibc. Linux has no separate thread object. Each thread is a **task**, the same structure a process has, created with `clone` flags that say what to share. [Topic 29](#29-process-creation-in-depth) covers `clone` itself. On glibc 2.39, `pthread_create` passes these:

1. `CLONE_VM`, `CLONE_FILES`, `CLONE_FS`, `CLONE_SIGHAND`: share memory, the descriptor table, the working directory and root, and signal handlers.
2. `CLONE_THREAD`: join the caller's **thread group**.
3. `CLONE_SETTLS`: give the thread its own thread-local storage area.
4. `CLONE_CHILD_CLEARTID`: when the thread exits, the kernel zeroes a word in memory and wakes anyone waiting on it. `pthread_join` sleeps on that word.

Two numbers follow. The **TGID** (thread group ID) is what `getpid()` returns, the same for all threads. The **TID** (`gettid()`) is unique to each thread. For the first thread they are equal. `/proc/PID/task/` has one folder per TID, and `ps -L` or `top -H` list them.

> **Diagram:** `t33-tgid` — One Process ID, Many Thread IDs. `boxoffice` threads share TGID 4100 and each has its own TID.

```c
#define _GNU_SOURCE
#include <pthread.h>
#include <stdio.h>
#include <unistd.h>
static pid_t pid2, tid2; static char name[16];
static void *render(void *arg) {
    pthread_setname_np(pthread_self(), "render-1");
    pthread_getname_np(pthread_self(), name, sizeof name);
    pid2 = getpid(); tid2 = gettid();
    return arg;
}
int main(void) {
    pthread_t t; void *ret; int seat = 7;
    pthread_create(&t, NULL, render, &seat);
    pthread_join(t, &ret);
    printf("same PID: %d\n", pid2 == getpid());
    printf("main TID == PID: %d\n", gettid() == getpid());
    printf("new TID == PID: %d\n", tid2 == getpid());
    printf("name: %s, returned seat %d\n", name, *(int *)ret);
    printf("17 letters: error %d\n", pthread_setname_np(pthread_self(), "ticket-renderer-1"));
}
// same PID: 1
// main TID == PID: 1
// new TID == PID: 0
// name: render-1, returned seat 7
// 17 letters: error 34
```

Thread names are a debugging aid: at most 15 characters plus the ending zero byte. A longer name fails with `ERANGE` (error 34) rather than being cut.

Some things that look process-wide are not. The **nice value** is per thread on Linux, although POSIX says per process. Signal handlers are shared, but each thread has its own signal mask. A crash such as `SIGSEGV` in any thread ends the whole process; [topic 71](#71-signals-in-depth) covers delivery. `execve` from any thread ends all the others.

In Node, each `Worker` is one more kernel thread, with its own JavaScript engine instance and event loop. The process ID stays the same.

```javascript
const { Worker, isMainThread, parentPort, threadId } = require("node:worker_threads");
const fs = require("node:fs");
const kernelThreads = () => fs.readdirSync("/proc/self/task").length;
if (isMainThread) {
    const before = kernelThreads();
    const w = new Worker(__filename);
    w.on("message", (m) => {
        console.log("same PID:", m.pid === process.pid);            // same PID: true
        console.log("own threadId:", m.threadId !== threadId);    // own threadId: true
        console.log("new kernel threads:", kernelThreads() - before); // new kernel threads: 1
        w.postMessage("bye");
    });
} else {
    parentPort.postMessage({ pid: process.pid, threadId });
    parentPort.once("message", () => {});
}
```

Is a thread cheaper than a process? Yes, but both are tasks made by `clone`, so measure instead of guessing.

```c
#include <pthread.h>
#include <stdio.h>
#include <sys/wait.h>
#include <time.h>
#include <unistd.h>
static double now(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec * 1e6 + t.tv_nsec / 1e3; }
static void *nothing(void *p) { return p; }
int main(void) {
    enum { N = 2000 };
    double t0 = now();
    for (int i = 0; i < N; i++) { pthread_t t; pthread_create(&t, NULL, nothing, NULL); pthread_join(t, NULL); }
    double t1 = now();
    for (int i = 0; i < N; i++) { pid_t p = fork(); if (p == 0) _exit(0); waitpid(p, NULL, 0); }
    double t2 = now();
    printf("thread create+join: %.0f us\n", (t1 - t0) / N);
    printf("fork+exit+wait:     %.0f us\n", (t2 - t1) / N);
}
// thread create+join: 23 us      (one captured run on the course's test machine)
// fork+exit+wait:     122 us     (other runs: 10-24 us and 134-146 us)
```

This program is tiny. `fork` must copy page tables, so the gap grows with the parent's memory.

#### Stacks, Guard Pages and Thread-Local Storage

Each thread needs its own stack, but all stacks live in the one address space. "Private" is a convention: another thread with a pointer can read or overwrite your locals.

1. **Size.** The default is the `RLIMIT_STACK` soft limit (`ulimit -s`), commonly 8 MiB. If that is unlimited, it is 2 MB on most machines. The size is fixed at creation; only the main thread's stack grows. The smallest allowed is 16,384 bytes.
2. **Guard page.** Below each stack sits a page with no access rights, 4,096 bytes by default. Running off the end hits it and raises `SIGSEGV`. A single huge local array can jump right over a small guard, so enlarge the guard or move the array to the heap.
3. **Reserved, not used.** The stack is virtual memory. Real pages arrive only when touched. In one test on this machine, 1,000 idle threads gave about 8.2 GB of virtual size but only about 10 MB resident.
4. **Thread-local storage (TLS).** A variable marked `__thread` (C11: `_Thread_local`) has one copy per thread. `errno` works this way. `pthread_key_create` does the same at run time and can run a destructor at thread exit.

> **Diagram:** `t33-stacks` — Every Thread Gets Its Own Stack in One Address Space. Guard pages separate the stacks; the heap and globals stay shared.

```c
#define _GNU_SOURCE
#include <pthread.h>
#include <stdio.h>
static __thread int tickets;            /* one copy per thread */
static int shared;                      /* one copy per process */
static void *worker(void *arg) {
    pthread_attr_t a; size_t stack, guard;
    pthread_getattr_np(pthread_self(), &a);
    pthread_attr_getstacksize(&a, &stack);
    pthread_attr_getguardsize(&a, &guard);
    pthread_attr_destroy(&a);
    for (int i = 0; i < 3; i++) tickets++;
    shared += tickets;
    printf("stack %zu MiB, guard %zu bytes, my tickets %d\n", stack >> 20, guard, tickets);
    return arg;
}
int main(void) {
    pthread_t t;
    for (int i = 0; i < 2; i++) { pthread_create(&t, NULL, worker, NULL); pthread_join(t, NULL); }
    printf("main's tickets %d, shared total %d\n", tickets, shared);
    pthread_attr_t a; pthread_attr_init(&a);
    printf("4096-byte stack: error %d\n", pthread_attr_setstacksize(&a, 4096));
}
// stack 8 MiB, guard 4096 bytes, my tickets 3
// stack 8 MiB, guard 4096 bytes, my tickets 3
// main's tickets 0, shared total 6
// 4096-byte stack: error 22          (EINVAL: below the 16,384-byte minimum)
```

Creating a thread can fail with `EAGAIN` when a limit is reached: `RLIMIT_NPROC` (threads count against it), `/proc/sys/kernel/threads-max`, `pid_max`, or plain memory. Newer glibc (2.42) installs guard pages in a lighter way with `madvise`; Ubuntu 24.04 ships 2.39, which does not.

#### Join, Detach and Cancellation

A new thread is **joinable**. When it ends, its stack and exit value are kept until somebody calls `pthread_join`. A **detached** thread (`pthread_detach`) frees everything by itself and can never be joined. Choose one for every thread: forgetting both is a memory leak.

Returning from `main`, or calling `exit` in any thread, ends all threads. `pthread_exit` in `main` lets the others continue.

**Cancellation** (`pthread_cancel`) asks a thread to stop. By default it is **deferred**: the request waits until the thread reaches a **cancellation point**, such as `read`, `sleep` or `pthread_cond_wait`. The **asynchronous** type can strike at any instruction, and almost no function is safe under it.

1. The thread does not know it is being stopped until it is inside a blocking call.
2. Locks it holds stay locked, and half-updated data stays half updated, unless it registered **cleanup handlers**.
3. Library code you did not write may not expect it.

> **Diagram:** `t33-cancel` — A Cancelled Thread Keeps Its Lock Unless a Handler Frees It. The request waits for a cancellation point, then handlers run.

```c
#include <pthread.h>
#include <stdio.h>
#include <string.h>
#include <unistd.h>
static pthread_mutex_t seatLock;
static void unlock(void *m) { pthread_mutex_unlock(m); }
static void *careless(void *arg) {
    pthread_mutex_lock(&seatLock);
    sleep(10);                       /* a cancellation point */
    pthread_mutex_unlock(&seatLock); /* never reached */
    return arg;
}
static void *careful(void *arg) {
    pthread_mutex_lock(&seatLock);
    pthread_cleanup_push(unlock, &seatLock);
    sleep(10);
    pthread_cleanup_pop(1);          /* pop and run the handler */
    return arg;
}
static void run(const char *label, void *(*fn)(void *)) {
    pthread_t t; void *ret;
    pthread_mutex_init(&seatLock, NULL);
    pthread_create(&t, NULL, fn, NULL);
    usleep(100000);
    pthread_cancel(t);
    pthread_join(t, &ret);
    int e = pthread_mutex_trylock(&seatLock);
    printf("%s: cancelled %d, lock afterwards: %s\n", label,
           ret == PTHREAD_CANCELED, e ? strerror(e) : "free");
}
int main(void) { run("careless", careless); run("careful", careful); }
// careless: cancelled 1, lock afterwards: Device or resource busy
// careful: cancelled 1, lock afterwards: free
```

Prefer to **ask** a thread to stop: set an atomic flag or send a "stop" message through its job queue, then join it. The thread leaves at a place where its data is consistent.

#### Coroutines, Fibers and async/await

A **coroutine** is a function that can pause and later continue where it left off. It gives up control only at points it chooses. That is **cooperative** scheduling; threads are **preemptive**, meaning the kernel can stop them anywhere.

1. **Stackful coroutines** (also called **fibers**) have their own stack, so they can pause from deep inside nested calls.
2. **Stackless coroutines** are turned by the compiler into small state machines. They can pause only in a function marked for it. JavaScript `async` functions and generators are like this.
3. **async/await** is syntax over that idea: `await` means "pause me here and run something else".

> **Diagram:** `t33-cooperative` — Cooperative Tasks Switch Only Where They Say So. A task that never pauses keeps the thread to itself.

```javascript
// Green threads in 15 lines: the program, not the kernel, decides who runs.
function* task(name, steps) {
    for (let i = 1; i <= steps; i++) yield `${name}${i}`; // yield = "you may switch now"
}
function run(tasks) {
    const ran = [];
    while (tasks.length) {
        const t = tasks.shift();           // take the next ready task
        const step = t.next();             // run it until its next yield
        if (!step.done) { ran.push(step.value); tasks.push(t); }
    }
    return ran.join(" ");
}
console.log(run([task("A", 3), task("B", 1), task("C", 2)])); // A1 B1 C1 A2 C2 A3
```

The benefit is cheap tasks and fewer surprise switches. The costs are three. A task that never pauses starves the rest. A blocking call freezes the thread. And "async" spreads: a caller of an async function usually becomes async too. Data can still change across an `await`, so races remain possible (question 4). [Topic 41](#41-event-loops-and-thread-pools) covers event loops and pools.

#### Runtimes: Go, Java, Python, Erlang, Windows and macOS

**Go** runs **goroutines** with three kinds of object. **G** is a goroutine. **M** is a kernel thread. **P** is a permit to run Go code, with its own queue of goroutines. There are exactly `GOMAXPROCS` Ps, and an M needs a P to run Go code.

1. Idle Ms take work from their own queue, a global queue, the network poller, or **steal** it from another P.
2. A goroutine that runs for about 10 ms is preempted. Since Go 1.14 this works even in a loop with no function calls.
3. A blocking system call makes the M give up its P, so another M can run the queue. The default cap is 10,000 Ms.
4. Sockets are non-blocking underneath and watched with `epoll`, so only the goroutine waits. Regular file I/O cannot be polled like that and occupies an M.
5. Stacks start at 2 KiB and grow. Since Go 1.25 the default `GOMAXPROCS` on Linux also respects a container's CPU limit.

> **Diagram:** `t33-gmp` — Go Needs a P to Run a Goroutine. Two Ps hold queues; a thread stuck in a system call has handed its P on.

**Java virtual threads** (final in JDK 21) are M:N threads run by a pool of **carrier** threads, by default one per processor. When one blocks, it **unmounts** and the carrier runs another. **Pinning** means it cannot unmount. In JDK 21, blocking inside `synchronized` pinned it. JDK 24 removed that case, but native code can still pin. They suit tasks that mostly wait, not long CPU work.

**Python** (CPython) normally has a **GIL** (global interpreter lock): one thread at a time runs Python bytecode, so threads help I/O-bound work only. A separate **free-threaded** build drops it. It was experimental in 3.13 and is supported but optional in 3.14. Some extension modules switch the GIL back on.

**Erlang** processes are tiny units run by its virtual machine. A new one takes 327 words (2,616 bytes on 64-bit). They share no data and talk by messages, so one can crash without corrupting another's memory.

**Windows and macOS**, side by side with Linux:

1. **Windows threads** are 1:1, with 1 MB of stack reserved by default.
2. **Windows fibers** are switched by the program itself. Thread-local storage belongs to the thread underneath, so a separate "fiber local storage" exists. Microsoft says fibers generally give no advantage over a well-designed multithreaded program.
3. **macOS GCD** (Grand Central Dispatch) hides threads. You put tasks on **dispatch queues**: a serial queue runs one at a time, a concurrent queue several, and the system manages the threads.

#### How Many Threads?

It depends on what a task waits for.

1. **CPU-bound** (`ticketd`, 40 ms per ticket): about one thread per available core. `ticketd` renders on one thread, so it manages 1000 / 40 = 25 tickets per second. Four render threads on lantern-01 could reach at most 100. Threads beyond the cores only add switching. In a test on a 4-core machine with fixed total work, 1 worker took 1.23 s, 4 took about 0.63 s and 16 were no faster.
2. **I/O-bound**: threads mostly sleep, so you need more. **Little's law** gives the number in progress: arrival rate × time each one takes. At 200 requests per second of 250 ms each, 50 are in flight.
3. **Count the CPU too.** Extra threads cannot create cores. Add up CPU milliseconds per second and compare with 4,000.
4. **Ask the runtime** for the core count with `os.availableParallelism()`. It respects `taskset`; `os.cpus().length` does not.

> **Diagram:** `t33-sizing` — More Threads Stop Helping at the Core Count. Time for fixed CPU work falls until 4 threads, then stays flat.

#### When to Use It & How to Approach Problems with It

Reach for this topic when you choose a concurrency style, or when a program stalls or runs out of threads. Recognise it by symptoms: all requests pause together; thousands of mostly idle connections; `EAGAIN` from thread creation; a stack trace that ends in a lock a dead thread held.

1. **Classify the work.** Mostly computing, or mostly waiting?
2. **Find the unit the kernel sees.** Run `ps -L -p PID` and compare with the number of tasks your program thinks it has.
3. **Find every blocking call** on a shared thread: file I/O, DNS, a native library, a long loop.
4. **Choose.** Few CPU tasks: a fixed pool of kernel threads. Many waiting tasks: an event loop or M:N runtime. Need isolation from crashes: separate processes.
5. **Bound it.** Cap the pool and the queue, then measure.

- **Strength — 1:1 threads are simple.** Ordinary blocking code, preemption and all cores.
- **Weakness — 1:1 threads are not free.** Stack reservation, kernel switches and hard limits.
- **Best Practice — Stop threads by asking.** A flag or a message, then join.
- **Anti-Pattern — One thread per connection without a cap.** Load decides your thread count, and the limit decides your outage.

> **Tip**
>
> To see where a stuck program waits, list `/proc/PID/task/*/comm` and each thread's state with `ps -L -o tid,stat,wchan:20,comm -p PID`. Name your threads so the list makes sense.

> **Warning**
>
> Thread-local storage follows the **kernel thread**, not the goroutine, virtual thread, fiber or `await` chain. Data parked there can be read by another request.

> **Interview**
>
> "Why are goroutines cheaper than threads, and what happens when one blocks?" A strong answer covers the small growing stack, switching without the kernel, the P hand-off for system calls, and the poller for sockets.

### Questions

1. Why do seat maps freeze while tickets render?

A developer moves ticket rendering into `boxoffice`, to avoid running a second program, `ticketd`. The server has 4 cores and one JavaScript thread for requests. Ten paid bookings arrive together on a premiere evening, each needing 40 ms of CPU to draw its PDF. A seat-map request that normally costs 2 ms is due 10 ms later.

#### 1. Render on the Event Loop **Everyone waits**

`boxoffice` runs JavaScript on one thread. Picture a single queue: the ten renders are 400 ms of work ahead of the seat map. `async` does not help, because pure computation never reaches an `await`.

#### 2. Render in a Worker Thread **Loop stays free**

Picture two queues and two waiters. A `Worker` is a second kernel thread, so the kernel can run it on another core while the loop keeps answering requests. The code below measures how late a 10 ms timer fires in each case, with 400 ms of pretend rendering.

```javascript
const { Worker } = require("node:worker_threads");
const { performance } = require("node:perf_hooks");
// 10 tickets x 40 ms of CPU each
const render = `const end = Date.now() + 400; while (Date.now() < end) {}`;
function seatMapDelay(startRender) {
    return new Promise((resolve) => {
        const t0 = performance.now();
        setTimeout(() => resolve(performance.now() - t0), 10); // a seat-map request due in 10 ms
        startRender();
    });
}
async function main() {
    const onLoop = await seatMapDelay(() => new Function(render)());
    console.log("on the event loop, seat map late by > 300 ms:", onLoop > 300);
    let w;
    const inWorker = await seatMapDelay(() => { w = new Worker(render, { eval: true }); });
    console.log("in a worker, seat map late by > 300 ms:", inWorker > 300);
}
main();
// on the event loop, seat map late by > 300 ms: true
// in a worker, seat map late by > 300 ms: false
```

- **Watch out:** keep a small fixed set of workers. One per ticket repeats the start-up cost every time. A separate process such as `ticketd` also survives a renderer crash.

> **Interactive animation:** `t33-q-loop`

2. How many threads does the premiere need?

Suppose a rewrite of `boxoffice` uses one thread per request in progress, on 4 cores. In a busy second of the premiere rush it receives 870 seat maps (2 ms CPU each) and 30 paid bookings (5 ms CPU, 2 ms `fsync`, and, as an assumption for this exercise, 200 ms waiting for a card-payment service). Size the booking pool.

#### 1. One Thread per Core **19 bookings a second**

The tempting rule is "4 cores, 4 threads". It is meant for CPU-bound work. A booking holds its thread for 5 + 2 + 200 = 207 ms, of which only 5 ms is computing. Four threads finish at most 4 / 0.207 ≈ 19 per second, while 30 arrive.

#### 2. Size from Little's Law **Seven threads suffice**

Picture how many bookings are inside the system at once: 30 per second × 0.207 s = 6.2, so at least 7 threads. Then check the CPU: 870 × 2 + 30 × 5 = 1,890 ms per second, or 1.9 of 4 cores. Both fit. The simulation below gives each arrival to the thread that is free first. Watch how the finished count stops rising once there is a thread for every booking in progress.

```javascript
// Goal: how many bookings finish in 10 s with a pool of N threads?
// Each booking holds its thread for 207 ms (5 CPU + 2 fsync + 200 payment).
// Steps: give every arrival to the thread that is free first (virtual time).
function simulate(threads) {
    const freeAt = new Array(threads).fill(0);
    let done = 0, worstWait = 0;
    for (let i = 0; i < 300; i++) {             // 30 per second for 10 s
        const arrives = (i * 1000) / 30;
        const t = freeAt.indexOf(Math.min(...freeAt));
        const starts = Math.max(arrives, freeAt[t]);
        freeAt[t] = starts + 207;
        if (freeAt[t] <= 10000) done++;
        worstWait = Math.max(worstWait, starts - arrives);
    }
    console.log(`${threads} threads: ${done} done, worst wait ${(worstWait / 1000).toFixed(1)} s`);
}
[4, 6, 7, 20].forEach(simulate);
// 4 threads: 190 done, worst wait 5.5 s
// 6 threads: 284 done, worst wait 0.3 s
// 7 threads: 294 done, worst wait 0.0 s
// 20 threads: 294 done, worst wait 0.0 s
// 4 threads is at most 19 per second; past 7 extra threads change nothing.
```

The last few bookings are still in progress when the 10 seconds end. The wait shown for 4 and 6 threads keeps growing for as long as the rush lasts.

- **Tip:** add headroom, and cap the pool anyway. If payment slows to 2 s, the same arrival rate needs about 61 threads.

> **Interactive animation:** `t33-q-pool`

3. Why does thread creation fail after a few hours?

A C version of `ticketd` starts one thread per ticket. After some hours `pthread_create` returns `EAGAIN` ("Resource temporarily unavailable"), although only a few threads show as running.

```text
$ grep -E 'Threads|VmSize' /proc/4200/status    (an illustration)
Threads:        3
VmSize:   much larger than at start, and still rising
```

#### 1. Raise the Limits **Postpones the crash**

Raising `ulimit -u` or `threads-max` treats the symptom. `Threads:` is low, so the live-thread count is not the problem. Virtual size that only rises points at stacks that are never released.

#### 2. Join or Detach Every Thread **Memory stays flat**

A finished joinable thread keeps its 8 MiB stack reservation until joined. The program tries all three ways with 100 short threads each.

```c
#include <pthread.h>
#include <stdio.h>
#include <unistd.h>
static void *ticket(void *p) { return p; }
static long vmMiB(void) {
    char line[128]; long kb = 0;
    FILE *f = fopen("/proc/self/status", "r");
    while (fgets(line, sizeof line, f))
        if (sscanf(line, "VmSize: %ld", &kb) == 1) break;
    fclose(f);
    return kb / 1024;
}
/* mode 0: never joined (the bug), 1: joined, 2: detached */
static long grow(int mode) {
    long before = vmMiB();
    for (int i = 0; i < 100; i++) {
        pthread_t t;
        pthread_create(&t, NULL, ticket, NULL);
        if (mode == 1) pthread_join(t, NULL);
        if (mode == 2) pthread_detach(t);
        usleep(2000);                 /* one ticket at a time */
    }
    usleep(100000);
    return vmMiB() - before;
}
int main(void) {
    long joined = grow(1), detached = grow(2), leaked = grow(0);
    printf("joined grows < 100 MiB: %d\n", joined < 100);
    printf("detached grows < 100 MiB: %d\n", detached < 100);
    printf("never joined grows > 700 MiB: %d\n", leaked > 700);
}
// joined grows < 100 MiB: 1
// detached grows < 100 MiB: 1
// never joined grows > 700 MiB: 1      (about 100 × 8 MiB)
```

- **Watch out:** a joined or detached stack is cached by glibc for reuse, up to 40 MiB by default, so memory does not return to the starting figure. For a steady stream of jobs, use a fixed pool.

4. Why did Mira's ticket print Dev's name?

`boxoffice` keeps the current customer in a module variable, so that deeper functions need no extra argument. Mira and Dev book at almost the same moment, on one event-loop thread. Each request waits for payment: Mira's takes 20 ms and Dev's 10 ms. Mira's ticket comes out with Dev's name. Why?

#### 1. One Variable for the Thread **Names get mixed**

The tempting thought is "one thread, so no race". But `await` pauses Mira's request and lets Dev's run. Dev overwrites the variable before Mira resumes. Thread-local storage would fail the same way, because both requests share the thread.

#### 2. Carry the Value with the Request **Each keeps its own**

Picture each request carrying its own luggage from one `await` to the next. Pass the value as an argument, or use `AsyncLocalStorage`, which keeps a value for one chain of asynchronous calls.

```javascript
const { AsyncLocalStorage } = require("node:async_hooks");
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
let currentCustomer;                                  // one variable for the whole thread
const request = new AsyncLocalStorage();              // one value per chain of awaits
async function bookShared(name, ms) {
    currentCustomer = name;
    await pause(ms);                                  // payment: other requests run now
    return `${name} paid, ticket printed for ${currentCustomer}`;
}
async function bookLocal(name, ms) {
    return request.run(name, async () => {
        await pause(ms);
        return `${name} paid, ticket printed for ${request.getStore()}`;
    });
}
async function main() {
    for (const book of [bookShared, bookLocal]) {
        const out = await Promise.all([book("Mira", 20), book("Dev", 10)]);
        console.log(out.join(" | "));
    }
}
main();
// Mira paid, ticket printed for Dev | Dev paid, ticket printed for Dev
// Mira paid, ticket printed for Mira | Dev paid, ticket printed for Dev
```

- **Tip:** a plain local variable or argument is the simplest fix. Use context storage for things like a request ID that many layers need.

> **Interactive animation:** `t33-q-context`

---

<a id="34-building-locks"></a>

## 34. How Locks Are Built: Atomics, Spinlocks and Futexes

### Theory

- **Free lock** `0 system calls` <!-- great -->
- **Futex word** `32 bits` <!-- ok -->
- **Linux x86-64 spinlock** `4 bytes, queued` <!-- ok -->
- **Default glibc mutex** `no spinning` <!-- good -->

A **lock** is a word in memory with one rule: only the thread that changes it from "free" to "taken" may go on. That thread runs the **critical section**, the code that touches shared data, and then sets the word back. [Topic 9](#9-race-conditions-and-locks) showed why `boxoffice` needs one around seat F7. This topic opens the lock itself.

A working lock needs two things:

1. **An atomic claim.** *Atomic* means indivisible: no other CPU can get in between the test and the write. Only the hardware can promise this.
2. **A way to wait.** A thread that loses either loops (a **spinlock**) or sleeps in the kernel (a **sleeping lock**, usually called a mutex).

> **Key idea**
>
> Testing the lock and taking it must be **one** step. Everything else in this topic is about what the losers do while they wait.

> **Analogy** 🚻
>
> **Picture it — one booking terminal with one key**
>
> Picking up the key is one movement, so two clerks cannot both hold it. A clerk who finds the hook empty can stand and stare at it (spin), or sit down and ask to be tapped on the shoulder (sleep). Track two things in your head: the value of the lock word, and who is asleep waiting for it.

#### Why a Plain Flag and Disabling Interrupts Fail

The obvious lock is a variable: wait until it is 0, then write 1. It fails because reading and writing are two steps. The timer can interrupt a thread between them, or a second CPU can read the same 0 at the same moment.

> **Diagram:** `t34-flag-window` — A Plain Flag Lets Both Threads In. Read 0 → pause → the other also reads 0 → both write 1.

This program plays that schedule by hand, so it goes wrong every time.

```javascript
// Two booking threads share a plain flag. Each step() is one indivisible action.
let flag = 0;
const inside = [];

function* lockThenEnter(name) {
    while (flag !== 0) yield;      // step 1: test
    yield;                         // the timer interrupts right here
    flag = 1;                      // step 2: set
    inside.push(name);
}

const mira = lockThenEnter("Mira");
const dev = lockThenEnter("Dev");
mira.next();                       // Mira sees flag 0, then is interrupted
dev.next();                        // Dev sees flag 0 too
mira.next();
dev.next();
console.log("inside together:", inside.join(" and "));
// inside together: Mira and Dev
```

A second old idea is to **turn interrupts off** around the critical section, so the timer cannot switch threads. This is not a general lock:

1. Turning interrupts off is a privileged instruction. A user program that could do it could keep the CPU for ever.
2. It acts on **one** CPU only. The other three CPUs of lantern-01 keep running.
3. While interrupts are off, device and timer interrupts wait.

The kernel still uses it for very short sections, together with a spinlock. A lock that an interrupt handler also takes must be taken with interrupts off. Otherwise the handler can spin on a lock held by the code it interrupted, on the same CPU, for ever (see [topic 26](#26-interrupts-in-depth)).

#### What the Hardware Gives: Test-and-Set, CAS and LL/SC

CPUs offer instructions that read and write a memory word as one step. They are called **atomic read-modify-write** instructions.

1. **Test-and-set** (also atomic exchange): write 1 and return the old value. Old value 0 means you took the lock. On x86 the instruction is `XCHG`.
2. **Compare-and-swap (CAS)**: write a new value **only if** the word still holds the value you expected, and return what it held. On x86 it is `LOCK CMPXCHG`. The `LOCK` prefix makes the whole instruction atomic as seen by every CPU.
3. **Fetch-and-add**: add to the word and return the old value.
4. **Load-linked / store-conditional (LL/SC)**, used by ARM, RISC-V and PowerPC: load the word, compute, then store. The store succeeds only if nothing wrote the word in between. It may also fail for no visible reason, so it always sits in a loop.

> **Diagram:** `t34-cas` — Compare-and-Swap Lets Exactly One Thread Win. CAS(word, 0, 1) from two CPUs → one gets 0, the other gets 1.

JavaScript exposes these as `Atomics` methods on shared integer arrays.

```javascript
const word = new Int32Array(new SharedArrayBuffer(4));

// Test-and-set: write 1, get the old value back.
console.log(Atomics.exchange(word, 0, 1));           // 0  -> we took it
console.log(Atomics.exchange(word, 0, 1));           // 1  -> already taken
Atomics.store(word, 0, 0);                           // release

// Compare-and-swap: write only if the word holds what we expect.
console.log(Atomics.compareExchange(word, 0, 0, 1)); // 0  -> swapped
console.log(Atomics.compareExchange(word, 0, 0, 1)); // 1  -> not swapped
console.log(word[0]);                                // 1

// Fetch-and-add: hands out numbers, one per caller.
const next = new Int32Array(new SharedArrayBuffer(4));
console.log(Atomics.add(next, 0, 1), Atomics.add(next, 0, 1)); // 0 1
```

#### Spinlocks: Waiting by Looping

A **spinlock** waits by trying again and again. It costs no system call and no context switch, but the waiting CPU does no other work. Spinning pays only when **all** of these hold:

1. The critical section is very short, shorter than two context switches (going to sleep and coming back).
2. The holder is running right now on **another** CPU.
3. Nothing can pause the holder while others spin.

The kernel can arrange point 3 by turning off preemption. A user program cannot: the scheduler may stop the holder at any instruction, and every spinner then burns its whole time slice. The Linux man page says that using a POSIX spinlock under the normal scheduling policy probably indicates a design mistake.

Small details matter. Read the word first and only try the atomic write when it looks free (**test-and-test-and-set**), because every atomic write pulls the cache line away from the other CPUs. Put a CPU hint such as `pause` in the loop.

A CAS spinlock is **unfair**: the same CPU can win again and again. A **ticket lock** fixes this. Each thread takes a number with fetch-and-add and waits until "now serving" shows it, so threads enter in arrival order. All of them still watch one word, so every release disturbs every waiter. Linux on x86-64 therefore uses a **queued spinlock** (`qspinlock`), based on the MCS lock: waiters form a queue, and each queued waiter spins on its **own** per-CPU memory. The lock itself stays 4 bytes.

> **Diagram:** `t34-queues` — Ticket Lock or Queued Lock: Where Waiters Look. One shared word for all → one private node per waiter.

```c
#include <pthread.h>
#include <sched.h>
#include <stdatomic.h>
#include <stdio.h>

static atomic_uint next_ticket, now_serving;   // a ticket lock
static long sold;

static void ticket_lock(void) {
    unsigned mine = atomic_fetch_add(&next_ticket, 1);
    for (int spins = 0; atomic_load(&now_serving) != mine; spins++) {
        __builtin_ia32_pause();                // x86 spin-wait hint
        if (spins > 1000) sched_yield();       // safety valve for user space
    }
}
static void ticket_unlock(void) { atomic_fetch_add(&now_serving, 1); }

static void *book(void *arg) {
    for (int i = 0; i < 20000; i++) { ticket_lock(); sold++; ticket_unlock(); }
    return arg;
}
int main(void) {
    pthread_t t[4];
    for (int i = 0; i < 4; i++) pthread_create(&t[i], NULL, book, NULL);
    for (int i = 0; i < 4; i++) pthread_join(t[i], NULL);
    printf("sold=%ld tickets=%u\n", sold, atomic_load(&next_ticket)); // sold=80000 tickets=80000
}
```

#### Peterson's Algorithm: History, and Why It Needs Barriers

Before using special instructions, people built locks from ordinary reads and writes. **Peterson's algorithm** (1981) does it for two threads. Each raises its own `flag`, gives the `turn` to the other, and waits while the other's flag is up and the turn is not its own.

On paper it gives mutual exclusion, and a waiter waits for at most one turn. On real hardware the plain version fails. The compiler may reorder or cache the reads. The CPU may keep a write in its **store buffer**, a small private queue of writes, while it already performs a later read. So both threads can read "the other flag is down". A **memory barrier** forbids that reordering (see [topic 35](#35-memory-ordering-and-lock-free)).

> **Diagram:** `t34-store-buffer` — The Store Buffer Breaks Peterson's Lock. Write own flag (still buffered) → read other flag as 0 on both CPUs.

The version below uses C11 atomics, which are *sequentially consistent* by default: all CPUs see them in one order. In research runs on this machine, the same program with relaxed or even acquire/release accesses lost updates in 5 runs out of 5.

```c
#include <pthread.h>
#include <sched.h>
#include <stdatomic.h>
#include <stdio.h>

static atomic_int flag[2], turn;     // seq_cst: the barriers are built in
static long sold;

static void *clerk(void *arg) {
    int me = (int)(long)arg, other = 1 - me;
    for (int i = 0; i < 20000; i++) {
        atomic_store(&flag[me], 1);  // I want in
        atomic_store(&turn, other);  // but you go first
        for (int spins = 0; atomic_load(&flag[other]) && atomic_load(&turn) == other; spins++)
            if (spins > 1000) sched_yield();
        sold++;                      // critical section
        atomic_store(&flag[me], 0);
    }
    return NULL;
}
int main(void) {
    pthread_t a, b;
    pthread_create(&a, NULL, clerk, (void *)0L);
    pthread_create(&b, NULL, clerk, (void *)1L);
    pthread_join(a, NULL); pthread_join(b, NULL);
    printf("sold=%ld\n", sold);      // sold=40000
}
```

#### Sleeping Locks: the Futex

A sleeping lock must ask the kernel to stop a thread and wake it later. Making a system call for every lock and unlock would be wasteful, because most locks are free when you ask. The **futex** ("fast user-space mutex") splits the work:

1. **Fast path, in user space.** The lock is a 32-bit word in your own memory. Taking a free lock is one CAS. Releasing a lock with no waiters is one atomic instruction. The kernel is not involved.
2. **Slow path, in the kernel.** `FUTEX_WAIT(word, val)` means "sleep, but only if the word still equals `val`". `FUTEX_WAKE(word, n)` wakes at most `n` sleepers.

The check inside `FUTEX_WAIT` is the key. The kernel compares and goes to sleep as one step with respect to other futex operations on that word. If the holder released the lock a moment earlier, the call returns `EAGAIN` at once instead of sleeping through the wake-up.

> **Diagram:** `t34-futex-check` — The Kernel Re-checks the Word Before It Sleeps. CAS fails → holder unlocks → FUTEX_WAIT sees 0 → EAGAIN.

A good futex mutex has **three** states, so that unlock knows whether to call the kernel: `0` free, `1` locked, `2` locked and somebody may be asleep.

> **Diagram:** `t34-states` — Three States Tell Unlock Whether to Wake. 0 → 1 free path; 1 → 2 on contention; unlock of 2 wakes one.

> **Interactive animation:** `t34-futex-mutex`

```c
#include <linux/futex.h>
#include <pthread.h>
#include <stdatomic.h>
#include <stdio.h>
#include <sys/syscall.h>
#include <unistd.h>

static atomic_int m;                       // 0 free, 1 locked, 2 locked + waiters
static long sold;

static void futex(int op, int val) { syscall(SYS_futex, &m, op, val, NULL, NULL, 0); }

static void lock(void) {
    int c = 0;
    if (atomic_compare_exchange_strong(&m, &c, 1)) return;   // fast path
    if (c != 2) c = atomic_exchange(&m, 2);                  // say "I will wait"
    while (c != 0) {                        // always re-check after waking
        futex(FUTEX_WAIT_PRIVATE, 2);
        c = atomic_exchange(&m, 2);
    }
}
static void unlock(void) {
    if (atomic_exchange(&m, 0) == 2) futex(FUTEX_WAKE_PRIVATE, 1);
}
static void *book(void *arg) {
    for (int i = 0; i < 100000; i++) { lock(); sold++; unlock(); }
    return arg;
}
int main(void) {
    pthread_t t[4];
    for (int i = 0; i < 4; i++) pthread_create(&t[i], NULL, book, NULL);
    for (int i = 0; i < 4; i++) pthread_join(t[i], NULL);
    printf("sold=%ld word=%d\n", sold, atomic_load(&m));     // sold=400000 word=0
}
```

Facts to remember about the calls:

1. A return of 0 from `FUTEX_WAIT` may be **spurious** (no real wake-up meant for you), and a signal gives `EINTR`. Always loop and re-read the word.
2. `FUTEX_WAKE` promises nothing about **which** sleeper wakes.
3. The `_PRIVATE` forms are for threads of one process and are faster. A lock in shared memory between processes must use the plain forms.
4. glibc up to 2.44 has no `futex()` wrapper, so C code uses `syscall(SYS_futex, …)`.

Node is different. `Atomics.wait` and `Atomics.notify` look like a futex, but V8, Node's JavaScript engine, keeps its **own** wait list for them. They work between worker threads of one process, not between processes. `notify` wakes waiters in the order they arrived.

#### Spinning First, and Newer Futex Features

Sleeping and waking cost two context switches. If the holder will finish in a moment, it is cheaper to spin briefly and sleep only if that fails. This is **adaptive spinning**.

1. The kernel's own `mutex` spins while the owner is running on a CPU, then sleeps.
2. The default glibc mutex does **not** spin. The non-portable type `PTHREAD_MUTEX_ADAPTIVE_NP` does, limited by the tunable `glibc.pthread.mutex_spin_count` (default 100).
3. On a real-time kernel (`PREEMPT_RT`), most kernel spinlocks (`spinlock_t`) become sleeping locks. Only `raw_spinlock_t` still spins (see [topic 45](#45-real-time-scheduling)).

What changed in recent kernels:

1. **5.16:** `futex_waitv` waits on 1 to 128 words at once and returns when any of them is woken. It is part of the "futex2" family and supports 32-bit words only.
2. **6.7:** separate `futex_wait`, `futex_wake` and `futex_requeue` system calls.
3. **6.17:** each process gets its own private futex hash table, so unrelated programs no longer share kernel buckets.
4. **7.0:** a thread may ask for a short extension of its time slice while it holds a lock (the rseq slice extension, opt-in with `prctl`).
5. **7.2:** fixes a race in unlocking *robust* futexes that could corrupt memory.

Other systems offer the same wait-on-an-address idea: `WaitOnAddress` on Windows (same process only) and `os_sync_wait_on_address` on macOS 14.4 and later.

#### pthread Mutex Types

`pthread_mutex_t` is the C library's sleeping lock, built on a futex. A mutex has an **owner**: only the thread that locked it may unlock it. The *type* decides what a mistake does.

1. **Normal:** locking it again from the owner deadlocks. Unlocking someone else's is undefined.
2. **Errorcheck:** the same mistakes return `EDEADLK` and `EPERM`.
3. **Recursive:** the owner may lock it again. It must unlock the same number of times. It often hides a design where nobody knows who holds the lock.
4. **Robust** (an extra attribute): if the owner dies, the next `lock` returns `EOWNERDEAD` **and gives you the lock**. Repair the data, then call `pthread_mutex_consistent`. Unlocking without that makes the mutex `ENOTRECOVERABLE` for ever.
5. **Priority inheritance** (a protocol): the holder borrows the priority of the highest waiter, using the `FUTEX_LOCK_PI` calls. See [topic 39](#39-priority-inversion).

No type promises first-come, first-served order: the scheduling policy decides who gets a released mutex.

```c
#include <errno.h>
#include <pthread.h>
#include <stdio.h>
#include <string.h>

static void make(pthread_mutex_t *m, int type, int robust) {
    pthread_mutexattr_t a;
    pthread_mutexattr_init(&a);
    pthread_mutexattr_settype(&a, type);
    if (robust) pthread_mutexattr_setrobust(&a, PTHREAD_MUTEX_ROBUST);
    pthread_mutex_init(m, &a);
}
static void *die_holding(void *m) { pthread_mutex_lock(m); return NULL; }

int main(void) {
    pthread_mutex_t e, r;
    make(&e, PTHREAD_MUTEX_ERRORCHECK, 0);
    pthread_mutex_lock(&e);
    printf("relock: %s\n", strerror(pthread_mutex_lock(&e)));   // relock: Resource deadlock avoided

    make(&r, PTHREAD_MUTEX_NORMAL, 1);
    pthread_t t;
    pthread_create(&t, NULL, die_holding, &r);                  // exits without unlocking
    pthread_join(t, NULL);
    printf("next lock: %d\n", pthread_mutex_lock(&r) == EOWNERDEAD); // next lock: 1
    pthread_mutex_consistent(&r);                               // data checked
    pthread_mutex_unlock(&r);
    printf("after repair: %d\n", pthread_mutex_lock(&r));       // after repair: 0
}
```

#### Contention, Convoys and the Thundering Herd

A lock is **contended** when a thread asks for it while another holds it. An uncontended lock is cheap. A contended one costs sleeping, waking and waiting, and it serialises the program.

1. **Lock convoy:** threads keep queueing on the same lock. Almost every hand-over then needs a context switch, so throughput collapses although everyone makes progress.
2. **Thundering herd:** many sleepers are woken, but only one can go on. The rest run, fail and sleep again. Cures: wake one, or move the other sleepers straight to the lock's queue without waking them (`FUTEX_CMP_REQUEUE`).

> **Diagram:** `t34-convoy` — A Convoy Forms Behind One Slow Hold. One long hold → queue builds → every later pass needs a wake-up.

> **Diagram:** `t34-herd` — Wake One, Not Everyone. 4 sleepers: wake-all gives 10 wake-ups, wake-one gives 4.

How to measure it, from cheap to detailed:

1. `strace -f -c -e trace=futex -p PID` counts futex calls. Many calls, with errors (`EAGAIN`), point to contention. `strace` slows the program, so use it briefly.
2. `grep ctxt_switches /proc/PID/task/*/status`: a fast-rising voluntary count means threads keep going to sleep.
3. For **kernel** locks: `perf lock contention`, or `/proc/lock_stat` on a kernel built with `CONFIG_LOCK_STAT`.

Then reduce contention, in this order: hold the lock for less time (never across `fsync` if you can avoid it), use one `seatLock` per screen instead of one for the cinema, give each thread its own counter and add them up later, or use a read-mostly design ([topic 36](#36-rwlocks-seqlocks-rcu)). Padding matters too: two locks in one 64-byte cache line slow each other down.

#### When to Use It & How to Approach Problems with It

You rarely write a lock in production. You use this knowledge to choose one and to read its symptoms.

1. **Several threads change shared data.** Take the library mutex. It already has the free fast path.
2. **Kernel or real-time code with a tiny section that must not sleep.** Use a spinlock.
3. **You must limit how many run at once** (two ticket renders). Use a semaphore ([topic 10](#10-semaphores-and-condition-variables)).
4. **A lock shared between processes that may crash.** Use a robust, process-shared mutex, or a file lock ([topic 61](#61-file-locking-and-notification)).

To diagnose a lock problem, work through these steps:

1. Look at CPU per thread (`top -H`). Near 100% in state `R` with little progress suggests spinning. Near 0% in state `S` suggests sleeping on a lock.
2. Check the system call: `cat /proc/PID/task/*/syscall`. The number 202 is `futex` on x86-64.
3. Find the holder. `gdb -p PID -batch -ex 'thread apply all bt'` shows where each thread stands.
4. Ask why the holder is slow: I/O under the lock, preemption, or waiting for a second lock ([topic 11](#11-deadlock)).

- **Strength — Free when idle.** A futex lock costs a few instructions when nobody competes.
- **Strength — Waiters sleep.** A blocked thread uses no CPU.
- **Weakness — Hand-over is slow.** A contended futex lock needs system calls and context switches.
- **Best Practice — Wait in a loop.** Re-read the word after every wake-up.
- **Anti-Pattern — Home-made spinlock in an application.** It works in a test and burns CPU under load.

> **Tip**
>
> To see whether a program's locks are contended, count its futex calls. In a research run on this machine, one thread doing 1,000,000 lock and unlock pairs made 1 futex call (the final join). Four threads doing 4,000,000 pairs made 872.

> **Warning**
>
> A lock in shared memory is only as safe as every process that maps it. Any of them can overwrite the word. Share it only between programs that trust each other.

> **Interview**
>
> "How is a mutex implemented?" Say: one CAS in user space when free; on failure mark the lock contended and `futex` wait; unlock wakes one only if it was marked. Then expect: why does `FUTEX_WAIT` take the expected value? Because otherwise a wake-up between the check and the sleep is lost.

### Questions

1. Mira and Dev both get the key to F7

A developer protects seat F7 in `boxoffice` with a lock made from a `SharedArrayBuffer`. Two worker threads, one for Mira and one for Dev, run it 20,000 times each, adding 1 to a plain counter inside the lock. The total should be 40,000.

```text
lock():   while (word[0] !== 0) {}   word[0] = 1;
unlock(): word[0] = 0;
```

Why can the total be wrong, and how do you fix it?

#### 1. Check, Then Set **Lets both in**

Recognise the two separate steps: the `while` reads, the assignment writes. Picture Mira stopped between them while Dev runs the same test.

```javascript
// Replays one bad schedule; no threads are needed to show the hole.
let word = 0;
const miraSaw = word;          // Mira tests: 0
const devSaw = word;           // Dev tests before Mira writes: 0
word = 1;                      // Mira takes "the lock"
word = 1;                      // Dev takes it too
console.log(miraSaw === 0 && devSaw === 0); // true: both are inside
```

Watch out: a test run may show the right total for days.

#### 2. One Atomic CAS, Spinning **Correct, burns CPU**

Make the test and the write one instruction with `compareExchange`. Only one caller can see 0.

```javascript
const { Worker, isMainThread, workerData } = require("node:worker_threads");
if (isMainThread) {
    const a = new Int32Array(new SharedArrayBuffer(8));   // [lock, sold]
    let left = 2;
    for (let i = 0; i < 2; i++)
        new Worker(__filename, { workerData: a }).on("exit", () => {
            if (--left === 0) console.log(a[1]);          // 40000
        });
} else {
    const a = workerData;
    for (let i = 0; i < 20000; i++) {
        while (Atomics.compareExchange(a, 0, 0, 1) !== 0) {} // spin
        a[1] = a[1] + 1;
        Atomics.store(a, 0, 0);
    }
}
```

The loser keeps a whole CPU busy while it waits.

#### 3. CAS, Then Sleep **Correct, sleeps**

Keep the CAS for the fast path. When it fails, mark the lock with 2 and sleep with `Atomics.wait`, which returns at once if the word is no longer 2.

```javascript
const { Worker, isMainThread, workerData } = require("node:worker_threads");
function lock(a) {                       // 0 free, 1 locked, 2 locked + waiters
    let c = Atomics.compareExchange(a, 0, 0, 1);
    if (c === 0) return;
    if (c !== 2) c = Atomics.exchange(a, 0, 2);
    while (c !== 0) {
        Atomics.wait(a, 0, 2);
        c = Atomics.exchange(a, 0, 2);
    }
}
function unlock(a) {
    if (Atomics.exchange(a, 0, 0) === 2) Atomics.notify(a, 0, 1);
}
if (isMainThread) {
    const a = new Int32Array(new SharedArrayBuffer(8));
    let left = 2;
    for (let i = 0; i < 2; i++)
        new Worker(__filename, { workerData: a }).on("exit", () => {
            if (--left === 0) console.log(a[1], a[0]);   // 40000 0
        });
} else {
    const a = workerData;
    for (let i = 0; i < 20000; i++) { lock(a); a[1] = a[1] + 1; unlock(a); }
}
```

Use this in workers only. `Atomics.wait` on the main thread stops the event loop.

> **Interactive animation:** `t34-q-seat`

2. Count the system calls

The three-state mutex from Theory guards `seatLock`. Count the futex **system calls** in two cases:

1. One thread locks and unlocks it 1,000 times, with no other thread.
2. T1 holds it. T2 and then T3 try to lock and go to sleep. After that T1, T2 and T3 unlock in turn, and nobody new arrives.

How do the counts change for a two-state lock (0 or 1) whose unlock always wakes?

#### 1. Two States, Always Wake **1,000 useless calls**

The unlocker cannot tell whether anyone sleeps, so it must call wake every time. In case 1 that is 1,000 wake calls for nobody. In case 2 T2 and T3 wait once each and there are 3 wakes: 5 calls.

#### 2. Three States, Wake Only If Marked **0 when free**

Only the value 2 means "call the kernel". In case 1 the word goes 0 → 1 → 0, so there are no calls. In case 2 T2 and T3 each set 2 and wait (2 calls). T1 unlocks a 2 and wakes T2. T2 takes the lock with `exchange(2)`, so its unlock also wakes, which reaches T3. T3 has left 2 behind too, so its unlock makes one wake that finds nobody. Total: 2 waits and 3 wakes, 5 calls. The model below counts them.

```javascript
// Single-threaded model of the word: each "call" is one futex system call.
function run(threeState) {
    let word = 0, calls = 0;
    const sleepers = [];
    const lockFree = () => { word = 1; };
    const sleep = (t) => { word = threeState ? 2 : 1; calls++; sleepers.push(t); };
    const unlock = () => {
        const old = word;
        word = 0;
        if (!threeState || old === 2) {
            calls++;                                  // wake
            if (sleepers.shift()) word = threeState ? 2 : 1; // woken one retakes
        }
    };
    lockFree(); sleep("T2"); sleep("T3");
    unlock(); unlock(); unlock();
    const contended = calls;
    calls = 0;
    for (let i = 0; i < 1000; i++) { lockFree(); unlock(); }
    return { contended, alone: calls };
}
console.log("two states  ", JSON.stringify(run(false))); // two states   {"contended":5,"alone":1000}
console.log("three states", JSON.stringify(run(true)));  // three states {"contended":5,"alone":0}
```

The saving is all on the free path, which is the common one. The last wake of a contended run is the price of not counting sleepers.

> **Interactive animation:** `t34-q-count`

3. Let only two tickets render at once

The premiere rush fills the queue. You want at most **2** of 5 workers in `ticketd` rendering at the same time, because each render takes 40 ms of CPU and the server has 4 cores. Build the limiter with `Atomics`. The other three workers must wait without keeping a CPU busy, and every worker must get its turn to render in the end.

#### 1. Read, Then Subtract **Can oversell permits**

A semaphore is a count of free permits: taking one subtracts 1, giving it back adds 1, and nobody may go below 0. Picture two tokens on a hook that five workers reach for. The tempting code waits for a count above 0 and then subtracts 1.

```javascript
// Two workers, one permit left: replay the bad order.
let permits = 1;
const aSees = permits > 0;
const bSees = permits > 0;       // before A subtracts
if (aSees) permits--;
if (bSees) permits--;
console.log(aSees && bSees, permits); // true -1
```

#### 2. CAS the Count, Sleep at Zero **Never above two**

Subtract only if the count is still the one you read. Sleep while it is 0. Release adds 1 and wakes one.

```javascript
const { Worker, isMainThread, workerData } = require("node:worker_threads");
const PERMITS = 0, INSIDE = 1, PEAK = 2, DONE = 3;
function acquire(a) {
    for (;;) {
        const n = Atomics.load(a, PERMITS);
        if (n > 0 && Atomics.compareExchange(a, PERMITS, n, n - 1) === n) return;
        if (n === 0) Atomics.wait(a, PERMITS, 0);
    }
}
function release(a) {
    Atomics.add(a, PERMITS, 1);
    Atomics.notify(a, PERMITS, 1);
}
if (isMainThread) {
    const a = new Int32Array(new SharedArrayBuffer(16));
    a[PERMITS] = 2;
    let left = 5;
    for (let i = 0; i < 5; i++)
        new Worker(__filename, { workerData: a }).on("exit", () => {
            if (--left === 0) console.log(a[DONE], a[PEAK] <= 2); // 5 true
        });
} else {
    const a = workerData;
    acquire(a);
    const now = Atomics.add(a, INSIDE, 1) + 1;
    for (let p; (p = Atomics.load(a, PEAK)) < now && Atomics.compareExchange(a, PEAK, p, now) !== p;);
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 40); // the render
    Atomics.sub(a, INSIDE, 1);
    Atomics.add(a, DONE, 1);
    release(a);
}
```

A semaphore has no owner, so any thread may release it. That is useful for hand-offs and dangerous when a release is called twice.

> **Interactive animation:** `t34-q-permits`

4. `ticketd` is busy and slow after a "faster" lock

A developer replaced the mutex in a native add-on of `ticketd` with a spinlock "to avoid system calls". The service was then limited to one CPU. It has 4 threads, and each holds the lock for about 1 ms. CPU use is 100%, but far fewer tickets come out. What do you check, and what is wrong?

#### 1. Keep Spinning, Add CPU **Treats the symptom**

More cores hide the problem until the next busy evening, when there are again more runnable threads than CPUs.

#### 2. Find the Preempted Holder, Then Sleep **Fixes the cause**

Commands, in order:

1. `top -H -p PID`: all 4 threads in state `R`, sharing one CPU.
2. `strace -f -c -e trace=futex -p PID`: almost no calls, so nobody sleeps on a lock.
3. `perf top` or a `gdb` backtrace: most threads stand in the spin loop.

Cause: the scheduler preempts the holder. The other three then spin for their whole time slices while the holder waits for the CPU. The model uses a 4 ms slice and round robin.

```javascript
// One CPU, 4 threads, round robin. Time is counted in tenths of a millisecond.
function simulate(spin, slice = 40) {          // 4 ms time slice
    let now = 0, done = 0, holder = -1, left = 0, wasted = 0;
    for (let t = 0; done < 100; t = (t + 1) % 4) {
        let budget = slice;
        while (budget > 0 && done < 100) {
            if (holder === -1) { holder = t; left = 10; }      // 1 ms under the lock
            if (holder === t) {
                const run = Math.min(left, budget);
                left -= run; budget -= run; now += run;
                if (left > 0) break;                           // preempted while holding
                holder = -1; done++;
                const out = Math.min(2, budget);               // 0.2 ms outside the lock
                budget -= out; now += out;
            } else if (spin) { wasted += budget; now += budget; budget = 0; }
            else break;                                        // sleeps: gives up the CPU
        }
    }
    return { ms: now / 10, wasted: wasted / 10 };
}
const s = simulate(true), m = simulate(false);
console.log("spin ", s.ms, "ms, wasted", s.wasted, "ms"); // spin  360 ms, wasted 240 ms
console.log("mutex", m.ms, "ms, wasted", m.wasted, "ms"); // mutex 120 ms, wasted 0 ms
```

Fix: go back to the mutex (or an adaptive one). The model is not a measurement, but the shape is real: spinning turns a waiting thread into a busy one. Here the same 100 jobs take three times as long.

---

<a id="36-rwlocks-seqlocks-rcu"></a>

## 36. Reader–Writer Locks, Seqlocks and RCU

### Theory

- **Seqlock counter** `odd = write in progress` <!-- ok -->
- **RCU reader** `takes no lock` <!-- great -->
- **glibc rwlock default** `readers first` <!-- bad -->
- **Lock size on x86-64 glibc** `mutex 40 B, rwlock 56 B` <!-- ok -->

A **mutex** lets one thread in at a time, even when nobody wants to change anything. Much shared data is **read-mostly**: it is read thousands of times for each change. The seat map on lantern-01 is like that. During the premiere rush, `boxoffice` gets 900 requests per second, and most of them only look at the 120 seats of Screen 1. Changes come only when somebody books.

Three tools let readers run side by side:

1. **Reader–writer lock (rwlock).** Many readers or one writer. Both sides still take a lock.
2. **Seqlock (sequence lock).** The writer never waits for readers. A reader that overlapped a write reads again.
3. **RCU (read-copy update).** A reader takes no lock. The writer builds a new copy, makes it visible in one step, and frees the old copy later.

All three keep one rule: **a reader must never act on a half-written or already freed version of the data**. They differ in who pays to keep it: the reader, the writer or the memory.

> **Diagram:** `t36-three-ways` — Who Waits When a Writer Arrives. Rwlock: writer and new readers wait. Seqlock: readers retry. RCU: nobody waits to read.

> **Analogy** 🪧
>
> **Picture it — the showtimes board in the cinema foyer**
>
> With a **rwlock**, staff hang a "changing" sign, wait until nobody is looking, then edit the board.
>
> With a **seqlock**, staff edit whenever they like and flip a counter before and after. A customer who sees the counter move reads the board again.
>
> With **RCU**, staff print a new board and hang it over the old one. People already reading the old sheet finish. Only when they have all left is the old sheet thrown away.
>
> Track in your head: **which version is each reader looking at, and can it vanish?**

#### Reader–Writer Locks and Who Goes First

A rwlock has two lock calls. In POSIX they are `pthread_rwlock_rdlock()` (shared) and `pthread_rwlock_wrlock()` (exclusive). Readers can share the lock. A writer needs it alone.

The hard case is a new reader that arrives while other readers hold the lock and a writer is already waiting. There are three policies:

1. **Reader preference.** The new reader gets in. Readers never wait for a waiting writer. If readers keep overlapping, the writer never runs. This is **writer starvation**.
2. **Writer preference.** The new reader waits behind the writer. A steady stream of writers can now starve readers.
3. **Fair (queued).** Arrivals are served roughly in order, so neither side waits for ever.

POSIX leaves the choice to the system when the real-time scheduling option does not apply. Linux with glibc prefers **readers** by default. The kind `PTHREAD_RWLOCK_PREFER_WRITER_NP` is **ignored** by glibc. Use `PTHREAD_RWLOCK_PREFER_WRITER_NONRECURSIVE_NP`, and then no thread may take a read lock it already holds. A thread that does so can deadlock: it waits behind the writer, and the writer waits for that same thread.

> **Diagram:** `t36-writer-starvation` — Overlapping Readers Can Starve a Writer. R1, R2, R3, R4 overlap → the lock is never free → the writer waits.

```c
#define _GNU_SOURCE
#include <errno.h>
#include <pthread.h>
#include <stdio.h>
#include <unistd.h>

static pthread_rwlock_t map;
static void *writer(void *a) { pthread_rwlock_wrlock(&map); pthread_rwlock_unlock(&map); return a; }

static void trial(const char *name, int kind) {
    pthread_rwlockattr_t at;
    pthread_rwlockattr_init(&at);
    pthread_rwlockattr_setkind_np(&at, kind);
    pthread_rwlock_init(&map, &at);
    pthread_rwlock_rdlock(&map);                    // reader 1 is inside
    pthread_t w;
    pthread_create(&w, NULL, writer, NULL);
    usleep(100000);                                 // let the writer start waiting
    int r = pthread_rwlock_tryrdlock(&map);         // reader 2 arrives
    printf("%s: %s\n", name, r == EBUSY ? "new reader must wait" : "new reader gets in");
    if (r == 0) pthread_rwlock_unlock(&map);
    pthread_rwlock_unlock(&map);
    pthread_join(w, NULL);
    pthread_rwlock_destroy(&map);
}

int main(void) {
    trial("default", PTHREAD_RWLOCK_PREFER_READER_NP);
    trial("PREFER_WRITER_NP", PTHREAD_RWLOCK_PREFER_WRITER_NP);
    trial("WRITER_NONRECURSIVE", PTHREAD_RWLOCK_PREFER_WRITER_NONRECURSIVE_NP);
    return 0;
}
```

```bash
gcc -pthread -o prefer prefer.c && ./prefer
# default: new reader gets in
# PREFER_WRITER_NP: new reader gets in
# WRITER_NONRECURSIVE: new reader must wait
```

Two more traps:

1. **Upgrading is not supported.** A thread that holds a read lock and asks for the write lock waits for all readers to leave, and it is one of them. POSIX allows the call to deadlock or to fail with `EDEADLK`. Release the read lock, take the write lock, and **check the data again**.
2. **Windows differs.** Its slim reader/writer (SRW) locks are neither fair nor first-in first-out, cannot be taken recursively and cannot be upgraded.

#### When a Reader–Writer Lock Is Slower Than a Mutex

"Readers run in parallel" sounds like a free win. It is not. Every reader must **write** to the lock, to add itself to the reader count and to remove itself again.

1. A CPU may only write a memory block after it holds the only copy of it. That block is a **cache line**, 64 bytes on x86-64.
2. With four CPUs reading, the line with the reader count jumps from core to core. The kernel documentation names this bouncing as the problem with traditional read-write semaphores.
3. If the protected work is tiny, moving the line costs more than the work. Readers that run "in parallel" then queue for the line.
4. A rwlock also keeps more state than a mutex, so each call does more.

> **Diagram:** `t36-cache-line` — Every Reader Writes the Same Counter. Four CPUs → one reader count → the cache line moves on every lock and unlock.

The run below is one real measurement on the course's test machine (4 CPUs). Four threads each lock 200,000 times. Your numbers will differ. The shape is the lesson: with a 1-byte read the mutex wins clearly, and with a 120-byte read the two are close.

```c
#include <pthread.h>
#include <stdio.h>
#include <time.h>

static pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;
static pthread_rwlock_t rw = PTHREAD_RWLOCK_INITIALIZER;
static volatile char seats[120];
static int use_rw, len;

static void *reader(void *a) {
    long sold = 0;
    for (int i = 0; i < 200000; i++) {
        if (use_rw) pthread_rwlock_rdlock(&rw); else pthread_mutex_lock(&m);
        for (int s = 0; s < len; s++) sold += seats[s] == 'X';
        if (use_rw) pthread_rwlock_unlock(&rw); else pthread_mutex_unlock(&m);
    }
    return sold ? a : NULL;
}

static double run_ms(int with_rw) {
    struct timespec a, b;
    pthread_t t[4];
    use_rw = with_rw;
    clock_gettime(CLOCK_MONOTONIC, &a);
    for (int i = 0; i < 4; i++) pthread_create(&t[i], NULL, reader, NULL);
    for (int i = 0; i < 4; i++) pthread_join(t[i], NULL);
    clock_gettime(CLOCK_MONOTONIC, &b);
    return (b.tv_sec - a.tv_sec) * 1e3 + (b.tv_nsec - a.tv_nsec) / 1e6;
}

int main(void) {
    for (len = 1; len <= 120; len += 119) {
        double x = run_ms(0), y = run_ms(1);
        printf("read %d bytes: mutex %.0f ms, rwlock %.0f ms\n", len, x, y);
    }
    return 0;
}
// read 1 bytes: mutex 40 ms, rwlock 102 ms     (one captured run)
// read 120 bytes: mutex 147 ms, rwlock 131 ms
```

The kernel has a variant for extreme cases, the **per-CPU rw semaphore** (`percpu_rw_semaphore`). Readers use RCU and no atomic instructions. The price is moved to the writer, which can take hundreds of milliseconds.

#### Seqlocks: Write Freely, Read Again if It Changed

A **seqlock** pairs a counter with a lock for writers.

1. The counter starts even. A writer adds 1 before it changes the data, so the counter is **odd** while the write is in progress.
2. The writer changes the data and adds 1 again. The counter is even.
3. A reader notes the counter, **copies** the data, then reads the counter again.
4. If the first value was odd, or the two values differ, the reader throws the copy away and starts over.

Readers write nothing shared, so they do not bounce a cache line and they never delay a writer. Writers do not starve.

> **Diagram:** `t36-seq-timeline` — A Seqlock Reader Retries When the Counter Moved. Counter 40 → writer makes it 41 → reader rejects → writer makes it 42 → reader accepts.

Linux uses this for the time of day. When the clock is updated, the timekeeping code raises a sequence counter before and after. `ktime_get()` and friends loop on `read_seqcount_retry()`. So does `clock_gettime()` in the **vDSO**, a small piece of kernel-provided code that runs in your process without a system call (see [topic 77](#77-time-and-clocks)).

```javascript
const { Worker, isMainThread, workerData } = require("node:worker_threads");
// slot 0 = sequence counter, 1 = sold, 2 = free. Invariant: sold + free == 120.
if (isMainThread) {
    const map = new Int32Array(new SharedArrayBuffer(12));
    map[2] = 120;
    const writer = new Worker(__filename, { workerData: map });
    let torn = 0, done = false;
    writer.on("exit", () => (done = true));
    (function read() {
        for (let i = 0; i < 1000; i++) {
            const before = Atomics.load(map, 0);
            const sold = Atomics.load(map, 1), free = Atomics.load(map, 2);
            const after = Atomics.load(map, 0);
            if (before % 2 !== 0 || before !== after) continue;   // retry
            if (sold + free !== 120) torn++;
        }
        if (!done) return setImmediate(read);
        console.log(`torn snapshots accepted: ${torn}`);              // torn snapshots accepted: 0
        console.log(`final: sold ${map[1]}, counter ${map[0]}`);      // final: sold 120, counter 200000
    })();
} else {
    for (let n = 1; n <= 100000; n++) {
        const sold = n === 100000 ? 120 : n % 121;
        Atomics.add(workerData, 0, 1);                                // odd: write begins
        Atomics.store(workerData, 1, sold);
        Atomics.store(workerData, 2, 120 - sold);
        Atomics.add(workerData, 0, 1);                                // even: write ends
    }
}
```

JavaScript's `Atomics` keep these steps in order. In C you need the right memory ordering as well, which is the subject of [topic 35](#35-memory-ordering-and-lock-free). The limits of seqlocks:

1. **No pointers in the data.** A writer can free what a reader is still following. The retry check comes too late.
2. **Only one writer at a time.** A bare kernel `seqcount_t` needs an outside lock. `seqlock_t` includes a spinlock.
3. **Writers must not be interrupted by their own readers.** A higher-priority real-time reader on the same CPU could spin on an odd counter for ever.
4. **Heavy writing starves readers.** They retry again and again. The kernel lets a reader fall back to locking the writers out (`read_seqbegin_or_lock()`).

#### RCU: Copy, Publish, Wait, Free

**RCU** splits an update into two parts: making the old data unreachable, and destroying it.

1. **Copy.** The writer builds a new version on the side.
2. **Publish.** It swaps one pointer with `rcu_assign_pointer()`. New readers now find the new version. Old readers may still hold the old one.
3. **Wait a grace period.** A **grace period** ends when every read-side section that was already running when it began has finished. Readers that start later are not waited for.
4. **Free** the old version. Nobody can reach it any more.

A reader wraps its work in `rcu_read_lock()` and `rcu_read_unlock()` and fetches the pointer with `rcu_dereference()`. Despite the name, nothing is locked. On most CPUs the reader needs no atomic instruction and no write to shared memory. It may see the old version, so the data must be allowed to be slightly stale. Writers still need an ordinary lock among themselves.

> **Diagram:** `t36-rcu-publish` — Publish Is One Pointer Swap. `current` → version 1 (old reader) becomes `current` → version 2 (new readers).

> **Interactive animation:** `t36-rcu-steps`

How can the writer know that readers are done, when readers say nothing? In a kernel without preemptible RCU, a reader is not allowed to sleep inside its section. So once a CPU has done a context switch, run in user mode or gone idle, any earlier reader on it must have finished. Preemptible RCU (`CONFIG_PREEMPT_RCU`) keeps small per-CPU counters instead.

> **Diagram:** `t36-grace-period` — A Grace Period Waits Only for Readers That Already Started. A and B started before → waited for. C started after → ignored.

There are two ways to wait:

1. **`synchronize_rcu()`** blocks the writer until the grace period is over. The code is simple, but it can take several milliseconds, and it cannot be called from an interrupt handler. It also slows a writer down by itself when grace periods are late.
2. **`call_rcu()`** registers a callback and returns at once. The callback runs later, may run in softirq context and must not block. Limit how fast you call it, or old versions can pile up until memory runs out. `kfree_rcu()` is the short form for "just free it later".

The kernel uses RCU for read-mostly structures such as the list of all processes, the directory-entry cache that speeds up path lookup, and routing tables. When a reader must sleep, the kernel has a sleepable variant, **SRCU**. Programs in user space can use the same design through the **liburcu** library.

When it goes wrong: a reader that loops inside its section holds back every grace period, and the kernel prints an **RCU CPU stall warning**. A writer that frees without waiting causes a use-after-free, which is a memory-safety hole and not just a crash (see [topic 73](#73-memory-safety-defences)).

This simulation shows the grace-period rule. It is a model in one thread, not the kernel code.

```javascript
// Model of RCU: versions, readers that hold a version, and deferred freeing.
let current = { id: 1, f7: "." };
const readers = new Map();                 // reader name -> version it holds
const retired = [];                        // { version, waitingFor }
const enter = (name) => readers.set(name, current);
function publish(next) {
    // only readers that are inside NOW can hold the old version
    retired.push({ version: current, waitingFor: new Set(readers.keys()) });
    current = next;
}
function leave(name) {
    console.log(`${name} saw version ${readers.get(name).id}`);
    readers.delete(name);
    for (const r of retired) {
        if (r.waitingFor.delete(name) && r.waitingFor.size === 0)
            console.log(`free version ${r.version.id}`);
    }
}

enter("A"); enter("B");
publish({ id: 2, f7: "X" });
enter("C");                                // starts after the swap
leave("A");                                // A saw version 1
leave("B");                                // B saw version 1
                                           // free version 1   (C is still inside)
leave("C");                                // C saw version 2
```

#### The Kernel's Lock Types on One Map

Kernel locks fall into two families. **Spinning** locks busy-wait and may be used where code must not sleep. **Sleeping** locks put the waiter to sleep, so only ordinary task context may take them. [Topic 34](#34-building-locks) shows how they are built.

1. **`raw_spinlock_t`** — always spins. For the lowest-level code, such as interrupt handling.
2. **`spinlock_t`** — the everyday short lock. On a normal kernel it spins and switches preemption off.
3. **`mutex`** — one owner, sleeps. Only the owner may unlock it.
4. **`rw_semaphore` (rwsem)** — sleeping reader–writer lock, fair to writers.
5. **`seqlock_t`** — spinlock for writers, retry loop for readers.
6. **RCU** — no reader lock. Writers use one of the locks above among themselves.
7. **`completion`** — not a lock. One task waits until another says "done" with `complete()`. A `complete()` that happens first is remembered.

> **Diagram:** `t36-kernel-map` — Kernel Locks, and What PREEMPT_RT Changes. `spinlock_t` turns into a sleeping lock. `raw_spinlock_t` still spins.

**PREEMPT_RT** is the real-time configuration of the kernel, selectable on x86 since Linux 6.12. It trades some throughput for shorter worst-case delays:

1. `spinlock_t` and `rwlock_t` become **sleeping** locks with priority inheritance (a waiter lends its priority to the holder, see [topic 39](#39-priority-inversion)). Preemption stays on.
2. `raw_spinlock_t` does not change. Code holding it must not allocate memory.
3. `rw_semaphore` and `rwlock_t` **lose writer fairness**. A writer cannot lend its priority to many readers at once, so a delayed low-priority reader can hold up a high-priority writer.

Nesting has one direction: sleeping locks outside, then `spinlock_t`, then `raw_spinlock_t` innermost. **Lockdep**, the kernel's lock checker, reports violations.

#### The Same Idea in Your Code: Immutable Snapshots

You can use RCU's shape without the kernel. Keep the data in an object that is **never changed**. To update, make a changed copy and swap one reference. This is **copy-on-write** at the level of your program (the kernel's page version is [topic 50](#50-page-faults-and-cow)).

`boxoffice` runs your JavaScript on one thread, so two pieces of code never run at the same instant. They can still interleave at every `await`. A seat map changed in place could look different before and after the `await`. A snapshot cannot.

> **Diagram:** `t36-snapshot` — A Request Keeps the Map It Started With. Old request → map v1. Booking swaps the reference → new request → map v2.

```javascript
let seatMap = Object.freeze({ version: 1, sold: Object.freeze([]) });

function book(seat) {
    if (seatMap.sold.includes(seat)) return false;          // check and swap: no await between
    seatMap = Object.freeze({
        version: seatMap.version + 1,
        sold: Object.freeze([...seatMap.sold, seat]),       // copy, then change the copy
    });
    return true;
}

async function showMap(who) {
    const snap = seatMap;                                   // take the reference once
    await new Promise((r) => setTimeout(r, 10));            // render, call a database...
    console.log(`${who}: v${snap.version}, ${snap.sold.length} sold`);
}

(async () => {
    const early = showMap("early request");
    console.log(`Mira books F7: ${book("F7")}`);            // Mira books F7: true
    console.log(`Dev books F7: ${book("F7")}`);             // Dev books F7: false
    await Promise.all([early, showMap("late request")]);
    // early request: v1, 0 sold
    // late request: v2, 1 sold
})();
```

The garbage collector plays the part of the grace period: it frees version 1 only when no request holds it. The cost is one copy per write. For 120 seats that is nothing. For a map of millions of entries it is a lot, and you would share the unchanged parts or use a lock. With several processes, such as a [cluster](#41-event-loops-and-thread-pools), each has its own copy, so the booking itself still needs one shared authority.

#### When to Use It & How to Approach Problems with It

Recognise these problem shapes:

1. **"Every request reads it, a few change it":** configuration, price list, routing table, seat map.
2. **"Two or three numbers that must match, updated often":** a clock, a pair of counters.
3. **"Readers slow each other down although nobody writes":** lock contention on a read path.

Then work through these steps:

1. **Start with a mutex.** Measure. If the critical section is short and contention is low, stop here.
2. **Count reads against writes**, and time how long a read holds the lock.
3. **Long reads, rare writes:** try a rwlock. Decide who goes first, and test that a writer gets in under load.
4. **Small data with no pointers, readers must not delay the writer:** a seqlock.
5. **Pointer-based data, very hot reads, stale answers acceptable:** RCU, or an immutable snapshot in a garbage-collected language.
6. **Check-then-act** ("is F7 free? then sell it") is a write. Do the whole step under the writers' lock ([topic 9](#9-race-conditions-and-locks)).

> **Diagram:** `t36-choose` — Choose From How the Data Is Read and Written. Writes common → mutex. Rare: small values → seqlock, pointers → RCU.

- **Best Practice — Publish complete objects.** Build the new version fully, then swap one reference.
- **Best Practice — Read the reference once.** Keep it in a local variable for the whole read.
- **Anti-Pattern — Upgrade in place.** A read lock cannot be turned into a write lock.
- **Anti-Pattern — Rwlock by reflex.** On tiny critical sections it can be slower than a mutex.
- **Strength — Cheap reads.** Seqlock and RCU readers do not fight over a lock word.
- **Weakness — Writers pay.** RCU copies and waits; a seqlock makes readers redo work.

> **Key idea**
>
> A reader must always see **one complete version**, and that version must stay alive until the reader is finished with it.

> **Tip**
>
> In application code, "immutable object plus one swapped reference" solves most read-mostly problems with no lock at all.

> **Warning**
>
> With glibc's default rwlock, a busy stream of readers can keep a writer waiting for ever. The setting `PTHREAD_RWLOCK_PREFER_WRITER_NP` does **not** fix it: glibc ignores it.

> **Interview**
>
> Expect: "What is writer starvation?", "Why can an rwlock be slower than a mutex?" and "When is it safe to free the old data in RCU?" The last answer is: after a grace period, when every reader that could have seen it has finished.

### Questions

1. The booking thread never gets the write lock

A threaded C prototype of the seat-map service guards the map with a default `pthread_rwlock_t`. During a load test, seat-map requests answer normally, but a booking hangs. A new reader arrives every 1 ms and holds the read lock for 2 ms. The booking thread asks for the write lock at `t = 3 ms`.

```text
$ grep -H . /proc/<pid>/task/*/wchan   -> one thread in a futex wait, the others busy
$ gdb -p <pid> -batch -ex "thread apply all bt"
  booking thread: ... pthread_rwlock_wrlock ()
  other threads:  rendering a seat map while holding the read lock
```

When does the writer run, and how do you fix it?

#### 1. Keep the Default: Readers First **Writer starves**

Recognise it from a writer stuck in `wrlock` while the program is otherwise busy. Picture the number of readers inside. A new one enters every 1 ms and stays 2 ms, so there are always one or two inside. The count never reaches 0.

```javascript
// Virtual time in ms. Reader i arrives at i ms and holds the lock for 2 ms.
function writerStart(policy, asksAt = 3, horizon = 1000) {
    let inside = [];                                   // leave times of readers
    for (let t = 0; t < horizon; t++) {
        inside = inside.filter((end) => end > t);
        if (t >= asksAt && inside.length === 0) return t;
        const writerWaiting = t >= asksAt;
        if (!(policy === "writer" && writerWaiting)) inside.push(t + 2);
    }
    return "never";
}
console.log(`readers first: writer runs at ${writerStart("reader")}`);  // readers first: writer runs at never
console.log(`writers first: writer runs at ${writerStart("writer")}`);  // writers first: writer runs at 4
```

- **Watch out:** a test with light traffic has gaps between readers, so the bug does not appear there.

#### 2. Make New Readers Wait Behind the Writer **Writer waits 1 ms**

Initialise the lock with `PTHREAD_RWLOCK_PREFER_WRITER_NONRECURSIVE_NP`, as in the Theory program. From `t = 3` no new reader enters. The last one, which arrived at `t = 2`, leaves at `t = 4`, and the writer runs. The wait can never exceed one read, here 2 ms.

```text
t=3  writer asks; reader from t=2 is inside (leaves at 4)
t=4  lock free -> writer runs; readers from t=3 and t=4 wait
```

- **Tip:** first check that no code path takes the read lock twice. With this kind that can deadlock.
- **Better still:** render from a private copy and hold the read lock only while copying 120 bytes.

> **Interactive animation:** `t36-q-starve`

2. Two buyers both try to upgrade their read lock

Mira and Dev each run a thread that takes the read lock, sees that F7 is free, and then wants to write. What happens if both ask for the write lock **without releasing** the read lock?

#### 1. Ask for the Write Lock While Reading **Deadlock**

Picture each thread waiting for the reader count to drop to zero while it is itself part of that count. Neither can move. A timed lock lets the program report it. POSIX also allows `EDEADLK` here.

```c
#include <errno.h>
#include <pthread.h>
#include <stdio.h>
#include <time.h>

static pthread_rwlock_t map = PTHREAD_RWLOCK_INITIALIZER;
static pthread_barrier_t both_reading, both_tried;

static void *buyer(void *stuck) {
    pthread_rwlock_rdlock(&map);
    pthread_barrier_wait(&both_reading);           // both saw F7 free
    struct timespec t;
    clock_gettime(CLOCK_REALTIME, &t);
    t.tv_sec += 1;
    int e = pthread_rwlock_timedwrlock(&map, &t);  // upgrade attempt
    *(int *)stuck = (e == ETIMEDOUT || e == EDEADLK);
    pthread_barrier_wait(&both_tried);             // nobody releases early
    pthread_rwlock_unlock(&map);
    return NULL;
}

int main(void) {
    pthread_t t[2];
    int stuck[2] = {0, 0};
    pthread_barrier_init(&both_reading, NULL, 2);
    pthread_barrier_init(&both_tried, NULL, 2);
    for (int i = 0; i < 2; i++) pthread_create(&t[i], NULL, buyer, &stuck[i]);
    for (int i = 0; i < 2; i++) pthread_join(t[i], NULL);
    printf("buyers that could not upgrade: %d\n", stuck[0] + stuck[1]);
    return 0;
}
```

```bash
gcc -pthread -o upgrade upgrade.c && ./upgrade
# buyers that could not upgrade: 2
```

- **Watch out:** with a plain `wrlock()` the program may simply hang, with no message.

#### 2. Release, Lock for Writing, Check Again **One sale**

Give up the read lock first. Between the two locks someone else may have written, so the earlier "F7 is free" is only a hint. Test it again under the write lock.

```c
#include <pthread.h>
#include <stdio.h>

static pthread_rwlock_t map = PTHREAD_RWLOCK_INITIALIZER;
static pthread_barrier_t both_read;
static char f7 = '.';

static void *buyer(void *name) {
    pthread_rwlock_rdlock(&map);
    char seen = f7;
    pthread_rwlock_unlock(&map);                  // release first
    pthread_barrier_wait(&both_read);             // force the bad interleaving
    if (seen == '.') {
        pthread_rwlock_wrlock(&map);
        if (f7 == '.') { f7 = 'X'; puts("one buyer: got F7"); }
        else puts("one buyer: F7 already sold");
        pthread_rwlock_unlock(&map);
    }
    return name;
}

int main(void) {
    pthread_t t[2];
    pthread_barrier_init(&both_read, NULL, 2);
    for (int i = 0; i < 2; i++) pthread_create(&t[i], NULL, buyer, NULL);
    for (int i = 0; i < 2; i++) pthread_join(t[i], NULL);
    return 0;
}
// one buyer: got F7
// one buyer: F7 already sold
```

- **Tip:** if almost every reader goes on to write, use a mutex from the start.

> **Interactive animation:** `t36-q-upgrade`

3. Which seqlock reads are accepted?

A seqlock protects `sold` and `free` for Screen 1. The counter is 40, with `sold = 7` and `free = 113`. One writer sells a seat. Three reads overlap it:

```text
step  writer                 readers
1                            R1 reads counter, copies, reads counter
2     counter -> 41
3     sold = 8
4                            R2 reads counter, copies, reads counter
5                            R3 reads counter (first read)
6     free = 112
7     counter -> 42
8                            R3 copies, reads counter
```

Which reads may be used?

#### 1. Only Compare the Two Counter Values **Accepts torn data**

The tempting rule is "same value before and after". R2 reads 41 both times, because nothing changed between its two looks. But it copied `sold = 8` with `free = 113`: 121 seats in a room of 120.

#### 2. Require Even and Unchanged **Correct**

Picture the odd value as a "closed for changes" sign. Accept a copy only if the first value is even **and** the second equals it.

```javascript
const reads = [
    { name: "R1", before: 40, after: 40, sold: 7, free: 113 },
    { name: "R2", before: 41, after: 41, sold: 8, free: 113 },
    { name: "R3", before: 41, after: 42, sold: 8, free: 112 },
];
for (const r of reads) {
    const ok = r.before % 2 === 0 && r.before === r.after;
    console.log(`${r.name}: ${ok ? "accept" : "retry"}, total ${r.sold + r.free}`);
}
// R1: accept, total 120
// R2: retry, total 121
// R3: retry, total 120
```

R3 happens to hold a correct copy, but it cannot know that, so it retries. R1 returns the old values, which were true when it read them.

- **Watch out:** do not act on the copy inside the loop (print it, divide by it) before the check passes.

> **Interactive animation:** `t36-q-seq`

4. Pick a tool for three pieces of data

The lantern team is designing a multi-threaded C server. Choose a tool for each item and say why:

1. A **price table** reached through pointers, read by every request, replaced once an hour.
2. A pair of **counters**, tickets sold and money taken, updated on every booking and read by a dashboard. They must match.
3. A **map of payments in progress**, where about half of all operations change it.

#### 1. Match the Tool to the Read and Write Pattern **Three different answers**

For each item ask three things: how often is it written, does a reader follow pointers, and may a reader see a slightly old value?

1. **Price table: RCU** (through liburcu) or an equivalent swap with safe reclamation. Reads are constant and cost almost nothing. An old price for a few milliseconds is fine. A seqlock is wrong, because readers follow pointers that the writer could free.
2. **Counters: seqlock.** Two plain numbers, no pointers. The dashboard never delays a booking. The bookings must still take turns among themselves, which the seqlock's writer lock does. A mutex is also fine if the dashboard reads rarely.
3. **Payments map: mutex.** With half the operations writing, readers would rarely share the lock, so a rwlock adds cost and no parallelism. If it becomes contended, split the map into several parts, each with its own mutex.

- **Tip:** write the choice and the reason next to the declaration. The next person will otherwise "upgrade" the mutex to a rwlock.

---

<a id="37-classic-sync-problems"></a>

## 37. Classic Synchronisation Problems

### Theory

- **Semaphore** `Dijkstra, 1962 or 1963` <!-- ok -->
- **Job queue** `empty 8, full 0, mutex 1` <!-- great -->
- **Philosophers eating at once** `at most 2 of 5` <!-- ok -->

A **classic synchronisation problem** is a small puzzle that stands for a shape found in real programs: a queue, a cache, a pool, several locks. Learn the puzzle, its famous wrong answers and why each one breaks, and you can spot the same bug in your own code.

Every solution is judged by three questions:

1. **Safety.** Can something bad ever happen, such as two writers at once or a ninth job in an 8-slot queue?
2. **Progress.** Can everyone end up waiting for everyone else? That is a [deadlock](#11-deadlock).
3. **Fairness.** Can one thread wait for ever while others get through? That is **starvation**.

> **Key idea**
>
> Write down the **invariant** (what must always be true) and, for every place a thread sleeps, the **condition** it waits for. A correct solution changes that condition only while holding the right lock, and wakes somebody who can use the change.

#### Semaphores, P and V

A **semaphore** is a counter that never goes below zero. It has two operations:

1. **P** (also `wait` or `down`): if the counter is 0, sleep. Otherwise take 1 from it.
2. **V** (also `signal`, `post` or `up`): add 1, and wake a sleeper if there is one.

Dijkstra invented it in 1962 or 1963 while building an operating system for the Electrologica X8 computer (later the THE system). `V` stands for the Dutch *verhogen*, "increase". For `P` he later gave the made-up word *prolaag*, from *probeer te verlagen*, "try to decrease".

Two facts matter in every problem below. A semaphore **remembers** a `V` that nobody was waiting for, while a condition variable forgets a signal. And a semaphore has **no owner**, so any thread may post it and the kernel cannot lend priority to "the holder". The basics are in [topic 10](#10-semaphores-and-condition-variables).

Condition variables in POSIX threads follow **Mesa** rules: `signal` only makes a waiter runnable. Another thread may run first, and a wait may also return for no reason. So the wait always sits in a `while` loop.

#### Too Much Milk: Why You Need a Lock

This teaching story uses only reads and writes of shared variables. Two flatmates share a fridge. Whoever finds no milk buys some. The rule: never two cartons, never none. At Lantern Cinema it is Mira and Dev and seat F7.

1. **Look, then buy.** A looks, B looks, both see no milk, both buy. This is the double booking.
2. **Leave a note after looking.** Both can look before either note is up. Still two cartons.
3. **Leave a note, then look for the other note.** Both write a note, both see a note, nobody buys.
4. **Asymmetric.** A leaves its note and **waits** while B's note is up. B buys only if A has no note. This works, but the two sides run different code, A spins (burns CPU), and on real CPUs it also needs [memory ordering](#35-memory-ordering-and-lock-free) guarantees.

The program below tries **every** interleaving. One line of each array is one atomic step.

```javascript
// Goal: try every order of the atomic steps and check "exactly one carton".
// A thread is [steps]; a step returns the index of its next step, or -1 to wait.
function search(A, B) {
  const bad = new Set(), seen = new Set();
  (function go(s, pa, pb) {
    const key = JSON.stringify([s, pa, pb]);
    if (seen.has(key)) return;                       // state already explored
    seen.add(key);
    if (pa === A.length && pb === B.length) return void (s.milk !== 1 && bad.add(s.milk));
    for (const [P, pc, me] of [[A, pa, 0], [B, pb, 1]]) {
      if (pc === P.length) continue;
      const t = { ...s }, next = P[pc](t);
      if (next >= 0) go(t, me ? pa : next, me ? next : pb);
    }
  })({ milk: 0, a: 0, b: 0 }, 0, 0);
  return bad.size ? 'fails with ' + [...bad].sort().join(' or ') + ' cartons' : 'always 1 carton';
}
const look = (end) => [(s) => (s.milk ? end : 1), (s) => (s.milk++, 2)];
const noteAfter = [(s) => (s.milk ? 5 : 1), (s) => (s.a ? 5 : 2), (s) => (s.a = 1, 3), (s) => (s.milk++, 4), (s) => (s.a = 0, 5)];
const noteFirst = (me, other) => [(s) => (s[me] = 1), (s) => (s[other] ? 4 : 2), (s) => (s.milk ? 4 : 3), (s) => (s.milk++, 4), (s) => (s[me] = 0, 5)];
const A = [(s) => (s.a = 1), (s) => (s.b ? -1 : 2), (s) => (s.milk ? 4 : 3), (s) => (s.milk++, 4), (s) => (s.a = 0, 5)];
const B = noteFirst('b', 'a');
console.log('look then buy:', search(look(2), look(2)));         // look then buy: fails with 2 cartons
console.log('note after looking:', search(noteAfter, noteAfter)); // note after looking: fails with 2 cartons
console.log('note first:', search(noteFirst('a', 'b'), B));       // note first: fails with 0 cartons
console.log('asymmetric:', search(A, B));                        // asymmetric: always 1 carton
```

With a mutex the whole answer is: lock, look, buy if needed, unlock. That is the lesson of the story.

#### The Bounded Buffer in Depth

> **Analogy** 🍽️
>
> **Picture it — the hatch between kitchen and dining room**
>
> The hatch has room for eight plates. The cook waits when it is full, the waiter waits when it is empty. Keep two tallies in your head, free places and plates, and remember that only one hand reaches in at a time.

**Statement.** Producers add items, consumers remove them, and the buffer holds at most N. No adding to a full buffer, no removing from an empty one, and one thread changes the buffer at a time. Here `boxoffice` produces ticket jobs, `ticketd` consumes them, and N is 8.

The semaphore answer uses three counters. `empty` starts at 8 (free slots), `full` at 0 (jobs waiting), `mutex` at 1.

1. **Producer:** `P(empty)`, `P(mutex)`, add the job, `V(mutex)`, `V(full)`.
2. **Consumer:** `P(full)`, `P(mutex)`, take the job, `V(mutex)`, `V(empty)`.
3. **The famous mistake:** `P(mutex)` before `P(empty)`. On a full queue the producer sleeps on `empty` while holding `mutex`. The consumer passes `P(full)` and sleeps on `mutex`. Neither can wake the other.

> **Diagram:** `t37-swap` — Order of the Two Waits Decides Everything. Lock then wait for a slot deadlocks; reserve a slot then lock works.

```javascript
// Goal: run producer and consumer step by step; a slow consumer makes the queue fill up.
// Each thread is a generator that yields ['P' | 'V', semaphore]; ['work'] is rendering.
function run(threads) {
  const live = threads.map(([name, g]) => ({ name, g, at: g.next() }));
  for (let moved = true; moved; ) {
    moved = false;
    for (const t of live) {                                   // round robin: deterministic
      if (t.at.done) continue;
      const [op, s] = t.at.value;
      if (op === 'P' && s.v === 0) continue;                  // blocked
      if (op !== 'work') s.v += op === 'P' ? -1 : 1;
      t.at = t.g.next();
      moved = true;
    }
  }
  return live.filter((t) => !t.at.done).map((t) => `${t.name} waits on ${t.at.value[1].name}`);
}
for (const lockFirst of [false, true]) {
  const empty = { name: 'empty', v: 8 }, full = { name: 'full', v: 0 }, mutex = { name: 'mutex', v: 1 };
  let done = 0;
  function* boxoffice() {
    for (let i = 0; i < 20; i++) {
      for (const s of lockFirst ? [mutex, empty] : [empty, mutex]) yield ['P', s];
      yield ['V', mutex]; yield ['V', full];
    }
  }
  function* ticketd() {
    for (let i = 0; i < 20; i++, done++) {
      yield ['P', full]; yield ['P', mutex]; yield ['V', mutex]; yield ['V', empty];
      for (let k = 0; k < 8; k++) yield ['work'];             // rendering takes longer than booking
    }
  }
  const stuck = run([['boxoffice', boxoffice()], ['ticketd', ticketd()]]);
  console.log(lockFirst ? 'lock first:' : 'reserve first:', stuck.join('; ') || `${done} jobs done`);
}
// reserve first: 20 jobs done
// lock first: boxoffice waits on empty; ticketd waits on mutex
```

With a mutex and condition variables you keep a `count` and sleep while it is 0 or 8. Two more mistakes are famous here:

1. **`if` instead of `while`.** Consumer C1 sleeps on an empty queue. A job arrives and C1 is signalled. C2 gets the mutex first and takes the job. C1 wakes, does not check again, and reads an empty queue.
2. **One condition variable with `signal`.** Producers and consumers sleep in the same place. A `signal` meant for a producer can wake another consumer, which goes back to sleep. The signal is used up, and everyone sleeps.

Use **two** condition variables, `notFull` and `notEmpty`. Then `signal` always reaches the right kind of waiter. `broadcast` also works with one, but wakes every sleeper so that all but one can sleep again.

> **Diagram:** `t37-onecv` — One Condition Variable, Capacity 1. The signal goes to the wrong kind of sleeper.

> **Interactive animation:** `t37-buffer-run`

```c
// Bounded buffer: 2 producers, 2 consumers, one mutex, two condition variables.
#include <pthread.h>
#include <stdio.h>
#define N 8
#define ITEMS 10000            // per thread

static int slot[N], head, count;
static long long sum;
static pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;
static pthread_cond_t not_full = PTHREAD_COND_INITIALIZER, not_empty = PTHREAD_COND_INITIALIZER;

static void *producer(void *arg) {
    for (int i = 1; i <= ITEMS; i++) {
        pthread_mutex_lock(&m);
        while (count == N) pthread_cond_wait(&not_full, &m);      // while, never if
        slot[(head + count++) % N] = i;
        pthread_cond_signal(&not_empty);                          // only consumers sleep there
        pthread_mutex_unlock(&m);
    }
    return arg;
}
static void *consumer(void *arg) {
    for (int i = 0; i < ITEMS; i++) {
        pthread_mutex_lock(&m);
        while (count == 0) pthread_cond_wait(&not_empty, &m);
        sum += slot[head]; head = (head + 1) % N; count--;
        pthread_cond_signal(&not_full);
        pthread_mutex_unlock(&m);
    }
    return arg;
}
int main(void) {
    pthread_t t[4];
    for (int i = 0; i < 4; i++) pthread_create(&t[i], NULL, i < 2 ? producer : consumer, NULL);
    for (int i = 0; i < 4; i++) pthread_join(t[i], NULL);
    printf("sum %lld, left %d\n", sum, count);   // sum 100010000, left 0
    return 0;
}
```

> **Warning**
>
> Correct code can still meet a library bug. glibc bug 25847 could lose a `pthread_cond_signal`; upstream fixed it in glibc 2.41, and Ubuntu 24.04's 2.39 carries its own workaround patch. If a textbook-correct queue hangs, check the library version too.

#### Readers and Writers

**Statement.** Any number of readers may use the data together, or one writer alone. Here many requests read the seat map `screen1.map` and a booking changes it. Courtois, Heymans and Parnas published the problem in 1971.

1. **First problem (readers preferred).** No reader waits while others are reading. A counter `rc`, a `mutex` for it, and a semaphore `room`. The **first** reader does `P(room)`, the **last** does `V(room)`; a writer just does `P(room)`, writes, `V(room)`. Writers can starve.
2. **Second problem (writers preferred).** Once a writer waits, no new reader starts. The first waiting writer takes a gate semaphore that readers must pass through, and the last writer releases it. Now readers can starve.
3. **Fair version (turnstile).** Everybody passes through one extra semaphore. A writer **holds** it while it waits for the room, so later readers line up behind. Nobody starves only if the semaphore wakes sleepers in arrival order, and POSIX and Linux semaphores do not promise that.

Two wrong versions are common: a reader releases `room` while other readers are still inside, or it tests `rc` without the mutex.

> **Diagram:** `t37-rw` — Same Five Arrivals, Three Policies. Who goes next is the whole difference.

```javascript
// Goal: replay the same arrivals under three admission rules. Time is in made-up ms.
const jobs = [['R1', 0, 3], ['W1', 1, 2], ['R2', 2, 3], ['W2', 3, 2], ['R3', 4, 3]];
function replay(policy) {
  const queue = [], inside = [], log = [];
  for (let t = 0; log.length < jobs.length; t++) {
    for (let i = inside.length - 1; i >= 0; i--) if (inside[i].end === t) inside.splice(i, 1);
    for (const [name, at, ms] of jobs) if (at === t) queue.push({ name, ms, w: name[0] === 'W' });
    for (;;) {
      const writing = inside.some((j) => j.w);
      const ok = (j) => (j.w ? inside.length === 0 : !writing);
      let next;
      if (policy === 'fair') next = queue[0] && ok(queue[0]) ? queue[0] : undefined;   // arrival order
      else {
        const w = queue.find((j) => j.w);
        if (policy === 'writers' && w) next = ok(w) ? w : undefined;                   // hold readers back
        else next = queue.find((j) => !j.w && ok(j)) ?? (w && ok(w) ? w : undefined);
      }
      if (!next) break;
      queue.splice(queue.indexOf(next), 1);
      inside.push({ ...next, end: t + next.ms });
      log.push(`${next.name}@${t}`);
    }
  }
  return log.join(' ');
}
for (const p of ['readers', 'writers', 'fair']) console.log(p.padEnd(8), replay(p));
// readers  R1@0 R2@2 R3@4 W1@7 W2@9
// writers  R1@0 W1@3 W2@5 R2@7 R3@7
// fair     R1@0 W1@3 R2@5 W2@8 R3@10
```

With a mutex and condition variables the state is `activeReaders`, `activeWriter` and `waitingWriters`. A reader waits `while (activeWriter)`; the writer-preferred form adds `|| waitingWriters > 0`. A fair form hands out ticket numbers and broadcasts. On Linux, the glibc reader-writer lock prefers readers by default; see [topic 36](#36-rwlocks-seqlocks-rcu).

#### Dining Philosophers

**Statement.** Five philosophers sit at a round table with one fork between each pair. Each thinks, then needs **both** neighbouring forks to eat. Nobody may starve, and nobody knows when the others get hungry. Dijkstra set it in 1965; Hoare named it.

1. **Left, then right (wrong).** All five take the left fork. All five wait for the right one. Circular wait.
2. **Put the fork back and retry (wrong).** If all act in step they pick up and put down for ever: a **livelock**.
3. **One lock around the whole meal.** Correct, but only one eats although two could.
4. **Resource hierarchy.** Number the forks and always take the lower one first. The last philosopher reverses, so the circle cannot close.
5. **N−1 seats.** A semaphore of 4 lets only four sit down. With four people and five forks, somebody gets both.
6. **Waiter (arbitrator).** Ask a single waiter before picking up forks. Simple, with less parallelism.
7. **Both or neither.** Keep a state per philosopher (thinking, hungry, eating) and start eating only if neither neighbour eats. No deadlock, but two neighbours taking turns can starve the one between them.
8. **Chandy–Misra (1984), in brief.** Forks are *clean* or *dirty*. A holder must give up a dirty fork when asked (and cleans it), keeps a clean one until it has eaten, and eating makes forks dirty. At the start all forks are dirty and held by the lower-numbered neighbour, so no ring exists. It needs only messages between neighbours, and it avoids deadlock and starvation.

> **Diagram:** `t37-phil` — Five Left Forks Held, Five Right Forks Awaited. The wait-for arrows close into a ring.

```javascript
// Goal: five philosophers, three meals each, stepped round robin, under three rules.
function dine(rule) {
  const fork = [1, 1, 1, 1, 1], seats = [4];
  let meals = 0;
  function* philosopher(i) {
    let a = i, b = (i + 1) % 5;
    if (rule === 'lower fork first' && a > b) [a, b] = [b, a];
    for (let k = 0; k < 3; k++) {
      if (rule === 'four seats') yield [seats, 0, -1];   // [semaphores, index, +1 or -1]
      yield [fork, a, -1]; yield [fork, b, -1];
      meals++;
      yield [fork, a, 1]; yield [fork, b, 1];
      if (rule === 'four seats') yield [seats, 0, 1];
    }
  }
  const all = [0, 1, 2, 3, 4].map((i) => ({ g: philosopher(i) }));
  for (const p of all) p.at = p.g.next();
  for (let moved = true; moved; ) {
    moved = false;
    for (const p of all) {
      if (p.at.done) continue;
      const [sem, i, d] = p.at.value;
      if (sem[i] + d < 0) continue;                      // would block
      sem[i] += d;
      p.at = p.g.next();
      moved = true;
    }
  }
  const stuck = all.filter((p) => !p.at.done).length;
  return stuck ? `deadlock, ${stuck} waiting, ${meals} meals` : `${meals} meals`;
}
for (const rule of ['left then right', 'lower fork first', 'four seats']) console.log(`${rule}: ${dine(rule)}`);
// left then right: deadlock, 5 waiting, 0 meals
// lower fork first: 15 meals
// four seats: 15 meals
```

#### The Sleeping Barber

**Statement.** One barber, one barber's chair and a few waiting chairs. The barber sleeps when nobody is there. An arriving customer wakes him, waits if a chair is free, and otherwise leaves. Dijkstra posed it in 1965. It is a server with a **bounded waiting room**.

The unsynchronised version has a **lost wake-up**: a customer sees the barber busy and walks to the waiting room, the barber finishes, finds the room empty and sleeps, then the customer sits down. Two customers can also both take the last chair.

> **Diagram:** `t37-barber` — The Lost Wake-Up in the Barber's Shop. Check and sleep must be one step.

```text
mutex = 1, customers = 0, barber = 0        customerDone = 0, barberDone = 0
waiting = 0

customer:  P(mutex); if waiting == CHAIRS: V(mutex), leave
           waiting++; V(customers); V(mutex); P(barber)
           (haircut); V(customerDone); P(barberDone)

barber:    loop: P(customers); P(mutex); waiting--; V(barber); V(mutex)
           (cut hair); P(customerDone); V(barberDone)
```

The `customers` semaphore remembers an arrival, so the wake-up cannot be lost. The last two semaphores make both sides wait until the haircut is finished. The plain version is deadlock-free but not first-come, first-served; that needs a queue with one semaphore per customer. With condition variables, the barber waits `while (waiting == 0)` and each customer waits on counters for "called" and "finished".

#### Cigarette Smokers, in Brief

**Statement** (Patil, 1971). Three smokers each own an endless supply of one thing: tobacco, paper or matches. An agent puts two of the three on the table. The smoker who owns the third must take both. The agent's code may not change.

The tempting code lets each smoker `P` its two missing items one at a time. The agent puts tobacco and paper; the matches owner takes the tobacco, the tobacco owner takes the paper, and both wait for something that never comes. The fix (from Parnas, 1975, as Downey presents it) adds three helper threads called **pushers**. Each watches one item, notes what is on the table under a mutex, and wakes exactly the smoker who can finish. The lesson: **do not grab half of what you need**; decide in one place, then wake one thread.

#### When to Use It & How to Approach Problems with It

Match the shape of your code to a puzzle:

1. **A queue between a fast side and a slow side** (job queue, pipe, log writer, the libuv pool's work queue): bounded buffer. Ask what happens when it is full.
2. **A cache or lookup table read often, changed rarely** (seat map, configuration): readers and writers. Ask who starves. Lazy "if missing, load it" is too much milk.
3. **A pool of K identical things** (database connections, worker slots): a counting semaphore of K. Ask whether every path, errors included, returns the slot.
4. **A request that needs two or more locks** (moving a booking between screens): dining philosophers. Fix the order.
5. **A server with a limited waiting line** (accept queue, admission control): sleeping barber. Ask what happens to the one who does not fit. For a socket, `listen`'s backlog bounds the connections waiting to be accepted.
6. **Act only when a combination is present**: cigarette smokers. Test the whole combination under one lock.

Then follow this recipe:

1. Write the invariant in one sentence.
2. List who waits, and for what.
3. Start with one mutex and one condition variable per kind of waiter.
4. Put every wait in `while`.
5. Decide the full-queue answer and the starvation rule on purpose.
6. Test with a step-driven simulation that can force the bad order, because a real run may pass thousands of times.

> **Tip**
>
> When in doubt use `broadcast`. It is only slower. `signal` is safe when every sleeper on that condition variable waits for the same thing and one change lets one of them proceed.

- **Strength — Semaphores.** Short, count resources naturally, and remember early posts. `sem_post` is safe to call from a signal handler.
- **Weakness — Semaphores.** No owner, so no priority inheritance or error checking, and the order of `P` calls is easy to get wrong.
- **Strength — Mutex and condition variables.** Any condition can be written as plain code and re-checked.
- **Weakness — Mutex and condition variables.** A missing `while`, a wrong `signal` or a change made without the lock hangs the program.
- **Best Practice — Bound every queue.** An unlimited one turns overload into unlimited memory use, which anyone who can send requests can trigger.
- **Anti-Pattern — Home-made flag protocols.** Use the library's lock or semaphore, not notes on the fridge.

> **Interview**
>
> Expect "swap the two `P` calls, what happens?", "why `while`?", and "give two deadlock-free philosopher solutions; can either starve?". Deadlock-free does not mean starvation-free.

### Questions

1. The ticket queue freezes on the busiest night

On Friday at 18:00 `boxoffice` stops answering and `ticketd` stops printing. Both use 0% CPU. The queue code guards an 8-slot buffer with semaphores `empty`, `full` and `mutex`. Thread stacks show one thread asleep in `sem_wait(&empty)` and the other in `sem_wait(&mutex)`. Find the bug and fix it.

#### 1. Lock First **Deadlocks when full**

Picture who holds what. A thread asleep in `sem_wait(&empty)` with the queue full must be a producer. The only other sleeper wants `mutex`, so the producer is holding it. A normal evening never fills 8 slots, which is why the bug waited for the rush.

```c
// Lock-first producer against a consumer, with time limits so the hang can be seen.
#include <errno.h>
#include <pthread.h>
#include <semaphore.h>
#include <stdio.h>
#include <time.h>

static sem_t empty, full, mutex, producer_asleep;

static int wait_1s(sem_t *s) {
    struct timespec t;
    clock_gettime(CLOCK_REALTIME, &t);
    t.tv_sec += 1;
    return sem_timedwait(s, &t) == 0 ? 0 : errno;
}
static void *producer(void *arg) {
    sem_wait(&mutex);                 // wrong: lock first
    sem_post(&producer_asleep);
    int r = wait_1s(&empty);          // queue full: sleeps while holding mutex
    sem_post(&mutex);                 // only reached because of the time limit
    printf("producer: %s\n", r == ETIMEDOUT ? "no free slot in 1 s" : "got a slot");
    return arg;
}
int main(void) {
    sem_init(&empty, 0, 0);           // all 8 slots are taken
    sem_init(&full, 0, 8);
    sem_init(&mutex, 0, 1);
    sem_init(&producer_asleep, 0, 0);
    pthread_t p;
    pthread_create(&p, NULL, producer, NULL);
    sem_wait(&producer_asleep);
    sem_wait(&full);                  // consumer: there is a job
    printf("consumer: mutex %s\n", sem_trywait(&mutex) ? "is held" : "is free");
    pthread_join(p, NULL);
    return 0;
}
// consumer: mutex is held
// producer: no free slot in 1 s
```

- **Tip:** on a live process use `gdb -p PID -batch -ex 'thread apply all bt'`. A semaphore records no owner, so you must reason out who took it.

#### 2. Reserve First, Then Lock **Correct**

Wait for the resource you may sleep on **before** taking the lock. Inside the lock there is nothing left to wait for.

```text
producer:  P(empty)  P(mutex)  add job     V(mutex)  V(full)
consumer:  P(full)   P(mutex)  take job    V(mutex)  V(empty)
```

The order of the two `V` calls does not matter for correctness, because `V` never sleeps.

- **Watch out:** `boxoffice` is an event loop. A producer that blocks on a full queue freezes every request, so there it must refuse or defer the job, not sleep.

> **Interactive animation:** `t37-q-swap`

2. One condition variable, one slot, two consumers

A buffer holds **1** job. Consumers C1 and C2 start first and sleep. Producer P then makes 3 jobs. All three share **one** condition variable and a Mesa-style `wait` in a `while` loop. Sleepers wake in the order they arrived. What happens, and what fixes it?

#### 1. One Variable, `signal` **Hangs**

Track the line of sleepers, not the code. Every `signal` wakes the first in line, whatever it is waiting for.

```javascript
// Goal: replay the schedule. One turn = run until this thread must sleep or has moved one job.
function replay(mode) {
  const cvs = { notFull: [], notEmpty: [] };
  const key = (role) => (mode === 'two CVs' ? (role === 'P' ? 'notFull' : 'notEmpty') : 'notFull');
  const ready = ['C1', 'C2', 'P'];
  let count = 0, made = 0, taken = 0;
  while (ready.length) {
    const t = ready.shift(), role = t[0];
    if (role === 'P' && made === 3) continue;
    if (role === 'P' ? count === 1 : count === 0) { cvs[key(role)].push(t); continue; }   // wait()
    if (role === 'P') { count++; made++; } else { count--; taken++; }
    const other = cvs[key(role === 'P' ? 'C' : 'P')];
    ready.push(...other.splice(0, mode === 'broadcast' ? other.length : 1));
    ready.unshift(t);                        // the signaller keeps running (Mesa)
  }
  const asleep = [...cvs.notFull, ...cvs.notEmpty].sort();
  return `taken ${taken} of 3, asleep: ${asleep.join(' ')}`;
}
console.log(replay('signal'));      // taken 1 of 3, asleep: C1 C2 P
console.log(replay('broadcast'));   // taken 3 of 3, asleep: C1 C2
console.log(replay('two CVs'));     // taken 3 of 3, asleep: C1 C2
```

The failing step: C1 takes job 1 and signals. The first sleeper is C2, a consumer. C2 finds nothing and sleeps. P is still asleep, although a slot is free.

#### 2. `broadcast` **Correct, extra wake-ups**

Wake everyone; each re-checks its own condition. In the output above, all 3 jobs get through and only the two idle consumers remain asleep, which is normal. With hundreds of waiters this is a **thundering herd**: many wake, one proceeds.

#### 3. Two Condition Variables **Correct, targeted**

Producers sleep on `notFull`, consumers on `notEmpty`, so a `signal` cannot reach the wrong kind. This is the form in the C program in Theory.

- **Watch out:** the second condition variable does not replace `while`. Spurious and stolen wake-ups still happen.

> **Interactive animation:** `t37-q-onecv`

3. The booking that never gets the seat map

Suppose `boxoffice` served seat maps from worker threads under a reader-writer lock. In the premiere rush a read starts every 1,111 µs (900 per second) and holds the lock 2,000 µs. A booking (the writer) arrives at 5,000 µs. When can it write?

#### 1. Readers Preferred **Writer starves**

Picture the read intervals on a line. Each lasts longer than the gap to the next, so they overlap and the count of readers never returns to 0.

The writer waits as long as the rush lasts: the whole first minute, some 54,000 reads.

#### 2. Block New Readers **Waits 1,444 µs**

With writer preference or a turnstile, no reader that arrives after 5,000 µs may start. Only the readers already inside must finish.

```javascript
// Goal: when does a writer arriving at 5000 µs get the lock? Integer microseconds.
const GAP = 1111, HOLD = 2000, WRITER = 5000, RUSH_END = 60_000_000;
function writerStarts(blockNewReaders) {
  let lastEnd = 0;                               // when the readers admitted so far are all gone
  for (let start = 0; start < RUSH_END; start += GAP) {
    if (start >= WRITER && (blockNewReaders || start >= lastEnd)) break;   // reader held back, or a gap
    lastEnd = start + HOLD;
  }
  return Math.max(WRITER, lastEnd);
}
for (const block of [false, true]) {
  const at = writerStarts(block);
  console.log(block ? 'turnstile' : 'readers preferred', 'waits', at - WRITER, 'us');
}
// readers preferred waits 59996555 us
// turnstile waits 1444 us
// Cost: the loop walks every reader, O(number of reads).
```

The readers inside at 5,000 µs started at 3,333 and 4,444. The later one leaves at 6,444, so the wait is 1,444 µs.

- **Watch out:** readers now queue behind the writer. If the booking held the lock for its 5 ms of CPU and 2 ms `fsync`, about 6 reads would pile up. Keep slow work outside the lock, or publish a fresh copy as in [topic 36](#36-rwlocks-seqlocks-rcu).

> **Interactive animation:** `t37-q-readers`

4. Three screens, three seat locks, three moves

Staff move bookings between screens. Each screen has its own `seatLock`. At the same moment job A moves a seat from screen 1 to 2, job B from 2 to 3, and job C from 3 to 1. Each locks the source, then the target. Which rule keeps them moving?

#### 1. Source, Then Target **Can deadlock**

This is three philosophers and three forks. A holds 1 and wants 2, B holds 2 and wants 3, C holds 3 and wants 1.

#### 2. Lower Screen First **Correct, no extra lock**

Sort the two locks by screen number. C now asks for 1 before 3, so it waits without holding anything, and the circle cannot close. Handle "same screen" separately, or the job locks one mutex twice.

#### 3. Admit at Most Two **Correct, limits parallelism**

A semaphore of 2 (N−1 for 3 locks) keeps one job outside. Every job must use it, and it works only because the jobs form a single ring of N locks with two each.

```javascript
// Goal: three moves A, B, C over screen locks 1..3, stepped round robin.
function move(rule) {
  const free = { 1: 1, 2: 1, 3: 1, gate: 2 };
  const done = [];
  function* job(name, from, to) {
    const [a, b] = rule === 'lower first' ? [from, to].sort() : [from, to];
    if (rule === 'admit two') yield ['gate', -1];
    yield [a, -1]; yield [b, -1];
    done.push(name);
    yield [b, 1]; yield [a, 1];
    if (rule === 'admit two') yield ['gate', 1];
  }
  const jobs = [job('A', 1, 2), job('B', 2, 3), job('C', 3, 1)].map((g) => ({ g, at: g.next() }));
  for (let moved = true; moved; ) {
    moved = false;
    for (const j of jobs) {
      if (j.at.done) continue;
      const [lock, d] = j.at.value;
      if (free[lock] + d < 0) continue;       // would block
      free[lock] += d;
      j.at = j.g.next();
      moved = true;
    }
  }
  return done.length === 3 ? `done ${done.join(' ')}` : `deadlock after ${done.length} moves`;
}
for (const rule of ['source first', 'lower first', 'admit two']) console.log(`${rule}: ${move(rule)}`);
// source first: deadlock after 0 moves
// lower first: done B A C
// admit two: done B A C
```

- **Tip:** prefer lock ordering. It costs nothing at run time and works for any number of locks.

> **Interactive animation:** `t37-q-seats`

---

<a id="38-deadlock-avoidance-and-detection"></a>

## 38. Deadlock Avoidance, Detection and Recovery

### Theory

- **Cycle, many instances** `maybe deadlock` <!-- ok -->
- **Banker's safety test** `O(m·n²)` <!-- ok -->
- **Hung-task detector** `D state only` <!-- bad -->

A **deadlock** is a group of threads or processes where each one waits for something that only another member of the group can give back. Nobody moves, and waiting longer changes nothing. [Topic 11](#11-deadlock) introduced the four **Coffman conditions**: mutual exclusion, hold and wait, no preemption and circular wait.

A system can respond in four ways:

1. **Prevent.** Write the rules so that one condition can never hold.
2. **Avoid.** Check every request at run time and refuse the risky ones.
3. **Detect and recover.** Let it happen, find it, then break it.
4. **Ignore.** Accept the rare hang and restart. Linux and Windows mostly do this for your own locks.

> **Key idea**
>
> A deadlock is stable. Once every member of a cycle waits on another member, only something from outside the cycle can end it: a spare resource, a timeout, a kill or a detector.

> **Analogy** 🚦
>
> **Picture it — a junction locked solid**
>
> Four cars each block the next one. Prevention is a rule painted on the road. Avoidance is a warden who lets a car in only if every car can still get out. Detection is a camera that spots the lock and sends a tow truck.
>
> In your head, track two things: who **holds** what, and who **waits** for what. A deadlock is a loop in those arrows that nothing outside can open.

#### Cycles and Resources with Several Instances

A **resource-allocation graph** draws processes and resources. An arrow from a resource to a process means "held by". An arrow from a process to a resource means "wants". A resource may have several identical units, called **instances**.

1. **No cycle** means no deadlock.
2. **A cycle, one instance of each resource** means deadlock.
3. **A cycle, several instances** means deadlock is possible, not certain. A process outside the cycle may return a unit and let a waiter go on.

So a cycle is necessary but not enough. Say lantern-01 has 2 ticket printers and 2 card terminals. `boxoffice` holds a printer and wants a terminal. `nightly` holds a terminal and wants a printer. The other printer and terminal are held by `ticketd` and Asha's shell, which are not waiting. When either finishes, the loop opens.

> **Diagram:** `t38-rag-cycle` — The Same Cycle, Two Different Outcomes. With one unit of each resource the loop is final; with a second, busy holder it can open.

#### Prevention, One Condition at a Time

Prevention removes a condition by design. It costs nothing at run time to check, but it limits how you may write code.

1. **Mutual exclusion.** Share instead of locking: read locks, atomic operations, lock-free structures, or one owner that takes requests from a queue. Some things cannot be shared.
2. **Hold and wait.** Take everything in one step, under one global "gate" lock, or hold nothing while you ask. You must know the needs in advance, and resources sit idle.
3. **No preemption.** Use **trylock**, which returns at once instead of waiting. If it fails, release what you hold, wait a moment and retry. The work must be safe to undo.
4. **Circular wait.** Give all locks one order and always take them in that order. This is the usual choice. It is only a convention: nothing in the language enforces it.

For two seats, order by a stable key such as the seat id, and handle the case where both are the same seat.

> **Diagram:** `t38-prevention` — Break Any One Condition and No Deadlock Can Form. Four conditions, four techniques, four prices.

The Linux kernel also has locks whose order is chosen by user space, so no fixed order exists. Its **wound-wait** mutexes (`ww_mutex`) give each attempt a ticket number. When two collide, the age of the ticket decides who backs off. The loser gets `-EDEADLK`, drops everything and retries with the **same** ticket, so it becomes the oldest in time and cannot lose for ever.

```javascript
// Goal: the same two async paths, with opposite and then equal lock order.
// An async lock: whoever cannot have it waits in a queue.
class Lock {
  held = null; queue = [];
  take(who) {
    if (!this.held) { this.held = who; return Promise.resolve(); }
    return new Promise((go) => this.queue.push([who, go]));
  }
  drop() {
    const next = this.queue.shift();
    this.held = next ? next[0] : null;
    next?.[1]();
  }
}
const pause = () => new Promise((r) => setTimeout(r, 10));
async function run(label, refundOrder) {
  const seat = new Lock(), payment = new Lock();
  const locks = { seat, payment };
  let done = 0;
  const path = async (who, [a, b]) => {
    await locks[a].take(who); await pause();
    await locks[b].take(who); locks[b].drop(); locks[a].drop();
    done += 1;
  };
  path("booking", ["seat", "payment"]);
  path("refund", refundOrder);
  await new Promise((r) => setTimeout(r, 60));
  console.log(`${label}: ${done} of 2 finished`);
}
(async () => {
  await run("opposite order", ["payment", "seat"]);  // opposite order: 0 of 2 finished
  await run("same order", ["seat", "payment"]);      // same order: 2 of 2 finished
})();
```

This hang uses no threads at all: two promises wait for each other, and no error is printed.

> **Tip**
>
> Write the order next to the lock declarations, such as `// order: seatLock, then paymentLock`. A reviewer can only check a rule that is written down.

#### Avoidance: Safe States and the Banker's Algorithm

Avoidance allows all four conditions but never steps into trouble. Dijkstra's **Banker's algorithm** needs one promise up front: each process declares the **maximum** it will ever ask for.

1. A state is **safe** if some order exists in which every process can get the rest of its maximum, finish, and return everything.
2. A state is **unsafe** if no such order exists. That is **not** yet a deadlock. It means the system can no longer promise to avoid one, because processes may now ask for their full maximum.
3. Granting only requests that lead to a safe state keeps the system out of deadlock.

> **Diagram:** `t38-safe-states` — Avoidance Stays Inside the Safe Region. Deadlock is a part of unsafe, and unsafe is not the same as stuck.

The algorithm keeps four tables. `Available` counts free units of each type. `Max` is what each process declared. `Allocation` is what it holds now. `Need` is `Max` minus `Allocation`.

The **safety algorithm**:

1. Set `Work` to `Available`. Mark every process unfinished.
2. Find an unfinished process whose `Need` is at most `Work` in **every** type.
3. Pretend it finishes: add its `Allocation` to `Work` and mark it finished.
4. Repeat until no process qualifies. The state is safe only if all are finished.

The **request algorithm**, when process `Pi` asks for `Request`:

1. If `Request` exceeds `Need`, it is an error: the process broke its promise.
2. If `Request` exceeds `Available`, the process waits.
3. Otherwise pretend to grant it, then run the safety algorithm.
4. Safe: keep the grant. Unsafe: undo it and make the process wait.

The course's worked example has 10 units of A, 6 of B and 8 of C. Allocations and maxima are:

1. `P0` holds `1 1 0`, maximum `7 4 3`, needs `6 3 3`.
2. `P1` holds `2 0 1`, maximum `3 2 2`, needs `1 2 1`.
3. `P2` holds `3 1 2`, maximum `8 2 4`, needs `5 1 2`.
4. `P3` holds `1 2 1`, maximum `2 3 2`, needs `1 1 1`.
5. `P4` holds `1 0 2`, maximum `4 3 5`, needs `3 3 3`.

That leaves `2 2 2` available. The order `P1, P3, P4, P0, P2` works, so the state is safe. 10 of the 120 possible orders work.

> **Diagram:** `t38-banker-work` — Each Finisher Makes the Free Pool Larger. `2 2 2` grows to `10 6 8` along the order P1, P3, P4, P0, P2.

> **Interactive animation:** `t38-banker-safety`

```javascript
// Banker's algorithm on the worked example. Columns are resource types A, B, C.
const alloc = [[1, 1, 0], [2, 0, 1], [3, 1, 2], [1, 2, 1], [1, 0, 2]];
const max = [[7, 4, 3], [3, 2, 2], [8, 2, 4], [2, 3, 2], [4, 3, 5]];
const free = [2, 2, 2];
const fits = (a, b) => a.every((v, j) => v <= b[j]);
const add = (a, b) => a.map((v, j) => v + b[j]);
const sub = (a, b) => a.map((v, j) => v - b[j]);

// Safety algorithm: can everyone still finish, one after another?
function safeOrder(available, allocation) {
  const need = max.map((m, i) => sub(m, allocation[i]));
  let work = [...available];
  const order = [];
  for (let found = true; found; ) {
    found = false;
    for (let i = 0; i < need.length; i++) {
      if (order.includes(`P${i}`) || !fits(need[i], work)) continue;
      work = add(work, allocation[i]); // i finishes and returns all it holds
      order.push(`P${i}`);
      found = true;
    }
  }
  return order.length === need.length ? order.join(" ") : null;
}

// Request algorithm: pretend to grant, then test for safety.
function request(i, req) {
  if (!fits(req, sub(max[i], alloc[i]))) return "error: above declared maximum";
  if (!fits(req, free)) return "wait: not enough free";
  const trial = alloc.map((row, k) => (k === i ? add(row, req) : row));
  const order = safeOrder(sub(free, req), trial);
  return order ? `grant, safe order ${order}` : "wait: state would be unsafe";
}

console.log("start:", safeOrder(free, alloc));        // start: P1 P3 P4 P0 P2
console.log("P1 111:", request(1, [1, 1, 1]));        // P1 111: grant, safe order P1 P3 P4 P0 P2
console.log("P4 220:", request(4, [2, 2, 0]));        // P4 220: wait: state would be unsafe
console.log("P3 200:", request(3, [2, 0, 0]));        // P3 200: error: above declared maximum
console.log("P2 400:", request(2, [4, 0, 0]));        // P2 400: wait: not enough free
// Cost of one safety test: O(m * n * n) for n processes and m resource types.
```

The price is high and the promise is hard to keep. One safety test takes up to `O(m·n²)` steps for `n` processes and `m` resource types, and it runs at every request. General-purpose kernels do not use it, for these reasons:

1. Programs rarely know their maximum claims in advance.
2. Processes come and go, so the table never has a fixed size.
3. Resources can disappear, for example when a device is unplugged.
4. "Finishes in finite time" may mean hours, while everyone else waits.

It still fits small closed systems with declared needs.

> **Interview**
>
> "Is an unsafe state a deadlock?" No. Processes may never ask for their maximum, or may release early. Unsafe only means the guarantee is gone.

#### Detection and Recovery

Detection lets requests through and looks for trouble afterwards.

With one instance of each resource, remove the resource nodes. What is left is a **wait-for graph**: an arrow `P → Q` means `P` waits for something `Q` holds. A cycle means deadlock, and a depth-first search finds it in `O(V+E)` time (processes plus arrows).

> **Diagram:** `t38-waitfor` — Drop the Resources and Follow Who Waits for Whom. A resource graph shrinks to a wait-for graph with the same loop.

With several instances, a cycle proves nothing. Use the **detection algorithm**: the safety algorithm with each process's current `Request` in place of `Need`. A process that holds nothing counts as finished. Whoever is left unfinished is deadlocked.

```javascript
const alloc = [[0, 1, 0], [2, 0, 0], [3, 0, 3], [2, 1, 1], [0, 0, 2]];
const fits = (a, b) => a.every((v, j) => v <= b[j]);

// Like the safety test, but with what each process asks for NOW, not its maximum.
function deadlocked(request, available) {
  const work = [...available];
  const finished = alloc.map((row) => row.every((v) => v === 0));
  for (let again = true; again; ) {
    again = false;
    request.forEach((req, i) => {
      if (finished[i] || !fits(req, work)) return;
      alloc[i].forEach((v, j) => (work[j] += v)); // assume it finishes and releases
      finished[i] = again = true;
    });
  }
  return finished.flatMap((f, i) => (f ? [] : [`P${i}`]));
}

const asks = [[0, 0, 0], [2, 0, 2], [0, 0, 0], [1, 0, 0], [0, 0, 2]];
console.log(deadlocked(asks, [0, 0, 0]).join(" ") || "no deadlock"); // no deadlock
asks[2] = [0, 0, 1]; // P2 now also asks for one unit of C
console.log(deadlocked(asks, [0, 0, 0]).join(" ")); // P1 P2 P3 P4
```

One extra unit requested by `P2` leaves four processes stuck.

**How often to run it** is a trade between cost and delay:

1. **At every blocked request:** finds it at once, and pays on every wait.
2. **After a wait has lasted some time:** most waits end by themselves, so the check is rare.
3. **On a fixed timer:** cheap, but the victims sit stuck until the next run.

**Recovery** means breaking the loop. You can kill all members, kill one at a time and test again, or take a resource back. Choose the **victim** by priority, age, work already done, resources held and the cost of undoing it. Do not pick the same one every time, or it **starves**. A plain thread cannot be safely killed while it holds a lock, because the data may be half-changed.

Databases can, because a **transaction** (a group of changes that happens completely or not at all) can be rolled back:

1. **PostgreSQL** waits `deadlock_timeout`, 1 s by default, before checking. It aborts one transaction with SQLSTATE `40P01`, and you should not rely on which one.
2. **MySQL InnoDB** has `innodb_deadlock_detect` on by default and picks a victim by transaction weight. The error is SQLSTATE `40001`. With detection off, it relies on `innodb_lock_wait_timeout`, 50 s by default.
3. **Your part:** catch the error and run the **whole** transaction again, and still take rows in one order so that it stays rare.

> **Diagram:** `t38-db-recover` — The Database Aborts One Side and the Application Retries. Booking and refund update two rows in opposite order.

#### What Linux Checks for You

The kernel does not run a general detector for your locks. It has four narrower tools.

1. **lockdep** checks the kernel's own locks. It groups locks into **classes** (all inode locks are one class) and records each "A was held while B was taken". If a new record closes a loop, it reports it, **even if no hang ever happened**. The two paths may run hours apart.
2. **What lockdep cannot see:** code paths that never ran, and your user-space mutexes. It needs a debug kernel built with `CONFIG_PROVE_LOCKING`. It switches itself off after the first report, so fix, reboot and test again. A task may hold at most 48 locks under it.
3. **`EDEADLK` from the kernel.** `fcntl(F_SETLKW)` record locks and priority-inheritance futexes can refuse a request that would close a loop. `fcntl` detection follows at most 10 steps and can also report false positives. `flock` and open-file-description locks get **no** detection: see [topic 61](#61-file-locking-and-notification).
4. **The hung-task detector** warns `INFO: task ... blocked for more than 120 seconds`. It only looks at tasks in **D** state (uninterruptible sleep). A user-space mutex deadlock sleeps in **S** state, so it is never reported. By default it prints 10 warnings and does not panic.

> **Diagram:** `t38-lockdep` — lockdep Reports the Reverse Order Before Anything Hangs. A morning booking and an evening refund never overlap, yet the loop is visible.

The idea is small enough to build. Here the two paths never overlap:

```javascript
// A tiny lock-order checker: it remembers "A was held while B was taken".
const after = new Map();          // lock class -> classes taken while it was held
const held = new Map();           // task -> classes it holds now

const reaches = (from, to, seen = new Set()) =>
  from === to || [...(after.get(from) ?? [])].some(
    (n) => !seen.has(n) && seen.add(n) && reaches(n, to, seen));

function lock(task, cls) {
  const mine = held.get(task) ?? [];
  for (const h of mine) {
    if (reaches(cls, h)) console.log(`${task}: possible deadlock, ${h} -> ${cls} reverses ${cls} -> ${h}`);
    after.set(h, (after.get(h) ?? new Set()).add(cls));
  }
  held.set(task, [...mine, cls]);
}
const unlockAll = (task) => held.delete(task);

// 14:00, one booking runs alone and finishes.
lock("booking", "seatLock");
lock("booking", "paymentLock");
unlockAll("booking");
console.log("booking done");  // booking done

// 19:00, one refund runs alone. Nothing hangs, yet the bug is visible.
lock("refund", "paymentLock");
lock("refund", "seatLock");   // refund: possible deadlock, paymentLock -> seatLock reverses seatLock -> paymentLock
unlockAll("refund");
console.log("refund done");   // refund done
```

The report header in a real kernel log is `WARNING: possible circular locking dependency detected`. A C program can see the `fcntl` check directly:

```c
/* Two processes lock two bytes of a file in opposite order. */
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <stdio.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>

/* one-byte write lock at position `byte`, waiting if needed */
static int lock_byte(int fd, off_t byte) {
    struct flock l = { .l_type = F_WRLCK, .l_whence = SEEK_SET, .l_start = byte, .l_len = 1 };
    return fcntl(fd, F_SETLKW, &l);
}
int main(void) {
    int fd = open("seats.lock", O_RDWR | O_CREAT, 0600);
    int p[2];
    if (fd < 0 || pipe(p)) return 1;
    lock_byte(fd, 0);                  /* parent holds byte 0 */
    pid_t pid = fork();                /* record locks are not inherited */
    if (pid == 0) {
        lock_byte(fd, 1);              /* child holds byte 1 */
        if (write(p[1], "x", 1) != 1) _exit(1);
        lock_byte(fd, 0);              /* child now waits for the parent */
        _exit(0);
    }
    char c;
    if (read(p[0], &c, 1) != 1) return 1;
    usleep(200000);                    /* let the child fall asleep */
    int rc = lock_byte(fd, 1);         /* would close the cycle */
    printf("parent: rc=%d %s\n", rc, rc ? strerror(errno) : "ok"); // parent: rc=-1 Resource deadlock avoided
    close(fd);                         /* drops byte 0: the child can go on */
    int status;
    waitpid(pid, &status, 0);
    printf("child finished: %d\n", WIFEXITED(status) && WEXITSTATUS(status) == 0); // child finished: 1
    return 0;
}
```

Changes worth knowing:

1. **6.15** can name the likely owner of the mutex a hung task waits for. **6.16** added semaphores and **6.17** reader-writer semaphores.
2. **6.19** turned `hung_task_panic` from an on/off switch into "panic when this many hung tasks are found in one scan".

Windows offers **Wait Chain Traversal**, an API that lets debuggers follow who waits for whom during a hang. Its critical sections may also be re-entered by their owner, so a thread cannot deadlock itself on one.

#### Deadlocks Without Two Mutexes

One thread, one lock or no lock at all can be enough.

1. **Relocking your own mutex.** A default glibc mutex blocks for ever. An error-checking mutex returns `EDEADLK`. A recursive mutex counts the locks, but does nothing for two locks taken in opposite order.
2. **Signal handlers.** A handler interrupts a thread that may hold a lock. If the handler takes that lock, the thread waits for itself. `printf` and `malloc` lock internally, so they are not allowed there. Set a flag instead: see [topic 71](#71-signals-in-depth). Node signal listeners run on the event loop, so they do not have this problem.
3. **`fork` with threads.** The child gets all the memory, including locked mutexes, but only the thread that called `fork`. Nobody in the child can unlock them. Until `exec`, call only async-signal-safe functions. See [topic 29](#29-process-creation-in-depth).
4. **Pipes and sockets.** A pipe holds a limited amount, 65,536 bytes by default on Linux. A full one blocks the writer. If the reader is waiting for the writer to exit, both wait for ever. See [topic 69](#69-pipes-fifos-unix-sockets).

```c
#define _GNU_SOURCE
#include <errno.h>
#include <pthread.h>
#include <stdio.h>
#include <string.h>
#include <sys/wait.h>
#include <time.h>
#include <unistd.h>

/* try for 200 ms instead of hanging for ever */
static const char *try_lock(pthread_mutex_t *m) {
    struct timespec t;
    clock_gettime(CLOCK_REALTIME, &t);
    t.tv_nsec += 200000000;
    if (t.tv_nsec >= 1000000000) { t.tv_sec++; t.tv_nsec -= 1000000000; }
    int rc = pthread_mutex_timedlock(m, &t);
    return rc == 0 ? "ok" : rc == ETIMEDOUT ? "ETIMEDOUT" : rc == EDEADLK ? "EDEADLK" : "other";
}
int main(void) {
    pthread_mutex_t normal = PTHREAD_MUTEX_INITIALIZER, check;
    pthread_mutexattr_t a;
    pthread_mutexattr_init(&a);
    pthread_mutexattr_settype(&a, PTHREAD_MUTEX_ERRORCHECK);
    pthread_mutex_init(&check, &a);

    pthread_mutex_lock(&normal);
    pthread_mutex_lock(&check);
    printf("relock normal:     %s\n", try_lock(&normal)); // relock normal:     ETIMEDOUT
    printf("relock errorcheck: %s\n", try_lock(&check));  // relock errorcheck: EDEADLK
    fflush(stdout);                    /* or the child copies the buffer */

    if (fork() == 0) {                 /* the child gets a copy of a LOCKED mutex */
        printf("child:             %s\n", try_lock(&normal)); // child:             ETIMEDOUT
        return 0;
    }
    wait(NULL);
    return 0;
}
```

> **Diagram:** `t38-pipe-deadlock` — A Full Pipe Closes a Loop with No Lock in It. The parent waits for exit; the child waits for room.

> **Warning**
>
> A recursive mutex is not a deadlock fix. It hides a relock by one thread and leaves the opposite-order bug exactly where it was.

#### Livelock, Starvation and Reading a Hang

Three failures look alike from outside: nothing useful happens.

1. **Deadlock:** everyone sleeps. CPU use is near zero.
2. **Livelock:** everyone keeps changing state and nobody finishes. CPU use can be high. Two paths that back off and retry in step are the classic case.
3. **Starvation:** the system makes progress, but one thread waits without limit. Deadlock-free does not mean starvation-free.

```javascript
// Two paths use "try, and give up what I hold". Time moves in rounds.
function run(backoff, rounds = 999) {
  const paths = [["seat", "payment"], ["payment", "seat"]].map((order, i) =>
    ({ order, holds: 0, sleep: 0, wait: backoff[i], done: false, retries: 0 }));
  const owner = {};
  for (let t = 0; t < rounds; t++) {
    const ready = paths.filter((p) => !p.done && p.sleep-- <= 0);
    // Both act in step: first all take their first lock...
    for (const p of ready.filter((p) => p.holds === 0))
      if (!owner[p.order[0]]) { owner[p.order[0]] = p; p.holds = 1; }
    // ...then all try the second one, and only afterwards give up.
    const trying = ready.filter((p) => p.holds === 1);
    const failed = trying.filter((p) => owner[p.order[1]]);
    for (const p of trying) {
      if (failed.includes(p)) { p.retries++; p.sleep = p.wait; }
      else p.done = true;
      p.holds = 0;
      delete owner[p.order[0]];
    }
  }
  return paths.map((p) => `done=${p.done} retries=${p.retries}`).join(" | ");
}
console.log(run([0, 0])); // done=false retries=999 | done=false retries=999   (livelock)
console.log(run([0, 2])); // done=true retries=1 | done=true retries=1
```

Random back-off times break the symmetry. Priority-related waiting is covered in [topic 39](#39-priority-inversion).

To read a hung program, go from cheap to detailed:

1. `ps -L -o pid,tid,stat,wchan:20,comm -p PID` shows each thread's state and where it sleeps. Many in `futex_wait` with no CPU points to locks.
2. `gdb -p PID -batch -ex 'thread apply all bt'` prints every thread's stack. Look for `__lll_lock_wait`.
3. In gdb, `print seatLock.__data.__owner` gives the thread id that holds a glibc mutex. Follow owners until you return to where you started.
4. On Ubuntu, a normal user may be refused: the Yama setting `ptrace_scope` 1 limits attaching to your own child processes. Use `sudo`.
5. For a D-state hang, read `/proc/PID/task/TID/stack` as root, or `echo w > /proc/sysrq-trigger` and then `dmesg`. More in [topic 80](#80-crashes-and-hangs).

> **Diagram:** `t38-triage` — CPU Use and Thread State Tell the Hangs Apart. Each branch ends in the tool that can see it.

#### When to Use It & How to Approach Problems with It

Recognise the problem by its shape:

1. **"The service stopped answering, CPU is idle."** Dump all stacks before restarting. Then draw the wait-for graph.
2. **"Code holds one lock and calls something that may take another."** Callbacks and library calls hide the second lock. Fix an order, or call out after unlocking.
3. **"Identical units, several holders."** Use the counting rules: the matrix test, or the bound in the questions below.
4. **"Jobs declare their needs up front."** Avoidance can work. Admit a job only if the state stays safe, or simply reserve everything at the start.
5. **"Work can be rolled back."** Detection plus retry is often cheaper than prevention.

The recipe:

1. List the things that can be waited for: locks, pool slots, rows, pipe space, child exit, replies.
2. For each, write who holds it and what else the holder waits for.
3. Look for a loop. Check whether anyone outside it can return a unit.
4. Break the cheapest condition. Start with lock order, then "hold nothing while waiting".
5. Add a timeout and a clear log line as a safety net, and make the retried work safe to repeat.

- **Best Practice — One written lock order.** Cheap at run time and easy to review.
- **Best Practice — Dump before restart.** A restart erases the only evidence.
- **Anti-Pattern — Timeout with no undo.** The loop breaks, but the data may be left half-changed.
- **Anti-Pattern — Retrying in step.** Without random back-off, deadlock turns into livelock.

### Questions

1. May the Allocator Grant This Request?

Use the worked example: available `2 2 2`, and `P4` (holds `1 0 2`, maximum `4 3 5`, needs `3 3 3`) asks for `2 2 0`. The other four rows are as in Theory. Should the allocator grant it? Is `P1` asking for `1 1 1` any different? Each request is judged against the starting state.

#### 1. Grant It Because It Fits **Can strand everyone**

The tempting test is "is that much free?". `2 2 0` is at most `2 2 2`, and at most what `P4` still needs. Picture the pool afterwards, not before: it would hold `0 0 2`.

```text
free after the grant:  0 0 2
still needed:          P0 6 3 3   P1 1 2 1   P2 5 1 2   P3 1 1 1   P4 1 1 3
who can finish now:    nobody
```

Watch out: nothing is deadlocked yet. It happens only if the processes now ask for the rest before releasing anything, and the allocator can no longer stop that.

#### 2. Pretend, Then Run the Safety Test **Refuse P4, grant P1**

Recognise an avoidance question by the declared maximum. Grant on paper, then look for an order in which everyone finishes.

For `P4`: free becomes `0 0 2` and no `Need` fits, so the state is unsafe and `P4` waits. For `P1`: free becomes `1 1 1` and `P1` needs only `0 1 0`. It finishes and returns `3 1 2`, giving `4 2 3`. Then `P3`, `P4`, `P0` and `P2` finish in turn, ending at `10 6 8`. So `P1` is granted.

- **Tip:** check the two cheap rules first (above the maximum, above the free pool) and only then run the safety test.

> **Interactive animation:** `t38-q-request`

2. The Booking Server Stops Answering

A C service on lantern-01 has a booking path (`seatLock`, then `paymentLock`) and a refund path written in the opposite order. After a busy minute it answers nothing and uses no CPU. How do you prove the cause? The program below reproduces it, with a barrier that forces the bad timing.

```c
// hang.c - the booking path and the buggy refund path, opposite lock order
#define _GNU_SOURCE
#include <pthread.h>
#include <stdio.h>
#include <unistd.h>

pthread_mutex_t seatLock = PTHREAD_MUTEX_INITIALIZER;
pthread_mutex_t paymentLock = PTHREAD_MUTEX_INITIALIZER;
static pthread_barrier_t both_hold_one;

static void *booking(void *arg) {
    pthread_mutex_lock(&seatLock);
    pthread_barrier_wait(&both_hold_one);   // make the bad timing certain
    pthread_mutex_lock(&paymentLock);
    return arg;
}
static void *refund(void *arg) {
    pthread_mutex_lock(&paymentLock);
    pthread_barrier_wait(&both_hold_one);
    pthread_mutex_lock(&seatLock);
    return arg;
}
int main(void) {
    pthread_t b, r;
    pthread_barrier_init(&both_hold_one, NULL, 2);
    pthread_create(&b, NULL, booking, NULL);
    pthread_setname_np(b, "booking");
    pthread_create(&r, NULL, refund, NULL);
    pthread_setname_np(r, "refund");
    alarm(20);                              // safety net for the demo
    pthread_join(b, NULL);
    return 0;
}
```

#### 1. Restart It and Raise the Timeout **Evidence lost, returns**

It feels like load, so the first idea is to restart. The service works again until the two paths next overlap.

```text
symptom:  requests time out, CPU near 0%
action:   restart
result:   works for a while, then hangs the same way
```

Watch out: a longer request timeout only makes users wait longer. A cycle never ends by itself.

#### 2. Read the Stacks and Follow the Owners **Names the cycle**

Sleeping threads plus no CPU means "who waits for whom?". Ask each thread what it sleeps on, then ask that lock who owns it.

```bash
# Goal: compile the hang, stop to look at it, and name who waits for whom.
gcc -g -O0 -pthread hang.c -o hang
./hang &
pid=$!
sleep 0.5                                   # give both threads time to block

grep '^State' /proc/$pid/status | tr -s '\t' ' '
echo "threads in futex_wait: $(grep -l futex_wait /proc/$pid/task/*/wchan | wc -l)"

# one line per blocked thread: its name and the lock it sleeps on
gdb -p $pid -batch -ex 'thread apply all bt' 2>/dev/null |
  awk '/^Thread /{gsub(/[^a-z]/,"",$NF); t=$NF}
       /__lll_lock_wait .*<[A-Za-z]+>/{match($0,/<[A-Za-z]+>/); print t " waits for " substr($0,RSTART+1,RLENGTH-2)}' |
  sort

# who owns each lock? glibc keeps the owner's thread id inside the mutex
for lock in seatLock paymentLock; do
  tid=$(gdb -p $pid -batch -ex "print $lock.__data.__owner" 2>/dev/null | sed -n 's/^\$1 = //p')
  echo "$lock is held by $(cat /proc/$pid/task/$tid/comm)"
done

kill $pid
wait $pid 2>/dev/null || true
# State: S (sleeping)
# threads in futex_wait: 3
# booking waits for paymentLock
# refund waits for seatLock
# seatLock is held by booking
# paymentLock is held by refund
# The third futex_wait is main, waiting in pthread_join: not part of the cycle.
```

The cause is the loop `booking → paymentLock → refund → seatLock → booking`. The fix is to make the refund path take `seatLock` first. Verify with a test that runs both paths with the same barrier.

- **Tip:** build with `-g` and keep debug symbols for production binaries, or the stacks show only addresses.

> **Interactive animation:** `t38-q-gdb`

3. How Many Ticket Buffers Rule Out Deadlock?

`ticketd` runs 5 render jobs at once. Each takes identical buffers one at a time, holds them, and needs at most 3 before it can finish and return them. What is the smallest number of buffers that makes deadlock impossible?

#### 1. Give Two per Job **10 can still hang**

Ten sounds generous: two each on average. Picture the worst moment: every job holds 2, none are free, and every job wants one more.

```text
jobs:    1  2  3  4  5     free: 0
holding: 2  2  2  2  2     total: 10
wants:   1  1  1  1  1     nobody can proceed
```

#### 2. One More Than the Worst Hoard **11, never deadlocks**

This is a counting problem, so no run-time check is needed. Let each of the `n` jobs hold one less than its maximum `k`. That hoards `n(k−1)` units without finishing anyone. One more unit guarantees that somebody can finish. So the bound is `n(k−1)+1 = 5·2+1 = 11`.

```javascript
// Goal: try every way 5 jobs can hold buffers. Deadlock: all free units are gone
// and every job still wants one more.
// How few identical ticket buffers make deadlock impossible? Check every case.
function canDeadlock(jobs, need, units) {
  // Worst case: every job holds some buffers, wants more, and none are free.
  const spread = (i, used) => {
    if (i === jobs) return used === units;
    for (let h = 0; h < need; h++)          // a job holding `need` would finish
      if (used + h <= units && spread(i + 1, used + h)) return true;
    return false;
  };
  return spread(0, 0);
}
for (const units of [9, 10, 11])
  console.log(`${units} buffers: ${canDeadlock(5, 3, units) ? "can deadlock" : "cannot deadlock"}`);
// 9 buffers: can deadlock
// 10 buffers: can deadlock
// 11 buffers: cannot deadlock
```

- **Tip:** the bound holds only if no job ever asks for more than `k`. Enforce that in code.

4. The Nightly Report Never Finishes

`nightly` starts a helper that writes a 4 MiB report to standard output. The parent waits for the helper to exit, then reads the output. It never gets there. Both processes use no CPU. Why, and what is the fix?

#### 1. Wait for Exit, Then Read **Parent and child hang**

It reads naturally: finish first, collect after. But the channel between them is small. The child fills it and sleeps in `write`. The parent waits for an exit that needs more reading. In the example a timer stands in for a watchdog, so it can end.

```javascript
const { spawn } = require("node:child_process");

// The parent waits for "exit" and never reads the child's output.
const child = spawn("head", ["-c", "4194304", "/dev/zero"]);
const timer = setTimeout(() => {
  console.log("no exit after 1 s: the child is stuck writing"); // no exit after 1 s: the child is stuck writing
  child.kill();
}, 1000);
child.on("exit", (code, signal) => {
  clearTimeout(timer);
  console.log(`ended by ${signal ?? "exit " + code}`); // ended by SIGTERM
  child.stdout.destroy();
});
```

On Linux, Node connects a child's output with a UNIX socket, not a pipe, so do not assume the 64 KiB pipe figure here. The limit is still finite.

#### 2. Drain While It Runs **Finishes, all bytes read**

Recognise the pattern whenever you wait for a process whose output you captured. Read as data arrives, and treat "closed" as the end.

```javascript
const { spawn } = require("node:child_process");

const child = spawn("head", ["-c", "4194304", "/dev/zero"]);
let bytes = 0;
child.stdout.on("data", (chunk) => (bytes += chunk.length)); // drain while it runs
child.on("close", (code) => console.log(`exit ${code}, read ${bytes} bytes`)); // exit 0, read 4194304 bytes
```

- **Tip:** if you do not want the output, set `stdio: "ignore"`. With both input and output piped, write and read at the same time.

> **Interactive animation:** `t38-q-pipe`

---

<a id="unit-9"></a>

## Unit 9 — Storage, File Systems and I/O in Depth

What is on the disk, how the kernel keeps it consistent through crashes, how blocks reach devices, and the I/O models that let one server hold thousands of connections.

---

<a id="56-file-system-layout"></a>

## 56. Inside a File System: Layout, Inodes, Extents and Directories

### Theory

- **ext4 block** `4 KiB` <!-- good -->
- **Inode record** `256 bytes` <!-- good -->
- **Default ratio** `1 inode per 16 KiB` <!-- ok -->
- **Reserved blocks** `5%` <!-- ok -->

A disk gives you a long row of numbered blocks. It knows nothing about names, owners or sizes. A **file system** is the set of structures, stored in those same blocks, that turns the row into files and directories. [Topic 15](#15-files-and-inodes) introduced inodes and names. Here you open the disk and read the structures.

The invariant that makes it work: **the maps of what is used must agree with the pointers that use it.** A block marked free must belong to nobody. A block that a file points to must be marked used. A link count must equal the number of names. When a crash breaks this, `fsck` repairs it ([topic 58](#58-crash-consistency)).

#### The Layout on Disk

Start with **vsfs**, the Very Simple File System from the textbook *Operating Systems: Three Easy Pieces*. It has 64 blocks of 4 KiB:

1. **Superblock** (block 0): facts about the whole file system, such as block size, the number of blocks and inodes, and where the tables start.
2. **Inode bitmap** and **data bitmap** (blocks 1 and 2): one bit per inode and per data block. `1` means used.
3. **Inode table** (blocks 3 to 7): an array of fixed-size records. With 256-byte records, one block holds 16, so vsfs has 80 inodes.
4. **Data region** (blocks 8 to 63): 56 blocks for file contents and directories.

ext4 uses the same parts, but repeats them. It cuts the disk into **block groups**. One bitmap block has 32,768 bits, so a group is 32,768 blocks, or 128 MiB. Each group has its own bitmaps and its own slice of the inode table. A few groups keep backup copies of the superblock. A feature called **flex_bg** (16 groups by default) packs the bitmaps and tables of neighbouring groups together, so that data stays in long runs.

> **Diagram:** `t56-layout` — Every File System Keeps Maps Beside the Data. vsfs: superblock, two bitmaps, inode table, data; ext4 repeats the pattern per group.

You can look at all of this without a spare disk. `mkfs.ext4` can format an ordinary file, and `dumpe2fs` prints its structures.

```bash
# Format a 1 GiB image file (it stays sparse, so it uses little real space).
truncate -s 1G cinema.img
mkfs.ext4 -F -q cinema.img
dumpe2fs cinema.img 2>/dev/null |
  grep -E '^(Inode count|Block count|Reserved block count|Blocks per group|Inodes per group):'
# Inode count:              65536
# Block count:              262144
# Reserved block count:     13107
# Blocks per group:         32768
# Inodes per group:         8192

# Where does inode 20000 live?
debugfs -R 'imap <20000>' cinema.img 2>/dev/null
# Inode 20000 is part of block group 2
# located at block 1394, offset 0x0f00
```

1. 262,144 blocks make 8 groups. 8 groups of 8,192 inodes give 65,536 inodes: one for every 16 KiB.
2. 13,107 reserved blocks is 5%. Only root (or a chosen user) may use them, so services can still write logs when the disk is "full" for everyone else.
3. `mke2fs` picks a preset by size. Under 512 MiB it uses the `small` preset, with one inode per 4 KiB.

#### What an Inode Holds

An **inode** is the record that describes one file. It holds:

1. The type and permission bits, the owner and group.
2. The size in bytes, and the number of 512-byte units really allocated.
3. Timestamps: access, modification, change and, in ext4, creation.
4. The link count: how many names point here.
5. Flags, and a 60-byte area called `i_block` that says where the data is.

It does **not** hold the file name. Names live in directories.

The inode number is an address, not a search key. The group is `(ino - 1) / inodes_per_group`, and the remainder is the slot in that group's table. So inode 20000 is in group 2, at slot 3615. At 16 inodes per block, that is block 225 of the table, byte 3840.

> **Diagram:** `t56-inode-address` — An Inode Number Is an Address. `20000` → group 2, slot 3615 → table block 1394, byte 3840.

ext4 records are 256 bytes. The structure itself uses 160, and the spare room can hold extended attributes (small named values attached to a file). The `i_block` area is reused by type. A symbolic link shorter than 60 bytes keeps its target there, so it needs no data block.

> **Analogy** 📚
>
> **Picture it — a library**
>
> The inode table is the card catalogue: one card per book, with its size and shelf positions. A directory is an index that maps a title to a card number. The bitmaps are a chart of free shelf slots. In your head, always track three things: the name, the card and the shelves.

#### From File Offset to Disk Block: Pointers

A program asks for byte 26,624 of `bookings.log`. That is the start of the 417th 64-byte record. The file system divides by 4,096: **file block 6**, offset 2,048. Now it needs the disk block that holds file block 6.

The classic Unix answer is a small tree of **block pointers** in the inode (ext2 and ext3 used it):

1. **12 direct pointers** name the first 12 blocks (48 KiB).
2. **1 single indirect pointer** names a block full of pointers. A 4 KiB block holds 1,024 four-byte pointers.
3. **1 double indirect pointer** names a block of pointers to pointer blocks.
4. **1 triple indirect pointer** adds one more level.

The tree is lopsided on purpose. Most files are small, and they need no extra read. Big files pay one, two or three extra reads for a cold lookup.

> **Diagram:** `t56-pointer-tree` — Small Files Are Direct, Big Files Go Through More Levels. 12 direct, then 1,024, then 1,024², then 1,024³ blocks.

```javascript
// How far does each level reach, and what is the largest file?
const BLOCK = 4096;
const n = BLOCK / 4; // 4-byte pointers per block: 1024
const levels = [["direct", 12], ["single", n], ["double", n ** 2], ["triple", n ** 3]];

let total = 0;
for (const [name, blocks] of levels) {
  total += blocks;
  console.log(`${name}: up to ${total} blocks`);
}
// direct: up to 12 blocks
// single: up to 1036 blocks
// double: up to 1049612 blocks
// triple: up to 1074791436 blocks
console.log(`${total * BLOCK} bytes`); // 4402345721856 bytes   (about 4 TiB)
```

#### Extents: Ranges Instead of Lists

A pointer per block is wasteful when blocks sit side by side. An **extent** stores a whole run in one 12-byte record: first file block, length, first disk block. ext4 files use extents.

1. The 60-byte `i_block` holds a 12-byte header and **4 extents**.
2. One extent covers at most 32,768 blocks (128 MiB). So 4 extents map up to 512 MiB with no extra block.
3. A fifth extent does not fit. ext4 moves the records into a block and keeps an **index** in the inode: an **extent tree**, at most 5 levels deep.
4. One 4 KiB leaf block holds 340 extents.
5. With 4 KiB blocks, the largest extent-mapped file is 16 TiB (2³² file blocks).

A fragmented file needs more extents, so the tree grows with fragmentation, not only with size.

> **Diagram:** `t56-extents` — A 2 GiB File: 513 Pointer Blocks or 1 Extent Block. Block map against extent tree for one contiguous file.

The next script writes files with holes between their blocks, so each block needs its own extent. Watch what happens between four and five.

```bash
# Build a file with N separate one-block pieces, copy it into an ext4 image,
# then ask debugfs how the inode maps it.
for n in 4 5; do
  rm -f piece.bin img
  for i in $(seq 0 $((n - 1))); do
    printf data | dd of=piece.bin bs=4096 seek=$((i * 10)) conv=notrunc status=none
  done
  truncate -s 16M img && mkfs.ext4 -F -q img
  debugfs -w -R 'write piece.bin f' img >/dev/null 2>&1
  echo "$n pieces:"
  debugfs -R 'ex f' img 2>/dev/null | head -2 | tail -1 | awk '{print "  tree depth", $2}'
done
# 4 pieces:
#   tree depth 0
# 5 pieces:
#   tree depth 1
```

#### Directories Are Files

A directory is a file whose blocks hold **entries**: inode number, record length, name length, file type and the name (up to 255 bytes). Each entry is rounded up to a multiple of 4 bytes, so `screen1.map` takes 20. Entries never cross a block boundary. An entry with inode `0` is unused.

The classic lookup reads the blocks in order and compares names. That is O(n). ext4 adds the **htree**: a tree keyed by a hash of the name (half_md4 by default).

1. The first block becomes the root. It maps hash ranges to directory blocks.
2. A lookup hashes the name, follows the range, and scans one leaf block.
3. The tree has at most 2 index levels below the root (3 with the `large_dir` feature).
4. Old code that reads linearly still works, because index blocks look like empty entries.

> **Diagram:** `t56-htree` — A Hash Picks the One Leaf Block to Search. Root maps hash ranges to leaf blocks; the other leaves are never read.

```bash
# Put 600 ticket files in one directory inside an image, then let e2fsck
# build the hash index (the kernel does this itself on a mounted file system).
truncate -s 64M img && mkfs.ext4 -F -q img
: > empty
{ echo 'mkdir tickets'; echo 'cd tickets'
  for i in $(seq 1 600); do printf 'write empty B-%06d.pdf\n' "$i"; done; } > cmds
debugfs -w -f cmds img >/dev/null 2>&1
e2fsck -fyD img >/dev/null 2>&1
debugfs -R 'stat tickets' img 2>/dev/null | grep -om1 'Size: [0-9]*'   # Size: 20480
debugfs -R 'htree tickets' img 2>/dev/null | grep -E 'Indirect|\(count\)'
# Indirect levels: 0
# Number of entries (count): 4
```

The directory is 5 blocks: one root and four leaves. A lookup reads 2 of them, not all 5. Which names share a leaf depends on a random seed chosen at format time.

#### Choosing and Tracking Blocks

There are four classic ways to place a file's blocks:

1. **Contiguous:** one run. Reads are fast. Growing is hard, and free space breaks into useless gaps (external fragmentation).
2. **Linked:** each block names the next. Growing is easy, but reaching block 500 means reading 499 blocks first.
3. **FAT (File Allocation Table):** the links move into one table that can be cached. FAT32 files stop at 4 GiB.
4. **Indexed:** one place lists the blocks, as the inode pointers do. Extents are the compact form of an index.

> **Diagram:** `t56-allocation` — Where the Map Lives Decides Random Access. Contiguous, linked, FAT and indexed placement of a 4-block file.

Free space needs a map too. A **bitmap** is small and makes neighbouring free blocks easy to find. A **free list** is simple but scatters them. XFS keeps free space in B+trees, so it can search by size or position.

#### Locality: Keeping Related Things Close

The early Unix file system spread a file's inode and data far apart. The Berkeley **Fast File System (FFS)** fixed this with **cylinder groups**: keep related things in the same region, and spread unrelated things out. ext4 block groups follow the same idea.

1. A file's data goes near its inode, in the same group when possible.
2. Files in one directory get inodes near that directory.
3. New directories directly under the root are spread into lightly loaded groups.
4. **Delayed allocation** waits until data is written back before it picks blocks. The allocator then knows the size and can choose one long run. Files deleted very quickly never get blocks.
5. For a new file, the allocator reserves 8 KiB ahead and frees what is unused at close.

> **Diagram:** `t56-locality` — Related Things Share a Group, Unrelated Directories Spread. `lantern` files stay in one group; another top-level directory lands elsewhere.

FFS also had a **large-file exception**: a huge file is cut into chunks spread over groups, so that one file does not fill a whole group. Locality still matters on SSDs, because long runs mean fewer and larger requests.

#### Counting the I/Os of open, read and create

Assume a cold cache, one-block directories and the simple vsfs design. To open `/var/lib/lantern/bookings.log`, the kernel reads the root inode and root directory data, then the same pair for `var`, `lib` and `lantern`, then the inode of the file: **9 reads**. Each extra directory costs 2 more.

> **Interactive animation:** `t56-open-read`

The textbook counts for `/foo/bar` show the pattern:

1. `open`: 5 reads.
2. `read` of one block: read the inode, read the data, write the inode (access time). Bitmaps are never touched by a read.
3. `create`: 10 I/Os. The 4 path reads, then the inode bitmap (read, write), the new directory entry (write), the new inode (read, write) and the directory inode (write).
4. A `write` that allocates a block: 5 I/Os. Inode read, data bitmap read and write, data write, inode write.

```javascript
// Count vsfs I/Os for a path (cold cache, one-block directories).
function open(path) {
  const parts = path.split("/").filter(Boolean);
  return 2 * parts.length + 1; // each directory: inode + data; then the file inode
}
function create(path) {
  const dirs = path.split("/").filter(Boolean).length - 1;
  const lookup = 2 * (dirs + 1); // root and every directory on the way
  return lookup + 6; // bitmap r+w, dir data w, new inode r+w, dir inode w
}
console.log(open("/foo/bar")); // 5
console.log(create("/foo/bar")); // 10
console.log(open("/var/lib/lantern/bookings.log")); // 9
console.log(create("/var/lib/lantern/report.txt")); // 14
```

Real kernels hide most of this with the dentry, inode and page caches ([topic 57](#57-vfs-and-mounts)). Writes are collected and sent later ([topic 59](#59-durable-writes)). The count tells you what a cold start or a huge tree costs.

#### Holes, Preallocation and Running Out

A **sparse file** has a size larger than its allocated blocks. A region never written is a **hole**. It has no blocks and reads as zeros. `fallocate` does the reverse: it reserves blocks without writing data. ext4 marks them **unwritten**, so they also read as zeros and never show old data.

```bash
# size = logical length; blocks = 512-byte units really allocated.
truncate -s 1G sparse.bin
stat -c 'size=%s blocks=%b' sparse.bin      # size=1073741824 blocks=0
printf x | dd of=sparse.bin bs=1 seek=536870912 conv=notrunc status=none
stat -c 'size=%s blocks=%b' sparse.bin      # size=1073741824 blocks=8

fallocate -l 100M reserved.bin
stat -c 'size=%s blocks=%b' reserved.bin    # size=104857600 blocks=204800
fallocate -p -o 0 -l 50M reserved.bin       # punch a hole, keep the size
stat -c 'size=%s blocks=%b' reserved.bin    # size=104857600 blocks=102400
rm -f sparse.bin reserved.bin
```

Running out has two forms:

1. **No free blocks.** `df -h` shows it. Remember the reserved 5%, and files that are deleted but still open.
2. **No free inodes.** ext4 fixes the inode count at format time (it changes only when the file system is resized). Millions of tiny files use them up while space remains. The error is the same: `No space left on device`. `df -i` shows it.

XFS creates inodes as needed, so it rarely hits the second form.

For inspection, use `stat` for one file, `filefrag -v` for its extents, `dumpe2fs -h` for the superblock and `debugfs` for raw structures. `debugfs` on a real device reads the disk directly and skips file permissions, so it needs root. Open it read-only (the default) on a mounted file system.

Other limits and differences:

1. An ext4 file or directory may have at most 65,000 links, so a directory holds at most 64,998 subdirectories.
2. Removing a file frees its blocks but does not wipe them. Protect secrets with encryption, not with `rm`.
3. From Linux 6.19, ext4 can use a block size larger than the memory page.
4. Windows NTFS keeps one record per file in the **Master File Table**, and tiny files live inside the record. Apple's APFS never overwrites metadata in place. [Topic 60](#60-file-systems-compared) compares them.

#### When to Use It & How to Approach Problems with It

Reach for this knowledge when a question mentions sizes, offsets, "disk full", slow directory listings or slow first access.

1. **"What is the largest file?"** Write down block size and pointer size. Compute pointers per block, then add the levels.
2. **"How many reads for byte N?"** Divide by the block size. Find which level covers that block. Count pointer blocks plus the data block, and state what is cached.
3. **"No space left" with free space.** Check `df -h`, then `df -i`, then deleted-open files, quotas and reserved blocks.
4. **"The first run is slow."** Count path components and cold directory reads.
5. **Millions of small items.** Ask whether they need to be files. One append-only file or a database may fit better.

- **Strength — Inodes.** A number finds the record with arithmetic, and a file can have many names.
- **Weakness — Fixed count.** ext4 sets the number of inodes at format time.
- **Strength — Extents.** A large contiguous file needs almost no mapping data.
- **Weakness — Fragmentation.** Many short runs grow the extent tree and add reads.

> **Key idea**
>
> Names point to inodes, inodes point to blocks, and bitmaps record what is taken. These three must always agree.

> **Tip**
>
> Compare `stat -c '%s %b'` before you blame a disk. A large size with few blocks is a sparse file.

> **Warning**
>
> Copying a sparse file with a tool that writes every byte can turn it into its full size. Check the copy's block count.

> **Interview**
>
> Be ready to say what an inode does not contain (the name), to do the 12 + 1,024 + 1,024² + 1,024³ sum, and to explain why extents beat pointer lists.

### Questions

1. How many reads to reach byte 5,242,880?

`nightly` reads one byte at offset **5,242,880** (5 MiB) of a large backup file. The inode is already in memory, and nothing else is cached. Blocks are 4 KiB and pointers are 4 bytes. Count the disk reads with a block map, then with extents, assuming the file is one contiguous run.

#### 1. Walk the Block Map **3 reads**

Picture the lopsided tree. Turn the offset into a file block number, then see which level covers it. Every level of indirection is one more block to read before the data.

Block number is 5,242,880 / 4,096 = 1,280. Direct pointers cover 0 to 11. The single indirect block covers 12 to 1,035. So 1,280 is in the double indirect range, which starts at 1,036. Its position there is 1,280 - 1,036 = 244: entry 0 of the top block, then entry 244 of the second block.

```javascript
// Goal: list the blocks read to reach one byte through a classic block map.
const n = 1024;
function reads(offset) {
  let b = Math.floor(offset / 4096); // file block number
  if (b < 12) return ["data"];
  b -= 12;
  if (b < n) return ["indirect", "data"];
  b -= n;
  if (b < n * n) return ["double (entry " + Math.floor(b / n) + ")", "indirect (entry " + (b % n) + ")", "data"];
  return ["triple", "double", "indirect", "data"];
}
console.log(reads(5 * 1024 * 1024).join(" -> ")); // double (entry 0) -> indirect (entry 244) -> data
// Cost: up to 3 extra reads per cold lookup; caching the pointer blocks removes most of them.
```

- **Watch out:** the trap is to say 2 reads because "1,280 is only a bit past 1,036". The level decides the count, not the distance.

#### 2. Look Up an Extent **1 read**

Picture one sticky note: "file blocks 0 and up live at disk block X". If the whole run is described in the inode, there is nothing else to fetch.

A contiguous run of up to 128 MiB fits in one extent, and the inode holds 4. The disk block is `start + 1280`, so only the data block is read.

- **Tip:** a fragmented file with more than 4 extents adds one read per tree level, so the answer depends on layout, not only on size.

> **Interactive animation:** `t56-q-offset`

2. "No space left" on a half-empty disk

The ticket directory on a small practice file system has room, yet `ticketd` cannot create the next ticket. The error is `No space left on device`.

```text
image of 8 MiB, formatted with only 32 inodes
free blocks: about half     free inodes: 0
```

#### 1. Free Up Bytes **Wrong fix**

The message says "space", so the first idea is to delete the biggest files. That frees blocks, but a new file needs an inode, and large files are few. One deleted video frees one inode and gigabytes of blocks.

#### 2. Check the Inodes, Then Cut the File Count **Finds the cause**

Picture two separate supplies: blocks and inode records. Either can run out. Ask both questions before you delete anything.

```bash
# Goal: fill a 32-inode file system and see which resource ran out.
truncate -s 8M small.img
mkfs.ext4 -F -q -N 32 small.img
echo ticket > t
for i in $(seq 1 22); do echo "write t ticket$i"; done > cmds
debugfs -w -f cmds small.img 2>&1 | grep 'Could not'
# write: Could not allocate inode in ext2 filesystem
dumpe2fs -h small.img 2>/dev/null | grep -E '^(Inode count|Free blocks|Free inodes):'
# Inode count:              32
# Free blocks:              991
# Free inodes:              0
rm -f small.img t cmds
```

Half the blocks (991 of 2,048) are free, but no inode is. Inodes 1 to 11 are reserved or in use already, so 21 tickets fitted and the 22nd failed. On a live server:

1. `df -i /var/lib/lantern` shows 100% in `IUse%`.
2. Find the directory with the most entries, for example `find /var/lib/lantern -xdev -type f | cut -d/ -f1-5 | sort | uniq -c | sort -rn | head`.
3. Delete or pack old small files. To get more inodes, format a new file system with a smaller `-i` (bytes per inode), then copy the data.

- **Tip:** `du` sorts by size and hides this problem. Count files, not bytes.

> **Interactive animation:** `t56-q-inodes`

3. What does creating the nightly report cost?

`nightly` creates `/var/lib/lantern/report.txt` and writes one 4 KiB block. The cache is cold. Directories are one block each, and the design is vsfs. How many I/Os are there?

#### 1. Count Only the Write **Far too low**

"One write of 4 KiB" is what the program asked for. The file system must also find the directory, claim an inode and a block, and record the name. It is easy to forget all of this.

#### 2. Count Every Structure **19 I/Os, cold**

Walk the path, then ask "which structure changes?" for each step: bitmap, directory data, inode, data.

1. **Path (8 reads):** inode and data for the root, `var`, `lib` and `lantern`.
2. **New inode (6 I/Os):** read and write the inode bitmap, write the directory data, read and write the new inode, write the directory inode.
3. **The block (5 I/Os):** read the inode, read and write the data bitmap, write the data, write the inode.

The total is 8 + 6 + 5 = **19**. The first 14 match the `create` function above; the last 5 are the allocating write.

```javascript
// Same count, split into reads and writes.
const steps = [
  ["path", 8, 0],
  ["new file", 2, 4], // reads: inode bitmap, new inode block
  ["one block", 2, 3], // reads: inode, data bitmap
];
const sum = (i) => steps.reduce((t, s) => t + s[i], 0);
console.log(`reads ${sum(1)}, writes ${sum(2)}, total ${sum(1) + sum(2)}`); // reads 12, writes 7, total 19
// Cost: a real kernel caches the reads and merges repeated writes to one block.
```

- **Watch out:** this counts logical I/Os in a teaching design with no journal. ext4 also writes metadata to its journal ([topic 58](#58-crash-consistency)).

> **Interactive animation:** `t56-q-create`

4. One file per ticket stub, or one packed file?

Mira and Dev are two of many customers. Suppose the cinema keeps a 100-byte stub for each of **1,000,000** bookings. Which layout would you choose on ext4?

#### 1. One File per Stub **4 KiB each**

Picture one card and at least one shelf slot per stub. Each file takes an inode, and its 100 bytes take a whole 4 KiB block (unless the `inline_data` feature is on). That is about 3.8 GiB of blocks for about 95 MiB of data. At one inode per 16 KiB, a million inodes need a file system of at least 15.3 GiB.

#### 2. Pack Them Into One File **About 95 MiB**

Picture a long ledger with fixed-width lines: record `k` starts at byte `100 × k`, so no search is needed. It uses one inode and no wasted tail per stub. The price is that you manage deletion and concurrent writers yourself.

```javascript
// Goal: measure allocated bytes for 100 stubs, then 100 records in one file.
const fs = require("node:fs");
const stub = Buffer.alloc(100, "x");
let separate = 0;
for (let i = 0; i < 100; i++) {
  fs.writeFileSync(`stub-${i}`, stub);
  fs.writeFileSync(`all.bin`, stub, { flag: "a" });
}
const fd = fs.openSync("all.bin", "r");
fs.fsyncSync(fd); // make the allocation final before measuring
fs.closeSync(fd);
for (let i = 0; i < 100; i++) separate += fs.statSync(`stub-${i}`).blocks * 512;
console.log(separate); // 409600
console.log(fs.statSync("all.bin").blocks * 512); // 12288
// Trade-off: 33 times less space, but you lose per-file permissions and deletion.
```

- **Tip:** if you need lookups by booking id, updates and crash safety, use a database instead of inventing one.

---

<a id="62-disks-and-disk-scheduling"></a>

## 62. Disks, SSDs and Disk Scheduling

### Theory

- **One rotation at 7200 rpm** `8.33 ms` <!-- ok -->
- **Random 4 KiB read, hard disk** `about 13 ms` <!-- bad -->
- **Random read, NVMe SSD (typical)** `about 0.1 ms` <!-- great -->
- **NVMe limit** `65,535 queues × 65,536` <!-- good -->

A **disk** (or **drive**) is storage that keeps data without power. It looks to the kernel like a long array of numbered blocks. The classic block, a **sector**, is 512 bytes. You read or write whole blocks, never single bytes.

There are two very different machines behind that array. A **hard disk drive (HDD)** stores bits magnetically on spinning metal. A **solid-state drive (SSD)** stores them in flash memory chips. The one fact to hold on to: the cost of a request depends on what the machine must physically do for it. A hard disk must move and wait. An SSD must manage memory that cannot be overwritten in place.

lantern-01 has a 256 GB SSD. You still learn the hard disk, because disk scheduling is a standard exam and interview subject, large cheap storage still spins, and the habits of file systems come from it. [Topic 18](#18-devices-and-disks) introduces devices; [topic 63](#63-block-layer) follows a request through the kernel.

> **Key idea**
>
> Storage performance comes from matching the access pattern to the hardware. Hard disk: avoid moving. SSD: avoid rewriting the same flash more than needed.

#### Inside a Hard Disk

1. A **platter** is a flat disk coated with a magnetic layer. It has two surfaces. Several platters spin together on one spindle.
2. A **track** is one circle on a surface. A **cylinder** is the set of tracks at the same distance from the centre on all surfaces.
3. A **head** reads and writes one surface. All heads sit on one arm, so they move together.
4. To serve a request, the drive does three things in turn:
   - **Seek:** move the arm to the right track. About 9 ms on average for a typical desktop drive.
   - **Rotational latency:** wait for the sector to come under the head. On average half a turn.
   - **Transfer:** read the bytes as they pass.

The rotation figure is plain arithmetic. 7200 turns per minute is `60 / 7200` s, or 8.33 ms per turn. Half of that is 4.17 ms. The snippet assumes a 9 ms seek and a transfer rate of 150 MB/s.

```javascript
const rpm = 7200, seekMs = 9, bytesPerMs = 150e6 / 1000;
const rotationMs = 60000 / rpm;                 // one full turn
const latencyMs = rotationMs / 2;               // average wait: half a turn

for (const [name, bytes] of [["4 KiB", 4096], ["1 MiB", 1048576]]) {
  const total = seekMs + latencyMs + bytes / bytesPerMs;
  const iops = 1000 / total;                    // requests per second, one at a time
  console.log(name, total.toFixed(2), "ms", Math.round(iops), "IOPS", ((bytes * iops) / 1e6).toFixed(2), "MB/s");
}
// 4 KiB 13.19 ms 76 IOPS 0.31 MB/s
// 1 MiB 20.16 ms 50 IOPS 52.02 MB/s
```

**IOPS** means input/output operations per second. The drive that streams 150 MB/s delivers 0.31 MB/s on random 4 KiB reads. Almost all the time is spent getting there.

> **Diagram:** `t62-hdd-time` — A Random 4 KiB Read Is Almost All Waiting. Seek 9 ms → rotation 4.17 ms → transfer 0.03 ms.

Other details that change real numbers:

1. **Outer tracks are longer** and hold more sectors, so they transfer faster than inner ones.
2. **Track skew** shifts the numbering between neighbouring tracks, so a long read does not miss a full turn while the head steps across.
3. **The drive has its own cache.** With **write-back** caching it says "done" while the data is still in that cache. A power cut then loses it unless software asked for a flush. See [topic 59](#59-durable-writes).
4. **Only one 512-byte sector write is promised to be atomic** (all or nothing). A larger write can be **torn**: part old, part new.

> **Analogy** 🛗
>
> **Picture it — a lift in a tall building**
>
> People press buttons on many floors. A lift that always serves them in the order pressed rides up and down all day. A lift that keeps going one way, stops at every waiting floor, then turns, travels far less. Draw one number line of cylinders, mark the head, and track the distance it walks.

#### Choosing the Order: Six Classic Algorithms

When several requests wait, the order decides how far the arm travels. The textbook queue is `98, 183, 37, 122, 14, 124, 65, 67`, with the head at cylinder 53 on a disk with cylinders 0 to 199. **Head movement** is the sum of all distances, a stand-in for seek time.

1. **FCFS** (first come, first served): arrival order. Total 640.
2. **SSTF** (shortest seek time first): always the nearest request. Total 236.
3. **SCAN** (the lift): sweep to the end of the disk, then turn. Towards 0 first: 236. Towards 199 first: 331.
4. **C-SCAN** (circular): serve in one direction only, then jump back. Upwards: 382, counting the 199 cylinders of the return.
5. **LOOK**: like SCAN, but turn at the last request. Towards 0: 208. Towards 199: 299.
6. **C-LOOK**: like C-SCAN, but jump from the last request to the first. Upwards: 322, counting the jump.

Always state the direction and whether the return trip counts. Without the return, C-SCAN upwards is 183 and C-LOOK is 153. Textbooks differ here, so the same question can have two correct-looking answers.

> **Diagram:** `t62-paths` — The Order Decides How Far the Head Walks. FCFS zigzags for 640 cylinders; LOOK makes one turn and walks 208.

```javascript
const queue = [98, 183, 37, 122, 14, 124, 65, 67], head = 53, last = 199;
const up = queue.filter((c) => c >= head).sort((a, b) => a - b);
const down = queue.filter((c) => c < head).sort((a, b) => b - a);   // nearest first

function sstf() {
  let at = head; const left = [...queue], order = [];
  while (left.length) {                       // greedy: take the nearest one left
    left.sort((a, b) => Math.abs(a - at) - Math.abs(b - at));
    at = left.shift();
    order.push(at);
  }
  return order;
}

const paths = {
  "FCFS": queue,
  "SSTF": sstf(),
  "SCAN, to 0 first": [...down, 0, ...up],
  "C-SCAN, upwards": [...up, last, 0, ...[...down].reverse()],
  "LOOK, to 0 first": [...down, ...up],
  "C-LOOK, upwards": [...up, ...[...down].reverse()],
};
for (const [name, path] of Object.entries(paths)) {
  const moved = path.reduce((sum, c, i) => sum + Math.abs(c - (i ? path[i - 1] : head)), 0);
  console.log(name.padEnd(17), moved);
}
// FCFS              640
// SSTF              236
// SCAN, to 0 first  236
// C-SCAN, upwards   382
// LOOK, to 0 first  208
// C-LOOK, upwards   322
```

SSTF is greedy, not optimal: LOOK towards 0 beats it here (208 against 236).

> **Interactive animation:** `t62-scan`

#### Starvation and Fairness

**Starvation** means a request waits without limit while others keep being served.

1. **FCFS** cannot starve anyone, but it wastes movement.
2. **SSTF** can. If new requests keep arriving near the head, a far one is never the nearest.
3. **SCAN and LOOK** pass every cylinder on each sweep, so a far request gets its turn. A nonstop stream for the current cylinder can still hold the arm there.
4. **N-step SCAN and F-SCAN** fix that: they freeze the queue for one sweep, and late arrivals wait for the next.
5. **C-SCAN and C-LOOK** give more even waiting. Plain SCAN favours the middle tracks, which it crosses twice as often in quick succession.

The test below keeps one far request (183) waiting while a new request near the head arrives after every service.

```javascript
function servedAfter(policy) {
  let head = 53, direction = 1;
  const queue = [183, 60];
  const nearest = (list) => list.reduce((a, b) => (Math.abs(b - head) < Math.abs(a - head) ? b : a));
  for (let turn = 1; turn <= 1000; turn++) {
    let next;
    if (policy === "SSTF") next = nearest(queue);
    else {                                    // LOOK: stay in one direction while work is ahead
      let ahead = queue.filter((c) => (c - head) * direction >= 0);
      if (!ahead.length) { direction = -direction; ahead = queue; }
      next = nearest(ahead);
    }
    queue.splice(queue.indexOf(next), 1);
    head = next;
    if (next === 183) return `served as number ${turn}`;
    queue.push(turn % 2 ? 50 : 60);           // a new request close by
  }
  return "still waiting after 1000";
}
console.log("SSTF:", servedAfter("SSTF"));    // SSTF: still waiting after 1000
console.log("LOOK:", servedAfter("LOOK"));    // LOOK: served as number 2
```

These six are teaching models. A modern drive hides its geometry behind block numbers and reorders its own queue (on SATA this is **NCQ**, up to 32 commands), because only it knows where the platter is. Linux's `mq-deadline` scheduler serves in sector order with a time limit per request, which is the same trade between movement and waiting. [Topic 63](#63-block-layer) covers the real schedulers.

#### Why Flash Cannot Overwrite

An SSD has no moving parts, so there is no seek and no rotation. Its difficulty is different. Flash has two units of different size:

1. A **page** (often 4 to 16 KiB) is the unit you read and **program** (write).
2. An **erase block** (hundreds of KiB, many pages) is the unit you erase.
3. A page can be programmed only after its block has been erased. You cannot change it in place.
4. Each block survives a limited number of program/erase cycles. More bits per cell (SLC, MLC, TLC, QLC) means cheaper, slower and fewer cycles.

So the drive runs software of its own, the **flash translation layer (FTL)**. It keeps a map from the block number the OS uses (the **logical** address) to the page that holds the data now (the **physical** address). A rewrite goes to a fresh page, the map is updated, and the old page is marked **stale**.

> **Diagram:** `t62-ftl` — A Rewrite Goes to a New Page and Only the Map Changes. Logical block 7: page 2 → page 4; page 2 becomes stale.

The FTL also does **wear levelling**: it spreads erases over all blocks, so that one busy file does not wear out one spot.

#### Garbage Collection, Write Amplification and TRIM

Stale pages take up room. To free them the drive runs **garbage collection**: pick a block, copy its still-valid pages elsewhere, erase the whole block. Those copies are extra writes.

**Write amplification** is bytes written to flash divided by bytes written by the host (your computer). Take a 64-page block with 48 valid pages. Copying 48 frees 16 for you, so 64 pages get written for 16 of yours: amplification 4. With only 16 valid pages it is 64 / 48 = 1.33.

> **Diagram:** `t62-gc` — Fewer Valid Pages Make Cleaning Cheaper. 48 valid → amplification 4; 16 valid → 1.33.

Two things give the collector emptier blocks:

1. **Over-provisioning:** flash the drive keeps for itself and never shows to you.
2. **TRIM** (called **discard** in Linux, **Deallocate** in NVMe): the file system tells the drive which blocks no longer hold data. Deleting a file alone tells the drive nothing, so it keeps copying dead data.

The simulation is a toy drive with 4096 pages. It fills the drive, deletes half the data, then rewrites the other half at random.

```javascript
const BLOCKS = 64, PAGES = 64;                 // 4096 flash pages
function amplification(logical, trim) {
  const live = Array.from({ length: BLOCKS }, () => new Set()), where = new Map();
  const free = [...Array(BLOCKS).keys()];
  let open = free.shift(), used = 0, programs = 0;
  const drop = (p) => { if (where.has(p)) live[where.get(p)].delete(p); where.delete(p); };
  const program = (p) => {                    // always into a fresh page
    if (used === PAGES) { open = free.shift(); used = 0; }
    drop(p); live[open].add(p); where.set(p, open); used++; programs++;
  };
  const write = (p) => {
    while (free.length < 2) {                 // clean the block with the fewest valid pages
      let v = -1;
      for (let b = 0; b < BLOCKS; b++)
        if (b !== open && !free.includes(b) && (v < 0 || live[b].size < live[v].size)) v = b;
      for (const q of [...live[v]]) program(q);
      free.push(v);
    }
    program(p);
  };
  for (let p = 0; p < logical; p++) write(p);                          // fill
  if (trim) for (let p = logical / 2; p < logical; p++) drop(p);       // delete is announced
  const before = programs; let x = 1;
  for (let i = 0; i < 40000; i++) { x = (x * 48271) % 2147483647; write(x % (logical / 2)); }
  return ((programs - before) / 40000).toFixed(1);
}
for (const logical of [3840, 3072])
  console.log(`${4096 - logical} spare pages: no TRIM ${amplification(logical, false)}, TRIM ${amplification(logical, true)}`);
// 256 spare pages: no TRIM 7.5, TRIM 1.2
// 1024 spare pages: no TRIM 1.6, TRIM 1.1
```

Linux offers two ways to send TRIM. The mount option `discard` sends it as blocks are freed; ext4 leaves it off by default. The command `fstrim` sends it in one batch for all free space. Its manual says once a week is enough for most desktops and servers, and many distributions run it from a systemd timer. Windows supports TRIM on NTFS and ReFS; macOS needs `trimforce` to enable it on some non-Apple drives.

```bash
# Documentation-derived from fstrim(8). Needs root.
fstrim -v /                       # trim the file system mounted on /
# Prints the number of bytes passed down as trimmable: an upper bound,
# not the amount the drive really had to discard.
```

> **Warning**
>
> TRIM is only as good as the drive's firmware. Some drives (Crucial M500, Samsung 840 and 850 models) corrupted data with **queued** TRIM, and the Linux ATA driver keeps a block list for them. Keep drive firmware current, and keep backups.

Deleting a file on an SSD also does not promise that the bits are gone: old copies can stay in stale or spare pages. To protect data on a drive you give away, encrypt the whole disk from the start.

#### NVMe Queues and the Numbers That Matter

**SATA** drives are usually driven through an interface called **AHCI**, designed for spinning disks: one queue of 32 commands. **NVMe** is the protocol for SSDs on the PCIe bus. It allows up to 65,535 input/output queues with up to 65,536 commands each. Each CPU can have its own queue pair (one to submit, one for completions), so cores do not fight over one lock. These are limits of the standard: the Linux driver uses a queue depth of 1024 by default.

> **Diagram:** `t62-nvme` — NVMe Gives Each CPU Its Own Queue. AHCI: 4 CPUs → 1 queue of 32. NVMe: 4 CPUs → 4 queue pairs.

Typical orders of magnitude, which vary by drive and workload:

1. **Hard disk, random 4 KiB:** 5 to 10 ms or more, about 75 to 200 IOPS.
2. **SATA SSD:** around 0.5 ms per access.
3. **NVMe SSD:** 0.05 to 0.1 ms, and several hundred thousand IOPS with many requests in flight.

IOPS alone means little. State the block size, the read/write mix, the **queue depth** (requests in flight) and the latency. **Little's law** ties them together: requests in flight = IOPS × latency. At 10,000 IOPS and 5 ms, 50 requests are in flight. Sequential and large requests are still faster than small random ones on SSDs, because of internal parallelism and less garbage collection.

Linux shows what a drive claims about itself under `/sys/block`. On the course's test machine the disk is virtual:

```bash
cd /sys/block/vda/queue
for name in rotational logical_block_size physical_block_size discard_granularity zoned; do
  echo "$name $(cat $name)"
done
# rotational 1
# logical_block_size 512
# physical_block_size 4096
# discard_granularity 4096
# zoned none
```

`rotational 1` does not prove there is a spinning platter. It is only what this virtual device reports. A `discard_granularity` of 0 would mean no TRIM support.

The `zoned` line is for **shingled (SMR)** hard disks, whose tracks overlap, and for zoned SSDs: their **zones** must be written from start to end and reset before reuse.

#### When to Use It & How to Approach Problems with It

1. **"Compute the head movement."** Sort the queue, split it at the head, write the visit order, then add the gaps. State the direction and whether the return counts.
2. **"Which algorithm?"** Ask what matters: least movement (SSTF, LOOK), no starvation (SCAN family), or even waiting (C-SCAN, C-LOOK).
3. **"Why is this disk job slow?"** Count the accesses, not the bytes. Multiply by the latency for random reads; divide bytes by the transfer rate for sequential reads.
4. **"The SSD got slower."** Check free space, TRIM support and the timer, then the drive's health. Measure latency with `iostat -x` ([topic 63](#63-block-layer)).
5. **"Is it safe on disk?"** A different question from speed: see [topic 59](#59-durable-writes). Surviving a dead drive is [topic 64](#64-raid-and-data-integrity).
6. **Do not** write your own disk scheduler in an application. You cannot see the geometry. Make access sequential and batched instead.

- **Best Practice — Write sequentially and in batches.** `bookings.log` is append-only, which suits both kinds of drive.
- **Best Practice — Leave free space on SSDs and trim on a schedule.** The collector needs emptier blocks.
- **Anti-Pattern — Judging a drive by sequential MB/s.** A database doing small random reads never sees that figure.
- **Anti-Pattern — Treating delete as erase.** On flash, old copies can remain.

> **Tip**
>
> For a quick estimate on a hard disk, one random access costs about one hundredth of a second. 1,000 of them take about 10 seconds.

> **Interview**
>
> Expect: compute SSTF and SCAN by hand, say which can starve, explain why an SSD cannot overwrite in place, and say what TRIM and write amplification are. A strong answer adds that these scheduling algorithms matter little on NVMe, where Linux normally uses no scheduler.

### Questions

1. Trace the head for the textbook queue

The queue holds `98, 183, 37, 122, 14, 124, 65, 67`. The head is at cylinder 53 on a disk with cylinders 0 to 199. For FCFS, SSTF and LOOK (moving towards 0 first), give the order of service and the total head movement. Then say which you would pick if the queue kept refilling while the head worked.

#### 1. FCFS, Arrival Order **640 cylinders**

Picture the head obeying a list from top to bottom. Each step is the gap between two neighbours in the list.

```text
53 → 98 → 183 → 37 → 122 → 14 → 124 → 65 → 67
   45    85   146    85   108   110    59    2     total 640
```

It is fair and simple, and it crosses the disk again and again.

#### 2. SSTF, Nearest First **236, can starve**

At each stop, look left and right and take the closer request. From 53 the nearest is 65, not 37.

```text
53 → 65 → 67 → 37 → 14 → 98 → 122 → 124 → 183
   12    2    30   23   84    24     2     59     total 236
```

Watch-out: recompute distances after every move. With a refilling queue, far requests may wait without limit.

#### 3. LOOK, One Sweep Each Way **208, no starvation**

Split the queue at the head. Below it, in falling order: 37, 14. Above it, rising: 65 to 183. Visit the first group, turn, visit the second.

```text
53 → 37 → 14 → 65 → 67 → 98 → 122 → 124 → 183
   16    23   51    2    31   24     2     59     total 208
```

It is the shortest of the three here, and every sweep reaches both sides, so it is the one to pick. SCAN would go on to cylinder 0 first and total 236.

> **Interactive animation:** `t62-q-trace`

2. How long does `nightly` take to read 2 GB

At 02:00 `nightly` reads about 2 GB (take 2,000,000,000 bytes). Estimate the time on a 7200 rpm disk (9 ms seek, 150 MB/s) in two cases: one sequential read, and 4 KiB pieces scattered at random, one at a time. Then estimate the random case on an SSD with 0.1 ms per read.

#### 1. Divide Bytes by the Transfer Rate **Right only if sequential**

Picture one seek, one wait, then a long unbroken stream under the head.

```text
2,000,000,000 B / 150,000,000 B/s = 13.3 s
```

This is the tempting answer for every case. It ignores where the data lies.

#### 2. Count the Accesses **About 1.8 hours**

Each random piece pays seek plus rotation again. Count the pieces, then multiply.

```javascript
const pieces = 2e9 / 4096;
const hddSeconds = (pieces * 13.19) / 1000;    // one at a time
const ssdSeconds = (pieces * 0.1) / 1000;
console.log(Math.round(pieces), "reads");                        // 488281 reads
console.log((hddSeconds / 3600).toFixed(1), "hours on the HDD"); // 1.8 hours on the HDD
console.log(Math.round(ssdSeconds), "seconds on the SSD");       // 49 seconds on the SSD
```

- **Tip:** the SSD does better still with many reads in flight. By Little's law, 32 in flight at 0.1 ms would be 320,000 IOPS, if the latency held. It rises in practice.
- **Tip:** the page cache and readahead can turn many small sequential reads into a few large ones ([topic 14](#14-memory-in-practice)).

3. One request waits for ever

A storage program on a hard disk sorts its own queue by SSTF. Users report that most reads finish quickly, but a read at cylinder 183 sometimes hangs for minutes. The head is at 53, and requests keep arriving for cylinders 50 and 60. Explain the symptom and fix it.

#### 1. Keep SSTF and Add a Faster Disk **Still starves**

The reasoning is that shorter service times drain the queue. But as long as one near request is waiting whenever the arm chooses, 183 is never nearest. Speed changes how fast the near ones are served, not the choice.

#### 2. Sweep in One Direction **Bounded wait**

Recognise the pattern: good average, terrible worst case, and the victims are far from the busy area. That is starvation by a greedy rule. A sweep fixes the order by direction, not by distance.

1. **Symptom:** high worst-case latency for blocks far from the hot area.
2. **Look:** log arrival and completion per cylinder; see which requests age.
3. **Cause:** SSTF always prefers the newcomer nearby.
4. **Fix:** LOOK or C-LOOK, or SSTF with a time limit that forces old requests out, which is the idea behind `mq-deadline`.

The simulation in Theory shows it: SSTF still waits after 1000 services, LOOK serves 183 second.

> **Interactive animation:** `t62-q-starve`

4. The SSD writes more slowly than it used to

lantern-01 has run for a year. The SSD is 90% full. Writing the backup in `nightly` has become much slower, and latency spikes appear while old backups are being deleted and new ones written. Nobody has ever configured TRIM on this file system. What do you check, what is the likely cause, and what do you change?

#### 1. Defragment the Disk **Wrong tool**

Defragmenting places a file's blocks next to each other to save seeks. An SSD has no seeks, and the FTL places data where it likes. Moving files around adds writes and wear.

#### 2. Trim and Free Space **Addresses the cause**

Picture the collector: it can only skip pages it knows are dead. Deleted backups look alive to the drive until a discard says otherwise.

```bash
# look first: do the queue limits allow discard at all?
cat /sys/block/vda/queue/discard_granularity   # 4096   (on the test machine; 0 means no TRIM)
```

1. **Check** `lsblk --discard`, `df -h /`, and whether `fstrim.timer` is active (`systemctl status fstrim.timer`).
2. **Cause:** likely high write amplification. The disk is nearly full and freed space was never reported.
3. **Fix:** run `fstrim -v /` once, enable the weekly timer, and keep more space free by pruning old backups.
4. **Confirm:** compare write latency (`iostat -x`) before and after. If nothing changes, look at the drive's health data and firmware.

- **Watch-out:** this is a diagnosis to test, not a certainty. A worn or failing drive can also be slow.

> **Interactive animation:** `t62-q-trim`

---

<a id="unit-10"></a>

## Unit 10 — IPC, Security and Isolation

The full set of ways processes talk, how the kernel decides who may do what, how attacks on memory are blunted, and how containers and virtual machines are built from kernel parts.

---

<a id="71-signals-in-depth"></a>

## 71. Signals in Depth

### Theory

- **Cannot be caught, blocked or ignored** `SIGKILL, SIGSTOP` <!-- bad -->
- **Pending copies of one standard signal** `1` <!-- ok -->
- **Real-time signals** `34–64, queued` <!-- good -->
- **Exit status seen by a shell** `128 + n` <!-- ok -->

A **signal** is a small numbered message that the kernel attaches to a process or to one thread. [Topic 21](#21-signals) introduced the common ones. This topic is about the machinery: what happens between sending and handling, and which code is safe.

The one invariant: **sending and acting are two separate steps.** In between, the signal is **pending**. It is acted on when a thread that does not block it is about to return from the kernel to your code. For a standard signal (numbers 1 to 31) there is room for only one pending copy per number.

#### Generation, Pending, Masks and Queues

A signal goes through three stages.

1. **Generation.** `kill()`, a terminal key, a child that exits, a bad memory access or a timer creates the signal.
2. **Pending.** The kernel records it. It stays there while every eligible thread blocks it.
3. **Delivery.** The kernel applies the **disposition**: the default action, ignore, or your handler.

The **signal mask** is the set of signals a thread blocks. `sigprocmask()` changes it in a single-threaded program, `pthread_sigmask()` in a threaded one. Blocking does not discard a signal. It only delays it. `SIGKILL` and `SIGSTOP` cannot be blocked: the kernel silently leaves them out of the mask.

`/proc/<pid>/status` shows this state as hex bit masks, where bit `n - 1` stands for signal `n`.

1. `SigPnd` is pending for this thread, `ShdPnd` for the whole process.
2. `SigBlk` is blocked, `SigIgn` ignored, `SigCgt` caught by a handler.
3. `SigQ` is the number of queued signals for this user, then the limit.

**Standard signals do not queue.** Five sends while blocked leave one pending bit. **Real-time signals** (`SIGRTMIN` to `SIGRTMAX`, 34 to 64 with glibc) do queue. Each instance is kept, in send order, and lower numbers are delivered first. `sigqueue()` can attach one integer or pointer to each. Always write `SIGRTMIN + n`, never a literal number.

> **Diagram:** `t71-pending-bits` — One Bit for a Standard Signal, a Queue for a Real-Time One. Five sends while blocked → one `SIGUSR1`, five `SIGRTMIN` with values 1 to 5.

```c
#define _GNU_SOURCE
#include <signal.h>
#include <stdio.h>
#include <unistd.h>

static volatile sig_atomic_t usr1, rt, sum;
static void on_usr1(int s) { (void)s; usr1++; }
static void on_rt(int s, siginfo_t *i, void *u) { (void)s; (void)u; rt++; sum += i->si_value.sival_int; }

int main(void) {
    signal(SIGUSR1, on_usr1);
    struct sigaction sa = { .sa_sigaction = on_rt, .sa_flags = SA_SIGINFO };
    sigaction(SIGRTMIN, &sa, NULL);
    sigset_t set, old;
    sigemptyset(&set); sigaddset(&set, SIGUSR1); sigaddset(&set, SIGRTMIN);
    sigprocmask(SIG_BLOCK, &set, &old);              // hold both back
    for (int v = 1; v <= 5; v++) {
        kill(getpid(), SIGUSR1);
        sigqueue(getpid(), SIGRTMIN, (union sigval){ .sival_int = v });
    }
    sigprocmask(SIG_SETMASK, &old, NULL);            // unblock: now they arrive
    printf("SIGUSR1 handled %d\n", (int)usr1);       // SIGUSR1 handled 1
    printf("SIGRTMIN handled %d, sum of values %d\n", (int)rt, (int)sum); // SIGRTMIN handled 5, sum of values 15
    return 0;
}
```

The queue is not unlimited. `RLIMIT_SIGPENDING` caps the queued signals per real user. Beyond it, `sigqueue()` fails with `EAGAIN`. `kill()` can still leave one instance of a signal that is not yet pending. The limit is one of the resource limits of [topic 31](#31-credentials-and-limits).

```c
#define _GNU_SOURCE
#include <errno.h>
#include <signal.h>
#include <stdio.h>
#include <string.h>
#include <sys/resource.h>
#include <unistd.h>

int main(void) {
    struct rlimit lim = { 3, 3 };
    setrlimit(RLIMIT_SIGPENDING, &lim);
    if (getuid() == 0) setuid(54321);                // a user with nothing else queued
    sigset_t set;
    sigemptyset(&set); sigaddset(&set, SIGRTMIN);
    sigprocmask(SIG_BLOCK, &set, NULL);
    for (int i = 1; i <= 4; i++) {
        int r = sigqueue(getpid(), SIGRTMIN, (union sigval){ .sival_int = i });
        printf("send %d: %s\n", i, r == 0 ? "queued" : strerror(errno));
    }
    // send 1: queued
    // send 2: queued
    // send 3: queued
    // send 4: Resource temporarily unavailable
    return 0;
}
```

#### Installing a Handler with sigaction

`sigaction()` sets the disposition of one signal for the **whole process**. It takes the handler, a mask of extra signals to block while the handler runs, and flags.

1. `SA_RESTART` restarts some interrupted system calls (see below).
2. `SA_SIGINFO` gives the handler a `siginfo_t`: who sent it (`si_pid`, `si_uid`), why (`si_code`), and the `sigqueue` value.
3. `SA_RESETHAND` puts the default action back as the handler is entered, so it runs once. A second Ctrl-C then kills a stuck program.
4. `SA_NODEFER` allows the same signal to interrupt its own handler. Without it, the signal stays blocked until the handler returns.
5. `SA_ONSTACK` runs the handler on a spare stack set up with `sigaltstack()`.
6. `SA_NOCLDWAIT` (for `SIGCHLD`) stops dead children from becoming zombies. `SA_NOCLDSTOP` silences notices about stopped children.

The older `signal()` call is a trap. Its meaning differs between systems. With System V behaviour the handler is reset after one delivery. With BSD behaviour it stays and calls restart. glibc's function gives BSD behaviour by default, the raw Linux system call does not. Use `signal()` only to set `SIG_DFL` or `SIG_IGN`.

```c
#define _GNU_SOURCE
#include <signal.h>
#include <stdio.h>
#include <unistd.h>

static volatile sig_atomic_t from_self;
static void on_int(int s, siginfo_t *i, void *u) {
    (void)s; (void)u;
    from_self = (i->si_pid == getpid() && i->si_code == SI_USER);
}

int main(void) {
    struct sigaction sa = { .sa_sigaction = on_int, .sa_flags = SA_SIGINFO | SA_RESETHAND };
    sigemptyset(&sa.sa_mask);
    sigaction(SIGINT, &sa, NULL);
    kill(getpid(), SIGINT);
    printf("sent by myself with kill: %d\n", (int)from_self);   // sent by myself with kill: 1
    struct sigaction now;
    sigaction(SIGINT, NULL, &now);                              // ask, do not change
    printf("back to default: %d\n", now.sa_handler == SIG_DFL); // back to default: 1
    return 0;
}
```

#### What a Handler May Do

A handler can interrupt your program **between any two instructions**, even in the middle of `malloc()` or `printf()`. If the handler calls the same function, it sees half-updated data or waits for a lock that the interrupted code holds. So a handler may call only **async-signal-safe** functions. POSIX keeps the list.

1. **Safe:** `write`, `read`, `open`, `close`, `_exit`, `kill`, `sigaction`, `waitpid`, `execve`, `sem_post`, `_Fork`.
2. **Not safe:** `printf`, `malloc`, `free`, `syslog`, `exit`, any pthread mutex call. POSIX.1-2024 also removed `fork` from the safe list.
3. **`errno`:** save it on entry and restore it before returning. A failing call in the handler would otherwise change what the interrupted code sees.
4. **Shared flags:** use `volatile sig_atomic_t`. POSIX.1-2024 also allows lock-free atomics.

The safest handler does almost nothing and hands the work to the main loop.

1. **Set a flag** and test it in the loop. Simple, but a signal that arrives just before a blocking call is noticed late.
2. **Self-pipe trick:** the handler writes one byte to a non-blocking pipe. The loop watches the pipe with `poll()` next to its sockets. [Topic 65](#65-io-models) covers `poll`.
3. **`signalfd` (Linux):** block the signals, then read them as records from a file descriptor. No handler at all. It cannot take faults such as `SIGSEGV`.

> **Diagram:** `t71-self-pipe` — The Handler Only Writes a Byte. `SIGTERM` → handler → pipe → `poll()` wakes → normal code does the work.

```c
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <poll.h>
#include <signal.h>
#include <stdio.h>
#include <unistd.h>

static int fds[2];
static void on_term(int s) {
    int saved = errno;                      // keep the interrupted code's errno
    unsigned char b = (unsigned char)s;
    if (write(fds[1], &b, 1) < 0) { /* pipe full: a wake-up is already waiting */ }
    errno = saved;
}

int main(void) {
    pipe2(fds, O_NONBLOCK | O_CLOEXEC);
    struct sigaction sa = { .sa_handler = on_term, .sa_flags = SA_RESTART };
    sigaction(SIGTERM, &sa, NULL);
    raise(SIGTERM);
    struct pollfd p = { .fd = fds[0], .events = POLLIN };
    while (poll(&p, 1, 1000) < 0 && errno == EINTR) { }
    unsigned char b = 0;
    read(fds[0], &b, 1);
    printf("main loop got signal %d\n", b); // main loop got signal 15
    return 0;
}
```

```c
#define _GNU_SOURCE
#include <signal.h>
#include <stdio.h>
#include <sys/signalfd.h>
#include <unistd.h>

int main(void) {
    sigset_t set;
    sigemptyset(&set); sigaddset(&set, SIGTERM);
    sigprocmask(SIG_BLOCK, &set, NULL);        // block first, or the default action kills us
    int fd = signalfd(-1, &set, SFD_CLOEXEC);
    kill(getpid(), SIGTERM);
    struct signalfd_siginfo info;
    ssize_t n = read(fd, &info, sizeof info);
    printf("read %zd bytes, signal %u\n", n, info.ssi_signo); // read 128 bytes, signal 15
    return 0;
}
```

> **Warning**
>
> This mistake reached production. The **regreSSHion** bug (CVE-2024-6387) was an OpenSSH server whose `SIGALRM` handler, run when a login took too long, called `syslog()`, which is not async-signal-safe. The race allowed remote code execution on glibc Linux. It affected versions 8.5p1 to 9.7p1 and was fixed in 9.8p1.

> **Interactive animation:** `t71-delivery`

#### Interrupted System Calls and EINTR

When a handler runs while a thread sleeps in a system call, the call is either **restarted** or fails with `EINTR` ("interrupted"). `SA_RESTART` chooses, but not for every call.

1. **Restarted with `SA_RESTART`:** `read` and `write` on pipes, terminals and sockets without a timeout, `wait`, `open` of a FIFO, `flock`, mutex and semaphore waits.
2. **Never restarted:** `poll`, `select`, `epoll_wait`, `nanosleep`, `sigwaitinfo`, `pause`, and socket calls with a receive or send timeout.
3. **A Linux quirk:** `epoll_wait` and some others can also return `EINTR` after a stop and `SIGCONT`, with no handler at all.

So every program that installs handlers needs a retry loop around the second group. If a `read` or `write` already moved some data, it returns the shorter count instead, so loop for that too.

> **Diagram:** `t71-eintr` — SA_RESTART Helps read() but Not poll(). Same signal, same handler: `read` carries on, `poll` returns `EINTR`.

```c
#define _GNU_SOURCE
#include <errno.h>
#include <poll.h>
#include <signal.h>
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

static int out;
static void on_alarm(int s) { (void)s; write(out, "x", 1); } // gives read() its data

int main(void) {
    int p[2], q[2];
    pipe(p); pipe(q);
    out = p[1];
    struct sigaction sa = { .sa_handler = on_alarm, .sa_flags = SA_RESTART };
    sigaction(SIGALRM, &sa, NULL);
    char c;
    alarm(1);
    printf("read returned %zd\n", read(p[0], &c, 1));        // read returned 1
    alarm(1);
    struct pollfd f = { .fd = q[0], .events = POLLIN };      // nothing ever arrives here
    int r = poll(&f, 1, 3000);
    printf("poll returned %d, EINTR %d\n", r, errno == EINTR); // poll returned -1, EINTR 1
    return 0;
}
```

#### Threads, fork and exec

The disposition belongs to the process. The mask belongs to each thread. That leads to two kinds of signal.

1. **Process-directed** (`kill`, `sigqueue`, most kernel notices): the kernel gives it to any one thread that does not block it. You cannot predict which.
2. **Thread-directed** (`tgkill`, `pthread_kill`, a fault such as `SIGSEGV`): it goes to that thread only.
3. **Default actions hit everyone.** A default terminate or stop action applies to the whole process, even if one thread received the signal.

The clean design for a threaded server: block the signals in `main` **before** creating threads, since new threads inherit the mask. Then one **signal thread** waits with `sigwait()`. It runs ordinary code, so it may lock mutexes and log.

> **Diagram:** `t71-threads` — One Thread Takes the Signals, the Others Never Do. All block `SIGTERM`; the signal stays pending until the `sigwait` thread takes it.

```c
#include <pthread.h>
#include <signal.h>
#include <stdio.h>
#include <unistd.h>

static void *signal_thread(void *arg) {
    int sig;
    sigwait((sigset_t *)arg, &sig);             // takes a pending signal, no handler
    printf("signal thread took %d\n", sig);     // signal thread took 15
    return NULL;
}

int main(void) {
    static sigset_t set;
    sigemptyset(&set); sigaddset(&set, SIGTERM);
    pthread_sigmask(SIG_BLOCK, &set, NULL);     // before pthread_create
    pthread_t t;
    pthread_create(&t, NULL, signal_thread, &set);
    kill(getpid(), SIGTERM);                    // aimed at the process
    pthread_join(t, NULL);
    printf("main was not interrupted\n");       // main was not interrupted
    return 0;
}
```

Across `fork()` and `execve()` (see [topic 29](#29-process-creation-in-depth)) the rules are these.

1. **fork** copies dispositions and the mask. The child starts with no pending signals and no timers.
2. **exec** resets caught signals to the default, because the handler code is gone. Ignored signals stay ignored. The mask and pending signals survive.
3. **Trap:** a shell without job control starts background commands with `SIGINT` and `SIGQUIT` ignored. A server that only inherits dispositions then ignores them. A blocked signal is inherited too, so unblock before you exec a helper.

#### Sending Signals and Who May

1. `kill(pid, sig)`: a positive `pid` is one process. `0` is the sender's process group. A value below `-1` is the group `-pid`. `-1` is every process you may signal, except PID 1.
2. `kill(pid, 0)` sends nothing. It only checks that the target exists and that you may signal it. A zombie still counts as existing.
3. `tgkill(pid, tid, sig)` targets one thread. `raise()` targets the caller. `sigqueue()` adds a value.
4. **Permission:** you need the `CAP_KILL` capability, or your real or effective user ID must match the target's real or saved user ID. `SIGCONT` is also allowed within one session.
5. **PID reuse:** a stored PID can later name a different process. A **pidfd**, a file descriptor that refers to one process, avoids this ([topic 29](#29-process-creation-in-depth)).

On lantern-01, Bruno (UID 1003) cannot signal `boxoffice`, which runs as `lantern` (UID 1001). Process groups and terminal keys belong to [topic 30](#30-sessions-and-job-control).

```javascript
const { spawn } = require("node:child_process");

const probe = (pid) => {
  try { process.kill(pid, 0); return "exists, may signal"; }
  catch (e) { return e.code; }                  // ESRCH: no such process. EPERM: not yours
};

const child = spawn("sleep", ["5"]);
child.on("spawn", () => {
  console.log(probe(child.pid));                // exists, may signal
  child.kill("SIGTERM");
});
child.on("exit", (code, signal) => {
  console.log(code, signal);                    // null SIGTERM
  console.log(probe(child.pid));                // ESRCH
});
```

#### Children, Faults and Timers

**SIGCHLD** arrives when a child exits, stops or continues. The default is to do nothing, yet the child stays a zombie until you `wait` for it. Because several exits can merge into one signal, reap in a loop: `while (waitpid(-1, &st, WNOHANG) > 0)`. Question 1 shows why. Setting `SIGCHLD` to `SIG_IGN` also prevents zombies, but then you cannot read exit codes.

**SIGSEGV and SIGBUS** are faults from the CPU, delivered to the thread that caused them. `si_addr` holds the bad address.

1. `SEGV_MAPERR`: nothing is mapped there.
2. `SEGV_ACCERR`: it is mapped, but the access is not allowed, such as a write to read-only memory.
3. `BUS_ADRERR`: the address has no backing, such as a mapped file page past the end of the file.

After a stack overflow there is no stack left for the handler, so it needs `SA_ONSTACK` with `sigaltstack()`. Do not ignore a hardware fault: POSIX leaves the result undefined. Log and die. Core dumps are in [topic 80](#80-crashes-and-hangs).

**Timers** can send signals too.

1. `alarm(s)` and `setitimer(ITIMER_REAL)` share one timer and send `SIGALRM`. `ITIMER_VIRTUAL` and `ITIMER_PROF` count CPU time.
2. POSIX calls `setitimer` obsolete. Use `timer_create()`: many timers, a clock of your choice, and a signal or thread of your choice.
3. A timer has at most one signal queued. `timer_getoverrun()` says how many expiries were merged.
4. `fork` does not copy timers. `exec` deletes `timer_create` timers but keeps `alarm` and interval timers.

[Topic 77](#77-time-and-clocks) covers clocks.

#### Node.js and Windows

In Node, `process.on("SIGTERM", …)` looks like any event. Underneath, a small C handler in libuv writes to a pipe that the event loop watches, the self-pipe trick again. So your listener may run any JavaScript.

1. A listener runs only when the loop is free. A long synchronous loop delays it. A listener alone does not keep the process alive.
2. Adding a `SIGTERM` or `SIGINT` listener removes the default exit. Your listener must end the process.
3. `SIGUSR1` starts the debugger (the **inspector**) on port 9229. `--disable-sigusr1` turns that off. Never expose that port.
4. `SIGPIPE` is ignored, so you get an `EPIPE` error. `SIGKILL` and `SIGSTOP` listeners throw. Listeners for `SIGSEGV`, `SIGBUS`, `SIGFPE` and `SIGILL` are unsafe. Worker threads get no signal events.
5. **PID 1** in a container only receives signals it has handlers for. Node installs its own `SIGTERM` handler that re-raises with the default action, which the kernel drops for PID 1. Without your own listener, `docker stop` waits its 10 s and then sends `SIGKILL`. Add a listener, or run with `--init`.

Signals still merge while pending, even in Node.

```javascript
const { spawn } = require("node:child_process");
const fs = require("node:fs");

const code = `let n = 0; process.on("SIGUSR2", () => n++);
process.on("SIGTERM", () => { console.log("listener ran", n, "time(s)"); process.exit(); });
setInterval(() => {}, 1000); console.log("ready");`;
const child = spawn(process.execPath, ["-e", code]);
const state = () => fs.readFileSync(`/proc/${child.pid}/status`, "utf8").match(/State:\s+(\w)/)[1];

child.stdout.once("data", () => {
  child.kill("SIGSTOP");
  const t = setInterval(() => {
    if (state() !== "T") return;                        // wait until it is stopped
    clearInterval(t);
    for (let i = 0; i < 100; i++) child.kill("SIGUSR2"); // 100 sends, one pending bit
    child.kill("SIGCONT");
    child.stdout.on("data", (d) => process.stdout.write(d)); // listener ran 1 time(s)
    setTimeout(() => child.kill("SIGTERM"), 300);
  }, 10);
});
```

**Windows has no Unix signals.** A console program registers a handler with `SetConsoleCtrlHandler` for Ctrl+C, Ctrl+Break, window close, logoff and shutdown. The system runs it in a new thread. After a close event you have about 5 seconds. CPU faults are handled by **Structured Exception Handling** (SEH), with `__try` and `__except` in Microsoft's C compiler. In Node on Windows, `process.kill()` with `SIGTERM`, `SIGINT` or `SIGKILL` ends the target at once. macOS has BSD signals. `signalfd` is Linux only.

> **Analogy** 📬
>
> **Picture it — a row of flags on a mailbox**
>
> Each standard signal has one flag. Raising a raised flag changes nothing. Real-time signals are numbered letters in a tray: each one is kept. The mask is a lid over some flags: they stay up, unread, until you lift it. In your head, track three things per signal: blocked, pending, disposition.

#### When to Use It & How to Approach Problems with It

Recognise a signal problem by these shapes: "it will not stop", "it stopped by itself", "a call failed for no reason", "zombies pile up", "it hangs once a week".

1. **Ask which number.** A shell status of 139 is `SIGSEGV`, 143 is `SIGTERM`, 137 is `SIGKILL` (which does not say who sent it).
2. **Read the three states.** `grep Sig /proc/<pid>/status` shows blocked, ignored and caught.
3. **Watch delivery.** `strace -p <pid> -e trace=%signal` prints the sender and the signal.
4. **Design the handler.** Set a flag or write a byte. In threaded code, use a `sigwait` thread.
5. **Handle the after-effects.** Retry on `EINTR`, reap in a loop, restore `errno`.

Do not use signals to move data or to count events. Use a pipe or a socket ([topic 69](#69-pipes-fifos-unix-sockets)). For "please reload" or "please stop", a signal is right.

- **Strength — Always deliverable.** A signal reaches a process that is not reading anything.
- **Weakness — Merges.** Standard signals cannot count events.
- **Best Practice — One place for signals.** A `signalfd` or `sigwait` thread keeps handlers out of the design.
- **Anti-Pattern — Work in the handler.** Logging or allocating there works in tests and hangs in production.

> **Key idea**
>
> Sending only marks a signal as pending. A thread acts on it later, and a standard signal can be pending only once.

> **Tip**
>
> To see whether a stuck process is ignoring your signal, compare bit `n - 1` in `SigIgn` and `SigBlk` before you reach for `kill -9`.

> **Interview**
>
> Expect: why is `printf` unsafe in a handler, what happens to handlers across `fork` and `exec`, are signals queued, and how do you handle them in a threaded server.

### Questions

1. Why are there still zombies after the SIGCHLD handler ran?

A supervisor blocks `SIGCHLD` while it starts three ticket workers. All three exit before it unblocks the signal. Its handler calls `waitpid()`. The programs below use `waitid` with `WNOWAIT`, which waits until a child is dead without collecting it. That way all three exits happen before the unblock, every time. How many times does the handler run, and how many children are left as zombies?

#### 1. One Wait Per Signal **Leaves two zombies**

It is tempting to read one signal as one dead child. Picture three flags raised on the same mailbox slot: there is only one slot, so the handler runs once.

```c
#include <signal.h>
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

static volatile sig_atomic_t runs, reaped;
static void on_chld(int s) { (void)s; runs++; if (waitpid(-1, NULL, WNOHANG) > 0) reaped++; }

int main(void) {
    signal(SIGCHLD, on_chld);
    sigset_t set;
    sigemptyset(&set); sigaddset(&set, SIGCHLD);
    sigprocmask(SIG_BLOCK, &set, NULL);
    pid_t kid[3];
    for (int i = 0; i < 3; i++) if ((kid[i] = fork()) == 0) _exit(0);
    siginfo_t info;
    for (int i = 0; i < 3; i++) waitid(P_PID, kid[i], &info, WEXITED | WNOWAIT); // all dead, none reaped
    sigprocmask(SIG_UNBLOCK, &set, NULL);
    printf("handler runs %d, reaped %d\n", (int)runs, (int)reaped); // handler runs 1, reaped 1
    return 0;
}
```

- **Watch out:** this passes a test with one child at a time and fails under load.

#### 2. Reap Until Empty **Reaps all three**

Read the signal as "at least one child changed". Keep collecting until `waitpid` has nothing left.

```c
#include <errno.h>
#include <signal.h>
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

static volatile sig_atomic_t runs, reaped;
static void on_chld(int s) {
    (void)s; int saved = errno; runs++;
    while (waitpid(-1, NULL, WNOHANG) > 0) reaped++;   // loop: exits merge
    errno = saved;
}

int main(void) {
    signal(SIGCHLD, on_chld);
    sigset_t set;
    sigemptyset(&set); sigaddset(&set, SIGCHLD);
    sigprocmask(SIG_BLOCK, &set, NULL);
    pid_t kid[3];
    for (int i = 0; i < 3; i++) if ((kid[i] = fork()) == 0) _exit(0);
    siginfo_t info;
    for (int i = 0; i < 3; i++) waitid(P_PID, kid[i], &info, WEXITED | WNOWAIT);
    sigprocmask(SIG_UNBLOCK, &set, NULL);
    printf("handler runs %d, reaped %d\n", (int)runs, (int)reaped); // handler runs 1, reaped 3
    return 0;
}
```

- **Tip:** the loop costs one extra `waitpid` call and works for any number of exits.

> **Interactive animation:** `t71-q-reap`

2. What is pending after these six sends?

A process blocks `SIGINT`, `SIGTERM`, `SIGRTMIN` (34) and `SIGRTMIN+1` (35). It then receives, in this order:

```text
SIGTERM
SIGRTMIN+1  value 7
SIGINT
SIGTERM
SIGRTMIN    value 3
SIGRTMIN+1  value 8
```

What does `ShdPnd` show, how many deliveries follow the unblock, and in what order do the real-time values arrive?

#### 1. Count Every Send **Predicts six, wrong**

The tempting answer is six deliveries in send order. It forgets that the second `SIGTERM` finds its bit already set, and that real-time order goes by number before send time.

#### 2. Bits Plus Queues **Five deliveries: 3, 7, 8**

Picture one bit for each standard signal and one queue for each real-time number.

1. `SIGINT` (2) sets bit 1: `0x2`. `SIGTERM` (15) sets bit 14: `0x4000`. The second `SIGTERM` is merged.
2. `SIGRTMIN` (34) sets bit 33: `0x200000000`. `SIGRTMIN+1` sets bit 34: `0x400000000`.
3. The sum is `0000000600004002`.
4. Deliveries: `SIGINT` once, `SIGTERM` once, then 34 (value 3), then 35 (value 7, value 8). Total 5. Linux delivers standard signals before real-time ones; the order between `SIGINT` and `SIGTERM` is not promised.

```c
#define _GNU_SOURCE
#include <signal.h>
#include <stdio.h>
#include <string.h>
#include <unistd.h>

static volatile sig_atomic_t n, vals[4], m;
static void on_sig(int s, siginfo_t *i, void *u) {
    (void)u; n++;
    if (s >= SIGRTMIN) vals[m++] = i->si_value.sival_int;
}

int main(void) {
    int sig[] = { SIGTERM, SIGRTMIN + 1, SIGINT, SIGTERM, SIGRTMIN, SIGRTMIN + 1 };
    int val[] = { 0, 7, 0, 0, 3, 8 };
    struct sigaction sa = { .sa_sigaction = on_sig, .sa_flags = SA_SIGINFO };
    sigfillset(&sa.sa_mask);                       // one handler at a time, in order
    sigset_t set;
    sigemptyset(&set);
    for (int i = 0; i < 6; i++) { sigaction(sig[i], &sa, NULL); sigaddset(&set, sig[i]); }
    sigprocmask(SIG_BLOCK, &set, NULL);
    for (int i = 0; i < 6; i++) sigqueue(getpid(), sig[i], (union sigval){ .sival_int = val[i] });
    char line[256];
    FILE *f = fopen("/proc/self/status", "r");
    while (fgets(line, sizeof line, f)) if (!strncmp(line, "ShdPnd", 6)) fputs(line, stdout);
    // ShdPnd:	0000000600004002
    sigprocmask(SIG_UNBLOCK, &set, NULL);
    printf("deliveries %d, values %d %d %d\n", (int)n, (int)vals[0], (int)vals[1], (int)vals[2]); // deliveries 5, values 3 7 8
    return 0;
}
```

- **Watch out:** the handler's mask is full here, so handlers cannot nest and record values out of order.

> **Interactive animation:** `t71-q-pending`

3. Why does the server freeze once in a long while?

A C helper beside `boxoffice` logs from its `SIGHUP` handler with `printf()`. Once in many reloads it stops answering. `State` is `S`, CPU use is zero, and `kill -HUP` does nothing more.

```text
grep -E 'State|Sig' /proc/<pid>/status    (sleeping; SigCgt includes HUP)
gdb -p <pid>, then: thread apply all bt   (handler frame on top of a lock wait inside stdio or malloc)
```

#### 1. Lock in the Handler **Deadlocks on itself**

The signal arrived while the same thread held an internal lock. The handler asks for that lock and waits for code that cannot run until the handler returns. The program below shows the trap with its own mutex and uses `trylock` so that it does not hang.

```c
#include <pthread.h>
#include <signal.h>
#include <stdio.h>

static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;
static volatile sig_atomic_t busy;
// Demonstration only: mutex calls are not async-signal-safe.
static void on_hup(int s) { (void)s; busy = (pthread_mutex_trylock(&lock) != 0); }

int main(void) {
    signal(SIGHUP, on_hup);
    pthread_mutex_lock(&lock);     // like the lock inside printf or malloc
    raise(SIGHUP);                 // the signal lands while we hold it
    pthread_mutex_unlock(&lock);
    printf("handler found the lock busy: %d (a plain lock would hang)\n", (int)busy);
    // handler found the lock busy: 1 (a plain lock would hang)
    return 0;
}
```

- **Watch out:** the failure needs bad timing, so a thousand test reloads can all pass.

#### 2. Flag, Then Log Outside **Safe and simple**

The handler records that a reload is wanted. The main loop does the logging, where no lock is half-held.

```c
#include <signal.h>
#include <stdio.h>
#include <unistd.h>

static volatile sig_atomic_t reload;
static void on_hup(int s) { (void)s; reload = 1; }   // nothing else

int main(void) {
    signal(SIGHUP, on_hup);
    raise(SIGHUP);
    if (reload) {                                    // ordinary code: printf is fine
        reload = 0;
        printf("reloading config\n");                // reloading config
    }
    return 0;
}
```

- **Tip:** if the loop sleeps in `poll`, add the self-pipe or `signalfd` so the wake-up is not missed.

4. How should a threaded C server shut down on SIGTERM?

A booking helper has a main thread and four workers that take `seatLock`. On `SIGTERM` it must finish current bookings, then exit 0. On lantern-01 the signal comes from the service manager or from Asha running `kill`. If the helper takes too long, the sender follows with `SIGKILL`, and a half-written booking can be left behind. The design must decide which thread sees the signal and how the other four learn about it.

#### 1. Handler on Any Thread **Unpredictable, needs retries**

With a plain handler, the kernel may pick any worker. That worker's blocking call returns `EINTR` or restarts, and the handler cannot lock anything to tell the others. It can only set a flag, and sleeping threads do not see it. You then need retry loops and wake-ups everywhere.

#### 2. One sigwait Thread **Predictable, normal code**

Block `SIGTERM` before creating threads. One thread waits for it, then tells the workers with a condition variable ([topic 10](#10-semaphores-and-condition-variables)). No handler is installed, so no worker's system call is interrupted and no code has to be async-signal-safe.

```c
#include <pthread.h>
#include <signal.h>
#include <stdio.h>
#include <unistd.h>

// Goal: stop 4 workers cleanly. Steps: block, start, sigwait, set flag, broadcast, join.
static pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;
static pthread_cond_t cv = PTHREAD_COND_INITIALIZER;
static int stopping, finished;

static void *worker(void *a) {
    pthread_mutex_lock(&m);
    while (!stopping) pthread_cond_wait(&cv, &m);   // a real worker also waits for jobs
    finished++;
    pthread_mutex_unlock(&m);
    return a;
}

int main(void) {
    sigset_t set;
    sigemptyset(&set); sigaddset(&set, SIGTERM);
    pthread_sigmask(SIG_BLOCK, &set, NULL);          // workers inherit this
    pthread_t t[4];
    for (int i = 0; i < 4; i++) pthread_create(&t[i], NULL, worker, NULL);
    kill(getpid(), SIGTERM);
    int sig;
    sigwait(&set, &sig);                             // main is the signal thread
    pthread_mutex_lock(&m);
    stopping = 1;
    pthread_cond_broadcast(&cv);                     // legal here, not in a handler
    pthread_mutex_unlock(&m);
    for (int i = 0; i < 4; i++) pthread_join(t[i], NULL);
    printf("signal %d, workers finished %d\n", sig, finished); // signal 15, workers finished 4
    return 0;
}
```

- **Tip:** set a time limit for the drain that is shorter than the grace period of your service manager.

---

<a id="74-namespaces-and-cgroups"></a>

## 74. Namespaces and Control Groups

### Theory

- **Namespace types** `8` <!-- ok -->
- **cgroup v2 trees** `1` <!-- great -->
- **PID and user nesting limit** `32` <!-- ok -->
- **cgroup v1 in systemd** `removed in 258` <!-- bad -->

A container is not an object inside the Linux kernel. It is an ordinary process with two kernel features applied to it.

1. A **namespace** gives a process its own private view of one kind of global thing: its own list of process IDs, its own network devices, its own host name. It answers "what can this process **see**?"
2. A **control group** (**cgroup**) is a named group of processes with limits and counters. It answers "how much can this group **use**?"

The invariant: every process is in exactly one namespace of each type, and in exactly one cgroup (of the v2 tree). A child starts in the same ones as its parent. So whatever you set up before `fork()` also holds for everything the program starts.

On lantern-01 the worry is real. `nightly` reads 2 GB and burns 6 minutes of CPU. A bug in `ticketd` could start processes without end. Neither should be able to hurt `boxoffice` while Mira and Dev are booking seats.

> **Diagram:** `t74-two-questions` — Namespaces Limit Sight, cgroups Limit Use. `ticketd` → namespaces (what it sees) and cgroup (what it may use) → one kernel.

> **Analogy** 🎬
>
> **Picture it — booths and a fuse box**
>
> Give each worker a booth with frosted glass. Inside, the worker sees only their own desk and their own door numbers: that is a namespace. Then give each booth its own fuse in the fuse box. A booth that draws too much power trips its own fuse, not the whole building: that is a cgroup. The building, the wiring and the caretaker are still shared: that is the one kernel.

Track two things in your head for any process: its set of namespace IDs, and its path in the cgroup tree. The animation builds both for `ticketd`.

> **Interactive animation:** `t74-build-box`

#### The Eight Namespaces

Each type has a flag that you pass to `clone()`, `unshare()` or `setns()`.

1. **mount** (`CLONE_NEWNS`): the list of mounted file systems. It was the first one, hence the general-sounding name.
2. **UTS** (`CLONE_NEWUTS`): the host name and the NIS domain name.
3. **IPC** (`CLONE_NEWIPC`): System V IPC objects and POSIX message queues. POSIX shared memory lives in files under `/dev/shm`, so it follows the mount namespace instead.
4. **PID** (`CLONE_NEWPID`): process ID numbers.
5. **network** (`CLONE_NEWNET`): devices, IP stacks, ports, routes, firewall rules, and abstract [UNIX sockets](#69-pipes-fifos-unix-sockets).
6. **user** (`CLONE_NEWUSER`): user and group IDs, and capabilities (the pieces of root's power, see [access control](#72-access-control)).
7. **cgroup** (`CLONE_NEWCGROUP`): which part of the cgroup tree looks like the root.
8. **time** (`CLONE_NEWTIME`): offsets for the monotonic and boot-time clocks. It does **not** change the date and time of day.

Three calls work on them:

1. `clone()` starts a child inside new namespaces.
2. `unshare()` moves the caller into new ones. For PID and time, only children created afterwards move.
3. `setns()` joins an existing namespace through a file descriptor.

Creating any type needs the capability `CAP_SYS_ADMIN`, except the user namespace, which anyone may create.

Each process shows its membership as links in `/proc/<pid>/ns/`. Two processes are in the same namespace when the links show the same inode number. A namespace lives while a process is in it, or while an open file descriptor or a bind mount holds its link.

```javascript
// Run as root on the course's test machine.
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");

const kinds = ["cgroup", "ipc", "mnt", "net", "pid", "time", "user", "uts"];
const mine = kinds.map((k) => fs.readlinkSync(`/proc/self/ns/${k}`));
// The child gets new UTS, network and IPC namespaces, and nothing else.
const script = `for k in ${kinds.join(" ")}; do readlink /proc/self/ns/$k; done`;
const child = execFileSync("unshare", ["--uts", "--net", "--ipc", "sh", "-c", script],
  { encoding: "utf8" }).trim().split("\n");

kinds.forEach((k, i) => console.log(k.padEnd(6), child[i] === mine[i] ? "shared" : "new"));
// cgroup shared
// ipc    new
// mnt    shared
// net    new
// pid    shared
// time   shared
// user   shared
// uts    new
```

#### PID Namespaces and PID 1

The first process in a new PID namespace gets PID 1. It is the **init** of that namespace. The same process also has a different, ordinary PID in every namespace above it. PID namespaces form a tree, at most 32 deep. A process sees its own namespace and the ones below, never the ones above.

> **Diagram:** `t74-pid-tree` — One Process, Two Numbers. Host PID 4200 is PID 1 inside; its helper is 4210 outside and 2 inside.

PID 1 has three special duties and powers:

1. **It adopts orphans.** It must call `wait()` for them, or [zombies](#5-fork-exec-wait) pile up.
2. **Signals from inside are dropped unless it has a handler.** This includes `SIGKILL`. From an ancestor namespace, `SIGKILL` and `SIGSTOP` always work, and other signals again need a handler.
3. **When it exits, the kernel kills everything left in the namespace** with `SIGKILL`. A later `fork()` into that namespace fails with `ENOMEM`.

`ps` reads `/proc`, so a new PID namespace also needs a new `/proc` mount. `unshare --mount-proc` does that.

```bash
# Run as root. --fork is needed: only a child enters the new PID namespace.
unshare --pid --fork --mount-proc sh -c 'echo "my PID: $$"; ps -e -o pid=,comm='
# my PID: 1
#       1 sh
#       2 ps

# Without a handler, PID 1 ignores signals sent from inside, even KILL.
unshare --pid --fork sh -c 'kill -TERM 1; kill -KILL 1; echo "still alive"'
# still alive
```

#### User Namespaces and Rootless Containers

A new user namespace starts with a full set of capabilities for its creator. Those capabilities count **only inside it**: only for things owned by this namespace, or by namespaces created from it. The process cannot set the system clock, load a kernel module or mount a disk file system.

IDs are translated by a table in `/proc/<pid>/uid_map` and `gid_map`. Each line reads `inside-id outside-id length`. Each file can be written only once. An ID with no mapping shows up as **65534**, the overflow ID.

> **Diagram:** `t74-uid-map` — Root Inside Is an Ordinary User Outside. Map `0 1001 1`: inside UID 0 → host UID 1001; other owners show as 65534.

A normal user may map only their own ID. Ranges of IDs need the helpers `newuidmap` and `newgidmap`, which read `/etc/subuid`. A **rootless container** is built on this: "root" inside is an ordinary user outside, so a process that escapes the container has only that user's rights, unless it also exploits a kernel bug. Networking and storage then need user-space helpers.

```bash
# Run as root; setpriv first turns us into the unprivileged user 65534.
as_nobody="setpriv --reuid=65534 --regid=65534 --clear-groups"
$as_nobody unshare --user --map-root-user sh -c '
  echo "uid inside: $(id -u)"
  echo "map:$(tr -s " " </proc/self/uid_map)"
  stat -c "/etc/passwd owner looks like: %u" /etc/passwd
  hostname box 2>&1'
# uid inside: 0
# map: 0 65534 1
# /etc/passwd owner looks like: 65534
# hostname: you must be root to change the host name

# The old UTS namespace belongs to the host. One of our own works:
$as_nobody unshare --user --map-root-user --uts sh -c 'hostname box; hostname'   # box
```

User namespaces also widen the attack surface: an ordinary user can now reach kernel code that only root could reach before. Distributions limit this in different ways. `user.max_user_namespaces=0` turns them off. Ubuntu 24.04 sets `kernel.apparmor_restrict_unprivileged_userns=1`: an unprivileged program without an [AppArmor](#72-access-control) profile may create the namespace but is denied capabilities inside it.

#### Joining and Listing Namespaces

`nsenter` runs a command inside the namespaces of another process. It opens `/proc/<pid>/ns/...` and calls `setns()`. This is how you debug a container with the host's tools. `lsns` lists namespaces by reading `/proc`.

Reading `/proc` misses namespaces that no process is in. Linux 6.19 added the system call `listns()`. It returns namespace IDs, filtered by type and by owning user namespace. Without `CAP_SYS_ADMIN` you see only part of the list.

```bash
# Run as root. The background process gets its own host name.
before=$(hostname)
unshare --uts sh -c 'hostname ticket-box; exec sleep 3' &
pid=$!
sleep 0.5
echo "joined: $(nsenter --target $pid --uts hostname)"   # joined: ticket-box
[ "$(hostname)" = "$before" ] && echo "host unchanged"   # host unchanged
kill $pid; wait
```

#### cgroups v2: One Tree

cgroup v2 is a single tree of directories, usually mounted at `/sys/fs/cgroup`. `mkdir` creates a group. You move a process by writing its PID to the group's `cgroup.procs`; all its threads move with it. Every file is a setting or a counter.

A **controller** is the part of the kernel that shares out one resource:

1. `cpu`: `cpu.weight` (share under contention, default 100) and `cpu.max` (ceiling per period, default `max 100000`). See [CPU limits](#46-cpu-cgroups-and-sched-ext).
2. `memory`: `memory.high` slows the group down and reclaims hard; `memory.max` is the hard limit and can start the [OOM killer](#55-overcommit-and-oom) inside the group.
3. `io`: weights and limits for disk traffic.
4. `pids`: `pids.max`, a cap on the number of tasks.
5. `cpuset`: which CPUs and memory nodes the group may use.
6. `hugetlb` and `misc`: caps on huge pages and on a few scalar resources. `rdma` and `dmem` cover special devices.

No controller is enabled by default. `cgroup.controllers` lists what a group **can** hand on. Writing `+memory +pids` to `cgroup.subtree_control` enables them for the **children**, and only then do the children get `memory.*` and `pids.*` files. So a limit belongs to the parent: it is the parent's way of dividing its own resources.

Two rules follow:

1. **Top-down.** A group can pass on only what its parent passed to it. Every ancestor's limit still applies.
2. **No internal processes.** A non-root group cannot both hold processes and enable resource controllers for children. The write fails with `EBUSY`. So processes live in the leaves.

> **Diagram:** `t74-tree` — Processes Sit in the Leaves, Limits Apply Downwards. `lantern.slice` → `boxoffice.service`, `ticketd.service`, `nightly.service`.

```bash
# From documentation, not run: needs a pure v2 system and root.
cd /sys/fs/cgroup
mkdir lantern
echo "+memory +pids" > cgroup.subtree_control          # hand on from the root
echo "+memory +pids" > lantern/cgroup.subtree_control  # empty group: allowed
mkdir lantern/nightly
echo 2G > lantern/nightly/memory.max
echo 64 > lantern/nightly/pids.max
echo $$ > lantern/nightly/cgroup.procs                 # move this shell into the leaf
cat /proc/self/cgroup
# 0::/lantern/nightly
```

**Delegation** hands a subtree to a less privileged user: give them write access to the directory and to its `cgroup.procs`, `cgroup.threads` and `cgroup.subtree_control` files, but not to the limit files. To move a process they also need write access to `cgroup.procs` of the common ancestor of the old and new group, so nothing can leave the subtree. With the mount option `nsdelegate`, a cgroup namespace is such a boundary too.

Assign the group once, when a program starts. Moving a process later is fairly expensive, and memory it already used stays charged to the old group.

#### Task Limits, Freeze and Kill

`pids.max` counts **tasks**, which means threads as well as processes. When a `fork()` or `clone()` would pass the limit of the group or of any ancestor, it fails with `EAGAIN`. This contains a **fork bomb**, a program that keeps copying itself. [Per-user process limits](#31-credentials-and-limits) are no full defence, because they are not enforced for root. Moving a process **into** a full group is still allowed.

> **Diagram:** `t74-pids-limit` — The Tightest Ancestor Wins. Parent limit 4, child limit 20: the fourth `sleep` is refused.

```bash
# Run as root. The test machine uses cgroup v1: the pids controller has its own tree.
P=/sys/fs/cgroup/pids/lantern-demo-$$
mkdir -p $P/nightly
trap 'sleep 1.2; rmdir $P/nightly $P' EXIT
echo 4 > $P/pids.max              # parent limit
echo 20 > $P/nightly/pids.max     # the child asks for more
# The shell is task 1, so only 3 more fit.
sh -c "echo \$\$ > $P/nightly/cgroup.procs
  for i in 1 2 3 4 5 6; do sleep 1 >/dev/null 2>&1 & echo started \$i; done" 2>&1 |
  sed 's/^sh: [0-9]*: /sh: /'
# started 1
# started 2
# started 3
# sh: Cannot fork
```

Every non-root v2 group also has three files that need no controller:

1. `cgroup.freeze` (Linux 5.2): write `1` to stop every process in the subtree, `0` to resume. A frozen process can still be killed.
2. `cgroup.kill` (Linux 5.14): write `1` to send `SIGKILL` to the whole subtree. Concurrent forks cannot slip through.
3. `cgroup.events`: holds `populated` (any live process below?) and `frozen`. You can watch it with `poll` or inotify instead of checking in a loop.

The test machine also mounts an almost empty v2 tree, so these three can be shown for real.

```bash
# Run as root. v2 tree of the test machine, mounted at /sys/fs/cgroup/unified.
G=/sys/fs/cgroup/unified/lantern-demo-$$
mkdir $G
trap 'rmdir $G' EXIT
sleep 30 & pid=$!
echo $pid > $G/cgroup.procs
show() { grep -E 'populated|frozen' $G/cgroup.events | tr '\n' ' '; echo; }
show                                    # populated 1 frozen 0
echo 1 > $G/cgroup.freeze; sleep 0.2
show                                    # populated 1 frozen 1
echo 1 > $G/cgroup.kill
wait $pid 2>/dev/null
echo "sleep ended with status $?"       # sleep ended with status 137
echo 0 > $G/cgroup.freeze; sleep 0.2
show                                    # populated 0 frozen 0
```

#### systemd: Services, Scopes and Slices

On most distributions [PID 1](#27-booting-in-depth) is systemd, and it manages the cgroup tree. Do not write into its groups by hand: each group should have a single writer. It has three unit types for groups:

1. **service**: processes that systemd starts itself.
2. **scope**: processes started by someone else and then grouped at run time, such as a login session.
3. **slice**: an inner node of the tree. It holds other units, never processes.

```ini
# /etc/systemd/system/nightly.service (documentation; the test machine has no systemd)
[Service]
ExecStart=/usr/bin/node /opt/lantern/nightly.js
User=lantern
Slice=lantern.slice
CPUWeight=20
MemoryHigh=1G
MemoryMax=2G
TasksMax=64
```

`systemd-run -p MemoryMax=200M -p CPUQuota=50% …` puts a one-off command under limits. `systemd-cgls` shows the tree and `systemd-cgtop` shows usage. A program that wants to manage sub-groups itself asks for `Delegate=yes`.

#### v1 and v2: What Changed

In **v1** each controller could have its own tree. A process could sit in a different place in each, threads of one process could be split, and the controllers could not cooperate. **v2** has one tree for all.

> **Diagram:** `t74-v1-v2` — v1 Has Many Trees, v2 Has One. `boxoffice` has one path per v1 controller, but a single path in v2.

1. systemd 256 treats v1 as obsolete. **systemd 258 removed it**.
2. The Linux kernel (7.4) still contains v1. It is deprecated, not removed. Since 6.11 the v1 memory controller, and since 6.12 the v1 cpuset controller, are build options that are off by default.
3. Check what a machine uses with `cat /proc/self/cgroup`. Pure v2 prints a single line that starts with `0::`. Numbered lines such as `8:pids:` are v1.

Other systems split the job differently. A Windows **job object** limits, counts and kills a group of processes, like a cgroup, but it does not give them a private view. FreeBSD **jails** build on `chroot` and also virtualise users, files and networking. macOS has the **App Sandbox**, which restricts what an app may access.

#### When to Use It & How to Approach Problems with It

Problem shapes this topic solves:

1. **"One program must not starve another."** Put them in separate cgroups. Choose a weight to share fairly, a limit to cap.
2. **"Stop this job and everything it started."** Use the cgroup (`cgroup.kill`), not one PID.
3. **"It works on the host but not in the container."** Compare namespaces, then cgroup limits.
4. **"Operation not permitted while creating a container."** Check capabilities, the user namespace rules and distribution restrictions.

The recipe:

1. Say which half is involved: **seeing** (namespace) or **using** (cgroup).
2. Find the process: `ls -l /proc/<pid>/ns` and `cat /proc/<pid>/cgroup`.
3. For limits, read the counters before the settings: `pids.events`, `memory.events`, `cpu.stat`.
4. Walk up the tree. An ancestor's limit may be the tight one.
5. To look from inside, use `nsenter`.

Do not treat namespaces plus cgroups as a security wall on their own. All containers share one kernel, and much of `/proc` still shows the host: `/proc/meminfo` reports the machine's memory, not the group's limit. Real containers add [more layers](#75-how-containers-work). For untrusted code, consider a [virtual machine](#76-virtualisation).

- **Strength — Cheap isolation.** No second kernel to boot. A contained process is still a normal process on the host.
- **Strength — Whole-subtree control.** Limits, accounting and killing cover every descendant.
- **Weakness — Shared kernel.** One kernel bug can cross every boundary.
- **Best Practice — Limit every service.** Set at least a task limit and a memory limit.
- **Anti-Pattern — Two managers.** Writing into cgroups that systemd owns gets your changes overwritten or confuses it.

> **Key idea**
>
> Namespaces decide what a process sees. cgroups decide what a group may use. Both are inherited by children, so the boundary holds for everything started inside it.

> **Tip**
>
> Exit status 137 means `SIGKILL`. Before you blame the program, read `memory.events` (v1: `memory.oom_control`) of its group for `oom_kill`.

> **Warning**
>
> `unshare --net` alone does not remount `/sys`, so `/sys/class/net` still lists the host's devices. Read `/proc/self/net/dev` instead. A new view needs the matching mounts.

> **Interview**
>
> Expect "namespaces versus cgroups", "is root in a container root on the host?" and "why does my container ignore `SIGTERM`?". Without a user namespace, container root is UID 0 on the host, held back only by capabilities, seccomp and security modules. With one, it is an ordinary user outside.

### Questions

1. Why does stopping ticketd in its container take so long?

`ticketd` runs as the first process of its own PID namespace, so it is PID 1 there. A deploy script runs inside the same namespace and sends `SIGTERM` to PID 1. It wants `ticketd` to finish its current ticket (40 ms of CPU) and exit. Nothing happens. The script waits, gives up, and someone outside has to kill the process with `SIGKILL`.

```text
namespace:  ticket-box
PID 1       node ticketd.js      (no signal code of its own)
PID 7       deploy.sh            runs: kill -TERM 1
```

#### 1. Rely on the Default Action **Signal is dropped**

Outside a container, `SIGTERM` ends a program that does not handle it. The tempting guess is that the same happens here. It does not: PID 1 of a namespace only receives signals from inside that it has set a handler for. Picture the kernel discarding the signal at the door.

```javascript
// Run as root. Node runs as PID 1 of a new PID namespace and signals itself.
const { execFileSync } = require("node:child_process");
const code = `
  process.kill(1, "SIGTERM");
  setTimeout(() => console.log("still running as PID " + process.pid), 100);
`;
process.stdout.write(execFileSync("unshare",
  ["--pid", "--fork", process.execPath, "-e", code], { encoding: "utf8" }));
// still running as PID 1
```

- **Watch out:** the same file works on your laptop, where it is not PID 1.

#### 2. Handle the Signal **Clean, immediate exit**

Install a handler. Now the signal is delivered, and the program chooses a clean order: stop taking jobs, finish the current one, exit. When PID 1 exits, the kernel kills anything left in the namespace.

```javascript
// Goal: exit cleanly on SIGTERM even as PID 1.
const { execFileSync } = require("node:child_process");
const code = `
  process.on("SIGTERM", () => {
    console.log("finish the ticket, then exit");
    process.exit(0);
  });
  process.kill(1, "SIGTERM");
  setTimeout(() => console.log("not reached"), 2000);
`;
process.stdout.write(execFileSync("unshare",
  ["--pid", "--fork", process.execPath, "-e", code], { encoding: "utf8" }));
// finish the ticket, then exit
// Cost: a few lines of code. A small init as PID 1 is the other choice.
```

- **Tip:** if the program cannot change, start it under a small init (`docker run --init`). The init is PID 1, forwards signals and collects orphans, and the program gets normal default actions as PID 2.

> **Interactive animation:** `t74-q-pid1`

2. Which user is this, really?

A rootless container for `ticketd` is created by the service account `lantern` (UID 1001). The helper `newuidmap` wrote this map:

```text
inside  outside  length
0       1001     1
1       100000   65535
```

Work out: (a) the host UID of container root; (b) the host UID of a file that container UID 33 creates; (c) what the container sees as the owner of a host file owned by `asha` (UID 1002).

#### 1. Apply the Table Line by Line **Two short lookups**

Find the line whose range holds the ID. Then add the offset from the start of that range. Going outwards you search the first column; going inwards you search the second. No matching line means "unmapped", shown as 65534.

```javascript
// Each line: [inside start, outside start, length].
const map = [[0, 1001, 1], [1, 100000, 65535]];

function translate(id, from, to) {
  for (const line of map) {
    const offset = id - line[from];
    if (offset >= 0 && offset < line[2]) return line[to] + offset;
  }
  return 65534; // unmapped: the overflow ID
}

console.log(translate(0, 0, 1));    // 1001     (a) container root
console.log(translate(33, 0, 1));   // 100032   (b) 100000 + (33 - 1)
console.log(translate(1002, 1, 0)); // 65534    (c) asha has no line
// Cost: one pass over at most 340 lines.
```

- **Watch out:** the second range starts at inside 1, so UID 33 is 32 steps in, not 33.
- **Tip:** an escape from this container acts on the host as UID 1001 or one of 100000–165534, never as UID 0.

> **Interactive animation:** `t74-q-uidmap`

3. Why does enabling the memory controller fail?

Mira's colleague Dev prepares limits on a pure cgroup v2 machine. A group `lantern` already holds `boxoffice` (PID 4100). He wants a child group for `ticketd` with its own memory limit.

```text
# mkdir /sys/fs/cgroup/lantern/ticketd
# echo +memory > /sys/fs/cgroup/lantern/cgroup.subtree_control
write error: Device or resource busy
```

The root already has `+memory` in its `cgroup.subtree_control`. What is wrong, and how do you fix it?

#### 1. Find the Internal Process **Move, then enable**

`EBUSY` on this file means the group has processes of its own. It cannot share a resource among children while it also uses that resource directly. Check with `cat lantern/cgroup.procs`, move every PID to a leaf, then enable.

```javascript
// A model of the two rules; it does not touch the real cgroup tree.
const lantern = { procs: [4100], children: { ticketd: [] }, control: [] };
const available = ["memory", "pids"]; // what the parent handed down

function enable(group, name) {
  if (!available.includes(name)) return "ENOENT";
  if (group.procs.length > 0) return "EBUSY";
  group.control.push(name);
  return "ok";
}

console.log(enable(lantern, "memory")); // EBUSY
lantern.children.boxoffice = lantern.procs.splice(0); // move to a new leaf
console.log(enable(lantern, "memory")); // ok
console.log(Object.keys(lantern.children).join(" ")); // ticketd boxoffice
```

- **Watch out:** a different error, `ENOENT`, means the controller is not listed in `cgroup.controllers`. Then fix the parent first.
- **Tip:** on a systemd machine, do not do this by hand. Put both services in a slice and set the limits in their unit files.

> **Interactive animation:** `t74-q-ebusy`

4. How do you stop the nightly job and all its helpers?

`nightly` (PID 5300) starts two helper processes to compress the backup. At 17:55 on Friday it is still running and tickets go on sale at 18:00. It must be stopped completely.

```text
nightly (5300)
 ├── gzip helper
 └── gzip helper
```

#### 1. Kill the Parent PID **Helpers survive**

`kill 5300` names one process. The helpers are separate processes. They are not killed with their parent. Another process adopts them, and they keep using CPU and disk. Picture cutting the trunk of the drawing above while both branches stay alive.

#### 2. Kill the cgroup **Nothing escapes**

If the job was started in its own group, every descendant is in it, however deep. One write reaches all of them, even ones being forked at that moment.

```bash
# Run as root, on the v2 tree of the test machine.
G=/sys/fs/cgroup/unified/lantern-job-$$
mkdir $G
trap 'rmdir $G' EXIT
# The "job" joins the group, then starts two helpers.
sh -c "echo \$\$ > $G/cgroup.procs; sleep 20 & sleep 20 & wait" &
job=$!
sleep 0.4
count() { wc -l < $G/cgroup.procs; }
echo "in the group: $(count)"                 # in the group: 3
kill $job; wait $job 2>/dev/null
echo "after killing the parent: $(count)"     # after killing the parent: 2
echo 1 > $G/cgroup.kill; sleep 0.3
echo "after cgroup.kill: $(count)"            # after cgroup.kill: 0
```

- **Tip:** under systemd, `systemctl stop nightly.service` acts on the service's whole group by default.
- **Watch out:** `SIGKILL` gives no chance to clean up. The backup must be [safe to interrupt](#59-durable-writes).

> **Interactive animation:** `t74-q-stop-job`

---

<a id="75-how-containers-work"></a>

## 75. How Containers Are Built

### Theory

- **A container is** `a process` <!-- great -->
- **Kernel** `shared with the host` <!-- bad -->
- **docker stop grace** `10 s` <!-- ok -->
- **Docker's default capabilities** `14 of 41` <!-- ok -->

A **container** is an ordinary Linux process that has been given a narrow view of the machine and a narrow set of powers. There is no "container" object in the kernel. `ps` on the host lists a containerised `ticketd` like any other program. It exists so that `boxoffice`, `ticketd` and their libraries can be shipped and limited separately, without a second operating system.

The invariant that makes it work: **every restriction is set up before the program starts, and the program cannot take it back.** Everything else on this page is one of four answers.

1. **What can it see?** [Namespaces](#74-namespaces-and-cgroups) give it its own process list, network, host name and mount table.
2. **How much can it use?** A [cgroup](#74-namespaces-and-cgroups) caps memory, CPU time and the number of tasks.
3. **Which files does it have?** A private root file system, normally built from image layers.
4. **What may it do?** Fewer capabilities, a system-call filter and a security-module profile.

> **Diagram:** `t75-four-answers` — A Container Is One Process With Four Settings. `ticketd` → namespaces, cgroup, root file system, reduced powers → the same host kernel.

> **Analogy** 🎬
>
> **Picture it — a projection booth with a locked hatch**
>
> Bruno works in a booth inside the cinema. He sees only the booth (namespaces), has a fixed power supply (cgroup), his own shelf of reels (root file system) and no master key (capabilities and filters). The booth still stands in the same building. If the building's walls fail, the booth fails with them.

In your head, draw one box for the host kernel and put every container on top of it as a plain process with four labels.

> **Interactive animation:** `t75-build`

#### Building One by Hand

The order matters, because each step needs a power that a later step removes.

1. **Create new namespaces** with `unshare` or `clone`: mount, PID, UTS (host name), IPC, network, cgroup, and optionally user.
2. **Make mounts private.** Otherwise a mount made inside can show up on the host.
3. **Assemble the root file system** and switch to it with `pivot_root`, then unmount the old root.
4. **Mount a fresh `/proc`** (and a minimal `/dev`), so tools list only the container's processes.
5. **Set the limits and drop the powers** (next two parts).
6. **`execve` the program.** It keeps everything set so far.

Why `pivot_root` and not `chroot`? `chroot` only changes where a path lookup starts. It is not a security boundary: a root process can walk out of it, and files opened earlier stay open. `pivot_root` swaps the root mount of the whole namespace, so the old tree can be unmounted and is then simply not there. It needs `CAP_SYS_ADMIN`, the new root must be a mount point, and it refuses shared mounts.

> **Diagram:** `t75-pivot` — pivot_root Removes the Old Tree, chroot Only Hides It. `chroot`: old tree still mounted. `pivot_root` + unmount: old tree gone from the namespace.

This script builds a working container from nothing but programs already on the machine. It was run on the course's test machine as root.

```bash
# goal: run a shell in new namespaces on a private root file system
# needs root. Steps: collect files, unshare, overlay, pivot_root, /proc, drop old root
B=$(mktemp -d)
mkdir -p $B/lower/{bin,proc,old} $B/upper $B/work $B/root
for p in bash ps mount umount ls hostname; do
  f=$(command -v $p); cp $f $B/lower/bin/
  for l in $(ldd $f | grep -o '/[^ ]*'); do      # the shared libraries it needs
    mkdir -p $B/lower$(dirname $l); cp -L $l $B/lower$l
  done
done
ln -s bash $B/lower/bin/sh

# the line "mount --make-rprivate /" stops our mounts leaking back to the host
unshare --mount --uts --ipc --net --pid --fork --cgroup sh -c "mount --make-rprivate / &&
  mount -t overlay overlay -o lowerdir=$B/lower,upperdir=$B/upper,workdir=$B/work $B/root &&
  cd $B/root && pivot_root . old && cd / && export PATH=/bin &&
  mount -t proc proc /proc && umount -l /old &&
  hostname box && echo name: \$(hostname) && echo my pid: \$\$ &&
  echo processes: \$(ps -e -o comm=) && echo changed > /newfile && echo root: \$(ls /)"
echo "written by the container: $(ls $B/upper)"
rm -rf $B
# name: box
# my pid: 1
# processes: sh ps
# root: bin lib lib64 newfile old proc
# written by the container: newfile
# cost: 30 lines give isolation of names, not safety: it still has every capability
```

#### Taking Powers Away

Root inside a container without a user namespace is UID 0, the same number as root on the host. Four separate gates limit it. A request must pass all of them.

1. **[Capabilities](#72-access-control)** split root's power into 41 pieces. Docker keeps 14 by default. `CAP_SYS_ADMIN` (mounting, new namespaces and much more) is not among them. Remove more with `--cap-drop`.
2. **`no_new_privs`** means `execve` can never add privilege: set-user-ID bits and file capabilities are ignored. It cannot be unset. Docker does not switch it on by default; `--security-opt no-new-privileges` does.
3. **seccomp** runs a small filter on every system call. Docker's default profile answers `EPERM` for anything it does not list. It allows about 300 of roughly 390 x86-64 calls and blocks `mount`, `unshare`, `bpf` and `kexec_load`, among others.
4. **A Linux Security Module (LSM) profile** adds rules about objects. AppArmor (Ubuntu) writes rules on paths; SELinux writes rules on labels. **Landlock** is an LSM that an unprivileged program can apply to itself.

A seccomp filter sees only the call number and the raw argument values. It cannot read a path name, so path rules belong to the LSM.

> **Diagram:** `t75-gates` — One unshare() Call Meets Several Gates. `ticketd` calls `unshare()` → seccomp → capability check → LSM → the call runs only if all agree.

The C program below does by hand what a runtime does just before `execve`. The test machine has no AppArmor interface mounted, so it uses Landlock as the LSM profile.

```c
// lock.c: give up power, then start the program. Linux only.
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <linux/filter.h>
#include <linux/landlock.h>
#include <linux/seccomp.h>
#include <linux/audit.h>
#include <stddef.h>
#include <stdio.h>
#include <sys/prctl.h>
#include <sys/syscall.h>
#include <unistd.h>

int main(int argc, char **argv) {
    // 1. Capabilities: empty the bounding set, so exec grants root nothing.
    for (int cap = 0; cap <= 40; cap++) prctl(PR_CAPBSET_DROP, cap, 0, 0, 0);
    // 2. No set-user-ID program may give privilege back.
    prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0);
    // 3. Landlock (an LSM): new files and writes only below argv[1].
    __u64 writes = LANDLOCK_ACCESS_FS_WRITE_FILE | LANDLOCK_ACCESS_FS_MAKE_REG;
    struct landlock_ruleset_attr rs = { .handled_access_fs = writes };
    int set = syscall(SYS_landlock_create_ruleset, &rs, sizeof rs, 0);
    struct landlock_path_beneath_attr rule = { .allowed_access = writes,
        .parent_fd = open(argv[1], O_PATH) };
    syscall(SYS_landlock_add_rule, set, LANDLOCK_RULE_PATH_BENEATH, &rule, 0);
    if (syscall(SYS_landlock_restrict_self, set, 0)) return 1;
    // 4. seccomp: unshare() fails with EPERM. Real profiles use an allow list.
    struct sock_filter f[] = {
        BPF_STMT(BPF_LD | BPF_W | BPF_ABS, offsetof(struct seccomp_data, arch)),
        BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, AUDIT_ARCH_X86_64, 1, 0),
        BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_KILL_PROCESS),
        BPF_STMT(BPF_LD | BPF_W | BPF_ABS, offsetof(struct seccomp_data, nr)),
        BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, SYS_unshare, 0, 1),
        BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ERRNO | EPERM),
        BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ALLOW),
    };
    struct sock_fprog prog = { .len = sizeof f / sizeof f[0], .filter = f };
    if (syscall(SYS_seccomp, SECCOMP_SET_MODE_FILTER, 0, &prog)) return 1;
    execvp(argv[2], argv + 2);
    perror("execvp");
    return 127;
}
```

```bash
gcc -O1 -o lock lock.c && mkdir data other
./lock data sh -c 'grep -E "^(CapEff|NoNewPrivs|Seccomp):" /proc/self/status
  echo F7 > data/seat && echo "data: written"
  (echo F7 > other/seat) || echo "Landlock: other/ refused"
  unshare --uts true 2>&1; echo "unshare exit: $?"'
# CapEff:	0000000000000000     (run as root, yet no capability at all)
# NoNewPrivs:	1
# Seccomp:	2                    (2 means a filter is installed)
# data: written
# Landlock: other/ refused
# unshare: unshare failed: Operation not permitted
# unshare exit: 1
```

The profile is strict: `data/` is now the only place where a file can be opened for writing, so even `> /dev/null` would be refused. A real profile lists every path the program needs.

#### Limits, and What the Program Sees

The cgroup limits what the process **uses**. It does not rewrite what the process **reads** about the machine.

1. **Memory:** `/proc/meminfo` and Node's `os.totalmem()` report the host. Node's `process.constrainedMemory()` reports the cgroup limit.
2. **CPU:** `/proc/cpuinfo` and `os.cpus()` list the host's CPUs, even if a quota allows half of one. Set thread-pool sizes from the limit you configured.
3. **Node's heap:** Node 22 sizes its default heap from the smaller of host memory and cgroup limit: half of it, between 256 MiB and 2 GiB (4 GiB on very large limits), plus the young generation. Measured: a 512 MiB limit gives a 259 MiB heap limit, 1 GiB gives 524 MiB. `Buffer` memory lies outside that heap, so it can still push you over.
4. **Going over:** memory ends in the [OOM killer](#55-overcommit-and-oom) (exit status 137, which any `SIGKILL` also gives). CPU quota only [throttles](#46-cpu-cgroups-and-sched-ext). A full `pids.max` makes `fork` fail with `EAGAIN`.

> **Diagram:** `t75-two-views` — The Same Process Is Told Two Different Sizes. 512 MiB cgroup limit vs the 16 GB host that `os.totalmem()` reports; Node's default heap limit 259 MiB.

This machine still uses cgroup v1, so the file names differ from a current Ubuntu, which uses v2 (`memory.max`, `pids.max`, `cpu.max`).

```bash
# a 512 MiB memory group and a 20-task group (cgroup v1, root)
g=/sys/fs/cgroup/memory/lantern-demo-$$
p=/sys/fs/cgroup/pids/lantern-demo-$$
mkdir $g $p
echo 512M > $g/memory.limit_in_bytes
echo 512M > $g/memory.memsw.limit_in_bytes
echo 20 > $p/pids.max
cat > see.js <<'JS'
const os = require("node:os");
const v8 = require("node:v8");
const MiB = (b) => Math.round(b / 2 ** 20);
console.log("limit:", MiB(process.constrainedMemory()), "MiB");
console.log("os.totalmem() is bigger:", os.totalmem() > process.constrainedMemory());
console.log("default heap limit:", MiB(v8.getHeapStatistics().heap_size_limit), "MiB");
JS
# the subshell joins both groups, then becomes node
(echo $BASHPID > $g/cgroup.procs; echo $BASHPID > $p/cgroup.procs
 exec env -u NODE_OPTIONS node see.js)
rmdir $g $p
# limit: 512 MiB
# os.totalmem() is bigger: true
# default heap limit: 259 MiB
```

Kubernetes is, at this level, a way of writing these settings:

1. **CPU request** → a CPU weight: your share when the node is busy.
2. **CPU limit** → a hard quota per period: you are throttled above it, even on an idle node.
3. **Memory limit** → the cgroup's memory limit: going over can get a process OOM-killed.
4. **Memory request** → used mainly to choose a node. With cgroup v2 it may also become a memory protection hint.

#### Images, Layers and overlayfs

An **image** is a stack of read-only file-system changes plus a small JSON configuration (command, environment, user). In the OCI image format, a **manifest** names the configuration and each layer by digest (a hash of its content), so identical layers are stored once. A layer is a tar archive; a deletion is recorded as a file whose name starts with `.wh.`.

At run time, **overlayfs** shows the layers as one tree:

1. **`lowerdir`**: the image layers, read-only and shared by all containers. Docker's `overlay2` driver supports up to 128 of them.
2. **`upperdir`**: this container's writable layer. **`workdir`** is a scratch directory on the same file system.
3. **Read:** the upper file wins; otherwise the first lower layer that has the name.
4. **First write to a lower file: copy-up.** The **whole file** is copied to the upper layer, even to change one byte. Later writes go straight to the copy.
5. **Delete:** the lower file stays. A **whiteout** (a character device 0,0) in the upper layer hides it.
6. **Container removed:** the upper layer is deleted with it.

> **Diagram:** `t75-overlay` — Appending 64 Bytes Copies the Whole File Up. `bookings.log` in the lower layer → copy-up of 8 MiB → 64 bytes appended in the upper layer.

```bash
# 8 MiB "image" file, then append one 64-byte record through overlayfs (root)
mkdir lower upper work merged
head -c 8388608 /dev/zero > lower/bookings.log
echo 'seat_price=9' > lower/boxoffice.conf
unshare --mount --propagation private bash -c '
  mount -t overlay overlay -o lowerdir=lower,upperdir=upper,workdir=work merged
  echo "upper at start: $(ls upper | wc -l) files"
  printf "%063d\n" 417 >> merged/bookings.log
  echo "upper copy: $(stat -c %s upper/bookings.log) bytes"
  echo "lower file: $(stat -c %s lower/bookings.log) bytes"
  rm merged/boxoffice.conf
  stat -c "upper/boxoffice.conf: %F %t,%T" upper/boxoffice.conf
  cat lower/boxoffice.conf
'
# upper at start: 0 files
# upper copy: 8388672 bytes      (8,388,608 copied + 64 new)
# lower file: 8388608 bytes
# upper/boxoffice.conf: character special file 0,0
# seat_price=9                   (the "deleted" file is still in the image)
```

Data that must survive, or is written often, should bypass the layers:

1. **Volume:** a directory managed by Docker, mounted into the container. It outlives the container and can be shared.
2. **[Bind mount](#57-vfs-and-mounts):** a host directory you choose, visible at a path inside. It ties the container to the host's layout, and writes change host files. Mount it read-only when you can.
3. **tmpfs mount:** held in memory, gone when the container stops, and counted against memory.

> **Warning**
>
> Deleting a file in a later image layer does not remove it from the earlier one. A password or key copied in and removed afterwards is still readable by anyone who has the image.

#### From `docker run` to a Process

Two published standards from the Open Container Initiative (OCI) sit under the tools. The **image spec** says what an image is. The **runtime spec** says how to run one: a **bundle** is a root file system plus `config.json` (program, user, capabilities, namespaces, limits, seccomp filter). Its operations are `create`, `start`, `kill` and `delete`. `create` builds the whole environment without running your program; `start` runs it.

What `docker run lantern/boxoffice` does:

1. **`docker`** (the CLI) sends the request to the daemon, **`dockerd`**.
2. The image is pulled if it is missing: manifest first, then the layers it lacks.
3. **containerd** unpacks the layers, prepares the writable layer and writes the OCI bundle. Docker sets up the network and volumes.
4. A **containerd-shim** process starts **`runc`** (or `crun`, the same job written in C).
5. `runc` creates namespaces and cgroup, pivots the root, drops powers and `execve`s your program.
6. **`runc` exits.** The shim stays behind to look after the running container, its output and its exit status. By default, stopping `dockerd` still stops the containers; the *live restore* option keeps them running.

> **Diagram:** `t75-run-chain` — runc Sets Up the Container, Then Leaves. `docker` → `dockerd` → `containerd` → shim → `runc` → `boxoffice`; `runc` has exited.

`runc` is installed on the test machine, so you can use the bottom of the chain without Docker.

```bash
mkdir -p bundle/rootfs
cat > who.c <<'C'
#include <stdio.h>
#include <unistd.h>
int main(void) {
    char host[64];
    gethostname(host, sizeof host);
    printf("pid %d, uid %d, host %s\n", getpid(), getuid(), host);
}
C
gcc -static -o bundle/rootfs/who who.c      # static: the root needs no libraries
cd bundle && runc spec                      # writes a default config.json
node -e '
const fs = require("node:fs");
const c = JSON.parse(fs.readFileSync("config.json"));
Object.assign(c.process, { terminal: false, args: ["/who"] });
c.hostname = "boxoffice";
c.linux.resources.memory = { limit: 134217728 };      // 128 MiB
console.log("namespaces:", c.linux.namespaces.map(n => n.type).sort().join(" "));
console.log("capabilities:", c.process.capabilities.bounding.length,
            "noNewPrivileges:", c.process.noNewPrivileges);
fs.writeFileSync("config.json", JSON.stringify(c));
'
runc run lantern-$$                         # create + start + delete
# namespaces: ipc mount network pid uts
# capabilities: 3 noNewPrivileges: true
# pid 1, uid 0, host boxoffice
```

#### PID 1: Signals and Zombies

The first process in a PID namespace is its **init**, and the kernel treats it specially.

1. **A signal with no handler is ignored.** The default action, such as "terminate", does not apply to PID 1. From outside the namespace, only `SIGKILL` and `SIGSTOP` are forced.
2. **It adopts orphans**, so it must `wait()` for them. Otherwise they stay as [zombies](#5-fork-exec-wait) and count against `pids.max`.
3. **When it exits, the kernel kills everything** left in the namespace.

`docker stop` sends `SIGTERM` to PID 1, waits 10 s, then sends `SIGKILL`. A program that ignores the first signal always takes the full 10 s and dies with status 137, with no chance to finish a booking. Node installs a low-level `SIGTERM` handler of its own that restores the terminal and re-raises the signal with the default action. For PID 1 that re-raise is ignored.

> **Diagram:** `t75-pid1` — The Same SIGTERM, Two Outcomes. PID 1 without a listener ignores it; with `process.on("SIGTERM")` it exits.

```javascript
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const { setTimeout: sleep } = require("node:timers/promises");

async function stop(label, handler) {
  const code = `${handler}; console.log("pid " + process.pid); setInterval(() => {}, 1000)`;
  // unshare forks: node is PID 1 inside, an ordinary PID outside (root)
  const u = spawn("unshare", ["--pid", "--fork", "--kill-child", "node", "-e", code]);
  const exit = new Promise((r) => u.on("exit", (c, s) => r(s ?? c)));
  const inside = await new Promise((r) => u.stdout.once("data", (d) => r(String(d).trim())));
  const host = Number(fs.readFileSync(`/proc/${u.pid}/task/${u.pid}/children`, "utf8"));
  process.kill(host, "SIGTERM");                      // what docker stop sends
  const result = await Promise.race([exit, sleep(1000, "still running")]);
  console.log(`${label}: ${inside}, after SIGTERM: ${result}`);
  if (result === "still running") process.kill(host, "SIGKILL");
  await exit;
}

(async () => {
  await stop("no handler", "");
  await stop("handler", 'process.on("SIGTERM", () => process.exit(0))');
})();
// no handler: pid 1, after SIGTERM: still running
// handler: pid 1, after SIGTERM: 0
```

Fix it in the program, or put a tiny init in front. `docker run --init` uses **tini**, which starts your program as a child, forwards signals to it and reaps zombies. In a Dockerfile, use the list form of `CMD` (`["node","server.js"]`) so that a shell does not become PID 1.

#### What a Container Does Not Isolate

1. **The kernel.** One bug that lets a process gain privilege inside the kernel crosses every container boundary. [Dirty COW and Dirty Pipe](#73-memory-safety-defences) were such bugs.
2. **Parts of `/proc` and `/sys`.** `/proc/meminfo`, `/proc/cpuinfo` and the load average show the host. Docker hides some files (`/proc/kcore`, `/proc/keys`) and makes others, such as `/proc/sys`, read-only.
3. **The wall clock.** A time namespace offsets only the monotonic and boot clocks, not the date.
4. **Kernel-wide settings and modules.** Most of them exist once per machine.
5. **What you hand in.** `--privileged`, or mounting the Docker socket, gives away the host.

A **rootless** container uses a [user namespace](#74-namespaces-and-cgroups): UID 0 inside maps to an ordinary user outside, so an escape starts with that user's rights. It needs `newuidmap` and `/etc/subuid` for a range of IDs. In Docker's rootless mode, cgroup limits need cgroup v2 and systemd, and ports below 1024 need extra setup. Ubuntu 24.04 restricts what unprivileged programs may do in a new user namespace unless an AppArmor profile allows it.

For code you do not trust, put a second wall in front of the host kernel:

1. **gVisor** (`runsc`): a kernel written in Go runs in user space and serves the application's system calls itself. Much smaller exposure of the host; system-call-heavy work gets slower.
2. **Kata Containers:** each pod or container runs in a lightweight VM with its own guest kernel.
3. **Firecracker:** a minimal [virtual machine monitor](#76-virtualisation) on KVM. Its specification promises at most 125 ms to the guest's init and at most 5 MiB of monitor memory overhead, for 1 vCPU and 128 MiB.

> **Diagram:** `t75-boundaries` — What Stands Between Untrusted Code and the Host Kernel. Container: host kernel system calls. gVisor: a user-space kernel. MicroVM: a guest kernel and virtual hardware.

Other systems reach the same goal differently:

1. **Windows** has process-isolated containers (shared kernel; separate file system, registry, network and process views) and **Hyper-V isolation** (each container in its own small VM).
2. **FreeBSD jails** grew out of `chroot`: a jail also separates processes, users and networking. **Solaris zones** split one kernel into a global zone and isolated non-global zones. Both are one kernel object you configure; Linux composes separate features.

#### When to Use It & How to Approach Problems with It

1. **Use containers** to ship a program with its libraries, to run several services with separate limits on one host, and to get the same setup in test and production.
2. **Do not rely on them alone** to run strangers' code. Use a VM, a microVM or gVisor.
3. **Skip them** when one program on one server is all there is: a [systemd service](#74-namespaces-and-cgroups) with limits uses the same cgroups with less machinery.

Recipe for "it works on my laptop but not in the container":

1. **Which exit status?** 137: `SIGKILL` (check the OOM counter). 143: `SIGTERM`. 127: program or library missing from the image.
2. **`EPERM` on a call that works outside?** Look at `CapEff` and `Seccomp` in `/proc/<pid>/status`, then the LSM log. Add the one capability or rule needed.
3. **Data vanished?** It was in the writable layer. Use a volume.
4. **Slow first write, or disk filling up?** Look for copy-up of large files.
5. **Stop takes 10 s?** PID 1 ignores `SIGTERM`.
6. **Out of memory on a big host?** Something sized itself from the host's total.

- **Best Practice — Small powers.** Run as a non-root user, drop capabilities, keep the default seccomp profile, set `no-new-privileges`.
- **Best Practice — Explicit limits.** Set memory, CPU and PID limits, and size the program from them.
- **Anti-Pattern — `--privileged` to fix an error.** It removes most of the protection to get past one missing permission.
- **Anti-Pattern — State in the writable layer.** It is slow to write and dies with the container.

> **Key idea**
>
> A container is a process whose view, budget, files and powers were set before `execve`. The kernel underneath is the same for everyone, and that is both why containers are cheap and where their protection ends.

> **Tip**
>
> From the host, `grep -E 'CapEff|NoNewPrivs|Seccomp|NSpid' /proc/<pid>/status` shows most of what a running container was given, including its PID inside the namespace.

> **Warning**
>
> "Root in a container" is not automatically harmless. Without a user namespace it is UID 0 on the host too: a writable host directory mounted inside can be changed as root.

> **Interview**
>
> Expect "What is the difference between a container and a VM?" and "What happens on `docker run`?". Strong answers say *shared kernel versus guest kernel*, name namespaces, cgroups, overlayfs, capabilities and seccomp, mention that `runc` exits after starting the process, and can say what is **not** isolated.

### Questions

1. Why does stopping `boxoffice` take ten seconds?

Mira has just paid for F7 when Asha redeploys. `docker stop` always takes 10 s, the container ends with status 137, and the last booking is sometimes missing its ticket job. The image starts the server with `CMD ["node","server.js"]`. The code has no signal handling.

```text
docker stop boxoffice     -> returns after 10 s
exit status of container  -> 137 (128 + 9, SIGKILL)
docker exec ... ps        -> PID 1 is node server.js
```

#### 1. Give It More Time **Waits longer, same kill**

This looks like a slow shutdown, so the tempting change is `docker stop -t 60`. The signal is not slow: it is ignored. PID 1 has no effective `SIGTERM` action, so Docker waits 60 s and then kills it just the same.

- **Watch out:** a longer grace period helps only a program that is already shutting down.

#### 2. Handle SIGTERM in the Program **Clean exit, best**

Picture PID 1 as a process that gets no default actions. Register a listener, stop taking new connections, finish what is in flight, then exit. Put a timer on it, shorter than Docker's 10 s.

```javascript
// goal: finish the booking in flight, then exit 0
const server = require("node:http").createServer((req, res) => {
  setTimeout(() => res.end("F7 booked\n"), 200);       // a booking being written
});
process.on("SIGTERM", () => {
  console.log("SIGTERM: closing");
  server.close(() => { console.log("all requests done"); process.exit(0); });
  setTimeout(() => process.exit(1), 8000).unref();     // give up before docker does
});
server.listen(0, "127.0.0.1", () => {
  const url = `http://127.0.0.1:${server.address().port}`;
  fetch(url, { headers: { connection: "close" } })
    .then((r) => r.text()).then((t) => console.log("Mira got:", t.trim()));
  setTimeout(() => process.kill(process.pid, "SIGTERM"), 50);
});
process.on("exit", (code) => console.log("exit status", code));
// SIGTERM: closing
// Mira got: F7 booked
// all requests done
// exit status 0
// trade-off: every service needs this code, and it must be tested
```

#### 3. Put an Init in Front **No code change**

If you cannot change the program, let something else be PID 1. `docker run --init` does this with tini. The program becomes an ordinary child, so `SIGTERM` has its normal effect. The script below is a stand-in for that init.

```bash
cat > app.js <<'JS'
setInterval(() => {}, 1000);        // no SIGTERM listener
console.log("app is pid " + process.pid);
JS
cat > init.sh <<'SH'
node app.js &
child=$!
trap 'echo "init: forwarding SIGTERM"; kill -TERM $child' TERM
wait $child          # returns early when the trap runs
wait $child          # now collect the real exit status
echo "init: app ended with $?"
SH
unshare --pid --fork --kill-child bash init.sh > out.txt 2>/dev/null &
u=$!
until grep -q "app is" out.txt 2>/dev/null; do sleep 0.05; done
kill -TERM $(pgrep -P $u)          # what docker stop does to PID 1
wait $u
cat out.txt
# app is pid 2
# init: forwarding SIGTERM
# init: app ended with 143
# the app dies at once (128 + 15), but requests in flight are still cut off
```

- **Tip:** use an init for programs that start other processes; add a handler as well if work must be finished.

> **Interactive animation:** `t75-q-stop`

2. Why does one booking cost two gigabytes of disk?

Someone baked `/var/lib/lantern/bookings.log`, about 2 GB, into the `boxoffice` image. Three containers run from it. The first booking in each is slow, the disk grows by about 6 GB, and after a redeploy the new bookings are gone. What happens, and what is the fix?

```text
record size                      64 bytes
file in the image layer          about 2 GB
containers from this image       3
```

#### 1. Write Into the Image's File **Copies 2 GB, loses data**

Picture the file in a read-only layer. The first append cannot change it, so overlayfs copies all of it into that container's upper layer and then adds 64 bytes. Three containers make three private copies (about 6 GB), and each holds different bookings. Removing a container deletes its copy.

```text
first append:   copy 2 GB  + write 64 bytes     (about 31 million times the record)
second append:            write 64 bytes
3 containers:   3 upper copies, about 6 GB, three different logs
```

- **Watch out:** `metacopy=on` delays the data copy only for metadata changes such as `chown`, not for writes.

#### 2. Mount a Volume for the Data **64 bytes per booking**

Data is not part of the program. Mount a volume at `/var/lib/lantern`: the path then leads to an ordinary directory on the host's file system, overlayfs is not involved, and all containers see one log.

```bash
# the image holds a placeholder directory; the data lives outside (root)
mkdir -p lower/lantern upper work merged volume
head -c 8388608 /dev/zero > volume/bookings.log
unshare --mount --propagation private bash -c '
  mount -t overlay overlay -o lowerdir=lower,upperdir=upper,workdir=work merged
  mount --bind volume merged/lantern        # what a volume mount does
  printf "%063d\n" 417 >> merged/lantern/bookings.log
  echo "files in the writable layer: $(find upper -type f | wc -l)"
'
echo "volume file: $(stat -c %s volume/bookings.log) bytes"
# files in the writable layer: 0
# volume file: 8388672 bytes
# trade-off: several writers now share one file, so they need locking
```

- **Tip:** appends from several containers need the care described in [file locking](#61-file-locking-and-notification); a database server is often the better answer.

> **Interactive animation:** `t75-q-copyup`

3. Why is `ticketd` killed on a server with 16 GB free?

`ticketd` runs with a 256 MiB memory limit. It builds a cache of rendered ticket backgrounds "using a quarter of the machine's memory". It exits with status 137 shortly after start. The host has plenty of free memory.

#### 1. Size the Cache From `os.totalmem()` **Exit 137**

`os.totalmem()` answers for the host, about 16 GB, so the budget is about 4 GB inside a 256 MiB box. The cache is made of `Buffer`s, outside the V8 heap, so no JavaScript error warns first. The kernel kills the process.

#### 2. Size It From the Limit **Stays inside**

Picture two numbers, the machine's and yours. Use yours: `process.constrainedMemory()` gives the limit, or 0 when there is none, so fall back then. Leave room for code, heap and native memory.

The script runs both versions under the same limit and reads the kernel's kill counter.

```bash
g=/sys/fs/cgroup/memory/ticketd-demo-$$        # cgroup v1, root
mkdir $g
echo 256M > $g/memory.limit_in_bytes
echo 256M > $g/memory.memsw.limit_in_bytes
cat > cache.js <<'JS'
const os = require("node:os");
const total = process.argv[2] === "host" ? os.totalmem()
  : process.constrainedMemory() || os.totalmem();   // 0 means "no limit"
const budget = total / 4, MiB = 2 ** 20, cache = [];
console.log("budget over 256 MiB:", budget > 256 * MiB);
for (let used = 0; used < budget; used += 8 * MiB) cache.push(Buffer.alloc(8 * MiB, 1));
console.log("cache filled:", cache.length * 8, "MiB");
JS
for from in host limit; do
  { (echo $BASHPID > $g/cgroup.procs; exec node cache.js $from); rc=$?; } 2>/dev/null
  echo "$from: exit $rc"
done
grep -w oom_kill $g/memory.oom_control
rmdir $g
# budget over 256 MiB: true
# host: exit 137
# budget over 256 MiB: false
# cache filled: 64 MiB
# limit: exit 0
# oom_kill 1          (confirms it was the cgroup, not some other SIGKILL)
```

- **Watch out:** on cgroup v2 read `memory.events` for the `oom_kill` count.

> **Interactive animation:** `t75-q-memory`

4. How should you run a ticket design uploaded by a stranger?

Lantern wants sponsors to upload JavaScript that draws the ticket background. `ticketd` would execute it. The server also holds the bookings log and the seat maps. Choose the isolation.

#### 1. A Default Container **One kernel bug away**

A container hides files and limits memory and CPU. But the code runs as UID 0 unless you say otherwise, keeps a set of capabilities, and calls the host kernel directly. For your own services that is a fair trade. For a stranger's code it is thin.

#### 2. Harden It **Much smaller surface**

Take away everything the job does not need: a non-root user or user namespace, no capabilities, `no-new-privileges`, the seccomp and LSM profiles, no network, a read-only root, no volume with bookings, and limits on memory, CPU and tasks. The user-namespace part can be seen here: "root" inside is `nobody` outside.

```bash
as_nobody() { setpriv --reuid 65534 --regid 65534 --clear-groups "$@"; }
cd /
as_nobody unshare --user --map-root-user --uts sh -c '
  echo "inside: uid $(id -u)"
  awk "{print \"map:\", \$1, \$2, \$3}" /proc/self/uid_map
  hostname sandbox && echo "may rename its own UTS namespace"
  cat /etc/shadow >/dev/null 2>&1 || echo "host /etc/shadow: refused"
'
# inside: uid 0
# map: 0 65534 1        (inside 0 = outside 65534, one ID)
# may rename its own UTS namespace
# host /etc/shadow: refused
# the host kernel is still the boundary
```

- **Watch out:** user namespaces also let unprivileged code reach more kernel code, which is why Ubuntu restricts them.

#### 3. A MicroVM or gVisor **Right for strangers**

Now assume the code will try to break the kernel. Put something between it and the host kernel: a Firecracker or Kata microVM with its own guest kernel, or gVisor. Send the job in, take the PDF out, throw the sandbox away. Keep the hardening of approach 2 inside it.

- **Tip:** the cheapest safe design is often not to run code at all: accept a data format (colours, positions, an image) and draw it with your own code.

```text
own services            container, hardened
several teams, one host container, hardened, user namespaces
strangers' code         microVM or gVisor, plus hardening, no secrets inside
```

---

<a id="76-virtualisation"></a>

## 76. Virtualisation: Hypervisors, KVM and virtio

### Theory

- **Nested page walk** `24 refs` <!-- ok -->
- **Firecracker boot** `≤ 125 ms` <!-- great -->
- **VMM overhead** `≤ 5 MiB` <!-- great -->

A **virtual machine** (VM) is a pretend computer: virtual CPUs, memory and devices, on which an ordinary operating system boots. The program that creates the pretence is the **virtual machine monitor** (VMM), also called a **hypervisor**. The system inside is the **guest**. The machine underneath is the **host**.

It exists so that one physical machine can run several whole systems that cannot see or damage each other. Lantern Cinema could run a test copy of `lantern-01` beside other servers, with its own kernel and its own `root`.

The one invariant: **the guest runs directly on the real CPU for ordinary instructions, but every action that could touch shared machine state goes through the monitor.** Ordinary code stays fast. Control stays with the host.

> **Analogy** 🏨
>
> **Picture it — a hotel with identical rooms**
>
> Each guest has a room with its own door, lights and tap, and lives there freely. Anything that affects the building (the boiler, the fuse box, the front door) goes through the front desk. Track two things in your head: what runs inside the room at full speed, and what has to call the desk.

> **Interactive animation:** `t76-kvm-run`

#### The Three Requirements and the Two Types

Popek and Goldberg (1974) asked what a monitor must guarantee. Their three properties are:

1. **Equivalence.** A program in the VM behaves as it would on the real machine.
2. **Resource control.** The monitor stays in complete control of the hardware.
3. **Efficiency.** Most instructions run directly on the CPU, without the monitor.

They also sorted instructions. A **privileged** instruction traps (forces a jump into more trusted code) when run in user mode. A **sensitive** instruction changes the machine's configuration, or behaves differently depending on it. Their theorem, as summarised by Wikipedia, says that an efficient monitor can be built if every sensitive instruction is also privileged. The condition is sufficient, not necessary.

Hypervisors are often split into two types:

1. **Type 1 (bare metal).** The hypervisor runs on the hardware itself. Examples: Xen, VMware ESXi, Hyper-V.
2. **Type 2 (hosted).** The hypervisor is a program on a normal operating system. Examples: VirtualBox, VMware Workstation.
3. **KVM sits between.** It is a Linux kernel module that turns Linux itself into the hypervisor. Do not treat the split as sharp.

> **Diagram:** `t76-types` — Where the Hypervisor Sits Decides Its Type. Type 1 on hardware, KVM inside the Linux kernel, type 2 as a program on a host OS.

#### Running Guest Code: Trap, Translate, Cooperate or Get Hardware Help

The guest kernel believes it owns the machine, so it runs privileged instructions. There are four ways to deal with that.

1. **Trap-and-emulate.** Run the guest kernel with reduced privilege. A privileged instruction traps into the monitor, which does the effect on the *virtual* CPU and resumes the guest.
2. **Binary translation.** Classic x86 broke the theorem: some sensitive instructions, such as `POPF`, do not trap in user mode. They silently behave differently. VMware rewrote such guest kernel code on the fly and cached the result.
3. **Paravirtualisation.** Change the guest so that it asks the hypervisor openly, with a **hypercall** (a system call from guest kernel to hypervisor). Xen is the classic example.
4. **Hardware assistance.** Intel VT-x and AMD-V (2005 and 2006) added a separate **guest mode**. The guest kernel keeps its normal privilege levels inside it, and chosen events force a **VM exit** back to the hypervisor.

With VT-x, the CPU keeps one control block per virtual CPU, the **VMCS** (virtual machine control structure; AMD calls its version the VMCB). It holds the guest's saved state, the host's saved state and the rules for what causes an exit. **VM entry** loads the guest state. A VM exit saves it and restores the host.

> **Diagram:** `t76-exit` — A Sensitive Instruction Leaves the Guest and Comes Back. Guest runs → exit → monitor reads the reason → emulates → entry.

Exits happen for events such as device access, some instructions, external interrupts and memory the hypervisor has not mapped. Each one costs a switch out and back, so performance work on VMs is mostly about **causing fewer exits**.

This toy monitor shows the difference between a trap and a silent failure:

```javascript
// Goal: a toy trap-and-emulate monitor. The guest kernel runs without privilege.
const guest = ["add", "add", "out 0x3f8", "popf", "add", "hlt"];
const traps = new Set(["out 0x3f8", "hlt"]); // privileged: these trap
let native = 0, emulated = 0, silent = 0;

for (const ins of guest) {
  if (traps.has(ins)) emulated++;        // the monitor gets control
  else if (ins === "popf") silent++;     // sensitive, but does NOT trap
  else native++;                         // runs straight on the CPU
}
console.log({ native, emulated, silent }); // { native: 3, emulated: 2, silent: 1 }
console.log(silent === 0 ? "classic virtualisation works" : "monitor missed an instruction");
// monitor missed an instruction
// Cost: only emulated instructions pay the trap; a silent one breaks equivalence.
```

#### Memory: Two Layers of Translation

A guest kernel already maps virtual addresses to what it thinks are physical ones. See [paging](#13-paging). Those are only **guest-physical** addresses, so a second mapping is needed to real **host-physical** memory.

1. **Shadow page tables** (no hardware help). The hypervisor builds a hidden table that maps guest-virtual straight to host-physical, and gives that one to the CPU. It must watch every change the guest makes to its own tables.
2. **Nested paging** (Intel EPT, AMD NPT). The CPU walks two sets of tables itself: the guest's, and the host's map from guest-physical to host-physical. KVM calls this two-dimensional paging (**tdp**).

The price of nested paging shows on a TLB miss (the [TLB](#49-tlb-and-huge-pages) caches recent translations). Every guest table pointer is a guest-physical address, so it needs a host walk before the guest entry can be read. With `n` guest levels and `m` host levels, the worst case is `(n + 1) × (m + 1) − 1` memory reads. With 4 and 4 that is **24**, against 4 on bare metal.

> **Diagram:** `t76-walk` — One Nested TLB Miss Can Cost 24 Memory Reads. Four guest levels, each needing four host reads plus one guest read, then four for the data address.

```javascript
// Goal: count worst-case memory reads for one TLB miss under nested paging.
const walk = (guestLevels, hostLevels) => {
  let reads = 0;
  for (let g = 0; g < guestLevels; g++) reads += hostLevels + 1; // find the table, read it
  return reads + hostLevels; // finally translate the data's guest-physical address
};
console.log("native 4-level:", 4);                 // native 4-level: 4
console.log("nested 4 + 4:", walk(4, 4));          // nested 4 + 4: 24
console.log("nested 5 + 5:", walk(5, 5));          // nested 5 + 5: 35
console.log("2 MiB pages on both:", walk(3, 3));   // 2 MiB pages on both: 15
console.log("guest 4, host 3:", walk(4, 3));       // guest 4, host 3: 19
// Worst case only: page-walk caches lower the average.
```

> **Tip**
>
> Large pages help twice in a VM. A 2 MiB page removes one level from each walk, and one TLB entry covers 512 times as much memory.

#### KVM: a VM Is a Process

KVM is driven through file descriptors. A user program, the VMM, does this:

1. Open `/dev/kvm` and create a VM with `KVM_CREATE_VM`, which returns a VM descriptor.
2. Give the VM memory with `KVM_SET_USER_MEMORY_REGION`. Guest RAM is ordinary memory of the VMM process.
3. Create each virtual CPU (**vCPU**) with `KVM_CREATE_VCPU`.
4. Call `ioctl(vcpu, KVM_RUN)` in a loop. It returns when the guest needs help. The reason, such as `KVM_EXIT_IO`, `KVM_EXIT_MMIO` or `KVM_EXIT_HLT`, is in a shared `struct kvm_run`.
5. Handle the reason and call `KVM_RUN` again.

KVM runs the CPU and memory side. The **device model** (the imitation disks, network cards and serial ports) lives in the VMM: QEMU, Firecracker or crosvm. Each vCPU is a normal host thread, so the Linux [scheduler](#8-linux-scheduling), `top`, `nice` and cgroups apply to it. vCPU calls should come from the thread that created the vCPU.

> **Diagram:** `t76-kvm` — A KVM Guest Is One Process: vCPU Threads Plus a Device Model. The VMM process holds guest RAM and threads; the KVM module enters and exits the guest.

This C program is the whole idea in small. The guest prints one letter through a port and halts. It is derived from the KVM API documentation and was not run, because the course's test machine has no `/dev/kvm`.

```c
/* Documentation-derived sketch: error checks are left out. */
#include <fcntl.h>
#include <linux/kvm.h>
#include <stdio.h>
#include <string.h>
#include <sys/ioctl.h>
#include <sys/mman.h>

int main(void) {
    int kvm = open("/dev/kvm", O_RDWR);
    int vm = ioctl(kvm, KVM_CREATE_VM, 0);
    unsigned char code[] = {0xb0, 'A', 0xe6, 0x10, 0xf4}; /* mov al,'A'; out 0x10,al; hlt */
    void *ram = mmap(NULL, 4096, PROT_READ | PROT_WRITE, MAP_SHARED | MAP_ANONYMOUS, -1, 0);
    memcpy(ram, code, sizeof code);
    struct kvm_userspace_memory_region r = {.guest_phys_addr = 0x1000,
        .memory_size = 4096, .userspace_addr = (unsigned long)ram};
    ioctl(vm, KVM_SET_USER_MEMORY_REGION, &r);
    int cpu = ioctl(vm, KVM_CREATE_VCPU, 0);
    int size = ioctl(kvm, KVM_GET_VCPU_MMAP_SIZE, 0);
    struct kvm_run *run = mmap(NULL, size, PROT_READ | PROT_WRITE, MAP_SHARED, cpu, 0);
    struct kvm_sregs s; ioctl(cpu, KVM_GET_SREGS, &s);
    s.cs.base = 0; s.cs.selector = 0; ioctl(cpu, KVM_SET_SREGS, &s);
    struct kvm_regs regs = {.rip = 0x1000, .rflags = 2}; ioctl(cpu, KVM_SET_REGS, &regs);
    for (;;) {
        ioctl(cpu, KVM_RUN, 0); /* runs the guest until it needs us */
        if (run->exit_reason == KVM_EXIT_IO)
            putchar(*((char *)run + run->io.data_offset)); /* we are the "serial port" */
        else break;             /* KVM_EXIT_HLT or anything unexpected */
    }
}
```

#### Devices: Emulation, virtio and vhost

An emulated device imitates real hardware, so an unmodified guest driver works. But the driver touches the device several times per request, and each touch can be an exit.

**virtio** is an open standard for paravirtual devices: the guest knows it is in a VM and uses a driver made for that. The two sides share memory rings called **virtqueues**.

1. **Descriptor table.** Each entry names a guest buffer: address, length, flags and the next entry.
2. **Available ring.** The guest driver lists the descriptors it wants handled.
3. **Used ring.** The device lists the descriptors it has finished.

The guest fills many entries and notifies the device once (a **kick**). The device answers with an interrupt. Bulk data moves through shared memory.

> **Diagram:** `t76-virtio` — One Kick Hands Over a Whole Batch Through Shared Memory. Descriptors, available ring and used ring between driver and device.

**vhost** moves the data path of a virtio device out of the VMM and into the host kernel (`vhost_net` for networking), so packets do not detour through QEMU. **vhost-user** moves it into another user-space process instead. When hardware itself must be used directly, PCI passthrough (VFIO) gives a device to one guest.

The test machine shows what a minimal guest looks like. This reads the drivers bound to its virtio devices:

```bash
# Which virtio devices does this guest have, and which driver runs each?
for d in /sys/bus/virtio/devices/*; do
  [ -e "$d/driver" ] && basename "$(readlink "$d/driver")"
done | sort | uniq -c | awk '{print $2": "$1}'
# one captured run:
# virtio_balloon: 1
# virtio_blk: 8
# virtio_net: 1
# virtio_rng: 1
# vmw_vsock_virtio_transport: 1
```

#### Sharing and Moving VMs

Hosts usually promise more vCPUs and memory than they have. This is **overcommit**, and it works while guests are idle. The tools and their side effects:

1. **Ballooning.** A guest driver allocates pages inside the guest and hands them to the hypervisor, which reuses the real frames. Deflating returns them. It needs guest cooperation, so a host must still cope if the guest refuses.
2. **Page sharing and swap.** KSM merges identical pages. The host can also swap guest memory, which the guest cannot see.
3. **Steal time.** Time a vCPU wanted to run while the host ran something else. It appears as `st` in `top` and `vmstat`, and as the 8th value of the `cpu` line in `/proc/stat`. Idle time is not counted.
4. **Lock-holder preemption.** The host may pause a vCPU that holds a guest spinlock, so the other vCPUs spin for nothing. Paravirtual hypercalls let a waiting vCPU sleep, be woken, or yield.

```javascript
// Goal: turn two /proc/stat "cpu" samples into a steal percentage.
// Fields: user nice system idle iowait irq softirq steal
const before = [1000, 0, 500, 8000, 20, 0, 30, 50];
const after  = [1420, 0, 630, 8130, 20, 0, 50, 350];
const delta = after.map((v, i) => v - before[i]);
const total = delta.reduce((a, b) => a + b, 0);
console.log("steal ticks:", delta[7], "of", total);          // steal ticks: 300 of 1000
console.log("steal:", (100 * delta[7] / total).toFixed(1) + "%"); // steal: 30.0%
// These two samples are made up. Always use a difference, never the totals since boot.
```

**Live migration** moves a running VM to another host. The usual **pre-copy** method copies all memory while the guest runs, tracks the pages it dirties (KVM offers a dirty log), sends those again in rounds, then pauses the VM for the last few pages and the CPU and device state. If the guest dirties memory faster than the link copies it, the rounds never shrink. The hypervisor then slows the guest, or uses **post-copy**: resume on the target first and fetch pages on demand. A failure during post-copy cannot be recovered.

**Nested virtualisation** is a VM inside a VM. The names are L0 (host hypervisor), L1 (guest hypervisor) and L2 (the inner guest). KVM has had `nested` enabled by default on Intel and AMD since Linux 4.20. It adds exit overhead.

#### MicroVMs, Confidential VMs and Containers

A **microVM** keeps the VM boundary and drops everything else. **Firecracker** is a VMM on KVM built at AWS for services such as Lambda and Fargate. It has a tiny device model: virtio network, block and vsock, a serial console and a partial keyboard controller used to reset the VM. Its published specification, for 1 CPU and 128 MiB with a tuned guest kernel on the stated bare-metal hosts, promises:

1. At most 125 ms from the start call to the guest's `/sbin/init`.
2. At most 5 MiB of memory overhead for the VMM threads, depending on workload and configuration.
3. From its design document: a steady rate of 5 new microVMs per host core per second.

Each process runs one microVM, with an API thread, a VMM thread and one thread per vCPU. All vCPU threads are treated as running malicious code. Seccomp filters, and a `jailer` that adds cgroups, namespaces and reduced privileges, box the process in. The course's test machine is a Firecracker guest.

**Confidential computing** (AMD SEV-SNP, Intel TDX) goes further: the CPU protects the guest's memory and register state from the host and hypervisor, which leave the trusted base. The guest owner checks this through **attestation** (a signed statement of what was started). Availability is not protected: the host can still refuse to run the guest.

[Containers](#75-how-containers-work) are not small VMs. They are processes sharing the host kernel.

1. **Kernel.** Container: the host's. VM: its own, possibly another operating system.
2. **Boundary.** Container: the whole system-call interface. VM: hardware virtualisation and a small device model.
3. **Cost.** Container: about that of a process. MicroVM: guest RAM plus the overhead above.

Kata Containers runs containers inside light VMs. gVisor instead runs a user-space "application kernel" that serves the guest's system calls.

> **Diagram:** `t76-boundary` — A Container Shares the Kernel, a VM Brings Its Own. The same `ticketd` in both layouts.

You can ask a Linux guest whether it is virtual, and whether it could host VMs itself:

```bash
grep -qw hypervisor /proc/cpuinfo && echo "under a hypervisor: yes" || echo "under a hypervisor: not reported"
# under a hypervisor: yes
grep -qwE 'vmx|svm' /proc/cpuinfo && echo "VT-x/AMD-V visible: yes" || echo "VT-x/AMD-V visible: no"
# VT-x/AMD-V visible: no
test -e /dev/kvm && echo "/dev/kvm: present" || echo "/dev/kvm: absent"
# /dev/kvm: absent   (no nested guests on this machine)
```

#### Windows: Hyper-V, VBS and WSL 2

1. **Hyper-V** is a type 1 design. The hypervisor runs isolated **partitions**. The root partition runs Windows and the management tools and owns the devices. Child partitions reach devices through **VMBus**, a shared-memory channel with the same purpose as virtio, or through emulation. So with Hyper-V on, the "host" Windows is itself a partition.
2. **VBS** (virtualisation-based security) uses the same hypervisor to make a second, more trusted world inside one Windows. Its memory is out of reach of even the normal kernel. **Memory integrity** (HVCI) checks kernel code there and never lets executable pages be writable. It is on by default on many new Windows 11 devices, not all.
3. **WSL 2** runs a real Linux kernel, built by Microsoft, in a lightweight managed VM. Your distributions are containers inside that one VM. **WSL 1** had no Linux kernel: it translated Linux system calls. WSL 2 is faster on the Linux file system; WSL 1 is faster for files on the Windows side.

On macOS, Apple provides a Hypervisor framework so that applications can build virtualisation without third-party kernel extensions.

#### When to Use It & How to Approach Problems with It

Recognise these shapes:

1. **Untrusted or multi-tenant code** must not share a kernel: use a VM or microVM.
2. **A different operating system or kernel version** is needed: only a VM can give it.
3. **Just packaging your own services** such as `boxoffice`: a container is usually enough.
4. **A VM is slow** although the guest looks idle or busy for no reason: think exits, steal and memory pressure.

The recipe for a slow or misbehaving VM:

1. Read `st` in `vmstat 1`. High steal means the host is short of CPU.
2. Check that devices are virtio, not emulated ones.
3. Check guest memory and whether a balloon took some of it. See [overcommit and OOM](#55-overcommit-and-oom).
4. For memory-heavy work, try huge pages on both guest and host.
5. Only then profile inside the guest with the [performance method](#79-performance-method).

- **Strength — Strong boundary.** Each guest has its own kernel, so a kernel bug in one guest does not hand over its neighbours.
- **Strength — Movable.** A whole machine can be snapshotted or migrated.
- **Weakness — Extra layers.** Exits, two-dimensional page walks and a second kernel cost time and memory.
- **Weakness — Hidden host.** Steal and host swap are invisible or hard to see from inside.

> **Key idea**
>
> Ordinary instructions run natively. Sensitive events exit to the monitor. Fast virtualisation means fewer exits and cheap translation.

> **Warning**
>
> A VM is not side-channel proof. Hardware attacks such as L1TF can cross VM boundaries, so keep host and guest kernels patched. See [memory safety and defences](#73-memory-safety-defences).

> **Interview**
>
> Expect: "Type 1 or type 2, and which is KVM?", "What is a VM exit and why is I/O expensive?", "Why does nested paging make a TLB miss dearer?", "What is steal time?" and "Container or VM, and why?".

### Questions

1. Why does one disk write cost so many exits?

Suppose a test copy of `lantern-01` runs as a VM, and eight 64-byte booking records are waiting to be written. For this exercise, assume an emulated disk needs 4 register writes and 1 status read per request, and each of them exits. Completion interrupts are ignored. How many exits do the eight writes cost with an emulated disk, with virtio, and with vhost?

#### 1. Emulated Disk **40 exits**

Picture a driver poking hardware registers one at a time. Each poke leaves the guest, because no real chip is there: the VMM must imitate it. Count touches per request, then multiply.

```text
8 requests × (4 register writes + 1 status read) = 40 exits
each exit: guest → KVM → VMM (QEMU) → KVM → guest
```

- **Watch out:** this is why a guest with an emulated network card or disk can be slow while its CPU work runs at full speed.

#### 2. virtio Ring **1 exit**

Picture an order pad on the counter. The driver writes all eight orders into shared memory, then rings the bell once. Only the bell exits.

```javascript
// Goal: count notifications when requests are batched in a ring.
const requests = 8;
const emulated = requests * (4 + 1);              // each register touch exits
const ring = [];
for (let i = 0; i < requests; i++) ring.push(i);  // plain shared-memory writes: no exit
const kicks = ring.length > 0 ? 1 : 0;            // one notification for the batch
console.log("emulated exits:", emulated);         // emulated exits: 40
console.log("virtio kicks:", kicks, "for", ring.length, "requests"); // virtio kicks: 1 for 8 requests
// Real drivers may kick more or less often, depending on timing and settings.
```

- **Tip:** the gain grows with queue depth. One request at a time still needs one kick each.

#### 3. virtio With vhost **Shorter trip**

The number of kicks is the same. What changes is who answers. Without vhost the exit goes all the way up to the VMM process. With vhost, the host kernel picks up the kick and does the I/O without that detour. `vhost_net` does this for network cards. For a disk, the data path usually stays in the VMM or moves to a vhost-user process, so treat this as the design idea, not a promise for every device.

- **Watch out:** vhost does not reduce the exit itself. It makes the work after it cheaper.

> **Interactive animation:** `t76-q-virtio`

2. How much does nested paging cost per memory access?

A program in a guest reads memory. A TLB hit needs no table walk, a memory read takes 100 ns, and walk caches and TLB lookup time are ignored. Compare the average access time on bare metal and in a guest, for hit rates of 99% and 90%, then use 2 MiB pages on both levels.

#### 1. Count Only the Guest's Walk **Underestimates badly**

The tempting answer is to use 4 reads per miss, as on bare metal. It forgets that each guest table address is itself guest-physical. It predicts no difference between host and guest, which is wrong.

#### 2. Count the Two-Dimensional Walk **24 reads per miss**

Average time = 100 ns for the data, plus miss rate × reads × 100 ns.

```javascript
// Goal: average access time = data read + miss rate × walk reads × 100 ns.
const eat = (hit, reads) => Math.round(100 + (1 - hit) * reads * 100);
for (const hit of [0.99, 0.9]) {
  console.log(`hit ${hit * 100}%: native ${eat(hit, 4)} ns, nested ${eat(hit, 24)} ns`);
}
// hit 99%: native 104 ns, nested 124 ns
// hit 90%: native 140 ns, nested 340 ns
// The penalty grows with the miss rate, so TLB-hungry programs suffer most.
```

- **Watch out:** 24 is the worst case. Page-walk caches make real averages lower.

#### 3. Use 2 MiB Pages on Both Sides **15 reads per miss**

Three levels on each side give `(3+1)(3+1) − 1 = 15`. At 99% hits that is 115 ns, and at 90% it is 250 ns. In practice the hit rate also improves, because one entry covers 2 MiB.

- **Tip:** back guest memory with huge pages on the host, and let the guest use them too.

> **Interactive animation:** `t76-q-walk`

3. Bookings slow down, yet the guest does nothing unusual

Suppose Lantern's server is a VM with 4 vCPUs. At the premiere rush, seat maps arrive at 900 per second at 2 ms of CPU each, and `ticketd` renders 30 tickets per second at 40 ms each (an assumed rate). Pages get slower and slower. `vmstat 1` shows `st` at 30. Why, and what do you do?

#### 1. Blame the Application **Misses the cause**

Profiling `boxoffice` shows ordinary code. The demand is `900 × 2 ms + 30 × 40 ms = 3.0` CPU-seconds per second, which fits in 4 CPUs. So it looks as if nothing should queue.

#### 2. Subtract Steal First **Queue grows 0.2 s/s**

Steal is CPU time the guest wanted and did not get. With 30% stolen, 4 vCPUs deliver `4 × 0.70 = 2.8` CPU-seconds per second. Demand is 3.0, so 0.2 seconds of work piles up every second.

```bash
# Symptom check inside the guest: is the host taking CPU away?
awk '/^cpu /{print "fields:", NF-1, "| steal is field 8"}' /proc/stat
# fields: 10 | steal is field 8
# vmstat 1     shows the same as the "st" column, per interval
```

Fixes, in order: ask for a less crowded host or more dedicated CPU, move the VM, or lower demand (cache seat maps, render tickets later). Adding vCPUs to an overloaded host need not help.

- **Watch out:** the guest cannot see who took the time. Confirm on the host.

> **Interactive animation:** `t76-q-steal`

4. Move the booking server without closing the box office

A test copy of `lantern-01` is configured with 8 GiB of memory. The link to the new host carries 1 GiB/s. While serving, the guest dirties 0.25 GiB/s. How long is it paused? What changes if a rush makes it dirty 1.2 GiB/s?

#### 1. Pause, Copy, Resume **8 s downtime**

Stop the VM, send all 8 GiB at 1 GiB/s, start it on the new host. Simple and predictable, but customers wait 8 seconds.

#### 2. Pre-Copy in Rounds **About 31 ms**

Copy while it runs. Each round sends what was dirtied during the previous one, and shrinks by the ratio `0.25 / 1`.

```javascript
// Goal: idealised pre-copy rounds. Stop when the remainder is at most 32 MiB.
const link = 1, dirty = 0.25;          // GiB per second
let left = 8, sent = 0, round = 0;
while (left > 32 / 1024) {
  const seconds = left / link;
  sent += left;
  console.log(`round ${++round}: ${left} GiB in ${seconds} s`);
  left = dirty * seconds;              // dirtied while we were copying
}
sent += left;
console.log(`pause: ${Math.round(1000 * left / link)} ms, total ${sent.toFixed(2)} GiB`);
// round 1: 8 GiB in 8 s
// round 2: 2 GiB in 2 s
// round 3: 0.5 GiB in 0.5 s
// round 4: 0.125 GiB in 0.125 s
// pause: 31 ms, total 10.66 GiB
```

- **Watch out:** real pauses also include CPU and device state.

#### 3. Dirtying Faster Than the Link **Never converges**

At 1.2 GiB/s, round 1 takes 8 s and dirties 9.6 GiB: more than the whole memory, so effectively everything is dirty again. The choices are to throttle the guest's writes, to wait for a quiet hour, or to switch to post-copy. Post-copy has a short pause, but if the link fails part-way the VM cannot be recovered.

- **Tip:** migrate `lantern-01` after `nightly` finishes and before the evening, never during ticket sales.

> **Interactive animation:** `t76-q-migrate`

---

<a id="unit-11"></a>

## Unit 11 — Observability, Other Systems and the Toolkit

Clocks, tracing, a method for slow or crashed systems, how other operating systems differ, one case study that uses everything, and the reference material to keep.

---

<a id="77-time-and-clocks"></a>

## 77. Time, Clocks and Timers

### Theory

- **Durations** `monotonic clock` <!-- great -->
- **Default timer slack** `50 µs` <!-- ok -->
- **Signed 32-bit time ends** `19 Jan 2038` <!-- bad -->

A computer keeps several clocks, because "what time is it?" and "how long did that take?" are different questions. A **clock** is a number that the kernel keeps counting and that programs can read. A **timer** asks the kernel to wake a program when a clock reaches a value.

The one rule that keeps time code correct: **measure a duration with a clock that nobody can set.** The **wall clock** shows calendar time, and an administrator or a time service can move it. A **monotonic** clock only goes forwards.

#### The Clocks Linux Offers

Programs read clocks with the `clock_gettime()` system call and name the one they want.

1. **`CLOCK_REALTIME`** is the wall clock: seconds since 1 January 1970 UTC (the **Epoch**), not counting leap seconds. It can jump. Use it for timestamps that people or other machines read.
2. **`CLOCK_MONOTONIC`** counts from an unspecified start (on Linux, boot). It never goes backwards, but stops while the machine is suspended. Use it for durations and timeouts.
3. **`CLOCK_BOOTTIME`** is monotonic and also counts suspended time. Use it for "expire after 10 real minutes" on a laptop or phone.
4. **`CLOCK_MONOTONIC_RAW`** follows the hardware counter with no rate corrections from time services. Use it to study the clock itself.
5. **`CLOCK_TAI`** is wall time without leap-second jumps. **TAI** is International Atomic Time. It equals `CLOCK_REALTIME` until a time service tells the kernel the offset.
6. **`CLOCK_PROCESS_CPUTIME_ID`** and **`CLOCK_THREAD_CPUTIME_ID`** count CPU time used by this process or thread, not time passed.
7. **`_COARSE` variants** of realtime and monotonic are cheaper to read and only as fine as the kernel tick.
8. **`_ALARM` variants** of realtime and boottime can wake a suspended machine. Setting such a timer needs the `CAP_WAKE_ALARM` privilege.

Linux 6.17 added up to eight **auxiliary clocks** (`CLOCK_AUX` onwards). They are extra, independently steered timekeepers, off until an administrator enables them. POSIX requires `CLOCK_REALTIME` and `CLOCK_MONOTONIC`; it has no `CLOCK_BOOTTIME` and no raw clock.

> **Diagram:** `t77-clocks` — Four Clocks, One Afternoon, Four Answers. Run 100 s, suspend 60 s, run 40 s, step the wall clock back 30 s: monotonic 140 s, boottime 200 s, realtime 170 s, CPU time 2 s.

```c
#define _GNU_SOURCE
#include <stdio.h>
#include <time.h>

static double now(clockid_t id) {
    struct timespec t;
    clock_gettime(id, &t);
    return t.tv_sec + t.tv_nsec / 1e9;
}

int main(void) {
    struct timespec fine, coarse;
    clock_getres(CLOCK_MONOTONIC, &fine);
    clock_getres(CLOCK_MONOTONIC_COARSE, &coarse);
    printf("fine step:   %ld ns\n", fine.tv_nsec);     // fine step:   1 ns
    printf("coarse step: %ld ns\n", coarse.tv_nsec);   // coarse step: 4000000 ns  (one tick here)

    double mono = now(CLOCK_MONOTONIC), boot = now(CLOCK_BOOTTIME);
    printf("boottime >= monotonic: %d\n", boot >= mono);  // boottime >= monotonic: 1
    printf("wall time after 2026:  %d\n", now(CLOCK_REALTIME) > 1.767e9);
    // wall time after 2026:  1
    return 0;
}
```

#### How the Kernel Keeps Time

The kernel does not count seconds one by one. It reads a hardware counter that ticks at a fixed rate and converts the count.

1. A **clock source** is that counter. On x86 the usual one is the **TSC** (time stamp counter), which the CPU reads with one instruction. Others are the **HPET** (a separate timer chip), `acpi_pm`, and `kvm-clock` inside virtual machines.
2. The conversion is cheap integer arithmetic: `ns ≈ (cycles × mult) >> shift`.
3. To get each clock, the kernel adds that clock's **offset**. Setting the wall clock changes only the realtime offset, so the monotonic clock does not move.
4. A time service corrects a fast or slow crystal by nudging the conversion rate.
5. The **vDSO** is a small library that the kernel maps into every process. Its `clock_gettime()` reads the counter and the kernel's figures from shared memory, without entering the kernel.

Because of the vDSO, `strace` does not show most clock reads. On the course's test machine, one measurement gave about 35 ns per call through the vDSO and about 174 ns as a real [system call](#25-system-calls-in-depth). Check the clock source when reading the time shows up in a profile: a source that user space cannot read can force the slow path.

> **Diagram:** `t77-read-path` — Reading the Clock Never Enters the Kernel. TSC counter → multiply and shift → add the clock's offset → nanoseconds, all in the vDSO.

```bash
cd /sys/devices/system/clocksource/clocksource0
cat current_clocksource      # tsc            (this and the next: the course's test machine)
cat available_clocksource    # tsc kvm-clock
getconf CLK_TCK              # 100            (unit of the times in /proc)
cat /proc/self/timerslack_ns # 50000          (nanoseconds)
```

#### Timers, Ticks and Sleep Accuracy

The kernel has two notions of "soon".

1. The **tick** is a periodic [timer interrupt](#26-interrupts-in-depth) at a rate called **HZ**, fixed when the kernel is built (commonly 100, 250, 300 or 1000). One period is a **jiffy**: 4 ms at HZ 250, as on lantern-01.
2. A **tickless** kernel (`NO_HZ_IDLE`, the usual choice) stops the tick on idle CPUs to save power.
3. Since 2.6.21, **high-resolution timers** (hrtimers) work in nanoseconds, independent of the tick. `nanosleep()`, POSIX timers and `timerfd` use them. They are kept sorted by expiry, and the hardware is set to interrupt at the next one.
4. The older **timer wheel** still serves coarse timeouts that are usually cancelled before they fire, such as network and disk timeouts.

A sleep is a **lower bound**. Three things make you wake later than you asked:

1. **Timer slack**: the kernel may delay your wake-up so several timers share one interrupt. The default is 50 µs per thread. Change it with `prctl(PR_SET_TIMERSLACK, ns)`. Real-time threads get no slack.
2. **Scheduling delay**: a woken thread is only [runnable](#8-linux-scheduling). It may wait for a CPU.
3. **A blocked event loop**: in Node, a timer callback waits until the running JavaScript returns ([topic 41](#41-event-loops-and-thread-pools)).

> **Diagram:** `t77-late` — A Sleep Ends No Earlier, Often Later. Requested 10 ms, then up to 50 µs of slack, then the wait for a CPU.

A loop that does work and then sleeps a fixed time **drifts**: each round adds its work and lateness. Sleep until an **absolute** time instead, with `clock_nanosleep(CLOCK_MONOTONIC, TIMER_ABSTIME, …)`. Note that setting the wall clock moves timers armed for an absolute realtime value, but not relative ones.

A **`timerfd`** turns a timer into a [file descriptor](#16-file-descriptors). `read()` returns how many times it has expired, so [`epoll`](#65-io-models) can wait for timers and sockets together. With `TFD_TIMER_CANCEL_ON_SET`, an absolute realtime timer reports `ECANCELED` when the clock is set.

```c
#include <stdint.h>
#include <stdio.h>
#include <sys/timerfd.h>
#include <time.h>
#include <unistd.h>

int main(void) {
    int fd = timerfd_create(CLOCK_MONOTONIC, TFD_CLOEXEC);
    // first expiry after 10 ms, then every 10 ms
    struct itimerspec spec = { .it_value = {0, 10000000}, .it_interval = {0, 10000000} };
    timerfd_settime(fd, 0, &spec, NULL);

    struct timespec nap = {0, 55000000};   // be busy elsewhere for 55 ms
    nanosleep(&nap, NULL);

    uint64_t expired = 0;
    read(fd, &expired, sizeof expired);    // one read reports every missed expiry
    printf("at least 5 expiries in one read: %d\n", expired >= 5);
    // at least 5 expiries in one read: 1
    close(fd);
    return 0;
}
```

Windows differs: use `QueryPerformanceCounter` for intervals. Its default timer tick is 64 Hz (15.625 ms).

> **Interactive animation:** `t77-timer-life`

> **Analogy** ⏱️
>
> **Picture it — the foyer clock and Mira's stopwatch**
>
> The foyer clock shows the time of day, and staff sometimes correct it. A stopwatch shows only how long it has been running, and nobody can turn it back. Print tickets from the foyer clock. Time the queue with the stopwatch. In your head, keep two columns: "when" and "how long".

#### NTP, Slewing, Stepping and Leap Seconds

Hardware clocks drift. **NTP** (Network Time Protocol) services such as `chrony`, `ntpd` or `systemd-timesyncd` compare the machine with time servers and correct it through `adjtimex()`.

1. **Slewing** runs the clock slightly fast or slow until the error is gone. Time never jumps. The monotonic clock changes rate too, but never goes back.
2. **Stepping** sets the wall clock at once. It can jump forwards or backwards.
3. `chrony` slews by default. The line `makestep 0.1 3` lets it step an error larger than 0.1 s, but only in its first three updates. Stepping is safest at boot, before programs that care have started.
4. `maxslewrate` caps the correction speed. Its default is 83,333 ppm (parts per million), one twelfth. At that rate a 1 s error takes at least 12 s to remove.

> **Diagram:** `t77-slew-step` — Step Jumps Back, Slew Slows Down. A wall clock 1 s ahead: a step repeats one second; a slew at 1/12 catches up over 12 s.

A **leap second** is an extra second that was sometimes added to UTC to stay close to the Earth's rotation. 27 were added from 1972 to 2016, and none since.

1. Unix time has no room for 23:59:60, so Linux set the wall clock back one second.
2. **Smearing** avoids the jump: the server spreads the second over many hours. Google used a 20-hour window, about 14 ppm slower.
3. **June 2012:** the kernel forgot to tell its high-resolution timers about the change. They then fired one second early, so many sleeping programs spun and Linux servers showed sudden load. Setting the clock made the kernel refresh the timers.
4. **End of 2016:** Cloudflare's DNS software subtracted two wall-clock readings, got a negative number and crashed part of the resolver.
5. **October 2026:** the General Conference on Weights and Measures voted to raise the allowed gap between UTC and Earth-rotation time from 0.9 s to 3600 s, effective 20 May 2027. No leap second is expected for centuries. Old logs and software still carry the rules.

#### Year 2038 and Time Namespaces

A signed 32-bit count of seconds since the Epoch reaches its maximum at 03:14:07 UTC on 19 January 2038. One second later it wraps to a date in December 1901.

1. 64-bit Linux, including lantern-01, already uses a 64-bit `time_t` (the C type for Epoch seconds).
2. Linux 5.6 added 64-bit time system calls for 32-bit machines. A 32-bit program also needs glibc 2.34 or later and must be built with `-D_TIME_BITS=64 -D_FILE_OFFSET_BITS=64`.
3. The risk that remains: old 32-bit binaries, 32-bit fields in file formats and network protocols, and embedded devices that are never rebuilt.

```bash
date -u -d @2147483647 '+%F %T'     # 2038-01-19 03:14:07
node -e 'const last = 2147483647; const wrapped = (last + 1) | 0;   // force 32 bits
console.log(wrapped, new Date(wrapped * 1000).toISOString())'
# -2147483648 1901-12-13T20:45:52.000Z
```

A **time namespace** (Linux 5.6) gives a group of processes its own offsets for the monotonic and boottime clocks. It exists so that a [container](#74-namespaces-and-cgroups) moved to another machine does not see those clocks jump backwards. It does **not** virtualise the wall clock. The offsets can be written only before the first process enters.

```bash
# needs root; the new namespace starts one week "older" on the boottime clock
unshare --time --boottime 604800 --fork sh -c '
  grep boottime /proc/self/timens_offsets | tr -s " "
  read up rest < /proc/uptime
  [ "${up%.*}" -ge 604800 ] && echo "uptime is over a week"
'
# boottime 604800 0
# uptime is over a week
```

#### CPU Time: Real, User, Sys and Steal

The `time` command reports three numbers.

1. **real** is elapsed time from start to end.
2. **user** is CPU time spent in the program's own code.
3. **sys** is CPU time the kernel spent working for the program, for example in system calls.

`user + sys` above `real` means several CPUs ran at once. Far below `real` means the program mostly waited, for disk, network, a lock or a free CPU.

A process's figures are in `/proc/<pid>/stat` as `utime` and `stime`, counted in units of 1/100 s (`CLK_TCK`), whatever HZ is. In a virtual machine there is one more: **steal** (`st` in `top` and `vmstat`) is time when your virtual CPU wanted to run but the [hypervisor](#76-virtualisation) ran something else. High steal makes work slow although your own programs did not change.

> **Diagram:** `t77-cpu-time` — Real Time Is Not CPU Time. `nightly`: 6 min of CPU inside 10 min elapsed; a 4-thread burst: 4 s of CPU in 1 s.

#### Time in Node.js

1. `Date.now()` and `new Date()` read the **wall clock**, in whole milliseconds. Use them for timestamps.
2. `performance.now()` is **monotonic**: milliseconds (with a fraction) since the process started.
3. `process.hrtime.bigint()` is monotonic nanoseconds as a `BigInt`. Only differences mean anything.
4. `process.cpuUsage(previous)` returns `{user, system}` in microseconds for **all threads** of the process. `process.threadCpuUsage()` (22.19.0 and later) covers one thread.
5. `setTimeout(fn, delay)` takes whole milliseconds, at least 1. A delay above 2147483647 ms (about 24.86 days) is **set to 1 ms**, with a warning.
6. A timer can fire **slightly early** by your stopwatch. Node's timer library, libuv, keeps the loop time in whole milliseconds. On the course's test machine, 1 run in 200 of a 10 ms timer fired after 9.14 ms.

```javascript
const start = process.hrtime.bigint(), cpu0 = process.cpuUsage();
Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100); // sleep 100 ms
const slept = process.cpuUsage(cpu0);
const ms = Number(process.hrtime.bigint() - start) / 1e6;
console.log(ms >= 99, (slept.user + slept.system) / 1000 < 50);   // true true

const cpu1 = process.cpuUsage(), end = performance.now() + 100;
while (performance.now() < end);                                  // burn CPU
const spun = process.cpuUsage(cpu1);
console.log((spun.user + spun.system) / 1000 > 20);               // true
// Same elapsed time, very different CPU time.
```

#### When to Use It & How to Approach Problems with It

Recognise the problem by its wording: "how long", "after N seconds", "every N seconds", "when did", "how much CPU".

1. Name the question. **When** did it happen: wall clock. **How long** did it take: monotonic. **How much CPU**: a CPU-time clock.
2. Ask whether suspended time counts. If it does, use boottime.
3. Ask whether the value leaves this process or machine. A monotonic value means nothing on another machine or after a reboot, so store wall time there.
4. For repeats, compute each deadline from the first one, not from "now".
5. Treat timeouts as "not before", never "exactly at".
6. For tests, pass the clock in as a function, so a test can move time without sleeping.
7. When times look wrong, check in this order: did the wall clock step (time service logs), is the event loop blocked, is the machine short of CPU or losing it to steal ([topic 79](#79-performance-method)).

Do not use a timer where you can wait for an event: a sleep that hopes another process is ready is a race. Do not use timestamps from two machines to order events closely, because their clocks never agree exactly. Use a sequence number from one writer.

- **Strength — Cheap reads.** Through the vDSO, reading a clock costs tens of nanoseconds.
- **Weakness — Lower bounds only.** A normal Linux timer promises no upper limit on lateness.
- **Best Practice — Two clocks, two jobs.** Wall time for records, monotonic time for durations.
- **Anti-Pattern — `Date.now()` subtraction.** A clock step turns it into a negative or huge duration.

> **Key idea**
>
> A wall clock answers "when"; a monotonic clock answers "how long". Anything that can be set must not measure a duration.

> **Tip**
>
> In Node, `const t0 = performance.now()` and `performance.now() - t0` is all most duration code needs.

> **Warning**
>
> `setTimeout(expireHold, 30 * 24 * 3600 * 1000)` does not wait 30 days. The value is above the limit, so Node runs it after 1 ms. Store the expiry time and re-arm in shorter steps.

> **Interview**
>
> "Why not `Date.now()` for timing?" Say: the wall clock can be stepped by NTP, an administrator or a virtual machine restore; monotonic cannot go backwards. Then add that monotonic stops during suspend, and boottime does not.

### Questions

1. Mira's seat hold ends four minutes early

`boxoffice` holds seat F7 for Mira for 5 minutes (300 s) while she pays. One minute into the hold, the server's wall clock, which had been 10 minutes slow, is stepped forward by 600 s. Dev then asks for F7.

```text
hold starts      wall 17:50:00   monotonic    0 s
60 s later       wall 18:01:00   monotonic   60 s   (wall was stepped +600 s)
hold length      300 s
```

Does Mira still hold the seat?

#### 1. Expire by Wall Clock **Frees the seat early**

The code stores `Date.now() + 300000` and compares. Picture the foyer clock being corrected: the deadline stays where it was while "now" leaps past it.

```javascript
// The clocks are passed in, so the step can be replayed without touching the machine.
let wall = 1_000_000, mono = 0;                 // milliseconds
const advance = (ms) => { wall += ms; mono += ms; };

const deadline = wall + 300_000;                // wall-clock deadline
advance(60_000);
wall += 600_000;                                // the step: only the wall clock moves
console.log("expired:", wall >= deadline);      // expired: true
console.log("age seen:", (wall - (deadline - 300_000)) / 1000, "s"); // age seen: 660 s
console.log("real age:", mono / 1000, "s");     // real age: 60 s
```

A step backwards is the opposite bug: the hold would last 15 minutes and the seat would sit unsold.

#### 2. Expire by Monotonic Clock **Correct**

Store the deadline on a clock that nobody can set. In real code use `performance.now()`.

```javascript
let wall = 1_000_000, mono = 0;
const advance = (ms) => { wall += ms; mono += ms; };

const deadline = mono + 300_000;                // monotonic deadline
advance(60_000);
wall += 600_000;                                // the step does not touch mono
console.log("expired:", mono >= deadline);      // expired: false
advance(240_000);
console.log("expired:", mono >= deadline);      // expired: true
```

- **Watch out:** a monotonic value is useless after a reboot. If holds must survive a restart, save a wall-clock expiry too, and decide what a step should mean.

> **Interactive animation:** `t77-q-hold`

2. Where did the ten minutes of `nightly` go?

`nightly` is the 02:00 job on lantern-01. It reads about 2 GB, runs at nice 10 and uses about 6 minutes of CPU. One night you run it under `time` and see:

```text
real    10m0.000s
user     5m15.000s
sys      0m45.000s
```

How many CPUs did it keep busy on average, what was it doing for the rest, and how do you find out?

#### 1. Subtract CPU Time from Real Time **240 s not running**

Picture one bar of 600 s. Colour in the CPU seconds; the blank part is waiting.

```javascript
const real = 10 * 60, user = 5 * 60 + 15, sys = 45;   // seconds, from `time`
const cpu = user + sys;
console.log("CPU seconds:", cpu);                     // CPU seconds: 360
console.log("CPUs busy:", cpu / real);                // CPUs busy: 0.6
console.log("not on a CPU:", real - cpu, "s");        // not on a CPU: 240 s
```

The 240 s can be disk reads (`nightly` reads about 2 GB), or waiting for a CPU (it runs at nice 10), or a lock. In a virtual machine, part can be steal. `time` cannot tell these apart, so look while it runs:

```bash
pid=$$                                    # here: this shell; use nightly's PID
awk '{print "utime+stime ticks:", ($14 + $15 >= 0)}' /proc/$pid/stat   # utime+stime ticks: 1
grep -c '^State:' /proc/$pid/status       # 1   (R = wants CPU, D = waiting for disk)
awk '/^cpu /{print "steal field present:", (NF >= 9)}' /proc/stat
# steal field present: 1
```

- **Tip:** sample the state a few times. Mostly `D` points to disk, mostly `R` with little CPU gained points to CPU competition ([topic 79](#79-performance-method)).
- **Watch out:** `$14` and `$15` are only right when the command name has no spaces.

3. The seat-map refresh drifts

`boxoffice` should rebuild the Screen 1 seat map every second. Each rebuild costs 2 ms, and assume each wake-up is 1 ms late. After 600 refreshes (nominally 10 minutes), how late is the last one?

#### 1. Sleep a Fixed Time After Each Run **1.8 s behind**

Each round is work, then a fresh 1000 ms sleep, then lateness. Every round pushes all later ones.

```javascript
let now = 0;                              // virtual clock, ms
const work = 2, late = 1, period = 1000;
let started = 0;
for (let n = 1; n <= 600; n++) {
    now += period + late;                 // sleep, waking late
    started = now;
    now += work;                          // rebuild the map
}
console.log("behind by", (started - 600 * period) / 1000, "s"); // behind by 1.798 s
```

The same shape appears in `setTimeout` calls that re-arm at the end of the callback.

#### 2. Aim at Absolute Deadlines **1 ms behind**

Deadline `n` is `n × period` from the start. Sleep only for what is left, so lateness is not carried forward.

```javascript
let now = 0;
const work = 2, late = 1, period = 1000;
let started = 0;
for (let n = 1; n <= 600; n++) {
    const wait = Math.max(0, n * period - now);  // remaining time, not a full period
    now += wait + late;
    started = now;
    now += work;
}
console.log("behind by", started - 600 * period, "ms"); // behind by 1 ms
```

- **Tip:** take `now` from a monotonic clock. In C, `clock_nanosleep` with `TIMER_ABSTIME` does this for you.
- **Watch out:** if one run takes longer than a period, decide whether to skip the missed ticks or run them back to back. For a seat map, skipping is right: only the newest picture matters.

> **Interactive animation:** `t77-q-drift`

4. Pick a clock for five jobs

Dev reviews a change to the Lantern Cinema code. Choose the clock for each line, and say why.

1. The time written into each `bookings.log` record.
2. The latency of a booking request (5 ms of CPU plus a 2 ms `fsync`).
3. The CPU cost of rendering one ticket in `ticketd` (story figure: 40 ms).
4. A 10-minute sign-in session on a staff tablet that sleeps in a drawer.
5. The "doors open" reminder for Saturday at 19:30.

#### 1. Ask What Each Number Means **One clock each**

1. Log record: `CLOCK_REALTIME`. People and other machines must read it.
2. Latency: monotonic. It is a duration, and it includes waiting for `fsync`.
3. Ticket cost: thread or process CPU time. Elapsed time would also count waiting for a CPU.
4. Tablet session: boottime, so that the sleep in the drawer counts. A monotonic clock would stop.
5. Reminder: realtime with an absolute timer, because 19:30 is a calendar time. If the clock is set, the timer must follow it.

```javascript
const at = new Date().toISOString();            // 1: wall time for the record
const t0 = performance.now(), c0 = process.cpuUsage();
let sum = 0;
for (let i = 0; i < 3e6; i++) sum += i % 7;     // stand-in for rendering a ticket
const elapsed = performance.now() - t0;         // 2: monotonic duration
const c = process.cpuUsage(c0);                 // 3: CPU time, microseconds
console.log(at.endsWith("Z"), elapsed > 0, c.user + c.system > 0, sum > 0);
// true true true true
```

Node's timers are monotonic, so they do not count suspended time. For job 4, keep the expiry on the server, or check it when the tablet wakes. On Linux, the first number in `/proc/uptime` includes the time asleep. For job 5, re-check the wall clock from time to time instead of arming one long `setTimeout`.

---

<a id="78-tracing-and-profiling"></a>

## 78. Tracing and Profiling: strace, perf, ftrace and eBPF

### Theory

- **strace on a syscall-heavy loop** `74× slower` <!-- bad -->
- **Filtered with `--seccomp-bpf`** `no visible cost` <!-- great -->
- **Usual sampling rate** `99 Hz` <!-- ok -->

**Tracing** records events as they happen: this system call, then that one. **Profiling** asks where the time or some other resource went. Both let you watch a running program without editing its code. `ticketd` needs 40 ms of CPU per ticket: a profiler says which function uses it. A booking on lantern-01 takes too long: a tracer says which call it waited in.

The one rule behind all of these tools: **every observation costs something, and the cost grows with how often you stop to look and how much you copy out each time.** Choose the cheapest method that still answers your question.

#### Counting, Sampling and Tracing

1. **Counting** adds 1 to a number on every event. You learn how often, not when or why. `/proc` counters, `perf stat` and in-kernel tables work this way. Cost: very low.
2. **Sampling** looks at intervals, for example 99 times a second, and notes what is running. You get a statistical picture. Cost: set by the sampling rate, not by how busy the program is.
3. **Tracing** records every event with its details. You get the exact order. Cost: grows with the event rate, and so does the size of the output.

> **Diagram:** `t78-three-ways` — Three Ways to Watch the Same Six Calls. Same event stream → a count, a few samples, or a full record.

Sampling has one classic trap. If the program does something on a regular beat and you sample on the same beat, you always catch the same moment. This simulation has a job that runs for 1 ms at the start of every 10 ms, so its true share is 10%.

```javascript
// A job runs 1 ms out of every 10 ms. Sample it at two different periods.
const busy = (timeUs) => timeUs % 10_000 < 1_000; // true share: 10%

function sample(periodUs, count) {
    let hits = 0;
    for (let i = 0; i < count; i++) if (busy(i * periodUs)) hits++;
    return (100 * hits) / count;
}

// Same beat as the job: every sample lands on the same spot.
console.log(sample(10_000, 1000).toFixed(1));  // 100.0
// Slightly different beat: the samples spread over the whole cycle.
console.log(sample(10_100, 1000).toFixed(1));  // 10.0
```

This is why profilers are often run at 99 Hz instead of 100 Hz.

#### strace: Every System Call of One Process

`strace` prints each [system call](#1-what-an-os-does) a process makes and each signal it receives: the name, the arguments, the result and the error code. It writes to standard error, or to a file with `-o`.

1. `-f` also follows new threads and child processes. With `-p`, it attaches to all threads of the process. Without it, a Node.js program looks almost idle, because its pool threads are not watched.
2. `-e trace=openat,fsync` keeps only those calls. Classes start with `%`: `%file`, `%network`, `%process`, `%signal`, `%desc`, `%memory`. `-P path` keeps calls that touch one path.
3. `-c` prints a summary table (time, calls, errors) instead of the list. By default the time column is **CPU time inside the kernel**, not waiting. Add `-w` for wall-clock time.
4. `-T` shows how long each call took. `-tt` adds the time of day with microseconds.
5. `-y` prints the file path behind each descriptor (`-yy` adds socket details). `-s 200` shows longer strings; the default cuts them at 32 characters.
6. `-k` prints the user-space call stack after each call. Some frames may carry the name of a nearby symbol, so read them with care.
7. `-p PID` attaches to a running process. Ctrl-C detaches and leaves it running.

Here is one booking seen from the kernel's side. Seat F7 is byte 66 of `screen1.map` (row F is the sixth row, 12 seats per row: 5 × 12 + 6).

```bash
# Make a free seat map and a tiny "booking" that marks F7 as sold.
printf '.%.0s' {1..120} > screen1.map
cat > book.js <<'JS'
const fs = require("fs");
const fd = fs.openSync("screen1.map", "r+");
fs.writeSync(fd, "X", 66);   // one byte at offset 66 = seat F7
fs.fsyncSync(fd);            // force it to the disk
fs.closeSync(fd);
JS
# -f all threads, -y show paths, -P only calls touching this file.
strace -f -y -P screen1.map -e trace=openat,pwrite64,fsync,close -o trace.txt node book.js
# Remove thread ids, descriptor numbers and the folder name, which change between runs.
sed -E "s/^[0-9]+ +//; s/[0-9]+<[^>]*screen1\.map>/FD<screen1.map>/g; s/AT_FDCWD<[^>]*>/AT_FDCWD/" trace.txt |
    grep -E '^(openat|pwrite64|fsync|close)\('
# openat(AT_FDCWD, "screen1.map", O_RDWR|O_CLOEXEC) = FD<screen1.map>
# pwrite64(FD<screen1.map>, "X", 1, 66) = 1
# fsync(FD<screen1.map>) = 0
# close(FD<screen1.map>) = 0
```

`strace` does **not** show everything. Clock reads served by the [vDSO](#32-elf-linking-loading) never enter the kernel. Page faults are not system calls. Operations submitted through [io_uring](#66-io-uring-and-zero-copy) rings do not appear one by one.

`ltrace` is the sibling for **library** calls such as `puts` or `strlen`. It is handy on a small C program, but in production a uprobe (below) is the usual choice.

```c
#include <stdio.h>
#include <string.h>

int main(int argc, char **argv) {
    char seat[] = "F7";
    printf("%zu\n", strlen(argc > 1 ? argv[1] : seat));
    puts("booked");
    return 0;
}
```

```bash
gcc -O0 -fno-builtin -o seat seat.c
ltrace -e strlen+puts -o calls.txt ./seat > /dev/null
grep -oE '(strlen|puts)\("[^"]*"\) += [0-9]+' calls.txt | tr -s ' '
# strlen("F7") = 2
# puts("booked") = 7
```

#### Why strace Is Slow

`strace` is built on `ptrace`, the same interface debuggers use. The kernel **stops the traced thread** when it enters a system call and again when it leaves. Each stop means: switch to the `strace` process, let it read registers and memory, then switch back.

> **Diagram:** `t78-ptrace-stops` — One System Call Under strace Stops Twice. Traced thread → stop at entry → strace → resume → kernel → stop at exit → strace → resume.

Measured on the course's test machine with a program that makes 200,000 one-byte writes:

1. No tracing: 0.027 s.
2. `strace -f`: 2.005 s, about 74 times slower. That is about 10 µs extra per call.
3. `strace -f -e trace=openat`: 1.106 s. The filter only hides output. The thread **still stops at every call**.
4. `strace -f --seccomp-bpf -e trace=openat`: 0.027 s. A small filter inside the kernel (see [seccomp](#72-access-control)) stops the thread only for the traced calls.

`--seccomp-bpf` works only together with `-f`, cannot be used when attaching with `-p`, and cannot be combined with `-b`.

#### perf: Counters, Samples and Flame Graphs

`perf` is the command-line front end to the kernel call `perf_event_open`. It can read **hardware counters** (CPU cycles, instructions, cache misses, branch misses), **software events** (CPU time, context switches, page faults) and tracepoints.

1. `perf stat CMD` counts events for a whole run. When you ask for more events than the CPU has counters, the kernel takes turns and `perf` scales the numbers, so they become estimates.
2. `perf record -F 99 -g -p PID -- sleep 30` samples the stack 99 times a second and writes `perf.data`. `-a` samples all CPUs. `-g` records call stacks.
3. `perf report` shows the functions with the most samples. `perf top` shows them live.
4. Stacks are walked with **frame pointers** by default (a register that links each call frame to its caller). Code built without them gives broken stacks; `--call-graph dwarf` is the heavier alternative.
5. JavaScript compiled at run time has no symbol table. `node --perf-basic-prof` writes a `/tmp/perf-PID.map` file so that `perf` can name those functions.

```bash
# Documentation-derived: not run here.
perf stat -- node render.js                  # cycles, instructions, context switches, faults
perf record -F 99 -g -p 4200 -- sleep 30     # sample ticketd for 30 seconds
perf report                                  # hottest functions first
```

Who may use it is set by `kernel.perf_event_paranoid`. The kernel's default is `2`; distributions may set it higher.

1. `-1`: every user may use (almost) all events.
2. `0` and above: ordinary users cannot use raw tracepoints or function tracing.
3. `1` and above: also no access to CPU-wide events.
4. `2` and above: also no profiling of the kernel.

The capability `CAP_PERFMON` (Linux 5.8) lifts these limits for one program without making it root. The limits exist because samples can contain register values and addresses, which may leak private data.

A **flame graph** is a picture of many stack samples.

1. Each box is a function. The box **under** it is its caller, so the y axis is stack depth.
2. The **width** of a box is the share of samples that contain that function.
3. The x axis is **not time**. Functions are sorted by name, so that identical stacks merge into one wide box.
4. Look for wide boxes near the top: that is where the CPU was actually running.
5. Colour usually has no meaning.

> **Diagram:** `t78-flame` — In a Flame Graph, Width Is Samples, Not Time. 200 samples of `ticketd` → `encodeQr` is 60% wide.

The usual recipe uses the FlameGraph scripts: `perf script`, then `stackcollapse-perf.pl`, then `flamegraph.pl`. A browser's "flame **chart**" looks similar but does have time on the x axis.

#### ftrace and tracefs: the Kernel's Own Tracer

The kernel has a tracer built in. You control it by reading and writing files in **tracefs**, normally mounted at `/sys/kernel/tracing` (root only in the usual setup).

1. **Trace events** are fixed hook points (**tracepoints**) compiled into the kernel, such as `sched/sched_process_exec` or `syscalls/sys_enter_openat`. When off, a tracepoint costs almost nothing.
2. Switch one on with `echo 1 > events/<group>/<name>/enable`. Write a condition to its `filter` file to drop events inside the kernel.
3. **Tracers** are chosen in `current_tracer`. `function` logs kernel function calls, `function_graph` shows them as a call tree. Narrow them with `set_ftrace_filter` and `set_ftrace_pid`.
4. Events go into a **ring buffer** in memory. Read `trace` for a snapshot, or `trace_pipe` to consume them live. If you read too slowly, events are lost.
5. `instances/<name>/` gives you a private buffer and private switches, so you do not disturb someone else's trace.
6. `trace-cmd` is the friendlier front end: `trace-cmd record -e sched -P 4200`, then `trace-cmd report`.

> **Diagram:** `t78-tracefs` — tracefs Is a Control Panel Made of Files. Hook fires → filter → ring buffer → `trace` or `trace_pipe`.

This really runs on the test machine. It records one event type in a private instance and removes it afterwards.

```bash
# Run as root. A private mount namespace keeps the tracefs mount to ourselves.
unshare -m bash <<'SH'
mount -t tracefs nodev /sys/kernel/tracing
I=/sys/kernel/tracing/instances/t78_events_$$
mkdir "$I"                                          # private buffer and switches
E=$I/events/sched/sched_process_exec
echo 'filename ~ "*/true"' > "$E/filter"            # filtered inside the kernel
echo 1 > "$E/enable"
/bin/true
/bin/true
echo 0 > "$E/enable"
grep -o 'sched_process_exec: filename=[^ ]*' "$I/trace"
# sched_process_exec: filename=/bin/true
# sched_process_exec: filename=/bin/true
rmdir "$I"                                          # leave nothing behind
SH
```

On this machine the `function` tracer refuses to start (`Operation not permitted`), so treat function tracing as documentation-derived here.

#### kprobes and uprobes: Hooks You Add Yourself

Tracepoints exist only where kernel developers put them. **Probes** can be added at run time almost anywhere.

1. A **kprobe** hooks a kernel instruction, usually a function entry; a **kretprobe** hooks the return. It depends on internal function names, which change between kernel versions. Some functions cannot be probed. The test machine was built without kprobes.
2. A **uprobe** does the same for a user program or library, at a file plus an offset. It fires for every process that maps that file.
3. Each hit enters the kernel, so a probe on a very hot function is expensive.
4. A tracepoint is a fairly stable interface. A probe is not. Use the tracepoint when one exists.

This real run attaches a uprobe to a function in our own small program. No code in the program changes.

```c
#include <stdio.h>

__attribute__((noinline)) void render(int seat) { printf("ticket %d\n", seat); }

int main(void) {
    for (int seat = 1; seat <= 3; seat++) render(seat);
    return 0;
}
```

```bash
gcc -O1 -o ticket ticket.c
# A uprobe needs the offset of the function inside the FILE: translate its address.
addr=0x$(nm ticket | awk '$3 == "render" {print $1}')
while read -r type offset vaddr _ _ size _; do
    if [ "$type" = LOAD ] && (( addr >= vaddr && addr < vaddr + size )); then
        off=$(printf 0x%x $(( addr - vaddr + offset )))
    fi
done < <(readelf -lW ticket)
export off
unshare -m bash <<'SH'
mount -t tracefs nodev /sys/kernel/tracing
T=/sys/kernel/tracing; g=t78_probe_$$
echo "p:$g/render $PWD/ticket:$off seat=%di:s32" >> $T/uprobe_events   # %di = 1st argument
mkdir $T/instances/$g
echo 1 > $T/instances/$g/events/$g/render/enable
./ticket > /dev/null
echo 0 > $T/instances/$g/events/$g/render/enable
grep -o 'seat=.*' $T/instances/$g/trace
rmdir $T/instances/$g
echo "-:$g/render" >> $T/uprobe_events                                 # remove the probe
SH
# seat=1
# seat=2
# seat=3
```

#### eBPF: Small Verified Programs Inside the Kernel

**eBPF** lets you load your own small program into the kernel and attach it to an event: a tracepoint, a kprobe or uprobe, a timer-driven sample, a network hook or a security hook. The program counts and filters **inside** the kernel, so only the result travels to user space.

1. The program is **bytecode** (instructions for a virtual CPU), loaded with the `bpf` system call.
2. The **verifier** checks it once, at load time. It follows every possible path and rejects reads of unset registers, out-of-bounds memory access, unreachable instructions and loops it cannot prove will end. Privileged programs are limited to 1 million verified instructions, unprivileged ones to 4,096 instructions; the stack is 512 bytes.
3. An accepted program is **JIT compiled** to native code.
4. **Maps** are tables shared between the program and user space: hash, array, per-CPU variants, ring buffer and more.
5. A program may call only the kernel's approved **helpers** and **kfuncs** (kernel functions opened to eBPF).
6. **BTF** is compact type information about the running kernel, in `/sys/kernel/btf/vmlinux`. With **CO-RE** (Compile Once, Run Everywhere), the loader adjusts field offsets to this kernel, so one built program works on several versions.

> **Diagram:** `t78-ebpf-path` — eBPF Counts in the Kernel and Sends Only the Answer. Load → verify → JIT → attach → update map → user space reads.

> **Interactive animation:** `t78-ebpf-life`

You can watch the verifier without any eBPF tool. This C program hands four tiny programs to the kernel and prints its answer. Nothing is attached to any event.

```c
#include <errno.h>
#include <linux/bpf.h>
#include <stdio.h>
#include <string.h>
#include <sys/syscall.h>
#include <unistd.h>

#define INSN(c, o) { .code = (c), .off = (o) }
static const struct bpf_insn MOV0 = { .code = BPF_ALU64 | BPF_MOV | BPF_K };   /* r0 = 0 */
static const struct bpf_insn EXIT = INSN(BPF_JMP | BPF_EXIT, 0);

static void load(const char *name, const struct bpf_insn *code, int n, const char *clue) {
    static char log[4096];
    union bpf_attr a;
    memset(&a, 0, sizeof a);
    a.prog_type = BPF_PROG_TYPE_SOCKET_FILTER;
    a.insns = (unsigned long)code;  a.insn_cnt = n;
    a.license = (unsigned long)"GPL";
    a.log_buf = (unsigned long)log; a.log_size = sizeof log; a.log_level = 1;
    int fd = syscall(__NR_bpf, BPF_PROG_LOAD, &a, sizeof a);
    if (fd >= 0) { printf("%s: loaded\n", name); close(fd); }
    else printf("%s: rejected (%s)\n", name, strstr(log, clue) ? clue : strerror(errno));
}

int main(void) {
    struct bpf_insn good[] = { MOV0, EXIT };
    struct bpf_insn unset[] = { EXIT };                        /* returns an unset register */
    struct bpf_insn dead[] = { MOV0, EXIT, MOV0, EXIT };       /* second half unreachable */
    struct bpf_insn spin[] = { MOV0, INSN(BPF_JMP | BPF_JEQ | BPF_K, -1), EXIT };
    load("return 0", good, 2, "");          // return 0: loaded
    load("no value", unset, 1, "R0 !read_ok");          // no value: rejected (R0 !read_ok)
    load("dead code", dead, 4, "unreachable insn");     // dead code: rejected (unreachable insn)
    load("endless loop", spin, 3, "infinite loop");     // endless loop: rejected (infinite loop)
    return 0;
}
```

Three ways to write such programs:

1. **bpftrace**: a short script language for one-liners.
2. **bcc**: Python and C tools that compile on the target machine, so they need the compiler and kernel headers there. Ready-made ones include `execsnoop`, `opensnoop`, `biolatency`, `runqlat`, `profile` and `offcputime`.
3. **libbpf with CO-RE**: C programs shipped as one binary.

```bash
# Documentation-derived (upstream one-liners): not run here.
bpftrace -e 'tracepoint:syscalls:sys_enter_openat { printf("%s %s\n", comm, str(args.filename)); }'
bpftrace -e 'tracepoint:raw_syscalls:sys_enter { @[comm] = count(); }'     # system calls per program
bpftrace -e 'profile:hz:99 { @[kstack] = count(); }'                       # sample kernel stacks
```

Older bpftrace releases write `args->filename` instead of `args.filename`. Loading eBPF needs privilege (`CAP_BPF`, Linux 5.8, or root); unprivileged loading is often switched off with `kernel.unprivileged_bpf_disabled`. Windows has [its own project to run eBPF programs](https://github.com/microsoft/ebpf-for-windows), still work in progress.

#### On-CPU and Off-CPU Time

A CPU profiler samples only what is **running**. A thread that waits for a disk, a lock, a socket or its turn on a CPU produces no samples. **Off-CPU analysis** measures that waiting: record the time and stack when a thread leaves the CPU, and again when it returns.

> **Diagram:** `t78-offcpu` — A CPU Profile Sees Only the Running Part. A 47 ms booking: 5 ms on CPU, 42 ms asleep in `fsync`.

1. Quick check: compare wall-clock time with CPU time (`time`, or `process.cpuUsage()` in Node). A large gap means waiting.
2. For one process: `strace -f -T` shows which system call took long.
3. System-wide: bcc `offcputime`, or `perf record --off-cpu` (built on eBPF).
4. `/proc/PID/schedstat` shows time spent running and time spent waiting for a CPU.

#### Node.js Tools

1. `node --cpu-prof app.js` samples the JavaScript stacks (every 1,000 µs by default) and writes a `.cpuprofile` file when the program exits. Open it in Chrome DevTools.
2. `node --inspect` (or sending `SIGUSR1`) opens the debugger port, by default `127.0.0.1:9229`. Never bind it to a public address: whoever connects can run code.
3. `node:perf_hooks` measures from inside: `performance.measure`, `monitorEventLoopDelay` (see [event loops](#41-event-loops-and-thread-pools)).
4. `process.report` writes a JSON snapshot: stacks, libuv handles, resource use. It can contain **environment variables**, so secrets; use `--report-exclude-env` (Node 22.13).

This program profiles itself in a child process and then reads the profile file.

```javascript
// Goal: find the function that holds the CPU. Steps: write a script, run it with
// --cpu-prof, count the samples whose top frame is in each function.
const fs = require("fs");
const { execFileSync } = require("child_process");
fs.writeFileSync("render.js", `
    function work(n) { let x = 0; for (let i = 0; i < n; i++) x = (x * 31 + i) % 1000003; return x; }
    function encodeQr() { let x = 0; for (let i = 0; i < 3e7; i++) x = (x * 31 + i) % 1000003; return x; }
    function buildPdf() { let x = 0; for (let i = 0; i < 1e7; i++) x = (x * 37 + i) % 1000033; return x; }
    let sink = 0;
    for (let ticket = 0; ticket < 10; ticket++) sink += encodeQr() + buildPdf();
    if (sink < 0) console.log(sink);
`);
execFileSync(process.execPath, ["--cpu-prof", "--cpu-prof-name=ticket.cpuprofile", "render.js"]);

const profile = JSON.parse(fs.readFileSync("ticket.cpuprofile", "utf8"));
const self = {}; // samples in which the function itself was running
for (const node of profile.nodes) {
    const name = node.callFrame.functionName;
    self[name] = (self[name] || 0) + node.hitCount;
}
console.log(self.encodeQr > self.buildPdf);                     // true
console.log(self.encodeQr > 1.8 * self.buildPdf);               // true  (3 times the loop)
console.log(Array.isArray(profile.samples), profile.samples.length > 50);  // true true
// Cost: sampling adds little, but the file grows with run time.
```

A diagnostic report is just as easy to take, and shows why it needs care:

```javascript
process.env.PAYMENT_KEY = "not-a-real-key";
const report = process.report.getReport();   // the same data a report file would hold

for (const part of ["header", "javascriptStack", "libuv", "resourceUsage"])
    console.log(part, part in report);
// header true
// javascriptStack true
// libuv true
// resourceUsage true
console.log(report.environmentVariables.PAYMENT_KEY);   // not-a-real-key
process.report.excludeEnv = true;                       // switch it off for reports
console.log("environmentVariables" in process.report.getReport());  // false
```

> **Analogy** 🔍
>
> **Picture it — three ways to watch the cinema doors**
>
> A click counter at the door tells you how many people came (counting). A photo every ten seconds shows roughly who is inside (sampling). A guard who stops each person and writes down their name knows everything, but the queue outside grows (tracing with `strace`). Track in your head: **where** the hook sits, **how often** it fires, and **how much** leaves the kernel.

#### When to Use It & How to Approach Problems with It

Recognise the shape of the question first.

1. **"Why does it fail?"** (cannot open, permission denied, hangs at start): `strace -f` with `-y`, on a test copy if you can.
2. **"Why is the CPU busy?"**: a sampling profile (`--cpu-prof`, `perf record`), read as a flame graph.
3. **"Why is it slow while the CPU is idle?"**: off-CPU analysis, `strace -T`, or wall time against CPU time.
4. **"Who on this machine does X?"**: a system-wide hook: trace events, bpftrace, `execsnoop`.
5. **"How often does X happen?"**: count, do not trace.

The recipe:

1. Write the question in one sentence, with the process and the time window.
2. Start with counters (`top`, `vmstat`, see [a method for slow systems](#79-performance-method)).
3. Pick the cheapest tool that can answer: count, then sample, then trace.
4. Filter **in the kernel** (event filter, eBPF condition, `--seccomp-bpf`), not after copying everything out.
5. Limit the run: one process, a few seconds, output to a file.
6. Remove probes and instances, and check that the service is healthy.

- **Strength — strace needs no setup.** It works on any program without source code and shows errors exactly.
- **Weakness — strace stops the target.** A busy service can slow down badly; a timeout may follow.
- **Best Practice — Aggregate in the kernel.** eBPF and event filters send far less data out.
- **Anti-Pattern — Trace everything, read later.** The output is huge, events get lost and the measured program changes its behaviour.

> **Key idea**
>
> Cost follows the number of stops and the bytes copied out. Count or sample first; trace only what you have narrowed down.

> **Tip**
>
> `strace -f -c -w -p PID` for a few seconds gives a wall-clock summary of where a process sits, before you read a single line. It still slows the process while attached.

> **Warning**
>
> Trace output is sensitive data. `strace` shows buffers (passwords, card numbers), reports show environment variables, and samples can hold register values. Store the files like secrets. Also, a traced setuid program runs without its extra privileges, only one tracer can attach to a thread, and Ubuntu by default lets an ordinary user attach only to descendants of the tracing process.

> **Interview**
>
> "What is the difference between `strace`, `perf` and eBPF?" Answer with mechanisms: `ptrace` stops the process at each call; `perf` counts and samples; eBPF runs verified code inside the kernel and returns summaries. Then say when you would **not** use each one in production.

### Questions

1. The nightly job became 74 times slower when we looked at it

Dev wants to know which files a write-heavy helper of `nightly` opens. He runs it under `strace -f -e trace=openat`, expecting a small cost because he asked for one call only. The helper makes 200,000 one-byte writes and normally finishes in 0.027 s. With that command it takes 1.106 s. Why, and what should he run?

```text
no tracing                                    0.027 s
strace -f                                     2.005 s
strace -f -e trace=openat                     1.106 s
strace -f --seccomp-bpf -e trace=openat       0.027 s
```

#### 1. Trace Everything **About 74× slower**

Recognise it by the shape: many tiny system calls, and a tracer that stops at each. Picture 200,000 writes, each paying two stops and two switches to `strace`. The extra time is 2.005 − 0.027 = 1.978 s, or about 9.9 µs per call.

#### 2. Filter the Output Only **Still 41× slower**

`-e trace=openat` chooses what is **printed**. The kernel still stops at every call, and `strace` throws away the ones you did not ask for. 1.106 ÷ 0.027 is about 41.

- **Watch out:** a short output file does not mean a cheap trace.

#### 3. Filter Inside the Kernel **Near baseline**

With `--seccomp-bpf`, a filter in the kernel lets the writes pass without a stop. Only `openat` stops. This script repeats the measurement with fewer writes and prints relationships, because exact times vary.

```bash
# 30,000 one-byte writes; time it three ways, in milliseconds.
cat > job.sh <<'SH'
dd if=/dev/zero of=/dev/null bs=1 count=30000 status=none
SH
ms() { local s=$(date +%s%N); "$@" > /dev/null 2>&1; echo $(( ($(date +%s%N) - s) / 1000000 + 1 )); }
base=$(ms bash job.sh)
filtered=$(ms strace -f -e trace=openat -o /dev/null bash job.sh)
seccomp=$(ms strace -f --seccomp-bpf -e trace=openat -o /dev/null bash job.sh)
(( filtered > 4 * base ))    && echo "filter only: over 4x slower"      # filter only: over 4x slower
(( filtered > 4 * seccomp )) && echo "seccomp-bpf: over 4x cheaper"     # seccomp-bpf: over 4x cheaper
```

- **Tip:** `--seccomp-bpf` needs `-f` and does not work with `-p`. For a running process, count with eBPF or a trace event instead.

> **Interactive animation:** `t78-q-strace-cost`

2. A booking takes 47 ms but the CPU profile shows almost nothing

At 02:00 a booking that normally needs 5 ms of CPU plus an `fsync` of about 2 ms takes 47 ms in total. `nightly` is writing its backup at the same time. Dev takes a CPU profile of `boxoffice` and finds nothing that could explain 40 ms. Where is the time?

#### 1. Read the CPU Profile **Misses 42 ms**

A CPU profile has samples only while code runs. Picture a timeline: 5 ms of bright "running", 42 ms of blank "asleep". The profile is built from the bright part alone, so it is correct and useless for this question.

#### 2. Compare Wall Time with CPU Time **Shows the gap**

Measure both clocks around the slow step. Here `Atomics.wait` stands in for a slow disk: the thread sleeps without using the CPU.

```javascript
// Goal: separate "working" from "waiting" for one step.
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const spin = (ms) => { const t = process.hrtime.bigint(); while (process.hrtime.bigint() - t < BigInt(ms) * 1_000_000n); };

function measure(step) {
    const wall = performance.now(), cpu = process.cpuUsage();
    step();
    const used = process.cpuUsage(cpu);
    return { wall: performance.now() - wall, cpu: (used.user + used.system) / 1000 };
}

const waiting = measure(() => sleep(200));   // stand-in for a slow fsync
const working = measure(() => spin(200));
console.log(waiting.cpu < waiting.wall / 4);   // true  (mostly off-CPU)
console.log(working.cpu > waiting.cpu * 4);    // true  (really on the CPU)
// Cost: two clock reads per step. It tells you that you wait, not for what.
```

#### 3. Time the System Calls **Names the culprit**

`strace -T` prints the time spent in each call. To show it safely, this run **injects** a 42 ms delay into `fsync` in a throwaway program (`-e inject`, a testing feature: never use it on a live service).

```bash
cat > booking.js <<'JS'
const fs = require("fs");
const fd = fs.openSync("bookings.log", "a");
fs.writeSync(fd, "B-000417".padEnd(63) + "\n");   // one 64-byte record
fs.fsyncSync(fd);
JS
strace -f -T -e trace=fsync -e inject=fsync:delay_enter=42000 -o trace.txt node booking.js
# The number in <...> is the seconds spent in the call.
awk '/fsync/ && match($0, /<[0-9.]+>$/) { t = substr($0, RSTART + 1, RLENGTH - 2)
     print (t >= 0.042 ? "fsync took at least 42 ms" : "fsync was fast") }' trace.txt
# fsync took at least 42 ms
```

- **Watch out:** on the real server, `strace` adds its own cost. An off-CPU tool (bcc `offcputime`) gives the same answer system-wide with stacks, and is documentation-derived here.
- **Fix:** move the backup's writes away from the busy hour or lower its I/O priority; see [durable writes](#59-durable-writes) for why `fsync` waits.

> **Interactive animation:** `t78-q-offcpu`

3. Which function should we speed up in ticketd

A profile of `ticketd` gave 200 samples. Each line below is one stack, root first, with its sample count. A ticket costs 40 ms of CPU. How wide is each function in the flame graph, and what would making `rsEncode` twice as fast save?

```text
renderTicket;encodeQr;rsEncode   90
renderTicket;encodeQr            30
renderTicket;buildPdf;compress   40
renderTicket;buildPdf            20
renderTicket;loadFont            20
```

#### 1. Add Up Total and Self Samples **rsEncode saves 9 ms**

A box's width counts every stack that **contains** the function (total). The part with nothing on top is its **self** time. Picture the boxes stacked, then read the uncovered tops.

```javascript
const folded = [
    ["renderTicket;encodeQr;rsEncode", 90],
    ["renderTicket;encodeQr", 30],
    ["renderTicket;buildPdf;compress", 40],
    ["renderTicket;buildPdf", 20],
    ["renderTicket;loadFont", 20],
];
const total = {}, self = {};
let all = 0;
for (const [stack, count] of folded) {
    const frames = stack.split(";");
    all += count;
    for (const f of frames) total[f] = (total[f] || 0) + count;    // width
    const top = frames[frames.length - 1];
    self[top] = (self[top] || 0) + count;                          // uncovered top
}
for (const f of Object.keys(total).sort())
    console.log(f, `${(100 * total[f]) / all}%`, `self ${self[f] || 0}`);
// buildPdf 30% self 20
// compress 20% self 40
// encodeQr 60% self 30
// loadFont 10% self 20
// renderTicket 100% self 0
// rsEncode 45% self 90
```

- **Answer:** `renderTicket` 100%, `encodeQr` 60% (24 ms), `rsEncode` 45% (18 ms), `buildPdf` 30%, `loadFont` 10%. Halving `rsEncode` saves 9 ms per ticket, from 40 to 31 ms.
- **Watch out:** `renderTicket` is the widest box but has no self time. Do not "optimise" a box just because it is wide; look at what sits on top of it.

4. Something starts a command every few seconds and ps never sees it

`top` shows short CPU bursts on lantern-01, but every process list looks normal. Asha suspects a script that runs a very short command again and again. How do you find out which program is executed?

#### 1. Poll with `ps` **Misses short processes**

A process that lives for 3 ms is almost never alive at the moment you look. Polling is sampling, and here the sample rate is far too low.

#### 2. Attach `strace -f` to a Suspect **Needs the right guess**

`strace -f -e trace=execve -p PID` shows every program that process and its new children start. It only helps if you already know the parent, and it slows it down.

#### 3. Listen to the exec Trace Event **Catches every exec**

The kernel fires `sched_process_exec` for **every** successful exec on the machine. Enabling that one event is cheap when execs are rare.

```bash
unshare -m bash <<'SH'
mount -t tracefs nodev /sys/kernel/tracing
I=/sys/kernel/tracing/instances/t78_exec_$$; mkdir "$I"
E=$I/events/sched/sched_process_exec
echo 'filename ~ "*/printf"' > "$E/filter"    # keep the demo quiet on a busy machine
echo 1 > "$E/enable"
bash -c 'for i in 1 2 3; do env printf ""; done'   # the hidden repeat offender
echo 0 > "$E/enable"
echo "$(grep -c 'filename=.*/printf' "$I/trace") short runs seen"
# 3 short runs seen
rmdir "$I"
SH
```

On a real hunt, leave the filter off for a minute and count the file names. The bcc tool `execsnoop` does the same with the arguments and parent PID (documentation-derived here).

> **Interactive animation:** `t78-q-exec`
