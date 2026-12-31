<!--
Source: os-crash-course.html
Title: Operating Systems Crash Course | TechToday
Description: Operating Systems crash course in 28 topics: Basic covers CPU modes, system calls, processes, threads, scheduling, locks, deadlock, virtual memory, files, pipes, signals and Linux inspection; Advanced covers kernel architectures, futexes, RCU, EEVDF, multi-level page tables, allocators, VFS, epoll, io_uring, SSDs, IPC, security, containers, KVM, eBPF tracing and a full cheat sheet.
Theme-color: #0b0d10
Stylesheets: os-study.css, ../../site-header.css
Scripts: os-crash-diagrams.js, os-crash-viz.js, os-study.js
Back-href: os-courses.html
Back-label: Operating Systems Courses
Footer: Operating Systems Crash Course
-->

Navigation: [TechToday](../../index.html) · [← Operating Systems Courses](os-courses.html)

<a id="os-crash-course"></a>

# Operating Systems

Updated on 31 Dec 2026

An operating system is the kernel that turns raw hardware (CPU, RAM, disk, network) into safe, shared abstractions for every program on the machine. This crash course covers the entire subject quickly in **28 topics** — **14 Basic** for everyday mental models and Linux fundamentals, and **14 Advanced** for kernel internals, concurrency, memory, storage, I/O, containers, virtualisation, tracing and a complete cheat sheet — following one concrete server, **lantern-01** (the Lantern Cinema booking server running Linux 6.18). Want every detail and edge case? Pair any topic with the full [Operating Systems Course](os-course.html).

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

*Unit 1 — The Kernel and Execution*

