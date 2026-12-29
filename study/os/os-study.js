/* ==========================================================================
   TechToday - Operating systems study guide
   Page chrome, syntax highlighting, language tabs and the animation engine.
   ========================================================================== */

/* ------------------------------------------------------------------ chrome */

const progress = document.querySelector(".progress");
const backToTop = document.querySelector(".back-to-top");
const toc = document.querySelector(".table-of-contents");
const article = document.querySelector("article.study");
const main = document.querySelector("main");
const desktopMenu = window.matchMedia("(min-width: 961px)");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const setupTopicMenu = () => {
    let nav = document.querySelector(".topic-menu");
    let panel, list;
    if (nav) {
        panel = nav.querySelector(".topic-menu-panel");
        list = nav.querySelector(".table-of-contents");
    } else {
        if (!toc || !article || !main) return null;

        nav = document.createElement("nav");
        nav.className = "topic-menu";
        nav.setAttribute("aria-label", "Topics");

        panel = document.createElement("details");
        panel.className = "topic-menu-panel";

        const summary = document.createElement("summary");
        summary.textContent = "Topics";

        list = toc.cloneNode(true);
        panel.append(summary, list);
        nav.append(panel);
        main.classList.add("study-layout");
        main.prepend(nav);
    }
    if (!panel || !list) return nav;

    const links = [...list.querySelectorAll("a:not(.toc-unit-link)")];
    const sections = links
        .map((link) => {
            const href = link.getAttribute("href") || "";
            if (!href.startsWith("#")) return null;
            const id = decodeURIComponent(href.slice(1));
            return { link, heading: document.getElementById(id) };
        })
        .filter((item) => item && item.heading);

    const syncPanel = () => {
        panel.open = desktopMenu.matches;
    };

    const setActive = () => {
        const marker = 96;
        let current = sections[0];
        for (const item of sections) {
            if (item.heading.getBoundingClientRect().top <= marker) current = item;
        }
        links.forEach((link) => link.classList.toggle("is-active", link === current?.link));
    };

    list.addEventListener("click", (event) => {
        if (!desktopMenu.matches && event.target.closest("a")) panel.open = false;
    });

    desktopMenu.addEventListener("change", syncPanel);
    window.addEventListener("scroll", setActive, { passive: true });
    syncPanel();
    setActive();
    return nav;
};

setupTopicMenu();

const copyText = async (text) => {
    if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
    }
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    if (!copied) throw new Error("Copy failed");
};

document.querySelectorAll("table").forEach((table) => {
    const wrapper = document.createElement("div");
    wrapper.className = "table-wrap";
    table.before(wrapper);
    wrapper.append(table);
});

const updateScroll = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percentage = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = `${Math.min(percentage, 100)}%`;
    backToTop.classList.toggle("visible", window.scrollY > 600);
};

window.addEventListener("scroll", updateScroll, { passive: true });
backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
updateScroll();

/* ------------------------------------------------------------ highlighting */

const esc = (s) =>
    String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

const PY_KW = new Set(
    ("False None True and as assert async await break class continue def del elif else except " +
        "finally for from global if import in is lambda nonlocal not or pass raise return try " +
        "while with yield match case self cls").split(" ")
);
const PY_BUILTIN = new Set(
    ("abs all any bin bool chr dict divmod enumerate filter float format frozenset getattr hash " +
        "hex id input int isinstance issubclass iter len list map max min next object ord pow print " +
        "range repr reversed round set setattr slice sorted str sum super tuple type zip " +
        "deque defaultdict Counter heappush heappop heapify").split(" ")
);
const JS_KW = new Set(
    ("await break case catch class const continue debugger default delete do else export extends " +
        "finally for function if import in instanceof let new of return static super switch this " +
        "throw try typeof var void while yield async get set null undefined true false").split(" ")
);
const JS_BUILTIN = new Set(
    ("Array Object Map Set WeakMap WeakSet Math JSON Number String Boolean Symbol Promise Infinity " +
        "NaN console parseInt parseFloat isNaN BigInt Int32Array Uint8Array structuredClone").split(" ")
);
const C_KW = new Set(
    ("auto break case char const continue default do double else enum extern float for goto if inline " +
        "int long register restrict return short signed sizeof static struct switch typedef union unsigned " +
        "void volatile while _Atomic _Bool NULL").split(" ")
);
const C_BUILTIN = new Set(
    ("printf fprintf sprintf perror malloc calloc realloc free memcpy memset strcmp strlen strcpy exit " +
        "fork execvp execlp wait waitpid pipe read write open close mmap munmap getpid getppid kill signal " +
        "pthread_create pthread_join pthread_mutex_lock pthread_mutex_unlock pthread_cond_wait " +
        "pthread_cond_signal sem_wait sem_post sem_init size_t ssize_t pid_t off_t uint32_t uint64_t " +
        "pthread_t pthread_mutex_t pthread_cond_t sem_t FILE stdout stderr stdin").split(" ")
);
const SH_KW = new Set(
    ("case do done elif else esac fi for function if in select then time until while export local " +
        "readonly return set unset source").split(" ")
);
const SH_BUILTIN = new Set(
    ("echo cat grep awk sed cut sort uniq head tail wc ps top htop kill nice renice taskset strace ltrace " +
        "lsof vmstat iostat mpstat pidstat free df du mount umount dmesg sysctl perf chrt ulimit ipcs " +
        "nproc uname stat time trap").split(" ")
);
const LANG_SPEC = {
    python: [PY_KW, PY_BUILTIN],
    javascript: [JS_KW, JS_BUILTIN],
    c: [C_KW, C_BUILTIN],
    bash: [SH_KW, SH_BUILTIN],
};

