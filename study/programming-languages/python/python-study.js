/* ==========================================================================
   TechToday - Design Patterns study guide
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
        "deque defaultdict Counter dataclass field Enum Optional List Dict Any Literal " +
        "Protocol ABC abstractmethod property staticmethod classmethod Callable Iterator Iterable " +
        "Generic TypeVar Self Final ClassVar functools partial wraps lru_cache cache singledispatch " +
        "copy deepcopy weakref contextmanager itertools threading uuid " +
        "pytest asyncio json os time math random logging").split(" ")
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
/* TypeScript = JavaScript plus the words that make interfaces and access modifiers visible. */
const TS_KW = new Set([
    ...JS_KW,
    ...("interface implements type enum abstract private protected public readonly declare namespace " +
        "keyof is as satisfies override infer asserts").split(" "),
]);
const TS_BUILTIN = new Set([
    ...JS_BUILTIN,
    ...("string number boolean void never unknown any object bigint symbol " +
        "Record Partial Readonly Required Pick Omit ReturnType Parameters Awaited " +
        "Iterable Iterator IterableIterator Generator PropertyKey ReadonlyArray").split(" "),
]);
const SH_KW = new Set(
    ("case do done elif else esac fi for function if in select then time until while export local " +
        "readonly return set unset source sudo").split(" ")
);
const SH_BUILTIN = new Set(
    ("echo cat grep awk sed cut sort uniq head tail wc curl jq mkdir cd ls rm cp mv chmod xargs " +
        "find diff less tree printf test exit python python3 pip pip3 uv poetry pytest ruff mypy " +
        "pyright venv virtualenv activate deactivate which env printenv").split(" ")
);
const YAML_KW = new Set("true false null yes no on off".split(" "));
const YAML_BUILTIN = new Set(
    ("name on jobs steps run uses with needs env if runs-on strategy matrix permissions").split(" ")
);
const INI_KW = new Set("true false on off yes no".split(" "));
const INI_BUILTIN = new Set(
    ("project build-system tool pytest ruff mypy dependencies optional-dependencies scripts " +
        "requires requires-python name version description readme authors license").split(" ")
);
const JSON_KW = new Set("true false null".split(" "));
const JSON_BUILTIN = new Set(
    ("name version scripts dependencies devDependencies config type url files main").split(" ")
);
const LANG_SPEC = {
    python: [PY_KW, PY_BUILTIN],
    javascript: [JS_KW, JS_BUILTIN],
    typescript: [TS_KW, TS_BUILTIN],
    bash: [SH_KW, SH_BUILTIN],
    yaml: [YAML_KW, YAML_BUILTIN],
    ini: [INI_KW, INI_BUILTIN],
    toml: [INI_KW, INI_BUILTIN],
    json: [JSON_KW, JSON_BUILTIN],
};

