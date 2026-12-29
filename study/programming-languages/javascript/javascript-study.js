/* ==========================================================================
   TechToday - JavaScript study guide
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
    ("Array Object Map Set WeakMap WeakSet WeakRef Math JSON Number String Boolean Symbol Promise " +
        "Infinity NaN globalThis console parseInt parseFloat isNaN isFinite BigInt Proxy Reflect Date " +
        "RegExp Error TypeError RangeError SyntaxError ReferenceError AggregateError Int32Array " +
        "Uint8Array ArrayBuffer structuredClone queueMicrotask require module exports process Buffer " +
        "setTimeout setInterval clearTimeout clearInterval setImmediate fetch AbortController URL " +
        "URLSearchParams Headers Response Request document window Intl localStorage").split(" ")
);
const SH_KW = new Set(
    ("case do done elif else esac fi for function if in select then time until while export local " +
        "readonly return set unset source sudo").split(" ")
);
const SH_BUILTIN = new Set(
    ("echo cat grep awk sed cut sort uniq head tail wc curl node npm npx pnpm yarn deno bun nvm " +
        "tsc eslint prettier vite webpack esbuild rollup jest vitest git mkdir cd ls rm cp mv chmod " +
        "export watch xargs jq time").split(" ")
);
const JSON_KW = new Set(["true", "false", "null"]);
const TS_KW = new Set([...JS_KW, "interface", "type", "enum", "implements", "private", "public", "protected", "readonly", "abstract", "as", "is", "keyof", "infer", "never", "unknown", "any", "declare", "namespace", "satisfies"]);
const LANG_SPEC = {
    python: [PY_KW, PY_BUILTIN],
    javascript: [JS_KW, JS_BUILTIN],
    typescript: [TS_KW, JS_BUILTIN],
    json: [JSON_KW, new Set()],
    bash: [SH_KW, SH_BUILTIN],
};

const buildTokenizer = (lang) => {
    const hashComment = lang === "python" || lang === "bash";
    const comment = hashComment ? "#[^\\n]*" : "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/";
    /* Template literals may nest one level: `<tr>${cells.map((c) => `<td>${c}</td>`)}</tr>`. */
    const tplInner = "`(?:\\\\[\\s\\S]|[^`\\\\])*`";
    const tpl = "`(?:\\\\[\\s\\S]|\\$\\{(?:" + tplInner + "|\\{[^{}]*\\}|[^{}`])*\\}|[^`\\\\])*`";
    const strings =
        lang === "python"
            ? "[rbfu]{0,2}\"\"\"[\\s\\S]*?\"\"\"|[rbfu]{0,2}'''[\\s\\S]*?'''|[rbfu]{0,2}\"(?:\\\\.|[^\"\\\\])*\"|[rbfu]{0,2}'(?:\\\\.|[^'\\\\])*'"
            : tpl + "|\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])*'";
    /* JS/TS regex literals, so quotes inside /[&<>"']/g don't open a string. "(?!)" never matches. */
    const regex = hashComment ? "(?!)" : "\\/(?![*/])(?:\\\\.|\\[(?:\\\\.|[^\\]\\\\\\n])*\\]|[^/\\\\\\n\\[])+\\/[dgimsuvy]*";
    return new RegExp(
        `(${comment})|(${strings})` +
        "|(\\b0[xXbBoO][0-9a-fA-F_]+\\b|\\b\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b)" +
        "|(@?[A-Za-z_$][\\w$]*)" +
        "|([{}()\\[\\],;])" +
        `|(${regex})` +
        "|([+\\-*%=<>!&|^~?:.]+|\\/=?)",
        "g"
    );
};

const highlight = (code, lang) => {
    const [kw, builtin] = LANG_SPEC[lang] || LANG_SPEC.javascript;
    const re = buildTokenizer(lang);
    let out = "";
    let last = 0;
    let previous = "";
    /* True after a value (name, number, string, ")" or "]"), where "/" means division. */
    let afterValue = false;
    let match;

    while ((match = re.exec(code)) !== null) {
        if (match[6] !== undefined && afterValue) {
            re.lastIndex = match.index + 1;
            match = ["/", undefined, undefined, undefined, undefined, undefined, undefined, "/"];
            match.index = re.lastIndex - 1;
        }
        out += esc(code.slice(last, match.index));
        last = match.index + match[0].length;
        const [, com, str, num, word, pun, rx, op] = match;
        if (com === undefined) {
            afterValue = str !== undefined || num !== undefined || rx !== undefined ||
                (word !== undefined && (!kw.has(word) || /^(this|super|true|false|null|undefined)$/.test(word))) ||
                pun === ")" || pun === "]";
        }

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
            else if (previous === "class") cls = "tok-typ";
            else if (builtin.has(word)) cls = "tok-bui";
            else if (after) cls = "tok-fn";
            else if (/^[A-Z][A-Za-z0-9_]*$/.test(word)) cls = "tok-typ";
            out += cls ? `<span class="${cls}">${esc(word)}</span>` : esc(word);
            previous = word;
            continue;
        } else if (pun !== undefined) {
            out += `<span class="tok-pun">${esc(pun)}</span>`;
        } else if (rx !== undefined) {
            out += `<span class="tok-str">${esc(rx)}</span>`;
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

const LANG_LABEL = { python: "Python", javascript: "JavaScript", typescript: "TypeScript", json: "JSON", bash: "Shell", text: "Output" };
const LANG_KEY = "tt-javascript-lang";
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
    apply("javascript");
});

let storedLang = "javascript";
try {
    storedLang = localStorage.getItem(LANG_KEY) || "javascript";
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

/* gridHTML sizes cells for matrices; these tables hold addresses and states,
   so they need the wider .is-text variant. */
const dataGridHTML = (rows, marks = {}) =>
    `<div class="gridviz is-text" style="grid-template-columns:repeat(${rows[0].length},auto)">${rows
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

/* An arrow whose head is stroked, not filled - the .e-* classes set fill:none. */
const arrowHTML = (x1, y1, x2, y2, state = "e-idle", label = "") => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const hx = x2 - 9 * Math.cos(a);
    const hy = y2 - 9 * Math.sin(a);
    const wing = 5;
    const p1x = hx - wing * Math.sin(a);
    const p1y = hy + wing * Math.cos(a);
    const p2x = hx + wing * Math.sin(a);
    const p2y = hy - wing * Math.cos(a);
    return (
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${state}"/>` +
        `<path d="M${p1x.toFixed(1)} ${p1y.toFixed(1)} L${x2} ${y2} L${p2x.toFixed(1)} ${p2y.toFixed(1)}" class="${state}"/>` +
        (label ? capHTML((x1 + x2) / 2, Math.min(y1, y2) - 8, label) : "")
    );
};

/* A sequence diagram: vertical lifelines with labelled arrows between them. */
const seqHTML = (W, H, lanes, msgs, marks = []) => {
    let s = "";
    lanes.forEach((ln) => {
        s += `<line x1="${ln.x}" y1="80" x2="${ln.x}" y2="${H - 10}" class="e-idle" stroke-dasharray="4 6"/>`;
        s += boxHTML(ln.x - 84, 14, 168, 40, ln.label, ln.state || "n-idle", ln.sub || "");
    });
    msgs.forEach((m) => {
        const x1 = lanes[m.from].x;
        const x2 = lanes[m.to].x;
        const dir = x2 > x1 ? 1 : -1;
        s += arrowHTML(x1 + 4 * dir, m.y, x2 - 6 * dir, m.y, m.state || "e-idle", m.text);
    });
    marks.forEach((k) => {
        s += capHTML(k.x, k.y, k.text, k.anchor || "middle");
    });
    return svgHTML(W, H, s);
};

/* ==========================================================================
   JavaScript widgets
   ========================================================================== */

/* A source listing with per-line state: marks is { lineIndex: "is-act" }. */
const codeHTML = (lines, marks = {}) =>
    `<div class="codeviz">${lines
        .map((src, i) => {
            const cls = marks[i] ? ` ${marks[i]}` : "";
            return `<div class="cline${cls}"><span class="cline-no">${i + 1}</span><span class="cline-src">${esc(src)}</span></div>`;
        })
        .join("")}</div>`;

/* Side-by-side panels. Each pane is { title, items, stack, empty }, where an
   item is a string or { text, cls }. */
const panesHTML = (panes) =>
    `<div class="panes">${panes
        .map((p) => {
            const items = (p.items || []).map((it) => (typeof it === "string" ? { text: it } : it));
            const body = items.length
                ? `<div class="pane-items">${items
                    .map((it) => `<div class="pane-item${it.cls ? ` ${it.cls}` : ""}">${esc(it.text)}</div>`)
                    .join("")}</div>`
                : `<div class="pane-empty">${esc(p.empty || "empty")}</div>`;
            return `<div class="pane${p.stack ? " is-stack" : ""}"><div class="pane-title">${esc(p.title)}</div>${body}</div>`;
        })
        .join("")}</div>`;

/* A horizontal time axis with events plotted on lanes. */
const timelineHTML = (W, lanes, ticks, now) => {
    const H = 44 + lanes.length * 54;
    const x0 = 92;
    const x1 = W - 24;
    const at = (t) => x0 + (x1 - x0) * t;
    let s = `<line x1="${x0}" y1="${H - 20}" x2="${x1}" y2="${H - 20}" class="e-idle"/>`;
    ticks.forEach((t) => {
        s += `<line x1="${at(t.at)}" y1="${H - 26}" x2="${at(t.at)}" y2="${H - 14}" class="e-idle"/>`;
        s += capHTML(at(t.at), H - 2, t.label);
    });
    lanes.forEach((lane, i) => {
        const y = 30 + i * 54;
        s += capHTML(x0 - 10, y + 20, lane.label, "end");
        s += `<line x1="${x0}" y1="${y + 15}" x2="${x1}" y2="${y + 15}" class="e-idle" stroke-dasharray="3 6"/>`;
        (lane.marks || []).forEach((m) => {
            const w = m.width ? (x1 - x0) * m.width : 0;
            if (w) s += `<rect x="${at(m.at)}" y="${y + 2}" width="${w}" height="26" rx="5" class="${m.state || "n-idle"}" stroke-width="2"/>`;
            else s += nodeHTML(at(m.at), y + 15, m.label || "", m.state || "n-idle", 12);
            if (w) s += `<text x="${at(m.at) + w / 2}" y="${y + 15}" class="n-label${m.state && m.state !== "n-idle" ? " n-label-dark" : ""}">${esc(m.label || "")}</text>`;
        });
    });
    if (now !== undefined) s += `<line x1="${at(now)}" y1="14" x2="${at(now)}" y2="${H - 14}" class="e-act"/>`;
    return svgHTML(W, H, s);
};

/* ---- 1. Hoisting and the temporal dead zone ---- */

VIZ["hoisting"] = {
    title: "Hoisting - what exists before the first line runs",
    legend: [["lg-act", "line executing"], ["lg-done", "already run"], ["lg-out", "throws"], ["lg-idle", "not yet"]],
    build() {
        const src = [
            "greet();            // works",
            "console.log(nick);  // undefined",
            "console.log(age);   // ReferenceError",
            "",
            "var nick = 'Ada';",
            "let age = 36;",
            "",
            "function greet() {",
            "  console.log('hi');",
            "}",
        ];
        const f = [];
        const env = (items, out) =>
            panesHTML([
                { title: "Variable environment", items },
                { title: "Console", items: out, empty: "no output yet" },
            ]);

        f.push({
            stage: codeHTML(src) + env([], []),
            note: "Before any line runs, the engine walks the whole scope and <em>creates</em> every binding it finds. This is the <b>creation phase</b> - nothing has executed yet.",
        });
        f.push({
            stage: codeHTML(src, { 7: "is-cmp", 8: "is-cmp", 9: "is-cmp" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }], []),
            note: "Function <em>declarations</em> are hoisted whole - body included. <code>greet</code> is callable before its own definition appears.",
        });
        f.push({
            stage: codeHTML(src, { 4: "is-cmp" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }, { text: "nick → undefined", cls: "is-cmp" }], []),
            note: "<code>var nick</code> is hoisted too, but only the <em>name</em>. It is initialised to <code>undefined</code> right away.",
        });
        f.push({
            stage: codeHTML(src, { 5: "is-out" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }, { text: "nick → undefined", cls: "is-cmp" }, { text: "age → <TDZ>", cls: "is-out" }], []),
            note: "<code>let age</code> is hoisted as well - but left <em>uninitialised</em>. That gap is the <b>temporal dead zone</b>: the name exists and reading it is an error.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-act" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }, { text: "nick → undefined", cls: "is-cmp" }, { text: "age → <TDZ>", cls: "is-out" }], []),
            note: "Execution starts. Line 1 calls <code>greet()</code> - already fully hoisted, so it just works.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-done", 8: "is-act" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }, { text: "nick → undefined", cls: "is-cmp" }, { text: "age → <TDZ>", cls: "is-out" }], [{ text: "hi", cls: "is-done" }]),
            note: "The call runs the body and logs <code>hi</code>. Hoisting a declaration is why the call site can precede the definition.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-done", 1: "is-act" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }, { text: "nick → undefined", cls: "is-act" }, { text: "age → <TDZ>", cls: "is-out" }], [{ text: "hi", cls: "is-done" }, { text: "undefined", cls: "is-cmp" }]),
            note: "Line 2 reads <code>nick</code>. The binding exists with the placeholder value, so you get <code>undefined</code> - no error, just a silent wrong answer.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-done", 1: "is-done", 2: "is-out" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }, { text: "nick → undefined", cls: "is-cmp" }, { text: "age → <TDZ>", cls: "is-out" }], [{ text: "hi", cls: "is-done" }, { text: "undefined", cls: "is-cmp" }, { text: "ReferenceError: Cannot access 'age'", cls: "is-out" }]),
            note: "Line 3 touches <code>age</code> while it is still in the TDZ. <code>let</code> turns the silent bug into a loud <b>ReferenceError</b>.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-done", 1: "is-done", 2: "is-done", 4: "is-act" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }, { text: "nick → 'Ada'", cls: "is-act" }, { text: "age → <TDZ>", cls: "is-out" }], [{ text: "hi", cls: "is-done" }, { text: "undefined", cls: "is-cmp" }, { text: "ReferenceError", cls: "is-out" }]),
            note: "Had the program survived, line 5 is where the <em>assignment</em> finally happens. Declarations hoist; assignments never do.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-done", 1: "is-done", 2: "is-done", 4: "is-done", 5: "is-act" }) + env([{ text: "greet → ƒ (complete)", cls: "is-done" }, { text: "nick → 'Ada'", cls: "is-done" }, { text: "age → 36", cls: "is-done" }], [{ text: "hi", cls: "is-done" }, { text: "undefined", cls: "is-cmp" }, { text: "ReferenceError", cls: "is-out" }]),
            note: "Line 6 leaves the TDZ and initialises <code>age</code>. <b>The rule:</b> declare with <code>const</code>/<code>let</code> above first use and hoisting never bites you.",
        });
        return f;
    },
};

/* ---- 2. Scope chain ---- */

VIZ["scope-chain"] = {
    title: "The scope chain - how a name is resolved",
    legend: [["lg-act", "scope being searched"], ["lg-done", "match found"], ["lg-out", "not here"], ["lg-idle", "not searched"]],
    build() {
        const src = [
            "const tax = 0.2;            // global",
            "",
            "function invoice(total) {   // outer",
            "  const fee = 5;",
            "",
            "  function line() {         // inner",
            "    const label = 'total';",
            "    return label + (total + fee) * (1 + tax);",
            "  }",
            "  return line();",
            "}",
        ];
        const scopes = (a, b, c) =>
            panesHTML([
                { title: "inner: line()", items: [{ text: "label = 'total'", cls: c }] },
                { title: "outer: invoice()", items: [{ text: "total = 100", cls: b }, { text: "fee = 5", cls: b }] },
                { title: "global", items: [{ text: "tax = 0.2", cls: a }, { text: "invoice = ƒ", cls: "" }] },
            ]);
        const f = [];
        f.push({
            stage: codeHTML(src, { 7: "is-act" }) + scopes("", "", ""),
            note: "Line 8 mentions four names: <code>label</code>, <code>total</code>, <code>fee</code>, <code>tax</code>. Each one is resolved <em>separately</em>, and always from the inside out.",
        });
        f.push({
            stage: codeHTML(src, { 6: "is-cmp", 7: "is-act" }) + scopes("", "", "is-done"),
            note: "<code>label</code>: found in the innermost scope on the first hop. The search stops immediately - nothing outer is consulted.",
        });
        f.push({
            stage: codeHTML(src, { 7: "is-act" }) + scopes("", "", "is-out"),
            note: "<code>total</code>: not in <code>line()</code>. Miss. The engine follows the link to the enclosing scope.",
        });
        f.push({
            stage: codeHTML(src, { 2: "is-cmp", 7: "is-act" }) + scopes("", "is-done", "is-out"),
            note: "<code>total</code> is a parameter of <code>invoice</code> - found one level out. Parameters live in the function scope like any other binding.",
        });
        f.push({
            stage: codeHTML(src, { 3: "is-cmp", 7: "is-act" }) + scopes("", "is-done", "is-out"),
            note: "<code>fee</code>: same hop, same hit. This chain is fixed by <em>where the code is written</em>, not who called it - that is <b>lexical scoping</b>.",
        });
        f.push({
            stage: codeHTML(src, { 7: "is-act" }) + scopes("", "is-out", "is-out"),
            note: "<code>tax</code>: miss in <code>line()</code>, miss in <code>invoice()</code>. One more hop remains.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-cmp", 7: "is-act" }) + scopes("is-done", "is-out", "is-out"),
            note: "Found in global scope. Had it missed here too, the result is <code>ReferenceError: tax is not defined</code> - the chain has no further link.",
        });
        f.push({
            stage: codeHTML(src, { 7: "is-done", 9: "is-act" }) + scopes("is-done", "is-done", "is-done"),
            note: "<b>The takeaway:</b> lookups only ever go <em>outward</em>. An outer scope can never see into an inner one - which is exactly what makes closures safe.",
        });
        return f;
    },
};

/* ---- 3. Closures ---- */

VIZ["closure"] = {
    title: "A closure - the scope that outlived its call",
    legend: [["lg-act", "executing"], ["lg-done", "kept alive"], ["lg-out", "popped"], ["lg-idle", "waiting"]],
    build() {
        const src = [
            "function makeCounter() {",
            "  let n = 0;",
            "  return () => ++n;",
            "}",
            "",
            "const next = makeCounter();",
            "next();  // 1",
            "next();  // 2",
        ];
        const view = (stack, heap, out) =>
            panesHTML([
                { title: "Call stack", stack: true, items: stack, empty: "empty" },
                { title: "Heap", items: heap, empty: "nothing retained" },
                { title: "Result", items: out, empty: "-" },
            ]);
        const f = [];
        f.push({
            stage: codeHTML(src, { 5: "is-act" }) + view([], [], []),
            note: "Calling <code>makeCounter()</code>. A fresh execution context is about to be pushed.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-act", 5: "is-act" }) + view([{ text: "makeCounter()", cls: "is-act" }], [], []),
            note: "The frame is on the stack. Its local environment will hold <code>n</code>.",
        });
        f.push({
            stage: codeHTML(src, { 1: "is-act" }) + view([{ text: "makeCounter()  { n: 0 }", cls: "is-act" }], [{ text: "env#1 { n: 0 }", cls: "is-cmp" }], []),
            note: "<code>let n = 0</code> creates the binding. The environment itself lives on the <em>heap</em> - the stack frame only points at it.",
        });
        f.push({
            stage: codeHTML(src, { 2: "is-act" }) + view([{ text: "makeCounter()", cls: "is-act" }], [{ text: "env#1 { n: 0 }", cls: "is-cmp" }, { text: "ƒ arrow → env#1", cls: "is-act" }], []),
            note: "The arrow function is created and <b>captures a reference to env#1</b>, not a copy of <code>n</code>. That link is the closure.",
        });
        f.push({
            stage: codeHTML(src, { 5: "is-done" }) + view([], [{ text: "env#1 { n: 0 }", cls: "is-done" }, { text: "next → env#1", cls: "is-done" }], []),
            note: "<code>makeCounter</code> returns and its frame is <b>popped</b> - yet <code>env#1</code> survives, because the returned function still references it. Nothing else can reach <code>n</code>.",
        });
        f.push({
            stage: codeHTML(src, { 6: "is-act", 2: "is-act" }) + view([{ text: "next()", cls: "is-act" }], [{ text: "env#1 { n: 0 → 1 }", cls: "is-act" }, { text: "next → env#1", cls: "is-done" }], [{ text: "1", cls: "is-done" }]),
            note: "First call: <code>++n</code> resolves <code>n</code> through the captured environment, mutates it to <code>1</code>, returns it.",
        });
        f.push({
            stage: codeHTML(src, { 7: "is-act", 2: "is-act" }) + view([{ text: "next()", cls: "is-act" }], [{ text: "env#1 { n: 1 → 2 }", cls: "is-act" }, { text: "next → env#1", cls: "is-done" }], [{ text: "1", cls: "is-cmp" }, { text: "2", cls: "is-done" }]),
            note: "Second call hits the <em>same</em> environment - hence <code>2</code>. State persists between calls without a single global variable.",
        });
        f.push({
            stage: codeHTML(src, { 5: "is-cmp" }) + view([], [{ text: "env#1 { n: 2 }", cls: "is-done" }, { text: "env#2 { n: 0 }", cls: "is-cmp" }], [{ text: "independent", cls: "is-cmp" }]),
            note: "Call <code>makeCounter()</code> again and you get <code>env#2</code> - a brand new <code>n</code>. <b>One closure per call</b>, which is what makes this a factory rather than a singleton.",
        });
        return f;
    },
};
/* ---- 4. this binding ---- */