const buildTokenizer = (lang) => {
    const hashComment = lang === "python" || lang === "bash";
    const comment = hashComment ? "#[^\\n]*" : "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/";
    const strings =
        lang === "python"
            ? "[rbfu]{0,2}\"\"\"[\\s\\S]*?\"\"\"|[rbfu]{0,2}'''[\\s\\S]*?'''|[rbfu]{0,2}\"(?:\\\\.|[^\"\\\\])*\"|[rbfu]{0,2}'(?:\\\\.|[^'\\\\])*'"
            : "`(?:\\\\.|[^`\\\\])*`|\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])*'";
    return new RegExp(
        `(${comment})|(${strings})` +
        "|(\\b0[xXbBoO][0-9a-fA-F_]+\\b|\\b\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b)" +
        "|(@?[A-Za-z_$][\\w$]*)" +
        "|([{}()\\[\\],;])" +
        "|([+\\-*/%=<>!&|^~?:.]+)",
        "g"
    );
};

const highlight = (code, lang) => {
    const [kw, builtin] = LANG_SPEC[lang] || LANG_SPEC.python;
    const re = buildTokenizer(lang);
    let out = "";
    let last = 0;
    let previous = "";
    let match;

    while ((match = re.exec(code)) !== null) {
        out += esc(code.slice(last, match.index));
        last = match.index + match[0].length;
        const [, com, str, num, word, pun, op] = match;

        if (com !== undefined) {
            out += `<span class="tok-com">${esc(com)}</span>`;
        } else if (str !== undefined) {
            out += `<span class="tok-str">${esc(str)}</span>`;
        } else if (num !== undefined) {
            out += `<span class="tok-num">${esc(num)}</span>`;
        } else if (word !== undefined) {
            const after = code.slice(last).match(/^\s*\(/);
            let cls = "";
            if (word.startsWith("@")) cls = "tok-fn";
            else if (kw.has(word)) cls = "tok-kw";
            else if (previous === "def" || previous === "function") cls = "tok-fn";
            else if (previous === "class" || previous === "struct" || previous === "typedef") cls = "tok-typ";
            else if (builtin.has(word)) cls = "tok-bui";
            else if (after) cls = "tok-fn";
            else if (/^[A-Z][A-Za-z0-9_]*$/.test(word)) cls = "tok-typ";
            out += cls ? `<span class="${cls}">${esc(word)}</span>` : esc(word);
            previous = word;
            continue;
        } else if (pun !== undefined) {
            out += `<span class="tok-pun">${esc(pun)}</span>`;
        } else if (op !== undefined) {
            out += `<span class="tok-op">${esc(op)}</span>`;
        }
        previous = "";
    }
    out += esc(code.slice(last));
    return out;
};

const dedent = (text) => {
    const lines = text.replace(/\t/g, "    ").replace(/^\n/, "").replace(/\s+$/, "").split("\n");
    const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length);
    const pad = indents.length ? Math.min(...indents) : 0;
    return lines.map((l) => l.slice(pad)).join("\n");
};