1. [Operating Systems in One Picture](#1-os-in-one-picture)
2. [CPU Modes, System Calls and Interrupts](#2-modes-syscalls-interrupts)

*Unit 2 — Processes, Threads and Scheduling*

3. [Processes: fork, exec, wait and exit](#3-processes-and-lifecycle)
4. [Threads and Shared Memory](#4-threads-and-concurrency)
5. [CPU Scheduling: From Round Robin to Linux EEVDF](#5-cpu-scheduling)
6. [Race Conditions, Locks, Semaphores and Condition Variables](#6-locks-and-synchronisation)
7. [Deadlock](#7-deadlock)

*Unit 3 — Memory*

8. [Virtual Memory, Paging and the TLB](#8-virtual-memory-and-paging)
9. [Memory in Practice: Page Cache, Swap and the OOM Killer](#9-page-cache-swap-oom)

*Unit 4 — Files, IPC and Inspecting Linux*

10. [Files, Inodes, File Descriptors and Permissions](#10-files-inodes-descriptors)
11. [Disks, Page Cache, fsync and Journaling](#11-safe-writes-and-journaling)
12. [Pipes, Redirection and Signals](#12-pipes-and-signals)
13. [Inspecting a Running System (/proc, ps, free, ss)](#13-inspecting-a-running-system)
14. [Containers vs Virtual Machines](#14-containers-and-vms-basics)

**Advanced**

*Unit 5 — Kernel, Concurrency and Scheduling Internals*

15. [Kernel Architectures, Boot and ELF Loading](#15-kernel-architecture-and-elf)
16. [Lock Internals: Atomics, Futexes, RCU and Memory Ordering](#16-lock-internals-and-memory-ordering)
17. [Threading Models, Event Loops and Concurrency Bugs](#17-threading-models-and-async)
18. [Linux Scheduling Inside: EEVDF, Multiprocessor and CPU Cgroups](#18-linux-scheduler-internals)

*Unit 6 — Memory and Storage Internals*

19. [Multi-Level Page Tables, Huge Pages, COW and mmap](#19-page-tables-cow-and-mmap)
20. [Page Replacement, Reclaim and Memory Allocators](#20-page-replacement-and-allocators)
21. [VFS, File-System Internals and Crash Consistency](#21-filesystems-vfs-and-crash-consistency)
22. [I/O Models: Blocking, epoll, io_uring and Zero-Copy](#22-io-models-epoll-and-iouring)
23. [SSDs, the Block Layer and RAID](#23-block-layer-ssds-and-raid)

*Unit 7 — IPC, Security, Isolation, Tracing and Cheat Sheet*

24. [IPC and the Kernel Network Path](#24-ipc-and-sockets)
25. [OS Security: Capabilities, seccomp, MAC and Memory Defences](#25-os-security-and-sandboxing)
26. [How Containers and KVM Virtualisation Work](#26-namespaces-cgroups-and-kvm)
27. [Tracing, Profiling and Performance Debugging](#27-tracing-profiling-and-debugging)
28. [Cheat Sheet](#28-cheat-sheet)

---

<a id="basic"></a>

## Basic

The everyday foundation: how the kernel runs programs, isolates memory, schedules CPU time, stores files safely, and lets you inspect a live Linux machine.

<a id="unit-1"></a>

## Unit 1 — The Kernel and Execution

Where it fits: the top-to-bottom boundary between user programs, the kernel, and hardware — the foundation every later unit builds on.

---

<a id="1-os-in-one-picture"></a>

## 1. Operating Systems in One Picture

### Theory

- **Three jobs** `virtualise, share, protect` <!-- great -->
- **Core abstractions** `process, address space, file, socket` <!-- good -->
- **Tested on** `Linux 6.18.65 · GCC 13.3 · Bash 5.2` <!-- ok -->

An operating system (OS) sits between your programs and the physical computer. Without it, every program would have to talk directly to disk controllers and network cards, and one buggy program could overwrite another's memory.

1. **Virtualise**: give each program the illusion that it owns its own CPU and a huge private memory, even when dozens of programs share 4 cores and 16 GB of RAM.
2. **Share**: multiplex hardware fairly across programs — time-slicing the CPU, caching disk blocks in RAM, and queuing disk and network requests.
3. **Protect**: enforce hard hardware boundaries so a crash or bug in one program cannot corrupt the kernel or another program.

#### The Running Example: lantern-01

Every topic in this crash course uses **lantern-01**, the booking server of the Lantern Cinema (4 x86-64 CPU cores, 16 GB RAM, 256 GB SSD with ext4, 4 KiB pages, running Ubuntu 24.04 on **Linux 6.18**):

1. **`boxoffice`**: Node.js web server on port 8080 serving seat maps and taking bookings (such as Mira and Dev competing for seat **F7**).
2. **`ticketd`**: PDF ticket worker spawned by `boxoffice`, taking 40 ms of CPU per ticket over a pipe.
3. **`nightly`**: 02:00 report and backup job reading ~2 GB of `/var/lib/lantern/bookings.log` at lower priority (`nice 10`).

> **Diagram:** `os-one-picture` — Operating Systems in One Picture: user programs call the kernel to share hardware safely. User space (`boxoffice`, `ticketd`, `nightly`) → syscall boundary → Kernel (Scheduler, Virtual Memory, VFS, IPC/Network, Security/Cgroups) → Hardware (CPU, RAM, SSD, NIC).

> **Analogy** 🎬
>
> **Picture it — an air-traffic controller for one busy airport**
>
> Programs are planes; the CPU cores, RAM, and disk are runways and gates. Planes never negotiate with each other directly — they submit requests to the control tower (the kernel), which grants turns, keeps them separated, and steps in immediately if one misbehaves.

> **Interactive animation:** `t01-os-picture`

#### First Working Check on Linux 6.18

Run two standard commands to inspect the kernel version, CPU architecture, and hardware page size on a Linux machine:

```bash
uname -srm && getconf PAGESIZE
# Linux 6.18.65 x86_64
# 4096
```

- **Strength — Hardware independence.** `boxoffice` calls `read()` and `write()` identically whether `lantern-01` uses an NVMe SSD, a virtual cloud disk, or a RAM disk.
- **Weakness — Crossing the boundary costs time.** Every transition into the kernel adds overhead, so high-throughput apps batch I/O instead of making millions of tiny syscalls.

> **Key idea**
>
> Every OS mechanism you will learn in this course is an instance of one of three pillars: **virtualisation** (CPU and memory), **concurrency** (threads, locks, scheduling), or **persistence** (files, disks, crash recovery).

Go deeper: [What an Operating System Does](os-course.html#1-what-an-os-does) in the full course.

### Questions

1. Why can a user program not read a disk sector directly? | Isolation

```text
On lantern-01, ticketd has a bug and tries to write directly to disk blocks belonging to bookings.log.
Why does the OS prevent this instead of letting every process talk to the SSD controller?
```

#### 1. Hardware Privilege Separation **Ring 3 vs Ring 0**

If user programs could issue raw disk I/O instructions, any bug or compromised app could read or wipe every file on the machine. The CPU restricts I/O and memory-mapping instructions to kernel mode; user programs must ask the kernel through a system call, which checks permissions first.

---

<a id="2-modes-syscalls-interrupts"></a>

## 2. CPU Modes, System Calls and Interrupts

### Theory

- **CPU modes** `user (Ring 3) / kernel (Ring 0)` <!-- great -->
- **Kernel entries** `syscall, interrupt, exception` <!-- good -->
- **Mode switch** `~100–300 ns (same thread)` <!-- ok -->

To stay in charge, the OS relies on a hardware switch built into the CPU: **user mode** (restricted) and **kernel mode** (privileged). User programs run in user mode; the kernel runs in kernel mode.

1. **System call (trap)**: a program voluntarily asks the kernel for a service (`read`, `write`, `openat`, `fork`) using a special CPU instruction (`syscall` on x86-64). The CPU switches to kernel mode, jumps to a fixed kernel entry table, executes the request, and returns to user mode.
2. **Hardware interrupt**: an external device (timer tick, SSD completion, network packet) signals the CPU asynchronously. The CPU pauses the current instruction, saves registers, and runs the kernel's interrupt handler.
3. **Exception (fault)**: the running instruction triggers an error or event (page fault, divide by zero, illegal memory access). The CPU traps into the kernel, which either fixes it (loads a missing page) or terminates the process (`SIGSEGV`).

> **Diagram:** `mode-syscall-flow` — How a system call crosses the user/kernel boundary and returns. `write()` in user space → `syscall` instruction (Ring 3→0) → kernel validates FD and copies bytes → `sysret` (Ring 0→3) → returns byte count.

> **Analogy** 🎬
>
> **Picture it — a bank teller window**
>
> Customers (user programs) cannot walk into the vault (hardware). They fill out a deposit slip (syscall arguments) and pass it through the glass window (`syscall`). The teller (kernel) checks ID, updates the ledger, and hands back a receipt (`sysret`).

> **Interactive animation:** `t02-syscall-interrupt`

#### Calling `write(2)` Directly in C

```c
#include <unistd.h>

int main(void) {
    const char msg[] = "seat F7 booked\n";
    // Direct POSIX system call to file descriptor 1 (stdout)
    ssize_t n = write(STDOUT_FILENO, msg, sizeof(msg) - 1);
    return n == 15 ? 0 : 1;
}
// Output:
// seat F7 booked
// exit=0
```

- **Strength — Preemptive control.** Because the hardware timer fires interrupts every few milliseconds, even an infinite `while (1)` loop cannot lock up `lantern-01`.
- **Weakness — Syscall tax.** A syscall flushes parts of the CPU pipeline and switches stacks; calling `write()` 1 byte at a time is orders of magnitude slower than buffering 4 KiB in user space (which `stdio`'s `printf` does automatically).

> **Warning**
>
> A **mode switch** (user → kernel → user in the same thread) is much cheaper than a **context switch** (saving one thread's state and loading another thread's registers and address space). Do not confuse the two.

Go deeper: [User Mode, Kernel Mode and System Calls](os-course.html#2-system-calls) and [Interrupts, the Timer and Start-Up](os-course.html#3-interrupts-and-boot) in the full course.

### Questions

1. Mode switch vs context switch on a `read()` call | Latency

```text
boxoffice calls read() on a socket. Case A: bytes are already in the kernel socket buffer.
Case B: the buffer is empty, so boxoffice must wait for the network.
Which case causes a context switch?
```

#### 1. Buffer Hit vs Blocking Sleep **Mode vs Context Switch**

In Case A, `read()` copies bytes from the kernel buffer and returns immediately — only a **mode switch** occurs. In Case B, the kernel marks `boxoffice` as sleeping (`S`) and runs another runnable thread — triggering a full **context switch** until a network interrupt wakes `boxoffice` up.

---

<a id="unit-2"></a>

## Unit 2 — Processes, Threads and Scheduling

Where it fits: how the kernel turns one or more CPU cores into many independent running programs, lets them share work with threads, and prevents them from corrupting shared data.

---

<a id="3-processes-and-lifecycle"></a>

## 3. Processes: fork, exec, wait and exit

### Theory

- **Process =** `address space + registers + FDs + PID` <!-- great -->
- **UNIX creation** `fork() + execve()` <!-- good -->
- **Reaping** `waitpid() clears zombies` <!-- ok -->

A **program** is a passive file on disk (`/usr/bin/node`). A **process** is a live running instance of a program, tracked by a kernel structure called the **Process Control Block (PCB)** (`task_struct` on Linux) holding its PID, CPU registers, state, open file descriptors, and memory map.

1. **`fork()`**: clones the calling process into a child with a new PID. Linux uses **Copy-on-Write (COW)** so parent and child share the same physical RAM pages until either writes to one.
2. **`execve()`**: replaces the current process's memory image with a brand-new program, keeping the same PID and open file descriptors (unless marked `O_CLOEXEC`).
3. **`exit()` / `_exit()`**: ends the process and stores its exit code in the kernel. Until the parent reads that code, the dead child stays in the process table as a **zombie (`Z`)**.
4. **`waitpid()`**: lets the parent collect the child's exit status and remove the zombie entry. If a parent dies first, the child becomes an **orphan** and is adopted by PID 1 (`systemd`).

> **Diagram:** `process-lifecycle` — Process states and the fork-exec-wait lifecycle on Linux. `boxoffice` → `fork()` (COW clone) → child runs `execve("ticketd")` → Running/Ready/Blocked → `_exit(0)` → Zombie (`Z`) → parent `waitpid()` reaps entry.

> **Analogy** 🎬
>
> **Picture it — a restaurant kitchen slip**
>
> When a chef finishes an order (`_exit`), the finished slip stays on the pass (zombie) until the waiter picks it up (`waitpid`). The slip uses no stove or ingredients (no RAM or CPU), but if the waiter never picks slips up, the rail fills up (PID table exhaustion).

> **Interactive animation:** `t03-fork-exec-wait`

#### Spawning and Reaping a Child Process in C

```c
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    pid_t pid = fork();
    if (pid == 0) {
        printf("ticketd child: rendering F7\n");
        fflush(stdout); // _exit() skips stdio buffer flushing!
        _exit(0);
    }
    int status = 0;
    waitpid(pid, &status, 0);
    printf("boxoffice parent: child exited=%d\n", WEXITSTATUS(status));
    return 0;
}
// Output:
// ticketd child: rendering F7
// boxoffice parent: child exited=0
```

- **Strength — Fault isolation.** Each process has its own private address space: if `ticketd` crashes on a malformed PDF, `boxoffice` stays online and can restart it.
- **Weakness — Higher creation and IPC cost.** Sharing data across processes requires explicit IPC (pipes, sockets, shared memory) rather than direct pointers.

> **Warning**
>
> You cannot `kill -9` a zombie process — it is already dead. To clear zombies, make the parent call `waitpid()` (or restart the leaky parent so PID 1 adopts and reaps them).

Go deeper: [Processes](os-course.html#4-processes) and [fork, exec, wait and exit](os-course.html#5-fork-exec-wait) in the full course.

### Questions

1. Why does UNIX split process creation into `fork()` and `exec()`? | Design

```text
Instead of one create_process("ticketd", stdin_fd, stdout_fd) syscall, UNIX uses fork() followed by execve().
What does the gap between fork() and execve() allow a shell or server to do?
```

#### 1. Customising Child Environment Before Replacing Code **Zero Extra Flags**

Between `fork()` and `execve()`, the child can redirect file descriptors (`dup2` for pipes or log files), change its working directory (`chdir`), drop privileges, or set resource limits — all using ordinary syscalls without needing a massive `spawn` API with dozens of parameters.

---

<a id="4-threads-and-concurrency"></a>

## 4. Threads and Shared Memory

### Theory

- **Shared** `heap, globals, code, open FDs` <!-- great -->
- **Private per thread** `stack, registers, PC, TID` <!-- good -->
- **Cost vs process** `faster switch, same page table` <!-- ok -->

A **thread** is an independent path of execution *inside* a process. A single process can run multiple threads simultaneously across different CPU cores while sharing one virtual address space.

1. **What threads share**: code segment, global variables, heap memory (`malloc`), open file descriptors, and signal dispositions.
2. **What each thread owns privately**: its own call stack (local variables), CPU registers, program counter (PC), and thread ID (TID).
3. **Why use threads**: creating a thread avoids duplicating page tables, switching between threads of the same process avoids flushing the TLB (address-space cache), and threads exchange data directly via pointers in memory.
4. **The catch**: shared memory means zero isolation between threads. One thread dereferencing a bad pointer (`SIGSEGV`) crashes the *entire* process, and unsynchronised writes cause data races ([topic 6](#6-locks-and-synchronisation)).

> **Diagram:** `process-vs-threads` — Single-threaded vs multi-threaded address space: shared heap, separate stacks. Left: 1 stack + heap + code. Right: Thread 1 stack & Thread 2 stack both pointing into the same shared heap and open FD table.

> **Analogy** 🎬
>
> **Picture it — two chefs in one kitchen**
>
> Processes are separate kitchens; threads are two chefs sharing one kitchen. Passing a bowl takes zero effort (shared heap), and each chef holds their own knife and recipe step (private stack and registers) — but if one chef sets the kitchen on fire, both go down.

> **Interactive animation:** `t04-thread-stacks`

#### Two Threads Updating a Shared Counter Safely in C

```c
#include <pthread.h>
#include <stdio.h>

static int seats_sold = 0;
static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;

void *sell(void *arg) {
    (void)arg;
    for (int i = 0; i < 10000; i++) {
        pthread_mutex_lock(&lock);
        seats_sold++;
        pthread_mutex_unlock(&lock);
    }
    return NULL;
}

int main(void) {
    pthread_t a, b;
    pthread_create(&a, NULL, sell, NULL);
    pthread_create(&b, NULL, sell, NULL);
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    printf("seats_sold=%d\n", seats_sold);
    return 0;
}
// Output:
// seats_sold=20000
```

- **Strength — True parallelism with shared state.** On 4-core `lantern-01`, 4 worker threads can render 4 PDF tickets in parallel while reading the same in-memory template cache.
- **Weakness — Shared-memory bugs.** Data races, deadlocks, and stack overflows (default Linux thread stack is 8 MiB) are far harder to debug than isolated processes.

> **Tip**
>
> Use **threads** when tasks must share large in-memory data structures at low latency. Use **separate processes** when you need crash isolation or separate security permissions.

Go deeper: [Threads](os-course.html#6-threads) in the full course.

### Questions

1. Local variable vs heap variable across two threads | Memory Scope

```text
Thread A creates `int count = 0;` inside a function and allocates `int *total = malloc(sizeof(int));`.
Which variable can Thread B accidentally corrupt without receiving a pointer to Thread A's stack?
```

#### 1. Shared Heap vs Private Stack **Stack Isolation**

`total` lives on the shared **heap** (and if stored in a global or shared struct, Thread B can read and write it directly). `count` lives on Thread A's private **stack** — each thread has its own stack region, so local variables are naturally thread-safe unless you deliberately pass their address to another thread.

---

<a id="5-cpu-scheduling"></a>

## 5. CPU Scheduling: From Round Robin to Linux EEVDF

### Theory

- **Goal** `low latency + high throughput + fairness` <!-- great -->
- **Classic policies** `FIFO, SJF, RR, MLFQ` <!-- good -->
- **Linux default** `EEVDF (since Linux 6.6)` <!-- ok -->

On `lantern-01` (4 cores), dozens of threads want the CPU at once. The **CPU scheduler** decides which runnable thread gets a core next and for how long, balancing two competing goals: **turnaround time** (finish batch jobs like `nightly` fast) and **response time** (answer interactive requests like `boxoffice` quickly).

1. **FIFO / FCFS**: run jobs in arrival order. Simple, but suffers from the **convoy effect** — one long `nightly` job blocks short `boxoffice` requests behind it.
2. **SJF / SRTF (Shortest Job / Remaining Time First)**: provably optimal average turnaround time, but requires knowing future burst lengths and can **starve** long jobs.
3. **Round Robin (RR)**: give every runnable thread a fixed **time quantum** (e.g., 3–10 ms), then preempt it via the timer interrupt and move it to the back of the queue. Great response time; too short a quantum wastes CPU on context switches.
4. **MLFQ (Multi-Level Feedback Queue)**: multiple priority queues — new and I/O-bound interactive tasks stay at high priority; CPU hogs drop to lower queues; periodic priority boosts prevent starvation.
5. **Linux EEVDF (Earliest Eligible Virtual Deadline First)**: default Linux fair scheduler since 6.6 (replacing CFS). It tracks each task's virtual runtime and **lag** (how far behind its fair share it is), considers only **eligible** tasks (`lag >= 0`), and picks the one with the earliest virtual deadline. Priority is tuned with **nice values** (`-20` highest to `+19` lowest; default `0`).

> **Diagram:** `scheduling-compare` — FIFO convoy effect vs Round Robin fairness on lantern-01. Same 3 jobs (`nightly` 9 ms, `boxoffice` 2 ms, `ticketd` 2 ms): FIFO makes `boxoffice` wait 9 ms; Round Robin (q=3 ms) responds in 3 ms.

> **Analogy** 🎬
>
> **Picture it — supermarket checkout vs express lane**
>
> FIFO is a single checkout line where a full cart (`nightly`) delays everyone buying one item (`boxoffice`). Round Robin lets each shopper scan 3 items per turn; EEVDF gives short-request shoppers an earlier deadline while guaranteeing everyone gets their fair share over time.

> **Interactive animation:** `t05-rr-scheduler`

#### Simulating Round Robin Scheduling (Quantum = 3 ms)

```javascript
const jobs = [
  { id: "boxoffice", rem: 5 },
  { id: "ticketd", rem: 4 },
  { id: "nightly", rem: 6 },
];
const q = 3;
let t = 0;
const log = [];

while (jobs.some((j) => j.rem > 0)) {
  for (const j of jobs) {
    if (j.rem === 0) continue;
    const run = Math.min(q, j.rem);
    log.push(`${j.id}:${t}->${t + run}`);
    t += run;
    j.rem -= run;
  }
}
console.log(log.join(" | "));
// boxoffice:0->3 | ticketd:3->6 | nightly:6->9 | boxoffice:9->11 | ticketd:11->12 | nightly:12->15
```

- **Strength — Preemption prevents monopolies.** Timer interrupts ensure a CPU-bound batch job cannot freeze interactive API responses.
- **Weakness — Context-switch & cache-cold cost.** Switching threads too frequently evicts L1/L2 CPU caches and burns cycles saving/restoring state.

> **Warning**
>
> On Linux, **load average** (from `uptime`) is NOT just CPU usage: it counts both runnable (`R`) tasks *and* tasks stuck in **uninterruptible disk I/O sleep (`D`)**. A slow SSD can push load average to 12 while CPU usage sits at 5%.

Go deeper: [CPU Scheduling: The Classic Algorithms](os-course.html#7-cpu-scheduling) and [Scheduling on Linux](os-course.html#8-linux-scheduling) in the full course.

### Questions

1. Calculating average waiting time under FIFO vs Round Robin | Metrics

```text
Three tasks arrive at t = 0 on 1 core: nightly (9 ms), boxoffice (2 ms), ticketd (2 ms).
Compare boxoffice's response time under FIFO vs Round Robin with quantum = 3 ms.
```

#### 1. FIFO vs Round Robin Response Time **9 ms vs 3 ms**

Under **FIFO**, `nightly` runs `0 -> 9`, so `boxoffice` waits **9 ms** before its first millisecond of CPU. Under **Round Robin (q=3)**, `nightly` runs `0 -> 3` and is preempted, so `boxoffice` starts at **t = 3 ms** and finishes at `t = 5 ms` — cutting interactive latency by 3×.

---

<a id="6-locks-and-synchronisation"></a>

## 6. Race Conditions, Locks, Semaphores and Condition Variables

### Theory

- **Race condition** `result depends on thread timing` <!-- bad -->
- **Mutex** `1 owner, mutual exclusion` <!-- great -->
- **Semaphore** `N permits, counting/signalling` <!-- good -->
- **Condvar rule** `always wait in a while loop` <!-- ok -->

When Mira and Dev click **Book F7** at the exact same millisecond on `lantern-01`, two threads read `seat[F7] == '.'`, both think it is free, and both sell seat F7. That is a **race condition**: the outcome depends on which thread the scheduler runs first. The code touching shared state is a **critical section**.

1. **Mutex (mutual exclusion lock)**: allows only one thread inside the critical section at a time. The thread that locks it *must* be the one that unlocks it. Keep critical sections short — never hold a mutex across slow network or disk I/O.
2. **Semaphore**: an integer counter with two atomic operations: `wait` (`P`, decrements and blocks if 0) and `post` (`V`, increments and wakes a waiter). Unlike a mutex, a semaphore has no owner: one thread can signal another, or cap concurrency to *N* slots (e.g., at most 8 concurrent PDF renders in `ticketd`).
3. **Condition variable (condvar)**: lets a thread sleep cleanly until a condition becomes true (e.g., "job queue is non-empty") instead of burning CPU in a spin loop. `pthread_cond_wait(&cv, &mu)` atomically releases `mu` and sleeps; on wakeup it re-acquires `mu`.

> **Diagram:** `race-vs-mutex` — Why `seats_sold++` loses updates without a mutex, and how a mutex serialises it. Left (unsynchronised): T1 & T2 both read `0`, both write `1` (lost update). Right (mutex): T1 locks→reads `0`→writes `1`→unlocks, then T2 reads `1`→writes `2`.

> **Analogy** 🎬
>
> **Picture it — a single bathroom key vs a parking lot counter**
>
> A **mutex** is one key on a hook: only the person holding the key enters, and only they put it back. A **semaphore** is a parking garage sign showing 8 free spots. A **condition variable** is a restaurant buzzer: you give up your spot at the counter (release the mutex), sit down until buzzed, then check if your table is actually ready (`while (!ready)`).

> **Interactive animation:** `t06-mutex-condvar`

#### Waiting Safely with a Condition Variable in C

```c
#include <pthread.h>
#include <stdio.h>

static int ready = 0, job_id = 0;
static pthread_mutex_t mu = PTHREAD_MUTEX_INITIALIZER;
static pthread_cond_t cv = PTHREAD_COND_INITIALIZER;

void *worker(void *arg) {
    (void)arg;
    pthread_mutex_lock(&mu);
    // Always use while, never if: guards against spurious wakeups
    while (!ready) pthread_cond_wait(&cv, &mu);
    printf("ticketd printed job=%d\n", job_id);
    pthread_mutex_unlock(&mu);
    return NULL;
}

int main(void) {
    pthread_t t;
    pthread_create(&t, NULL, worker, NULL);
    pthread_mutex_lock(&mu);
    job_id = 417;
    ready = 1;
    pthread_cond_signal(&cv);
    pthread_mutex_unlock(&mu);
    pthread_join(t, NULL);
    return 0;
}
// Output:
// ticketd printed job=417
```

- **Strength — Zero-CPU waiting.** Condition variables and blocking mutexes put waiting threads to sleep instead of wasting CPU cores polling.
- **Weakness — Contention bottleneck.** Putting one global mutex around the entire server turns a 4-core machine into a 1-core machine.

> **Warning**
>
> Never write `if (!ready) pthread_cond_wait(&cv, &mu);`. POSIX allows **spurious wakeups**, and another thread may steal the work before you re-acquire `mu`. Always wrap `wait` in a `while` loop that re-checks the state variable.

Go deeper: [Race Conditions and Locks](os-course.html#9-race-conditions-and-locks) and [Semaphores and Condition Variables](os-course.html#10-semaphores-and-condition-variables) in the full course.

### Questions

1. Choosing between a mutex and a semaphore | Concurrency Design

```text
ticketd must allow at most 4 PDF renders at the same time on 4-core lantern-01,
while updates to the seat map must allow only 1 writer at a time.
Which primitive fits each job?
```

#### 1. Counting Permits vs Exclusive Ownership **Semaphore + Mutex**

Use a **counting semaphore initialised to 4** for `ticketd` permits (any worker calls `wait` before rendering and `post` when done). Use a **mutex** for the seat map because exclusive ownership and owner-only unlock prevent accidental unlocks by the wrong thread.

---

<a id="7-deadlock"></a>

## 7. Deadlock

### Theory

- **Definition** `cycle of threads waiting on each other` <!-- bad -->
- **Four conditions** `mutual exclusion, hold & wait, no preemption, circular wait` <!-- ok -->
- **Best prevention** `global lock ordering` <!-- great -->

A **deadlock** happens when two or more threads wait forever because each holds a resource the other needs. On `lantern-01`, if Thread 1 locks `seatLock` then waits for `paymentLock`, while Thread 2 locks `paymentLock` then waits for `seatLock`, neither thread will ever move again.

1. **The 4 Coffman conditions** (all four must hold simultaneously for deadlock to happen):
   1. **Mutual exclusion**: resources cannot be shared (a mutex has 1 holder).
   2. **Hold and wait**: a thread holds one lock while waiting for another.
   3. **No preemption**: locks cannot be forcibly taken away from a thread.
   4. **Circular wait**: a cycle exists (`T1` waits on `T2`, `T2` waits on `T1`).
2. **Breaking deadlock in practice**: break **circular wait** by enforcing a **strict global lock order** — every code path acquires `seatLock` *before* `paymentLock`, never the reverse.
3. **Related traps**: **livelock** (threads keep reacting to each other and burning CPU without making progress, like two people sidestepping in a hallway) and **starvation** (one thread never gets a lock or CPU because higher-priority work keeps cutting ahead).

> **Diagram:** `deadlock-cycle` — Deadlock circular wait vs global lock ordering. Left: T1 holds `seatLock` → wants `paymentLock`, T2 holds `paymentLock` → wants `seatLock` (cycle = stuck forever). Right: both acquire `seatLock` first, then `paymentLock` (acyclic = safe).

> **Analogy** 🎬
>
> **Picture it — a four-way gridlock**
>
> Four cars enter an intersection simultaneously and each blocks the lane the car to its right needs. Nobody can reverse (no preemption) and nobody moves until someone else does (circular wait). Adding a rule ("north–south always goes first") breaks the cycle permanently.

> **Interactive animation:** `t07-deadlock-order`

#### Preventing Deadlock with Fixed Lock Ordering

```c
// Safe rule: ALWAYS acquire seat_lock before payment_lock (order 1 -> 2)
pthread_mutex_lock(&seat_lock);
pthread_mutex_lock(&payment_lock);
// ... reserve seat F7 and charge card atomically ...
pthread_mutex_unlock(&payment_lock);
pthread_mutex_unlock(&seat_lock);
```

- **Strength — Zero runtime overhead.** Global lock ordering prevents deadlock by construction without running a cycle detector on every lock call.
- **Weakness — Easy to break in large codebases.** Callbacks or helper functions that grab locks internally can accidentally invert the order unless documented or checked with tools like ThreadSanitizer or Linux `lockdep`.

> **Tip**
>
> When locking two objects of the same type (e.g., transferring funds between two accounts `A` and `B`), lock the one with the smaller ID or memory address first (`if (a < b) lock(a), lock(b)`).

Go deeper: [Deadlock](os-course.html#11-deadlock) in the full course.

### Questions

1. Spotting which Coffman condition a fix breaks | Analysis

```text
A developer replaces pthread_mutex_lock(&payment_lock) with pthread_mutex_trylock(&payment_lock);
if it fails, the thread releases seat_lock, sleeps briefly, and retries.
Which Coffman condition does this break, and what new risk does it introduce?
```

#### 1. Breaking Hold-and-Wait (Risk: Livelock) **Trylock Backoff**

Releasing `seat_lock` when `payment_lock` is busy breaks **hold and wait** (and **no preemption** voluntarily). However, if both threads retry on the exact same cadence, they can repeatedly grab lock 1, fail lock 2, release, and repeat — causing **livelock**. Adding random jitter to the retry delay fixes livelock.

---

<a id="unit-3"></a>

## Unit 3 — Memory

Where it fits: how the kernel gives every process its own private, safe view of RAM, translates addresses at hardware speed, and handles running low on physical memory.

---

<a id="8-virtual-memory-and-paging"></a>

## 8. Virtual Memory, Paging and the TLB

### Theory

- **Page size (x86-64)** `4 KiB (4096 bytes)` <!-- great -->
- **Translation** `virtual page -> physical frame` <!-- good -->
- **TLB hit** `~1 ns (inside CPU MMU)` <!-- great -->
- **Page fault** `minor (RAM) vs major (disk)` <!-- ok -->

Programs never see real physical RAM addresses. Instead, every process gets its own **virtual address space** starting at `0` (divided into code, globals, heap growing up, shared libraries, and stack growing down). The CPU's **MMU (Memory Management Unit)** translates every virtual address to a physical RAM address on every memory access.

1. **Paging**: the OS slices virtual memory into fixed-size **pages** (4 KiB on x86-64) and physical RAM into equal-sized **frames**. A per-process **page table** maps each Virtual Page Number (VPN) to a Physical Frame Number (PFN) plus permission bits (`Read`, `Write`, `Execute`, `Valid`).
2. **Splitting an address**: on a 4 KiB page (`2^12` bytes), the bottom 12 bits are the **page offset** (copied unchanged) and the upper bits are the **VPN** (looked up in the page table).
3. **TLB (Translation Lookaside Buffer)**: reading a page table in RAM on every instruction would be far too slow, so the CPU caches recent `VPN -> PFN` translations inside the **TLB** right on the core. A **TLB hit** takes ~1 cycle; a **TLB miss** walks the page table in RAM.
4. **Demand paging & page faults**: Linux does not load a whole program or allocate physical frames up front. When a process touches an unmapped page, the CPU raises a **page fault**:
   1. **Minor (soft) fault**: no disk I/O needed (e.g., allocating a fresh zero page or mapping a page already in the page cache). Fast (microseconds).
   2. **Major (hard) fault**: the page must be read from disk or swap. Slow (milliseconds on HDD, tens of microseconds on NVMe).
   3. **Invalid fault**: accessing unmapped or read-only memory (`NULL` dereference) → kernel kills the process with **`SIGSEGV`**.

> **Diagram:** `paging-tlb-flow` — Virtual address translation: TLB fast path vs page-table walk. Virtual Address `(VPN | Offset)` → check TLB → Hit (~1 ns) combines `PFN + Offset` → RAM; Miss walks Page Table in RAM → updates TLB (or triggers Page Fault if invalid).

> **Analogy** 🎬
>
> **Picture it — a coat-check ticket and a sticky note**
>
> Virtual addresses are coat-check numbers; physical frames are the actual hooks in the back room. Two guests (`boxoffice` and `ticketd`) can both hold ticket `#5` without ever getting each other's coat because each has their own ledger (page table). The **TLB** is the clerk remembering the last 64 coats they just fetched without opening the ledger.

> **Interactive animation:** `t08-paging-tlb`

#### Address Split Worked Example (4 KiB Pages)

```text
Virtual address: 0x0040203A  (4 KiB pages => 12-bit offset = 3 hex digits)
  VPN    = 0x00402
  Offset = 0x03A (58 bytes into the page)
Page table lookup: VPN 0x00402 -> PFN 0x1A7B (Read + Write, Valid)
Physical address:  0x1A7B03A
```

- **Strength — Isolation + no external fragmentation.** Fixed 4 KiB pages mean any free physical frame can back any virtual page, and a process cannot even name another process's RAM.
- **Weakness — TLB pressure on huge working sets.** Programs touching gigabytes of random memory overflow the TLB and suffer frequent page-table walks (solved by Huge Pages, [topic 19](#19-page-tables-cow-and-mmap)).

> **Key idea**
>
> Calling `malloc(100 MB)` only reserves *virtual* address space. Physical RAM frames are not actually assigned until your code writes to each 4 KiB page and triggers minor page faults.

Go deeper: [Virtual Memory and Address Spaces](os-course.html#12-virtual-memory) and [Paging, the TLB and Page Faults](os-course.html#13-paging) in the full course.

### Questions

1. Why does a 100 MB `malloc` barely increase RSS? | Demand Paging

```text
boxoffice allocates a 100 MB buffer with malloc(), writes to only the first 4 KiB, and checks ps.
Virtual size (VSZ) jumped by 100 MB, but Resident Set Size (RSS) grew by only 4 KiB. Why?
```

#### 1. Lazy Allocation via Minor Page Faults **Demand Paging**

Linux uses **demand paging**: `malloc()` reserves virtual address ranges in the kernel, but allocates no physical RAM frames until a page is touched. Writing to the first 4 KiB triggers one minor page fault and maps one 4 KiB physical frame (`RSS +4 KiB`); the remaining ~25,599 pages stay unallocated until used.

---

<a id="9-page-cache-swap-oom"></a>

## 9. Memory in Practice: Page Cache, Swap and the OOM Killer

### Theory

- **Unused RAM** `used as disk Page Cache` <!-- great -->
- **Check real headroom** `free -h -> available column` <!-- good -->
- **Last resort** `Linux OOM killer (SIGKILL)` <!-- bad -->

Newcomers often run `free -h` on `lantern-01`, see only 300 MiB under `free`, and panic. In reality, Linux deliberately fills almost all spare RAM with the **page cache** (cached disk files) so repeated reads of `bookings.log` run at RAM speed instead of SSD speed.

1. **`free` vs `available`**: `free` is completely untouched RAM. **`available`** is the number that matters — it equals `free` plus reclaimable page cache that the kernel can drop instantly whenever `boxoffice` needs more memory.
2. **Swap**: a disk partition or file where the kernel can move cold **anonymous pages** (heap/stack data that has no backing file on disk) when RAM gets tight. A little swap acts as a safety valve; heavy continuous swapping (**thrashing**) makes the server crawl because RAM speed turns into disk speed.
3. **OOM (Out-Of-Memory) killer**: if RAM and swap are both exhausted and no more cache can be reclaimed, the Linux kernel invokes the **OOM killer**. It scores processes by memory usage (`oom_score`) and sends **`SIGKILL` (exit code 137)** to the biggest offender (e.g., a leaking `nightly` job) to keep the kernel alive.

> **Diagram:** `ram-budget-oom` — How Linux divides 16 GB of RAM on lantern-01, and what happens when memory runs out. 16 GB RAM split into Kernel + Process RSS (anon) + Page Cache (reclaimable) + Free; under pressure: drop clean Page Cache → flush/swap cold anon → if still full, OOM killer sends SIGKILL (137).

> **Analogy** 🎬
>
> **Picture it — a workbench with reference books**
>
> Spreading reference manuals across empty desk space (page cache) does not mean your desk is "out of space" — if you need room for a new project, you simply shelve the books (`available` RAM). You only hit a crisis when your active parts overflow the desk and the overflow shelf (swap), forcing you to throw out the biggest pile (OOM killer).

> **Interactive animation:** `t09-memory-pressure`

#### Reading Real Memory Headroom on Linux

```bash
free -h
#               total   used   free  shared  buff/cache  available
# Mem:           15Gi  2.1Gi  310Mi    48Mi        13Gi       13Gi
# Swap:         2.0Gi     0B  2.0Gi
```

- **Strength — Automatic I/O acceleration.** Every byte of unused RAM speeds up file reads and writes without a single line of application caching code.
- **Weakness — Surprise OOM kills.** Because Linux overcommits virtual memory by default, `malloc()` succeeds even when RAM is nearly full — and the process dies later with `SIGKILL` (137) when it touches those pages.

> **Warning**
>
> When a container or service dies suddenly with **exit code 137** (`128 + 9`), check `dmesg -T | grep -i oom` or the cgroup's `memory.events` (`oom_kill`) first — it was almost certainly killed by the OOM killer, not a crash bug.

Go deeper: [Memory in Practice: Page Cache, Swap and the OOM Killer](os-course.html#14-memory-in-practice) in the full course.

### Questions

1. Diagnosing "low free memory" on a healthy server | Operations

```text
Monitoring alerts that lantern-01 has only 200 MiB in the "free" column of `free -h`,
while "buff/cache" is 12 GiB and "available" is 12.2 GiB. Should Asha restart boxoffice?
```

#### 1. Read `available`, Not `free` **Healthy Page Cache**

No — `lantern-01` is completely healthy. Linux cached `bookings.log` and binaries in the 12 GiB page cache. Because clean page cache is reclaimed immediately on demand, `12.2 GiB` is genuinely **available** for applications. Alert on `available` memory or PSI memory pressure, never on raw `free`.

---

<a id="unit-4"></a>

## Unit 4 — Files, IPC and Inspecting Linux

Where it fits: how the OS turns raw disk blocks into named files and permissions, makes writes survive power loss, connects programs with pipes and signals, and lets you inspect everything live.

---

<a id="10-files-inodes-descriptors"></a>

## 10. Files, Inodes, File Descriptors and Permissions

### Theory

- **Inode** `metadata + block pointers (no filename!)` <!-- great -->
- **Directory** `table of (filename -> inode number)` <!-- good -->
- **Open chain** `FD -> open file desc -> inode` <!-- ok -->
- **Permissions** `owner / group / other (r=4, w=2, x=1)` <!-- ok -->

On Linux, a filename is *not* the file. A file is an **inode** (index node) holding its size, owner, permissions, timestamps, link count, and pointers to disk blocks. A **directory** is simply a list mapping human-readable names to inode numbers.

1. **Hard link vs symbolic link**:
   1. A **hard link** (`ln`) adds a second directory entry pointing to the *same* inode number. The file's data is freed only when its link count hits 0 *and* no process still holds it open.
   2. A **symbolic (soft) link** (`ln -s`) is a separate tiny inode storing a path string. If you delete the target, the symlink dangles.
2. **File descriptors (FDs)**: each process has a small integer table (`0` = stdin, `1` = stdout, `2` = stderr, `3+` = opened files/sockets). An FD points to a kernel **open file description** (which tracks the current read/write offset and flags like `O_APPEND`), which in turn points to the **inode**.
3. **UNIX permissions**: every inode stores `rwx` bits for **owner**, **group**, and **other** (`chmod 640` = `rw-r-----`, meaning owner reads/writes, group reads, others get nothing). On a directory, `x` means permission to traverse (`cd` into) it.

> **Diagram:** `fd-inode-chain` — The 3-layer file chain on Linux: Per-Process FD Table → Open File Description (offset) → Inode → Data Blocks. Shows two FDs (`seat.map` and hard link `seat.hard`) pointing to the same inode #4821 (`links=2`).

> **Analogy** 🎬
>
> **Picture it — a library book, its catalog cards, and bookmarks**
>
> The **inode** is the physical book; **directory entries** are catalog cards pointing to that book (a hard link is a second card; a symlink is a note saying "see shelf B"). Each reader's **open file description** is their own bookmark tracking which page (offset) they are currently reading.

> **Interactive animation:** `t10-inode-links`

#### Hard Links vs Symbolic Links in Bash

```bash
echo "F7=X" > seat.map
ln seat.map seat.hard
ln -s seat.map seat.sym
stat -c "%n links=%h type=%F" seat.map seat.hard seat.sym
# seat.map links=2 type=regular file
# seat.hard links=2 type=regular file
# seat.sym links=1 type=symbolic link
```

- **Strength — Unified "everything is a file" interface.** Regular files, pipes, sockets, and devices all share `read()`, `write()`, and `close()` through file descriptors.
- **Weakness — Deleted-but-open disk leaks.** Deleting a giant log file (`rm bookings.log`) while `boxoffice` still holds an open FD hides the name from `ls`, but the kernel keeps the disk blocks allocated until `boxoffice` closes the FD or restarts.

> **Warning**
>
> When `df -h` says the disk is 100% full but `du -sh /*` adds up to much less, look for deleted files still held open by a running process (`lsof +L1`).

Go deeper: [Files, Directories and Inodes](os-course.html#15-files-and-inodes), [File Descriptors](os-course.html#16-file-descriptors), and [Users, Groups and Permissions](os-course.html#17-users-and-permissions) in the full course.

### Questions

1. Deleting a file while a process is still writing to it | Inode Lifecycle

```text
Asha runs `rm /var/lib/lantern/bookings.log` to free 10 GB of disk space,
but `df -h` still shows 0 bytes freed. Why, and how does she reclaim the space?
```

#### 1. Link Count Zero vs Open Reference Count **Inode Still Referenced**

`rm` unlinks the directory entry (link count drops to 0), but the kernel only frees an inode's blocks when **both** link count == 0 **and** open file descriptor count == 0. Because `boxoffice` still has the FD open, the blocks stay allocated. Restarting `boxoffice` (or signalling it to reopen logs) closes the FD and frees the 10 GB immediately.

---

<a id="11-safe-writes-and-journaling"></a>

## 11. Disks, Page Cache, fsync and Journaling

### Theory

- **`write()` returns when** `bytes hit RAM page cache` <!-- ok -->
- **`fsync()` returns when** `bytes hit non-volatile disk` <!-- great -->
- **ext4 default journal** `data=ordered (metadata journaled)` <!-- good -->

When `boxoffice` calls `write()` to record Mira's booking for seat F7, the kernel copies the bytes into the **RAM page cache**, marks the page **dirty**, and returns immediately. The bytes are *not* on the SSD yet — the kernel flushes dirty pages asynchronously seconds later. If `lantern-01` loses power in between, that booking vanishes.

1. **`fsync(fd)`**: forces the kernel to flush a file's dirty data and metadata all the way to the SSD's non-volatile storage before returning. (`fdatasync()` skips non-essential metadata like `atime`.)
2. **Atomic file replacement**: overwriting a config or seat map in place risks a half-written file on crash. The crash-safe recipe is: **write to a temp file → `fsync(tmp_fd)` → `close()` → `rename(tmp, target)` → `fsync(parent_dir_fd)`**. Because `rename()` is atomic on POSIX, readers see either the complete old file or the complete new file, never half of one.
3. **Journaling (Write-Ahead Logging)**: creating or extending a file updates multiple on-disk structures (inode, block bitmap, directory). A crash halfway corrupts the filesystem. **ext4** prevents this with a **journal (`jbd2`)**: it writes a description of the metadata changes to the journal first, commits it, and then applies them to the main filesystem. On reboot, the kernel replays committed journal entries in milliseconds instead of scanning the entire disk with `fsck`. By default, ext4 uses **`data=ordered`**, flushing file data blocks *before* committing metadata to the journal so you never read stale garbage blocks.

> **Diagram:** `safe-write-pipeline` — The crash-safe atomic write pipeline from user space to SSD. `write(tmp)` → Page Cache (dirty) → `fsync(tmp)` → SSD blocks → `rename(tmp, bookings.log)` (atomic directory swap) → `fsync(dir)` → durable on power loss.

> **Analogy** 🎬
>
> **Picture it — a chef writing orders on a receipt spindle**
>
> `write()` is jotting an order on a whiteboard (fast, erased if the power cuts). `fsync()` is printing it on paper. **Journaling** is writing every ledger change in a numbered notebook first so if the accountant faints mid-update, they can finish the entry cleanly when they wake up.

> **Interactive animation:** `t11-fsync-rename`

#### Crash-Safe Atomic Write in C

```c
#include <fcntl.h>
#include <stdio.h>
#include <unistd.h>

int main(void) {
    int fd = open("bookings.tmp", O_WRONLY | O_CREAT | O_TRUNC, 0644);
    write(fd, "B-417 F7\n", 9);
    fsync(fd);                         // flush data + inode to disk
    close(fd);
    rename("bookings.tmp", "bookings.log"); // atomic swap in directory
    printf("saved atomically\n");
    return 0;
}
// Output:
// saved atomically
// (bookings.log now contains: B-417 F7)
```

- **Strength — Speed by default, durability on demand.** The page cache batches thousands of small writes into sequential disk I/O, while `fsync()` gives databases and booking logs hard durability.
- **Weakness — `fsync()` is expensive.** Calling `fsync()` after every single log line limits throughput to the SSD's sync IOPS (often a few thousand/sec); databases batch commits (group commit) to amortise the cost.

> **Warning**
>
> `rename()` is atomic for the filename swap, but without `fsync(tmp_fd)` *before* `rename()`, a power cut can leave `bookings.log` pointing to a 0-byte file! And without `fsync(dir_fd)` *after* `rename()`, the directory entry itself might revert on crash.

Go deeper: [Devices, Drivers and Disks](os-course.html#18-devices-and-disks) and [Saving Data Safely](os-course.html#19-safe-writes) in the full course.

### Questions

1. Why did `bookings.log` become 0 bytes after a power cut? | Crash Consistency

```text
A script updates seat.map by opening it with O_TRUNC, writing 240 bytes, and closing it — without fsync or rename.
Power fails 200 ms later. On reboot, seat.map exists but is 0 bytes. What happened?
```

#### 1. Truncated Inode Committed Before Dirty Data Flushed **Use Temp + fsync + rename**

`O_TRUNC` immediately shrank the file size to 0, while the new 240 bytes sat dirty in the RAM page cache. The metadata update reached the journal before the power cut, but the dirty data page was lost in RAM. Switching to **write temp → `fsync` temp → `rename` → `fsync` dir** guarantees `seat.map` is never truncated or half-written.

---

<a id="12-pipes-and-signals"></a>

## 12. Pipes, Redirection and Signals

### Theory

- **Pipe** `1-way kernel byte buffer (default 64 KiB)` <!-- great -->
- **Redirection** `dup2() rewires FD 0/1/2` <!-- good -->
- **Graceful stop** `SIGTERM (15) -> catchable` <!-- great -->
- **Force kill** `SIGKILL (9) -> uncatchable` <!-- bad -->

Programs on `lantern-01` talk to each other and react to lifecycle events using two classic UNIX primitives: **pipes** (data streams) and **signals** (asynchronous notifications).

1. **Pipes (`pipe(2)`)**: a one-way, first-in-first-out byte queue held in kernel memory (64 KiB buffer by default on Linux). `boxoffice` writes booking jobs into `fds[1]`; `ticketd` reads them from `fds[0]`. If the buffer fills up, the writer blocks (**backpressure**); when all writers close `fds[1]`, the reader sees `EOF` (`read()` returns `0`).
2. **Shell redirection (`dup2`)**: when you run `nightly > report.txt 2>&1`, the shell opens `report.txt` and calls `dup2()` so FD `1` (stdout) and FD `2` (stderr) point to that file instead of the terminal.
3. **Signals**: tiny integer notifications delivered by the kernel to a process:
   1. **`SIGINT` (2)**: Ctrl+C from the terminal.
   2. **`SIGTERM` (15)**: polite request to shut down. Well-behaved services catch `SIGTERM`, finish in-flight bookings, flush logs, and exit `0`.
   3. **`SIGKILL` (9)**: immediate termination by the kernel — **cannot be caught, blocked, or ignored**. Use only after `SIGTERM` times out.
   4. **`SIGCHLD` (17)**: notifies a parent that a child process stopped or exited.
   5. **`SIGPIPE` (13)**: sent when writing to a pipe/socket whose reader already closed (servers usually ignore it and handle `EPIPE`).

> **Diagram:** `pipe-and-signals` — Pipe data flow with backpressure and the SIGTERM → SIGKILL shutdown path. Left: `boxoffice` (FD 1) → 64 KiB kernel pipe buffer → `ticketd` (FD 0). Right: `SIGTERM` → handler drains requests & exits cleanly; if timeout → `SIGKILL` kills immediately.

> **Analogy** 🎬
>
> **Picture it — a kitchen pass-through window and a fire alarm**
>
> A **pipe** is a pass-through shelf between two cooks: if the shelf is full, the first cook waits (backpressure); when the first cook closes the hatch, the second cook knows no more dishes are coming (`EOF`). A **signal** is tapping a cook on the shoulder (`SIGTERM` = "finish this plate and clock out"; `SIGKILL` = security escorts you out immediately).

> **Interactive animation:** `t12-pipe-backpressure`

#### Creating and Reading from a Pipe in C

```c
#include <stdio.h>
#include <unistd.h>

int main(void) {
    int fds[2];
    pipe(fds); // fds[0] = read end, fds[1] = write end
    write(fds[1], "job-417", 7);
    char buf[16] = {0};
    ssize_t n = read(fds[0], buf, sizeof(buf) - 1);
    printf("ticketd read %zd bytes: %s\n", n, buf);
    close(fds[0]);
    close(fds[1]);
    return 0;
}
// Output:
// ticketd read 7 bytes: job-417
```

- **Strength — Zero-copy-feeling composability with automatic flow control.** Pipes let small tools (`grep | sort | uniq`) stream gigabytes of data using only 64 KiB of RAM.
- **Weakness — Signal handlers are fragile.** Because a signal can interrupt your code mid-`malloc()`, a signal handler may only call **async-signal-safe** functions (like `write()` or setting a `volatile sig_atomic_t` flag) — never `printf()` or `malloc()`.

> **Warning**
>
> Always close the unused end of a pipe after `fork()`. If `ticketd` forgets to close its inherited copy of the write end `fds[1]`, `read(fds[0])` will **hang forever** waiting for `EOF` even after `boxoffice` exits!

Go deeper: [Pipes and Redirection](os-course.html#20-pipes-and-redirection) and [Signals](os-course.html#21-signals) in the full course.

### Questions

1. Why does `read()` on a pipe never see `EOF` after the parent exits? | Pipe Bug

```text
boxoffice calls pipe(fds), forks ticketd, writes 3 jobs to fds[1], closes fds[1], and exits.
Yet ticketd blocks forever in read(fds[0]) instead of getting 0 (EOF). Why?
```

#### 1. Child Still Holds an Open Write End **Close Unused FDs**

`fork()` duplicated *both* ends of the pipe into `ticketd`. Even though `boxoffice` closed its `fds[1]`, `ticketd` never closed its own copy of `fds[1]`. The kernel sends `EOF` only when **every** open write descriptor for that pipe is closed. Closing `fds[1]` in the child right after `fork()` fixes the hang.

---

<a id="13-inspecting-a-running-system"></a>

## 13. Inspecting a Running System (/proc, ps, free, ss)

### Theory

- **`/proc`** `virtual kernel filesystem in RAM` <!-- great -->
- **Process states** `R running, S sleeping, D disk I/O, Z zombie` <!-- good -->
- **Core commands** `ps, top, free, df, ss, lsof` <!-- ok -->

On Linux, you do not have to guess what the kernel is doing. The kernel exposes live internal state as plain text files under **`/proc`** (processes, CPU, memory) and **`/sys`** (devices, cgroups). Tools like `ps`, `top`, `free`, and `ss` simply read those files and format them.

1. **Key `/proc/<pid>/` files**:
   1. `status`: process name, state (`R`/`S`/`D`/`Z`), parent PID, thread count, and RSS (`VmRSS`).
   2. `fd/`: symlinks to every open file, pipe, and socket descriptor.
   3. `maps` / `smaps_rollup`: virtual memory mappings and real memory usage (RSS/PSS).
   4. `cmdline` and `environ`: exact startup arguments and environment variables.
2. **Process states worth recognising immediately**:
   1. **`R`**: running on a CPU core or in the run queue waiting for a core.
   2. **`S`**: interruptible sleep (waiting for a socket, pipe, or timer — responds to signals).
   3. **`D`**: **uninterruptible sleep** (usually waiting on disk I/O — cannot be killed even with `SIGKILL` until I/O finishes or times out).
   4. **`Z`**: zombie (exited, waiting for parent's `waitpid()`).
3. **Everyday triage commands**: `ps aux` (all processes), `free -h` (RAM & `available`), `df -h` (disk space), `ss -tulpn` (listening TCP/UDP sockets and owning PIDs), `lsof -p <pid>` (open files).

> **Diagram:** `proc-inspection-map` — How Linux CLI tools read directly from `/proc` and `/sys`. `ps`/`top` → `/proc/<pid>/status` & `stat`; `free` → `/proc/meminfo`; `lsof` → `/proc/<pid>/fd/`; `ss` → netlink/socket tables.

> **Analogy** 🎬
>
> **Picture it — a glass engine hood**
>
> `/proc` is a transparent hood over the running kernel. Reading `/proc/self/status` does not touch the disk — the kernel generates the text on the fly from its live in-memory structs.

> **Interactive animation:** `t13-proc-triage`

#### Reading Live Process State Directly from `/proc`

```bash
awk '/^Name:|^State:|^Threads:/ {print}' /proc/self/status
# Name:	awk
# State:	R (running)
# Threads:	1
```

- **Strength — Works even on minimal containers.** Even when `ps` or `lsof` is not installed inside a container, `cat /proc/1/status` and `ls -l /proc/1/fd` still work.
- **Weakness — Point-in-time snapshots.** `ps` and `top` sample state periodically, so short-lived processes (< 100 ms) can slip between refreshes (use tracing tools in [topic 27](#27-tracing-profiling-and-debugging) for those).

> **Tip**
>
> If `kill -9 <pid>` seems to do nothing, check the process state in `ps -o pid,stat,wchan,cmd -p <pid>`. If it is **`D`** (uninterruptible I/O) or **`Z`** (zombie), `SIGKILL` cannot act on it until the I/O returns or the parent reaps it.

Go deeper: [Looking Inside a Running System](os-course.html#22-looking-inside) in the full course.

### Questions

1. Picking the right diagnostic tool for four symptoms | Triage

```text
On lantern-01, diagnose each symptom with one command:
(A) Which process is listening on port 8080?
(B) Why is a process ignoring kill -9?
(C) Which deleted file is still eating disk space?
(D) How much RAM can boxoffice actually use without swapping?
```

#### 1. Four One-Command Answers **ss, ps, lsof, free**

1. Port 8080 owner: `ss -tulpn | grep 8080`.
2. Ignoring `kill -9`: `ps -o pid,stat,wchan,cmd -p <pid>` (look for `D` or `Z`).
3. Deleted open file: `lsof +L1`.
4. Real usable RAM: `free -h` and read the **`available`** column.

---

<a id="14-containers-and-vms-basics"></a>

## 14. Containers vs Virtual Machines

### Theory

- **Container** `shared host kernel (namespaces + cgroups)` <!-- great -->
- **Virtual Machine** `separate guest kernel (hypervisor)` <!-- good -->
- **Startup** `ms (container) vs seconds (VM)` <!-- ok -->

Modern servers rarely install apps directly onto bare metal. Instead, they package and isolate workloads using either **containers** (Docker, containerd) or **virtual machines** (KVM, VMware, Firecracker).

1. **Container**: just a regular Linux process (or group of processes) running on the **host's kernel**, wrapped in two kernel features:
   1. **Namespaces**: limit what the process can *see* (its own PID tree, filesystem mount view, network interface, hostname).
   2. **cgroups (control groups)**: limit how much CPU, RAM, and I/O the process can *use*.
   Because there is no second kernel to boot, containers start in milliseconds and add near-zero memory overhead.
2. **Virtual Machine (VM)**: a **hypervisor** virtualises hardware (vCPUs, virtual RAM, virtual disk/NIC) so each VM boots its own complete **guest OS kernel**. Stronger isolation (even a kernel bug inside a VM is contained by the hypervisor), and you can run Windows or a different Linux kernel version on a Linux host.

> **Diagram:** `container-vs-vm` — Architecture contrast: Containers share one host kernel; VMs each run a full guest kernel. Left (Containers): `boxoffice` + `ticketd` isolated by namespaces/cgroups atop one Host Linux Kernel. Right (VMs): App + Guest Kernel inside each VM atop Hypervisor + Hardware.

> **Analogy** 🎬
>
> **Picture it — apartments vs detached houses**
>
> **Containers** are apartments in one building: fast to build, cheap to heat, and each unit has its own lock and utility meter (namespaces + cgroups), but everyone shares the same plumbing and foundation (host kernel). **VMs** are detached houses: heavier and slower to build, but a burst pipe in one house cannot flood the neighbour.

> **Interactive animation:** `t14-container-vs-vm`

#### When to Choose Containers vs VMs

1. **Choose containers** for deploying your own microservices (`boxoffice`, `ticketd`), fast CI/CD builds, reproducible dependencies, and high density on one host.
2. **Choose VMs (or microVMs like Firecracker)** when running untrusted third-party code (multi-tenant cloud), needing a different OS/kernel version, or requiring a strict hardware-enforced security boundary.

- **Strength — Containers give near-native speed.** Inside a container, `boxoffice` makes syscalls straight to the host kernel with zero hypervisor exits.
- **Weakness — Shared kernel blast radius.** A host kernel panic or privilege-escalation bug affects every container on `lantern-01`.

> **Key idea**
>
> A container is **not** a lightweight VM — there is no "container" object in the Linux kernel. From the host's point of view, a container is just a normal process you can see in `ps aux` (with isolated namespaces and cgroup limits).

Go deeper: [Containers and Virtual Machines: The Short Version](os-course.html#23-containers-and-vms) in the full course.

### Questions

1. Running untrusted customer plugins on `lantern-01` | Isolation Choice

```text
Lantern Cinema wants to let third-party event organisers upload and execute arbitrary code.
Is a standard Docker container enough on its own, or should they use a VM / microVM?
```

#### 1. Hardware Boundary for Untrusted Code **Use a MicroVM / VM**

A standard container shares the host Linux kernel — a single kernel exploit lets untrusted code escape to `lantern-01` and read `bookings.log`. Untrusted multi-tenant code should run inside a **VM or microVM** (such as KVM/Firecracker) so the CPU's hardware virtualisation layer isolates the host kernel.

---

<a id="advanced"></a>

## Advanced

Under the hood: how the kernel actually implements boot, locks, scheduling, virtual memory, file systems, async I/O, security, containers, virtualisation, and live tracing.

<a id="unit-5"></a>

## Unit 5 — Kernel, Concurrency and Scheduling Internals

Where it fits: opening the black boxes of Units 1 and 2 — how the kernel boots and loads binaries, how locks work without burning CPU, how async runtimes scale, and how Linux's EEVDF scheduler works inside.

---

<a id="15-kernel-architecture-and-elf"></a>

## 15. Kernel Architectures, Boot and ELF Loading

### Theory

- **Linux design** `monolithic + loadable modules` <!-- great -->
- **Boot chain** `UEFI -> bootloader -> kernel -> initramfs -> PID 1` <!-- good -->
- **Linux binary format** `ELF (segments + dynamic linker)` <!-- ok -->

Understanding how an OS is structured and how a binary reaches `main()` demystifies crashes, boot failures, and shared-library errors.

1. **Kernel architectures**:
   1. **Monolithic (Linux)**: scheduler, virtual memory, VFS, network stack, and drivers all run in kernel space (Ring 0) for maximum speed via direct function calls. Drivers can be loaded/unloaded at runtime as kernel modules (`.ko`). Downside: a buggy driver can panic the whole kernel.
   2. **Microkernel (seL4, QNX, Minix)**: only IPC, basic scheduling, and memory mapping run in Ring 0; file systems and drivers run as isolated user-space processes. Higher fault isolation, higher IPC overhead.
   3. **Hybrid (Windows NT, macOS XNU)**: modular microkernel-inspired design, but performance-critical subsystems still run in kernel space.
2. **Linux boot chain**: Power on → **UEFI firmware** initialises hardware and runs the **bootloader** (GRUB / systemd-boot) → loads the compressed **Linux kernel** + **`initramfs`** (tiny in-RAM root filesystem holding disk/encryption drivers) → mounts the real root filesystem (`/`) → starts **PID 1 (`systemd`)**, which launches `boxoffice` and other services.
3. **ELF (Executable and Linkable Format)**: Linux executables and shared libraries (`.so`) are ELF files split into loadable **segments**: `.text` (read + execute code), `.rodata` (read-only constants), `.data`/`.bss` (read + write globals). On `execve()`, the kernel maps the ELF segments and hands control to the **dynamic linker** (`ld-linux-x86-64.so.2`), which maps shared libraries like `libc.so.6` before jumping to `main()`.

> **Diagram:** `boot-and-elf` — From power-on to `main()` on lantern-01: UEFI → Bootloader → Kernel + initramfs → PID 1 → `execve()` maps ELF `.text`/`.data` + `ld-linux` loads `libc.so` → `main()`.

> **Analogy** 🎬
>
> **Picture it — opening a theatre before the audience enters**
>
> Firmware turns on the building lights; the bootloader unlocks the control room; `initramfs` is the starter toolkit that opens the main storage room (root disk); PID 1 (`systemd`) is the stage manager who starts every show (`boxoffice`, `ticketd`).

> **Interactive animation:** `t15-boot-elf-chain`

#### Inspecting an ELF Binary Header on Linux

```bash
readelf -h /bin/ls | grep -E "Class:|Type:|Machine:"
# Class:                             ELF64
#   Type:                              DYN (Position-Independent Executable file)
#   Machine:                           Advanced Micro Devices X86-64
```

- **Strength — Monolithic speed + PIE security.** Direct in-kernel calls keep Linux fast, while Position-Independent Executables (`DYN`) let ASLR randomise code addresses on every run ([topic 25](#25-os-security-and-sandboxing)).
- **Weakness — Shared-library coupling.** Dynamic linking saves RAM by sharing `libc.so` across every process, but missing or mismatched `.so` versions cause startup failures (`error while loading shared libraries`) — a major reason static binaries (Go, Rust) and containers became popular.

Go deeper: [Booting in Depth](os-course.html#27-booting-in-depth), [Kernel Architectures](os-course.html#28-kernel-architectures), and [ELF, Linking and Loading](os-course.html#32-elf-linking-loading) in the full course.

### Questions

1. Why does Linux need an `initramfs` during boot? | Boot Sequence

```text
The Linux kernel is already loaded into RAM by GRUB. Why can it not simply mount the ext4 root disk
directly on every machine without an initramfs?
```

#### 1. Chicken-and-Egg Storage Drivers **initramfs Bridges the Gap**

The root filesystem may live on an encrypted LUKS volume, an LVM array, RAID, or a specialised NVMe/cloud driver whose kernel modules reside *on* the root filesystem itself. `initramfs` is an in-memory archive loaded by the bootloader containing the exact drivers and scripts needed to unlock and mount the real root disk.

---

<a id="16-lock-internals-and-memory-ordering"></a>

## 16. Lock Internals: Atomics, Futexes, RCU and Memory Ordering

### Theory

- **Hardware primitive** `CAS (Compare-And-Swap)` <!-- great -->
- **Linux mutex** `futex (0 syscalls when uncontended)` <!-- great -->
- **Read-heavy scaling** `RCU (wait-free readers)` <!-- good -->
- **Hidden slowdown** `false sharing (64-byte cache lines)` <!-- bad -->

How does `pthread_mutex_lock()` work without itself having a race condition? At the bottom sit **hardware atomic instructions** and a clever Linux hybrid called a **futex**.

1. **Atomic RMW (Read-Modify-Write)**: CPUs provide indivisible instructions such as **Compare-And-Swap (CAS)** (`cmpxchg` on x86-64): *"if `*addr == expected`, set `*addr = desired` and return true; otherwise return false"*, all while locking the cache line across cores.
2. **Spinlock vs Futex**:
   1. A **spinlock** loops on CAS until the lock is free. Great for tiny multi-nanosecond kernel critical sections; terrible in user space if the lock holder gets preempted (the waiter burns 100% CPU doing nothing).
   2. A **futex (Fast Userspace Mutex)** is how Linux builds `pthread_mutex_t`: in the **uncontended fast path**, a single user-space atomic CAS acquires or releases the lock with **zero syscalls**. Only when another thread *already* holds the lock does the waiter make a `futex(FUTEX_WAIT)` syscall to sleep in the kernel until the holder calls `futex(FUTEX_WAKE)`.
3. **Reader–Writer locks and RCU**: when 99% of accesses are reads (like checking the Cinema seat map), a regular mutex serialises readers needlessly. An **RWLock** allows concurrent readers, but still bounces a shared cache line on every read. **RCU (Read-Copy-Update)** lets readers read with *zero locks or atomic writes*; writers build a new copy, swap a pointer atomically, and free the old copy only after every in-flight reader finishes.
4. **Memory ordering & false sharing**:
   1. Compilers and CPUs reorder reads/writes for speed. **Acquire/release** memory barriers ensure that when Thread A writes seat data then releases a lock, Thread B acquiring that lock is guaranteed to see the written data.
   2. **False sharing**: CPUs move memory in **64-byte cache lines**. If Thread 1 increments `counterA` and Thread 2 increments `counterB` sitting in the *same* 64-byte line, the cache line ping-pongs between cores and destroys performance. Fix: pad hot per-thread counters to 64-byte alignment.

> **Diagram:** `futex-fast-slow` — How a Linux futex avoids syscalls on the uncontended fast path. Fast path: atomic `CAS(0→1)` in user space → acquired (~10 ns, 0 syscalls). Contended slow path: `CAS` sees `1` → sets `2` → `futex(FUTEX_WAIT)` sleeps in kernel → unlock calls `futex(FUTEX_WAKE)`.

> **Analogy** 🎬
>
> **Picture it — a self-service key hook with a receptionist**
>
> Checking the key hook yourself (atomic CAS in user space) takes 1 second and bothers nobody. You only walk over to the receptionist (kernel `futex` syscall) to take a number and sit down when the hook is already empty.

> **Interactive animation:** `t16-futex-cas`

#### Lock-Free Seat Claim with C11 Compare-And-Swap

```c
#include <stdatomic.h>
#include <stdio.h>

int main(void) {
    atomic_int seat = 0; // 0 = free, 1 = sold
    int expected = 0;
    int mira_won = atomic_compare_exchange_strong(&seat, &expected, 1);
    printf("Mira won=%d seat=%d\n", mira_won, atomic_load(&seat));

    expected = 0;
    int dev_won = atomic_compare_exchange_strong(&seat, &expected, 1);
    printf("Dev won=%d expected_now=%d\n", dev_won, expected);
    return 0;
}
// Output:
// Mira won=1 seat=1
// Dev won=0 expected_now=1
```

- **Strength — Fast when uncontended, CPU-friendly when contended.** Futexes give you spinlock-like speed in the common case and blocking sleep in the worst case.
- **Weakness — Lock-free code is notoriously subtle.** Hand-rolled atomics are prone to subtle memory-ordering bugs and the ABA problem; prefer standard mutexes or RCU unless profiling proves a lock bottleneck.

Go deeper: [How Locks Are Built](os-course.html#34-building-locks), [Memory Ordering & False Sharing](os-course.html#35-memory-ordering-and-lock-free), and [RWLock, Seqlocks & RCU](os-course.html#36-rwlocks-seqlocks-rcu) in the full course.

### Questions

1. Two threads updating completely independent counters run 5× slower on 2 cores | Cache Coherency

```text
Thread 1 increments stats[0] in a tight loop; Thread 2 increments stats[1] in a tight loop.
There are zero locks and zero shared variables, yet running both threads together is 5x slower than one. Why?
```

#### 1. False Sharing on One 64-Byte Cache Line **Pad to 64 Bytes**

`stats[0]` and `stats[1]` sit side by side in the **same 64-byte CPU cache line**. Every write on Core 0 invalidates Core 1's copy of the entire cache line (MESI coherency traffic), forcing constant L3/interconnect stalls. Aligning each counter to 64 bytes (`alignas(64)`) eliminates false sharing immediately.

---

<a id="17-threading-models-and-async"></a>

## 17. Threading Models, Event Loops and Concurrency Bugs

### Theory

- **Linux pthreads** `1:1 (each user thread = 1 kernel thread)` <!-- good -->
- **Go / Erlang** `M:N (many lightweight tasks on N OS threads)` <!-- great -->
- **Node.js `boxoffice`** `1 event loop + libuv thread pool` <!-- good -->

How does a server handle 10,000 simultaneous cinema customers without running out of RAM or CPU? Three concurrency architectures dominate modern systems:

1. **1:1 Kernel Threads (C/C++, Java, Python threads)**: every user thread maps to one OS kernel thread (`clone()`). Simple and runs across all cores, but each thread reserves an 8 MiB virtual stack and switches through the kernel — spawning 50,000 threads wastes memory and scheduler time.
2. **M:N User-Space ("Green") Threads (Go goroutines, Tokio async tasks)**: a language runtime multiplexes hundreds of thousands of tiny tasks (starting at ~2 KiB stack in Go) onto a small pool of *N* OS kernel threads (typically 1 per CPU core). Switching tasks stays in user space (nanoseconds).
3. **Event Loop + Worker Pool (Node.js `boxoffice`, NGINX, Redis)**: one single-threaded event loop uses non-blocking I/O (`epoll`, [topic 22](#22-io-models-epoll-and-iouring)) to handle thousands of sockets without locks. Blocking operations (file I/O, crypto, DNS) are offloaded to a small background thread pool (libuv's default is 4 threads).
4. **Classic concurrency hazards beyond deadlock**:
   1. **Priority inversion**: a low-priority thread holds a lock needed by a high-priority thread while a medium-priority thread preempts the low-priority one. Fixed by **priority inheritance** (temporarily lending the high priority to the lock holder).
   2. **Data races & atomicity violations**: catch them early in CI with **ThreadSanitizer (`-fsanitize=thread`)** or Go's `-race` detector rather than hoping they reproduce in production.

> **Diagram:** `threading-models` — Comparing 1:1 OS threads, M:N green threads, and Event Loop + worker pool. Shows 1:1 (1 task per kernel thread), M:N (many lightweight tasks scheduled onto 4 OS threads), and Event Loop (1 main loop + `epoll` + 4-thread pool for blocking work).

> **Analogy** 🎬
>
> **Picture it — waiters in a busy cinema café**
>
> **1:1 threads** hire one dedicated waiter per customer (great until 5,000 customers arrive). An **event loop** has one ultra-fast counter clerk who takes orders, hands slow espresso shots to 4 baristas (worker pool), and immediately serves the next person while shots brew — as long as nobody blocks the counter doing math.

> **Interactive animation:** `t17-event-loop-pool`

#### Event Loop Execution Order in Node.js (`boxoffice`)

```javascript
console.log("1 sync: check seat F7");
setTimeout(() => console.log("4 timer: hold timeout"), 0);
Promise.resolve().then(() => console.log("3 microtask: update UI"));
process.nextTick(() => console.log("2 nextTick: audit log"));
// Output:
// 1 sync: check seat F7
// 2 nextTick: audit log
// 3 microtask: update UI
// 4 timer: hold timeout
```

- **Strength — High concurrency without lock bugs.** Event loops handle tens of thousands of idle or I/O-bound connections with tiny RAM and no shared-state mutexes.
- **Weakness — One CPU-heavy handler stalls everyone.** Running a 40 ms PDF render synchronously inside `boxoffice`'s event loop freezes every other customer's booking request for 40 ms — which is why `boxoffice` offloads PDF rendering to `ticketd`.

Go deeper: [Threading Models](os-course.html#33-threading-models), [Priority Inversion](os-course.html#39-priority-inversion), and [Event Loops and Thread Pools](os-course.html#41-event-loops-and-thread-pools) in the full course.

### Questions

1. Why did `boxoffice` latency spike to 800 ms when one route parsed a huge JSON report? | Event Loop Blocking

```text
boxoffice handles 200 req/s at 3 ms p99 latency. When Asha opens the admin report endpoint,
one 800 ms synchronous JSON parse runs on the main thread, and all 200 customer requests stall. Why?
```

#### 1. Single-Threaded Event Loop Starvation **Offload CPU Work**

In an event loop, only one JavaScript turn runs at a time; pending `epoll` socket callbacks cannot fire until the current synchronous function returns. Moving heavy CPU work to a **worker thread** or separate worker process (`ticketd`) keeps the main event loop free to serve seat-map requests in milliseconds.

---

<a id="18-linux-scheduler-internals"></a>

## 18. Linux Scheduling Inside: EEVDF, Multiprocessor and CPU Cgroups

### Theory

- **Fair scheduler** `EEVDF (lag >= 0, earliest virtual deadline)` <!-- great -->
- **Scheduling classes** `DEADLINE > RT (FIFO/RR) > Fair (EEVDF) > Idle` <!-- good -->
- **Container CPU cap** `cgroup v2 cpu.max (quota / period)` <!-- ok -->

In [topic 5](#5-cpu-scheduling) we saw why schedulers preempt tasks. Here is how **Linux 6.18** actually schedules threads across 4 cores and inside containers.

1. **EEVDF (Earliest Eligible Virtual Deadline First)**:
   1. Each runnable task accumulates **virtual runtime (`vruntime`)** weighted by its `nice` priority (higher priority = slower-growing `vruntime`).
   2. A task's **lag** measures how much fair CPU time it is owed (`lag >= 0` means **eligible** to run; `lag < 0` means it already ran ahead of its share).
   3. Among all eligible tasks, EEVDF picks the one with the **earliest virtual deadline** (`vruntime + weighted_slice`). Latency-sensitive tasks with short slices get earlier deadlines and run promptly without unfair heuristics.
2. **Scheduling classes (strict priority hierarchy)**: `SCHED_DEADLINE` (EDF hard-budget tasks) always preempts `SCHED_FIFO`/`SCHED_RR` (real-time tasks), which always preempt normal `SCHED_OTHER` (EEVDF) tasks.
3. **Multiprocessor & NUMA realities**: each core keeps its own run queue to avoid global lock contention and preserve **cache affinity** (keeping `boxoffice` on the same core keeps L1/L2 caches warm). On multi-socket servers (**NUMA**), accessing RAM attached to a remote CPU socket is slower, so the scheduler tries to keep threads near their memory.
4. **CPU cgroups (`cpu.max`)**: containers cap CPU with a quota per period (e.g., `100000 100000` = 100 ms per 100 ms = 1 core). If 4 threads inside `ticketd` each burn 25 ms in parallel, the container exhausts its 100 ms quota in **25 ms of wall time** and gets **throttled** (frozen) for the remaining 75 ms!

> **Diagram:** `eevdf-and-cgroups` — How EEVDF picks the next eligible task and how cgroup `cpu.max` throttling creates tail latency. Left: eligible tasks (`lag >= 0`) ranked by virtual deadline; ineligible task (`lag < 0`) skipped. Right: 4 threads burning 100 ms quota in 25 ms → 75 ms forced stall.

> **Analogy** 🎬
>
> **Picture it — a shared monthly data plan**
>
> A cgroup `cpu.max` quota of 100 ms per 100 ms period is like a family sharing 100 GB per month: four phones downloading at once burn the whole 100 GB in a week, leaving everyone disconnected for the next three weeks (CPU throttling).

> **Interactive animation:** `t18-eevdf-throttling`

#### Checking Container CPU Throttling in cgroup v2

```bash
# Inside a cgroup v2 directory (e.g. /sys/fs/cgroup/lantern-ticketd/):
# cpu.max  -> "100000 100000"  (100 ms quota per 100 ms period = 1 vCPU)
# cpu.stat -> nr_throttled 42, throttled_usec 3150000
```

- **Strength — Fair latency + hard isolation.** EEVDF gives interactive tasks crisp latency while cgroups stop a runaway container from starving neighbours.
- **Weakness — Tight CPU limits hurt tail latency.** Setting overly tight `cpu.max` quotas on multi-threaded runtimes (JVM, Node.js, Go) causes severe p99 latency spikes even when the host has idle cores.

Go deeper: [The Linux Scheduler Inside: EEVDF](os-course.html#43-eevdf), [Multiprocessor Scheduling](os-course.html#44-multiprocessor-scheduling), and [CPU Limits for Containers](os-course.html#46-cpu-cgroups-and-sched-ext) in the full course.

### Questions

1. High p99 latency inside a container with 40% average CPU | CPU Throttling

```text
ticketd runs with a cgroup cpu.max limit of 1 core (100 ms / 100 ms) and spawns 4 worker threads.
Average CPU usage is only 40%, yet p99 response time spikes to 95 ms. What is happening?
```

#### 1. Multi-Thread Burst Exhausting the 100 ms Period **Check `nr_throttled`**

When 4 threads wake up together for a burst, they consume 100 ms of CPU time in just **25 ms of wall time**. The kernel then throttles the entire cgroup for the remaining **75 ms** of the period. Check `cpu.stat` (`nr_throttled` / `throttled_usec`); raise the CPU limit or reduce the worker thread count to match the quota.

---

<a id="unit-6"></a>

## Unit 6 — Memory and Storage Internals

Where it fits: opening the black boxes of Units 3 and 4 — how 64-bit page tables avoid wasting gigabytes, how Linux reclaims and allocates memory, how file systems survive crashes, and how `epoll`, `io_uring`, and NVMe SSDs push millions of I/Os per second.

---

<a id="19-page-tables-cow-and-mmap"></a>

## 19. Multi-Level Page Tables, Huge Pages, COW and mmap

### Theory

- **x86-64 page table** `4-level radix tree (9+9+9+9+12 bits)` <!-- great -->
- **Huge pages** `2 MiB (or 1 GiB) -> 512x fewer TLB entries` <!-- great -->
- **COW on `fork()`** `shared read-only until first write` <!-- good -->
- **`mmap()`** `maps files or anonymous RAM into address space` <!-- good -->

A flat page table for a 48-bit x86-64 virtual address space (`2^36` pages × 8 bytes) would take **512 GiB per process** — impossible! Instead, the CPU walks a sparse **multi-level page table**.

1. **4-Level Page Table (x86-64)**: splits the 48-bit virtual address into four 9-bit table indices (`PGD → PUD → PMD → PTE`) plus a 12-bit page offset. Unused regions of the address space allocate *zero* lower-level tables, so a small process like `ticketd` needs only a few kilobytes of page tables.
2. **Huge Pages (2 MiB / 1 GiB)**: a single 2 MiB huge page replaces 512 regular 4 KiB entries, slashing TLB misses and page-table walk depth for databases and large heaps. Linux offers both **Transparent Huge Pages (THP)** (automatic) and explicit `HugeTLB` pages.
3. **Copy-on-Write (COW)**: when `boxoffice` calls `fork()`, Linux does *not* copy its RAM. It marks all shared pages **read-only** in both parent and child page tables. Only when one process writes to a page does the CPU trigger a write page fault; the kernel copies just that single 4 KiB page and marks it writable.
4. **`mmap(2)`**: maps either a file (shared with the page cache, avoiding extra `read()`/`write()` copies) or anonymous memory (`MAP_ANONYMOUS`, used by `malloc` for large allocations) directly into virtual address space.

> **Diagram:** `multilevel-pagetable` — x86-64 4-level page-table walk: `CR3` → Level 4 (PGD) → Level 3 (PUD) → Level 2 (PMD) → Level 1 (PTE) → Physical Frame + 12-bit Offset. Empty branches are marked `NULL` (unallocated), saving gigabytes.

> **Analogy** 🎬
>
> **Picture it — a multi-volume encyclopaedia index**
>
> Instead of printing one billion blank lines for every possible topic, you keep a tiny top-level volume index (`PGD`) that only creates sub-chapters (`PTE`) for subjects that actually exist. **Copy-on-Write** is handing two people photocopies of the index pointing to the same original pages — you only copy a page if someone takes out a pen to edit it.

> **Interactive animation:** `t19-cow-fork`

#### Mapping an Anonymous Page with `mmap(2)` in C

```c
#include <stdio.h>
#include <sys/mman.h>
#include <unistd.h>

int main(void) {
    long ps = sysconf(_SC_PAGESIZE);
    char *map = mmap(NULL, ps, PROT_READ | PROT_WRITE,
                     MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
    map[0] = 'X'; // triggers minor page fault -> allocates 4 KiB frame
    printf("page_size=%ld seat0=%c\n", ps, map[0]);
    munmap(map, ps);
    return 0;
}
// Output:
// page_size=4096 seat0=X
```

- **Strength — Sparse virtual memory + instant `fork()`.** Processes can reserve gigabytes of virtual address space and fork in microseconds without copying untouched RAM.
- **Weakness — COW latency spikes under heavy writes.** Databases like Redis that `fork()` for background snapshots can suddenly double RAM usage if the parent writes to many pages while the child is alive.

Go deeper: [Multi-Level Page Tables](os-course.html#48-page-tables), [The TLB and Huge Pages](os-course.html#49-tlb-and-huge-pages), and [mmap](os-course.html#51-mmap) in the full course.

### Questions

1. Why does a 2 MiB Huge Page dramatically speed up a 32 GB in-memory cache? | TLB Reach

```text
A CPU has 1,024 L2 TLB entries. Compare how much RAM those 1,024 entries can cover
with 4 KiB pages versus 2 MiB huge pages.
```

#### 1. 4 MiB vs 2 GiB of TLB Coverage **512× More Reach**

With 4 KiB pages, 1,024 TLB entries cover only `1,024 × 4 KiB = 4 MiB` — almost every random lookup in a 32 GB cache misses the TLB and does a 4-level RAM walk. With 2 MiB huge pages, those same 1,024 entries cover `2 GiB` (512× more), slashing page-walk overhead.

---

<a id="20-page-replacement-and-allocators"></a>

## 20. Page Replacement, Reclaim and Memory Allocators

### Theory

- **Ideal vs real eviction** `Belady MIN -> Clock / Linux MGLRU` <!-- good -->
- **Kernel allocators** `Buddy (pages) + SLUB (small objects)` <!-- great -->
- **Failure mode** `thrashing (working set > RAM)` <!-- bad -->

When physical RAM fills up, the OS must decide *which* pages to evict — and meanwhile both the kernel and user programs constantly allocate and free objects of wildly different sizes.

1. **Page replacement & Linux reclaim**:
   1. **LRU (Least Recently Used)** evicts the page untouched for the longest time, approximating optimal eviction. Updating a linked list on every memory access is too costly in hardware, so OSes approximate it with the **Clock (Second-Chance)** algorithm using hardware "accessed" bits.
   2. **Linux reclaim (`kswapd` + MGLRU)**: separates **file-backed pages** (cheap to drop if clean) from **anonymous pages** (must be written to swap). Modern Linux uses **Multi-Gen LRU (MGLRU)** to age pages across generations and avoid evicting hot `boxoffice` pages when `nightly` scans a 2 GB log file once.
   3. **Thrashing**: if the active **working set** of running processes exceeds physical RAM, the system spends all its time paging in and out while CPU utilisation collapses. Fix: add RAM, reduce concurrency, or cap runaway groups with cgroup `memory.max`.
2. **Memory allocators**:
   1. **Buddy allocator (kernel pages)**: manages contiguous blocks of physical pages in powers of two (`1, 2, 4, 8...` pages), splitting on allocate and coalescing adjacent "buddies" on free to reduce external fragmentation.
   2. **SLUB allocator (kernel objects)**: slices Buddy pages into fixed-size caches for hot kernel structs (`task_struct`, `inode`, `dentry`) so allocating an inode takes nanoseconds with zero fragmentation.
   3. **User-space `malloc` (glibc `ptmalloc`, `jemalloc`, `tcmalloc`)**: requests big chunks from the kernel via `brk`/`mmap` and serves small app allocations in user space using per-thread arenas to avoid lock contention.

> **Diagram:** `allocators-and-reclaim` — The Linux memory hierarchy: User `malloc` → `mmap`/`brk` → Kernel Buddy Allocator (4 KiB–4 MiB pages) → SLUB caches (`inode`, `dentry`, `task_struct`), with `kswapd`/MGLRU reclaiming cold pages under pressure.

> **Analogy** 🎬
>
> **Picture it — wholesale pallets and retail trays**
>
> The **Buddy allocator** moves whole pallets of 4 KiB pages; **SLUB** unpacks a pallet into identical egg cartons for `inode` objects so you never search for a weird-sized gap. **MGLRU** is a warehouse manager who notices `nightly` only touched a box once and refuses to throw out `boxoffice`'s daily tools to make room for it.

> **Interactive animation:** `t20-clock-lru`

#### Why `nightly` Does Not Evict `boxoffice`

1. When `nightly` reads 2 GB of `bookings.log` sequentially once, naive LRU would fill all of RAM with one-time log pages and evict `boxoffice`'s hot code and data.
2. Linux's two-list / MGLRU reclaim keeps newly read file pages in an **inactive / youngest generation** until they are accessed a *second* time, so one-shot sequential scans recycle their own pages without pushing hot working sets out of RAM.

- **Strength — Fast O(1) small allocations + scan-resistant reclaim.** SLUB and thread-local `malloc` arenas avoid global locks, while MGLRU protects interactive services from batch scans.
- **Weakness — Internal fragmentation & memory leaks.** Slab/arena allocators may hold freed memory in user-space pools (not immediately returned to the OS), making RSS look flat even after `free()`.

Go deeper: [Page Replacement](os-course.html#52-page-replacement), [Linux Reclaim & Swap](os-course.html#53-linux-reclaim-and-swap), and [Allocators: Buddy, SLUB and malloc](os-course.html#54-allocators) in the full course.

### Questions

1. Why does RSS stay high right after a C/Node.js program calls `free()`? | Allocator Behaviour

```text
boxoffice allocates 500 MB of small objects during a premiere rush, then frees all of them.
Yet `ps` still shows RSS barely dropped. Is it always a memory leak?
```

#### 1. User-Space Allocator Arena Caching **Not Always a Leak**

User-space allocators (`ptmalloc`, `jemalloc`) keep freed small blocks in internal free lists so future allocations avoid `mmap`/`munmap` syscalls. If RSS stays flat on the *next* rush, the allocator is reusing cached memory cleanly; if RSS climbs unboundedly on every rush, you have a true leak.

---

<a id="21-filesystems-vfs-and-crash-consistency"></a>

## 21. VFS, File-System Internals and Crash Consistency

### Theory

- **VFS** `one POSIX API across ext4, XFS, Btrfs, tmpfs, /proc` <!-- great -->
- **Hot caches** `dentry cache (paths) + inode cache + page cache` <!-- good -->
- **Crash strategies** `Journaling (ext4/XFS) vs COW (Btrfs/ZFS/APFS)` <!-- ok -->

Linux supports dozens of different file systems (`ext4`, `XFS`, `Btrfs`, `tmpfs`, `/proc`, `NFS`) behind the exact same `open()`/`read()`/`write()` calls. The secret is the **Virtual File System (VFS)** layer.

1. **VFS & metadata caches**: VFS defines common kernel interfaces (`super_block`, `inode`, `dentry`, `file`) that each concrete file system implements. To make path lookups like `/var/lib/lantern/bookings.log` fast, VFS caches path components in the **dentry cache** and metadata in the **inode cache** in RAM.
2. **On-disk layout (ext4 / XFS)**: instead of listing every single 4 KiB block pointer for a 2 GB file, modern file systems store **extents** (compact `(start_block, length)` ranges) inside a tree rooted in the inode, reducing metadata size and speeding up sequential reads.
3. **Crash consistency — two main designs**:
   1. **Journaling / WAL (`ext4`, `XFS`, `NTFS`)**: writes changes to a circular log (journal) first, then updates blocks in place. Fast, mature, low fragmentation.
   2. **Copy-on-Write / COW (`Btrfs`, `ZFS`, `APFS`)**: *never* overwrites live blocks in place. Writes new data and metadata to free blocks, then atomically flips the root tree pointer. Gives instant **snapshots**, built-in end-to-end **checksums** (detecting silent disk bit-rot), and zero journal-replay step — at the cost of higher fragmentation on random writes.

> **Diagram:** `vfs-and-cow-vs-journal` — VFS unifying multiple file systems (top) and Journaling vs Copy-on-Write crash consistency (bottom). Shows `open()` → VFS (dentry/inode/page caches) → `ext4` (journal + in-place update) vs `ZFS/Btrfs` (write new blocks + atomic root pointer flip).

> **Analogy** 🎬
>
> **Picture it — editing a book with a logbook vs printing a new page**
>
> **Journaling** (`ext4`) writes the edit in a scratch log first, then erases and rewrites the page in the book. **Copy-on-Write** (`ZFS`/`Btrfs`) prints a fresh replacement page, updates the table of contents in one stroke, and keeps the old page around for free as a snapshot.

> **Interactive animation:** `t21-vfs-lookup`

#### Choosing a Linux File System

1. **`ext4`**: rock-solid general-purpose default for OS disks and servers like `lantern-01`.
2. **`XFS`**: shines on very large files, huge volumes, and high-concurrency parallel I/O (default on RHEL).
3. **`Btrfs` / `ZFS`**: pick when you need instant snapshots, compression, and end-to-end data checksums against silent corruption.

- **Strength — Pluggable storage without changing app code.** Moving `/var/lib/lantern` from `ext4` to `ZFS` or `tmpfs` requires zero code changes in `boxoffice`.
- **Weakness — COW file systems degrade when nearly full.** Copy-on-Write needs free space to write new blocks before freeing old ones; running ZFS or Btrfs above ~85–90% full causes heavy fragmentation and slowdowns.

Go deeper: [Inside a File System](os-course.html#56-file-system-layout), [The VFS, Caches and Mounts](os-course.html#57-vfs-and-mounts), and [File Systems Compared](os-course.html#60-file-systems-compared) in the full course.

### Questions

1. Why does `ZFS` / `Btrfs` detect silent disk corruption that `ext4` misses? | Data Integrity

```text
An aging SSD flips a single bit inside a stored block of bookings.log without reporting a hardware I/O error.
Why does ZFS catch this on read while default ext4 returns corrupted bytes silently?
```

#### 1. End-to-End Block Checksums vs Metadata-Only Checksums **COW Checksums**

`ext4` journals and checksums *metadata* (inodes, directories), not every file data block. COW file systems like **ZFS** and **Btrfs** store a cryptographic/fast checksum of every data block in its parent pointer; on every read, they recompute and verify the checksum (and auto-heal from a mirror if mirrored).

---

<a id="22-io-models-epoll-and-iouring"></a>

## 22. I/O Models: Blocking, epoll, io_uring and Zero-Copy

### Theory

- **`select` / `poll`** `O(N) scan of every FD on every call` <!-- bad -->
- **`epoll`** `O(1) kernel ready list for sockets` <!-- great -->
- **`io_uring`** `shared SQ/CQ rings (batch async, ~0 syscalls)` <!-- great -->
- **Zero-copy (`sendfile`)** `page cache -> NIC directly` <!-- good -->

When `boxoffice` serves 20,000 open customer connections, spawning 20,000 threads doing blocking `read()` wastes gigabytes of stack RAM and burns CPU context-switching. Modern OSes solve the **C10K / C1M problem** with event-driven and asynchronous I/O.

1. **Blocking vs Non-blocking I/O**: blocking `read()` puts the thread to sleep until bytes arrive; non-blocking (`O_NONBLOCK`) returns `EAGAIN` immediately if nothing is ready.
2. **I/O Multiplexing (`epoll`)**: instead of `select`/`poll` copying and scanning all *N* FDs on every syscall, **`epoll`** registers FDs once inside a kernel red-black tree (`epoll_ctl`). When a NIC interrupt makes a socket readable, the kernel appends it to a ready list, so `epoll_wait()` returns *only* the ready FDs in `O(ready)` time.
   - **Caveat**: `epoll` works cleanly for sockets and pipes, *not* regular disk files (Linux considers regular files "always ready", so `read()` still blocks on a cache miss).
3. **`io_uring` (Linux 5.1+)**: true asynchronous I/O for *both* files and sockets. User space and the kernel share two lock-free ring buffers mapped with `mmap`: a **Submission Queue (SQ)** where the app pushes batches of I/O requests, and a **Completion Queue (CQ)** where the kernel posts finished results — slashing syscall overhead to near zero (and zero syscalls with `IORING_SETUP_SQPOLL`).
4. **Zero-copy (`sendfile` / `splice`)**: serving a static movie poster normally copies bytes 4 times (Disk → Page Cache → User Buffer → Socket Buffer → NIC). `sendfile()` tells the kernel to transfer bytes directly from the page cache to the NIC via DMA without ever copying them into user space.

> **Diagram:** `epoll-vs-iouring` — `epoll` readiness loop vs `io_uring` shared Submission/Completion ring buffers. Left (`epoll`): `epoll_wait()` returns ready FDs → app still issues `read()`/`write()` syscalls. Right (`io_uring`): app pushes SQEs into shared SQ ring → kernel completes asynchronously into CQ ring → batched or 0 syscalls.

> **Analogy** 🎬
>
> **Picture it — checking mailboxes vs a drop-box & pickup tray**
>
> `select`/`poll` walks down a hallway checking all 10,000 mailboxes one by one. `epoll` gets a bell ringing with the exact 3 box numbers that have mail. `io_uring` is an inbox/outbox conveyor belt shared between you and the mailroom so you batch 64 requests without even walking to the counter.

> **Interactive animation:** `t22-epoll-iouring`

#### Waiting for Readiness with `epoll` in C

```c
#include <stdio.h>
#include <sys/epoll.h>
#include <unistd.h>

int main(void) {
    int p[2];
    pipe(p);
    int ep = epoll_create1(0);
    struct epoll_event ev = { .events = EPOLLIN, .data.fd = p[0] };
    epoll_ctl(ep, EPOLL_CTL_ADD, p[0], &ev);

    write(p[1], "F7", 2);
    struct epoll_event out[4];
    int n = epoll_wait(ep, out, 4, 100); // returns only ready FDs
    char buf[8] = {0};
    read(out[0].data.fd, buf, 2);
    printf("ready=%d data=%s\n", n, buf);
    close(ep); close(p[0]); close(p[1]);
    return 0;
}
// Output:
// ready=1 data=F7
```

- **Strength — Scales to 100k+ connections on a few cores.** `epoll` powers NGINX, Redis, and Node.js (`libuv`), while `io_uring` unlocks millions of NVMe IOPS and batched network I/O.
- **Weakness — Security & complexity.** `io_uring` exposes a large kernel attack surface (many hardened containers disable it via `seccomp` unless needed), and edge-triggered `epoll` (`EPOLLET`) silently hangs if you fail to drain a socket until `EAGAIN`.

Go deeper: [I/O Models: epoll](os-course.html#65-io-models) and [io_uring and Zero Copy](os-course.html#66-io-uring-and-zero-copy) in the full course.

### Questions

1. Why does `epoll` not make slow disk file reads non-blocking? | `epoll` Limit

```text
A developer adds a regular file descriptor for bookings.log to epoll_wait() hoping to avoid
blocking boxoffice's event loop on disk reads. Why does this fail?
```

#### 1. Regular Files Report Always-Ready in `epoll` **Use Thread Pool or `io_uring`**

Linux's `epoll` reports regular disk files as always readable/writable, so `epoll_wait()` returns immediately and the subsequent `read()` still blocks the event loop while the SSD fetches the block. For asynchronous disk I/O, offload reads to a **worker thread pool** (what Node.js `libuv` does) or use **`io_uring`**.

---

<a id="23-block-layer-ssds-and-raid"></a>

## 23. SSDs, the Block Layer and RAID

### Theory

- **NVMe SSD** `up to 64k parallel queues, ~20–100 µs latency` <!-- great -->
- **Flash quirk** `erase whole block before overwrite (FTL + TRIM)` <!-- ok -->
- **Linux block layer** `blk-mq (per-core submission queues)` <!-- good -->
- **RAID rule** `survives dead disk, NOT rm -rf` <!-- bad -->

Below the file system sits the **block layer**, which sends 4 KiB sectors to storage devices. Modern servers like `lantern-01` run on **NVMe SSDs**, which behave completely differently from spinning hard drives (HDDs).

1. **HDD vs NVMe SSD**: an HDD moves a physical arm (~5–10 ms random seek, ~150 IOPS). An **NVMe SSD** has no moving parts, speaks directly over PCIe with thousands of parallel hardware queues, and delivers 100,000+ random IOPS at microsecond latency.
2. **Flash internals (FTL & TRIM)**: flash memory writes in **pages** (4–16 KiB) but can only erase in huge **erase blocks** (megabytes), and cells wear out after finite writes. The SSD's **Flash Translation Layer (FTL)** maps logical blocks to fresh flash pages, spreads writes (**wear levelling**), and runs background garbage collection. Sending **`TRIM` (`fstrim`)** tells the SSD which deleted blocks are free so garbage collection stays fast.
3. **Linux `blk-mq` & I/O schedulers**: Linux's multi-queue block layer gives every CPU core its own lockless submission queue. Fast NVMe drives typically use the **`none`** scheduler (passing requests straight to hardware); slower or shared disks use **`mq-deadline`** or **`bfq`** to prevent starvation.
4. **RAID (Redundant Array of Independent Disks)**: combines multiple drives for speed or fault tolerance:
   1. **RAID 0 (striping)**: fast, zero redundancy — 1 dead disk loses everything.
   2. **RAID 1 (mirroring)**: 50% capacity, survives 1 dead disk per pair.
   3. **RAID 5 / 6 (parity)**: survives 1 (RAID 5) or 2 (RAID 6) dead disks; slow random writes and risky long rebuilds on huge drives.
   4. **RAID 10 (striped mirrors)**: fast reads/writes + survives disk failures, at 50% usable capacity (the database favourite).

> **Diagram:** `storage-stack-raid` — The Linux storage stack from VFS to NVMe SSD (`blk-mq` per-CPU queues → NVMe submission queues → FTL flash pages) alongside RAID 0 vs RAID 1 vs RAID 10 trade-offs.

> **Analogy** 🎬
>
> **Picture it — a whiteboard that can only be erased one whole wall at a time**
>
> Flash memory lets you write new notes on any blank square (page), but to overwrite an old note you must copy the good notes off that entire wall (erase block), wipe the wall clean, and rewrite. **`TRIM`** tells the janitor which old notes are trash so they do not waste time copying garbage.

> **Interactive animation:** `t23-nvme-blkmq`

#### Inspecting Disk Queue Depth and Saturation

```bash
# Watch NVMe/SSD latency and queue depth every 1 second:
# iostat -xz 1
# Key columns: await (avg ms per I/O), aqu-sz (queue depth), %util (busy %)
```

- **Strength — Massive parallelism with `blk-mq` + NVMe.** Per-core queues eliminate the old single-lock block-layer bottleneck.
- **Weakness — RAID is not a backup.** If Asha accidentally runs `rm -rf /var/lib/lantern/`, RAID 1 mirrors the deletion to both disks in milliseconds — only off-box, tested backups save you from human error or ransomware.

Go deeper: [Disks, SSDs and Disk Scheduling](os-course.html#62-disks-and-disk-scheduling), [The Block Layer](os-course.html#63-block-layer), and [RAID and Backups](os-course.html#64-raid-and-data-integrity) in the full course.

### Questions

1. Picking a RAID level and backup plan for `lantern-01` | Storage Design

```text
Lantern Cinema buys 4 identical 1 TB NVMe drives for a database server that does heavy random writes
and must survive a drive failure without downtime. Should they pick RAID 0, RAID 5, or RAID 10?
```

#### 1. RAID 10 for Random Writes + Redundancy **Plus Off-Box Backups**

Pick **RAID 10** (2 TB usable): it avoids RAID 5's read-modify-write parity penalty on random writes, rebuilds far faster when a drive dies, and survives at least one drive failure. Pair it with automated off-machine backups (`nightly`) because RAID protects against hardware failure, never accidental deletion or corruption.

---

<a id="unit-7"></a>

## Unit 7 — IPC, Security, Isolation, Tracing and Cheat Sheet

Where it fits: how processes talk across local and network boundaries, how the kernel defends itself and builds containers and VMs, how to diagnose a slow or crashing server live, and the one-page Cheat Sheet of the whole subject.

---

<a id="24-ipc-and-sockets"></a>

## 24. IPC and the Kernel Network Path

### Theory

- **Same machine, 1-way** `pipe (parent <-> child)` <!-- good -->
- **Same machine, 2-way** `UNIX domain socket (AF_UNIX)` <!-- great -->
- **Highest bandwidth** `POSIX shared memory (shm_open + mmap)` <!-- great -->
- **Across machines** `TCP/UDP socket (AF_INET / AF_INET6)` <!-- ok -->

Because processes have isolated address spaces, they need kernel-managed **Inter-Process Communication (IPC)** channels to exchange data.

1. **UNIX domain sockets (`AF_UNIX`)**: two-way byte streams or datagrams between *unrelated* processes on the same host (bound to a filesystem path like `/run/lantern.sock`). They bypass the entire TCP/IP header and routing stack, making them significantly faster than `127.0.0.1` loopback sockets, and can even pass open file descriptors across processes (`SCM_RIGHTS`).
2. **Shared memory (`shm_open` + `mmap`)**: maps the *exact same* physical RAM frames into two processes' page tables. Zero kernel copies on read/write — the fastest possible IPC for large payloads (video frames, shared caches) — but you must synchronise access yourself with mutexes or atomics.
3. **Network sockets & the kernel path**: when a customer connects to `boxoffice` on port 8080, the NIC DMA-writes the packet into a ring buffer and raises an interrupt → Linux's **NAPI** polls packets in batches → kernel TCP/IP stack validates headers and appends payload to the **socket receive buffer (`sk_buff`)** → wakes `boxoffice`'s `epoll_wait()` → `read()` copies bytes to user space.

> **Diagram:** `ipc-and-socket-path` — Choosing the right IPC mechanism (Pipe, UNIX socket, Shared Memory, TCP socket) and the NIC → NAPI → TCP receive buffer → `boxoffice` receive path.

> **Analogy** 🎬
>
> **Picture it — pneumatic tubes vs a shared whiteboard**
>
> Pipes and UNIX sockets are pneumatic tubes between offices (safe, ordered, copies the note); TCP sockets are postal mail (adds addressing and routing to cross cities); **shared memory** is knocking a window through the wall so both offices read the same whiteboard directly (instant, but both must agree not to erase while the other reads).

> **Interactive animation:** `t24-socket-rx-path`

#### Two-Way Local IPC with a UNIX Domain Socketpair in C

```c
#include <stdio.h>
#include <sys/socket.h>
#include <unistd.h>

int main(void) {
    int sv[2];
    socketpair(AF_UNIX, SOCK_STREAM, 0, sv);
    write(sv[0], "BOOK F7", 7);
    char buf[16] = {0};
    read(sv[1], buf, sizeof(buf) - 1);
    printf("received: %s\n", buf);
    close(sv[0]); close(sv[1]);
    return 0;
}
// Output:
// received: BOOK F7
```

- **Strength — UNIX sockets give socket semantics at local speed.** Databases (PostgreSQL, Redis) and Docker (`docker.sock`) use UNIX sockets for local clients and enforce access using standard file permissions (`chmod 660`).
- **Weakness — Full socket buffers cause silent stalls.** If `boxoffice` stops calling `read()` on a TCP socket, its kernel receive buffer fills up, TCP advertises a zero window (`ZeroWindow`), and the sender stalls.

Go deeper: [Sockets and the Kernel Network Path](os-course.html#68-sockets-and-network-path), [Pipes and UNIX Sockets](os-course.html#69-pipes-fifos-unix-sockets), and [Shared Memory](os-course.html#70-shared-memory-and-queues) in the full course.

### Questions

1. Picking the best IPC channel for three scenarios | IPC Selection

```text
Choose the cleanest IPC mechanism for each case on lantern-01:
(A) boxoffice sends one-way job lines to its own child ticketd.
(B) A local CLI tool queries running boxoffice and expects a reply.
(C) Two video-processing processes pass 50 MB frames at 60 fps.
```

#### 1. Pipe, UNIX Domain Socket, Shared Memory **Match Cost to Need**

1. (A) **Anonymous pipe**: simplest, zero cleanup, automatic `EOF` when parent closes.
2. (B) **UNIX domain socket**: bidirectional, works between unrelated processes, secured via file permissions.
3. (C) **POSIX shared memory (`shm_open` + `mmap`)** + semaphore/eventfd notification: avoids copying 3 GB/s through the kernel.

---

<a id="25-os-security-and-sandboxing"></a>

## 25. OS Security: Capabilities, seccomp, MAC and Memory Defences

### Theory

- **Principle** `least privilege (never run apps as root)` <!-- great -->
- **Fine-grained root** `Linux capabilities (e.g. CAP_NET_BIND_SERVICE)` <!-- good -->
- **Syscall firewall** `seccomp-bpf (block unused syscalls)` <!-- great -->
- **Memory defences** `ASLR + NX/W^X + stack canaries` <!-- good -->

File permissions (`chmod`, [topic 10](#10-files-inodes-descriptors)) are only the first layer of OS security. Modern Linux stacks four defence layers so that even a compromised `boxoffice` process cannot take over `lantern-01`.

1. **DAC vs MAC**:
   1. **DAC (Discretionary Access Control)**: standard owner/group/other `rwx` bits — whoever owns a file can `chmod 777` it, and `root` bypasses all checks.
   2. **MAC (Mandatory Access Control — SELinux, AppArmor)**: system-wide kernel policies that restrict even `root` processes to only the exact files and ports their profile allows.
2. **Linux Capabilities**: instead of giving `boxoffice` all-powerful `root` (`UID 0`) just to bind to port 80, Linux splits root power into ~40 discrete **capabilities**. Granting only `CAP_NET_BIND_SERVICE` lets `boxoffice` bind port 80/443 without being able to read `/etc/shadow` or load kernel modules.
3. **`seccomp-bpf`**: a kernel syscall filter attached to a process. Docker and Chrome use `seccomp` to block hundreds of dangerous or obscure syscalls (`kexec_load`, `mount`, `ptrace`) so an attacker who gains code execution cannot reach kernel-exploit surfaces.
4. **Memory-safety defences** (built into the kernel + compiler + CPU):
   1. **NX / W^X**: memory pages are either Writable *or* Executable, never both — stopping shellcode injected onto the stack or heap from running.
   2. **ASLR (Address Space Layout Randomisation)**: randomises stack, heap, shared-library, and PIE binary base addresses on every `execve()`, breaking hardcoded jump targets.
   3. **Stack canaries**: a secret random word placed right before the return address on the stack; if a buffer overflow smashes it, the function aborts before returning.

> **Diagram:** `os-security-layers` — Defence in depth around `boxoffice`: ASLR/NX/Canaries (inside process) → `seccomp-bpf` (syscall allowlist) → Capabilities (drop root, keep `CAP_NET_BIND_SERVICE`) → DAC/MAC (AppArmor/SELinux file policy).

> **Analogy** 🎬
>
> **Picture it — a cinema with badge levels, locked doors, and shuffled room numbers**
>
> **Capabilities** give the ticket clerk only the register key, not the master building key. **`seccomp`** removes every button from the intercom except "call manager". **ASLR** shuffles the room numbers every morning so an intruder's old map is useless.

> **Interactive animation:** `t25-security-gates`

#### Running a Service with Least Privilege

```bash
# Inspect current process capabilities and ASLR setting (2 = full randomisation)
cat /proc/sys/kernel/randomize_va_space
# 2
```

- **Strength — Layered containment.** Even if a library inside `ticketd` has a buffer overflow, NX + ASLR + `seccomp` + non-root user stop it from becoming a root shell.
- **Weakness — Misconfigured MAC or `seccomp` breaks legitimate calls.** Overly strict profiles can make apps fail with cryptic `EPERM` or `SIGSYS` errors — always test profiles in complain/audit mode first.

Go deeper: [Protection and Access Control](os-course.html#72-access-control) and [Memory-Safety Attacks and Kernel Defences](os-course.html#73-memory-safety-defences) in the full course.

### Questions

1. Letting `boxoffice` bind port 443 without running as `root` | Least Privilege

```text
boxoffice needs to listen on privileged port 443 on lantern-01.
Why is running it as root a bad idea, and what Linux feature solves this cleanly?
```

#### 1. Grant Only `CAP_NET_BIND_SERVICE` **No Full Root**

Running `boxoffice` as `root` gives an attacker full control over `lantern-01` if a web bug is exploited. Instead, run `boxoffice` as an unprivileged `lantern` user and grant only the single capability **`CAP_NET_BIND_SERVICE`** (e.g., via `systemd`'s `AmbientCapabilities=CAP_NET_BIND_SERVICE` or `setcap`), or terminate TLS at a reverse proxy.

---

<a id="26-namespaces-cgroups-and-kvm"></a>

## 26. How Containers and KVM Virtualisation Work

### Theory

- **Container =** `namespaces + cgroup v2 + OverlayFS + seccomp` <!-- great -->
- **KVM hypervisor** `hardware VT-x / AMD-V (VMX non-root mode)` <!-- good -->
- **Fast VM I/O** `virtio paravirtualised drivers` <!-- ok -->

In [topic 14](#14-containers-and-vms-basics) we contrasted containers and VMs from the outside. Here is how Linux actually builds both under the hood.

1. **Inside a Linux container** (created via `clone()` / `unshare()`):
   1. **Namespaces (visibility isolation)**: `pid` (container thinks it is PID 1), `mnt` (its own `/` root filesystem), `net` (private virtual Ethernet `veth` + IP + routing table), `uts` (hostname), `ipc` (private shared memory), and **`user`** (maps container "root" UID 0 to an unprivileged host UID like 100000!).
   2. **OverlayFS (layered images)**: stacks read-only image layers (`lowerdir`) under one writable container layer (`upperdir`) using copy-on-write — so 20 `ticketd` containers share one copy of the Node.js image on disk and in the page cache.
   3. **cgroup v2 (resource caps)**: unified tree under `/sys/fs/cgroup` enforcing `memory.max`, `cpu.max`, `pids.max`, and `io.max`.
2. **Inside KVM Virtualisation**:
   1. Modern CPUs add hardware virtualisation modes (**Intel VT-x / AMD-V**): guest OS code runs natively on the CPU in **non-root mode**; privileged guest instructions trigger a **VM-Exit** into the **KVM** kernel module.
   2. **Extended Page Tables (EPT / NPT)** let the CPU hardware translate Guest Virtual → Guest Physical → Host Physical addresses directly without trapping on every page-table update.
   3. **QEMU + `virtio`**: QEMU emulates the motherboard and devices; **`virtio`** replaces slow legacy emulated hardware with paravirtualised shared ring buffers between guest and host for near-native disk and network speed.

> **Diagram:** `container-and-kvm-internals` — Left: Container anatomy (`pid`/`mnt`/`net`/`user` namespaces + OverlayFS layers + cgroup v2 limits atop Host Linux Kernel). Right: KVM VM anatomy (Guest App + Guest Kernel in VT-x non-root mode → VM-Exit to KVM + `virtio` rings → Host Kernel + Hardware).

> **Analogy** 🎬
>
> **Picture it — a stage set vs a building inside a building**
>
> A **container** puts up stage walls (`namespaces`), gives the actor a spending limit (`cgroups`), and hands them a transparent overlay sheet to draw on (`OverlayFS`) — all inside the same theatre. **KVM** uses special hardware locks (`VT-x`) so a whole second theatre operates safely inside the first, with express delivery chutes (`virtio`) for cargo.

> **Interactive animation:** `t26-container-kvm-layers`

#### Key Container & VM Limits to Always Set

1. Set **`memory.max`** (e.g., `512M`) and **`pids.max`** (e.g., `256`) on every container so a memory leak or fork bomb inside `ticketd` cannot crash `lantern-01`.
2. Prefer **rootless containers / user namespaces** so UID 0 inside the container has zero privileges on the host if it ever escapes.

- **Strength — OverlayFS + namespaces give instant, dense isolation; KVM + EPT + `virtio` give hardware-grade isolation at ~2–5% overhead.**
- **Weakness — `docker run --privileged` destroys container isolation.** Mounting host sockets (like `/var/run/docker.sock`) or running privileged containers effectively hands over host root.

Go deeper: [Namespaces and Control Groups](os-course.html#74-namespaces-and-cgroups), [How Containers Are Built](os-course.html#75-how-containers-work), and [Virtualisation: KVM and virtio](os-course.html#76-virtualisation) in the full course.

### Questions

1. Why does a fork bomb inside a container without `pids.max` still freeze the host? | cgroup Limits

```text
A container runs in its own PID namespace so it cannot see host processes.
Yet when a bug inside it spawns processes in an infinite loop, the entire host lantern-01 locks up. Why?
```

#### 1. Namespaces Hide Processes; Only cgroups Limit Them **Set `pids.max`**

A **PID namespace** only isolates *visibility* (numbering); all container processes still share the host kernel's global PID table and scheduler. Without a cgroup **`pids.max`** limit, the fork bomb exhausts host PIDs and CPU, freezing `lantern-01`. Always pair namespaces with cgroup v2 caps (`pids.max`, `memory.max`, `cpu.max`).

---

<a id="27-tracing-profiling-and-debugging"></a>

## 27. Tracing, Profiling and Performance Debugging

### Theory

- **Syscall trace** `strace (dev/debug; high overhead)` <!-- ok -->
- **CPU profiling** `perf (hardware sampling; low overhead)` <!-- great -->
- **Production tracing** `eBPF / bpftrace (safe in-kernel probes)` <!-- great -->
- **Method** `USE (Utilisation, Saturation, Errors) + PSI` <!-- good -->

When `lantern-01` suddenly turns slow during Saturday's premiere rush, guessing wastes hours. Linux gives you both a structured diagnostic method and powerful observability tools.

1. **The USE Method (Brendan Gregg)**: for every hardware/OS resource (CPU, RAM, disk, network), check three numbers:
   1. **Utilisation**: how busy is the resource (`%usr/%sys`, disk `%util`)?
   2. **Saturation**: is work queuing up waiting for it (CPU run-queue length, disk `aqu-sz`, swap activity)?
   3. **Errors**: are hardware or kernel errors occurring (`dmesg`, NIC drops, `oom_kill`)?
2. **PSI (Pressure Stall Information)**: `/proc/pressure/{cpu,memory,io}` reports the exact percentage of time tasks spent *stalled* waiting for CPU, RAM reclaim, or disk I/O — far clearer than raw load average.
3. **Choosing the right tracing tool**:
   1. **`strace`**: intercepts every syscall (`ptrace`) and prints arguments + return codes (`ENOENT`, `EACCES`). Brilliant for answering "which config file is `boxoffice` failing to open?", but **slows syscall-heavy apps 10–100×** — avoid on busy production servers.
   2. **`perf`**: uses hardware CPU performance counters to sample stack traces (e.g., 99 Hz) with ~1–2% overhead — ideal for **flame graphs** showing which functions burn CPU.
   3. **`eBPF` (`bpftrace`, `bcc`)**: loads small, kernel-verified bytecode programs directly onto kernel tracepoints, kprobes, or uprobes with minimal overhead and zero risk of crashing the kernel.
4. **Crashes & hangs**: user-space crashes (`SIGSEGV`, `SIGABRT`) write a **core dump** you can inspect offline in `gdb` (`bt` for backtrace). A kernel bug triggers a **kernel Oops** (kills the offending kernel thread) or a **Kernel Panic** (halts the whole machine to prevent disk corruption).

> **Diagram:** `observability-toolkit` — The Linux performance debugging workflow: Start with USE + PSI (`/proc/pressure/*`) → narrow the bottleneck → pick the right tool (`perf` for CPU flame graphs, `eBPF`/`bpftrace` for live kernel latency, `strace` for dev syscall bugs, `gdb` for core dumps).

> **Analogy** 🎬
>
> **Picture it — a doctor's stethoscope, X-ray, and MRI**
>
> **USE + PSI** is taking temperature and blood pressure first. **`perf`** is a quick X-ray showing which organ is working hardest. **`eBPF`** is a safe live sensor attached inside the engine while the car drives at highway speed. **`strace`** stops the car at every single revolution of the wheel — great in the garage, dangerous on the highway.

> **Interactive animation:** `t27-use-triage`

#### Production-Safe Inspection Commands

```bash
# 1. Trace syscalls on a single failing dev command (file opens + timing):
# strace -e trace=openat,read,write -T ./ticketd

# 2. Sample CPU stacks at 99 Hz for 10 seconds in production:
# perf record -F 99 -g -p $(pgrep -f boxoffice) -- sleep 10 && perf report

# 3. Read Linux Pressure Stall Information (when enabled by kernel):
# cat /proc/pressure/cpu /proc/pressure/memory /proc/pressure/io
```

- **Strength — Zero-instrumentation visibility.** `perf` and `eBPF` diagnose production bottlenecks in unmodified binaries without recompiling or restarting `boxoffice`.
- **Weakness — `strace` in production can cause an outage.** Attaching `strace` to a high-QPS server pauses it twice per syscall (enter + exit), easily turning a slow server into a completely unresponsive one.

Go deeper: [Tracing and Profiling](os-course.html#78-tracing-and-profiling), [A Method for Slow Systems](os-course.html#79-performance-method), and [Crashes and Hangs](os-course.html#80-crashes-and-hangs) in the full course.

### Questions

1. Picking between `strace`, `perf`, and `eBPF` on a live production server | Tool Choice

```text
boxoffice is handling 1,500 req/s in production on lantern-01, and CPU suddenly hits 95%.
Should Asha attach `strace -f` to boxoffice to find out why?
```

#### 1. Never `strace` High-QPS Production — Use `perf` or `eBPF` **Low Overhead**

Attaching `strace` stops every thread twice per syscall and will crush `boxoffice`'s throughput. Use **`perf record -F 99 -g`** (sampling profiler) to build a CPU flame graph at ~1–2% overhead, or an **`eBPF`** tool (`profile` / `funclatency`) if you need kernel-level latency histograms.

---

<a id="28-cheat-sheet"></a>

## 28. Cheat Sheet

### Theory

Revise the entire Operating Systems subject from this single page. Every topic below links back to its full explanation.

#### The Whole Subject at a Glance

**Unit 1 — The Kernel and Execution**

1. [1. Operating Systems in One Picture](#1-os-in-one-picture): The kernel virtualises, shares, and protects hardware behind processes, address spaces, files, and sockets (`lantern-01`, Linux 6.18).
2. [2. CPU Modes, System Calls and Interrupts](#2-modes-syscalls-interrupts): Ring 3 (user) crosses to Ring 0 (kernel) via `syscall`, hardware interrupts (timer/devices), or CPU exceptions (faults).

**Unit 2 — Processes, Threads and Scheduling**

3. [3. Processes: fork, exec, wait and exit](#3-processes-and-lifecycle): Isolated address space + PCB; `fork()` clones via COW, `execve()` loads a new binary, `waitpid()` reaps zombies (`Z`).
4. [4. Threads and Shared Memory](#4-threads-and-concurrency): Share heap, globals, code, and FDs; each thread owns a private stack, registers, and TID.
5. [5. CPU Scheduling](#5-cpu-scheduling): Balances response time and throughput; FIFO causes convoys, Round Robin slices time, Linux EEVDF schedules eligible tasks by earliest virtual deadline.
6. [6. Race Conditions, Locks, Semaphores and Condition Variables](#6-locks-and-synchronisation): Mutexes give 1-owner exclusion, semaphores count *N* permits, condvars sleep cleanly (always inside a `while` loop).
7. [7. Deadlock](#7-deadlock): Requires all 4 Coffman conditions; prevent circular wait with a strict global lock order.

**Unit 3 — Memory**

8. [8. Virtual Memory, Paging and the TLB](#8-virtual-memory-and-paging): MMU maps 4 KiB virtual pages to physical frames via page tables cached in the TLB; demand paging allocates RAM lazily on minor faults.
9. [9. Memory in Practice: Page Cache, Swap and the OOM Killer](#9-page-cache-swap-oom): Unused RAM caches disk files (`available` = real headroom); exhaustion triggers swap then OOM killer (`SIGKILL` / exit 137).

**Unit 4 — Files, IPC and Inspecting Linux**

10. [10. Files, Inodes, File Descriptors and Permissions](#10-files-inodes-descriptors): Directory maps name → inode; FD → open file description (offset) → inode; blocks free only when links == 0 and open FDs == 0.
11. [11. Disks, Page Cache, fsync and Journaling](#11-safe-writes-and-journaling): `write()` hits RAM; crash-safe updates use write temp → `fsync(tmp)` → `rename()` → `fsync(dir)`; ext4 `data=ordered` journals metadata.
12. [12. Pipes, Redirection and Signals](#12-pipes-and-signals): Pipes give 1-way 64 KiB kernel streams with backpressure; `SIGTERM` (15) asks nicely, `SIGKILL` (9) kills immediately.
13. [13. Inspecting a Running System](#13-inspecting-a-running-system): `/proc` exposes live kernel state (`R`/`S`/`D`/`Z`); triage with `ps`, `free -h`, `df -h`, `ss -tulpn`, `lsof +L1`.
14. [14. Containers vs Virtual Machines](#14-containers-and-vms-basics): Containers share the host kernel (fast, dense); VMs run separate guest kernels via a hypervisor (strongest isolation).

**Unit 5 — Kernel, Concurrency and Scheduling Internals**

15. [15. Kernel Architectures, Boot and ELF Loading](#15-kernel-architecture-and-elf): Monolithic Linux boots UEFI → bootloader → kernel + `initramfs` → PID 1, then maps ELF segments + dynamic linker `ld-linux`.
16. [16. Lock Internals: Atomics, Futexes, RCU and Memory Ordering](#16-lock-internals-and-memory-ordering): Futexes take 0 syscalls when uncontended (atomic CAS) and sleep in kernel when contended; RCU scales reads; pad to 64 bytes against false sharing.
17. [17. Threading Models, Event Loops and Concurrency Bugs](#17-threading-models-and-async): 1:1 kernel threads vs M:N green threads vs event loop + thread pool; offload CPU work from event loops; use TSan for races.
18. [18. Linux Scheduling Inside: EEVDF, Multiprocessor and CPU Cgroups](#18-linux-scheduler-internals): EEVDF checks `lag >= 0` and virtual deadlines; per-core queues preserve cache affinity; tight `cpu.max` quotas throttle multi-threaded bursts.

**Unit 6 — Memory and Storage Internals**

19. [19. Multi-Level Page Tables, Huge Pages, COW and mmap](#19-page-tables-cow-and-mmap): 4-level sparse x86-64 page tables save RAM; 2 MiB huge pages give 512× TLB reach; COW defers copying on `fork()`; `mmap` maps files/RAM directly.
20. [20. Page Replacement, Reclaim and Memory Allocators](#20-page-replacement-and-allocators): Clock / MGLRU protects hot sets from sequential scans; kernel uses Buddy (pages) + SLUB (objects); user `malloc` caches freed arenas.
21. [21. VFS, File-System Internals and Crash Consistency](#21-filesystems-vfs-and-crash-consistency): VFS unifies file systems with dentry/inode caches; extents compact block lists; journaling (`ext4`/`XFS`) vs COW + checksums (`ZFS`/`Btrfs`).
22. [22. I/O Models: Blocking, epoll, io_uring and Zero-Copy](#22-io-models-epoll-and-iouring): `epoll` gives O(1) socket readiness; `io_uring` batches async file/socket I/O via shared SQ/CQ rings; `sendfile` skips user-space copies.
23. [23. SSDs, the Block Layer and RAID](#23-block-layer-ssds-and-raid): NVMe + `blk-mq` gives lockless per-core I/O queues; FTL + `TRIM` manages flash erase blocks; RAID 10 for random writes (never a substitute for backups).

**Unit 7 — IPC, Security, Isolation, Tracing**

24. [24. IPC and the Kernel Network Path](#24-ipc-and-sockets): Pipes (parent-child), UNIX domain sockets (local 2-way), shared memory (max bandwidth), TCP sockets (NIC → NAPI → `sk_buff` → `epoll`).
25. [25. OS Security: Capabilities, seccomp, MAC and Memory Defences](#25-os-security-and-sandboxing): Drop root, grant minimal capabilities, filter syscalls with `seccomp-bpf`, enforce MAC (AppArmor/SELinux), keep ASLR + NX + canaries on.
26. [26. How Containers and KVM Virtualisation Work](#26-namespaces-cgroups-and-kvm): Containers combine namespaces + OverlayFS + cgroup v2; KVM uses hardware VT-x/AMD-V + EPT + `virtio` rings.
27. [27. Tracing, Profiling and Performance Debugging](#27-tracing-profiling-and-debugging): Follow USE + PSI first; profile production CPU with `perf` or `eBPF`; reserve `strace` for dev; debug crashes with `gdb` core dumps.

#### Syntax, Commands and Templates

1. **System & memory triage**:
   ```bash
   uname -srm && getconf PAGESIZE        # kernel version, arch, page size
   free -h                               # check "available", not "free"
   ps -eo pid,ppid,stat,pcpu,pmem,cmd    # inspect process states (R/S/D/Z)
   ss -tulpn                             # listening sockets and owning PIDs
   lsof +L1                              # deleted files still held open
   ```
2. **Storage & performance triage**:
   ```bash
   df -h && df -i                        # disk space and inode usage
   iostat -xz 1                          # disk await latency, queue depth, %util
   perf record -F 99 -g -p <pid> -- sleep 10 && perf report
   ```
3. **Crash-safe file update pattern**:
   ```text
   open("file.tmp", O_WRONLY|O_CREAT|O_TRUNC) -> write() -> fsync(tmp_fd) -> close() -> rename("file.tmp", "file") -> fsync(dir_fd)
   ```
4. **Condition variable wait pattern**:
   ```text
   lock(&mu); while (!condition) cond_wait(&cv, &mu); /* work */ unlock(&mu);
   ```

#### Numbers, Defaults and Limits

1. **x86-64 standard page size**: `4 KiB` (`4096` bytes, 12-bit offset); **Huge page**: `2 MiB` (512× regular page) or `1 GiB`.
2. **CPU cache line size (x86-64)**: `64 bytes` (align hot per-thread counters to avoid false sharing).
3. **Default Linux pipe buffer**: `64 KiB` (`16 × 4 KiB` pages).
4. **Default Linux thread stack**: `8 MiB` virtual (demand-paged in 4 KiB chunks).
5. **Linux nice range**: `-20` (highest fair priority) to `+19` (lowest); default `0`.
6. **Exit code for signal kill**: `128 + signal` (`SIGKILL` = 9 → **exit code 137**; `SIGTERM` = 15 → **exit code 143**).
7. **Rough latency ladder**: L1 cache ~1 ns · TLB hit ~1 ns · RAM ~100 ns · Syscall ~100–300 ns · Context switch ~1–5 µs · NVMe SSD ~20–100 µs · Spinning HDD ~5–10 ms.

#### When You See X, Use Y

1. **One counter shared across threads** → `atomic` (`CAS` / `fetch_add`).
2. **Multiple steps updating shared state** → `mutex` (short critical section).
3. **Cap concurrent workers to N** → counting `semaphore` initialised to *N*.
4. **Wait for state change without spinning** → `condition variable` inside a `while` loop.
5. **Two or more locks needed together** → strict global lock order (`seat_lock` before `payment_lock`).
6. **10,000+ concurrent sockets** → non-blocking `epoll` (or `io_uring`) + event loop.
7. **Heavy CPU task inside an event loop** → offload to worker thread pool or separate process.
8. **Fast 2-way IPC on the same machine** → UNIX domain socket (`AF_UNIX`); for multi-MB frames → POSIX shared memory.
9. **Bind port 80/443 without root** → `CAP_NET_BIND_SERVICE` capability.
10. **Run untrusted third-party code** → VM or microVM (KVM / Firecracker), not a plain container.
11. **High CPU in production** → `perf` or `eBPF` (never `strace`).

#### Easily Confused Terms

1. **Program vs Process vs Thread**: binary file on disk vs running instance with own address space vs execution stream sharing a process's address space.
2. **Mode switch vs Context switch**: Ring 3 → Ring 0 → Ring 3 in the *same* thread vs switching the CPU to a *different* thread.
3. **Interrupt vs Exception**: asynchronous signal from external hardware/timer vs synchronous fault caused by the running instruction.
4. **Mutex vs Semaphore**: single-owner exclusive lock vs ownerless counter of *N* permits.
5. **Deadlock vs Livelock vs Starvation**: cyclic permanent wait vs active fruitless retrying vs never getting a turn.
6. **Free vs Available RAM**: completely untouched RAM vs RAM immediately usable (including reclaimable page cache).
7. **Minor vs Major page fault**: resolved in RAM (no disk I/O) vs requires reading from disk/swap.
8. **Hard link vs Symbolic link**: second directory entry pointing to the same inode vs tiny file storing a path string.
9. **Zombie (`Z`) vs Orphan**: exited child waiting for parent's `waitpid()` vs running child whose parent died (adopted by PID 1).
10. **Namespace vs cgroup**: isolates what a process can *see* vs caps how much hardware it can *use*.
11. **RAID vs Backup**: survives a dead disk vs survives accidental deletion, corruption, or ransomware.

#### Common Mistakes and Fixes

1. **Symptom: `kill -9` does not kill a process.** Cause: process is in `Z` (already dead zombie) or `D` (stuck in uninterruptible disk I/O). Fix: check `ps -o stat,wchan`; reap via parent (`Z`) or fix storage/NFS hang (`D`).
2. **Symptom: `df -h` says disk is 100% full, `du` shows free space.** Cause: deleted file still held open by a process FD. Fix: run `lsof +L1` and restart or signal the holding process to reopen logs.
3. **Symptom: Container dies with exit code 137.** Cause: OOM killer (`SIGKILL`) hit `memory.max`. Fix: inspect `dmesg` / `memory.events`, fix leak or raise `memory.max`.
4. **Symptom: `free -h` shows low `free` RAM.** Cause: healthy Linux page cache using spare RAM. Fix: monitor `available` RAM and PSI instead.
5. **Symptom: Pipe reader hangs forever instead of getting `EOF`.** Cause: child process forgot to close its inherited copy of the pipe write FD. Fix: close unused pipe ends immediately after `fork()`.
6. **Symptom: Container has high p99 latency at 40% average CPU.** Cause: multi-threaded burst exhausting cgroup `cpu.max` quota early in the period. Fix: check `cpu.stat` (`nr_throttled`), raise quota or lower thread count.
7. **Symptom: File becomes 0 bytes after power loss.** Cause: truncated in-place without `fsync`. Fix: write temp file → `fsync(tmp)` → `rename` → `fsync(dir)`.

#### Also Good to Know

Minor and specialised OS areas that did not need their own crash-course topic, and when they matter:

1. **`vfork`, `posix_spawn`, and `pidfd`**: faster/safer process creation and race-free PID file descriptors on modern Linux.
2. **Sessions, controlling terminals, and job control**: how shells group foreground/background jobs and deliver `SIGHUP` on terminal disconnect.
3. **`sched_ext` (Linux 6.12+)**: lets you plug custom eBPF-written CPU schedulers into Linux without rebuilding the kernel.
4. **`zswap` and `zram`**: compress anonymous pages in RAM before (or instead of) writing them to slow disk swap.
5. **Segmentation & free-space splitting/coalescing**: historical x86 memory segments (superseded by flat 64-bit paging) and classic heap free-list algorithms (first-fit, best-fit).
6. **Banker's algorithm**: textbook deadlock-avoidance algorithm requiring processes to declare max resource claims up front — rarely used in general OSes because future claims are unknown.
7. **File locking (`flock`, `fcntl`), `inotify`, and disk quotas**: advisory multi-process file locks, directory change watchers, and per-user disk caps.
8. **Network file systems (`NFSv4`, `SMB`) and RPC**: mounting remote storage over the network (watch out for `D`-state hangs on hard NFS mounts).
9. **`Landlock`**: unprivileged Linux Security Module letting an app sandbox its own filesystem paths without root.
10. **Clocks, timers, and `vDSO`**: use `CLOCK_MONOTONIC` (never `CLOCK_REALTIME`) for elapsed durations; Linux maps `clock_gettime()` via `vDSO` in user space to skip syscall overhead.
11. **Other OS families**: Windows (NT hybrid kernel, object handles), macOS (XNU = Mach + BSD), FreeBSD (jails, ZFS), Android (Linux kernel + Binder IPC), and RTOS (FreeRTOS/Zephyr with hard real-time deadlines).
12. **Left out of this crash course**: deprecated `cgroup v1` multi-hierarchy internals (superseded by `cgroup v2`), legacy spinning-disk elevator seek math (superseded by NVMe/`blk-mq`), and vendor-specific proprietary drivers.

#### Where to Go Next

1. [Operating Systems Course](os-course.html): the full 86-topic deep-dive course on this site (with 302 worked questions, 300 animations, and the complete Lantern Cinema case study).
2. [Operating Systems Courses](os-courses.html): the catalog page for this subject.
3. [Networking Course](../networking/networking-course.html): what happens to packets after they leave the kernel socket.
4. [DevOps Course](../devops/devops-course.html): shipping and operating Linux services and containers in production.
5. [Database Systems Course](../databases/databases-course.html): WAL, buffer pools, locking, and crash recovery in databases.
6. [Linux Kernel Documentation](https://docs.kernel.org/): authoritative reference for EEVDF, cgroup v2, ext4, and memory reclaim.
7. [Linux man-pages (man7.org)](https://man7.org/linux/man-pages/): exact syscall contracts (`fork`, `mmap`, `futex`, `epoll`, `io_uring`).
8. [POSIX.1-2024](https://pubs.opengroup.org/onlinepubs/9799919799/): portable UNIX API specification.
9. [Operating Systems: Three Easy Pieces (OSTEP)](https://pages.cs.wisc.edu/~remzi/OSTEP/): the gold-standard free textbook on virtualisation, concurrency, and persistence.
10. [The Linux Kernel Archives (kernel.org)](https://www.kernel.org/): current mainline, stable, and longterm kernel releases.