VIZ["this-binding"] = {
    title: "What is `this`?",
    legend: [["lg-act", "call site"], ["lg-done", "this resolves here"], ["lg-out", "surprise"], ["lg-idle", "inert"]],
    options: [
        { value: "method", label: "Method call - the object before the dot" },
        { value: "lost", label: "A detached method - how `this` gets lost" },
        { value: "explicit", label: "call / apply / bind - forcing `this`" },
        { value: "new", label: "`new` - `this` is the fresh object" },
        { value: "arrow", label: "Arrow functions - `this` from the enclosing scope" },
    ],
    build(option) {
        const mode = option || "method";
        const f = [];
        /* one frame: a listing, then optional panes given as [title, text, cls] */
        const step = (src, marks, cols, note) =>
            f.push({
                stage: `<div class="vstack">${codeHTML(src, marks)}${cols.length ? panesHTML(cols.map(([title, text, cls]) => ({ title, items: text ? [{ text, cls }] : [], empty: "nothing" }))) : ""}</div>`,
                note,
            });

        if (mode === "method") {
            const src = [
                "const user = {",
                "  name: 'Ada',",
                "  hello() { return `hi ${this.name}`; },",
                "};",
                "const admin = { name: 'Lin', hello: user.hello };",
                "const team = { name: 'Ops', lead: user };",
                "",
                "user.hello();",
                "admin.hello();",
                "team.lead.hello();",
            ];
            step(src, { 2: "is-act" }, [], "One method, three calls. The question each time is the same: what is <code>this</code> inside <code>hello</code>?");
            step(src, { 2: "is-act" }, [["Call site", "", ""], ["this", "not decided yet", ""]], "Writing the method decides nothing. <code>this</code> for a regular function is set <b>each time it is called</b>.");
            step(src, { 7: "is-act" }, [["Call site", "user.hello()", "is-act"], ["Before the dot", "", ""], ["this", "", ""]], "The first call. Look at the call site only: is there a dot in front of the function name?");
            step(src, { 7: "is-act" }, [["Call site", "user.hello()", "is-act"], ["Before the dot", "user", "is-done"], ["this", "user", "is-done"]], "Yes. The object left of the dot is <code>user</code>, so <code>this</code> is <code>user</code>.");
            step(src, { 2: "is-act", 7: "is-cmp" }, [["this", "user", "is-done"], ["this.name", "'Ada'", "is-done"], ["Returns", "'hi Ada'", "is-done"]], "The body reads <code>this.name</code> from <code>user</code> and returns <code>'hi Ada'</code>.");
            step(src, { 4: "is-cmp", 8: "is-act" }, [["Call site", "admin.hello()", "is-act"], ["Before the dot", "admin", "is-done"], ["Returns", "'hi Lin'", "is-done"]], "<code>admin.hello</code> is the <b>same function</b>. It is called through <code>admin</code>, so now <code>this.name</code> is <code>'Lin'</code>.");
            step(src, { 5: "is-cmp", 9: "is-act" }, [["Call site", "team.lead.hello()", "is-act"], ["Just before the last dot", "team.lead", "is-done"], ["this", "user", "is-done"]], "In a longer chain only the object right before the method counts: <code>team.lead</code>, which is <code>user</code>. <code>team</code> is ignored.");
            step(src, { 9: "is-act" }, [["this.name", "'Ada'", "is-done"], ["Not used", "team.name = 'Ops'", "is-out"]], "So the third call returns <code>'hi Ada'</code>, not <code>'hi Ops'</code>.");
            step(src, { 7: "is-done", 8: "is-done", 9: "is-done" }, [["user.hello()", "'hi Ada'", "is-done"], ["admin.hello()", "'hi Lin'", "is-done"], ["team.lead.hello()", "'hi Ada'", "is-done"]], "<b>Conclusion.</b> In a method call, <code>this</code> is the object right before the dot. It depends on how you call the function, not where you wrote it.");
        }

        if (mode === "lost") {
            const src = [
                "'use strict';",
                "const user = { name: 'Ada', hello() { return this.name; } };",
                "",
                "const fn = user.hello;",
                "fn();",
                "setTimeout(user.hello, 0);",
                "",
                "const bound = user.hello.bind(user);",
                "setTimeout(() => user.hello(), 0);",
            ];
            step(src, { 1: "is-act" }, [["user", "{ name, hello }", "is-done"]], "<code>user.hello()</code> would work. Now watch what happens when the method travels without its object.");
            step(src, { 3: "is-act" }, [["user.hello", "a function", "is-done"], ["fn", "the same function", "is-act"]], "<code>const fn = user.hello</code> copies a reference to the <em>function</em> only. A function does not remember which object it came from.");
            step(src, { 4: "is-act" }, [["Call site", "fn()", "is-out"], ["Before the dot", "", ""], ["this", "undefined", "is-out"]], "<code>fn()</code> is a bare call. There is no dot, so in strict mode <code>this</code> is <code>undefined</code>.");
            step(src, { 1: "is-out", 4: "is-out" }, [["this.name", "undefined.name", "is-out"], ["Result", "TypeError", "is-out"]], "Reading <code>this.name</code> throws a <b>TypeError</b>. In sloppy mode <code>this</code> would be the global object, which hides the bug.");
            step(src, { 5: "is-act" }, [["You pass", "the function only", "is-act"], ["Timer holds", "hello, not user", "is-out"]], "Passing <code>user.hello</code> as a callback is the same move: the timer receives the bare function.");
            step(src, { 5: "is-out" }, [["Who calls", "the timer", "is-out"], ["this", "not user", "is-out"]], "The timer chooses <code>this</code>: the global object in a browser, a timer object in Node. Either way it is not <code>user</code>, so the name is wrong.");
            step(src, { 7: "is-act" }, [["bind(user)", "a new function", "is-cmp"], ["this", "locked to user", "is-done"], ["bound()", "'Ada'", "is-done"]], "Fix 1: <code>bind</code> returns a new function whose <code>this</code> is always <code>user</code>, wherever you pass it.");
            step(src, { 8: "is-act" }, [["Who calls", "the timer calls the arrow", "is-cmp"], ["Inside the arrow", "user.hello()", "is-done"], ["this", "user", "is-done"]], "Fix 2: wrap the call in an arrow. The timer calls the arrow, and the arrow calls <code>user.hello()</code> with the dot still there.");
            step(src, { 7: "is-done", 8: "is-done" }, [["fn()", "lost", "is-out"], ["bind", "kept", "is-done"], ["arrow wrapper", "kept", "is-done"]], "<b>Conclusion.</b> Passing a method around drops its object. Keep it with <code>bind</code> or with an arrow that makes the call.");
        }

        if (mode === "explicit") {
            const src = [
                "function greet(greeting) {",
                "  return `${greeting}, ${this.name}`;",
                "}",
                "const ada = { name: 'Ada' };",
                "",
                "greet.call(ada, 'hi');",
                "greet.apply(ada, ['hey']);",
                "const bound = greet.bind(ada);",
                "bound('yo');",
                "bound.call({ name: 'Bob' }, 'yo');",
            ];
            step(src, { 0: "is-act", 3: "is-cmp" }, [["greet", "a plain function", "is-act"], ["ada", "{ name: 'Ada' }", "is-cmp"]], "<code>greet</code> belongs to no object. We choose its <code>this</code> ourselves, using <code>ada</code>.");
            step(src, { 5: "is-act" }, [["Method", "call(thisArg, a, b)", "is-act"], ["this", "ada", "is-done"], ["greeting", "'hi'", "is-cmp"]], "<code>call</code> runs <code>greet</code> now. The first argument becomes <code>this</code>, the rest are normal arguments.");
            step(src, { 1: "is-act", 5: "is-done" }, [["this.name", "'Ada'", "is-done"], ["Returns", "'hi, Ada'", "is-done"]], "The body reads <code>ada.name</code> and returns <code>'hi, Ada'</code>.");
            step(src, { 6: "is-act" }, [["Method", "apply(thisArg, array)", "is-act"], ["this", "ada", "is-done"], ["Returns", "'hey, Ada'", "is-done"]], "<code>apply</code> does the same, but takes the arguments as one array.");
            step(src, { 7: "is-act" }, [["Method", "bind(thisArg)", "is-act"], ["greet runs?", "no, not yet", ""], ["bound", "a new function", "is-cmp"]], "<code>bind</code> does <b>not</b> call anything. It returns a new function that remembers <code>this = ada</code>.");
            step(src, { 8: "is-act" }, [["Call site", "bound('yo')", "is-act"], ["this", "ada", "is-done"], ["Returns", "'yo, Ada'", "is-done"]], "A bare call of <code>bound</code> still uses <code>ada</code>. The stored value beats the default rule.");
            step(src, { 9: "is-act" }, [["Asked for", "this = Bob", "is-out"], ["Already bound", "this = ada", "is-done"]], "Now we try to override it with <code>call</code> and a different object.");
            step(src, { 9: "is-out" }, [["Returns", "'yo, Ada'", "is-done"], ["Bob", "ignored", "is-out"]], "The result is still <code>'yo, Ada'</code>. A bound <code>this</code> cannot be changed by <code>call</code>, <code>apply</code> or a second <code>bind</code>. Only <code>new</code> ignores it.");
            step(src, { 5: "is-done", 6: "is-done", 7: "is-done" }, [["call", "run now, listed args", "is-done"], ["apply", "run now, array", "is-done"], ["bind", "run later", "is-done"]], "<b>Conclusion.</b> <code>call</code> and <code>apply</code> set <code>this</code> and run at once. <code>bind</code> sets it for good and gives you a function to run later.");
        }

        if (mode === "new") {
            const src = [
                "function User(name) {",
                "  this.name = name;",
                "}",
                "User.prototype.hello = function () {",
                "  return `hi ${this.name}`;",
                "};",
                "",
                "const u = new User('Ada');",
                "u.hello();",
            ];
            step(src, { 7: "is-act" }, [], "<code>new User('Ada')</code> does four things that you never write. Watch each one.");
            step(src, { 7: "is-act" }, [["1. New object", "{}", "is-act"], ["Prototype", "", ""], ["u", "", ""]], "Step 1: a fresh, empty object is created.");
            step(src, { 3: "is-cmp", 7: "is-act" }, [["The object", "{}", "is-cmp"], ["2. Prototype", "User.prototype", "is-act"], ["u", "", ""]], "Step 2: its prototype is linked to <code>User.prototype</code>, where <code>hello</code> lives.");
            step(src, { 0: "is-act" }, [["3. this", "{}", "is-act"], ["name", "'Ada'", "is-cmp"], ["u", "", ""]], "Step 3: the function body runs with <code>this</code> set to the new object.");
            step(src, { 1: "is-act" }, [["this", "{ name: 'Ada' }", "is-done"], ["u", "", ""]], "<code>this.name = name</code> writes onto the new object, not onto anything global.");
            step(src, { 7: "is-done" }, [["4. Return", "this", "is-act"], ["u", "User { name: 'Ada' }", "is-done"]], "Step 4: with no <code>return</code> in the body, the new object is returned and stored in <code>u</code>.");
            step(src, { 4: "is-act", 8: "is-act" }, [["Own property", "name", "is-done"], ["Found on prototype", "hello", "is-cmp"], ["Returns", "'hi Ada'", "is-done"]], "<code>u.hello()</code> is found through the prototype link. It is a method call, so <code>this</code> is <code>u</code>.");
            step(["User('Bob');        // forgot new", "", "function User(name) {", "  this.name = name;", "}"], { 0: "is-out", 3: "is-out" }, [["this (strict)", "undefined", "is-out"], ["Result", "TypeError", "is-out"]], "Without <code>new</code> none of the four steps happen. It is a bare call, so in strict mode <code>this.name = name</code> throws. A <code>class</code> always refuses a call without <code>new</code>.");
            step(src, { 7: "is-done", 8: "is-done" }, [["create", "{}", "is-done"], ["link", "prototype", "is-done"], ["run", "this = object", "is-done"], ["return", "the object", "is-done"]], "<b>Conclusion.</b> <code>new</code> makes <code>this</code> a brand new object and returns it. Only an explicit <code>return</code> of another object replaces it.");
        }

        if (mode === "arrow") {
            const src = [
                "const timer = {",
                "  label: 'tick',",
                "  startBad() {",
                "    setTimeout(function () {",
                "      console.log(this.label);",
                "    }, 0);",
                "  },",
                "  startGood() {",
                "    setTimeout(() => {",
                "      console.log(this.label);",
                "    }, 0);",
                "  },",
                "};",
                "timer.startBad();",
                "timer.startGood();",
            ];
            step(src, { 3: "is-act", 8: "is-cmp" }, [], "Two methods do the same job. One callback is a <code>function</code>, the other is an arrow.");
            step(src, { 2: "is-act", 13: "is-act" }, [["Call site", "timer.startBad()", "is-act"], ["this in startBad", "timer", "is-done"]], "<code>startBad</code> is a method call, so inside <code>startBad</code> itself <code>this</code> is <code>timer</code>.");
            step(src, { 3: "is-act" }, [["Callback", "function () {}", "is-out"], ["Own this?", "yes, set by its caller", "is-out"]], "The <code>function</code> callback gets its <b>own</b> <code>this</code>. It does not look at the one outside.");
            step(src, { 4: "is-out" }, [["Who calls", "the timer", "is-out"], ["this.label", "undefined", "is-out"]], "Later the timer calls it, not <code>timer.something()</code>. So it prints <code>undefined</code>.");
            step(src, { 7: "is-act", 14: "is-act" }, [["Call site", "timer.startGood()", "is-act"], ["this in startGood", "timer", "is-done"]], "Now <code>startGood</code>. Again a method call, so <code>this</code> is <code>timer</code>.");
            step(src, { 8: "is-cmp" }, [["Callback", "() => {}", "is-done"], ["Own this?", "none", "is-done"], ["Looks in", "startGood", "is-cmp"]], "An arrow has <b>no <code>this</code> of its own</b>. The name is looked up in the surrounding scope, like a normal variable.");
            step(src, { 9: "is-done" }, [["Who calls", "the timer", "is-cmp"], ["this", "still timer", "is-done"], ["Prints", "'tick'", "is-done"]], "The timer calls it too, but that changes nothing. It prints <code>'tick'</code>.");
            step(["const obj = {", "  label: 'x',", "  bad: () => this.label,", "};", "obj.bad();"], { 2: "is-out", 4: "is-out" }, [["Surrounding scope", "the module, not obj", "is-out"], ["The dot", "ignored", "is-out"]], "The opposite mistake: an arrow used <em>as</em> a method. It takes <code>this</code> from outside the object, so <code>obj.bad()</code> cannot reach <code>'x'</code>.");
            step(src, { 3: "is-out", 8: "is-done" }, [["function", "this from the caller", "is-out"], ["arrow", "this from outside", "is-done"]], "<b>Conclusion.</b> Use arrows for callbacks inside methods. Use the <code>method() {}</code> form for the methods themselves.");
        }
        return f;
    },
};

/* ---- 5. Prototype chain ---- */