document.querySelectorAll("pre > code").forEach((block) => {
    const lang = block.dataset.lang || "text";
    const source = dedent(block.textContent);
    block.dataset.source = source;
    block.innerHTML = LANG_SPEC[lang] ? highlight(source, lang) : esc(source);
});

document.querySelectorAll("pre").forEach((block) => {
    const button = document.createElement("button");
    button.className = "copy-code";
    button.type = "button";
    button.textContent = "Copy";
    button.setAttribute("aria-label", "Copy code");
    button.addEventListener("click", async () => {
        try {
            const code = block.querySelector("code");
            await copyText(code.dataset.source ?? code.textContent);
            button.textContent = "Copied";
        } catch {
            button.textContent = "Copy failed";
        }
        window.setTimeout(() => {
            button.textContent = "Copy";
        }, 1400);
    });
    block.append(button);
});

/* -------------------------------------------------------------- code tabs */

const LANG_LABEL = { python: "Python", javascript: "JavaScript", c: "C", bash: "Shell", text: "Output" };
const LANG_KEY = "tt-os-lang";
const tabGroups = [];

const selectLang = (lang, persist = true) => {
    tabGroups.forEach((group) => group(lang));
    if (persist) {
        try {
            localStorage.setItem(LANG_KEY, lang);
        } catch {
            /* storage unavailable - preference is simply not remembered */
        }
    }
};

document.querySelectorAll(".code-tabs").forEach((wrap) => {
    const panes = [...wrap.querySelectorAll(".tab-pane")];
    if (panes.length < 2) return;

    const bar = document.createElement("div");
    bar.className = "tab-bar";
    bar.setAttribute("role", "tablist");

    if (wrap.dataset.label) {
        const label = document.createElement("span");
        label.className = "tab-label";
        label.textContent = wrap.dataset.label;
        bar.append(label);
    }

    const buttons = panes.map((pane) => {
        const lang = pane.dataset.lang;
        const button = document.createElement("button");
        button.className = "tab";
        button.type = "button";
        button.textContent = LANG_LABEL[lang] || lang;
        button.setAttribute("role", "tab");
        button.addEventListener("click", () => selectLang(lang));
        bar.append(button);
        return { button, pane, lang };
    });

    wrap.prepend(bar);

    const apply = (lang) => {
        const known = buttons.some((b) => b.lang === lang) ? lang : buttons[0].lang;
        buttons.forEach(({ button, pane, lang: own }) => {
            const on = own === known;
            button.setAttribute("aria-selected", String(on));
            pane.hidden = !on;
        });
    };

    tabGroups.push(apply);
    apply("python");
});

let storedLang = "python";
try {
    storedLang = localStorage.getItem(LANG_KEY) || "python";
} catch {
    /* ignore */
}
selectLang(storedLang, false);

/* ==========================================================================
   Animation engine
   Every widget precomputes an array of frames: { stage, note }.
   The player just swaps innerHTML, so playback is always deterministic.
   ========================================================================== */

const VIZ = {};

/* ---- render helpers ---- */

const cellsHTML = (arr, marks = {}, tags = {}) =>
    `<div class="cells">${arr
        .map((value, i) => {
            const cls = marks[i] ? ` ${marks[i]}` : "";
            const tag = tags[i] ? `<span class="cell-tag">${tags[i]}</span>` : "";
            return `<div class="cell${cls}">${tag}<div class="cell-box">${esc(value)}</div><div class="cell-idx">${i}</div></div>`;
        })
        .join("")}</div>`;

const barsHTML = (arr, marks = {}) => {
    const max = Math.max(...arr, 1);
    return `<div class="bars">${arr
        .map((value, i) => {
            const cls = marks[i] ? ` ${marks[i]}` : "";
            const h = Math.round((value / max) * 155) + 12;
            return `<div class="bar${cls}" style="height:${h}px"><span>${value}</span></div>`;
        })
        .join("")}</div>`;
};

const gridHTML = (rows, marks = {}) =>
    `<div class="gridviz" style="grid-template-columns:repeat(${rows[0].length},auto)">${rows
        .map((row, r) =>
            row
                .map((value, c) => {
                    const cls = marks[`${r},${c}`] || "";
                    const empty = value === "" || value === null ? " is-empty" : "";
                    return `<div class="gcell ${cls}${empty}">${esc(value ?? "")}</div>`;
                })
                .join("")
        )
        .join("")}</div>`;

