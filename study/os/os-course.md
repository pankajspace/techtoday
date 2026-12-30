<!--
Source: os-course.html
Title: Operating Systems Course | TechToday
Description: A complete Operating Systems course from Basic mental models to Advanced kernel internals — processes, threads, scheduling, virtual memory, concurrency, IPC, file systems, I/O, security, containers and Linux performance debugging with interactive animations and runnable code.
Theme-color: #0b0d10
Stylesheets: os-study.css, ../../site-header.css
Scripts: os-diagrams.js, os-viz.js, os-study.js
-->

Navigation: [TechToday](../../index.html) · [← OS Courses](os-courses.html)

<a id="os-course"></a>

# Operating Systems

Updated on 29 Dec 2026

An operating system is the program that lies to every other program — and the lies are so consistent that we call them abstractions. Start with **Basic** (14 topics) for the everyday mental models, animations and Linux commands you meet every week, then continue to **Advanced** (36 topics) for kernel internals, edge cases, performance and production debugging. Press **Play** on any animation to watch the idea move.

> **Key idea**
>
> The whole subject answers one question: **how do you let many untrusting programs share one machine, without any of them noticing, breaking each other, or bringing the machine down?** Every mechanism below — processes, virtual memory, scheduling, file systems — is one answer, and every one costs something. There is no free abstraction; there is only a bill you are willing to pay.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