const buildTokenizer = (lang) => {
    const hashComment = lang === "python" || lang === "bash" || lang === "yaml" || lang === "ini" || lang === "toml";
    const comment = lang === "json" ? "(?!)" : hashComment ? "#[^\\n]*" : "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/";
    /* Template literals may nest one level: `<tr>${cells.map((c) => `<td>${c}</td>`)}</tr>`. */
    const tplInner = "`(?:\\\\[\\s\\S]|[^`\\\\])*`";
    const tpl = "`(?:\\\\[\\s\\S]|\\$\\{(?:" + tplInner + "|\\{[^{}]*\\}|[^{}`])*\\}|[^`\\\\])*`";
    const strings =
        lang === "python"
            ? "[rbfu]{0,2}\"\"\"[\\s\\S]*?\"\"\"|[rbfu]{0,2}'''[\\s\\S]*?'''|[rbfu]{0,2}\"(?:\\\\.|[^\"\\\\])*\"|[rbfu]{0,2}'(?:\\\\.|[^'\\\\])*'"
            : tpl + "|\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])*'";
    /* JS/TS regex literals, so quotes inside /[&<>"']/g don't open a string. "(?!)" never matches. */
    const regex = (hashComment || lang === "json") ? "(?!)" : "\\/(?![*/])(?:\\\\.|\\[(?:\\\\.|[^\\]\\\\\\n])*\\]|[^/\\\\\\n\\[])+\\/[dgimsuvy]*";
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

const LANG_LABEL = {
    python: "Python",
    bash: "Bash",
    json: "JSON",
    toml: "TOML",
    yaml: "YAML",
    ini: "INI",
    typescript: "TypeScript",
    javascript: "JavaScript",
    text: "Output",
};
const LANG_KEY = "tt-python-lang";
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
   Extra render helpers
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
                    .map((it) => {
                        const cls = it.cls || it.state;
                        return `<div class="pane-item${cls ? ` ${cls}` : ""}">${esc(it.text)}</div>`;
                    })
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

/* ==========================================================================
   Python widgets
   ========================================================================== */

/* Most widgets are object diagrams: a fixed set of boxes and arrows whose
   states change frame by frame. A node is { x, y, w, h, label, iface?, sub? };
   an edge is { a, b, id?, label?, off?, dash? }. A frame's state object is
   { n: {id: state}, e: {edgeId: state}, sub: {id: text}, label: {id: text},
     elabel: {edgeId: text}, caps: [[x, y, text, anchor]] }.
   Node states: n-idle n-act n-cmp n-done n-out, plus "n-ghost" and "hide". */

const edgeId = (e) => e.id || `${e.a}>${e.b}`;

/* Where the line from box a towards box b leaves a's border. */
const borderPt = (a, b, pad = 0) => {
    const ax = a.x + a.w / 2;
    const ay = a.y + a.h / 2;
    const dx = b.x + b.w / 2 - ax;
    const dy = b.y + b.h / 2 - ay;
    if (Math.abs(dx) * a.h >= Math.abs(dy) * a.w) {
        const sx = Math.sign(dx) || 1;
        return [ax + sx * (a.w / 2 + pad), ay + (dy * (a.w / 2 + pad)) / Math.abs(dx || 1)];
    }
    const sy = Math.sign(dy) || 1;
    return [ax + (dx * (a.h / 2 + pad)) / Math.abs(dy || 1), ay + sy * (a.h / 2 + pad)];
};

const linkHTML = (A, B, state = "e-idle", label = "", off = 0, dash = false) => {
    let [x1, y1] = borderPt(A, B, 2);
    let [x2, y2] = borderPt(B, A, 4);
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    let ny = 0;
    if (off) {
        const nx = (-(y2 - y1) / len) * off;
        ny = ((x2 - x1) / len) * off;
        x1 += nx;
        x2 += nx;
        y1 += ny;
        y2 += ny;
    }
    const a = Math.atan2(y2 - y1, x2 - x1);
    const hx = x2 - 9 * Math.cos(a);
    const hy = y2 - 9 * Math.sin(a);
    const wing = 5;
    const da = dash ? ' stroke-dasharray="6 5"' : "";
    let s =
        `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${state}"${da}/>` +
        `<path d="M${(hx - wing * Math.sin(a)).toFixed(1)} ${(hy + wing * Math.cos(a)).toFixed(1)} ` +
        `L${x2.toFixed(1)} ${y2.toFixed(1)} L${(hx + wing * Math.sin(a)).toFixed(1)} ${(hy - wing * Math.cos(a)).toFixed(1)}" class="${state}"/>`;
    if (label) {
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const flat = Math.abs(x2 - x1) >= Math.abs(y2 - y1);
        // A line pushed below its twin carries its label underneath, so paired labels never collide.
        const below = ny > 0 && flat;
        s += flat
            ? capHTML(mx, below ? my + 15 : my - 7, label)
            : capHTML(mx + 8, my + 4, label, "start");
    }
    return s;
};

const classHTML = (n, state = "n-idle", sub = "", label = n.label) => {
    const { x, y, w, h } = n;
    const ghost = state === "n-ghost";
    const cls = ghost ? "n-idle" : state;
    const dash = n.iface || ghost ? ' stroke-dasharray="6 4"' : "";
    const dark = !ghost && state !== "n-idle" ? " n-label-dark" : "";
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="${cls}" stroke-width="2"${dash}/>`;
    if (n.iface) {
        s += `<text x="${x + w / 2}" y="${y + 13}" class="n-label${dark}" style="font-size:10px">\u00abinterface\u00bb</text>`;
        s += `<text x="${x + w / 2}" y="${y + h / 2 + 7}" class="n-label${dark}">${esc(label)}</text>`;
    } else if (ghost) {
        s += `<text x="${x + w / 2}" y="${y + h / 2 + 4}" class="n-sub">${esc(label)}</text>`;
    } else {
        s += `<text x="${x + w / 2}" y="${y + h / 2}" class="n-label${dark}">${esc(label)}</text>`;
    }
    if (sub) s += `<text x="${x + w / 2}" y="${y + h + 15}" class="n-sub">${esc(sub)}</text>`;
    return s;
};

const headlineHTML = (x, y, text, anchor = "middle") =>
    `<text x="${x}" y="${y}" class="vz-text" style="text-anchor:${anchor}">${esc(text)}</text>`;

const scene = (W, H, nodes, edges, st = {}) => {
    const ns = st.n || {};
    const es = st.e || {};
    const shown = (id) => (ns[id] ?? nodes[id].state ?? "n-idle") !== "hide";
    let s = "";
    edges.forEach((e) => {
        const key = edgeId(e);
        const state = es[key] ?? e.state ?? "e-idle";
        if (state === "hide" || !shown(e.a) || !shown(e.b)) return;
        const label = st.elabel?.[key] ?? e.label ?? "";
        s += linkHTML(nodes[e.a], nodes[e.b], state, label, e.off || 0, e.dash);
    });
    Object.entries(nodes).forEach(([id, n]) => {
        const state = ns[id] ?? n.state ?? "n-idle";
        if (state === "hide") return;
        s += classHTML(n, state, st.sub?.[id] ?? n.sub ?? "", st.label?.[id] ?? n.label);
    });
    (st.caps || []).forEach(([x, y, text, anchor]) => (s += headlineHTML(x, y, text, anchor)));
    return svgHTML(W, H, s);
};

/* HTML building blocks for widgets that are lists rather than diagrams. */
const chipHTML = (item) => {
    const it = typeof item === "string" ? { t: item } : item;
    return `<span class="chip${it.c ? ` ${it.c}` : ""}">${esc(it.t)}</span>`;
};
const rowHTML = (label, items) =>
    `<div class="vrow"><span class="vrow-label">${esc(label)}</span><div class="chips">${items.map(chipHTML).join("")}</div></div>`;
const stackHTML = (...parts) => `<div class="vstack">${parts.join("")}</div>`;
/* A labelled row of array cells, so cells line up with the chip rows around them. */
const cellRowHTML = (label, arr, marks = {}, tags = {}) =>
    `<div class="vrow"${Object.keys(tags).length ? ' style="margin-top:10px"' : ""}><span class="vrow-label">${esc(label)}</span>${cellsHTML(arr, marks, tags)}</div>`;


/* ---- 1. CPython execution pipeline ---- */
VIZ["py-exec-pipeline"] = {
    title: "CPython execution pipeline: .py to running VM",
    legend: [["lg-act", "current stage / instruction"], ["lg-done", "completed"], ["lg-idle", "waiting"]],
    build() {
        const nodes = {
            src:  { x: 10,  y: 30, w: 112, h: 52, label: "app.py", sub: "source text" },
            ast:  { x: 170, y: 30, w: 116, h: 52, label: "Lexer & AST", sub: "syntax tree" },
            pyc:  { x: 346, y: 30, w: 124, h: 52, label: "Bytecode", sub: "__pycache__/*.pyc" },
            vm:   { x: 518, y: 30, w: 112, h: 52, label: "CPython VM", sub: "eval loop" },
        };
        const edges = [
            { a: "src", b: "ast", id: "e1", label: "parse" },
            { a: "ast", b: "pyc", id: "e2", label: "compile" },
            { a: "pyc", b: "vm",  id: "e3", label: "exec" },
        ];
        const forms = ["source: total = price * 2", "tokens: total, =, price, *, 2", "AST: Assign(total, BinOp *)", "bytecode: 4 instructions"];
        const code = ["LOAD_NAME price", "LOAD_CONST 2", "BINARY_OP *", "STORE_NAME total"];
        /* reached = how many forms of line 2 exist so far; pc = bytecode instruction
           running now (-1 before the VM starts, 4 when all four are done). */
        const f = (st, reached, pc, vm, note) => ({
            stage:
                scene(640, 116, nodes, edges, st) +
                panesHTML([
                    {
                        title: "Line 2 at each stage",
                        items: forms.map((text, i) => ({ text, cls: i >= reached ? "is-ghost" : i === reached - 1 && pc < 0 ? "is-act" : "is-done" })),
                    },
                    {
                        title: "Bytecode for line 2",
                        items: code.map((text, i) => ({ text, cls: reached < 4 ? "is-ghost" : pc < 0 || i === pc ? "is-act" : i < pc ? "is-done" : "" })),
                    },
                    { title: "VM: value stack and names", items: vm },
                ]),
            note,
        });
        const idleVM = [{ text: "stack: empty", cls: "is-ghost" }, { text: "price: not bound yet", cls: "is-ghost" }, { text: "total: not bound yet", cls: "is-ghost" }];
        const vmAt = (stack, total) => [
            { text: `stack: ${stack}`, cls: stack === "empty" ? "is-ghost" : "is-act" },
            { text: "price = 10", cls: "is-done" },
            total ? { text: "total = 20", cls: total } : { text: "total: not bound yet", cls: "is-ghost" },
        ];
        const D = "n-done";
        const run = { n: { src: D, ast: D, pyc: D, vm: "n-act" }, e: { e1: "e-done", e2: "e-done", e3: "e-act" } };
        return [
            f({}, 0, -1, idleVM, "Running <code>python3 app.py</code> sends the file through four stages. We follow line 2, <code>total = price * 2</code>. Line 1 is <code>price = 10</code>."),
            f({ n: { src: "n-act" } }, 1, -1, idleVM, "CPython reads <code>app.py</code> from disk as UTF-8 text. So far it is only characters; nothing has run."),
            f({ n: { src: D, ast: "n-act" }, e: { e1: "e-act" } }, 2, -1, idleVM, "The tokenizer cuts the line into tokens: <code>total</code>, <code>=</code>, <code>price</code>, <code>*</code>, <code>2</code>. Any <code>#</code> comment is dropped here."),
            f({ n: { src: D, ast: "n-act" }, e: { e1: "e-done" } }, 3, -1, idleVM, "The parser builds a tree (the <b>AST</b>): an assignment to <code>total</code> whose value is <code>price * 2</code>. A syntax error anywhere in the file stops here, before line 1 runs."),
            f({ n: { src: D, ast: D, pyc: "n-act" }, e: { e1: "e-done", e2: "e-act" } }, 4, -1, idleVM, "The compiler turns the tree into 4 <b>bytecode</b> instructions. For imported modules the bytecode is saved in <code>__pycache__/*.pyc</code>, so the next start skips these stages."),
            f(run, 4, 0, vmAt("[10]"), "The VM runs bytecode from the top. Line 1 already bound <code>price = 10</code>. Now <code>LOAD_NAME price</code> looks the name up and pushes <code>10</code> on the value stack."),
            f(run, 4, 1, vmAt("[10, 2]"), "<code>LOAD_CONST 2</code> pushes the constant <code>2</code>. The stack now holds <code>10</code> and <code>2</code>."),
            f(run, 4, 2, vmAt("[20]"), "<code>BINARY_OP *</code> pops both values, checks their types now (at run time), multiplies them and pushes <code>20</code>."),
            f(run, 4, 3, vmAt("empty", "is-act"), "<code>STORE_NAME total</code> pops <code>20</code> and binds the name <code>total</code> to it. Line 2 is done."),
            f({ n: { src: D, ast: D, pyc: D, vm: D }, e: { e1: "e-done", e2: "e-done", e3: "e-done" } }, 4, 4, vmAt("empty", "is-done"), "<b>Conclusion.</b> Python compiles to bytecode for you, then the VM runs it one instruction at a time. A syntax error shows up before anything runs; a wrong name or type shows up only when its line runs."),
        ];
    },
};

/* ---- 2. Name binding: mutable alias vs immutable rebind ---- */
VIZ["name-binding"] = {
    title: "Variables are sticky labels pointing to heap objects",
    legend: [["lg-act", "bound / updated"], ["lg-cmp", "being compared or read"], ["lg-done", "unchanged"], ["lg-out", "mutated in place"]],
    options: [
        { value: "mutable", label: "Mutable list (alias)" },
        { value: "immutable", label: "Immutable int (rebind)" },
    ],
    build(opt = "mutable") {
        const caps = [[100, 14, "names (your frame)"], [400, 14, "objects (the heap)"]];
        if (opt === "immutable") {
            const nodes = {
                x:  { x: 40,  y: 36,  w: 120, h: 44, label: "name: x" },
                y:  { x: 40,  y: 116, w: 120, h: 44, label: "name: y" },
                o1: { x: 310, y: 36,  w: 180, h: 44, label: "int(10)", sub: "immutable · 1 name" },
                o2: { x: 310, y: 116, w: 180, h: 44, label: "int(11)", sub: "new object · 1 name" },
            };
            const edges = [
                { a: "x", b: "o1", id: "xo1", label: "binds" },
                { a: "y", b: "o1", id: "yo1", label: "alias" },
                { a: "y", b: "o2", id: "yo2", label: "rebinds" },
            ];
            const f = (st, note) => ({ stage: scene(540, 186, nodes, edges, { ...st, caps }), note });
            const two = { o1: "immutable · 2 names" };
            return [
                f({ n: { x: "n-ghost", y: "n-ghost", o1: "hide", o2: "hide" } }, "Setup: names live in your frame on the left, objects live on the heap on the right. No line has run yet."),
                f({ n: { x: "n-act", o1: "n-act", y: "n-ghost", o2: "hide" }, e: { xo1: "e-act", yo1: "hide", yo2: "hide" } }, "<code>x = 10</code> creates the object <code>int(10)</code> and sticks the label <code>x</code> on it."),
                f({ n: { x: "n-done", y: "n-act", o1: "n-done", o2: "hide" }, e: { xo1: "e-done", yo1: "e-act", yo2: "hide" }, sub: two }, "<code>y = x</code> does <b>not</b> copy <code>10</code>. It sticks a second label, <code>y</code>, on the same object."),
                f({ n: { x: "n-cmp", y: "n-cmp", o1: "n-cmp", o2: "hide" }, e: { xo1: "e-act", yo1: "e-act", yo2: "hide" }, sub: two }, "<code>x is y</code> is <code>True</code>: both names lead to the very same object. So far this is exactly like the list case."),
                f({ n: { x: "n-done", y: "n-act", o1: "n-done", o2: "n-act" }, e: { xo1: "e-done", yo1: "e-done", yo2: "hide" }, sub: { ...two, o2: "new object · no name yet" } }, "<code>y = y + 1</code> first computes <code>y + 1</code>. An <code>int</code> can never change, so Python builds a <b>new</b> object <code>int(11)</code>. <code>int(10)</code> is untouched."),
                f({ n: { x: "n-done", y: "n-act", o1: "n-done", o2: "n-act" }, e: { xo1: "e-done", yo1: "hide", yo2: "e-act" } }, "Then the assignment moves the label <code>y</code> from <code>int(10)</code> to <code>int(11)</code>. This is called rebinding."),
                f({ n: { x: "n-cmp", y: "n-done", o1: "n-cmp", o2: "n-done" }, e: { xo1: "e-act", yo1: "hide", yo2: "e-done" } }, "<code>print(x, y)</code> shows <code>10 11</code>. <code>x</code> still points at <code>int(10)</code>: moving the label <code>y</code> could not affect it."),
                f({ n: { x: "n-done", y: "n-done", o1: "n-done", o2: "n-done" }, e: { xo1: "e-done", yo1: "hide", yo2: "e-done" } }, "<b>Conclusion.</b> Rebinding moves one label and never affects other names. Only an in-place change to a shared <b>mutable</b> object (see the list tab) is seen through every name."),
            ];
        }
        const nodes = {
            a:  { x: 40,  y: 36,  w: 120, h: 42, label: "name: a" },
            b:  { x: 40,  y: 104, w: 120, h: 42, label: "name: b" },
            c:  { x: 40,  y: 172, w: 120, h: 42, label: "name: c" },
            l1: { x: 300, y: 62,  w: 200, h: 50, label: "list [1, 2]", sub: "1 name points here" },
            l2: { x: 300, y: 164, w: 200, h: 50, label: "list [1, 2, 3]", sub: "a second object (the copy)" },
        };
        const edges = [
            { a: "a", b: "l1", id: "al", label: "binds" },
            { a: "b", b: "l1", id: "bl", label: "alias" },
            { a: "c", b: "l2", id: "cl", label: "own copy" },
        ];
        const f = (st, note) => ({ stage: scene(540, 240, nodes, edges, { ...st, caps }), note });
        const grown = { l1: "list [1, 2, 3]" };
        return [
            f({ n: { a: "n-ghost", b: "n-ghost", c: "n-ghost", l1: "hide", l2: "hide" } }, "Setup: names live in your frame on the left, objects live on the heap on the right. No line has run yet."),
            f({ n: { a: "n-act", b: "n-ghost", c: "n-ghost", l1: "n-act", l2: "hide" }, e: { al: "e-act", bl: "hide" } }, "<code>a = [1, 2]</code> creates one list object and sticks the label <code>a</code> on it."),
            f({ n: { a: "n-done", b: "n-act", c: "n-ghost", l1: "n-done", l2: "hide" }, e: { al: "e-done", bl: "e-act" }, sub: { l1: "2 names point here" } }, "<code>b = a</code> copies nothing. It sticks a second label, <code>b</code>, on the <b>same</b> list."),
            f({ n: { a: "n-cmp", b: "n-cmp", c: "n-ghost", l1: "n-cmp", l2: "hide" }, e: { al: "e-act", bl: "e-act" }, sub: { l1: "2 names point here" } }, "<code>a is b</code> is <code>True</code>: both names lead to the very same object. There is no second list."),
            f({ n: { a: "n-done", b: "n-act", c: "n-ghost", l1: "n-out", l2: "hide" }, e: { al: "e-done", bl: "e-act" }, label: grown, sub: { l1: "changed in place" } }, "<code>b.append(3)</code> does not create anything new. It changes the one shared list in place to <code>[1, 2, 3]</code>."),
            f({ n: { a: "n-cmp", b: "n-done", c: "n-ghost", l1: "n-out", l2: "hide" }, e: { al: "e-act", bl: "e-done" }, label: grown, sub: { l1: "changed in place" } }, "We never touched <code>a</code>, yet <code>print(a)</code> shows <code>[1, 2, 3]</code>: <code>a</code> reads the same object that <code>b</code> just changed."),
            f({ n: { a: "n-done", b: "n-done", c: "n-act", l1: "n-done", l2: "n-act" }, e: { al: "e-done", bl: "e-done", cl: "e-act" }, label: grown, sub: { l1: "2 names point here" } }, "The fix: <code>c = a.copy()</code> builds a second list with the same items and sticks <code>c</code> on it. <code>c is a</code> is <code>False</code>."),
            f({ n: { a: "n-done", b: "n-done", c: "n-act", l1: "n-done", l2: "n-out" }, e: { al: "e-done", bl: "e-done", cl: "e-act" }, label: { ...grown, l2: "list [1, 2, 3, 4]" }, sub: { l1: "untouched", l2: "only the copy changed" } }, "<code>c.append(4)</code> changes only the copy. <code>a</code> and <code>b</code> still show <code>[1, 2, 3]</code>."),
            f({ n: { a: "n-done", b: "n-done", c: "n-done", l1: "n-done", l2: "n-done" }, e: { al: "e-done", bl: "e-done", cl: "e-done" }, label: { ...grown, l2: "list [1, 2, 3, 4]" }, sub: { l1: "shared by a and b", l2: "owned by c" } }, "<b>Conclusion.</b> Assignment never copies; it only adds a label. Call <code>a.copy()</code> when you need an independent list."),
        ];
    },
};

/* ---- 3. Short-circuit evaluation ---- */
VIZ["short-circuit"] = {
    title: "Short-circuit evaluation returns the deciding operand",
    legend: [["lg-cmp", "checking truthiness"], ["lg-done", "returned operand"], ["lg-out", "skipped, never runs"]],
    build() {
        const X = [20, 180, 340];
        const BW = 130;
        const BH = 44;
        const RX = 516;
        const RW = 108;
        /* One row = one expression: up to three operands, then the value that comes out.
           res.from is the index of the operand that is handed back. */
        const row = (y, title, ops, res) => {
            let s = headlineHTML(20, y - 32, title, "start");
            ops.forEach((o, i) => {
                if (i > 0) s += arrowHTML(X[i - 1] + BW + 3, y + BH / 2, X[i] - 5, y + BH / 2, o.edge || "e-idle", o.op);
                s += boxHTML(X[i], y, BW, BH, o.label, o.state || "n-idle", o.sub || "");
            });
            s += boxHTML(RX, y, RW, BH, res.label, res.state || "n-idle", "result");
            if (res.from !== undefined) {
                const fx = X[res.from] + BW / 2;
                const tx = RX + RW / 2;
                s += pathHTML(`M${fx} ${y - 3} L${fx} ${y - 15} L${tx} ${y - 15}`, "e-done");
                s += arrowHTML(tx, y - 15, tx, y - 4, "e-done");
            }
            return s;
        };
        const OR = 'display = "" or "Guest" or expensive()';
        const AND = 'ready = "ok" and 0 and expensive()';
        const f = (r1, r2, note) => ({ stage: svgHTML(640, 246, row(52, ...r1) + row(172, ...r2)), note });
        const q = { label: "?" };
        const or0 = [OR, [{ label: '""' }, { label: '"Guest"', op: "or" }, { label: "expensive()", op: "or" }], q];
        const and0 = [AND, [{ label: '"ok"' }, { label: "0", op: "and" }, { label: "expensive()", op: "and" }], q];
        const orEnd = [OR, [{ label: '""', sub: "falsy" }, { label: '"Guest"', op: "or", state: "n-done", sub: "truthy: decides", edge: "e-done" }, { label: "expensive()", op: "or", state: "n-out", sub: "never called" }], { label: '"Guest"', state: "n-done", from: 1 }];
        const andEnd = [AND, [{ label: '"ok"', sub: "truthy" }, { label: "0", op: "and", state: "n-done", sub: "falsy: decides", edge: "e-done" }, { label: "expensive()", op: "and", state: "n-out", sub: "never called" }], { label: "0", state: "n-done", from: 1 }];
        return [
            f(or0, and0, "Two expressions, each read left to right. <code>or</code> looks for the first truthy operand; <code>and</code> looks for the first falsy one."),
            f([OR, [{ label: '""', state: "n-cmp", sub: "falsy" }, { label: '"Guest"', op: "or" }, { label: "expensive()", op: "or" }], q], and0, '<code>or</code>, operand 1: <code>""</code> is an empty string, so it is falsy. A falsy value cannot decide an <code>or</code>, so move right.'),
            f([OR, [{ label: '""', sub: "falsy" }, { label: '"Guest"', op: "or", state: "n-cmp", sub: "truthy", edge: "e-act" }, { label: "expensive()", op: "or" }], q], and0, 'Operand 2: <code>"Guest"</code> is a non-empty string, so it is truthy. One truthy operand decides the whole <code>or</code>.'),
            f(orEnd, and0, 'Stop. The result is the operand itself, <code>"Guest"</code>, not <code>True</code>. <code>expensive()</code> is never called.'),
            f(orEnd, [AND, [{ label: '"ok"', state: "n-cmp", sub: "truthy" }, { label: "0", op: "and" }, { label: "expensive()", op: "and" }], q], '<code>and</code>, operand 1: <code>"ok"</code> is truthy. That cannot decide an <code>and</code>, because every operand must be truthy. Move right.'),
            f(orEnd, [AND, [{ label: '"ok"', sub: "truthy" }, { label: "0", op: "and", state: "n-cmp", sub: "falsy", edge: "e-act" }, { label: "expensive()", op: "and" }], q], "Operand 2: <code>0</code> is falsy. One falsy operand decides the whole <code>and</code>."),
            f(orEnd, andEnd, "Stop. The result is <code>0</code> itself, not <code>False</code>, and <code>expensive()</code> is skipped again."),
            f(
                ['x = "" or 0', [{ label: '""', sub: "falsy" }, { label: "0", op: "or", state: "n-done", sub: "falsy, but last", edge: "e-done" }], { label: "0", state: "n-done", from: 1 }],
                ['y = "ok" and [1, 2]', [{ label: '"ok"', sub: "truthy" }, { label: "[1, 2]", op: "and", state: "n-done", sub: "truthy, and last", edge: "e-done" }], { label: "[1, 2]", state: "n-done", from: 1 }],
                'If no operand decides early, you get the <b>last</b> one: <code>"" or 0</code> gives <code>0</code>, and <code>"ok" and [1, 2]</code> gives <code>[1, 2]</code>.'
            ),
            f(orEnd, andEnd, '<b>Conclusion.</b> <code>or</code> returns the first truthy operand, <code>and</code> the first falsy one, otherwise the last. Everything to the right of the deciding operand never runs, which is why <code>username or "Guest"</code> works as a default.'),
        ];
    },
};

/* ---- 4. String indexing & slicing ---- */
VIZ["string-slicing"] = {
    title: 'String indexing and slicing: word = "Python"',
    legend: [["lg-act", "character being taken"], ["lg-done", "taken into the result"], ["lg-out", "stop index: not taken"], ["lg-idle", "skipped"]],
    build() {
        const chars = ["P", "y", "t", "h", "o", "n"];
        const tags = { 0: "-6", 1: "-5", 2: "-4", 3: "-3", 4: "-2", 5: "-1" };
        const W = "is-window";
        const f = (marks, expr, result, note) => ({
            stage: stackHTML(cellRowHTML("word", chars, marks, tags), rowHTML("expression", expr), rowHTML("result", result)),
            note,
        });
        const none = [{ t: "nothing yet", c: "is-ghost" }];
        return [
            f({}, ['word = "Python"'], none, 'Each character of <code>"Python"</code> has two addresses: <code>0..5</code> counted from the left (below) and <code>-6..-1</code> counted from the right (above).'),
            f({ 0: "is-active", 5: "is-active" }, [{ t: "word[0]", c: "is-act" }, { t: "word[-1]", c: "is-act" }], [{ t: "'P'", c: "is-done" }, { t: "'n'", c: "is-done" }], "A single index reads one character: <code>word[0]</code> is <code>'P'</code>, and <code>word[-1]</code> is the last one, <code>'n'</code>."),
            f({ 1: W, 2: W, 3: W, 4: W, 5: "is-out" }, [{ t: "word[1:5:2]", c: "is-act" }, "start 1", "stop 5", "step 2"], none, "A slice <code>word[1:5:2]</code> means start <code>1</code>, stop <code>5</code>, step <code>2</code>. The stop index is never taken, so the window is indexes <code>1..4</code>."),
            f({ 1: "is-active", 2: W, 3: W, 4: W, 5: "is-out" }, [{ t: "word[1:5:2]", c: "is-act" }, "index 1"], [{ t: "'y'", c: "is-act" }], "Start at index <code>1</code>: take <code>'y'</code>."),
            f({ 1: "is-done", 2: "is-dim", 3: "is-active", 4: W, 5: "is-out" }, [{ t: "word[1:5:2]", c: "is-act" }, "index 1 + 2 = 3"], [{ t: "'y'", c: "is-done" }, { t: "'h'", c: "is-act" }], "Step <code>+2</code> lands on index <code>3</code>, jumping over <code>'t'</code>: take <code>'h'</code>."),
            f({ 1: "is-done", 2: "is-dim", 3: "is-done", 4: "is-dim", 5: "is-out" }, [{ t: "word[1:5:2]", c: "is-act" }, "index 3 + 2 = 5: stop"], [{ t: '"yh"', c: "is-done" }], 'Step <code>+2</code> again lands on index <code>5</code>. That is the stop, so the slice ends. The result is the new string <code>"yh"</code>.'),
            f({ 0: W, 1: W, 2: W, 3: W, 4: W, 5: "is-active" }, [{ t: "word[::-1]", c: "is-act" }, "step -1"], [{ t: "'n'", c: "is-act" }], "A negative step walks backwards. <code>word[::-1]</code> starts at the last index and takes <code>'n'</code> first."),
            f({ 0: "is-active", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-done" }, [{ t: "word[::-1]", c: "is-act" }, "step -1"], [{ t: '"nohtyP"', c: "is-done" }], 'It keeps stepping <code>-1</code> until it has taken index <code>0</code>. The result is <code>"nohtyP"</code>, the reversed string.'),
            f({ 0: "is-dim", 1: "is-dim", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-done" }, [{ t: "word[2:100]", c: "is-act" }, "word[100] raises IndexError"], [{ t: '"thon"', c: "is-done" }], 'A slice forgives a bound that is too large: <code>word[2:100]</code> simply stops at the end and gives <code>"thon"</code>. A single index does not: <code>word[100]</code> raises <code>IndexError</code>.'),
            f({}, ["word"], [{ t: '"Python"', c: "is-done" }], '<b>Conclusion.</b> <code>s[start:stop:step]</code> takes <code>start</code>, leaves out <code>stop</code>, and always builds a new string. <code>word</code> itself is still <code>"Python"</code>.'),
        ];
    },
};

/* ---- 5. Control flow branching ---- */
VIZ["control-flow"] = {
    title: "if / elif / else: first matching branch wins",
    legend: [["lg-act", "line running now"], ["lg-done", "test is True: branch taken"], ["lg-out", "test is False"]],
    build() {
        const lines = [
            "def classify_http(status):",
            "    if 200 <= status < 300:",
            '        return "success"',
            "    elif 400 <= status < 500:",
            '        return "client_error"',
            "    elif status >= 500:",
            '        return "server_error"',
            "    else:",
            '        return "other"',
        ];
        const f = (m, call, returned, note) => ({
            stage: stackHTML(
                codeHTML(lines, m),
                rowHTML("call", [{ t: call, c: "is-act" }]),
                rowHTML("returned", returned.length ? returned : [{ t: "nothing yet", c: "is-ghost" }])
            ),
            note,
        });
        const r404 = { t: '404 → "client_error"', c: "is-done" };
        const r503 = { t: '503 → "server_error"', c: "is-done" };
        const r302 = { t: '302 → "other"', c: "is-done" };
        const c404 = "classify_http(404)";
        const c503 = "classify_http(503)";
        const c302 = "classify_http(302)";
        return [
            f({ 0: "is-act" }, c404, [], "Call <code>classify_http(404)</code>. The tests are tried strictly top to bottom, and only the first one that is true gets to run its body."),
            f({ 1: "is-out" }, c404, [], "Test 1: <code>200 &lt;= 404 &lt; 300</code> is <code>False</code>. Its body on line 3 is skipped."),
            f({ 1: "is-out", 3: "is-cmp" }, c404, [], "Test 2: <code>400 &lt;= 404 &lt; 500</code> is <code>True</code>. This branch wins."),
            f({ 1: "is-out", 3: "is-cmp", 4: "is-act" }, c404, [{ t: '404 → "client_error"', c: "is-act" }], 'Its body runs: <code>return "client_error"</code>.'),
            f({ 1: "is-out", 3: "is-cmp", 5: "is-done", 6: "is-done", 7: "is-done", 8: "is-done" }, c404, [r404], "Lines 6 to 9 are never even tested. There is no fall-through: once one branch has run, the whole chain is finished."),
            f({ 0: "is-act", 1: "is-out", 3: "is-out" }, c503, [r404], "A new call: <code>classify_http(503)</code>. Test 1 and test 2 are both <code>False</code> this time, so Python keeps going down the chain."),
            f({ 1: "is-out", 3: "is-out", 5: "is-cmp", 6: "is-act", 7: "is-done", 8: "is-done" }, c503, [r404, { t: '503 → "server_error"', c: "is-act" }], 'Test 3: <code>503 &gt;= 500</code> is <code>True</code>, so <code>return "server_error"</code> runs. The <code>else</code> is skipped.'),
            f({ 1: "is-out", 3: "is-out", 5: "is-out", 7: "is-cmp", 8: "is-act" }, c302, [r404, r503, { t: '302 → "other"', c: "is-act" }], 'Last call: <code>classify_http(302)</code>. All three tests are <code>False</code>. Only then does the <code>else</code> run: <code>return "other"</code>.'),
            f({}, "three calls, three different branches", [r404, r503, r302], "<b>Conclusion.</b> One chain runs exactly one branch: the first true test wins, and <code>else</code> catches whatever is left. Order matters, because a later test never gets a chance once an earlier one matches."),
        ];
    },
};

/* ---- 6. Loop iteration with enumerate & else ---- */
VIZ["loop-iteration"] = {
    title: "for / else loop: else runs only if break never triggers",
    legend: [["lg-act", "current item n"], ["lg-done", "checked: even"], ["lg-cmp", "odd: triggers break"], ["lg-idle", "never visited"]],
    build() {
        const lines = [
            "for n in nums:",
            "    if n % 2 != 0:",
            '        print("Found odd:", n)',
            "        break",
            "else:",
            '    print("All even")',
        ];
        const f = (nums, marks, m, out, note) => {
            const cur = Object.keys(marks).find((i) => marks[i] === "is-active");
            return {
                stage: stackHTML(
                    cellRowHTML("nums", nums, marks, cur === undefined ? { 0: " " } : { [cur]: "n" }),
                    codeHTML(lines, m),
                    rowHTML("output", out ? [{ t: out, c: "is-done" }] : [{ t: "nothing printed yet", c: "is-ghost" }])
                ),
                note,
            };
        };
        const A = [2, 4, 6, 8];
        const B = [2, 4, 5, 8];
        const D = "is-done";
        return [
            f(A, {}, { 0: "is-act" }, "", "Search <code>nums = [2, 4, 6, 8]</code> for an odd number. Note the <code>else</code> lines up with <code>for</code>: it belongs to the loop, not to the <code>if</code>."),
            f(A, { 0: "is-active" }, { 0: "is-done", 1: "is-out" }, "", "<code>n = 2</code>: <code>2 % 2 != 0</code> is <code>False</code>, so no <code>break</code>. On to the next item."),
            f(A, { 0: D, 1: "is-active" }, { 0: "is-done", 1: "is-out" }, "", "<code>n = 4</code>: <code>4 % 2 != 0</code> is <code>False</code>. Keep going."),
            f(A, { 0: D, 1: D, 2: "is-active" }, { 0: "is-done", 1: "is-out" }, "", "<code>n = 6</code>: <code>6 % 2 != 0</code> is <code>False</code>. Keep going."),
            f(A, { 0: D, 1: D, 2: D, 3: "is-active" }, { 0: "is-done", 1: "is-out" }, "", "<code>n = 8</code>: <code>8 % 2 != 0</code> is <code>False</code>. That was the last item."),
            f(A, { 0: D, 1: D, 2: D, 3: D }, { 4: "is-cmp", 5: "is-act" }, "All even", "The loop ran out of items and <code>break</code> never ran, so the <code>else</code> block runs and prints <code>All even</code>."),
            f(B, { 0: D, 1: "is-active" }, { 0: "is-done", 1: "is-out" }, "", "Now run the same loop on <code>[2, 4, 5, 8]</code>. <code>2</code> and <code>4</code> are even, exactly as before."),
            f(B, { 0: D, 1: D, 2: "is-active" }, { 1: "is-cmp", 2: "is-act" }, "Found odd: 5", "<code>n = 5</code>: <code>5 % 2 != 0</code> is <code>True</code>. The body prints <code>Found odd: 5</code>."),
            f(B, { 0: D, 1: D, 2: "is-cmp", 3: "is-dim" }, { 3: "is-act", 4: "is-done", 5: "is-done" }, "Found odd: 5", "<code>break</code> leaves the loop at once. <code>8</code> is never visited, and the <code>else</code> block is skipped."),
            f(B, { 0: D, 1: D, 2: "is-cmp", 3: "is-dim" }, {}, "Found odd: 5", "<b>Conclusion.</b> Read a loop's <code>else</code> as “no break”: it runs only when the loop finishes every item without hitting <code>break</code>. It replaces a <code>found = False</code> flag variable."),
        ];
    },
};

/* ---- 7. List dynamic array resize ---- */
VIZ["list-resize"] = {
    title: "List append() amortized O(1) via geometric overallocation",
    legend: [["lg-act", "slot being written"], ["lg-done", "occupied slot"], ["lg-cmp", "copied or shifted: the O(n) work"], ["lg-idle", "spare slot"]],
    build() {
        const D = "is-done";
        const G = "is-ghost";
        const f = (arr, marks, tags, state, note, extra) => ({
            stage: stackHTML(
                cellRowHTML("list block", arr, marks, { 0: " ", ...tags }),
                rowHTML("len / capacity", state),
                extra ? cellRowHTML("new block", extra[0], extra[1]) : ""
            ),
            note,
        });
        const four = ["10", "20", "30", "40"];
        const eight = ["10", "20", "30", "40", "50", "60", "·", "·"];
        return [
            f(["10", "20", "30", "·"], { 0: D, 1: D, 2: D, 3: G }, { 3: "spare" }, ["len 3", "capacity 4"], "A list of 3 items sits in a block with room for 4. The extra slot is spare room that CPython asked for in advance."),
            f(four, { 0: D, 1: D, 2: D, 3: "is-active" }, { 3: "append" }, [{ t: "len 4", c: "is-act" }, "capacity 4"], "<code>append(40)</code> writes into the spare slot. One write and nothing moves: <code>O(1)</code>."),
            f(four, { 0: D, 1: D, 2: D, 3: D }, {}, ["len 4", { t: "capacity 4: full", c: "is-cmp" }], "Now <code>len == capacity</code>: the block is full. The next call, <code>append(50)</code>, has nowhere to write."),
            f(four, { 0: D, 1: D, 2: D, 3: D }, {}, ["len 4", { t: "capacity 4 → 8", c: "is-act" }], "So <code>append(50)</code> first asks for a bigger block. CPython grows the capacity from 4 to 8, more than it needs right now.", [["·", "·", "·", "·", "·", "·", "·", "·"], { 0: G, 1: G, 2: G, 3: G, 4: G, 5: G, 6: G, 7: G }]),
            f(four, { 0: "is-dim", 1: "is-dim", 2: "is-dim", 3: "is-dim" }, {}, ["len 4", { t: "capacity 4 → 8", c: "is-act" }], "The 4 item references are copied into the new block. This is the costly part: <code>O(n)</code> work for <code>n</code> items.", [["10", "20", "30", "40", "·", "·", "·", "·"], { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp", 4: G, 5: G, 6: G, 7: G }]),
            f(["10", "20", "30", "40", "50", "·", "·", "·"], { 0: D, 1: D, 2: D, 3: D, 4: "is-active", 5: G, 6: G, 7: G }, { 4: "append" }, [{ t: "len 5", c: "is-act" }, "capacity 8"], "The old block is freed, the list now uses the new one, and <code>50</code> goes into slot 4. There are 3 spare slots again."),
            f(eight, { 0: D, 1: D, 2: D, 3: D, 4: D, 5: "is-active", 6: G, 7: G }, { 5: "append" }, [{ t: "len 6", c: "is-act" }, "capacity 8"], "<code>append(60)</code> is cheap again: one write into a spare slot. The next costly copy only comes when all 8 slots are full."),
            f(["5", "10", "20", "30", "40", "50", "60", "·"], { 0: "is-active", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp", 4: "is-cmp", 5: "is-cmp", 6: "is-cmp", 7: G }, { 0: "insert", 3: "each moved 1 →" }, [{ t: "len 7", c: "is-act" }, "capacity 8"], "Contrast: <code>insert(0, 5)</code> has a spare slot too, but all 6 items must first move one slot to the right. That is <code>O(n)</code> on every call."),
            f(["5", "10", "20", "30", "40", "50", "60", "·"], { 0: D, 1: D, 2: D, 3: D, 4: D, 5: D, 6: D, 7: G }, { 7: "spare" }, ["len 7", "capacity 8"], "<b>Conclusion.</b> Because the block grows in big jumps, the rare <code>O(n)</code> copy is shared out over many cheap appends, so <code>append()</code> is <code>O(1)</code> on average (amortized). Adding at the front never gets that discount."),
        ];
    },
};

/* ---- 8. Dict hash table lookup ---- */
VIZ["dict-hash-lookup"] = {
    title: 'Dict O(1) lookup: user["role"]',
    legend: [["lg-act", "hashing / jumping"], ["lg-cmp", "comparing keys"], ["lg-done", "key matched"], ["lg-out", "no match / error"], ["lg-idle", "slot never looked at"]],
    build() {
        const nodes = {
            key: { x: 16,  y: 70, w: 124, h: 48, label: '"role"', sub: "lookup key" },
            hfn: { x: 190, y: 70, w: 136, h: 48, label: "hash(key) % 4", sub: "slot number" },
            b0:  { x: 410, y: 14,  w: 240, h: 34, label: '0: "name" → "Ana"' },
            b1:  { x: 410, y: 58,  w: 240, h: 34, label: "1: empty" },
            b2:  { x: 410, y: 102, w: 240, h: 34, label: '2: "role" → "admin"' },
            b3:  { x: 410, y: 146, w: 240, h: 34, label: "3: empty" },
        };
        const edges = [
            { a: "key", b: "hfn", id: "e1", label: "hash" },
            { a: "hfn", b: "b0", id: "s0" },
            { a: "hfn", b: "b1", id: "s1" },
            { a: "hfn", b: "b2", id: "s2" },
            { a: "hfn", b: "b3", id: "s3" },
        ];
        const f = (st, cap, note) => {
            const e = { s0: "hide", s1: "hide", s2: "hide", s3: "hide", ...(st.e || {}) };
            return { stage: scene(666, 222, nodes, edges, { ...st, e, caps: [[333, 204, cap]] }), note };
        };
        const team = { b1: '1: "team" → "ops"' };
        return [
            f({}, 'user = {"name": "Ana", "role": "admin"}', 'The dict <code>user</code> keeps its two entries in a small table of 4 slots. Goal: find <code>user["role"]</code> without checking every entry.'),
            f({ n: { key: "n-act", hfn: "n-act" }, e: { e1: "e-act" }, sub: { hfn: "a large integer" } }, 'user["role"] → ?', 'Step 1: Python calls <code>hash("role")</code>. It returns a large integer, and the same string always gives the same integer during one run of the program.'),
            f({ n: { key: "n-done", hfn: "n-act" }, e: { e1: "e-done", s2: "e-act" }, sub: { hfn: "= 2 in this run" } }, 'user["role"] → ?', 'Step 2: the integer is cut down to a slot number. Here <code>hash("role") % 4</code> is <code>2</code>, so Python jumps straight to slot 2.'),
            f({ n: { key: "n-done", hfn: "n-done", b2: "n-cmp" }, e: { e1: "e-done", s2: "e-done" }, sub: { hfn: "= 2 in this run" } }, 'user["role"] → ?', 'Step 3: compare the key stored in slot 2 with ours. <code>"role" == "role"</code> is <code>True</code>.'),
            f({ n: { key: "n-done", hfn: "n-done", b2: "n-done" }, e: { e1: "e-done", s2: "e-done" }, sub: { hfn: "= 2 in this run" } }, 'user["role"] → "admin"', 'Match: the value <code>"admin"</code> is returned. Slots 0, 1 and 3 were never looked at, so the cost does not grow with the size of the dict: <code>O(1)</code> on average.'),
            f({ n: { key: "n-act", hfn: "n-act", b1: "n-out" }, e: { e1: "e-act", s1: "e-act" }, label: { key: '"email"' }, sub: { hfn: "= 1 in this run" } }, 'user["email"] → KeyError  ·  user.get("email", "none") → "none"', 'A missing key is just as fast. Say <code>"email"</code> lands on slot 1: it is empty, so the key is not in the dict. <code>user["email"]</code> raises <code>KeyError</code>, while <code>user.get("email", "none")</code> returns <code>"none"</code>.'),
            f({ n: { key: "n-act", hfn: "n-act", b0: "n-cmp", b1: "n-act" }, e: { e1: "e-act", s0: "e-act", s1: "e-act" }, label: { key: '"team"', ...team }, sub: { hfn: "= 0, taken: try another" } }, 'user["team"] = "ops"', 'Two keys can land on the same slot. Say the new key <code>"team"</code> lands on slot 0, which already holds <code>"name"</code>. The keys differ, so Python tries another slot and stores the entry there. Still only a couple of steps.'),
            f({ n: { key: "n-out", hfn: "n-out" }, e: { e1: "e-idle" }, label: { key: "[1, 2]", ...team }, sub: { key: "a list can change", hfn: "cannot hash it" } }, "user[[1, 2]] → TypeError", "A <code>list</code> cannot be a key: <code>user[[1, 2]]</code> raises <code>TypeError</code> (unhashable type). If a key could change after it was stored, its hash would point at the wrong slot."),
            f({ n: { key: "n-done", hfn: "n-done", b2: "n-done" }, e: { e1: "e-done", s2: "e-done" }, label: team, sub: { hfn: "= 2 in this run" } }, 'user["role"] → "admin"', "<b>Conclusion.</b> A dict turns the key into a slot number, so reading, adding and testing membership each take about one step, however large the dict is. The price: keys must be hashable (immutable), and the table keeps some slots empty."),
        ];
    },
};

/* ---- 9. Comprehension filter + transform pipeline ---- */
VIZ["comprehension-pipeline"] = {
    title: "Comprehension pipeline: each item goes through the filter, then the expression",
    legend: [["lg-act", "current item n"], ["lg-out", "filter is False: dropped"], ["lg-done", "filter is True: kept"]],
    build() {
        const nums = [1, 2, 3, 4, 5, 6];
        const lines = [
            "even_squares = [n * n for n in nums if n % 2 == 0]",
            "# the same work, written as a loop:",
            "even_squares = []",
            "for n in nums:",
            "    if n % 2 == 0:",
            "        even_squares.append(n * n)",
        ];
        /* upto = index of the item being handled now (6 when the source is used up). */
        const f = (upto, m, out, note) => {
            const marks = {};
            nums.forEach((n, i) => {
                if (i < upto) marks[i] = n % 2 === 0 ? "is-done" : "is-out";
                else if (i === upto) marks[i] = "is-active";
            });
            return {
                stage: stackHTML(
                    cellRowHTML("nums", nums, marks, upto >= 0 && upto < 6 ? { [upto]: "n" } : { 0: " " }),
                    codeHTML(lines, m),
                    rowHTML("even_squares", out.length ? out : [{ t: "[ ]  empty", c: "is-ghost" }])
                ),
                note,
            };
        };
        const drop = { 0: "is-done", 4: "is-out" };
        const keep = { 0: "is-done", 4: "is-cmp", 5: "is-act" };
        const d = (v) => ({ t: String(v), c: "is-done" });
        const a = (v) => ({ t: String(v), c: "is-act" });
        return [
            f(-1, { 0: "is-act", 2: "is-act" }, [], "The comprehension on line 1 does the same work as the loop below it. Start with <code>nums = [1, 2, 3, 4, 5, 6]</code> and an empty result."),
            f(0, drop, [], "<code>n = 1</code>: the filter <code>1 % 2 == 0</code> is <code>False</code>. The item is dropped, and <code>n * n</code> is never computed for it."),
            f(1, keep, [a(4)], "<code>n = 2</code>: <code>2 % 2 == 0</code> is <code>True</code>, so the expression runs: <code>2 * 2 = 4</code> goes into the result."),
            f(2, drop, [d(4)], "<code>n = 3</code>: <code>3 % 2 == 0</code> is <code>False</code>. Dropped."),
            f(3, keep, [d(4), a(16)], "<code>n = 4</code>: the filter is <code>True</code>, so <code>4 * 4 = 16</code> is added."),
            f(4, drop, [d(4), d(16)], "<code>n = 5</code>: <code>5 % 2 == 0</code> is <code>False</code>. Dropped."),
            f(5, keep, [d(4), d(16), a(36)], "<code>n = 6</code>: the filter is <code>True</code>, so <code>6 * 6 = 36</code> is added."),
            f(6, { 0: "is-cmp" }, [d(4), d(16), d(36)], "<code>nums</code> has no items left. The comprehension hands back the finished list <code>[4, 16, 36]</code>: 6 items went in, 3 came out. <code>nums</code> itself is unchanged."),
            f(6, {}, [d(4), d(16), d(36)], "<b>Conclusion.</b> Read a comprehension as source (<code>for</code>), then filter (<code>if</code>), then expression. Every item takes the same path as in the loop, but it is one expression and usually runs a little faster."),
        ];
    },
};

/* ---- 10. Mutable default argument bug vs fix ---- */
VIZ["call-stack-defaults"] = {
    title: "Default arguments are evaluated once at def time",
    legend: [["lg-act", "running now"], ["lg-out", "shared list changed"], ["lg-done", "safe / separate"]],
    options: [
        { value: "bug", label: "Bug: bucket=[]" },
        { value: "fix", label: "Fix: bucket=None" },
    ],
    build(opt = "bug") {
        const mk = (lines) => (m, stored, call, results, note) => ({
            stage:
                codeHTML(lines, m) +
                panesHTML([
                    { title: "Stored in add (built once)", items: stored },
                    { title: "This call", items: call, empty: "no call is running" },
                    { title: "Results", items: results, empty: "nothing returned yet" },
                ]),
            note,
        });
        if (opt === "fix") {
            const f = mk([
                "def add(item, bucket=None):",
                "    if bucket is None:",
                "        bucket = []",
                "    bucket.append(item)",
                "    return bucket",
                "",
                "r1 = add(1)",
                "r2 = add(2)",
            ]);
            const none = [{ text: "default: None", cls: "is-done" }];
            const r1 = { text: "r1 → list A: [1]", cls: "is-done" };
            return [
                f({ 0: "is-act" }, [{ text: "default: None", cls: "is-act" }], [], [], "The <code>def</code> line still runs only once, but the stored default is now <code>None</code>. <code>None</code> can never change, so nothing can leak from one call to the next."),
                f({ 6: "is-act" }, none, [{ text: "item = 1" }, { text: "bucket = None", cls: "is-act" }], [], "<code>r1 = add(1)</code>: no <code>bucket</code> was passed, so <code>bucket</code> is <code>None</code>."),
                f({ 1: "is-cmp", 2: "is-act" }, none, [{ text: "item = 1" }, { text: "bucket → list A: []", cls: "is-act" }], [], "<code>bucket is None</code> is <code>True</code>, so <code>bucket = []</code> runs <b>inside the call</b> and builds a brand-new list A."),
                f({ 3: "is-act" }, none, [{ text: "item = 1" }, { text: "bucket → list A: [1]", cls: "is-act" }], [], "<code>bucket.append(1)</code> changes list A, which belongs to this call only."),
                f({ 4: "is-act" }, none, [], [{ text: "r1 → list A: [1]", cls: "is-act" }], "<code>return bucket</code>: <code>r1</code> is <code>[1]</code>. The default stored in <code>add</code> is still <code>None</code>."),
                f({ 7: "is-act" }, none, [{ text: "item = 2" }, { text: "bucket = None", cls: "is-act" }], [r1], "<code>r2 = add(2)</code>: the default is <code>None</code> again, exactly as at the start."),
                f({ 1: "is-cmp", 2: "is-act", 3: "is-act" }, none, [{ text: "item = 2" }, { text: "bucket → list B: [2]", cls: "is-act" }], [r1], "The test is <code>True</code> again, so this call builds its own list B and appends <code>2</code> to it."),
                f({ 4: "is-act" }, none, [], [r1, { text: "r2 → list B: [2]", cls: "is-done" }], "<code>r2</code> is <code>[2]</code> and <code>r1</code> is still <code>[1]</code>. Two calls, two separate lists: <code>r1 is r2</code> is <code>False</code>."),
                f({}, none, [], [r1, { text: "r2 → list B: [2]", cls: "is-done" }], "<b>Conclusion.</b> Use <code>None</code> as the default and build the list inside the body, so every call gets a fresh one. A caller can still pass a list of their own, such as <code>add(3, r1)</code>, and then that list is used."),
            ];
        }
        const f = mk([
            "def add(item, bucket=[]):",
            "    bucket.append(item)",
            "    return bucket",
            "",
            "r1 = add(1)",
            "r2 = add(2)",
        ]);
        const st = (v, cls) => [{ text: `list D: ${v}`, cls }];
        return [
            f({ 0: "is-act" }, st("[]", "is-act"), [], [], "Python runs the <code>def</code> line <b>once</b>. At that moment it builds the default value, one empty list (call it list D), and stores it inside the function object."),
            f({ 4: "is-act" }, st("[]", ""), [{ text: "item = 1" }, { text: "bucket → list D", cls: "is-act" }], [], "<code>r1 = add(1)</code>: no <code>bucket</code> was passed, so the parameter is bound to the stored default, list D. No new list is made."),
            f({ 1: "is-act" }, st("[1]", "is-out"), [{ text: "item = 1" }, { text: "bucket → list D" }], [], "<code>bucket.append(1)</code> changes that list in place. The default stored in the function is now <code>[1]</code>."),
            f({ 2: "is-act" }, st("[1]", "is-out"), [], [{ text: "r1 → list D: [1]", cls: "is-act" }], "<code>return bucket</code> hands back the default list itself. <code>r1</code> is <code>[1]</code>, which looks correct. The call is over, but the list lives on inside <code>add</code>."),
            f({ 5: "is-act" }, st("[1]", "is-out"), [{ text: "item = 2" }, { text: "bucket → list D", cls: "is-act" }], [{ text: "r1 → list D: [1]" }], "<code>r2 = add(2)</code>: again no <code>bucket</code>, so the parameter gets the <b>same</b> stored list, which still holds the <code>1</code> from the first call."),
            f({ 1: "is-act" }, st("[1, 2]", "is-out"), [{ text: "item = 2" }, { text: "bucket → list D" }], [{ text: "r1 → list D: [1, 2]", cls: "is-out" }], "<code>bucket.append(2)</code> adds to that same list again: it is now <code>[1, 2]</code>. <code>r1</code> points at it too, so <code>r1</code> has just changed."),
            f({ 2: "is-act" }, st("[1, 2]", "is-out"), [], [{ text: "r1 → list D: [1, 2]", cls: "is-out" }, { text: "r2 → list D: [1, 2]", cls: "is-out" }], "<code>r2</code> is <code>[1, 2]</code>, not the <code>[2]</code> we expected. <code>r1</code> and <code>r2</code> are one and the same list: <code>r1 is r2</code> is <code>True</code>."),
            f({}, st("[1, 2]", "is-out"), [], [{ text: "want [1] and [2]", cls: "is-ghost" }, { text: "got [1, 2] twice", cls: "is-out" }], "<b>Conclusion.</b> A default value is built once, when <code>def</code> runs, and every call that leaves the argument out shares it. With a mutable default such as <code>[]</code> or <code>{}</code>, one call's data leaks into the next. Open the <b>Fix</b> tab for the safe pattern."),
        ];
    },
};

/* ---- 11. Class & instance attribute lookup ---- */
VIZ["class-instance-lookup"] = {
    title: "Attribute lookup: instance __dict__ -> class -> parent",
    legend: [["lg-cmp", "checking"], ["lg-done", "found"], ["lg-out", "not found"], ["lg-idle", "not checked"]],
    build() {
        const nodes = {
            inst: { x: 8,   y: 30, w: 140, h: 54, label: "acct" },
            cls:  { x: 180, y: 30, w: 140, h: 54, label: "SavingsAccount" },
            base: { x: 352, y: 30, w: 140, h: 54, label: "BankAccount" },
            obj:  { x: 524, y: 30, w: 128, h: 54, label: "object" },
        };
        const edges = [
            { a: "inst", b: "cls",  id: "e1", label: "type" },
            { a: "cls",  b: "base", id: "e2", label: "base" },
            { a: "base", b: "obj",  id: "e3", label: "base" },
        ];
        const own = ["owner = 'Ana'", "balance = 157.5", "rate = 0.05"];
        const f = (st, inst, result, note) => ({
            stage: scene(660, 112, nodes, edges, st) + panesHTML([
                { title: "acct.__dict__", items: inst },
                { title: "Lookup result", items: result, empty: "searching..." },
            ]),
            note,
        });
        return [
            f({}, own, [], "<code>acct</code> is a <code>SavingsAccount</code>. Its own <code>__dict__</code> holds <code>owner</code>, <code>balance</code> and <code>rate</code>. What happens on <code>acct.currency</code>?"),
            f({ n: { inst: "n-cmp" } }, own, [], "Python first looks in <code>acct.__dict__</code>. There is no <code>currency</code> key there."),
            f({ n: { inst: "n-out", cls: "n-cmp" }, e: { e1: "e-act" } }, own, [], "Next it asks the class, <code>SavingsAccount</code>. It defines <code>__init__</code> and <code>apply_interest</code>, but no <code>currency</code>."),
            f({ n: { inst: "n-out", cls: "n-out", base: "n-done" }, e: { e1: "e-done", e2: "e-act" } }, own, [{ text: "acct.currency -> 'USD'", cls: "is-done" }], "The parent <code>BankAccount</code> has <code>currency = 'USD'</code>. The search stops at the first hit."),
            f({ n: { inst: "n-done" } }, [own[0], { text: own[1], cls: "is-done" }, own[2]], [{ text: "acct.balance -> 157.5", cls: "is-done" }], "Compare <code>acct.balance</code>: it is in the instance, so the classes are never checked."),
            f({ n: { inst: "n-out", cls: "n-out", base: "n-done" }, e: { e1: "e-done", e2: "e-act" } }, own, [{ text: "acct.deposit -> bound method", cls: "is-done" }], "Methods follow the same path. <code>deposit</code> is found on <code>BankAccount</code> and bound to <code>acct</code>, so <code>self</code> is <code>acct</code>."),
            f({ n: { inst: "n-done" } }, [...own, { text: "currency = 'EUR'", cls: "is-act" }], [{ text: "BankAccount.currency still 'USD'", cls: "is-cmp" }], "Now run <code>acct.currency = 'EUR'</code>. Assignment writes into <code>acct.__dict__</code>; the class attribute does not change."),
            f({ n: { inst: "n-done" } }, [...own, { text: "currency = 'EUR'", cls: "is-done" }], [{ text: "acct.currency -> 'EUR'", cls: "is-done" }, { text: "other accounts -> 'USD'", cls: "is-cmp" }], "Reading again finds <code>'EUR'</code> in the instance. It <b>shadows</b> the class value for this one object only."),
            f({ n: { inst: "n-out", cls: "n-out", base: "n-out", obj: "n-out" }, e: { e1: "e-done", e2: "e-done", e3: "e-act" } }, [...own, "currency = 'EUR'"], [{ text: "acct.iban -> AttributeError", cls: "is-out" }], "A missing name like <code>acct.iban</code> is searched all the way to <code>object</code>. Then Python raises <code>AttributeError</code>."),
            f({ n: { inst: "n-done", cls: "n-done", base: "n-done", obj: "n-done" }, e: { e1: "e-done", e2: "e-done", e3: "e-done" } }, [...own, "currency = 'EUR'"], [{ text: "instance -> class -> parents", cls: "is-done" }], "<b>Conclusion.</b> Reading looks in the instance first, then the class and its parents. Assigning writes to the instance. Methods and shared values are stored once on the class."),
        ];
    },
};

/* ---- 12. Exception propagation up the call stack ---- */
VIZ["exception-propagation"] = {
    title: "Exception unwinding: try -> except -> finally",
    legend: [["lg-act", "executing"], ["lg-out", "exception raised"], ["lg-done", "caught / cleaned up"]],
    build() {
        const nodes = {
            main:  { x: 30,  y: 58, w: 165, h: 66, label: "parse_port('abc')", sub: "try / except / finally" },
            inner: { x: 245, y: 58, w: 150, h: 66, label: "int('abc')", sub: "raises ValueError" },
            hand:  { x: 445, y: 20, w: 170, h: 52, label: "except ValueError", sub: "handles error" },
            fin:   { x: 445, y: 98, w: 170, h: 52, label: "finally:", sub: "always runs" },
        };
        const edges = [
            { a: "main",  b: "inner", id: "e1", label: "call" },
            { a: "inner", b: "hand",  id: "e2", label: "unwind" },
            { a: "hand",  b: "fin",   id: "e3", label: "then" },
        ];
        const f = (st, note) => ({ stage: scene(640, 174, nodes, edges, st), note });
        return [
            f({}, "Entering <code>try: port = int('abc')</code>."),
            f({ n: { main: "n-act", inner: "n-act" }, e: { e1: "e-act" } }, "<code>parse_port</code> calls <code>int('abc')</code> inside the <code>try</code> block."),
            f({ n: { inner: "n-out" }, e: { e1: "e-done" } }, "<code>int('abc')</code> raises <code>ValueError</code> — normal execution stops immediately."),
            f({ n: { inner: "n-out", hand: "n-done" }, e: { e2: "e-act" } }, "Stack unwinds to matching <code>except ValueError</code>; <code>else:</code> is skipped."),
            f({ n: { hand: "n-done", fin: "n-act" }, e: { e2: "e-done", e3: "e-act" } }, "<code>finally:</code> executes regardless of whether an exception happened."),
            f({ n: { hand: "n-done", fin: "n-done" }, e: { e2: "e-done", e3: "e-done" } }, "<b>Conclusion.</b> Catch specific exceptions so unexpected bugs still surface; put guaranteed cleanup in <code>finally</code> or a <code>with</code> block."),
        ];
    },
};

/* ---- 13. Context manager file lifecycle ---- */
VIZ["context-manager-file"] = {
    title: "with open(...) guarantees file.close() even on error",
    legend: [["lg-act", "active step"], ["lg-out", "error in body"], ["lg-done", "closed safely"]],
    build() {
        const nodes = {
            enter: { x: 20,  y: 62, w: 145, h: 56, label: "__enter__()", sub: "open OS file handle" },
            body:  { x: 205, y: 62, w: 175, h: 56, label: "with body", sub: "read / parse JSON" },
            exit:  { x: 420, y: 62, w: 195, h: 56, label: "__exit__(exc...)", sub: "flush & close handle" },
        };
        const edges = [
            { a: "enter", b: "body", id: "e1", label: "as f" },
            { a: "body",  b: "exit", id: "e2", label: "always" },
        ];
        const f = (st, note) => ({ stage: scene(635, 180, nodes, edges, st), note });
        return [
            f({}, "Entering <code>with cfg.open('r', encoding='utf-8') as f:</code>."),
            f({ n: { enter: "n-act" } }, "<code>__enter__()</code> opens the file descriptor and binds it to <code>f</code>."),
            f({ n: { enter: "n-done", body: "n-act" }, e: { e1: "e-act" } }, "Your code reads from <code>f</code> inside the <code>with</code> block."),
            f({ n: { enter: "n-done", body: "n-out" }, e: { e1: "e-done" } }, "Even if <code>json.load(f)</code> raises <code>JSONDecodeError</code> midway..."),
            f({ n: { enter: "n-done", body: "n-out", exit: "n-done" }, e: { e1: "e-done", e2: "e-done" } }, "...Python still calls <code>__exit__()</code> immediately, flushing and closing the OS file descriptor before propagating the error."),
            f({ n: { enter: "n-done", exit: "n-done" }, e: { e1: "e-done", e2: "e-done" } }, "<b>Conclusion.</b> Always use <code>with open(...)</code> — it eliminates leaked file descriptors and truncated writes."),
        ];
    },
};

/* ---- 14. Reference counting + cyclic GC ---- */
VIZ["refcount-gc"] = {
    title: "CPython memory: refcounting + generational cycle GC",
    legend: [["lg-act", "refcount changed"], ["lg-out", "unreachable cycle"], ["lg-done", "freed"]],
    build() {
        const nodes = {
            va: { x: 25,  y: 20, w: 100, h: 42, label: "var: a" },
            vc: { x: 25,  y: 86, w: 100, h: 42, label: "var: c" },
            vb: { x: 25,  y: 152, w: 100, h: 42, label: "var: b" },
            na: { x: 215, y: 20, w: 165, h: 48, label: "Node A" },
            nb: { x: 215, y: 148, w: 165, h: 48, label: "Node B" },
            gc: { x: 455, y: 82, w: 155, h: 52, label: "Cyclic GC" },
        };
        const edges = [
            { a: "va", b: "na", id: "ea" },
            { a: "vc", b: "na", id: "ec" },
            { a: "vb", b: "nb", id: "eb" },
            { a: "na", b: "nb", id: "ab", off: -30 },
            { a: "nb", b: "na", id: "ba", off: -30 },
            { a: "gc", b: "na", id: "ga", label: "scan" },
            { a: "gc", b: "nb", id: "gb" },
        ];
        const f = (A, B, ns, es, note) => ({
            stage: scene(630, 222, nodes, edges, {
                n: { vc: "hide", ...ns },
                e: { ab: "hide", ba: "hide", ga: "hide", gb: "hide", ...es },
                label: { na: `A: ${A}`, nb: `B: ${B}` },
                caps: [[297, 112, ".peer"]].filter(() => es.ab !== "hide" && es.ab),
            }),
            note,
        });
        const gone = { va: "n-ghost", vb: "n-ghost" };
        const cyc = { ab: "e-idle", ba: "e-idle" };
        const noVars = { ea: "hide", eb: "hide" };
        return [
            f("refcnt 1", "refcnt 1", {}, {}, "<code>a = Node()</code> and <code>b = Node()</code>. Each object has one name pointing to it, so each <code>refcnt</code> is <code>1</code>."),
            f("refcnt 2", "refcnt 1", { vc: "n-act", na: "n-act" }, { ec: "e-act" }, "<code>c = a</code> adds another reference to the same object. Node A rises to <code>2</code>. Nothing is copied."),
            f("refcnt 1", "refcnt 1", { vc: "n-ghost", na: "n-act" }, { ec: "hide" }, "<code>del c</code> removes one name, so A drops to <code>1</code>. If a count reaches <code>0</code>, the object is freed <b>immediately</b>."),
            f("refcnt 1", "refcnt 2", { nb: "n-act" }, { ab: "e-act" }, "<code>a.peer = b</code>: an attribute is a reference too. Node B rises to <code>2</code>."),
            f("refcnt 2", "refcnt 2", { na: "n-act" }, { ab: "e-idle", ba: "e-act" }, "<code>b.peer = a</code> closes a <b>cycle</b>. Both counts are now <code>2</code>."),
            f("refcnt 1", "refcnt 2", { va: "n-ghost", na: "n-act" }, { ...cyc, ea: "hide" }, "<code>del a</code>: A drops to <code>1</code>. It is still reachable through <code>b.peer</code>, so keeping it is correct."),
            f("refcnt 1", "refcnt 1", { ...gone, na: "n-out", nb: "n-out" }, { ...cyc, ...noVars }, "<code>del b</code>: no name can reach A or B, yet each count is <code>1</code> because of the other. Refcounting alone can never free them."),
            f("outside refs 0", "outside refs 0", { ...gone, na: "n-out", nb: "n-out", gc: "n-act" }, { ...cyc, ...noVars, ga: "e-act", gb: "e-act" }, "The <b>cyclic GC</b> runs from time to time. It subtracts the references inside the group and finds <code>0</code> references from outside."),
            f("freed", "freed", { ...gone, na: "n-done", nb: "n-done", gc: "n-done" }, { ...noVars, ga: "e-done", gb: "e-done" }, "<b>Conclusion.</b> Refcounting frees most objects the moment the last reference goes. The cyclic GC exists for unreachable reference cycles."),
        ];
    },
};

/* ---- 15. LEGB & late-binding closure ---- */
VIZ["legb-closure"] = {
    title: "Closures capture variable cells, not snapshot values",
    legend: [["lg-act", "current step"], ["lg-out", "late-binding bug"], ["lg-done", "captured cleanly"]],
    options: [
        { value: "late", label: "Late-binding trap" },
        { value: "fixed", label: "Fix: lambda i=i" },
    ],
    build(opt = "late") {
        const fixed = opt === "fixed";
        const lines = [
            fixed ? "fns = [lambda i=i: i for i in range(3)]" : "fns = [lambda: i for i in range(3)]",
            "print([fn() for fn in fns])",
        ];
        const mk = (line, first, fns, out, note) => ({
            stage: codeHTML(lines, { [line]: "is-act" }) + panesHTML([
                { title: "Loop variable i", items: first, empty: "not set yet" },
                { title: "Functions", items: fns, empty: "none yet" },
                { title: "Call results", items: out, empty: "nothing called" },
            ]),
            note,
        });
        const act = (text) => ({ text, cls: "is-act" });
        const ok = (text) => ({ text, cls: "is-done" });
        const bad = (text) => ({ text, cls: "is-out" });
        if (fixed) {
            const d = ["fn0: default i=0", "fn1: default i=1", "fn2: default i=2"];
            return [
                mk(0, [], [], [], "The fix is <code>lambda i=i: i</code>. A default value is evaluated when the function is <b>created</b>, not when it is called."),
                mk(0, [act("i = 0")], [act(d[0])], [], "First pass: the default is evaluated now. <code>0</code> is stored in <code>fn0.__defaults__</code>."),
                mk(0, [act("i = 1")], [d[0], act(d[1])], [], "Second pass: <code>fn1</code> saves its own default, <code>1</code>. <code>fn0</code> still holds <code>0</code>."),
                mk(0, [act("i = 2")], [d[0], d[1], act(d[2])], [], "Third pass: <code>fn2</code> saves <code>2</code>. Three functions, three separate values."),
                mk(0, ["loop finished"], d, [], "The loop ends. The functions no longer care about the loop variable."),
                mk(1, ["loop finished"], [act(d[0]), d[1], d[2]], [ok("fn0() -> 0")], "<code>fn0()</code> gets no argument, so its <b>local</b> <code>i</code> takes the default <code>0</code>. Local is the first stop in LEGB."),
                mk(1, ["loop finished"], [d[0], act(d[1]), d[2]], [ok("fn0() -> 0"), ok("fn1() -> 1")], "<code>fn1()</code> uses its own default and returns <code>1</code>."),
                mk(1, ["loop finished"], [d[0], d[1], act(d[2])], [ok("fn0() -> 0"), ok("fn1() -> 1"), ok("fn2() -> 2")], "<code>fn2()</code> returns <code>2</code>. The list is <code>[0, 1, 2]</code>."),
                mk(1, ["loop finished"], [act(d[0]), d[1], d[2]], [{ text: "fn0(99) -> 99", cls: "is-cmp" }], "Watch out: <code>i</code> is now a real parameter. <code>fn0(99)</code> overrides the saved value. <code>functools.partial</code> is another way to fix a value."),
                mk(0, ["loop finished"], d.map(ok), [ok("[0, 1, 2]")], "<b>Conclusion.</b> <code>lambda i=i</code> copies the current value into each function at creation time, so the results are <code>[0, 1, 2]</code>."),
            ];
        }
        const l = ["fn0 -> cell(i)", "fn1 -> cell(i)", "fn2 -> cell(i)"];
        return [
            mk(0, [], [], [], "Three lambdas are built in a loop. Each body is just <code>i</code>, a name that is not local to the lambda."),
            mk(0, [act("cell i = 0")], [act(l[0])], [], "First pass, <code>i = 0</code>: <code>fn0</code> keeps a link to the <b>cell</b> of <code>i</code>, not the number <code>0</code>. Its body does not run."),
            mk(0, [act("cell i = 1")], [l[0], act(l[1])], [], "Second pass: the same cell now holds <code>1</code>. <code>fn1</code> links to it too."),
            mk(0, [act("cell i = 2")], [l[0], l[1], act(l[2])], [], "Third pass: the cell holds <code>2</code>. All three functions share this <b>one</b> cell."),
            mk(0, [bad("cell i = 2 (final)")], l, [], "The loop ends. The old values <code>0</code> and <code>1</code> were overwritten and saved nowhere."),
            mk(1, [bad("cell i = 2")], [act(l[0]), l[1], l[2]], [], "Now <code>fn0()</code> runs. <code>i</code> is not Local, so LEGB checks the Enclosing scope and reads the cell."),
            mk(1, [bad("cell i = 2")], [act(l[0]), l[1], l[2]], [bad("fn0() -> 2")], "The cell holds <code>2</code> right now, so <code>fn0()</code> returns <code>2</code>, not <code>0</code>."),
            mk(1, [bad("cell i = 2")], [l[0], act(l[1]), act(l[2])], [bad("fn0() -> 2"), bad("fn1() -> 2"), bad("fn2() -> 2")], "<code>fn1()</code> and <code>fn2()</code> read the same cell. The printed list is <code>[2, 2, 2]</code>."),
            mk(1, [bad("cell i = 2")], l.map(bad), [bad("[2, 2, 2]")], "<b>Conclusion.</b> A closure looks the name up <b>when it is called</b>, not when it is created. Choose <b>Fix</b> to see each value captured early."),
        ];
    },
};

/* ---- 16. Function parameter binding ---- */
VIZ["arg-binding"] = {
    title: 'Binding request("GET", "/items", 10, "Accept", retries=3, page=2)',
    legend: [["lg-act", "binding now"], ["lg-done", "bound"], ["lg-out", "error"], ["lg-idle", "waiting"]],
    build() {
        const sig = ["def request(method, url, /, timeout=5, *headers, retries=1, **query):"];
        const args = ['"GET"', '"/items"', "10", '"Accept"', "retries=3", "page=2"];
        const init = ["method = ?", "url = ?", "timeout = 5", "headers = ()", "retries = 1", "query = {}"];
        const bound = ['method = "GET"', 'url = "/items"', "timeout = 10", 'headers = ("Accept",)', "retries = 3", "query = {'page': 2}"];
        const mk = (n, note) => ({
            stage: codeHTML(sig, { 0: "is-act" }) + panesHTML([
                { title: "Call arguments", items: args.map((text, i) => ({ text, cls: i === n - 1 ? "is-act" : i < n - 1 ? "is-ghost" : "" })) },
                { title: "Parameter slots", items: init.map((t, i) => (i < n ? { text: bound[i], cls: i === n - 1 ? "is-act" : "is-done" } : { text: t })) },
            ]),
            note,
        });
        return [
            mk(0, "Before the body runs, Python fills every parameter. <code>/</code> ends the positional-only ones and <code>*headers</code> collects spare positionals."),
            mk(1, "<code>\"GET\"</code> is the first positional argument, so it fills <code>method</code>."),
            mk(2, "<code>\"/items\"</code> fills <code>url</code>. These two sit before <code>/</code> and can only be passed by position."),
            mk(3, "<code>10</code> fills the next slot, <code>timeout</code>, and replaces its default <code>5</code>."),
            mk(4, "No ordinary slot is left, so <code>\"Accept\"</code> goes into the tuple <code>headers</code>."),
            mk(5, "<code>retries=3</code> names the keyword-only parameter after <code>*headers</code>. A plain positional value could never reach it."),
            mk(6, "No parameter is called <code>page</code>, so <code>**query</code> catches it as <code>{'page': 2}</code>."),
            {
                stage: codeHTML(sig, { 0: "is-act" }) + panesHTML([
                    { title: "Values inside the function", items: bound.map((text) => ({ text, cls: "is-done" })) },
                ]),
                note: "All slots are filled and the body runs. <code>print(method, headers, retries, query)</code> shows <code>GET ('Accept',) 3 {'page': 2}</code>.",
            },
            {
                stage: codeHTML(['request(method="GET", url="/items")'], { 0: "is-out" }) + panesHTML([
                    { title: "Positional-only slots", items: [{ text: "method = missing", cls: "is-out" }, { text: "url = missing", cls: "is-out" }] },
                    { title: "**query", items: [{ text: "{'method': 'GET', 'url': '/items'}", cls: "is-cmp" }] },
                ]),
                note: "Edge case: names cannot fill positional-only slots. They fall into <code>query</code>, and Python raises <code>TypeError: request() missing 2 required positional arguments</code>.",
            },
            {
                stage: codeHTML(sig, { 0: "is-act" }) + panesHTML([
                    { title: "Before /", items: [{ text: "position only", cls: "is-done" }] },
                    { title: "Between / and *headers", items: [{ text: "position or name", cls: "is-done" }] },
                    { title: "After *headers", items: [{ text: "name only", cls: "is-done" }] },
                ]),
                note: "<b>Conclusion.</b> Positional arguments fill slots from the left and spares go to <code>*headers</code>. Keywords match by name and unknown ones go to <code>**query</code>.",
            },
        ];
    },
};

/* ---- 17. Structural pattern matching ---- */
VIZ["pattern-matching"] = {
    title: "match/case: shape first, then the guard",
    legend: [["lg-cmp", "checking pattern"], ["lg-act", "binding / matched"], ["lg-out", "failed or skipped"]],
    build() {
        const lines = [
            "match event:",
            '    case {"type": "click", "pos": [x, y]} if x >= 0 and y >= 0:',
            '        return f"Click at ({x}, {y})"',
            "    case Point(x=0, y=0):",
            '        return "Origin"',
            "    case Point(x=x, y=y) if x == y:",
            '        return f"Diagonal at {x}"',
            '    case ["quit" | "exit", *rest]:',
            '        return f"Stopping (extra={rest})"',
            "    case _:",
            '        return "Unhandled"',
        ];
        const f = (subject, marks, names, note) => ({
            stage: codeHTML(lines, marks) + panesHTML([
                { title: "event", items: [subject] },
                { title: "Names and result", items: names, empty: "nothing bound" },
            ]),
            note,
        });
        const e1 = '{"type": "click", "pos": [12, 34], "ts": 999}';
        const e2 = '{"type": "click", "pos": [-1, 4]}';
        const e3 = "Point(5, 5)";
        const e4 = '["exit", "--force"]';
        const act = (text) => ({ text, cls: "is-act" });
        const ok = (text) => ({ text, cls: "is-done" });
        const bad = (text) => ({ text, cls: "is-out" });
        return [
            f(e1, { 0: "is-act" }, [], "<code>match</code> tries each <code>case</code> from top to bottom. The first event is a click dict with an extra key <code>ts</code>."),
            f(e1, { 1: "is-cmp" }, [ok('"type" == "click"')], "Case 1 asks for a mapping with <code>type</code> equal to <code>\"click\"</code>. That fits. The extra key <code>ts</code> is ignored."),
            f(e1, { 1: "is-act" }, [act("x = 12"), act("y = 34")], "<code>\"pos\": [x, y]</code> needs a sequence of exactly 2 items. It binds <code>x = 12</code> and <code>y = 34</code>."),
            f(e1, { 1: "is-act", 2: "is-act" }, [ok("x = 12"), ok("y = 34"), ok('"Click at (12, 34)"')], "The guard <code>x >= 0 and y >= 0</code> is <code>True</code>, so case 1 runs. No later case is tried."),
            f(e2, { 1: "is-out", 9: "is-cmp" }, [bad("x = -1, guard is False")], "New event with <code>x = -1</code>. The shape fits but the guard fails, so Python moves on. No other shape fits a dict until <code>_</code>."),
            f(e2, { 1: "is-out", 3: "is-out", 5: "is-out", 7: "is-out", 9: "is-act", 10: "is-act" }, [ok('"Unhandled"')], "The wildcard <code>case _</code> matches anything, so the result is <code>\"Unhandled\"</code>."),
            f(e3, { 1: "is-out", 3: "is-cmp" }, [], "Third event, <code>Point(5, 5)</code>. It is not a mapping. Case 2 checks the class, then <code>x == 0</code>, which fails."),
            f(e3, { 1: "is-out", 3: "is-out", 5: "is-act", 6: "is-act" }, [ok("x = 5"), ok("y = 5"), ok('"Diagonal at 5"')], "Case 3 captures both attributes. The guard <code>x == y</code> is <code>True</code>."),
            f(e4, { 1: "is-out", 3: "is-out", 5: "is-out", 7: "is-act", 8: "is-act" }, [ok("rest = ['--force']"), ok("\"Stopping (extra=['--force'])\"")], "A list event: the first item is <code>\"exit\"</code>, one of the two allowed words. <code>*rest</code> takes the remaining items."),
            f("any value", { 0: "is-act", 1: "is-cmp", 3: "is-cmp", 5: "is-cmp", 7: "is-cmp", 9: "is-cmp" }, [ok("first fitting case wins")], "<b>Conclusion.</b> A case runs only if the <b>shape</b> fits and the <b>guard</b> is true. Order matters, so put specific patterns first and <code>_</code> last."),
        ];
    },
};

/* ---- 18. Unicode code points -> UTF-8 bytes ---- */
VIZ["unicode-utf8"] = {
    title: 'UTF-8 encoding: "café" (4 code points -> 5 bytes)',
    legend: [["lg-act", "encoding now"], ["lg-done", "1-byte ASCII"], ["lg-cmp", "2-byte UTF-8"], ["lg-out", "wrong codec"]],
    build() {
        const cp = ["'c' U+0063", "'a' U+0061", "'f' U+0066", "'é' U+00E9"];
        const by = ["0x63", "0x61", "0x66", "0xc3", "0xa9"];
        const mk = (s, b, note, t1 = "str (code points)", t2 = "bytes (UTF-8)") => ({
            stage: panesHTML([
                { title: t1, items: s },
                { title: t2, items: b, empty: "nothing encoded yet" },
            ]),
            note,
        });
        const done = (n) => cp.map((text, i) => (i < n ? { text, cls: i === n - 1 ? "is-act" : "is-done" } : text));
        const out = (n) => by.slice(0, n).map((text, i) => ({ text, cls: i === n - 1 ? "is-act" : "is-done" }));
        const two = [...by.slice(0, 3).map((text) => ({ text, cls: "is-done" })), { text: "0xc3", cls: "is-cmp" }, { text: "0xa9", cls: "is-cmp" }];
        const all = [...cp.slice(0, 3).map((text) => ({ text, cls: "is-done" })), { text: cp[3], cls: "is-cmp" }];
        return [
            mk(cp, [], "<code>s = \"café\"</code> is 4 code points, so <code>len(s) == 4</code>. <code>s.encode(\"utf-8\")</code> turns them into bytes one at a time."),
            mk(done(1), out(1), "<code>'c'</code> is <code>U+0063</code>. Values up to <code>U+007F</code> (ASCII) need one byte: <code>0x63</code>."),
            mk(done(2), out(2), "<code>'a'</code> is <code>U+0061</code> and becomes the single byte <code>0x61</code>."),
            mk(done(3), out(3), "<code>'f'</code> is <code>U+0066</code> and becomes <code>0x66</code>."),
            mk(all, [{ text: "110xxxxx 10xxxxxx", cls: "is-cmp" }, { text: "11000011 10101001", cls: "is-cmp" }], "<code>'é'</code> is <code>U+00E9</code> (233), above 127. UTF-8 spreads its bits over two bytes with fixed prefixes.", "str (code points)", "2-byte pattern, then filled"),
            mk(all, two, "The two filled bytes are <code>0xc3 0xa9</code>. The result is <code>b'caf\\xc3\\xa9'</code> with <code>len() == 5</code>."),
            mk([{ text: "'café'", cls: "is-done" }], two, "Decoding reverses it. The prefix <code>110</code> in <code>0xc3</code> says this character uses 2 bytes, so <code>decode(\"utf-8\")</code> gives back <code>'café'</code>.", "decode(\"utf-8\") result"),
            mk([{ text: "'cafÃ©'", cls: "is-out" }], two, "Wrong codec: <code>decode(\"latin-1\")</code> reads one byte per character and silently gives <code>'cafÃ©'</code>.", "decode(\"latin-1\") result"),
            mk([{ text: "UnicodeDecodeError", cls: "is-out" }], two, "<code>decode(\"ascii\")</code> fails loudly instead: byte <code>0xc3</code> at position <code>3</code> is above 127.", "decode(\"ascii\") result"),
            mk([{ text: "len(str) = 4", cls: "is-done" }], [{ text: "len(bytes) = 5", cls: "is-cmp" }], "<b>Conclusion.</b> Characters and bytes are different things. Decode on input, work with <code>str</code>, encode on output, and always use the same encoding."),
        ];
    },
};

/* ---- 19. C3 MRO diamond & cooperative super() ---- */
VIZ["mro-diamond"] = {
    title: "C3 MRO for Diamond(Left, Right) -> [Diamond, Left, Right, Base]",
    legend: [["lg-act", "running now"], ["lg-cmp", "waiting on super()"], ["lg-done", "returned"], ["lg-idle", "not reached"]],
    build() {
        const nodes = {
            D: { x: 250, y: 10,  w: 130, h: 42, label: "Diamond" },
            L: { x: 64,  y: 80,  w: 130, h: 42, label: "Left" },
            R: { x: 436, y: 80,  w: 130, h: 42, label: "Right" },
            B: { x: 250, y: 150, w: 130, h: 42, label: "Base" },
        };
        const edges = [
            { a: "D", b: "L", id: "dl" },
            { a: "L", b: "R", id: "lr", label: "next in MRO", dash: true },
            { a: "R", b: "B", id: "rb" },
            { a: "D", b: "R", id: "dr" },
            { a: "L", b: "B", id: "lb" },
        ];
        const f = (n, e, mro, ret, note) => ({
            stage: scene(630, 204, nodes, edges, { n, e: { lr: "hide", ...e } }) + panesHTML([
                { title: "Diamond.__mro__", items: mro, empty: "computed at class creation" },
                { title: "trace() returns", items: ret, empty: "nothing yet" },
            ]),
            note,
        });
        const names = ["Diamond", "Left", "Right", "Base", "object"];
        const m = (i) => names.map((text, k) => (k === i ? { text, cls: "is-act" } : text));
        const w = "n-cmp";
        const ret = (text) => [{ text, cls: "is-done" }];
        return [
            f({}, {}, [], [], "The diamond: <code>Left</code> and <code>Right</code> both inherit <code>Base</code>, and <code>Diamond</code> inherits <code>(Left, Right)</code>."),
            f({}, {}, m(-1), [], "When the class is created, C3 flattens the tree into one list. Children come before parents, and <code>Left</code> stays before <code>Right</code>."),
            f({ D: "n-act" }, {}, m(0), [], "<code>Diamond().trace()</code> starts at the first entry. It builds <code>['Diamond']</code> and calls <code>super().trace()</code>."),
            f({ D: w, L: "n-act" }, { dl: "e-act" }, m(1), [], "The next entry is <code>Left</code>. It builds <code>['Left']</code> and calls <code>super()</code> too."),
            f({ D: w, L: w, R: "n-act" }, { dl: "e-done", lr: "e-act" }, m(2), [], "<code>super()</code> in <code>Left</code> goes to <code>Right</code>, not to <code>Base</code>. It means <b>next in the MRO</b> of the object, not the parent."),
            f({ D: w, L: w, R: w, B: "n-act" }, { dl: "e-done", lr: "e-done", rb: "e-act" }, m(3), [], "<code>Right</code> calls <code>super()</code> and reaches <code>Base</code>. Only now does <code>Base</code> run."),
            f({ D: w, L: w, R: w, B: "n-done" }, { dl: "e-done", lr: "e-done", rb: "e-done" }, m(3), ret("Base: ['Base']"), "<code>Base.trace()</code> makes no further call and returns <code>['Base']</code>."),
            f({ D: w, L: w, R: "n-done", B: "n-done" }, { dl: "e-done", lr: "e-done", rb: "e-done" }, m(2), ret("Right: ['Right', 'Base']"), "<code>Right</code> puts its own name in front and returns to its caller, <code>Left</code>."),
            f({ D: w, L: "n-done", R: "n-done", B: "n-done" }, { dl: "e-done", lr: "e-done", rb: "e-done" }, m(1), ret("Left: ['Left', 'Right', 'Base']"), "<code>Left</code> adds its name and returns to <code>Diamond</code>."),
            f({ D: "n-done", L: "n-done", R: "n-done", B: "n-done" }, { dl: "e-done", lr: "e-done", rb: "e-done" }, m(-1), ret("['Diamond', 'Left', 'Right', 'Base']"), "<b>Conclusion.</b> <code>super()</code> follows the MRO, so every class runs exactly once, <code>Base</code> included."),
        ];
    },
};

/* ---- 20. Dunder dispatch ---- */
VIZ["dunder-dispatch"] = {
    title: "Python Data Model: syntax dispatches to __dunder__ methods",
    legend: [["lg-act", "dispatching"], ["lg-done", "result"], ["lg-out", "not supported"]],
    build() {
        const nodes = {
            s: { x: 12,  y: 28, w: 160, h: 52, label: "" },
            d: { x: 212, y: 28, w: 230, h: 52, label: "" },
            r: { x: 482, y: 28, w: 160, h: 52, label: "" },
        };
        const edges = [{ a: "s", b: "d", id: "e1" }, { a: "d", b: "r", id: "e2" }];
        const f = (s, d, r, note, rs = "n-done") => ({
            stage: scene(654, 108, nodes, edges, {
                n: { s: "n-act", d: "n-cmp", r: rs },
                e: { e1: "e-act", e2: "e-done" },
                label: { s, d, r },
            }),
            note,
        });
        return [
            {
                stage: scene(654, 108, nodes, edges, { label: { s: "your syntax", d: "__dunder__ on the class", r: "result" } }),
                note: "Operators and built-ins do not know your classes. They call special methods that are looked up on the object's <b>type</b>.",
            },
            f("v1 + v2", "Vector.__add__(v1, v2)", "Vector(4, 6)", "With <code>v1 = Vector(1, 2)</code> and <code>v2 = Vector(3, 4)</code>, <code>+</code> calls <code>__add__</code> and gets <code>Vector(4, 6)</code>."),
            f("v1 + 5", "Vector.__add__(v1, 5)", "NotImplemented", "<code>5</code> is not a <code>Vector</code>, so <code>__add__</code> returns <code>NotImplemented</code>. It does not raise.", "n-out"),
            f("v1 + 5", "int.__radd__(5, v1)", "TypeError", "Python then tries the reflected method on the right side. <code>int</code> cannot handle it either, so you get <code>TypeError</code>.", "n-out"),
            f("v1 < v2", "Vector.__lt__(v1, v2)", "True", "<code>&lt;</code> calls <code>__lt__</code>, which compares squared lengths: <code>5 &lt; 25</code>. <code>total_ordering</code> fills in <code>&lt;=</code>, <code>&gt;</code> and <code>&gt;=</code>."),
            f("d[Vector(1, 2)]", "__hash__ then __eq__", "'start'", "With <code>d = {v1: 'start'}</code>, the lookup uses <code>__hash__</code> to find the slot and <code>__eq__</code> to confirm the key. Equal objects must have equal hashes."),
            f("bool(Vector(0, 0))", "Vector.__bool__(v)", "False", "Truth tests such as <code>if v:</code> call <code>__bool__</code>. The zero vector counts as false."),
            f("len(playlist)", "Playlist.__len__(playlist)", "song count", "<code>len()</code> calls <code>__len__</code>, so a container needs no custom <code>.size()</code> method."),
            f("double(21)", "Multiplier.__call__(...)", "42", "Calling an object runs <code>__call__</code>. The instance <code>double</code> then behaves like a function."),
            {
                stage: scene(654, 108, nodes, edges, { n: { s: "n-done", d: "n-done", r: "n-done" }, e: { e1: "e-done", e2: "e-done" }, label: { s: "plain syntax", d: "your dunder methods", r: "built-in feel" } }),
                note: "<b>Conclusion.</b> Define the matching dunder and your class works with Python's own syntax. Return <code>NotImplemented</code> for types you do not support.",
            },
        ];
    },
};

/* ---- 21. Descriptor lookup precedence ---- */
VIZ["descriptor-lookup"] = {
    title: "Attribute lookup priority: obj.attr",
    legend: [["lg-cmp", "checking tier"], ["lg-done", "wins lookup"], ["lg-out", "miss or rejected"], ["lg-idle", "not reached"]],
    build() {
        const nodes = {
            t1: { x: 16,  y: 20, w: 136, h: 56, label: "1. Data desc", sub: "__get__ + __set__" },
            t2: { x: 174, y: 20, w: 136, h: 56, label: "2. obj.__dict__", sub: "instance attrs" },
            t3: { x: 332, y: 20, w: 136, h: 56, label: "3. Class attr", sub: "non-data desc" },
            t4: { x: 490, y: 20, w: 136, h: 56, label: "4. __getattr__", sub: "fallback hook" },
        };
        const edges = [
            { a: "t1", b: "t2", id: "e1" },
            { a: "t2", b: "t3", id: "e2" },
            { a: "t3", b: "t4", id: "e3" },
        ];
        const base = ["_price: 12.5", "_qty: 4"];
        const f = (n, e, dict, result, note, rc = "is-done") => ({
            stage: scene(642, 108, nodes, edges, { n, e }) + panesHTML([
                { title: "o.__dict__", items: dict },
                { title: "Expression and result", items: result ? [{ text: result, cls: rc }] : [], empty: "walk the tiers in order" },
            ]),
            note,
        });
        const e1 = { e1: "e-act" };
        const e2 = { e1: "e-done", e2: "e-act" };
        const e3 = { e1: "e-done", e2: "e-done", e3: "e-act" };
        const inj = [...base, { text: "price: 999", cls: "is-ghost" }];
        return [
            f({}, {}, base, "", "<code>o = Order(12.5, 4)</code>. <code>price</code> is a <code>PositiveNumber</code> descriptor on the class. Reading <code>o.attr</code> checks four tiers."),
            f({ t1: "n-done" }, {}, base, "o.price -> 12.5", "Tier 1: the class has <code>price</code>, and it defines <code>__set__</code>. Its <code>__get__</code> wins and reads <code>_price</code>."),
            f({ t1: "n-out" }, {}, base, "o.price = -3 -> ValueError", "Writing also goes through the descriptor. <code>__set__</code> rejects <code>-3</code>, so <code>_price</code> stays <code>12.5</code>.", "is-out"),
            f({ t1: "n-done" }, {}, inj, "o.price -> 12.5", "Force <code>o.__dict__['price'] = 999</code>. The data descriptor still wins, so that entry is ignored. <code>@property</code> behaves the same way."),
            f({ t1: "n-out", t2: "n-done" }, e1, [base[0], { text: base[1], cls: "is-done" }, inj[2]], "o._qty -> 4", "Tier 2: <code>_qty</code> has no data descriptor, so the value in <code>o.__dict__</code> is returned."),
            f({ t1: "n-out", t2: "n-out", t3: "n-done" }, e2, base, "o.__init__ -> bound method", "Tier 3: functions define only <code>__get__</code>. It is not in <code>o.__dict__</code>, so the class function is found and bound to <code>o</code>."),
            f({ t1: "n-out", t2: "n-out", t3: "n-cmp" }, e2, [...base, { text: "tax: 1.25", cls: "is-act" }], "o.tax (first time) -> 1.25", "Suppose <code>tax</code> is a <code>@cached_property</code> for 10% of the price. It is non-data: it computes <code>1.25</code> and saves it in <code>o.__dict__</code>."),
            f({ t1: "n-out", t2: "n-done" }, e1, [...base, { text: "tax: 1.25", cls: "is-done" }], "o.tax (again) -> 1.25", "The next read stops at tier 2. The saved value beats the non-data descriptor, so nothing is computed again."),
            f({ t1: "n-out", t2: "n-out", t3: "n-out", t4: "n-cmp" }, e3, base, "o.colour -> AttributeError", "Tier 4: nothing has <code>colour</code>. Python calls <code>__getattr__</code> if the class defines it. <code>Order</code> does not, so <code>AttributeError</code> is raised.", "is-out"),
            f({ t1: "n-done", t2: "n-done", t3: "n-done", t4: "n-done" }, { e1: "e-done", e2: "e-done", e3: "e-done" }, base, "data desc > __dict__ > class attr > __getattr__", "<b>Conclusion.</b> A data descriptor beats the instance dict, the instance dict beats non-data descriptors, and <code>__getattr__</code> runs only after all of them miss."),
        ];
    },
};

/* ---- 22. Generator lazy yield vs eager list ---- */
VIZ["generator-yield"] = {
    title: "Lazy generator (O(1) RAM) vs eager list (O(n) RAM)",
    legend: [["lg-act", "currently yielded / allocated"], ["lg-done", "consumed"], ["lg-out", "all in RAM at once"]],
    options: [
        { value: "generator", label: "Generator (yield)" },
        { value: "list", label: "Eager list" },
    ],
    build(opt = "generator") {
        const all = [0, 1, 1, 2, 3, 5, 8, 13];
        if (opt === "list") {
            const mk = (built, used, state, note) => ({
                stage: panesHTML([
                    { title: "Function frame", items: [state] },
                    { title: "RAM (result list)", items: all.slice(0, built).map((v, i) => ({ text: String(v), cls: i < used ? "is-done" : "is-out" })), empty: "[]" },
                    { title: "Consumer", items: used ? [{ text: "got " + all.slice(0, used).join(", "), cls: "is-done" }] : [], empty: "still waiting" },
                ]),
                note,
            });
            const run = (t) => ({ text: t, cls: "is-act" });
            const gone = { text: "returned and gone", cls: "is-done" };
            return [
                mk(0, 0, run("a=0, b=1, result=[]"), "The eager version of <code>fibonacci(20)</code> appends every value to a list and returns the list at the end."),
                mk(1, 0, run("a=1, b=1"), "It appends <code>0</code> and keeps looping. The caller cannot see it yet."),
                mk(3, 0, run("a=2, b=3"), "Then <code>1</code> and <code>1</code> are appended. All three values stay in memory."),
                mk(5, 0, run("a=5, b=8"), "<code>2</code> and <code>3</code> join them. The list grows with every turn of the loop."),
                mk(8, 0, run("a=21, b=34"), "After <code>13</code>, <code>a</code> becomes <code>21</code>. <code>21 &lt;= 20</code> is false, so the loop ends with <b>8</b> values stored."),
                mk(8, 0, gone, "Only now does the caller get the list. It waited for all the work before seeing the first value."),
                mk(8, 1, gone, "Suppose it needs just the first value, <code>0</code>. The other seven were computed and stored for nothing."),
                mk(8, 1, gone, "With a limit of millions of items the same code allocates a slot for each one. With no limit at all, it never returns."),
                mk(8, 8, gone, "<b>Conclusion.</b> An eager list costs <code>O(n)</code> memory and does all the work first. Use it when you need the values again or need indexing."),
            ];
        }
        const mk = (frame, cls, got, note) => ({
            stage: panesHTML([
                { title: "Generator frame", items: [{ text: frame, cls }] },
                { title: "Latest value", items: got.length ? [{ text: String(got[got.length - 1]), cls: "is-act" }] : [], empty: "nothing yet" },
                { title: "Caller has received", items: got.length ? [{ text: got.join(", "), cls: "is-done" }] : [], empty: "nothing yet" },
            ]),
            note,
        });
        const upto = (n) => all.slice(0, n);
        return [
            mk("not started", "is-act", [], "Calling <code>fibonacci(20)</code> returns a generator object at once. None of the body has run."),
            mk("paused at yield: a=0, b=1", "is-act", upto(1), "The first <code>next()</code> runs <code>a, b = 0, 1</code>, reaches <code>yield a</code>, hands out <code>0</code> and freezes the frame."),
            mk("paused at yield: a=1, b=1", "is-act", upto(2), "The second <code>next()</code> resumes right after <code>yield</code>, updates <code>a, b</code>, loops and yields <code>1</code>."),
            mk("paused at yield: a=1, b=2", "is-act", upto(3), "The next call yields <code>1</code> again. The frame remembers <code>a</code> and <code>b</code> between calls."),
            mk("paused at yield: a=2, b=3", "is-act", upto(4), "Now it yields <code>2</code>. The generator keeps only <code>a</code>, <code>b</code> and <code>limit</code>, never the old values."),
            mk("paused at yield: a=8, b=13", "is-act", upto(7), "Three more calls give <code>3</code>, <code>5</code> and <code>8</code>. Work happens only when the caller asks."),
            mk("paused at yield: a=13, b=21", "is-act", upto(8), "The next call yields <code>13</code>, the last value that is not above the limit."),
            mk("finished (frame released)", "is-done", upto(8), "One more <code>next()</code> makes <code>a = 21</code>. <code>21 &lt;= 20</code> is false, the function ends and <code>StopIteration</code> is raised. A <code>for</code> loop handles it for you."),
            mk("exhausted", "is-out", upto(8), "Calling <code>next()</code> again raises <code>StopIteration</code> again. A generator can be read <b>once</b>; call <code>fibonacci(20)</code> for a fresh one."),
            mk("exhausted", "is-done", upto(8), "<b>Conclusion.</b> A generator produces one value per request and keeps only its paused frame (<code>O(1)</code> memory here), so it can feed huge or endless streams."),
        ];
    },
};

/* ---- 23. Decorator wrap at def time vs call time ---- */
VIZ["decorator-wrap"] = {
    title: "Decorator lifecycle: wrap once at def time, intercept every call",
    legend: [["lg-act", "executing"], ["lg-done", "wrapped / returned"]],
    build() {
        const nodes = {
            caller: { x: 6,   y: 40, w: 120, h: 56, label: "multiply(6, 7)", sub: "call site" },
            wrap:   { x: 184, y: 40, w: 150, h: 56, label: "trace.wrapper", sub: "@wraps(multiply)" },
            orig:   { x: 426, y: 40, w: 164, h: 56, label: "original multiply", sub: "return a * b" },
        };
        const edges = [
            { a: "caller", b: "wrap", id: "e1", label: "call", off: 12 },
            { a: "wrap",   b: "caller", id: "e4", label: "42", off: 12 },
            { a: "wrap",   b: "orig", id: "e2", label: "fn(*args)", off: 12 },
            { a: "orig",   b: "wrap", id: "e3", label: "42", off: 12 },
        ];
        const none = { e1: "hide", e2: "hide", e3: "hide", e4: "hide" };
        const f = (n, e, name, out, note) => ({
            stage:
                scene(595, 140, nodes, edges, { n, e: { ...none, ...e } }) +
                panesHTML([
                    { title: "The name multiply points to", items: [name] },
                    { title: "Printed output", items: out ? [{ text: out, cls: "is-done" }] : [], empty: "nothing yet" },
                ]),
            note,
        });
        const orig = { text: "original function", cls: "is-act" };
        const wrapped = { text: "wrapper (named multiply)", cls: "is-done" };
        const line = "multiply(6, 7) -> 42";
        return [
            f({ wrap: "hide", orig: "n-act" }, {}, orig, "", "Python runs <code>def multiply</code> while the module loads. A function object now exists."),
            f({ wrap: "n-act", orig: "n-act" }, {}, orig, "", "<code>@trace</code> calls <code>trace(multiply)</code> right away. The original function arrives as <code>fn</code>."),
            f({ wrap: "n-act", orig: "n-done" }, {}, orig, "", "<code>trace</code> creates <code>wrapper</code>, which keeps <code>fn</code> in its closure. <code>@wraps(fn)</code> copies the name and docstring onto it."),
            f({ wrap: "n-done", orig: "n-done" }, {}, wrapped, "", "<code>trace</code> returns <code>wrapper</code> and the name <code>multiply</code> is rebound to it. Wrapping happens <b>once</b>."),
            f({ caller: "n-act", wrap: "n-act" }, { e1: "e-act" }, wrapped, "", "Later, <code>multiply(6, 7)</code> really calls <code>wrapper(6, 7)</code>, with <code>args = (6, 7)</code>."),
            f({ wrap: "n-done", orig: "n-act" }, { e1: "e-done", e2: "e-act" }, wrapped, "", "<code>wrapper</code> runs <code>fn(*args, **kwargs)</code>, which is the original <code>multiply(6, 7)</code>."),
            f({ wrap: "n-act", orig: "n-done" }, { e1: "e-done", e2: "e-done", e3: "e-act" }, wrapped, "", "The original returns <code>42</code> to <code>wrapper</code>, which stores it in <code>result</code>."),
            f({ wrap: "n-act", orig: "n-done" }, { e1: "e-done", e2: "e-done", e3: "e-done" }, wrapped, line, "<code>wrapper</code> adds its own work: it prints <code>multiply(6, 7) -&gt; 42</code>."),
            f({ caller: "n-done", wrap: "n-done", orig: "n-done" }, { e1: "e-done", e2: "e-done", e3: "e-done", e4: "e-act" }, wrapped, line, "<code>wrapper</code> returns <code>result</code>. Without that <code>return</code>, every decorated call would give <code>None</code>."),
            f({ caller: "n-done", wrap: "n-done", orig: "n-done" }, { e1: "e-done", e2: "e-done", e3: "e-done", e4: "e-done" }, wrapped, line, "<b>Conclusion.</b> A decorator replaces the function once, at definition time; the wrapper then runs on every call. <code>@functools.wraps(fn)</code> keeps <code>multiply.__name__</code> correct."),
        ];
    },
};

/* ---- 24. Context manager rollback on exception ---- */
VIZ["context-exit"] = {
    title: "Transactional context manager: rollback on error",
    legend: [["lg-act", "active"], ["lg-out", "exception raised"], ["lg-done", "rolled back cleanly"]],
    build() {
        const src = [
            "@contextmanager",
            "def managed_list(items):",
            "    snapshot = list(items)",
            "    try:",
            "        yield items",
            "    except Exception:",
            "        items[:] = snapshot",
            "        raise",
            "",
            "with managed_list(data) as d:",
            "    d.append(3)",
            "    raise RuntimeError('boom')",
        ];
        const mk = (line, cls, data, snap, status, note) => ({
            stage: stackHTML(
                codeHTML(src, line === null ? {} : { [line]: cls }),
                panesHTML([
                    { title: "data (also d)", items: [data] },
                    { title: "snapshot", items: snap ? [snap] : [], empty: "not made yet" },
                    { title: "Phase", items: [status] },
                ])
            ),
            note,
        });
        const p = (text, cls) => ({ text, cls });
        const copy = p("[1, 2]", "is-done");
        return [
            mk(9, "is-act", p("[1, 2]"), null, p("starting the with statement", "is-act"), "<code>data = [1, 2]</code>. The <code>with</code> line calls <code>managed_list(data)</code> and then its <code>__enter__</code>."),
            mk(2, "is-act", p("[1, 2]"), p("[1, 2]", "is-act"), p("__enter__", "is-act"), "<code>__enter__</code> runs the generator up to <code>yield</code>. First it saves a <b>copy</b>, <code>snapshot = [1, 2]</code>."),
            mk(4, "is-cmp", p("[1, 2]", "is-act"), copy, p("generator paused at yield", "is-cmp"), "<code>yield items</code> pauses the generator. The yielded object becomes <code>d</code>: the same list as <code>data</code>, not a copy."),
            mk(10, "is-act", p("[1, 2, 3]", "is-act"), copy, p("inside the with body", "is-act"), "The body runs <code>d.append(3)</code>. <code>data</code> is now <code>[1, 2, 3]</code>; the snapshot is unchanged."),
            mk(11, "is-out", p("[1, 2, 3]", "is-out"), copy, p("RuntimeError raised", "is-out"), "The body raises <code>RuntimeError('boom')</code>. The rest of the body is skipped."),
            mk(4, "is-out", p("[1, 2, 3]", "is-out"), copy, p("__exit__ throws into generator", "is-out"), "<code>__exit__</code> receives the error and throws it into the generator, so it appears at the <code>yield</code> line."),
            mk(6, "is-act", p("[1, 2]", "is-done"), copy, p("except block: restore", "is-act"), "<code>except Exception</code> catches it. <code>items[:] = snapshot</code> changes the list <b>in place</b>, so <code>data</code> is <code>[1, 2]</code> again."),
            mk(7, "is-out", p("[1, 2]", "is-done"), copy, p("re-raise", "is-out"), "<code>raise</code> sends the same error on. Without it, the error would be silently swallowed."),
            mk(null, "", p("[1, 2]", "is-done"), copy, p("caller handles RuntimeError", "is-done"), "<b>Conclusion.</b> Code before <code>yield</code> is setup, code after it is exit. Catch the error to roll back, then re-raise: <code>data</code> stays <code>[1, 2]</code>."),
        ];
    },
};

/* ---- 25. deque.popleft() O(1) vs list.pop(0) O(n) ---- */
VIZ["deque-vs-list"] = {
    title: "Front removal: list.pop(0) shifts O(n) vs deque.popleft() O(1)",
    legend: [["lg-out", "popped"], ["lg-cmp", "must shift left"], ["lg-act", "moving now"], ["lg-done", "untouched / in place"]],
    options: [
        { value: "list", label: "list.pop(0) — O(n)" },
        { value: "deque", label: "deque.popleft() — O(1)" },
    ],
    build(opt = "list") {
        const f = (arr, m, t, work, note) => ({ stage: stackHTML(cellsHTML(arr, m, t), rowHTML("work so far", [{ t: work }])), note });
        if (opt === "deque") {
            const d = "is-done";
            return [
                f(["A", "B", "C", "D", "E"], {}, { 0: "head", 4: "tail" }, "0 items moved", "<code>q = deque('ABCDE')</code>. A deque knows where its head and its tail are."),
                f(["A", "B", "C", "D", "E"], { 0: "is-active" }, { 0: "head", 4: "tail" }, "0 items moved", "<code>q.popleft()</code> looks only at the head, which holds <code>A</code>."),
                f(["·", "B", "C", "D", "E"], { 0: "is-out", 1: d, 2: d, 3: d, 4: d }, { 1: "head", 4: "tail" }, "0 items moved", "<code>A</code> is returned and the head moves one step right. <code>B</code> to <code>E</code> stay exactly where they are."),
                f(["B", "C", "D", "E"], { 0: "is-active" }, { 0: "head", 3: "tail" }, "0 items moved", "The next <code>popleft()</code> does the same small job on <code>B</code>."),
                f(["·", "C", "D", "E"], { 0: "is-out", 1: d, 2: d, 3: d }, { 1: "head", 3: "tail" }, "0 items moved", "The head moves again. The cost does not depend on how many items remain."),
                f(["C", "D", "E", "F"], { 3: "is-active" }, { 0: "head", 3: "tail" }, "0 items moved", "<code>q.append('F')</code> writes at the tail, also <code>O(1)</code>. Pop from the head and append at the tail make a queue."),
                f(["Z", "C", "D", "E", "F"], { 0: "is-active" }, { 0: "head", 4: "tail" }, "0 items moved", "<code>q.appendleft('Z')</code> is <code>O(1)</code> too. A list would have to shift everything to do this."),
                f(["Z", "C", "D", "E", "F"], { 2: "is-cmp" }, { 2: "q[2]" }, "0 items moved", "The trade-off: reading from the middle, such as <code>q[2]</code>, is slower than in a list. CPython stores a deque as linked blocks."),
                f(["Z", "C", "D", "E", "F"], { 0: d, 1: d, 2: d, 3: d, 4: d }, {}, "0 items moved", "<b>Conclusion.</b> Use <code>collections.deque</code> for queues and BFS: both ends are <code>O(1)</code>."),
            ];
        }
        const c = "is-cmp";
        const d = "is-done";
        return [
            f(["A", "B", "C", "D", "E"], {}, {}, "0 items moved", "<code>q = list('ABCDE')</code>. A list keeps its items in one row of slots, and index <code>0</code> is the first slot."),
            f(["A", "B", "C", "D", "E"], { 0: "is-out" }, { 0: "pop(0)" }, "0 items moved", "<code>q.pop(0)</code> takes out <code>A</code> to return it."),
            f(["·", "B", "C", "D", "E"], { 0: "is-ghost", 1: c, 2: c, 3: c, 4: c }, {}, "0 items moved", "Slot <code>0</code> is now a hole. A list may not have holes, so <b>four</b> items must move left."),
            f(["B", "·", "C", "D", "E"], { 0: d, 1: "is-ghost", 2: c, 3: c, 4: c }, {}, "1 item moved", "<code>B</code> moves to slot <code>0</code>."),
            f(["B", "C", "·", "D", "E"], { 0: d, 1: d, 2: "is-ghost", 3: c, 4: c }, {}, "2 items moved", "<code>C</code> moves to slot <code>1</code>."),
            f(["B", "C", "D", "·", "E"], { 0: d, 1: d, 2: d, 3: "is-ghost", 4: c }, {}, "3 items moved", "<code>D</code> moves to slot <code>2</code>."),
            f(["B", "C", "D", "E"], { 0: d, 1: d, 2: d, 3: d }, {}, "4 items moved", "<code>E</code> moves to slot <code>3</code>. CPython does this as one fast memory move, but its cost still grows with the length."),
            f(["B", "C", "D", "E"], { 0: "is-out", 1: c, 2: c, 3: c }, { 0: "pop(0)" }, "4 + 3 to move", "The next <code>pop(0)</code> pays again: three more items. Emptying a long list this way is <code>O(n²)</code> in total."),
            f(["C", "D", "E"], { 0: d, 1: d, 2: d }, {}, "7 items moved", "<b>Conclusion.</b> <code>list.pop(0)</code> is <code>O(n)</code>. <code>list.pop()</code> from the end is cheap; for front removal use <code>deque.popleft()</code>."),
        ];
    },
};

/* ---- 26. Regex greedy vs non-greedy backtracking ---- */
VIZ["regex-backtrack"] = {
    title: 'Greedy "<b>.*</b>" vs Non-greedy "<b>.*?</b>"',
    legend: [["lg-act", "taken by .* / .*?"], ["lg-cmp", "testing </b> here"], ["lg-out", "fails or overshoots"], ["lg-done", "match"]],
    build() {
        const tokens = ["<b>", "o", "n", "e", "</b>", " and ", "<b>", "two", "</b>"];
        const paint = (from, to, cls) => {
            const m = {};
            for (let i = from; i <= to; i += 1) m[i] = cls;
            return m;
        };
        const f = (pattern, m, note) => ({
            stage: stackHTML(rowHTML("pattern", [{ t: pattern }]), cellsHTML(tokens, m, {})),
            note,
        });
        const G = "<b>.*</b>";
        const L = "<b>.*?</b>";
        return [
            f(G, {}, 'Text: <code>"&lt;b&gt;one&lt;/b&gt; and &lt;b&gt;two&lt;/b&gt;"</code>. We want each bold part on its own. First try the greedy pattern.'),
            f(G, { 0: "is-done" }, "The literal <code>&lt;b&gt;</code> in the pattern matches the first tag."),
            f(G, { 0: "is-done", ...paint(1, 8, "is-active") }, "Greedy <code>.*</code> takes as much as it can: everything up to the end of the string."),
            f(G, { 0: "is-done", ...paint(1, 7, "is-active"), 8: "is-cmp" }, "The pattern still needs <code>&lt;/b&gt;</code>, but no text is left. The engine <b>backtracks</b>: <code>.*</code> gives back one character at a time and tries again."),
            f(G, paint(0, 8, "is-out"), "After giving back 4 characters, <code>&lt;/b&gt;</code> fits at the very end. The single match is the whole string: <b>too much</b>."),
            f(L, { 0: "is-done", 1: "is-cmp" }, "Now <code>.*?</code>. It first takes <b>nothing</b> and tries <code>&lt;/b&gt;</code> at <code>o</code>. That fails."),
            f(L, { 0: "is-done", 1: "is-active", 2: "is-active", 3: "is-cmp" }, "So it takes one more character and tries again: after <code>o</code>, after <code>on</code>. Both fail."),
            f(L, paint(0, 4, "is-done"), "After <code>one</code>, <code>&lt;/b&gt;</code> fits. The first match is <code>'&lt;b&gt;one&lt;/b&gt;'</code>."),
            f(L, { ...paint(0, 4, "is-done"), 5: "is-ghost", ...paint(6, 8, "is-done") }, "<code>findall</code> continues after that match. It skips <code>\" and \"</code> and finds <code>'&lt;b&gt;two&lt;/b&gt;'</code> the same way."),
            f(L, { ...paint(0, 4, "is-done"), ...paint(6, 8, "is-done") }, "<b>Conclusion.</b> Greedy <code>.*</code> gives 1 long match; lazy <code>.*?</code> gives 2 short ones. For simple tags, <code>[^&lt;]*</code> says the intent even more clearly."),
        ];
    },
};

/* ---- 27. asyncio event loop: concurrent vs blocking ---- */
VIZ["asyncio-event-loop"] = {
    title: "asyncio event loop: cooperative await vs blocking time.sleep",
    legend: [["lg-act", "running on loop"], ["lg-cmp", "waiting"], ["lg-out", "loop frozen!"], ["lg-done", "finished"]],
    options: [
        { value: "concurrent", label: "Non-blocking (await)" },
        { value: "blocking", label: "Blocking (time.sleep)" },
    ],
    build(opt = "concurrent") {
        const mk = (clock, loop, t1, t2, note) => ({
            stage: stackHTML(
                rowHTML("clock", [{ t: clock }]),
                panesHTML([
                    { title: "Event loop (1 thread)", items: [loop] },
                    { title: "Task 1", items: [t1] },
                    { title: "Task 2", items: [t2] },
                ])
            ),
            note,
        });
        const p = (text, cls) => ({ text, cls });
        const ready = p("ready", "");
        if (opt === "blocking") {
            const frozen = p("frozen in time.sleep", "is-out");
            return [
                mk("t = 0s", p("picks Task 1", "is-act"), ready, ready, "Two tasks are scheduled. Each one calls <code>time.sleep(2)</code> inside <code>async def</code>."),
                mk("t = 0s", frozen, p("time.sleep(2)", "is-out"), ready, "Task 1 calls <code>time.sleep(2)</code>. There is no <code>await</code>, so it does <b>not</b> give control back."),
                mk("t = 1s", frozen, p("time.sleep(2)", "is-out"), p("cannot start", "is-out"), "One second later nothing else has run. Task 2, timers and sockets all wait for the one thread."),
                mk("t = 2s", p("free again", "is-act"), p("done", "is-done"), ready, "Task 1 returns. Only now can the loop pick another task."),
                mk("t = 2s", frozen, p("done", "is-done"), p("time.sleep(2)", "is-out"), "Task 2 starts 2 seconds late and freezes the loop again."),
                mk("t = 3s", frozen, p("done", "is-done"), p("time.sleep(2)", "is-out"), "The two waits happen one after the other. Nothing overlaps."),
                mk("t = 4s", p("all done", "is-done"), p("done", "is-done"), p("done", "is-done"), "Total time is <code>2 + 2 = 4s</code>, the <b>sum</b> of the waits."),
                mk("t = 4s", p("fix: give control back", "is-cmp"), p("await asyncio.sleep(2)", "is-cmp"), p("await asyncio.to_thread(...)", "is-cmp"), "Use <code>await asyncio.sleep</code> for a pause. For a blocking library call, move it to a thread with <code>await asyncio.to_thread(...)</code>."),
                mk("t = 4s", p("never block the loop", "is-done"), p("done", "is-done"), p("done", "is-done"), "<b>Conclusion.</b> One blocking call stops every task on the loop. In <code>async def</code>, wait with <code>await</code>."),
            ];
        }
        const wait1 = p("waiting (timer 20ms)", "is-cmp");
        const wait2 = p("waiting (timer 10ms)", "is-cmp");
        return [
            mk("t = 0ms", p("two tasks in the ready queue", "is-act"), ready, ready, "<code>gather</code> wraps each coroutine in a task. Task 1 will wait 20ms, Task 2 will wait 10ms."),
            mk("t = 0ms", p("running Task 1", "is-act"), p("running", "is-act"), ready, "The loop runs Task 1 until it reaches an <code>await</code>."),
            mk("t = 0ms", p("got control back", "is-act"), wait1, ready, "<code>await asyncio.sleep(0.02)</code> registers a timer and <b>yields control</b> to the loop."),
            mk("t = 0ms", p("running Task 2", "is-act"), wait1, p("running", "is-act"), "The loop does not wait for Task 1. It starts Task 2 at once."),
            mk("t = 0ms", p("idle: waits for timers", "is-cmp"), wait1, wait2, "Task 2 also awaits. Both waits now run <b>at the same time</b> and the thread has nothing to do."),
            mk("t = 10ms", p("running Task 2", "is-act"), wait1, p("resumed", "is-act"), "The 10ms timer fires first. The loop resumes Task 2 right after its <code>await</code>."),
            mk("t = 10ms", p("idle: waits for timer", "is-cmp"), wait1, p("done", "is-done"), "Task 2 returns its result, even though it was started second."),
            mk("t = 20ms", p("running Task 1", "is-act"), p("resumed", "is-act"), p("done", "is-done"), "The 20ms timer fires and Task 1 resumes."),
            mk("t = 20ms", p("all done", "is-done"), p("done", "is-done"), p("done", "is-done"), "<code>gather</code> returns the results in the order you passed them: Task 1 first."),
            mk("t = 20ms", p("max(20, 10) = 20ms", "is-done"), p("done", "is-done"), p("done", "is-done"), "<b>Conclusion.</b> <code>await</code> lets waits overlap on one thread, so the total is about <code>max(delays)</code> (20ms), not the sum (30ms)."),
        ];
    },
};

/* ---- 28. GIL threading vs multiprocessing ---- */
VIZ["gil-vs-mp"] = {
    title: "CPU-bound work: Threading (1 GIL) vs Multiprocessing (N cores)",
    legend: [["lg-act", "running Python bytecode"], ["lg-cmp", "getting ready"], ["lg-out", "waiting for GIL"], ["lg-done", "finished"]],
    options: [
        { value: "threading", label: "Threading (GIL serialized)" },
        { value: "multiprocessing", label: "Multiprocessing (parallel)" },
    ],
    build(opt = "threading") {
        const p = (text, cls) => ({ text, cls });
        const view = (titles, one, two, label, value, note) => ({
            stage: stackHTML(
                panesHTML([{ title: titles[0], items: [one] }, { title: titles[1], items: [two] }]),
                rowHTML(label, [{ t: value }])
            ),
            note,
        });
        if (opt === "multiprocessing") {
            const mk = (one, two, done, note) => view(["Core 1: process 1 (own GIL)", "Core 2: process 2 (own GIL)"], one, two, "work done", done, note);
            return [
                mk(p("not started", ""), p("not started", ""), "0 of 2 chunks", "Same job: two chunks of pure-Python maths, each needing time <code>T</code>. This time we use <code>ProcessPoolExecutor</code>."),
                mk(p("interpreter starting", "is-cmp"), p("interpreter starting", "is-cmp"), "0 of 2 chunks", "The pool starts two processes. Each has its own interpreter, its own memory and its <b>own GIL</b>. Starting them costs some time."),
                mk(p("receiving chunk 1", "is-cmp"), p("receiving chunk 2", "is-cmp"), "0 of 2 chunks", "Memory is not shared, so each function and its arguments are <b>pickled</b> and sent to a process."),
                mk(p("running chunk 1", "is-act"), p("running chunk 2", "is-act"), "0 of 2 chunks", "Both processes run Python bytecode at the same moment, on separate cores."),
                mk(p("chunk 1 half done", "is-act"), p("chunk 2 half done", "is-act"), "0 of 2 chunks (both half done)", "Neither waits for the other's lock."),
                mk(p("chunk 1 done", "is-done"), p("chunk 2 done", "is-done"), "2 of 2 chunks", "Both finish after about <code>T</code>, plus the start-up cost."),
                mk(p("result sent back", "is-done"), p("result sent back", "is-done"), "2 of 2 chunks", "The results are pickled and returned to the parent, which combines them."),
                mk(p("tiny tasks: overhead wins", "is-out"), p("big tasks: processes pay off", "is-done"), "about T + overhead", "For very small tasks, start-up and pickling can cost more than the work itself."),
                mk(p("done", "is-done"), p("done", "is-done"), "about T, not 2T", "<b>Conclusion.</b> Use <code>ProcessPoolExecutor</code> for large pure-Python CPU work: it can use several cores."),
            ];
        }
        const mk = (one, two, holder, note) => view(["Thread 1", "Thread 2"], one, two, "GIL held by", holder, note);
        const run = p("running", "is-act");
        const wait = p("waiting for GIL", "is-out");
        return [
            mk(p("not started", ""), p("not started", ""), "nobody", "Two threads in one process, two chunks of pure-Python maths, each needing time <code>T</code>. We use standard CPython, with the GIL."),
            mk(run, wait, "Thread 1", "Thread 1 takes the <b>GIL</b> and runs bytecode. Thread 2 is ready but must wait."),
            mk(wait, run, "Thread 2", "After a short slice (about 5ms) Thread 1 has to drop the GIL, and Thread 2 takes it."),
            mk(run, wait, "Thread 1", "Then it switches back. The threads <b>take turns</b>; they never run Python code together."),
            mk(wait, run, "Thread 2", "A second CPU core can be free the whole time and it does not help."),
            mk(p("done", "is-done"), run, "Thread 2", "Thread 1 finishes its chunk after about <code>2T</code> of shared time. Thread 2 still has a little left."),
            mk(p("done", "is-done"), p("done", "is-done"), "nobody", "Total is about <code>2T</code> or a bit more: no faster than doing the chunks one after the other."),
            mk(p("waiting on network", "is-cmp"), run, "Thread 2", "I/O is different: a thread <b>releases</b> the GIL while it waits for a socket, disk or <code>sleep</code>, so the other can run."),
            mk(p("done", "is-done"), p("done", "is-done"), "nobody", "<b>Conclusion.</b> Threads help I/O-bound work, not pure-Python CPU work. (The free-threaded build of 3.14+ is an optional exception.)"),
        ];
    },
};

/* ---- 29. pytest fixture lifecycle ---- */
VIZ["pytest-fixture"] = {
    title: "pytest fixture lifecycle: setup -> yield -> test -> teardown",
    legend: [["lg-act", "running"], ["lg-done", "completed"], ["lg-out", "test failed"], ["lg-idle", "pending"]],
    build() {
        const nodes = {
            setup: { x: 16,  y: 30, w: 145, h: 56, label: "Fixture setup", sub: "code before yield" },
            test:  { x: 228, y: 30, w: 165, h: 56, label: "test_checkout", sub: "asserts run here" },
            tear:  { x: 460, y: 30, w: 150, h: 56, label: "Teardown", sub: "code after yield" },
        };
        const edges = [
            { a: "setup", b: "test", id: "e1", label: "cart" },
            { a: "test",  b: "tear", id: "e2", label: "always" },
        ];
        const f = (n, e, cart, result, note) => ({
            stage:
                scene(625, 126, nodes, edges, { n, e }) +
                panesHTML([
                    { title: "sample_cart", items: cart ? [cart] : [], empty: "does not exist" },
                    { title: "Test result", items: result ? [result] : [], empty: "not known yet" },
                ]),
            note,
        });
        const p = (text, cls) => ({ text, cls });
        const full = p("['book', 'pen']", "is-done");
        const D = "n-done";
        const pass = p("passed", "is-done");
        const ran = { e1: "e-done", e2: "e-done" };
        return [
            f({}, {}, null, null, "<code>pytest</code> collects <code>test_checkout(sample_cart)</code>. The parameter name matches a <code>@pytest.fixture</code> of the same name."),
            f({ setup: "n-act" }, {}, p("['book', 'pen']", "is-act"), null, "Before the test, pytest runs the fixture up to <code>yield</code>. It builds <code>cart = ['book', 'pen']</code>."),
            f({ setup: D }, { e1: "e-act" }, full, null, "<code>yield cart</code> pauses the fixture and passes the list to the test as the argument <code>sample_cart</code>."),
            f({ setup: D, test: "n-act" }, { e1: "e-done" }, full, null, "The test body runs with that list. A plain <code>assert</code> is all it needs."),
            f({ setup: D, test: D }, { e1: "e-done" }, full, pass, "Every assert holds, so the test is marked <b>passed</b>. The fixture is still paused."),
            f({ setup: D, test: D, tear: "n-act" }, ran, p("[]", "is-act"), pass, "pytest resumes the fixture after <code>yield</code>. <code>cart.clear()</code> empties the list."),
            f({ setup: "n-act" }, {}, p("['book', 'pen'] (new list)", "is-act"), null, "The next test that asks for <code>sample_cart</code> runs the fixture again (default scope is <code>function</code>). It gets a fresh list."),
            f({ setup: D, test: "n-out" }, { e1: "e-done" }, full, p("AssertionError", "is-out"), "This time an <code>assert</code> fails. The test body stops at that line."),
            f({ setup: D, test: "n-out", tear: "n-act" }, ran, p("[]", "is-act"), p("failed", "is-out"), "Teardown <b>still runs</b>: pytest resumes the fixture after <code>yield</code>, with no <code>try/finally</code> needed here."),
            f({ setup: D, test: D, tear: D }, ran, null, p("each test isolated", "is-done"), "<b>Conclusion.</b> A <code>yield</code> fixture gives every test fresh data and cleans up whether the test passes or fails."),
        ];
    },
};


/* ---- 30. ThreadPoolExecutor: I/O-bound map vs submit + as_completed ---- */
VIZ["thread-pool-io"] = {
    title: "ThreadPoolExecutor: Overlapping I/O Waits (pool.map vs submit + as_completed)",
    legend: [
        ["lg-act", "running Python (holds GIL)"],
        ["lg-cmp", "waiting on I/O (GIL released)"],
        ["lg-done", "completed"],
        ["lg-idle", "idle / queued"],
    ],
    options: [
        { value: "map", label: "pool.map() — input order (~0.2s vs 0.6s)" },
        { value: "as_completed", label: "submit() + as_completed() — finish order" },
    ],
    build(opt = "map") {
        if (opt === "as_completed") {
            const ticks = [
                { at: 0, label: "0.0s" },
                { at: 1 / 3, label: "0.1s" },
                { at: 2 / 3, label: "0.2s" },
                { at: 1, label: "0.3s" },
            ];
            const mk = (w1, w2, w3, res, now, futuresPane, yieldedPane, listPane, note) => ({
                stage:
                    timelineHTML(660, [
                        { label: "Worker 1", marks: w1 },
                        { label: "Worker 2", marks: w2 },
                        { label: "Worker 3", marks: w3 },
                        { label: "Yielded", marks: res },
                    ], ticks, now) +
                    panesHTML([
                        { title: "Submitted Futures", items: futuresPane },
                        { title: "as_completed() Stream", items: yieldedPane, empty: "waiting for first..." },
                        { title: "finished = [...]", items: listPane, empty: "[ ] (empty)" },
                    ]),
                note,
            });
            return [
                mk(
                    [{ at: 0, width: 0.08, label: "0.3s", state: "n-act" }],
                    [{ at: 0, width: 0.08, label: "0.1s", state: "n-act" }],
                    [{ at: 0, width: 0.08, label: "0.2s", state: "n-act" }],
                    [],
                    0.02,
                    [
                        { text: "F1: wait_and_tag(0.3) -> queued", cls: "is-act" },
                        { text: "F2: wait_and_tag(0.1) -> queued", cls: "is-act" },
                        { text: "F3: wait_and_tag(0.2) -> queued", cls: "is-act" },
                    ],
                    [],
                    [],
                    "<b>Step 1 (t=0.00s):</b> <code>pool.submit()</code> immediately submits 3 tasks with different I/O delays (<code>0.3s</code>, <code>0.1s</code>, <code>0.2s</code>) and returns 3 <code>Future</code> handles without blocking."
                ),
                mk(
                    [{ at: 0, width: 0.18, label: "I/O 0.3s", state: "n-cmp" }],
                    [{ at: 0, width: 0.18, label: "I/O 0.1s", state: "n-cmp" }],
                    [{ at: 0, width: 0.18, label: "I/O 0.2s", state: "n-cmp" }],
                    [],
                    0.18,
                    [
                        { text: "F1 (0.3s): waiting on I/O", cls: "is-cmp" },
                        { text: "F2 (0.1s): waiting on I/O", cls: "is-cmp" },
                        { text: "F3 (0.2s): waiting on I/O", cls: "is-cmp" },
                    ],
                    [],
                    [],
                    "<b>Step 2 (t=0.05s):</b> All 3 worker threads enter <code>time.sleep()</code> and release the GIL — all 3 waits run at the same time while Main blocks on <code>as_completed(futures)</code>."
                ),
                mk(
                    [{ at: 0, width: 0.33, label: "I/O (0.2s left)", state: "n-cmp" }],
                    [{ at: 0, width: 0.33, label: "done-0.1s", state: "n-done" }],
                    [{ at: 0, width: 0.33, label: "I/O (0.1s left)", state: "n-cmp" }],
                    [{ at: 0.33, label: "F2", state: "n-act" }],
                    0.33,
                    [
                        { text: "F1 (0.3s): still waiting...", cls: "is-cmp" },
                        { text: "F2 (0.1s): FINISHED FIRST!", cls: "is-done" },
                        { text: "F3 (0.2s): still waiting...", cls: "is-cmp" },
                    ],
                    [{ text: "yields F2 -> f.result()", cls: "is-act" }],
                    [],
                    "<b>Step 3 (t=0.10s):</b> Worker 2 finishes first! Even though <code>F2</code> was submitted 2nd, <code>as_completed()</code> yields it immediately without waiting for slower <code>F1</code>."
                ),
                mk(
                    [{ at: 0, width: 0.5, label: "I/O (0.15s left)", state: "n-cmp" }],
                    [{ at: 0, width: 0.33, label: "done-0.1s", state: "n-done" }],
                    [{ at: 0, width: 0.5, label: "I/O (0.05s left)", state: "n-cmp" }],
                    [{ at: 0.33, label: "F2", state: "n-done" }],
                    0.5,
                    [
                        { text: "F1 (0.3s): still waiting...", cls: "is-cmp" },
                        { text: "F2 (0.1s): collected", cls: "is-done" },
                        { text: "F3 (0.2s): almost done...", cls: "is-cmp" },
                    ],
                    [{ text: "F2 delivered", cls: "is-done" }],
                    [{ text: "0: 'done-0.1s'", cls: "is-done" }],
                    "<b>Step 4 (t=0.15s):</b> Main appends <code>'done-0.1s'</code> to <code>finished</code> immediately while Workers 1 and 3 keep waiting in the background."
                ),
                mk(
                    [{ at: 0, width: 0.67, label: "I/O (0.1s left)", state: "n-cmp" }],
                    [{ at: 0, width: 0.33, label: "done-0.1s", state: "n-done" }],
                    [{ at: 0, width: 0.67, label: "done-0.2s", state: "n-done" }],
                    [{ at: 0.33, label: "F2", state: "n-done" }, { at: 0.67, label: "F3", state: "n-act" }],
                    0.67,
                    [
                        { text: "F1 (0.3s): still waiting...", cls: "is-cmp" },
                        { text: "F2 (0.1s): collected", cls: "is-done" },
                        { text: "F3 (0.2s): FINISHED 2ND!", cls: "is-done" },
                    ],
                    [{ text: "F2 delivered", cls: "is-done" }, { text: "yields F3 -> f.result()", cls: "is-act" }],
                    [{ text: "0: 'done-0.1s'", cls: "is-done" }, { text: "1: 'done-0.2s'", cls: "is-act" }],
                    "<b>Step 5 (t=0.20s):</b> Worker 3 finishes next and <code>as_completed()</code> immediately yields <code>F3</code> → <code>'done-0.2s'</code>."
                ),
                mk(
                    [{ at: 0, width: 0.86, label: "I/O (0.04s left)", state: "n-cmp" }],
                    [{ at: 0, width: 0.33, label: "done-0.1s", state: "n-done" }],
                    [{ at: 0, width: 0.67, label: "done-0.2s", state: "n-done" }],
                    [{ at: 0.33, label: "F2", state: "n-done" }, { at: 0.67, label: "F3", state: "n-done" }],
                    0.86,
                    [
                        { text: "F1 (0.3s): finishing soon...", cls: "is-cmp" },
                        { text: "F2 (0.1s): collected", cls: "is-done" },
                        { text: "F3 (0.2s): collected", cls: "is-done" },
                    ],
                    [{ text: "F2, F3 delivered", cls: "is-done" }, { text: "waiting on F1...", cls: "is-cmp" }],
                    [{ text: "0: 'done-0.1s'", cls: "is-done" }, { text: "1: 'done-0.2s'", cls: "is-done" }],
                    "<b>Step 6 (t=0.26s):</b> Two results are already processed and ready; only the slowest task (<code>F1</code>) remains."
                ),
                mk(
                    [{ at: 0, width: 1.0, label: "done-0.3s", state: "n-done" }],
                    [{ at: 0, width: 0.33, label: "done-0.1s", state: "n-done" }],
                    [{ at: 0, width: 0.67, label: "done-0.2s", state: "n-done" }],
                    [{ at: 0.33, label: "F2", state: "n-done" }, { at: 0.67, label: "F3", state: "n-done" }, { at: 1.0, label: "F1", state: "n-act" }],
                    1.0,
                    [
                        { text: "F1 (0.3s): FINISHED LAST!", cls: "is-done" },
                        { text: "F2 (0.1s): collected", cls: "is-done" },
                        { text: "F3 (0.2s): collected", cls: "is-done" },
                    ],
                    [{ text: "yields F1 -> f.result()", cls: "is-act" }],
                    [{ text: "0: 'done-0.1s'", cls: "is-done" }, { text: "1: 'done-0.2s'", cls: "is-done" }, { text: "2: 'done-0.3s'", cls: "is-act" }],
                    "<b>Step 7 (t=0.30s):</b> Worker 1 finishes at <code>0.3s</code> and <code>as_completed()</code> yields the final future <code>F1</code>."
                ),
                mk(
                    [{ at: 0, width: 1.0, label: "done-0.3s", state: "n-done" }],
                    [{ at: 0, width: 0.33, label: "done-0.1s", state: "n-done" }],
                    [{ at: 0, width: 0.67, label: "done-0.2s", state: "n-done" }],
                    [{ at: 0.33, label: "F2", state: "n-done" }, { at: 0.67, label: "F3", state: "n-done" }, { at: 1.0, label: "F1", state: "n-done" }],
                    1.0,
                    [
                        { text: "All 3 futures completed", cls: "is-done" },
                        { text: "Total wall time: ~0.3s", cls: "is-done" },
                    ],
                    [{ text: "Order: F2 -> F3 -> F1", cls: "is-done" }],
                    [{ text: "['done-0.1s', 'done-0.2s', 'done-0.3s']", cls: "is-done" }],
                    "<b>Conclusion.</b> Use <code>submit() + as_completed()</code> when you want to stream or handle fast responses right away instead of waiting for the slowest request. Total time is <code>max(0.3, 0.1, 0.2) = 0.3s</code>, not <code>0.6s</code>."
                ),
            ];
        }

        // Option 1: pool.map() — architecture + timeline + live GIL/output state
        const drawThreadArch = (st) => {
            let s = "";
            s += bandHTML(12, 8, 412, 202, "Single Python Process (Shared Memory · 1 GIL)");
            s += boxHTML(26, 48, 128, 44, "Main Thread", st.main || "n-idle", "pool.map([1,2,3])");
            s += boxHTML(26, 134, 128, 44, st.gilLabel || "GIL: Main", st.gil || "n-idle", "1 thread in Python");
            s += boxHTML(248, 44, 158, 38, st.t1Label || "Thread 1", st.t1 || "n-idle");
            s += boxHTML(248, 98, 158, 38, st.t2Label || "Thread 2", st.t2 || "n-idle");
            s += boxHTML(248, 152, 158, 38, st.t3Label || "Thread 3", st.t3 || "n-idle");
            s += boxHTML(486, 78, 160, 76, "Blocking I/O", st.io || "n-idle", "HTTP / DB / sleep(0.2)");
            s += arrowHTML(154, 64, 246, 63, st.d1 || "e-idle");
            s += arrowHTML(154, 70, 246, 117, st.d2 || "e-idle");
            s += arrowHTML(154, 76, 246, 171, st.d3 || "e-idle");
            s += arrowHTML(406, 63, 484, 100, st.io1 || "e-idle");
            s += arrowHTML(406, 117, 484, 116, st.io2 || "e-idle");
            s += arrowHTML(406, 171, 484, 132, st.io3 || "e-idle");
            return svgHTML(660, 222, s);
        };
        const mk = (st, clockPane, gilPane, resPane, note) => ({
            stage:
                drawThreadArch(st) +
                panesHTML([
                    { title: "Wall Clock Comparison", items: clockPane },
                    { title: "GIL & Worker State", items: gilPane },
                    { title: "pages = list(pool.map(...))", items: resPane, empty: "collecting..." },
                ]),
            note,
        });
        return [
            mk(
                { main: "n-act", gil: "n-act", gilLabel: "GIL: Main", t1Label: "T1: idle", t2Label: "T2: idle", t3Label: "T3: idle" },
                [{ text: "ThreadPool: 0.00s", cls: "is-act" }, { text: "Sequential: 0.00s", cls: "is-ghost" }],
                [{ text: "Main holds GIL", cls: "is-act" }, { text: "3 worker threads ready", cls: "is-ghost" }],
                [],
                "<b>Step 1 (t=0.00s):</b> <code>with ThreadPoolExecutor(max_workers=3) as pool:</code> creates a pool of 3 threads inside the same Python process."
            ),
            mk(
                { main: "n-act", gil: "n-act", gilLabel: "GIL: Dispatch", t1: "n-act", t2: "n-act", t3: "n-act", t1Label: "T1: page 1", t2Label: "T2: page 2", t3Label: "T3: page 3", d1: "e-act", d2: "e-act", d3: "e-act" },
                [{ text: "ThreadPool: 0.01s", cls: "is-act" }, { text: "Sequential: 0.01s (on p1)", cls: "is-ghost" }],
                [{ text: "Tasks queued in microseconds", cls: "is-act" }, { text: "No pickling needed (shared RAM)", cls: "is-done" }],
                [],
                "<b>Step 2 (t=0.01s):</b> <code>pool.map(fetch_page, [1, 2, 3])</code> hands inputs <code>1</code>, <code>2</code>, and <code>3</code> directly to Threads 1, 2, and 3 in shared memory."
            ),
            mk(
                { main: "n-idle", gil: "n-done", gilLabel: "GIL: Released!", t1: "n-cmp", t2: "n-cmp", t3: "n-cmp", io: "n-cmp", t1Label: "T1: sleep 0.2s", t2Label: "T2: sleep 0.2s", t3Label: "T3: sleep 0.2s", io1: "e-act", io2: "e-act", io3: "e-act" },
                [{ text: "ThreadPool: 0.05s (all 3 in-flight!)", cls: "is-cmp" }, { text: "Sequential: 0.05s (only p1)", cls: "is-ghost" }],
                [{ text: "GIL released by all 3 threads!", cls: "is-done" }, { text: "OS waits on all 3 I/O sockets at once", cls: "is-cmp" }],
                [],
                "<b>Step 3 (t=0.05s):</b> The key insight! Calling blocking I/O (<code>time.sleep</code>, HTTP, DB, disk) <b>releases the GIL</b>, so all 3 threads wait in parallel instead of taking turns."
            ),
            mk(
                { main: "n-idle", gil: "n-done", gilLabel: "GIL: Free", t1: "n-cmp", t2: "n-cmp", t3: "n-cmp", io: "n-cmp", t1Label: "T1: 50% wait", t2Label: "T2: 50% wait", t3Label: "T3: 50% wait", io1: "e-act", io2: "e-act", io3: "e-act" },
                [{ text: "ThreadPool: 0.10s (all 3 at 50%)", cls: "is-cmp" }, { text: "Sequential: 0.10s (p1 at 50%)", cls: "is-ghost" }],
                [{ text: "CPU mostly idle (~0% contention)", cls: "is-done" }, { text: "3x I/O overlap happening now", cls: "is-cmp" }],
                [],
                "<b>Step 4 (t=0.10s):</b> Halfway through the 0.2s wait. All 3 pages make progress simultaneously while sequential code hasn't even started <code>page-2</code> or <code>page-3</code>."
            ),
            mk(
                { main: "n-idle", gil: "n-act", gilLabel: "GIL: T2 brief", t1: "n-cmp", t2: "n-done", t3: "n-cmp", io: "n-done", t1Label: "T1: finishing...", t2Label: "T2 -> 'page-2'", t3Label: "T3: finishing...", io1: "e-act", io2: "e-done", io3: "e-act" },
                [{ text: "ThreadPool: 0.19s", cls: "is-act" }, { text: "Sequential: 0.19s (p1 almost done)", cls: "is-ghost" }],
                [{ text: "T2 wakes first -> grabs GIL briefly", cls: "is-act" }, { text: "pool.map holds slot[1] = 'page-2'", cls: "is-cmp" }],
                [{ text: "slot[0]: (waiting for T1)", cls: "is-ghost" }, { text: "slot[1]: 'page-2' (buffered)", cls: "is-cmp" }, { text: "slot[2]: (waiting for T3)", cls: "is-ghost" }],
                "<b>Step 5 (t=0.19s):</b> Suppose Thread 2 wakes a millisecond before Thread 1. Notice <code>pool.map()</code> buffers <code>'page-2'</code> in slot 1 so the output stays in <b>input order</b>!"
            ),
            mk(
                { main: "n-act", gil: "n-act", gilLabel: "GIL: T1 & T3", t1: "n-done", t2: "n-done", t3: "n-done", io: "n-done", t1Label: "T1 -> 'page-1'", t2Label: "T2 -> 'page-2'", t3Label: "T3 -> 'page-3'", io1: "e-done", io2: "e-done", io3: "e-done", d1: "e-done", d2: "e-done", d3: "e-done" },
                [{ text: "ThreadPool: 0.20s — ALL DONE!", cls: "is-done" }, { text: "Sequential: 0.20s (p1 done, 0.4s left)", cls: "is-out" }],
                [{ text: "T1 & T3 return 'page-1', 'page-3'", cls: "is-done" }, { text: "Context manager exits & joins pool", cls: "is-done" }],
                [{ text: "0: 'page-1'", cls: "is-done" }, { text: "1: 'page-2'", cls: "is-done" }, { text: "2: 'page-3'", cls: "is-done" }],
                "<b>Step 6 (t=0.20s):</b> All 3 threads finish together! <code>pool.map()</code> yields <code>['page-1', 'page-2', 'page-3']</code> in exact input order while sequential code still has <code>0.4s</code> to go."
            ),
            mk(
                { main: "n-done", gil: "n-done", gilLabel: "GIL: Main", t1: "n-done", t2: "n-done", t3: "n-done", io: "n-done", t1Label: "T1: closed", t2Label: "T2: closed", t3Label: "T3: closed", d1: "e-done", d2: "e-done", d3: "e-done", io1: "e-done", io2: "e-done", io3: "e-done" },
                [{ text: "ThreadPool: ~0.20s (3x faster!)", cls: "is-done" }, { text: "Sequential: 0.60s (3 x 0.2s)", cls: "is-out" }],
                [{ text: "Pool cleanly shut down by with-block", cls: "is-done" }],
                [{ text: "['page-1', 'page-2', 'page-3']", cls: "is-done" }],
                "<b>Conclusion.</b> For blocking I/O (HTTP, DB, files), <code>ThreadPoolExecutor</code> overlaps waits by releasing the GIL — finishing 3 tasks in <code>~0.2s</code> instead of <code>0.6s</code>, with <code>pool.map()</code> preserving input order."
            ),
        ];
    },
};

/* ---- 31. ProcessPoolExecutor: True multi-core CPU parallelism vs GIL ---- */
VIZ["process-pool-cpu"] = {
    title: "ProcessPoolExecutor: 4 Separate Python Processes (4 Cores) vs 1-GIL Threads",
    legend: [
        ["lg-act", "running Python bytecode"],
        ["lg-cmp", "pickle / IPC transfer"],
        ["lg-out", "blocked waiting for GIL"],
        ["lg-done", "finished"],
    ],
    options: [
        { value: "process", label: "ProcessPoolExecutor (4 cores · 4 GILs)" },
        { value: "gil", label: "Why Threads Can't Speed Up CPU (1 GIL)" },
    ],
    build(opt = "process") {
        if (opt === "gil") {
            const drawGil = (st) => {
                let s = "";
                s += bandHTML(20, 12, 620, 188, "Single Python Process — Only ONE GIL Exists!");
                s += boxHTML(248, 36, 164, 46, st.gilText || "SINGLE GIL", st.gil || "n-act", "Only 1 thread at a time");
                s += boxHTML(56, 124, 210, 52, st.t1Text || "Thread 1 (Core 1)", st.t1 || "n-idle", st.t1Sub || "sum_of_squares(20k)");
                s += boxHTML(394, 124, 210, 52, st.t2Text || "Thread 2 (Core 2)", st.t2 || "n-idle", st.t2Sub || "sum_of_squares(20k)");
                s += arrowHTML(248, 72, 162, 122, st.a1 || "e-idle", st.l1 || "");
                s += arrowHTML(412, 72, 498, 122, st.a2 || "e-idle", st.l2 || "");
                return svgHTML(660, 212, s);
            };
            const mk = (st, corePane, t1Pane, t2Pane, note) => ({
                stage:
                    drawGil(st) +
                    panesHTML([
                        { title: "CPU Utilization", items: corePane },
                        { title: "Thread 1 Progress", items: t1Pane },
                        { title: "Thread 2 Progress", items: t2Pane },
                    ]),
                note,
            });
            return [
                mk(
                    { gil: "n-act", gilText: "GIL -> Thread 1", t1: "n-act", t2: "n-out", t1Text: "Thread 1: RUNNING", t2Text: "Thread 2: BLOCKED", a1: "e-act", l1: "owns GIL", l2: "waiting" },
                    [{ text: "Active Cores: 1 / 2 (50% wasted!)", cls: "is-out" }, { text: "Pure Python holds GIL", cls: "is-act" }],
                    [{ text: "0% -> 25% (crunching...)", cls: "is-act" }],
                    [{ text: "0% (stuck waiting for GIL)", cls: "is-out" }],
                    "<b>Step 1 (Slice 1):</b> Both threads want to run pure-Python loops (<code>sum_of_squares</code>). Thread 1 grabs the single GIL; Thread 2 is blocked even though Core 2 is sitting idle!"
                ),
                mk(
                    { gil: "n-cmp", gilText: "GIL Switching...", t1: "n-cmp", t2: "n-cmp", t1Text: "Thread 1: pausing", t2Text: "Thread 2: waking", a1: "e-idle", a2: "e-act", l2: "handover" },
                    [{ text: "Active Cores: 0 / 2 (switch overhead)", cls: "is-cmp" }, { text: "Every ~5ms CPython swaps GIL", cls: "is-cmp" }],
                    [{ text: "25% (releases GIL)", cls: "is-cmp" }],
                    [{ text: "0% (acquiring GIL)", cls: "is-cmp" }],
                    "<b>Step 2 (GIL Switch):</b> After ~5ms, CPython forces Thread 1 to drop the GIL so Thread 2 can take a turn."
                ),
                mk(
                    { gil: "n-act", gilText: "GIL -> Thread 2", t1: "n-out", t2: "n-act", t1Text: "Thread 1: BLOCKED", t2Text: "Thread 2: RUNNING", a2: "e-act", l1: "waiting", l2: "owns GIL" },
                    [{ text: "Active Cores: 1 / 2 (still 1 core!)", cls: "is-out" }],
                    [{ text: "25% (frozen, waiting)", cls: "is-out" }],
                    [{ text: "0% -> 50% (crunching...)", cls: "is-act" }],
                    "<b>Step 3 (Slice 2):</b> Now Thread 2 runs on Core 2 while Thread 1 sits frozen on Core 1. Notice they NEVER execute Python bytecode at the same instant."
                ),
                mk(
                    { gil: "n-act", gilText: "GIL -> Thread 1", t1: "n-act", t2: "n-out", t1Text: "Thread 1: RUNNING", t2Text: "Thread 2: BLOCKED", a1: "e-act", l1: "owns GIL", l2: "waiting" },
                    [{ text: "Active Cores: 1 / 2", cls: "is-out" }],
                    [{ text: "25% -> 100% (done!)", cls: "is-done" }],
                    [{ text: "50% (frozen, waiting)", cls: "is-out" }],
                    "<b>Step 4 (Slice 3):</b> Thread 1 gets the GIL back and finishes its loop while Thread 2 waits again."
                ),
                mk(
                    { gil: "n-act", gilText: "GIL -> Thread 2", t1: "n-done", t2: "n-act", t1Text: "Thread 1: DONE", t2Text: "Thread 2: RUNNING", a1: "e-done", a2: "e-act", l2: "owns GIL" },
                    [{ text: "Active Cores: 1 / 2", cls: "is-out" }],
                    [{ text: "100% finished", cls: "is-done" }],
                    [{ text: "50% -> 100% (finishing...)", cls: "is-act" }],
                    "<b>Step 5 (Slice 4):</b> Finally Thread 2 finishes its second half."
                ),
                mk(
                    { gil: "n-done", gilText: "1 GIL = Serialized", t1: "n-done", t2: "n-done", t1Text: "Thread 1: DONE", t2Text: "Thread 2: DONE", a1: "e-done", a2: "e-done" },
                    [{ text: "Total Time >= T1 + T2 (NO speedup!)", cls: "is-out" }, { text: "Fix: use ProcessPoolExecutor", cls: "is-done" }],
                    [{ text: "100% finished", cls: "is-done" }],
                    [{ text: "100% finished", cls: "is-done" }],
                    "<b>Conclusion.</b> Pure-Python CPU loops hold the GIL, so threads merely take turns on 1 core (often slightly <i>slower</i> than sequential due to lock switching). Switch to <code>ProcessPoolExecutor</code> to get one GIL per core!"
                ),
            ];
        }

        // Option 1: ProcessPoolExecutor — 4 OS processes on 4 cores
        const drawProcArch = (st) => {
            let s = "";
            s += boxHTML(155, 8, 350, 44, st.mainText || "Main Process · ProcessPoolExecutor()", st.main || "n-idle");
            s += `<line x1="16" y1="88" x2="644" y2="88" class="e-idle" stroke-dasharray="6 5"/>`;
            const xs = [16, 178, 340, 502];
            const labels = [
                st.p1Text || "P1 · Core 1",
                st.p2Text || "P2 · Core 2",
                st.p3Text || "P3 · Core 3",
                st.p4Text || "P4 · Core 4",
            ];
            const subs = [
                st.p1Sub || "own GIL · 10k",
                st.p2Sub || "own GIL · 20k",
                st.p3Sub || "own GIL · 30k",
                st.p4Sub || "own GIL · 40k",
            ];
            const states = [st.p1 || "n-idle", st.p2 || "n-idle", st.p3 || "n-idle", st.p4 || "n-idle"];
            const arrows = [st.a1 || "e-idle", st.a2 || "e-idle", st.a3 || "e-idle", st.a4 || "e-idle"];
            xs.forEach((x, i) => {
                s += boxHTML(x, 128, 142, 52, labels[i], states[i], subs[i]);
                if (st.rev && st.rev[i]) {
                    s += arrowHTML(x + 71, 126, 250 + i * 52, 54, arrows[i]);
                } else {
                    s += arrowHTML(250 + i * 52, 54, x + 71, 126, arrows[i]);
                }
            });
            s += `<rect x="118" y="77" width="424" height="22" rx="6" fill="#0d1116" stroke="#28303a" stroke-width="1"/>`;
            s += capHTML(330, 91, st.ipcText || "IPC Pipe — Arguments & Results Pickled Across Processes");
            return svgHTML(660, 204, s);
        };
        const mk = (st, ipcPane, corePane, resPane, note) => ({
            stage:
                drawProcArch(st) +
                panesHTML([
                    { title: "IPC / Pickling", items: ipcPane },
                    { title: "CPU Cores Active", items: corePane },
                    { title: "results = list(pool.map(...))", items: resPane, empty: "waiting..." },
                ]),
            note,
        });
        return [
            mk(
                { main: "n-act", mainText: "if __name__ == '__main__':", p1Text: "P1 (spawning)", p2Text: "P2 (spawning)", p3Text: "P3 (spawning)", p4Text: "P4 (spawning)", p1: "n-cmp", p2: "n-cmp", p3: "n-cmp", p4: "n-cmp" },
                [{ text: "Workers re-import module", cls: "is-cmp" }, { text: "__main__ guard stops fork-bomb!", cls: "is-done" }],
                [{ text: "4 fresh Python interpreters", cls: "is-cmp" }, { text: "4 independent GILs", cls: "is-done" }],
                [],
                "<b>Step 1 (Spawn):</b> <code>ProcessPoolExecutor()</code> launches 4 separate Python OS processes (default = CPU count). Each worker re-imports your file, which is why <code>if __name__ == \"__main__\":</code> is mandatory!"
            ),
            mk(
                { main: "n-act", p1: "n-cmp", p2: "n-cmp", p3: "n-cmp", p4: "n-cmp", a1: "e-act", a2: "e-act", a3: "e-act", a4: "e-act", ipcText: "Pickling (sum_of_squares, n) -> 4 Worker Processes" },
                [{ text: "pickle(sum_of_squares, 10_000) -> P1", cls: "is-cmp" }, { text: "pickle(sum_of_squares, 20_000) -> P2", cls: "is-cmp" }, { text: "pickle(30_000)->P3, (40_000)->P4", cls: "is-cmp" }],
                [{ text: "Inputs sent over OS pipes", cls: "is-cmp" }, { text: "Must be top-level def (not lambda)", cls: "is-act" }],
                [],
                "<b>Step 2 (Pickle &amp; Dispatch):</b> Processes do NOT share RAM. Main serializes (pickles) the function name <code>sum_of_squares</code> and each number across the IPC pipe."
            ),
            mk(
                { main: "n-idle", p1: "n-act", p2: "n-act", p3: "n-act", p4: "n-act", p1Text: "P1: CRUNCHING", p2Text: "P2: CRUNCHING", p3Text: "P3: CRUNCHING", p4Text: "P4: CRUNCHING", a1: "e-idle", a2: "e-idle", a3: "e-idle", a4: "e-idle" },
                [{ text: "Zero IPC traffic during compute", cls: "is-done" }],
                [{ text: "Active Cores: 4 / 4 (100% parallel!)", cls: "is-done" }, { text: "4 GILs -> zero contention!", cls: "is-act" }],
                [],
                "<b>Step 3 (True Parallelism):</b> All 4 CPU cores execute Python loops at the <b>exact same instant</b>. Because each process has its own GIL, none blocks any other!"
            ),
            mk(
                { main: "n-idle", p1: "n-done", p2: "n-act", p3: "n-act", p4: "n-act", p1Text: "P1: DONE!", p2Text: "P2: CRUNCHING", p3Text: "P3: CRUNCHING", p4Text: "P4: CRUNCHING", a1: "e-done", rev: [true, false, false, false], ipcText: "P1 pickles 333283335000 back to Main" },
                [{ text: "P1 -> Main: 333283335000", cls: "is-done" }],
                [{ text: "Active Cores: 3 / 4", cls: "is-act" }, { text: "P2, P3, P4 keep running", cls: "is-act" }],
                [{ text: "0: 333283335000", cls: "is-done" }],
                "<b>Step 4 (First Result):</b> <code>sum_of_squares(10_000)</code> is smallest, so Core 1 finishes first and pickles <code>333283335000</code> back to Main."
            ),
            mk(
                { main: "n-idle", p1: "n-done", p2: "n-done", p3: "n-act", p4: "n-act", p1Text: "P1: DONE", p2Text: "P2: DONE!", p3Text: "P3: CRUNCHING", p4Text: "P4: CRUNCHING", a2: "e-done", rev: [true, true, false, false], ipcText: "P2 pickles 2666466670000 back to Main" },
                [{ text: "P2 -> Main: 2666466670000", cls: "is-done" }],
                [{ text: "Active Cores: 2 / 4", cls: "is-act" }, { text: "P3 & P4 still computing", cls: "is-act" }],
                [{ text: "0: 333283335000", cls: "is-done" }, { text: "1: 2666466670000", cls: "is-done" }],
                "<b>Step 5 (Second Result):</b> Core 2 finishes <code>20_000</code> and sends back <code>2666466670000</code>."
            ),
            mk(
                { main: "n-idle", p1: "n-done", p2: "n-done", p3: "n-done", p4: "n-act", p1Text: "P1: DONE", p2Text: "P2: DONE", p3Text: "P3: DONE!", p4Text: "P4: CRUNCHING", a3: "e-done", rev: [true, true, true, false], ipcText: "P3 pickles 8999550005000 back to Main" },
                [{ text: "P3 -> Main: 8999550005000", cls: "is-done" }],
                [{ text: "Active Cores: 1 / 4", cls: "is-act" }, { text: "P4 finishing largest chunk (40k)", cls: "is-act" }],
                [{ text: "0: 333283335000", cls: "is-done" }, { text: "1: 2666466670000", cls: "is-done" }, { text: "2: 8999550005000", cls: "is-done" }],
                "<b>Step 6 (Third Result):</b> Core 3 finishes <code>30_000</code>; only Core 4 (<code>40_000</code>) is left."
            ),
            mk(
                { main: "n-done", mainText: "Main: All 4 Collected!", p1: "n-done", p2: "n-done", p3: "n-done", p4: "n-done", p1Text: "P1: DONE", p2Text: "P2: DONE", p3Text: "P3: DONE", p4Text: "P4: DONE!", a1: "e-done", a2: "e-done", a3: "e-done", a4: "e-done", rev: [true, true, true, true], ipcText: "All 4 results unpickled in input order!" },
                [{ text: "P4 -> Main: 21332533340000", cls: "is-done" }, { text: "Pool shut down cleanly by with-block", cls: "is-done" }],
                [{ text: "Wall time ~= max(task) + startup", cls: "is-done" }],
                [{ text: "[333283335000, 2666466670000,", cls: "is-done" }, { text: " 8999550005000, 21332533340000]", cls: "is-done" }],
                "<b>Conclusion.</b> <code>ProcessPoolExecutor</code> achieves true multi-core CPU parallelism by giving every worker its own interpreter and GIL — keep payloads small so pickling overhead stays tiny compared to the compute time."
            ),
        ];
    },
};

/* ---- 32. Thread Safety: threading.Lock vs Race Condition & queue.Queue ---- */
VIZ["lock-and-queue"] = {
    title: "Thread Safety: Why counter += 1 Needs a Lock, and How queue.Queue Coordinates Threads",
    legend: [
        ["lg-act", "executing line / active"],
        ["lg-cmp", "waiting / queued"],
        ["lg-out", "blocked / lost update!"],
        ["lg-done", "safe / completed"],
    ],
    options: [
        { value: "lock", label: "With threading.Lock (safe)" },
        { value: "race", label: "Without Lock (lost-update bug!)" },
        { value: "queue", label: "queue.Queue producer/consumer" },
    ],
    build(opt = "lock") {
        if (opt === "race") {
            const lines = [
                "# counter += 1 is actually 3 non-atomic steps:",
                "tmp = counter        # 1. READ shared counter",
                "tmp = tmp + 1        # 2. ADD 1 in local register",
                "counter = tmp        # 3. WRITE back to shared memory",
            ];
            const mk = (marks, tA, mem, tB, note) => ({
                stage:
                    codeHTML(lines, marks) +
                    panesHTML([
                        { title: "Thread A (wants +1)", items: tA },
                        { title: "Shared Memory", items: mem },
                        { title: "Thread B (wants +1)", items: tB },
                    ]),
                note,
            });
            return [
                mk(
                    {},
                    [{ text: "ready to run counter += 1", cls: "is-ghost" }],
                    [{ text: "counter = 0", cls: "is-cmp" }, { text: "Lock: NONE", cls: "is-out" }],
                    [{ text: "ready to run counter += 1", cls: "is-ghost" }],
                    "<b>Step 1 (Initial):</b> Both Thread A and Thread B will execute <code>counter += 1</code> without a lock. Expected final value: <code>2</code>."
                ),
                mk(
                    { 1: "is-act" },
                    [{ text: "step 1: READ counter -> 0", cls: "is-act" }, { text: "local tmp_A = 0", cls: "is-act" }],
                    [{ text: "counter = 0", cls: "is-cmp" }],
                    [{ text: "waiting for CPU turn", cls: "is-ghost" }],
                    "<b>Step 2 (Thread A reads):</b> Thread A executes step 1 (<code>READ</code>) and loads <code>0</code> into its private register <code>tmp_A</code>."
                ),
                mk(
                    { 2: "is-act" },
                    [{ text: "step 2: tmp_A = 0 + 1 -> 1", cls: "is-act" }, { text: "PAUSED before write!", cls: "is-out" }],
                    [{ text: "counter = 0 (unchanged!)", cls: "is-cmp" }],
                    [{ text: "OS switches to Thread B!", cls: "is-cmp" }],
                    "<b>Step 3 (Context Switch!):</b> Thread A computes <code>tmp_A = 1</code>, but BEFORE it can write back, the OS switches to Thread B!"
                ),
                mk(
                    { 1: "is-out" },
                    [{ text: "paused (holds tmp_A = 1)", cls: "is-cmp" }],
                    [{ text: "counter = 0 (stale!)", cls: "is-out" }],
                    [{ text: "step 1: READ counter -> 0!", cls: "is-out" }, { text: "local tmp_B = 0", cls: "is-out" }],
                    "<b>Step 4 (Stale Read!):</b> Because Thread A hasn't written yet, Thread B ALSO reads <code>counter == 0</code>! The race condition has just started."
                ),
                mk(
                    { 2: "is-out" },
                    [{ text: "paused (holds tmp_A = 1)", cls: "is-cmp" }],
                    [{ text: "counter = 0", cls: "is-cmp" }],
                    [{ text: "step 2: tmp_B = 0 + 1 -> 1", cls: "is-act" }],
                    "<b>Step 5 (Duplicate Math):</b> Thread B adds 1 to its stale copy <code>0</code>, computing <code>tmp_B = 1</code>."
                ),
                mk(
                    { 3: "is-act" },
                    [{ text: "step 3: WRITE counter = 1", cls: "is-done" }],
                    [{ text: "counter = 1", cls: "is-done" }],
                    [{ text: "about to WRITE tmp_B = 1...", cls: "is-out" }],
                    "<b>Step 6 (Thread A writes):</b> Thread A resumes and writes <code>1</code> to shared <code>counter</code>."
                ),
                mk(
                    { 3: "is-out" },
                    [{ text: "done (+1)", cls: "is-done" }],
                    [{ text: "counter = 1 (EXPECTED 2!)", cls: "is-out" }],
                    [{ text: "step 3: OVERWRITES counter = 1!", cls: "is-out" }],
                    "<b>Conclusion.</b> Thread B writes its stale <code>1</code> right over Thread A's <code>1</code> — one increment vanishes silently! Always wrap shared read-modify-write code in <code>with lock:</code>."
                ),
            ];
        }

        if (opt === "queue") {
            const drawQ = (st) => {
                let s = "";
                s += boxHTML(12, 44, 138, 56, "Main (Producer)", st.prod || "n-idle", "jobs.put(item)");
                s += boxHTML(240, 36, 180, 72, st.qTitle || "queue.Queue", st.q || "n-idle", "Built-in thread-safe Lock");
                s += boxHTML(510, 44, 138, 56, "Worker (Consumer)", st.cons || "n-idle", "jobs.get()");
                s += arrowHTML(150, 72, 238, 72, st.a1 || "e-idle", st.l1 || "put()");
                s += arrowHTML(420, 72, 508, 72, st.a2 || "e-idle", st.l2 || "get()");
                return svgHTML(660, 134, s);
            };
            const mk = (st, mainP, qP, doneP, note) => ({
                stage:
                    drawQ(st) +
                    panesHTML([
                        { title: "Main Thread", items: mainP },
                        { title: "queue.Queue Buffer", items: qP, empty: "(empty)" },
                        { title: "Worker -> done[]", items: doneP, empty: "[ ] (empty)" },
                    ]),
                note,
            });
            return [
                mk(
                    { prod: "n-idle", q: "n-idle", cons: "n-cmp" },
                    [{ text: "consumer.start()", cls: "is-done" }],
                    [],
                    [{ text: "blocked at jobs.get()", cls: "is-cmp" }],
                    "<b>Step 1 (Start):</b> The worker thread starts and blocks efficiently inside <code>jobs.get()</code> (using 0% CPU) until an item arrives."
                ),
                mk(
                    { prod: "n-act", q: "n-act", cons: "n-cmp", a1: "e-act", l1: "put 3 items" },
                    [{ text: "jobs.put('chunk-a')", cls: "is-act" }, { text: "jobs.put('chunk-b')", cls: "is-act" }, { text: "jobs.put('chunk-c')", cls: "is-act" }],
                    [{ text: "front -> 'chunk-a'", cls: "is-cmp" }, { text: "'chunk-b'", cls: "is-cmp" }, { text: "'chunk-c'", cls: "is-cmp" }],
                    [{ text: "waking up...", cls: "is-cmp" }],
                    "<b>Step 2 (Enqueue Work):</b> Main puts 3 text chunks into <code>jobs</code>. <code>queue.Queue</code> handles internal locking automatically so you never need a manual <code>Lock</code>."
                ),
                mk(
                    { prod: "n-act", q: "n-cmp", cons: "n-act", a1: "e-act", a2: "e-act", l1: "put(None)", l2: "'chunk-a'" },
                    [{ text: "jobs.put(None)  # stop signal", cls: "is-out" }],
                    [{ text: "front -> 'chunk-b'", cls: "is-cmp" }, { text: "'chunk-c'", cls: "is-cmp" }, { text: "None (stop sentinel)", cls: "is-out" }],
                    [{ text: "popped 'chunk-a' -> 'CHUNK-A'", cls: "is-act" }],
                    "<b>Step 3 (Sentinel &amp; First Pop):</b> Main pushes <code>None</code> as the shutdown signal while Worker pops <code>'chunk-a'</code> and appends <code>'CHUNK-A'</code>."
                ),
                mk(
                    { prod: "n-cmp", q: "n-cmp", cons: "n-act", a2: "e-act", l2: "'chunk-b'" },
                    [{ text: "waiting at consumer.join()", cls: "is-cmp" }],
                    [{ text: "front -> 'chunk-c'", cls: "is-cmp" }, { text: "None (stop sentinel)", cls: "is-out" }],
                    [{ text: "'CHUNK-A'", cls: "is-done" }, { text: "popped 'chunk-b' -> 'CHUNK-B'", cls: "is-act" }],
                    "<b>Step 4 (FIFO Processing):</b> Main waits at <code>consumer.join()</code> while Worker processes <code>'chunk-b'</code> in strict FIFO order."
                ),
                mk(
                    { prod: "n-cmp", q: "n-cmp", cons: "n-act", a2: "e-act", l2: "'chunk-c'" },
                    [{ text: "waiting at consumer.join()", cls: "is-cmp" }],
                    [{ text: "front -> None (stop sentinel)", cls: "is-out" }],
                    [{ text: "'CHUNK-A'", cls: "is-done" }, { text: "'CHUNK-B'", cls: "is-done" }, { text: "popped 'chunk-c' -> 'CHUNK-C'", cls: "is-act" }],
                    "<b>Step 5 (Last Work Item):</b> Worker processes <code>'chunk-c'</code>. Only the <code>None</code> stop sentinel remains in the queue."
                ),
                mk(
                    { prod: "n-done", q: "n-done", cons: "n-done", a2: "e-done", l2: "None -> stop" },
                    [{ text: "consumer.join() returns!", cls: "is-done" }, { text: "print(done)", cls: "is-done" }],
                    [],
                    [{ text: "saw None -> loop exited!", cls: "is-done" }, { text: "['CHUNK-A', 'CHUNK-B', 'CHUNK-C']", cls: "is-done" }],
                    "<b>Conclusion.</b> When <code>(item := jobs.get()) is None</code>, the worker exits cleanly and <code>consumer.join()</code> unblocks. <code>queue.Queue</code> is the cleanest way to hand off work between threads."
                ),
            ];
        }

        // Option 1: With threading.Lock (safe)
        const lines = [
            "with lock:               # 1. acquire exclusive lock",
            "    tmp = counter        # 2. READ shared counter",
            "    tmp = tmp + 1        # 3. ADD 1 safely",
            "    counter = tmp        # 4. WRITE updated value",
            "# exit with-block        # 5. release lock automatically",
        ];
        const mk = (marks, tA, mem, tB, note) => ({
            stage:
                codeHTML(lines, marks) +
                panesHTML([
                    { title: "Thread A", items: tA },
                    { title: "Shared Memory & Lock", items: mem },
                    { title: "Thread B", items: tB },
                ]),
            note,
        });
        return [
            mk(
                { 0: "is-act" },
                [{ text: "acquires lock!", cls: "is-act" }],
                [{ text: "counter = 0", cls: "is-cmp" }, { text: "Lock owner: Thread A", cls: "is-act" }],
                [{ text: "tries with lock: -> BLOCKED", cls: "is-out" }],
                "<b>Step 1 (Acquire Lock):</b> Thread A enters <code>with lock:</code> first. When Thread B reaches the same line, it pauses automatically until the lock is free."
            ),
            mk(
                { 1: "is-act", 2: "is-act" },
                [{ text: "READ counter -> 0", cls: "is-act" }, { text: "ADD 1 -> tmp_A = 1", cls: "is-act" }],
                [{ text: "counter = 0", cls: "is-cmp" }, { text: "Lock owner: Thread A", cls: "is-act" }],
                [{ text: "safely waiting outside lock", cls: "is-out" }],
                "<b>Step 2 (Critical Section):</b> Even if the OS pauses Thread A mid-update, Thread B CANNOT read stale <code>counter == 0</code> because Thread A still owns the lock."
            ),
            mk(
                { 3: "is-act" },
                [{ text: "WRITE counter = 1", cls: "is-done" }],
                [{ text: "counter = 1", cls: "is-done" }, { text: "Lock owner: Thread A", cls: "is-act" }],
                [{ text: "safely waiting outside lock", cls: "is-out" }],
                "<b>Step 3 (Commit Update):</b> Thread A writes <code>counter = 1</code> safely with zero interference."
            ),
            mk(
                { 4: "is-cmp" },
                [{ text: "exits with-block -> releases lock", cls: "is-done" }],
                [{ text: "counter = 1", cls: "is-done" }, { text: "Lock owner: FREE", cls: "is-done" }],
                [{ text: "waking up to acquire lock!", cls: "is-cmp" }],
                "<b>Step 4 (Release Lock):</b> Leaving the <code>with lock:</code> block automatically releases the lock (even if an exception occurs!) and wakes Thread B."
            ),
            mk(
                { 0: "is-act", 1: "is-act" },
                [{ text: "finished (+1)", cls: "is-done" }],
                [{ text: "counter = 1", cls: "is-cmp" }, { text: "Lock owner: Thread B", cls: "is-act" }],
                [{ text: "acquires lock!", cls: "is-act" }, { text: "READ counter -> 1 (fresh!)", cls: "is-act" }],
                "<b>Step 5 (Thread B Enters):</b> Thread B acquires the lock and reads the fresh updated value <code>1</code>."
            ),
            mk(
                { 2: "is-act", 3: "is-act" },
                [{ text: "finished (+1)", cls: "is-done" }],
                [{ text: "counter = 2 (EXACT!)", cls: "is-done" }, { text: "Lock owner: Thread B", cls: "is-act" }],
                [{ text: "ADD 1 -> 2, WRITE counter = 2", cls: "is-done" }],
                "<b>Step 6 (Thread B Writes):</b> Thread B increments <code>1</code> to <code>2</code> and writes it to shared memory."
            ),
            mk(
                { 4: "is-cmp" },
                [{ text: "done (+1)", cls: "is-done" }],
                [{ text: "counter = 2 (no lost updates!)", cls: "is-done" }, { text: "Lock owner: FREE", cls: "is-done" }],
                [{ text: "releases lock -> done (+1)", cls: "is-done" }],
                "<b>Conclusion.</b> <code>with lock:</code> makes the 3-step read-modify-write sequence atomic across threads, guaranteeing <code>counter == 40000</code> across all 4 threads."
            ),
        ];
    },
};


/* ---- 33. Set operations & O(1) membership vs O(n) list scan ---- */
VIZ["set-operations"] = {
    title: "Sets: O(1) Hash Membership vs List Scan & Set Math (|, &, -, ^)",
    legend: [
        ["lg-act", "checking now"],
        ["lg-cmp", "in both sets"],
        ["lg-done", "in the result / found"],
        ["lg-out", "left out / no match"],
    ],
    options: [
        { value: "ops", label: "Set Math: |  &  -  ^" },
        { value: "lookup", label: "x in set O(1) vs x in list O(n)" },
    ],
    build(opt = "ops") {
        if (opt === "lookup") {
            const lst = ["cat", "dog", "fox", "owl", "yak"];
            const buckets = ["owl", "·", "cat", "·", "yak", "fox", "·", "dog"];
            const empty = { 1: "is-ghost", 3: "is-ghost", 6: "is-ghost" };
            const mk = (lm, lt, lwork, sm, st, swork, note) => ({
                stage: stackHTML(
                    cellRowHTML("list lst", lst, lm, { 0: " ", ...lt }),
                    rowHTML("list work", lwork),
                    cellRowHTML("set buckets", buckets, { ...empty, ...sm }, { 0: " ", ...st }),
                    rowHTML("set work", swork)
                ),
                note,
            });
            const O = "is-out";
            const found = [{ t: "True after 1 look", c: "is-done" }];
            const hit = { 4: "is-done" };
            const hitTag = { 4: "found" };
            return [
                mk({}, {}, ["'yak' in lst ?"], {}, {}, ["'yak' in s ?"], "The same five words are stored twice: in a list (in order) and in a set (each word in the bucket its hash picks). Question: is <code>'yak'</code> in there?"),
                mk({ 0: "is-active" }, { 0: "i=0" }, [{ t: "1 comparison", c: "is-act" }], {}, {}, [{ t: "hash('yak') → bucket 4", c: "is-act" }], "The list can only start at index 0: is <code>'cat'</code> equal to <code>'yak'</code>? No. The set looks at no word yet; it computes <code>hash('yak')</code>, which points at bucket 4 in this run."),
                mk({ 0: O, 1: "is-active" }, { 1: "i=1" }, [{ t: "2 comparisons", c: "is-act" }], hit, hitTag, found, "The set looks only in bucket 4, finds <code>'yak'</code> and answers <code>True</code>. The list is still on index 1: <code>'dog'</code>, no."),
                mk({ 0: O, 1: O, 2: "is-active" }, { 2: "i=2" }, [{ t: "3 comparisons", c: "is-act" }], hit, hitTag, found, "Index 2: <code>'fox'</code>, no. The list has no way to skip ahead; it must try the words one by one."),
                mk({ 0: O, 1: O, 2: O, 3: "is-active" }, { 3: "i=3" }, [{ t: "4 comparisons", c: "is-act" }], hit, hitTag, found, "Index 3: <code>'owl'</code>, no."),
                mk({ 0: O, 1: O, 2: O, 3: O, 4: "is-done" }, { 4: "found" }, [{ t: "True after 5 comparisons", c: "is-done" }], hit, hitTag, found, "Index 4: <code>'yak'</code>, found at last. Both answer <code>True</code>, but the list needed 5 comparisons and the set 1 look."),
                mk({ 0: O, 1: O, 2: O, 3: O, 4: O }, { 2: "all 5 checked" }, ["'emu' in lst → False after 5 comparisons"], { 1: O }, { 1: "empty" }, [{ t: "'emu' in s → False after 1 look", c: "is-done" }], "A missing word is the worst case for the list: <code>'emu' in lst</code> must check all 5 words before it can say <code>False</code>. The set checks one bucket (say bucket 1), finds it empty and says <code>False</code> at once."),
                mk({}, {}, ["1,000,000 words: up to 1,000,000 comparisons"], {}, {}, [{ t: "1,000,000 words: still about 1 look", c: "is-done" }], "Now imagine 1,000,000 words. One <code>in</code> test on the list may need 1,000,000 comparisons: <code>O(n)</code>. The set still needs about one look: <code>O(1)</code> on average."),
                mk({}, {}, ["keeps order and duplicates", "x in lst is O(n)"], {}, {}, [{ t: "unique items, no order", c: "is-done" }, { t: "x in s is O(1)", c: "is-done" }], "<b>Conclusion.</b> Use a <code>set</code> when you ask <code>x in collection</code> again and again; keep a <code>list</code> when order or duplicates matter. Building the set costs one pass (<code>set(lst)</code>) and pays off on every lookup."),
            ];
        }
        const chips = (vals, states = {}) => vals.map((v) => ({ t: String(v), c: states[v] || "" }));
        const mk = (aStates, bStates, expr, result, note, plain = false) => ({
            stage: stackHTML(
                rowHTML("a", chips([1, 2, 3], aStates)),
                rowHTML("b", chips([3, 4, 5], bStates)),
                rowHTML("expression", expr.map((t, i) => (i === 0 && !plain ? { t, c: "is-act" } : t))),
                rowHTML("result", result)
            ),
            note,
        });
        const D = "is-done";
        const O = "is-out";
        const C = "is-cmp";
        const res = (...vals) => vals.map((v) => ({ t: String(v), c: D }));
        return [
            mk({ 3: C }, { 3: C }, ["a = {1, 2, 3}", "b = {3, 4, 5}"], [{ t: "nothing yet", c: "is-ghost" }], "Two sets: <code>a = {1, 2, 3}</code> and <code>b = {3, 4, 5}</code>. They share exactly one item, <code>3</code>.", true),
            mk({ 3: "is-act" }, {}, ["a.add(3)", "3 is already in a"], [...res(1, 2, 3), "len(a) is still 3"], "A set keeps each item only once. <code>a.add(3)</code> changes nothing, because <code>3</code> is already there."),
            mk({ 1: D, 2: D, 3: D }, { 3: C, 4: D, 5: D }, ["a | b", "in either set"], res(1, 2, 3, 4, 5), "Union, <code>a | b</code>: everything that is in either set. <code>3</code> is in both but appears only once: <code>{1, 2, 3, 4, 5}</code>."),
            mk({ 1: O, 2: O, 3: D }, { 3: D, 4: O, 5: O }, ["a & b", "in both sets"], res(3), "Intersection, <code>a &amp; b</code>: only what is in both sets: <code>{3}</code>."),
            mk({ 1: D, 2: D, 3: O }, { 3: C }, ["a - b", "in a, but not in b"], res(1, 2), "Difference, <code>a - b</code>: start from <code>a</code> and remove everything that is also in <code>b</code>. That leaves <code>{1, 2}</code>."),
            mk({ 3: C }, { 3: O, 4: D, 5: D }, ["b - a", "in b, but not in a"], res(4, 5), "Order matters for <code>-</code>. <code>b - a</code> starts from <code>b</code> instead and leaves <code>{4, 5}</code>."),
            mk({ 1: D, 2: D, 3: O }, { 3: O, 4: D, 5: D }, ["a ^ b", "in exactly one set"], res(1, 2, 4, 5), "Symmetric difference, <code>a ^ b</code>: what is in exactly one of the two sets. The shared <code>3</code> is dropped: <code>{1, 2, 4, 5}</code>."),
            mk({ 1: "is-act", 2: "is-act" }, {}, ["{1, 2} <= a", "is every left item in a?"], [{ t: "True", c: D }], "Comparison operators test whole groups. <code>{1, 2} &lt;= a</code> asks “is every item of the left set also in <code>a</code>?” and gives <code>True</code>."),
            mk({}, {}, ["| either", "& both", "- only the left", "^ exactly one"], [{ t: "a and b are unchanged", c: D }], "<b>Conclusion.</b> <code>|</code> either, <code>&amp;</code> both, <code>-</code> only in the left set, <code>^</code> in exactly one. Each operator returns a new set and leaves <code>a</code> and <code>b</code> as they were.", true),
        ];
    },
};

/* ---- 34. Star Unpacking & Destructuring ---- */
VIZ["star-unpacking"] = {
    title: "Unpacking & Destructuring: first, *middle, last = data",
    legend: [
        ["lg-act", "binding target"],
        ["lg-cmp", "starred *middle capture"],
        ["lg-out", "error or replaced"],
        ["lg-done", "bound variable"],
    ],
    options: [
        { value: "seq", label: "Sequence: first, *mid, last" },
        { value: "dict", label: "Dict merge: {**defaults, **overrides}" },
    ],
    build(opt = "seq") {
        const act = (text) => ({ text, cls: "is-act" });
        const ok = (text) => ({ text, cls: "is-done" });
        const cmp = (text) => ({ text, cls: "is-cmp" });
        const bad = (text) => ({ text, cls: "is-out" });
        if (opt === "dict") {
            const d1 = ["'model': 'gpt-5.4-mini'", "'temp': 0.7", "'retries': 2"];
            const d2 = ["'temp': 0.0", "'timeout': 30"];
            const mk = (a, b, out, note, title = "cfg = {**defaults, **overrides}") => ({
                stage: panesHTML([
                    { title: "defaults", items: a },
                    { title: "overrides", items: b },
                    { title, items: out, empty: "{ }" },
                ]),
                note,
            });
            const merged = [d1[0], d2[0], d1[2], d2[1]];
            return [
                mk(d1, d2, [], "We want one config from <code>defaults</code> plus <code>overrides</code>. Both share the key <code>'temp'</code>."),
                mk([act(d1[0]), d1[1], d1[2]], d2, [act(d1[0])], "Python builds a new dict. <code>**defaults</code> is unpacked first, starting with <code>'model'</code>."),
                mk([ok(d1[0]), act(d1[1]), act(d1[2])], d2, [ok(d1[0]), act(d1[1]), act(d1[2])], "<code>'temp': 0.7</code> and <code>'retries': 2</code> are copied in."),
                mk([d1[0], bad(d1[1]), d1[2]], [act(d2[0]), d2[1]], [ok(d1[0]), act(d2[0]), ok(d1[2])], "<code>**overrides</code> comes next. <code>'temp'</code> already exists, so <code>0.0</code> replaces <code>0.7</code>. The key keeps its place."),
                mk(d1, [ok(d2[0]), act(d2[1])], [ok(merged[0]), ok(merged[1]), ok(merged[2]), act(merged[3])], "<code>'timeout'</code> is a new key, so it is added at the end."),
                mk(d1.map(ok), d2.map(ok), merged.map(ok), "Neither input changed. <code>defaults['temp']</code> is still <code>0.7</code>."),
                mk(d1, d2, merged.map(cmp), "Since Python 3.9, <code>defaults | overrides</code> gives the same result.", "cfg = defaults | overrides"),
                mk(d1, d2.map(bad), [bad(d1[1]), d2[1], d1[0], d1[2]], "Reverse the order and the result changes: now <code>defaults</code> is on the right, so <code>'temp'</code> stays <code>0.7</code>.", "{**overrides, **defaults}"),
                mk(d1, d2, merged.map(ok), "<b>Conclusion.</b> In <code>{**defaults, **overrides}</code> the <b>rightmost value wins</b>. The result is a new dict and both inputs stay untouched."),
            ];
        }
        const vals = [10, 20, 30, 40, 50];
        const mk = (arr, pattern, marks, tags, vars, note) => ({
            stage:
                cellsHTML(arr, marks, tags) +
                panesHTML([
                    { title: "Pattern", items: [cmp(pattern)] },
                    { title: "Bound Variables", items: vars, empty: "(unbound)" },
                ]),
            note,
        });
        const P = "first, *middle, last = vals";
        const all = { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" };
        const tags = { 0: "first", 2: "*middle", 4: "last" };
        return [
            mk(vals, P, {}, {}, [], "<code>vals = [10, 20, 30, 40, 50]</code> is unpacked into one start name, one starred name and one end name."),
            mk(vals, P, { 0: "is-active", 4: "is-active" }, { 0: "first", 4: "last" }, [], "The two plain names need at least 2 items. There are 5, so <code>5 - 2 = 3</code> items are left for <code>*middle</code>."),
            mk(vals, P, { 0: "is-active" }, { 0: "first" }, [act("first = 10")], "<code>first</code> takes the item at index <code>0</code>."),
            mk(vals, P, { 0: "is-done", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp" }, { 0: "first", 2: "*middle" }, [ok("first = 10"), cmp("middle = [20, 30, 40]")], "<code>*middle</code> collects indexes <code>1</code> to <code>3</code> into a new <code>list</code>."),
            mk(vals, P, { 0: "is-done", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp", 4: "is-active" }, tags, [ok("first = 10"), cmp("middle = [20, 30, 40]"), act("last = 50")], "<code>last</code> takes the final item, <code>50</code>."),
            mk(vals, P, all, tags, [ok("first = vals[0]"), ok("middle = vals[1:-1]"), ok("last = vals[-1]")], "The same result by hand needs three indexing lines. One unpacking line says it and checks the length too."),
            mk([99], "a, *rest = [99]", { 0: "is-done" }, { 0: "a" }, [ok("a = 99"), cmp("rest = []")], "Edge case: with one item, <code>a</code> takes it and <code>*rest</code> becomes an empty list. That is allowed."),
            mk([99], P, { 0: "is-out" }, {}, [bad("ValueError")], "But <code>first, *middle, last = [99]</code> needs 2 items: <code>ValueError: not enough values to unpack (expected at least 2, got 1)</code>."),
            mk(vals, P, all, tags, [ok("first = 10"), ok("middle = [20, 30, 40]"), ok("last = 50")], "<b>Conclusion.</b> Plain names take items from the ends and the starred name takes the rest as a list, possibly empty. It works on any iterable."),
        ];
    },
};

/* ---- 35. Python Sorting: key= function & Tuple Tie-Breaking ---- */
VIZ["python-sorting"] = {
    title: "sorted() with a key: compare the keys, return the items",
    legend: [
        ["lg-act", "computing a key"],
        ["lg-cmp", "comparing two keys"],
        ["lg-done", "in final order"],
    ],
    build() {
        const mk = (orig, keys, out, note, keyTitle = "key(p) = (-age, name)") => ({
            stage: panesHTML([
                { title: "people (never changed)", items: orig },
                { title: keyTitle, items: keys, empty: "not computed yet" },
                { title: "sorted(...) result", items: out, empty: "waiting for the keys" },
            ]),
            note,
        });
        const P = ["('Ana', 30)", "('Bob', 25)", "('Cy', 30)"];
        const people = (active) => P.map((text, i) => (i === active ? { text, cls: "is-act" } : { text }));
        const ana = "(-30, 'Ana')";
        const bob = "(-25, 'Bob')";
        const cy = "(-30, 'Cy')";
        const done = [{ text: "('Ana', 30)", cls: "is-done" }, { text: "('Cy', 30)", cls: "is-done" }, { text: "('Bob', 25)", cls: "is-done" }];
        return [
            mk(people(-1), [], [], "<code>sorted(people, key=lambda p: (-p[1], p[0]))</code> should give the oldest first and, for equal ages, order by name. The sort never compares the items themselves."),
            mk(people(0), [{ text: ana, cls: "is-act" }], [], "First the key function is called on each item. <code>key(('Ana', 30))</code> returns <code>(-30, 'Ana')</code>."),
            mk(people(1), [{ text: ana }, { text: bob, cls: "is-act" }], [], "<code>key(('Bob', 25))</code> returns <code>(-25, 'Bob')</code>. Negating the age makes the oldest person the smallest key."),
            mk(people(2), [{ text: ana }, { text: bob }, { text: cy, cls: "is-act" }], [], "<code>key(('Cy', 30))</code> returns <code>(-30, 'Cy')</code>. Three items, three calls: the key runs once per item and never again."),
            mk(people(-1), [{ text: ana, cls: "is-cmp" }, { text: bob, cls: "is-cmp" }, { text: cy }], [], "From here on only keys are compared. <code>(-30, 'Ana') &lt; (-25, 'Bob')</code> because <code>-30 &lt; -25</code>, so Ana (30) stays ahead of Bob (25)."),
            mk(people(-1), [{ text: ana }, { text: cy, cls: "is-cmp" }, { text: bob, cls: "is-cmp" }], [], "<code>(-30, 'Cy') &lt; (-25, 'Bob')</code> as well, so Cy's key moves ahead of Bob's."),
            mk(people(-1), [{ text: ana, cls: "is-cmp" }, { text: cy, cls: "is-cmp" }, { text: bob, cls: "is-done" }], [], "A tie: both keys start with <code>-30</code>, so Python compares the next element of the tuples. <code>'Ana' &lt; 'Cy'</code>, so Ana stays first."),
            mk(people(-1), [{ text: ana, cls: "is-done" }, { text: cy, cls: "is-done" }, { text: bob, cls: "is-done" }], done, "The keys are in order. <code>sorted</code> returns a <b>new</b> list holding the matching items, <code>[('Ana', 30), ('Cy', 30), ('Bob', 25)]</code>, and throws the keys away."),
            mk(people(-1), [{ text: "-30   (Ana)", cls: "is-cmp" }, { text: "-30   (Cy)", cls: "is-cmp" }, { text: "-25   (Bob)", cls: "is-done" }], done, "What if the key is only <code>-p[1]</code>? Ana and Cy tie completely. Python's sort is <b>stable</b>: tied items keep their original order, so Ana still comes before Cy.", "key(p) = -age only"),
            mk(P.map((text) => ({ text, cls: "is-ghost" })), [{ text: "1 key call per item", cls: "is-done" }, { text: "tuple = several fields", cls: "is-done" }, { text: "minus = reverse one field", cls: "is-done" }], done, "<b>Conclusion.</b> The key function runs once per item and the sort compares the keys. Return a tuple to sort by several fields, and negate a number to reverse only that field. <code>sorted()</code> returns a new list; <code>list.sort()</code> sorts in place and returns <code>None</code>."),
        ];
    },
};

/* ---- 36. Modules & Imports Resolution Pipeline ---- */
VIZ["python-import-pipeline"] = {
    title: "What Happens on `import config`: sys.modules Cache -> sys.path -> Execute Once",
    legend: [
        ["lg-act", "active step"],
        ["lg-cmp", "checking cache"],
        ["lg-out", "failure"],
        ["lg-done", "cached & bound"],
    ],
    build() {
        const draw = (st) => {
            let s = "";
            s += boxHTML(14, 30, 124, 52, "import config", st.imp || "n-idle", "caller file");
            s += boxHTML(176, 30, 134, 52, "sys.modules", st.cache || "n-idle", "module cache");
            s += boxHTML(348, 30, 134, 52, "sys.path", st.path || "n-idle", "folders, in order");
            s += boxHTML(518, 30, 128, 52, "config.py", st.exec || "n-idle", "module file");
            s += arrowHTML(138, 56, 174, 56, st.a1 || "e-idle");
            s += arrowHTML(310, 56, 346, 56, st.a2 || "e-idle");
            s += arrowHTML(482, 56, 516, 56, st.a3 || "e-idle");
            return svgHTML(660, 108, s);
        };
        const mk = (st, cache, ns, note) => ({
            stage:
                draw(st) +
                panesHTML([
                    { title: "sys.modules Cache", items: cache, empty: "('config' not loaded)" },
                    { title: "Caller Namespace", items: ns, empty: "(config unbound)" },
                ]),
            note,
        });
        const loading = { text: "'config': <module> (loading)", cls: "is-act" };
        const cached = { text: "'config': <module 'config'>", cls: "is-done" };
        const bound = { text: "config -> <module 'config'>", cls: "is-done" };
        return [
            mk({ imp: "n-act" }, [], [], "<code>main.py</code> runs <code>import config</code>. The file <code>config.py</code> contains <code>print(\"loading\")</code> and <code>DEBUG = True</code>."),
            mk({ imp: "n-act", cache: "n-cmp", a1: "e-act" }, [{ text: "'config': MISS", cls: "is-cmp" }], [], "Python always checks <code>sys.modules</code> first. On the first import there is no <code>'config'</code> entry."),
            mk({ cache: "n-cmp", path: "n-act", a2: "e-act" }, [{ text: "'config': MISS", cls: "is-cmp" }], [], "So it searches the <code>sys.path</code> folders in order and takes the first match. The script's folder comes first, which is why your own <code>json.py</code> can shadow the standard one."),
            mk({ path: "n-done", exec: "n-cmp", a3: "e-act" }, [{ text: "'config': <module> (empty)", cls: "is-act" }], [], "<code>config.py</code> is found. Python creates an empty module object and puts it in <code>sys.modules</code> <b>before</b> running any code."),
            mk({ path: "n-done", exec: "n-act", a3: "e-done" }, [loading, { text: "config.DEBUG = True", cls: "is-act" }], [], "The file runs from top to bottom. It prints <code>loading</code> and <code>DEBUG</code> becomes an attribute of the module."),
            mk({ exec: "n-act" }, [loading, { text: "__name__ = 'config'", cls: "is-cmp" }], [], "During import <code>__name__</code> is <code>'config'</code>, so an <code>if __name__ == \"__main__\":</code> block is skipped."),
            mk({ imp: "n-done", cache: "n-done", exec: "n-done", a1: "e-done" }, [cached], [bound], "Execution finished. The name <code>config</code> in <code>main.py</code> is bound to the cached module object."),
            mk({ imp: "n-act", cache: "n-done", a1: "e-act" }, [{ text: "'config': HIT", cls: "is-done" }], [bound], "Another <code>import config</code>, from any file, is a cache hit. The file is not searched or run again, so <code>loading</code> prints only once."),
            mk({ exec: "n-out", cache: "n-cmp", a3: "e-act" }, [{ text: "'config': removed", cls: "is-out" }], [], "Failure case: if <code>config.py</code> had raised on that first run, Python would remove the entry from <code>sys.modules</code>. The next import would try again."),
            mk({ imp: "n-done", cache: "n-done", path: "n-done", exec: "n-done", a1: "e-done", a2: "e-done", a3: "e-done" }, [cached], [bound], "<b>Conclusion.</b> Import means: check the cache, find the file, run it once, bind the name. Every importer shares the same module object."),
        ];
    },
};

/* ---- 37. Virtual Environments Isolation ---- */
VIZ["venv-isolation"] = {
    title: "Virtual Environments: How `source .venv/bin/activate` Isolates Dependencies",
    legend: [
        ["lg-act", "active interpreter / path"],
        ["lg-cmp", "project .venv"],
        ["lg-out", "shared global / conflict"],
        ["lg-done", "isolated & reproducible"],
    ],
    build() {
        const draw = (st) => {
            let s = "";
            s += boxHTML(26, 82, 186, 54, "Terminal ($PATH)", st.term || "n-idle");
            s += boxHTML(356, 12, 276, 46, "System Python (global)", st.sys || "n-idle", st.sysSub || "shared packages");
            s += boxHTML(356, 86, 276, 46, "Project A (.venv)", st.venvA || "n-idle", st.aSub || "not created yet");
            s += boxHTML(356, 160, 276, 46, "Project B (.venv)", st.venvB || "n-idle", st.bSub || "not created yet");
            s += arrowHTML(212, 96, 354, 36, st.aSys || "e-idle");
            s += arrowHTML(212, 109, 354, 109, st.aA || "e-idle");
            s += arrowHTML(212, 122, 354, 182, st.aB || "e-idle");
            return svgHTML(660, 228, s);
        };
        const mk = (st, command, effect, note) => ({
            stage:
                draw(st) +
                panesHTML([
                    { title: "Command", items: [command] },
                    { title: "Effect", items: effect },
                ]),
            note,
        });
        const c = (text, cls) => ({ text, cls });
        const A = "pydantic 2.10";
        const B = "pydantic 1.10";
        return [
            mk({ term: "n-act", sys: "n-act", aSys: "e-act", sysSub: B }, c("which python", "is-act"), [c("/usr/bin/python3", "is-out")], "Without a venv, both projects use the global Python and one shared <code>site-packages</code>. Project B depends on <code>pydantic 1.10</code>."),
            mk({ term: "n-act", sys: "n-out", aSys: "e-act", sysSub: A }, c("pip install 'pydantic>=2'", "is-out"), [c("global pydantic upgraded", "is-out"), c("Project B now breaks", "is-out")], "Project A needs version 2. Installing it globally replaces version 1, and Project B stops working."),
            mk({ term: "n-act", venvA: "n-cmp", aSys: "e-act", sysSub: "left alone", aSub: "empty" }, c("python3 -m venv .venv", "is-act"), [c(".venv/bin/python", "is-cmp"), c(".venv/lib/.../site-packages", "is-cmp")], "In Project A, create a venv: a folder with its own <code>python</code> and an empty private <code>site-packages</code>. The shell has not switched yet."),
            mk({ term: "n-act", venvA: "n-act", aA: "e-act", sysSub: "left alone", aSub: "empty" }, c("source .venv/bin/activate", "is-act"), [c("PATH = .venv/bin : /usr/bin : ...", "is-done"), c("which python -> .venv/bin/python", "is-done")], "Activate mostly puts <code>.venv/bin</code> at the front of <code>PATH</code>. Now <code>python</code> and <code>pip</code> mean the project's own."),
            mk({ term: "n-act", venvA: "n-cmp", aA: "e-act", sysSub: "left alone", aSub: A }, c("pip install 'pydantic>=2' fastapi", "is-act"), [c("written only into .venv/", "is-done"), c("global packages unchanged", "is-done")], "Installs now land inside Project A's venv. Nothing outside it changes."),
            mk({ term: "n-act", venvB: "n-cmp", aB: "e-act", sysSub: "left alone", aSub: A, bSub: B }, c("cd ../B and activate its .venv", "is-act"), [c("pip install 'pydantic<2'", "is-cmp")], "Project B gets its own venv and keeps version 1. The two versions now live side by side."),
            mk({ term: "n-done", venvA: "n-done", venvB: "n-done", aA: "e-done", aB: "e-done", sysSub: "left alone", aSub: A, bSub: B }, c("A/.venv/bin/python app.py", "is-act"), [c("imports pydantic 2.10", "is-done"), c("no activate needed", "is-cmp")], "Activation is only a shortcut. Running the venv's <code>python</code> by its path uses that venv too."),
            mk({ term: "n-act", venvA: "n-cmp", aA: "e-act", sysSub: "left alone", aSub: A, bSub: B }, c("pip freeze > requirements.txt", "is-act"), [c("exact versions recorded", "is-done")], "Record the installed versions in <code>requirements.txt</code> and commit that file, not <code>.venv/</code>."),
            mk({ term: "n-act", venvA: "n-act", aA: "e-act", sysSub: "left alone", aSub: "rebuilt: " + A, bSub: B }, c("pip install -r requirements.txt", "is-act"), [c("same versions on a new machine", "is-done")], "A teammate or CI creates a fresh venv and installs from the file. A broken venv can simply be deleted and rebuilt."),
            mk({ term: "n-done", venvA: "n-done", venvB: "n-done", aA: "e-done", aB: "e-done", sysSub: "left alone", aSub: A, bSub: B }, c("one .venv per project", "is-done"), [c("isolated and reproducible", "is-done")], "<b>Conclusion.</b> Give every project its own venv. Dependencies cannot collide, and <code>requirements.txt</code> (or <code>pyproject.toml</code>) lets you recreate it."),
        ];
    },
};

/* ---- 38. Python Logging Pipeline: Level Filter -> Formatter -> Handlers ---- */
VIZ["logging-pipeline"] = {
    title: "Logging pipeline: logger level -> LogRecord -> handlers",
    legend: [
        ["lg-act", "processing log record"],
        ["lg-out", "dropped (below threshold)"],
        ["lg-done", "passed / emitted"],
    ],
    build() {
        const draw = (st) => {
            let s = "";
            s += boxHTML(4, 52, 164, 52, st.callText || "logger.debug()", st.call || "n-idle", st.callSub || "no call yet");
            s += boxHTML(192, 52, 130, 52, "Logger level", st.filt || "n-idle", "threshold: INFO (20)");
            s += boxHTML(354, 52, 128, 52, "LogRecord", st.rec || "n-idle", "name, level, msg");
            s += boxHTML(518, 16, 128, 44, "StreamHandler", st.h1 || "n-idle", "console: all");
            s += boxHTML(518, 92, 128, 44, "FileHandler", st.h2 || "n-idle", "file: WARNING+");
            s += arrowHTML(169, 78, 190, 78, st.a1 || "e-idle");
            s += arrowHTML(323, 78, 352, 78, st.a2 || "e-idle");
            s += arrowHTML(482, 72, 516, 40, st.a3 || "e-idle");
            s += arrowHTML(482, 84, 516, 112, st.a4 || "e-idle");
            return svgHTML(660, 156, s);
        };
        const mk = (st, con, file, note) => ({
            stage:
                draw(st) +
                panesHTML([
                    { title: "Console", items: con, empty: "(nothing)" },
                    { title: "app.log", items: file, empty: "(nothing)" },
                ]),
            note,
        });
        const info = { text: "INFO orders.service: Processed order 42", cls: "is-done" };
        const err = { text: "ERROR orders.service: Payment failed", cls: "is-out" };
        const tb = { text: "Traceback (most recent call last): ...", cls: "is-out" };
        const dbg = { callText: "logger.debug()", callSub: "level = 10" };
        const inf = { callText: "logger.info()", callSub: "level = 20" };
        const exc = { callText: "logger.exception()", callSub: "level = 40" };
        return [
            mk({ callText: "logger", callSub: "orders.service", filt: "n-act" }, [], [], "The logger <code>orders.service</code> has level <code>INFO</code> and two handlers. The file handler has its own level, <code>WARNING</code>."),
            mk({ ...dbg, call: "n-act", filt: "n-act", a1: "e-act" }, [], [], "<code>logger.debug('Skipped: %s', order_id)</code> has level <code>10</code>. The logger checks this first."),
            mk({ ...dbg, call: "n-out", filt: "n-out", a1: "e-done" }, [], [], "<code>10 &lt; 20</code>, so the call returns at once. No record is built and the <code>%s</code> text is never formatted."),
            mk({ ...inf, call: "n-act", filt: "n-done", rec: "n-act", a1: "e-done", a2: "e-act" }, [], [], "<code>logger.info('Processed order %s', 42)</code> passes (<code>20 &gt;= 20</code>). A <code>LogRecord</code> is created."),
            mk({ ...inf, call: "n-done", filt: "n-done", rec: "n-done", h1: "n-act", a1: "e-done", a2: "e-done", a3: "e-act" }, [info], [], "The console handler accepts it. Its formatter <code>%(levelname)s %(name)s: %(message)s</code> builds the line."),
            mk({ ...inf, call: "n-done", filt: "n-done", rec: "n-done", h1: "n-done", h2: "n-out", a1: "e-done", a2: "e-done", a3: "e-done", a4: "e-act" }, [info], [], "The file handler checks its <b>own</b> level: <code>20 &lt; 30</code>, so this record is not written to the file."),
            mk({ ...exc, call: "n-act", filt: "n-done", rec: "n-act", a1: "e-done", a2: "e-act" }, [info], [], "Inside an <code>except</code> block, <code>logger.exception('Payment failed')</code> makes an <code>ERROR (40)</code> record that also carries the exception."),
            mk({ ...exc, call: "n-done", filt: "n-done", rec: "n-done", h1: "n-done", a1: "e-done", a2: "e-done", a3: "e-act" }, [info, err, tb], [], "The console gets the message followed by the full traceback."),
            mk({ ...exc, call: "n-done", filt: "n-done", rec: "n-done", h1: "n-done", h2: "n-done", a1: "e-done", a2: "e-done", a3: "e-done", a4: "e-act" }, [info, err, tb], [err, tb], "<code>40 &gt;= 30</code>, so the file handler writes it too. One call reached two places."),
            mk({ ...exc, call: "n-done", filt: "n-done", rec: "n-done", h1: "n-done", h2: "n-done", a1: "e-done", a2: "e-done", a3: "e-done", a4: "e-done" }, [info, err, tb], [err, tb], "<b>Conclusion.</b> The logger level decides whether a record exists; each handler decides where it goes and how it looks. Configure handlers in the application, not in libraries."),
        ];
    },
};

/* ---- 39. Generics & TypeVar Binding ---- */
VIZ["generics-typevar"] = {
    title: "Generics (class Box[T]): Static Type Binding vs Zero Runtime Overhead",
    legend: [
        ["lg-act", "binding T"],
        ["lg-cmp", "type checker (mypy/pyright)"],
        ["lg-out", "static type bug caught!"],
        ["lg-done", "verified safe"],
    ],
    build() {
        const lines = [
            "class Box[T]:",
            "    def __init__(self, value: T) -> None: self.value = value",
            "    def get(self) -> T: return self.value",
            "int_box = Box(42)",
            "x: int = int_box.get()",
            "str_box = Box('hi')",
            "word = str_box.get().upper()",
            "y: str = int_box.get()",
        ];
        const mk = (marks, bindPane, checkPane, note) => ({
            stage:
                codeHTML(lines, marks) +
                panesHTML([
                    { title: "What T means", items: bindPane, empty: "not bound" },
                    { title: "Checker / runtime", items: checkPane, empty: "nothing yet" },
                ]),
            note,
        });
        const p = (text, cls) => ({ text, cls });
        const ib = p("int_box: Box[int]", "is-done");
        const sb = p("str_box: Box[str]", "is-done");
        return [
            mk({ 0: "is-act" }, [], [], "<code>class Box[T]:</code> (Python 3.12+) declares a type placeholder <code>T</code>. On older versions use <code>TypeVar</code> with <code>Generic[T]</code>."),
            mk({ 1: "is-act", 2: "is-act" }, [p("T = not chosen yet", "is-cmp")], [p("value in: T, get() out: T", "is-cmp")], "The same <code>T</code> appears on the input of <code>__init__</code> and the result of <code>get()</code>. That <b>links</b> the two."),
            mk({ 3: "is-act" }, [p("int_box: T = int", "is-act")], [p("Box(42) is Box[int]", "is-done")], "The checker sees <code>Box(42)</code> and infers <code>T = int</code>, so <code>int_box</code> is a <code>Box[int]</code>."),
            mk({ 4: "is-cmp" }, [ib], [p("get() -> int: OK", "is-done")], "<code>int_box.get()</code> is known to return <code>int</code>. The assignment to <code>x: int</code> passes."),
            mk({ 5: "is-act" }, [ib, p("str_box: T = str", "is-act")], [p("Box('hi') is Box[str]", "is-done")], "A second box binds <code>T = str</code> on its own. One class serves both types."),
            mk({ 6: "is-cmp" }, [ib, sb], [p("str has .upper(): OK", "is-done")], "Because the result is a <code>str</code>, <code>.upper()</code> is allowed and your editor can suggest it. With <code>Any</code> this information would be lost."),
            mk({ 7: "is-out" }, [ib, sb], [p("int is not str: error", "is-out")], "<code>y: str = int_box.get()</code> puts an <code>int</code> into a <code>str</code>. <code>mypy</code> and <code>pyright</code> report it <b>before</b> the code runs."),
            mk({ 7: "is-act" }, [ib, sb], [p("runtime: y = 42, no error", "is-cmp")], "Run it anyway and Python does <b>not</b> complain: type hints are not enforced, so <code>y</code> holds <code>42</code>."),
            mk({ 0: "is-done", 1: "is-done", 2: "is-done" }, [ib, sb], [p("run a type checker in CI", "is-done")], "<b>Conclusion.</b> Generics keep the exact element type through a container, without a class per type. The checker, not Python, enforces it."),
        ];
    },
};


/* ---- 40. How a class and an instance are created ---- */
VIZ["class-creation"] = {
    title: "class Dog(Animal): from statement to instance",
    legend: [["lg-act", "running now"], ["lg-done", "exists"], ["lg-idle", "not reached"]],
    build() {
        const src = ["class Animal:", "    def __init_subclass__(cls): register(cls)", "", "class Dog(Animal):", "    def __init__(self, name):", "        self.name = name", "", "rex = Dog('Rex')"];
        const f = (line, objects, note) => ({
            stage: stackHTML(codeHTML(src, line), panesHTML([{ title: "Objects in memory", items: objects, empty: "nothing yet" }])),
            note,
        });
        const animal = { text: "class Animal", cls: "is-done" };
        const dog = { text: "class Dog  (type: type)", cls: "is-done" };
        return [
            f({ 0: "is-act", 1: "is-act" }, [{ text: "class Animal", cls: "is-act" }], "Python runs the <code>class</code> statement like any other line, and builds a class object."),
            f({ 4: "is-act", 5: "is-act" }, [animal, { text: "namespace {'__init__': <function>}", cls: "is-act" }], "For <code>Dog</code>, the body runs first. Its names are collected in a plain dictionary."),
            f({ 3: "is-act" }, [animal, { text: "class Dog  (type: type)", cls: "is-act" }], "Then Python calls the metaclass: <code>type('Dog', (Animal,), namespace)</code>. The result is bound to the name <code>Dog</code>."),
            f({ 1: "is-act" }, [animal, dog, { text: "registry: [Dog]", cls: "is-act" }], "The parent is told about its new subclass through <code>__init_subclass__</code>. Plugin systems use this hook."),
            f({ 7: "is-act" }, [animal, dog, { text: "registry: [Dog]", cls: "is-done" }, { text: "empty Dog object", cls: "is-act" }], "<code>Dog('Rex')</code> first calls <code>__new__</code>, which creates an <b>empty</b> instance."),
            f({ 5: "is-act" }, [animal, dog, { text: "registry: [Dog]", cls: "is-done" }, { text: "rex  {'name': 'Rex'}", cls: "is-done" }], "<code>__init__</code> then fills it in."),
            f({ 7: "is-done" }, [animal, dog, { text: "registry: [Dog]", cls: "is-done" }, { text: "rex  {'name': 'Rex'}", cls: "is-done" }], "<b>Conclusion.</b> A class is an object made by <code>type</code>. Write <code>__init__</code> almost always, <code>__init_subclass__</code> for plugins, and <code>__new__</code> only for immutable types."),
        ];
    },
};

/* ---- 41. Keeping the k largest items with a min-heap ---- */
VIZ["heap-top-k"] = {
    title: "The 3 largest numbers of a stream, with a min-heap",
    legend: [["lg-act", "new number"], ["lg-cmp", "smallest: the one to beat"], ["lg-done", "kept"], ["lg-out", "dropped"]],
    build() {
        const stream = [5, 1, 9, 3, 7, 2];
        const k = 3;
        const frames = [];
        let kept = [];
        const show = (i, note, marks = {}, done = false) => {
            const streamMarks = {};
            stream.forEach((_, j) => (streamMarks[j] = j < i ? "is-dim" : j === i ? "is-active" : ""));
            frames.push({
                stage: stackHTML(
                    rowHTML("stream", []) + cellsHTML(stream, streamMarks),
                    rowHTML("heap (sorted view)", []) + (kept.length ? cellsHTML(kept, marks, done ? {} : { 0: "min" }) : '<div class="pane-empty">empty</div>')
                ),
                note,
            });
        };
        show(-1, "We want the 3 largest numbers but do not know how long the stream is. We keep at most 3 numbers.");
        stream.forEach((n, i) => {
            if (kept.length < k) {
                kept = [...kept, n].sort((a, b) => a - b);
                show(i, `The heap has room, so <code>${n}</code> goes in.`, { [kept.indexOf(n)]: "is-done" });
            } else if (n > kept[0]) {
                const out = kept[0];
                show(i, `<code>${n}</code> is larger than the smallest kept number, <code>${out}</code>. So <code>${out}</code> leaves.`, { 0: "is-out" });
                kept = [...kept.slice(1), n].sort((a, b) => a - b);
                show(i, `<code>heapreplace</code> swaps them in <code>O(log k)</code>. The new number to beat is <code>${kept[0]}</code>.`, { [kept.indexOf(n)]: "is-done", 0: kept.indexOf(n) === 0 ? "is-done" : "is-cmp" });
            } else {
                show(i, `<code>${n}</code> is not larger than <code>${kept[0]}</code>. One comparison is enough to ignore it.`, { 0: "is-cmp" });
            }
        });
        show(stream.length, "<b>Conclusion.</b> A <b>min</b>-heap of size <code>k</code> finds the <b>largest</b> items in <code>O(n log k)</code> time and <code>O(k)</code> memory.", { 0: "is-done", 1: "is-done", 2: "is-done" }, true);
        return frames;
    },
};

/* ---- 42. asyncio.Semaphore limits how many tasks run at once ---- */
VIZ["asyncio-semaphore"] = {
    title: "Semaphore(2): six downloads, two at a time",
    legend: [["lg-act", "running"], ["lg-cmp", "waiting"], ["lg-done", "finished"]],
    options: [
        { value: "limit", label: "With Semaphore(2)" },
        { value: "none", label: "No limit" },
    ],
    build(option) {
        const pages = ["page 0", "page 1", "page 2", "page 3", "page 4", "page 5"];
        const all = [0, 1, 2, 3, 4, 5];
        /* extra: { paused: tasks stopped at the semaphore, peak, result } */
        const view = (running, done, note, max, { paused = [], peak = running.length, result = "not yet" } = {}) => ({
            stage: stackHTML(
                rowHTML(max ? "free places" : "limit", [{ t: max ? String(max - running.length) : "none" }]),
                panesHTML([
                    { title: "Waiting to start", items: pages.filter((_, i) => !running.includes(i) && !done.includes(i)).map((t) => ({ text: paused.includes(pages.indexOf(t)) ? t + " (paused)" : t, cls: "is-cmp" })), empty: "nobody" },
                    { title: "Running (" + running.length + (max ? " of " + max : "") + ")", items: running.map((i) => ({ text: pages[i], cls: "is-act" })), empty: "nobody" },
                    { title: "Finished", items: done.map((i) => ({ text: pages[i], cls: "is-done" })), empty: "none yet" },
                ]),
                rowHTML("peak", [{ t: String(peak) }]),
                rowHTML("gather returns", [{ t: result }])
            ),
            note,
        });
        const list = "[0, 1, 2, 3, 4, 5]";
        if (option === "none") {
            return [
                view([], [], "<code>gather</code> receives six <code>fetch</code> calls. This time there is no semaphore."),
                view([0], [], "Page 0 starts its request and reaches <code>await</code>."),
                view([0, 1, 2], [], "Nothing stops page 1 and page 2: they start right away."),
                view(all, [], "All <b>six</b> requests are now open at once, so <code>peak = 6</code>."),
                view([0, 2, 3, 5], [1, 4], "Replies arrive in any order. Here pages 1 and 4 finish first.", undefined, { peak: 6 }),
                view([], all, "All six finish in roughly one network delay.", undefined, { peak: 6 }),
                view([], all, "<code>gather</code> returns <code>[0, 1, 2, 3, 4, 5]</code>, the order of the calls, not the order of the replies.", undefined, { peak: 6, result: list }),
                view([], all, "<b>Conclusion.</b> With 5,000 URLs the same code would open 5,000 requests at once. No limit is fine for a handful of tasks and risky for thousands.", undefined, { peak: "6 here, 5,000 for 5,000 URLs", result: list }),
            ];
        }
        return [
            view([], [], "Six <code>fetch</code> tasks are created. <code>Semaphore(2)</code> starts with <b>2</b> free places.", 2),
            view([0], [], "Page 0 enters <code>async with limit:</code> and takes a place. <code>1</code> is left.", 2),
            view([0, 1], [], "Page 1 takes the last place. The counter is <code>0</code>.", 2),
            view([0, 1], [], "Pages 2 to 5 reach <code>async with limit:</code> and pause there. They have not sent a request.", 2, { paused: [2, 3, 4, 5] }),
            view([1, 2], [0], "Say page 0 finishes first. Leaving the block gives its place back, and page 2 takes it.", 2, { paused: [3, 4, 5] }),
            view([2, 3], [0, 1], "Page 1 finishes, so page 3 starts.", 2, { paused: [4, 5] }),
            view([3, 4], [0, 1, 2], "Page 2 finishes and page 4 starts.", 2, { paused: [5] }),
            view([4, 5], [0, 1, 2, 3], "Page 3 finishes and page 5 starts. Never more than two run: <code>peak = 2</code>.", 2),
            view([], all, "The last two finish and both places are free again.", 2, { peak: 2 }),
            view([], all, "<b>Conclusion.</b> <code>gather</code> returns <code>[0, 1, 2, 3, 4, 5]</code> and <code>peak</code> stayed at 2. <code>async with semaphore:</code> caps the work in progress, so choose a number that suits the server.", 2, { peak: 2, result: list }),
        ];
    },
};

/* ---- A lazy map and filter pipeline ---- */
VIZ["lazy-map-filter"] = {
    title: "map and filter are lazy: one item travels at a time",
    legend: [["lg-act", "working now"], ["lg-done", "passed / kept"], ["lg-out", "dropped"]],
    build() {
        const raw = ["'10'", "'20'", "'30'"];
        const src = [
            "def over_15(n): return n > 15",
            "nums = map(int, raw)",
            "big = filter(over_15, nums)",
            "result = list(big)",
        ];
        const f = (line, cells, step, result, note) => ({
            stage: stackHTML(
                codeHTML(src, line === null ? {} : { [line]: "is-act" }),
                cellsHTML(raw, cells),
                panesHTML([
                    { title: "map: int()", items: step[0] ? [step[0]] : [], empty: "idle" },
                    { title: "filter: over_15()", items: step[1] ? [step[1]] : [], empty: "idle" },
                    { title: "result list", items: result.map((t) => ({ text: t, cls: "is-done" })), empty: "[]" },
                ])
            ),
            note,
        });
        const act = (text) => ({ text, cls: "is-act" });
        const ok = (text) => ({ text, cls: "is-done" });
        const no = (text) => ({ text, cls: "is-out" });
        const d = "is-done";
        return [
            f(1, {}, [], [], "<code>raw = ['10', '20', '30']</code>. Line 2 creates a <code>map</code> object. It has <b>not</b> called <code>int</code> yet."),
            f(2, {}, [], [], "Line 3 wraps it in a <code>filter</code> object. Still nothing has been converted or tested."),
            f(3, { 0: "is-active" }, [act("int('10') = 10")], [], "<code>list</code> asks <code>filter</code> for an item, <code>filter</code> asks <code>map</code>, and <code>map</code> takes <code>'10'</code> from <code>raw</code>."),
            f(3, { 0: "is-out" }, [ok("10"), no("10 > 15 is False")], [], "<code>over_15(10)</code> is <code>False</code>, so <code>filter</code> drops <code>10</code> and asks for the next item."),
            f(3, { 0: "is-out", 1: "is-active" }, [act("int('20') = 20")], [], "Only now does <code>map</code> convert <code>'20'</code>."),
            f(3, { 0: "is-out", 1: d }, [ok("20"), ok("20 > 15 is True")], ["20"], "<code>20</code> passes the test and goes into the list before <code>'30'</code> has been touched."),
            f(3, { 0: "is-out", 1: d, 2: d }, [ok("int('30') = 30"), ok("30 > 15 is True")], ["20", "30"], "<code>'30'</code> makes the same trip: convert, test, keep."),
            f(3, { 0: "is-out", 1: d, 2: d }, [no("StopIteration")], ["20", "30"], "<code>raw</code> has no more items. <code>StopIteration</code> passes up the pipe and <code>list</code> returns <code>[20, 30]</code>."),
            f(null, { 0: "is-ghost", 1: "is-ghost", 2: "is-ghost" }, [no("used up")], ["20", "30"], "The pipe works <b>once</b>. Calling <code>list(big)</code> again gives <code>[]</code>, while the first result stays as it is."),
            f(null, { 0: "is-out", 1: d, 2: d }, [], ["20", "30"], "<b>Conclusion.</b> <code>map</code> and <code>filter</code> only describe work. A consumer such as <code>list</code>, <code>sum</code> or <code>for</code> pulls items through one at a time, and only once."),
        ];
    },
};

/* ---- A circular import failing, then fixed ---- */
VIZ["circular-import"] = {
    title: "A circular import, step by step",
    legend: [["lg-act", "running this line"], ["lg-done", "fully loaded"], ["lg-cmp", "half loaded"], ["lg-out", "error"]],
    build() {
        const broken = {
            orders: ["from billing import total", "class Order: ..."],
            billing: ["from orders import Order", "def total(order): ..."],
        };
        const fixed = {
            models: ["class Order: ..."],
            orders: ["from models import Order", "from billing import total"],
            billing: ["from models import Order", "def total(order): ..."],
        };
        const f = (files, marks, modules, note) => ({
            stage: stackHTML(
                ...Object.entries(files).map(([name, lines]) => rowHTML(`${name}.py`, []) + codeHTML(lines, marks[name] || {})),
                panesHTML([{ title: "sys.modules (our files)", items: modules.map(([text, cls]) => ({ text, cls })), empty: "none yet" }])
            ),
            note,
        });
        const half = (n) => [`${n}: half loaded`, "is-cmp"];
        const full = (n) => [`${n}: loaded`, "is-done"];
        const a = "is-act";
        const d = "is-done";
        return [
            f(broken, {}, [], "<code>main.py</code> runs <code>import orders</code>. The two files import each other. Neither is loaded yet."),
            f(broken, { orders: { 0: a } }, [half("orders")], "Python first puts an <b>empty</b> <code>orders</code> module in <code>sys.modules</code>, then runs the file from line 1."),
            f(broken, { orders: { 0: a }, billing: { 0: a } }, [half("orders"), half("billing")], "Line 1 needs <code>billing</code>. So <code>orders</code> pauses, and <code>billing.py</code> starts running."),
            f(broken, { orders: { 0: a }, billing: { 0: a } }, [["orders: found here", "is-act"], half("billing")], "<code>billing</code> asks for <code>orders</code>. It is already in <code>sys.modules</code>, so Python does not run it again. It looks for <code>Order</code> inside."),
            f(broken, { orders: { 0: a, 1: "is-ghost" }, billing: { 0: "is-out" } }, [half("orders"), half("billing")], "<code>class Order</code> on line 2 has not run yet. Result: <code>ImportError: cannot import name 'Order' from partially initialized module 'orders'</code>."),
            f(broken, { orders: { 0: "is-out" }, billing: { 0: "is-out" } }, [], "The error travels back to <code>main.py</code>. Python removes both failed modules from <code>sys.modules</code>."),
            f(fixed, { orders: { 0: a } }, [half("orders")], "The fix: move <code>Order</code> into a leaf file, <code>models.py</code>, which imports neither of the others. Run <code>import orders</code> again."),
            f(fixed, { models: { 0: d }, orders: { 0: d } }, [half("orders"), full("models")], "<code>models.py</code> runs from top to bottom with no detours, and <code>orders</code> gets <code>Order</code>."),
            f(fixed, { models: { 0: d }, orders: { 0: d, 1: a }, billing: { 0: d, 1: d } }, [half("orders"), full("models"), full("billing")], "<code>billing</code> imports <code>Order</code> from the already loaded <code>models</code>, then defines <code>total</code>. It never asks for <code>orders</code>."),
            f(fixed, { models: { 0: d }, orders: { 0: d, 1: d }, billing: { 0: d, 1: d } }, [full("orders"), full("models"), full("billing")], "<b>Conclusion.</b> A module that is still loading has only the names defined so far. Put shared types in a leaf module so the imports run one way."),
        ];
    },
};

/* ---- A scan inside a loop, then a set ---- */
VIZ["list-vs-set-loop"] = {
    title: "Is this user banned? Scan a list, or ask a set",
    legend: [["lg-act", "match / working now"], ["lg-done", "set ready"], ["lg-out", "checked, no match"]],
    build() {
        const banned = [4, 8, 1, 9, 6];
        const users = [7, 3, 9];
        const f = (user, marks, built, checks, note) => ({
            stage: stackHTML(
                rowHTML("orders (user id)", users.map((u, i) => ({ t: String(u), c: i === user ? "is-act" : "" }))),
                rowHTML("banned list", []) + cellsHTML(banned, marks),
                rowHTML("banned_set", built ? banned.map((b) => ({ t: String(b), c: "is-done" })) : [{ t: "not built" }]),
                rowHTML("work", [{ t: checks }])
            ),
            note,
        });
        const seen = (n) => Object.fromEntries(banned.map((_, i) => [i, i < n ? "is-out" : ""]));
        return [
            f(-1, {}, false, "0 checks", "Three orders, five banned ids. For each order we ask: is <code>user in banned</code>? First with a <b>list</b>."),
            f(0, seen(5), false, "5 checks", "User <code>7</code>: the list is read item by item. It takes all <b>5</b> comparisons to answer no."),
            f(1, seen(5), false, "10 checks", "User <code>3</code>: the same five items are read again. Another <b>5</b>."),
            f(2, { ...seen(3), 3: "is-active" }, false, "14 checks", "User <code>9</code> matches at index <code>3</code> after <b>4</b> comparisons. Total: <code>14</code>."),
            f(-1, {}, false, "orders x banned", "The cost grows as orders times banned ids. With 500 orders and 10,000 ids it is up to <b>5,000,000</b> comparisons."),
            f(-1, {}, true, "set built once", "Now build <code>banned_set = set(banned)</code> <b>before</b> the loop. This reads each id once."),
            f(0, {}, true, "1 lookup", "<code>7 in banned_set</code>: Python hashes <code>7</code> and looks in one place. Not there."),
            f(1, {}, true, "2 lookups", "<code>3 in banned_set</code>: one more lookup. The other ids are not read."),
            f(2, {}, true, "3 lookups", "<code>9 in banned_set</code>: found, again with one lookup."),
            f(-1, {}, true, "14 checks vs 3 lookups", "<b>Conclusion.</b> A list scan inside a loop is <code>O(n × m)</code>. Build a <code>set</code> once and it becomes about <code>O(n + m)</code>."),
        ];
    },
};

/* ---- The approach to a problem, on one example ---- */
VIZ["solve-first-repeat"] = {
    title: "The approach, step by step: find the first repeated value",
    legend: [["lg-act", "looking at it now"], ["lg-cmp", "read again"], ["lg-done", "remembered / answer"]],
    build() {
        const nums = [4, 7, 2, 7, 4];
        const simple = [
            "def first_repeat(values):",
            "    for i, x in enumerate(values):",
            "        if x in values[:i]:",
            "            return x",
            "    return None",
        ];
        const better = [
            "def first_repeat(values):",
            "    seen = set()",
            "    for x in values:",
            "        if x in seen:",
            "            return x",
            "        seen.add(x)",
            "    return None",
        ];
        const f = (step, marks, code, codeMarks, extra, note) => ({
            stage: stackHTML(
                rowHTML("step", [{ t: step, c: "is-act" }]),
                cellsHTML(nums, marks),
                code ? codeHTML(code, codeMarks) : "",
                extra ? rowHTML(extra[0], extra[1]) : ""
            ),
            note,
        });
        const chips = (list, c = "is-done") => list.map((t) => ({ t: String(t), c }));
        const a = "is-active";
        const c = "is-cmp";
        const d = "is-done";
        return [
            f("1. restate with an example", { 3: d }, null, {}, ["expected", chips([7])], "Input <code>[4, 7, 2, 7, 4]</code> must give <code>7</code>: it is the first value we meet for the second time. An empty list gives <code>None</code>."),
            f("2. choose the data structure", {}, null, {}, ["question", [{ t: "seen this before?" }, { t: "set", c: "is-act" }]], "The input is a <code>list</code> because order matters. The question we repeat is \"have I seen this?\", which points to a <code>set</code>."),
            f("3. write the simple version", {}, simple, { 2: "is-act" }, null, "Start with the plain idea: for each value, look for it among the earlier ones. It is <code>O(n²)</code> but easy to check."),
            f("3. run the simple version", { 0: c, 1: c, 2: c, 3: a }, simple, { 3: "is-act" }, ["comparisons", [{ t: "1 + 2 + 2 = 5" }]], "It returns <code>7</code> at index <code>3</code>. That is correct."),
            f("4. find the repeated work", { 0: c, 1: c }, simple, { 2: "is-act" }, ["read again", chips([4, 7], "is-cmp")], "<code>values[:i]</code> copies and reads the earlier values <b>again</b> on every turn. Store them instead."),
            f("4. store it: turn 1 and 2", { 0: d, 1: d }, better, { 5: "is-act" }, ["seen", chips([4, 7])], "<code>4</code> and <code>7</code> are not in <code>seen</code> yet, so each one is added."),
            f("4. store it: turn 3", { 0: d, 1: d, 2: a }, better, { 5: "is-act" }, ["seen", chips([4, 7, 2])], "<code>2</code> is new too. Each check is one set lookup, however large <code>seen</code> grows."),
            f("4. store it: turn 4", { 0: d, 1: d, 2: d, 3: a }, better, { 3: "is-act", 4: "is-act" }, ["seen", chips([4, 7, 2])], "<code>7 in seen</code> is <code>True</code>: return <code>7</code>. Same answer, now in <code>O(n)</code> average time."),
            f("5. check the edges", {}, better, { 6: "is-act" }, ["edge results", [{ t: "[] gives None" }, { t: "[1, 2, 3] gives None" }, { t: "[5, 5] gives 5" }]], "Try empty input, no repeats and the smallest repeat. The last line covers the first two."),
            f("6. clean up", { 3: d }, better, {}, ["test", [{ t: "assert first_repeat([4, 7, 2, 7, 4]) == 7", c: "is-done" }]], "<b>Conclusion.</b> Example first, then a data structure, a simple version, remove the repeated work, check the edges, and keep a test."),
        ];
    },
};

/* ------------------------------------------------------------ viz player */

/* ---- What @dataclass writes for you ---- */

VIZ["dataclass-build"] = {
    title: "What @dataclass writes for you",
    legend: [["lg-act", "read or written now"], ["lg-done", "generated for you"]],
    build() {
        const src = ["@dataclass(frozen=True)", "class Item:", "    name: str", "    cents: int = 0", "    tags: list = field(default_factory=list)"];
        const init = [
            "def __init__(self, name, cents=0, tags=NEW):",
            "    self.name = name",
            "    self.cents = cents",
            "    self.tags = list() if tags is NEW else tags",
        ];
        const show = ["def __repr__(self):", "    Item(name='tea', cents=250, tags=[])"];
        const same = ["def __eq__(self, other):", "    same class, and all fields equal"];
        const lock = ["def __setattr__(self, name, value):", "    raise FrozenInstanceError"];
        const hash = ["def __hash__(self):", "    hash((self.name, self.cents, self.tags))"];
        const frames = [];
        const push = (marks, parts, on, note) => {
            const lines = parts.flat();
            const from = lines.length - (on ? parts[parts.length - 1].length : 0);
            const m = {};
            if (on) lines.forEach((_, i) => i >= from && (m[i] = "is-act"));
            frames.push({ stage: stackHTML(codeHTML(src, marks), lines.length ? codeHTML(lines, m) : ""), note });
        };
        push({}, [], false, "You write only the fields. When Python has built the class, the decorator receives it and adds the missing methods. This happens <b>once</b>, when the class is created.");
        push({ 2: "is-act", 3: "is-act", 4: "is-act" }, [], false, "It reads the <b>annotations</b>: <code>name</code>, <code>cents</code> and <code>tags</code>, in the order you wrote them. A line without an annotation is not a field.");
        push({ 2: "is-act", 3: "is-act" }, [init], true, "It writes <code>__init__</code>. Fields without a default become required, so they must come first.");
        push({ 4: "is-act" }, [init], true, "<code>default_factory=list</code> means: <b>call</b> <code>list()</code> for every new object. That's why two items never share one list.");
        push({}, [init, show], true, "It writes <code>__repr__</code>, so printing an object shows its values and not a memory address.");
        push({}, [init, show, same], true, "It writes <code>__eq__</code>, which compares all fields. Two items with the same values are equal.");
        push({ 0: "is-act" }, [init, show, same, lock], true, "<code>frozen=True</code> adds a <code>__setattr__</code> that refuses every change, so <code>item.cents = 0</code> raises an error. The generated <code>__init__</code> then stores its values with <code>object.__setattr__</code>, which goes round the lock.");
        push({ 0: "is-act", 4: "is-act" }, [init, show, same, lock, hash], true, "Frozen classes also get a <code>__hash__</code> made from the fields. Here it <b>fails when you use it</b>, because a list can't be hashed. Use a tuple for <code>tags</code> if the object should be a dictionary key.");
        push({}, [init, show, same, lock, hash], false, "<b>Conclusion.</b> Five lines of yours became five methods. They're ordinary Python methods, so nothing special happens later, and you can still write any of them yourself.");
        return frames;
    },
};

/* ---- The day the clocks change ---- */

VIZ["dst-day"] = {
    title: "\"One day later\" on the night the clocks change",
    legend: [["lg-act", "current step"], ["lg-done", "wall clock"], ["lg-cmp", "real time (UTC)"], ["lg-out", "wrong or impossible"]],
    build() {
        const frames = [];
        const push = (rows, note) => frames.push({ stage: stackHTML(...rows.map(([label, items]) => rowHTML(label, items))), note });
        const start = [{ t: "Sat 12:00", c: "is-done" }];
        const utc = [{ t: "Sat 17:00", c: "is-cmp" }];
        push([["New York", start], ["UTC", utc]], "It is Saturday, 7 March 2026, 12:00 in New York. The zone is 5 hours behind UTC, so in UTC it is 17:00.");
        push([["New York", [...start, { t: "Sun 01:59", c: "is-done" }, { t: "Sun 03:00", c: "is-act" }]], ["UTC", [...utc, { t: "Sun 06:59", c: "is-cmp" }, { t: "Sun 07:00", c: "is-act" }]]],
            "At night the clocks jump from 01:59 straight to <b>03:00</b>. UTC doesn't jump: it goes from 06:59 to 07:00 as usual.");
        push([["New York", [...start, { t: "Sun 02:30 does not exist", c: "is-out" }]], ["UTC", utc]],
            "So 02:30 on that Sunday <b>never happened</b> in New York. In autumn the opposite is true: one hour happens twice.");
        push([["New York", [...start, { t: "+ timedelta(days=1)", c: "is-act" }, { t: "Sun 12:00", c: "is-done" }]], ["UTC", utc]],
            "Now add one day to the <b>local</b> time. Python moves the wall clock: Sunday 12:00. That is right for \"lunch tomorrow at the same time\".");
        push([["New York", [...start, { t: "Sun 12:00", c: "is-done" }]], ["UTC", [...utc, { t: "Sun 16:00", c: "is-cmp" }]], ["really passed", [{ t: "23 hours", c: "is-act" }]]],
            "Look at the same two moments in UTC: from Saturday 17:00 to Sunday 16:00 is only <b>23 hours</b>.");
        push([["New York", [...start, { t: "Sun 13:00", c: "is-done" }]], ["UTC", [...utc, { t: "+ timedelta(days=1)", c: "is-act" }, { t: "Sun 17:00", c: "is-cmp" }]], ["really passed", [{ t: "24 hours", c: "is-act" }]]],
            "If you need exactly 24 hours, for example for a token that expires, do the calculation in <b>UTC</b>. The wall clock in New York then shows 13:00.");
        push([["same clock time", [{ t: "calculate in local time", c: "is-done" }]], ["exact duration", [{ t: "calculate in UTC", c: "is-cmp" }]]],
            "<b>Conclusion.</b> \"One day later\" has two meanings. Decide whether you mean the <b>same clock time</b> or <b>24 real hours</b>, and calculate in the matching clock.");
        return frames;
    },
};

/* ---- Type hints: a checker reads the file, Python runs it ---- */
VIZ["type-hint-check-vs-run"] = {
    title: "The same wrong call, seen by mypy and by Python",
    legend: [["lg-act", "happening now"], ["lg-done", "fine"], ["lg-out", "type mismatch"]],
    build() {
        const code = [
            "def greet(name: str) -> str:",
            "    return f\"Hello, {name}!\"",
            "",
            "print(greet(42))",
        ];
        const f = (marks, mypy, py, note) => ({
            stage:
                codeHTML(code, marks) +
                panesHTML([
                    { title: "mypy app.py (only reads)", items: mypy, empty: "not started" },
                    { title: "python app.py (runs)", items: py, empty: "not started" },
                ]),
            note,
        });
        const sig = { text: "greet: str → str", cls: "is-done" };
        const body = { text: "body returns str: ok", cls: "is-done" };
        const bad = { text: "42 is int, name wants str", cls: "is-out" };
        const report = [sig, body, bad, { text: "Found 1 error, exit status 1", cls: "is-out" }];
        const stored = { text: "hints saved on greet", cls: "is-done" };
        return [
            f({ 3: "is-cmp" }, [], [], "The last line passes <code>42</code> to a parameter hinted as <code>str</code>. Two different tools can look at this file."),
            f({ 0: "is-act" }, [{ ...sig, cls: "is-act" }], [], "<code>mypy</code> reads the <code>def</code> line and notes the promise: <code>name</code> is <code>str</code>, the result is <code>str</code>. It runs nothing."),
            f({ 1: "is-act" }, [sig, { ...body, cls: "is-act" }], [], "It checks the body against that promise: an f-string is always a <code>str</code>, so the return type is right."),
            f({ 3: "is-out" }, [sig, body, bad], [], "At <code>greet(42)</code> it compares the argument with the hint: <code>int</code> does not fit <code>str</code>."),
            f({ 3: "is-out" }, report, [], "mypy reports <code>Argument 1 to \"greet\" has incompatible type \"int\"; expected \"str\"</code>. Your program has not run at all."),
            f({ 0: "is-act" }, report, [{ ...stored, cls: "is-act" }], "Now <code>python app.py</code>. The <code>def</code> line creates <code>greet</code> and only stores the hints in <code>greet.__annotations__</code>."),
            f({ 3: "is-act" }, report, [stored, { text: "name = 42, no check", cls: "is-act" }], "Python calls <code>greet(42)</code>. It binds <code>name</code> to <code>42</code> without ever looking at the hint."),
            f({ 1: "is-act" }, report, [stored, { text: "name = 42, no check" }, { text: "builds 'Hello, 42!'", cls: "is-act" }], "The f-string turns <code>42</code> into text, so the body works and returns <code>\"Hello, 42!\"</code>."),
            f({ 3: "is-done" }, report, [stored, { text: "name = 42, no check" }, { text: "prints Hello, 42!", cls: "is-done" }, { text: "exit status 0", cls: "is-done" }], "<code>print</code> shows <code>Hello, 42!</code> and the program ends normally. The wrong type caused no error."),
            f({}, [{ text: "catches it before running", cls: "is-done" }], [{ text: "ignores the hint", cls: "is-out" }], "<b>Conclusion.</b> Hints are promises for checkers and editors, not rules that Python enforces. Run <code>mypy</code> or <code>pyright</code> to find the mistake, and use <code>isinstance()</code> or Pydantic if data must be checked while running."),
        ];
    },
};

/* ---- Keywords: the whole file is parsed before any line runs ---- */
VIZ["keyword-compile-check"] = {
    title: "A keyword used as a name stops the whole file",
    legend: [["lg-act", "being read"], ["lg-done", "accepted"], ["lg-out", "SyntaxError"]],
    build() {
        const lines = [
            "print(\"start\")",
            "match = 10",
            "type_ = \"geometry\"",
            "class = \"math\"",
            "print(\"done\")",
        ];
        const fixed = lines.map((l) => l.replace("class =", "class_ ="));
        const f = (src, marks, checks, out, note) => ({
            stage:
                codeHTML(src, marks) +
                panesHTML([
                    { title: "Parser says", items: checks, empty: "nothing read yet" },
                    { title: "Program output", items: out, empty: "nothing has run" },
                ]),
            note,
        });
        const c1 = { text: "print: ordinary name", cls: "is-done" };
        const c2 = { text: "match: soft keyword, ok here", cls: "is-done" };
        const c3 = { text: "type_: ordinary name", cls: "is-done" };
        const err = { text: "class = ...: invalid syntax", cls: "is-out" };
        const ok = { 0: "is-done", 1: "is-done", 2: "is-done" };
        const all = { ...ok, 3: "is-done", 4: "is-done" };
        const fine = { text: "all 5 lines are valid", cls: "is-done" };
        return [
            f(lines, {}, [], [], "You run this file. Before it executes even line 1, Python <b>parses the whole file</b>."),
            f(lines, { 0: "is-act" }, [{ ...c1, cls: "is-act" }], [], "Line 1: <code>print</code> is not a keyword, it is a built-in name. The line is valid, but it is only read, not run."),
            f(lines, { 0: "is-done", 1: "is-act" }, [c1, { ...c2, cls: "is-act" }], [], "Line 2: <code>match</code> is a <b>soft</b> keyword. It is special only in a <code>match</code> statement, so here it is a normal variable name."),
            f(lines, { 0: "is-done", 1: "is-done", 2: "is-act" }, [c1, c2, { ...c3, cls: "is-act" }], [], "Line 3: <code>type_</code> with the trailing underscore is just an ordinary name."),
            f(lines, { ...ok, 3: "is-out" }, [c1, c2, c3, err], [], "Line 4: <code>class</code> is a reserved keyword. After it Python expects a class name, finds <code>=</code>, and raises <code>SyntaxError</code>."),
            f(lines, { 3: "is-out" }, [err], [{ text: "no 'start', no 'done'", cls: "is-out" }], "Parsing failed, so <b>nothing runs</b>. Even <code>print(\"start\")</code> on line 1 never prints."),
            f(fixed, { 3: "is-act" }, [{ text: "class_: ordinary name", cls: "is-act" }], [], "The fix is one character: rename it to <code>class_</code>, then run the file again."),
            f(fixed, all, [fine], [], "This time the whole file parses. Only now does Python start running it, from the top."),
            f(fixed, { 0: "is-act" }, [fine], [{ text: "start", cls: "is-act" }], "Line 1 runs and prints <code>start</code>. Lines 2 to 4 then just bind the three names."),
            f(fixed, all, [fine], [{ text: "start" }, { text: "done", cls: "is-done" }], "<b>Conclusion.</b> A reserved keyword can never be a name, and the mistake is caught before any code runs. Add a trailing underscore; <code>keyword.iskeyword()</code> tells you which words are reserved."),
        ];
    },
};

/* ---- Environment variables: shell, .env, os.environ, typed settings ---- */
VIZ["env-config-load"] = {
    title: "From shell and .env to typed settings at startup",
    legend: [["lg-act", "current step"], ["lg-done", "ready to use"], ["lg-out", "ignored or missing"]],
    build() {
        const frames = [];
        const f = (shell, file, env, settings, note) => frames.push({
            stage: panesHTML([
                { title: "Shell", items: shell },
                { title: ".env file", items: file },
                { title: "os.environ (all str)", items: env, empty: "not set" },
                { title: "Settings in code", items: settings, empty: "none yet" },
            ]),
            note,
        });
        const sh = "MODEL_NAME=gpt-5.4";
        const fm = "MODEL_NAME=gpt-5.4-mini";
        const fr = "MAX_RETRIES=5";
        const fk = "OPENAI_API_KEY=sk-local-123";
        const file = [fm, fr, fk];
        const em = { text: "MODEL_NAME='gpt-5.4'", cls: "is-done" };
        const er = { text: "MAX_RETRIES='5'", cls: "is-done" };
        const ek = { text: "OPENAI_API_KEY='sk-…'", cls: "is-done" };
        const env = [em, er, ek];
        const sm = { text: "model = 'gpt-5.4'", cls: "is-done" };
        const sr = { text: "max_retries = 5 (int)", cls: "is-done" };
        const st = { text: "temperature = 0.2 (float)", cls: "is-done" };
        const sk = { text: "api_key = sk-… (masked)", cls: "is-done" };
        f([sh], file, [], [], "The shell has already set <code>MODEL_NAME</code>. The <code>.env</code> file has three more lines, but Python has not read it yet.");
        f([{ text: sh, cls: "is-act" }], file, [{ ...em, cls: "is-act" }], [], "The Python process starts and gets a <b>copy</b> of the shell's variables in <code>os.environ</code>.");
        f([sh], [{ text: fm, cls: "is-out" }, fr, fk], [{ ...em, cls: "is-act" }], [], "<code>load_dotenv()</code> reads <code>.env</code>. <code>MODEL_NAME</code> is already set, so the file's value is <b>ignored</b>.");
        f([sh], [{ text: fm, cls: "is-out" }, { text: fr, cls: "is-act" }, { text: fk, cls: "is-act" }], [em, { ...er, cls: "is-act" }, { ...ek, cls: "is-act" }], [], "<code>MAX_RETRIES</code> and <code>OPENAI_API_KEY</code> were not set, so they are copied in, as strings.");
        f([sh], file, [{ ...em, cls: "is-act" }, er, ek], [{ ...sm, cls: "is-act" }], "<code>os.getenv(\"MODEL_NAME\", \"gpt-5.4\")</code> finds the variable and returns <code>'gpt-5.4'</code>, the shell's value.");
        f([sh], file, [em, { ...er, cls: "is-act" }, ek], [sm, { ...sr, cls: "is-act" }], "<code>int(os.getenv(\"MAX_RETRIES\", \"3\"))</code> turns the string <code>'5'</code> into the number <code>5</code>.");
        f([sh], file, [...env, { text: "TEMPERATURE: missing", cls: "is-out" }], [sm, sr, { ...st, cls: "is-act" }], "<code>TEMPERATURE</code> is nowhere, so <code>getenv</code> returns the default <code>\"0.2\"</code> and <code>float()</code> converts it.");
        f([sh], file, [em, er, { ...ek, cls: "is-act" }], [sm, sr, st, { ...sk, cls: "is-act" }], "<code>require_env(\"OPENAI_API_KEY\")</code> checks the required secret once, at startup. It is there, so the program goes on. Never log its value.");
        f([sh], [fm, fr, { text: "no API key line", cls: "is-out" }], [em, er, { text: "OPENAI_API_KEY: missing", cls: "is-out" }], [{ text: "sys.exit, status 1", cls: "is-out" }], "Suppose the key line is absent: <code>require_env</code> calls <code>sys.exit</code> with a message naming the variable. The program stops now, not at the first API call.");
        f([sh], file, env, [sm, sr, st, sk], "<b>Conclusion.</b> The shell beats <code>.env</code>, every value arrives as a string, and you read, convert and validate them in one place. The rest of the code gets typed settings.");
        return frames;
    },
};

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
            }, 60);
        } else {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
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

/* ---------------- collapsible solutions, code snippets & animations */

(() => {
    const LANG_NAMES = {
        python: "Python",
        javascript: "JavaScript",
        typescript: "TypeScript",
        java: "Java",
        c: "C",
        go: "Go",
        rust: "Rust",
        sql: "SQL",
        bash: "Bash",
        yaml: "YAML",
        json: "JSON",
        hcl: "HCL",
        proto: "Protobuf",
        graphql: "GraphQL",
        html: "HTML",
        ini: "INI",
        toml: "TOML",
        dockerfile: "Dockerfile",
        text: "Output",
    };
    const TOGGLE_SVG =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"></line><line class="code-toggle-v" x1="12" y1="5" x2="12" y2="19"></line></svg>';
    const codeBlocks = [];

    const makeToggleBtn = (extraClass = "") => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = extraClass ? `code-toggle ${extraClass}` : "code-toggle";
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-label", "Show code");
        btn.title = "Show code";
        btn.innerHTML = TOGGLE_SVG;
        return btn;
    };

    const setCodeOpen = (entry, open) => {
        entry.el.classList.toggle("is-code-collapsed", !open);
        entry.btn.setAttribute("aria-expanded", String(open));
        const label = open ? "Hide code" : "Show code";
        entry.btn.setAttribute("aria-label", label);
        entry.btn.title = label;
        if (open) {
            entry.body.removeAttribute("hidden");
        } else {
            entry.body.setAttribute("hidden", "until-found");
        }
    };

    const NON_SOLUTION_HEADINGS = new Set([
        "input / output",
        "input/output",
        "input/output examples",
        "explanation",
        "dry run",
        "diagrams",
        "theory",
        "theory / observations",
        "constraints",
        "scenario-based question",
    ]);

    const findSolutionTitle = (wrap) => {
        const worked = wrap.closest(".worked");
        if (!worked) return null;
        let prev = wrap.previousElementSibling;
        while (prev) {
            if (/^H[4-6]$/.test(prev.tagName)) {
                const txt = prev.textContent.replace(/#$/, "").trim().toLowerCase();
                if (NON_SOLUTION_HEADINGS.has(txt)) return null;
                return prev.classList.contains("solution-title-toggle") ? null : prev;
            }
            if (
                prev.classList.contains("code-tabs") ||
                prev.classList.contains("worked-q") ||
                prev.tagName === "B"
            ) {
                return null;
            }
            prev = prev.previousElementSibling;
        }
        return null;
    };

    // 1. All .code-tabs blocks (named solutions inside .worked, or plain .code-tabs)
    document.querySelectorAll(".code-tabs").forEach((wrap) => {
        let bar = wrap.querySelector(":scope > .tab-bar");
        const panes = [...wrap.querySelectorAll(":scope > .tab-pane")];
        if (!panes.length) return;

        if (!bar) {
            bar = document.createElement("div");
            bar.className = "tab-bar";
            const lang = panes[0].dataset.lang || "text";
            const tab = document.createElement("span");
            tab.className = "tab";
            tab.setAttribute("aria-selected", "true");
            tab.textContent = LANG_NAMES[lang] || lang;
            bar.append(tab);
            wrap.prepend(bar);
        }

        const titleEl = findSolutionTitle(wrap);
        const btn = makeToggleBtn();

        if (titleEl) {
            titleEl.classList.add("solution-title-toggle");
            titleEl.append(btn);
            wrap.classList.add("has-solution-title");

            // Group any explanation prose between titleEl and wrap, wrap itself,
            // and any trailing solution notes into one collapsible .solution-body.
            const solBody = document.createElement("div");
            solBody.className = "solution-body";

            const toMove = [];
            let cur = titleEl.nextElementSibling;
            while (cur && cur !== wrap) {
                toMove.push(cur);
                cur = cur.nextElementSibling;
            }
            toMove.push(wrap);

            let next = wrap.nextElementSibling;
            while (next) {
                if (
                    next.classList.contains("viz") ||
                    next.classList.contains("code-tabs") ||
                    next.classList.contains("solution-title-toggle") ||
                    next.classList.contains("solution-body")
                ) {
                    break;
                }
                if (/^H[4-6]$/.test(next.tagName)) {
                    const txt = next.textContent.replace(/#$/, "").trim().toLowerCase();
                    if (!NON_SOLUTION_HEADINGS.has(txt)) break;
                }
                toMove.push(next);
                next = next.nextElementSibling;
            }

            titleEl.after(solBody);
            solBody.append(...toMove);

            const entry = { el: titleEl, body: solBody, btn };
            solBody.addEventListener("beforematch", () => setCodeOpen(entry, true));
            setCodeOpen(entry, false);
            codeBlocks.push(entry);

            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                setCodeOpen(entry, titleEl.classList.contains("is-code-collapsed"));
            });

            titleEl.addEventListener("click", (e) => {
                if (e.target.closest(".code-toggle") || e.target.closest(".headerlink")) return;
                setCodeOpen(entry, titleEl.classList.contains("is-code-collapsed"));
            });
        } else {
            const body = document.createElement("div");
            body.className = "code-body";
            body.append(...panes);
            wrap.append(body);

            bar.append(btn);

            const entry = { el: wrap, body, btn };
            body.addEventListener("beforematch", () => setCodeOpen(entry, true));
            setCodeOpen(entry, false);
            codeBlocks.push(entry);

            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                setCodeOpen(entry, wrap.classList.contains("is-code-collapsed"));
            });

            bar.addEventListener("click", (e) => {
                if (e.target.closest(".code-toggle")) return;
                if (e.target.closest("button.tab")) {
                    if (wrap.classList.contains("is-code-collapsed")) {
                        setCodeOpen(entry, true);
                    }
                    return;
                }
                setCodeOpen(entry, wrap.classList.contains("is-code-collapsed"));
            });
        }
    });

    // 2. Wrap question description elements that appear before the first solution/code
    document.querySelectorAll(".worked").forEach((card) => {
        const container = card.querySelector(":scope > .worked-body") || card;
        const firstSol = container.querySelector(":scope > .solution-title-toggle, :scope > .code-tabs");
        if (!firstSol) return;

        const descNodes = [];
        for (const child of [...container.children]) {
            if (child === firstSol) break;
            if (
                child.tagName === "B" ||
                child.classList.contains("worked-q") ||
                child.classList.contains("worked-arrow") ||
                child.classList.contains("viz") ||
                child.classList.contains("question-desc")
            ) {
                continue;
            }
            descNodes.push(child);
        }

        if (descNodes.length) {
            const descWrap = document.createElement("div");
            descWrap.className = "question-desc";
            firstSol.before(descWrap);
            descWrap.append(...descNodes);
        }
    });

    // 3. Standalone <pre><code data-lang="..."> outside .code-tabs and .mermaid-fig
    document.querySelectorAll("pre").forEach((pre) => {
        if (pre.closest(".code-tabs") || pre.closest(".mermaid-fig")) return;
        const code = pre.querySelector(":scope > code");
        if (!code) return;

        const lang = code.dataset.lang || "text";
        const label = document.createElement("span");
        label.className = "pre-code-label";
        label.textContent = LANG_NAMES[lang] || lang;

        const btn = makeToggleBtn("pre-code-toggle");
        pre.classList.add("is-collapsible-code");
        pre.prepend(label);
        pre.append(btn);

        const entry = { el: pre, body: code, btn };
        code.addEventListener("beforematch", () => setCodeOpen(entry, true));
        setCodeOpen(entry, false);
        codeBlocks.push(entry);

        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            setCodeOpen(entry, pre.classList.contains("is-code-collapsed"));
        });

        label.addEventListener("click", (e) => {
            e.stopPropagation();
            setCodeOpen(entry, pre.classList.contains("is-code-collapsed"));
        });

        pre.addEventListener("click", (e) => {
            if (!pre.classList.contains("is-code-collapsed")) return;
            if (e.target.closest(".code-toggle")) return;
            setCodeOpen(entry, true);
        });
    });

    // 4. Collapsible animations (.viz)
    const vizBlocks = [];

    const setVizOpen = (entry, open) => {
        entry.el.classList.toggle("is-viz-collapsed", !open);
        entry.btn.setAttribute("aria-expanded", String(open));
        const label = open ? "Hide animation" : "Show animation";
        entry.btn.setAttribute("aria-label", label);
        entry.btn.title = label;
        if (open) {
            entry.body.removeAttribute("hidden");
        } else {
            const playBtn = entry.body.querySelector(".viz-btn.is-primary");
            if (playBtn && playBtn.textContent.trim() === "Pause") {
                playBtn.click();
            }
            entry.body.setAttribute("hidden", "until-found");
        }
    };

    document.querySelectorAll(".viz").forEach((viz) => {
        const head = viz.querySelector(":scope > .viz-head");
        if (!head) return;
        const rest = [...viz.children].filter((child) => child !== head);
        if (!rest.length) return;

        const body = document.createElement("div");
        body.className = "viz-body";
        body.append(...rest);
        viz.append(body);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "viz-toggle";
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-label", "Show animation");
        btn.title = "Show animation";
        btn.innerHTML = TOGGLE_SVG;
        head.append(btn);

        viz.classList.add("is-collapsible-viz");
        const entry = { el: viz, body, btn };
        body.addEventListener("beforematch", () => setVizOpen(entry, true));
        setVizOpen(entry, false);
        vizBlocks.push(entry);

        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            setVizOpen(entry, viz.classList.contains("is-viz-collapsed"));
        });

        head.addEventListener("click", (e) => {
            if (e.target.closest(".viz-toggle") || e.target.closest("select")) return;
            setVizOpen(entry, viz.classList.contains("is-viz-collapsed"));
        });
    });

    // 4b. Group Theory subheadings (h3/h4) into sleek collapsible .theory-block concept cards
    const theoryBlocks = [];

    const setTheoryBlockOpen = (entry, open) => {
        entry.el.classList.toggle("is-theory-collapsed", !open);
        entry.head.setAttribute("aria-expanded", String(open));
        entry.btn.setAttribute("aria-expanded", String(open));
        const label = open ? "Collapse sub-section" : "Expand sub-section";
        entry.btn.setAttribute("aria-label", label);
        entry.btn.title = label;
        if (open) {
            entry.body.removeAttribute("hidden");
        } else {
            entry.body.setAttribute("hidden", "until-found");
        }
    };

    const theoryBodies = new Set([
        ...document.querySelectorAll('.part-section:has(.ind-theory) > .part-body'),
        ...document.querySelectorAll('.part-body[id$="-theory"]'),
    ]);

    theoryBodies.forEach((partBody) => {
        const hasH3 = Boolean(partBody.querySelector(":scope > h3"));
        const hasH4 = Boolean(partBody.querySelector(":scope > h4"));
        const headingTag = hasH3 ? "H3" : hasH4 ? "H4" : null;
        if (!headingTag) return;

        const children = [...partBody.children];
        let i = 0;
        while (i < children.length) {
            const node = children[i];
            if (node.tagName !== headingTag) {
                i++;
                continue;
            }

            const block = document.createElement("div");
            block.className = "theory-block";

            const head = document.createElement("div");
            head.className = "theory-block-head";
            head.setAttribute("role", "button");
            head.setAttribute("tabindex", "0");
            head.setAttribute("aria-expanded", "true");

            const pip = document.createElement("span");
            pip.className = "theory-block-pip";
            pip.setAttribute("aria-hidden", "true");

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "theory-block-toggle";
            btn.setAttribute("aria-expanded", "true");
            btn.setAttribute("aria-label", "Collapse sub-section");
            btn.title = "Collapse sub-section";
            btn.innerHTML = TOGGLE_SVG;

            const body = document.createElement("div");
            body.className = "theory-block-body";

            const bodyNodes = [];
            let j = i + 1;
            while (j < children.length && children[j].tagName !== headingTag) {
                bodyNodes.push(children[j]);
                j++;
            }

            node.before(block);
            head.append(pip, node, btn);
            body.append(...bodyNodes);
            block.append(head, body);

            const entry = { el: block, head, body, btn };
            body.addEventListener("beforematch", () => setTheoryBlockOpen(entry, true));
            setTheoryBlockOpen(entry, true);
            theoryBlocks.push(entry);

            const toggleBlock = () => {
                setTheoryBlockOpen(entry, block.classList.contains("is-theory-collapsed"));
            };

            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                toggleBlock();
            });

            head.addEventListener("click", (e) => {
                if (e.target.closest(".theory-block-toggle") || e.target.closest(".headerlink")) return;
                toggleBlock();
            });

            head.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleBlock();
                }
            });

            i = j;
        }
    });

    // 5. Sync with toolbar Expand All / Collapse All and #hash deep links
    document.addEventListener("click", (e) => {
        const action = e.target.closest("[data-course-action]")?.dataset.courseAction;
        if (action === "expand-all") {
            codeBlocks.forEach((entry) => setCodeOpen(entry, true));
            vizBlocks.forEach((entry) => setVizOpen(entry, true));
            theoryBlocks.forEach((entry) => setTheoryBlockOpen(entry, true));
        } else if (action === "collapse-all") {
            codeBlocks.forEach((entry) => setCodeOpen(entry, false));
            vizBlocks.forEach((entry) => setVizOpen(entry, false));
        }
    });

    const openHashLeaf = () => {
        const id = decodeURIComponent(window.location.hash.slice(1));
        if (!id) return;
        const target = document.getElementById(id);
        if (!target) return;
        const codeEntry = codeBlocks.find(
            (entry) => entry.el === target || entry.el.contains(target) || entry.body.contains(target)
        );
        if (codeEntry) setCodeOpen(codeEntry, true);
        const vizEntry = vizBlocks.find(
            (entry) => entry.el === target || entry.body.contains(target)
        );
        if (vizEntry) setVizOpen(vizEntry, true);
        const theoryEntry = theoryBlocks.find(
            (entry) => entry.el === target || entry.el.contains(target) || entry.body.contains(target)
        );
        if (theoryEntry) setTheoryBlockOpen(theoryEntry, true);
    };
    openHashLeaf();
    window.addEventListener("hashchange", openHashLeaf);

    // 6. Sidebar TOC unit indication fallback & active-unit highlight sync
    (() => {
        const tocList = document.querySelector(".topic-menu .table-of-contents");
        if (!tocList) return;

        // If unit headers weren't pre-rendered in HTML, insert them before the first topic of each unit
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
})();