const svgHTML = (w, h, body) =>
    `<svg viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-hidden="true">${body}</svg>`;

const nodeHTML = (x, y, label, state = "n-idle", r = 20, sub = "") => {
    const dark = state !== "n-idle" ? " n-label-dark" : "";
    return (
        `<circle cx="${x}" cy="${y}" r="${r}" class="${state}" stroke-width="2"/>` +
        `<text x="${x}" y="${y}" class="n-label${dark}">${esc(label)}</text>` +
        (sub ? `<text x="${x}" y="${y + r + 14}" class="n-sub">${esc(sub)}</text>` : "")
    );
};

const edgeHTML = (x1, y1, x2, y2, state = "e-idle") =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${state}"/>`;

const clone = (a) => a.slice();

/* ==========================================================================
   Operating-systems widgets
   ========================================================================== */

/* ---- shared shapes ---- */

const boxHTML = (x, y, w, h, label, state = "n-idle", sub = "") => {
    const dark = state !== "n-idle" ? " n-label-dark" : "";
    return (
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="${state}" stroke-width="2"/>` +
        `<text x="${x + w / 2}" y="${y + h / 2}" class="n-label${dark}">${esc(label)}</text>` +
        (sub ? `<text x="${x + w / 2}" y="${y + h + 14}" class="n-sub">${esc(sub)}</text>` : "")
    );
};

const capHTML = (x, y, text, anchor = "middle") =>
    `<text x="${x}" y="${y}" class="n-sub" style="text-anchor:${anchor}">${esc(text)}</text>`;

const bandHTML = (x, y, w, h, label) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="#28303a" stroke-dasharray="5 5"/>` +
    capHTML(x + 12, y + 18, label, "start");

const pathHTML = (d, state = "e-idle") => `<path d="${d}" class="${state}"/>`;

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
        const N = 16;
        let blocks = [{ start: 0, size: N, owner: null }];
        const frames = [];
        const snap = (note, changed = []) => {
            const cells = [], marks = {}, tags = {};
            blocks.forEach((b) => {
                for (let i = b.start; i < b.start + b.size; i++) {
                    cells[i] = b.owner || b.size;
                    marks[i] = changed.includes(b.start) ? "is-active" : b.owner ? "is-done" : "";
                }
                tags[b.start] = "&#x25BC;";
            });
            frames.push({ stage: cellsHTML(cells, marks, tags), note });
        };
        const alloc = (owner, pages) => {
            const size = 2 ** Math.ceil(Math.log2(pages));
            const free = blocks.filter((b) => !b.owner && b.size >= size).sort((a, b) => a.size - b.size || a.start - b.start);
            let block = free[0];
            snap(`<code>${owner}</code> asks for ${pages} page${pages > 1 ? "s" : ""}${size === pages ? "" : `, rounded up to <code>${size}</code>`}. The smallest free block that fits has <code>${block.size}</code> pages, starting at page ${block.start}.`, [block.start]);
            while (block.size > size) {
                const half = block.size / 2;
                const right = { start: block.start + half, size: half, owner: null };
                block.size = half;
                blocks.splice(blocks.indexOf(block) + 1, 0, right);
                snap(`Too big, so split it into two buddies of <code>${half}</code>: one at page ${block.start}, one at page ${right.start}.`, [block.start, right.start]);
            }
            block.owner = owner;
            snap(size === pages
                ? `An exact fit. <code>${owner}</code> gets page${size > 1 ? "s" : ""} ${block.start}${size > 1 ? `-${block.start + size - 1}` : ""}.`
                : `<code>${owner}</code> gets pages ${block.start}-${block.start + size - 1} and wastes ${size - pages}. That is <strong>internal</strong> fragmentation, the price of powers of two.`, [block.start]);
        };
        const release = (owner) => {
            let block = blocks.find((b) => b.owner === owner);
            block.owner = null;
            snap(`<code>${owner}</code> is freed. Now look for its buddy: <code>${block.start} XOR ${block.size} = ${block.start ^ block.size}</code>.`, [block.start]);
            while (block.size < N) {
                const at = block.start ^ block.size;
                const buddy = blocks.find((b) => b.start === at);
                if (buddy.owner || buddy.size !== block.size) {
                    snap(`The buddy at page ${at} is not a free block of the same size, so merging stops here.`, [block.start]);
                    return;
                }
                blocks = blocks.filter((b) => b !== buddy && b !== block);
                block = { start: Math.min(at, block.start), size: block.size * 2, owner: null };
                blocks.push(block);
                blocks.sort((a, b) => a.start - b.start);
                snap(`The buddy at page ${at} is free too. Merge them into one block of <code>${block.size}</code> starting at page ${block.start}.`, [block.start]);
            }
        };

        snap("Sixteen free pages held as a single block. Every block has a power-of-two size, and the &#x25BC; marks where each one begins.");
        alloc("A", 1);
        alloc("B", 2);
        alloc("C", 3);
        release("A");
        release("B");
        release("C");
        snap("<strong>Result:</strong> back to one block of 16. No list was ever searched for a neighbour — flipping one bit of the address finds it. That is why both operations take at most <code>log2(n)</code> steps.");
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

/* ------------------------------------------------------------ viz player */

const mountViz = (root) => {
    const spec = VIZ[root.dataset.viz];
    if (!spec) return;

    const optValue = root.dataset.option;
    const optObj = spec.options ? spec.options.find((o) => o.value === optValue) : null;

    const head = document.createElement("div");
    head.className = "viz-head";
    const title = document.createElement("span");
    title.className = "viz-title";
    let defaultTitle = spec.title;
    if (optObj) {
        defaultTitle = `${optObj.label}, step by step`;
    }
    title.textContent = root.dataset.title || defaultTitle;
    const counter = document.createElement("span");
    counter.className = "viz-step";
    head.append(title, counter);

    const stage = document.createElement("div");
    stage.className = "viz-stage";

    const note = document.createElement("div");
    note.className = "viz-note";

    const controls = document.createElement("div");
    controls.className = "viz-controls";

    const button = (label, cls = "") => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `viz-btn ${cls}`.trim();
        b.innerHTML = label;
        controls.append(b);
        return b;
    };

    const resetBtn = button("&#x21BA;");
    resetBtn.title = "Restart";
    const prevBtn = button("&#x2039;");
    prevBtn.title = "Previous step";
    const playBtn = button("Play", "is-primary");
    const nextBtn = button("&#x203A;");
    nextBtn.title = "Next step";

    const scrub = document.createElement("input");
    scrub.type = "range";
    scrub.className = "viz-scrub";
    scrub.min = "0";
    scrub.setAttribute("aria-label", "Step");
    controls.append(scrub);

    const speed = document.createElement("select");
    speed.className = "viz-select";
    speed.setAttribute("aria-label", "Speed");
    [["900", "0.5×"], ["450", "1×"], ["200", "2×"], ["80", "4×"]].forEach(([v, l]) => {
        const opt = document.createElement("option");
        opt.value = v;
        opt.textContent = l;
        if (v === "450") opt.selected = true;
        speed.append(opt);
    });
    controls.append(speed);

    let picker = null;
    if (spec.options && !optValue) {
        picker = document.createElement("select");
        picker.className = "viz-select";
        picker.setAttribute("aria-label", "Variant");
        spec.options.forEach(({ value, label }) => {
            const opt = document.createElement("option");
            opt.value = value;
            opt.textContent = label;
            picker.append(opt);
        });
        head.append(picker);
    }

    root.append(head, controls, stage, note);

    if (spec.legend) {
        const legend = document.createElement("div");
        legend.className = "viz-legend";
        legend.innerHTML = spec.legend.map(([cls, label]) => `<span class="${cls}">${label}</span>`).join("");
        root.append(legend);
    }

    let frames = [];
    let index = 0;
    let timer = null;

    const draw = () => {
        const frame = frames[index];
        if (!frame) return;
        stage.innerHTML = frame.stage;
        note.innerHTML = frame.note;
        counter.textContent = `step ${index + 1} / ${frames.length}`;
        scrub.value = String(index);
        prevBtn.disabled = index === 0;
        nextBtn.disabled = index === frames.length - 1;
    };

    const stop = () => {
        window.clearInterval(timer);
        timer = null;
        playBtn.textContent = "Play";
    };

    const play = () => {
        if (timer) return stop();
        if (index === frames.length - 1) index = 0;
        playBtn.textContent = "Pause";
        timer = window.setInterval(() => {
            if (index >= frames.length - 1) return stop();
            index += 1;
            draw();
        }, Number(speed.value));
    };

    const load = () => {
        stop();
        frames = spec.build(picker ? picker.value : root.dataset.option);
        index = 0;
        scrub.max = String(frames.length - 1);
        draw();
    };

    resetBtn.addEventListener("click", () => {
        stop();
        index = 0;
        draw();
    });
    prevBtn.addEventListener("click", () => {
        stop();
        index = Math.max(0, index - 1);
        draw();
    });
    nextBtn.addEventListener("click", () => {
        stop();
        index = Math.min(frames.length - 1, index + 1);
        draw();
    });
    playBtn.addEventListener("click", play);
    scrub.addEventListener("input", () => {
        stop();
        index = Number(scrub.value);
        draw();
    });
    speed.addEventListener("change", () => {
        if (timer) {
            stop();
            play();
        }
    });
    picker?.addEventListener("change", () => {
        if (!root.dataset.title && spec.options) {
            const curOpt = spec.options.find((o) => o.value === picker.value);
            if (curOpt) title.textContent = `${curOpt.label}, step by step`;
        }
        load();
    });

    load();

    if (!reduceMotion.matches && "IntersectionObserver" in window) {
        let autoplayed = false;
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting && !autoplayed && index === 0) {
                        autoplayed = true;
                        play();
                    } else if (!entry.isIntersecting && timer) {
                        stop();
                    }
                });
            },
            { threshold: 0.55 }
        );
        observer.observe(root);
    }
};