VIZ["prototype-chain"] = {
    title: "Property lookup walks the prototype chain",
    legend: [["lg-act", "searching here"], ["lg-done", "found"], ["lg-out", "miss"], ["lg-idle", "not reached"]],
    build() {
        const W = 660;
        const H = 290;
        const rows = [
            { y: 20, w: 220, label: "rex", sub: "own: { name: 'Rex' }" },
            { y: 85, w: 220, label: "Dog.prototype", sub: "bark()" },
            { y: 150, w: 220, label: "Animal.prototype", sub: "speak(), eat()" },
            { y: 215, w: 220, label: "Object.prototype", sub: "toString(), hasOwnProperty()" },
        ];
        const draw = (states, probe, hit) => {
            let s = "";
            rows.forEach((r, i) => {
                s += boxHTML(220, r.y, r.w, 44, r.label, states[i] || "n-idle", r.sub);
                if (i < rows.length - 1) s += arrowHTML(330, r.y + 44, 330, rows[i + 1].y - 2, states[i + 1] && states[i + 1] !== "n-idle" ? "e-act" : "e-idle", "");
            });
            s += capHTML(330, 285, "[[Prototype]] → null");
            if (probe) s += capHTML(110, 40, probe, "middle");
            if (hit) s += capHTML(560, 40, hit, "middle");
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({ stage: draw([]), note: "Every object holds a hidden link, <code>[[Prototype]]</code>, to another object. That column of links is the whole inheritance system - there are no classes underneath." });
        f.push({ stage: draw(["n-act"], "rex.name"), note: "Reading <code>rex.name</code>. The engine checks the object's <em>own</em> properties first." });
        f.push({ stage: draw(["n-done"], "rex.name", "'Rex' ✓"), note: "Hit on the first look. Own properties always shadow anything further down the chain." });
        f.push({ stage: draw(["n-out"], "rex.bark()"), note: "<code>bark</code> is not an own property of <code>rex</code>. Miss - follow the link." });
        f.push({ stage: draw(["n-out", "n-done"], "rex.bark()", "found on Dog ✓"), note: "Found on <code>Dog.prototype</code>. Methods live here, shared by <em>every</em> dog - which is why prototypes save memory." });
        f.push({ stage: draw(["n-out", "n-out"], "rex.speak()"), note: "<code>speak</code> misses on both the instance and <code>Dog.prototype</code>. Keep walking." });
        f.push({ stage: draw(["n-out", "n-out", "n-done"], "rex.speak()", "found on Animal ✓"), note: "Found two hops up. <code>class Dog extends Animal</code> is exactly this: it links <code>Dog.prototype</code> to <code>Animal.prototype</code>." });
        f.push({ stage: draw(["n-out", "n-out", "n-out", "n-done"], "rex.toString()", "found on Object ✓"), note: "Even <code>toString</code> comes from the chain. It ends at <code>Object.prototype</code>, whose own prototype is <code>null</code>." });
        f.push({ stage: draw(["n-out", "n-out", "n-out", "n-out"], "rex.fly", "undefined"), note: "A total miss returns <code>undefined</code> - not an error. Calling it does throw: <code>rex.fly is not a function</code>." });
        f.push({ stage: draw(["n-act", "n-idle", "n-idle", "n-idle"], "rex.bark = ƒ", "shadows Dog ⚠"), note: "<b>Writes never walk the chain.</b> Assigning always creates an <em>own</em> property, shadowing the inherited one for this object only." });
        return f;
    },
};

/* ---- 6. Call stack ---- */

VIZ["call-stack"] = {
    title: "The call stack - one thread, one pile of frames",
    legend: [["lg-act", "top frame"], ["lg-cmp", "waiting below"], ["lg-out", "unwinding"], ["lg-done", "returned"]],
    build() {
        const src = [
            "function total(items) {",
            "  return items.reduce((s, i) => s + price(i), 0);",
            "}",
            "function price(item) {",
            "  return taxed(item.net);",
            "}",
            "function taxed(net) {",
            "  return net * 1.2;",
            "}",
            "total(cart);",
        ];
        const view = (frames, out) =>
            panesHTML([
                { title: "Call stack", stack: true, items: frames, empty: "empty - the thread is idle" },
                { title: "Console", items: out, empty: "-" },
            ]);
        const f = [];
        f.push({ stage: codeHTML(src, { 9: "is-act" }) + view([], []), note: "The stack is empty. JavaScript has exactly <b>one</b> of these - one thread, one thing at a time." });
        f.push({ stage: codeHTML(src, { 0: "is-act", 9: "is-act" }) + view([{ text: "total(cart)", cls: "is-act" }], []), note: "Calling a function <em>pushes</em> a frame holding its arguments, locals and the return address." });
        f.push({ stage: codeHTML(src, { 1: "is-act" }) + view([{ text: "reduce callback", cls: "is-act" }, { text: "Array.reduce", cls: "is-cmp" }, { text: "total(cart)", cls: "is-cmp" }], []), note: "<code>reduce</code> and its callback are ordinary calls - they push frames too. Frames below are <em>frozen</em> until the top one returns." });
        f.push({ stage: codeHTML(src, { 3: "is-act" }) + view([{ text: "price(item)", cls: "is-act" }, { text: "reduce callback", cls: "is-cmp" }, { text: "Array.reduce", cls: "is-cmp" }, { text: "total(cart)", cls: "is-cmp" }], []), note: "Four deep. This pile, printed top to bottom, is precisely what a stack trace shows you." });
        f.push({ stage: codeHTML(src, { 6: "is-act" }) + view([{ text: "taxed(net)", cls: "is-act" }, { text: "price(item)", cls: "is-cmp" }, { text: "reduce callback", cls: "is-cmp" }, { text: "Array.reduce", cls: "is-cmp" }, { text: "total(cart)", cls: "is-cmp" }], []), note: "Five deep and about to return a number - the deepest point of this call." });
        f.push({ stage: codeHTML(src, { 7: "is-done", 4: "is-act" }) + view([{ text: "price(item)", cls: "is-act" }, { text: "reduce callback", cls: "is-cmp" }, { text: "Array.reduce", cls: "is-cmp" }, { text: "total(cart)", cls: "is-cmp" }], []), note: "<code>taxed</code> returns; its frame is <em>popped</em> and its locals become garbage. Control resumes exactly where it left off." });
        f.push({ stage: codeHTML(src, { 9: "is-done" }) + view([], [{ text: "84.00", cls: "is-done" }]), note: "Each return pops one frame until the stack is empty again and the value reaches the caller." });
        f.push({ stage: codeHTML(["function boom(n) { return boom(n + 1); }", "boom(1);"], { 0: "is-out" }) + panesHTML([{ title: "Call stack", stack: true, items: [{ text: "boom(11073)", cls: "is-out" }, { text: "boom(11072)", cls: "is-cmp" }, { text: "… ~11k frames", cls: "is-cmp" }], empty: "" }, { title: "Console", items: [{ text: "RangeError: Maximum call stack size exceeded", cls: "is-out" }] }]), note: "The stack is a <em>fixed-size</em> region. Recursion with no base case fills it and you get <b>RangeError</b> - the runtime refusing to overflow." });
        f.push({ stage: codeHTML(["setTimeout(() => step(n + 1), 0);"], { 0: "is-cmp" }) + panesHTML([{ title: "Call stack", stack: true, items: [{ text: "step(n)", cls: "is-act" }], empty: "" }, { title: "After the callback is queued", items: [{ text: "stack unwinds to empty", cls: "is-done" }] }]), note: "<b>The escape hatch:</b> deferring the next step through the event loop lets the stack drain between iterations, so depth never accumulates." });
        return f;
    },
};
/* ---- 7. The event loop ---- */

VIZ["event-loop"] = {
    title: "The event loop - why the order surprises you",
    legend: [["lg-act", "running now"], ["lg-cmp", "queued microtask"], ["lg-out", "queued macrotask"], ["lg-done", "printed"]],
    build() {
        const src = [
            "console.log('1 sync');",
            "",
            "setTimeout(() => console.log('4 timeout'), 0);",
            "",
            "Promise.resolve().then(() => console.log('3 micro'));",
            "",
            "console.log('2 sync');",
        ];
        const view = (stack, micro, macro, out) =>
            panesHTML([
                { title: "Call stack", stack: true, items: stack, empty: "empty" },
                { title: "Microtasks", items: micro, empty: "none" },
                { title: "Macrotasks", items: macro, empty: "none" },
                { title: "Console", items: out, empty: "-" },
            ]);
        const f = [];
        f.push({
            stage: codeHTML(src) + view([{ text: "run script", cls: "is-act" }], [], [], []),
            note: "The whole script is itself the first task. It runs top to bottom on the single call stack.",
        });
        f.push({
            stage: codeHTML(src, { 0: "is-act" }) + view([{ text: "console.log", cls: "is-act" }, { text: "run script", cls: "is-cmp" }], [], [], [{ text: "1 sync", cls: "is-done" }]),
            note: "Line 1 is synchronous: it runs and prints immediately.",
        });
        f.push({
            stage: codeHTML(src, { 2: "is-act" }) + view([{ text: "setTimeout", cls: "is-act" }, { text: "run script", cls: "is-cmp" }], [], [{ text: "() => log('4 timeout')", cls: "is-out" }], [{ text: "1 sync", cls: "is-done" }]),
            note: "<code>setTimeout</code> does <b>not</b> pause anything. It hands the callback to the host timer and returns instantly. <code>0</code> means <em>'as soon as allowed'</em>, not 'now'.",
        });
        f.push({
            stage: codeHTML(src, { 4: "is-act" }) + view([{ text: "Promise.then", cls: "is-act" }, { text: "run script", cls: "is-cmp" }], [{ text: "() => log('3 micro')", cls: "is-cmp" }], [{ text: "() => log('4 timeout')", cls: "is-out" }], [{ text: "1 sync", cls: "is-done" }]),
            note: "The promise is <em>already</em> resolved, so its callback goes straight onto the <b>microtask</b> queue - a separate, higher-priority queue.",
        });
        f.push({
            stage: codeHTML(src, { 6: "is-act" }) + view([{ text: "console.log", cls: "is-act" }, { text: "run script", cls: "is-cmp" }], [{ text: "() => log('3 micro')", cls: "is-cmp" }], [{ text: "() => log('4 timeout')", cls: "is-out" }], [{ text: "1 sync", cls: "is-done" }, { text: "2 sync", cls: "is-done" }]),
            note: "Line 7 prints second. <b>All synchronous code finishes before any queued callback runs</b> - that alone explains most ordering puzzles.",
        });
        f.push({
            stage: codeHTML(src, { 6: "is-done" }) + view([], [{ text: "() => log('3 micro')", cls: "is-cmp" }], [{ text: "() => log('4 timeout')", cls: "is-out" }], [{ text: "1 sync", cls: "is-done" }, { text: "2 sync", cls: "is-done" }]),
            note: "The script task ends and the stack empties. <em>Only now</em> does the event loop get a turn.",
        });
        f.push({
            stage: codeHTML(src, { 4: "is-cmp" }) + view([{ text: "() => log('3 micro')", cls: "is-act" }], [], [{ text: "() => log('4 timeout')", cls: "is-out" }], [{ text: "1 sync", cls: "is-done" }, { text: "2 sync", cls: "is-done" }, { text: "3 micro", cls: "is-done" }]),
            note: "Microtasks first. The loop drains the <em>entire</em> microtask queue before it will even look at a timer.",
        });
        f.push({
            stage: codeHTML(src, { 2: "is-cmp" }) + view([{ text: "() => log('4 timeout')", cls: "is-act" }], [], [], [{ text: "1 sync", cls: "is-done" }, { text: "2 sync", cls: "is-done" }, { text: "3 micro", cls: "is-done" }, { text: "4 timeout", cls: "is-done" }]),
            note: "Microtasks are empty, so one macrotask is taken. The <code>0 ms</code> timer runs <b>last</b> despite being registered first.",
        });
        f.push({
            stage: codeHTML(["queueMicrotask(function loop() {", "  queueMicrotask(loop);   // never yields", "});"], { 1: "is-out" }) + view([{ text: "loop", cls: "is-act" }], [{ text: "loop", cls: "is-out" }, { text: "loop", cls: "is-out" }, { text: "…forever", cls: "is-out" }], [{ text: "timer starves", cls: "is-out" }], [{ text: "page frozen", cls: "is-out" }]),
            note: "<b>The danger of that priority:</b> a microtask that queues another microtask never lets the loop reach rendering or timers. The tab locks up.",
        });
        f.push({
            stage: panesHTML([{ title: "One turn of the loop", items: [{ text: "1. run one macrotask", cls: "is-out" }, { text: "2. drain ALL microtasks", cls: "is-cmp" }, { text: "3. render (browser, ~60fps)", cls: "is-done" }, { text: "4. repeat", cls: "" }] }, { title: "Macrotask sources", items: ["setTimeout / setInterval", "I/O, DOM events", "MessageChannel"] }, { title: "Microtask sources", items: ["promise .then/.catch", "await resumption", "queueMicrotask()"] }]),
            note: "<b>Memorise this loop.</b> Every ordering question - promises vs timers, why a render is skipped, why an <code>await</code> resumes early - falls out of these four steps.",
        });
        return f;
    },
};

/* ---- 8. Promise states ---- */

VIZ["promise-states"] = {
    title: "A promise is a state machine with one transition",
    legend: [["lg-act", "current state"], ["lg-done", "fulfilled"], ["lg-out", "rejected"], ["lg-idle", "unreachable"]],
    build() {
        const W = 660;
        const H = 250;
        const draw = (p, ff, rr, caption) => {
            let s = "";
            s += boxHTML(40, 90, 150, 50, "pending", p, "no value yet");
            s += boxHTML(300, 30, 170, 50, "fulfilled", ff, "value = 42");
            s += boxHTML(300, 150, 170, 50, "rejected", rr, "reason = Error");
            s += arrowHTML(192, 105, 298, 62, ff !== "n-idle" ? "e-act" : "e-idle", "resolve(42)");
            s += arrowHTML(192, 126, 298, 168, rr !== "n-idle" ? "e-act" : "e-idle", "");
            s += capHTML(245, 200, "reject(err)");
            s += capHTML(555, 58, ".then runs");
            s += capHTML(555, 178, ".catch runs");
            if (caption) s += capHTML(330, 232, caption);
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({ stage: draw("n-act", "n-idle", "n-idle"), note: "A promise starts <b>pending</b>: the work is in flight and there is no value yet. Creating one starts the work <em>immediately</em> - promises are not lazy." });
        f.push({ stage: draw("n-act", "n-idle", "n-idle", "consumers attach and wait"), note: "You attach <code>.then</code>/<code>.catch</code> now, while it is still pending. They are just callbacks parked for later." });
        f.push({ stage: draw("n-out", "n-done", "n-idle", "settled - locked forever"), note: "<code>resolve(42)</code> moves it to <b>fulfilled</b>. This transition happens <em>at most once</em>: a settled promise can never change again." });
        f.push({ stage: draw("n-out", "n-done", "n-idle", "callbacks queued as microtasks"), note: "The registered <code>.then</code> callback is queued as a <b>microtask</b> - never called synchronously, even if the promise was already settled." });
        f.push({ stage: draw("n-out", "n-idle", "n-done", "the other branch"), note: "Had the work failed, <code>reject(err)</code> takes the lower path and <code>.catch</code> runs instead. Same machine, other exit." });
        f.push({
            stage: codeHTML(["fetchUser()", "  .then(u => u.id)      // returns a NEW promise", "  .then(id => load(id)) // a returned promise is awaited", "  .catch(err => null)   // handles ANY failure above", "  .finally(hideSpinner);"], { 1: "is-act" }) + draw("n-out", "n-done", "n-idle"),
            note: "Every <code>.then</code> returns a <b>new</b> promise, which is what makes chaining flat instead of nested. Returning a promise inside a <code>then</code> waits for it.",
        });
        f.push({
            stage: codeHTML(["fetchUser()", "  .then(u => u.id)", "  .then(id => load(id))", "  .catch(err => null)", "  .finally(hideSpinner);"], { 2: "is-out", 3: "is-cmp" }) + draw("n-out", "n-idle", "n-done"),
            note: "A rejection <em>skips</em> every <code>.then</code> until it finds a <code>.catch</code> - the same short-circuit as a <code>throw</code> travelling up a call stack.",
        });
        f.push({
            stage: codeHTML(["const p = fetchUser();   // starts NOW", "// ... 5 seconds pass ...", "p.then(render);          // still fine - value is replayed"], { 2: "is-cmp" }) + draw("n-out", "n-done", "n-idle", "attach late, still get the value"),
            note: "Because the state is stored, attaching a handler <em>after</em> settlement still works - the callback is simply queued at once. <b>An event you missed is gone; a promise you missed replays.</b>",
        });
        f.push({
            stage: codeHTML(["fetchUser();  // ⚠ no .catch, no await", "", "// → UnhandledPromiseRejection"], { 0: "is-out" }) + draw("n-out", "n-idle", "n-out", "nobody is listening"),
            note: "<b>The one rule to never break:</b> every promise chain must end in a <code>catch</code> or be <code>await</code>ed inside a <code>try</code>. An unhandled rejection crashes a Node process.",
        });
        return f;
    },
};

/* ---- 9. async / await ---- */

VIZ["async-await"] = {
    title: "await - a pause button built on microtasks",
    legend: [["lg-act", "executing"], ["lg-cmp", "suspended / queued"], ["lg-done", "finished"], ["lg-out", "waiting on I/O"]],
    build() {
        const src = [
            "async function load() {",
            "  console.log('A');",
            "  const r = await fetchUser();",
            "  console.log('C', r);",
            "  return r;",
            "}",
            "",
            "load();",
            "console.log('B');",
        ];
        const view = (stack, micro, out, extra) =>
            panesHTML([
                { title: "Call stack", stack: true, items: stack, empty: "empty" },
                { title: "Suspended", items: extra, empty: "none" },
                { title: "Microtasks", items: micro, empty: "none" },
                { title: "Console", items: out, empty: "-" },
            ]);
        const f = [];
        f.push({ stage: codeHTML(src, { 7: "is-act" }) + view([{ text: "load()", cls: "is-act" }], [], [], []), note: "An <code>async</code> function starts running <b>synchronously</b>, right away, like any other call. The <code>async</code> keyword changes only what it returns and where it may pause." });
        f.push({ stage: codeHTML(src, { 1: "is-act" }) + view([{ text: "load()", cls: "is-act" }], [], [{ text: "A", cls: "is-done" }], []), note: "Everything up to the first <code>await</code> runs immediately - <code>A</code> prints now." });
        f.push({ stage: codeHTML(src, { 2: "is-act" }) + view([{ text: "load()", cls: "is-act" }], [], [{ text: "A", cls: "is-done" }], [{ text: "fetchUser() in flight", cls: "is-out" }]), note: "<code>await</code> evaluates its operand, <code>fetchUser()</code>, which starts the request and returns a pending promise." });
        f.push({ stage: codeHTML(src, { 2: "is-cmp" }) + view([], [], [{ text: "A", cls: "is-done" }], [{ text: "load() paused at line 3", cls: "is-cmp" }]), note: "Now the trick: the function <b>suspends and returns</b>. Its frame leaves the stack, and <code>load()</code> hands its caller a pending promise. The thread is free - nothing is blocked." });
        f.push({ stage: codeHTML(src, { 8: "is-act" }) + view([{ text: "console.log('B')", cls: "is-act" }], [], [{ text: "A", cls: "is-done" }, { text: "B", cls: "is-done" }], [{ text: "load() paused", cls: "is-cmp" }]), note: "So the code <em>after</em> the call runs next: <code>B</code> prints before <code>C</code>. This is the ordering that trips people up." });
        f.push({ stage: codeHTML(src, { 2: "is-cmp" }) + view([], [{ text: "resume load() with r", cls: "is-cmp" }], [{ text: "A", cls: "is-done" }, { text: "B", cls: "is-done" }], [{ text: "load() paused", cls: "is-cmp" }]), note: "The fetch settles. The <em>continuation</em> - the rest of the function body - is queued as a <b>microtask</b>. It does not run instantly." });
        f.push({ stage: codeHTML(src, { 3: "is-act" }) + view([{ text: "load() resumed", cls: "is-act" }], [], [{ text: "A", cls: "is-done" }, { text: "B", cls: "is-done" }, { text: "C {…}", cls: "is-done" }], []), note: "The stack is empty, the loop drains microtasks, and <code>load</code> resumes at the exact line it left - locals intact." });
        f.push({ stage: codeHTML(src, { 4: "is-done" }) + view([], [], [{ text: "A", cls: "is-done" }, { text: "B", cls: "is-done" }, { text: "C {…}", cls: "is-done" }], [{ text: "load()'s promise → fulfilled(r)", cls: "is-done" }]), note: "<code>return r</code> <b>fulfils the promise that <code>load()</code> returned earlier</b>. An async function always returns a promise, never a bare value." });
        f.push({
            stage: codeHTML(["// serial - 600ms", "const a = await slow();  // 300ms", "const b = await slow();  // 300ms", "", "// parallel - 300ms", "const [a, b] = await Promise.all([slow(), slow()]);"], { 1: "is-out", 2: "is-out", 5: "is-done" }),
            note: "<b>The costly habit:</b> two independent awaits run one after the other. Start both promises first, then await together - same code, half the latency.",
        });
        return f;
    },
};

/* ---- 10. Promise combinators ---- */

VIZ["promise-concurrency"] = {
    title: "Running promises together",
    legend: [["lg-done", "fulfilled"], ["lg-out", "rejected"], ["lg-act", "settles the combinator"], ["lg-idle", "still running"]],
    options: [
        { value: "all", label: "Promise.all - all or nothing" },
        { value: "allsettled", label: "Promise.allSettled - always waits for everyone" },
        { value: "race", label: "Promise.race - first to settle, good or bad" },
        { value: "any", label: "Promise.any - first success" },
    ],
    build(option) {
        const mode = option || "all";
        const ticks = [{ at: 0, label: "0" }, { at: 0.25, label: "100ms" }, { at: 0.5, label: "200ms" }, { at: 1, label: "400ms" }];
        const chart = (now, states, result, names = ["A ✓ 100ms", "B ✗ 200ms", "C ✓ 400ms"]) =>
            timelineHTML(
                640,
                [0.25, 0.5, 1]
                    .map((end, i) => ({ label: names[i], marks: [{ at: 0, width: end, label: "", state: states[i] || "n-idle" }] }))
                    .concat([{ label: "result", marks: result ? [{ at: 0, width: result[2], label: result[0], state: result[1] }] : [] }]),
                ticks,
                now
            );
        const panel = (title, items) => panesHTML([{ title, items: items.map(([text, cls]) => ({ text, cls })), empty: "nothing yet" }]);
        const f = [];
        const step = (now, states, result, extra, note, names) =>
            f.push({ stage: `<div class="vstack">${chart(now, states, result, names)}${extra || ""}</div>`, note });

        if (mode === "all") {
            const run = "n-idle";
            step(0, [run], null, "", "Three requests start <b>at the same moment</b>. <code>A</code> takes 100 ms, <code>B</code> fails at 200 ms, <code>C</code> takes 400 ms.");
            step(0.02, [], null, panel("Promise.all state", [["pending", "is-cmp"]]), "<code>Promise.all([a, b, c])</code> returns one new promise and subscribes to all three inputs.");
            step(0.25, ["n-done"], null, panel("Saved results", [["index 0: A", "is-done"]]), "At 100 ms <code>A</code> fulfils. <code>all</code> saves the value in slot 0.");
            step(0.35, ["n-done"], null, panel("Promise.all state", [["pending: 2 missing", "is-cmp"]]), "It cannot fulfil yet. It needs <b>every</b> input to fulfil.");
            step(0.5, ["n-done", "n-out"], ["rejects: B", "n-out", 0.5], panel("Promise.all state", [["rejected with B's error", "is-out"]]), "At 200 ms <code>B</code> rejects. <code>all</code> rejects <b>at once</b> with that reason and does not wait for <code>C</code>.");
            step(0.8, ["n-done", "n-out"], ["rejects: B", "n-out", 0.5], panel("C", [["still running", "is-cmp"]]), "<code>C</code> is still running. A rejection cancels nothing.");
            step(1, ["n-done", "n-out", "n-done"], ["rejects: B", "n-out", 0.5], panel("C's value", [["ignored", "is-out"]]), "<code>C</code> finishes at 400 ms, but <code>all</code> has already settled, so its value is thrown away.");
            step(1, ["n-done", "n-done", "n-done"], ["[a, b, c]", "n-done", 1], panel("Order of values", [["a, b, c = input order", "is-done"]]), "Compare the good case, where <code>B</code> succeeds: <code>all</code> fulfils at 400 ms with values in <b>input order</b>, not finishing order.", ["A ✓ 100ms", "B ✓ 200ms", "C ✓ 400ms"]);
            step(1, ["n-done", "n-out", "n-done"], ["rejects: B", "n-out", 0.5], panel("Use when", [["you need every result", "is-done"]]), "<b>Conclusion.</b> <code>Promise.all</code> is all or nothing: the first failure decides, and the other work keeps running.");
        }
        if (mode === "allsettled") {
            const rows = [["0: fulfilled, value a", "is-done"], ["1: rejected, reason err", "is-out"], ["2: fulfilled, value c", "is-done"]];
            step(0, [], null, "", "The same three requests. <code>Promise.allSettled</code> wants to know how <b>each one</b> ended.");
            step(0.02, [], null, panel("Records", []), "It returns one new promise and keeps an empty record for every input.");
            step(0.25, ["n-done"], null, panel("Records", [rows[0]]), "At 100 ms <code>A</code> fulfils. Its record gets <code>status: 'fulfilled'</code> and the value.");
            step(0.5, ["n-done", "n-out"], null, panel("Records", rows.slice(0, 2)), "At 200 ms <code>B</code> rejects. That is just one more record, with <code>status: 'rejected'</code> and the reason.");
            step(0.7, ["n-done", "n-out"], null, panel("State", [["still pending", "is-cmp"]]), "Nothing is settled yet. A failure does not end the wait, because <code>C</code> is still running.");
            step(1, ["n-done", "n-out", "n-done"], null, panel("Records", rows), "At 400 ms <code>C</code> fulfils. Now all three records are filled.");
            step(1, ["n-done", "n-out", "n-done"], ["3 records", "n-act", 1], panel("Records (input order)", rows), "The promise <b>fulfils</b> with the array of records. <code>allSettled</code> never rejects, and it takes as long as the slowest input.");
            step(1, ["n-done", "n-out", "n-done"], ["3 records", "n-act", 1], codeHTML(["const results = await Promise.allSettled([a, b, c]);", "const ok = results.filter(r => r.status === 'fulfilled');", "const failed = results.filter(r => r.status === 'rejected');"], { 1: "is-done", 2: "is-out" }), "You do not need <code>try/catch</code> for the failures. Read <code>status</code> and sort them yourself.");
            step(1, ["n-done", "n-out", "n-done"], ["3 records", "n-act", 1], panel("Use when", [["partial success is still useful", "is-done"]]), "<b>Conclusion.</b> <code>allSettled</code> waits for everyone and reports every outcome. It suits dashboards and batch jobs.");
        }
        if (mode === "race") {
            const win = ["fulfils: a", "n-done", 0.25];
            step(0, [], null, "", "The same three requests. <code>Promise.race</code> cares only about <b>who settles first</b>.");
            step(0.02, [], null, panel("Race state", [["pending", "is-cmp"]]), "The returned promise waits for the first input that fulfils <b>or</b> rejects.");
            step(0.25, ["n-done"], win, panel("Race state", [["fulfilled with a", "is-done"]]), "At 100 ms <code>A</code> fulfils first, so <code>race</code> fulfils with <code>a</code>.");
            step(0.5, ["n-done", "n-out"], win, panel("B's error", [["ignored", "is-out"]]), "At 200 ms <code>B</code> rejects. The race is already over, so nothing changes.");
            step(1, ["n-done", "n-out", "n-done"], win, panel("C's value", [["ignored", "is-out"]]), "<code>C</code> also runs to the end. Losing a race does not stop any work.");
            step(0.25, ["n-out"], ["rejects: A", "n-out", 0.25], panel("Race state", [["rejected with A's error", "is-out"]]), "Now suppose <code>A</code> had <b>failed</b> at 100 ms. Then <code>race</code> rejects, although slower inputs might succeed.", ["A ✗ 100ms", "B ✗ 200ms", "C ✓ 400ms"]);
            const code = ["const timeout = new Promise((_, reject) =>", "  setTimeout(() => reject(new Error('timeout')), 200));", "", "await Promise.race([fetchUser(), timeout]);"];
            step(0.02, [], null, codeHTML(code, { 1: "is-cmp", 3: "is-act" }), "The classic use is a deadline: race the real work against a timer that rejects after 200 ms.", ["(unused)", "timer 200ms", "fetch 400ms"]);
            step(0.5, ["n-idle", "n-out"], ["timeout", "n-out", 0.5], codeHTML(code, { 1: "is-out" }), "If the work takes 400 ms, the timer wins at 200 ms. The work still runs; to really stop a <code>fetch</code>, use <code>AbortController</code>.", ["(unused)", "timer 200ms", "fetch 400ms"]);
            step(0.25, ["n-done"], win, panel("Use when", [["first answer of any kind", "is-done"]]), "<b>Conclusion.</b> <code>Promise.race</code> copies the first outcome, good or bad.");
        }
        if (mode === "any") {
            const bad = ["A ✗ 100ms", "B ✗ 200ms", "C ✓ 400ms"];
            step(0, [], null, "", "<code>Promise.any</code> wants the first <b>success</b>. Here the first mirror fails, the second fails, the third works.", bad);
            step(0.02, [], null, panel("Collected errors", []), "It returns one new promise and keeps a list for errors, one slot per input.", bad);
            step(0.25, ["n-out"], null, panel("Collected errors", [["A's error", "is-out"]]), "At 100 ms <code>A</code> rejects. <code>any</code> notes the error and keeps waiting.", bad);
            step(0.5, ["n-out", "n-out"], null, panel("Collected errors", [["A's error", "is-out"], ["B's error", "is-out"]]), "At 200 ms <code>B</code> rejects too. Still not settled, because one input could succeed.", bad);
            step(1, ["n-out", "n-out", "n-done"], ["fulfils: c", "n-done", 1], panel("State", [["fulfilled with c", "is-done"]]), "At 400 ms <code>C</code> fulfils. <code>any</code> fulfils with <code>c</code>, and the earlier errors are dropped.", bad);
            step(0.25, ["n-done"], ["fulfils: a", "n-done", 0.25], panel("State", [["fulfilled with a", "is-done"]]), "If <code>A</code> had succeeded, <code>any</code> would fulfil at 100 ms and ignore the rest.");
            const none = ["A ✗ 100ms", "B ✗ 200ms", "C ✗ 400ms"];
            step(1, ["n-out", "n-out", "n-out"], ["AggregateError", "n-out", 1], panel("error.errors", [["A's error", "is-out"], ["B's error", "is-out"], ["C's error", "is-out"]]), "Only if <b>every</b> input rejects does <code>any</code> reject, with an <code>AggregateError</code> that holds all the reasons.", none);
            step(1, ["n-out", "n-out", "n-done"], ["fulfils: c", "n-done", 1], panel("Use when", [["any one source is enough", "is-done"]]), "<b>Conclusion.</b> <code>Promise.any</code> ignores failures until there is no hope left. It suits backup servers and mirrors.", bad);
        }
        return f;
    },
};
/* ---- 11. Array iteration methods ---- */

VIZ["array-methods"] = {
    title: "Array methods, element by element",
    legend: [["lg-act", "current element"], ["lg-done", "kept / produced"], ["lg-out", "dropped"], ["lg-idle", "not visited"]],
    options: [
        { value: "map", label: "map - same length, each value transformed" },
        { value: "filter", label: "filter - a subset, values untouched" },
        { value: "reduce", label: "reduce - many values folded into one" },
        { value: "find", label: "find / some / every - the short-circuiting three" },
    ],
    build(option) {
        const mode = option || "map";
        const src = [3, 8, 2, 9, 4];
        const f = [];
        const dim = (upto) => {
            const m = {};
            src.forEach((_, i) => { if (i > upto) m[i] = "is-dim"; });
            return m;
        };

        if (mode === "map") {
            f.push({ stage: cellsHTML(src) + `<div class="pane-title">nums.map(n =&gt; n * 2)</div>`, note: "<code>map</code> builds a <b>new array of the same length</b>. The original is never touched." });
            const out = [];
            src.forEach((n, i) => {
                out.push(n * 2);
                const marks = { ...dim(i) };
                marks[i] = "is-active";
                f.push({
                    stage: cellsHTML(src, marks) + cellsHTML(out.concat(Array(src.length - out.length).fill("")), Object.fromEntries(out.map((_, j) => [j, j === i ? "is-done" : "is-cmp"]))),
                    note: `Element <code>${n}</code> at index <code>${i}</code> → callback returns <code>${n * 2}</code>, which is written to the <em>same index</em> of the output.`,
                });
            });
            f.push({ stage: cellsHTML(src, Object.fromEntries(src.map((_, i) => [i, "is-dim"]))) + cellsHTML(out, Object.fromEntries(out.map((_, i) => [i, "is-done"]))), note: "<b>Conclusion.</b> Length in = length out, always. If your callback has no <code>return</code>, you get an array of <code>undefined</code> - the single most common <code>map</code> bug." });
        }
        if (mode === "filter") {
            f.push({ stage: cellsHTML(src) + `<div class="pane-title">nums.filter(n =&gt; n &gt; 3)</div>`, note: "<code>filter</code> keeps the values as they are and decides only <em>whether</em> each survives - on the truthiness of the callback's return." });
            const out = [];
            src.forEach((n, i) => {
                const keep = n > 3;
                if (keep) out.push(n);
                const marks = { ...dim(i) };
                marks[i] = keep ? "is-done" : "is-out";
                f.push({
                    stage: cellsHTML(src, marks) + (out.length ? cellsHTML(out, Object.fromEntries(out.map((_, j) => [j, "is-done"]))) : ""),
                    note: keep
                        ? `<code>${n} > 3</code> is <b>true</b> → kept. Note it lands at output index <code>${out.length - 1}</code>, not <code>${i}</code>.`
                        : `<code>${n} > 3</code> is <b>false</b> → dropped. Indices in the result close up behind it.`,
                });
            });
            f.push({ stage: cellsHTML(out, Object.fromEntries(out.map((_, i) => [i, "is-done"]))), note: "<b>Conclusion.</b> Output length ≤ input length, and indices are renumbered. Chain it before <code>map</code> so the transform runs on fewer items." });
        }
        if (mode === "reduce") {
            f.push({ stage: cellsHTML(src) + panesHTML([{ title: "accumulator", items: [{ text: "0  (the seed)", cls: "is-cmp" }] }]), note: "<code>reduce</code> carries an <b>accumulator</b> across the whole array. Always pass the seed - without it the first element becomes the seed and an empty array throws." });
            let acc = 0;
            src.forEach((n, i) => {
                const before = acc;
                acc += n;
                const marks = { ...dim(i) };
                marks[i] = "is-active";
                f.push({
                    stage: cellsHTML(src, marks) + panesHTML([{ title: "accumulator", items: [{ text: `${before} + ${n} = ${acc}`, cls: "is-act" }] }]),
                    note: `The callback receives <code>(acc=${before}, value=${n})</code> and <b>returns the next accumulator</b>: <code>${acc}</code>. Forgetting that return is why <code>reduce</code> yields <code>undefined</code>.`,
                });
            });
            f.push({ stage: cellsHTML(src, Object.fromEntries(src.map((_, i) => [i, "is-done"]))) + panesHTML([{ title: "result", items: [{ text: String(acc), cls: "is-done" }] }]), note: "<b>Conclusion.</b> <code>reduce</code> is the general case - <code>map</code>, <code>filter</code> and <code>sum</code> are all reduces. Reach for it when the result is not an array of the same shape: a total, a lookup object, a grouping." });
        }
        if (mode === "find") {
            const call = (text) => `<div class="pane-title">${text}</div>`;
            const answer = (title, text, cls) => panesHTML([{ title, items: [{ text, cls }] }]);
            f.push({ stage: cellsHTML(src) + call("nums.find(n =&gt; n &gt; 5)"), note: "<code>find</code>, <code>some</code> and <code>every</code> can <b>stop early</b>. Watch how few elements each one visits in <code>[3, 8, 2, 9, 4]</code>." });
            f.push({ stage: cellsHTML(src, { 0: "is-active", 1: "is-dim", 2: "is-dim", 3: "is-dim", 4: "is-dim" }) + call("find: is 3 &gt; 5 ?"), note: "<code>find</code> starts at index <code>0</code>. <code>3 > 5</code> is false, so it keeps looking." });
            f.push({ stage: cellsHTML(src, { 0: "is-out", 1: "is-active", 2: "is-dim", 3: "is-dim", 4: "is-dim" }) + call("find: is 8 &gt; 5 ?"), note: "Index <code>1</code>: <code>8 > 5</code> is true. This is the first match." });
            f.push({ stage: cellsHTML(src, { 0: "is-out", 1: "is-done", 2: "is-ghost", 3: "is-ghost", 4: "is-ghost" }) + answer("find returns", "8", "is-done"), note: "<code>find</code> returns <b>8 immediately</b> and never visits indices 2-4, even though <code>9</code> would match too. <code>findIndex</code> would return <code>1</code>." });
            f.push({ stage: cellsHTML(src, { 0: "is-out", 1: "is-done", 2: "is-ghost", 3: "is-ghost", 4: "is-ghost" }) + answer("some(n => n > 5)", "true - after 2 elements", "is-done"), note: "<code>some</code> asks 'is there at least one?'. It walks the same way and stops on the first <em>truthy</em> result: <code>true</code> after two elements." });
            f.push({ stage: cellsHTML(src, { 0: "is-out", 1: "is-ghost", 2: "is-ghost", 3: "is-ghost", 4: "is-ghost" }) + answer("every(n => n > 5)", "false - after 1 element", "is-out"), note: "<code>every</code> asks 'do all of them pass?'. The very first element, <code>3</code>, fails, so it answers <code>false</code> after <b>one</b> element." });
            f.push({ stage: cellsHTML(src, Object.fromEntries(src.map((_, i) => [i, "is-out"]))) + answer("find(n => n > 10)", "undefined - nothing matched", "is-out"), note: "No early exit without a match: <code>find(n => n > 10)</code> must check all five elements, then returns <code>undefined</code>. <code>findIndex</code> returns <code>-1</code>." });
            f.push({ stage: cellsHTML(src, Object.fromEntries(src.map((_, i) => [i, "is-active"]))) + answer("filter(n => n > 5)[0]", "8 - but all 5 were visited", "is-cmp"), note: "The slow way to get the same <code>8</code>: <code>filter(...)[0]</code> always scans the whole array and builds a new array <code>[8, 9]</code> first." });
            f.push({ stage: panesHTML([{ title: "Need the value", items: [{ text: "find", cls: "is-done" }] }, { title: "Need the position", items: [{ text: "findIndex / indexOf", cls: "is-cmp" }] }, { title: "Need yes/no", items: [{ text: "some / every / includes", cls: "is-act" }] }]), note: "<b>Conclusion.</b> Pick by what you will do with the answer. All three stop as soon as the answer is known, which matters when the array is long or the test is slow." });
        }
        return f;
    },
};

/* ---- 12. Coercion and equality ---- */

VIZ["coercion"] = {
    title: "Comparing values",
    legend: [["lg-act", "step applied"], ["lg-done", "true"], ["lg-out", "false"], ["lg-cmp", "conversion"]],
    options: [
        { value: "loose", label: "== steps through the coercion algorithm" },
        { value: "strict", label: "=== compares without converting anything" },
        { value: "truthy", label: "Truthiness - what if() actually asks" },
    ],
    build(option) {
        const mode = option || "loose";
        const f = [];
        const row = (a, op, b, r) => panesHTML([{ title: "left", items: [{ text: a, cls: "is-act" }] }, { title: "operator", items: [{ text: op }] }, { title: "right", items: [{ text: b, cls: "is-act" }] }, { title: "result", items: [{ text: r, cls: r === "true" ? "is-done" : r === "false" ? "is-out" : "is-cmp" }] }]);

        if (mode === "loose") {
            f.push({ stage: row("0", "==", "'0'", "?"), note: "<code>==</code> allows the two sides to be <em>converted</em> until the types match. Here is the actual algorithm, step by step." });
            f.push({ stage: row("0 (number)", "==", "'0' (string)", "types differ"), note: "Step 1: are the types the same? No - number vs string. So coercion begins." });
            f.push({ stage: row("0 (number)", "==", "Number('0') → 0", "0 == 0"), note: "Step 2: when one side is a number and the other a string, the <b>string is converted to a number</b>. <code>'0'</code> becomes <code>0</code>." });
            f.push({ stage: row("0", "==", "0", "true"), note: "Now the types match and the values are equal → <code>true</code>. Perfectly logical, and almost never what you meant to ask." });
            f.push({ stage: row("null", "==", "undefined", "true"), note: "A hard-coded rule: <code>null</code> and <code>undefined</code> are loosely equal to <b>each other and to nothing else</b> - not even <code>0</code> or <code>''</code>." });
            f.push({ stage: row("[]", "==", "false", "?"), note: "Now the famous one. Both sides get converted, but not to what you expect." });
            f.push({ stage: row("[]", "==", "Number(false) → 0", "[] == 0"), note: "A boolean is always converted to a number first: <code>false</code> → <code>0</code>." });
            f.push({ stage: row("String([]) → ''", "==", "0", "'' == 0"), note: "An object is converted to a primitive via <code>valueOf</code>/<code>toString</code>. An empty array stringifies to the <b>empty string</b>." });
            f.push({ stage: row("Number('') → 0", "==", "0", "true"), note: "And <code>Number('')</code> is <code>0</code>. So <code>[] == false</code> is <b>true</b> - three conversions deep, which is exactly why nobody can predict it." });
            f.push({ stage: panesHTML([{ title: "Use ==", items: [{ text: "x == null  (null OR undefined)", cls: "is-done" }] }, { title: "Use === everywhere else", items: [{ text: "no conversions, no surprises", cls: "is-done" }] }, { title: "Never rely on", items: [{ text: "'' == 0, [] == false, '1' == true", cls: "is-out" }] }]), note: "<b>Conclusion.</b> Always use <code>===</code>, with the single idiomatic exception <code>x == null</code>, which is a deliberate shorthand for 'null or undefined'." });
        }
        if (mode === "strict") {
            f.push({ stage: row("0", "===", "'0'", "?"), note: "<code>===</code> asks two questions, in this order: <b>same type?</b> then <b>same value?</b> It never converts anything." });
            f.push({ stage: row("0 (number)", "===", "'0' (string)", "false"), note: "Question 1: are the types identical? No - number vs string. The answer is <code>false</code> at once, and question 2 is never asked." });
            f.push({ stage: row("2 (number)", "===", "2 (number)", "same type"), note: "Now <code>2 === 2</code>. Question 1: both are numbers, so <code>===</code> goes on to question 2." });
            f.push({ stage: row("2", "===", "2", "true"), note: "Question 2: same value? Yes → <code>true</code>. For primitives that is the entire algorithm." });
            f.push({ stage: row("{a:1}", "===", "{a:1}", "false"), note: "Two objects are equal only if they are the <b>same object in memory</b>. These are two separate objects with identical contents, so the answer is <code>false</code>." });
            f.push({ stage: row("user", "===", "sameUser", "true"), note: "After <code>const sameUser = user</code> both names lead to <em>one</em> object, so <code>user === sameUser</code> is <code>true</code>. This is reference equality." });
            f.push({ stage: row("NaN", "===", "NaN", "false"), note: "The one exception: <code>NaN</code> equals nothing, including itself. Test it with <code>Number.isNaN(x)</code> or <code>Object.is(x, NaN)</code>." });
            f.push({ stage: row("0", "===", "-0", "true"), note: "And the mirror exception: <code>0 === -0</code> is <code>true</code> even though they are distinguishable values. <code>Object.is</code> reports them as different - it is <code>===</code> with those two special cases repaired." });
            f.push({ stage: panesHTML([{ title: "=== is true when", items: [{ text: "same type and same value", cls: "is-done" }, { text: "or: the very same object", cls: "is-done" }] }, { title: "=== never", items: [{ text: "converts a value", cls: "is-cmp" }, { text: "compares object contents", cls: "is-out" }] }, { title: "Two odd cases", items: [{ text: "NaN === NaN  → false", cls: "is-out" }, { text: "0 === -0  → true", cls: "is-cmp" }] }]), note: "<b>Conclusion.</b> <code>===</code> is two quick checks and no conversion, so its answer is easy to predict. Remember reference equality for objects and the <code>NaN</code> exception." });
        }
        if (mode === "truthy") {
            const falsy = ["false", "0", "-0", "0n", "''", "null", "undefined", "NaN"];
            const ask = (value, answer, cls) => panesHTML([{ title: "x", items: [{ text: value, cls: "is-act" }] }, { title: "Boolean(x)", items: [{ text: answer, cls }] }]);
            f.push({ stage: codeHTML(["if (x) {", "  run();", "}"], { 0: "is-act" }) + ask("any value", "true or false?", "is-cmp"), note: "<code>if (x)</code> does not test whether <code>x</code> exists. It converts <code>x</code> to a boolean, exactly like <code>Boolean(x)</code>, and tests that." });
            f.push({ stage: panesHTML([{ title: "The 8 falsy values - memorise these", items: falsy.map((t) => ({ text: t, cls: "is-out" })) }]), note: "<b>Eight values are falsy; literally everything else is truthy.</b> With any of these eight, the <code>if</code> block is skipped." });
            f.push({ stage: panesHTML([{ title: "Surprisingly truthy", items: [{ text: "'0'   (non-empty string)", cls: "is-done" }, { text: "'false'", cls: "is-done" }, { text: "[]    (empty array)", cls: "is-done" }, { text: "{}    (empty object)", cls: "is-done" }, { text: "function () {}", cls: "is-done" }] }]), note: "Every non-empty string is truthy, even <code>'0'</code> and <code>'false'</code>. Every object is truthy, including empty arrays and empty objects." });
            f.push({ stage: codeHTML(["const items = [];", "if (items) show();          // runs: [] is truthy", "if (items.length) show();   // skipped: 0 is falsy"], { 1: "is-out", 2: "is-done" }) + ask("items.length → 0", "false", "is-out"), note: "So <code>if (items)</code> cannot tell you whether an array is empty. Check <code>items.length</code> (or <code>Object.keys(o).length</code> for an object) yourself." });
            f.push({ stage: codeHTML(["const count = 0;            // a real, valid value", "if (count) render();        // skipped!"], { 1: "is-out" }) + ask("count → 0", "false", "is-out"), note: "<b>The bug this causes:</b> <code>count</code> is a legitimate <code>0</code>, but <code>0</code> is falsy, so <code>render()</code> never runs. The same happens with an empty string <code>''</code>." });
            f.push({ stage: codeHTML(["const count = 0;", "if (count !== undefined) render();   // runs", "if (name != null) greet();           // null or undefined only"], { 1: "is-done", 2: "is-done" }) + ask("count !== undefined", "true", "is-done"), note: "The fix: test for what you actually mean. <code>count !== undefined</code> lets a real <code>0</code> through, and <code>name != null</code> rejects only <code>null</code> and <code>undefined</code>." });
            f.push({ stage: codeHTML(["const input = 0;", "const port = input || 3000;   // 3000"], { 1: "is-out" }) + panesHTML([{ title: "input", items: [{ text: "0  (falsy)", cls: "is-out" }] }, { title: "|| falls back on", items: [{ text: "any falsy value", cls: "is-cmp" }] }, { title: "port", items: [{ text: "3000  - the 0 is lost", cls: "is-out" }] }]), note: "Defaults have the same trap. <code>||</code> returns its right side whenever the left side is falsy, so a real <code>0</code> is replaced by <code>3000</code>." });
            f.push({ stage: codeHTML(["const input = 0;", "const port = input ?? 3000;   // 0"], { 1: "is-done" }) + panesHTML([{ title: "input", items: [{ text: "0  (not null, not undefined)", cls: "is-done" }] }, { title: "?? falls back on", items: [{ text: "null and undefined only", cls: "is-cmp" }] }, { title: "port", items: [{ text: "0  - kept", cls: "is-done" }] }]), note: "<code>??</code> falls back only on <code>null</code> and <code>undefined</code>, so the <code>0</code> survives. Use <code>??</code> for defaults unless you really mean 'any falsy value'." });
            f.push({ stage: panesHTML([{ title: "if (x) asks", items: [{ text: "is Boolean(x) true?", cls: "is-act" }] }, { title: "Falsy (8)", items: [{ text: "false  0  -0  0n", cls: "is-out" }, { text: "''  null  undefined  NaN", cls: "is-out" }] }, { title: "Safe habits", items: [{ text: "check .length for empty", cls: "is-done" }, { text: "default with ??", cls: "is-done" }] }]), note: "<b>Conclusion.</b> Truthiness is a conversion, not an existence check. Learn the eight falsy values, and write the test you really mean when <code>0</code> or <code>''</code> can be valid." });
        }
        return f;
    },
};

/* ---- 13. References, copying and mutation ---- */

VIZ["copy-depth"] = {
    title: "Copying an object",
    legend: [["lg-act", "in use"], ["lg-done", "independent"], ["lg-out", "shared - change shows in both"], ["lg-idle", "untouched"]],
    options: [
        { value: "assign", label: "Assignment - two names, one object" },
        { value: "shallow", label: "Spread - a new top level, shared insides" },
        { value: "deep", label: "structuredClone - fully independent" },
    ],
    build(option) {
        const mode = option || "assign";
        /* o: a, b, o1, o2, t1, t2 = box states; n1, n2 = names; tags1, tags2 = arrays;
           bTo = "o1" | "o2" | null; t2To = "t1" | "t2" (which array the copy points to) */
        const draw = (o) => {
            let s = "";
            s += boxHTML(30, 40, 110, 40, "a", o.a || "n-idle");
            if (o.bTo) s += boxHTML(30, 150, 110, 40, "b", o.b || "n-idle");
            s += boxHTML(230, 38, 190, 44, `{ name: '${o.n1 || "x"}', tags }`, o.o1 || "n-idle");
            s += arrowHTML(142, 60, 228, 60, "e-act");
            if (o.bTo === "o2") s += boxHTML(230, 148, 190, 44, `{ name: '${o.n2 || "x"}', tags }`, o.o2 || "n-idle");
            if (o.bTo) s += arrowHTML(142, 170, 228, o.bTo === "o1" ? 74 : 170, "e-act");
            s += boxHTML(490, 38, 130, 44, o.tags1 || "['js']", o.t1 || "n-idle");
            s += arrowHTML(422, 60, 488, 60, "e-act");
            if (o.bTo === "o2") {
                if (o.t2To === "t2") s += boxHTML(490, 148, 130, 44, o.tags2 || "['js']", o.t2 || "n-idle");
                s += arrowHTML(422, 170, 488, o.t2To === "t2" ? 170 : 76, "e-act");
            }
            s += capHTML(320, 232, o.cap);
            return svgHTML(640, 250, s);
        };
        const f = [];
        const step = (o, note) => f.push({ stage: draw(o), note });
        step({ cap: "const a = { name: 'x', tags: ['js'] }", a: "n-act" }, "<code>a</code> holds a <b>reference</b> to an object. The object holds another reference, to the <code>tags</code> array.");

        if (mode === "assign") {
            step({ cap: "const b = a;", a: "n-act", b: "n-act", bTo: "o1" }, "Assignment copies the <em>reference</em>. <code>b</code> points to the same object.");
            step({ cap: "how many objects now?", a: "n-act", b: "n-act", bTo: "o1", o1: "n-out", t1: "n-out" }, "There is still only <b>one</b> object and one array. Nothing was duplicated.");
            step({ cap: "b.name = 'y'", b: "n-act", bTo: "o1", n1: "y", o1: "n-out" }, "We write through <code>b</code>. The one shared object changes.");
            step({ cap: "a.name → 'y'", a: "n-act", bTo: "o1", n1: "y", o1: "n-out" }, "Reading through <code>a</code> now gives <code>'y'</code>, although we never wrote to <code>a</code>.");
            step({ cap: "b.tags.push('ts')", b: "n-act", bTo: "o1", n1: "y", o1: "n-out", t1: "n-out", tags1: "['js', 'ts']" }, "The same happens one level down: <code>a.tags</code> and <code>b.tags</code> are the same array.");
            step({ cap: "a === b  →  true", a: "n-act", b: "n-act", bTo: "o1", n1: "y", tags1: "['js', 'ts']" }, "<code>a === b</code> is <code>true</code>. <code>===</code> on objects asks whether both are the very same object.");
            step({ cap: "const c = { name: 'y', tags: ['js', 'ts'] };  a === c  →  false", a: "n-act", bTo: "o1", n1: "y", tags1: "['js', 'ts']" }, "A separate object <code>c</code> with equal content is <b>not</b> <code>===</code> to <code>a</code>. Content is not compared.");
            step({ cap: "one object, two names", a: "n-done", b: "n-done", bTo: "o1", n1: "y", o1: "n-out", t1: "n-out", tags1: "['js', 'ts']" }, "<b>Conclusion.</b> <code>const b = a</code> is not a copy. If you want a second object, you have to ask for one.");
        }
        if (mode === "shallow") {
            const base = { bTo: "o2" };
            step({ ...base, cap: "const b = { ...a };  builds a new outer object", a: "n-act", b: "n-act", o2: "n-act" }, "Spread creates a <b>new outer object</b> for <code>b</code>.");
            step({ ...base, cap: "copies each property value", o1: "n-done", o2: "n-done", t1: "n-out" }, "It copies each property value. <code>name</code> is a string. <code>tags</code> is a <em>reference</em>, so both objects point to one array.");
            step({ ...base, cap: "a === b  →  false,  a.tags === b.tags  →  true", a: "n-act", b: "n-act", t1: "n-out" }, "The outer objects are different, but the inner arrays are identical.");
            step({ ...base, cap: "b.name = 'y'", b: "n-act", o2: "n-act", n2: "y", t1: "n-out" }, "A write to the top level changes only <code>b</code>'s own object.");
            step({ ...base, cap: "a.name  →  'x'  (safe)", a: "n-act", o1: "n-done", o2: "n-done", n2: "y", t1: "n-out" }, "<code>a.name</code> is still <code>'x'</code>. The top level is independent.");
            step({ ...base, cap: "b.tags.push('ts')", b: "n-act", n2: "y", t1: "n-out", tags1: "['js', 'ts']" }, "Now we change the nested array through <code>b</code>.");
            step({ ...base, cap: "a.tags  →  ['js', 'ts']  (leaked)", a: "n-act", o1: "n-out", n2: "y", t1: "n-out", tags1: "['js', 'ts']" }, "<code>a.tags</code> changed too. The copy was only one level deep.");
            step({ ...base, cap: "const b = { ...a, tags: [...a.tags, 'ts'] };", t2To: "t2", o1: "n-done", o2: "n-done", t1: "n-done", t2: "n-done", tags2: "['js', 'ts']" }, "Starting again from the original: copy the nested level too. Now <code>b.tags</code> is a new array and <code>a.tags</code> stays <code>['js']</code>.");
            step({ ...base, cap: "copy every level you plan to change", t2To: "t2", a: "n-done", b: "n-done", t1: "n-done", t2: "n-done", tags2: "['js', 'ts']" }, "<b>Conclusion.</b> A spread copy is shallow. That is enough if you also spread each nested level you are going to change.");
        }
        if (mode === "deep") {
            const base = { bTo: "o2", t2To: "t2" };
            step({ cap: "const b = structuredClone(a);  starts at the top", a: "n-act", bTo: "o2", b: "n-act", o2: "n-act", t2To: "t1", t1: "n-out" }, "<code>structuredClone</code> builds a new outer object. It does not stop there.");
            step({ ...base, cap: "then copies what is inside", t1: "n-act", t2: "n-act" }, "It follows <code>tags</code> and builds a <b>new array</b> for the copy, at every depth.");
            step({ ...base, cap: "a.tags === b.tags  →  false", a: "n-done", b: "n-done", t1: "n-done", t2: "n-done" }, "Nothing is shared: two objects and two arrays.");
            step({ ...base, cap: "b.name = 'y'", b: "n-act", o2: "n-act", n2: "y" }, "A top-level write touches only <code>b</code>.");
            step({ ...base, cap: "b.tags.push('ts')", b: "n-act", t2: "n-act", n2: "y", tags2: "['js', 'ts']" }, "A nested write also touches only <code>b</code>'s array.");
            step({ ...base, cap: "a  →  { name: 'x', tags: ['js'] }", a: "n-done", o1: "n-done", t1: "n-done", n2: "y", tags2: "['js', 'ts']" }, "<code>a</code> is exactly as it was at the start.");
            f.push({ stage: panesHTML([{ title: "Copied correctly", items: [{ text: "Date, Map, Set, RegExp", cls: "is-done" }, { text: "ArrayBuffer, typed arrays", cls: "is-done" }, { text: "objects that point to themselves", cls: "is-done" }] }, { title: "Not supported", items: [{ text: "functions: throws", cls: "is-out" }, { text: "DOM nodes: throws", cls: "is-out" }, { text: "class instance: plain object", cls: "is-out" }] }]), note: "It knows many built-in types and handles cycles. It throws on functions and DOM nodes, and a class instance loses its class." });
            f.push({ stage: codeHTML(["const x = { when: new Date(), u: undefined };", "", "JSON.parse(JSON.stringify(x));   // when: string, u: gone", "structuredClone(x);              // when: Date,   u: kept"], { 2: "is-out", 3: "is-done" }), note: "The old JSON trick turns a <code>Date</code> into a string and drops <code>undefined</code> properties. <code>structuredClone</code> keeps both." });
            step({ ...base, cap: "two fully separate trees", a: "n-done", b: "n-done", o1: "n-done", o2: "n-done", t1: "n-done", t2: "n-done", n2: "y", tags2: "['js', 'ts']" }, "<b>Conclusion.</b> Use <code>structuredClone</code> when nothing may be shared. It costs time in proportion to the size of the data.");
        }
        return f;
    },
};
/* ---- 14. Destructuring ---- */

VIZ["destructuring"] = {
    title: "Destructuring - a pattern matched against a value",
    legend: [["lg-act", "being matched"], ["lg-done", "bound"], ["lg-cmp", "default applied"], ["lg-out", "left over"]],
    build() {
        const f = [];
        const view = (pattern, value, bindings, marks) =>
            codeHTML(pattern, marks) + panesHTML([{ title: "value", items: value }, { title: "bindings created", items: bindings, empty: "none yet" }]);
        const src = [
            "const { id, name = 'anon', ...rest } = user;",
        ];
        const val = [{ text: "id: 7" }, { text: "role: 'admin'" }, { text: "team: 'core'" }];
        f.push({ stage: view(src, val, [], { 0: "is-act" }), note: "Read the left side as a <b>picture of the shape you expect</b>. Each name in the pattern pulls out the property with that key." });
        f.push({ stage: view(src, [{ text: "id: 7", cls: "is-act" }, { text: "role: 'admin'" }, { text: "team: 'core'" }], [{ text: "id = 7", cls: "is-done" }], { 0: "is-act" }), note: "<code>id</code> matches the key <code>id</code> - object destructuring is <b>by key</b>, so the order you write them in is irrelevant." });
        f.push({ stage: view(src, val, [{ text: "id = 7", cls: "is-done" }, { text: "name = 'anon'", cls: "is-cmp" }], { 0: "is-act" }), note: "There is no <code>name</code> key, so the default fires. <b>Defaults trigger only on <code>undefined</code></b> - a stored <code>null</code> would win and give you <code>null</code>." });
        f.push({ stage: view(src, val, [{ text: "id = 7", cls: "is-done" }, { text: "name = 'anon'", cls: "is-cmp" }, { text: "rest = { role, team }", cls: "is-act" }], { 0: "is-act" }), note: "<code>...rest</code> sweeps up every remaining own enumerable property into a <b>new object</b>. Handy for 'everything except the props I handled'." });
        f.push({
            stage: codeHTML(["const [first, , third = 0] = [10, 20];"], { 0: "is-act" }) + panesHTML([{ title: "value", items: [{ text: "[10, 20]" }] }, { title: "bindings", items: [{ text: "first = 10", cls: "is-done" }, { text: "(hole skipped)", cls: "is-out" }, { text: "third = 0", cls: "is-cmp" }] }]),
            note: "Array destructuring is <b>by position</b>, not key. A blank slot skips an element, and a missing index gets the default. It works on <em>any iterable</em> - strings, Sets, Maps.",
        });
        f.push({
            stage: codeHTML(["const { data: { items: rows = [] } = {} } = response;"], { 0: "is-cmp" }) + panesHTML([{ title: "renaming", items: [{ text: "data.items → rows", cls: "is-done" }] }, { title: "why the ` = {}`", items: [{ text: "guards a missing data", cls: "is-cmp" }] }]),
            note: "<code>key: newName</code> renames; nested patterns dig deeper. Give every nested pattern its own default or a missing parent throws <b>'cannot destructure of undefined'</b>.",
        });
        f.push({
            stage: codeHTML(["function draw({ x = 0, y = 0, color = 'red' } = {}) { … }", "", "draw({ color: 'blue' });   // order-free, self-documenting", "draw();                    // works thanks to the = {}"], { 0: "is-done" }),
            note: "<b>The everyday use:</b> named parameters. Destructure the argument object in the signature and callers stop counting positional arguments.",
        });
        f.push({
            stage: codeHTML(["let a = 1, b = 2;", "[a, b] = [b, a];        // swap, no temp", "", "for (const [key, value] of Object.entries(obj)) { … }"], { 1: "is-done", 3: "is-done" }),
            note: "Two idioms worth keeping: the temp-free swap, and destructuring the <code>[key, value]</code> pairs that <code>Object.entries</code> and <code>Map</code> iteration hand you.",
        });
        f.push({
            stage: view(src, val, [{ text: "id = 7", cls: "is-done" }, { text: "name = 'anon'", cls: "is-cmp" }, { text: "rest = { role, team }", cls: "is-done" }], { 0: "is-done" }) + panesHTML([{ title: "{ } pattern", items: [{ text: "by key", cls: "is-done" }] }, { title: "[ ] pattern", items: [{ text: "by position", cls: "is-done" }] }, { title: "= default", items: [{ text: "if undefined", cls: "is-cmp" }] }]),
            note: "<b>Conclusion.</b> One line turned <code>user</code> into <code>id = 7</code>, <code>name = 'anon'</code> and <code>rest</code>. Objects match by key, arrays by position, and a default fills in only when the value is <code>undefined</code>.",
        });
        return f;
    },
};

/* ---- 15. Generators ---- */

VIZ["generator"] = {
    title: "Generators - a function you can pause",
    legend: [["lg-act", "running"], ["lg-cmp", "suspended at yield"], ["lg-done", "done"], ["lg-idle", "not started"]],
    build() {
        const src = [
            "function* ids() {",
            "  let n = 1;",
            "  while (true) {",
            "    yield n++;",
            "  }",
            "}",
            "",
            "const it = ids();",
            "it.next();  // { value: 1, done: false }",
            "it.next();  // { value: 2, done: false }",
        ];
        const view = (line, state, n, out) =>
            codeHTML(src, line === null ? {} : { [line]: state }) +
            panesHTML([
                { title: "generator state", items: [{ text: state === "is-cmp" ? "suspended" : "running", cls: state === "is-cmp" ? "is-cmp" : "is-act" }, { text: `n = ${n}`, cls: "is-done" }] },
                { title: "yielded", items: out, empty: "nothing yet" },
            ]);
        const f = [];
        f.push({ stage: codeHTML(src, { 7: "is-act" }) + panesHTML([{ title: "generator state", items: [{ text: "created, not started", cls: "is-ghost" }] }, { title: "yielded", items: [], empty: "nothing yet" }]), note: "Calling <code>ids()</code> runs <b>none</b> of the body. It returns an iterator and waits - generators are lazy by construction." });
        f.push({ stage: view(1, "is-act", "1", []), note: "The first <code>next()</code> starts the body and runs until the first <code>yield</code>." });
        f.push({ stage: view(3, "is-cmp", "2", [{ text: "{ value: 1, done: false }", cls: "is-done" }]), note: "<code>yield n++</code> hands out <code>1</code> and <b>freezes the function right here</b> - locals and the loop position preserved. The infinite <code>while</code> is harmless because it is paused." });
        f.push({ stage: view(3, "is-act", "2", [{ text: "{ value: 1, done: false }", cls: "is-cmp" }]), note: "The second <code>next()</code> resumes at the exact same line, inside the same loop iteration - no re-entry from the top." });
        f.push({ stage: view(3, "is-cmp", "3", [{ text: "{ value: 1, done: false }", cls: "is-cmp" }, { text: "{ value: 2, done: false }", cls: "is-done" }]), note: "Yields <code>2</code> and freezes again. Values are produced <b>one at a time, on demand</b> - an infinite sequence in constant memory." });
        f.push({
            stage: codeHTML(["for (const id of ids()) {", "  if (id > 3) break;   // calls it.return() - cleanup runs", "  console.log(id);", "}"], { 1: "is-out" }) + panesHTML([{ title: "printed", items: [{ text: "1", cls: "is-done" }, { text: "2", cls: "is-done" }, { text: "3", cls: "is-done" }] }]),
            note: "A generator is iterable, so <code>for…of</code> drives it. Breaking out calls <code>return()</code> on the iterator, which runs any <code>finally</code> block - that is how generators clean up.",
        });
        f.push({
            stage: codeHTML(["function* take(n, iter) {", "  for (const v of iter) {", "    if (n-- <= 0) return;", "    yield v;", "  }", "}", "", "[...take(3, ids())];  // [1, 2, 3]"], { 7: "is-done" }),
            note: "Because they compose, generators give you <b>lazy pipelines</b>: <code>take</code>, <code>map</code>, <code>filter</code> over streams that never fully exist in memory.",
        });
        f.push({
            stage: codeHTML(["for await (const chunk of response.body) {", "  process(chunk);   // async generator - one chunk at a time", "}"], { 0: "is-done" }),
            note: "<code>async function*</code> plus <code>for await…of</code> is the same idea over asynchronous sources - streaming an HTTP response or paginating an API without buffering it all.",
        });
        return f;
    },
};

/* ---- 16. Modules ---- */

VIZ["module-graph"] = {
    title: "Loading modules",
    legend: [["lg-act", "working now"], ["lg-done", "finished running"], ["lg-cmp", "loaded, not finished"], ["lg-idle", "not reached"]],
    options: [
        { value: "esm", label: "ES modules - parse, link, then evaluate" },
        { value: "cjs", label: "CommonJS - require runs the file right there" },
    ],
    build(option) {
        const mode = option || "esm";
        const S = { i: "n-idle", a: "n-act", c: "n-cmp", d: "n-done" };
        /* code: four letters for main, cart, utils, format */
        const draw = (code, caption) => {
            const st = [...code].map((k) => S[k]);
            const edge = (i) => (st[i] !== "n-idle" ? "e-act" : "e-idle");
            let s = "";
            s += boxHTML(240, 20, 160, 42, "main.js", st[0]);
            s += boxHTML(80, 110, 160, 42, "cart.js", st[1]);
            s += boxHTML(400, 110, 160, 42, "utils.js", st[2]);
            s += boxHTML(240, 190, 160, 34, "format.js", st[3]);
            s += arrowHTML(290, 64, 180, 106, edge(1));
            s += arrowHTML(350, 64, 460, 106, edge(2));
            s += arrowHTML(180, 154, 290, 186, edge(3));
            s += arrowHTML(460, 154, 350, 186, edge(3));
            s += capHTML(320, 96, caption);
            return svgHTML(640, 230, s);
        };
        const f = [];
        const step = (code, caption, note) => f.push({ stage: draw(code, caption), note });

        if (mode === "esm") {
            step("aiii", "phase 1: parse", "<code>main.js</code> is the entry. It imports <code>cart.js</code> and <code>utils.js</code>, and both import <code>format.js</code>.");
            step("caai", "read the imports", "<code>import</code> lines are static, so the engine finds them by parsing only. It then fetches and parses both files. No code has run.");
            step("ccca", "loaded once", "Both files ask for <code>format.js</code>. It is fetched once, and there is a single module record for it.");
            step("cccc", "phase 2: link", "Linking connects every import name to the <b>variable itself</b> in the exporting module, not to a copy. These are live bindings.");
            step("ccca", "phase 3: run format.js", "Now code runs, deepest dependency first. <code>format.js</code> goes first.");
            step("cacd", "run cart.js", "<code>format.js</code> is ready, so <code>cart.js</code> can run.");
            step("cdad", "run utils.js", "<code>utils.js</code> runs next. <code>format.js</code> is <b>not</b> run a second time.");
            step("addd", "run main.js", "<code>main.js</code> runs last, when everything it imports is ready.");
            f.push({
                stage: codeHTML(["import { one } from './x.js';            // static", "", "if (needed) {", "  const mod = await import('./heavy.js'); // on demand", "}"], { 3: "is-cmp" }),
                note: "The dynamic form <code>import()</code> returns a promise and may appear anywhere. It loads that part of the graph only when the line runs.",
            });
            step("dddd", "each body ran once", "<b>Conclusion.</b> ES modules build the whole graph first, then link it, then run each file once from the bottom up.");
        }
        if (mode === "cjs") {
            step("aiii", "node main.js", "<code>main.js</code> starts running straight away. Nothing else has been read yet.");
            step("caii", "require('./cart')", "<code>require</code> is a normal <b>function call</b>. <code>main.js</code> stops on that line while <code>cart.js</code> is read and run.");
            step("ccia", "cart requires format", "<code>cart.js</code> reaches its own <code>require</code>, so it pauses too and <code>format.js</code> runs.");
            step("caid", "back in cart.js", "<code>format.js</code> finishes and its <code>module.exports</code> is cached and returned. <code>cart.js</code> continues.");
            step("adid", "back in main.js", "<code>cart.js</code> finishes. <code>require</code> returns its exports, and <code>main.js</code> moves to the next line.");
            step("cdad", "require('./utils')", "Only now is <code>utils.js</code> read and run.");
            step("cdad", "format: from cache", "<code>utils.js</code> also requires <code>format.js</code>. It comes from <code>require.cache</code>: same object, the file is not run again.");
            step("addd", "main.js continues", "<code>utils.js</code> finishes and <code>main.js</code> runs its remaining lines.");
            f.push({
                stage: codeHTML(["// counter.js", "let count = 0;", "module.exports = { count, inc: () => count++ };", "", "// main.js", "const { count, inc } = require('./counter');", "inc();", "console.log(count);   // still 0"], { 7: "is-out" }),
                note: "You get ordinary values, not live bindings. <code>count</code> was copied into the object, so <code>inc()</code> cannot change what <code>main.js</code> holds. An ES module would show <code>1</code>.",
            });
            step("dddd", "run order follows the require lines", "<b>Conclusion.</b> CommonJS loads and runs a file at the moment its <code>require</code> line runs. It can be conditional, so tools cannot know the graph in advance.");
        }
        return f;
    },
};

/* ---- 17. Garbage collection ---- */

VIZ["garbage-collection"] = {
    title: "Mark and sweep - what keeps an object alive",
    legend: [["lg-act", "being marked"], ["lg-done", "reachable - kept"], ["lg-out", "unreachable - freed"], ["lg-idle", "not visited"]],
    build() {
        const W = 640;
        const H = 260;
        const draw = (st, caption) => {
            let s = "";
            s += boxHTML(30, 100, 110, 44, "root", st.root || "n-done", "globals + stack");
            s += nodeHTML(230, 60, "user", st.user || "n-idle", 26);
            s += nodeHTML(230, 180, "cache", st.cache || "n-idle", 26);
            s += nodeHTML(390, 60, "prefs", st.prefs || "n-idle", 26);
            s += nodeHTML(390, 180, "blob", st.blob || "n-idle", 26);
            s += nodeHTML(540, 120, "orphan", st.orphan || "n-idle", 26);
            s += arrowHTML(142, 112, 204, 72, st.user && st.user !== "n-idle" ? "e-act" : "e-idle");
            s += arrowHTML(142, 130, 204, 172, st.cache && st.cache !== "n-idle" ? "e-act" : "e-idle");
            s += arrowHTML(256, 60, 364, 60, st.prefs && st.prefs !== "n-idle" ? "e-act" : "e-idle");
            s += arrowHTML(256, 180, 364, 180, st.blob && st.blob !== "n-idle" ? "e-act" : "e-idle");
            if (st.showOrphanEdge) s += arrowHTML(514, 132, 416, 172, "e-idle");
            if (caption) s += capHTML(320, 240, caption);
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({ stage: draw({}, "the heap after your app has run a while"), note: "There is no <code>free()</code> in JavaScript. The collector's question is not 'is this still used?' but <b>'can this still be reached?'</b>" });
        f.push({ stage: draw({ root: "n-act" }, "start from the roots"), note: "Marking starts at the <b>roots</b>: the global object and every live stack frame - so every local variable of every function currently executing." });
        f.push({ stage: draw({ root: "n-done", user: "n-act", cache: "n-act" }, "follow every reference"), note: "Every reference from a root is followed and marked. This is a graph traversal, not reference counting - which is why <em>cycles are collected fine</em>." });
        f.push({ stage: draw({ root: "n-done", user: "n-done", cache: "n-done", prefs: "n-act", blob: "n-act" }, "and their references, transitively"), note: "The walk continues transitively. Anything a reachable object points to is also reachable." });
        f.push({ stage: draw({ root: "n-done", user: "n-done", cache: "n-done", prefs: "n-done", blob: "n-done", orphan: "n-out", showOrphanEdge: true }, "sweep: unmarked = garbage"), note: "<code>orphan</code> was never reached, so it is <b>freed</b> - along with everything only it pointed to. Note it still <em>has</em> an outgoing reference; that does not save it." });
        f.push({
            stage: draw({ root: "n-done", user: "n-done", cache: "n-out", blob: "n-out" }, "the fix: drop the reference"),
            note: "To free something, <b>make it unreachable</b>: null the field, remove it from the array, delete the map entry. That is the entire API.",
        });
        f.push({
            stage: codeHTML(["const cache = new Map();", "cache.set(user, heavyData);   // ⚠ Map holds user forever", "", "const cache = new WeakMap();", "cache.set(user, heavyData);   // ✓ dies with user"], { 1: "is-out", 4: "is-done" }) + draw({ root: "n-done", user: "n-done", cache: "n-done", blob: "n-out" }),
            note: "<b>Leak #1 - the cache that never forgets.</b> A <code>Map</code> key is a strong reference. <code>WeakMap</code>/<code>WeakSet</code> hold keys weakly, so an entry vanishes when nothing else references the key.",
        });
        f.push({
            stage: codeHTML(["el.addEventListener('scroll', onScroll);", "// el removed from the DOM, listener never removed", "// → the closure, and everything it captured, stays alive"], { 0: "is-out" }),
            note: "<b>Leak #2 - the forgotten listener.</b> The handler is referenced by the event target, and it captures its whole enclosing scope. Always pair <code>addEventListener</code> with removal (or pass an <code>AbortSignal</code>).",
        });
        f.push({
            stage: codeHTML(["setInterval(tick, 1000);   // never cleared → runs forever", "let rows = [];             // module-level array that only grows"], { 0: "is-out", 1: "is-out" }),
            note: "<b>Leaks #3 and #4:</b> uncleared timers and ever-growing module-level collections. Every leak is the same shape - a reference from a root that you forgot to drop.",
        });
        return f;
    },
};

/* ---- 18. Debounce and throttle ---- */

VIZ["debounce-throttle"] = {
    title: "Taming a burst of events",
    legend: [["lg-act", "event fired"], ["lg-done", "handler runs"], ["lg-out", "dropped or cancelled"], ["lg-idle", "not yet"]],
    options: [
        { value: "raw", label: "No control - one handler call per event" },
        { value: "debounce", label: "Debounce - wait until it goes quiet" },
        { value: "throttle", label: "Throttle - at most once per interval" },
    ],
    build(option) {
        const mode = option || "raw";
        const END = 1200;
        const events = [50, 120, 180, 240, 550, 620, 900];
        const ticks = [0, 300, 600, 900, 1200].map((t) => ({ at: t / END, label: `${t}ms` }));
        const f = [];
        /* now in ms; calls = handler run times; dropped = event times that never run;
           timer = [from, to, label] for a pending timer or a closed gate */
        const step = (now, calls, note, dropped = [], timer = null) => {
            const lanes = [
                { label: "keystrokes", marks: events.map((e) => ({ at: e / END, label: "", state: e > now ? "n-idle" : dropped.includes(e) ? "n-out" : "n-act" })) },
                { label: "handler", marks: calls.map((c) => ({ at: c / END, label: "", state: "n-done" })) },
            ];
            if (mode !== "raw") lanes.push({ label: mode === "debounce" ? "timer" : "gate shut", marks: timer ? [{ at: timer[0] / END, width: (timer[1] - timer[0]) / END, label: timer[2] || "", state: "n-cmp" }] : [] });
            f.push({ stage: timelineHTML(640, lanes, ticks, now / END), note });
        };

        if (mode === "raw") {
            step(0, [], "A user types seven characters: four quickly, then two, then one. Each dot is one input event.");
            step(50, [50], "At 50 ms the first key fires. The handler runs, for example by sending a search request.");
            step(120, [50, 120], "At 120 ms the second key runs it again, probably before the first request has answered.");
            step(180, [50, 120, 180], "Third key, third request. The first two are already out of date.");
            step(240, events.slice(0, 4), "By 240 ms there are <b>four</b> calls, for one short word.");
            step(620, events.slice(0, 6), "The second burst adds two more.");
            step(900, events, "Seven events, <b>seven</b> handler calls.");
            f.push({ stage: panesHTML([{ title: "Debounce when", items: [{ text: "search as you type", cls: "is-done" }, { text: "autosave", cls: "is-done" }, { text: "after a resize ends", cls: "is-done" }] }, { title: "Throttle when", items: [{ text: "scroll position", cls: "is-cmp" }, { text: "mouse move", cls: "is-cmp" }, { text: "progress updates", cls: "is-cmp" }] }]), note: "There are two cures. Debounce cares about the <em>end</em> of a burst. Throttle cares about a <em>steady rate</em> during it." });
            step(1200, events, "<b>Conclusion.</b> With no control, the work grows with the number of events. That wastes requests and can make the page stutter.");
        }
        if (mode === "debounce") {
            step(0, [], "Rule: run the handler only after <b>200 ms of silence</b>.");
            step(50, [], "The key at 50 ms runs nothing. It starts a timer that would fire at 250 ms.", [], [50, 250]);
            step(120, [], "The key at 120 ms <b>cancels</b> that timer and starts a new one for 320 ms.", [50], [120, 320]);
            step(240, [], "The keys at 180 and 240 ms do the same. The timer now ends at 440 ms.", [50, 120, 180], [240, 440]);
            step(440, [440], "Silence until 440 ms, so the handler runs <b>once</b>, with the latest text.", [50, 120, 180]);
            step(550, [440], "A new burst starts at 550 ms with a fresh timer, ending at 750 ms.", [50, 120, 180], [550, 750]);
            step(820, [440, 820], "The key at 620 ms restarts it. After 200 ms of quiet it fires at 820 ms.", [50, 120, 180, 550]);
            step(900, [440, 820], "The last key, at 900 ms, starts one more timer, ending at 1100 ms.", [50, 120, 180, 550], [900, 1100]);
            step(1100, [440, 820, 1100], "At 1100 ms it fires. Seven events gave <b>three</b> calls.", [50, 120, 180, 550]);
            f.push({
                stage: codeHTML(["const debounce = (fn, ms) => {", "  let t;", "  return (...args) => {", "    clearTimeout(t);", "    t = setTimeout(() => fn(...args), ms);", "  };", "};"], { 3: "is-out", 4: "is-act" }),
                note: "<b>Conclusion.</b> Debounce is one timer that every event restarts. You get the final value, at the price of a short delay.",
            });
        }
        if (mode === "throttle") {
            step(0, [], "Rule: run at most <b>once every 250 ms</b>. The gate starts open.");
            step(50, [50], "The key at 50 ms runs the handler <b>at once</b> and shuts the gate until 300 ms.", [], [50, 300]);
            step(120, [50], "The key at 120 ms finds the gate shut and is <b>dropped</b>.", [120], [50, 300]);
            step(240, [50], "The keys at 180 and 240 ms are dropped too. The gate still opens at 300 ms: its time is <b>not</b> extended.", [120, 180, 240], [50, 300]);
            step(400, [50], "At 300 ms the gate opens. Nothing runs by itself, it just waits for the next event.", [120, 180, 240]);
            step(550, [50, 550], "The key at 550 ms runs at once and shuts the gate until 800 ms.", [120, 180, 240], [550, 800]);
            step(620, [50, 550], "The key at 620 ms is dropped.", [120, 180, 240, 620], [550, 800]);
            step(900, [50, 550, 900], "The key at 900 ms finds the gate open and runs. Seven events gave <b>three</b> calls.", [120, 180, 240, 620], [900, 1150]);
            f.push({
                stage: codeHTML(["const throttle = (fn, ms) => {", "  let last = 0;", "  return (...args) => {", "    const now = Date.now();", "    if (now - last < ms) return;   // gate is shut", "    last = now;", "    fn(...args);", "  };", "};"], { 4: "is-out", 6: "is-done" }),
                note: "This simple version loses the dropped values. If the last one matters, add one extra call at the end of the interval.",
            });
            step(1200, [50, 550, 900], "<b>Conclusion.</b> Throttle gives a steady rate <em>during</em> a burst. Debounce gives one call <em>after</em> it.", [120, 180, 240, 620]);
        }
        return f;
    },
};

/* ---- 19. DOM events ---- */

VIZ["dom-events"] = {
    title: "An event travelling through the DOM",
    legend: [["lg-act", "current phase"], ["lg-done", "handler fired"], ["lg-cmp", "passed through"], ["lg-idle", "idle"]],
    build() {
        const W = 620;
        const H = 300;
        const rows = [
            { y: 20, label: "window" },
            { y: 76, label: "document" },
            { y: 132, label: "ul#list  (delegated handler)" },
            { y: 188, label: "li" },
            { y: 244, label: "button  ← clicked" },
        ];
        const draw = (states, side) => {
            let s = "";
            rows.forEach((r, i) => {
                const w = 300 - i * 20;
                s += boxHTML(160 + i * 10, r.y, w, 40, r.label, states[i] || "n-idle");
            });
            if (side) s += capHTML(60, side.y, side.text, "start");
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({ stage: draw([]), note: "You click the button. The event does <b>not</b> start there - it starts at the top and travels down." });
        f.push({ stage: draw(["n-act"], { y: 45, text: "1. capture ↓" }), note: "<b>Capture phase.</b> The event descends from <code>window</code>. Only handlers registered with <code>{ capture: true }</code> fire here - which is why most people never see this phase." });
        f.push({ stage: draw(["n-cmp", "n-act"], { y: 101, text: "capture ↓" }), note: "Down through <code>document</code>. Capture is the phase to use when you want to see an event <em>before</em> the element that was clicked." });
        f.push({ stage: draw(["n-cmp", "n-cmp", "n-act"], { y: 157, text: "capture ↓" }), note: "Past the list. A capturing listener here could <code>stopPropagation()</code> and the button would never learn it was clicked." });
        f.push({ stage: draw(["n-cmp", "n-cmp", "n-cmp", "n-cmp", "n-done"], { y: 269, text: "2. target" }), note: "<b>Target phase.</b> The event reaches the deepest element. <code>event.target</code> is this button - and it stays this button for the whole journey." });
        f.push({ stage: draw(["n-cmp", "n-cmp", "n-cmp", "n-act", "n-done"], { y: 213, text: "3. bubble ↑" }), note: "<b>Bubble phase.</b> Now it climbs back up, firing ordinary listeners on each ancestor in turn." });
        f.push({ stage: draw(["n-cmp", "n-cmp", "n-done", "n-cmp", "n-done"], { y: 157, text: "bubble ↑ - handler fires" }), note: "The single listener on <code>ul#list</code> fires, even though nobody clicked the <code>ul</code>. <b>That is event delegation</b> - one listener for a thousand rows, and it keeps working for rows added later." });
        f.push({
            stage: draw(["n-cmp", "n-cmp", "n-done", "n-cmp", "n-done"]) + codeHTML(["list.addEventListener('click', (e) => {", "  const row = e.target.closest('li');   // where the click came from", "  if (!row) return;                     // clicked the padding", "  select(row.dataset.id);", "});"], { 1: "is-act" }),
            note: "<code>e.target</code> is what was clicked; <code>e.currentTarget</code> is the element holding the listener. <code>closest()</code> bridges the two.",
        });
        f.push({
            stage: panesHTML([{ title: "stopPropagation()", items: [{ text: "halts the journey", cls: "is-out" }, { text: "breaks delegation above you", cls: "is-out" }] }, { title: "preventDefault()", items: [{ text: "cancels the browser action", cls: "is-cmp" }, { text: "event keeps travelling", cls: "is-cmp" }] }, { title: "Not everything bubbles", items: [{ text: "focus, blur, scroll ✗", cls: "is-out" }, { text: "focusin, focusout ✓", cls: "is-done" }] }]),
            note: "<b>The two are unrelated</b> and constantly confused. <code>preventDefault</code> stops the <em>default behaviour</em> (following a link, submitting a form); <code>stopPropagation</code> stops <em>other handlers</em> from ever seeing the event.",
        });
        return f;
    },
};

/* 20. Proxy & Reflect — intercepting property reads and writes */
VIZ["proxy-trap"] = {
    title: "Proxy & Reflect — intercepting object operations",
    legend: [["lg-act", "trap running"], ["lg-cmp", "validating"], ["lg-done", "forwarded"], ["lg-out", "rejected"]],
    options: [
        { value: "validate", label: "Validation trap" },
        { value: "reactive", label: "Reactive get/set" },
    ],
    build(option = "validate") {
        const W = 620;
        const H = 220;
        const draw = (st, eSt, sub, cap) => {
            let s = "";
            s += boxHTML(24, 70, 130, 62, "Caller", st.caller || "n-idle", sub.caller || "proxy.age = ...");
            s += boxHTML(220, 56, 175, 90, "Proxy Handler", st.proxy || "n-idle", sub.proxy || "get / set traps");
            s += boxHTML(462, 70, 134, 62, "Target Object", st.target || "n-idle", sub.target || "{ age: 30 }");
            s += arrowHTML(154, 101, 220, 101, eSt.e1 || "e-idle");
            s += arrowHTML(395, 101, 462, 101, eSt.e2 || "e-idle");
            if (cap) s += capHTML(310, 192, cap, "middle");
            return svgHTML(W, H, s);
        };
        const f = [];
        if (option === "reactive") {
            f.push({ stage: draw({}, {}, { caller: "const p = reactive(s)", proxy: "get / set traps", target: "{ count: 0 }" }), note: "A reactive framework wraps a plain state object in a <code>Proxy</code> so reads track dependencies and writes trigger re-renders." });
            f.push({ stage: draw({ caller: "n-act", proxy: "n-idle", target: "n-idle" }, { e1: "e-act" }, { caller: "effect reads p.count", proxy: "get(t, 'count', r)", target: "{ count: 0 }" }), note: "An effect evaluates <code>p.count</code>. The operation hits the <code>Proxy</code> first instead of touching the target directly." });
            f.push({ stage: draw({ caller: "n-idle", proxy: "n-act", target: "n-idle" }, { e1: "e-done", e2: "e-act" }, { caller: "waiting", proxy: "track('count') + Reflect.get", target: "{ count: 0 }" }, "deps['count'].add(activeEffect)"), note: "The <code>get</code> trap records the active effect as a subscriber of <code>'count'</code>, then forwards the read via <code>Reflect.get(t, prop, receiver)</code>." });
            f.push({ stage: draw({ caller: "n-done", proxy: "n-done", target: "n-done" }, { e1: "e-done", e2: "e-done" }, { caller: "got 0", proxy: "returned 0", target: "{ count: 0 }" }), note: "The caller receives <code>0</code> — completely unaware that dependency tracking happened transparently." });
            f.push({ stage: draw({ caller: "n-act", proxy: "n-cmp", target: "n-idle" }, { e1: "e-act" }, { caller: "p.count = 1", proxy: "set(t, 'count', 1, r)", target: "{ count: 0 }" }), note: "Later, user code writes <code>p.count = 1</code>. The <code>set</code> trap intercepts the assignment." });
            f.push({ stage: draw({ caller: "n-idle", proxy: "n-act", target: "n-done" }, { e1: "e-done", e2: "e-act" }, { caller: "done", proxy: "Reflect.set -> true", target: "{ count: 1 }" }, "trigger('count') -> re-run subscribers"), note: "<code>Reflect.set</code> updates the target to <code>1</code>, then the trap notifies every subscriber of <code>'count'</code>." });
            f.push({ stage: draw({ caller: "n-done", proxy: "n-done", target: "n-done" }, { e1: "e-done", e2: "e-done" }, { caller: "UI updated", proxy: "transparent layer", target: "{ count: 1 }" }), note: "<b>Conclusion.</b> Pairing <code>Proxy</code> traps with <code>Reflect</code> forwarding preserves receiver binding (<code>this</code> in getters) while adding invisible cross-cutting behaviour." });
            return f;
        }
        f.push({ stage: draw({}, {}, { caller: "proxy.age = ...", proxy: "set(t, k, v, r)", target: "{ age: 30 }" }), note: "A validation <code>Proxy</code> sits in front of a plain target object. Every property write passes through the <code>set</code> trap." });
        f.push({ stage: draw({ caller: "n-act" }, { e1: "e-act" }, { caller: "proxy.age = 31", proxy: "set(t, 'age', 31, r)", target: "{ age: 30 }" }), note: "Valid write: caller sets <code>proxy.age = 31</code>." });
        f.push({ stage: draw({ proxy: "n-cmp" }, { e1: "e-done" }, { caller: "proxy.age = 31", proxy: "typeof 31 === 'number' ✓", target: "{ age: 30 }" }, "check: integer >= 0 -> pass"), note: "The <code>set</code> trap inspects the incoming value before the target is ever mutated." });
        f.push({ stage: draw({ proxy: "n-done", target: "n-done" }, { e1: "e-done", e2: "e-done" }, { caller: "ok", proxy: "Reflect.set -> true", target: "{ age: 31 }" }), note: "Validation succeeds, so the trap delegates to <code>Reflect.set(t, k, v, r)</code>, which updates the target and returns <code>true</code>." });
        f.push({ stage: draw({ caller: "n-act" }, { e1: "e-act" }, { caller: "proxy.age = -5", proxy: "set(t, 'age', -5, r)", target: "{ age: 31 }" }), note: "Invalid write: caller tries <code>proxy.age = -5</code>." });
        f.push({ stage: draw({ proxy: "n-out", target: "n-idle" }, { e1: "e-act" }, { caller: "RangeError thrown!", proxy: "v < 0 -> throw RangeError", target: "{ age: 31 } (unchanged)" }, "target never saw -5"), note: "The trap rejects <code>-5</code> and throws a <code>RangeError</code>. The target object remains untouched at <code>{ age: 31 }</code>." });
        f.push({ stage: draw({ caller: "n-done", proxy: "n-done", target: "n-done" }, { e1: "e-done", e2: "e-done" }, { caller: "invariant safe", proxy: "gatekeeper", target: "{ age: 31 }" }), note: "<b>Conclusion.</b> A <code>Proxy</code> enforces invariants on every property access — including dynamic keys that getters/setters cannot anticipate." });
        return f;
    },
};

/* 21. Web Workers — main thread vs off-thread parallelism */
VIZ["web-worker"] = {
    title: "Web Workers — keeping the main thread responsive",
    legend: [["lg-act", "running"], ["lg-cmp", "copying / transferring"], ["lg-done", "responsive / done"], ["lg-out", "blocked or unusable"]],
    options: [
        { value: "worker", label: "Offload to Worker" },
        { value: "transfer", label: "Transferable (zero-copy)" },
    ],
    build(option = "transfer") {
        const f = [];
        /* each column is a list of [text, cls] */
        const step = (titles, cols, note) =>
            f.push({ stage: panesHTML(titles.map((title, i) => ({ title, items: cols[i].map(([text, cls]) => ({ text, cls })), empty: "nothing" }))), note });

        if (option === "worker") {
            const t = ["Main thread (UI)", "Messages", "Worker thread"];
            const go = (a, b, c, note) => step(t, [a, b, c], note);
            go([["click: analyse big file", "is-act"], ["painting frames", "is-done"]], [], [], "A click asks for a heavy job: 400 ms of pure calculation. One frame at 60 fps has only about 16 ms.");
            go([["heavy loop: 400 ms", "is-out"], ["clicks wait", "is-out"], ["no frames painted", "is-out"]], [], [], "Without a worker the loop runs on the main thread. The page freezes until it ends.");
            go([["new Worker('worker.js')", "is-act"]], [], [["starting", "is-act"]], "The fix: start a worker. It is a separate thread with its own memory and event loop, and no access to the DOM.");
            go([["postMessage(data)", "is-act"]], [["copy of data →", "is-cmp"]], [["waiting", ""]], "<code>postMessage</code> makes a structured clone of the data and sends it. The two threads share no ordinary objects.");
            go([["free again", "is-done"]], [], [["onmessage: loop starts", "is-act"]], "The call returns at once. The worker receives the message and starts the loop.");
            go([["painting frames", "is-done"], ["click handled", "is-done"], ["animation smooth", "is-done"]], [], [["calculating...", "is-act"]], "For those 400 ms both threads run. The page keeps painting and responding.");
            go([["free", "is-done"]], [["← copy of result", "is-cmp"]], [["postMessage(result)", "is-act"]], "The worker sends the result back the same way, as a copy.");
            go([["onmessage(e)", "is-act"], ["update the DOM", "is-done"]], [], [["waiting for more", "is-done"]], "The main thread gets the message as a normal event and updates the page. Only this thread may touch the DOM.");
            go([["UI: free all along", "is-done"]], [["data: copied, not shared", "is-done"]], [["CPU work done here", "is-done"]], "<b>Conclusion.</b> Move heavy calculation to a worker. The job takes about as long, but the page stays responsive.");
            return f;
        }
        const t = ["Main thread", "Transfer", "Worker thread"];
        const go = (a, b, c, note) => step(t, [a, b, c], note);
        go([["buf: 32 MB", "is-done"]], [], [["no buffer", ""]], "The main thread has a 32 MB <code>ArrayBuffer</code> (<code>byteLength</code> 33,554,432) that the worker must process.");
        go([["postMessage(buf)", "is-act"]], [["copying 32 MB", "is-cmp"]], [], "A plain <code>postMessage(buf)</code> clones it: every byte is copied.");
        go([["buf: 32 MB", "is-cmp"]], [["cost grows with size", "is-out"]], [["copy: 32 MB", "is-cmp"]], "Now 64 MB are in use, and the copy took time on the sending thread.");
        go([["postMessage(buf, [buf])", "is-act"]], [], [["no buffer", ""]], "Instead, list the buffer in the <b>transfer list</b>, the second argument.");
        go([["giving up buf", "is-act"]], [["ownership moves →", "is-cmp"], ["no bytes copied", "is-done"]], [["receiving", "is-act"]], "The memory block itself changes owner. This takes the same short time for 32 KB or 32 MB.");
        go([["buf.byteLength → 0", "is-out"]], [["done", "is-done"]], [["e.data: 32 MB", "is-done"]], "The sender's <code>buf</code> is now <b>detached</b>: its length is 0.");
        go([["cannot read or write buf", "is-out"]], [], [["only owner", "is-done"]], "Only one thread can reach the bytes at a time, so there can be no data race.");
        go([["result received", "is-done"]], [["← postMessage(out, [out])", "is-cmp"]], [["out.byteLength → 0", "is-out"]], "The worker can transfer the result back in the same way. Then its side is detached.");
        go([["one owner at a time", "is-done"]], [["move, not copy", "is-done"]], [["no extra memory", "is-done"]], "<b>Conclusion.</b> Transfer large buffers: it is fast and saves memory. Do not use the buffer again on the side that sent it.");
        return f;
    },
};
/* ---- 22. Order in which a derived object is built ---- */
VIZ["class-init-order"] = {
    title: "new Child(): what runs first?",
    legend: [["lg-act", "running now"], ["lg-done", "already set"], ["lg-out", "not set yet"]],
    build() {
        const src = ["class Base {", "  id = 1;", "  constructor() { this.describe(); }", "}", "class Child extends Base {", "  label = 'ready';", "  constructor() {", "    super();", "    this.extra = true;", "  }", "  describe() { log(this.label); }", "}", "new Child();"];
        const f = (lines, items, note) => ({
            stage: `<div class="vstack">${codeHTML(src, lines)}${panesHTML([{ title: "The new object", items, empty: "does not exist yet" }])}</div>`,
            note,
        });
        const id = { text: "id: 1", cls: "is-done" };
        const label = { text: "label: 'ready'", cls: "is-done" };
        return [
            f({ 12: "is-act" }, [], "<code>new Child()</code> calls the constructor of <code>Child</code>. There is no <code>this</code> yet."),
            f({ 7: "is-act" }, [], "The first thing it must do is call <code>super()</code>, which goes up to <code>Base</code>."),
            f({ 1: "is-act" }, [{ text: "id: 1", cls: "is-act" }], "The object is created, and the <b>fields of Base</b> are set first."),
            f({ 2: "is-act" }, [id, { text: "label: undefined", cls: "is-out" }], "Next, the constructor body of <code>Base</code> runs. It calls <code>this.describe()</code>, and the object is a <code>Child</code>, so the child's version runs."),
            f({ 10: "is-out" }, [id, { text: "label: undefined", cls: "is-out" }], "The trap: <code>label</code> is not set yet, so this prints <code>undefined</code>."),
            f({ 5: "is-act" }, [id, { text: "label: 'ready'", cls: "is-act" }], "Only when <code>super()</code> returns are the <b>fields of Child</b> set."),
            f({ 8: "is-act" }, [id, label, { text: "extra: true", cls: "is-act" }], "Finally the rest of the child's constructor runs."),
            f({ 12: "is-done" }, [id, label, { text: "extra: true", cls: "is-done" }], "<b>Conclusion.</b> The order is: parent fields, parent constructor, child fields, child constructor. So never call a method that can be overridden from a constructor."),
        ];
    },
};

/* ---- 23. Lazy iterator helpers vs eager array methods ---- */
VIZ["iterator-helpers"] = {
    title: "filter → map → take(2): one item at a time, or one step at a time?",
    legend: [["lg-act", "working on"], ["lg-done", "in the result"], ["lg-out", "filtered out"], ["lg-idle", "not touched"]],
    options: [
        { value: "lazy", label: "Iterator helpers (lazy)" },
        { value: "eager", label: "Array methods (eager)" },
    ],
    build(option) {
        const src = [1, 2, 3, 4, 5, 6];
        const f = (a, b, c, d, note) => ({
            stage: panesHTML([
                { title: "Source", items: src.map((n) => ({ text: String(n), cls: a[n] || "" })) },
                { title: "filter: even?", items: b, empty: "nothing" },
                { title: "map: n × n", items: c, empty: "nothing" },
                { title: "take(2)", items: d, empty: "nothing" },
            ]),
            note,
        });
        const it = (text, cls) => ({ text, cls });
        const four = it("4", "is-done");
        const sixteen = it("16", "is-done");
        if (option === "eager") {
            const all = (n) => Object.fromEntries(src.filter((v) => v <= n).map((v) => [v, "is-act"]));
            const evens = [it("2"), it("4"), it("6")];
            return [
                f({}, [], [], [], "<code>src.filter(...).map(...).slice(0, 2)</code> finishes each step for <b>all</b> items before the next step starts."),
                f(all(2), [it("2", "is-done")], [], [], "<code>filter</code> starts. It rejects <code>1</code> and keeps <code>2</code> in a new array."),
                f(all(4), [it("2", "is-done"), it("4", "is-done")], [], [], "It does not pass <code>2</code> on. It goes to <code>3</code> and <code>4</code> first."),
                f(all(6), [it("2", "is-done"), it("4", "is-done"), it("6", "is-done")], [], [], "After all 6 checks, the first new array is complete: <code>[2, 4, 6]</code>."),
                f({}, evens, [it("4", "is-act")], [], "Only now does <code>map</code> start, on that array."),
                f({}, evens, [it("4", "is-done"), it("16", "is-done"), it("36", "is-act")], [], "<code>map</code> builds a second array. It also computes <code>36</code>, which nobody needs."),
                f({}, [], [it("4"), it("16"), it("36", "is-out")], [four, sixteen], "<code>slice(0, 2)</code> builds a third array with two items and leaves <code>36</code> behind."),
                f({ 5: "is-out", 6: "is-out" }, [], [], [four, sixteen], "Compare: <code>5</code> and <code>6</code> were checked, and <code>6</code> was even squared, for nothing. An endless source would never finish the first step."),
                f({}, [], [], [four, sixteen], "<b>Conclusion.</b> Array methods are fine for normal lists, but they do all the work and build a new array at every step."),
            ];
        }
        return [
            f({}, [], [], [], "<code>numbers().filter(...).map(...).take(2)</code> has been written. Nothing has run yet: the helpers only describe the work."),
            f({ 1: "is-act" }, [], [], [], "<code>toArray()</code> asks for a value. The request goes up the chain, and the source makes <code>1</code>."),
            f({ 1: "is-out" }, [it("1 → no", "is-out")], [], [], "The filter rejects <code>1</code>, so it goes no further. The filter asks for the next one."),
            f({ 1: "is-out", 2: "is-act" }, [it("2 → yes", "is-done")], [], [], "The source makes <code>2</code>, and it passes the filter."),
            f({ 1: "is-out", 2: "is-done" }, [], [it("4", "is-act")], [four], "<code>2</code> goes through the <b>whole</b> chain at once. First result: <code>4</code>."),
            f({ 1: "is-out", 2: "is-done", 3: "is-act" }, [it("3 → no", "is-out")], [], [four], "Only now is <code>3</code> made. It is rejected."),
            f({ 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-act" }, [it("4 → yes", "is-done")], [], [four], "<code>4</code> is made and passes the filter."),
            f({ 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-done" }, [], [it("16", "is-act")], [four, sixteen], "It becomes <code>16</code>, the second result. <code>take(2)</code> is now full."),
            f({ 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-done" }, [], [], [four, sixteen], "<code>take</code> closes the source. <code>5</code> and <code>6</code> are <b>never made</b>."),
            f({}, [], [], [four, sixteen], "<b>Conclusion.</b> Lazy helpers move one item at a time, build no middle arrays and stop early. So they work even on an endless source."),
        ];
    },
};

/* ---- 24. A late response overwrites a newer one ---- */
VIZ["stale-fetch"] = {
    title: "Search box: the slow old answer against the fast new one",
    legend: [["lg-act", "request in progress"], ["lg-done", "answer shown"], ["lg-out", "wrong or cancelled"]],
    options: [
        { value: "bug", label: "Without cancelling" },
        { value: "fix", label: "With AbortController" },
    ],
    build(option) {
        const fixed = option === "fix";
        const ticks = [{ at: 0, label: "0" }, { at: 0.25, label: "100ms" }, { at: 0.5, label: "200ms" }, { at: 0.75, label: "300ms" }, { at: 1, label: "400ms" }];
        const bar = (at, width, label, state) => [{ at, width, label, state }];
        const f = (now, first, second, box, screen, cls, note) => ({
            stage: `<div class="vstack">${timelineHTML(640, [{ label: "\"ja\"", marks: first }, { label: "\"java\"", marks: second }], ticks, now)}${panesHTML([
                { title: "Search box", items: box ? [{ text: box }] : [], empty: "empty" },
                { title: "Result list", items: screen ? [{ text: screen, cls }] : [], empty: "nothing yet" },
            ])}</div>`,
            note,
        });
        const run1 = (w) => bar(0.05, w, "waiting", "n-act");
        const run2 = (w) => bar(0.25, w, "waiting", "n-act");
        const done2 = bar(0.25, 0.25, "done", "n-done");
        const start = [
            f(0, [], [], "", "", "", "A search box sends a request while the user types. Watch two requests."),
            f(0.1, run1(0.05), [], "ja", "", "", "At about 20 ms the user has typed <code>ja</code>. Request 1 starts, and this one will be slow."),
            f(0.2, run1(0.15), [], "ja", "", "", "After 80 ms there is still no answer. The user keeps typing."),
        ];
        if (fixed) {
            const dead = bar(0.05, 0.2, "aborted", "n-out");
            return [
                ...start,
                f(0.25, dead, [], "java", "", "", "The text becomes <code>java</code>. First, <code>controller.abort()</code> cancels request 1."),
                f(0.3, dead, run2(0.05), "java", "", "", "Then a <b>new</b> <code>AbortController</code> is made, and request 2 starts with its signal."),
                f(0.35, dead, run2(0.1), "java", "", "", "Request 1's promise rejects with an <code>AbortError</code>. The code catches it and ignores it on purpose."),
                f(0.5, dead, done2, "java", "results for java", "is-done", "At 200 ms request 2 answers. The list matches the box."),
                f(0.9, dead, done2, "java", "results for java", "is-done", "Request 1 can no longer deliver anything, so the right results stay."),
                f(1, dead, done2, "java", "results for java", "is-done", "<b>Conclusion.</b> Abort the previous request before you start a new one. The screen stays correct and no bandwidth is wasted."),
            ];
        }
        return [
            ...start,
            f(0.25, run1(0.2), run2(0.04), "java", "", "", "The text becomes <code>java</code>. Request 2 starts while request 1 is still running."),
            f(0.35, run1(0.3), run2(0.1), "java", "", "", "Two requests are in the air. Nothing says they will answer in the order they were sent."),
            f(0.5, run1(0.45), done2, "java", "results for java", "is-done", "Request 2 is faster and answers at 200 ms. The list is right, for now."),
            f(0.75, run1(0.7), done2, "java", "results for java", "is-done", "Request 1 is still pending. Its code will write to the list whenever it arrives."),
            f(0.9, bar(0.05, 0.85, "done, too late", "n-out"), done2, "java", "results for ja", "is-out", "Request 1 arrives last and <b>overwrites</b> them. The box says <code>java</code>, but the list shows results for <code>ja</code>."),
            f(1, bar(0.05, 0.85, "done, too late", "n-out"), done2, "java", "results for ja", "is-out", "<b>Conclusion.</b> The last answer wins, not the last question. This bug is rare on a fast network and common on a slow one."),
        ];
    },
};

/* ---- 25. Stream backpressure ---- */
VIZ["stream-backpressure"] = {
    title: "pipeline(): a fast reader and a slow writer",
    legend: [["lg-act", "moving"], ["lg-cmp", "in the buffer"], ["lg-done", "written"], ["lg-out", "paused or too full"]],
    options: [
        { value: "stream", label: "Stream with backpressure" },
        { value: "all", label: "readFile: everything at once" },
    ],
    build(option) {
        const f = (file, buffer, out, note, state = "") => ({
            stage: panesHTML([
                { title: `Still on disk${state ? ` (${state})` : ""}`, items: file, empty: "all read" },
                { title: "Memory", items: buffer, empty: "empty" },
                { title: "Written by slow writer", items: out, empty: "nothing yet" },
            ]),
            note,
        });
        const c = (nums, cls = "") => nums.map((n) => ({ text: `chunk ${n}`, cls }));
        const done = (nums) => c(nums, "is-done");
        if (option === "all") {
            return [
                f(c([1, 2, 3, 4, 5]), [], [], "Copy a log file of five chunks with <code>await readFile()</code> and then write it."),
                f(c([2, 3, 4, 5]), c([1], "is-act"), [], "Reading begins. Nothing can be written yet: you get the data only when all of it has been read.", "reading"),
                f(c([4, 5]), c([1, 2, 3], "is-cmp"), [], "Every chunk that is read stays in memory.", "reading"),
                f([], c([1, 2, 3, 4, 5], "is-cmp"), [], "Now the whole file is in memory, and only now does <code>readFile</code> resolve.", "done"),
                f([], c([1, 2, 3, 4, 5], "is-out"), [], "With a 5 GB file this would need 5 GB at once. The process can fail right here.", "done"),
                f([], c([1, 2, 3, 4, 5], "is-cmp"), done([1]), "Writing starts. The slow writer gets chunk 1 out.", "done"),
                f([], c([1, 2, 3, 4, 5], "is-cmp"), done([1, 2, 3]), "The data stays in memory while the writer works through it.", "done"),
                f([], [], done([1, 2, 3, 4, 5]), "All chunks are written, and the memory can be freed.", "done"),
                f([], [], done([1, 2, 3, 4, 5]), "<b>Conclusion.</b> <code>readFile</code> is simple and right for small files. Its memory use grows with the size of the file.", "done"),
            ];
        }
        return [
            f(c([1, 2, 3, 4, 5]), [], [], "The same file, copied with <code>pipeline()</code>. In this picture the buffer limit is two chunks."),
            f(c([2, 3, 4, 5]), c([1], "is-act"), [], "The reader puts chunk 1 into memory, and the writer starts on it at once.", "reading"),
            f(c([3, 4, 5]), c([1, 2], "is-cmp"), [], "The reader is faster: chunk 2 arrives before chunk 1 is written. The buffer is now <b>full</b>.", "reading"),
            f(c([3, 4, 5], "is-out"), c([1, 2], "is-out"), [], "<b>Backpressure:</b> the writer's <code>write()</code> returned <code>false</code>, so <code>pipeline</code> pauses the reader.", "paused"),
            f(c([3, 4, 5], "is-out"), c([2], "is-act"), done([1]), "The writer finishes chunk 1 and moves to chunk 2. The reader waits for the buffer to drain.", "paused"),
            f(c([3, 4, 5]), [], done([1, 2]), "The buffer is empty. The writer emits <code>drain</code>, and the reader resumes.", "resumed"),
            f(c([5]), c([3, 4], "is-cmp"), done([1, 2]), "The reader fills the buffer again, and it will pause again in the same way.", "paused"),
            f([], c([5], "is-act"), done([1, 2, 3, 4]), "The last chunk is read once there is room.", "done"),
            f([], [], done([1, 2, 3, 4, 5]), "All five chunks are written. Memory never held more than two.", "done"),
            f([], [], done([1, 2, 3, 4, 5]), "<b>Conclusion.</b> A stream keeps memory small for any file size. The slowest part sets the speed.", "done"),
        ];
    },
};

/* ---- 26. From source text to machine code (Basic topic 1) ---- */
VIZ["jit-pipeline"] = {
    title: "What the engine does with add() before and while it runs",
    legend: [["lg-act", "happening now"], ["lg-cmp", "bytecode"], ["lg-done", "fast machine code"], ["lg-out", "thrown away"]],
    build() {
        const src = [
            "function add(a, b) {",
            "  return a + b;",
            "}",
            "",
            "for (let i = 0; i < 10000; i++) add(i, 1);",
            "add('1', 2);",
        ];
        const view = (marks, stage, form, seen) =>
            codeHTML(src, marks) +
            panesHTML([
                { title: "Engine stage", items: [stage] },
                { title: "add() exists as", items: form, empty: "text only" },
                { title: "What the engine has seen", items: seen, empty: "nothing yet" },
            ]);
        const text = { text: "source text" };
        const tree = { text: "syntax tree", cls: "is-act" };
        const byte = (cls = "is-cmp") => ({ text: "bytecode", cls });
        const f = [];
        f.push({
            stage: view({}, { text: "1. file loaded" }, [], []),
            note: "The engine receives the file as plain <b>text</b>. Not one line has run yet. Four things happen to <code>add</code> before it is fast.",
        });
        f.push({
            stage: view({ 0: "is-act", 1: "is-act", 2: "is-act", 4: "is-act", 5: "is-act" }, { text: "2. parse", cls: "is-act" }, [text, tree], []),
            note: "<b>Parse:</b> the engine reads the whole file and builds a syntax tree. A syntax error anywhere stops the file here, before line 1 runs.",
        });
        f.push({
            stage: view({ 0: "is-cmp", 1: "is-cmp", 2: "is-cmp" }, { text: "3. compile to bytecode", cls: "is-act" }, [byte("is-act")], []),
            note: "<b>Compile to bytecode:</b> a compact form that is quick to produce, so the program starts almost at once. It runs correctly, but not at full speed.",
        });
        f.push({
            stage: view({ 4: "is-act", 1: "is-act" }, { text: "4. run and watch", cls: "is-act" }, [byte()], [{ text: "calls: 1", cls: "is-act" }, { text: "types: number + number" }]),
            note: "<b>Run and watch:</b> the loop calls <code>add(0, 1)</code> from bytecode. The engine counts the call and writes down the types it saw: two numbers.",
        });
        f.push({
            stage: view({ 4: "is-act", 1: "is-act" }, { text: "4. run and watch", cls: "is-act" }, [byte()], [{ text: "calls: about 1,000", cls: "is-act" }, { text: "types: always number + number", cls: "is-cmp" }]),
            note: "About a thousand calls later the picture is the same: <code>add</code> runs often and has only ever seen numbers. The engine marks it as <b>hot</b>.",
        });
        f.push({
            stage: view({ 0: "is-done", 1: "is-done", 2: "is-done", 4: "is-act" }, { text: "5. JIT compile hot code", cls: "is-act" }, [byte(), { text: "machine code (numbers only)", cls: "is-done" }], [{ text: "assumption: a and b are numbers", cls: "is-done" }]),
            note: "<b>JIT compile:</b> the engine builds machine code for <code>add</code> that assumes <code>a</code> and <code>b</code> are numbers. The rest of the loop uses this fast version.",
        });
        f.push({
            stage: view({ 4: "is-done", 5: "is-act" }, { text: "run", cls: "is-act" }, [byte(), { text: "machine code (numbers only)", cls: "is-done" }], [{ text: "calls: 10,000", cls: "is-done" }, { text: "now: add('1', 2) - a string!", cls: "is-out" }]),
            note: "The loop is done. Line 6 calls <code>add('1', 2)</code>. The first argument is a <b>string</b>, so the assumption behind the machine code is no longer true.",
        });
        f.push({
            stage: view({ 5: "is-act", 1: "is-out" }, { text: "6. deoptimise", cls: "is-out" }, [byte("is-act"), { text: "machine code - thrown away", cls: "is-out" }], [{ text: "types: number + number", cls: "is-cmp" }, { text: "types: string + number", cls: "is-out" }]),
            note: "<b>Deoptimise:</b> the engine throws the fast version away and runs <code>add('1', 2)</code> from bytecode again. The answer is still correct: <code>'12'</code>.",
        });
        f.push({
            stage: view({ 5: "is-done" }, { text: "done", cls: "is-done" }, [byte()], [{ text: "add(9999, 1) → 10000  (fast)", cls: "is-done" }, { text: "add('1', 2) → '12'  (slower)", cls: "is-cmp" }]),
            note: "<b>Conclusion.</b> Your code always gives the right answer; only the speed changes. Functions that keep getting the same types stay on the fast path.",
        });
        return f;
    },
};

/* ---- 27. How + decides between adding and joining (Basic topic 2) ---- */
VIZ["plus-operator"] = {
    title: "+ has two jobs: add numbers or join text",
    legend: [["lg-act", "being evaluated"], ["lg-cmp", "converted"], ["lg-done", "result"], ["lg-idle", "not yet"]],
    build() {
        const src = [
            "'5' + 3",
            "'5' - 3",
            "1 + 2 + '3'",
            "Number('42') + 3",
        ];
        const view = (marks, left, op, right, rule, result) =>
            codeHTML(src, marks) +
            panesHTML([
                { title: "left", items: [left] },
                { title: "operator", items: [{ text: op }] },
                { title: "right", items: [right] },
                { title: "rule applied", items: rule ? [rule] : [], empty: "-" },
                { title: "result", items: result ? [result] : [], empty: "?" },
            ]);
        const f = [];
        f.push({
            stage: view({}, { text: "'5'  (string)" }, "+", { text: "3  (number)" }, null, null),
            note: "Four small expressions. The question for each one: does the operator <b>join text</b> or <b>do arithmetic</b>? Only <code>+</code> can do both.",
        });
        f.push({
            stage: view({ 0: "is-act" }, { text: "'5'  (string)", cls: "is-act" }, "+", { text: "3  (number)" }, { text: "has a string → join", cls: "is-act" }, null),
            note: "Line 1: <code>'5' + 3</code>. <code>+</code> first asks: is either side a string? The left side is, so <code>+</code> chooses to <b>join</b>.",
        });
        f.push({
            stage: view({ 0: "is-act" }, { text: "'5'" }, "+", { text: "String(3) → '3'", cls: "is-cmp" }, { text: "join the two strings", cls: "is-act" }, { text: "'53'", cls: "is-done" }),
            note: "The number is converted to text: <code>String(3)</code> is <code>'3'</code>. Then <code>'5' + '3'</code> gives <code>'53'</code>, not <code>8</code>.",
        });
        f.push({
            stage: view({ 0: "is-done", 1: "is-act" }, { text: "Number('5') → 5", cls: "is-cmp" }, "-", { text: "3" }, { text: "- only works on numbers", cls: "is-act" }, null),
            note: "Line 2: <code>'5' - 3</code>. <code>-</code> has only one job, arithmetic, so the string is converted: <code>Number('5')</code> is <code>5</code>.",
        });
        f.push({
            stage: view({ 0: "is-done", 1: "is-act" }, { text: "5" }, "-", { text: "3" }, { text: "subtract", cls: "is-act" }, { text: "2", cls: "is-done" }),
            note: "<code>5 - 3</code> is <code>2</code>. The same two values, <code>'5'</code> and <code>3</code>, gave <code>'53'</code> with <code>+</code> and <code>2</code> with <code>-</code>.",
        });
        f.push({
            stage: view({ 0: "is-done", 1: "is-done", 2: "is-act" }, { text: "1", cls: "is-act" }, "+", { text: "2", cls: "is-act" }, { text: "no string → add", cls: "is-act" }, { text: "3  (then + '3')", cls: "is-cmp" }),
            note: "Line 3: <code>1 + 2 + '3'</code> runs <b>left to right</b>. The first <code>+</code> sees two numbers, so it adds: <code>1 + 2</code> is <code>3</code>.",
        });
        f.push({
            stage: view({ 0: "is-done", 1: "is-done", 2: "is-act" }, { text: "String(3) → '3'", cls: "is-cmp" }, "+", { text: "'3'  (string)", cls: "is-act" }, { text: "has a string → join", cls: "is-act" }, { text: "'33'", cls: "is-done" }),
            note: "The second <code>+</code> now has <code>3</code> and <code>'3'</code>. A string is present, so it joins: <code>'33'</code>. The order of the values changed the answer.",
        });
        f.push({
            stage: view({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-act" }, { text: "Number('42') → 42", cls: "is-cmp" }, "+", { text: "3" }, { text: "no string → add", cls: "is-act" }, { text: "45", cls: "is-done" }),
            note: "Line 4 is the fix. Text from a form field arrives as a string, so convert it yourself: <code>Number('42') + 3</code> is <code>45</code>, not <code>'423'</code>.",
        });
        f.push({
            stage: view({ 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }, { text: "any string?" }, "+", { text: "any string?" }, { text: "yes → join, no → add", cls: "is-done" }, { text: "'53'  2  '33'  45", cls: "is-done" }),
            note: "<b>Conclusion.</b> With a string on either side, <code>+</code> joins; <code>-</code>, <code>*</code> and <code>/</code> always convert to numbers. Convert with <code>Number()</code> or <code>String()</code> so the reader can see it.",
        });
        return f;
    },
};

/* ---- 28. Why 0.1 + 0.2 is not 0.3 (Basic topic 5) ---- */
VIZ["float-sum"] = {
    title: "Why 0.1 + 0.2 === 0.3 is false",
    legend: [["lg-act", "value being stored"], ["lg-cmp", "nearest slot"], ["lg-done", "exact"], ["lg-out", "not exact"]],
    build() {
        const view = (code, marks, panes) => codeHTML(code, marks) + panesHTML(panes);
        const line = ["console.log(0.1 + 0.2 === 0.3);   // false"];
        const wrote = (items) => ({ title: "You write", items });
        const stored = (items) => ({ title: "The 64-bit float really holds", items, empty: "?" });
        const f = [];
        f.push({
            stage: view(line, { 0: "is-act" }, [wrote([{ text: "0.1" }, { text: "0.2" }, { text: "0.3" }]), stored([])]),
            note: "Every language with floats gives <code>false</code> here. To see why, follow what is really stored for <code>0.1</code>, <code>0.2</code> and <code>0.3</code>.",
        });
        f.push({
            stage: view(line, {}, [{ title: "Fits exactly in binary", items: [{ text: "0.5   = 1/2", cls: "is-done" }, { text: "0.25  = 1/4", cls: "is-done" }, { text: "0.75  = 1/2 + 1/4", cls: "is-done" }] }, { title: "Repeats forever in binary", items: [{ text: "0.1", cls: "is-out" }, { text: "0.2", cls: "is-out" }, { text: "0.3", cls: "is-out" }] }]),
            note: "A <code>number</code> is stored in 64 bits, in <b>binary</b>. Halves and quarters fit exactly. <code>0.1</code> does not: in binary it repeats forever, like <code>1 / 3</code> in decimal.",
        });
        f.push({
            stage: view(line, { 0: "is-act" }, [wrote([{ text: "0.1", cls: "is-act" }, { text: "0.2" }, { text: "0.3" }]), stored([{ text: "0.1000000000000000055…", cls: "is-cmp" }])]),
            note: "So <code>0.1</code> is rounded to the nearest value that 64 bits <em>can</em> hold. That value is a tiny bit <b>above</b> <code>0.1</code>.",
        });
        f.push({
            stage: view(line, { 0: "is-act" }, [wrote([{ text: "0.1" }, { text: "0.2", cls: "is-act" }, { text: "0.3" }]), stored([{ text: "0.1000000000000000055…" }, { text: "0.2000000000000000111…", cls: "is-cmp" }])]),
            note: "<code>0.2</code> is stored the same way, and it is also a tiny bit above the value you wrote.",
        });
        f.push({
            stage: view(line, { 0: "is-act" }, [wrote([{ text: "0.1 + 0.2", cls: "is-act" }, { text: "0.3" }]), { title: "Sum of the two stored values", items: [{ text: "0.3000000000000000166…", cls: "is-act" }] }, { title: "Rounded to the nearest slot", items: [{ text: "0.3000000000000000444…", cls: "is-cmp" }] }]),
            note: "Adding the two stored values gives a result that again does not fit, so it is rounded to the nearest slot: <code>0.30000000000000004</code>.",
        });
        f.push({
            stage: view(line, { 0: "is-act" }, [wrote([{ text: "0.1 + 0.2" }, { text: "0.3", cls: "is-act" }]), stored([{ text: "0.3000000000000000444…" }, { text: "0.2999999999999999889…", cls: "is-cmp" }])]),
            note: "The literal <code>0.3</code> is rounded on its own, and its nearest slot is a tiny bit <b>below</b> <code>0.3</code>.",
        });
        f.push({
            stage: view(line, { 0: "is-out" }, [{ title: "0.1 + 0.2", items: [{ text: "0.3000000000000000444…", cls: "is-out" }] }, { title: "0.3", items: [{ text: "0.2999999999999999889…", cls: "is-out" }] }, { title: "===", items: [{ text: "false", cls: "is-out" }] }]),
            note: "The two sides sit in <b>neighbouring slots</b>, so <code>===</code> says <code>false</code>, and <code>console.log(0.1 + 0.2)</code> prints <code>0.30000000000000004</code>.",
        });
        f.push({
            stage: view(["console.log(Math.round((0.1 + 0.2) * 100) / 100);   // 0.3", "console.log((0.1 + 0.2).toFixed(2));                // '0.30'"], { 0: "is-done", 1: "is-done" }, [{ title: "(0.1 + 0.2) * 100", items: [{ text: "30.000000000000004", cls: "is-out" }] }, { title: "Math.round(…) / 100", items: [{ text: "30 / 100 → 0.3", cls: "is-done" }] }, { title: "toFixed(2)", items: [{ text: "'0.30'  (a string)", cls: "is-cmp" }] }]),
            note: "Fix 1: round at the moment you <b>display</b> the number. <code>toFixed(2)</code> gives you text, ready for the screen.",
        });
        f.push({
            stage: view(["const cents = 10 + 20;          // 30", "console.log(cents === 30);       // true", "console.log((cents / 100).toFixed(2));   // '0.30'"], { 0: "is-done", 1: "is-done" }, [{ title: "Fix 2 - whole numbers", items: [{ text: "10 + 20 → 30  (exact)", cls: "is-done" }, { text: "30 === 30 → true", cls: "is-done" }] }]),
            note: "Fix 2, for money: store <b>whole cents</b>. Integers up to <code>2^53 - 1</code> each have their own slot, so <code>10 + 20 === 30</code> is exact.",
        });
        f.push({
            stage: panesHTML([{ title: "Why", items: [{ text: "0.1 has no exact slot", cls: "is-out" }] }, { title: "Never", items: [{ text: "compare decimals with ===", cls: "is-out" }] }, { title: "Do", items: [{ text: "round for display", cls: "is-done" }, { text: "keep money in cents", cls: "is-done" }] }]),
            note: "<b>Conclusion.</b> A float holds the nearest value it can, not always the value you wrote. That is binary arithmetic, not a JavaScript bug: round for display and keep money in whole cents.",
        });
        return f;
    },
};

/* ---- 29. break and continue inside for...of (Basic topic 6) ---- */
VIZ["loop-control"] = {
    title: "for...of with continue and break",
    legend: [["lg-act", "current item"], ["lg-done", "logged"], ["lg-out", "skipped or stopped"], ["lg-idle", "not visited"]],
    build() {
        const scores = [82, 55, 95, -1, 70];
        const src = [
            "const scores = [82, 55, 95, -1, 70];",
            "for (const s of scores) {",
            "  if (s === -1) break;      // end marker",
            "  if (s < 60) continue;     // skip a fail",
            "  console.log(s);",
            "}",
            "console.log('done');",
        ];
        const view = (code, codeMarks, cellMarks, tags, out) =>
            cellsHTML(scores, cellMarks, tags) + codeHTML(code, codeMarks) + panesHTML([{ title: "Console", items: out, empty: "no output yet" }]);
        const log = (...xs) => xs.map((text) => ({ text: String(text), cls: "is-done" }));
        const rest = (from) => Object.fromEntries(scores.map((_, i) => [i, i >= from ? "is-dim" : ""]).filter(([, c]) => c));
        const f = [];
        f.push({
            stage: view(src, { 1: "is-act" }, {}, {}, []),
            note: "Five scores. <code>-1</code> marks the end of the real data, and scores under <code>60</code> should not be printed. One <code>for...of</code> loop handles both.",
        });
        f.push({
            stage: view(src, { 2: "is-cmp", 3: "is-cmp" }, { 0: "is-active", ...rest(1) }, { 0: "s" }, []),
            note: "Round 1: <code>s = 82</code>. It is not <code>-1</code>, so no <code>break</code>. It is not under <code>60</code>, so no <code>continue</code>.",
        });
        f.push({
            stage: view(src, { 4: "is-act" }, { 0: "is-done", ...rest(1) }, { 0: "s" }, log(82)),
            note: "Both checks passed, so the loop reaches <code>console.log(s)</code> and prints <code>82</code>.",
        });
        f.push({
            stage: view(src, { 3: "is-out" }, { 0: "is-done", 1: "is-out", ...rest(2) }, { 1: "s" }, log(82)),
            note: "Round 2: <code>s = 55</code>. <code>55 &lt; 60</code> is true → <b><code>continue</code></b>. The rest of this round is skipped, so nothing is printed, and the loop moves on.",
        });
        f.push({
            stage: view(src, { 4: "is-act" }, { 0: "is-done", 1: "is-out", 2: "is-done", ...rest(3) }, { 2: "s" }, log(82, 95)),
            note: "Round 3: <code>s = 95</code>. Neither check fires, so <code>95</code> is printed. <code>continue</code> ended only one round, not the loop.",
        });
        f.push({
            stage: view(src, { 2: "is-out" }, { 0: "is-done", 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-dim" }, { 3: "s" }, log(82, 95)),
            note: "Round 4: <code>s = -1</code>. <code>s === -1</code> is true → <b><code>break</code></b>. The whole loop ends right here.",
        });
        f.push({
            stage: view(src, { 6: "is-act" }, { 0: "is-done", 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-ghost" }, { 4: "never" }, log(82, 95, "done")),
            note: "<code>70</code> is never visited. Execution continues with the first line after the loop and prints <code>done</code>.",
        });
        f.push({
            stage: view(["scores.forEach((s) => {", "  if (s === -1) return;     // ends this ONE call only", "  if (s < 60) return;", "  console.log(s);", "});"], { 1: "is-out" }, { 0: "is-done", 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-done" }, { 4: "s" }, [...log(82, 95), { text: "70   (should not be here)", cls: "is-out" }]),
            note: "The same idea with <code>forEach</code> goes wrong. <code>return</code> ends only the current callback, so the loop carries on past <code>-1</code> and prints <code>70</code>. <code>forEach</code> has no <code>break</code>.",
        });
        f.push({
            stage: view(src, { 2: "is-done", 3: "is-done" }, { 0: "is-done", 1: "is-out", 2: "is-done", 3: "is-out", 4: "is-ghost" }, {}, log(82, 95, "done")),
            note: "<b>Conclusion.</b> <code>continue</code> skips the rest of one round; <code>break</code> leaves the loop. Both work in <code>for...of</code>, <code>for</code> and <code>while</code>, but not in <code>forEach</code>.",
        });
        return f;
    },
};

/* ---- 30. Two names, one object (Basic topic 7) ---- */
VIZ["object-reference"] = {
    title: "A variable holds a reference, not the object",
    legend: [["lg-act", "line running"], ["lg-cmp", "reference"], ["lg-done", "result"], ["lg-out", "changed through another name"]],
    build() {
        const src = [
            "const a = { name: 'Ada' };",
            "const b = a;",
            "b.name = 'Grace';",
            "console.log(a.name);                  // Grace",
            "console.log(a === b);                 // true",
            "console.log({ x: 1 } === { x: 1 });   // false",
            "const c = { ...a };",
            "c.name = 'Lin';",
        ];
        const view = (marks, names, heap, out) =>
            codeHTML(src, marks) +
            panesHTML([
                { title: "Names", items: names, empty: "none yet" },
                { title: "Heap (the real objects)", items: heap, empty: "empty" },
                { title: "Console", items: out, empty: "no output yet" },
            ]);
        const done = (upto) => Object.fromEntries(Array.from({ length: upto }, (_, i) => [i, "is-done"]));
        const f = [];
        f.push({
            stage: view({}, [], [], []),
            note: "Eight lines about one idea: a variable never holds an object. It holds a <b>reference</b>, an arrow that leads to the object in heap memory.",
        });
        f.push({
            stage: view({ 0: "is-act" }, [{ text: "a → #1", cls: "is-cmp" }], [{ text: "#1  { name: 'Ada' }", cls: "is-act" }], []),
            note: "Line 1 creates one object in the heap. Call it <code>#1</code>. The name <code>a</code> stores a reference to <code>#1</code>.",
        });
        f.push({
            stage: view({ ...done(1), 1: "is-act" }, [{ text: "a → #1", cls: "is-cmp" }, { text: "b → #1", cls: "is-act" }], [{ text: "#1  { name: 'Ada' }" }], []),
            note: "<code>const b = a</code> copies the <b>reference</b>, not the object. Now two names lead to <code>#1</code>, and the heap still holds one object.",
        });
        f.push({
            stage: view({ ...done(2), 2: "is-act" }, [{ text: "a → #1", cls: "is-cmp" }, { text: "b → #1", cls: "is-act" }], [{ text: "#1  { name: 'Grace' }", cls: "is-out" }], []),
            note: "<code>b.name = 'Grace'</code> follows <code>b</code> to <code>#1</code> and changes that object. No name was changed, only the object they share.",
        });
        f.push({
            stage: view({ ...done(3), 3: "is-act" }, [{ text: "a → #1", cls: "is-act" }, { text: "b → #1", cls: "is-cmp" }], [{ text: "#1  { name: 'Grace' }", cls: "is-out" }], [{ text: "Grace", cls: "is-out" }]),
            note: "<code>a.name</code> follows <code>a</code> to the same <code>#1</code>, so it prints <code>Grace</code>. The change made through <code>b</code> is visible through <code>a</code>.",
        });
        f.push({
            stage: view({ ...done(4), 4: "is-act" }, [{ text: "a → #1", cls: "is-act" }, { text: "b → #1", cls: "is-act" }], [{ text: "#1  { name: 'Grace' }" }], [{ text: "Grace" }, { text: "true", cls: "is-done" }]),
            note: "<code>a === b</code> compares the two references: <code>#1</code> and <code>#1</code>. They are the same object, so the answer is <code>true</code>.",
        });
        f.push({
            stage: view({ ...done(5), 5: "is-act" }, [{ text: "a → #1" }, { text: "b → #1" }], [{ text: "#1  { name: 'Grace' }" }, { text: "#2  { x: 1 }", cls: "is-act" }, { text: "#3  { x: 1 }", cls: "is-act" }], [{ text: "Grace" }, { text: "true" }, { text: "false", cls: "is-out" }]),
            note: "Each <code>{ x: 1 }</code> literal builds a <b>new</b> object: <code>#2</code> and <code>#3</code>. The contents match, but <code>===</code> compares references, so it is <code>false</code>.",
        });
        f.push({
            stage: view({ ...done(6), 6: "is-act" }, [{ text: "a → #1" }, { text: "b → #1" }, { text: "c → #4", cls: "is-act" }], [{ text: "#1  { name: 'Grace' }" }, { text: "#4  { name: 'Grace' }", cls: "is-act" }], [{ text: "Grace" }, { text: "true" }, { text: "false" }]),
            note: "To get a real copy you must ask for one. <code>{ ...a }</code> builds a new object <code>#4</code> and copies the properties of <code>#1</code> into it.",
        });
        f.push({
            stage: view({ ...done(7), 7: "is-act" }, [{ text: "a → #1" }, { text: "b → #1" }, { text: "c → #4", cls: "is-act" }], [{ text: "#1  { name: 'Grace' }", cls: "is-done" }, { text: "#4  { name: 'Lin' }", cls: "is-act" }], [{ text: "Grace" }, { text: "true" }, { text: "false" }]),
            note: "<code>c.name = 'Lin'</code> changes <code>#4</code> only. <code>a.name</code> is still <code>'Grace'</code>, because <code>a</code> and <code>c</code> lead to different objects.",
        });
        f.push({
            stage: view(done(8), [{ text: "a → #1", cls: "is-cmp" }, { text: "b → #1", cls: "is-cmp" }, { text: "c → #4", cls: "is-done" }], [{ text: "#1  { name: 'Grace' }", cls: "is-cmp" }, { text: "#4  { name: 'Lin' }", cls: "is-done" }], [{ text: "Grace" }, { text: "true" }, { text: "false" }]),
            note: "<b>Conclusion.</b> Assigning or passing an object shares it; <code>===</code> asks 'is it the same object?'. Copy first (<code>{ ...a }</code>) when a function must not change the caller's object.",
        });
        return f;
    },
};

/* ---- 31. A value flowing through pipe() (Basic topic 9) ---- */
VIZ["pipe-steps"] = {
    title: "pipe(): one value through three small functions",
    legend: [["lg-act", "running now"], ["lg-cmp", "remembered"], ["lg-done", "finished"], ["lg-idle", "waiting"]],
    build() {
        const src = [
            "const pipe = (...fns) => (value) =>",
            "  fns.reduce((acc, fn) => fn(acc), value);",
            "",
            "const slugify = pipe(",
            "  (s) => s.trim(),",
            "  (s) => s.toLowerCase(),",
            "  (s) => s.replaceAll(' ', '-')",
            ");",
            "slugify('  Hello Big World ');",
        ];
        const names = ["1. trim", "2. toLowerCase", "3. replaceAll(' ', '-')"];
        const fns = (active, cls = "is-cmp") => names.map((text, i) => ({ text, cls: i === active ? "is-act" : i < active ? "is-done" : cls }));
        const view = (marks, list, acc, out) =>
            codeHTML(src, marks) +
            panesHTML([
                { title: "fns (the three functions)", items: list, empty: "not passed in yet" },
                { title: "acc (the value so far)", items: acc, empty: "nothing yet" },
                { title: "slugify returns", items: out, empty: "?" },
            ]);
        const f = [];
        f.push({
            stage: view({ 0: "is-act", 1: "is-act" }, [], [], []),
            note: "<code>pipe</code> is a <b>higher-order function</b>: it takes functions in and gives a function back. Defining it runs nothing yet.",
        });
        f.push({
            stage: view({ 3: "is-act", 4: "is-cmp", 5: "is-cmp", 6: "is-cmp", 7: "is-act" }, fns(-1), [], []),
            note: "<code>pipe(...)</code> is called with three arrow functions. The rest parameter <code>...fns</code> gathers them into one array.",
        });
        f.push({
            stage: view({ 0: "is-cmp", 3: "is-done" }, fns(-1), [], [{ text: "slugify = (value) => …", cls: "is-cmp" }]),
            note: "<code>pipe</code> returns the inner function <code>(value) =&gt; …</code>, and that becomes <code>slugify</code>. It remembers <code>fns</code>. No text has been touched yet.",
        });
        f.push({
            stage: view({ 8: "is-act", 1: "is-cmp" }, fns(-1), [{ text: "'  Hello Big World '", cls: "is-act" }], []),
            note: "Line 9 calls <code>slugify('  Hello Big World ')</code>. <code>reduce</code> starts with <code>acc</code> set to that text, spaces and all.",
        });
        f.push({
            stage: view({ 4: "is-act", 1: "is-cmp" }, fns(0), [{ text: "'  Hello Big World '", cls: "is-out" }, { text: "'Hello Big World'", cls: "is-act" }], []),
            note: "Round 1: <code>fn</code> is the first function. <code>s.trim()</code> removes the spaces at both ends, and its result becomes the new <code>acc</code>.",
        });
        f.push({
            stage: view({ 5: "is-act", 1: "is-cmp" }, fns(1), [{ text: "'Hello Big World'", cls: "is-out" }, { text: "'hello big world'", cls: "is-act" }], []),
            note: "Round 2: the second function gets the <em>output of the first</em>. <code>toLowerCase()</code> gives <code>'hello big world'</code>.",
        });
        f.push({
            stage: view({ 6: "is-act", 1: "is-cmp" }, fns(2), [{ text: "'hello big world'", cls: "is-out" }, { text: "'hello-big-world'", cls: "is-act" }], []),
            note: "Round 3: <code>replaceAll(' ', '-')</code> swaps each space for a dash: <code>'hello-big-world'</code>.",
        });
        f.push({
            stage: view({ 8: "is-done", 1: "is-done" }, fns(3), [{ text: "'hello-big-world'", cls: "is-done" }], [{ text: "'hello-big-world'", cls: "is-done" }]),
            note: "No functions are left, so <code>reduce</code> returns the last <code>acc</code>, and <code>slugify</code> returns it to the caller.",
        });
        f.push({
            stage: view({ 3: "is-done", 8: "is-done" }, fns(3), [{ text: "trim → lower → dashes", cls: "is-done" }], [{ text: "'hello-big-world'", cls: "is-done" }]),
            note: "<b>Conclusion.</b> Each small function does one job, and <code>pipe</code> writes the 'pass the result on' part once. Functions are values, so you can store them in an array and run them in order.",
        });
        return f;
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