1. [What an Operating System Actually Does](#1-what-an-os-does)
2. [Processes](#2-processes)
3. [Threads](#3-threads)
4. [CPU Scheduling](#4-cpu-scheduling)
5. [The Address Space](#5-address-space)
6. [Virtual Memory & Paging](#6-virtual-memory-and-paging)
7. [The Memory Hierarchy](#7-memory-hierarchy)
8. [Synchronisation](#8-synchronisation)
9. [Deadlock](#9-deadlock)
10. [Talking Between Processes](#10-ipc-basics)
11. [Files & File Systems](#11-files-and-file-systems)
12. [I/O & Interrupts](#12-io-and-interrupts)
13. [Virtual Machines & Containers](#13-vms-and-containers)
14. [Basic Recap](#14-basic-recap)

**Advanced**

15. [Kernel Mode, User Mode and the Trap](#15-kernel-mode-and-traps)
16. [System Calls Under the Hood](#16-system-calls-internals)
17. [Kernel Architectures](#17-kernel-architectures)
18. [The Boot Sequence](#18-boot-sequence)
19. [Process Internals: fork, exec, wait & Zombies](#19-process-internals-fork-exec)
20. [Context Switching](#20-context-switching)
21. [Thread Models & Implementation](#21-thread-models)
22. [Scheduling Metrics & Classic Algorithms](#22-scheduling-metrics-and-algorithms)
23. [MLFQ and the Linux Scheduler (CFS / EEVDF)](#23-mlfq-and-linux-cfs-eevdf)
24. [Multiprocessor & NUMA Scheduling](#24-multiprocessor-scheduling)
25. [Locks Under the Hood](#25-locks-internals)
26. [Semaphores & Condition Variables](#26-semaphores-and-condvars)
27. [Classic Synchronisation Problems](#27-classic-synchronisation-problems)
28. [Deadlock Prevention, Avoidance & Detection](#28-deadlock-handling)
29. [Segmentation & Fragmentation](#29-segmentation-and-fragmentation)
30. [Multi-Level Page Tables & the TLB](#30-page-tables-and-tlb)
31. [Demand Paging, Swap & mmap](#31-demand-paging-and-mmap)
32. [Page Replacement Algorithms](#32-page-replacement)
33. [Thrashing, Working Set & OOM Killer](#33-thrashing-and-working-set)
34. [Memory Allocators](#34-memory-allocators)
35. [CPU Caches, MESI & False Sharing](#35-cpu-caches-and-coherence)
36. [Inter-Process Communication in Depth](#36-ipc-internals)
37. [Signals](#37-signals)
38. [VFS, File Descriptors & Open File Table](#38-vfs-and-descriptors)
39. [File System Implementation](#39-file-system-implementation)
40. [Crash Consistency & Journalling](#40-crash-consistency-and-journalling)
41. [The I/O Subsystem & Async I/O](#41-io-subsystem)
42. [Disks, SSDs & I/O Scheduling](#42-disks-ssds-and-io-scheduling)
43. [Protection & Security](#43-protection-and-security)
44. [Virtualisation & Containers Under the Hood](#44-virtualisation-and-containers-internals)
45. [Performance Debugging on Linux](#45-linux-performance-debugging)
46. [Case Study: The Log Collector That Keeps Every Line](#46-case-study)
47. [How to Approach Different Kinds of Operating System Problems](#47-how-to-approach)
48. [Mental Models & Visualisation Guide](#48-mental-models)
49. [Tips, Heuristics & Common Pitfalls](#49-tips-and-pitfalls)
50. [Cheat Sheet, Templates & Where to Go Next](#50-cheat-sheet)
---

<a id="basic"></a>

## Basic

The fourteen ideas every software engineer meets at work: processes, threads, scheduling, virtual memory, locks, deadlock, IPC, file systems, interrupts, and containers — each with a mental model, an animation, and runnable code. Stop here and you can already debug most production OS issues.

<a id="unit-1"></a>

## Unit 1 — Core Foundations & Processes

The privilege boundary that makes an operating system possible, and how the OS turns a few CPUs into many running programs.

<a id="1-what-an-os-does"></a>

## 1. What an Operating System Actually Does

### Theory

- **Syscall round trip** `~0.1–1 µs` <!-- ok -->
- **Ordinary function call** `~1 ns` <!-- great -->
- **Context switch** `~1–5 µs` <!-- ok -->
- **Page fault from SSD** `~100 µs` <!-- bad -->

Before anything else you need one idea: **the CPU has two modes, and the boundary between them is the entire operating system**. In *user mode* your program can do arithmetic, call functions and touch its own memory. It cannot talk to a disk, map memory, or look at another process. In *kernel mode* everything is permitted. Your program crosses that boundary thousands of times a second, and every crossing is called a **system call**.

> **Analogy** 🏦
>
> **Picture it — the bank counter**
>
> You cannot walk into the vault. You fill in a slip, slide it under the glass, and a teller who *is* allowed in does the work and slides the result back. You never touch the money directly, you cannot see anyone else's account, and the teller checks every slip before acting on it. Your program is the customer; the kernel is the teller; the syscall is the slip.

Two facts follow immediately. First, the kernel is not "always running" — it is a library of handlers that runs *on your thread's time* when you call it, or on an interrupt when hardware demands it. Second, a program cannot choose where it lands inside the kernel: the `syscall` instruction jumps to an address the kernel registered at boot. That single restriction is the whole security model.

> **Diagram:** `syscall-crossing-layers` — A write reaches the screen only through the kernel. Your program calls `os.write(1, data)` in user mode → the `syscall` trap (the only door) → `sys_write` checks fd 1 in kernel mode → terminal driver → screen shows `hello from syscall` → the call returns `19` to your code.

> **Interactive animation:** `syscall` — rendered by the page script in the HTML version.

Look at the latency strip at the top and most performance advice you have ever read becomes obvious. Even a trivial syscall costs as much as a hundred function calls, and one that does real work costs thousands. That is why buffered I/O exists, why `io_uring` exists, why logging line-by-line to a file is slow, and why a chatty microservice is slower than a monolith doing the same work.

```python
import os

# Each of these crosses into the kernel via a real system call
pid = os.getpid()
ppid = os.getppid()
print(type(pid).__name__, ppid > 0)   # int True

# Writing directly via fd 1 uses the write() syscall
written = os.write(1, b"hello from syscall\n")
# hello from syscall
print("bytes written:", written)      # bytes written: 19
```

#### When to Use It & How to Approach Problems with It

1. **Code that writes in tiny pieces?** Count the system calls first. Batching the data into one `write()` crosses into the kernel far less often.
2. **Need a disk, more memory or another process?** Your program cannot do it in user mode. Look for the system call that asks the kernel to.
3. **Is the kernel a program that is always running?** No. Treat it as handlers that run when you call them or when hardware interrupts.
4. **Before you blame slow code:** compare a function call (about 1 ns) with a syscall (0.1 to 1 µs). See [topic 16](#16-system-calls-internals) for the details.

<a id="what-the-kernel-gives-you"></a>

#### The four abstractions

Everything in this course is one of four illusions, each hiding one scarce physical resource:

1. **The process** — Hides the fact that there are only a handful of CPUs. Your program believes it has one all to itself.
2. **The address space** — Hides physical memory. Your program believes it owns a private, contiguous range of addresses starting near zero.
3. **The file** — Hides the disk — and the network, the terminal, the mouse. Everything becomes a stream of bytes you can `read` and `write`.
4. **The thread** — Hides waiting. Blocking on I/O stops one thread, not the machine.

> **Diagram:** `four-illusions` — Four illusions, each hiding one scarce resource. A handful of CPUs → process → "a CPU all to myself"; scattered physical RAM → address space → "private memory from near 0"; disk, network, terminal → file → "one stream of bytes"; waiting on slow I/O → thread → "only one thread stops".

- **Strength — total isolation and portability** — Every program gets a clean virtual machine; a buggy process cannot scribble over another's memory or talk directly to the SSD.
- **Weakness — boundary overhead** — Crossing from user mode to kernel mode stalls the pipeline and costs hundreds of nanoseconds; doing it per byte destroys throughput.

> **Tip**
>
> When you get stuck on an OS question, ask *which illusion is leaking?* A slow program is usually the CPU illusion leaking (you are queued behind others) or the memory illusion leaking (you are faulting to disk). A wrong answer under load is usually the thread illusion leaking (two threads met on one variable).

> **Warning**
>
> **PID 1 is special.** The kernel starts exactly one user process at boot and everything else descends from it by `fork()`. If PID 1 exits, the kernel panics. This is why a container whose main process crashes takes the container with it — inside the container, your process *is* PID 1.

### Questions

1. Why is writing 1 byte 1,000 times much slower than one big `write()`?

Why is `write()` of 1 byte in a loop 1,000 times dramatically slower than one `write()` of 1,000 bytes?

#### 1. Buffered Versus Unbuffered Writes **1 syscall, not 1,000**

Every `write()` syscall traps from user mode (ring 3) into kernel mode (ring 0), validates the file descriptor and buffer pointer, copies bytes into the page cache, and returns. Doing that 1,000 times pays the privilege-crossing tax (~0.1–1 µs) 1,000 times instead of once. Standard libraries (`stdio` in C, `BufferedWriter` in Python) batch small writes in user-space RAM and flush them in one syscall.

```python
import io, os, time

path = "/tmp/os_buf_demo.bin"
fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o644)
for _ in range(1000):
    os.write(fd, b"x")                # 1000 syscalls
os.close(fd)

with open(path, "wb", buffering=4096) as f:
    for _ in range(1000):
        f.write(b"x")                 # 1 syscall on flush/close

print("final size:", os.path.getsize(path))   # final size: 1000
os.unlink(path)
```

```javascript
const fs = require("node:fs");
const path = "/tmp/os_buf_demo.bin";

let fd = fs.openSync(path, "w");
for (let i = 0; i < 1000; i++) fs.writeSync(fd, "x");   // 1000 syscalls
fs.closeSync(fd);

fd = fs.openSync(path, "w");
const chunks = [];
for (let i = 0; i < 1000; i++) chunks.push("x");        // stays in user space
fs.writeSync(fd, chunks.join(""));                      // 1 syscall
fs.closeSync(fd);

console.log("final size:", fs.statSync(path).size);     // final size: 1000
fs.unlinkSync(path);
```

```bash
# Count syscalls made by a command on Linux:
strace -c echo hello
# % time     seconds  usecs/call     calls    errors syscall
#  42.10    0.000080          16         5           mmap
#  ...
```

> **Interactive animation:** `q-1-write-syscalls`

2. Is the operating system the same thing as the kernel?

#### 1. Kernel Plus Everything Shipped **Not the same**

No. The **kernel** is the part that runs in privileged mode: scheduler, memory manager, file systems, drivers. The **operating system** is the kernel plus everything shipped around it: the C library, shell, init system and utilities. That is why Ubuntu and Alpine are different operating systems with the same Linux kernel, and why a container can hold "Ubuntu" while running on a Fedora host — it brings the files and borrows the kernel.

<a id="2-processes"></a>

## 2. Processes

### Theory

- **Create (fork)** `~50–500 µs` <!-- ok -->
- **Isolation** `total` <!-- great -->
- **Communication** `needs the kernel` <!-- ok -->

A **program** is a file on disk: dead bytes. A **process** is that program in motion — code plus its memory, its open files, its registers, its place in the queue. The same program run twice is two processes that share nothing.

> **Analogy** 🍰
>
> **Picture it — a recipe and a kitchen**
>
> The recipe is the program. Baking it is the process: you have your own bowl, your own oven shelf, your own half-mixed batter, and your own place in the sequence of steps. Two people baking the same recipe are two processes. Neither can knock over the other's bowl, and each must be told where they are up to if they leave the kitchen and come back.

The kernel tracks all of that in one structure, the **process control block** (on Linux, `task_struct`): PID, state, registers, page-table pointer, file descriptor table, parent, credentials, accounting. When people say "the kernel switched processes", they mean it saved one of these and loaded another.

> **Diagram:** `program-vs-process` — One program on disk, two processes that share nothing. `/usr/bin/python3` (dead bytes) is run twice → process pid 4021 (running, pc `0x4011f0`, page table `0x1a000`, fd 1 → terminal) and process pid 4092 (waiting, pc `0x7f2a08`, page table `0x2c000`, fd 1 → `out.txt`), each with its own PCB.

#### When to Use It & How to Approach Problems with It

1. **Need to run another program from yours?** Use `fork`, then `exec` in the child, then `wait` in the parent.
2. **A process looks slow?** First find its state. Sitting in ready points at the CPU queue; sitting in waiting points at what it blocks on.
3. **Output or a file behaves oddly after `exec`?** Open descriptors carry across it while memory is replaced. Check which ones the child inherited.
4. **Parts must not crash each other?** Choose separate processes, and accept that they talk only through the kernel, as in [topic 10](#10-ipc-basics).

<a id="the-five-states"></a>

#### The five states

At any instant a process is in exactly one state, and almost all of your intuition about performance comes from knowing which one.

> **Interactive animation:** `process-states` — rendered by the page script in the HTML version.

> **Key idea**
>
> Only two arrows in that diagram are the scheduler's *choice*: dispatch (ready → running) and preempt (running → ready). Every other transition is forced — by the program calling something blocking, or by hardware finishing something. When you tune a system you are almost always tuning how long processes sit in **ready**, or why they are sitting in **waiting**.

<a id="how-processes-are-born"></a>

#### How processes are born

Unix does something that looks bizarre until you see the reason: creating a process and running a program are *two separate calls*. `fork()` duplicates the caller. `exec()` throws the current program away and loads a new one in its place. Every shell command you have ever typed is `fork`, then `exec`, then `wait`.

> **Diagram:** `fork-exec-wait-lanes` — The shell runs `ls` with fork, exec, then wait. Shell pid 4021 calls `fork()` → child pid 4092 (a copy of the shell) → shell blocks in `waitpid(4092)` while the child redirects with `dup2(fd, 1)` → `exec("ls")` (same pid, new program) → `exit(0)` → exit status 0 goes back → the shell prints the next prompt.

> **Interactive animation:** `fork-exec` — rendered by the page script in the HTML version.

The gap between the two calls is the payoff. In that window the child is still the parent's code, so it can rearrange the world its new program will wake up in — redirect `stdout`, close descriptors, drop privileges, enter a namespace — and the new program needs to know nothing about it. That is how shell redirection, pipes and containers are all built out of the same two calls.

- **Strength — fault isolation** — A segfault or memory leak in one process cannot corrupt another process's address space.
- **Weakness — heavier creation and IPC** — Spawning a process allocates a new page table and PCB; sharing data requires pipes, sockets, or shared memory.

> **Warning**
>
> **Two classic bugs live in `fork`.** First, `printf` before `fork` without flushing duplicates the buffered text — the buffer is process memory and gets copied. Second, forgetting `wait` leaves a **zombie**: the process is dead but its exit status keeps a slot in the process table. A long-running parent that never reaps eventually exhausts the PID space.

> **Interview**
>
> **"Isn't copying the whole address space on `fork` ruinously expensive?"** It would be, so it does not happen. `fork` copies the page *table* and marks every page read-only in both processes; the first write to a page traps and copies just that page. A `fork` of a 4 GB Redis copies about 8 MB of page tables, not 4 GB of data — milliseconds rather than seconds. You will meet Copy-on-Write in [topic 6](#6-virtual-memory-and-paging).

### Questions

1. Why does `fork()` return twice in a `fork`, `exec`, `wait` program?

What does a `fork()` + `exec()` + `wait()` program print, and why does `fork()` return twice?

#### 1. Fork, Exec and Wait **Once in each process**

`fork()` duplicates the calling process's execution context, so it returns once in the parent (with the child's positive PID) and once in the child (with `0`). Both halves resume from the exact next line. The child calls `execvp` to replace its image with the target program; the parent calls `waitpid` to block until the child exits and reap its status.

```python
import os, sys

sys.stdout.flush()            # flush BEFORE fork so buffered text is not duplicated
pid = os.fork()               # returns TWICE - once per process

if pid == 0:
    os.execvp("echo", ["echo", "hello from child"])
    sys.exit(1)               # only reached if exec failed
else:
    _, status = os.waitpid(pid, 0)
    # hello from child
    print("child exited with", os.WEXITSTATUS(status))   # child exited with 0
```

```javascript
const { spawn } = require("node:child_process");

// spawn() does fork + exec for you, and libuv calls waitpid() when SIGCHLD
// arrives - so Node never leaves a zombie behind.
const child = spawn("echo", ["hello from child"], { stdio: "inherit" });

child.on("exit", (code) => console.log("child exited with", code));
// hello from child
// child exited with 0
```

```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>

int main(void) {
    fflush(stdout);              /* or the buffer gets duplicated */
    pid_t pid = fork();

    if (pid < 0) {
        perror("fork");
        return 1;
    }
    if (pid == 0) {              /* child */
        execlp("echo", "echo", "hello from child", NULL);
        perror("exec");          /* exec only returns on failure */
        _exit(1);
    }
    int status;
    waitpid(pid, &status, 0);    /* reap it, or it stays a zombie */
    /* hello from child */
    printf("child exited with %d\n", WEXITSTATUS(status));  /* child exited with 0 */
    return 0;
}
```

> **Interactive animation:** `q-2-fork-exec-wait`

2. What survives `exec`, and why does that matter?

#### 1. Descriptors Carry Across Exec **PID stays, memory goes**

The PID, the parent, the working directory, the user IDs and every open file descriptor not marked close-on-exec. The memory does not. This is what makes `ls > out.txt` work: the shell's child opens the file and moves it to descriptor 1 *before* calling `exec`, and `ls` simply writes to descriptor 1 without knowing it is a file. It also has a security side: a descriptor you forgot to mark close-on-exec leaks into every program you start.

<a id="3-threads"></a>

## 3. Threads

### Theory

- **Create** `~10–30 µs` <!-- good -->
- **Stack cost** `8 MB virtual, ~8 KB real` <!-- good -->
- **Isolation** `none` <!-- bad -->

A process bundles two unrelated things: a container of resources, and a thing that executes. Threads split them. Several threads share one address space, one file table, one set of permissions — but each has its own stack, registers and program counter.

> **Analogy** 👩‍🍳
>
> **Picture it — three cooks, one kitchen**
>
> Same worktop, same fridge, same pans. Each cook has their own hands and their own place in their own recipe. They finish faster than one cook could — right up until two of them reach for the same knife, or one salts a pot the other already salted. Everything good and everything terrifying about threads is in that sentence.

> **Diagram:** `processes-vs-threads` — Threads share the heap, but each keeps its own stack. Two processes (pid 4021, pid 4092): each has its own code, heap and stack, and sharing data means a copy through the kernel. One process with two threads: code and heap are shared, the T1 and T2 stacks are private, and sharing data means passing a pointer.

> **Interactive animation:** `threads` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **CPU-bound work on several cores, or many waits on I/O?** That is where threads help. They do not speed up a single chain of dependent steps.
2. **Slow because the algorithm is O(n²)?** Fix the algorithm first. Threads only change constant factors.
3. **Two threads update one counter?** Lock the whole read, add and store, as [topic 8](#8-synchronisation) shows.
4. **Must one failure not take down the rest?** Use processes. A wild pointer in one thread corrupts the others and kills the whole process.

- **Strength — cheap and instant sharing** — Passing a megabyte between threads costs a pointer. Between processes it costs a copy through the kernel.
- **Weakness — no protection** — One wild pointer in one thread corrupts the others and kills the whole process. Processes fail alone; threads fail together.

> **Warning**
>
> **Threads are not a way to make slow code fast.** They help when the work is genuinely parallel (multiple cores, CPU-bound) or genuinely blocking (waiting on I/O). They do not help a single-core, single-dependency chain, and they never help an algorithm that is `O(n²)` when it could be `O(n log n)`. Fix the algorithm first; concurrency multiplies constant factors, not complexity classes.

> **Diagram:** `threads-help-when-work-overlaps` — Four 1-second tasks: threads cut the wait only when work can overlap. 1 thread: task 1 → task 2 → task 3 → task 4 = 4 s. 4 threads on 4 cores, CPU-bound: all four run at the same time = 1 s. 4 threads on 1 core, each task waiting on I/O: the four waits overlap = about 1 s. 4 threads in a chain where each needs the last result: nothing overlaps = still 4 s. Threads shrink the constant factor, not the complexity class.

### Questions

1. Make two threads count to exactly 200,000

Two threads each increment a shared counter 100,000 times. What is the final value, and how do you guarantee 200,000?

#### 1. Lock the Critical Section **Three steps made indivisible**

Without a lock, anything up to 200,000 — and usually less. `counter += 1` is not one instruction — it is load, add, store, and a thread can be preempted between any two of them. Both threads read the same old value, both add one, both write the same new value, and one increment vanishes. Wrapping the critical section in a mutex makes the three steps indivisible. **Do not trust a passing test here:** CPython 3.10+ happens to switch threads only at loop ends and function calls, so this exact loop often prints 200,000 without a lock. Add a function call to it, use a free-threaded build, or write it in C or JavaScript, and the updates vanish.

```python
import threading

counter = 0
lock = threading.Lock()

def bump_safe():
    global counter
    for _ in range(100_000):
        with lock:                # load, add, store become indivisible
            counter += 1

threads = [threading.Thread(target=bump_safe) for _ in range(2)]
for t in threads: t.start()
for t in threads: t.join()
print(counter)                    # 200000
```

```javascript
const { Worker, isMainThread, workerData } = require("node:worker_threads");
const LOOPS = 2_000_000;             // enough for both threads to overlap

if (isMainThread) {
    // One SharedArrayBuffer = one page of memory both threads really share.
    const shared = new Int32Array(new SharedArrayBuffer(8));
    const run = () => new Promise((done) =>
        new Worker(__filename, { workerData: shared }).on("exit", done));

    Promise.all([run(), run()]).then(() => {
        console.log("plain ++ :", shared[0]);
        console.log("Atomics  :", shared[1]);
    });
} else {
    for (let i = 0; i < LOOPS; i++) {
        workerData[0]++;                     // load, add, store: updates get lost
        Atomics.add(workerData, 1, 1);       // one indivisible instruction
    }
}
// plain ++ : 2280446     <- lost updates; a different wrong answer every run
// Atomics  : 4000000
```

```c
#include <stdio.h>
#include <pthread.h>

static long counter = 0;
static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;

static void *bump(void *arg) {
    for (int i = 0; i < 100000; i++) {
        pthread_mutex_lock(&lock);
        counter++;                    /* critical section: keep it tiny */
        pthread_mutex_unlock(&lock);
    }
    return NULL;
}

int main(void) {
    pthread_t a, b;
    pthread_create(&a, NULL, bump, NULL);
    pthread_create(&b, NULL, bump, NULL);
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    printf("%ld\n", counter);         /* 200000 */
    return 0;
}
```

> **Interactive animation:** `q-3-locked-counter`

2. When would you choose processes over threads?

#### 1. Contain Failures With Processes **Isolation or easy sharing**

When a failure must stay contained or the parts do not trust each other. Browsers give each site its own process so that a crash or an exploit in one page cannot read another. PostgreSQL uses a process per connection for the same reason. Choose threads when the work shares a lot of data and changes it often. In Python and Node there is a further reason: one interpreter runs your code on one core at a time, so CPU-bound work needs extra processes or workers either way.

<a id="4-cpu-scheduling"></a>

## 4. CPU Scheduling

### Theory

- **Linux time slice** `~1–10 ms` <!-- good -->
- **Switch cost** `~1–5 µs` <!-- ok -->
- **Cache re-warm** `often 10× the switch` <!-- bad -->

There are more runnable things than cores, so somebody must choose. The scheduler runs whenever a process blocks, exits, wakes, or has held the CPU too long, and answers one question: *who next?*

> **Analogy** ☕
>
> **Picture it — one barista, a queue, and a rule**
>
> Serve strictly in arrival order and the person ordering forty coffees blocks everyone behind them. Serve the quickest order first and the average wait drops — but the big order may never be served at all. Give everyone thirty seconds and pass the rest on, and nobody is stuck, but every switch costs you a moment of fumbling. Those three rules are FCFS, SJF and round robin, and the fumbling is the context switch.

> **Diagram:** `fcfs-vs-sjf-gantt` — Same three jobs: FCFS waits 6 on average, SJF waits 2. FCFS runs `A` (needs 8), then `B` (2), then `C` (2): waits 0, 8, 10 → average 6. SJF runs `B`, `C`, then `A`: waits 0, 2, 4 → average 2.

> **Diagram:** `round-robin-quantum` — Round robin, quantum 2: every job gets its first turn within 4 ticks. Same jobs `A` (needs 8), `B` (2), `C` (2): `A` runs 0–2 → switch → `B` runs 2–4 (done at 4) → switch → `C` runs 4–6 (done at 6) → switch → `A` runs its last 6 alone, 6–12. First turns at t = 0, 2, 4 (under FCFS, `C` first ran at t = 10). Waits 4, 2, 4 → average 3.3, between SJF's 2 and FCFS's 6. Quantum too large: back to FCFS; too small: all switching and no work.

Change the picker and nothing else, and the same four jobs finish in a completely different order with completely different average waits. Try each policy below.

> **Interactive animation:** `scheduling` — rendered by the page script in the HTML version.

1. **FCFS** — *Picks:* whoever arrived first; *Good at:* batch work, no starvation; *Fails when:* one long job blocks everyone — the *convoy effect*
2. **SJF / SRTF** — *Picks:* the shortest remaining burst; *Good at:* provably the best average wait; *Fails when:* you cannot know burst lengths; long jobs starve
3. **Round robin** — *Picks:* next in the queue, for one quantum; *Good at:* interactivity — everyone runs soon; *Fails when:* quantum too small: all switching, no work
4. **Priority** — *Picks:* the most important arrived job; *Good at:* real-time and latency-critical work; *Fails when:* starvation, unless you add ageing
5. **MLFQ** — *Picks:* the highest non-empty queue; heavy users sink; *Good at:* learning behaviour with no hints; *Fails when:* needs tuning; can be gamed by yielding early
6. **Fair share (CFS / EEVDF)** — *Picks:* whoever is furthest behind their fair share; *Good at:* mixed real workloads, many tenants; *Fails when:* no hard deadlines — use a real-time class for those

Real systems do not use any of the textbook four directly. Linux's CFS — and its successor EEVDF (covered in depth in [topic 23](#23-mlfq-and-linux-cfs-eevdf)) — tracks how much CPU time each task has received relative to its weight and always runs the one that has fallen furthest behind. There is no fixed quantum: the slice shrinks as the number of runnable tasks grows, so latency stays bounded.

```python
# Compare average wait time of FCFS vs SJF for the same 3 jobs (all arriving at t=0)
jobs = [("A", 8), ("B", 2), ("C", 2)]

def avg_wait(order):
    t, waits = 0, []
    for _, burst in order:
        waits.append(t)
        t += burst
    return round(sum(waits) / len(waits), 2)

print("FCFS avg wait:", avg_wait(jobs))                        # FCFS avg wait: 6.0
print("SJF  avg wait:", avg_wait(sorted(jobs, key=lambda x: x[1])))  # SJF  avg wait: 2.0
```

```javascript
const jobs = [["A", 8], ["B", 2], ["C", 2]];   // [name, burst], all arrive at t=0

const avgWait = (order) => {
    let clock = 0, waited = 0;
    for (const [, burst] of order) {
        waited += clock;                       // this job waited until now
        clock += burst;
    }
    return waited / order.length;
};

console.log("FCFS avg wait:", avgWait(jobs));                                  // FCFS avg wait: 6
console.log("SJF  avg wait:", avgWait(jobs.toSorted((a, b) => a[1] - b[1])));  // SJF  avg wait: 2
```

#### When to Use It & How to Approach Problems with It

1. **Latency is high but the CPU is not busy?** Check the thread states first. Threads that wait have a different problem from threads stuck in ready.
2. **Choosing a time slice?** A short one gives quick response but spends more time switching. A long one does the opposite.
3. **Comparing policies on paper?** Keep the same jobs, change only the picker, and compare the average waits for FCFS, SJF and round robin.
4. **Adding threads to go faster?** Each switch also cools the cache. See [topic 20](#20-context-switching) before you grow a pool.

- **Strength — fair sharing without cooperation** — Preemptive scheduling guarantees no runaway loop can freeze the machine.
- **Weakness — invisible cache damage** — Every context switch evicts hot lines from L1/L2 and TLB, costing far more than saving registers.

> **Warning**
>
> **Adding more threads does not always increase throughput.** Once runnable threads exceed physical cores, extra threads only increase run-queue wait and cache thrashing. Size CPU-bound pools to the core count (`nproc`).

### Questions

1. p99 latency is terrible but CPUs sit at 40%. Find the lost time

Your service's p99 latency is terrible but every CPU sits at 40%. Where is the time going?

#### 1. Check the Thread States **Waiting, not ready**

Idle CPU with bad latency means your requests are not waiting for the CPU — they are in **waiting**, not **ready**. Something blocking is in the path: a synchronous disk write, a downstream call, a lock held across I/O, or a connection pool with fewer slots than concurrent requests. The scheduler is not your problem; find the blocking call.

```bash
# What state is each thread in? R = running/ready, S = sleeping,
# D = uninterruptible sleep (almost always disk), Z = zombie.
ps -eLo pid,tid,stat,pcpu,wchan:24,comm | head -5
#   PID   TID STAT %CPU WCHAN                    COMMAND
#     1     1 Ss    0.0 ep_poll                  systemd
#   412   412 Sl    0.2 futex_wait_queue         python3

# Run-queue length: high 'r' = CPU-starved; high 'b' = blocked on I/O.
vmstat 1 2
# procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----
#  r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st
#  1  0      0 412040 120400 982100    0    0     2    14   45  112  8  2 90  0  0
```

2. What does a 1 ms or a 100 ms round-robin quantum cost?

A round-robin scheduler can use a 1 ms or a 100 ms quantum. What does each choice cost?

#### 1. Weigh the Quantum Size **Throughput against response time**

With 1 ms everyone runs soon, but if a switch costs 5 µs plus cold caches, a noticeable part of the machine is spent switching. With 100 ms the overhead vanishes, but the tenth task in the queue waits almost a full second for its first turn, and typing feels broken. The quantum trades **throughput** against **response time**. Real systems settle on a few milliseconds, and let tasks that sleep a lot jump ahead so that interactive work feels instant.

> **Interactive animation:** `q-4-quantum-cost`

<a id="unit-2"></a>

## Unit 2 — Memory Basics

How every process gets its own private memory, how pages replace contiguous slabs, and why the cache hierarchy governs speed.

<a id="5-address-space"></a>

## 5. The Address Space

### Theory

- **Null page** `0x0 unmapped` <!-- great -->
- **Heap** `grows upward` <!-- good -->
- **Stack** `grows downward` <!-- good -->

Every process sees the same layout: code at the bottom, then initialised data, then a heap that grows upward, then a huge unmapped gap, then a stack that grows downward from the top. Two processes can both hold a pointer to `0x400000` and be looking at entirely different bytes.

> **Analogy** 📓
>
> **Picture it — identical blank notebooks**
>
> Every student gets a notebook numbered from page 1 to page 1,000,000. Everyone writes their table of contents at the front (`.text`, `.data`), their growing notes forward from the front (`heap`), and their scratch work backward from the back (`stack`). Page 42 in Alice's notebook has nothing to do with page 42 in Bob's notebook.

> **Diagram:** `address-space-layout` — One address space: the stack grows down, the heap grows up. From high addresses to low: kernel (not yours, same in every process) → stack (locals, return addresses; grows down) → unmapped gap (touch it: `SIGSEGV`) → heap (`malloc` / `new`; grows up) → `.bss` (zeroed globals) → `.data` (initialised globals) → `.text` at `0x400000` (your code: read-only) → page 0 at `0x0`, unmapped so `*NULL` faults.

> **Interactive animation:** `stack-heap-growth` — rendered by the page script in the HTML version.

Why not just hand each process a real, contiguous slab of physical RAM? People tried. The result is **external fragmentation**: free memory exists, but in holes too small for the next request. Instead, the OS chops everything into fixed-size pages so contiguity is never required (we revisit segmentation and fragmentation in detail in [topic 29](#29-segmentation-and-fragmentation)).

> **Diagram:** `contiguous-holes-vs-pages` — 8 MB is free, yet a 5 MB slab does not fit; five pages do. 16 MB of RAM with one slab per process: `A` 3 MB, free 3, `B` 3 MB, free 2, `C` 2 MB, free 3 → free is 3 + 2 + 3 = 8 MB, but the biggest hole is 3 MB, so `D` (needs 5 MB) fails. The same RAM cut into fixed-size pages (drawn as 1 MB each): `D`'s 5 pages land in scattered free frames, 3 here and 2 there → `D` fits. External fragmentation: enough free memory in total, but no single hole is big enough.

```python
# Read our own address space from /proc and check the picture above (Linux)
import struct

regions = {}
for line in open("/proc/self/maps"):
    span, name = line.split()[0], line.split()[-1]
    start, end = (int(x, 16) for x in span.split("-"))
    regions.setdefault(name, start)

print("pointer width (bytes):", struct.calcsize("P"))              # pointer width (bytes): 8
print("heap below stack:", regions["[heap]"] < regions["[stack]"]) # heap below stack: True
print("page 0 mapped:", 0 in regions.values())                     # page 0 mapped: False
```

#### When to Use It & How to Approach Problems with It

1. **Crash with `SIGSEGV`?** Ask what the address is: `NULL`, a write to read-only `.text`, or a stack that ran into its guard page.
2. **Deep recursion fails while memory is free?** The stack has its own limit. Check `ulimit -s` before you look at the heap.
3. **Two processes show the same pointer value?** Do not assume shared data. Each has its own address space, mapped as [topic 6](#6-virtual-memory-and-paging) explains.
4. **Unsure where a variable lives?** Sort it first: local on the stack, `malloc` buffer on the heap, global in the data or `.bss` segment.

- **Strength — clean protection per region** — `.text` is read-only and executable; the stack and heap are non-executable (NX), blocking basic code-injection exploits.
- **Weakness — unmapped touches crash immediately** — Dereferencing `NULL` or overflowing the stack into the guard page triggers `SIGSEGV`.

> **Warning**
>
> **Stack overflow is not a heap OOM.** The main thread's stack is usually capped at 8 MB (`ulimit -s`). Deep recursion hits the stack guard page and dies with `SIGSEGV` (or `RecursionError` in Python) even when the machine has 64 GB of free RAM.

### Questions

1. Why is address `0x0` (NULL) left unmapped in every process?

Why is address `0x0` (`NULL`) deliberately left unmapped in every process's address space?

#### 1. Inspect Real Memory Segments **Crash at the bug site**

So that dereferencing an uninitialised or null pointer immediately causes a hardware page fault that the kernel turns into `SIGSEGV`, crashing loudly at the exact bug site instead of silently reading or corrupting valid code or data at address zero.

```bash
# Every mapped region (code, heap, shared libs, stack) with rwxp permissions:
head -5 /proc/self/maps
# 55a8f2c00000-55a8f2c02000 r--p 00000000 08:01 131074  /usr/bin/head
# 55a8f2c02000-55a8f2c07000 r-xp 00002000 08:01 131074  /usr/bin/head
# ...
```

2. Where do locals, heap buffers, globals and string literals live?

Where does each of these live: a local variable, a `malloc`ed buffer, a global set to 5, a global left unset, and a string literal?

#### 1. Map Variables to Segments **`.bss` takes no file space**

In order: the stack, the heap, `.data`, `.bss` and read-only data. The difference between the middle two is worth knowing: `.bss` takes no space in the executable, because the file only records its *size* and the kernel supplies zeroed pages. So `int a[1000000];` barely changes the size of a binary, while `int a[1000000] = {1};` adds 4 MB. Writing to a string literal crashes because its page is mapped read-only.

> **Interactive animation:** `q-5-where-variables-live`

<a id="6-virtual-memory-and-paging"></a>

## 6. Virtual Memory & Paging

### Theory

- **Page size** `4 KB` <!-- good -->
- **TLB hit** `~1 cycle` <!-- great -->
- **TLB miss (page walk)** `~100 cycles` <!-- ok -->
- **Fault to SSD** `~100 µs` <!-- bad -->

Every address your program uses is **virtual**. Hardware — the memory management unit (MMU) — translates it on every single access, using a per-process **page table** the kernel maintains. This one indirection buys isolation, relocation, sharing, swapping and lazy allocation all at once.

> **Analogy** 🏨
>
> **Picture it — hotel room numbers**
>
> Every guest is told they are in room 1, 2, 3. The front desk keeps a private map from each guest's numbering to the actual doors, which are scattered across four floors. Guests never collide, the hotel can move you overnight without telling you, and two guests can be shown to the same room deliberately when they are meant to share. The map is the page table.

> **Diagram:** `vaddr-to-paddr-path` — Only the page number is translated: `0x3ABC` becomes `0x9ABC`. Virtual address `0x3ABC` → page `3` (`0x3ABC >> 12`) and offset `0xABC` → page table entry `[3]` says frame `0x009`, valid → frame `0x009` plus the unchanged offset `0xABC` → physical address `0x9ABC`. Entry `[2]` is not valid: touching it is a page fault.

> **Interactive animation:** `page-translation` — rendered by the page script in the HTML version.

Note what the animation does *not* translate: the offset. Because a standard page is 4,096 bytes (`2¹²`), the low 12 bits pass straight through and only the top bits (the virtual page number, VPN) are looked up. That is the entire reason page sizes are powers of two.

```python
# Splitting a virtual address into Virtual Page Number (VPN) and 12-bit offset
vaddr = 0x12345
vpn, offset = divmod(vaddr, 4096)
print(f"vpn={hex(vpn)} offset={hex(offset)}")   # vpn=0x12 offset=0x345
```

#### When to Use It & How to Approach Problems with It

1. **Virtual size looks larger than RAM?** Check RSS before you worry. Pages take physical memory only when first touched.
2. **Sharing memory between processes on purpose?** Map the same frame into both, for example with `MAP_SHARED`. Otherwise each process sees its own copy.
3. **A first touch is slow?** Think of a page fault: lazy allocation, loading from disk or copy-on-write. See [topic 31](#31-demand-paging-and-mmap), which walks through each case.
4. **Splitting an address by hand?** With 4 KB pages, keep the low 12 bits as the offset and look up only the page number.

<a id="the-page-fault"></a>

#### The page fault is a feature

When a page table entry says `valid = 0`, the hardware traps to the kernel. Beginners read that as an error; it is in fact the hook that makes most of the system work:

1. **Lazy allocation** — `malloc` of 1 GB touches no physical memory. Pages appear on first write.
2. **Demand paging** — An executable is mapped, not loaded. Its pages arrive from disk as they are first executed.
3. **Copy-on-write** — Shared pages are marked read-only; the first write makes a private copy.
4. **Swapping** — A cold page is written to disk and its entry invalidated. Touching it brings it back.
5. **mmap'd files** — File contents appear as memory. Reads fault the data in; the page cache and your address space are the same pages.
6. **And the error case** — No mapping at all → `SIGSEGV`. Same mechanism, different verdict.

> **Diagram:** `page-fault-four-verdicts` — One trap, four verdicts: what a page fault can mean. Page fault (`valid = 0`) → first touch after `malloc` → hand out a zeroed frame → resume; page is still on disk → read it in (~100 µs) → resume; write to a shared page → copy 4 KB (copy-on-write) → resume; no mapping at all → nothing to load → `SIGSEGV`.

> **Interactive animation:** `copy-on-write` — rendered by the page script in the HTML version.

- **Strength — zero external fragmentation and instant `fork()`** — Any free physical frame fits any virtual page, and Copy-on-Write lets processes share gigabytes until written.
- **Weakness — translation overhead and thrashing** — A TLB miss triggers a multi-level memory walk ([topic 30](#30-page-tables-and-tlb)), and overcommitting RAM causes constant disk faults ([topic 33](#33-thrashing-and-working-set)).

> **Warning**
>
> **Thrashing** happens when the set of pages processes actively need exceeds physical RAM. Every fault evicts a page that is about to be needed, so the machine spends all its time paging and almost none computing: CPU near zero, disk at 100%, everything unresponsive. The only real fixes are fewer processes or more RAM.

### Questions

1. 12 GB virtual on an 8 GB machine with no swapping. How?

Your process shows 12 GB of virtual memory (`VSZ`) but the machine has 8 GB of RAM and is not swapping. How?

#### 1. Prove Lazy Allocation **Only RSS uses RAM**

Because virtual size (`VSZ`) counts *reservations*, and resident size (`RSS`) counts real physical frames currently mapped in RAM. Allocated-but-untouched pages, memory-mapped files, and shared libraries all inflate `VSZ`. Only `RSS` consumes RAM — and even `RSS` over-counts shared pages, which is why `PSS` (Proportional Set Size) is more accurate.

```python
import mmap

# Reserve 4 GiB of virtual address space. No RAM is consumed until written.
region = mmap.mmap(-1, 4 * 1024 ** 3)

def kb(field):
    for line in open("/proc/self/status"):
        if line.startswith(field):
            return line.split()[1]

print("VmSize:", kb("VmSize"))     # VmSize: ~4200000 (kB - the promise)
print("VmRSS :", kb("VmRSS"))      # VmRSS : ~12000   (kB - the reality)

region[0] = 1                      # one write -> faults in exactly one 4 KB page
print("VmRSS :", kb("VmRSS"))      # VmRSS : ~12004   (up by 4 kB, not 4 GiB)
```

```bash
# VSZ is the promise, RSS is the bill:
ps -o pid,vsz,rss,comm -p $$
#   PID    VSZ   RSS COMMAND
#  1024  12480  5120 bash

# Check major page faults (real disk I/O):
pidstat -r -p $$ 1 1
# 12:00:01  UID   PID  minflt/s  majflt/s     VSZ     RSS  %MEM  Command
# 12:00:02 1000  1024      0.00      0.00   12480    5120  0.03  bash
```

> **Interactive animation:** `q-6-lazy-allocation`

2. Why can two processes see different values at address `0x5000`?

Two processes both print the address `0x5000` and different values. How is that possible, and how could they see the same value?

#### 1. Separate Page Tables **`MAP_SHARED` to share a frame**

Each process has its own page table, so `0x5000` leads to a different physical frame in each. The address means nothing outside the process that printed it, which is also why sending a pointer over a socket is useless. To share a value, both page tables must point at the same frame: call `mmap` with `MAP_SHARED`, or use POSIX shared memory. The two processes may even see that shared frame at *different* virtual addresses.

<a id="7-memory-hierarchy"></a>

## 7. The Memory Hierarchy

### Theory

- **L1 cache hit** `~1 ns` <!-- great -->
- **L3 cache hit** `~15 ns` <!-- good -->
- **Main memory (RAM)** `~100 ns` <!-- ok -->
- **NVMe SSD read** `~100 µs` <!-- bad -->

The OS and hardware spend enormous effort keeping your data near the top of a ladder whose rungs are orders of magnitude apart. Once you have internalised the distances, half of systems performance is obvious.

> **Analogy** 📚
>
> **Picture it — desk, bookshelf, library, warehouse**
>
> Reaching for a note on your desk (L1) takes one second. Standing up to grab a book from your shelf (RAM) takes two minutes. Walking to the campus library (SSD) takes a full day. Ordering from another city (network) takes a month. Good programs keep today's notes on the desk.

> **Diagram:** `memory-ladder` — The memory ladder: each step down is bigger but far slower. CPU registers (a few hundred bytes, under 1 ns) → L1 cache (about 32 KB per core, about 1 ns) → L2 and L3 cache (about 1 MB to 32 MB, about 4-20 ns) → main memory (about 16 GB, about 100 ns) → NVMe SSD (about 1 TB, about 100 µs). Scaled so an L1 hit takes 1 second, RAM is 1.5 minutes away and the SSD a full day.

> **Interactive animation:** `memory-hierarchy` — rendered by the page script in the HTML version.

> **Key idea**
>
> Two properties make caching work at every level, and they are the same two: **temporal locality** (what you touched, you will touch again) and **spatial locality** (what is next to it, you will touch next). Iterating an array row-wise is fast and column-wise is slow for exactly this reason, and it is the same reason the page cache, the TLB, readahead and branch predictors all exist.

> **Diagram:** `row-vs-column-traversal` — Row by row reads neighbours; column by column jumps every step. On a 4×4 grid, row by row visits cells that sit together in memory: 1 miss, then 3 hits per row → 4 misses in 16 reads. Column by column lands in another row on every step → up to 16 misses in 16 reads.

```python
# Row-major traversal visits contiguous memory (spatial locality)
n = 100
grid = [[1] * n for _ in range(n)]
row_sum = sum(grid[r][c] for r in range(n) for c in range(n))
print("row_sum:", row_sum)        # row_sum: 10000
```

#### When to Use It & How to Approach Problems with It

1. **A loop over a 2D array is slow?** Check the order first. In C, walk row by row so that neighbouring data is used next.
2. **Choosing between an array and a linked list?** For small or medium sizes, try the array. Pointer chasing defeats the prefetcher.
3. **Big-O says two options are equal or close?** Measure both. Cache misses can decide the winner.
4. **Multiple threads writing near each other?** Also check for false sharing, described in [topic 35](#35-cpu-caches-and-coherence).

- **Strength — near-L1 speed at RAM capacity** — Real workloads hit L1/L2 >95% of the time because of locality.
- **Weakness — pointer chasing defeats prefetchers** — Linked lists and scattered heap objects jump across cache lines, stalling the CPU for 100 ns per hop.

> **Warning**
>
> **Big-O hides cache behaviour.** A contiguous array (`vector`) scanned linearly in `O(n)` frequently beats a pointer-heavy linked list or balanced tree for small-to-medium `n` because hardware prefetchers stream 64-byte cache lines effortlessly.

### Questions

1. Why can iterating over a 2D array column-by-column be 5–10× slower than row-by-row in C?

#### 1. Follow the Cache Lines **Misses on almost every step**

In C, 2D arrays are stored in row-major order, so `a[r][c]` and `a[r][c+1]` sit side by side inside the same 64-byte cache line. Scanning row-by-row gets 15 free cache hits after every 1 miss. Scanning column-by-column jumps by an entire row stride on every step, causing a cache miss on almost every single element.

```bash
# View L1, L2, L3 cache sizes and line size:
lscpu | grep -i cache
# L1d cache:                       256 KiB (8 instances)
# L1i cache:                       256 KiB (8 instances)
# L2 cache:                        4 MiB (8 instances)
# L3 cache:                        16 MiB (1 instance)
```

2. Why is summing an array much faster than summing a linked list?

An array and a linked list hold the same million integers. Both sums are O(n). Why is the array many times faster?

#### 1. Cache Lines and Prefetching **At most 1 miss per 16**

Sixteen 4-byte integers fit in one 64-byte cache line, so the array misses at most once per sixteen elements, and the prefetcher sees the pattern and hides most of those too. Each list node is somewhere else in memory, so nearly every step can be a miss of around 100 ns. The CPU also cannot start the next load until the current one returns, because the address of the next node is *inside* the node it is waiting for.

> **Interactive animation:** `q-7-array-vs-list`

<a id="unit-3"></a>

## Unit 3 — Concurrency & Communication

Coordinating threads and processes that share data, without corrupting it or freezing.

<a id="8-synchronisation"></a>

## 8. Synchronisation

### Theory

- **Uncontended mutex** `~20 ns` <!-- great -->
- **Contended mutex** `~2 µs` <!-- ok -->
- **Atomic increment** `~5 ns` <!-- great -->

A **race condition** is any situation where the result depends on timing. The cause is almost always the same: an operation that looks atomic in your source is several instructions in the machine, and a thread can be stopped between any two of them.

> **Analogy** 🚻
>
> **Picture it — the single-occupancy toilet**
>
> One room, one lock, one key. You do not negotiate with the queue and you do not check whether anyone is inside — you try the handle. If it is locked you wait; when the occupant leaves, the next person gets in. A mutex is that lock, the room is the critical section, and the cardinal sin is going in and never coming out.

> **Diagram:** `lost-update-lanes` — Two threads run `counter++` and one update is lost. `t1` A loads `0` → `t2` A adds 1 in its register → `t3` B loads the stale `0` → `t4` B adds 1 → `t5` A stores `1` → `t6` B stores `1` on top of it. Final value `1`, expected `2`.

> **Interactive animation:** `race-condition` — rendered by the page script in the HTML version.

1. ****Mutex**** — *Answers:* "only one at a time"; *Use when:* protecting shared mutable state; the default choice
2. ****Semaphore**** — *Answers:* "at most N at a time"; *Use when:* counting a resource — free buffer slots, connection pool
3. ****Condition variable**** — *Answers:* "wait until this becomes true"; *Use when:* a thread must sleep until another changes state
4. ****RW lock**** — *Answers:* "many readers or one writer"; *Use when:* reads vastly outnumber writes *and* sections are long
5. ****Atomic**** — *Answers:* "this one word, indivisibly"; *Use when:* counters and flags — no kernel involvement at all
6. ****Spinlock**** — *Answers:* "busy-wait, do not sleep"; *Use when:* kernel code holding a lock for nanoseconds on another core

> **Diagram:** `sync-primitive-chooser` — Pick the primitive by the question you need answered. Only one counter or flag? → atomic. Must sleep until something is true? → condition variable. Up to N may enter at once? → semaphore. Many readers, few writers? → RW lock. None of these → mutex, the default choice.

> **Tip**
>
> A mutex that is contended puts the loser to *sleep*, which costs a syscall and a context switch — perhaps 2 µs. A spinlock burns the CPU instead. Modern Linux mutexes (`futex`, [topic 25](#25-locks-internals)) stay entirely in user space when uncontended and only enter the kernel on contention.

```python
import queue, threading

# Bounded queue: put() blocks when full, providing built-in back-pressure
work = queue.Queue(maxsize=3)
done = []

def producer():
    for i in range(4):
        work.put(i)
    work.put(None)                # sentinel to stop consumer

def consumer():
    while (item := work.get()) is not None:
        done.append(item)

t1, t2 = threading.Thread(target=producer), threading.Thread(target=consumer)
t1.start(); t2.start(); t1.join(); t2.join()
print("handled:", done)           # handled: [0, 1, 2, 3]
```

#### When to Use It & How to Approach Problems with It

1. **Result changes from run to run?** Suspect a race. Find the shared data and every operation on it that takes several machine steps.
2. **Holding a lock near disk or network I/O?** Copy the small shared state, release the lock, then do the slow work.
3. **Producers faster than consumers?** Use a bounded queue so the producer blocks instead of memory growing.
4. **Need to wait until something becomes true?** A mutex alone is not enough. Use a condition variable, as in [topic 26](#26-semaphores-and-condvars).

- **Strength — deterministic correctness** — Locks turn arbitrary thread interleavings into serialisable critical sections.
- **Weakness — serialisation bottleneck** — Holding a lock across I/O or a slow loop turns a 16-core machine into a 1-core machine.

> **Warning**
>
> **Never hold a lock while doing network or disk I/O.** Copy the tiny piece of shared state you need, release the lock, then perform the slow I/O outside the critical section.

### Questions

1. Why must a producer–consumer queue be bounded?

Why must a producer–consumer queue be bounded — why not let the producer run free?

#### 1. Bounded Buffer With Back-Pressure **Producer blocks, no leak**

Because an unbounded queue converts a throughput mismatch into a memory leak. If the producer is even 1% faster than the consumer, the queue grows without limit until the OOM killer terminates the process — far from the actual bug. A bounded buffer turns that into **back-pressure**: the producer blocks, the slowdown propagates upstream, and the system degrades gracefully instead of collapsing.

```c
#include <stdio.h>
#include <pthread.h>
#include <semaphore.h>

#define N 4
static int buf[N], in = 0, out = 0, total = 0;
static sem_t empty, full;
static pthread_mutex_t mtx = PTHREAD_MUTEX_INITIALIZER;

static void *producer(void *arg) {
    for (int i = 1; i <= 4; i++) {
        sem_wait(&empty);                 /* 1. claim a free slot FIRST */
        pthread_mutex_lock(&mtx);         /* 2. THEN lock the buffer    */
        buf[in] = i; in = (in + 1) % N;
        pthread_mutex_unlock(&mtx);
        sem_post(&full);                  /* 3. announce an item        */
    }
    return NULL;
}

static void *consumer(void *arg) {
    for (int i = 1; i <= 4; i++) {
        sem_wait(&full);
        pthread_mutex_lock(&mtx);
        total += buf[out]; out = (out + 1) % N;
        pthread_mutex_unlock(&mtx);
        sem_post(&empty);
    }
    return NULL;
}

int main(void) {
    sem_init(&empty, 0, N); sem_init(&full, 0, 0);
    pthread_t p, c;
    pthread_create(&p, NULL, producer, NULL);
    pthread_create(&c, NULL, consumer, NULL);
    pthread_join(p, NULL); pthread_join(c, NULL);
    printf("sum=%d\n", total);            /* sum=10 */
    return 0;
}
```

> **Interactive animation:** `q-8-bounded-buffer`

2. Thread A holds a mutex and is preempted. What happens to the threads that want it?

#### 1. The Lock Stays Held **Keep critical sections short**

They wait, even though nobody is doing useful work inside the critical section. The mutex stays locked while its owner is off the CPU; being descheduled does not release it. If a hundred threads queue up behind it, each hand-off then costs a wake-up and a switch, and throughput can stay low long after the original pause (a *lock convoy*). This is the real reason for the advice to keep critical sections short: the shorter they are, the less likely it is that a preemption lands inside one.

<a id="9-deadlock"></a>

## 9. Deadlock

### Theory

- **Required conditions** `all 4 simultaneously` <!-- bad -->
- **Best prevention** `global lock order` <!-- great -->
- **Database strategy** `detect & abort victim` <!-- good -->

Deadlock occurs when two or more threads wait forever for resources held by each other. It requires **four Coffman conditions** to hold simultaneously — break any one and deadlock becomes impossible:

1. **Mutual exclusion** — the resource cannot be shared.
2. **Hold and wait** — a thread holds one resource while requesting another.
3. **No preemption** — the resource cannot be taken away by force.
4. **Circular wait** — a cycle of threads each waiting on the next.

> **Diagram:** `deadlock-four-conditions` — Deadlock needs all four conditions: break any one. Mutual exclusion + hold and wait + no preemption + circular wait → deadlock. Break them by: making the resource shareable; taking all locks at once; backing off with a `tryLock` timeout; or (the usual fix) one global lock order.

> **Analogy** 🚦
>
> **Picture it — gridlock at a four-way junction**
>
> Four cars each edge into the box and each now blocks the one that would let them out. Nobody has crashed, nobody is at fault, and nobody can move. Only three things resolve it: don't enter the box unless your exit is clear (prevent hold-and-wait), agree a fixed order of precedence (prevent circular wait), or someone reverses (preemption).

> **Diagram:** `lock-order-breaks-cycle` — A fixed lock order turns the cycle into a queue. No order: T1 holds `lock_a` and wants `lock_b`, T2 holds `lock_b` and wants `lock_a` → each waits for the other, forever. Same order (`lock_a`, then `lock_b`): T1 holds `lock_a` and takes the free `lock_b`; T2 waits for `lock_a` while holding nothing → no cycle.

> **Interactive animation:** `deadlock` — rendered by the page script in the HTML version.

```python
import threading

lock_a, lock_b = threading.Lock(), threading.Lock()

# Break circular wait by ALWAYS acquiring locks in the same global order
def transfer(first, second):
    first, second = sorted([first, second], key=id)
    with first:
        with second:
            return "ok"

print("ordered:", transfer(lock_b, lock_a))   # ordered: ok
```

#### When to Use It & How to Approach Problems with It

1. **A service hangs?** Take a thread dump first. A deadlock shows a cycle of lock waits; a missing timeout shows threads stuck on the same outside call.
2. **Code takes two or more locks?** Fix one global order, such as by account ID, and follow it everywhere.
3. **About to call a user callback while holding a lock?** Release the lock first. That callback may try to take another one.
4. **Cannot order the locks?** Break another condition: use `try_lock` and back off, releasing what you already hold.

- **Strength — lock ordering costs zero runtime overhead** — Sorting locks by ID or address makes circular wait mathematically impossible without extra retries.
- **Weakness — hard to enforce across third-party callbacks** — Invoking user callbacks while holding an internal lock is the #1 cause of surprise deadlocks.

> **Warning**
>
> **A hung service is usually a missing timeout, not a deadlock.** Take a thread dump (`py-spy dump`, `jstack`, `gdb thread apply all bt`) first: deadlock shows a cycle of threads holding and waiting on locks; a missing timeout shows every thread blocked on the same external socket.

### Questions

1. Debug a deadlocked service and name four ways to handle deadlock

How do you debug a deadlocked production service, and what are the four classic strategies for dealing with deadlock?

#### 1. Back Off With `try_lock` **Thread dump first**

First capture a thread dump to see the wait-for cycle. The four strategies are: (1) **Prevention** — break one Coffman condition (e.g., global lock ordering breaks circular wait); (2) **Avoidance** — Banker's algorithm checks safety before granting ([topic 28](#28-deadlock-handling)); (3) **Detection & recovery** — let it happen, find the cycle, abort a victim (used by databases); (4) **Ostrich algorithm** — ignore rare deadlocks and let the operator restart (used by general-purpose OSes).

```python
import threading, time

a, b = threading.Lock(), threading.Lock()

def acquire_both(first, second):
    while True:
        with first:
            if second.acquire(blocking=False):
                try:
                    return "acquired both"
                finally:
                    second.release()
        time.sleep(0.001)         # release first and back off -> breaks hold-and-wait

print(acquire_both(a, b))         # acquired both
```

2. Opposite transfers each lock `x` then `y`. Fix the deadlock

Two threads each call `transfer(x, y)`, locking `x` then `y`. One moves A→B and the other B→A. What happens, and what is the smallest fix?

#### 1. Order Locks by Account ID **Smaller ID first**

Each can take its first lock and then wait forever for the other's: a deadlock, even though both run *the same code*. That is the trap: "always lock the source first" sounds like an ordering but is not one, because the source differs per call. The smallest fix is to order by something fixed, such as the account ID: lock the smaller ID first, whichever direction the money moves.

> **Interactive animation:** `q-9-lock-order`

<a id="10-ipc-basics"></a>

## 10. Talking Between Processes

### Theory

- **Pipe / Socket** `2 copies (kernel buffer)` <!-- ok -->
- **Shared memory** `0 copies (fastest)` <!-- great -->
- **Signal** `1 integer (async)` <!-- good -->

Isolation is the point of a process, so any communication has to be deliberate and has to go through the kernel. The mechanisms differ mostly in *how many copies* the data makes.

> **Analogy** 📮
>
> **Picture it — passing notes vs sharing a whiteboard**
>
> Pipes and sockets are like slipping a note through a mail slot: the kernel carries it safely from one room to the other, in order, so nobody overwrites anyone else's handwriting. Shared memory is knocking a hole in the wall and sharing one whiteboard: instant, zero copying, but now you need a rule for who holds the marker.

> **Diagram:** `pipe-vs-shared-memory` — A pipe copies the data twice; shared memory copies it zero times. Pipe: `write(w, "ping")` from A's buffer → copy 1 → kernel pipe buffer (64 KB, keeps the order) → copy 2 → `read(r, 64)` into B's buffer. Shared memory: A and B both map one physical page → 0 copies, but no ordering, so you add the lock.

> **Interactive animation:** `pipe-backpressure` — rendered by the page script in the HTML version.

1. ****Pipe**** — *Shape:* byte stream, one direction; *Copies:* 2; *Reach for it when:* parent to child; shell pipelines
2. ****Named pipe (FIFO)**** — *Shape:* byte stream, via a path; *Copies:* 2; *Reach for it when:* unrelated processes on one machine
3. ****Unix domain socket**** — *Shape:* stream or datagram, bidirectional; *Copies:* 2; *Reach for it when:* the default for local IPC — can pass file descriptors
4. ****TCP socket**** — *Shape:* stream over a network; *Copies:* 2+; *Reach for it when:* the processes may be on different machines
5. ****Shared memory**** — *Shape:* a shared page mapping; *Copies:* 0; *Reach for it when:* bulk data, lowest possible latency — you supply the locking
6. ****Signal**** — *Shape:* one integer, asynchronous; *Reach for it when:* notification only; not for data

> **Key idea**
>
> **Shared memory is the only zero-copy option, and the only one with no built-in synchronisation.** Everything else is a queue with a kernel in the middle doing the ordering for you. That is the trade in one line: pay for copies and get correctness, or take the speed and own the locking yourself.

```python
import os

r, w = os.pipe()                  # r and w are plain integer file descriptors
os.write(w, b"ping\n")
os.close(w)                       # closing write end signals EOF to the reader
print("pipe:", os.read(r, 64).decode().strip())   # pipe: ping
os.close(r)
```

#### When to Use It & How to Approach Problems with It

1. **Passing a stream between processes?** Start with a pipe or socket. The kernel keeps the order and makes a fast writer wait.
2. **Copying is measured to be the bottleneck?** Then use shared memory, and plan the locking yourself because it has none.
3. **A pipeline never ends?** Look for a write end left open after `fork()`. The reader sees EOF only when all of them are closed.
4. **Writing to a reader that may leave?** Ignore `SIGPIPE` and handle `EPIPE`. See [topic 37](#37-signals) for how signals behave.

- **Strength — pipes give automatic back-pressure** — A Linux pipe buffer is 64 KB; when full, the writer automatically sleeps until the reader drains it.
- **Weakness — forgotten open ends cause hangs** — A reader only sees EOF when the *last* process holding the write end closes it.

> **Warning**
>
> **Always close unused pipe ends after `fork()`.** If the parent keeps the write end open, a child running `wc -l` will wait for EOF forever and hang the pipeline.

> **Diagram:** `pipe-eof-needs-all-writers-closed` — `read()` returns EOF only when no process holds the write end open. Step 1, after `fork()`: parent's `w` open, child's copy of `w` open → 2 write ends open. Step 2, child calls `close(w)` then execs `wc -l` → 1 open, `read()` blocks on the empty pipe. Step 3, parent writes 2 lines (4 bytes) → still 1 open, `read()` returns 4 bytes. Step 4, parent calls `close(w)` → 0 open, `read()` returns 0: EOF, and `wc -l` can print 2. Skip step 4 and the count stays at 1: `wc -l` never sees EOF and the pipeline hangs.

### Questions

1. What actually happens when you type `ls | wc -l` in a shell?

#### 1. Build the Pipeline by Hand **One pipe, two forks**

The shell calls `pipe()` to allocate a kernel buffer with read and write descriptors, then forks twice. In child 1 it calls `dup2(w, 1)` so `stdout` points to the pipe, closes both pipe descriptors, and `exec`s `ls`. In child 2 it calls `dup2(r, 0)` so `stdin` points to the pipe, closes both, and `exec`s `wc -l`. Finally, the parent closes both ends and `wait`s on both children.

```python
import os

r, w = os.pipe()

if os.fork() == 0:                # child 1: becomes `printf`
    os.close(r)
    os.dup2(w, 1)                 # stdout -> pipe write end
    os.close(w)
    os.execvp("printf", ["printf", "a\nb\nc\n"])

if os.fork() == 0:                # child 2: becomes `wc -l`
    os.close(w)
    os.dup2(r, 0)                 # stdin <- pipe read end
    os.close(r)
    os.execvp("wc", ["wc", "-l"])

os.close(r); os.close(w)          # ESSENTIAL: let wc see EOF
os.wait(); os.wait()
# 3
```

```bash
# The same pipeline via the shell:
printf "a\nb\nc\n" | wc -l
# 3
```

> **Interactive animation:** `q-10-pipeline`

2. What happens if you write to a pipe or socket whose reader has gone?

#### 1. Ignore the Signal, Handle `EPIPE` **`SIGPIPE` kills by default**

The kernel sends you `SIGPIPE`, whose default action is to kill the process — silently, with no error message. It is a feature in a shell: in `yes | head -1`, `head` exits and `SIGPIPE` stops `yes`. In a server it is a disaster, because one client closing its browser would stop the whole service. Servers therefore ignore the signal and handle the `EPIPE` error from `write` instead. Node, Python and Go do this for you; in C you must do it yourself.

<a id="unit-4"></a>

## Unit 4 — Storage, I/O, Isolation & Recap

Persistent files, talking to devices, isolating whole systems from each other, and a one-screen recap of everything in Basic.

<a id="11-files-and-file-systems"></a>

## 11. Files & File Systems

### Theory

- **Metadata record** `inode (no filename)` <!-- good -->
- **Write path** `RAM page cache first` <!-- great -->
- **Durability guarantee** `fsync()` <!-- ok -->

A file is the OS's second great lie: a named, arbitrarily long, byte-addressable stream, built on a device that only understands fixed-size blocks at fixed addresses. The structure that maintains the fiction is the **inode**.

> **Analogy** 📇
>
> **Picture it — a library card catalogue**
>
> The book's catalogue card (the inode) lists its shelf locations, page count, and permissions — but *not* its title on the cover. The directory is just a sheet mapping titles to card numbers. Two titles pointing to the same card number are **hard links**; the book is only thrown out when every title is erased *and* nobody currently has it checked out.

> **Interactive animation:** `inode` — rendered by the page script in the HTML version.

> **Key idea**
>
> The inode holds everything about a file *except its name*. A directory is simply a file whose contents are `(name → inode number)` pairs. That one design decision explains hard links, why renaming within a file system is instant regardless of file size, and why deleting an open file frees nothing until the last descriptor closes.

#### When to Use It & How to Approach Problems with It

1. **Disk full after deleting a big file?** Look for a process that still has it open. The space is freed when the last descriptor closes.
2. **Data must survive a power cut?** Call `fsync()`. A plain write may only have reached the page cache in RAM.
3. **Choosing a link type?** A hard link is a second name for the same inode. A symbolic link stores a path and can dangle.
4. **Two writers overwrite each other?** Check whether they share one open file entry, and so one offset. See [topic 38](#38-vfs-and-descriptors), which shows the three levels.

<a id="the-descriptor-chain"></a>

#### What a file descriptor really is

> **Diagram:** `fd-dup-vs-second-open` — Three levels: descriptor, open file entry, inode. `fd 3` and `fd 4 = dup(3)` → entry A (offset 100, shared); `fd 5` from a second `open()` → entry B (offset 0); both entries → inode 8421.

Three levels, and each one explains a behaviour. `dup2` makes two descriptors share an *open file entry*, so they share the offset. Two separate `open()` calls make two entries with independent offsets pointing at the same inode. And the inode's link count plus open-reference count decides when the blocks are freed.

```python
import os, tempfile

with tempfile.TemporaryDirectory() as d:
    a, b = os.path.join(d, "a.txt"), os.path.join(d, "b.txt")
    with open(a, "w") as f:
        f.write("hello")
    os.link(a, b)                 # hard link: two names, one inode
    sa, sb = os.stat(a), os.stat(b)
    print("same inode:", sa.st_ino == sb.st_ino, "links:", sa.st_nlink)
    # same inode: True links: 2
    os.unlink(a)                  # removes name 'a', NOT the data
    print("b still readable:", open(b).read(), "links:", os.stat(b).st_nlink)
    # b still readable: hello links: 1
```

- **Strength — page cache makes file I/O fast** — Ordinary reads and writes hit RAM first; hot files run at memory speed.
- **Weakness — buffered writes are volatile** — Until `fsync()` returns, a power cut can lose data that `write()` already acknowledged.

> **Warning**
>
> **Deleting a huge log file with `rm` may not free disk space.** If a running daemon still holds an open file descriptor to that inode, the blocks stay allocated until the process closes the fd or restarts.

### Questions

1. You deleted a 40 GB log but the disk is still full. Reclaim it

You delete a 40 GB log file with `rm`, but `df` still shows the disk 100% full. Why, and how do you reclaim the space?

#### 1. Find Deleted but Open Files **Open descriptor holds the space**

Because `rm` removes a directory entry (name), dropping the inode's link count to 0, while the daemon's open file descriptor keeps the inode's in-memory reference count above 0. Restart or signal the daemon to reopen its logs — or, if you cannot restart it, truncate the open descriptor via `/proc/<pid>/fd/<n>`.

```bash
# Find files that are deleted but still held open ("df vs du disagree"):
lsof +L1
# COMMAND   PID USER   FD   TYPE DEVICE    SIZE/OFF NLINK NODE NAME
# nginx    1234 root    7w   REG    8,1 42949672960     0 8421 /var/log/access.log (deleted)

# Reclaim the space immediately without restarting the process:
: > /proc/1234/fd/7
```

> **Interactive animation:** `q-11-deleted-open-log`

2. What is the difference between a hard link and a symbolic link?

#### 1. Same Inode or Stored Path **Second name versus pointer**

A **hard link** is a second name for the same inode. Both names are equal, deleting one leaves the other working, and it cannot cross file systems because inode numbers have meaning only within one. A **symbolic link** is a small file containing a *path*. It can point anywhere, including to another disk or to something that does not exist, and it breaks when the target is moved. A quick test: edit the file through a hard link and nothing can tell which name you used.

<a id="12-io-and-interrupts"></a>

## 12. I/O & Interrupts

### Theory

- **Polling** `burns CPU checking device` <!-- bad -->
- **Interrupt** `hardware signals kernel` <!-- good -->
- **DMA** `device writes RAM directly` <!-- great -->

Devices are thousands to millions of times slower than the CPU, so the OS never waits for them by asking in a tight loop. It starts the operation, runs another process, and lets the device tap it on the shoulder when finished. That tap is an **interrupt**: the hardware's way of calling a function inside the kernel.

> **Analogy** 🛎️
>
> **Picture it — a doorbell vs peering out the window**
>
> Polling is walking to the front door every five seconds to see if your package arrived. An interrupt is working at your desk until the doorbell rings. DMA (Direct Memory Access) is letting the courier place the boxes straight into your garage and ring the bell only once the whole truck is unloaded.

> **Diagram:** `interrupt-dma-read-lanes` — A disk read without waiting: DMA copies, then interrupts. process A calls `read` → kernel starts I/O → A sleeps and B runs → DMA writes into `buf` → interrupt → A is marked ready → `read` returns.

> **Interactive animation:** `interrupt` — rendered by the page script in the HTML version.

> **Tip**
>
> Interrupt handlers run with interrupts disabled on that core, so they must be short. Linux splits them in two: a *top half* that acknowledges the device and queues work, and a *bottom half* (softirq or kernel thread) that does the real processing later. When a 100 Gbps NIC delivers millions of packets a second, the driver switches to **polling** (NAPI) under load — the one case where busy-waiting wins.

#### When to Use It & How to Approach Problems with It

1. **Thousands of mostly idle connections?** Use non-blocking sockets with `epoll` or `kqueue` instead of one thread per connection.
2. **Only a few connections?** One blocking thread per connection is simple, and a sleeping thread costs no CPU.
3. **File reads inside an event loop?** Regular files always look ready, so expect a thread pool to do that work.
4. **Tempted to poll a device in a loop?** Let an interrupt wake you instead. Polling wins only under very heavy load, as network drivers do.

<a id="blocking-vs-async"></a>

#### Blocking, non-blocking, and the event loop

1. **Blocking** — One thread per connection. Simple, and the thread sleeps for free — but 10,000 connections means 10,000 stacks and heavy scheduler overhead.
2. **Non-blocking + readiness (`epoll` / `kqueue`)** — Ask the kernel "which of these 10,000 descriptors are ready now?", then do only that work on one thread.
3. **Completion-based (`io_uring` / IOCP)** — Submit operations into a shared ring buffer and collect completions with almost zero syscalls ([topic 41](#41-io-subsystem)).

```python
import os, selectors

# Multiplexing readiness with the OS selector (epoll on Linux, kqueue on macOS)
r, w = os.pipe()
sel = selectors.DefaultSelector()
sel.register(r, selectors.EVENT_READ)

os.write(w, b"ready")
events = sel.select(timeout=1.0)
for key, _ in events:
    print("read via selector:", os.read(key.fd, 32).decode())   # read via selector: ready

sel.close(); os.close(r); os.close(w)
```

- **Strength — interrupts + DMA keep the CPU free for compute** — High-throughput storage and networking run in parallel with user code.
- **Weakness — blocking inside an event loop stalls every connection** — Never mix blocking disk/network calls into a single-threaded readiness loop.

> **Warning**
>
> **Spinning-disk intuition does not apply to SSDs.** On an HDD, elevator scheduling reorders requests to minimise arm seek time; on an NVMe SSD there is no arm, so the right Linux I/O scheduler is usually `none` ([topic 42](#42-disks-ssds-and-io-scheduling)).

### Questions

1. How can one thread serve 100,000 concurrent connections?

Why can a single-threaded `nginx` or Node.js server handle 100,000 concurrent connections when a thread-per-connection server struggles?

#### 1. Wait for Ready Sockets **No thread per connection**

Because most connections are idle (waiting on network bytes). With `epoll`/`kqueue`, one thread registers all 100,000 sockets with the kernel and sleeps until the kernel hands back only the handful of sockets that actually have bytes ready — avoiding 100,000 thread stacks and constant context switching.

```bash
# Per-CPU interrupt counts by device (NICs, NVMe, timer):
head -4 /proc/interrupts
#            CPU0       CPU1
#   0:         42          0   IO-APIC   2-edge      timer
#  29:     184210      92104   PCI-MSI   nvme0q1
```

> **Interactive animation:** `q-12-epoll-idle-sockets`

2. Why does reading a file with async code in Node still use threads?

#### 1. Thread Pool for File Reads **Files always look ready**

Because readiness tells you nothing about files. For a socket, `epoll` reports when data has arrived. A regular file is *always* reported as ready, and the read then blocks anyway if the page is not cached. So libuv gives file operations to a small pool of threads that are allowed to block, and calls you back when they finish. Network I/O uses no such threads. `io_uring` is the first Linux interface that treats both the same way ([topic 41](#41-io-subsystem)).

<a id="13-vms-and-containers"></a>

## 13. Virtual Machines & Containers

### Theory

- **VM startup** `seconds (own kernel)` <!-- ok -->
- **Container startup** `milliseconds (shared kernel)` <!-- great -->
- **Container boundary** `namespaces + cgroups` <!-- good -->

The OS virtualises the CPU and memory for processes. Virtual machines and containers push that same idea one level further — and they are far less similar than marketing suggests.

> **Analogy** 🏠
>
> **Picture it — detached houses vs apartment flats**
>
> A virtual machine is a detached house: its own foundation, plumbing, electrical panel, and roof (its own guest kernel). A container is an apartment flat: locked doors and separate utility meters (namespaces and cgroups), but every flat shares the same building plumbing (the host kernel).

<figure class="figure">
    <svg viewBox="0 0 640 260" role="img"
        aria-label="Side by side comparison: a virtual machine stack with a hypervisor and two guest kernels, versus a container stack sharing one host kernel">
        <text x="160" y="20" class="n-sub">virtual machines</text>
        <text x="480" y="20" class="n-sub">containers</text>

        <rect x="30" y="30" width="120" height="34" rx="6" class="n-cmp" stroke-width="2" />
        <text x="90" y="47" class="n-label n-label-dark" style="font-size:12px">app A</text>
        <rect x="170" y="30" width="120" height="34" rx="6" class="n-cmp" stroke-width="2" />
        <text x="230" y="47" class="n-label n-label-dark" style="font-size:12px">app B</text>

        <rect x="30" y="72" width="120" height="34" rx="6" class="n-act" stroke-width="2" />
        <text x="90" y="89" class="n-label n-label-dark" style="font-size:11px">guest kernel</text>
        <rect x="170" y="72" width="120" height="34" rx="6" class="n-act" stroke-width="2" />
        <text x="230" y="89" class="n-label n-label-dark" style="font-size:11px">guest kernel</text>

        <rect x="30" y="114" width="260" height="34" rx="6" class="n-idle" stroke-width="2" />
        <text x="160" y="131" class="n-label" style="font-size:12px">hypervisor</text>
        <rect x="30" y="156" width="260" height="34" rx="6" class="n-idle" stroke-width="2" />
        <text x="160" y="173" class="n-label" style="font-size:12px">host kernel</text>
        <rect x="30" y="198" width="260" height="34" rx="6" class="n-idle" stroke-width="2" />
        <text x="160" y="215" class="n-label" style="font-size:12px">hardware</text>

        <rect x="350" y="30" width="120" height="34" rx="6" class="n-cmp" stroke-width="2" />
        <text x="410" y="47" class="n-label n-label-dark" style="font-size:12px">app A</text>
        <rect x="490" y="30" width="120" height="34" rx="6" class="n-cmp" stroke-width="2" />
        <text x="550" y="47" class="n-label n-label-dark" style="font-size:12px">app B</text>

        <rect x="350" y="72" width="120" height="34" rx="6" class="n-done" stroke-width="2" />
        <text x="410" y="89" class="n-label n-label-dark" style="font-size:11px">namespaces</text>
        <rect x="490" y="72" width="120" height="34" rx="6" class="n-done" stroke-width="2" />
        <text x="550" y="89" class="n-label n-label-dark" style="font-size:11px">namespaces</text>

        <rect x="350" y="114" width="260" height="76" rx="6" class="n-idle" stroke-width="2" />
        <text x="480" y="152" class="n-label" style="font-size:12px">one shared host kernel</text>
        <rect x="350" y="198" width="260" height="34" rx="6" class="n-idle" stroke-width="2" />
        <text x="480" y="215" class="n-label" style="font-size:12px">hardware</text>

        <text x="160" y="252" class="n-sub">boots in seconds · isolates completely</text>
        <text x="480" y="252" class="n-sub">starts in milliseconds · shares the kernel</text>
    </svg>
    <figcaption class="viz-caption">The whole difference is the middle row: a VM brings its own kernel, a container borrows the host's. Everything else — startup time, memory overhead, blast radius — follows from that one fact.</figcaption>
</figure>

A container is not a lightweight VM. It is an ordinary Linux process with three kernel features applied to it:

1. **Namespaces** — change what the process can *see*: separate PID, mount, network, user, UTS and IPC views. Inside its PID namespace your process is PID 1, so it must handle signals and reap children.
2. **cgroups** — limit what it can *use*: CPU shares, memory ceiling, I/O bandwidth. Exceed the memory limit and the kernel OOM-kills your process (exit code `137` = `128 + 9` for `SIGKILL`).
3. **Union file system (OverlayFS)** — layered, copy-on-write images: share read-only layers and copy a file only when written.

```bash
# Create an isolated PID + mount namespace on Linux without Docker (needs root):
sudo unshare --fork --pid --mount-proc bash -c 'echo "My PID inside namespace: $$"'
# My PID inside namespace: 1
```

> **Interactive animation:** `container-start` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Running code you do not trust?** Prefer a virtual machine. Containers share the host kernel, so one kernel exploit reaches them all.
2. **Need fast startup for your own services?** Use containers, and set cgroup limits for CPU and memory.
3. **Container exits with code 137?** It got `SIGKILL`. Check whether it went over its memory limit.
4. **Your app runs as PID 1 in a container?** Make it handle signals and reap children, as [topic 18](#18-boot-sequence) explains.

- **Strength — near-native speed and millisecond startup** — Containers add almost zero CPU or memory overhead because there is no second kernel.
- **Weakness — shared kernel blast radius** — A kernel exploit in one container compromises the entire host; multi-tenant clouds layer microVMs (Firecracker) or gVisor on top.

> **Warning**
>
> **Exit code 137 means the process died from `SIGKILL` (128 + 9) — usually, but not always, the OOM killer.** `docker stop` running out of patience and a plain `kill -9` look identical. Check `docker inspect` for `OOMKilled`, or `dmesg -T | grep -i oom`, rather than looking for an exception in your application logs.

### Questions

1. Why is a container not a security boundary in the same way a VM is?

#### 1. Inspect Namespaces and Cgroups **One shared host kernel**

Because every container on a host makes syscalls directly to the *same host kernel*. One kernel vulnerability reachable through a syscall is a route out of every container on that machine. A VM guest would have to break its guest kernel *and* escape the hypervisor. That is why Firecracker microVMs, Kata Containers, and gVisor exist for untrusted multi-tenant workloads ([topic 44](#44-virtualisation-and-containers-internals)).

```bash
# List the namespaces a process belongs to:
ls -l /proc/self/ns | head -4
# total 0
# lrwxrwxrwx 1 root root 0 cgroup -> cgroup:[4026531835]
# lrwxrwxrwx 1 root root 0 ipc    -> ipc:[4026532241]
# lrwxrwxrwx 1 root root 0 mnt    -> mnt:[4026532239]

# Read the cgroup v2 memory limit (in bytes, or "max" if unlimited):
cat /sys/fs/cgroup/memory.max
# 536870912
```

> **Interactive animation:** `q-13-shared-kernel`

2. Why can you not run a Windows container on a Linux host?

#### 1. Containers Borrow the Host Kernel **Needs a virtual machine**

A container has no kernel of its own. Its programs make system calls directly to the host, and a Windows program makes Windows system calls that Linux does not implement. Docker Desktop on a Mac or on Windows gets round this by quietly running a small Linux **virtual machine** and starting your Linux containers inside it. The same reasoning explains `exec format error`: the image was built for another CPU type, such as ARM on an x86 host.

<a id="14-basic-recap"></a>

## 14. Basic Recap

### Theory

You now have the complete everyday mental model of an operating system. Every mechanism in Basic is one of three moves: **add a level of indirection** (page tables, file descriptors, the trap table), **cache the expensive thing** (TLB, L1–L3, page cache), or **do it lazily** (demand paging, copy-on-write, delayed allocation).

1. ****System call**** — *Hides:* Hardware privileges; *Core trick:* Trap from ring 3 to ring 0; *Main cost:* `~0.1–1 µs` boundary crossing
2. ****Process**** — *Hides:* Few CPUs; *Core trick:* Save/restore PCB; separate address space; *Main cost:* Switch cost & memory per process
3. ****Thread**** — *Hides:* Waiting on I/O; *Core trick:* Share address space; private stack; *Main cost:* No isolation; race conditions
4. ****Scheduler**** — *Hides:* The run queue; *Core trick:* Preempt on timer; track fair share; *Main cost:* Cold caches after switch
5. ****Virtual memory**** — *Hides:* Physical RAM; *Core trick:* Translate VPN → PFN via page table + TLB; *Main cost:* TLB misses; page faults
6. ****Copy-on-write**** — *Hides:* Cost of `fork()`; *Core trick:* Share read-only; copy page on first write; *Main cost:* Minor fault on first write
7. ****Mutex / Lock**** — *Hides:* Thread interleaving; *Core trick:* Atomic test + futex sleep on contention; *Main cost:* Serialisation; deadlock risk
8. ****Pipe / Socket**** — *Hides:* Process isolation; *Core trick:* Kernel-buffered byte stream; *Main cost:* 2 copies; back-pressure
9. ****File & inode**** — *Hides:* Disk blocks; *Core trick:* Separate name (dir) from metadata (inode); *Main cost:* Page cache volatility without `fsync`
10. ****Interrupt & DMA**** — *Hides:* Slow devices; *Core trick:* Hardware signals kernel; DMA fills RAM; *Main cost:* Handler limits; polling under extreme load
11. ****Container**** — *Hides:* Rest of the host; *Core trick:* Namespaces + cgroups + OverlayFS; *Main cost:* Shared kernel security boundary

#### You can now…

1. **Diagnose latency vs CPU issues** — distinguish CPU-starved (`R` state, high `vmstat r`) from I/O- or lock-blocked (`D`/`S` state) processes.
2. **Reason about memory numbers** — explain why `VSZ` can exceed physical RAM, why `RSS` matters, and how thrashing destroys throughput.
3. **Prevent concurrency bugs** — protect shared state with mutexes, apply bounded-queue back-pressure, and prevent deadlock with global lock ordering.
4. **Trace files, pipes and containers** — explain why deleted-but-open files hold disk space, how shell pipelines work via `fork`/`dup2`/`pipe`, and what container exit code `137` means.

Ready to go under the hood? Continue to **Advanced** below for kernel internals, page-table walks, lock implementations, journalling file systems, SSD internals, security, and Linux performance debugging.

---

<a id="advanced"></a>

## Advanced

Everything under the hood: privilege traps, kernel architectures, context switches, MLFQ and CFS/EEVDF, lock internals, multi-level page tables, allocators, CPU cache coherence, signals, journalling file systems, io_uring, SSDs, security, containers and Linux performance debugging.

---

<a id="unit-5"></a>

## Unit 5 — Kernel Internals & Boot

How the CPU enforces the user/kernel boundary, how syscalls cross it, how kernels are structured, and how a machine boots from reset to PID 1.

<a id="15-kernel-mode-and-traps"></a>

## 15. Kernel Mode, User Mode and the Trap

### Theory

Isolation cannot be built in software alone. If a program can execute any instruction it likes, it can simply write to the disk controller's registers, or rewrite the page tables, or disable the timer that would have preempted it. So the hardware provides a mode bit.

- **User mode** `ring 3`
- **Kernel mode** `ring 0`
- **Ways to cross** `3`

In **user mode** a set of instructions is simply illegal: loading the page-table base register, executing `hlt`, doing raw port I/O, changing the interrupt table. Attempting one raises an exception. In **kernel mode** everything is permitted. The mode bit lives in a CPU register that user code cannot write — otherwise the whole scheme would be one instruction away from defeat.

#### When to Use It & How to Approach Problems with It

1. **Wondering whether code may do something directly?** If it touches devices, page tables or interrupts, it needs the kernel.
2. **A crash, a syscall or a device event?** Sort it into exception, system call or interrupt first. That tells you whether your code caused it.
3. **Reviewing what protects the kernel?** Check two things: kernel pages are closed to user code, and entry happens only at addresses the kernel chose.
4. **A loop never gives up the CPU?** The kernel does not depend on it to cooperate. The timer interrupt takes the CPU back.

<a id="15-1-the-only-three-ways-into-the-kernel"></a>

#### 15.1 The only three ways into the kernel

1. **System call** — the program asks. Deliberate and synchronous.
2. **Exception (fault)** — the program did something the hardware could not complete: a page fault, a divide by zero, an illegal instruction. Synchronous but unintentional.
3. **Interrupt** — a device wants attention. Asynchronous and unrelated to whatever was running.

All three funnel through the same machinery: the CPU saves a little state, switches to the kernel stack, sets the mode bit, and jumps to an address *the kernel chose in advance*. That last clause is the whole of protection. A program can decide *when* to enter the kernel; it can never decide *where*.

> **Diagram:** `three-ways-into-kernel` — Three events, one guarded entry into the kernel. system call, page fault or timer interrupt → CPU saves pc and flags → sets kernel mode → uses the kernel stack → jumps to the handler registered at boot → `iret`/`sysret` back.

<a id="15-2-the-trap-table"></a>

#### 15.2 The trap table

At boot, before any user code exists, the kernel fills in the **interrupt descriptor table** and tells the CPU where it is. Each entry maps a vector number to a handler address and the privilege level required to invoke it. Vector 14 is the page fault; vector 32 and up are device interrupts; `syscall` uses a dedicated fast path through a model-specific register rather than the table on x86-64, precisely because it is the hot one.

> **Warning**
>
> The kernel switches to a **separate kernel stack** on every entry, and it must. If the handler ran on the user stack, a program could shrink that stack to nothing, trap, and make the kernel fault while trying to save state — or simply read the kernel's saved data afterwards. Each thread therefore has two stacks: one for user code, one for kernel code.

<a id="15-3-the-timer-how-the-kernel-gets-the-cpu-back"></a>

#### 15.3 The timer: how the kernel gets the CPU back

A program stuck in `while (true) {}` never makes a system call, so what stops it? **The timer interrupt.** Before returning to user mode, the kernel arms a hardware timer. When it fires, the CPU traps into the kernel whether the program likes it or not, and the scheduler can choose somebody else. Preemptive multitasking rests entirely on that one device — and on user code being unable to switch it off.

1. **The tick** — a periodic interrupt, 100 to 1,000 times a second depending on the kernel's `HZ` setting. It charges CPU time to the running task and asks whether its turn is over.
2. **Tickless idle** — an idle core has nothing to account for, so the kernel stops its tick and lets it sleep deeply. This is a large part of laptop battery life.
3. **High-resolution timers** — `nanosleep` and `epoll_wait` timeouts program the hardware for an exact moment instead of waiting for the next tick. Your thread still wakes slightly late: a 1 ms sleep is a promise of *at least* 1 ms.

> **Interactive animation:** `timer-preemption` — rendered by the page script in the HTML version.

The kernel also keeps more than one clock, and mixing them up is a common bug. `CLOCK_REALTIME` is the wall clock and **can jump**, because time synchronisation adjusts it. `CLOCK_MONOTONIC` only moves forward.

**Timestamps versus durations**

```javascript
// Wall clock: may jump backwards or forwards (NTP, an admin, a VM resume).
const stamp = Date.now();                       // right for "when did it happen?"

// Monotonic clock: only ever moves forward. Right for "how long did it take?"
const start = process.hrtime.bigint();
for (let i = 0; i < 1e6; i++);                  // the work being measured
const ns = process.hrtime.bigint() - start;

console.log("elapsed is never negative:", ns >= 0n);   // elapsed is never negative: true
console.log("timestamp digits:", String(stamp).length); // timestamp digits: 13
```

> **Warning**
>
> **Never measure a duration or a timeout with the wall clock.** If the clock is corrected backwards in the middle, the elapsed time is negative, the timeout never fires, or a lock lease appears valid long after it expired. Use the monotonic clock for *how long* and the wall clock only for *when*.

### Questions

1. What exactly stops a program from jumping into the middle of a kernel function?

#### 1. Guarded Pages and Fixed Entry **Two independent checks**

Two independent checks. First, the kernel's pages are marked *supervisor-only* in the page table (or are not mapped at all under page-table isolation), so a plain `jmp` to a kernel address faults before a single instruction runs. Second, the only instructions that raise privilege — `syscall`, `int`, or an exception — take their destination from a register or table that only ring 0 can write. The program chooses the *request number*; the kernel chooses the *entry point*, and validates every argument from there. Remove either check and the other is worthless.

> **Interactive animation:** `q-15-two-checks`

<a id="16-system-calls-internals"></a>

## 16. System Calls Under the Hood

### Theory

A system call is a function call whose implementation lives on the other side of a privilege boundary. The mechanics are worth knowing in detail, because the cost is the reason for an enormous amount of software design.

> **Interactive animation:** `syscall` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Many small reads or writes?** Batch them with a buffered writer or `writev` so one crossing replaces many.
2. **Just reading the time?** Calls such as `clock_gettime` go through the vDSO and do not trap, so do not cache them without measuring.
3. **Suspect too many crossings?** Count the system calls with `strace` before you change the code.
4. **Waiting on many descriptors?** Use `epoll_wait` rather than `select`; [topic 41](#41-io-subsystem) also covers `io_uring`.

<a id="16-1-the-calling-convention"></a>

#### 16.1 The calling convention

On Linux x86-64: the call number goes in `rax`, arguments in `rdi, rsi, rdx, r10, r8, r9` (note `r10`, not `rcx` — `syscall` clobbers `rcx`), and the result comes back in `rax`. Errors are returned as small negative values, which the C library converts into `-1` plus `errno`.

**What read() compiles to**

```c
/* What glibc's read() reduces to, minus the error handling. */
static long sys_read(int fd, void *buf, unsigned long count) {
    long ret;
    __asm__ volatile (
        "syscall"
        : "=a" (ret)                      /* result comes back in rax   */
        : "a"  (0),                       /* __NR_read == 0             */
          "D"  (fd),                      /* rdi                        */
          "S"  (buf),                     /* rsi                        */
          "d"  (count)                    /* rdx                        */
        : "rcx", "r11", "memory");        /* clobbered by the trap      */
    return ret;                           /* < 0  means -errno          */
}
```

```python
import ctypes, os

libc = ctypes.CDLL("libc.so.6", use_errno=True)

# syscall(2) lets you invoke any call by number, bypassing the wrapper.
SYS_getpid = 39
print("via libc wrapper:", os.getpid())
print("via raw syscall :", libc.syscall(SYS_getpid))

# Errors come back as -1 with errno set, not as exceptions.
fd = libc.open(b"/definitely/not/here", os.O_RDONLY)
if fd == -1:
    print("errno:", os.strerror(ctypes.get_errno()))
```

<a id="16-2-why-the-cost-matters-so-much"></a>

#### 16.2 Why the cost matters so much

A trivial syscall costs roughly `100 ns` on a recent CPU, and one that does real work, such as a small `write`, runs from a few hundred nanoseconds to `1 µs`. That is hundreds to thousands of ordinary function calls. CPUs that need the software fixes for Meltdown and Spectre (page-table isolation, speculation barriers) pay several times more per crossing. That single number is the origin of:

- **Buffered I/O** — `stdio`, `BufferedWriter`: batch a few kilobytes so one `write` replaces a thousand.
- **Vectored I/O** — `readv`/`writev`: several buffers, one crossing.
- **Batched notification** — `epoll_wait` returns many ready descriptors per call, unlike `select` which re-scans everything every time.
- **Shared-memory rings** — `io_uring`: submissions and completions in memory both sides can see, so many operations need *zero* syscalls.
- **vDSO** — Calls that need no privilege at all — `gettimeofday`, `clock_gettime` — are mapped into your address space and never trap.

> **Diagram:** `syscall-batching-crossings` — Writing 10,000 bytes: 1,000 syscalls or just 3. 1,000 unbuffered 10-byte writes → 1,000 crossings (about 100 µs at 100 ns each); a 4096-byte buffer → writes of 4096, 4096 and 1808 bytes → 3 crossings (about 0.3 µs).

> **Interview**
>
> **"Is a system call a context switch?"** No, and the distinction is worth being precise about. A syscall is a *mode* switch: same process, same address space, same thread, higher privilege. A context switch replaces the running process entirely — different registers, different page tables. A syscall *may* lead to a context switch if it blocks, but most do not.

### Questions

1. How much does one unbuffered write per line actually cost?

#### 1. Count the Crossings **One syscall per line**

Write 200,000 lines two ways and count the syscalls. The buffered version issues roughly `total_bytes / buffer_size` calls; the unbuffered version issues one per line. The wall-clock difference is almost entirely boundary crossings, not the disk — the data goes to the page cache either way.

```python
import os, time

N = 200_000
line = b"the quick brown fox\n"

# 1. One write() syscall per line.
t = time.perf_counter()
fd = os.open("/tmp/unbuffered", os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o644)
for _ in range(N):
    os.write(fd, line)                      # ~200,000 syscalls
os.close(fd)
print("unbuffered", round(time.perf_counter() - t, 3), "s")

# 2. Buffered: the library batches into 4-8 KB chunks (128 KB in Python 3.14+).
t = time.perf_counter()
with open("/tmp/buffered", "wb") as f:
    for _ in range(N):
        f.write(line)                       # ~1,000 syscalls
print("buffered  ", round(time.perf_counter() - t, 3), "s")
```

```bash
# Count syscalls by name for any command:
strace -c -f python3 write_test.py

# Typical shape of the output, running each half on its own.
# Note the call counts, not the times:
# % time     seconds  usecs/call     calls    errors syscall
#  98.12    0.412000          2    200000           write     <- unbuffered
#  12.40    0.002100          2       977           write     <- buffered

# Per-second syscall rate of a running process:
perf stat -e 'syscalls:sys_enter_write' -p <pid> sleep 5
```

> **Interactive animation:** `q-16-buffered-lines`

<a id="17-kernel-architectures"></a>

## 17. Kernel Architectures

### Theory

Given that some code must run privileged, how much of it should? This is the oldest live argument in the field, and the answer is a trade between performance and fault isolation.

1. ****Monolithic**** — *In kernel mode:* scheduler, memory, file systems, drivers, network stack; *Strength:* fast — everything is a function call; *Weakness:* a driver bug panics the machine; huge trusted base; *Examples:* Linux, BSD
2. ****Microkernel**** — *In kernel mode:* IPC, scheduling, address spaces — nothing else; *Strength:* drivers are restartable processes; tiny trusted base; *Weakness:* every interaction becomes message passing; *Examples:* seL4, QNX, MINIX 3
3. ****Hybrid**** — *In kernel mode:* microkernel structure, most services still privileged; *Strength:* pragmatic; *Weakness:* the vocabulary of one, the trust base of the other; *Examples:* Windows NT, XNU
4. ****Unikernel**** — *In kernel mode:* everything, but only one application; *Strength:* no protection needed, so no crossing cost; *Weakness:* no isolation at all; one app per VM; *Examples:* MirageOS, IncludeOS
5. ****Exokernel**** — *In kernel mode:* multiplexing only; abstractions live in libraries; *Strength:* applications tune their own policies; *Weakness:* hard to program; largely a research line; *Examples:* MIT Exokernel

> **Diagram:** `monolithic-vs-microkernel` — A driver bug: whole machine down, or one restart. monolithic: the driver shares the kernel address space → kernel panic; microkernel: the driver is a user process talking by messages → restart only the driver.

> **Interactive animation:** `kernel-driver-crash` — rendered by the page script in the HTML version.

Linux is monolithic but *modular*: drivers load and unload at runtime as `.ko` files. That gives the packaging convenience of a microkernel with none of the isolation — a loaded module runs with full privilege in the same address space as everything else. This is why an out-of-tree graphics driver can take down a machine that has never crashed otherwise.

> **Tip**
>
> Much of the argument has been side-stepped by a third option: move work across the boundary *safely*. `FUSE` puts file systems in user space, `DPDK` and `io_uring` move I/O out of the syscall path, and **eBPF** lets you run verified, sandboxed programs *inside* the kernel without being able to crash it. Since Linux 6.12 even the CPU scheduler can be written this way (`sched_ext`): safe extensibility without a mode switch or a kernel patch.

#### When to Use It & How to Approach Problems with It

1. **Judging a kernel design?** Ask two questions: what does each boundary crossing cost, and what breaks when one component crashes?
2. **Loading an out-of-tree driver on Linux?** Treat it as part of the kernel. It runs with full privilege and can take down the machine.
3. **Need to extend the kernel?** Look at eBPF or FUSE before writing a module. They let you add behaviour with less risk.
4. **The machine panics after a driver change?** Suspect the module first, then check which `.ko` files are loaded.

### Questions

1. A graphics driver crashes. Compare Linux with a microkernel

A buggy graphics driver crashes. What happens on Linux, and what would happen on a microkernel?

#### 1. Compare the Fault Isolation **Panic versus restart**

On Linux the driver runs in ring 0 and shares one address space with the scheduler, the file systems and everything else. A bad pointer triggers a kernel *oops*; if it happened in an interrupt handler or held a critical lock, the machine panics, and if it silently corrupted memory the crash appears later in unrelated code. On a microkernel the driver is an ordinary process: it segfaults, a supervisor restarts it, and clients see a failed request. The price is that every driver call becomes a message between processes instead of a function call. Linux narrows the gap from its own side — drivers in Rust rule out whole classes of memory bug, and eBPF code is verified before it is allowed to load.

> **Interactive animation:** `q-17-driver-fault`

<a id="18-boot-sequence"></a>

## 18. The Boot Sequence

### Theory

Everything above assumes the kernel is already running with page tables built and a scheduler ticking. Getting there is a relay race in which each stage exists only to load something more capable than itself.

> **Diagram:** `boot-relay-chain` — Booting is a relay: each stage loads a bigger one. power on → firmware (UEFI) → boot loader (GRUB) → kernel and initramfs → PID 1 (systemd).

> **Interactive animation:** `boot-sequence` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **A machine fails to start?** Find which stage was last reached: firmware, boot loader, kernel, `initramfs` or PID 1. Then look there.
2. **The kernel cannot mount the root file system?** Check that the `initramfs` holds the driver for your RAID, LVM or encrypted disk.
3. **`docker stop` waits and then kills?** Your process is probably PID 1 without a `SIGTERM` handler. Add one, as in [topic 37](#37-signals).
4. **Zombies pile up in a container?** Check that PID 1 calls `wait` on the children it inherits.

<a id="18-1-why-so-many-stages"></a>

#### 18.1 Why so many stages

Each handoff exists because of a bootstrapping problem. The CPU can only start at a fixed physical address, so something must be at that address in ROM — but ROM is small and cannot know about your disks, so it loads a boot loader. The boot loader must read a kernel from a file system, but teaching it every file system is madness, so UEFI standardises on one (FAT) and everything else is deferred. The kernel then needs drivers to reach the real root file system, which may be on RAID, LVM or encrypted storage — but those drivers live *on* that file system. Hence the **initramfs**: a compressed archive unpacked into RAM containing exactly enough to mount the real thing.

> **Key idea**
>
> The pattern — "load something smarter than me, then get out of the way" — is worth recognising because it recurs everywhere: dynamic linkers, JIT compilers, container runtimes, and the two-stage `fork`/`exec` you will meet in [topic 19](#19-process-internals-fork-exec).

<a id="18-2-pid-1"></a>

#### 18.2 PID 1

The kernel creates exactly one user-space process. Everything else on the machine is a descendant of it via `fork`. PID 1 has two duties beyond starting services: it must never exit (the kernel panics if it does), and it must **reap orphans** — when any process dies leaving children, those children are re-parented to PID 1, which must call `wait` on them or the process table fills with zombies.

> **Warning**
>
> This is a real container bug, not a curiosity. Inside a container your application *is* PID 1. If it spawns children and does not reap them, zombies accumulate; if it does not handle `SIGTERM`, `docker stop` waits ten seconds and then kills it uncleanly. Use `--init`, or `tini`, or handle signals yourself.

**Looking at the tree**

```bash
# Everything descends from PID 1.
pstree -p 1 | head -20

# What the kernel was told at boot, and what it did about it:
cat /proc/cmdline
dmesg | head -40

# The kernel's own threads have no user memory - they show in brackets.
ps -eo pid,ppid,comm | awk '$2 == 2 || $1 == 2' | head

# Orphans get re-parented to PID 1 (or to the nearest subreaper):
bash -c 'sleep 60 & echo child $!; exit' ; sleep 1 ; ps -o pid,ppid,comm -C sleep
```

### Questions

1. `docker stop` on your service always takes ten seconds and then kills it. Why?

#### 1. Handle Signals as PID 1 **Unhandled `SIGTERM` is ignored**

`docker stop` sends `SIGTERM`, waits ten seconds, then sends `SIGKILL`. Your process is PID 1 in its namespace, and the kernel treats PID 1 specially: signals whose action is still the *default* are ignored, so a `SIGTERM` nobody handles does nothing at all. The usual trigger is the shell form `CMD npm start`, where PID 1 is a shell or a package-manager wrapper that never passes the signal on to your app.

```bash
# 1. Exec form: your program itself is PID 1 and receives the signal...
#      CMD ["node", "server.js"]
#    ...and it must install a SIGTERM handler (see §37).

# 2. Or let a tiny init be PID 1. It forwards signals and reaps zombies.
docker run --init my-image

# Check who PID 1 really is inside the container:
docker exec my-container cat /proc/1/cmdline | tr '\0' ' '
```

> **Interactive animation:** `q-18-sigterm-pid1`

<a id="unit-6"></a>

## Unit 6 — Process Internals & Advanced Scheduling

Inside the PCB, fork/exec/wait edge cases, context-switch costs, thread models, classic schedulers, Linux CFS/EEVDF and NUMA.

<a id="19-process-internals-fork-exec"></a>

## 19. Process Internals: fork, exec, wait & Zombies

### Theory

In [topic 2](#2-processes) you saw the five process states and basic `fork`/`exec`. Here is what lives inside the kernel's Process Control Block (`task_struct`), why `D` (uninterruptible sleep) state cannot be killed, and the exact mechanics of `fork`, `exec`, `wait`, zombies and orphans.

A process is the unit the kernel schedules resources onto and enforces isolation between. Concretely it is a bundle of five things:

1. An **address space** — the page table that defines which memory it can reach.
2. A **thread of execution** — registers, program counter, kernel stack. (Possibly several; see [topic 21](#21-thread-models).)
3. A **file descriptor table** — small integers mapping to open files, sockets, pipes.
4. **Credentials** — user and group IDs, capabilities, namespaces, cgroup membership.
5. **Accounting and relationships** — PID, parent, children, CPU time used, signal handlers, exit status.

All of it lives in one kernel structure, the **process control block**. On Linux this is `struct task_struct`, which is several kilobytes and, characteristically, exists once for every *thread* rather than every process — threads share pointers to the address space and descriptor table instead of having their own.

```text
struct task_struct {                 // heavily simplified
    pid_t pid, tgid;                 // tgid is the "process id" userspace sees
    unsigned int __state;            // running / interruptible / uninterruptible ...
    struct mm_struct *mm;            // address space         - SHARED between threads
    struct files_struct *files;      // fd table              - SHARED between threads
    struct signal_struct *signal;    // process-wide signals  - SHARED between threads
    struct thread_struct thread;     // saved registers       - PRIVATE
    void *stack;                     // kernel stack          - PRIVATE
    struct task_struct *parent;
    struct list_head children, sibling;
    struct sched_entity se;          // the scheduler's bookkeeping
    const struct cred *cred;         // uid, gid, capabilities
    struct nsproxy *nsproxy;         // namespaces - the container knob
    ...
};
```

> **Key idea**
>
> Read that structure and the whole rest of the course is visible in outline. `mm` is [§29–34](#29-segmentation-and-fragmentation). `files` is [topic 38](#38-vfs-and-descriptors). `se` is [§22–24](#22-scheduling-metrics-and-algorithms). `signal` is [topic 37](#37-signals). `nsproxy` is [topic 44](#44-virtualisation-and-containers-internals). A process is simply the sum of those pointers.

#### When to Use It & How to Approach Problems with It

1. **Counting processes after several `fork()` calls?** Draw the tree. Each `fork` doubles every process that reaches it.
2. **A process ignores `kill`?** Check for state `D`. In uninterruptible sleep it cannot be killed until the wait ends.
3. **Zombies in the process list?** Look at the parent, not the zombie. It has not called `wait`.
4. **High load average?** Do not read it as CPU use alone. Check how many tasks are in `D` state, then see [topic 45](#45-linux-performance-debugging).

<a id="19-1-the-descriptor-table"></a>

#### 19.1 The descriptor table

A file descriptor is an index into a per-process array. That indirection is why descriptors are small integers, why they are per-process (fd 3 means different things in different processes), and why `dup2(fd, 1)` can redirect output without the program noticing: you are overwriting slot 1 of an array, and the program only ever refers to the slot.

**Inspecting a live process**

```bash
# Everything in the PCB is exposed through /proc.
ls /proc/self/                    # one directory per process
cat /proc/self/status | head -20  # state, threads, memory, uid/gid
cat /proc/self/limits             # RLIMIT_NOFILE, stack size, core size
ls -l /proc/self/fd               # the descriptor table, as symlinks
cat /proc/self/cgroup             # which cgroup - i.e. which container
ls -l /proc/self/ns               # the namespaces it belongs to

# Threads of a process, each with its own task_struct:
ls /proc/self/task
```

```python
import os

print("pid      ", os.getpid())
print("parent   ", os.getppid())
print("uid/gid  ", os.getuid(), os.getgid())
print("cwd      ", os.getcwd())
print("open fds ", sorted(int(fd) for fd in os.listdir("/proc/self/fd")))

# Descriptors are inherited across fork() and (unless CLOEXEC) across exec().
# This is exactly how shell redirection survives into a program that
# knows nothing about it. Python marks everything it opens CLOEXEC, so its
# files do NOT leak into child programs unless you ask for it.
f = open("/tmp/out", "w")
print("close-on-exec:", not os.get_inheritable(f.fileno()))   # close-on-exec: True
os.set_inheritable(f.fileno(), True)                          # now exec() keeps it
print("close-on-exec:", not os.get_inheritable(f.fileno()))   # close-on-exec: False
```

The textbook model has five states. Linux adds a couple of distinctions that matter enormously in practice.

> **Interactive animation:** `process-states` — rendered by the page script in the HTML version.

1. **`R`** — *State:* running or runnable; *Meaning:* on a CPU, or queued waiting for one; *What it tells you:* `ps` cannot distinguish the two — use run-queue length
2. **`S`** — *State:* interruptible sleep; *Meaning:* waiting for an event; signals can wake it; *What it tells you:* normal blocking: sockets, sleeps, condition variables
3. **`D`** — *State:* uninterruptible sleep; *Meaning:* in the middle of I/O; ordinary signals are ignored; *What it tells you:* almost always disk or NFS. `kill -9` usually has no effect until the I/O ends
4. **`T`** — *State:* stopped; *Meaning:* `SIGSTOP`, or under a debugger; *What it tells you:* Ctrl-Z, or someone attached `gdb`
5. **`Z`** — *State:* zombie; *Meaning:* exited; exit status not yet collected; *What it tells you:* the parent is not calling `wait`

> **Warning**
>
> **`D` state is the single most useful diagnostic in Linux.** A process stuck there is inside a driver, holding kernel resources, and normally cannot be killed — not even with `SIGKILL` — because there is no safe point to unwind from. (Newer code, including NFS, uses a *killable* variant that does accept a fatal signal.) Many processes in `D` plus a climbing load average with idle CPUs is the classic signature of a failing disk or a hung network file system. Load average on Linux counts `D` as well as `R`, which is why it can read 40 on a machine doing nothing.

<a id="19-2-what-load-average-actually-measures"></a>

#### 19.2 What load average actually measures

On most Unixes, load average is the exponentially-weighted count of processes in `R`. On Linux it is `R` *plus* `D`. So a load of 8 on an 8-core box might mean perfect saturation, or it might mean one process computing and seven stuck on a dead NFS mount. The number alone is uninterpretable; you need the breakdown.

**Decomposing load**

```bash
uptime                                   # 1, 5, 15 minute averages

# Split it: how many are runnable (r) vs blocked (b)?
vmstat 1 5

# Who exactly is in D state right now, and in which kernel function?
ps -eo pid,stat,wchan:30,comm | awk '$2 ~ /^D/'

# Pressure Stall Information - far better than load average.
# "some avg10" = % of the last 10s in which at least one task was stalled.
cat /proc/pressure/cpu
cat /proc/pressure/io
cat /proc/pressure/memory
```

Unix separates "make a new process" from "run a new program". Almost every other system combines them (Windows' `CreateProcess` takes ten parameters, one of them a structure with eighteen more fields, for exactly this reason). The separation looks wasteful and is in fact the source of most of Unix's composability.

> **Interactive animation:** `fork-exec` — rendered by the page script in the HTML version.

<a id="19-3-what-fork-copies-and-what-it-shares"></a>

#### 19.3 What `fork` copies and what it shares

1. **Memory** — *After `fork`:* logically copied, physically shared copy-on-write; *Consequence:* cheap, until the child writes a lot
2. **File descriptors** — *After `fork`:* duplicated, pointing at the *same* open file entries; *Consequence:* parent and child share the file offset
3. **Signal handlers** — *After `fork`:* copied; *Consequence:* the child inherits your handlers, which is often wrong
4. **Threads** — *After `fork`:* **only the calling thread survives**; *Consequence:* a mutex held by another thread stays locked forever
5. **Locks and buffers** — *After `fork`:* copied in whatever state they were in; *Consequence:* unflushed `stdio` output appears twice
6. **PID, parent, timers** — *After `fork`:* new; *Consequence:* the only reliable way to tell the halves apart

> **Warning**
>
> **Forking a multithreaded process is a minefield.** Only the calling thread exists in the child, but all the memory — including mutexes other threads were holding — is duplicated in place. If another thread held the `malloc` arena lock at the moment of the fork, the child deadlocks the first time it allocates. POSIX's answer is that between `fork` and `exec` you may only call *async-signal-safe* functions. In practice: fork early, before you start threads, or use `posix_spawn`, which runs none of your code in the child at all.

<a id="19-4-exec-replaces-it-does-not-create"></a>

#### 19.4 `exec` replaces, it does not create

`execve` tears down the address space and builds a new one from an executable: map the segments, set up the stack with `argv` and `envp`, load the dynamic linker, jump to the entry point. What *survives* is the interesting part: the PID, the parent relationship, open descriptors (unless marked close-on-exec), the current directory, the user IDs, and resource limits. That survival list is precisely what makes shell redirection and containers work.

**A miniature shell**

```python
import os, shlex, sys

while True:
    try:
        line = input("mini$ ").strip()
    except EOFError:
        break
    if not line:
        continue

    # Support one level of output redirection: cmd > file
    argv = shlex.split(line)
    outfile = None
    if ">" in argv:
        i = argv.index(">")
        argv, outfile = argv[:i], argv[i + 1]

    pid = os.fork()
    if pid == 0:
        # We are the child, and still running shell code - this window is
        # the entire reason fork and exec are separate calls.
        if outfile:
            fd = os.open(outfile, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o644)
            os.dup2(fd, 1)            # stdout now points at the file
            os.close(fd)
        try:
            os.execvp(argv[0], argv)  # never returns on success
        except FileNotFoundError:
            print(argv[0] + ": not found", file=sys.stderr)
        os._exit(127)                 # _exit, not exit: skip atexit handlers

    os.waitpid(pid, 0)                # reap, or accumulate zombies
```

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <fcntl.h>
#include <sys/wait.h>

int main(void) {
    char line[512];
    while (printf("mini$ "), fflush(stdout), fgets(line, sizeof line, stdin)) {
        line[strcspn(line, "\n")] = 0;
        if (!*line) continue;

        char *argv[32]; int argc = 0;
        for (char *t = strtok(line, " "); t && argc < 31; t = strtok(NULL, " "))
            argv[argc++] = t;
        argv[argc] = NULL;

        pid_t pid = fork();
        if (pid < 0) { perror("fork"); continue; }

        if (pid == 0) {                       /* child */
            execvp(argv[0], argv);
            fprintf(stderr, "%s: not found\n", argv[0]);
            _exit(127);                       /* _exit skips atexit/flush */
        }

        int status;
        waitpid(pid, &status, 0);
        if (WIFEXITED(status) && WEXITSTATUS(status))
            fprintf(stderr, "exit %d\n", WEXITSTATUS(status));
    }
    return 0;
}
```

<a id="19-5-zombies-and-orphans"></a>

#### 19.5 Zombies and orphans

- **Zombie** — Child died, parent alive but not calling `wait`. Memory is freed but the PCB and exit status remain. Leaks process table entries; you cannot `kill` a zombie because it is already dead.
- **Orphan** — Parent died first. The child is re-parented to PID 1 (or the nearest `PR_SET_CHILD_SUBREAPER` ancestor), which reaps it. Harmless.
- **The fix** — Either `wait` properly, or handle `SIGCHLD`, or explicitly set `SIGCHLD` to `SIG_IGN` so the kernel reaps for you.

> **Diagram:** `zombie-vs-orphan` — Zombie or orphan: who exited first?. child exits while the parent never calls `wait` → zombie (state Z); parent exits first → child is adopted by PID 1 → PID 1 reaps it.

<a id="19-6-from-file-to-running-program-elf-and-the-dynamic-linker"></a>

#### 19.6 From file to running program: ELF and the dynamic linker

`exec` does not copy an executable into memory. It reads the **ELF** header, which lists *segments*, and maps each one with the right permissions: code read-execute, constants read-only, data read-write. Pages are then loaded on demand ([topic 31](#31-demand-paging-and-mmap)). For most programs that is only half the job, because `printf` is not in the file; it lives in `libc.so`.

1. **The kernel maps two files** — your program, and the *interpreter* named inside it, `ld-linux.so`. It starts the interpreter first.
2. **The dynamic linker** reads the list of needed libraries, finds each one (`RPATH`, `LD_LIBRARY_PATH`, then the system cache) and maps it.
3. **Relocation** — it fills in the addresses that were unknown at build time, stored in a table called the **GOT**. Calls into libraries go through small stubs, the **PLT**, which jump via that table.
4. **It jumps to your entry point**, which sets up the C runtime and finally calls `main`.

> **Diagram:** `exec-dynamic-linking` — Running a program: the linker goes first, main() later. `exec` → kernel maps the program and `ld-linux.so` → linker maps `libc.so` → fills the GOT → entry point → `main`; a `printf` call goes app → PLT → GOT → libc.

Because a library's code is read-only and file-backed, one physical copy serves every process that uses it. That is the reason shared libraries exist, along with being able to patch OpenSSL once instead of rebuilding every program.

**Looking inside a binary**

```bash
file /bin/ls                      # dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2
ldd /bin/ls                       # which libraries, and where they were found
readelf -l /bin/ls | grep LOAD    # the segments the kernel will map

# "No such file or directory" for a file that plainly EXISTS usually means its
# interpreter is missing - for example a glibc binary in an Alpine (musl) image:
readelf -l ./app | grep interpreter

# Watch the linker search:
LD_DEBUG=libs ./app 2>&1 | head
```

> **Tip**
>
> A **static** binary carries its libraries inside it, so it has no interpreter and no dependencies. That is why Go services can ship in an empty `FROM scratch` image. The price is that a security fix in a library means rebuilding every program that contains it.

### Questions

1. How many processes and lines come from `fork(); fork(); fork();`?

How many processes exist after `fork(); fork(); fork();`, and how many lines does it print if each then prints one?

#### 1. Double on Every Fork **Eight of each**

Eight of each. Every `fork` returns in *every* process that reached it, so the count doubles each time: 1 → 2 → 4 → 8, seven of them new. In general `n` consecutive forks give `2ⁿ` processes. The follow-up trap is `fork() && fork()`: the child of the first call gets `0`, so it skips the second. Only the original parent forks again, which leaves 3 processes, not 4.

```python
import os, sys

for _ in range(3):
    os.fork()                       # every live process runs this line

os.write(1, b"x")                   # one byte from each process
try:
    while True:
        os.wait()                   # reap our children, whoever we are
except ChildProcessError:
    pass
# xxxxxxxx
```

> **Interactive animation:** `q-19-three-forks`

<a id="20-context-switching"></a>

## 20. Context Switching

### Theory

A context switch is the mechanism that makes the CPU illusion possible: save enough state that a process can be resumed later as though nothing happened, then load somebody else's.

> **Interactive animation:** `context-switch` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Throughput drops as you add threads?** Check the involuntary switch count. A high one means more runnable threads than cores.
2. **Many voluntary switches?** Those are tasks that block on their own, usually waiting on I/O. That alone is often fine.
3. **Estimating the cost?** Count more than the 1 to 5 µs of saving state. Cold caches and TLB often cost more.
4. **Sizing a thread pool to cut switching?** Start from the rules in [topic 21](#21-thread-models).

<a id="20-1-what-gets-saved"></a>

#### 20.1 What gets saved

1. **Hardware, automatically** — program counter, flags, stack pointer, privilege level. Pushed by the trap itself.
2. **Kernel, explicitly** — general-purpose registers into the PCB.
3. **Vector state** — floating-point and SIMD registers (AVX-512 state alone is over 2 KB), saved with `xsave`. Kernels used to do this *lazily*, only when the next task touched them, until 2018's LazyFP attack showed that the stale registers could be read speculatively. Linux now switches them eagerly.
4. **Address space** — write the new page-table base to `cr3`. This is the expensive part.

<a id="20-2-the-cost-you-cannot-see"></a>

#### 20.2 The cost you cannot see

The direct cost is 1–5 µs. The indirect cost is usually larger and never appears in a profiler as "context switch": the incoming process finds L1, L2 and the TLB full of the outgoing process's data, and stalls on misses for thousands of cycles while they refill. Before **PCID** tagging, every `cr3` write flushed the entire TLB; with PCIDs entries survive, but caches still cool down.

> **Diagram:** `context-switch-hidden-cost` — A switch costs more than the save and load. A runs warm → save A, load B (1-5 µs) → B stalls on cache and TLB misses (often the larger cost) → B is warm again.

- **Voluntary switch** — The process blocked — it gave up the CPU. High counts mean I/O-bound work, which is usually fine.
- **Involuntary switch** — The process was preempted. High counts mean more runnable threads than cores: the classic symptom of an oversized thread pool.

### Questions

1. Measure the cost of a switch, and show why oversubscription hurts.

#### 1. Measure Switches With Pipes **Two switches per message**

Two processes ping-ponging a byte through a pipe force one switch per message. Divide the total time by twice the message count and you have a switch, plus two syscalls. Then run more CPU-bound threads than cores and watch `nivcsw` — involuntary switches — climb while throughput falls.

```python
import os, time, resource

N = 20_000
r1, w1 = os.pipe()          # parent -> child
r2, w2 = os.pipe()          # child  -> parent

if os.fork() == 0:
    os.close(w1); os.close(r2)
    for _ in range(N):
        os.read(r1, 1)
        os.write(w2, b"x")
    os._exit(0)

os.close(r1); os.close(w2)
start = time.perf_counter()
for _ in range(N):
    os.write(w1, b"x")
    os.read(r2, 1)
elapsed = time.perf_counter() - start
os.wait()

# Each round trip = 2 switches + 4 syscalls.
print(f"{elapsed / (2 * N) * 1e6:.2f} µs per switch (incl. syscalls)")

u = resource.getrusage(resource.RUSAGE_SELF)
print("voluntary  ", u.ru_nvcsw)      # we blocked and yielded
print("involuntary", u.ru_nivcsw)     # we were preempted
```

```bash
# System-wide switch rate ('cs' column):
vmstat 1 5

# Per-process, split into voluntary and involuntary:
pidstat -w -p <pid> 1 5

# Direct measurement with perf:
perf stat -e context-switches,cpu-migrations,page-faults ./your-program

# Who is being migrated between cores? Migration is a switch plus a
# guaranteed cold cache on the destination.
perf sched latency --sort max
```

> **Interactive animation:** `q-20-pipe-pingpong`

<a id="21-thread-models"></a>

## 21. Thread Models & Implementation

### Theory

A process conflates a resource container with a unit of execution. Threads separate them: one container, many units.

> **Interactive animation:** `threads` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **CPU-bound work?** Start with about as many threads as cores.
2. **Blocking I/O?** Start from cores × (1 + wait time / compute time). For very many connections, use an event loop instead.
3. **Coroutines or virtual threads in use?** Look for a blocking call. It holds the whole carrier thread.
4. **File reads slow down when you hash passwords?** Suspect one shared pool. Keep CPU work and blocking calls from filling the same workers.

<a id="21-1-the-three-models"></a>

#### 21.1 The three models

1. ****Many-to-one** (user threads)** — *Mapping:* N user threads on 1 kernel thread; *Switch cost:* a function call — nanoseconds; *Fatal flaw:* one blocking syscall blocks all of them; no parallelism
2. ****One-to-one** (kernel threads)** — *Mapping:* 1 : 1; *Switch cost:* a full context switch; *Fatal flaw:* each thread costs kernel memory; thousands are expensive
3. ****Many-to-many** (hybrid)** — *Mapping:* N user threads on M kernel threads; *Switch cost:* cheap in the common case; *Fatal flaw:* complex; needs a runtime scheduler

> **Diagram:** `thread-mapping-models` — How user threads map onto kernel threads. many-to-one: U1-U3 → K1; one-to-one: each U → its own K; many-to-many: U1-U4 → K1 and K2.

Linux, Windows and macOS all use one-to-one — the kernel schedules every thread. Language runtimes then build many-to-many on top: **goroutines**, Java's virtual threads, and every `async`/`await` system are user-level schedulers multiplexing many logical tasks onto a small pool of OS threads. The recurring bug in all of them is the same: *a blocking call in a coroutine blocks the whole carrier thread*, which is the many-to-one flaw resurfacing.

> **Key idea**
>
> On Linux the distinction between process and thread barely exists in the kernel. Both are created by `clone()`; the flags decide what is shared. `fork()` is `clone()` with nothing shared; `pthread_create()` is `clone()` with `CLONE_VM | CLONE_FILES | CLONE_SIGHAND | CLONE_THREAD`. Everything in between is legal — and that is exactly how containers are built, by adding namespace flags to the same call.

<a id="21-2-how-many-threads"></a>

#### 21.2 How many threads

- **CPU-bound** — Threads ≈ cores. More only adds switching and cache pollution.
- **I/O-bound, blocking** — Threads ≈ cores × (1 + wait time / compute time). A task waiting 90% of the time supports about ten threads per core.
- **I/O-bound, many connections** — Do not use threads for concurrency at all — use an event loop. 10,000 connections is 10,000 stacks otherwise.
- **The anti-pattern** — One unbounded thread pool shared by CPU work and blocking calls. The blocking calls occupy every thread and the CPU work never runs.

**Threads vs processes, measured**

```python
import os, time, threading, multiprocessing

def spin(n=5_000_000):
    x = 0
    while x < n:
        x += 1

def timed(label, fn):
    t = time.perf_counter()
    fn()
    print(f"{label:22} {time.perf_counter() - t:.2f}s")

timed("serial", lambda: [spin() for _ in range(4)])

def with_threads():
    ts = [threading.Thread(target=spin) for _ in range(4)]
    [t.start() for t in ts]; [t.join() for t in ts]

def with_processes():
    ps = [multiprocessing.Process(target=spin) for _ in range(4)]
    [p.start() for p in ps]; [p.join() for p in ps]

timed("4 threads", with_threads)     # no faster in CPython: the GIL
timed("4 processes", with_processes) # ~3-4x faster on 4+ cores
# serial                 0.44s
# 4 threads              0.44s      <- a free-threaded build (3.13t+) does scale
# 4 processes            0.13s

# The lesson generalises beyond Python: threads help only when the
# runtime AND the workload both allow real parallelism.
print("cores:", os.cpu_count())
```

```c
#define _GNU_SOURCE
#include <stdio.h>
#include <sched.h>
#include <pthread.h>
#include <unistd.h>

/* Thread-local storage: per-thread data with no locking at all.
   Anything you can keep here costs nothing to synchronise. */
static __thread long local_count = 0;

static void *work(void *arg) {
    /* Pin this thread to one core BEFORE the work starts, so it never
       migrates and its caches stay warm. */
    cpu_set_t set;
    CPU_ZERO(&set);
    CPU_SET((long)arg % sysconf(_SC_NPROCESSORS_ONLN), &set);
    pthread_setaffinity_np(pthread_self(), sizeof set, &set);

    for (long i = 0; i < 10000000; i++) local_count++;   /* no lock needed */
    return (void *)local_count;
}

int main(void) {
    pthread_t t[4];
    long total = 0;
    for (long i = 0; i < 4; i++) pthread_create(&t[i], NULL, work, (void *)i);
    for (int i = 0; i < 4; i++) {
        void *r; pthread_join(t[i], &r); total += (long)r;
    }
    printf("%ld\n", total);          /* 40000000 */
    return 0;
}
```

### Questions

1. Why does `crypto.pbkdf2` slow down unrelated file reads in Node.js?

Your Node.js service hashes passwords with `crypto.pbkdf2`. Under load, unrelated file reads become slow. Why?

#### 1. Watch the Pool Saturate **Four workers by default**

JavaScript runs on one thread, but `fs`, `dns.lookup`, `zlib` and the async `crypto` calls are handed to libuv's pool of worker threads — **four** by default. Four slow hashes occupy all four, so a `readFile` that needs 50 µs waits behind them. This is the shared-pool anti-pattern above in its most common disguise. Move CPU-heavy work to its own `worker_threads` pool, or raise `UV_THREADPOOL_SIZE` towards the core count. Network sockets are not affected: they go through `epoll`, not the pool.

```javascript
const crypto = require("node:crypto");
const start = performance.now();

// pbkdf2 runs on libuv's worker threads, which number FOUR by default.
for (let i = 1; i <= 8; i++) {
    crypto.pbkdf2("pw", "salt", 400_000, 64, "sha512", () =>
        console.log(`job ${i} done at ${Math.round(performance.now() - start)} ms`));
}
// With 4+ cores, jobs 1-4 finish together (~185 ms here) and jobs 5-8 need as
// long again (~370 ms): the second four were QUEUED, not running.
//   UV_THREADPOOL_SIZE=8 node pool.js   -> one wave, if you have 8 cores
```

> **Interactive animation:** `q-21-libuv-pool`

<a id="22-scheduling-metrics-and-algorithms"></a>

## 22. Scheduling Metrics & Classic Algorithms

### Theory

Before comparing algorithms you need to be able to say what "better" means, because the goals conflict and no scheduler optimises all of them.

1. ****Turnaround time**** — *Definition:* completion − arrival; *Matters for:* batch jobs, builds, analytics
2. ****Waiting time**** — *Definition:* turnaround − CPU time actually used; *Matters for:* the scheduler's own efficiency
3. ****Response time**** — *Definition:* first dispatch − arrival; *Matters for:* anything interactive; this is what "feels fast"
4. ****Throughput**** — *Definition:* jobs completed per unit time; *Matters for:* servers, queues
5. ****Fairness**** — *Definition:* equal shares to equal-weight tasks; *Matters for:* multi-tenant machines
6. ****Predictability**** — *Definition:* bounded worst case; *Matters for:* real-time: a late answer is a wrong answer

> **Key idea**
>
> Turnaround and response time pull in opposite directions. Minimising turnaround means running a job to completion without interruption; minimising response time means chopping everything into small slices so nothing waits long to start. Interactive systems choose response time and pay for it in context switches — which is why a desktop feels smooth while compiling, and why a batch cluster is configured completely differently.

#### When to Use It & How to Approach Problems with It

1. **Before you pick a policy:** say what better means. Turnaround time and response time pull in opposite directions.
2. **A short job waits behind a long one?** That is the convoy effect of FCFS. Try round robin or a shortest-job policy.
3. **Mix of I/O-bound and CPU-bound jobs?** Favour the I/O-bound ones. They give the CPU back quickly and keep devices busy.
4. **Solving by hand?** Draw the timeline for each policy on the same arrivals, then compute the waits. See [topic 4](#4-cpu-scheduling) for the basic picture.

<a id="22-1-the-two-workload-shapes"></a>

#### 22.1 The two workload shapes

Real processes alternate between CPU bursts and I/O waits, and the *ratio* is what a good scheduler exploits. An **I/O-bound** process computes for a few hundred microseconds then blocks; a **CPU-bound** process runs until preempted. Boosting the I/O-bound one is nearly free — it will hand the CPU back almost immediately — and keeps devices busy. Every practical scheduler since the 1960s does some version of this.

> **Diagram:** `cpu-bound-vs-io-bound` — The I/O-bound job gives the CPU back almost at once. CPU-bound: computes until preempted; I/O-bound: run → wait → run → wait, so give it priority.

Change the picking rule and nothing else, and the same jobs produce very different numbers. Step through each policy below on identical input.

> **Interactive animation:** `scheduling` — rendered by the page script in the HTML version.

<a id="22-2-first-come-first-served"></a>

#### 22.2 First-come first-served

Run jobs in arrival order, to completion. Non-preemptive, trivially fair, impossible to starve — and terrible for average waiting time because of the **convoy effect**: one long job at the head delays everyone behind it, including short jobs that would have finished instantly. Worse, the I/O-bound jobs stuck behind it leave the devices idle while they wait.

<a id="22-3-shortest-job-first-and-its-preemptive-twin"></a>

#### 22.3 Shortest job first, and its preemptive twin

SJF is *provably optimal* for average waiting time when all the jobs are available at the start — an exchange argument shows any other order can be improved by swapping an adjacent longer-before-shorter pair. SRTF, its preemptive version, stays optimal even when jobs arrive over time. Both are unimplementable for two reasons: you cannot know a job's burst length in advance, and a steady stream of short jobs starves the long ones forever.

Real systems *estimate* the next burst from history with an exponential average:

```text
τ(n+1) = α · t(n) + (1 − α) · τ(n)

t(n) = the burst that just happened
τ(n) = what we predicted last time
α    = 0.5 typically — recent history counts, old history decays

This is just an EWMA, and it is the same idea behind TCP's RTT estimate.
```

<a id="22-4-round-robin"></a>

#### 22.4 Round robin

FCFS plus preemption: each job gets one quantum, then goes to the back of the queue. The response-time guarantee is what makes a machine feel alive — with `n` jobs and quantum `q`, nobody waits more than `(n−1)·q` to start.

Choosing `q` is the whole art. Too large and it degenerates to FCFS. Too small and switching overhead dominates: with a 5 µs switch and a 50 µs quantum you spend 10% of the machine on bookkeeping. The rule of thumb is that **80% of bursts should finish within one quantum**, which lands you at the 1–10 ms range every real system uses.

<a id="22-5-priority-scheduling"></a>

#### 22.5 Priority scheduling

Run the highest-priority runnable job. Simple, and it starves everything at the bottom the moment the machine is busy. The standard fix is **ageing**: increase a job's priority the longer it waits, so anything ignored long enough eventually rises to the top.

> **Warning**
>
> **Priority inversion** is the failure mode that priority scheduling introduces. A low-priority thread holds a lock that a high-priority thread needs; a medium-priority thread preempts the low one; the high-priority thread is now blocked behind a thread with lower priority than itself, indefinitely. This is not theoretical — it nearly ended the Mars Pathfinder mission in 1997, which kept resetting until JPL enabled **priority inheritance** remotely. The fix: while a low-priority thread holds a lock a high-priority thread wants, it temporarily inherits the higher priority.

> **Diagram:** `priority-inversion-lanes` — Priority inversion: medium work delays the high thread. L locks → H blocks on the lock → M preempts L → H waits until M stops and L unlocks; fix: priority inheritance.

### Questions

1. Implement the four policies and compare them on one workload.

#### 1. One Scheduler, Four Pickers **Only one line differs**

The point of writing this out is to see how little code separates them: everything is identical except the line that picks from the ready queue.

```python
from dataclasses import dataclass

@dataclass
class Job:
    name: str; arrive: int; burst: int; prio: int = 0
    left: int = 0; done: int = 0

def run(policy, spec, quantum=2):
    jobs = [Job(*j, left=j[2]) for j in spec]
    ready, t, timeline, admitted = [], 0, [], set()

    def admit():
        for j in jobs:
            if j.arrive <= t and j.name not in admitted:
                admitted.add(j.name); ready.append(j)

    while any(j.left for j in jobs):
        admit()
        if not ready:
            timeline.append("."); t += 1; continue

        if policy == "fcfs" or policy == "rr":
            job = ready.pop(0)
        elif policy == "sjf":
            job = ready.pop(min(range(len(ready)), key=lambda i: ready[i].left))
        else:                                   # priority: lower is better
            job = ready.pop(min(range(len(ready)), key=lambda i: ready[i].prio))

        slice_ = min(quantum, job.left) if policy == "rr" else job.left
        timeline += [job.name] * slice_
        job.left -= slice_; t += slice_
        admit()                                 # arrivals during the slice
        (ready.append(job) if job.left else setattr(job, "done", t))

    wait = [j.done - j.arrive - j.burst for j in jobs]
    return "".join(timeline), sum(wait) / len(wait)

spec = [("P1", 0, 4, 2), ("P2", 1, 3, 1), ("P3", 2, 3, 3), ("P4", 3, 2, 1)]
for p in ("fcfs", "sjf", "rr", "priority"):
    line, avg = run(p, spec)
    print(f"{p:9} {line}  avg wait {avg:.2f}")
# fcfs      P1P1P1P1P2P2P2P3P3P3P4P4  avg wait 3.75
# sjf       P1P1P1P1P4P4P2P2P2P3P3P3  avg wait 3.25
# rr        P1P1P2P2P3P3P1P1P4P4P2P3  avg wait 5.75
# priority  P1P1P1P1P2P2P2P4P4P3P3P3  avg wait 3.50
```

```javascript
function run(policy, spec, quantum = 2) {
    const jobs = spec.map(([name, arrive, burst, prio]) =>
        ({ name, arrive, burst, prio, left: burst, done: 0, in: false }));
    const ready = [], timeline = [];
    let t = 0;

    const admit = () => jobs.forEach((j) => {
        if (!j.in && j.arrive <= t) { j.in = true; ready.push(j); }
    });
    const takeMin = (key) =>                    // first job with the smallest key
        ready.splice(ready.reduce((best, j, i) => (j[key] < ready[best][key] ? i : best), 0), 1)[0];

    while (jobs.some((j) => j.left)) {
        admit();
        if (!ready.length) { timeline.push("."); t++; continue; }

        const job = policy === "sjf" ? takeMin("left")        // the ONLY line
            : policy === "priority" ? takeMin("prio")         // that differs
            : ready.shift();                                  // fcfs and rr

        const slice = policy === "rr" ? Math.min(quantum, job.left) : job.left;
        for (let i = 0; i < slice; i++) timeline.push(job.name);
        job.left -= slice; t += slice;
        admit();                                              // arrivals during the slice
        if (job.left) ready.push(job); else job.done = t;
    }
    const wait = jobs.reduce((sum, j) => sum + j.done - j.arrive - j.burst, 0);
    return [timeline.join(""), (wait / jobs.length).toFixed(2)];
}

const spec = [["1", 0, 4, 2], ["2", 1, 3, 1], ["3", 2, 3, 3], ["4", 3, 2, 1]];
for (const p of ["fcfs", "sjf", "rr", "priority"]) {
    const [line, avg] = run(p, spec);
    console.log(p.padEnd(9), line, " avg wait", avg);
}
// fcfs      111122233344  avg wait 3.75
// sjf       111144222333  avg wait 3.25
// rr        112233114423  avg wait 5.75
// priority  111122244333  avg wait 3.50
```

```bash
# Linux exposes several scheduling policies. SCHED_OTHER (CFS/EEVDF) is
# the default; the others are real-time and outrank it entirely.
chrt -m                       # list policies and their priority ranges

chrt -f 50 ./latency-critical # SCHED_FIFO: runs until it blocks or yields
chrt -r 50 ./latency-critical # SCHED_RR:   same, but round-robins at equal prio
chrt -o -p 0 $$               # back to SCHED_OTHER

# Niceness only affects SCHED_OTHER weight - it is not a priority.
nice -n 19 ./background-job
renice -n -5 -p <pid>         # negative nice needs privilege

# What is this process actually running under?
chrt -p <pid>
```

> **Interactive animation:** `q-22-four-policies`

<a id="23-mlfq-and-linux-cfs-eevdf"></a>

## 23. MLFQ and the Linux Scheduler (CFS / EEVDF)

### Theory

Every algorithm in [topic 22](#22-scheduling-metrics-and-algorithms) needs information you do not have. The **multilevel feedback queue** is the classic answer: *learn* each job's behaviour by watching it.

1. Several queues, each with a priority and its own quantum. Higher priority, shorter quantum.
2. New jobs enter at the **top** — optimism: assume it is short and interactive.
3. A job that uses its whole quantum is demoted a level. It has revealed itself as CPU-bound.
4. A job that blocks before the quantum expires stays where it is. It is interactive; keep it fast.
5. Periodically **boost everything to the top**. This prevents starvation and copes with a job that changes phase.

Rule 5 is not optional. Without it, a long-running job that becomes interactive stays stuck at the bottom, and a program can game the system by yielding just before its quantum expires to stay at the top forever.

> **Diagram:** `mlfq-demotion-levels` — MLFQ learns: the CPU hog sinks, the short job stays up. job A uses its full quantum → Q0 → Q1 → Q2; job B blocks early and stays in Q0; a periodic boost moves everything back to Q0.

#### When to Use It & How to Approach Problems with It

1. **Two tasks should not get equal CPU?** Change their nice values. The weight decides each share when both want the same core.
2. **Nice seems to do nothing?** Check whether the tasks really compete. A share matters only when both are runnable.
3. **Designing a queue scheduler?** Demote jobs that use the whole quantum, keep those that block early, and boost all of them now and then.
4. **Explaining why a task ran next?** Under CFS, compare `vruntime`: the smallest runs first.

<a id="23-1-cfs-fairness-instead-of-priorities"></a>

#### 23.1 CFS: fairness instead of priorities

Linux replaced heuristic priority juggling with a single idea. Track `vruntime` — virtual runtime — for every task: the CPU time it has received, divided by its weight. Always run the task with the smallest `vruntime`. That is the entire algorithm.

- **No fixed quantum** — The slice is `period / nr_running`, so with more tasks everyone gets shorter turns and latency stays bounded (down to a minimum slice, below which switching would dominate).
- **Nice becomes weight** — Each nice level changes weight by ~1.25×, so nice 0 versus nice 5 is roughly a 3:1 CPU split rather than an absolute ordering.
- **Sleepers get a bonus** — A waking task's `vruntime` is clamped near the minimum so it runs almost immediately — this is what makes interactive tasks feel instant without any "interactivity heuristic".
- **Red-black tree** — Tasks are ordered by `vruntime`; picking the next one is the leftmost node, `O(log n)` to update and `O(1)` to read.
- **Group scheduling** — Fairness applies per cgroup first, then within it. That is what container CPU *shares* (`cpu.weight`) are. A CPU *limit* (`cpu.max`) is a separate mechanism: a quota per period that freezes the whole group once it is spent, even on an idle machine.

> **Tip**
>
> Since Linux 6.6, CFS has been replaced by **EEVDF** (Earliest Eligible Virtual Deadline First). It keeps `vruntime` fairness but adds a per-task deadline derived from a requested latency, so a task can ask for shorter, more frequent slices without asking for a larger *share*. In other words: latency and throughput become separate knobs, which CFS conflated. Two more recent changes are worth knowing: Linux 6.12 merged full real-time preemption (`PREEMPT_RT`), and `sched_ext`, which lets you load a custom scheduler written in eBPF.

<a id="23-2-real-time-classes"></a>

#### 23.2 Real-time classes

Linux runs several scheduling classes in strict order: `SCHED_DEADLINE` beats `SCHED_FIFO` and `SCHED_RR`, which beat everything in the fair class. Inside that class sit `SCHED_OTHER` (the default), `SCHED_BATCH` (the same share, but it does not preempt others when it wakes) and `SCHED_IDLE` (a tiny weight, for work that should only use spare time). A `SCHED_FIFO` task runs until it blocks or yields — so an infinite loop at real-time priority will hang that core, which is why the kernel reserves 5% of the time for non-real-time work by default.

> **Interview**
>
> **"What is the difference between nice and real-time priority?"** Nice is a *weight* within the fair-share class: a nice −20 task gets a bigger slice but a nice 19 task still runs. Real-time priority is *absolute*: a `SCHED_FIFO` task at priority 1 completely starves every `SCHED_OTHER` task regardless of their nice values. They are not two ends of one scale.

<a id="23-3-watching-fairness-happen"></a>

#### 23.3 Watching fairness happen

The animation runs the real rule on two tasks with different weights. Watch the bill, not the clock: both tasks run for the same 1 ms at a time, but the lighter one is charged three times as much for it.

> **Interactive animation:** `vruntime` — rendered by the page script in the HTML version.

### Questions

1. How do tasks at nice 0 and nice 5 split one core, and why?

Two CPU-bound tasks share one core, one at nice 0 and one at nice 5. What split do they get, and why?

#### 1. Share by Task Weight **Roughly 75% and 25%**

Roughly 75% and 25%. Nice values map to weights — 1024 for nice 0, 335 for nice 5 — and a fair scheduler shares the CPU in proportion to weight: `1024 / (1024 + 335) ≈ 75%`. The mechanism is simply that the lighter task's `vruntime` advances about three times faster for the same real time, so it stops being the smallest sooner. Note what nice does *not* do: if the nice 0 task sleeps, the nice 5 task gets the whole core.

```javascript
// CFS in miniature: run whoever has the smallest vruntime, then charge them
// for the time - scaled DOWN by their weight.
const WEIGHT = { "nice 0": 1024, "nice 5": 335 };     // from the kernel's own table
const tasks = Object.entries(WEIGHT).map(([name, weight]) =>
    ({ name, weight, vruntime: 0, cpu: 0 }));

for (let ms = 0; ms < 1000; ms++) {
    const next = tasks.reduce((a, b) => (b.vruntime < a.vruntime ? b : a));
    next.cpu += 1;                                    // it really ran for 1 ms
    next.vruntime += 1024 / next.weight;              // but is billed by weight
}

for (const t of tasks) {
    console.log(t.name, "cpu:", t.cpu, "ms  vruntime:", t.vruntime.toFixed(0));
}
// nice 0 cpu: 753 ms  vruntime: 753
// nice 5 cpu: 247 ms  vruntime: 755      <- a 3:1 CPU split, equal vruntime
```

> **Interactive animation:** `q-23-nice-split`

<a id="24-multiprocessor-scheduling"></a>

## 24. Multiprocessor & NUMA Scheduling

### Theory

With several cores, a new question appears: *where* should a task run, not just *when*. The naive answer — one global run queue protected by a lock — collapses at scale, because every scheduling decision on every core contends for one cache line.

- **Single global queue** — Perfect load balance, and a lock that every core hits thousands of times a second. Also destroys cache affinity: a task lands on a random core each time.
- **Per-CPU queues** — No contention on the common path, and tasks naturally stay on one core. Needs periodic **load balancing** to move work from busy queues to idle ones.

Every modern kernel uses per-CPU queues plus balancing, and the balancing is where the subtlety lives. Migrating a task costs a guaranteed cold cache on the destination, so the balancer must weigh imbalance against migration cost — and must understand the machine's topology.

#### When to Use It & How to Approach Problems with It

1. **A service is slow on a two-socket machine?** Check remote memory access first, then lock contention and pool sizes.
2. **Designing a task queue for many cores?** Give each core its own queue and balance between them. One global queue fights over its lock.
3. **Thinking of pinning a task?** Weigh the warm cache you keep against a busy core you cannot leave.
4. **Counters on different cores slow each other?** See [topic 35](#35-cpu-caches-and-coherence) on shared cache lines.

<a id="24-1-affinity-topology-and-numa"></a>

#### 24.1 Affinity, topology and NUMA

> **Diagram:** `numa-two-sockets` — A task moved to the other socket finds its memory far away. Same socket: shared L3, only L1/L2 go cold, local DRAM about 100 ns. Moved across sockets: every cache is cold and its memory on DRAM 0 is now remote, about 150-200 ns. Linux balances eagerly inside a scheduling domain, reluctantly across sockets.

On a **NUMA** machine memory is attached to sockets, so a task moved across sockets keeps accessing memory that is now remote — permanently slower until the pages are migrated too. Linux therefore has *scheduling domains* mirroring the topology and balances aggressively within a domain, reluctantly across one.

> **Interactive animation:** `load-balancing` — rendered by the page script in the HTML version.

**Controlling placement**

```bash
# What does the machine actually look like?
lscpu | grep -E 'NUMA|Socket|Core|Thread|L1|L2|L3'
numactl --hardware

# Pin a process to specific CPUs (hard affinity).
taskset -c 0-3 ./worker
taskset -pc <pid>                 # inspect or change a running process

# Keep a process and its memory on one NUMA node.
numactl --cpunodebind=0 --membind=0 ./database

# Is a workload suffering from remote memory?
numastat -p <pid>                 # numa_miss / numa_foreign should be low
perf stat -e node-loads,node-load-misses ./worker

# How often are tasks being bounced between cores?
perf stat -e cpu-migrations ./worker
```

```python
import os

print("visible cpus:", os.cpu_count())
print("allowed cpus:", sorted(os.sched_getaffinity(0)))

# Pin this process to cores 0 and 1. Useful for latency-sensitive work
# and for benchmarks that must not be perturbed by migration.
os.sched_setaffinity(0, {0, 1})
print("after pinning:", sorted(os.sched_getaffinity(0)))

# In a container, os.cpu_count() reports the HOST's core count while the
# cgroup quota may allow far less. Sizing a thread pool from cpu_count()
# inside a container is a classic and expensive mistake.
try:
    quota, period = open("/sys/fs/cgroup/cpu.max").read().split()
    if quota != "max":                       # "max" = no limit
        print("cgroup cpu limit:", int(quota) / int(period), "cores")
except FileNotFoundError:
    pass                                     # not cgroup v2
```

### Questions

1. A service slows down on a 2-socket, 64-core machine. What first?

A service gets slower after moving from an 8-core machine to a 2-socket, 64-core one. What do you check first?

#### 1. Check Memory, Locks, Pools **Remote memory first**

Three things, in this order. **Remote memory:** if threads run on both sockets but the heap was first touched on one, half of all misses cross the interconnect — `numastat -p` shows it. **Shared cache lines:** a lock or counter bouncing between 64 cores costs far more than between 8, and more still across sockets. **Pool sizing:** thread pools derived from the core count just grew eightfold, and so did contention. A quick experiment separates them: run `numactl --cpunodebind=0 --membind=0 ./service`. If one socket is *faster* than two, the problem is locality or sharing, not a lack of CPU.

> **Interactive animation:** `q-24-two-socket-slowdown`

<a id="unit-7"></a>

## Unit 7 — Concurrency Internals & Classic Problems

Atomics, memory ordering, spinlocks and futexes, semaphores and condition variables, classic concurrency patterns and deadlock algorithms.

<a id="25-locks-internals"></a>

## 25. Locks Under the Hood

### Theory

In [topic 8](#8-synchronisation) you used mutexes to stop data races. Here is why races happen at the CPU instruction and memory-ordering level, and how hardware atomics, spinlocks, and Linux `futex` build real locks.

Concurrency is about *structure* — several logical activities in flight. Parallelism is about *execution* — several things happening at the same instant. You can have concurrency on one core, and the bugs are identical either way, because both allow interleavings your sequential reasoning did not consider.

> **Interactive animation:** `race-condition` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Using a plain flag or C `volatile` between threads?** Replace it with `_Atomic` or `std::atomic`, which also set the ordering.
2. **A value read by another thread looks stale?** Suspect reordering or visibility, not only a lost update.
3. **Building your own lock?** Check mutual exclusion first, then whether every waiter gets in. In real code, use the library mutex.
4. **Lock mostly free?** A futex-based mutex stays in user space then. Measure contention before replacing it with a spinlock.

<a id="25-1-three-reasons-your-source-lies-to-you"></a>

#### 25.1 Three reasons your source lies to you

1. **Non-atomicity.** `counter++` is load, add, store. A preemption between any two loses an update.
2. **Reordering.** The compiler and the CPU both reorder memory operations that appear independent. Thread A's write to `data` may become visible *after* its write to `ready`, so thread B sees `ready == true` and stale data.
3. **Visibility.** Each core has its own store buffer and caches. A write is not instantly visible elsewhere; without a barrier there is no guarantee about *when* it becomes so.

> **Warning**
>
> This is why `volatile` in C does **not** make code thread-safe. It prevents the compiler caching a value in a register — nothing more. It emits no memory barrier and provides no atomicity. Use `_Atomic` / `std::atomic` / `java.util.concurrent`, which specify ordering as well as indivisibility. (Java's `volatile` is a different keyword with different, stronger semantics — do not carry the intuition across languages.)

<a id="25-2-what-a-correct-solution-must-guarantee"></a>

#### 25.2 What a correct solution must guarantee

1. **Mutual exclusion** — at most one thread in the critical section.
2. **Progress** — if nobody is inside, someone waiting must get in; the decision cannot be postponed indefinitely by threads outside the section.
3. **Bounded waiting** — a thread cannot be overtaken unboundedly many times.

Peterson's algorithm satisfies all three using only loads and stores, which is a lovely proof that locks do not *require* hardware support. It is also useless on real hardware without memory barriers, because of reason 2 above — and that is exactly why every real lock is built on an atomic read-modify-write instruction instead.

**Atomics: the primitive under every lock**

```c
#include <stdatomic.h>
#include <stdbool.h>

/* compare-and-swap: the universal primitive. Atomically, "if the value
   is still what I read, replace it; otherwise tell me it changed." */
atomic_int counter = 0;

void lock_free_increment(void) {
    int old = atomic_load(&counter);
    while (!atomic_compare_exchange_weak(&counter, &old, old + 1))
        ;                       /* someone beat us; old is refreshed, retry */
}

/* Or just let the compiler emit the single instruction: */
void simpler(void) {
    atomic_fetch_add(&counter, 1);      /* lock xadd on x86 */
}

/* Publishing data safely needs ORDERING, not just atomicity. */
atomic_bool ready = false;
int payload = 0;

void producer(void) {
    payload = 42;
    atomic_store_explicit(&ready, true, memory_order_release);
    /* release: everything written before this is visible to anyone
       who reads `ready` with acquire ordering. */
}

bool consumer(int *out) {
    if (atomic_load_explicit(&ready, memory_order_acquire)) {
        *out = payload;                 /* guaranteed to see 42 */
        return true;
    }
    return false;
}
```

```python
import threading, itertools

# CPython has no user-facing atomics, but some operations are atomic
# *because of the GIL* - which is an implementation detail, not a
# language guarantee, and is going away with free-threaded builds.

counter = itertools.count()          # thread-safe by design
next(counter)                        # a genuinely atomic increment

# This is NOT safe, GIL or not - it is load, add, store, and nothing in
# the language promises that a switch cannot happen in between:
shared = 0
def unsafe():
    global shared
    shared += 1

# The portable answer is a lock, and it costs ~50ns uncontended:
lock = threading.Lock()
def safe():
    global shared
    with lock:
        shared += 1

# Detect the problem rather than reasoning about it: compile C/C++ with
# -fsanitize=thread, and run Go tests with -race. Python has no equivalent.
```

A lock is a way to make a region of code behave as though it were a single instruction, from the point of view of other threads. Building one correctly requires hardware help.

<a id="25-3-building-one-from-an-atomic-instruction"></a>

#### 25.3 Building one from an atomic instruction

```text
Naive, and broken:
    while (flag == 1) ;                   // two threads can both pass this test
    flag = 1;                             // ...and both reach here

Correct, using test-and-set (one indivisible instruction):
    while (test_and_set(&flag) == 1) ;    // atomically read old value AND set to 1
    // critical section                   // only the thread that read 0 gets in
    flag = 0;                             // a release store

That spins. To sleep instead, the kernel must be involved - which is
what a futex is: try in user space first, and only enter the kernel
if the lock is actually contended.
```

> **Diagram:** `futex-fast-and-slow-path` — A futex enters the kernel only when the lock is contended. A: atomic flag 0 → 1, holds the lock with no syscall (about 20 ns). B: reads 1 → spins briefly → futex wait syscall, sleeps → A unlocks, sees a waiter → futex wake → B retries.

1. ****Spinlock**** — *On contention:* busy-waits; *Uncontended cost:* ~20 ns; *Use when:* kernel code, hold time < a context switch, multicore only
2. ****Mutex (futex)**** — *On contention:* spins briefly, then sleeps; *Uncontended cost:* ~20 ns; *Use when:* everything in user space, by default
3. ****RW lock**** — *On contention:* readers share, writers exclude; *Uncontended cost:* ~40 ns; *Use when:* long read sections, heavily read-dominated
4. ****Recursive mutex**** — *On contention:* same thread may re-enter; *Uncontended cost:* ~30 ns; *Use when:* rarely — it usually means unclear ownership
5. ****Seqlock**** — *On contention:* readers retry on a version change; *Uncontended cost:* ~5 ns read; *Use when:* tiny, frequently-read data (timekeeping in the kernel)
6. ****RCU**** — *On contention:* readers never block at all; *Uncontended cost:* ~0; *Use when:* read-mostly kernel structures; writers copy and swap

> **Tip**
>
> **A spinlock on a single core is a guaranteed deadlock in the making.** The holder cannot make progress while the spinner burns the only CPU. Spinlocks are only sensible when the holder is genuinely running on another core, which is why they are kernel primitives and not something you should reach for in application code.

<a id="25-4-using-locks-well"></a>

#### 25.4 Using locks well

- **Shrink the critical section** — Compute outside the lock, mutate inside. Never hold a lock across I/O or a syscall — a 2 µs lock becomes a 2 ms lock.
- **Lock data, not code** — Write down which lock protects which fields and keep it next to the declaration. "This function is synchronised" tells you nothing about invariants.
- **Use scoped acquisition** — `with lock:`, RAII, `defer`. Manual unlock plus an early return or an exception is the most common leak.
- **Do not use an RW lock reflexively** — It has more bookkeeping than a mutex, and with short sections the extra cost exceeds what the extra parallelism buys.
- **Do not roll your own lock-free structure** — Correct lock-free code needs precise memory ordering and hits problems like ABA. Use a reviewed library.

<a id="25-5-rcu-reading-without-a-lock"></a>

#### 25.5 RCU: reading without a lock

The fastest lock is the one you never take. **Read-copy-update** serves data that is read constantly and changed rarely, such as routing tables or the list of mounted file systems.

1. **Read** — readers follow a pointer and use whatever it points at. No lock and no shared write, so a thousand cores can read without slowing each other down.
2. **Copy** — a writer never edits in place. It copies the structure and changes the copy.
3. **Update** — it publishes the copy by swapping one pointer atomically. New readers see the new version; readers already inside keep the old one, complete and consistent.
4. **Reclaim** — the old version is freed only after a *grace period*, once every reader that could have seen it has finished.

The cost lands entirely on writers, and readers may briefly see slightly old data. You can use the same idea in application code: keep configuration in an immutable object and replace the reference. A garbage collector handles the grace period for you.

### Questions

1. Build a mutex that costs no system call when uncontended.

#### 1. Futex-Style Compare-and-Swap **Kernel only on contention**

Keep the lock state in shared memory and change it with compare-and-swap. If the swap succeeds you own the lock and the kernel never knew. Only when it fails do you ask the kernel to put you to sleep — and you pass along the value you expect to see, so that if the holder unlocks in between, the sleep returns immediately instead of losing the wakeup. That "sleep only if it still equals X" is the entire idea behind Linux's `futex`, and JavaScript exposes the same primitive as `Atomics.wait` and `Atomics.notify`.

This version is correct but wakes someone on every unlock. Production mutexes add a third state, *locked with waiters*, so that an uncontended unlock is also free.

```javascript
const { Worker, isMainThread, workerData: mem } = require("node:worker_threads");
const LOCK = 0, COUNT = 1;                 // slots in the shared Int32Array

function lock(m) {
    // 0 = free, 1 = held. Fast path: one compare-and-swap, no kernel at all.
    while (Atomics.compareExchange(m, LOCK, 0, 1) !== 0) {
        Atomics.wait(m, LOCK, 1);          // slow path: sleep while it is still 1
    }
}
function unlock(m) {
    Atomics.store(m, LOCK, 0);
    Atomics.notify(m, LOCK, 1);            // wake one sleeper
}

if (isMainThread) {
    const m = new Int32Array(new SharedArrayBuffer(8));
    const workers = [1, 2, 3, 4].map(() => new Promise((done) =>
        new Worker(__filename, { workerData: m }).on("exit", done)));
    Promise.all(workers).then(() => console.log("counter:", m[COUNT]));
} else {
    for (let i = 0; i < 50_000; i++) {
        lock(mem);
        mem[COUNT]++;                      // plain ++ is safe: we hold the lock
        unlock(mem);
    }
}
// counter: 200000
```

> **Interactive animation:** `q-25-futex-mutex`

<a id="26-semaphores-and-condvars"></a>

## 26. Semaphores & Condition Variables

### Theory

A mutex answers "one at a time". Two other questions need different tools: "how many are available?" and "wait until this becomes true".

#### When to Use It & How to Approach Problems with It

1. **Limiting how many use a resource?** Use a semaphore set to that number, and release the permit in `finally`.
2. **Protecting shared data?** Prefer a mutex. It has an owner, and a semaphore does not.
3. **Waiting for a condition?** Hold the mutex and call `wait` inside a `while` loop, never an `if`.
4. **A thread sleeps forever?** Look for a lost wakeup: the state changed between the check and the sleep.

<a id="26-1-semaphores"></a>

#### 26.1 Semaphores

A semaphore is an integer with two atomic operations: `wait` (decrement; block while the value would go negative) and `post` (increment; wake a waiter). Initialise it to 1 and you have a mutex; initialise it to N and you have a permit pool.

> **Warning**
>
> A binary semaphore is *not* a mutex, despite looking like one. A mutex has an **owner**: only the locking thread may unlock it, which enables error checking, priority inheritance and deadlock detection. A semaphore has no owner — any thread may `post` it — which is what makes it right for signalling between threads and wrong as a general mutual-exclusion primitive.

<a id="26-2-condition-variables"></a>

#### 26.2 Condition variables

A condition variable lets a thread sleep until some predicate over shared state becomes true. It is always paired with a mutex, and the pairing is not decoration: `wait` atomically releases the mutex and sleeps, then re-acquires it before returning. Without that atomicity there is a window in which the state changes between your check and your sleep, and you sleep forever — the *lost wakeup*.

> **Diagram:** `condvar-atomic-wait` — wait() unlocks and sleeps in one step, so no signal is lost. Broken: see empty → unlock → producer adds and notifies while nobody sleeps → sleep forever. Correct: see empty → wait unlocks and sleeps together → producer notifies → consumer wakes, relocks and re-checks in a while loop.

> **Key idea**
>
> **Always wait in a loop, never in an `if`.** `while (!predicate) cond.wait(lock);` Three reasons: spurious wakeups are permitted by POSIX; `notify_all` wakes several threads and only one can win; and another thread may change the state between the wakeup and your re-acquiring the mutex. The loop costs one comparison and removes an entire class of intermittent bugs.

> **Interactive animation:** `producer-consumer` — rendered by the page script in the HTML version.

**A bounded queue, done properly**

```python
import threading, collections

class BoundedQueue:
    def __init__(self, capacity):
        self.items = collections.deque()
        self.capacity = capacity
        self.mutex = threading.Lock()
        self.not_full = threading.Condition(self.mutex)
        self.not_empty = threading.Condition(self.mutex)

    def put(self, item):
        with self.mutex:
            while len(self.items) >= self.capacity:   # WHILE, never IF
                self.not_full.wait()                  # releases the mutex atomically
            self.items.append(item)
            self.not_empty.notify()                   # wake exactly one consumer

    def get(self):
        with self.mutex:
            while not self.items:
                self.not_empty.wait()
            item = self.items.popleft()
            self.not_full.notify()
            return item

# Two condition variables on one mutex is the correct shape. Using a
# single condition and notify_all() also works, but wakes every waiter
# to discover that most of them still cannot proceed - the "thundering
# herd", which turns O(1) work into O(n) wakeups.
```

```c
#include <pthread.h>

#define CAP 128
typedef struct {
    int buf[CAP], head, tail, count;
    pthread_mutex_t m;
    pthread_cond_t not_full, not_empty;
} queue_t;

void q_put(queue_t *q, int v) {
    pthread_mutex_lock(&q->m);
    while (q->count == CAP)                     /* WHILE, never IF */
        pthread_cond_wait(&q->not_full, &q->m); /* unlocks + sleeps atomically */
    q->buf[q->tail] = v;
    q->tail = (q->tail + 1) % CAP;
    q->count++;
    pthread_cond_signal(&q->not_empty);
    pthread_mutex_unlock(&q->m);
}

int q_get(queue_t *q) {
    pthread_mutex_lock(&q->m);
    while (q->count == 0)
        pthread_cond_wait(&q->not_empty, &q->m);
    int v = q->buf[q->head];
    q->head = (q->head + 1) % CAP;
    q->count--;
    pthread_cond_signal(&q->not_full);
    pthread_mutex_unlock(&q->m);
    return v;
}
```

### Questions

1. Limit 10 requests to 3 database connections safely

Your database allows 3 connections, and 10 requests arrive at once. Which primitive do you want, and what goes wrong if a query throws?

#### 1. Counting Semaphore With `finally` **At most 3 at once**

A counting semaphore initialised to 3: "at most N at a time" is precisely its definition. The classic failure is the leaked permit. If the code between `acquire` and `release` throws, that permit is never returned, and after three such errors the service hangs forever while looking perfectly idle. Release in a `finally` block, always.

```javascript
class Semaphore {
    constructor(permits) { this.permits = permits; this.waiters = []; }
    async acquire() {
        if (this.permits > 0) { this.permits--; return; }
        await new Promise((wake) => this.waiters.push(wake));   // sleep in FIFO order
    }
    release() {
        const wake = this.waiters.shift();
        if (wake) wake();                  // hand the permit straight to a waiter
        else this.permits++;               // nobody waiting: put it back
    }
}

const pool = new Semaphore(3);             // e.g. three database connections
let active = 0, peak = 0;

async function query() {
    await pool.acquire();
    try {
        peak = Math.max(peak, ++active);
        await new Promise((r) => setTimeout(r, 5));             // the slow part
    } finally {
        active--;
        pool.release();                    // finally: or an exception leaks it
    }
}

Promise.all(Array.from({ length: 10 }, query))
    .then(() => console.log("10 queries, peak in flight:", peak));
// 10 queries, peak in flight: 3
```

> **Interactive animation:** `q-26-three-connections`

<a id="27-classic-synchronisation-problems"></a>

## 27. Classic Synchronisation Problems

### Theory

These four are not academic exercises. Each isolates one failure mode you will meet in production, and knowing the shape lets you recognise it in code that looks nothing like the textbook version.

#### When to Use It & How to Approach Problems with It

1. **New problem with waiting threads?** Match it to a shape first: full buffer, many readers, several locks or a limited waiting room.
2. **Writes stall under a reader-writer lock?** Check the policy. Reader preference can starve writers, so use a fair one.
3. **Each thread needs two resources?** Number them and take the lower one first, as in [topic 9](#9-deadlock).
4. **A queue grows without limit?** Bound it. That turns a speed mismatch into a blocked producer.

<a id="27-1-producer-consumer"></a>

#### 27.1 Producer–consumer

Covered in [topic 26](#26-semaphores-and-condvars). The lesson is **back-pressure**: a bounded buffer converts a throughput mismatch into a blocked producer instead of an out-of-memory kill. Every thread pool, message queue and socket backlog is this problem.

<a id="27-2-readers-writers"></a>

#### 27.2 Readers–writers

Many readers may share; a writer needs exclusivity. The trap is the policy question hiding inside:

- **Reader-preference** — New readers join while readers are active. Maximum read throughput, and a continuous stream of readers **starves writers forever**.
- **Writer-preference** — Waiting writers block new readers. Writers make progress; heavy write load starves readers instead.
- **Fair / FIFO** — Queue everyone in arrival order, batching adjacent readers. Neither starves; slightly lower peak throughput. This is what you want by default.

<a id="27-3-dining-philosophers"></a>

#### 27.3 Dining philosophers

Five philosophers, five forks, each needs the two beside them. If all five pick up their left fork at once, all five hold one and wait for one: deadlock, and the canonical demonstration of circular wait.

- **Resource ordering** — Number the forks; always take the lower-numbered one first. One philosopher then reaches for the higher fork first, breaking the symmetry — and the cycle. This is the fix you should use in real code.
- **Limit concurrency** — A semaphore permitting only four at the table guarantees one can always eat.
- **All-or-nothing** — Acquire both forks atomically under a global lock, or not at all.
- **Naive retry** — Put the fork down and try again — deadlock becomes **livelock**: everyone busy, nobody eating. Randomised backoff is required.

> **Diagram:** `philosophers-fork-ordering` — Lock ordering breaks the philosophers' circle of waiting. All take left first: P0 → P1 → P2 → P3 → P4 → P0 (arrow = waits for), a full circle. Lower-numbered fork first: P4 wants fork 0 first and holds nothing, so P3 gets fork 4 and eats; no circle.

> **Interactive animation:** `dining-philosophers` — rendered by the page script in the HTML version.

<a id="27-4-the-sleeping-barber"></a>

#### 27.4 The sleeping barber

A barber sleeps when no customers wait; customers leave if the waiting room is full. This is a thread pool with a bounded queue and a rejection policy — precisely the shape of an HTTP server with a connection backlog. The lesson is that **shedding load is a valid strategy**: refusing a request quickly is better than accepting it into an unbounded queue where it will time out anyway.

**Philosophers, with and without ordering**

```python
import threading, time, random

N = 5
forks = [threading.Lock() for _ in range(N)]

def philosopher_deadlocks(i):
    """Everyone grabs left first -> all five hold one fork -> deadlock."""
    left, right = forks[i], forks[(i + 1) % N]
    for _ in range(100):
        left.acquire()
        time.sleep(0.001)          # widen the window so it actually happens
        right.acquire()
        right.release(); left.release()

def philosopher_ordered(i):
    """Always take the lower-numbered fork first. No cycle is possible."""
    a, b = sorted((i, (i + 1) % N))
    for _ in range(100):
        with forks[a]:
            with forks[b]:
                pass               # eat

ts = [threading.Thread(target=philosopher_ordered, args=(i,)) for i in range(N)]
for t in ts: t.start()
for t in ts: t.join()
print("everyone ate")
```

```c
#include <pthread.h>
#include <stdio.h>

#define N 5
static pthread_mutex_t fork_[N];

static void *philosopher(void *arg) {
    long i = (long)arg;
    int a = i, b = (i + 1) % N;
    if (a > b) { int t = a; a = b; b = t; }   /* global ordering: no cycle */

    for (int k = 0; k < 1000; k++) {
        pthread_mutex_lock(&fork_[a]);
        pthread_mutex_lock(&fork_[b]);
        /* eat */
        pthread_mutex_unlock(&fork_[b]);
        pthread_mutex_unlock(&fork_[a]);
    }
    return NULL;
}

int main(void) {
    pthread_t t[N];
    for (int i = 0; i < N; i++) pthread_mutex_init(&fork_[i], NULL);
    for (long i = 0; i < N; i++) pthread_create(&t[i], NULL, philosopher, (void *)i);
    for (int i = 0; i < N; i++) pthread_join(t[i], NULL);
    puts("everyone ate");
    return 0;
}
```

### Questions

1. Updates stop under a reader–writer lock. What is wrong?

You guard a cache with a reader–writer lock. Under heavy traffic, updates stop happening. What is wrong?

#### 1. Prevent Writer Starvation **Readers never drain**

Writer starvation. With a reader-preferring lock, a new reader may join while other readers hold it; if reads overlap continuously, the reader count never reaches zero and the writer waits forever. Glibc's `pthread_rwlock_t` prefers readers by default, so this is not hypothetical. Three fixes, simplest first: use a plain mutex if the critical section is short, choose a writer-preferring or fair lock, or stop locking readers at all — build a new immutable copy and swap one pointer to it, which is what RCU does inside the kernel.

> **Interactive animation:** `q-27-writer-starvation`

<a id="28-deadlock-handling"></a>

## 28. Deadlock Prevention, Avoidance & Detection

### Theory

Deadlock requires four conditions to hold at once. Break any one and it is impossible.

> **Interactive animation:** `deadlock` — rendered by the page script in the HTML version.

1. **Mutual exclusion** — *Meaning:* the resource cannot be shared; *How you would break it:* make it shareable — immutable data, per-thread copies; *Practical?:* sometimes; the best fix when it applies
2. **Hold and wait** — *Meaning:* holds one while requesting another; *How you would break it:* acquire everything at once, or release before waiting; *Practical?:* yes — `trylock` with backoff
3. **No preemption** — *Meaning:* cannot be taken by force; *How you would break it:* timeouts; roll back and retry; *Practical?:* yes — this is what databases do
4. **Circular wait** — *Meaning:* a cycle in the wait-for graph; *How you would break it:* impose a global lock ordering; *Practical?:* **yes — the standard answer**

#### When to Use It & How to Approach Problems with It

1. **Operations can be safely retried?** Detect and recover: build the wait-for graph, find a cycle and abort one victim.
2. **Maximum needs are unknown?** Do not plan on the Banker's algorithm. Use a fixed lock order instead.
3. **Threads busy but no progress?** That is livelock, not deadlock. Add randomised backoff.
4. **The database reports `deadlock detected`?** Retry the whole transaction, then make transactions take rows in the same order.

<a id="28-1-avoidance-the-banker-s-algorithm"></a>

#### 28.1 Avoidance: the Banker's algorithm

Rather than preventing a condition, grant each request only if the resulting state is *safe* — meaning some ordering of the remaining processes can still finish. The algorithm is elegant and essentially never used, because it requires every process to declare its maximum resource need in advance, and the check is `O(n² × m)` on every request. Know it for the interview; do not plan to implement it.

> **Diagram:** `bankers-safe-vs-unsafe` — Banker's algorithm grants only if everyone can still finish. 12 units; P0 holds 5 of max 10, P1 2 of 4, P2 2 of 9. Free 3 is safe: P1 → free 5 → P0 → free 10 → P2 → free 12. Granting P2 one more leaves free 2: P1 → free 4, then P0 needs 5 and P2 needs 6: unsafe, so refuse.

<a id="28-2-detection-and-recovery"></a>

#### 28.2 Detection and recovery

Let deadlock happen, then find cycles in the wait-for graph periodically and break one by killing or rolling back a victim. Databases do exactly this — when PostgreSQL returns *"deadlock detected"* it has run a cycle check and aborted the transaction that noticed the cycle. (MySQL's InnoDB picks the one with the least work to undo.) It works there because transactions are already designed to be retryable, which is the property that makes recovery acceptable.

> **Warning**
>
> **Livelock and starvation are not deadlock, and they look different in a thread dump.** In deadlock, threads are blocked and using no CPU. In livelock, threads are running flat out, repeatedly retrying and undoing each other — high CPU, zero progress. Starvation is one thread never getting a turn while others make progress. The fixes differ: ordering for deadlock, randomised backoff for livelock, ageing or fair queueing for starvation.

**Detecting and avoiding it in practice**

```bash
# A hung process: what is every thread blocked on?
gdb -p <pid> -batch -ex 'thread apply all bt' 2>/dev/null | head -60

# Python:
py-spy dump --pid <pid>

# Java:
jstack <pid> | grep -A 12 'Found one Java-level deadlock'

# Deadlock: blocked threads, no CPU. Livelock: spinning threads, no progress.
top -H -p <pid>

# The kernel's own detector for tasks stuck over 120s:
dmesg | grep -i 'hung_task\|blocked for more than'

# Database side:
# postgres: log_lock_waits = on, deadlock_timeout = 1s
# mysql:    SHOW ENGINE INNODB STATUS \G   -> LATEST DETECTED DEADLOCK
```

```python
import threading

# Two locks, and the classic bug: two code paths take them in
# opposite orders.
account_a = threading.Lock()
account_b = threading.Lock()

def transfer_bad(src, dst):
    with src:              # thread 1: a then b
        with dst:          # thread 2: b then a   -> cycle -> deadlock
            pass

# Fix 1: a global ordering. Any total order works as long as everyone
# agrees; id() is convenient and stable for the object's lifetime.
def transfer_ordered(src, dst):
    first, second = sorted((src, dst), key=id)
    with first:
        with second:
            pass

# Fix 2: try-lock with backoff. Breaks hold-and-wait instead.
import random, time
def transfer_trylock(src, dst):
    while True:
        with src:
            if dst.acquire(timeout=0.01):
                try:
                    return
                finally:
                    dst.release()
        time.sleep(random.uniform(0, 0.005))   # randomise, or you livelock
```

### Questions

1. Given which thread waits for which, how do you detect a deadlock?

#### 1. Find the Cycle **Depth-first search**

Draw the **wait-for graph**: an edge from T1 to T2 means T1 is blocked on something T2 holds. When each resource has a single owner, a cycle in that graph is exactly a deadlock, so detection is ordinary depth-first cycle finding. Notice T4 in the example: it is stuck too, but it is not *in* the cycle, so killing it would fix nothing. The victim must come from the cycle itself.

```javascript
// waitsFor[x] = the threads x is blocked on. A cycle in this graph IS a deadlock.
function findCycle(waitsFor) {
    const state = {};                              // undefined | "open" | "done"
    const path = [];
    const visit = (node) => {
        if (state[node] === "open") return [...path.slice(path.indexOf(node)), node];
        if (state[node] === "done") return null;
        state[node] = "open"; path.push(node);
        for (const next of waitsFor[node] ?? []) {
            const cycle = visit(next);
            if (cycle) return cycle;
        }
        state[node] = "done"; path.pop();
        return null;
    };
    for (const node of Object.keys(waitsFor)) {
        const cycle = visit(node);
        if (cycle) return cycle;
    }
    return null;
}

console.log(findCycle({ T1: ["T2"], T2: ["T3"], T3: ["T1"], T4: ["T1"] }));
// [ 'T1', 'T2', 'T3', 'T1' ]
console.log(findCycle({ T1: ["T2"], T2: ["T3"], T4: ["T3"] }));
// null
```

> **Interactive animation:** `q-28-find-cycle`

<a id="unit-8"></a>

## Unit 8 — Virtual Memory Internals & Allocators

Base-and-bounds, segmentation, multi-level page tables, the TLB, demand paging, replacement algorithms, thrashing, allocators and CPU cache coherence.

<a id="29-segmentation-and-fragmentation"></a>

## 29. Segmentation & Fragmentation

### Theory

Start again from the bare machine. One program, physical addresses, no translation. It works. Now add a second program and three problems appear immediately, in this order:

1. **Protection.** Program A can write to program B's memory. Nothing stops it.
2. **Relocation.** The compiler emitted absolute addresses, but the program will be loaded wherever there is room. Every address in the binary is wrong.
3. **Allocation.** As programs start and exit, free memory becomes a patchwork of holes.

#### When to Use It & How to Approach Problems with It

1. **An allocation fails with plenty of free memory?** Check the largest free block, not only the total. That is external fragmentation.
2. **Choosing a block size for your own pool?** Fixed sizes avoid unusable holes but waste space inside each block.
3. **Checking an address under base and bounds?** Compare the virtual address with the bound first, then add the base.
4. **Want to avoid one contiguous run per process?** That is what paging gives you; see [topic 30](#30-page-tables-and-tlb).

<a id="29-1-first-attempt-base-and-bounds"></a>

#### 29.1 First attempt: base and bounds

Give the CPU two privileged registers. On every access compute `physical = virtual + base` and trap if `virtual >= bound`. This is astonishingly cheap — two registers and an adder — and solves protection and relocation completely. Programs can be written as though they start at zero, and the kernel can move one by copying it and updating `base`.

What it does not solve is allocation. Each process still needs one contiguous physical run, and the whole run must be resident even though most of it — the gap between heap and stack — is untouched.

> **Interactive animation:** `fragmentation` — rendered by the page script in the HTML version.

<a id="29-2-the-two-fragmentations"></a>

#### 29.2 The two fragmentations

- **External** — Free memory exists but is split into pieces smaller than the request. The disease of variable-size contiguous allocation.
- **Internal** — You round the request up to a fixed unit and waste the remainder. The price of fixed-size allocation — a 1-byte file still occupies a 4 KB page.

You can have one or the other. Fixed-size units eliminate external fragmentation by construction, at the cost of a little internal waste. With 4 KB pages the expected waste is 2 KB per memory *region* — half of its last page — a rounding error against the benefit.

> **Key idea**
>
> That trade is the pivot of memory management. **Stop requiring contiguity, chop everything into equal pages, and let a table hide the scattering.** Everything from here to [topic 33](#33-thrashing-and-working-set) is working out the consequences.

<a id="29-3-segmentation-variable-size-semantically-meaningful"></a>

#### 29.3 Segmentation: variable-size, semantically meaningful

Generalise base-and-bounds to several base/bound pairs, one per logical region: code, data, heap, stack. Now the gap between heap and stack costs nothing, each segment gets its own permissions (code read-execute, data read-write), and sharing a code segment between processes is trivial.

Segmentation fails for the same reason base-and-bounds did, only later: segments are variable-sized, so external fragmentation returns, and a segment that grows must be moved or must fail.

<a id="29-4-paging-fixed-size-semantically-meaningless"></a>

#### 29.4 Paging: fixed-size, semantically meaningless

Chop the virtual address space into fixed-size **pages** and physical memory into identically-sized **frames**. Any page can live in any frame. External fragmentation becomes impossible because every hole is exactly the size of every request.

> **Diagram:** `pages-to-scattered-frames` — Paging lets one continuous address space live in scattered frames. A 16 KB process has 4 KB pages 0-3 → page table → frames 5, 2, 7, 0. Any page fits any free frame, so there is no external fragmentation.

1. **Unit size** — *Segmentation:* variable, logical; *Paging:* fixed, arbitrary
2. **Fragmentation** — *Segmentation:* external; *Paging:* internal, small
3. **Address** — *Segmentation:* segment + offset (two-dimensional); *Paging:* one linear number the hardware splits
4. **Permissions** — *Segmentation:* natural — per logical region; *Paging:* per page; the kernel groups them into VMAs
5. **Verdict** — *Segmentation:* largely historical; *Paging:* universal

Linux keeps the useful half of segmentation in software: a process's address space is a list of **VMAs** (virtual memory areas), each a contiguous range with uniform permissions and a backing object. `/proc/pid/maps` is a printout of that list. The hardware sees only pages.

**Reading a real address space**

```bash
cat /proc/self/maps
# 5566f8a00000-5566f8a02000 r--p  ...  /usr/bin/cat     <- text, read-only
# 5566f8a02000-5566f8a06000 r-xp  ...  /usr/bin/cat     <- executable
# 5566f8a06000-5566f8a08000 r--p  ...  /usr/bin/cat     <- rodata
# 5566f8a09000-5566f8a0a000 rw-p  ...  /usr/bin/cat     <- data + bss
# 5566f9c3b000-5566f9c5c000 rw-p  ...  [heap]
# 7ffd4a1b0000-7ffd4a1d1000 rw-p  ...  [stack]
# 7ffd4a1f4000-7ffd4a1f8000 r--p  ...  [vvar]
# 7ffd4a1f8000-7ffd4a1fa000 r-xp  ...  [vdso]           <- syscall-free calls
# ffffffffff600000-ffffffffff601000 --xp ... [vsyscall]

# Per-region resident and shared/private breakdown:
sudo awk '/^[0-9a-f]/ {r=$0} /^Rss:/ {print $2" kB  "r}' /proc/self/smaps | sort -rn | head

# Note "w" and "x" never appear together in a sane binary: W^X.
grep -c 'rwx' /proc/self/maps      # should be 0
```

```python
import re, collections

perms = collections.Counter()
total = collections.Counter()

for line in open("/proc/self/maps"):
    start, end = (int(x, 16) for x in line.split()[0].split("-"))
    flags = line.split()[1]
    perms[flags] += 1
    total[flags] += end - start

for flag, count in perms.most_common():
    print(f"{flag}  {count:4d} regions  {total[flag] / 1024 / 1024:8.2f} MB")

# r-xp = code, r--p = constants, rw-p = data/heap/stack.
# Anything rwxp is a red flag: writable AND executable memory is how
# exploits turn a buffer overflow into code execution.
```

### Questions

1. 500 MB is free, yet a 2 MB allocation fails. How?

A system has 500 MB free, yet an allocation of 2 MB fails. How is that possible?

#### 1. Spot External Fragmentation **Contiguous memory runs out**

External fragmentation: the free memory is in pieces smaller than the request. For ordinary processes this cannot happen, because paging lets any free 4 KB frame back any page. It still happens when *physically contiguous* memory is needed — a 2 MB huge page, or a buffer for a device without an IOMMU. Look at `/proc/buddyinfo`: plenty of blocks in the left columns and zeros on the right is the signature. The kernel's remedy is **compaction**, moving pages aside to build a large run, and that is where the latency spikes blamed on huge pages come from.

> **Interactive animation:** `q-29-fragmented-huge-page`

<a id="30-page-tables-and-tlb"></a>

## 30. Multi-Level Page Tables & the TLB

### Theory

> **Interactive animation:** `page-translation` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Translating by hand?** Split off the 12-bit offset first, then cut the page number into one index per level.
2. **Large data set with scattered access?** Suspect TLB misses. Each one walks the tree with extra memory reads.
3. **A write or jump faults on a mapped page?** Check its permission bits: writable, user and execute-disable.
4. **Wondering why a flat table is not used?** Work out its size for a 48-bit space. The tree skips the empty parts.

<a id="30-1-why-the-table-is-a-tree"></a>

#### 30.1 Why the table is a tree

Do the arithmetic on a flat table. A 48-bit address space with 4 KB pages has `2³⁶` pages; at 8 bytes per entry that is **512 GB of page table per process**. Absurd — and almost entirely empty, since a process uses a tiny, sparse subset of its address space.

A multi-level table exploits the sparseness. Split the page number into chunks and index a tree; a whole subtree that maps nothing is a single null pointer.

> **Diagram:** `four-level-page-walk` — A virtual address is four table indexes plus an offset. `0x7f1234567abc`: bits 47-39 = 254 (PML4, found through cr3), 38-30 = 72 (PDPT, a 1 GB page can end here), 29-21 = 418 (PD, a 2 MB page can end here), 20-12 = 359 (PT), 11-0 = `0xabc` (byte in the frame); bits 63-48 copy the sign. Each table has 512 entries in 4 KB. A minimal process needs 4 tables (16 KB), not 512 GB; a TLB miss costs 4 memory reads. Newer server CPUs add a 5th level: 57-bit addresses.

<a id="30-2-what-is-in-an-entry"></a>

#### 30.2 What is in an entry

- **Frame number** — Where the page actually lives.
- **Valid / present** — Clear this bit and any access traps. The hook for demand paging, swapping and copy-on-write.
- **Writable** — Clear it to make a page read-only — how COW and W^X are enforced.
- **User / supervisor** — Clear it and only ring 0 may touch the page. This is what keeps the kernel mapping in every address space safe.
- **Accessed** — Set by hardware on any access. The kernel clears it periodically; this is how it approximates LRU without timestamps.
- **Dirty** — Set by hardware on write. A clean page can be dropped for free; a dirty one must be written out first.
- **NX / execute-disable** — Refuse to execute from this page. Turns most stack overflows from code execution into a crash.

<a id="30-3-the-tlb-is-what-makes-it-viable"></a>

#### 30.3 The TLB is what makes it viable

Four memory accesses per translation would make every load five times slower. The **translation lookaside buffer** is a small cache of recent translations — typically 64–128 entries at the first level and 1,500–3,000 at the second — with a hit rate above 99% on normal code. A hit costs essentially nothing; a miss costs the walk.

1. **TLB hit** — *Cost:* ~1 cycle; *Handled by:* hardware, invisible
2. **TLB miss, page present** — *Cost:* ~100 cycles; *Handled by:* hardware page walker
3. **Page fault, minor (in RAM)** — *Cost:* ~1–3 µs; *Handled by:* kernel — just fix the mapping
4. **Page fault, major (from SSD)** — *Cost:* ~100 µs; *Handled by:* kernel + real I/O + a context switch

> **Tip**
>
> **Huge pages** attack TLB pressure directly. A 2 MB page covers 512× more memory per entry, so a database with a 64 GB buffer pool goes from millions of TLB-mappable pages to tens of thousands. For large-working-set workloads this is often a 5–20% win for one `madvise` call. The catch is that transparent huge pages must sometimes *compact* memory to find a contiguous 2 MB run, which causes latency spikes — which is why nearly every database's tuning guide says to set THP to `madvise` rather than `always`.

**Seeing translation cost**

```bash
# TLB misses and page-walk cycles for a real workload:
perf stat -e dTLB-loads,dTLB-load-misses,iTLB-load-misses ./workload

# Minor (mapping fixed in RAM) vs major (had to read from disk) faults:
/usr/bin/time -v ./workload | grep -i faults
ps -o min_flt,maj_flt,comm -p <pid>

# Transparent huge pages: 'always' can cause compaction stalls.
cat /sys/kernel/mm/transparent_hugepage/enabled
grep AnonHugePages /proc/meminfo

# How much of this process is backed by huge pages?
grep -E 'AnonHugePages|Rss' /proc/<pid>/smaps_rollup
```

```c
#define _GNU_SOURCE
#include <stdio.h>
#include <stdint.h>
#include <sys/mman.h>
#include <time.h>

#define GB (1024UL * 1024 * 1024)

/* Random single-byte reads across 2 GB: nearly every one is a TLB miss.
   Each run gets its OWN fresh mapping - madvise() after the pages are already
   faulted in does not convert them, so reusing one mapping measures nothing. */
static double walk(size_t n, int advice) {
    char *p = mmap(NULL, n, PROT_READ | PROT_WRITE,
                   MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
    if (p == MAP_FAILED) { perror("mmap"); return -1; }
    madvise(p, n, advice);                              /* BEFORE first touch */
    for (size_t i = 0; i < n; i += 4096) p[i] = 1;      /* fault it all in */

    struct timespec a, b;
    uint64_t x = 88172645463325252ULL;                  /* xorshift: cheap RNG */
    long sum = 0;
    clock_gettime(CLOCK_MONOTONIC, &a);
    for (int r = 0; r < 20000000; r++) {
        x ^= x << 13; x ^= x >> 7; x ^= x << 17;
        sum += p[x % n];
    }
    clock_gettime(CLOCK_MONOTONIC, &b);
    munmap(p, n);
    volatile long keep = sum; (void)keep;               /* do not optimise away */
    return (b.tv_sec - a.tv_sec) + (b.tv_nsec - a.tv_nsec) / 1e9;
}

int main(void) {
    printf("4K pages : %.2f s\n", walk(2 * GB, MADV_NOHUGEPAGE));   /* 0.45 s */
    printf("2M pages : %.2f s\n", walk(2 * GB, MADV_HUGEPAGE));     /* 0.31 s */
    return 0;
}
```

### Questions

1. Split an address the hardware way and count TLB miss reads

Split the address `0x7ffd4a1b0123` the way the hardware does. How many memory reads does a TLB miss cost?

#### 1. Split the Address by Hand **Up to four reads**

Take the 48 bits as 9 + 9 + 9 + 9 + 12. Each 9-bit chunk is an index into a table of 512 entries, and the last 12 bits pass through as the offset. So a miss costs up to four reads before your own load even begins. In practice the upper levels are nearly always held in the CPU's page-walk caches, leaving one or two. Inside a virtual machine every one of those steps is itself a guest address needing translation, which raises the worst case to 24 reads — the main reason huge pages matter so much to VMs.

```javascript
// Split a 48-bit x86-64 address exactly the way the page walker does:
// 9 + 9 + 9 + 9 bits of table index, then 12 bits of offset.
function split(address) {
    const index = (shift) => Number((address >> shift) & 0x1ffn);
    return {
        pml4: index(39n), pdpt: index(30n), pd: index(21n), pt: index(12n),
        offset: Number(address & 0xfffn),
    };
}

console.log(split(0x7ffd4a1b0123n));
// { pml4: 255, pdpt: 501, pd: 80, pt: 432, offset: 291 }
```

> **Interactive animation:** `q-30-split-address`

<a id="31-demand-paging-and-mmap"></a>

## 31. Demand Paging, Swap & mmap

### Theory

Once translation exists, a page need not be in memory at all. Clear the valid bit and the hardware will tell you the moment somebody touches it. That single hook turns the page fault from an error into the most reused mechanism in the kernel.

#### When to Use It & How to Approach Problems with It

1. **Reading a large file in pieces at random?** `mmap` can fit, since pages load only when you touch them.
2. **RSS keeps growing with a mapped file?** Check whether the pages are clean and file-backed before calling it a leak.
3. **Latency spikes on first access?** Count major faults. Those wait for the disk or swap.
4. **A process vanishes under memory pressure?** Check the kernel log for the OOM killer, as `malloc` succeeding did not reserve the memory.

<a id="31-1-what-happens-on-a-fault"></a>

#### 31.1 What happens on a fault

1. The MMU finds `valid = 0` (or a permission violation) and traps. The faulting address is left in `cr2`.
2. The kernel looks the address up among the process's VMAs (a tree, so the lookup is `O(log n)`). **No VMA covers it** → `SIGSEGV`. Done.
3. A VMA covers it, so the access is legal. Which kind of fault is it?

   - Anonymous, never touched → allocate a zeroed frame. *Minor fault.*
   - File-backed, already in the page cache → just point the PTE at it. *Minor fault.*
   - File-backed, not cached → start disk I/O, block the process. *Major fault.*
   - Present but read-only, and this was a write to a COW page → copy it.
   - Swapped out → read it back from swap. *Major fault.*
4. Update the PTE, flush the stale TLB entry, return — and the CPU *re-executes the faulting instruction*, which now succeeds.

> **Diagram:** `page-fault-outcomes` — One page fault trap, five different repairs. MMU traps (address in cr2) → inside a VMA? no → SIGSEGV. yes → anonymous untouched: zeroed frame (minor) | file cached: point PTE (minor) | file not cached: read disk (major) | COW write: copy | swapped out: read swap (major) → fix PTE, flush TLB, re-run the instruction.

> **Key idea**
>
> Step 4 is the elegant part: the kernel never has to emulate the instruction or know what it was doing. It fixes the mapping and lets the hardware try again. That is why one mechanism can serve lazy allocation, COW, swapping and mmap'd files without any of them knowing about the others.

<a id="31-2-copy-on-write"></a>

#### 31.2 Copy-on-write

> **Interactive animation:** `copy-on-write` — rendered by the page script in the HTML version.

<a id="31-3-overcommit-and-the-oom-killer"></a>

#### 31.3 Overcommit and the OOM killer

Because pages are allocated on first touch, Linux happily promises more memory than it has — **overcommit**. This is not recklessness: most programs touch far less than they allocate, and `fork` would be impossible otherwise. But it moves the failure from `malloc` returning `NULL` (which you could handle) to a page fault the kernel cannot satisfy (which it cannot). At that point the **OOM killer** picks a victim by score — roughly, the process using the most memory — and kills it.

> **Warning**
>
> This is why a container exits with code **137** (128 + SIGKILL) rather than raising an out-of-memory exception: nothing in your program was consulted. And why the victim is often not the guilty process — the leak may be in a small process, but the killer targets the largest one. Set a cgroup memory limit so the kill is scoped to the offender, and expose `memory.events` so you can see it happening.

**Faults, overcommit and the killer**

```python
import mmap, resource, os

def faults():
    r = resource.getrusage(resource.RUSAGE_SELF)
    return r.ru_minflt, r.ru_majflt

before = faults()
region = mmap.mmap(-1, 512 * 1024 * 1024)     # reserve 512 MB
print("after reserving :", faults(), "  (unchanged - nothing touched)")

for off in range(0, len(region), 4096):        # touch every page once
    region[off] = 1
print("after touching  :", faults(), "  (one minor fault per page)")

# Read a file with and without the page cache warm to see MAJOR faults.
# echo 3 | sudo tee /proc/sys/vm/drop_caches   # then re-run
with open("/usr/bin/python3", "rb") as f:
    m = mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ)
    for off in range(0, len(m), 4096):
        _ = m[off]
print("after mmap read :", faults())
```

```bash
# 0 = heuristic (default), 1 = always allow, 2 = strict accounting
cat /proc/sys/vm/overcommit_memory
cat /proc/meminfo | grep -E 'Commit|MemAvailable'

# Who did the OOM killer choose, and why?
dmesg -T | grep -i -A 5 'killed process'
journalctl -k | grep -i oom

# Bias the choice. -1000 makes a process immune; +1000 makes it the
# first victim. Use this for your monitoring agent, not your app.
echo -500 > /proc/<pid>/oom_score_adj
cat /proc/<pid>/oom_score

# In a container, scope the kill with a cgroup limit:
cat /sys/fs/cgroup/memory.max
cat /sys/fs/cgroup/memory.events      # oom_kill counter lives here
```

### Questions

1. RSS of a mapped file climbs to 6 GB. Why is that not a leak?

A process has mapped a 10 GB file, but its RSS is 200 MB. Then RSS climbs to 6 GB and nobody calls it a leak. Why?

#### 1. Read RSS as Page Cache **Clean pages, droppable**

`mmap` creates only the mapping; pages enter RSS when they are touched, so 200 MB means 200 MB of the file has been read so far. The later 6 GB is page cache that happens to be mapped into this process. It is *clean* and file-backed, so under memory pressure the kernel can drop it instantly without writing anything. What you should worry about is **anonymous** memory, which has nowhere to go but swap. `/proc/PID/status` separates the two as `RssFile` and `RssAnon` — alert on the second.

> **Interactive animation:** `q-31-rss-page-cache`

<a id="32-page-replacement"></a>

## 32. Page Replacement Algorithms

### Theory

Memory fills up. Something must be evicted, and the choice determines whether the next fault is free or costs 100 µs.

> **Interactive animation:** `page-replacement` — rendered by the page script in the HTML version.

1. ****Optimal (MIN)**** — *Evicts:* the page needed furthest in the future; *Verdict:* unimplementable; the benchmark others are measured against
2. ****FIFO**** — *Evicts:* the oldest loaded; *Verdict:* trivial and bad — suffers Belady's anomaly
3. ****LRU**** — *Evicts:* least recently used; *Verdict:* excellent, but exact LRU needs a timestamp on every access
4. ****Clock / second chance**** — *Evicts:* oldest with reference bit clear; *Verdict:* the practical LRU approximation; nearly free
5. ****LFU**** — *Evicts:* least frequently used; *Verdict:* clings to pages that were hot once; needs ageing
6. ****ARC / LIRS / MGLRU**** — *Evicts:* adaptive between recency and frequency; *Verdict:* what modern kernels and databases actually use

#### When to Use It & How to Approach Problems with It

1. **Solving a reference string by hand?** Keep a table of frames per step and count each fault for FIFO, LRU and Optimal separately.
2. **More memory, more faults?** Under FIFO that can happen. This is Belady's anomaly; LRU does not have it.
3. **A database with its own cache swaps?** Lower `swappiness` so the kernel prefers to drop file cache.
4. **Before you set `swappiness` to 0:** it does not turn swap off. The kernel only waits longer before using it.

<a id="32-1-belady-s-anomaly"></a>

#### 32.1 Belady's anomaly

Adding more frames should never cause more faults. Under FIFO it can. The reason is that FIFO's set of resident pages with `n+1` frames is not necessarily a superset of its set with `n` — it does not have the *stack property*. LRU and Optimal do have it and are therefore immune. This is the reason FIFO is a teaching example and not a real policy.

<a id="32-2-what-linux-actually-does"></a>

#### 32.2 What Linux actually does

Not LRU, and not one list. Linux keeps **active** and **inactive** lists for file-backed and anonymous pages separately. New pages start inactive; a second reference promotes them to active. Reclaim scans the inactive list from the tail, using the hardware accessed bit as a second-chance signal. Separating file from anonymous matters because dropping a clean file page is free (it is still on disk) while evicting an anonymous page requires a swap write.

> **Diagram:** `linux-active-inactive-lists` — Linux keeps a new page on probation until its second use. new page → inactive list → used again → active list → ages out → back to inactive; not referenced when reclaim scans the tail → evicted: a clean file page is just dropped, an anonymous page is written to swap.

> **Tip**
>
> `swappiness` (0–200, default 60) is the balance between those two lists, not an on/off switch for swap. Setting it to 1 tells the kernel to strongly prefer dropping file cache over swapping anonymous memory — sensible for a database with its own cache, harmful for a machine with lots of idle anonymous memory that would be better on disk. Setting it to 0 does *not* disable swap; it just makes the kernel wait until it is desperate. Kernels since 6.1 also offer **MGLRU**, which replaces the two lists with several generations and wastes less CPU on scanning; many distributions switch it on (`/sys/kernel/mm/lru_gen/enabled`).

### Questions

1. Show that giving FIFO more memory can cause more page faults.

#### 1. Reproduce Belady's Anomaly **9 faults become 10**

Use the reference string `1 2 3 4 1 2 5 1 2 3 4 5`. With three frames FIFO faults 9 times; with four it faults 10. LRU on the same string improves from 10 to 8, as you would expect. The difference is the *stack property*: the pages LRU keeps in three frames are always a subset of those it keeps in four, so extra memory can only help. FIFO's evictions depend on load order, which itself changes with the number of frames.

```javascript
function faults(policy, refs, frames) {
    const resident = [];                            // front = next victim
    let count = 0;
    for (const page of refs) {
        const at = resident.indexOf(page);
        if (at !== -1) {                            // hit
            if (policy === "lru") resident.push(...resident.splice(at, 1));
            continue;                               // FIFO ignores hits entirely
        }
        count++;
        if (resident.length === frames) resident.shift();
        resident.push(page);
    }
    return count;
}

const refs = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
for (const policy of ["fifo", "lru"]) {
    console.log(policy, "3 frames:", faults(policy, refs, 3),
                " 4 frames:", faults(policy, refs, 4));
}
// fifo 3 frames: 9  4 frames: 10     <- MORE memory, MORE faults
// lru 3 frames: 10  4 frames: 8
```

> **Interactive animation:** `q-32-belady`

<a id="33-thrashing-and-working-set"></a>

## 33. Thrashing, Working Set & OOM Killer

### Theory

The **working set** of a process is the set of pages it has referenced in the last `Δ` units of time. If the sum of all working sets exceeds physical memory, every eviction removes a page that is about to be needed, and the system enters **thrashing**: all time spent paging, none computing.

> **Diagram:** `thrashing-throughput-cliff` — One process too many and throughput falls off a cliff. More processes → more throughput → the working sets no longer fit in RAM → throughput collapses, CPU near 0, disk 100% busy. Adding workers makes it worse; run fewer processes, shrink them, or add memory.

> **Interactive animation:** `thrashing` — rendered by the page script in the HTML version.

The failure mode is vicious because the obvious response makes it worse. Throughput drops, so a naive autoscaler or connection pool adds more workers, which increases the total working set, which increases paging. The only real fixes are to **reduce the number of concurrent processes** (admission control), reduce each one's footprint, or add memory.

> **Warning**
>
> **The signature is unmistakable.** CPU near zero, disk at 100% utilisation, load average climbing, `si`/`so` in `vmstat` non-zero and rising, major faults per second in the thousands, everything unresponsive including SSH. If you see high CPU instead, it is not thrashing — look elsewhere.

**Confirming thrashing**

```bash
# si/so are swap-in and swap-out pages per second. Sustained non-zero
# values with low 'us'/'sy' and high 'wa' is thrashing.
vmstat 1

# Major faults per second, per process - who is causing it?
pidstat -r 1 5 | sort -k 6 -rn | head

# Pressure Stall Information is the modern, direct answer:
# "some avg10=45.00" means 45% of the last 10s had a task stalled on memory.
cat /proc/pressure/memory

# Who is using swap?
for f in /proc/*/status; do
  awk '/^Name|^VmSwap/ {printf "%s ", $2} END {print ""}' "$f"
done | sort -k2 -rn | head
```

#### When to Use It & How to Approach Problems with It

1. **Machine unresponsive with a near-idle CPU and a busy disk?** Check `si` and `so` in `vmstat` for thrashing.
2. **Tempted to add workers because throughput fell?** Do the opposite. Fewer running processes mean a smaller total working set.
3. **High CPU instead?** That is not thrashing. Look for the cause elsewhere.
4. **Judging a fault rate?** Compute effective access time. A fault costs so much more than RAM that rare ones still matter; see [topic 7](#7-memory-hierarchy).

### Questions

1. How rare must page faults be for paging to be invisible?

#### 1. Compute Effective Access Time **1 in 1,000 halves speed**

Far rarer than intuition suggests. RAM costs about 100 ns and a major fault about 100 µs, a factor of 1,000. So **one fault in every thousand accesses already halves your speed**, and one in a hundred makes the program eleven times slower. That steepness is why thrashing feels like a cliff rather than a slope: a small overshoot in working-set size moves the fault rate by orders of magnitude.

```javascript
const RAM = 100;                 // ns per memory access
const FAULT = 100_000;           // ns to service a major fault from an SSD

const effective = (faultRate) => (1 - faultRate) * RAM + faultRate * FAULT;

for (const oneIn of [1_000_000, 10_000, 1_000, 100]) {
    const ns = effective(1 / oneIn);
    console.log(`1 fault per ${oneIn}: ${ns.toFixed(1)} ns, ${(ns / RAM).toFixed(1)}x slower`);
}
// 1 fault per 1000000: 100.1 ns, 1.0x slower
// 1 fault per 10000: 110.0 ns, 1.1x slower
// 1 fault per 1000: 199.9 ns, 2.0x slower
// 1 fault per 100: 1099.0 ns, 11.0x slower
```

> **Interactive animation:** `q-33-fault-rate`

<a id="34-memory-allocators"></a>

## 34. Memory Allocators

### Theory

The kernel hands out pages. Programs want arbitrary byte counts. Something has to bridge the two — and there is a bridge on each side of the syscall boundary.

#### When to Use It & How to Approach Problems with It

1. **RSS grows and never falls?** Compare allocator statistics with RSS before you declare a leak. `free()` often keeps memory for reuse.
2. **Many threads allocating at once?** Use an allocator with per-thread caches and arenas so they rarely share a lock.
3. **Large short-lived buffers?** Those above about 128 KB usually come from `mmap` and go back to the kernel on `free`.
4. **Finding a buddy block?** XOR the block's start with its size. Merge only if that buddy is also free and the same size.

<a id="34-1-in-user-space-malloc"></a>

#### 34.1 In user space: `malloc`

`malloc` is a library, not a syscall. It obtains large regions from the kernel with `brk` or `mmap` and then sub-allocates. Modern allocators (glibc's ptmalloc, jemalloc, tcmalloc, mimalloc) all share the same structure:

- **Size classes** — Round requests to one of a few dozen sizes so free blocks are interchangeable.
- **Per-thread caches** — A thread-local free list means most allocations need no lock at all. This is the single biggest win in multithreaded allocators.
- **Arenas** — Several independent heaps so threads that do miss the cache contend with few others.
- **mmap for large blocks** — Above ~128 KB, go straight to the kernel and return the pages on `free` — so large allocations actually shrink RSS while small ones do not.

> **Warning**
>
> **`free()` usually does not return memory to the OS.** The block goes back on a free list for reuse, and the heap can only shrink from its top, so one small live block up there pins everything below it. This is why RSS often looks like a ratchet: it grows and never falls, even though the program is not leaking. The mechanism is fine — reusing a page is far cheaper than unmapping and re-faulting it — but it makes "memory usage" a misleading metric. Compare `malloc_stats()` or jemalloc's arena stats with RSS before declaring a leak.

> **Diagram:** `free-heap-top-pinned` — One live block at the top keeps freed memory in the process. 100,000 blocks of 1 kB → free 99,999 but not the top one → RSS stays 100,892 kB. A 200 MB malloc uses its own mmap → free() unmaps it at once (RSS 207,272 → 2,468 kB).

<a id="34-2-in-the-kernel-buddy-and-slab"></a>

#### 34.2 In the kernel: buddy and slab

The kernel cannot page itself out and cannot afford fragmentation, so it uses two cooperating allocators:

1. **The buddy allocator** hands out physically contiguous power-of-two runs of pages. Splitting a block in half produces two "buddies"; when both are free they merge back, which keeps large contiguous runs available. Visible in `/proc/buddyinfo`.
2. **The slab allocator** sits on top for the many small, same-sized kernel objects (`task_struct`, `inode`, `dentry`). It keeps caches of pre-initialised objects, so allocating one is a pointer pop, and there is no external fragmentation inside a cache because every object is the same size. (Of the three historical versions only **SLUB** remains, since Linux 6.8.) Visible in `/proc/slabinfo` and `slabtop`.

**Where the memory went**

```bash
# Kernel object caches, sorted by size. Runaway dentry or inode caches
# are a classic cause of "the kernel ate my RAM".
sudo slabtop -o | head -15

# Free page runs by order - if only order-0 is left, huge page
# allocation will stall trying to compact memory.
cat /proc/buddyinfo

# The big picture: what is anonymous, what is file cache, what is kernel?
grep -E 'MemTotal|MemFree|MemAvailable|Cached|Slab|AnonPages|Shmem' /proc/meminfo

# Watch an allocator's behaviour rather than guessing:
ltrace -e 'malloc+free' ./program 2>&1 | head
valgrind --leak-check=full --show-leak-kinds=all ./program
MALLOC_ARENA_MAX=2 ./program        # cap glibc arenas in a container
```

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <malloc.h>

/* free() returns memory to the ALLOCATOR. The kernel only gets it back when
   the block was mmap'd, or when it sits at the very top of the heap. */
static long rss_kb(void) {
    char line[256];
    long kb = 0;
    FILE *f = fopen("/proc/self/status", "r");
    while (f && fgets(line, sizeof line, f))
        if (sscanf(line, "VmRSS: %ld", &kb) == 1) break;
    if (f) fclose(f);
    return kb;
}

int main(void) {
    enum { N = 100000 };
    static char *small[N];
    printf("start          %6ld kB\n", rss_kb());

    for (int i = 0; i < N; i++) memset(small[i] = malloc(1000), 1, 1000);
    printf("100k x 1 kB    %6ld kB\n", rss_kb());

    /* Free all but the LAST block. That one survivor pins the heap top. */
    for (int i = 0; i < N - 1; i++) free(small[i]);
    printf("free 99,999    %6ld kB   <- barely moves\n", rss_kb());

    malloc_trim(0);                          /* madvise() the free pages away */
    printf("malloc_trim    %6ld kB   <- now the kernel has them\n", rss_kb());

    size_t big_size = 200UL * 1024 * 1024;   /* above the mmap threshold */
    char *big = malloc(big_size);
    memset(big, 1, big_size);                /* touch it, or RSS will not move */
    printf("one 200 MB     %6ld kB\n", rss_kb());
    free(big);
    printf("free it        %6ld kB   <- munmap'd, gone at once\n", rss_kb());
    free(small[N - 1]);
    return 0;
}
/* start            1404 kB
   100k x 1 kB    100892 kB
   free 99,999    100892 kB   <- barely moves
   malloc_trim      2468 kB   <- now the kernel has them
   one 200 MB     207272 kB
   free it          2468 kB   <- munmap'd, gone at once */
```

<a id="34-3-splitting-and-merging-step-by-step"></a>

#### 34.3 Splitting and merging, step by step

The buddy allocator is easier to see than to describe. Follow one free block of 16 pages as it is split for small requests and then put back together.

> **Interactive animation:** `buddy` — rendered by the page script in the HTML version.

### Questions

1. How does the buddy allocator find a block's neighbour to merge with, without searching?

#### 1. Flip One Bit **Start XOR block size**

By flipping one bit. A block of `2ᵏ` pages always starts at a multiple of `2ᵏ`, so the block it was split from is identified by `start XOR 2ᵏ`. On free, compute the buddy, check whether it is also free at the same size, merge, and repeat one level up. Allocation splits downwards and freeing merges upwards, each in at most `log₂` steps. The cost is internal fragmentation: a request for 5 pages receives 8.

```javascript
// A buddy allocator over 2^maxOrder pages. free[k] holds the start page of
// every free block of 2^k pages.
class Buddy {
    constructor(maxOrder) {
        this.maxOrder = maxOrder;
        this.free = Array.from({ length: maxOrder + 1 }, () => new Set());
        this.free[maxOrder].add(0);
    }
    alloc(order) {
        let k = order;
        while (k <= this.maxOrder && !this.free[k].size) k++;   // smallest that fits
        if (k > this.maxOrder) return null;
        const [start] = this.free[k];
        this.free[k].delete(start);
        while (k > order) this.free[--k].add(start + 2 ** k);   // split, keep the left half
        return start;
    }
    release(start, order) {
        while (order < this.maxOrder) {
            const buddy = start ^ (2 ** order);                 // flip ONE bit
            if (!this.free[order].delete(buddy)) break;         // buddy busy: stop
            start = Math.min(start, buddy);                     // merge and go up
            order++;
        }
        this.free[order].add(start);
    }
    toString() { return this.free.map((s, k) => `${2 ** k}:[${[...s]}]`).join(" "); }
}

const mem = new Buddy(4);                       // 16 pages, one free block
const a = mem.alloc(0), b = mem.alloc(1);       // 1 page, then 2 pages
console.log("a =", a, " b =", b);
console.log(String(mem));
mem.release(a, 0); mem.release(b, 1);
console.log(String(mem));
// a = 0  b = 2
// 1:[1] 2:[] 4:[4] 8:[8] 16:[]        <- the 16 was split 8, 4, 2, 1
// 1:[] 2:[] 4:[] 8:[] 16:[0]          <- and merged all the way back
```

> **Interactive animation:** `q-34-buddy-xor`

<a id="35-cpu-caches-and-coherence"></a>

## 35. CPU Caches, MESI & False Sharing

### Theory

> **Interactive animation:** `memory-hierarchy` — rendered by the page script in the HTML version.

Every level of that ladder is a cache for the level below, and every one works for the same two reasons: **temporal locality** (what you touched, you will touch again) and **spatial locality** (what is beside it, you will touch next). The OS did not invent these; it exploits them, and so should your data structures.

#### When to Use It & How to Approach Problems with It

1. **Threads with separate counters do not scale?** Check whether the counters share a 64-byte line, and pad them apart.
2. **Writing a loop over a matrix?** Follow the memory order so each fetched line is used fully.
3. **A second read of a file is much faster?** That is the page cache. Allow for it when you benchmark.
4. **A write returned quickly?** The data may still be a dirty page in RAM. Use `fsync`, covered in [topic 40](#40-crash-consistency-and-journalling).

<a id="35-1-the-cache-line-is-the-unit-not-the-byte"></a>

#### 35.1 The cache line is the unit, not the byte

Memory moves in 64-byte lines. Reading one byte fetches 64. This has two consequences worth internalising:

- **Sequential access is nearly free** — The first byte of a line costs a miss; the next 63 are hits. Plus the prefetcher notices the pattern and fetches ahead.
- **False sharing** — Two threads writing two *different* variables that share one line will ping-pong that line between cores, each invalidating the other. The variables are independent; the performance is not. Pad hot per-thread counters to 64 bytes.

> **Diagram:** `false-sharing-one-line` — Two separate counters, one cache line: the line ping-pongs. Same 64-byte line: core 0 writes a, core 1 writes b, each write invalidates the other copy. Padded to 64 bytes: each core keeps its own line.

> **Key idea**
>
> Row-major traversal of a 2-D array is often 5–10× faster than column-major, for one reason: the row walk uses all 64 bytes of every line it fetches, and the column walk uses 4 of them. No algorithmic change, no different Big-O — just respecting the transfer unit. This is the highest return-on-effort optimisation in most numeric code.

<a id="35-2-the-page-cache"></a>

#### 35.2 The page cache

The OS's own cache, and the largest consumer of RAM on a typical server. Every file read and write goes through it unless you explicitly opt out with `O_DIRECT`. A read that hits is a `memcpy`; a write returns as soon as the data is in a dirty page, and a kernel thread flushes it later.

This is why `free` showing "almost no free memory" is normal and healthy — the kernel is using idle RAM as cache and will drop it instantly on demand. The number to read is **MemAvailable**, not **MemFree**.

**The page cache in action**

```bash
# 'buff/cache' is not used memory - 'available' is what you can still get.
free -h

# Cold vs warm read of the same file:
sync; echo 3 | sudo tee /proc/sys/vm/drop_caches >/dev/null
time cat bigfile > /dev/null      # cold: limited by the disk
time cat bigfile > /dev/null      # warm: limited by memcpy

# How much of a specific file is cached right now?
vmtouch -v bigfile

# Dirty pages awaiting writeback - large values mean a big loss window
# on power failure, and latency spikes when the flush finally happens.
grep -E 'Dirty|Writeback' /proc/meminfo
sysctl vm.dirty_ratio vm.dirty_background_ratio
```

```python
import os, time

PATH = "/tmp/cache-demo.bin"
with open(PATH, "wb") as f:
    f.write(os.urandom(256 * 1024 * 1024))

def read_all():
    t = time.perf_counter()
    with open(PATH, "rb") as f:
        while f.read(1 << 20):
            pass
    return time.perf_counter() - t

print(f"first read (may hit disk): {read_all():.3f}s")
print(f"second read (page cache) : {read_all():.3f}s")

# Tell the kernel what you intend, and it will behave better:
fd = os.open(PATH, os.O_RDONLY)
os.posix_fadvise(fd, 0, 0, os.POSIX_FADV_SEQUENTIAL)  # readahead aggressively
os.posix_fadvise(fd, 0, 0, os.POSIX_FADV_DONTNEED)    # drop it after use
os.close(fd)
os.unlink(PATH)
```

### Questions

1. Two threads use separate counters yet run eight times slower. Why?

Two threads increment two different counters and never touch each other's data. Why is the program eight times slower than it should be?

#### 1. Space the Counters Apart **False sharing**

False sharing. Coherence works on 64-byte lines, not on variables. If both counters sit in one line, each write must first take exclusive ownership of that line, invalidating the copy in the other core. The line then ping-pongs between them, and every increment becomes a cache miss. Move the counters at least 64 bytes apart — 128 is safer, because some prefetchers fetch lines in pairs — and the interference disappears with no change to the logic.

```javascript
const { Worker, isMainThread, workerData } = require("node:worker_threads");
const LOOPS = 20_000_000;

if (!isMainThread) {
    const { shared, slot } = workerData;
    for (let i = 0; i < LOOPS; i++) Atomics.add(shared, slot, 1);
    process.exit(0);
}

// Two threads, two DIFFERENT counters. Only the distance between them changes.
async function time(label, slotB) {
    const shared = new Int32Array(new SharedArrayBuffer(1024));
    const start = performance.now();
    await Promise.all([0, slotB].map((slot) => new Promise((done) =>
        new Worker(__filename, { workerData: { shared, slot } }).on("exit", done))));
    console.log(label, Math.round(performance.now() - start), "ms");
}

(async () => {
    await time("same cache line (4 bytes apart)  :", 1);
    await time("separate lines  (256 bytes apart):", 64);
})();
// same cache line (4 bytes apart)  : 2055 ms
// separate lines  (256 bytes apart): 240 ms      (4-core x86 VM; ratio varies)
```

> **Interactive animation:** `q-35-false-sharing`

<a id="unit-9"></a>

## Unit 9 — IPC, Signals, File Systems & Storage I/O

Deep IPC mechanisms, signal semantics, the VFS layer, on-disk file system layouts, crash consistency, async I/O and HDD vs SSD internals.

<a id="36-ipc-internals"></a>

## 36. Inter-Process Communication in Depth

### Theory

Isolation is the point of a process, so communication must be explicit. The mechanisms differ mainly in how many times the data is copied and who does the synchronising.

1. **Pipe / FIFO** — *Copies:* 2; *Sync included:* yes — blocks when full or empty; *Scope:* one machine; *Typical latency:* ~5 µs
2. **Unix domain socket** — *Copies:* 2; *Sync included:* yes; *Scope:* one machine; *Typical latency:* ~10 µs
3. **TCP loopback** — *Copies:* 2+; *Sync included:* yes; *Scope:* network; *Typical latency:* ~30 µs
4. **POSIX message queue** — *Copies:* 2; *Sync included:* yes, with priorities; *Scope:* one machine; *Typical latency:* ~10 µs
5. **Shared memory** — *Copies:* **0**; *Sync included:* **no — you provide it**; *Scope:* one machine; *Typical latency:* ~100 ns
6. **Signal** — *Sync included:* n/a; *Scope:* one machine; *Typical latency:* ~2 µs
7. **eventfd / futex** — *Sync included:* yes; *Scope:* one machine; *Typical latency:* ~1 µs

#### When to Use It & How to Approach Problems with It

1. **Which IPC first?** Start with a Unix domain socket. Move to shared memory only after you have measured that copying is the bottleneck.
2. **Parent and child both hang?** Check for two full pipes. Keep reading one while you write the other.
3. **Several writers on one pipe?** Keep each message within `PIPE_BUF`, or lines can interleave.
4. **Need to hand an open file to another process?** A Unix domain socket can pass the descriptor itself.

<a id="36-1-pipes"></a>

#### 36.1 Pipes

A pipe is a fixed-size kernel buffer (64 KB by default) with a read end and a write end. Its behaviour encodes two important rules: a writer blocks when the buffer is full — back-pressure again — and a reader sees end-of-file only when the *last* write descriptor closes. Forgetting to close the parent's copy of the write end is the classic reason a pipeline hangs forever.

Writing more than `PIPE_BUF` (4096 bytes) at once is not atomic, so concurrent writers can interleave mid-message. This is exactly why several processes sharing one pipe to a log collector produce occasional mangled lines.

<a id="36-2-shared-memory"></a>

#### 36.2 Shared memory

Map the same physical frames into two address spaces and communication becomes an ordinary memory write: no syscall, no copy, nanoseconds. In exchange you get no synchronisation whatsoever and must supply it yourself — typically with a process-shared mutex or an atomic ring buffer placed *inside* the shared region.

> **Diagram:** `ipc-pipe-vs-shm` — A Pipe Copies the Data Twice, Shared Memory Not at All. Pipe: A writes → kernel buffer → B reads (2 copies). Shared memory: A writes the shared frame → B reads it (0 copies, you add the lock).

> **Interactive animation:** `shm-ring` — rendered by the page script in the HTML version.

**Shared memory between processes**

```python
import multiprocessing as mp
import time

def worker(buf, lock, n):
    for _ in range(n):
        with lock:                     # the OS gives you ZERO sync here -
            buf[0] += 1                # without the lock this loses updates

if __name__ == "__main__":
    # Genuinely shared memory: one physical page mapped into both processes.
    buf = mp.Array("q", 1, lock=False)
    lock = mp.Lock()                   # a process-shared futex

    N = 200_000
    ps = [mp.Process(target=worker, args=(buf, lock, N)) for _ in range(2)]
    t = time.perf_counter()
    [p.start() for p in ps]; [p.join() for p in ps]

    print("counter:", buf[0], "expected:", 2 * N)
    print(f"{(time.perf_counter() - t) / (2 * N) * 1e9:.0f} ns per locked increment")

    # Compare with a Queue, which copies through a pipe and pickles:
    q = mp.Queue()
    t = time.perf_counter()
    for i in range(20_000):
        q.put(i); q.get()
    print(f"{(time.perf_counter() - t) / 20_000 * 1e6:.1f} µs per queue round trip")
```

```c
#include <stdio.h>
#include <fcntl.h>
#include <unistd.h>
#include <sys/mman.h>
#include <sys/wait.h>
#include <pthread.h>

typedef struct {
    pthread_mutex_t lock;          /* the mutex lives IN the shared region */
    long counter;
} shared_t;

int main(void) {
    shared_t *s = mmap(NULL, sizeof *s, PROT_READ | PROT_WRITE,
                       MAP_SHARED | MAP_ANONYMOUS, -1, 0);

    /* A normal mutex is only valid within one address space. This
       attribute is what makes it work across processes. */
    pthread_mutexattr_t attr;
    pthread_mutexattr_init(&attr);
    pthread_mutexattr_setpshared(&attr, PTHREAD_PROCESS_SHARED);
    pthread_mutexattr_setrobust(&attr, PTHREAD_MUTEX_ROBUST); /* survive a crash */
    pthread_mutex_init(&s->lock, &attr);

    if (fork() == 0) {
        for (int i = 0; i < 100000; i++) {
            pthread_mutex_lock(&s->lock);
            s->counter++;
            pthread_mutex_unlock(&s->lock);
        }
        _exit(0);
    }
    for (int i = 0; i < 100000; i++) {
        pthread_mutex_lock(&s->lock);
        s->counter++;
        pthread_mutex_unlock(&s->lock);
    }
    wait(NULL);
    printf("%ld\n", s->counter);       /* 200000 */
    return 0;
}
```

> **Interview**
>
> **"Which IPC would you choose?"** Default to a Unix domain socket: bidirectional, connection-oriented, works with `epoll`, and it can pass file descriptors between processes — a genuinely unique capability that underpins privilege separation in browsers and `systemd` socket activation. Reach for shared memory only when you have measured that the copy is your bottleneck, because you inherit the entire synchronisation problem.

### Questions

1. Parent and child hang on large messages over two pipes. Why?

A parent and child exchange data through two pipes, and with large messages both hang. What happened?

#### 1. Drain While You Write **64 KB per pipe**

A pipe deadlock. The parent writes a large request while the child, having produced a large reply, is blocked writing it. Each pipe holds only 64 KB, so both writers are asleep waiting for a reader that is itself asleep in `write`. With small messages everything fits in the buffers and the bug is invisible, which is why it survives testing. Always drain the output *while* writing the input: a second thread, non-blocking descriptors with `epoll`, or a helper that does it for you such as Python's `subprocess.communicate()`.

> **Interactive animation:** `q-36-pipe-deadlock`

<a id="37-signals"></a>

## 37. Signals

### Theory

A signal is a software interrupt delivered to a process: one small integer, arriving at an arbitrary point in execution. Standard signals do not queue either — five `SIGCHLD`s sent while one is pending arrive as one, which is why a handler must call `waitpid` in a loop. It is the oldest IPC mechanism in Unix and by far the most misunderstood.

1. **`SIGTERM` (15)** — *Default:* terminate; *Catchable:* yes; *Meaning:* polite "please stop" — what orchestrators send first
2. **`SIGKILL` (9)** — *Default:* terminate; *Catchable:* **no**; *Meaning:* the kernel removes you; no cleanup, no handler
3. **`SIGINT` (2)** — *Default:* terminate; *Catchable:* yes; *Meaning:* Ctrl-C from the terminal
4. **`SIGSEGV` (11)** — *Default:* core dump; *Catchable:* yes; *Meaning:* you touched an address you may not: unmapped, or the wrong permission
5. **`SIGPIPE` (13)** — *Default:* terminate; *Catchable:* yes; *Meaning:* wrote to a pipe or socket with no reader
6. **`SIGCHLD` (17)** — *Default:* ignore; *Catchable:* yes; *Meaning:* a child stopped or exited — reap it here
7. **`SIGSTOP` (19)** — *Default:* stop; *Catchable:* **no**; *Meaning:* freeze; only `SIGCONT` resumes
8. **`SIGHUP` (1)** — *Default:* terminate; *Catchable:* yes; *Meaning:* terminal closed; by convention, "reload config"

> **Warning**
>
> **A signal handler runs on your thread's stack, at an arbitrary instruction.** It may interrupt `malloc` halfway through updating its free list. So a handler may only call **async-signal-safe** functions — a short list that excludes `printf`, `malloc` and almost every library you would want. Calling `printf` from a handler is the most common signal bug and it deadlocks rarely enough to reach production.

The standard discipline is the **self-pipe trick** or its modern replacements: the handler does nothing but set a `volatile sig_atomic_t` flag or write one byte to a pipe, and the real work happens in the main loop where normal rules apply. Linux offers `signalfd` and `eventfd` to make signals just another readable descriptor in your `epoll` set, which is strictly better.

> **Diagram:** `signal-handler-sets-flag` — The Handler Only Sets a Flag, the Main Loop Does the Work. `SIGTERM` arrives → handler sets `stop = 1` → main code resumes → loop sees the flag → flush, close, exit.

> **Interactive animation:** `signal-shutdown` — rendered by the page script in the HTML version.

**Graceful shutdown, done correctly**

```python
import signal, socket, sys, time

running = True

def on_term(signum, frame):
    # In Python the interpreter defers handlers to bytecode boundaries,
    # so this is safe-ish - but keep it to a flag regardless.
    global running
    running = False

signal.signal(signal.SIGTERM, on_term)
signal.signal(signal.SIGINT, on_term)

# Ignore SIGPIPE and handle the EPIPE error instead: otherwise a client
# disconnecting mid-response kills your whole server.
signal.signal(signal.SIGPIPE, signal.SIG_IGN)

print("working; send SIGTERM to stop cleanly")
while running:
    time.sleep(0.1)                  # ...real work here

print("draining connections, flushing, closing")   # THIS is why SIGTERM
sys.exit(0)                                        # is sent before SIGKILL
```

```c
#include <stdio.h>
#include <signal.h>
#include <unistd.h>
#include <string.h>

static volatile sig_atomic_t stop = 0;   /* the only safe handler state */

static void on_term(int sig) {
    (void)sig;
    stop = 1;                            /* no printf, no malloc, no locks */
}

int main(void) {
    struct sigaction sa;
    memset(&sa, 0, sizeof sa);
    sa.sa_handler = on_term;
    sigemptyset(&sa.sa_mask);
    sa.sa_flags = SA_RESTART;            /* restart interrupted syscalls */
    sigaction(SIGTERM, &sa, NULL);
    sigaction(SIGINT, &sa, NULL);
    signal(SIGPIPE, SIG_IGN);            /* handle EPIPE in code instead */

    /* The obvious loop, while (!stop) pause();, has a lost wakeup: a signal
       landing between the test and the pause() is missed and we sleep forever.
       So block the signals, and let sigsuspend() unblock + sleep atomically -
       the same reason a condition variable takes the mutex (see section 26). */
    sigset_t block, old;
    sigemptyset(&block);
    sigaddset(&block, SIGTERM);
    sigaddset(&block, SIGINT);
    sigprocmask(SIG_BLOCK, &block, &old);

    while (!stop) {
        sigsuspend(&old);
    }
    sigprocmask(SIG_SETMASK, &old, NULL);

    printf("clean shutdown\n");          /* safe here - not in the handler */
    return 0;
}
```

#### When to Use It & How to Approach Problems with It

1. **Writing a handler?** Only set a flag or write one byte to a pipe. Do the real work in the main loop.
2. **Shutting down a server?** Stop taking new requests, finish the open ones, then exit, with a deadline before `SIGKILL`.
3. **Children left as zombies?** One `SIGCHLD` can stand for several exits, so call `waitpid` in a loop.
4. **Already running an `epoll` loop?** Use `signalfd` so signals arrive as one more readable descriptor.

### Questions

1. Implement graceful shutdown for an HTTP server. In what order must things happen?

#### 1. Drain Before You Exit **Deadline before `SIGKILL`**

On `SIGTERM`: stop accepting new connections, let in-flight requests finish, close idle keep-alive connections (otherwise they hold the server open), flush, then exit. Add a deadline shorter than the orchestrator's — Kubernetes allows 30 seconds and `docker stop` allows 10 — so that *you* decide what to do with a stuck request instead of `SIGKILL` deciding for you.

```javascript
const http = require("node:http");
const server = http.createServer((req, res) => setTimeout(() => res.end("ok\n"), 200));
server.listen(0);

process.once("SIGTERM", () => {
    console.log("SIGTERM: draining");
    server.close(() => console.log("last request done, exiting"));   // stop accepting
    server.closeIdleConnections();                    // automatic since Node 19
    setTimeout(() => process.exit(1), 8000).unref();  // safety net, before the SIGKILL
});

setTimeout(() => process.kill(process.pid, "SIGTERM"), 100);   // simulate the orchestrator
// SIGTERM: draining
// last request done, exiting
```

> **Interactive animation:** `q-37-drain-order`

<a id="38-vfs-and-descriptors"></a>

## 38. VFS, File Descriptors & Open File Table

### Theory

"Everything is a file" means one interface — `open`, `read`, `write`, `close`, `lseek` — serves regular files, directories, devices, pipes, sockets, and kernel data exposed through `/proc` and `/sys`. One vocabulary, dozens of implementations behind a dispatch table.

#### When to Use It & How to Approach Problems with It

1. **A redirection behaves oddly?** Apply the redirections from left to right. `2>&1` copies wherever standard output points at that moment.
2. **Several processes append to one log?** Open it with `O_APPEND` so each write lands at the end.
3. **Replacing a file that others are reading?** Write a new file, then rename it over the old one on the same file system.
4. **Space not freed after delete?** Look for an open descriptor or another hard link, as in [topic 11](#11-files-and-file-systems).

<a id="38-1-the-three-levels"></a>

#### 38.1 The three levels

> **Diagram:** `fd-open-file-inode` — Descriptors Point at Open File Entries, Which Point at Inodes. fd 0 → offset 0 entry → inode 12; fds 1 and 2 → one shared entry (offset 4096) → inode 8421; fd 3 → its own entry (offset 0) → inode 8421.

Every behaviour you have wondered about falls out of that picture. Redirecting both stdout and stderr with `>file 2>&1` makes them share an offset so their output interleaves correctly; `>file 2>file` creates two entries with independent offsets and they overwrite each other. A child inherits descriptors after `fork`, so parent and child share the offset — and appending safely from several processes needs `O_APPEND`, which makes seek-and-write atomic in the kernel.

> **Interactive animation:** `redirect-offsets` — rendered by the page script in the HTML version.

<a id="38-2-directories-are-just-files"></a>

#### 38.2 Directories are just files

A directory's contents are (name → inode number) pairs. The name is not in the inode. Consequences:

- **Hard link** — A second name for the same inode. The inode has a link count; the data goes away when it reaches zero *and* no process holds it open.
- **Symbolic link** — A tiny file containing a path. Resolved at every lookup, may dangle, may cross file systems.
- **Rename is atomic** — Within one file system it only rewrites directory entries, so it is instant regardless of file size — and it is the standard trick for atomic file replacement.
- **Delete does not free space** — Unlinking drops the link count; if a process still has it open, the blocks stay until the last descriptor closes.

**Descriptors, links and atomic replacement**

```python
import os, tempfile

# Two opens = two offsets. dup = one offset shared.
a = os.open("/etc/passwd", os.O_RDONLY)
b = os.open("/etc/passwd", os.O_RDONLY)
c = os.dup(a)
os.read(a, 4)
for name, fd in (("a", a), ("b", b), ("c", c)):
    print(name, "offset:", os.lseek(fd, 0, os.SEEK_CUR))
    os.close(fd)
# a offset: 4
# b offset: 0      <- independent open file entry
# c offset: 4      <- shares a's entry

# The only safe way to replace a config file: write a temp file in the
# SAME directory, fsync it, then rename. rename() is atomic, so a reader
# sees either the whole old file or the whole new one - never a partial.
def atomic_write(path, data):
    d = os.path.dirname(os.path.abspath(path))
    fd, tmp = tempfile.mkstemp(dir=d)
    try:
        with os.fdopen(fd, "w") as f:
            f.write(data)
            f.flush()
            os.fsync(f.fileno())          # the data is now durable
        os.replace(tmp, path)             # atomic swap of the name
    except BaseException:
        os.unlink(tmp)                    # failed before the swap: clean up
        raise
    dirfd = os.open(d, os.O_RDONLY)       # now make the RENAME durable too
    try:
        os.fsync(dirfd)
    finally:
        os.close(dirfd)

atomic_write("/tmp/config.json", '{"ok": true}')
```

```bash
# Names are cheap; the inode is the file.
echo hello > a
ln a b                      # hard link - same inode
ln -s a c                   # symlink   - a small file containing "a"
stat -c '%i %h %n' a b c    # inode, link count, name
rm a; cat b                 # fine: link count was 2
cat c                       # broken: the symlink pointed at the NAME

# "df says full, du says empty": deleted-but-open files.
lsof +L1
ls -l /proc/*/fd 2>/dev/null | grep deleted

# Descriptor limits - the usual cause of "too many open files".
ulimit -n
cat /proc/<pid>/limits | grep 'open files'
ls /proc/<pid>/fd | wc -l
```

### Questions

1. What is the difference between `cmd >log 2>&1` and `cmd 2>&1 >log`?

#### 1. Apply Redirections Left to Right **Order decides where errors go**

Redirections are applied left to right, and each is just an `open` or a `dup2` on the descriptor table. In the first, fd 1 is pointed at the file, then fd 2 is made a copy of fd 1 — both go to the file and share one offset. In the second, fd 2 is copied from fd 1 *while fd 1 is still the terminal*, and only then is fd 1 moved to the file. Errors stay on the screen. `2>&1` means "copy where fd 1 points right now", not "follow fd 1 from here on".

```bash
sh -c 'echo out; echo err >&2' >log 2>&1 ; cat log
# out
# err
sh -c 'echo out; echo err >&2' 2>&1 >log ; cat log
# err        <- straight to the terminal
# out        <- only stdout reached the file
```

> **Interactive animation:** `q-38-redirect-order`

<a id="39-file-system-implementation"></a>

## 39. File System Implementation

### Theory

A disk offers fixed-size blocks at numeric addresses. A file system builds named, growable byte streams on top. Its on-disk layout is always some version of the same four regions.

> **Diagram:** `fs-layout-path-walk` — Opening /home/pankaj/notes.txt Takes 8 Cold Disk Reads. boot, super block, bitmaps, inode table, data blocks. Then inode of `/` → its entries → `home` → `pankaj` → `notes.txt` → first data block: 8 reads.

> **Interactive animation:** `inode` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Finding a maximum file size?** Add the blocks reached by direct, single, double and triple pointers, then multiply by the block size.
2. **Cost of reading one byte far into a file?** Find which pointer level covers its block, then count the uncached reads along the way.
3. **Comparing layouts?** Ask three things of each: can the file grow, is random access cheap, and does it fragment?
4. **Large contiguous files?** Extents describe a run as start and length, so they need far fewer entries.

<a id="39-1-three-ways-to-record-where-the-data-is"></a>

#### 39.1 Three ways to record where the data is

- **Contiguous** — Store start and length. Fast sequential reads, trivial random access — and external fragmentation plus the impossibility of growth. Used only for read-only media.
- **Linked** — Each block points at the next. No fragmentation, no growth limit — and random access is `O(n)` because you must walk. FAT is this, with the pointers pulled out into one table so the walk is at least in memory.
- **Indexed (inodes)** — An index block holds the block numbers. Direct pointers for small files, single/double/triple indirection for large ones. Random access in a bounded number of steps, no fragmentation, and small files stay cheap.
- **Extents** — Store (start, length) pairs instead of individual block numbers. A 1 GB contiguous file needs one extent rather than 262,144 pointers. Every modern file system — ext4, XFS, btrfs, NTFS — uses these.

<a id="39-2-the-vfs-layer"></a>

#### 39.2 The VFS layer

Linux supports dozens of file systems behind one API through the **virtual file system**: an abstract set of objects (superblock, inode, dentry, file) with operation tables that each concrete file system fills in. `read()` calls `file->f_op->read_iter()`, and whether that lands in ext4, NFS, procfs or FUSE is invisible to your program. It is straightforward object-oriented dispatch written in C, and it is what lets `/proc` pretend to be files that do not exist.

The **dentry cache** sits in front of it, memoising path components so the eight-read walk above happens once rather than on every `open`. This cache is frequently the largest slab consumer on a busy file server.

### Questions

1. Find the largest file size and the cost of reading byte 1,000,000

With 4 KB blocks and 12 direct pointers, how large can a file be, and what does reading byte 1,000,000 cost?

#### 1. Walk the Pointer Tree **Two reads uncached**

One 4 KB block holds 1,024 four-byte pointers. So the limits are 48 KB through direct pointers, about 4 MB more with single indirection, 4 GB with double and 4 TB with triple. Byte 1,000,000 is in block 244, which needs one indirect block: two reads, or one when the indirect block is cached. A disk can also have gigabytes free and still refuse to create a file: with a fixed inode table, millions of tiny files exhaust the *inodes* first. `df -i` shows it.

```javascript
const BLOCK = 4096, PER_BLOCK = BLOCK / 4;          // 1024 four-byte pointers

// How many index blocks must be read before the data block at this offset?
function locate(offset) {
    let n = Math.floor(offset / BLOCK);
    if (n < 12) return `direct[${n}]`;
    n -= 12;
    if (n < PER_BLOCK) return `single -> [${n}]`;
    n -= PER_BLOCK;
    if (n < PER_BLOCK ** 2) return `double -> [${Math.floor(n / PER_BLOCK)}] -> [${n % PER_BLOCK}]`;
    n -= PER_BLOCK ** 2;
    return `triple -> [${Math.floor(n / PER_BLOCK ** 2)}] -> ...`;
}

for (const offset of [0, 1_000_000, 100 * 1024 ** 2, 10 * 1024 ** 3]) {
    console.log(String(offset).padEnd(12), locate(offset));
}
const maxBlocks = 12 + PER_BLOCK + PER_BLOCK ** 2 + PER_BLOCK ** 3;
console.log("max file:", (maxBlocks * BLOCK / 1024 ** 4).toFixed(2), "TiB");
// 0            direct[0]
// 1000000      single -> [232]
// 104857600    double -> [23] -> [1012]
// 10737418240  triple -> [1] -> ...
// max file: 4.00 TiB
```

> **Interactive animation:** `q-39-locate-byte`

<a id="40-crash-consistency-and-journalling"></a>

## 40. Crash Consistency & Journalling

### Theory

Appending one block to a file requires three separate writes: the data block, the inode (size and the new pointer), and the free-space bitmap. A crash between any two leaves the file system *inconsistent* — and the disk may reorder them, so "between" is not even well defined.

1. **data only**: harmless — the block is not referenced by anything
2. **inode only**: the file points at a block the bitmap says is free: it will be handed to another file
3. **bitmap only**: a leaked block — space lost until `fsck`
4. **inode + bitmap**: the file contains whatever garbage was in that block: possibly another user's old data

#### When to Use It & How to Approach Problems with It

1. **An update touches several blocks?** Ask what is left if the power fails after each write, in any order.
2. **Recovering with a journal?** Redo the committed transactions and ignore the incomplete ones.
3. **File contents must be safe, not only the file system?** Call `fsync`. Ordered mode journals metadata, not your data.
4. **Choosing a journal mode?** Keep `ordered` unless you can accept stale data with `writeback`, or need `journal` for both data and metadata.

<a id="40-1-from-fsck-to-journalling"></a>

#### 40.1 From `fsck` to journalling

The original answer was to scan the entire file system after a crash and repair whatever looks wrong. `fsck` works, is unbearably slow on a large volume, and cannot recover intent — it can tell that a block is orphaned but not what the file was supposed to contain.

**Journalling** borrows write-ahead logging from databases. Before touching the real structures, write what you are about to do into a circular log and commit it. After a crash, replay the log — every committed transaction is redone, every incomplete one ignored. Recovery time depends on the journal size, not the disk size, which is why a modern machine mounts in seconds after a power cut.

- **journal (full)** — Data and metadata both go to the journal. Safest, and everything is written twice.
- **ordered (default)** — Only metadata is journalled, but data is forced to disk *before* the metadata that references it. You never see another file's old bytes.
- **writeback** — Metadata journalled, data unordered. Fast, and after a crash a file can contain stale data from whoever owned that block previously.
- **Copy-on-write** — ZFS and btrfs never overwrite: they write new blocks and atomically swap the root pointer. No journal at all, plus free snapshots — at the cost of fragmentation over time.

> **Diagram:** `journal-commit-point` — The Commit Record Decides What a Crash Leaves Behind. data → journal → commit → checkpoint; a crash before the commit is ignored, a crash after it is replayed.

<a id="40-2-fsync-is-the-only-durability-promise"></a>

#### 40.2 `fsync` is the only durability promise

`write()` returning means the bytes are in the page cache. Nothing more. Until `fsync` returns, a power cut loses them. And `fsync` on the file is not enough when you created or renamed it — the *directory entry* needs its own `fsync`, which is the step almost everyone omits.

> **Warning**
>
> It gets worse: on Linux, if `fsync` fails, the dirty pages may be marked clean and dropped, so **retrying `fsync` can return success while your data is gone**. This is the "fsyncgate" that led PostgreSQL to panic and recover from the WAL rather than retry. The lesson for application code: treat a failed `fsync` as an unrecoverable error for that file, not something to retry.

**What durability costs**

```python
import os, time

def bench(label, do_fsync, n=2000):
    fd = os.open("/tmp/durability", os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o644)
    t = time.perf_counter()
    for i in range(n):
        os.write(fd, b"x" * 512)
        if do_fsync:
            os.fsync(fd)                  # wait for the device, every time
    os.fsync(fd)
    os.close(fd)
    dt = time.perf_counter() - t
    print(f"{label:22} {n/dt:9.0f} writes/s")

bench("page cache only", False)           # tens of thousands per second
bench("fsync every write", True)          # hundreds - this is the device

# fdatasync skips metadata that does not affect retrieval (mtime), which
# is measurably faster and is what databases use for their log files.
# The full durable-create recipe:
#   1. write the data
#   2. fsync the FILE
#   3. rename into place
#   4. fsync the DIRECTORY   <- the step everyone forgets
```

```bash
# What journalling mode is this file system using?
sudo tune2fs -l /dev/sda1 | grep -i 'features\|journal'
mount | grep ' / '                       # look for data=ordered

# Is a device lying about flush? Batteries and capacitors matter here.
sudo hdparm -W /dev/sda                  # write cache enabled?

# Measure the real fsync latency of a device:
fio --name=fsync --rw=write --bs=4k --size=64m --fsync=1 --filename=/tmp/f

# Watch writeback happening:
grep -E 'Dirty|Writeback' /proc/meminfo
sudo iotop -o                            # which process is flushing?
```

<a id="40-3-a-crash-at-every-possible-moment"></a>

#### 40.3 A crash at every possible moment

This is one append to a file, with the power cut at each point in turn. The question to ask at every step is: *is there a commit record?* That alone decides the outcome.

> **Interactive animation:** `journal` — rendered by the page script in the HTML version.

### Questions

1. Power fails halfway through a journalled update. Walk through the recovery.

#### 1. Replay Committed Transactions **No commit, no change**

On mount, the file system scans the log. A transaction with a commit record is replayed in full; one without is discarded as though it had never started. Replay must be **idempotent**, because power can fail *during recovery* too — so records say "set this block to X", never "add one to this counter". The commit record is written only after the rest of the transaction is safely on disk, which is what the flush barriers around it are for.

```javascript
// Replay a write-ahead log after a crash: redo what was committed, ignore the rest.
function recover(disk, log) {
    const committed = new Set(log.filter((r) => r.op === "commit").map((r) => r.tx));
    for (const r of log) {
        if (r.op === "set" && committed.has(r.tx)) disk[r.key] = r.value;   // redo
    }
    return disk;
}

const log = [
    { tx: 1, op: "set", key: "bitmap[7]", value: 1 },
    { tx: 1, op: "set", key: "inode.ptr", value: 7 },
    { tx: 1, op: "commit" },
    { tx: 2, op: "set", key: "bitmap[8]", value: 1 },     // power failed here:
];                                                        // no commit for tx 2

const once = recover({ "bitmap[7]": 1 }, log);            // tx 1 was half applied
console.log(once);
console.log(JSON.stringify(recover({ ...once }, log)) === JSON.stringify(once));
// { 'bitmap[7]': 1, 'inode.ptr': 7 }      <- tx 1 finished, tx 2 never happened
// true                                    <- replaying twice changes nothing
```

> **Interactive animation:** `q-40-replay-log`

<a id="41-io-subsystem"></a>

## 41. The I/O Subsystem & Async I/O

### Theory

Devices are between a thousand and a billion times slower than the CPU, so the entire I/O design is about never blocking a core on one.

> **Interactive animation:** `interrupt` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Many sockets, mostly idle?** `epoll` is a good fit. Ask which are ready, then read them.
2. **Heavy file I/O or many operations to batch?** Consider `io_uring`, which works on completion rather than readiness.
3. **Sending a file unchanged to a socket?** Use a zero-copy path so the data does not pass through your program.
4. **Before you switch models:** measure the system call share. If the disk or network dominates, the change gains little. See [topic 16](#16-system-calls-internals).

<a id="41-1-three-ways-to-move-the-data"></a>

#### 41.1 Three ways to move the data

1. **Programmed I/O with polling.** The CPU asks "ready?" in a loop and copies byte by byte. Simple, and it burns a whole core. Only sensible when the wait is shorter than an interrupt — which, at ten million packets a second, it is.
2. **Interrupt-driven I/O.** The device raises a line when ready; the CPU does something else meanwhile. The CPU still copies the data, so a fast device generates an interrupt per block and the overhead dominates.
3. **DMA.** The device controller writes straight into RAM and interrupts once when the whole transfer is complete. The CPU is uninvolved for the duration. This is how all serious I/O works.

> **Key idea**
>
> DMA is also why IOMMUs exist: a device writes directly into physical memory, so without an IOMMU to translate and check its addresses it can write *anywhere*. That is a security boundary problem, and it is why Thunderbolt DMA attacks were possible and why VMs need IOMMU support for device passthrough.

<a id="41-2-top-and-bottom-halves"></a>

#### 41.2 Top and bottom halves

An interrupt handler runs with interrupts disabled on its core, so it must be short or it delays every other device. Linux therefore splits handling: the **top half** acknowledges the device and schedules work; the **bottom half** (a softirq, workqueue or threaded handler) does the real processing later with interrupts enabled. Under extreme load even this is too expensive, so network drivers switch to **NAPI** polling — the one case where busy-waiting is correct, because at that rate there is always another packet.

<a id="41-3-the-four-i-o-models"></a>

#### 41.3 The four I/O models

1. **Blocking** — *How you wait:* the thread sleeps; *Syscalls per op:* 1; *Scales to:* hundreds of connections
2. **`select`/`poll`** — *How you wait:* pass the whole set every call; *Syscalls per op:* 1 + O(n) scan; *Scales to:* ~1000, then the scan dominates
3. **`epoll`/`kqueue`** — *How you wait:* the kernel keeps the set; you get ready ones; *Syscalls per op:* ~1 per batch; *Scales to:* hundreds of thousands
4. **`io_uring`/IOCP** — *How you wait:* shared submission and completion rings; *Syscalls per op:* **1 per batch, 0 with kernel polling (`SQPOLL`)**; *Scales to:* millions of ops/sec

**An epoll event loop**

```python
import selectors, socket

# selectors picks epoll on Linux, kqueue on BSD/macOS. One thread,
# one core, thousands of connections - because the thread only ever
# runs when a descriptor can actually make progress.
sel = selectors.DefaultSelector()

server = socket.socket()
server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
server.bind(("127.0.0.1", 8080))
server.listen(512)                       # the accept backlog IS a bounded queue
server.setblocking(False)

def on_accept(sock):
    conn, _ = sock.accept()
    conn.setblocking(False)              # essential: one slow read would
    sel.register(conn, selectors.EVENT_READ, on_read)   # stall everyone

def on_read(conn):
    data = conn.recv(4096)
    if not data:
        sel.unregister(conn); conn.close(); return
    conn.sendall(b"HTTP/1.1 200 OK\r\nContent-Length: 2\r\n\r\nok")

sel.register(server, selectors.EVENT_READ, on_accept)

while True:
    for key, _ in sel.select():          # ONE syscall returns every ready fd
        key.data(key.fileobj)

# The cardinal rule: never make a blocking call in here. One synchronous
# database query stalls every other connection on this thread - the
# many-to-one thread model's flaw, rediscovered.
```

```javascript
const net = require("node:net");

// Node IS an event loop: libuv sits on epoll_wait() (kqueue on macOS) and calls
// your callbacks only for the sockets that are ready.
const server = net.createServer((socket) => {
    socket.on("error", () => {});                    // client vanished: not fatal
    socket.on("data", () =>
        socket.end("HTTP/1.1 200 OK\r\nContent-Length: 2\r\nConnection: close\r\n\r\nok"));
});

server.listen(8080, "127.0.0.1", () => console.log("listening on 8080"));

// The same cardinal rule applies: one JSON.parse of a huge body, or one
// readFileSync, freezes every connection until it returns.
```

```bash
# Which I/O model is a process using? Look at what it blocks in.
strace -c -p <pid>              # epoll_wait? io_uring_enter? read?

# Accept backlog: Recv-Q on a LISTEN socket is the queue depth.
# If it sits at Send-Q (the limit), you are dropping connections.
ss -ltn

# Per-device I/O: %util near 100 with high await means the device is
# saturated; high await with low %util means queueing elsewhere.
iostat -xz 1

# Which process is doing the I/O?
sudo iotop -oPa
sudo biolatency-bpfcc 10 1     # latency histogram, from eBPF
```

<a id="41-4-zero-copy-not-moving-the-data-at-all"></a>

#### 41.4 Zero-copy: not moving the data at all

Serving a file the obvious way — `read` into a buffer, then `write` it to a socket — copies the bytes twice with the CPU and crosses the boundary twice for every chunk, although your program never looks at the contents.

> **Diagram:** `zero-copy-sendfile` — sendfile Skips the Trip Through Your Program. read + write: disk → page cache → your buffer → socket buffer → NIC. sendfile: disk → page cache → NIC.

1. **`sendfile`** — "send this file to that socket". The bytes never enter user space. This is how nginx serves static files and how Kafka feeds its consumers.
2. **`splice`** — the same idea between any descriptor and a pipe, used by proxies.
3. **`mmap` + `write`** — removes one copy, but pays in page faults.
4. **`MSG_ZEROCOPY`** — sends straight from your own memory. Worth it only for large messages, because the kernel must pin the pages and tell you when it has finished.

The catch: zero-copy works only if nobody has to *change* the bytes. Encrypting or compressing in user space brings the copies back, which is why kernel TLS (`kTLS`) was invented.

**In application code, stream before you optimise**

```javascript
const fs = require("node:fs");
const http = require("node:http");
const { pipeline } = require("node:stream");

http.createServer((req, res) => {
    // Wrong: readFile() holds the WHOLE file in memory, once per client.
    //   fs.readFile("big.iso", (err, data) => res.end(data));

    // Right: 64 KB at a time. pipeline() stops reading while the socket is full
    // (back-pressure) and closes the file if the client disconnects.
    pipeline(fs.createReadStream("big.iso"), res, () => {});
}).listen(8080);
```

### Questions

1. When does `io_uring` beat `epoll`, and when is it not worth it?

#### 1. Readiness Versus Completion **Batching and regular files**

They answer different questions. `epoll` says "this descriptor is *ready*, now make a syscall"; `io_uring` says "this operation is *finished*, here is the result". That gives `io_uring` two real advantages: it batches many operations into one crossing, and it works for **ordinary files**, which `epoll` cannot handle because a file always claims to be ready and then blocks. It shines for storage engines and proxies doing hundreds of thousands of operations per second. For a typical web service the database dominates and you will not measure a difference. Check your platform too: because of its record of kernel vulnerabilities, Docker's default seccomp profile blocks it.

> **Interactive animation:** `q-41-uring-or-epoll`

<a id="42-disks-ssds-and-io-scheduling"></a>

## 42. Disks, SSDs & I/O Scheduling

### Theory

#### When to Use It & How to Approach Problems with It

1. **Computing head travel?** List the requests in the order each policy serves them, then add the distances between neighbours.
2. **On an SSD?** Do not apply seek-based advice. Look at free space, TRIM and write amplification.
3. **Slow writes now and then on idle-looking flash?** Suspect garbage collection inside the drive.
4. **Random access on a spinning disk?** Sort or batch the requests. Moving the arm costs far more than the transfer.

<a id="42-1-spinning-disks"></a>

#### 42.1 Spinning disks

A read costs **seek time** (move the arm, ~5–10 ms) plus **rotational latency** (wait for the sector, half a revolution ≈ 4 ms at 7200 rpm) plus **transfer** (microseconds). Mechanical positioning is 99% of the cost, which is why sequential access is 100× faster than random and why the order you serve requests in matters so much.

> **Interactive animation:** `disk-scheduling` — rendered by the page script in the HTML version.

<a id="42-2-ssds-are-a-different-machine"></a>

#### 42.2 SSDs are a different machine

Flash has no moving parts, so seek distance is meaningless and random reads cost about the same as sequential ones. But it has a constraint no disk has: **you can program a page but you can only erase a whole block** (hundreds of pages). Overwriting 4 KB in place would mean erasing and rewriting megabytes.

The flash translation layer therefore never overwrites: it writes the new data elsewhere, remaps the logical address, and marks the old page invalid. A background **garbage collector** later consolidates partly-invalid blocks and erases them. Three consequences follow directly:

> **Diagram:** `ssd-write-elsewhere` — An SSD Never Overwrites: It Writes Elsewhere and Remaps. write logical 7 → translation layer picks empty page 3 → old page 1 is marked invalid.

- **Write amplification** — A 4 KB logical write can cost far more physical writing. Keeping free space (over-provisioning) reduces it substantially.
- **TRIM matters** — The drive cannot know a block is unused unless the file system says so. Without TRIM the GC preserves data nobody wants.
- **Latency is bimodal** — Most writes are fast; the one that triggers GC is not. This is a common source of unexplained p99 spikes on otherwise idle-looking storage.

1. **Random read latency** — *HDD:* ~10 ms; *SATA SSD:* ~100–150 µs; *NVMe SSD:* ~60–100 µs
2. **Random IOPS** — *HDD:* ~100; *SATA SSD:* ~90,000; *NVMe SSD:* ~1,000,000
3. **Sequential vs random** — *HDD:* 100× difference; *SATA SSD:* ~2× difference; *NVMe SSD:* ~2× difference
4. **Right I/O scheduler** — *HDD:* `bfq` / `mq-deadline`; *SATA SSD:* `mq-deadline`; *NVMe SSD:* `none`

> **Warning**
>
> Carrying spinning-disk intuition to flash produces confidently wrong advice. "Defragment the database", "sort your I/O by offset", "sequential-only workloads" — all were sound in 2005 and are now noise or actively harmful (defragmenting an SSD just burns write cycles). Check what the device *is* before applying a rule about what it used to be.

**Knowing your storage**

```bash
# Rotational? 1 = spinning disk, 0 = SSD.
cat /sys/block/sda/queue/rotational

# Which scheduler is in use, and what is available?
cat /sys/block/nvme0n1/queue/scheduler      # [none] mq-deadline kyber bfq
echo none | sudo tee /sys/block/nvme0n1/queue/scheduler

# Queue depth and read-ahead - both worth tuning per workload.
cat /sys/block/sda/queue/nr_requests
blockdev --getra /dev/sda

# Measure rather than assume: random vs sequential on this device.
fio --name=randread --ioengine=libaio --direct=1 --rw=randread \
    --bs=4k --iodepth=32 --size=1G --runtime=30 --filename=/tmp/fio

# Is TRIM running?
sudo systemctl status fstrim.timer
lsblk --discard                              # DISC-GRAN non-zero = supported
```

<a id="42-3-raid-many-disks-acting-as-one"></a>

#### 42.3 RAID: many disks acting as one

One disk is slow and will eventually die. RAID combines several, and each level is a different answer to "how much space will you give up, and for what?"

1. **RAID 0 (striping)** — spreads blocks over all disks. Full capacity, fastest, and **any** single failure loses everything.
2. **RAID 1 (mirroring)** — every block is written twice. Half the capacity, fast reads, simple recovery.
3. **RAID 5 (single parity)** — survives one failure and costs one disk of space. Small writes are slow: each one must read the old data and old parity, then write both back.
4. **RAID 6 (double parity)** — survives two failures. Preferred for large disks, where a rebuild takes many hours and a second failure in that window is a real possibility.
5. **RAID 10 (mirrored, then striped)** — half the capacity, with no parity penalty. The usual choice for databases.

> **Diagram:** `raid5-xor-rebuild` — RAID 5 Rebuilds a Dead Disk by XOR of the Others. disks `1011`, `0110`, `1100`, parity `0001`; disk 1 dies → `1011 XOR 1100 XOR 0001 = 0110`.

**How parity brings a dead disk back**

```javascript
// RAID 5 parity is XOR. Lose any ONE disk and XOR of the rest rebuilds it.
const disks = [0b1011, 0b0110, 0b1100];
const parity = disks.reduce((a, b) => a ^ b);
const rebuilt = disks[0] ^ disks[2] ^ parity;          // disk 1 has died

console.log("parity :", parity.toString(2).padStart(4, "0"));   // parity : 0001
console.log("rebuilt:", rebuilt.toString(2).padStart(4, "0"));  // rebuilt: 0110
```

> **Warning**
>
> **RAID is not a backup.** It protects against one thing, a disk dying. An accidental `rm -rf`, ransomware or a corrupting bug is mirrored to every disk instantly and perfectly.

### Questions

1. Compare disk head travel under FCFS, SSTF and LOOK

The disk head is at track 53, and 98, 183, 37, 122, 124, 65, 67 and 14 are queued. How far does it travel under FCFS, SSTF and LOOK?

#### 1. Compute the Head Travel **477, 236 and 299 tracks**

FCFS travels 477 tracks, SSTF 236 and LOOK 299. SSTF wins on distance here but can starve requests far from the head. LOOK sweeps up to the last request, turns round and sweeps back, so every request has a bounded wait — which is why the elevator family is what kernels actually shipped. On an SSD the question has no meaning, because there is no head to move.

```javascript
const travel = (start, order) =>
    order.reduce(([sum, at], t) => [sum + Math.abs(t - at), t], [0, start])[0];

const policies = {
    fcfs: (head, q) => q,
    sstf: (head, q) => {
        const left = [...q], order = [];
        while (left.length) {
            left.sort((a, b) => Math.abs(a - head) - Math.abs(b - head));
            order.push(head = left.shift());                  // nearest one next
        }
        return order;
    },
    look: (head, q) => {                                      // up, then back down
        const s = q.toSorted((a, b) => a - b);
        return [...s.filter((t) => t >= head), ...s.filter((t) => t < head).reverse()];
    },
};

const queue = [98, 183, 37, 122, 124, 65, 67, 14];
for (const [name, order] of Object.entries(policies)) {
    console.log(name, travel(53, order(53, queue)), "tracks");
}
// fcfs 477 tracks
// sstf 236 tracks
// look 299 tracks
```

> **Interactive animation:** `q-42-head-travel`

<a id="unit-10"></a>

## Unit 10 — Security, Virtualisation & Practice

Linux security primitives, hypervisors and container internals, systematic Linux performance debugging, cheat sheet and playbooks.

<a id="43-protection-and-security"></a>

## 43. Protection & Security

### Theory

*Protection* is the mechanism — who may do what. *Security* is the policy and the threat model. The kernel provides mechanism; you choose policy.

#### When to Use It & How to Approach Problems with It

1. **Starting with a service that handles untrusted input?** Assume it can be taken over, then list what it could reach.
2. **Needs one root power, such as port 80?** Grant that capability, not full root.
3. **Want to limit system calls?** Apply a `seccomp` allowlist, and test it against what the program really calls.
4. **ASLR and NX are on, so are you safe?** No. They make attacks harder. Still limit access with the tools in [topic 44](#44-virtualisation-and-containers-internals).

<a id="43-1-the-layers-from-hardware-up"></a>

#### 43.1 The layers, from hardware up

1. **Privilege rings** — user code cannot execute privileged instructions ([topic 15](#15-kernel-mode-and-traps)).
2. **Page permissions** — read/write/execute and user/supervisor per page. W^X means no page is both writable and executable, which turns most memory-corruption bugs into crashes rather than code execution.
3. **Users, groups and file modes** — the classic discretionary model. Coarse, but it is what everything else is built on.
4. **Capabilities** — split root's powers into ~40 pieces so a web server can bind port 80 (`CAP_NET_BIND_SERVICE`) without being able to load kernel modules.
5. **Mandatory access control** — SELinux and AppArmor add a policy the file owner cannot override. **Landlock** offers a lighter version that any unprivileged program can apply to itself.
6. **seccomp** — restrict a process to an allowlist of syscalls. This is one of the most effective sandboxing tools available, and what container runtimes and browsers rely on.
7. **Namespaces and cgroups** — change what a process can see and how much it can use ([topic 44](#44-virtualisation-and-containers-internals)).

> **Diagram:** `defence-layers-attacks` — A Hijacked Web Server Hits a Different Wall for Each Move. privileged instruction → rings; injected code → NX; `/etc/shadow` → file modes; kernel module → capabilities; shell → seccomp.

<a id="43-2-why-exploitation-got-harder"></a>

#### 43.2 Why exploitation got harder

- **ASLR** — Randomise where the stack, heap and libraries land, so an attacker cannot hard-code an address.
- **NX / DEP** — The stack is not executable, so injected shellcode cannot run. (Attackers responded with return-oriented programming, reusing existing code.)
- **Stack canaries** — A random value before the return address; if it changed, abort.
- **KASLR, KPTI, SMEP/SMAP** — The same ideas applied to the kernel — including unmapping the kernel during user execution, which is the Meltdown mitigation that made syscalls measurably slower.
- **Side channels remain** — Spectre and friends leak data through timing rather than memory access, so no permission bit stops them. Mitigation is expensive and ongoing.

> **Interactive animation:** `overflow-defences` — rendered by the page script in the HTML version.

**Locking a process down**

```python
import os, resource, ctypes

# 1. Drop privileges as early as possible, groups first - a common bug
#    is dropping the uid while keeping a privileged group.
def drop_privileges(uid, gid):
    os.setgroups([])
    os.setgid(gid)          # gid BEFORE uid, or you lose the right to do it
    os.setuid(uid)
    try:
        os.setuid(0)        # prove it: getting root back must FAIL
    except PermissionError:
        return
    raise RuntimeError("still able to regain root")

# 2. Bound the damage a bug can do.
resource.setrlimit(resource.RLIMIT_NOFILE, (1024, 1024))
resource.setrlimit(resource.RLIMIT_NPROC, (64, 64))       # no fork bombs
resource.setrlimit(resource.RLIMIT_CORE, (0, 0))          # no core dumps

# 3. Refuse to ever gain privilege again, even via a setuid binary.
PR_SET_NO_NEW_PRIVS = 38
ctypes.CDLL("libc.so.6").prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0)

# 4. Then restrict syscalls with seccomp (via pyseccomp / libseccomp).
#    A parser that only needs read/write/exit does not need socket().
```

```bash
# Which mitigations does this CPU/kernel have enabled?
grep . /sys/devices/system/cpu/vulnerabilities/*

# ASLR: 2 = full (default), 0 = off. Turn it off only to debug.
cat /proc/sys/kernel/randomize_va_space
setarch $(uname -m) -R ./program        # run once with ASLR disabled

# What is this binary's own hardening?
checksec --file=/usr/bin/ssh            # RELRO, canary, NX, PIE

# Capabilities instead of root:
sudo setcap cap_net_bind_service=+ep ./server
getcap ./server

# Is the process seccomp-confined?  2 = filter mode.
grep Seccomp /proc/<pid>/status

# systemd does most of this declaratively:
#   NoNewPrivileges=yes  PrivateTmp=yes  ProtectSystem=strict
#   SystemCallFilter=@system-service     MemoryMax=512M
```

### Questions

1. Limit the damage if an attacker runs code in your image service

An attacker gains code execution inside your image-processing service. Which defences limit the damage, and in what order would you add them?

#### 1. Shrink What It Can Reach **Least privilege comes first**

Assume the bug exists and shrink what it can reach. **1.** Run as an unprivileged user with every capability dropped, which costs nothing. **2.** Set `no_new_privs`, so no setuid binary can hand privilege back. **3.** Apply a seccomp allowlist: an image decoder needs neither `socket` nor `execve`, and without them there is no reverse shell. **4.** Give it a read-only root file system and no network namespace access. **5.** For untrusted input at scale, put it in a microVM so that a kernel bug is not game over. ASLR, NX and stack canaries make the *first* step harder, but they never limit what happens after it.

> **Interactive animation:** `q-43-shrink-reach`

<a id="44-virtualisation-and-containers-internals"></a>

## 44. Virtualisation & Containers Under the Hood

### Theory

Virtualisation applies the OS's own trick one level up: give each guest the illusion of a whole machine. Containers do something quite different despite the similar packaging.

#### When to Use It & How to Approach Problems with It

1. **A container is slow below full CPU?** Read `cpu.stat` and compare `nr_throttled` with `nr_periods`.
2. **Sizing a thread pool inside a container?** Size it from the CPU quota, not from the host's core count.
3. **Asking what a container can see versus use?** Namespaces answer the first; cgroups answer the second.
4. **Choosing isolation between tenants?** A virtual machine gives each guest its own kernel, while containers share one, as in [topic 13](#13-vms-and-containers).

<a id="44-1-hypervisors"></a>

#### 44.1 Hypervisors

A virtual machine monitor multiplexes real hardware among guest kernels. The hard part is that a guest kernel expects to execute privileged instructions. Three solutions were tried in order:

1. **Trap-and-emulate** — run the guest deprivileged and emulate each trapping instruction. Classic x86 broke this: seventeen sensitive instructions failed to trap when run without privilege; some silently did nothing.
2. **Binary translation** (VMware) — rewrite the guest kernel's instruction stream on the fly. Ingenious and complex.
3. **Hardware assist** (Intel VT-x, AMD-V) — add a genuine "guest mode" so privileged instructions trap properly, plus *nested paging* (EPT) so guest-virtual → guest-physical → host-physical translation happens in hardware. This is what everything uses now.

> **Interactive animation:** `vm-exit` — rendered by the page script in the HTML version.

<a id="44-2-containers"></a>

#### 44.2 Containers

A container is an ordinary process with three kernel features applied. There is no container object in the kernel — `ps` on the host shows the processes plainly.

- **Namespaces — what it can see** — PID, mount, network, user, UTS, IPC, cgroup, time. Created by passing `CLONE_NEW*` flags to the same `clone()` that makes threads.
- **cgroups — what it can use** — CPU weight and quota, memory limit, I/O bandwidth, PID count. Exceeding the memory limit means an OOM kill scoped to the container.
- **Union file system — what it reads** — Layered, copy-on-write images. Read-only layers shared between containers; writes copy the file up. The same lazy-copy idea as [topic 31](#31-demand-paging-and-mmap), at file granularity.

> **Diagram:** `vm-vs-container` — A VM Brings Its Own Kernel, a Container Borrows the Host's. VM: app → guest kernel → hypervisor → hardware. Container: process (namespaces, cgroups) → shared host kernel → hardware.

> **Warning**
>
> Two consequences bite people constantly. First, **a runtime that sizes its thread pool or heap from the host's CPU and memory count will be wrong inside a container**, because `/proc/cpuinfo` and `/proc/meminfo` still describe the host — read `/sys/fs/cgroup/cpu.max` and `memory.max` instead. Second, your process is **PID 1**, so it must reap zombies and handle `SIGTERM`, or use `--init`.

**Building a container by hand**

```bash
# There is no magic. unshare creates namespaces directly.
sudo unshare --pid --fork --mount-proc --uts --net --ipc --mount bash
hostname isolated                 # UTS namespace: does not affect the host
ps aux                            # PID namespace: bash is PID 1
ip addr                           # NET namespace: only loopback exists
exit

# cgroup v2 limits, applied by hand:
sudo mkdir /sys/fs/cgroup/demo
echo "200000 1000000" | sudo tee /sys/fs/cgroup/demo/cpu.max   # 0.2 CPU
echo "256M"           | sudo tee /sys/fs/cgroup/demo/memory.max
echo $$               | sudo tee /sys/fs/cgroup/demo/cgroup.procs
# ...this shell is now limited. Check the accounting:
cat /sys/fs/cgroup/demo/cpu.stat /sys/fs/cgroup/demo/memory.events

# From outside, a container is just processes:
docker run -d --name x --memory 256m --cpus 0.5 nginx
ps -ef | grep nginx               # visible on the host
sudo ls -l /proc/<pid>/ns         # its namespace identifiers
cat /proc/<pid>/cgroup            # which cgroup it belongs to
```

```python
import os

def cgroup_limits():
    """Read the limits that actually apply, not the host's hardware."""
    try:
        quota, period = open("/sys/fs/cgroup/cpu.max").read().split()
        cpus = None if quota == "max" else int(quota) / int(period)
    except FileNotFoundError:
        cpus = None
    try:
        mem = open("/sys/fs/cgroup/memory.max").read().strip()
        mem = None if mem == "max" else int(mem)
    except FileNotFoundError:
        mem = None
    return cpus, mem

cpus, mem = cgroup_limits()
print("host cores reported by the OS:", os.cpu_count())
print("cores this cgroup may use    :", cpus)
print("memory limit (bytes)         :", mem)

# Size pools from the LIMIT, not from cpu_count(). Getting this wrong on
# a 64-core host with a 0.5-CPU quota creates 64 worker threads that
# collectively get half a core - all switching, no throughput.
workers = max(1, int(cpus or os.cpu_count()))
print("threads to start             :", workers)
```

<a id="44-3-what-docker-run-actually-does"></a>

#### 44.3 What `docker run` actually does

Nothing here is new. It is the list of mechanisms from this course, in order:

1. **Prepare the files** — unpack the image layers and stack them with OverlayFS, adding one empty writable layer on top ([topic 31](#31-demand-paging-and-mmap)'s copy-on-write, for files).
2. **Create the cgroup** — make a directory under `/sys/fs/cgroup` and write the CPU, memory and PID limits into it.
3. **`clone` with namespace flags** — the new process gets its own view of PIDs, mounts, network, hostname and IPC ([topic 19](#19-process-internals-fork-exec)).
4. **Connect the network** — create a virtual cable (a `veth` pair) with one end in the container and the other on a bridge on the host.
5. **`pivot_root`** — make the prepared directory the new `/`, and drop the old one so that it cannot be reached.
6. **Lock it down** — drop capabilities, set `no_new_privs`, load the seccomp filter ([topic 43](#43-protection-and-security)).
7. **`exec` your command** — which becomes PID 1.

The order matters: everything privileged happens *before* the `exec`, in exactly the gap between creating a process and running a program that [topic 2](#2-processes) pointed out.

### Questions

1. A 2-CPU container has bad tail latency at 60% CPU. Why?

A container limited to 2 CPUs runs on a 64-core host with terrible tail latency, yet average CPU is only 60%. What is happening?

#### 1. Size Pools From the Quota **CPU quota throttling**

CPU quota throttling. A limit of 2 CPUs means 200 ms of CPU time per 100 ms period, shared by *all* threads. A runtime that sees 64 cores and starts 64 threads can burn the whole budget in about 3 ms, after which every thread is frozen for the remaining 97 ms. Averages look healthy because the freezes are averaged in. Confirm it with `nr_throttled` in `cpu.stat`, then size the pools from the quota rather than from the host.

```javascript
const fs = require("node:fs");
const os = require("node:os");

function cgroupCpus() {
    try {
        const [quota, period] = fs.readFileSync("/sys/fs/cgroup/cpu.max", "utf8").trim().split(" ");
        return quota === "max" ? null : Number(quota) / Number(period);
    } catch {
        return null;                                 // not cgroup v2, or no limit file
    }
}

const quota = cgroupCpus();
console.log("host cores      :", os.cpus().length);
console.log("cgroup quota    :", quota);
console.log("workers to start:", Math.max(1, Math.floor(quota ?? os.availableParallelism())));
// On a 4-core host with no limit:   host cores 4, quota null, workers 4
// In `docker run --cpus 2` there:   host cores 4, quota 2,    workers 2
```

> **Interactive animation:** `q-44-quota-throttle`

<a id="45-linux-performance-debugging"></a>

## 45. Performance Debugging on Linux

### Theory

Everything above becomes useful the moment you can measure it. The method matters more than the tools: start from a symptom, form a hypothesis about *which resource* is the constraint, and take the measurement that would disprove it.

#### When to Use It & How to Approach Problems with It

1. **Something is slow?** Ask first whether the CPU is high or low. High means profile the code; low means find what it waits on.
2. **Do not know where to look?** Go through each resource and check utilisation, saturation and errors.
3. **A CPU flame graph shows little for a slow request?** Take an off-CPU profile instead.
4. **Before you change anything:** state a guess and pick the measurement that would disprove it. See [topic 47](#47-how-to-approach), which maps symptoms to causes.

<a id="45-1-the-use-method"></a>

#### 45.1 The USE method

For every resource, check three things: **U**tilisation, **S**aturation (queued work), **E**rrors. It is systematic, it terminates, and it finds problems that intuition skips past.

1. **CPU** — *Utilisation:* `mpstat -P ALL 1`; *Saturation:* run queue in `vmstat`, `/proc/pressure/cpu`; *Errors:* throttling in `cpu.stat`
2. **Memory** — *Utilisation:* `free -h`, `MemAvailable`; *Saturation:* `si`/`so`, major faults, PSI; *Errors:* OOM kills in `dmesg`
3. **Disk** — *Utilisation:* `iostat -xz 1` (%util); *Saturation:* `aqu-sz`, `await`, PSI io; *Errors:* `dmesg`, SMART
4. **Network** — *Utilisation:* `sar -n DEV 1`; *Saturation:* `ss -ti` retransmits, backlog drops; *Errors:* `ip -s link`, `netstat -s`

<a id="45-2-the-first-sixty-seconds"></a>

#### 45.2 The first sixty seconds

**A triage checklist**

```bash
uptime                  # is load high, and is it rising?
dmesg -T | tail -30     # OOM kills, disk errors, hung tasks
vmstat 1 5              # r (runnable) vs b (blocked); si/so = swapping
mpstat -P ALL 1 3       # one hot core, or all of them? %iowait? %steal?
pidstat 1 3             # which process is responsible
iostat -xz 1 3          # %util, await, queue depth per device
free -h                 # available, not free. Is swap in use?
sar -n DEV 1 3          # network throughput and errors
top -H                  # per-thread view of the top offender

# Then narrow down:
cat /proc/pressure/{cpu,io,memory}     # PSI beats load average
perf top -p <pid>                      # where are the cycles going?
perf record -F 99 -g -p <pid> -- sleep 20 && perf report
strace -c -f -p <pid>                  # which syscalls dominate?

# %steal above zero on a VM means the hypervisor is descheduling you -
# the problem is not on your machine at all.
```

> **Key idea**
>
> Two numbers separate almost every case. **High CPU + slow** → you are compute-bound; profile the code and look at cache misses. **Low CPU + slow** → you are blocked; find the syscall, the lock, or the downstream service. Reaching for a CPU profiler on a blocked process is the most common wasted hour in performance work.

> **Diagram:** `slow-cpu-high-or-low` — Slow? First Ask Whether the CPU Is Busy or Waiting. slow → CPU high: profile the code; CPU low: find what it waits on.

> **Interactive animation:** `slow-service-triage` — rendered by the page script in the HTML version.

<a id="45-3-flame-graphs-and-ebpf"></a>

#### 45.3 Flame graphs and eBPF

A CPU flame graph shows where cycles go: sample stacks at 99 Hz, aggregate, plot width by frequency. An **off-CPU** flame graph is the more useful half for the "low CPU + slow" case: it samples where threads are *blocked*, aggregating by the stack that led to the sleep. eBPF makes both cheap enough to run in production, along with tools like `biolatency`, `runqlat` (scheduler queueing) and `execsnoop`.

**Profiling both halves**

```bash
# On-CPU: where are the cycles spent?
perf record -F 99 -a -g -- sleep 30
perf script | stackcollapse-perf.pl | flamegraph.pl > cpu.svg

# Off-CPU: where is the time spent BLOCKED? Usually more informative.
sudo offcputime-bpfcc -df -p <pid> 30 | flamegraph.pl > offcpu.svg

# Scheduler latency: how long do runnable threads wait for a core?
sudo runqlat-bpfcc 10 1

# Block I/O latency distribution:
sudo biolatency-bpfcc 10 1

# What is being executed, system-wide? Great for finding surprise forks.
sudo execsnoop-bpfcc

# One-off questions with bpftrace:
sudo bpftrace -e 'tracepoint:syscalls:sys_enter_openat { @[comm] = count(); }'
sudo bpftrace -e 'kprobe:vfs_read { @bytes = hist(arg2); }'
```

### Questions

1. A 2 second request shows only 30 ms of CPU. Find the rest

A request takes 2 seconds, but a CPU profile shows only 30 ms of work. How do you find the other 1.97 seconds?

#### 1. Trace the Waiting Thread **Profilers miss waiting**

A CPU profiler samples only threads that are *running*, so by definition it cannot see waiting. Work outward from the thread. First its state: `S` means it is waiting on a socket, lock or timer; `D` means storage; `R` means it is queued for a core, so check the run queue and cgroup throttling. Then find out *what* it waits for: `strace -T` prints the time spent in each syscall, and an off-CPU flame graph shows the stacks that led there. A long `futex` is a lock or an empty queue; a long `recvfrom` is somebody else's service.

```bash
strace -f -T -p <pid> -e trace=network,futex,read 2>&1 | awk -F'<' '$NF+0 > 0.1'
# [pid 812] recvfrom(14, "HTTP/1.1 200"..., 8192, 0, NULL, NULL) = 512 <1.941022>
# fd 14 took 1.94 s to answer. Who is on the other end?
ss -tnp | grep 'pid=812,fd=14'
```

> **Interactive animation:** `q-45-find-the-wait`

<a id="46-case-study"></a>

## 46. Case Study: The Log Collector That Keeps Every Line

### Theory

- **Goal** `No mixed or torn lines` <!-- great -->
- **Memory** `A bounded queue` <!-- great -->
- **Durability** `One fsync per batch` <!-- good -->
- **Loss Window** `Lines not yet synced` <!-- ok -->

Several worker processes serve requests. Each one sends its log lines to one **collector** process, which writes them to a file. It looks like ten lines of code. It needs pipes, queues, `fsync` and signals to be right.

#### Requirements

1. Lines from different workers never mix.
2. The collector's memory stays bounded when the disk is slow.
3. A line counted as saved survives a power cut.
4. On `SIGTERM`, every line already sent is saved before the exit.

> **Diagram:** `case-log-path` — A Slow Disk Slows the Writers Instead of Filling Memory. Workers → pipe (64 KB) → reader → queue (1,000 lines) → writer → `fsync` to disk; when one stage is full, the stage before it waits.

#### Step 1: One Pipe, One Write per Line

All workers share one pipe ([topic 10](#10-ipc-basics)). A write of at most `PIPE_BUF` bytes (4,096 on Linux) is **atomic**: no other write lands in the middle of it ([topic 36](#36-ipc-internals)). So each worker builds the whole line first and sends it with one `write`.

```python
import os

r, w = os.pipe()
for n in range(3):                                  # three workers
    if os.fork() == 0:
        os.close(r)
        for i in range(2000):
            line = f"worker={n} seq={i} {'x' * 100}\n".encode()
            os.write(w, line)                       # one line, one write, under PIPE_BUF
        os._exit(0)
os.close(w)                                         # or end of file never comes

with os.fdopen(r, "rb") as pipe:
    lines = pipe.readlines()
whole = [l for l in lines if l.startswith(b"worker=") and l.endswith(b"x" * 100 + b"\n")]
print(len(lines), "lines,", len(whole), "whole")    # 6000 lines, 6000 whole
for _ in range(3):
    os.wait()
```

#### Step 2: A Bounded Queue and One fsync per Batch

A reader thread empties the pipe into a queue. A writer thread takes lines from the queue. The queue has a limit ([topic 26](#26-semaphores-and-condvars)). When the disk is slow, the queue fills and the reader blocks. Then the pipe fills and the workers block in `write`. This is **back-pressure**.

`write` only puts bytes in the page cache. `fsync` waits for the disk ([topic 40](#40-crash-consistency-and-journalling)). One `fsync` per line is slow, so the writer syncs once per batch. In this test a loop plays the reader.

```python
import os, queue, threading

q = queue.Queue(maxsize=1000)                       # full queue: put() blocks
fsyncs = saved = 0

def writer(fd):
    global fsyncs, saved
    done = False
    while not done:
        batch = [q.get()]
        while len(batch) < 100 and batch[-1] is not None:
            batch.append(q.get())
        if batch[-1] is None:                       # end marker
            done = True
            batch.pop()
        if batch:
            data = memoryview(b"".join(batch))
            while data:                             # write() may take only a part
                data = data[os.write(fd, data):]
            os.fsync(fd)                            # one wait for the whole batch
            fsyncs += 1
            saved += len(batch)

fd = os.open("app.log", os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o644)
dirfd = os.open(".", os.O_RDONLY)
os.fsync(dirfd)                                     # the new name must be durable too
t = threading.Thread(target=writer, args=(fd,))
t.start()
for i in range(3000):
    q.put(f"line {i}\n".encode())
q.put(None)
t.join()
print(saved, "lines saved")                         # 3000 lines saved
print(fsyncs, "fsync calls")                        # 30 fsync calls
```

A real collector also writes a batch after a short time limit. Otherwise a quiet night leaves 99 lines waiting.

#### Step 3: Stop Without Losing Lines

The handler only sets a flag ([topic 37](#37-signals)). The collector then tells the workers to stop and **keeps reading**. End of file arrives when the last write end closes. That proves the pipe is empty.

```python
import os, signal, time

stop = False
def on_term(signum, frame):
    global stop
    stop = True                                     # only set a flag

signal.signal(signal.SIGTERM, on_term)              # workers inherit the handler
r, w = os.pipe()
pids = []
for n in range(3):
    pid = os.fork()
    if pid == 0:
        os.close(r)
        sent = 0
        while not stop:
            os.write(w, f"{n} line {sent}\n".encode())
            sent += 1
        os.write(w, f"{n} done {sent}\n".encode())  # last line: how many I sent
        os._exit(0)
    pids.append(pid)
os.close(w)

signal.signal(signal.SIGALRM, lambda *a: os.kill(os.getpid(), signal.SIGTERM))
signal.setitimer(signal.ITIMER_REAL, 0.2)           # plays the role of "docker stop"
got, claimed, told = {}, {}, False
with os.fdopen(r, "rb") as pipe:
    for line in pipe:                               # ends when all workers have closed
        n, kind, number = line.split()
        if kind == b"line":
            got[n] = got.get(n, 0) + 1
        else:
            claimed[n] = int(number)
        if stop and not told:
            told = True
            for pid in pids:
                os.kill(pid, signal.SIGTERM)        # stop the writers, keep reading
for pid in pids:
    os.waitpid(pid, 0)
print("workers finished:", len(claimed))            # workers finished: 3
print("every sent line received:", got == claimed)  # every sent line received: True
```

In a container, all of this must finish within the 10 seconds that `docker stop` allows.

> **Interactive animation:** `case-log-backpressure`

#### When Something Fails Half-Way

1. **The collector is killed with `SIGKILL`.** Lines in the pipe and the queue are lost. Lines already written are in the page cache, so they still reach the disk. A worker's next write gets `SIGPIPE` or the error `EPIPE`. A supervisor must restart the collector and its workers with a new pipe.
2. **The power fails.** Lines after the last successful `fsync` can be lost. The last line in the file may be half there. At start, cut it off.
3. **`fsync` returns an error.** Do not retry and continue: the data may already be dropped. Stop and report it.

```python
import os

def repair(path):
    with open(path, "rb+") as f:
        data = f.read()
        keep = data.rfind(b"\n") + 1                # end of the last whole line
        f.truncate(keep)
        os.fsync(f.fileno())
        return len(data) - keep

with open("torn.log", "wb") as f:
    f.write(b"line 1\nline 2\nlin")                 # power failed during line 3
print(repair("torn.log"), "bytes cut")              # 3 bytes cut
print(open("torn.log", "rb").read())                # b'line 1\nline 2\n'
```

#### When to Use It & How to Approach Problems with It

1. **Draw the path first.** List every buffer between the sender and the disk. Each one can fill, and each one can lose data.
2. **Put a limit on each buffer,** and decide what happens at the limit: wait, or drop and count.
3. **Say what "saved" means:** written, or synced. Choose the batch size from that promise.
4. **Test by killing it.** Send `SIGTERM` and `SIGKILL` while it runs, then check the file.

> **Key idea**
>
> A line is safe only after `fsync`. Until then, know which buffer holds it and what kind of crash empties that buffer.

### Questions

1. Long stack traces from several workers come out mixed. Fix it

Four workers log lines of 100,000 bytes, such as long stack traces, into one shared pipe. Some lines in the output contain pieces of two workers.

#### 1. One Shared Pipe **Lines can mix**

A write larger than `PIPE_BUF` is not atomic. The pipe holds only 64 KB, so the writer must wait part-way, and another writer can get in. Whether it happens depends on timing, but with lines this long it is very likely.

```python
import os

r, w = os.pipe()
for letter in b"ABCD":
    if os.fork() == 0:
        os.close(r)
        for _ in range(50):
            os.write(w, bytes([letter]) * 100_000 + b"\n")   # far over PIPE_BUF
        os._exit(0)
os.close(w)
with os.fdopen(r, "rb") as pipe:
    mixed = sum(len(set(line.rstrip())) > 1 for line in pipe)
print("mixed lines found:", mixed > 0)              # mixed lines found: True
```

#### 2. One Pipe per Worker **0 mixed**

With one writer per pipe, nothing can get in between. The collector waits on all pipes at once and keeps a separate buffer for each. It passes on only complete lines.

```python
import os, selectors

sel = selectors.DefaultSelector()
for letter in b"ABCD":
    r, w = os.pipe()                                # one pipe per worker
    if os.fork() == 0:
        os.close(r)
        with os.fdopen(w, "wb") as out:             # retries until all bytes are written
            for _ in range(50):
                out.write(bytes([letter]) * 100_000 + b"\n")
        os._exit(0)
    os.close(w)
    sel.register(r, selectors.EVENT_READ, bytearray())

total = mixed = 0
while sel.get_map():
    for key, _ in sel.select():
        chunk = os.read(key.fd, 65536)
        if not chunk:                               # this worker is finished
            sel.unregister(key.fd)
            os.close(key.fd)
            continue
        key.data.extend(chunk)                      # one buffer per pipe
        *whole, rest = key.data.split(b"\n")
        key.data[:] = rest
        total += len(whole)
        mixed += sum(len(set(line)) > 1 for line in whole)
print(total, "lines,", mixed, "mixed")              # 200 lines, 0 mixed
```

2. After log rotation, new lines still go into the old file

A tool renames `web.log` to `web.log.1`. The collector keeps writing, but no new `web.log` appears. Why, and what should change?

#### 1. Rename Only **Writes follow the inode**

The descriptor points at an open file entry, and that points at the inode, not at the name ([topic 38](#38-vfs-and-descriptors)). A rename changes only the directory, so the writes go where they went before.

```python
import os

log = open("web.log", "w")
log.write("before\n"); log.flush()
os.rename("web.log", "web.log.1")                   # rotate: only the name moves
log.write("after\n"); log.flush()
print(os.path.exists("web.log"))                    # False
print(open("web.log.1").read().split())             # ['before', 'after']
```

#### 2. Reopen on SIGHUP **New file, no lost line**

After the rename, the tool sends `SIGHUP`. The collector finishes the current line, syncs, closes and opens `web.log` again. Every line is in exactly one of the two files. The test truncates the file first, so each run starts empty.

```python
import os, signal

reopen = False
def on_hup(signum, frame):
    global reopen
    reopen = True

signal.signal(signal.SIGHUP, on_hup)
log = open("web.log", "a")
log.truncate(0)
for text in ["before", "after"]:
    if reopen:                                      # between two lines, never inside one
        os.fsync(log.fileno())
        log.close()
        log = open("web.log", "a")                  # a new inode under the old name
        reopen = False
    log.write(text + "\n"); log.flush()
    if text == "before":
        os.rename("web.log", "web.log.1")           # what the rotation tool does
        os.kill(os.getpid(), signal.SIGHUP)         # then it sends the signal
print(open("web.log.1").read().split())             # ['before']
print(open("web.log").read().split())               # ['after']
```

<a id="47-how-to-approach"></a>

## 47. How to Approach Different Kinds of Operating System Problems

### Theory

Symptom on the left, the mechanism from this course on the right. Most production mysteries are on this list.

1. **High latency, CPUs idle** — *Almost certainly:* blocked on I/O, a lock, or a downstream call ([topic 19](#19-process-internals-fork-exec), [topic 25](#25-locks-internals)); *Confirm with:* `ps` state, off-CPU profile, thread dump
2. **High CPU, low throughput** — *Almost certainly:* cache misses, lock contention, or GC ([topic 25](#25-locks-internals), [topic 35](#35-cpu-caches-and-coherence)); *Confirm with:* `perf stat`, `perf top`
3. **Load average huge, CPUs idle** — *Almost certainly:* tasks stuck in `D` state — storage ([topic 19](#19-process-internals-fork-exec)); *Confirm with:* `ps -eo stat,wchan`, `iostat`
4. **Everything freezes, disk at 100%** — *Almost certainly:* thrashing ([topic 33](#33-thrashing-and-working-set)); *Confirm with:* `vmstat` si/so, `/proc/pressure/memory`
5. **Killed with exit code 137** — *Almost certainly:* OOM killer or a cgroup memory limit ([topic 31](#31-demand-paging-and-mmap), [topic 44](#44-virtualisation-and-containers-internals)); *Confirm with:* `dmesg`, `memory.events`
6. **RSS grows and never falls** — *Almost certainly:* allocator free lists, not necessarily a leak ([topic 34](#34-memory-allocators)); *Confirm with:* `malloc_stats`, `smaps_rollup`, valgrind
7. **`df` full but `du` small** — *Almost certainly:* deleted files still held open ([topic 38](#38-vfs-and-descriptors)); *Confirm with:* `lsof +L1`
8. **"Too many open files"** — *Almost certainly:* descriptor leak or a low `RLIMIT_NOFILE` ([topic 19](#19-process-internals-fork-exec)); *Confirm with:* `ls /proc/PID/fd | wc -l`
9. **Data lost after a power cut** — *Almost certainly:* no `fsync`, or no directory `fsync` ([topic 40](#40-crash-consistency-and-journalling)); *Confirm with:* read the write path; `strace -e fsync`
10. **Wrong answers only under load** — *Almost certainly:* a data race ([topic 25](#25-locks-internals)); *Confirm with:* thread sanitiser; look for unlocked shared state
11. **Hangs, no CPU used** — *Almost certainly:* deadlock ([topic 28](#28-deadlock-handling)); *Confirm with:* thread dump — two threads, two locks, opposite order
12. **Spins at 100%, no progress** — *Almost certainly:* livelock or a busy-wait loop ([topic 28](#28-deadlock-handling)); *Confirm with:* `perf top` shows the retry loop
13. **Slow only after container start** — *Almost certainly:* cold page cache, or cgroup CPU throttling ([topic 35](#35-cpu-caches-and-coherence), [topic 44](#44-virtualisation-and-containers-internals)); *Confirm with:* `cpu.stat` `nr_throttled`
14. **p99 spikes on an idle SSD** — *Almost certainly:* flash garbage collection, or THP compaction ([topic 30](#30-page-tables-and-tlb), [topic 42](#42-disks-ssds-and-io-scheduling)); *Confirm with:* `biolatency`, THP setting
15. **Slow on a big machine only** — *Almost certainly:* NUMA remote memory or cross-socket migration ([topic 24](#24-multiprocessor-scheduling)); *Confirm with:* `numastat`, `perf stat -e node-load-misses`
16. **`%steal` above zero** — *Almost certainly:* the hypervisor is descheduling your vCPU ([topic 44](#44-virtualisation-and-containers-internals)); *Confirm with:* `mpstat -P ALL` — not your problem to fix

<a id="47-1-the-three-moves-behind-every-mechanism"></a>

#### 47.1 The three moves behind every mechanism

1. **Add a level of indirection.** Page tables, file descriptors, the VFS, the IDT, the FTL inside an SSD. Costs a lookup; buys relocation, sharing and protection.
2. **Cache the expensive thing.** TLB, page cache, dentry cache, allocator free lists, per-CPU run queues. Costs coherence and staleness; buys orders of magnitude.
3. **Do it lazily.** Demand paging, copy-on-write, overcommit, delayed allocation, buffered writes. Costs a fault later and a durability window; buys never paying for what you do not use.

> **Diagram:** `three-os-moves` — Most OS Mechanisms Are One of Three Moves. indirection costs a lookup; caching costs stale copies; laziness costs a late spike.

> **Key idea**
>
> Meet an unfamiliar mechanism and ask which of the three it is. Then ask what it costs, because all three have the same shape of bill: indirection costs a lookup, caching costs staleness, laziness costs a spike at the worst moment. Every "surprising" OS behaviour in this course is one of those three bills arriving.

<a id="47-2-how-to-approach-an-unfamiliar-os-problem"></a>

#### 47.2 How to approach an unfamiliar OS problem

1. **Name the resource.** CPU, memory, disk, network or a lock. If you cannot say which, measuring that is the first job.
2. **Decide: running or waiting?** Look at the thread state. This one question halves the search space, and it picks your tool: a CPU profiler for running, a thread dump or an off-CPU profile for waiting.
3. **Find the queue.** Latency is nearly always time spent in a queue: the run queue, a device queue, a lock's waiters, a connection pool. Find the longest one.
4. **Ask who holds what is being waited for.** Follow the chain until you reach something that is running, or a cycle.
5. **Predict before you change.** "If I am right, `nr_throttled` stops rising." A fix whose effect you did not predict has taught you nothing, and may only have moved the queue.

**A first guess in code**

```javascript
const os = require("node:os");

const load = os.loadavg()[0], cores = os.availableParallelism();
const freeRatio = os.freemem() / os.totalmem();      // Node reads MemAvailable on Linux

const verdict =
    load / cores > 1 ? "CPU queue or D-state tasks: check vmstat r and b"
    : freeRatio < 0.05 ? "memory is nearly gone: check PSI and swap"
    : "machine is idle: the wait is in a lock, a socket or a pool";

console.log(verdict);
// machine is idle: the wait is in a lock, a socket or a pool     (on a quiet machine)
```

<a id="47-3-what-to-draw-for-each-kind-of-problem"></a>

#### 47.3 What to draw for each kind of problem

1. **Races and locks** — a timeline with one row per thread and one column per step, plus a bottom row for what memory holds. *Invariant:* at most one thread is inside the critical section in any column.
2. **Deadlock** — circles for threads, squares for locks, arrows for "holds" and "wants". *Invariant:* no cycle, no deadlock.
3. **Scheduling** — a strip of time cells labelled with the running job, and the ready queue underneath. *Invariant:* the CPU is never idle while the queue is not empty.
4. **Memory** — two columns, virtual pages and physical frames, with arrows between them. *Invariant:* one arrow per valid page, and any number of arrows may meet at a shared frame.
5. **Files and descriptors** — three columns: descriptors, open files, inodes. *Invariant:* the offset lives in the middle column.
6. **Crash safety** — the list of writes in order, with a line drawn after each one. *Invariant:* every line leaves a state you can recover from.

<a id="47-4-myths-worth-unlearning"></a>

#### 47.4 Myths worth unlearning

1. **"Free memory is good."** Unused RAM is wasted RAM. Watch `MemAvailable`.
2. **"High load means a busy CPU."** On Linux it also counts tasks stuck on storage.
3. **"More threads make it faster."** Only until the cores are full. After that they add switching and contention.
4. **"The write succeeded, so the data is safe."** It is in the page cache. Only `fsync` makes a promise.
5. **"`kill -9` always works."** Not on a task in `D` state, and not on a zombie, which is already dead.
6. **"A container is a small VM."** It is a process with a restricted view, using the host's kernel.
7. **"`malloc` failed means out of memory."** On Linux `malloc` usually succeeds. The failure arrives later, as an OOM kill.
8. **"Atomic means ordered."** An atomic counter does not publish the data next to it. Ordering is a separate request: acquire and release.
9. **"It passed the tests, so there is no race."** Tests explore a handful of the interleavings that production will find.

<a id="48-mental-models"></a>

## 48. Mental Models & Visualisation Guide

### Theory

Draw before you debug. Each class of operating system problem has one picture, and one sentence that must stay true in it. Find where the sentence becomes false, and you have found the bug.

#### Picture 1: The Line Between You and the Kernel

Draw a horizontal line, your program above it and the kernel below. Add one arrow down for each system call. *What stays true:* only a system call, a fault or an interrupt crosses the line. Many tiny arrows mean you should batch.

#### Picture 2: Where the Thread Is

Draw three boxes: ready, running, waiting. Put each slow thread in one box. *What stays true:* a thread is in one box at a time, and only a running thread uses a core. Slow with an idle CPU means the dot sits in waiting.

#### Picture 3: One Row per Thread

For a race, draw one row per thread and let time go to the right. Add a last row for what memory holds. *What stays true:* inside a lock, the steps of another thread that wants the same lock cannot appear.

> **Diagram:** `mm-race-rows` — The Update Is Lost in the Gap Between Load and Store. Thread A loads 5 → thread B loads 5 → A stores 6 → B stores 6; two increments, memory shows 6.

#### Picture 4: Holds and Wants

For a hang, draw threads as circles and locks as squares. Draw "holds" from lock to thread and "wants" from thread to lock. *What stays true:* without a cycle there is no deadlock. If each lock can have only one holder, a cycle means deadlock.

#### Picture 5: The Chain of Queues

For latency and load, draw every queue and its limit: run queue, pool, pipe, disk queue. *What stays true:* work cannot leave faster than the slowest stage serves it. The queue in front of that stage grows.

#### Picture 6: Pages on the Left, Frames on the Right

For memory, draw two columns and one arrow for each mapped page. Mark each arrow read-only or writable. *What stays true:* a page points to at most one frame, but many arrows may reach one frame.

> **Diagram:** `mm-fork-arrows` — After fork, Two Arrows Meet at One Frame Until a Write. Parent and child page 4 both point to frame 9 read-only; the child writes, gets frame 23 with a copy, and the parent keeps frame 9.

#### Picture 7: Three Columns for Files

Draw descriptors, open file entries and inodes. *What stays true:* the offset lives in the middle column. The file's data stays while a name or an open descriptor still reaches the inode.

#### Picture 8: The Writes, With a Cut After Each

For crash safety, list the writes in order and draw a cut after each one. *What stays true:* every cut must leave a state you can recover from. Where no `fsync` separates two writes, also try them in the other order.

#### How a New Condition Changes the Picture

1. **One core becomes many:** rows in the timeline now run at the same instant, and each core has its own cache.
2. **Threads become processes:** the shared memory row disappears. Add a pipe, a socket or a shared mapping.
3. **"Fast" becomes "must survive a crash":** every write needs a cut line and an `fsync`.
4. **The machine becomes a container:** write the CPU and memory limits next to the queues. They are smaller than the host's.

<a id="49-tips-and-pitfalls"></a>

## 49. Tips, Heuristics & Common Pitfalls

### Theory

These are short rules. Follow the topic links in the course when you need the reason.

#### Rules of Thumb with Numbers

1. A system call costs about 0.1 to 1 µs, against about 1 ns for a function call. Batch small writes.
2. A context switch costs about 1 to 5 µs directly, and often more in cold caches.
3. RAM takes about 100 ns and an SSD read about 100 µs, which is 1,000 times longer. A disk seek is about 10 ms.
4. CPU-bound work: about one thread per core.
5. Blocking I/O: about cores × (1 + wait time / compute time) threads.
6. A page is 4 KB and a cache line is 64 bytes. Keep hot data close together, and keep counters of different threads apart.
7. A pipe holds 64 KB by default. Writes up to 4,096 bytes are atomic.

#### Classic Mistakes and Their Repair

1. **`counter += 1` from several threads:** use a lock or an atomic.
2. **`if` around a condition variable wait:** use `while`.
3. **Two locks taken in different orders:** fix one global order.
4. **Holding a lock during network or disk I/O:** copy the data, unlock, then do the I/O.
5. **An unbounded queue:** set a limit and decide what happens when it is full.
6. **Unused pipe ends left open:** close them after `fork`, or end of file never arrives.
7. **Writing a large request without reading the reply:** drain while you write.
8. **Trusting one `write` to take everything:** check the count and loop.
9. **"`write` returned, so it is saved":** call `fsync`.
10. **A new or renamed file without a directory `fsync`:** sync the directory too.
11. **`printf` or `malloc` in a signal handler:** set a flag and return.
12. **One `waitpid` per `SIGCHLD`:** reap in a loop until no child is left to collect.
13. **A server as PID 1 that ignores `SIGTERM`:** add a handler, or run it under a small init process.
14. **Thread pool sized from the host's cores in a container:** size it from the CPU quota.

#### Debugging Shortcuts

1. **Slow:** first ask whether the CPU is busy or waiting.
2. **Waiting:** `strace -T -f -p PID` shows how long each system call takes.
3. **Hung:** take a thread dump and look for a cycle of locks.
4. **Disk full but no big file:** `lsof +L1` lists deleted files that are still open.
5. **Exit code 137:** the process got `SIGKILL`. Check `dmesg -T` and `memory.events` for an out-of-memory kill.
6. **Freezing with a busy disk:** `vmstat 1`, and watch `si` and `so`.
7. **Container slow at low CPU use:** compare `nr_throttled` with `nr_periods` in `cpu.stat`.

#### Edge Cases to Test Every Time

1. The signal arrives in the middle of a write or a read.
2. The other end of the pipe or socket closes early.
3. The disk is full, or `fsync` fails.
4. A read or write moves fewer bytes than you asked for.
5. The queue is empty, full, and has one place left.
6. The process is killed with `SIGKILL` between any two writes.
7. The system runs out of file descriptors.
8. The same code runs with one core and with many.

> **Tip**
>
> Before you change anything, write down what you expect the next measurement to show.

<a id="50-cheat-sheet"></a>

## 50. Cheat Sheet, Templates & Where to Go Next

### Theory

<a id="46-1-latency-numbers"></a>

#### 46.1 Latency numbers

1. **L1 cache reference** — *Time:* `1 ns`; *If L1 were 1 second:* 1 second
2. **Branch mispredict** — *Time:* `3 ns`; *If L1 were 1 second:* 3 seconds
3. **L2 cache reference** — *Time:* `4 ns`; *If L1 were 1 second:* 4 seconds
4. **Mutex lock/unlock, uncontended** — *Time:* `20 ns`; *If L1 were 1 second:* 20 seconds
5. **Main memory reference** — *Time:* `100 ns`; *If L1 were 1 second:* 1.5 minutes
6. **Compress 1 KB with Snappy** — *Time:* `2 µs`; *If L1 were 1 second:* 33 minutes
7. **System call** — *Time:* `0.1–1 µs`; *If L1 were 1 second:* 2–16 minutes
8. **Context switch** — *Time:* `1–5 µs`; *If L1 were 1 second:* ~1 hour
9. **Send 1 KB over 1 Gbps** — *Time:* `10 µs`; *If L1 were 1 second:* 3 hours
10. **SSD random read** — *Time:* `100 µs`; *If L1 were 1 second:* 1 day
11. **Read 1 MB sequentially from SSD** — *Time:* `250 µs`; *If L1 were 1 second:* 3 days
12. **Round trip within a datacentre** — *Time:* `500 µs`; *If L1 were 1 second:* 6 days
13. **Disk seek** — *Time:* `10 ms`; *If L1 were 1 second:* 4 months
14. **Round trip California ↔ Netherlands** — *Time:* `150 ms`; *If L1 were 1 second:* 5 years

<a id="46-2-the-system-calls-worth-knowing-by-heart"></a>

#### 46.2 The system calls worth knowing by heart

1. **Processes**: `fork`, `clone`, `execve`, `wait4`, `exit_group`, `getpid`, `kill`
2. **Files**: `open`, `read`, `write`, `close`, `lseek`, `stat`, `unlink`, `rename`, `fsync`
3. **Descriptors**: `dup2`, `pipe`, `fcntl`, `splice`, `sendfile`
4. **Memory**: `mmap`, `munmap`, `mprotect`, `brk`, `madvise`, `mlock`
5. **Sockets**: `socket`, `bind`, `listen`, `accept4`, `connect`, `setsockopt`
6. **Waiting**: `epoll_create1`, `epoll_ctl`, `epoll_wait`, `futex`, `io_uring_enter`
7. **Isolation**: `unshare`, `setns`, `seccomp`, `prctl`, `capset`

<a id="46-3-files-that-answer-questions"></a>

#### 46.3 Files that answer questions

1. **`/proc/PID/status`**: state, threads, VmRSS, VmSwap, seccomp mode
2. **`/proc/PID/maps`, `smaps_rollup`**: every mapping, and where the memory really went
3. **`/proc/PID/fd/`**: open descriptors — including deleted-but-open files
4. **`/proc/PID/stack`, `wchan`**: which kernel function a blocked task is sitting in
5. **`/proc/PID/limits`, `cgroup`**: rlimits, and which container it belongs to
6. **`/proc/pressure/{cpu,io,memory}`**: PSI — the single best saturation signal
7. **`/proc/meminfo`, `slabinfo`, `buddyinfo`**: where all the RAM is
8. **`/sys/fs/cgroup/*`**: the limits that actually apply to you
9. **`/sys/block/DEV/queue/*`**: rotational, scheduler, read-ahead, queue depth

<a id="46-4-which-tool-answers-which-question"></a>

#### 46.4 Which tool answers which question

1. **What is it doing right now?** — `top -H` for threads, `strace -p PID` for system calls, `cat /proc/PID/stack` for a stuck task (needs root).
2. **Where does the CPU time go?** — `perf top`, `perf record -g`, then a flame graph.
3. **Where does the waiting time go?** — `strace -T`, `offcputime`, a thread dump.
4. **Who is using the memory?** — `free -h` for the machine, `smaps_rollup` for one process, `slabtop` for the kernel.
5. **Who is using the disk?** — `iostat -xz 1` for the device, `iotop -o` for the process, `biolatency` for the spread.
6. **Who has this file or port open?** — `lsof FILE`, `ss -tlnp`.
7. **Was it killed, and why?** — `dmesg -T`, `journalctl -k`, `memory.events`.
8. **Is the container being throttled?** — `cpu.stat`: compare `nr_throttled` with `nr_periods`.

<a id="46-5-words-that-are-easy-to-confuse"></a>

#### 46.5 Words that are easy to confuse

1. **Concurrency / parallelism** — many tasks in progress / many tasks running at the same instant.
2. **Mode switch / context switch** — same process, higher privilege / a different process or thread.
3. **Page / frame / block** — a unit of virtual memory / a unit of physical memory / a unit of disk.
4. **Minor / major fault** — the data was already in RAM / it had to come from disk.
5. **VSZ / RSS / PSS** — promised / resident / resident with shared pages divided fairly.
6. **Paging / swapping** — moving single pages / historically, moving whole processes. Today people say both and mean pages.
7. **Zombie / orphan** — dead but not yet reaped / alive, but its parent is dead.
8. **Mutex / binary semaphore** — has an owner / has none.
9. **Deadlock / livelock / starvation** — nobody moves / everybody moves and nobody progresses / one never gets a turn.
10. **Buffer / cache** — smooths out a speed difference / keeps a copy in case it is needed again.
11. **`write` returned / `fsync` returned** — it is in RAM / it is on the disk.

#### Where to Go Next

1. 📚 Browse the [Operating Systems catalog](os-courses.html) or jump back to [Basic](#basic) for a quick refresher.

Reading about this material does not stick. Building small pieces of it does. The projects below are ordered so each one uses what the previous one taught, and each is small enough to finish.

<a id="48-1-six-projects-in-order"></a>

#### 48.1 Six projects, in order

1. **A shell.** `fork`, `exec`, `wait`, then pipes with `pipe` and `dup2`, then redirection, then background jobs and `SIGCHLD`. You will get the descriptor-closing bug and learn more from it than from this page. *Covers [topic 19](#19-process-internals-fork-exec), [topic 36](#36-ipc-internals), [topic 37](#37-signals), [topic 38](#38-vfs-and-descriptors).*
2. **A thread pool with a bounded queue.** Mutex plus two condition variables, graceful shutdown, and a deliberate test that would fail without the loop around `wait`. *Covers [§25–27](#25-locks-internals).*
3. **A memory allocator.** Start with `sbrk` and a free list, add splitting and coalescing, then size classes. Measure fragmentation against `malloc`. *Covers [topic 29](#29-segmentation-and-fragmentation), [topic 34](#34-memory-allocators).*
4. **A scheduler simulator.** Implement FCFS, SJF, RR, priority and MLFQ over the same workload and plot the metrics from [topic 22](#22-scheduling-metrics-and-algorithms). Then add I/O bursts and watch which policies cope. *Covers [§22–23](#22-scheduling-metrics-and-algorithms).*
5. **A page-replacement simulator.** FIFO, LRU, Clock and Optimal on a real trace (`valgrind --tool=lackey` will produce one). Reproduce Belady's anomaly deliberately. *Covers [§32–33](#32-page-replacement).*
6. **A user-space file system with FUSE.** Inodes, directories, and a block allocator. Then kill it mid-write and see exactly why journalling exists. *Covers [§38–40](#38-vfs-and-descriptors).*

<a id="48-2-then-look-at-your-own-machine"></a>

#### 48.2 Then look at your own machine

- **Read `/proc` for a real service** — Its maps, its descriptors, its cgroup, its state. Predict what you will find before you look.
- **Trace a request end to end** — `strace -f` one HTTP request through your service and count the syscalls. The number is usually shocking.
- **Make a flame graph of something slow** — Then make an off-CPU one and see how different the story is.
- **Break something on purpose** — Fill a disk, exhaust descriptors, trigger an OOM kill, cause a deadlock. Recognising the signature later is worth more than reading about it.

<a id="48-3-going-deeper"></a>

#### 48.3 Going deeper

1. 📘 [Operating Systems: Three Easy Pieces](https://pages.cs.wisc.edu/~remzi/OSTEP/) — free, and the clearest book on this material. Virtualisation, then concurrency, then persistence.
2. 🧪 [MIT 6.1810 and xv6](https://pdos.csail.mit.edu/6.1810/) — a complete Unix kernel you can read in a weekend, with labs that make you implement page tables, a scheduler and a file system.
3. 🐧 [LWN's kernel index](https://lwn.net/Kernel/Index/) — how the ideas here are actually evolving: EEVDF, MGLRU, io_uring, folios.
4. 🔍 [Brendan Gregg — Linux performance](https://www.brendangregg.com/linuxperf.html) — the USE method, flame graphs, and the eBPF toolkit.
5. 📖 [man7.org](https://man7.org/linux/man-pages/) — the manual pages are the specification, and section 2 and 7 are far better written than their reputation suggests.
6. 🖥️ ["CPU utilization is wrong"](https://www.brendangregg.com/blog/2017-05-09/cpu-utilization-is-wrong.html) — a short read that will change how you interpret every dashboard you own.

> **Key idea**
>
> If you remember one thing from these forty-eight sections: **the operating system is not magic, it is a set of trades somebody made on your behalf.** Learn what each one bought and what it cost, and the machine stops being mysterious — it becomes a system you can reason about, and occasionally out-argue.

> *"Those who do not understand Unix are condemned to reinvent it, poorly."* — Henry Spencer

---

TechToday Study Library — Operating Systems