document.querySelectorAll("[data-viz]").forEach(mountViz);

/* ------------------------------------------------ collapsible questions */

(() => {
    const TRIGGER = ".worked.is-collapsible > .worked-q, .worked.is-collapsible > b:first-child, .worked-arrow";
    const cards = [];

    const setOpen = (card, open) => {
        card.classList.toggle("is-open", open);
        card.querySelector(":scope > .worked-q").setAttribute("aria-expanded", String(open));
        const body = card.querySelector(":scope > .worked-body");
        if (open) body.removeAttribute("hidden");
        // "until-found" lets the browser's find-in-page reveal collapsed answers.
        else body.setAttribute("hidden", "until-found");
    };

    document.querySelectorAll(".worked").forEach((card, i) => {
        const question = card.querySelector(":scope > .worked-q");
        if (!question) return;
        const label = card.querySelector(":scope > b:first-child");
        const rest = [...card.childNodes].filter((node) => node !== question && node !== label);
        if (!rest.some((node) => node.nodeType === Node.ELEMENT_NODE || node.textContent.trim())) return;

        const body = document.createElement("div");
        body.className = "worked-body";
        body.id = `worked-body-${i}`;
        body.append(...rest);
        body.addEventListener("beforematch", () => setOpen(card, true));

        const arrow = document.createElement("span");
        arrow.className = "worked-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"></line><line class="worked-arrow-v" x1="12" y1="5" x2="12" y2="19"></line></svg>';

        question.setAttribute("role", "button");
        question.tabIndex = 0;
        question.setAttribute("aria-controls", body.id);
        card.classList.add("is-collapsible");
        card.append(arrow, body);
        setOpen(card, false);
        cards.push(card);
    });

    document.addEventListener("click", (e) => {
        const trigger = e.target.closest(TRIGGER);
        if (trigger && !e.target.closest("a")) {
            const card = trigger.closest(".worked");
            setOpen(card, !card.classList.contains("is-open"));
            return;
        }
        const action = e.target.closest("[data-course-action]")?.dataset.courseAction;
        if (action === "expand-all" || action === "collapse-all") {
            cards.forEach((card) => setOpen(card, action === "expand-all"));
        }
    });

    document.addEventListener("keydown", (e) => {
        if ((e.key !== "Enter" && e.key !== " ") || !e.target.matches(".worked.is-collapsible > .worked-q")) return;
        e.preventDefault();
        const card = e.target.closest(".worked");
        setOpen(card, !card.classList.contains("is-open"));
    });

    const openHashTarget = () => {
        const id = decodeURIComponent(window.location.hash.slice(1));
        const card = id && document.getElementById(id)?.closest(".worked.is-collapsible");
        if (card) setOpen(card, true);
    };
    openHashTarget();
    window.addEventListener("hashchange", openHashTarget);
})();

/* ------------------------------------------------- shared header behaviour */

(() => {
    const isAiUrl = () => {
        const href = window.location.href.toLowerCase();
        const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, "");
        const search = window.location.search.toLowerCase();
        const hash = window.location.hash.toLowerCase();

        if (
            href.startsWith("https://techtoday.click/ai") ||
            href.startsWith("https://www.techtoday.click/ai") ||
            href.startsWith("http://techtoday.click/ai") ||
            href.startsWith("http://www.techtoday.click/ai")
        ) {
            return true;
        }
        if (pathname === "/ai" || pathname.endsWith("/ai")) return true;
        if (search.includes("ai") || hash === "#ai") return true;
        return false;
    };

    const updateAiMenuVisibility = () => {
        const aiGroup = document.getElementById("ai-study-group");
        if (!aiGroup) return;
        if (isAiUrl()) {
            aiGroup.removeAttribute("hidden");
            aiGroup.style.display = "";
        } else {
            aiGroup.setAttribute("hidden", "");
            aiGroup.style.display = "none";
        }
    };

    updateAiMenuVisibility();
    window.addEventListener("popstate", updateAiMenuVisibility);
    window.addEventListener("hashchange", updateAiMenuVisibility);
})();

/* ------------------------------------------------ topic & part accordions */

// Move code-tab labels above code boxes so tab-bar never cramps on narrow viewports
document.querySelectorAll(".code-tabs").forEach((wrap) => {
    let label = wrap.querySelector(".tab-bar .tab-label");
    if (!label && wrap.dataset.label) {
        label = document.createElement("span");
        label.textContent = wrap.dataset.label;
    }
    if (label && wrap.parentNode) {
        label.className = "code-tab-label";
        wrap.parentNode.insertBefore(label, wrap);
    }
});

// Topic & Inner Part Accordion Interactive Logic
(() => {
    const toggleCard = (card, headerSelector, forceOpen = null) => {
        if (!card) return;
        const header = card.querySelector(headerSelector);
        const willOpen = forceOpen !== null ? forceOpen : card.classList.contains("is-collapsed");
        card.classList.toggle("is-collapsed", !willOpen);
        if (header) {
            header.setAttribute("aria-expanded", String(willOpen));
        }
    };

    /* Off-screen topics get their real height only when they are drawn, so a long jump can
       end in the wrong place. Once the scrolling rests, correct it, unless the reader moves. */
    let settling = 0;
    const stopSettling = () => clearInterval(settling);
    ["wheel", "touchstart", "pointerdown", "keydown"].forEach((type) => window.addEventListener(type, stopSettling, { passive: true }));

    const settleOn = (target) => {
        stopSettling();
        const wanted = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
        let last = NaN;
        let corrections = 0;
        const started = Date.now();
        settling = setInterval(() => {
            const top = target.getBoundingClientRect().top;
            const resting = Math.abs(top - last) < 1;
            last = top;
            if (Date.now() - started > 5000) return stopSettling();
            if (!resting) return;
            if (Math.abs(top - wanted) < 4 || corrections === 4) return stopSettling();
            corrections += 1;
            target.scrollIntoView({ behavior: "instant", block: "start" });
        }, 120);
    };

    const openAndScrollTo = (targetId) => {
        if (!targetId) return;
        const cleanId = targetId.startsWith("#") ? targetId.slice(1) : targetId;
        const target = document.getElementById(decodeURIComponent(cleanId));
        if (!target) return;

        // Expand part if target is a part or inside a part
        const part = target.closest(".part-section");
        if (part) {
            toggleCard(part, ".part-header", true);
        }

        // Expand topic
        const section = target.closest(".topic-section");
        if (section) {
            toggleCard(section, ".topic-header", true);
            setTimeout(() => {
                target.scrollIntoView({ behavior: "smooth", block: "start" });
                settleOn(target);
            }, 60);
        } else {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
            settleOn(target);
        }
    };

    // Click handler for topic and part headers
    document.addEventListener("click", (e) => {
        if (e.target.closest(".headerlink")) return;

        const partHeader = e.target.closest(".part-header");
        if (partHeader) {
            const part = partHeader.closest(".part-section");
            toggleCard(part, ".part-header");
            return;
        }

        const topicHeader = e.target.closest(".topic-header");
        if (topicHeader) {
            const section = topicHeader.closest(".topic-section");
            toggleCard(section, ".topic-header");
            return;
        }

        const link = e.target.closest("a");
        if (link) {
            const href = link.getAttribute("href");
            if (href && href.startsWith("#") && href.length > 1) {
                openAndScrollTo(href);
            }
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            const partHeader = e.target.closest(".part-header");
            if (partHeader) {
                e.preventDefault();
                const part = partHeader.closest(".part-section");
                toggleCard(part, ".part-header");
                return;
            }

            const topicHeader = e.target.closest(".topic-header");
            if (topicHeader) {
                e.preventDefault();
                const section = topicHeader.closest(".topic-section");
                toggleCard(section, ".topic-header");
            }
        }
    });

    document.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-course-action]");
        if (!btn) return;
        const action = btn.dataset.courseAction;
        if (action === "expand-all") {
            document.querySelectorAll(".topic-section").forEach((sec) => toggleCard(sec, ".topic-header", true));
            document.querySelectorAll(".part-section").forEach((p) => toggleCard(p, ".part-header", true));
        } else if (action === "collapse-all") {
            document.querySelectorAll(".topic-section").forEach((sec) => toggleCard(sec, ".topic-header", false));
            document.querySelectorAll(".part-section").forEach((p) => toggleCard(p, ".part-header", false));
        }
    });

    if (window.location.hash) {
        setTimeout(() => openAndScrollTo(window.location.hash), 150);
    }
    window.addEventListener("hashchange", () => openAndScrollTo(window.location.hash));
})();

/* === UNIT TOC SYNC START === */
(() => {
    const tocList = document.querySelector(".topic-menu .table-of-contents");
    if (!tocList) return;

    if (!tocList.querySelector("li.toc-unit-heading")) {
        const dividers = [...document.querySelectorAll("article.study .unit-divider")];
        dividers.forEach((div) => {
            let nextEl = div.nextElementSibling;
            while (nextEl && !nextEl.classList.contains("topic-section") && !nextEl.classList.contains("unit-divider")) {
                nextEl = nextEl.nextElementSibling;
            }
            if (!nextEl || !nextEl.classList.contains("topic-section")) return;
            const h2 = nextEl.querySelector("h2[id]");
            if (!h2) return;
            const topicLink = tocList.querySelector(`a[href="#${CSS.escape(h2.id)}"]`);
            const topicLi = topicLink?.closest("li");
            if (!topicLi) return;

            const badgeText = div.querySelector(".unit-divider-badge")?.textContent.trim() || "";
            const titleEl = div.querySelector(".unit-divider-title");
            const titleText = titleEl
                ? [...titleEl.childNodes]
                      .filter((n) => n.nodeType === 3 || !n.classList?.contains("headerlink"))
                      .map((n) => n.textContent)
                      .join("")
                      .trim()
                : "";
            if (!badgeText && !titleText) return;

            const unitLi = document.createElement("li");
            unitLi.className = "toc-unit-heading";
            const unitA = document.createElement("a");
            unitA.className = "toc-unit-link";
            unitA.href = div.id ? `#${div.id}` : `#${h2.id}`;
            if (badgeText) {
                const bSpan = document.createElement("span");
                bSpan.className = "toc-unit-badge";
                bSpan.textContent = badgeText;
                unitA.append(bSpan);
            }
            if (titleText) {
                const tSpan = document.createElement("span");
                tSpan.className = "toc-unit-title";
                tSpan.textContent = titleText;
                unitA.append(tSpan);
            }
            unitLi.append(unitA);
            topicLi.before(unitLi);
        });
    }

    const unitLis = [...tocList.querySelectorAll("li.toc-unit-heading")];
    if (!unitLis.length) return;

    const syncActiveUnit = () => {
        const activeLink = tocList.querySelector("li:not(.toc-unit-heading):not(.toc-level-heading) > a.is-active");
        let activeUnit = null;
        if (activeLink) {
            let prev = activeLink.closest("li")?.previousElementSibling;
            while (prev) {
                if (prev.classList.contains("toc-unit-heading")) {
                    activeUnit = prev;
                    break;
                }
                prev = prev.previousElementSibling;
            }
        }
        unitLis.forEach((u) => u.classList.toggle("is-active-unit", u === activeUnit));
    };

    window.addEventListener("scroll", syncActiveUnit, { passive: true });
    syncActiveUnit();
})();
/* === UNIT TOC SYNC END === */
