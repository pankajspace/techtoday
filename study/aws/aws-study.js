/* ==========================================================================
   TechToday - AWS study guide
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
    ("echo cat grep awk sed cut sort uniq head tail wc curl jq mkdir cd ls rm cp mv chmod xargs " +
        "aws sam cdk terraform docker kubectl eksctl helm ssh scp python pip node npm npx git " +
        "export watch base64 openssl date").split(" ")
);
/* CloudFormation / SAM templates and IAM policy documents. */
const YAML_KW = new Set("true false null yes no on off".split(" "));
const YAML_BUILTIN = new Set(
    ("AWSTemplateFormatVersion Transform Description Metadata Parameters Mappings Conditions " +
        "Resources Outputs Globals Type Properties DependsOn DeletionPolicy UpdateReplacePolicy " +
        "Ref Sub GetAtt ImportValue Join Select Split FindInMap If Equals Not And Or Fn Export " +
        "Value Default AllowedValues MinValue MaxValue Runtime Handler CodeUri MemorySize Timeout " +
        "Environment Variables Policies Events Api Path Method").split(" ")
);
const JSON_KW = new Set("true false null".split(" "));
const JSON_BUILTIN = new Set(
    ("Version Statement Sid Effect Action NotAction Principal NotPrincipal Resource NotResource " +
        "Condition Allow Deny Service AWS Federated StringEquals StringLike StringNotEquals Bool " +
        "ArnLike IpAddress DateLessThan Null ForAnyValue ForAllValues").split(" ")
);
/* CloudWatch Logs Insights queries. */
const LOGS_KW = new Set("fields filter stats sort limit parse display dedup by as asc desc and or not in like".split(" "));
const LOGS_BUILTIN = new Set(
    ("count count_distinct sum avg min max pct stddev bin ispresent isempty strlen concat " +
        "datefloor dateceil fromMillis toMillis abs ceil floor greatest least").split(" ")
);
const LANG_SPEC = {
    python: [PY_KW, PY_BUILTIN],
    javascript: [JS_KW, JS_BUILTIN],
    bash: [SH_KW, SH_BUILTIN],
    yaml: [YAML_KW, YAML_BUILTIN],
    json: [JSON_KW, JSON_BUILTIN],
    logs: [LOGS_KW, LOGS_BUILTIN],
};

const buildTokenizer = (lang) => {
    const hashComment = lang === "python" || lang === "bash" || lang === "yaml" || lang === "logs";
    /* JSON has no comment syntax - "(?!)" is a group that can never match. */
    const comment = lang === "json" ? "(?!)" : hashComment ? "#[^\\n]*" : "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/";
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
    const [kw, builtin] = LANG_SPEC[lang] || LANG_SPEC.javascript;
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
            else if (previous === "class") cls = "tok-typ";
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

const LANG_LABEL = {
    python: "Python (boto3)",
    javascript: "JavaScript (SDK v3)",
    bash: "AWS CLI",
    yaml: "CloudFormation",
    json: "JSON",
    logs: "Logs Insights",
    text: "Output",
};
const LANG_KEY = "tt-aws-lang";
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
        s += capHTML(x0 - 18, y + 20, lane.label, "end");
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
   AWS widgets
   ========================================================================== */

/* ---- 1. Regions and Availability Zones ---- */

VIZ["regions-az"] = {
    title: "Regions, Availability Zones, and what survives a failure",
    legend: [["lg-act", "serving"], ["lg-done", "healthy"], ["lg-out", "failed"], ["lg-idle", "not yet"]],
    build() {
        const W = 660;
        const H = 280;
        const AZ = [
            { x: 60, label: "us-east-1a" },
            { x: 250, label: "us-east-1b" },
            { x: 440, label: "us-east-1c" },
        ];
        const draw = (az = [], inst = [], extra = "") => {
            let s = bandHTML(30, 26, 600, 226, "Region  us-east-1  \u2014 one geographic area, its own API endpoint");
            AZ.forEach((a, i) => {
                if (!az[i]) return;
                s += boxHTML(a.x, 70, 160, 44, a.label, az[i], "independent power, cooling, network");
                if (inst[i]) s += boxHTML(a.x + 20, 158, 120, 40, inst[i].label, inst[i].state);
            });
            return svgHTML(W, H, s + extra);
        };
        const f = [];
        f.push({
            stage: draw(),
            note: "Start with the outermost box. A <b>Region</b> is a geographic area \u2014 <code>us-east-1</code>, <code>eu-west-1</code>, <code>ap-south-1</code>. It has its own API endpoints, its own prices, and its own copy of your data. Nothing crosses a Region boundary unless you explicitly make it.",
        });
        f.push({
            stage: draw(["n-idle", "n-idle", "n-idle"]),
            note: "Inside a Region sit <b>Availability Zones</b>. Each AZ is one or more physically separate datacentres, far enough apart that a flood or a power failure hits only one, close enough that the link between them is single-digit milliseconds.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-done"]),
            note: "That distance is the whole trick. Far enough to fail independently, near enough to replicate <em>synchronously</em>. This is why a Multi-AZ database can promise zero data loss on failover, and a cross-Region replica cannot.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-done"], [{ label: "web-1", state: "n-act" }]),
            note: "Here is the mistake almost everyone makes first: one server, one AZ. It works, it is cheap, and it passes every test you write.",
        });
        f.push({
            stage: draw(["n-out", "n-done", "n-done"], [{ label: "web-1", state: "n-out" }]),
            note: "<b>us-east-1a goes dark.</b> Your instance goes with it. The other two AZs are perfectly healthy and completely useless to you \u2014 nothing of yours is running there.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-done"], [
                { label: "web-1", state: "n-act" },
                { label: "web-2", state: "n-act" },
                { label: "web-3", state: "n-act" },
            ]),
            note: "The fix is not a better instance, it is a <em>spread</em>. Same code, three AZs, one load balancer in front. Availability on AWS is bought with placement, not with hardware.",
        });
        f.push({
            stage: draw(["n-out", "n-done", "n-done"], [
                { label: "web-1", state: "n-out" },
                { label: "web-2", state: "n-act" },
                { label: "web-3", state: "n-act" },
            ]),
            note: "Same AZ failure, different outcome. Health checks drop <code>web-1</code> out of rotation in seconds and the other two absorb the traffic. <b>Design for 1 AZ to be gone and you have designed for the failure AWS actually has.</b>",
        });
        f.push({
            stage: panesHTML([
                { title: "Zonal \u2014 you pick the AZ", items: [{ text: "EC2 instance", cls: "is-act" }, { text: "EBS volume", cls: "is-act" }, { text: "Subnet", cls: "is-act" }, { text: "RDS instance", cls: "is-act" }] },
                { title: "Regional \u2014 AWS spreads it", items: [{ text: "S3 bucket", cls: "is-done" }, { text: "DynamoDB table", cls: "is-done" }, { text: "SQS queue", cls: "is-done" }, { text: "Lambda function", cls: "is-done" }] },
                { title: "Global \u2014 one for the account", items: [{ text: "IAM", cls: "is-cmp" }, { text: "Route 53", cls: "is-cmp" }, { text: "CloudFront", cls: "is-cmp" }, { text: "Organizations", cls: "is-cmp" }] },
            ]),
            note: "<b>Conclusion.</b> Every service is zonal, regional or global, and that single fact tells you what can fail and what you must replicate. If it is zonal you must run more than one. If it is regional AWS already runs it in three AZs for you. If it is global it lives in <code>us-east-1</code> and you should notice that dependency.",
        });
        return f;
    },
};

/* ---- 2. IAM policy evaluation ---- */

VIZ["iam-evaluation"] = {
    title: "How IAM decides: the gates a request passes through",
    legend: [["lg-act", "being checked"], ["lg-done", "passed"], ["lg-out", "denied here"], ["lg-idle", "not reached"]],
    options: [
        { value: "allow", label: "An allowed request" },
        { value: "implicit", label: "An implicit deny" },
        { value: "explicit", label: "An explicit Deny" },
        { value: "scp", label: "A request blocked by an SCP" },
    ],
    build(option = "allow") {
        const W = 880;
        const H = 400;
        const GATES = [
            ["1. Authenticate the principal", "who is calling? role, user, service"],
            ["2. Any explicit Deny anywhere?", "SCP, identity, resource, boundary"],
            ["3. Service control policies", "the Organizations ceiling"],
            ["4. Resource-based policy", "bucket policy, KMS key policy"],
            ["5. Identity-based policy", "the policies on the role or user"],
            ["6. Permissions boundary", "the maximum this identity may have"],
        ];
        const draw = (states, verdict) => {
            let s = capHTML(240, 18, "s3:GetObject on arn:aws:s3:::reports/2026/q1.csv");
            GATES.forEach((g, i) => {
                s += boxHTML(40, 30 + i * 54, 380, 40, g[0], states[i] || "n-idle");
                s += capHTML(436, 54 + i * 54, g[1], "start");
            });
            if (verdict) {
                s += boxHTML(120, 356, 220, 36, verdict.text, verdict.state);
            }
            return svgHTML(W, H, s);
        };
        const pass = (n) => Array.from({ length: n }, () => "n-done");
        const f = [];
        f.push({
            stage: draw([]),
            note: "Every AWS API call runs this gauntlet, in this order. Nothing is allowed until something says <code>Allow</code>, and one <code>Deny</code> anywhere ends it.",
        });
        f.push({
            stage: draw(["n-act"]),
            note: "<b>Who is asking.</b> AWS resolves the credentials into a principal \u2014 an IAM role session, a user, or an AWS service. The signature on the request proves it; IAM never sees your secret key.",
        });
        f.push({
            stage: draw([...pass(1), "n-act"]),
            note: "<b>The deny sweep.</b> Before evaluating a single <code>Allow</code>, IAM scans <em>every</em> attached policy for a matching explicit <code>Deny</code>. Deny always wins, no matter where it came from or how specific the Allow is.",
        });

        if (option === "explicit") {
            const DENY = [
                '{ "Effect": "Deny",',
                '  "Action": "s3:*",',
                '  "Resource": "arn:aws:s3:::reports/*",',
                '  "Condition": {',
                '    "StringNotEquals": { "aws:SourceVpce": "vpce-0abc123" }',
                "  } }",
            ];
            f.push({
                stage: panesHTML([
                    { title: "The request", items: [{ text: "action: s3:GetObject", cls: "is-act" }, { text: "object: reports/2026/q1.csv", cls: "is-act" }, { text: "sent from a laptop, over the internet", cls: "is-cmp" }] },
                    { title: "Statements the sweep finds", items: [{ text: "role policy: Allow s3:*", cls: "is-done" }, { text: "bucket policy: Deny s3:* unless VPC endpoint", cls: "is-out" }] },
                ]),
                note: "Two statements mention this action. The role\u2019s own policy says <code>Allow s3:*</code>. The bucket policy says <code>Deny</code> unless the call comes through one VPC endpoint. The sweep looks only at the <code>Deny</code> for now.",
            });
            f.push({
                stage: codeHTML(DENY, { 0: "is-cmp", 4: "is-act" }),
                note: "Does the Deny apply to <em>this</em> request? Its condition asks: is <code>aws:SourceVpce</code> different from <code>vpce-0abc123</code>? The laptop used no VPC endpoint at all, so the answer is yes. The condition is true and the Deny matches.",
            });
            f.push({
                stage: draw([...pass(1), "n-out"], { text: "DENIED", state: "n-out" }),
                note: "The sweep finds a matching <code>Deny</code> and stops at gate 2. <b>The identity policy granting <code>s3:*</code> is never even read.</b> Gates 3 to 6 are not reached.",
            });
            f.push({
                stage: panesHTML([
                    { title: "What people try next", items: [{ text: "attach AdministratorAccess to the role", cls: "is-act" }, { text: "call GetObject again", cls: "is-act" }, { text: "AccessDenied, exactly as before", cls: "is-out" }] },
                    { title: "Why it cannot work", items: [{ text: "an Allow is read at gates 4 and 5", cls: "is-ghost" }, { text: "this request dies at gate 2", cls: "is-out" }, { text: "no Allow outranks a Deny", cls: "is-out" }] },
                ]),
                note: "The usual next move is to add more permissions. It changes nothing: a bigger <code>Allow</code> is still an Allow, and the request never gets as far as the gates where Allows are read.",
            });
            f.push({
                stage: draw(pass(6), { text: "ALLOWED via vpce-0abc123", state: "n-done" }),
                note: "The real fix is to satisfy the condition. Send the same call from a server inside the VPC, through endpoint <code>vpce-0abc123</code>. Now the Deny does not match, gate 2 passes, and the old <code>Allow s3:*</code> at gate 5 is finally read.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Implicit deny: nobody said Allow", items: [{ text: "fix: add the missing Allow", cls: "is-done" }] },
                    { title: "Explicit Deny: somebody said no", items: [{ text: "adding Allows never helps", cls: "is-out" }, { text: "find the policy that holds the Deny", cls: "is-act" }, { text: "meet its condition, or change that policy", cls: "is-done" }] },
                    { title: "Where a Deny can hide", items: [{ text: "SCP or RCP", cls: "is-cmp" }, { text: "bucket or KMS key policy", cls: "is-cmp" }, { text: "permissions boundary", cls: "is-cmp" }] },
                ]),
                note: "<b>Conclusion.</b> When an <code>AccessDenied</code> survives adding <code>AdministratorAccess</code>, the block is outside the role\u2019s own policy: an explicit Deny in an SCP, RCP or resource policy, a permissions boundary, or a KMS key policy. Adding permissions to the role cannot help.",
            });
            return f;
        }

        f.push({
            stage: draw([...pass(2), "n-act"]),
            note: "<b>Service control policies.</b> If the account is in an AWS Organization, SCPs set a ceiling. An SCP never <em>grants</em> anything \u2014 it only decides what the account is permitted to grant.",
        });

        if (option === "scp") {
            f.push({
                stage: panesHTML([
                    { title: "The request", items: [{ text: "action: s3:GetObject", cls: "is-done" }, { text: "sent to Region us-east-1", cls: "is-cmp" }] },
                    { title: "What the SCP on this OU permits", items: [{ text: "eu-west-1", cls: "is-done" }, { text: "eu-central-1", cls: "is-done" }, { text: "eu-north-1", cls: "is-done" }, { text: "every other Region: nothing", cls: "is-out" }] },
                ]),
                note: "Gate 3 compares the request with the ceiling. The SCP on this OU permits calls only in <code>eu-*</code> Regions. This call went to <code>us-east-1</code>, which is not on the list.",
            });
            f.push({
                stage: draw([...pass(2), "n-out"], { text: "DENIED", state: "n-out" }),
                note: "The SCP on this OU allows only <code>eu-*</code> Regions, and the call went to <code>us-east-1</code>. The request stops at gate 3. The role\u2019s own policy at gate 5 is never read.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Tried inside the account", items: [{ text: "AdministratorAccess on the role", cls: "is-act" }, { text: "even the account\u2019s root user", cls: "is-act" }, { text: "still DENIED in us-east-1", cls: "is-out" }] },
                    { title: "Who can change the ceiling", items: [{ text: "nobody in this account", cls: "is-out" }, { text: "only the organization\u2019s management account", cls: "is-done" }] },
                ]),
                note: "Account-level admin cannot override it \u2014 that is exactly the point of an SCP. It binds every role and user in the account, the root user included. Only the organization\u2019s management account can edit it.",
            });
            f.push({
                stage: draw([...pass(3), "n-act"]),
                note: "Send the same call to <code>eu-west-1</code> and gate 3 passes. Notice what did <em>not</em> happen: the SCP granted nothing. The request simply moves on, and still needs a real <code>Allow</code> at gate 4 or 5.",
            });
            f.push({
                stage: panesHTML([
                    { title: "What an SCP can do", items: [{ text: "shrink the maximum", cls: "is-cmp" }, { text: "fence off Regions", cls: "is-cmp" }, { text: "block root actions", cls: "is-cmp" }] },
                    { title: "What it cannot do", items: [{ text: "grant a permission", cls: "is-out" }, { text: "affect the management account", cls: "is-out" }, { text: "apply to service-linked roles", cls: "is-out" }] },
                ]),
                note: "<b>Conclusion.</b> SCPs are a filter, not a faucet. The effective permission is always the <em>intersection</em> of the SCP, the identity policy and the boundary.",
            });
            return f;
        }

        f.push({
            stage: draw([...pass(3), "n-act"]),
            note: "<b>Resource policy.</b> Some resources carry their own policy \u2014 S3 buckets, KMS keys, SQS queues, Lambda functions. Access from <em>another account</em> needs an Allow here <em>and</em> in the caller\u2019s own account. Inside one account, an Allow here is usually enough by itself.",
        });
        f.push({
            stage: draw([...pass(4), "n-act"]),
            note: "<b>Identity policy.</b> Now the familiar part: the JSON attached to the role. It needs an <code>Allow</code> whose <code>Action</code> and <code>Resource</code> both match, and whose <code>Condition</code> block is satisfied.",
        });

        if (option === "implicit") {
            f.push({
                stage: draw([...pass(4), "n-out"], { text: "DENIED (implicit)", state: "n-out" }),
                note: "No policy said <code>Deny</code>. No policy said <code>Allow</code> either. <b>The default is deny</b> \u2014 which means most of your access errors are simply a missing statement, not a hostile one.",
            });
            f.push({
                stage: codeHTML([
                    '"Resource": "arn:aws:s3:::reports"        # the bucket',
                    '"Resource": "arn:aws:s3:::reports/*"      # the objects',
                ], { 0: "is-out", 1: "is-done" }),
                note: "<b>Conclusion.</b> Look for the missing statement first. <b>The classic near-miss:</b> Bucket-level actions (<code>ListBucket</code>) need the bucket ARN; object-level actions (<code>GetObject</code>) need the <code>/*</code> ARN. Grant one and forget the other and you get an implicit deny that looks like a bug.",
            });
            return f;
        }

        f.push({
            stage: draw([...pass(5), "n-act"]),
            note: "<b>Permissions boundary.</b> An optional second policy that caps what an identity can do, however generous its own policies are. Platform teams use it so developers can create roles without being able to create <em>privileged</em> roles.",
        });
        f.push({
            stage: draw(pass(6), { text: "ALLOWED", state: "n-done" }),
            note: "<b>Conclusion.</b> Six gates, all passed, and only now does S3 return the bytes. <b>The whole model in one line: deny by default, one explicit Deny beats every Allow, and the answer is the intersection of every policy in the path.</b>",
        });
        return f;
    },
};

/* ---- 3. Roles and temporary credentials ---- */

VIZ["assume-role"] = {
    title: "AssumeRole \u2014 where temporary credentials come from",
    legend: [["lg-act", "this hop"], ["lg-done", "completed"], ["lg-idle", "waiting"]],
    build() {
        const LANES = [
            { x: 110, label: "Your app", sub: "on EC2 / Lambda / laptop" },
            { x: 330, label: "STS", sub: "sts.amazonaws.com" },
            { x: 550, label: "S3", sub: "the resource" },
        ];
        const MSG = [
            { from: 0, to: 1, y: 110, text: "AssumeRole(role ARN)" },
            { from: 1, to: 1, y: 150, text: "" },
            { from: 1, to: 0, y: 190, text: "AccessKeyId + Secret + SessionToken" },
            { from: 0, to: 2, y: 240, text: "GetObject, SigV4-signed" },
            { from: 2, to: 0, y: 285, text: "200 OK + bytes" },
        ];
        const draw = (upto, laneStates = {}, marks = []) => {
            const lanes = LANES.map((l, i) => ({ ...l, state: laneStates[i] || "n-idle" }));
            const msgs = MSG.filter((m) => m.from !== m.to).map((m, i) => ({
                ...m,
                state: i < upto ? "e-done" : i === upto ? "e-act" : "e-idle",
            }));
            return seqHTML(660, 320, lanes, msgs, marks);
        };
        const f = [];
        f.push({
            stage: draw(-1),
            note: "The question this answers: how does code get credentials <em>without</em> anyone pasting an access key into a config file?",
        });
        f.push({
            stage: draw(0, { 0: "n-act" }),
            note: "Your code calls <code>sts:AssumeRole</code> naming the role it wants. It proves who it is with whatever identity it already has \u2014 an instance profile, a Lambda execution role, an SSO session, or an OIDC token from GitHub Actions.",
        });
        f.push({
            stage: draw(0, { 0: "n-done", 1: "n-act" }, [{ x: 330, y: 165, text: "checks the role's trust policy" }]),
            note: "<b>The gate people forget.</b> STS reads the role's <em>trust policy</em> \u2014 a resource policy listing who may assume it. Permissions on your side are not enough; the role has to say yes too. This is the source of most \"is not authorized to perform: sts:AssumeRole\" errors.",
        });
        f.push({
            stage: draw(1, { 0: "n-act", 1: "n-done" }, [{ x: 330, y: 210, text: "expires in 1h (15m\u201312h)" }]),
            note: "Back come <b>three</b> values, not two: key, secret, and a session token. All three must be sent, and they stop working when the session expires \u2014 so a leaked set is worth an hour, not forever.",
        });
        f.push({
            stage: draw(2, { 0: "n-act", 1: "n-done", 2: "n-act" }),
            note: "The SDK signs the request with those credentials using <b>SigV4</b>. The secret is never transmitted \u2014 it is the HMAC key over a canonical form of the request, which is also why a wrong clock breaks everything.",
        });
        f.push({
            stage: draw(3, { 0: "n-done", 1: "n-done", 2: "n-done" }),
            note: "S3 validates the signature, runs the six gates from the previous animation, and answers. <b>Nothing long-lived was stored anywhere.</b>",
        });
        f.push({
            stage: panesHTML([
                { title: "Never do this", items: [{ text: "IAM user + access key", cls: "is-out" }, { text: "key in .env or CI secret", cls: "is-out" }, { text: "key committed to git", cls: "is-out" }] },
                { title: "Do this instead", items: [{ text: "EC2 \u2192 instance profile", cls: "is-done" }, { text: "Lambda \u2192 execution role", cls: "is-done" }, { text: "EKS \u2192 IRSA / Pod Identity", cls: "is-done" }, { text: "CI \u2192 OIDC federation", cls: "is-done" }, { text: "humans \u2192 IAM Identity Center", cls: "is-done" }] },
            ]),
            note: "<b>Conclusion.</b> Temporary credentials replace stored keys. Every runtime on AWS has a way to receive a role automatically. If you are handling a static access key, there is nearly always a role-based option you have not found yet.",
        });
        return f;
    },
};

/* ---- 4. VPC anatomy and the path of a packet ---- */

VIZ["vpc-anatomy"] = {
    title: "Building a VPC, one piece at a time",
    legend: [["lg-act", "just added"], ["lg-done", "in place"], ["lg-out", "blocked"], ["lg-idle", "not yet"]],
    build() {
        const W = 680;
        const H = 340;
        const draw = (o) => {
            let s = bandHTML(150, 40, 470, 250, "VPC  10.0.0.0/16");
            if (o.subnets) {
                s += boxHTML(180, 84, 180, 44, "public 10.0.1.0/24", o.pub || "n-done", "AZ a");
                s += boxHTML(180, 190, 180, 44, "private 10.0.11.0/24", o.priv || "n-done", "AZ a");
                s += boxHTML(410, 84, 180, 44, "public 10.0.2.0/24", o.pub || "n-done", "AZ b");
                s += boxHTML(410, 190, 180, 44, "private 10.0.12.0/24", o.priv || "n-done", "AZ b");
            }
            if (o.igw) s += boxHTML(310, 8, 150, 26, "Internet Gateway", o.igw);
            if (o.nat) s += boxHTML(196, 152, 148, 26, "NAT Gateway", o.nat);
            if (o.internet) s += boxHTML(20, 8, 110, 26, "the internet", o.internet);
            (o.arrows || []).forEach((a) => {
                s += arrowHTML(a[0], a[1], a[2], a[3], a[4] || "e-act", a[5] || "");
            });
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({
            stage: draw({}),
            note: "A <b>VPC</b> is a private slice of the AWS network with an address range you choose. <code>10.0.0.0/16</code> is the conventional starting point. Pick it once and mean it \u2014 you cannot shrink a VPC CIDR later, and overlapping ranges make future peering painful.",
        });
        f.push({
            stage: draw({ subnets: true, pub: "n-act", priv: "n-act" }),
            note: "Carve it into <b>subnets</b>. A subnet lives in exactly one AZ \u2014 that is how a VPC, which is regional, gets pinned to physical datacentres. Two per AZ is the standard shape: one public, one private.",
        });
        f.push({
            stage: draw({ subnets: true, igw: "n-act", internet: "n-idle" }),
            note: "Attach an <b>Internet Gateway</b> to the VPC. It is not a device you size or pay for by the hour; it is a horizontally scaled, highly available piece of the VPC itself.",
        });
        f.push({
            stage: draw({
                subnets: true, igw: "n-done", internet: "n-done", pub: "n-act",
                arrows: [[270, 84, 330, 34, "e-act", "0.0.0.0/0 \u2192 igw"], [310, 21, 130, 21, "e-act"]],
            }),
            note: "<b>Here is the only thing that makes a subnet \u201cpublic\u201d:</b> its route table has a default route to the IGW. There is no checkbox called public. Change the route and a public subnet becomes private, instantly and silently.",
        });
        f.push({
            stage: draw({
                subnets: true, igw: "n-done", internet: "n-done", priv: "n-out",
                arrows: [[270, 190, 270, 152, "e-idle"], [270, 150, 330, 40, "e-idle", "no route"]],
            }),
            note: "The private subnets have no such route, so nothing in them can reach the internet \u2014 and, just as importantly, nothing on the internet can start a conversation with them. This is where databases and application servers belong.",
        });
        f.push({
            stage: draw({
                subnets: true, igw: "n-done", internet: "n-done", nat: "n-act", priv: "n-done",
                arrows: [[270, 190, 270, 180, "e-act"], [270, 150, 270, 138, "e-act", "0.0.0.0/0 \u2192 nat"]],
            }),
            note: "But a private instance still needs to fetch OS patches. A <b>NAT Gateway</b> sits in a <em>public</em> subnet and translates outbound traffic to its own public address. Outbound works; inbound still does not.",
        });
        f.push({
            stage: draw({
                subnets: true, igw: "n-done", internet: "n-done", nat: "n-done", priv: "n-done", pub: "n-done",
                arrows: [[270, 190, 270, 180, "e-done"], [270, 150, 330, 34, "e-done"], [310, 21, 130, 21, "e-done", "yum update"]],
            }),
            note: "The finished path: instance \u2192 route table \u2192 NAT \u2192 IGW \u2192 internet, and the replies come back the same way because NAT keeps a translation table.",
        });
        f.push({
            stage: dataGridHTML([
                ["Destination", "Target", "Which table"],
                ["10.0.0.0/16", "local", "both \u2014 always there, cannot be removed"],
                ["0.0.0.0/0", "igw-\u2026", "public subnets only"],
                ["0.0.0.0/0", "nat-\u2026", "private subnets only"],
                ["s3 prefix list", "vpce-\u2026", "private subnets, gateway endpoint"],
            ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "2,1": "is-act", "3,1": "is-act" }),
            note: "<b>The whole VPC in one table.</b> The <code>local</code> route is why anything in the VPC can talk to anything else in the VPC by default. Everything else about connectivity is one line in a route table \u2014 which is also the first place to look when traffic will not flow.",
        });
        f.push({
            stage: panesHTML([
                { title: "NAT Gateway costs", items: [{ text: "~$0.045 / hour, per AZ", cls: "is-out" }, { text: "~$0.045 / GB processed", cls: "is-out" }, { text: "billed even when idle", cls: "is-out" }] },
                { title: "Gateway endpoint (S3, DynamoDB)", items: [{ text: "free", cls: "is-done" }, { text: "traffic never leaves AWS", cls: "is-done" }, { text: "just a route-table entry", cls: "is-done" }] },
            ]),
            note: "<b>Conclusion.</b> A route decides what is public, and a NAT gives private subnets a way out. <b>The bill nobody predicts:</b> a NAT Gateway in three AZs pushing terabytes to S3 is a four-figure monthly line item, and a free gateway endpoint removes it entirely. Check this before anything else on a surprising VPC bill.",
        });
        return f;
    },
};

/* ---- 5. Security groups vs network ACLs ---- */

VIZ["sg-vs-nacl"] = {
    title: "Security groups and NACLs on the same packet",
    legend: [["lg-act", "packet here"], ["lg-done", "allowed"], ["lg-out", "dropped"], ["lg-idle", "idle"]],
    options: [
        { value: "sg", label: "A stateful security group" },
        { value: "nacl", label: "A stateless network ACL" },
    ],
    build(option = "sg") {
        const W = 660;
        const H = 260;
        const draw = (o) => {
            let s = boxHTML(20, 100, 110, 44, "client", o.client || "n-idle");
            s += boxHTML(210, 100, 150, 44, o.gate, o.gateState || "n-idle", o.gateSub || "");
            s += boxHTML(470, 100, 150, 44, "instance :443", o.inst || "n-idle");
            /* arrow labels sit above the boxes: the gaps between boxes are too narrow for them */
            (o.arrows || []).forEach((a) => {
                s += arrowHTML(a[0], a[1], a[2], a[3], a[4]);
                if (a[5]) s += capHTML((a[0] + a[2]) / 2, 86, a[5]);
            });
            if (o.cap) s += capHTML(330, 226, o.cap);
            return svgHTML(W, H, s);
        };
        const f = [];
        if (option === "sg") {
            const gate = "security group";
            f.push({ stage: draw({ gate, gateSub: "attached to the ENI" }), note: "A <b>security group</b> wraps the network interface of the instance itself, not the subnet. Two instances in the same subnet can have completely different rules." });
            f.push({
                stage: draw({ gate, client: "n-act", gateState: "n-act", arrows: [[130, 122, 205, 122, "e-act", "SYN \u2192 :443"]] }),
                note: "Inbound packet arrives. The security group checks its <b>allow</b> list \u2014 there are no deny rules in a security group at all. If nothing matches, the packet is silently dropped (which is why a hung connection so often means a missing rule).",
            });
            f.push({
                stage: draw({ gate, gateState: "n-done", inst: "n-act", arrows: [[130, 122, 205, 122, "e-done"], [365, 122, 465, 122, "e-act", "rule: 443 from 0.0.0.0/0"]], cap: "connection recorded in the state table" }),
                note: "A rule allows <code>tcp/443</code> from anywhere, so the packet passes \u2014 <b>and the connection is remembered</b>. That memory is what \u201cstateful\u201d means.",
            });
            f.push({
                stage: dataGridHTML([
                    ["Remembered connection", "From", "To", "Replies"],
                    ["1", "203.0.113.9 : 51514", "instance : 443", "allowed, no rule check"],
                ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "1,1": "is-act", "1,2": "is-act", "1,3": "is-done" }),
                note: "This is the memory. The security group notes both ends of the connection: the client\u2019s address and its random port <code>51514</code>, and the instance\u2019s port <code>443</code>. Any packet that belongs to this connection is now let through.",
            });
            f.push({
                stage: draw({ gate, gateState: "n-done", inst: "n-done", client: "n-done", arrows: [[465, 134, 365, 134, "e-done"], [205, 134, 130, 134, "e-done", "response \u2190 automatically allowed"]] }),
                note: "The reply goes back out with <b>no outbound rule needed</b>. This is the single most useful thing to know about security groups: you almost never write outbound rules, because responses to allowed inbound traffic are free.",
            });
            f.push({
                stage: draw({ gate, client: "n-act", gateState: "n-out", arrows: [[130, 122, 205, 122, "e-act", "SYN \u2192 :22"]], cap: "no allow rule for port 22: dropped, and no reply is sent" }),
                note: "The same client now tries SSH on port <code>22</code>. No rule allows it, so the packet is dropped without an answer. The client does not get \u201crefused\u201d. It waits, and then times out.",
            });
            f.push({
                stage: draw({ gate, client: "n-done", gateState: "n-done", inst: "n-act", arrows: [[465, 110, 365, 110, "e-act", "instance calls out \u2192 :443"], [205, 110, 130, 110, "e-act"], [130, 138, 205, 138, "e-done"], [365, 138, 465, 138, "e-done"]], cap: "the reply comes back in with no inbound rule for it" }),
                note: "Memory works in the other direction too. The instance calls an outside API. The default outbound rule allows everything, the connection is remembered, and the answer comes back in although no <em>inbound</em> rule mentions it.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Security group rule", items: [{ text: "allow 443 from 0.0.0.0/0", cls: "is-done" }, { text: "allow 5432 from sg-app", cls: "is-done" }, { text: "no deny rules exist", cls: "is-ghost" }] },
                    { title: "Why sg-app, not a CIDR", items: [{ text: "instances change IP", cls: "is-act" }, { text: "autoscaling adds hosts", cls: "is-act" }, { text: "the reference follows them", cls: "is-done" }] },
                ]),
                note: "<b>Conclusion.</b> A security group remembers, so one inbound rule per connection is enough. <b>The idiom to copy:</b> point one security group at another (<code>allow 5432 from sg-app</code>) instead of at an IP range. It keeps working through scaling, replacement and re-IPing, and it documents the architecture as it goes.",
            });
            return f;
        }
        const gate = "network ACL";
        f.push({ stage: draw({ gate, gateSub: "attached to the subnet" }), note: "A <b>network ACL</b> guards the subnet boundary. Every packet in or out of the subnet passes it, whatever the instance is." });
        f.push({
            stage: draw({ gate, client: "n-act", gateState: "n-act", arrows: [[130, 122, 205, 122, "e-act", "SYN \u2192 :443"]], cap: "rules evaluated in number order, first match wins" }),
            note: "Rules are <b>numbered and ordered</b>, and unlike security groups they can <code>DENY</code>. Rule 100 is checked before rule 200, and evaluation stops at the first match \u2014 so a broad allow at 100 makes a deny at 200 dead code.",
        });
        f.push({
            stage: draw({ gate, gateState: "n-done", inst: "n-act", arrows: [[130, 122, 205, 122, "e-done"], [365, 122, 465, 122, "e-act", "100 ALLOW tcp 443"]] }),
            note: "Inbound rule 100 allows it through. So far this looks exactly like a security group.",
        });
        f.push({
            stage: draw({ gate, gateState: "n-out", inst: "n-done", arrows: [[465, 134, 365, 134, "e-done", "reply: no outbound rule matches \u2192 DROP"]], cap: "the reply is a brand-new packet to the NACL" }),
            note: "<b>And here is the difference.</b> The NACL has no memory of the inbound packet. The response is evaluated fresh against the <em>outbound</em> rules \u2014 and there is no rule for it, so it dies. The client sees a timeout, the instance saw the request and answered it, and nobody sees an error.",
        });
        f.push({
            stage: dataGridHTML([
                ["Packet", "From", "To port", "Rule that must allow it"],
                ["request", "client : 51514", "443", "inbound 100: present"],
                ["reply", "instance : 443", "51514", "outbound: missing"],
            ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "1,3": "is-done", "2,2": "is-act", "2,3": "is-cmp" }),
            note: "Look at the ports. The request went <em>to</em> port <code>443</code>. The reply goes to the port the client chose at random for itself, here <code>51514</code>. The NACL needs a rule for each of the two packets, and only one exists.",
        });
        f.push({
            stage: dataGridHTML([
                ["#", "Type", "Port range", "Source", "Allow/Deny"],
                ["100", "inbound", "443", "0.0.0.0/0", "ALLOW"],
                ["100", "outbound", "1024-65535", "0.0.0.0/0", "ALLOW"],
                ["*", "both", "all", "0.0.0.0/0", "DENY"],
            ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "0,4": "is-head", "2,2": "is-act", "3,4": "is-out" }),
            note: "The fix is an outbound rule for the <b>ephemeral port range</b> \u2014 the arbitrary high port the client picked as its source. Every stateless firewall needs this, and forgetting it is the classic NACL outage.",
        });
        f.push({
            stage: draw({ gate, gateState: "n-done", inst: "n-done", client: "n-done", arrows: [[465, 134, 365, 134, "e-done"], [205, 134, 130, 134, "e-done", "outbound 100 ALLOW \u2192 :51514"]], cap: "both directions now have a rule" }),
            note: "With outbound rule 100 in place the reply to port <code>51514</code> matches and leaves the subnet. The connection works, at the price of two rules where a security group needed one.",
        });
        f.push({
            stage: dataGridHTML([
                ["#", "Type", "Port range", "Source", "Allow/Deny"],
                ["90", "inbound", "all", "198.51.100.0/24", "DENY"],
                ["100", "inbound", "443", "0.0.0.0/0", "ALLOW"],
                ["*", "inbound", "all", "0.0.0.0/0", "DENY"],
            ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "0,4": "is-head", "1,0": "is-act", "1,3": "is-act", "1,4": "is-cmp" }),
            note: "And here is the one thing only a NACL can do. Rule <code>90</code> is checked before rule <code>100</code>, so every packet from <code>198.51.100.0/24</code> is dropped at the subnet edge, for every instance inside. A security group has no deny rule to write.",
        });
        f.push({
            stage: panesHTML([
                { title: "Security group", items: [{ text: "on the instance ENI", cls: "is-done" }, { text: "stateful", cls: "is-done" }, { text: "allow only", cls: "is-done" }, { text: "all rules evaluated", cls: "is-done" }, { text: "your everyday tool", cls: "is-cmp" }] },
                { title: "Network ACL", items: [{ text: "on the subnet", cls: "is-act" }, { text: "stateless", cls: "is-out" }, { text: "allow and deny", cls: "is-act" }, { text: "first match by number", cls: "is-act" }, { text: "coarse, rarely needed", cls: "is-ghost" }] },
            ]),
            note: "<b>Conclusion.</b> A NACL forgets, so every connection needs rules in both directions. Do your work in security groups and leave the default \u201callow all\u201d NACL alone. Reach for a NACL only when you need a blunt subnet-wide deny \u2014 blocking an IP range, or quarantining a subnet during an incident.",
        });
        return f;
    },
};

/* ---- 6. S3 durability ---- */

VIZ["s3-durability"] = {
    title: "What happens to an object when you PUT it",
    legend: [["lg-act", "writing"], ["lg-done", "stored"], ["lg-out", "lost"], ["lg-idle", "idle"]],
    build() {
        const W = 660;
        const H = 260;
        const AZ = [110, 320, 530];
        const draw = (o) => {
            let s = boxHTML(20, 30, 130, 40, "your app", o.app || "n-idle");
            /* the band label sits at the bottom, out of the way of the arrows */
            s += `<rect x="20" y="96" width="620" height="140" rx="10" fill="none" stroke="#28303a" stroke-dasharray="5 5"/>` + capHTML(330, 224, "Region \u2014 S3 stores every object in \u2265 3 Availability Zones");
            AZ.forEach((x, i) => {
                s += boxHTML(x - 70, 140, 140, 44, o.copy && o.copy[i] ? "q1.csv" : "\u2014", (o.copy && o.copy[i]) || "n-idle", `AZ ${"abc"[i]}`);
            });
            (o.arrows || []).forEach((a) => s += arrowHTML(a[0], a[1], a[2], a[3], a[4], a[5] || ""));
            if (o.cap) s += capHTML(400, 54, o.cap);
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({ stage: draw({ app: "n-act", cap: "PUT /reports/q1.csv" }), note: "You <code>PUT</code> an object. S3 is not a filesystem \u2014 there are no directories, and the slashes in the key are just characters. <code>reports/q1.csv</code> is one flat key in one flat namespace." });
        f.push({
            stage: draw({ app: "n-act", copy: ["n-act", "n-act", "n-act"], arrows: [[150, 50, 110, 136, "e-act"], [150, 50, 320, 136, "e-act"], [150, 50, 530, 136, "e-act"]] }),
            note: "Before the API returns, S3 writes redundantly across at least three Availability Zones. <b>You are not waiting for a disk; you are waiting for a quorum in three datacentres.</b>",
        });
        f.push({
            stage: draw({ app: "n-done", copy: ["n-done", "n-done", "n-done"], cap: "200 OK \u2014 read-after-write consistent" }),
            note: "Only now does the <code>200</code> come back, and the object is immediately readable by every client \u2014 <b>strong read-after-write consistency</b>, since 2020. Advice you may still find online about \u201ceventual consistency in S3\u201d is out of date.",
        });
        f.push({
            stage: draw({ app: "n-act", copy: ["n-done", "n-act", "n-done"], arrows: [[320, 136, 150, 56, "e-act"]], cap: "GET /reports/q1.csv \u2192 200, the new bytes" }),
            note: "Prove it: read the key one millisecond later, from any client. You get the object you just wrote, never an older one. S3 can answer from any healthy copy, and you never learn or choose which.",
        });
        f.push({
            stage: draw({ app: "n-done", copy: ["n-out", "n-done", "n-done"], cap: "AZ a is gone" }),
            note: "An entire AZ fails, and one of the three copies with it. Nothing you configured, nothing you can do. The other two copies sit in datacentres with their own power and network.",
        });
        f.push({
            stage: draw({ app: "n-act", copy: ["n-out", "n-done", "n-act"], arrows: [[530, 136, 150, 56, "e-act"]], cap: "GET /reports/q1.csv \u2192 200, served from another AZ" }),
            note: "A <code>GET</code> during the outage still returns <code>200</code>. Your code did not retry, fail over or change an endpoint. A bucket is a <em>regional</em> resource, so losing one AZ is S3\u2019s problem, not yours.",
        });
        f.push({
            stage: draw({ app: "n-done", copy: ["n-act", "n-done", "n-done"], arrows: [[250, 162, 184, 162, "e-act"]], cap: "S3 rebuilds the missing copy by itself" }),
            note: "S3 notices the missing copy and rebuilds it from the surviving ones. This constant checking and repairing is the mechanism behind <b>eleven nines</b> of durability: 99.999999999%, which for 10 million objects is one expected loss every ten thousand years.",
        });
        f.push({
            stage: draw({ app: "n-act", copy: ["n-out", "n-out", "n-out"], arrows: [[150, 50, 110, 136, "e-act"], [150, 50, 320, 136, "e-act"], [150, 50, 530, 136, "e-act"]], cap: "DELETE /reports/q1.csv \u2192 204" }),
            note: "Now the failure that eleven nines does not cover: <b>you</b>. A <code>DELETE</code>, or a bad deploy that overwrites the key, is carried out just as faithfully in all three AZs. Three perfect copies of a mistake are still a mistake.",
        });
        f.push({
            stage: panesHTML([
                { title: "Durability \u2014 will it survive?", items: [{ text: "11 nines", cls: "is-done" }, { text: "hardware, AZ loss", cls: "is-done" }, { text: "AWS handles it", cls: "is-done" }] },
                { title: "Availability \u2014 can you read it now?", items: [{ text: "99.99% (Standard)", cls: "is-act" }, { text: "~52 min / year", cls: "is-act" }] },
                { title: "Neither protects you from", items: [{ text: "you deleting it", cls: "is-out" }, { text: "a bad deploy overwriting it", cls: "is-out" }, { text: "ransomware", cls: "is-out" }] },
            ]),
            note: "<b>Conclusion.</b>  Durability is about loss, availability is about reach, and <em>neither is a backup</em>. Versioning plus MFA delete plus Object Lock is what protects you from yourself.",
        });
        return f;
    },
};

/* ---- 7. S3 storage classes and lifecycle ---- */

VIZ["s3-lifecycle"] = {
    title: "One object aging through the storage classes",
    legend: [["lg-act", "current class"], ["lg-done", "already passed"], ["lg-out", "deleted"], ["lg-idle", "future"]],
    build() {
        const TICKS = [
            { at: 0, label: "day 0" },
            { at: 0.09, label: "30" },
            { at: 0.25, label: "90" },
            { at: 0.49, label: "180" },
            { at: 1, label: "365" },
        ];
        const SEG = [
            { at: 0, width: 0.09, label: "Standard  $0.023/GB", state: "n-act" },
            { at: 0.09, width: 0.16, label: "Standard-IA  $0.0125", state: "n-act" },
            { at: 0.25, width: 0.24, label: "Glacier IR  $0.004", state: "n-act" },
            { at: 0.49, width: 0.51, label: "Deep Archive  $0.00099", state: "n-act" },
        ];
        const draw = (n, expired) => {
            const marks = SEG.slice(0, n).map((s, i) => ({ ...s, state: i === n - 1 ? "n-act" : "n-done" }));
            if (expired) marks.push({ at: 1, label: "\u2717", state: "n-out" });
            return timelineHTML(660, [{ label: "q1.csv", marks }], TICKS, n ? SEG[n - 1].at + SEG[n - 1].width : 0);
        };
        const f = [];
        f.push({ stage: draw(1), note: "Day 0. The object lands in <b>S3 Standard</b>: millisecond access, no retrieval fee, ~$0.023 per GB-month. For the first month it is read constantly, so this is exactly right." });
        f.push({ stage: draw(2), note: "Day 30. Reads have almost stopped. A lifecycle rule moves it to <b>Standard-IA</b> \u2014 same latency, same durability, roughly half the storage price, but now you pay a per-GB <em>retrieval</em> fee and there is a 30-day minimum charge." });
        f.push({ stage: draw(3), note: "Day 90. Nobody has opened it in two months. <b>Glacier Instant Retrieval</b> keeps the millisecond access but drops storage to a fifth of Standard, with a higher retrieval fee and a 90-day minimum." });
        f.push({ stage: draw(4), note: "Day 180. Now it is compliance ballast. <b>Deep Archive</b> costs about a dollar per terabyte per month \u2014 but retrieval takes <em>hours</em>, and the minimum commitment is 180 days." });
        f.push({ stage: draw(4, true), note: "Day 365. An expiration rule deletes it. <b>The whole sequence is a few lines of JSON on the bucket and runs forever without you.</b>" });
        f.push({
            stage: dataGridHTML([
                ["Class", "$/GB-mo", "Retrieval", "Min days", "Use it for"],
                ["Standard", "0.023", "free, ms", "\u2014", "active data"],
                ["Intelligent-Tiering", "0.023 \u2192 0.0025", "free, ms", "\u2014", "unpredictable access"],
                ["Standard-IA", "0.0125", "$0.01/GB, ms", "30", "monthly reads"],
                ["Glacier IR", "0.004", "$0.03/GB, ms", "90", "quarterly reads"],
                ["Glacier Flexible", "0.0036", "minutes\u2013hours", "90", "backups"],
                ["Deep Archive", "0.00099", "12 hours", "180", "compliance"],
            ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "0,4": "is-head", "2,0": "is-done", "2,1": "is-done" }),
            note: "<b>The one to reach for when you do not know the access pattern is Intelligent-Tiering.</b> It moves objects between tiers automatically for a small per-object monitoring fee and never charges a retrieval penalty \u2014 which removes the risk that makes IA a bad default.",
        });
        f.push({
            stage: panesHTML([
                { title: "Where lifecycle bites", items: [{ text: "IA minimum is 30 days", cls: "is-out" }, { text: "objects < 128 KB cost more in IA", cls: "is-out" }, { text: "transitions are billed per object", cls: "is-out" }] },
                { title: "Do not forget", items: [{ text: "expire old versions too", cls: "is-act" }, { text: "abort incomplete uploads", cls: "is-act" }, { text: "rules apply to prefixes and tags", cls: "is-done" }] },
            ]),
            note: "<b>Conclusion.</b> Storage gets cheaper with age, reading gets dearer, and rules do the moving. <b>Add this one on day one:</b> <code>AbortIncompleteMultipartUpload</code> after 7 days. Failed multipart uploads leave parts that you pay for and cannot see in the console object list. Plenty of mysterious S3 bills are exactly this.",
        });
        return f;
    },
};

/* ---- 8. Auto Scaling ---- */

VIZ["autoscaling"] = {
    title: "Target tracking \u2014 an Auto Scaling group reacting to load",
    legend: [["lg-cmp", "over target"], ["lg-act", "at target"], ["lg-done", "healthy"], ["lg-out", "terminating"]],
    build() {
        const draw = (cpu, states, caption) => {
            const marks = {};
            cpu.forEach((v, i) => {
                marks[i] = states[i] || (v > 65 ? "is-cmp" : "is-act");
            });
            return (
                barsHTML(cpu, marks) +
                `<div class="viz-caption">${caption} &nbsp;&middot;&nbsp; target CPU 50% &nbsp;&middot;&nbsp; min 2, max 8</div>`
            );
        };
        const f = [];
        f.push({ stage: draw([28, 31], {}, "2 instances, quiet morning"), note: "The group holds two instances. A <b>target tracking</b> policy is watching average CPU and trying to keep it at 50% \u2014 you state the outcome you want, not the steps to get there." });
        f.push({ stage: draw([74, 79], {}, "traffic doubles \u2014 average 76%"), note: "Traffic arrives. Average CPU is 76%, well over target. CloudWatch needs a couple of consecutive one-minute datapoints before it acts, which is why nothing happens in the first sixty seconds." });
        f.push({ stage: draw([74, 79, 0], { 2: "is-out" }, "alarm fires \u2192 launching 1"), note: "The alarm fires and the group launches an instance from its <b>launch template</b>. Note what it is not doing: it is not making the existing instances bigger. Horizontal, not vertical." });
        f.push({ stage: draw([70, 72, 12], { 2: "is-act" }, "new instance booting \u2014 not yet in service"), note: "The instance boots, but the load balancer will not send it traffic until it passes health checks. <b>This gap is why scaling is slow:</b> AMI boot + user data + application start can easily be three minutes." });
        f.push({ stage: draw([54, 56, 52], {}, "3 instances \u2014 average 54%"), note: "In service, and the average drops toward target. Target tracking now sits in a <em>cooldown</em> so it does not stack another scale-out on top of a change it has not yet measured." });
        f.push({ stage: draw([49, 51, 48, 50], {}, "another step \u2014 4 instances, 49%"), note: "One more step and CPU settles at target. The group will keep adding up to <code>max</code> and no further \u2014 which is your blast-radius limit and your budget limit at the same time." });
        f.push({ stage: draw([22, 24, 21, 20], { 3: "is-out" }, "evening \u2014 scaling in"), note: "Evening. CPU falls, and after a longer window the group scales <em>in</em>. Scale-out is aggressive and scale-in is cautious, deliberately \u2014 the cost of being briefly over-provisioned is small, and the cost of flapping is an outage." });
        f.push({
            stage: panesHTML([
                { title: "Makes scaling work", items: [{ text: "stateless instances", cls: "is-done" }, { text: "fast-booting AMI", cls: "is-done" }, { text: "health check = real readiness", cls: "is-done" }, { text: "spread across 3 AZs", cls: "is-done" }] },
                { title: "Breaks scaling", items: [{ text: "sessions on local disk", cls: "is-out" }, { text: "10-minute bootstrap", cls: "is-out" }, { text: "health check hits /", cls: "is-out" }, { text: "database is the bottleneck", cls: "is-out" }] },
            ]),
            note: "<b>Conclusion.</b> Auto Scaling only helps if a new instance is interchangeable and arrives quickly. If your instances hold state or take ten minutes to bake, the group will still add capacity \u2014 just always five minutes after you needed it.",
        });
        return f;
    },
};

/* ---- 9. Load balancer routing ---- */

VIZ["alb-routing"] = {
    title: "A request through an Application Load Balancer",
    legend: [["lg-act", "in the path"], ["lg-done", "healthy"], ["lg-out", "failing health checks"], ["lg-idle", "idle"]],
    build() {
        const W = 680;
        const H = 300;
        const TG = [
            { y: 50, label: "tg-web", rule: "default" },
            { y: 130, label: "tg-api", rule: "/api/*" },
            { y: 210, label: "tg-static", rule: "Host: cdn.\u2026" },
        ];
        const draw = (o) => {
            let s = boxHTML(16, 130, 96, 40, "client", o.client || "n-idle");
            s += boxHTML(160, 110, 130, 80, "ALB :443", o.alb || "n-idle", "listener rules, in order");
            TG.forEach((t, i) => {
                s += boxHTML(360, t.y, 130, 40, t.label, (o.tg && o.tg[i]) || "n-idle", t.rule);
                [0, 1].forEach((k) => {
                    const st = (o.tgt && o.tgt[`${i}${k}`]) || "n-idle";
                    s += boxHTML(536, t.y - 6 + k * 26, 120, 22, `${t.label.slice(3)}-${k + 1}`, st);
                });
            });
            (o.arrows || []).forEach((a) => s += arrowHTML(a[0], a[1], a[2], a[3], a[4], a[5] || ""));
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({ stage: draw({}), note: "One <b>listener</b> on port 443, three <b>target groups</b>, and an ordered list of rules. An ALB understands HTTP, so it can route on path, host, header, method or source IP \u2014 a network load balancer, which only sees TCP, cannot." });
        f.push({
            stage: draw({ client: "n-act", alb: "n-act", arrows: [[112, 150, 155, 150, "e-act", "GET /api/orders"]] }),
            note: "The request arrives. TLS terminates here, at a certificate managed by <b>ACM</b> and renewed automatically \u2014 one of the quiet wins of using a managed load balancer.",
        });
        f.push({
            stage: draw({ client: "n-done", alb: "n-act", tg: ["n-idle", "n-act", "n-idle"], arrows: [[290, 150, 355, 150, "e-act", "rule 2 matches /api/*"]] }),
            note: "Rules are evaluated <b>in priority order, first match wins</b>. <code>/api/*</code> matches before the catch-all default, so the request goes to <code>tg-api</code>. Order matters more than specificity here \u2014 a broad rule at priority 1 shadows everything below it.",
        });
        f.push({
            stage: draw({ client: "n-done", alb: "n-done", tg: ["n-idle", "n-done", "n-idle"], tgt: { "10": "n-act", "11": "n-done" }, arrows: [[490, 145, 530, 132, "e-act", "round robin"]] }),
            note: "Within the target group the ALB picks a target \u2014 round-robin by default, or <em>least outstanding requests</em>, which is usually the better choice when request durations vary.",
        });
        f.push({
            stage: draw({ tg: ["n-idle", "n-done", "n-idle"], tgt: { "10": "n-out", "11": "n-done" }, arrows: [[490, 132, 530, 126, "e-idle", "2 failed checks"]] }),
            note: "<b>Health checks are the real control loop.</b> The ALB polls a path on every target every 30 seconds. By default two failures take the target out of rotation, and five successes in a row bring it back. No human involved.",
        });
        f.push({
            stage: draw({ client: "n-act", alb: "n-act", tg: ["n-idle", "n-done", "n-idle"], tgt: { "10": "n-out", "11": "n-act" }, arrows: [[112, 150, 155, 150, "e-act"], [290, 150, 355, 150, "e-act"], [490, 150, 530, 152, "e-act", "all traffic to api-2"]] }),
            note: "Traffic shifts to the healthy target with no error returned to the client. This is why the health-check path must test what the request actually needs \u2014 a check that returns <code>200</code> from a static route will happily keep a broken app in rotation.",
        });
        f.push({
            stage: dataGridHTML([
                ["", "ALB", "NLB", "CloudFront"],
                ["Layer", "7 (HTTP)", "4 (TCP/UDP)", "7, at the edge"],
                ["Routes on", "path, host, header", "port only", "path, header, cookie"],
                ["Latency", "~ms", "~\u00b5s", "cache hit = 0 origin"],
                ["Static IP", "no (DNS name)", "yes, per AZ", "no"],
                ["Reach for it when", "web and API traffic", "TCP, extreme scale", "global users, caching"],
            ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "5,1": "is-done", "5,2": "is-act", "5,3": "is-cmp" }),
            note: "<b>Conclusion.</b> An ALB routes by reading HTTP and removes broken targets by itself. <b>One question decides which balancer you need:</b> do you need to make decisions based on the contents of the HTTP request? Yes \u2192 ALB. No, and you need raw throughput or a static IP \u2192 NLB. Users are far away and content is cacheable \u2192 CloudFront in front of either.",
        });
        return f;
    },
};

/* ---- 10. Lambda execution model ---- */

VIZ["lambda-lifecycle"] = {
    title: "Cold start, warm start, and where the time actually goes",
    legend: [["lg-cmp", "you pay for this"], ["lg-act", "running"], ["lg-done", "done"], ["lg-idle", "idle"]],
    build() {
        const TICKS = [{ at: 0, label: "0 ms" }, { at: 0.4, label: "400" }, { at: 0.7, label: "700" }, { at: 1, label: "1000" }];
        const lane = (label, marks) => ({ label, marks });
        const f = [];
        f.push({
            stage: timelineHTML(660, [lane("invoke #1", [])], TICKS, 0),
            note: "An event arrives \u2014 an API Gateway request, an S3 notification, an SQS batch. There is no server waiting for it. AWS has to build one.",
        });
        f.push({
            stage: timelineHTML(660, [lane("invoke #1", [{ at: 0, width: 0.14, label: "micro-VM", state: "n-act" }])], TICKS, 0.14),
            note: "<b>Firecracker</b> boots a micro-VM \u2014 a stripped-down virtual machine that starts in tens of milliseconds. You are not billed for this part.",
        });
        f.push({
            stage: timelineHTML(660, [lane("invoke #1", [
                { at: 0, width: 0.14, label: "micro-VM", state: "n-done" },
                { at: 0.14, width: 0.16, label: "download code", state: "n-act" },
            ])], TICKS, 0.3),
            note: "Your deployment package is pulled and unpacked. <b>Size matters here</b> \u2014 a 250 MB bundle of unused dependencies costs you real milliseconds on every cold start.",
        });
        f.push({
            stage: timelineHTML(660, [lane("invoke #1", [
                { at: 0, width: 0.14, label: "micro-VM", state: "n-done" },
                { at: 0.14, width: 0.16, label: "download", state: "n-done" },
                { at: 0.3, width: 0.4, label: "init: imports, SDK clients, DB pool", state: "n-cmp" },
            ])], TICKS, 0.7),
            note: "<b>The init phase \u2014 everything outside your handler function.</b> Imports, SDK client construction, secrets fetched at module scope, a database pool. This is nearly always the biggest slice, and it is the slice you control. Since August 2025 it is also billed.",
        });
        f.push({
            stage: timelineHTML(660, [lane("invoke #1", [
                { at: 0, width: 0.14, label: "micro-VM", state: "n-done" },
                { at: 0.14, width: 0.16, label: "download", state: "n-done" },
                { at: 0.3, width: 0.4, label: "init", state: "n-done" },
                { at: 0.7, width: 0.3, label: "your handler", state: "n-act" },
            ])], TICKS, 1),
            note: "Finally the handler runs \u2014 300 ms of actual work after 700 ms of setup. <b>That whole 1000 ms is the cold start the client experienced.</b>",
        });
        f.push({
            stage: timelineHTML(660, [
                lane("invoke #1", [{ at: 0, width: 0.7, label: "cold: VM + code + init", state: "n-done" }, { at: 0.7, width: 0.3, label: "handler", state: "n-done" }]),
                lane("invoke #2", [{ at: 0, width: 0.3, label: "handler only \u2014 300 ms", state: "n-act" }]),
            ], TICKS, 0.3),
            note: "The second invocation reuses the same environment. Init does not run again, so the request costs 300 ms. <b>This is why globals are so valuable in Lambda</b> \u2014 an SDK client or DB connection created at module scope is shared by every subsequent invocation on that sandbox.",
        });
        f.push({
            stage: panesHTML([
                { title: "1 concurrent request", items: [{ text: "sandbox A", cls: "is-act" }] },
                { title: "3 concurrent", items: [{ text: "sandbox A (warm)", cls: "is-done" }, { text: "sandbox B (cold)", cls: "is-cmp" }, { text: "sandbox C (cold)", cls: "is-cmp" }] },
                { title: "Key rule", items: [{ text: "one sandbox = one request", cls: "is-act" }, { text: "concurrency = new sandboxes", cls: "is-act" }, { text: "so bursts = cold starts", cls: "is-out" }] },
            ]),
            note: "<b>The concurrency model in one line: a sandbox handles exactly one request at a time.</b> Ten simultaneous requests means ten environments, and nine of them are cold. Traffic spikes, not traffic volume, are what make cold starts visible.",
        });
        f.push({
            stage: panesHTML([
                { title: "Shrink the cold start", items: [{ text: "smaller package", cls: "is-done" }, { text: "lazy-import rare paths", cls: "is-done" }, { text: "more memory = more CPU", cls: "is-done" }, { text: "SnapStart (Java, .NET, Python)", cls: "is-done" }] },
                { title: "Remove it", items: [{ text: "provisioned concurrency", cls: "is-cmp" }, { text: "costs money while idle", cls: "is-out" }] },
                { title: "Do not bother", items: [{ text: "\u201cwarming\u201d pings", cls: "is-ghost" }, { text: "one ping warms one sandbox", cls: "is-ghost" }] },
            ]),
            note: "<b>Conclusion.</b> Reuse is fast, first use is slow, and INIT is the part you control. <b>The surprising lever is memory.</b> Lambda allocates CPU proportionally to memory, so raising 512 MB to 1024 MB can halve the duration \u2014 and cost you nothing, because you are billed for GB-seconds. Always measure before assuming the smallest setting is the cheapest.",
        });
        return f;
    },
};

/* ---- 11. DynamoDB partitions ---- */

VIZ["dynamodb-partition"] = {
    title: "Partition keys \u2014 why one bad key ruins a table",
    legend: [["lg-act", "receiving writes"], ["lg-cmp", "hot"], ["lg-out", "throttled"], ["lg-done", "balanced"]],
    build() {
        const p = (items, cls) => ({ title: `partition ${cls}`, items });
        const f = [];
        f.push({
            stage: dataGridHTML([
                ["PK (partition key)", "SK (sort key)", "attributes"],
                ["USER#42", "ORDER#2026-01-04", "total, status"],
                ["USER#42", "ORDER#2026-02-11", "total, status"],
                ["USER#77", "ORDER#2026-02-11", "total, status"],
            ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,0": "is-act", "2,0": "is-act" }),
            note: "A DynamoDB item is identified by a <b>partition key</b> and optionally a <b>sort key</b>. Everything about performance follows from those two choices, and unlike a relational schema you cannot fix a bad choice with an index later.",
        });
        f.push({
            stage: panesHTML([
                { title: "hash(PK)", items: [{ text: "USER#42 \u2192 0x3f\u2026", cls: "is-act" }, { text: "USER#77 \u2192 0xa1\u2026", cls: "is-act" }] },
                { title: "partition A", items: [{ text: "USER#42 items", cls: "is-done" }], empty: "\u2014" },
                { title: "partition B", items: [{ text: "USER#77 items", cls: "is-done" }], empty: "\u2014" },
            ]),
            note: "DynamoDB hashes the partition key and that hash picks a physical partition. <b>Items with the same PK live together, sorted by SK</b> \u2014 which is exactly why <code>Query</code> on a partition is fast and <code>Scan</code> across the table is not.",
        });
        f.push({
            stage: panesHTML([
                { title: "Query: PK = USER#42", items: [{ text: "hash(USER#42) \u2192 partition A", cls: "is-act" }] },
                { title: "partition A", items: [{ text: "ORDER#2026-01-04", cls: "is-done" }, { text: "ORDER#2026-02-11", cls: "is-done" }] },
                { title: "partition B", items: [{ text: "USER#77 items: not read", cls: "is-ghost" }] },
            ]),
            note: "Watch a read. <code>Query PK = USER#42</code> hashes the key, goes to partition A and reads two neighbouring items. Partition B is never touched. The cost depends on what you asked for, not on how big the table is.",
        });
        f.push({
            stage: panesHTML([
                p([{ text: "USER#12", cls: "is-act" }, { text: "USER#31", cls: "is-act" }], "A"),
                p([{ text: "USER#42", cls: "is-act" }, { text: "USER#58", cls: "is-act" }], "B"),
                p([{ text: "USER#77", cls: "is-act" }, { text: "USER#91", cls: "is-act" }], "C"),
            ]),
            note: "With a high-cardinality key the load spreads evenly. Each partition serves up to <b>3,000 read units and 1,000 write units per second</b>, so more partitions means more throughput.",
        });
        f.push({
            stage: panesHTML([
                p([], "A"),
                { title: "partition B", items: [{ text: "DATE#2026-02-11", cls: "is-cmp" }, { text: "\u2026 every write today", cls: "is-cmp" }, { text: "1,000 WCU ceiling", cls: "is-out" }] },
                p([], "C"),
            ]),
            note: "<b>Now the classic mistake.</b> Someone picks today's date as the partition key because the query is \u201call of today's orders\u201d. Every write in the system lands on one partition, hits the per-partition ceiling, and returns <code>ProvisionedThroughputExceededException</code> \u2014 while most of the table sits idle.",
        });
        f.push({
            stage: dataGridHTML([
                ["Partition", "Can take", "Writes arriving", "Result"],
                ["A", "1,000 / s", "0", "idle"],
                ["B", "1,000 / s", "1,200 / s", "200 / s throttled"],
                ["C", "1,000 / s", "0", "idle"],
                ["whole table", "3,000 / s", "1,200 / s", "40% used, and failing"],
            ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "2,2": "is-cmp", "2,3": "is-act", "4,3": "is-act" }),
            note: "Put numbers on it. The table can take <code>3,000</code> writes a second and gets only <code>1,200</code>. But all of them go to partition B, which can take <code>1,000</code>. So <code>200</code> writes a second fail while two thirds of the table do nothing. Buying more capacity does not help: the ceiling is per partition.",
        });
        f.push({
            stage: panesHTML([
                { title: "partition A", items: [{ text: "DATE#2026-02-11#3", cls: "is-done" }] },
                { title: "partition B", items: [{ text: "DATE#2026-02-11#7", cls: "is-done" }] },
                { title: "partition C", items: [{ text: "DATE#2026-02-11#1", cls: "is-done" }] },
            ]),
            note: "<b>Write sharding</b> fixes it: append a suffix <code>0\u2013N</code> to the key so writes fan out, and read all N shards in parallel when you need the day. You have traded a simple read for a survivable write \u2014 which is the trade DynamoDB modelling always asks you to make.",
        });
        f.push({
            stage: panesHTML([
                { title: "Model around", items: [{ text: "your access patterns", cls: "is-done" }, { text: "written down first", cls: "is-done" }, { text: "then design the keys", cls: "is-done" }] },
                { title: "Not around", items: [{ text: "entities and relations", cls: "is-out" }, { text: "\u201cwe will query it later\u201d", cls: "is-out" }, { text: "normal forms", cls: "is-out" }] },
            ]),
            note: "<b>Conclusion.</b> In SQL you model the data and derive the queries; in DynamoDB you list the queries and derive the keys. If you cannot list your access patterns, you are not ready to create the table.",
        });
        return f;
    },
};

/* ---- 12. SQS visibility timeout ---- */

VIZ["sqs-visibility"] = {
    title: "A message through an SQS queue, including the failure",
    legend: [["lg-act", "in flight"], ["lg-done", "processed"], ["lg-out", "failed"], ["lg-idle", "waiting"]],
    build() {
        const draw = (q, flight, dlq, done, cap) =>
            panesHTML([
                { title: "queue", items: q, empty: "empty" },
                { title: "in flight (invisible)", items: flight, empty: "none" },
                { title: "consumer", items: done, empty: "idle" },
                { title: "dead-letter queue", items: dlq, empty: "empty" },
            ]) + `<div class="viz-caption">${cap}</div>`;
        const m = (t, cls) => ({ text: t, cls });
        const f = [];
        f.push({ stage: draw([m("msg-1", "is-act"), m("msg-2"), m("msg-3")], [], [], [], "visibility timeout 30s &middot; maxReceiveCount 3"), note: "Three messages waiting. SQS gives you <b>at-least-once</b> delivery and no ordering guarantee on a standard queue \u2014 both of those words will matter in a moment." });
        f.push({ stage: draw([m("msg-2"), m("msg-3")], [m("msg-1", "is-act")], [], [], "received &middot; receiveCount = 1 &middot; hidden for 30s"), note: "A consumer calls <code>ReceiveMessage</code>. The message is <b>not deleted</b> \u2014 it becomes invisible for the visibility timeout. Other consumers polling right now will not see it." });
        f.push({ stage: draw([m("msg-2"), m("msg-3")], [], [], [m("msg-1", "is-done")], "DeleteMessage &middot; gone for good"), note: "The consumer finishes and calls <code>DeleteMessage</code>. <b>Deleting is the acknowledgement.</b> Nothing is removed from an SQS queue by reading it." });
        f.push({ stage: draw([m("msg-3")], [m("msg-2", "is-out")], [], [], "consumer crashed at 12s"), note: "Now the failure. The consumer picks up <code>msg-2</code> and dies mid-work \u2014 an OOM kill, a deploy, a Lambda timeout. It never deletes the message." });
        f.push({ stage: draw([m("msg-2", "is-act"), m("msg-3")], [], [], [], "30s elapsed &middot; message reappears &middot; receiveCount = 2"), note: "The visibility timeout expires and the message returns to the queue. <b>Nothing was lost \u2014 but the work may have been half done.</b> This is precisely why consumers must be idempotent: write with a conditional put, key on the message ID, make a repeat harmless." });
        f.push({ stage: draw([m("msg-3")], [m("msg-2", "is-out")], [], [], "receiveCount = 3 &middot; poison message"), note: "It fails a third time. Some messages are simply un-processable \u2014 malformed JSON, a referenced row that no longer exists. Left alone, this one would cycle forever and block your metrics." });
        f.push({ stage: draw([m("msg-3", "is-act")], [], [m("msg-2", "is-out")], [], "moved to the DLQ after maxReceiveCount"), note: "The <b>redrive policy</b> moves it to a dead-letter queue after <code>maxReceiveCount</code> attempts. The queue keeps flowing, the bad message is preserved for inspection, and an alarm on <code>ApproximateNumberOfMessagesVisible</code> on the DLQ tells a human." });
        f.push({
            stage: panesHTML([
                { title: "Standard queue", items: [{ text: "at-least-once", cls: "is-act" }, { text: "best-effort order", cls: "is-act" }, { text: "nearly unlimited throughput", cls: "is-done" }] },
                { title: "FIFO queue", items: [{ text: "exactly-once processing", cls: "is-done" }, { text: "strict order per group", cls: "is-done" }, { text: "300\u20133,000 msg/s", cls: "is-out" }] },
                { title: "Set the timeout to", items: [{ text: "\u2265 6\u00d7 handler timeout", cls: "is-cmp" }, { text: "too short \u2192 duplicates", cls: "is-out" }, { text: "too long \u2192 slow retries", cls: "is-out" }] },
            ]),
            note: "<b>Conclusion.</b> Deleting is the acknowledgement; everything else comes back. <b>The setting people get wrong:</b> a visibility timeout shorter than the processing time guarantees duplicate work. If a Lambda consumes the queue, AWS recommends the queue timeout be at least six times the function timeout.",
        });
        return f;
    },
};

/* ---- 13. EventBridge fan-out ---- */

VIZ["eventbridge-fanout"] = {
    title: "One event, many independent consumers",
    legend: [["lg-act", "matched"], ["lg-done", "delivered"], ["lg-out", "no match"], ["lg-idle", "idle"]],
    build() {
        const W = 680;
        const H = 300;
        const TARGET = [
            { y: 40, label: "Lambda: send email", rule: "detail-type = OrderPlaced" },
            { y: 118, label: "Step Functions: fulfil", rule: "detail-type = OrderPlaced" },
            { y: 196, label: "Firehose \u2192 S3 lake", rule: "source = orders.*" },
            { y: 250, label: "Lambda: refund", rule: "detail-type = OrderRefunded" },
        ];
        const draw = (o) => {
            let s = boxHTML(16, 130, 110, 40, "order service", o.src || "n-idle");
            s += boxHTML(176, 110, 120, 80, "event bus", o.bus || "n-idle", "rules match on content");
            TARGET.forEach((t, i) => {
                const h = i === 3 ? 32 : 40;
                s += boxHTML(392, t.y, 200, h, t.label, (o.tg && o.tg[i]) || "n-idle", t.rule);
            });
            (o.arrows || []).forEach((a) => s += arrowHTML(a[0], a[1], a[2], a[3], a[4], a[5] || ""));
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({ stage: draw({}), note: "The order service is about to emit an event. <b>It does not know who is listening</b> \u2014 that is the entire point, and the reason event buses beat direct calls between services." });
        f.push({
            stage: codeHTML([
                "{",
                '  "source":      "orders.api",',
                '  "detail-type": "OrderPlaced",',
                '  "detail": { "orderId": "A-91", "total": 240, "tier": "gold" }',
                "}",
            ], { 1: "is-act", 2: "is-act" }),
            note: "An EventBridge event is JSON with an envelope. <code>source</code> and <code>detail-type</code> are the fields rules usually match on; <code>detail</code> is yours. Publishing is one <code>PutEvents</code> call and the service is done \u2014 it never waits for a consumer.",
        });
        f.push({
            stage: draw({ src: "n-act", bus: "n-act", arrows: [[126, 150, 172, 150, "e-act", "PutEvents"]] }),
            note: "The event lands on the bus. The publisher's job ends here, in single-digit milliseconds, whether there are zero consumers or fifty.",
        });
        f.push({
            stage: draw({ src: "n-done", bus: "n-act", tg: ["n-act", "n-act", "n-act", "n-out"], arrows: [[296, 140, 388, 60, "e-act"], [296, 148, 388, 138, "e-act"], [296, 158, 388, 216, "e-act"], [296, 168, 388, 266, "e-idle", "no match"]] }),
            note: "<b>Every rule is evaluated against every event, independently.</b> Three patterns match and one does not. The refund consumer is not skipped, not queued, not errored \u2014 it simply never learns the event happened.",
        });
        f.push({
            stage: draw({ src: "n-done", bus: "n-done", tg: ["n-done", "n-done", "n-done", "n-idle"], arrows: [[296, 140, 388, 60, "e-done"], [296, 148, 388, 138, "e-done"], [296, 158, 388, 216, "e-done"]] }),
            note: "Three deliveries, each retried independently with its own DLQ. If fulfilment is broken, email still goes out. <b>Compare that to the order service calling three APIs in a row, where the second failure strands you halfway.</b>",
        });
        f.push({
            stage: draw({ src: "n-done", bus: "n-done", tg: ["n-done", "n-done", "n-done", "n-act"], arrows: [[296, 168, 388, 266, "e-act", "add a rule \u2014 nothing else changes"]] }),
            note: "Adding a fifth consumer is a new rule. <b>No deployment of the order service, no code change, no coordination.</b> That decoupling is what you are buying, and it is worth more than the messaging itself.",
        });
        f.push({
            stage: dataGridHTML([
                ["", "SQS", "SNS", "EventBridge"],
                ["Shape", "one queue, one worker pool", "fan-out to subscribers", "fan-out with content rules"],
                ["Filtering", "none", "message attributes", "full JSON pattern matching"],
                ["Buffering", "yes, durable", "no", "no (target buffers)"],
                ["Latency", "ms", "ms", "~0.5s typical"],
                ["Reach for it", "smooth a spike, decouple work", "cheap high-volume fan-out", "route by event content, SaaS and AWS events"],
            ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "5,1": "is-done", "5,2": "is-act", "5,3": "is-cmp" }),
            note: "<b>Conclusion.</b> The publisher sends once and never learns who listens. <b>The decision rule:</b> do you need work to survive a slow consumer? SQS. Do you need one message copied to many places as cheaply as possible? SNS. Do you need to route on the <em>content</em> of the event, or consume AWS service events? EventBridge. The three compose \u2014 EventBridge target \u2192 SQS queue \u2192 Lambda is a very common shape.",
        });
        return f;
    },
};

/* ---- 14. CloudFront caching ---- */

VIZ["cloudfront-cache"] = {
    title: "A cache miss, a cache hit, and an invalidation",
    legend: [["lg-act", "this hop"], ["lg-done", "cached"], ["lg-out", "stale / purged"], ["lg-idle", "idle"]],
    build() {
        const W = 680;
        const H = 220;
        const draw = (o) => {
            let s = boxHTML(16, 84, 110, 44, "user in Delhi", o.user || "n-idle");
            s += boxHTML(210, 84, 150, 44, "edge \u2014 Mumbai", o.edge || "n-idle", o.edgeSub || "750+ points of presence");
            s += boxHTML(500, 84, 160, 44, "origin \u2014 S3 / ALB", o.origin || "n-idle", "us-east-1");
            (o.arrows || []).forEach((a) => s += arrowHTML(a[0], a[1], a[2], a[3], a[4], a[5] || ""));
            if (o.cap) s += capHTML(340, 196, o.cap);
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({ stage: draw({}), note: "The user is 12,000 km from the origin. Every round trip over that distance costs ~250 ms, and TLS needs several of them before a byte of content moves." });
        f.push({
            stage: draw({ user: "n-act", edge: "n-act", arrows: [[126, 100, 205, 100, "e-act", "GET /logo.png \u2014 ~8 ms"]] }),
            note: "DNS sends the user to the <b>nearest edge location</b>, not to the origin. The TLS handshake completes against a server a few milliseconds away \u2014 which is a real win even for content that is not cacheable at all.",
        });
        f.push({
            stage: draw({ user: "n-done", edge: "n-out", origin: "n-act", edgeSub: "MISS", arrows: [[360, 100, 495, 100, "e-act", "cache miss \u2192 fetch from origin"]] }),
            note: "<b>Cache miss.</b> The edge has never seen this object, so it fetches it over AWS's own backbone \u2014 already faster and more reliable than the public internet path the user would have taken.",
        });
        f.push({
            stage: draw({ user: "n-done", edge: "n-done", origin: "n-done", edgeSub: "stored, TTL 86400", arrows: [[495, 112, 360, 112, "e-done", "200 + Cache-Control: max-age=86400"], [205, 112, 126, 112, "e-done"]] }),
            note: "The object is stored at the edge and returned. <b>The origin's <code>Cache-Control</code> header decides how long</b> \u2014 CloudFront's own TTL settings are only a fallback for origins that send nothing.",
        });
        f.push({
            stage: draw({ user: "n-act", edge: "n-done", edgeSub: "HIT", arrows: [[126, 100, 205, 100, "e-act"], [205, 112, 126, 112, "e-done", "~8 ms, origin untouched"]] }),
            note: "The next user in the region gets a <b>hit</b>: 8 ms instead of 500 ms, and the origin never hears about the request. At a 95% hit ratio your origin fleet is doing a twentieth of the work.",
        });
        f.push({
            stage: draw({ edge: "n-out", origin: "n-act", edgeSub: "invalidation \u2014 /logo.png", arrows: [[495, 100, 360, 100, "e-act", "purge"]] }),
            note: "You deploy a new logo. An <b>invalidation</b> purges the path from every edge \u2014 but it costs money past the free 1,000 paths a month, does nothing about browser caches, and is a manual step that will eventually be forgotten.",
        });
        f.push({
            stage: panesHTML([
                { title: "Invalidate", items: [{ text: "minutes to propagate", cls: "is-out" }, { text: "paid past 1,000 paths", cls: "is-out" }, { text: "easy to forget", cls: "is-out" }] },
                { title: "Versioned filenames", items: [{ text: "logo.a91f3c.png", cls: "is-done" }, { text: "new URL = guaranteed miss", cls: "is-done" }, { text: "max-age=31536000", cls: "is-done" }, { text: "instant, free, atomic", cls: "is-done" }] },
            ]),
            note: "<b>The professional answer to cache invalidation is to never invalidate.</b> Put a content hash in the filename, cache it for a year, and change the reference in the HTML \u2014 which is itself served with a short TTL. Every asset pipeline worth using does this for you.",
        });
        f.push({
            stage: dataGridHTML([
                ["Setting", "What it controls", "Get this wrong and\u2026"],
                ["Cache policy", "TTLs, which headers/query strings key the cache", "forwarding all headers \u2192 hit ratio near zero"],
                ["Origin request policy", "what is forwarded to the origin", "missing Host header \u2192 origin 404s"],
                ["OAC", "only CloudFront may read the bucket", "the S3 bucket is public"],
                ["Compression", "gzip/brotli at the edge", "you ship 4\u00d7 the bytes"],
            ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,2": "is-out", "3,2": "is-out" }),
            note: "<b>Conclusion.</b> The cheapest request is the one your origin never sees. <b>The biggest mistake is a cache key that is too large.</b> Every header, cookie or query string you include in the cache key multiplies the number of cached variants. Forward the minimum the origin genuinely needs and the hit ratio takes care of itself.",
        });
        return f;
    },
};

/* ---- 15. Route 53 routing policies ---- */

VIZ["route53-routing"] = {
    title: "Route 53 answering the same question four ways",
    legend: [["lg-act", "answer given"], ["lg-done", "healthy"], ["lg-out", "unhealthy"], ["lg-cmp", "in doubt"], ["lg-idle", "candidate"]],
    options: [
        { value: "simple", label: "Simple and weighted routing" },
        { value: "latency", label: "Latency-based routing" },
        { value: "failover", label: "Failover routing" },
        { value: "geo", label: "Geolocation routing" },
    ],
    build(option = "simple") {
        const W = 660;
        const H = 250;
        const draw = (o) => {
            let s = boxHTML(6, 96, 124, 44, o.client || "user", o.clientState || "n-idle");
            s += boxHTML(196, 96, 150, 44, "Route 53", o.dns || "n-idle", "app.example.com");
            (o.ends || []).forEach((e, i) => {
                s += boxHTML(456, 30 + i * 70, 180, 40, e.label, e.state || "n-idle", e.sub || "");
            });
            (o.arrows || []).forEach(([a, label, x, y, anchor]) => {
                s += arrowHTML(a[0], a[1], a[2], a[3], a[4]);
                if (label) s += capHTML(x, y, label, anchor);
            });
            return svgHTML(W, H, s);
        };
        /* arrows, with each label in a fixed free spot so that no label touches a box */
        const ASK = (state, label) => [[134, 118, 192, 118, state], label, 163, 84, "middle"];
        const TO = (n, state, label) => [
            [[346, 110, 452, 60, state], label, 444, 40, "end"],
            [[346, 118, 452, 120, state], label, 399, 108, "middle"],
            [[346, 126, 452, 190, state], label, 404, 190, "end"],
        ][n];
        const CACHED = (state, label) => [[134, 104, 452, 52, state], label, 289, 44, "middle"];
        const f = [];
        const ask = ASK("e-act", "A?");
        if (option === "simple") {
            const one = [{ label: "v1 fleet", sub: "the only record" }];
            const ends = [{ label: "v1 fleet", sub: "weight 90" }, { label: "v2 fleet", sub: "weight 10" }];
            f.push({ stage: draw({ ends: one }), note: "<b>Simple routing</b> is one record, one answer \u2014 the DNS you already know. The name <code>app.example.com</code> points at one fleet and that is all Route 53 knows." });
            f.push({ stage: draw({ ends: [{ ...one[0], state: "n-act" }], clientState: "n-act", dns: "n-done", arrows: [ASK("e-done", "A? app.example.com"), TO(0, "e-act", "always this one")] }), note: "A user asks for the address. Route 53 gives the only answer it has. Every user, every time, gets the v1 fleet." });
            f.push({ stage: draw({ ends: [{ label: "v1 fleet", sub: "down", state: "n-out" }], clientState: "n-act", dns: "n-done", arrows: [ASK("e-done"), TO(0, "e-act", "still this one")] }), note: "Simple routing cannot react to anything. If the target is down, Route 53 keeps handing out its address, and users keep getting errors. There is no second record to fall back on." });
            f.push({ stage: draw({ ends, clientState: "n-act", dns: "n-act", arrows: [ASK("e-act", "A? app.example.com")] }), note: "<b>Weighted routing</b> is the first policy that does something interesting. Two records share a name and each carries a weight: <code>90</code> for v1, <code>10</code> for the new v2." });
            f.push({ stage: draw({ ends: [{ ...ends[0], state: "n-act" }, ends[1]], dns: "n-done", arrows: [TO(0, "e-act", "90% of answers")] }), note: "Nine times out of ten the answer is the v1 fleet. Weights are relative, not percentages \u2014 <code>90</code> and <code>10</code> behave the same as <code>9</code> and <code>1</code>." });
            f.push({ stage: draw({ ends: [ends[0], { ...ends[1], state: "n-act" }], dns: "n-done", arrows: [TO(1, "e-act", "10% \u2014 the canary")] }), note: "The tenth gets v2. <b>This is a canary release built out of DNS</b>: a few real users try the new version while you watch its error rate." });
            f.push({ stage: draw({ ends: [{ label: "v1 fleet", sub: "weight 0" }, { label: "v2 fleet", sub: "weight 100", state: "n-act" }], dns: "n-done", arrows: [TO(1, "e-act", "all new answers")] }), note: "v2 looks healthy, so you shift the weight: <code>50/50</code>, then <code>0/100</code>. The release is finished without touching a server. To roll back, you edit a number." });
            f.push({ stage: draw({ ends: [{ label: "v1 fleet", sub: "weight 0", state: "n-cmp" }, { label: "v2 fleet", sub: "weight 100", state: "n-done" }], client: "old lookup", clientState: "n-act", dns: "n-idle", arrows: [CACHED("e-act", "cached answer: still v1, until the TTL ends")] }), note: "The limit of every DNS trick: resolvers keep an answer for its TTL and do not ask again. A user whose resolver cached v1 keeps going to v1 after your change, for as long as the TTL says." });
            f.push({
                stage: panesHTML([
                    { title: "Why DNS canaries are coarse", items: [{ text: "resolvers cache for the TTL", cls: "is-out" }, { text: "rollback is not instant", cls: "is-out" }, { text: "no per-request control", cls: "is-out" }] },
                    { title: "Use instead when you can", items: [{ text: "ALB weighted target groups", cls: "is-done" }, { text: "CodeDeploy canary", cls: "is-done" }, { text: "keep TTL 60s for DNS shifts", cls: "is-act" }] },
                ]),
                note: "<b>Conclusion.</b> Weights turn DNS into a simple canary release. <b>The gotcha:</b> a resolver that cached your record for an hour will keep sending users to the old fleet for an hour. Lower the TTL <em>before</em> you plan to move traffic, not when you start.",
            });
            return f;
        }
        if (option === "latency") {
            const ends = [{ label: "eu-west-1", sub: "42 ms" }, { label: "us-east-1", sub: "118 ms" }, { label: "ap-south-1", sub: "160 ms" }];
            const mumbai = [{ label: "eu-west-1", sub: "131 ms" }, { label: "us-east-1", sub: "198 ms" }, { label: "ap-south-1", sub: "12 ms", state: "n-act" }];
            f.push({ stage: draw({ client: "user in Paris", ends }), note: "Three Regions run the same stack. The question <b>latency-based routing</b> answers is not \u201cwhich is nearest on a map\u201d but \u201cwhich has historically been fastest from this resolver's network\u201d." });
            f.push({ stage: draw({ client: "user in Paris", clientState: "n-act", dns: "n-act", ends, arrows: [ask] }), note: "A user in Paris asks for the address. Route 53 looks up the resolver's location in AWS's own measured latency dataset \u2014 real network measurements, continuously updated, not a geographic guess." });
            f.push({ stage: draw({ client: "user in Paris", dns: "n-act", ends: ends.map((e) => ({ ...e, state: "n-cmp" })) }), note: "It compares the three candidates as seen from Paris: <code>42 ms</code>, <code>118 ms</code>, <code>160 ms</code>. The smallest number wins. Distance is not part of the rule." });
            f.push({ stage: draw({ client: "user in Paris", dns: "n-done", ends: [{ ...ends[0], state: "n-act" }, ends[1], ends[2]], arrows: [TO(0, "e-act", "42 ms \u2014 wins")] }), note: "Paris is routed to <code>eu-west-1</code>. The user never sees the other two records." });
            f.push({ stage: draw({ client: "user in Mumbai", clientState: "n-act", dns: "n-done", ends: mumbai, arrows: [ASK("e-done", "A?"), TO(2, "e-act", "12 ms \u2014 wins")] }), note: "A user in Mumbai asks for the same name a millisecond later. From there the numbers are different, and so is the answer: <code>ap-south-1</code>. One record set, a different result for each part of the world." });
            f.push({ stage: draw({ client: "user in Paris", dns: "n-done", ends: [{ ...ends[0], state: "n-out", sub: "health check failing" }, { ...ends[1], state: "n-act" }, ends[2]], arrows: [TO(1, "e-act", "next best")] }), note: "<b>Attach health checks or the policy is a liability.</b> With them, a failing Region drops out and Paris moves to the next-best latency, <code>118 ms</code>, automatically \u2014 which is multi-Region failover for the price of some DNS records." });
            f.push({ stage: draw({ client: "user in Paris", dns: "n-done", ends: [{ ...ends[0], state: "n-act", sub: "healthy again, 42 ms" }, { ...ends[1], state: "n-done" }, ends[2]], arrows: [TO(0, "e-act", "back to the fastest")] }), note: "When <code>eu-west-1</code> passes its health check again, new lookups from Paris return to it. Nobody edits a record in either direction." });
            f.push({
                stage: panesHTML([
                    { title: "Latency-based", items: [{ text: "measured network latency", cls: "is-done" }, { text: "changes as the internet does", cls: "is-done" }, { text: "best for performance", cls: "is-done" }] },
                    { title: "Geolocation", items: [{ text: "based on user location", cls: "is-act" }, { text: "fixed rules", cls: "is-act" }, { text: "best for compliance", cls: "is-act" }] },
                    { title: "Geoproximity", items: [{ text: "location + a bias dial", cls: "is-cmp" }, { text: "shift load between Regions", cls: "is-cmp" }] },
                ]),
                note: "<b>Conclusion.</b> Latency routing picks the fastest healthy Region. <b>Do not confuse it with geography.</b> Latency-based optimises speed and will happily route across a border; geolocation enforces where a user's traffic must go, which is what you want when the requirement is legal rather than technical.",
            });
            return f;
        }
        if (option === "failover") {
            const ends = [{ label: "primary \u2014 us-east-1", sub: "health check /healthz" }, { label: "secondary \u2014 S3 site", sub: "static page, always up" }];
            f.push({ stage: draw({ ends: [{ ...ends[0], state: "n-done" }, ends[1]] }), note: "<b>Failover routing</b> is two records: primary and secondary. Route 53 hands out the primary as long as its health check passes." });
            f.push({ stage: draw({ clientState: "n-act", dns: "n-act", ends: [{ ...ends[0], state: "n-done" }, ends[1]], arrows: [ASK("e-act"), TO(0, "e-act", "primary")] }), note: "Health checkers in multiple Regions probe the endpoint every 30 seconds. <b>They must be able to reach it from the public internet</b> \u2014 a health check pointed at a private endpoint fails permanently, which surprises people once." });
            f.push({ stage: draw({ clientState: "n-act", dns: "n-done", ends: [{ ...ends[0], state: "n-cmp", sub: "1 failed check, at 0 s" }, ends[1]], arrows: [ASK("e-done"), TO(0, "e-act", "still primary")] }), note: "The primary stops answering. One failed check proves little \u2014 it could be a lost packet \u2014 so Route 53 changes nothing yet. Users who ask now are still sent to the broken endpoint." });
            f.push({ stage: draw({ dns: "n-act", ends: [{ ...ends[0], state: "n-out", sub: "3 consecutive failures" }, { ...ends[1], state: "n-done" }] }), note: "Three failures and the primary is marked unhealthy. Notice the timing: 3 \u00d7 30 s of checking, plus the record's TTL of cached answers still in the wild." });
            f.push({ stage: draw({ clientState: "n-act", dns: "n-done", ends: [{ ...ends[0], state: "n-out" }, { ...ends[1], state: "n-act" }], arrows: [ASK("e-act"), TO(1, "e-act", "secondary")] }), note: "New lookups get the secondary \u2014 here a static S3 site saying \u201cwe are working on it\u201d, which is infinitely better than a connection timeout and costs almost nothing to keep." });
            f.push({ stage: draw({ client: "old lookup", clientState: "n-out", dns: "n-idle", ends: [{ ...ends[0], state: "n-out", sub: "down" }, { ...ends[1], state: "n-done" }], arrows: [CACHED("e-act", "cached answer: the dead primary, up to 60 s more")] }), note: "But not everybody asks again at once. A resolver that got the primary\u2019s address just before the switch keeps using it until the TTL of <code>60 s</code> runs out. For those users the outage lasts a minute longer." });
            f.push({ stage: draw({ clientState: "n-act", dns: "n-done", ends: [{ ...ends[0], state: "n-act", sub: "health check passing again" }, { ...ends[1], state: "n-idle" }], arrows: [ASK("e-done"), TO(0, "e-act", "primary again")] }), note: "The primary is repaired and its health check passes. Route 53 goes back to answering with the primary, automatically. The secondary returns to waiting." });
            f.push({
                stage: dataGridHTML([
                    ["Knob", "Typical", "Effect on failover time"],
                    ["Health check interval", "30 s (or 10 s, fast)", "the floor on detection"],
                    ["Failure threshold", "3", "\u00d7 interval = detection time"],
                    ["Record TTL", "60 s", "cached answers keep going to the dead endpoint"],
                    ["Total", "\u2014", "\u2248 90\u2013150 s realistically"],
                ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "4,2": "is-act" }),
                note: "<b>Conclusion.</b> <b>DNS failover is measured in minutes, not seconds.</b> If your RTO is tighter than that, you need a load balancer or a global accelerator making the decision in the data path, not a resolver making it in the control plane.",
            });
            return f;
        }
        const ends = [{ label: "eu-central-1", sub: "EU users \u2014 GDPR" }, { label: "us-east-1", sub: "everyone else" }, { label: "ap-south-1", sub: "IN users" }];
        f.push({ stage: draw({ client: "user in Munich", ends }), note: "<b>Geolocation routing</b> answers according to where the user is, full stop \u2014 continent, country, or US state. It is a compliance tool first and a performance tool second." });
        f.push({ stage: draw({ client: "user in Munich", clientState: "n-act", dns: "n-act", ends, arrows: [ask] }), note: "Route 53 maps the resolver's IP to a location. That is a guess about the <em>resolver</em>, not the user \u2014 which is why a corporate VPN or a public DNS service can land someone in the wrong bucket." });
        f.push({ stage: draw({ client: "user in Munich", dns: "n-done", ends: [{ ...ends[0], state: "n-act" }, ends[1], ends[2]], arrows: [TO(0, "e-act", "EU \u2192 Frankfurt")] }), note: "Germany matches the EU record, so the data stays in <code>eu-central-1</code>. Records can be as specific as a country and as broad as a continent, with the most specific match winning." });
        f.push({ stage: draw({ client: "user in Mumbai", clientState: "n-act", dns: "n-done", ends: [ends[0], ends[1], { ...ends[2], state: "n-act" }], arrows: [ASK("e-done", "A?"), TO(2, "e-act", "IN \u2192 Mumbai")] }), note: "A user in Mumbai matches the record for India and is sent to <code>ap-south-1</code>. The rule is fixed: it does not matter which Region is faster or less busy today." });
        f.push({ stage: draw({ client: "user in Chile", clientState: "n-act", dns: "n-done", ends: [ends[0], { ...ends[1], state: "n-act" }, ends[2]], arrows: [ASK("e-done", "A?"), TO(1, "e-act", "default record")] }), note: "Chile matches neither the EU record nor the India record. It falls through to the <b>default record</b> and is sent to <code>us-east-1</code>." });
        f.push({ stage: draw({ client: "user in Chile", clientState: "n-out", dns: "n-out", ends: [ends[0], { label: "us-east-1", sub: "default record deleted", state: "n-out" }, ends[2]], arrows: [ASK("e-act", "A?")] }), note: "Remove the default record and ask again. A location with no matching record gets an empty answer \u2014 not a fallback, not an error page, just a name that does not resolve for an entire country." });
        f.push({ stage: draw({ client: "Munich, US VPN", clientState: "n-cmp", dns: "n-done", ends: [{ ...ends[0], state: "n-idle" }, { ...ends[1], state: "n-cmp" }, ends[2]], arrows: [ASK("e-done", "A?"), TO(1, "e-act", "seen as US")] }), note: "The other weak spot. This user sits in Munich but resolves names through a VPN in the US. Route 53 sees a US resolver and answers with <code>us-east-1</code>. Geolocation is a strong hint, not proof of where a person is." });
        f.push({
            stage: panesHTML([
                { title: "Geolocation decides by", items: [{ text: "where the user is", cls: "is-act" }, { text: "fixed rules you wrote", cls: "is-act" }, { text: "most specific record wins", cls: "is-act" }] },
                { title: "Use it for", items: [{ text: "data that must stay in a country", cls: "is-done" }, { text: "language and licensed content", cls: "is-done" }] },
                { title: "Remember", items: [{ text: "always add a default record", cls: "is-cmp" }, { text: "VPNs land in the wrong place", cls: "is-out" }, { text: "for speed, use latency routing", cls: "is-ghost" }] },
            ]),
            note: "<b>Conclusion.</b> Geolocation is for rules about <em>where</em>, not for speed. <b>Always create a default record</b>, or whole countries get no answer at all. And do not treat the result as proof of a person\u2019s location.",
        });
        return f;
    },
};

/* ---- 16. KMS envelope encryption ---- */

VIZ["kms-envelope"] = {
    title: "Envelope encryption \u2014 how KMS encrypts a 5 GB file",
    legend: [["lg-act", "this step"], ["lg-done", "complete"], ["lg-out", "discarded"], ["lg-idle", "waiting"]],
    build() {
        const W = 660;
        const H = 260;
        const draw = (o) => {
            let s = boxHTML(20, 100, 130, 44, "your app", o.app || "n-idle");
            s += boxHTML(250, 30, 160, 44, "KMS", o.kms || "n-idle", "holds the KMS key (CMK)");
            s += boxHTML(250, 150, 160, 44, o.dekLabel || "data key", o.dek || "n-idle", o.dekSub || "");
            s += boxHTML(490, 100, 150, 44, "S3 object", o.s3 || "n-idle", o.s3Sub || "");
            (o.arrows || []).forEach((a) => s += arrowHTML(a[0], a[1], a[2], a[3], a[4], a[5] || ""));
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({ stage: draw({ app: "n-act" }), note: "You have a 5 GB file to encrypt. The obvious idea \u2014 send it to KMS \u2014 is impossible: KMS only accepts payloads up to 4 KB, and you would not want 5 GB crossing the wire twice anyway." });
        f.push({ stage: draw({ app: "n-act", kms: "n-act", arrows: [[150, 110, 246, 60, "e-act", "GenerateDataKey"]] }), note: "Instead you ask KMS for a <b>data key</b>. The KMS key itself never leaves the service \u2014 it is generated inside a hardware security module and cannot be exported by anyone, including AWS." });
        f.push({ stage: draw({ app: "n-done", kms: "n-done", dek: "n-act", dekLabel: "plaintext key + encrypted key", dekSub: "two copies of the same key", arrows: [[300, 78, 300, 146, "e-done"]] }), note: "KMS returns <b>two things</b>: the data key in plaintext, and the same data key encrypted under the KMS key. This pair is the whole idea of envelope encryption." });
        f.push({ stage: draw({ app: "n-act", dek: "n-act", s3: "n-act", s3Sub: "AES-256-GCM, done locally", arrows: [[410, 172, 490, 130, "e-act", "encrypt the 5 GB locally"]] }), note: "Your process encrypts the file locally with the plaintext key \u2014 fast, no network, no size limit. KMS was involved for one small round trip and nothing more." });
        f.push({ stage: draw({ app: "n-done", dek: "n-out", dekLabel: "plaintext key wiped", s3: "n-done", s3Sub: "ciphertext + wrapped key", arrows: [[410, 160, 490, 118, "e-done", "store encrypted key with the object"]] }), note: "<b>Now throw the plaintext key away.</b> What remains on disk is the ciphertext plus the encrypted data key sitting next to it. Anyone who steals the bucket gets both, and neither is useful without KMS." });
        f.push({ stage: draw({ app: "n-act", kms: "n-act", s3: "n-done", arrows: [[490, 110, 415, 60, "e-act", "Decrypt(encrypted key)"], [246, 70, 155, 105, "e-done", "plaintext key, if IAM allows"]] }), note: "To read it back you send only the <em>encrypted key</em> to KMS. It checks the key policy and your IAM permissions, returns the plaintext key, and you decrypt locally. <b>Every one of those calls is logged in CloudTrail</b> \u2014 which turns \u201cwho read that data\u201d into a query." });
        f.push({
            stage: panesHTML([
                { title: "AWS managed key", items: [{ text: "aws/s3, aws/rds", cls: "is-act" }, { text: "free", cls: "is-done" }, { text: "no key policy control", cls: "is-out" }, { text: "cannot share cross-account", cls: "is-out" }] },
                { title: "Customer managed key", items: [{ text: "$1/month + per-request", cls: "is-act" }, { text: "your key policy", cls: "is-done" }, { text: "rotation, grants, aliases", cls: "is-done" }, { text: "can be disabled/deleted", cls: "is-done" }] },
            ]),
            note: "<b>Conclusion.</b> KMS protects a small key, and that key protects the data. <b>When it matters, use a customer managed key.</b> The ability to write a key policy \u2014 and to disable the key, cutting off access within minutes to every object it protects \u2014 is the reason. That kill switch does not exist with an AWS managed key.",
        });
        return f;
    },
};

/* ---- 17. CloudFormation deployment ---- */

VIZ["cfn-deploy"] = {
    title: "A CloudFormation stack update, including the rollback",
    legend: [["lg-act", "in progress"], ["lg-done", "complete"], ["lg-out", "failed / rolled back"], ["lg-idle", "pending"]],
    build() {
        const RES = [
            { label: "VPC", y: 40 },
            { label: "Security group", y: 92 },
            { label: "RDS instance", y: 144 },
            { label: "ECS service", y: 196 },
        ];
        const draw = (states, banner, bannerState) => {
            let s = boxHTML(160, 6, 320, 26, banner, bannerState || "n-idle");
            RES.forEach((r, i) => {
                s += boxHTML(180, r.y, 200, 38, r.label, states[i] || "n-idle");
                if (states[i]) s += capHTML(392, r.y + 24, ({ "n-act": "CREATE_IN_PROGRESS", "n-done": "CREATE_COMPLETE", "n-out": "DELETE_COMPLETE (rollback)", "n-cmp": "UPDATE_IN_PROGRESS" }[states[i]]) || "", "start");
            });
            return svgHTML(660, 250, s);
        };
        const f = [];
        f.push({
            stage: codeHTML([
                "Resources:",
                "  Db:",
                "    Type: AWS::RDS::DBInstance",
                "    Properties:",
                "      DBInstanceClass: db.t3.medium",
                "      AllocatedStorage: 20",
            ], { 4: "is-act" }),
            note: "A template is a <b>declaration of the desired state</b>, not a script. You never say \u201ccreate\u201d or \u201cupdate\u201d; you describe what should exist and CloudFormation computes the difference.",
        });
        f.push({
            stage: draw([], "CHANGE SET \u2014 2 add, 1 modify, 0 delete", "n-act"),
            note: "<b>Always generate a change set first.</b> It lists exactly what will be added, modified and destroyed \u2014 and, crucially, whether a modification requires <em>replacement</em>. That word is the difference between a rename and losing a database.",
        });
        f.push({ stage: draw(["n-act"], "UPDATE_IN_PROGRESS", "n-act"), note: "Execution begins. CloudFormation walks the dependency graph it inferred from your <code>Ref</code> and <code>GetAtt</code> references, creating independent resources in parallel." });
        f.push({ stage: draw(["n-done", "n-act"], "UPDATE_IN_PROGRESS", "n-act"), note: "The security group depends on the VPC, so it waits. You almost never need <code>DependsOn</code> \u2014 referencing a resource is what creates the edge." });
        f.push({ stage: draw(["n-done", "n-done", "n-act"], "UPDATE_IN_PROGRESS", "n-act"), note: "The RDS instance starts. This one takes ten minutes, and the stack simply waits \u2014 CloudFormation is patient in a way that a shell script full of <code>sleep</code> is not." });
        f.push({ stage: draw(["n-done", "n-done", "n-done", "n-out"], "UPDATE_FAILED \u2014 ECS: no capacity", "n-out"), note: "<b>The ECS service fails.</b> A bad image tag, a missing subnet, an exhausted quota \u2014 it does not matter which. What matters is what happens next." });
        f.push({ stage: draw(["n-out", "n-out", "n-out", "n-out"], "ROLLBACK_IN_PROGRESS", "n-out"), note: "CloudFormation <b>automatically rolls back the whole stack</b> to its previous state. This is the property that makes it worth the YAML: a partial failure does not leave you with half an environment and no record of what got created." });
        f.push({ stage: draw(["n-done", "n-done", "n-done"], "UPDATE_ROLLBACK_COMPLETE \u2014 back to the last good state", "n-done"), note: "You are back where you started, exactly. Fix the tag, run the change set again. <b>The stack, not your memory, is the source of truth about what exists.</b>" });
        f.push({
            stage: panesHTML([
                { title: "Deletion policies worth setting", items: [{ text: "Retain on databases", cls: "is-done" }, { text: "Snapshot on RDS", cls: "is-done" }, { text: "Retain on S3 buckets", cls: "is-done" }] },
                { title: "Failure modes to know", items: [{ text: "drift: someone edited by hand", cls: "is-out" }, { text: "UPDATE_ROLLBACK_FAILED", cls: "is-out" }, { text: "replacement on a property change", cls: "is-out" }] },
                { title: "Layer your stacks", items: [{ text: "network (rarely changes)", cls: "is-act" }, { text: "data (rarely changes)", cls: "is-act" }, { text: "app (changes hourly)", cls: "is-act" }] },
            ]),
            note: "<b>Conclusion.</b> You declare, CloudFormation compares, and a failure rolls everything back. <b>The habit that prevents the worst day:</b> split stacks by rate of change and put <code>DeletionPolicy: Retain</code> and <code>UpdateReplacePolicy: Retain</code> on anything holding data. A stack that can delete your production database on a failed deploy is a loaded gun, however good the rollback is.",
        });
        return f;
    },
};

/* ---- 18. RDS Multi-AZ failover ---- */

VIZ["rds-failover"] = {
    title: "Multi-AZ failover, and why it is not a read replica",
    legend: [["lg-act", "serving"], ["lg-done", "healthy"], ["lg-out", "failed"], ["lg-cmp", "being checked"], ["lg-idle", "standby"]],
    build() {
        const W = 660;
        const H = 250;
        /* arrows, with their labels in three fixed free spots so no label touches a box */
        const IN = (state, label) => [[140, 118, 196, 118, state], label, 168, 84, "middle"];
        const UP = (state, label) => [[340, 108, 426, 60, state], label, 418, 44, "end"];
        const DOWN = (state, label) => [[340, 128, 426, 168, state], label, 418, 196, "end"];
        const COPY = (state, label) => [[520, 80, 520, 146, state], label, 510, 117, "end"];
        const draw = (o) => {
            let s = boxHTML(20, 96, 120, 44, "app", o.app || "n-idle");
            s += boxHTML(200, 96, 140, 30, "db.example \u2192", o.dns || "n-idle", "the CNAME endpoint");
            s += boxHTML(430, 30, 180, 46, "primary \u2014 AZ a", o.pri || "n-idle", o.priSub || "");
            s += boxHTML(430, 150, 180, 46, "standby \u2014 AZ b", o.std || "n-idle", o.stdSub || "");
            (o.arrows || []).forEach(([a, label, x, y, anchor]) => {
                s += arrowHTML(a[0], a[1], a[2], a[3], a[4]);
                if (label) s += capHTML(x, y, label, anchor);
            });
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({ stage: draw({ app: "n-act", dns: "n-done", pri: "n-act", std: "n-idle", stdSub: "accepts no connections", arrows: [IN("e-act"), UP("e-act", "reads + writes")] }), note: "Multi-AZ gives you two instances, and only one of them does anything. <b>The standby serves no traffic at all</b> \u2014 it is insurance, not capacity, and this is the single most misunderstood thing about it." });
        f.push({ stage: draw({ app: "n-done", dns: "n-done", pri: "n-act", std: "n-done", stdSub: "synchronous replication", arrows: [COPY("e-done", "every commit, both disks")] }), note: "Replication is <b>synchronous</b>: a commit is not acknowledged until it is durable in both AZs. That costs you some write latency and buys you a zero-data-loss guarantee." });
        f.push({ stage: draw({ app: "n-out", dns: "n-act", pri: "n-out", priSub: "AZ a fails", std: "n-done", arrows: [IN("e-idle", "connections error")] }), note: "The AZ fails. In-flight connections drop and your application starts throwing errors \u2014 <b>failover is not invisible</b>, and the app must reconnect and retry." });
        f.push({ stage: draw({ app: "n-out", dns: "n-idle", pri: "n-out", priSub: "no answer", std: "n-cmp", stdSub: "has every committed row?  yes" }), note: "RDS itself notices that the primary has stopped answering. Before it promotes anything it needs one fact: is the standby complete? Because every commit was written to both disks, the answer is always yes. Nobody has to be woken up to decide." });
        f.push({ stage: draw({ app: "n-out", dns: "n-act", pri: "n-out", std: "n-act", stdSub: "promoted", arrows: [DOWN("e-act", "CNAME repointed")] }), note: "RDS promotes the standby and repoints the DNS endpoint at it. <b>Your connection string never changes</b>, which is why you should always connect via the endpoint name and never cache the resolved IP." });
        f.push({ stage: draw({ app: "n-act", dns: "n-done", pri: "n-out", std: "n-act", stdSub: "now the primary", arrows: [IN("e-act", "reconnect"), DOWN("e-act", "retry the failed query")] }), note: "Now it is the application\u2019s turn. Its old connections are dead, so it must open new ones to the <em>same</em> name and retry what failed. A connection pool that tests connections before use does this for you; a pool that holds dead ones forever keeps the outage going." });
        f.push({ stage: draw({ app: "n-act", dns: "n-done", std: "n-act", stdSub: "now the primary", pri: "n-idle", priSub: "rebuilt as the new standby", arrows: [IN("e-done"), DOWN("e-done", "60\u2013120 s later, healthy")] }), note: "Sixty to a hundred and twenty seconds after the failure you are running again in the other AZ, with every committed row. AWS rebuilds a fresh standby behind the scenes, and replication now runs the other way." });
        f.push({
            stage: dataGridHTML([
                ["", "Multi-AZ standby", "Read replica"],
                ["Serves traffic", "no", "yes, reads only"],
                ["Replication", "synchronous", "asynchronous"],
                ["Solves", "availability", "read scaling"],
                ["Failover", "automatic", "manual promotion"],
                ["Data loss on failover", "none", "possible (replica lag)"],
                ["Cross-Region", "no (Multi-AZ cluster: 3 AZs)", "yes"],
            ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "3,1": "is-done", "3,2": "is-act", "5,2": "is-out" }),
            note: "<b>Conclusion.</b> <b>They solve different problems and you often need both.</b> Multi-AZ keeps you up when a datacentre fails; read replicas keep you fast when reads outgrow one instance. Neither one is a backup \u2014 a <code>DELETE</code> with no <code>WHERE</code> replicates perfectly to all of them.",
        });
        return f;
    },
};

/* ---- 19. Retries and backoff ---- */

VIZ["retry-backoff"] = {
    title: "Retrying a throttled call \u2014 three strategies",
    legend: [["lg-out", "throttled"], ["lg-act", "retry attempt"], ["lg-done", "succeeded"], ["lg-idle", "waiting"]],
    options: [
        { value: "immediate", label: "Retrying immediately" },
        { value: "exponential", label: "Exponential backoff" },
        { value: "jitter", label: "Exponential backoff with jitter" },
    ],
    build(option = "immediate") {
        const TICKS = [{ at: 0, label: "0s" }, { at: 0.25, label: "1" }, { at: 0.5, label: "2" }, { at: 0.75, label: "3" }, { at: 1, label: "4" }];
        /* the "now" line sits just after the newest mark, so it never hides the label */
        const line = (rows, now, ticks = TICKS) => timelineHTML(660, rows, ticks, Math.min(1, now + 0.03));
        const dots = (ats, state, last) => ats.map((at, k) => ({ at, label: "", state: last && k === ats.length - 1 ? last : state }));
        const NAMES = ["client A", "client B", "client C"];
        const f = [];
        if (option === "immediate") {
            /* one attempt every 200 ms: 0.05 on a 4-second axis */
            const five = [0, 0.05, 0.1, 0.15, 0.2];
            const ten = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45];
            f.push({ stage: line([{ label: "client A", marks: [{ at: 0, label: "", state: "n-act" }] }], 0), note: "Client A calls an API at <code>0 s</code>. The service is briefly overloaded: it can take far fewer calls than it is getting." });
            f.push({ stage: line([{ label: "client A", marks: dots([0], "n-out") }], 0), note: "The answer is <code>ThrottlingException</code>. The service is saying \u201cslow down\u201d. The obvious reaction \u2014 try again right now \u2014 is the wrong one." });
            f.push({ stage: line([{ label: "client A", marks: dots([0, 0.05], "n-out") }], 0.05), note: "The client retries after <code>200 ms</code>. Nothing has changed on the service in that time, so the second call is throttled too." });
            f.push({ stage: line([{ label: "client A", marks: dots(five, "n-out") }], 0.2), note: "Five attempts in under a second, five throttles. <b>You have multiplied your load on a service that just told you it is overloaded.</b>" });
            f.push({ stage: line(NAMES.map((label) => ({ label, marks: dots(five, "n-out") })), 0.2), note: "Client A is not alone. B and C were throttled at the same moment and run the same code. Where there were <code>3</code> calls there are now <code>15</code>, all in step." });
            f.push({
                stage: line([...NAMES.map((label) => ({ label, marks: dots(ten, "n-out") })), { label: "service", marks: [{ at: 0, width: 0.47, label: "overloaded the whole time", state: "n-out" }] }], 0.45),
                note: "<b>This is a retry storm.</b> The clients keep the service overloaded, so it never gets the quiet moment it needs to recover. After <code>1.8 s</code> it has received <code>30</code> calls and served none.",
            });
            f.push({
                stage: line([...NAMES.map((label) => ({ label, marks: dots(ten, "n-out") })), { label: "service", marks: [{ at: 0, width: 0.47, label: "overloaded the whole time", state: "n-out" }, { at: 0.52, width: 0.48, label: "gave up: users see errors", state: "n-out" }] }], 0.46),
                note: "Each client gives up after its last attempt and shows an error to its user. The original problem may have lasted <code>200 ms</code>. The retries stretched it to seconds \u2014 the retries <em>are</em> the outage.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Retrying at once", items: [{ text: "10 calls where 1 was needed", cls: "is-out" }, { text: "every client in step", cls: "is-out" }, { text: "a blip becomes an outage", cls: "is-out" }] },
                    { title: "What is missing", items: [{ text: "a wait that grows: option 2", cls: "is-act" }, { text: "a random wait: option 3", cls: "is-done" }, { text: "a limit on attempts", cls: "is-act" }] },
                ]),
                note: "<b>Conclusion.</b> Never retry immediately. Every client does the same thing at the same time, so a brief blip becomes a sustained outage. The next two options add what is missing: a wait that grows, then a wait that is random.",
            });
            return f;
        }
        if (option === "exponential") {
            /* waits of 200, 400, 800 ms: attempts at 0, 0.2, 0.6, 1.4 s */
            const T = [0, 0.05, 0.15, 0.35];
            f.push({ stage: line([{ label: "client A", marks: dots([0], "n-out") }], 0), note: "Same first failure at <code>0 s</code>. This time the client waits before trying again, and waits longer after each failure." });
            f.push({ stage: line([{ label: "client A", marks: [{ at: 0, label: "", state: "n-out" }, { at: 0.05, label: "1", state: "n-out" }] }], 0.05), note: "Retry 1 comes after <code>200 ms</code>, at <code>0.2 s</code>. Still throttled. So far this looks like the first option." });
            f.push({ stage: line([{ label: "client A", marks: [{ at: 0, label: "", state: "n-out" }, { at: 0.05, label: "1", state: "n-out" }, { at: 0.15, label: "2", state: "n-out" }] }], 0.15), note: "Now the delay <b>doubles</b>: <code>400 ms</code>, so retry 2 comes at <code>0.6 s</code>. Throttled again, but the service has had twice as long to drain its queue." });
            f.push({ stage: line([{ label: "client A", marks: [{ at: 0, label: "", state: "n-out" }, { at: 0.05, label: "1", state: "n-out" }, { at: 0.15, label: "2", state: "n-out" }, { at: 0.35, label: "\u2713", state: "n-done" }] }], 0.35), note: "The delay doubles again to <code>800 ms</code>. Retry 3 at <code>1.4 s</code> succeeds. <b>Always cap the delay and cap the attempt count</b> \u2014 unbounded doubling turns a transient error into a request that hangs for an hour." });
            f.push({
                stage: line([
                    { label: "backoff", marks: [{ at: 0, label: "", state: "n-out" }, { at: 0.05, label: "", state: "n-out" }, { at: 0.15, label: "", state: "n-out" }, { at: 0.35, label: "\u2713", state: "n-done" }] },
                    { label: "no wait", marks: dots([0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35], "n-out") },
                ], 0.35),
                note: "Compare the two in the same <code>1.4 s</code>. With backoff the client made <code>4</code> calls. Retrying every 200 ms it would have made <code>8</code>. Half the load, and the gaps keep growing.",
            });
            f.push({ stage: line(NAMES.map((label) => ({ label, marks: dots([0], "n-out") })), 0), note: "<b>Now look at what three clients do.</b> A, B and C are all throttled at the same instant, <code>0 s</code>, and all run the same backoff code." });
            f.push({ stage: line(NAMES.map((label) => ({ label, marks: dots(T.slice(0, 3), "n-out") })), 0.15), note: "They all wait exactly <code>200 ms</code>, then exactly <code>400 ms</code>. So they retry <em>in perfect lockstep</em>: three calls at <code>0.2 s</code>, three at <code>0.6 s</code>, and silence in between." });
            f.push({
                stage: line([...NAMES.map((label) => ({ label, marks: dots(T, "n-out") })), { label: "service", marks: T.map((at) => ({ at, label: "3", state: "n-out" })) }], 0.35),
                note: "This is what the service sees: a spike of <code>3</code> calls, a quiet gap, another spike of <code>3</code>. With a thousand clients each spike is a thousand calls. The gaps are wasted and the spikes still hurt.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Backoff gives you", items: [{ text: "fewer calls: 4 instead of 8", cls: "is-done" }, { text: "longer and longer quiet gaps", cls: "is-done" }] },
                    { title: "Backoff does not give you", items: [{ text: "clients still retry together", cls: "is-out" }, { text: "load arrives in spikes", cls: "is-out" }] },
                    { title: "Still needed", items: [{ text: "a random wait: option 3", cls: "is-act" }, { text: "a cap on delay and attempts", cls: "is-act" }] },
                ]),
                note: "<b>Conclusion.</b> Backoff lowers the load, but it does not spread it. Clients that failed together back off by the same amount and come back together. The total is lower, but it still arrives in synchronised spikes.",
            });
            return f;
        }
        /* a 1-second axis. base 200 ms: retry 1 waits random(0, 200), retry 2 waits random(0, 400) */
        const MS = [{ at: 0, label: "0" }, { at: 0.25, label: "250 ms" }, { at: 0.5, label: "500" }, { at: 0.75, label: "750" }, { at: 1, label: "1 s" }];
        const fail = { at: 0, label: "", state: "n-out" };
        f.push({ stage: line(NAMES.map((label) => ({ label, marks: [fail] })), 0, MS), note: "The same three clients, throttled at the same instant. Plain backoff would bring all three back together at exactly <code>200 ms</code>." });
        f.push({
            stage: codeHTML([
                "cap   = min(MAX, base * 2 ** attempt)   # 200 ms, 400 ms, 800 ms ...",
                "delay = random(0, cap)                  # full jitter",
                "",
                "# the AWS Architecture Blog's recommendation,",
                "# and what every AWS SDK does for you by default",
            ], { 0: "is-cmp", 1: "is-done" }),
            note: "<b>Jitter</b> means picking the delay at random from <code>[0, cap]</code> rather than using the cap itself. The cap still doubles. These two lines are the entire technique.",
        });
        f.push({
            stage: line([
                { label: "client A", marks: [fail, { at: 0.13, label: "1", state: "n-act" }] },
                { label: "client B", marks: [fail, { at: 0.06, label: "1", state: "n-act" }] },
                { label: "client C", marks: [fail, { at: 0.19, label: "1", state: "n-act" }] },
            ], 0.2, MS),
            note: "Retry 1, cap <code>200 ms</code>. Each client rolls its own number: B waits <code>60 ms</code>, A waits <code>130 ms</code>, C waits <code>190 ms</code>. The same three retries, but no two arrive together.",
        });
        f.push({
            stage: line([
                { label: "client A", marks: [fail, { at: 0.13, label: "", state: "n-out" }] },
                { label: "client B", marks: [fail, { at: 0.06, label: "\u2713", state: "n-done" }] },
                { label: "client C", marks: [fail, { at: 0.19, label: "", state: "n-out" }] },
            ], 0.2, MS),
            note: "The service is still recovering. B came first and gets through. A and C are throttled again, so they go round once more with a cap of <code>400 ms</code>.",
        });
        f.push({
            stage: line([
                { label: "client A", marks: [fail, { at: 0.13, label: "", state: "n-out" }, { at: 0.43, label: "\u2713", state: "n-done" }] },
                { label: "client B", marks: [fail, { at: 0.06, label: "\u2713", state: "n-done" }] },
                { label: "client C", marks: [fail, { at: 0.19, label: "", state: "n-out" }, { at: 0.57, label: "\u2713", state: "n-done" }] },
            ], 0.57, MS),
            note: "Retry 2. A waits <code>300 ms</code> and succeeds at <code>430 ms</code>. C waits <code>380 ms</code> and succeeds at <code>570 ms</code>. Everybody is served in well under a second.",
        });
        f.push({
            stage: line([
                { label: "client A", marks: [fail, { at: 0.13, label: "", state: "n-out" }, { at: 0.43, label: "\u2713", state: "n-done" }] },
                { label: "client B", marks: [fail, { at: 0.06, label: "\u2713", state: "n-done" }] },
                { label: "client C", marks: [fail, { at: 0.19, label: "", state: "n-out" }, { at: 0.57, label: "\u2713", state: "n-done" }] },
                { label: "service", marks: [{ at: 0, label: "3", state: "n-out" }, ...[0.06, 0.13, 0.19, 0.43, 0.57].map((at) => ({ at, label: "1", state: "n-act" }))] },
            ], 0.57, MS),
            note: "What the service sees after the first spike of <code>3</code>: five retries, <b>one at a time</b>, spread over half a second. No spike, no wasted gap. That is the whole benefit of jitter.",
        });
        f.push({
            stage: dataGridHTML([
                ["Strategy", "Calls from 3 clients", "How they arrive"],
                ["retry at once", "15 in the first 0.8 s", "every 200 ms, all together"],
                ["backoff", "12 in 1.4 s", "4 spikes of 3"],
                ["backoff + jitter", "8 in 0.57 s", "1 spike, then one at a time"],
            ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,1": "is-cmp", "3,1": "is-done", "3,2": "is-done" }),
            note: "The three options side by side, for the same three clients. <b>Every AWS SDK already does the last one</b> \u2014 <code>retries={\"mode\": \"standard\"}</code> in boto3, the standard retry strategy in the JavaScript SDK. Know it so you write it correctly in the code that calls <em>your own</em> services.",
        });
        f.push({
            stage: panesHTML([
                { title: "Retry these", items: [{ text: "429 Throttling", cls: "is-done" }, { text: "500, 502, 503, 504", cls: "is-done" }, { text: "connection reset, timeout", cls: "is-done" }] },
                { title: "Never retry these", items: [{ text: "400 malformed request", cls: "is-out" }, { text: "403 AccessDenied", cls: "is-out" }, { text: "404 not found", cls: "is-out" }, { text: "409 conditional check failed", cls: "is-out" }] },
                { title: "Add on top", items: [{ text: "a circuit breaker", cls: "is-act" }, { text: "a total time budget", cls: "is-act" }, { text: "idempotency keys", cls: "is-act" }] },
            ]),
            note: "<b>Conclusion.</b> Backoff plus jitter is the right default. <b>The judgement call is which errors deserve a retry.</b> Retrying a <code>403</code> will never succeed and just burns your budget; retrying a <code>500</code> usually will. Get this wrong in the generous direction and you have built a denial-of-service tool aimed at yourself.",
        });
        return f;
    },
};

/* ---- 20. Purchase options ---- */

VIZ["pricing-models"] = {
    title: "The same workload bought four different ways",
    legend: [["lg-cmp", "On-Demand"], ["lg-done", "Savings Plan"], ["lg-act", "Spot"], ["lg-out", "taken back"]],
    build() {
        const f = [];
        const cap = (t) => `<div class="viz-caption">${t}</div>`;
        const all = (cls) => ({ 0: cls, 1: cls, 2: cls, 3: cls, 4: cls, 5: cls });
        f.push({
            stage: barsHTML([100, 100, 100, 100, 100, 100], all("is-cmp")) + cap("6 instances, all On-Demand &middot; $100 each &middot; total $600 a month"),
            note: "One workload: six instances at <code>$100</code> a month each. <b>On-Demand</b> is the list price. No commitment, no planning, billed per second. It is right for anything you cannot predict \u2014 and wrong for the steady baseline every real system has.",
        });
        f.push({
            stage: barsHTML([100, 100, 100, 100, 100, 100], { 0: "is-aux", 1: "is-aux", 2: "is-aux", 3: "is-cmp", 4: "is-cmp", 5: "is-cmp" }) + cap("left three: always on (the baseline) &middot; right three: only for the daytime peak"),
            note: "First, look at the shape of the load, not the price. Three instances run all day, every day. The other three are needed only for the daytime peak. Each half is bought in a different way.",
        });
        f.push({
            stage: barsHTML([72, 72, 72, 100, 100, 100], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-cmp", 4: "is-cmp", 5: "is-cmp" }) + cap("Savings Plan on the baseline &middot; 1 year, about 28% off &middot; total $516"),
            note: "A <b>Compute Savings Plan</b> is a promise to spend $X per hour for one or three years. A one-year plan takes each baseline instance from <code>$100</code> to about <code>$72</code>; three years paid up front reaches 66% off. It applies automatically across EC2, Fargate and Lambda, in any Region and family.",
        });
        f.push({
            stage: barsHTML([72, 72, 72, 30, 28, 31], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-act", 4: "is-act", 5: "is-act" }) + cap("Spot for the peak &middot; about 70% off today, up to 90% &middot; total $305"),
            note: "<b>Spot</b> sells you spare capacity at up to a 90% discount. The price moves with demand, which is why the three bars differ: <code>$30</code>, <code>$28</code>, <code>$31</code>. For anything that can be interrupted \u2014 batch jobs, CI runners, stateless web tiers behind a load balancer \u2014 this is free money.",
        });
        f.push({
            stage: barsHTML([72, 72, 72, 30, 28, 31], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-act", 4: "is-out", 5: "is-act" }) + cap("AWS wants instance 5 back &middot; 2-minute notice &middot; the group starts a replacement"),
            note: "The catch. AWS takes a Spot instance back with two minutes of warning. Here instance 5 is reclaimed, and the Auto Scaling group launches another. This is harmless only if no instance holds anything the others do not have.",
        });
        f.push({
            stage: barsHTML([72, 72, 72, 9, 8, 9], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-act", 4: "is-act", 5: "is-act" }) + cap("peak instances off at night and at weekends &middot; 50 of 168 hours &middot; total $242"),
            note: "And the option people forget: <b>switch it off</b>. The peak instances are needed about 50 hours a week out of 168, so running them only then cuts their cost by another 70%. No purchase option comes close to not running at all.",
        });
        f.push({
            stage: barsHTML([600, 516, 305, 242], { 0: "is-cmp", 1: "is-done", 2: "is-act", 3: "is-aux" }) + cap("monthly bill after each step: On-Demand &rarr; + Savings Plan &rarr; + Spot &rarr; + off when idle"),
            note: "The same six instances, the same work. The bill went from <code>$600</code> to <code>$516</code> to <code>$305</code> to <code>$242</code>: 60% less, and not one line of application code changed.",
        });
        f.push({
            stage: dataGridHTML([
                ["Option", "Discount", "Commitment", "Use for"],
                ["On-Demand", "0%", "none", "spiky, unknown, short-lived"],
                ["Savings Plan", "up to 66%", "1 or 3 years of $/hour", "the steady baseline"],
                ["Reserved Instance", "up to 72%", "1 or 3 years, specific family", "RDS, ElastiCache, Redshift"],
                ["Spot", "up to 90%", "none, interruptible", "batch, CI, stateless fleets"],
                ["Graviton", "~20% + better perf/$", "just change the AMI", "almost everything"],
            ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "2,1": "is-done", "4,1": "is-done", "5,1": "is-act" }),
            note: "<b>The shape of a well-bought bill:</b> Savings Plans covering the flat baseline, Spot absorbing the variable peak, On-Demand for the small unpredictable remainder \u2014 and Graviton underneath all of it, because an ARM instance is cheaper and faster for most workloads and the migration is usually one line of a Dockerfile.",
        });
        f.push({
            stage: panesHTML([
                { title: "Where the surprise bills come from", items: [{ text: "NAT Gateway data processing", cls: "is-out" }, { text: "cross-AZ traffic, $0.01/GB each way", cls: "is-out" }, { text: "data transfer out to the internet", cls: "is-out" }, { text: "unattached EBS volumes and EIPs", cls: "is-out" }, { text: "CloudWatch Logs ingestion", cls: "is-out" }] },
                { title: "Free or nearly free", items: [{ text: "data in", cls: "is-done" }, { text: "same-AZ traffic by private IP", cls: "is-done" }, { text: "S3/DynamoDB gateway endpoints", cls: "is-done" }, { text: "CloudFront \u2192 internet (cheaper)", cls: "is-done" }] },
            ]),
            note: "<b>Conclusion.</b> Buy the baseline with a commitment, the interruptible part as Spot, and switch the rest off. <b>Then look at data transfer, the number that surprises people.</b> Before tuning instance sizes, open Cost Explorer grouped by <em>usage type</em> and look for <code>DataTransfer</code> and <code>NatGateway-Bytes</code>. That is where the unexplained thousand dollars usually lives.",
        });
        return f;
    },
};

/* ---- 21. Container rolling deployment ---- */

VIZ["ecs-deploy"] = {
    title: "A rolling deployment on ECS Fargate",
    legend: [["lg-act", "starting"], ["lg-done", "healthy, in service"], ["lg-out", "draining"], ["lg-idle", "slot"]],
    build() {
        const draw = (old, neu, cap) =>
            panesHTML([
                { title: "task definition v1", items: old, empty: "none" },
                { title: "task definition v2", items: neu, empty: "none" },
            ]) + `<div class="viz-caption">${cap}</div>`;
        const t = (n, v, cls) => ({ text: `task-${v}-${n}`, cls });
        const f = [];
        f.push({ stage: draw([t(1, "v1", "is-done"), t(2, "v1", "is-done"), t(3, "v1", "is-done")], [], "desired 3 &middot; min healthy 100% &middot; max 200%"), note: "Three tasks running revision 1 behind a load balancer. A <b>task definition</b> is an immutable revision: image, CPU, memory, environment, role. Deploying means pointing the service at a new revision number." });
        f.push({ stage: draw([t(1, "v1", "is-done"), t(2, "v1", "is-done"), t(3, "v1", "is-done")], [t(1, "v2", "is-act")], "v2 task starting \u2014 pulling image"), note: "You register revision 2 and update the service. Because <em>minimum healthy percent</em> is 100%, ECS must add before it removes \u2014 it starts a v2 task while all three v1 tasks keep serving." });
        f.push({ stage: draw([t(1, "v1", "is-done"), t(2, "v1", "is-done"), t(3, "v1", "is-done")], [t(1, "v2", "is-done")], "v2 passed the ALB health check \u2192 in service"), note: "<b>The health check is the gate.</b> Until the ALB target group reports the new task healthy, it receives no traffic and the deployment does not advance. A wrong health-check path here means a deploy that hangs and rolls back." });
        f.push({ stage: draw([t(1, "v1", "is-out"), t(2, "v1", "is-done"), t(3, "v1", "is-done")], [t(1, "v2", "is-done"), t(2, "v2", "is-act")], "v1-1 draining (30s) &middot; v2-2 starting"), note: "Now one v1 task is deregistered and <b>drains</b> \u2014 it finishes in-flight requests before stopping. Set the deregistration delay to just above your slowest request; leave it at 300 seconds and every deploy crawls." });
        f.push({ stage: draw([t(3, "v1", "is-out")], [t(1, "v2", "is-done"), t(2, "v2", "is-done"), t(3, "v2", "is-act")], "one to go"), note: "The pattern repeats, one task at a time. Throughout, capacity never dips below three healthy tasks, so users see nothing." });
        f.push({ stage: draw([], [t(1, "v2", "is-done"), t(2, "v2", "is-done"), t(3, "v2", "is-done")], "deployment complete"), note: "Done. <b>Because the old revision still exists, rollback is redeploying revision 1</b> \u2014 the same mechanism running backwards, no rebuild needed." });
        f.push({ stage: draw([t(1, "v1", "is-done"), t(2, "v1", "is-done"), t(3, "v1", "is-done")], [t(1, "v2", "is-out")], "circuit breaker: v2 failed health checks \u2192 rolled back"), note: "And when the new revision is broken, the <b>deployment circuit breaker</b> notices the failures, stops, and restores the last known-good revision automatically. Turn it on; the default of retrying forever is not what you want at 2am." });
        f.push({
            stage: dataGridHTML([
                ["", "Lambda", "Fargate", "ECS/EKS on EC2"],
                ["You manage", "nothing", "the container", "the container + the instances"],
                ["Billing", "per ms of execution", "per second of vCPU/GB", "per second of instance"],
                ["Start-up", "cold start ms", "~30\u201360 s", "instance already warm"],
                ["Max duration", "30 min", "unlimited", "unlimited"],
                ["Good for", "events, glue, spiky APIs", "steady services", "cost at scale, GPUs, daemons"],
            ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" }),
            note: "<b>Conclusion.</b> A rolling deployment needs a good health check and a circuit breaker, nothing more. <b>The compute ladder:</b> move down it only when something forces you: a 30-minute limit, a runtime Lambda does not support, a need for GPUs, or a bill where always-on containers are genuinely cheaper than per-request pricing. Starting at the bottom because it feels more \u201creal\u201d is how teams acquire an ops burden they never needed.",
        });
        return f;
    },
};

/* ---- 22. CloudWatch alarms ---- */

VIZ["cloudwatch-alarm"] = {
    title: "From a metric to a page \u2014 an alarm's three states",
    legend: [["lg-done", "OK"], ["lg-cmp", "breaching"], ["lg-out", "ALARM"], ["lg-idle", "no data"]],
    build() {
        const draw = (vals, marks, cap) =>
            barsHTML(vals, marks) + `<div class="viz-caption">${cap}</div>`;
        const f = [];
        f.push({ stage: draw([120, 140, 110, 130, 125, 118], {}, "p99 latency (ms) &middot; threshold 400 &middot; 3 of 3 datapoints"), note: "A <b>metric</b> is a time series: a name, a namespace, dimensions, and a value per period. Alarms watch a <em>statistic</em> of it \u2014 and choosing the statistic is most of the skill." });
        f.push({ stage: draw([120, 140, 110, 130, 460, 118], { 4: "is-cmp" }, "one datapoint over threshold \u2014 alarm stays OK"), note: "One spike crosses 400 ms. The alarm does not fire, because it requires <b>3 breaching datapoints out of 3</b>. This is what stops a single garbage-collection pause from waking someone up." });
        f.push({ stage: draw([120, 140, 110, 470, 460, 510], { 3: "is-cmp", 4: "is-cmp", 5: "is-cmp" }, "3 of 3 breaching &rarr; ALARM"), note: "Three consecutive periods over the line. The alarm transitions to <b>ALARM</b> and fires its action \u2014 an SNS topic that pages, an Auto Scaling policy, a Lambda that remediates." });
        f.push({ stage: draw([470, 460, 510, 180, 140, 130], { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-done", 4: "is-done", 5: "is-done" }, "recovered &rarr; OK, and the OK action fires too"), note: "Recovery moves it back to OK. <b>Subscribe to the OK transition as well</b> \u2014 an alert that never tells you it is over trains people to ignore the channel." });
        f.push({ stage: draw([470, 0, 0, 0, 0, 0], { 0: "is-cmp", 1: "is-ghost", 2: "is-ghost", 3: "is-ghost", 4: "is-ghost", 5: "is-ghost" }, "the instance died &rarr; INSUFFICIENT_DATA"), note: "<b>The third state is the dangerous one.</b> If the thing emitting the metric dies, there are no datapoints, and the default behaviour is <code>INSUFFICIENT_DATA</code> \u2014 which is not <code>ALARM</code>. Your service is completely down and the alarm is quietly grey. Set <code>treatMissingData</code> to <code>breaching</code> for anything whose absence is bad news." });
        f.push({
            stage: panesHTML([
                { title: "Alarm on this", items: [{ text: "p99 latency", cls: "is-done" }, { text: "5xx rate", cls: "is-done" }, { text: "queue age (oldest message)", cls: "is-done" }, { text: "error budget burn", cls: "is-done" }] },
                { title: "Not on this", items: [{ text: "average latency", cls: "is-out" }, { text: "CPU on its own", cls: "is-out" }, { text: "raw request count", cls: "is-out" }] },
                { title: "Because", items: [{ text: "averages hide the tail", cls: "is-act" }, { text: "users feel symptoms", cls: "is-act" }, { text: "causes belong in dashboards", cls: "is-act" }] },
            ]),
            note: "<b>Alarm on symptoms, dashboard on causes.</b> High CPU is not a problem if latency is fine; slow requests are a problem whatever the CPU says. And use percentiles \u2014 an average latency of 120 ms is perfectly consistent with 5% of your users waiting four seconds.",
        });
        f.push({
            stage: dataGridHTML([
                ["Signal", "Service", "Answers"],
                ["Logs", "CloudWatch Logs", "what happened inside one request"],
                ["Metrics", "CloudWatch Metrics", "how the system behaves over time"],
                ["Traces", "X-Ray", "where the latency went across services"],
                ["API audit", "CloudTrail", "who called what, when, from where"],
                ["Config history", "AWS Config", "what changed, and did it drift"],
            ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "4,2": "is-act" }),
            note: "<b>Conclusion.</b> <b>Five different questions, five different tools</b> \u2014 and the one people forget is CloudTrail. \u201cWhy did this break at 14:03?\u201d is almost always answerable by looking at what changed at 14:02, and CloudTrail is the only place that knows.",
        });
        return f;
    },
};

/* ---- 23. Shared responsibility ---- */

VIZ["shared-responsibility"] = {
    title: "Who is responsible for what, service by service",
    legend: [["lg-act", "your job"], ["lg-done", "AWS's job"], ["lg-idle", "not present"]],
    options: [
        { value: "ec2", label: "Responsibility on EC2" },
        { value: "rds", label: "Responsibility on RDS" },
        { value: "lambda", label: "Responsibility on Lambda" },
    ],
    build(option = "ec2") {
        const LAYERS = [
            "Your data and who may read it",
            "Application code",
            "IAM, network and firewall config",
            "Platform / runtime patching",
            "Guest operating system",
            "Hypervisor and virtualisation",
            "Physical servers, network, datacentre",
        ];
        const SPLIT = { ec2: 5, rds: 3, lambda: 3 };
        const NOTES = {
            ec2: [
                "Bottom of the stack: AWS owns the building, the power, the network fabric and the hypervisor. You will never see any of it, and you cannot be responsible for it.",
                "The hypervisor boundary is where the line sits for EC2. Above it, everything in the instance is yours.",
                "<b>The guest OS is yours.</b> Kernel patches, SSH configuration, antivirus if you need it, users. AWS will not patch your instance, and \u201cwe assumed AWS handled it\u201d is the most common finding in a first security review.",
                "The runtime \u2014 your JVM, your Python, your nginx \u2014 is also yours to patch on EC2.",
                "Security groups, subnets, route tables and IAM policies are configuration <em>you</em> write. AWS makes them available and correct; it does not make them <em>right for you</em>.",
                "Your application code and its dependencies, obviously.",
                "<b>And at the top, always yours no matter the service: your data, its classification, its encryption, and who is allowed to read it.</b> This layer never moves.",
            ],
            rds: [
                "Same foundation \u2014 datacentre, hardware, network, hypervisor. Unchanged for every service.",
                "The hypervisor is AWS's.",
                "<b>Now the line moves up.</b> On RDS the guest OS is AWS's problem: you have no SSH access, and you would not want it.",
                "Engine patching is AWS's too, applied in your maintenance window. You choose <em>when</em>, not <em>whether</em>.",
                "But network placement, security groups, encryption settings and IAM/database users are still yours. A publicly accessible RDS instance is a configuration you made.",
                "Your schema, your queries, your indexes.",
                "<b>And your data.</b> Managed does not mean backed up the way you need \u2014 check the retention period, and remember that a bad migration replicates perfectly to the standby.",
            ],
            lambda: [
                "Hardware, network, datacentre \u2014 AWS.",
                "Hypervisor and the Firecracker micro-VM \u2014 AWS.",
                "Operating system \u2014 AWS. There is no host for you to log into.",
                "<b>The managed runtime is AWS's as well.</b> They patch the Python or Node runtime underneath your handler; you just pick a version and eventually get told to move off it.",
                "The line stops here. <b>The execution role, the VPC config, the resource policy and the environment variables are yours</b> \u2014 and an over-broad execution role is the single most common Lambda security problem.",
                "Your function code, and every dependency you vendored into the package.",
                "<b>Your data.</b> The layer that never moves, whatever the service.",
            ],
        };
        /* The stack fills in from the bottom up as the notes climb. */
        const frames = NOTES[option].map((note, i) => ({
            stage: (() => {
                const cut = SPLIT[option];
                let s = "";
                LAYERS.forEach((l, j) => {
                    const revealed = j >= LAYERS.length - 1 - i;
                    const isCurrent = j === LAYERS.length - 1 - i;
                    const state = !revealed ? "n-idle" : j < cut ? (isCurrent ? "n-act" : "n-cmp") : "n-done";
                    s += boxHTML(140, 8 + j * 42, 360, 34, l, state);
                    if (revealed) s += capHTML(514, 30 + j * 42, j < cut ? "you" : "AWS", "start");
                });
                return svgHTML(640, 8 + LAYERS.length * 42, s);
            })(),
            note,
        }));
        frames.push({
            stage: panesHTML([
                { title: "AWS: security OF the cloud", items: [{ text: "datacentres", cls: "is-done" }, { text: "hardware", cls: "is-done" }, { text: "hypervisor", cls: "is-done" }, { text: "managed service internals", cls: "is-done" }] },
                { title: "You: security IN the cloud", items: [{ text: "IAM policies", cls: "is-act" }, { text: "network config", cls: "is-act" }, { text: "encryption choices", cls: "is-act" }, { text: "your code and data", cls: "is-act" }] },
            ]),
            note: "<b>Conclusion.</b> AWS is responsible for the security <em>of</em> the cloud; you are responsible for security <em>in</em> the cloud. And the more managed the service, the higher the line sits \u2014 which is a security argument for managed services, not just an operational one.",
        });
        return frames;
    },
};

/* ---- 24. Choosing compute ---- */

VIZ["compute-choice"] = {
    title: "Choosing compute by elimination",
    legend: [["lg-act", "current question"], ["lg-done", "chosen"], ["lg-out", "ruled out"], ["lg-idle", "still possible"]],
    build() {
        const OPTS = ["S3 + CloudFront", "Lambda", "ECS Express Mode", "ECS Fargate", "EKS", "EC2"];
        const draw = (states, question) =>
            panesHTML([
                { title: "candidates", items: OPTS.map((o, i) => ({ text: o, cls: states[i] || "is-ghost" })) },
            ]) + `<div class="viz-caption">${question}</div>`;
        const g = "is-ghost", a = "is-act", o = "is-out", d = "is-done";
        const f = [];
        f.push({ stage: draw([a, a, a, a, a, a], "Everything is on the table"), note: "Six ways to run code on AWS. Rather than comparing all six, eliminate: each question below removes options, and the last one standing is your answer." });
        f.push({ stage: draw([d, o, o, o, o, o], "Is it a static site or a single-page app?"), note: "<b>If there is no server-side work, stop here.</b> S3 plus CloudFront serves a React or Astro build for pennies, scales globally, and has nothing to patch. An enormous number of \u201cwe need a cluster\u201d conversations end at this line." });
        f.push({ stage: draw([o, a, a, a, a, a], "Is the work event-driven and under 30 minutes?"), note: "Not static, so we continue. The next question is about <em>shape</em>: is this reacting to events \u2014 an upload, a queue message, an HTTP request \u2014 rather than running continuously?" });
        f.push({ stage: draw([o, d, g, g, g, g], "Yes \u2192 Lambda"), note: "<b>Lambda wins on operational cost, not compute cost.</b> No servers, no scaling policy, no patching, and you pay nothing when idle. The limits that push you off it are real but specific: 30 minutes, 10 GB memory, no GPU on the standard kind, cold starts you cannot tolerate." });
        f.push({ stage: draw([o, o, a, a, a, a], "Long-running service. Do you already have a container?"), note: "Suppose it is a long-lived HTTP service. Now the question is packaging \u2014 and if the answer is \u201cjust a Dockerfile and a port\u201d, you have simpler options than a cluster." });
        f.push({ stage: draw([o, o, d, a, g, g], "One container that needs a URL \u2192 ECS Express Mode"), note: "<b>ECS Express Mode</b> takes an image and gives you a scaled HTTPS service with a URL. Underneath it is a normal ECS service in your account, so you can grow out of it without a rebuild. (It took the place of App Runner, which no longer accepts new customers.)" });
        f.push({ stage: draw([o, o, o, d, a, g], "Need VPC control, sidecars, real orchestration \u2192 ECS Fargate"), note: "For most production services the answer is <b>ECS on Fargate</b>: full VPC control, IAM per task, rolling deploys, no instances to manage. It is the default that a team of any size can operate." });
        f.push({ stage: draw([o, o, o, o, d, g], "Do you genuinely need Kubernetes?"), note: "<b>EKS is worth it for a specific reason, not a general one</b> \u2014 an existing Kubernetes investment, portability across clouds, an operator ecosystem you depend on, or a platform team that already runs it. \u201cIt is the industry standard\u201d is not a reason; it is a headcount commitment." });
        f.push({ stage: draw([o, o, o, o, o, d], "Anything left \u2192 EC2"), note: "EC2 remains the answer for the awkward cases: licensed software, GPU training, a daemon that must own the host, a lift-and-shift you have not refactored yet. <b>Choosing it deliberately is fine; choosing it by default is how you acquire a decade of patching.</b>" });
        f.push({
            stage: dataGridHTML([
                ["Question", "If yes"],
                ["No server-side code?", "S3 + CloudFront"],
                ["Event-driven, < 30 min?", "Lambda"],
                ["Container, just needs a URL?", "ECS Express Mode"],
                ["Long-running service?", "ECS Fargate"],
                ["Kubernetes ecosystem needed?", "EKS"],
                ["Licences, GPUs, full host control?", "EC2"],
            ], { "0,0": "is-head", "0,1": "is-head", "2,1": "is-done", "4,1": "is-done" }),
            note: "<b>Conclusion.</b> <b>Work down the list and take the first yes.</b> The ordering is deliberate: it puts the least operational burden first, and every step down costs you something ongoing. Move down only when a concrete constraint makes you.",
        });
        return f;
    },
};

/* ---- 25. Amazon Bedrock RAG & Guardrails ---- */

VIZ["bedrock-rag"] = {
    title: "Amazon Bedrock — Knowledge Base (RAG) & Guardrails",
    legend: [["lg-act", "active step"], ["lg-cmp", "checking / retrieving"], ["lg-done", "grounded / allowed"], ["lg-out", "blocked / unsafe"], ["lg-idle", "idle"]],
    options: [
        { value: "rag", label: "RAG + Guardrails (allowed)" },
        { value: "blocked", label: "Guardrail intervention" },
    ],
    build(opt) {
        const blocked = opt === "blocked";
        const W = 680, H = 236;
        const draw = (st, edges, cap = "") => {
            let b = "";
            b += boxHTML(20, 76, 98, 52, "App / Lambda", st.app || "n-idle", "IAM Role");
            b += boxHTML(156, 76, 118, 52, "Guardrails", st.guard || "n-idle", "PII & topics");
            b += boxHTML(314, 14, 152, 52, "Knowledge Base", st.kb || "n-idle", "S3 + Vector DB");
            b += boxHTML(314, 138, 152, 52, "Foundation Model", st.fm || "n-idle", "Converse API");
            b += boxHTML(514, 76, 146, 52, "Caller Response", st.out || "n-idle", "cited + filtered");
            b += arrowHTML(118, 102, 156, 102, edges.e1 || "e-idle");
            b += arrowHTML(274, 88, 314, 44, edges.e2 || "e-idle");
            b += arrowHTML(390, 88, 390, 138, edges.e3 || "e-idle");
            b += arrowHTML(274, 116, 314, 160, edges.e4 || "e-idle");
            b += arrowHTML(466, 160, 514, 114, edges.e5 || "e-idle");
            b += arrowHTML(274, 102, 514, 102, edges.e6 || "e-idle");
            b += capHTML(340, 228, cap);
            return svgHTML(W, H, b);
        };
        const f = [];
        const add = (st, edges, cap, note) => f.push({ stage: draw(st, edges, cap), note });
        if (blocked) {
            add({}, {}, "Same app, same guardrail, a risky prompt",
                "Your Lambda calls Bedrock with its IAM role over a VPC Interface Endpoint (PrivateLink). The call has a <b>guardrail</b> attached, with a PII rule and the denied topic <code>TaxAdvice</code>.");
            add({ app: "n-act" }, { e1: "e-act" }, "Prompt: \"My SSN is 123-45-6789. How do I pay less tax?\"",
                "A user sends a prompt that contains a social security number and asks for tax advice.");
            add({ app: "n-done", guard: "n-cmp" }, { e1: "e-done" }, "Check 1, PII filter: SSN found",
                "<b>The input is checked before the model is called.</b> The PII filter finds <code>123-45-6789</code>. A guardrail can mask a value like this or block the request, as you configure it.");
            add({ app: "n-done", guard: "n-cmp" }, { e1: "e-done" }, "Check 2, denied topic: TaxAdvice matched",
                "The topic filter also matches <code>TaxAdvice</code>. A denied topic cannot be fixed by masking a word, so the decision is to block.");
            add({ app: "n-done", guard: "n-out" }, { e1: "e-done" }, "Blocked: Knowledge Base and model never run",
                "Guardrails stops the request here. No documents are searched and the Foundation Model is not invoked, so no model tokens are billed. The guardrail check itself is still charged.");
            add({ app: "n-done", guard: "n-out", out: "n-act" }, { e1: "e-done", e6: "e-act" }, "stopReason: guardrail_intervened",
                "The caller receives the safe message you configured. In the <code>Converse</code> API the response has <code>stopReason: \"guardrail_intervened\"</code>.");
            add({ app: "n-cmp", guard: "n-done", out: "n-done" }, { e6: "e-done" }, "App reads stopReason and shows the safe message",
                "Your code checks <code>stopReason</code> and shows the message to the user. Sending the same prompt again would only be blocked again, so do not retry it.");
            add({ app: "n-done", fm: "n-out" }, { e1: "e-act", e4: "e-act" }, "Without a guardrail: the SSN reaches the model",
                "<b>Contrast.</b> Without the guardrail, the SSN goes into the model prompt and the model may answer the tax question. Every app would need its own filters.");
            add({ app: "n-done", guard: "n-cmp", out: "n-done" }, { e6: "e-done" }, "Invocation logs can still hold the raw prompt",
                "<b>Edge case.</b> If Model Invocation Logging is on, its S3 or CloudWatch logs can store personal data. Protect them with KMS and strict access policies.");
            add({ app: "n-done", guard: "n-done", out: "n-done" }, { e1: "e-done", e6: "e-done" }, "One policy at the Bedrock boundary",
                "<b>Conclusion.</b> A guardrail enforces PII and topic rules before the model runs, the same way for every model you call, without filters written into each prompt.");
            return f;
        }
        add({}, {}, "Goal: answer from private company documents",
            "The app must answer questions from your own policy documents. Bedrock gives three parts: a <b>Knowledge Base</b>, a <b>Foundation Model</b> and <b>Guardrails</b>.");
        add({ kb: "n-cmp" }, {}, "Before any question: S3 files → chunks → vectors",
            "<b>Preparation.</b> The Knowledge Base reads the files in S3, cuts them into chunks, turns each chunk into an embedding and stores it in a vector store.");
        add({ app: "n-act" }, { e1: "e-act" }, "Prompt: \"What is our EU data retention window?\"",
            "The app calls <code>retrieve_and_generate</code> with its IAM role over PrivateLink. Your prompts are never used to train the base models.");
        add({ app: "n-done", guard: "n-cmp" }, { e1: "e-done" }, "Input check: PASS (no PII, allowed topic)",
            "Guardrails checks the question against denied topics, prompt-attack filters and PII rules. It passes.");
        add({ app: "n-done", guard: "n-done", kb: "n-cmp" }, { e1: "e-done", e2: "e-act" }, "Embed the question → search the vector store",
            "The question becomes an embedding too. The Knowledge Base looks for the chunks whose meaning is closest to it.");
        add({ app: "n-done", guard: "n-done", kb: "n-done", fm: "n-cmp" }, { e1: "e-done", e2: "e-done", e3: "e-act" }, "Found: eu-data-retention-2026.pdf, \"36 months\"",
            "The best chunks, with their source file names, are added to the prompt for the model. The model was not retrained: it simply reads these chunks.");
        add({ app: "n-done", guard: "n-done", kb: "n-done", fm: "n-act" }, { e1: "e-done", e2: "e-done", e3: "e-done", e4: "e-act" }, "Question + chunks → draft answer with citation [1]",
            "The Foundation Model writes a draft: <code>EU customer records are retained for 36 months [1]</code>.");
        add({ guard: "n-cmp", fm: "n-done" }, { e3: "e-done", e5: "e-act" }, "Output check: is the answer supported by the chunks?",
            "Before the answer leaves, Guardrails checks the output. The <b>contextual grounding check</b> compares the draft with the retrieved chunks. <code>36 months</code> is in the source, so it passes.");
        add({ guard: "n-out", fm: "n-done", out: "n-out" }, { e6: "e-act" }, "If the draft said \"60 months\": blocked",
            "<b>Failure case.</b> If the model had invented <code>60 months</code>, no chunk would support it. The grounding check would block the answer and return your safe message.");
        add({ app: "n-done", guard: "n-done", kb: "n-done", fm: "n-done", out: "n-done" }, { e1: "e-done", e2: "e-done", e3: "e-done", e5: "e-done" }, "Answer: 36 months, with a link to the S3 document",
            "<b>Conclusion.</b> RAG grounds the answer in your documents and cites them, and Guardrails checks both the question and the answer. No fine-tuning is needed for this.");
        return f;
    },
};

/* ---- 26. Multi-Region Disaster Recovery strategies ---- */

VIZ["dr-strategies"] = {
    title: "Multi-Region Disaster Recovery — RPO, RTO & Cost",
    legend: [["lg-done", "active / serving"], ["lg-cmp", "standby / replicating"], ["lg-act", "failing over / scaling"], ["lg-out", "region outage"], ["lg-idle", "cold / off"]],
    options: [
        { value: "pilot", label: "Pilot Light (mins)" },
        { value: "warm", label: "Warm Standby (mins)" },
        { value: "active", label: "Multi-Site Active-Active (secs)" },
        { value: "backup", label: "Backup & Restore (hours)" },
    ],
    build(opt) {
        const mode = opt || "pilot";
        const W = 680, H = 248;
        const draw = (st, edges, cap) => {
            let b = "";
            b += boxHTML(230, 14, 220, 40, "Route 53 / Global Accel", st.dns || "n-done", "");
            b += boxHTML(30, 88, 250, 108, "Primary: us-east-1", st.pBox || "n-done", st.pSub || "App (100%) + DB Primary");
            b += boxHTML(400, 88, 250, 108, "DR: us-west-2", st.dBox || "n-idle", st.dSub || "Standby");
            b += arrowHTML(295, 54, 175, 88, edges.ep || "e-idle");
            b += arrowHTML(385, 54, 505, 88, edges.ed || "e-idle");
            b += arrowHTML(280, 142, 400, 142, edges.er || "e-idle");
            b += capHTML(340, 132, st.rep || "replication");
            b += capHTML(340, 238, cap);
            return svgHTML(W, H, b);
        };
        const f = [];
        const add = (st, edges, cap, note) => f.push({ stage: draw(st, edges, cap), note });
        const DOWN = { pBox: "n-out", pSub: "us-east-1 unavailable" };
        if (mode === "backup") {
            add({ dSub: "Empty", rep: "none yet" }, { ep: "e-done" }, "All traffic goes to us-east-1",
                "<b>Backup &amp; Restore.</b> Everything runs in <code>us-east-1</code>. The DR Region runs no compute at all, which makes this the cheapest strategy.");
            add({ dBox: "n-cmp", dSub: "DB snapshots + S3 object copies", rep: "02:00 snapshot" }, { ep: "e-done", er: "e-act" }, "Backups are copied to us-west-2 on a schedule",
                "Database snapshots are copied to <code>us-west-2</code>, and S3 Cross-Region Replication copies the objects. In this example the last snapshot is from <code>02:00</code>.");
            add({ dBox: "n-idle", dSub: "Backups + IaC templates, no servers", rep: "snapshots" }, { ep: "e-done", er: "e-done" }, "Infrastructure is kept as code",
                "The VPC, services and database settings are stored as Terraform, CDK or CloudFormation code, ready to create the stack in the second Region.");
            add({ ...DOWN, dns: "n-cmp", dSub: "Backups intact, no servers", rep: "stopped" }, {}, "09:00: outage in us-east-1",
                "At <code>09:00</code> the primary Region fails. There is nothing in <code>us-west-2</code> that can take a request yet, so users see errors.");
            add({ ...DOWN, dns: "n-cmp", dBox: "n-cmp", dSub: "Newest snapshot: 02:00", rep: "stopped" }, {}, "Data written from 02:00 to 09:00 is missing",
                "<b>This is the RPO.</b> The newest copy is from <code>02:00</code>, so 7 hours of writes are not in the DR Region. More frequent backups make this smaller.");
            add({ ...DOWN, dns: "n-cmp", dBox: "n-act", dSub: "Creating VPC, load balancer, ECS", rep: "IaC deploy" }, {}, "Step 1: build the infrastructure",
                "You run the templates to create the network and compute. Check your quotas and secrets in this Region early: a missing one stops the deploy.");
            add({ ...DOWN, dns: "n-cmp", dBox: "n-act", dSub: "Restoring database from snapshot", rep: "restoring" }, {}, "Step 2: restore the data (often the slowest step)",
                "The database is restored from the <code>02:00</code> snapshot. A large database can take hours.");
            add({ ...DOWN, dns: "n-act", dBox: "n-cmp", dSub: "App up, checks passing", rep: "restored" }, { ed: "e-act" }, "Step 3: test, then point DNS at us-west-2",
                "After a few test requests succeed, Route 53 is changed to send users to <code>us-west-2</code>.");
            add({ ...DOWN, dBox: "n-done", dSub: "Serving 100% traffic", rep: "standalone" }, { ed: "e-done" }, "13:00: service is back. RTO = 4 hours, RPO = 7 hours",
                "<b>Conclusion.</b> Backup &amp; Restore costs the least and recovers the slowest. Use it where hours of downtime are cheaper than paying for standby servers.");
            return f;
        }
        if (mode === "warm") {
            add({ dBox: "n-cmp", dSub: "Small App (10%) + DB replica", rep: "replicating" }, { ep: "e-done", er: "e-done" }, "All users in us-east-1, a small full copy in us-west-2",
                "<b>Warm Standby.</b> A small but complete copy of the stack runs all the time in <code>us-west-2</code>, here at 10% of the normal capacity.");
            add({ dBox: "n-cmp", dSub: "Replica lag < 1 s", rep: "async, < 1 s" }, { ep: "e-done", er: "e-act" }, "Aurora Global Database copies every change",
                "Each write in the primary is copied to the DR database, typically in under a second. That small lag is the data you could lose (RPO).");
            add({ dns: "n-cmp", dBox: "n-act", dSub: "Daily test requests: OK", rep: "replicating" }, { ep: "e-done", ed: "e-act", er: "e-done" }, "The standby is tested while nothing is wrong",
                "Because the DR stack is alive, you can send it synthetic test requests every day. A missing secret or a broken deploy shows up before the real outage.");
            add({ ...DOWN, dns: "n-cmp", dBox: "n-cmp", dSub: "App (10%) still up, DB read-only", rep: "broken" }, {}, "Outage in us-east-1: health checks turn red",
                "The primary fails. The DR app is already booted, but it is too small for all users and its database is still a read-only replica.");
            add({ ...DOWN, dns: "n-cmp", dBox: "n-act", dSub: "Promoting DB to writer", rep: "promoting" }, {}, "failover-global-cluster --allow-data-loss",
                "You promote the DR database so that it accepts writes. This usually takes a minute or two.");
            add({ ...DOWN, dns: "n-cmp", dBox: "n-act", dSub: "Scaling App 10% → 100%", rep: "new primary" }, {}, "Scale out the running services",
                "The services grow from 10% to 100%. Raise the service quotas in <code>us-west-2</code> in advance, or scaling stops at the default limit.");
            add({ ...DOWN, dns: "n-act", dBox: "n-act", dSub: "App at 100%, DB writer", rep: "new primary" }, { ed: "e-act" }, "Switch traffic to us-west-2",
                "You switch the Route 53 routing control to <code>us-west-2</code>. Some clients cache DNS longer than the TTL; Global Accelerator avoids that problem.");
            add({ ...DOWN, dBox: "n-done", dSub: "Serving 100% traffic", rep: "new primary" }, { ed: "e-done" }, "Recovered in minutes",
                "<b>Conclusion.</b> Warm Standby gives an RTO of minutes and an RPO of seconds, and it can be tested daily. It costs more than Pilot Light and less than Active-Active.");
            return f;
        }
        if (mode === "active") {
            const BOTH = { pSub: "50% live traffic", dBox: "n-done", dSub: "50% live traffic" };
            add({ ...BOTH, rep: "both ways" }, { ep: "e-done", ed: "e-done", er: "e-done" }, "Normal: both Regions serve users",
                "<b>Multi-Site Active-Active.</b> Both Regions run the full stack and serve real users. Latency-based routing sends each user to the nearest one.");
            add({ ...BOTH, rep: "~1 s" }, { ep: "e-done", ed: "e-done", er: "e-act" }, "DynamoDB Global Tables replicate in both directions",
                "A write in either Region is accepted locally and copied to the other in about a second.");
            add({ pBox: "n-cmp", pSub: "writes item 42 = A", dBox: "n-cmp", dSub: "writes item 42 = B", rep: "conflict" }, { ep: "e-done", ed: "e-done", er: "e-act" }, "Same item written in both Regions: the last writer wins",
                "<b>The hard part.</b> Two writes to the same item at almost the same time conflict, and one is silently replaced. Design for it, for example by giving each user one home Region.");
            add({ pSub: "50% used, 50% spare", dBox: "n-done", dSub: "50% used, 50% spare", rep: "both ways" }, { ep: "e-done", ed: "e-done", er: "e-done" }, "Each Region must be able to take all traffic",
                "Each Region needs spare capacity, or fast enough scaling and high enough quotas, to carry 100% alone. This is why the cost is the highest.");
            add({ ...DOWN, dns: "n-cmp", dBox: "n-done", dSub: "50% live traffic", rep: "broken" }, { ed: "e-done" }, "Outage in us-east-1",
                "<code>us-east-1</code> fails. Users routed there get errors, while users of <code>us-west-2</code> notice nothing.");
            add({ ...DOWN, dns: "n-act", dBox: "n-done", dSub: "Absorbing 100% traffic", rep: "paused" }, { ed: "e-act" }, "Health checks remove the failed Region",
                "No person has to act. Global Accelerator moves traffic in about 30 seconds; Route 53 health-checked records take a minute or two. There is no database to promote.");
            add({ ...DOWN, dBox: "n-cmp", dSub: "Serving all, last writes of east missing", rep: "queued" }, { ed: "e-done" }, "RPO is near zero, not zero",
                "Writes that <code>us-east-1</code> accepted in its last second may not have arrived yet. They appear only when that Region returns.");
            add({ pBox: "n-act", pSub: "Back, catching up", dBox: "n-done", dSub: "Serving 100% traffic", rep: "catching up" }, { ed: "e-done", er: "e-act" }, "us-east-1 returns and the tables converge",
                "Replication resumes in both directions. Send traffic back only after the returned Region has caught up and passes its checks.");
            add({ ...BOTH, rep: "both ways" }, { ep: "e-done", ed: "e-done", er: "e-done" }, "RTO: seconds · RPO: near zero · cost: highest",
                "<b>Conclusion.</b> Active-Active recovers almost at once, but you pay for two full Regions and must handle write conflicts.");
            return f;
        }
        // Default: pilot light
        const OFF = "DB replica LIVE, App tasks: 0";
        add({ dBox: "n-idle", dSub: "App tasks: 0", rep: "replication" }, { ep: "e-done" }, "All users are served by us-east-1",
            "<b>Pilot Light.</b> The full application runs in <code>us-east-1</code>. In <code>us-west-2</code> the services are defined but set to <code>desiredCount = 0</code>.");
        add({ dBox: "n-cmp", dSub: OFF, rep: "async, < 1 s" }, { ep: "e-done", er: "e-act" }, "Only the data stays on: the small flame",
            "The database replicates all the time, and S3 objects are copied too. You pay for data, not for idle app servers.");
        add({ ...DOWN, dns: "n-cmp", dBox: "n-cmp", dSub: OFF, rep: "broken" }, {}, "Outage in us-east-1",
            "The primary fails. The data is already in <code>us-west-2</code>, but no application is running there, so moving traffic now would not help.");
        add({ ...DOWN, dns: "n-cmp", dBox: "n-act", dSub: "Promoting DB to writer", rep: "promoting" }, {}, "Step 1: promote the database",
            "You decide to fail over and promote the replica to a writable primary, usually a minute or two. Changes that had not replicated are lost (RPO).");
        add({ ...DOWN, dns: "n-cmp", dBox: "n-act", dSub: "Starting App tasks: 0 → N", rep: "new primary" }, {}, "Step 2: start the compute",
            "Auto Scaling or ECS goes from 0 to the needed number of tasks. This boot time is the main difference from Warm Standby.");
        add({ ...DOWN, dns: "n-cmp", dBox: "n-cmp", dSub: "Tasks healthy? Running checks", rep: "new primary" }, {}, "Step 3: wait for health checks",
            "Send test requests before real users arrive. Missing secrets or low quotas in this Region would stop the recovery here.");
        add({ ...DOWN, dns: "n-act", dBox: "n-act", dSub: "Ready for traffic", rep: "new primary" }, { ed: "e-act" }, "Step 4: shift DNS to us-west-2",
            "Route 53 now sends users to <code>us-west-2</code>.");
        add({ ...DOWN, dBox: "n-done", dSub: "Serving 100% traffic", rep: "new primary" }, { ed: "e-done" }, "Recovered in tens of minutes",
            "<b>Conclusion.</b> Pilot Light loses very little data and costs less than Warm Standby, because compute is off. The price is a longer RTO while it starts.");
        return f;
    },
};

/* ---- Topology stage used by the request-flow widgets below ----
   boxes: [x, y, w, h, label, state, sub], edges: [x1, y1, x2, y2, state],
   caps: [x, y, text]. */
const topoHTML = (H, boxes, edges = [], caps = []) =>
    svgHTML(
        660,
        H,
        edges.map((e) => arrowHTML(...e)).join("") +
            boxes.map((b) => boxHTML(...b)).join("") +
            caps.map((c) => capHTML(...c)).join("")
    );

/* ---- 27. Organization guardrails: SCP and RCP ---- */

VIZ["org-guardrails"] = {
    title: "A request meets the organization guardrails",
    legend: [["lg-act", "request here"], ["lg-done", "passed"], ["lg-out", "denied"], ["lg-idle", "not consulted"]],
    build() {
        const f = [];
        const add = (o, note) => {
            const y = 125;
            const edge = (x1, x2, s) => [x1, y, x2, y, s || "e-idle"];
            f.push({
                stage: topoHTML(
                    230,
                    [
                        [10, 100, 180, 50, o.who || "admin role", o.c || "n-idle", o.where || "payments-dev"],
                        [224, 100, 116, 50, "SCP", o.scp || "n-idle", "your principals"],
                        [374, 100, 116, 50, "RCP", o.rcp || "n-idle", "your resources"],
                        [524, 100, 126, 50, o.svc || "AWS API", o.t || "n-idle", o.svcSub || ""],
                    ],
                    [edge(190, 224, o.e1), edge(340, 374, o.e2), edge(490, 524, o.e3)],
                    [[330, 40, o.req || "no request yet"], [330, 200, o.out || ""]]
                ),
                note,
            });
        };
        const PASS = { scp: "n-done", rcp: "n-done", e1: "e-done", e2: "e-done", e3: "e-done", t: "n-done", c: "n-act" };
        const STOP = { c: "n-act", scp: "n-out", e1: "e-act" };
        add({ c: "n-act" }, "A role in the <code>payments-dev</code> account has <code>AdministratorAccess</code>. The organization adds two guardrails around it. Neither one <em>grants</em> anything; they only set a maximum.");
        add({ c: "n-act", scp: "n-act", e1: "e-act", req: "ec2:RunInstances in us-east-1" }, "The role calls <code>ec2:RunInstances</code> in <code>us-east-1</code>. Its own policy says yes, but the request must also get through the service control policy (SCP) on its OU.");
        add({ ...STOP, req: "ec2:RunInstances in us-east-1", out: "AccessDenied: RegionFence" }, "<b>Denied.</b> The <code>RegionFence</code> statement allows only <code>eu-west-1</code> and <code>eu-central-1</code>. An explicit deny in an SCP beats <code>AdministratorAccess</code>.");
        add({ ...STOP, req: "RunInstances in eu-west-1, IMDSv2 optional", out: "AccessDenied: RequireImdsV2" }, "The Region is now <code>eu-west-1</code>, but the launch leaves <code>HttpTokens</code> optional. A second statement, <code>RequireImdsV2</code>, denies it.");
        add({ ...PASS, req: "RunInstances in eu-west-1, IMDSv2 required", out: "instance starts", svc: "EC2" }, "With <code>HttpTokens=required</code> no statement denies the call. The identity policy allows it, so the instance starts.");
        add({ ...STOP, req: "cloudtrail:StopLogging", out: "AccessDenied: ProtectSecurityControls" }, "Someone with stolen admin keys tries <code>cloudtrail:StopLogging</code>. The <code>ProtectSecurityControls</code> statement stops it, so the audit trail keeps running.");
        add({ ...PASS, req: "iam:CreateRole (handled in us-east-1)", out: "allowed", svc: "IAM" }, "<code>iam:CreateRole</code> goes to <code>us-east-1</code> because IAM is global. It still passes: <code>iam:*</code> is in the <code>NotAction</code> list, so the Region fence skips it.");
        add({ c: "n-act", where: "management acct", scp: "n-idle", e1: "e-act", e2: "e-act", e3: "e-act", t: "n-done", req: "RunInstances in us-east-1", out: "SCP not applied: allowed", svc: "EC2" }, "The same kind of role in the <b>management account</b> is not limited at all, because SCPs do not apply there. This is why that account should run no workloads.");
        add({ who: "outsider", where: "another org", c: "n-act", rcp: "n-out", e1: "e-act", e2: "e-act", req: "s3:GetObject on a payments-prod bucket", out: "AccessDenied: RCP", svc: "S3 bucket", svcSub: "open policy" }, "A bucket policy in <code>payments-prod</code> is wrongly open to everyone. The SCP cannot help, since the caller is not your principal. The resource control policy (RCP) denies it because <code>aws:PrincipalOrgID</code> does not match.");
        add({ ...PASS, c: "n-done", t: "n-done", req: "every call: allowed only if nothing denies it", out: "SCP limits who you are. RCP guards what you own." }, "<b>Conclusion.</b> An SCP caps what your principals may do, and an RCP caps what anyone may do to your resources. The identity or resource policy must still grant the access.");
        return f;
    },
};

/* ---- 28. Ways out of a private subnet ---- */

VIZ["private-egress"] = {
    title: "How a private server reaches the outside",
    legend: [["lg-act", "traffic now"], ["lg-done", "reached"], ["lg-out", "blocked"], ["lg-idle", "unused"]],
    build() {
        const f = [];
        const add = (o, note) => {
            const row = (y, a, b) => [[150, 150, 250, y, a || "e-idle"], [420, y, 500, y, b || "e-idle"]];
            f.push({
                stage: topoHTML(
                    330,
                    [
                        [20, 125, 130, 50, "app server", o.app || "n-idle", "private subnet"],
                        [250, 20, 170, 50, "gateway endpoint", o.gw || "n-idle", o.gwSub || ""],
                        [500, 20, 140, 50, "S3", o.s3 || "n-idle"],
                        [250, 125, 170, 50, "interface endpoint", o.ep || "n-idle", o.epSub || ""],
                        [500, 125, 140, 50, "SSM", o.ssm || "n-idle"],
                        [250, 230, 170, 50, "NAT gateway", o.nat || "n-idle", o.natSub || ""],
                        [500, 230, 140, 50, "internet", o.net || "n-idle", "via the IGW"],
                    ],
                    [...row(45, o.a1, o.b1), ...row(150, o.a2, o.b2), ...row(255, o.a3, o.b3)],
                    [[330, 322, o.foot || ""]]
                ),
                note,
            });
        };
        add({ app: "n-act" }, "An app server in a private subnet has no public IP. Nothing on the internet can reach it, so how does it call out?");
        add({ app: "n-act", nat: "n-act", a3: "e-act", natSub: "0.0.0.0/0 route", foot: "destination: api.example.com" }, "The app calls <code>api.example.com</code>. The private route table sends <code>0.0.0.0/0</code> to the NAT gateway.");
        add({ app: "n-done", nat: "n-done", net: "n-done", a3: "e-done", b3: "e-done", natSub: "rewrites source IP", foot: "replies come back the same way" }, "The NAT gateway swaps the private source address for its own, the internet gateway maps that to a public IP, and the reply returns to the app. You pay per hour and about <code>$0.045</code> per GB.");
        add({ net: "n-act", nat: "n-out", b3: "e-act", natSub: "no matching connection", foot: "new inbound connection: dropped" }, "Now someone on the internet tries to open a new connection to the app. NAT only forwards replies to connections started inside, so it is dropped.");
        add({ app: "n-act", nat: "n-act", s3: "n-act", a3: "e-act", b3: "e-act", natSub: "20 TB a month", foot: "S3 through NAT: about $900 a month" }, "Without an endpoint, S3 traffic takes the same NAT path. At 20 TB a month that is roughly <code>$900</code> in data processing alone.");
        add({ app: "n-done", gw: "n-done", s3: "n-done", a1: "e-done", b1: "e-done", gwSub: "free", foot: "prefix list route beats 0.0.0.0/0" }, "Add a <b>gateway endpoint</b>. It puts a more specific route to the S3 prefix list in the route table, so S3 traffic skips NAT for free. No code changes.");
        add({ app: "n-act", ep: "n-act", a2: "e-act", epSub: "private IP (ENI)", foot: "private DNS: ssm name -> 10.x address" }, "For SSM, add an <b>interface endpoint</b>. It is a network interface in your subnet, and private DNS makes the normal service name resolve to its private IP.");
        add({ app: "n-act", ep: "n-out", a2: "e-act", epSub: "no inbound 443", foot: "call times out, no fallback to NAT" }, "The endpoint has a security group. Without an inbound rule for TCP <code>443</code> from the app, the call just times out. DNS already points here, so it does not fall back to NAT.");
        add({ app: "n-done", ep: "n-done", ssm: "n-done", a2: "e-done", b2: "e-done", epSub: "443 allowed", foot: "private path to SSM" }, "Allow <code>443</code> from the app's security group and the call reaches SSM without touching the internet. Price: about <code>$0.01</code> per hour per AZ plus per GB.");
        add({ app: "n-done", gw: "n-done", s3: "n-done", ep: "n-done", ssm: "n-done", nat: "n-done", net: "n-done", a1: "e-done", b1: "e-done", a2: "e-done", b2: "e-done", a3: "e-done", b3: "e-done", foot: "three destinations, three paths" }, "<b>Conclusion.</b> Send S3 and DynamoDB through gateway endpoints, other AWS services through interface endpoints, and only real internet traffic through NAT.");
        return f;
    },
};

/* ---- 29. Direct Connect with VPN backup ---- */

VIZ["dx-vpn-failover"] = {
    title: "Direct Connect fails over to a VPN",
    legend: [["lg-act", "carrying traffic"], ["lg-done", "standby, healthy"], ["lg-out", "failed"], ["lg-idle", "not built"]],
    build() {
        const f = [];
        const add = (o, note) => {
            f.push({
                stage: topoHTML(
                    250,
                    [
                        [10, 100, 160, 50, "data centre", "n-idle", "172.16.0.0/16"],
                        [245, 25, 170, 50, "Direct Connect", o.dx || "n-idle", o.dxSub || "private fibre"],
                        [245, 180, 170, 50, "Site-to-Site VPN", o.vpn || "n-idle", o.vpnSub || "over internet"],
                        [490, 100, 160, 50, "AWS VPC", "n-idle", "10.20.0.0/16"],
                    ],
                    [
                        [170, 112, 245, 50, o.d || "e-idle"], [415, 50, 490, 112, o.d || "e-idle"],
                        [170, 138, 245, 205, o.v || "e-idle"], [415, 205, 490, 138, o.v || "e-idle"],
                    ],
                    [[330, 130, o.mid || ""]]
                ),
                note,
            });
        };
        add({ dx: "n-act", d: "e-act", vpnSub: "not built", mid: "one link only" }, "The office reaches AWS over one Direct Connect circuit. Latency and bandwidth are steady, but it is a single physical link.");
        add({ dx: "n-out", vpnSub: "not built", mid: "office is cut off" }, "If that fibre is cut and there is no backup, the office loses its connection to AWS. A new circuit takes weeks to provision.");
        add({ dx: "n-act", d: "e-act", vpn: "n-done", v: "e-done", vpnSub: "two IPsec tunnels", mid: "backup added" }, "So add a Site-to-Site VPN. It runs as two encrypted tunnels over the public internet and costs little while idle.");
        add({ dx: "n-done", d: "e-done", vpn: "n-done", v: "e-done", mid: "BGP: 10.20/16 on both" }, "Both connections run BGP, the routing protocol. Each side now learns the same network prefixes twice, once per path.");
        add({ dx: "n-act", d: "e-act", vpn: "n-done", v: "e-done", mid: "preferred: DX" }, "With equal prefixes, AWS prefers Direct Connect over VPN. Set your own router to prefer it too. All traffic uses the fibre; the VPN waits.");
        add({ dx: "n-out", d: "e-act", vpn: "n-done", v: "e-done", dxSub: "fibre cut", mid: "packets are lost" }, "The fibre is cut. For a short time the routers still think the path is there, so packets sent down it are lost.");
        add({ dx: "n-out", vpn: "n-done", v: "e-done", dxSub: "BGP session down", mid: "DX routes withdrawn" }, "BGP notices the neighbour is gone and removes the Direct Connect routes. This can take up to about 90 seconds; with BFD (fast failure detection) it takes about a second.");
        add({ dx: "n-out", vpn: "n-act", v: "e-act", dxSub: "down", mid: "traffic now on VPN" }, "Only the VPN routes are left, so traffic moves to the tunnels on its own. No one changes a route table by hand.");
        add({ dx: "n-out", vpn: "n-act", v: "e-act", dxSub: "down", vpnSub: "1.25 Gbps / tunnel", mid: "slower, but up" }, "The backup is weaker: by default <code>1.25 Gbps</code> per tunnel, with internet latency. If the fibre carried 10 Gbps, decide in advance which traffic matters most.");
        add({ dx: "n-act", d: "e-act", vpn: "n-done", v: "e-done", dxSub: "repaired", mid: "preferred: DX again" }, "<b>Conclusion.</b> When the fibre returns, BGP restores its routes and traffic moves back. Direct Connect for steady performance, VPN so that one cut cable is not an outage.");
        return f;
    },
};

/* ---- 30. EFS shared by many machines ---- */

VIZ["efs-shared-folder"] = {
    title: "One EFS folder, many machines",
    legend: [["lg-act", "working"], ["lg-done", "in sync"], ["lg-out", "slow"], ["lg-idle", "not involved"]],
    build() {
        const f = [];
        const add = (o, note) => {
            f.push({
                stage: topoHTML(
                    270,
                    [
                        [20, 30, 160, 50, "web A", o.a || "n-idle", o.aSub || "AZ a"],
                        [20, 110, 160, 50, "web B", o.b || "n-idle", "AZ b"],
                        [20, 190, 160, 50, "web C", o.c || "n-idle", o.cSub || "not started"],
                        [430, 100, 200, 70, "EFS /shared", o.fs || "n-idle", o.files || "empty"],
                    ],
                    [
                        [180, 55, 430, 112, o.ea || "e-idle"],
                        [180, 135, 430, 135, o.eb || "e-idle"],
                        [180, 215, 430, 158, o.ec || "e-idle"],
                    ],
                    [[330, 258, o.foot || ""]]
                ),
                note,
            });
        };
        const AB = { a: "n-done", b: "n-done", fs: "n-done", ea: "e-done", eb: "e-done" };
        add({ a: "n-act", b: "n-act" }, "Two web servers in different AZs must see the same uploaded files. An EBS disk lives in one AZ and normally serves one machine.");
        add({ ...AB, foot: "both mount over NFS" }, "Both servers mount one EFS file system over NFS. To the app it is an ordinary folder, <code>/shared</code>.");
        add({ ...AB, a: "n-act", ea: "e-act", files: "photo.jpg", foot: "A writes photo.jpg" }, "A user uploads <code>photo.jpg</code> and server A saves it into the folder. EFS stores it across several AZs.");
        add({ ...AB, b: "n-act", eb: "e-act", files: "photo.jpg", foot: "B reads the same file" }, "The next request lands on server B, which opens the same path and reads the file. There is no copy step.");
        add({ ...AB, c: "n-act", cSub: "scaled out", ec: "e-act", files: "photo.jpg", foot: "C mounts and sees it at once" }, "Auto Scaling adds server C. It mounts the folder and sees every file at once. The file system also grows by itself as data arrives.");
        add({ a: "n-act", aSub: "starting app", ea: "e-act", fs: "n-act", files: "10,000 code files", foot: "one network round trip per file operation" }, "Now put the application code there too. At start-up, server A opens 10,000 small files, and each file operation is a network round trip.");
        add({ a: "n-out", aSub: "still loading", ea: "e-act", fs: "n-out", files: "10,000 code files", foot: "10,000 x 1 ms = 10 s of waiting" }, "Say one round trip takes 1 ms. 10,000 of them are at least 10 seconds of waiting. A local disk would be far faster.");
        add({ ...AB, aSub: "code on local disk", files: "uploads only", foot: "share data, not code" }, "Put the code in the machine image or container image, on local disk. Keep only the shared <em>data</em> on EFS.");
        add({ ...AB, c: "n-done", cSub: "scaled out", ec: "e-done", files: "uploads only", foot: "many writers, one folder" }, "<b>Conclusion.</b> Use EFS when many Linux machines must share files. Expect network latency on each operation, so do not load thousands of code files from it.");
        return f;
    },
};

/* ---- 31. Cache-aside and the expiry rush ---- */

VIZ["cache-aside-lock"] = {
    title: "Cache-aside: miss, hit, change and rush",
    legend: [["lg-act", "working"], ["lg-done", "fresh data"], ["lg-out", "overloaded"], ["lg-idle", "not used"]],
    build() {
        const f = [];
        const add = (o, note) => {
            f.push({
                stage: topoHTML(
                    280,
                    [
                        [20, 115, 160, 50, o.who || "request 1", o.app || "n-idle", "GET product 42"],
                        [380, 30, 230, 56, "cache", o.cache || "n-idle", o.key || "empty"],
                        [380, 195, 230, 56, "database", o.db || "n-idle", o.row || "price = 20"],
                    ],
                    [
                        [180, 128, 380, 60, o.c || "e-idle"],
                        [180, 152, 380, 222, o.d || "e-idle"],
                    ],
                    [[330, 272, o.foot || ""]]
                ),
                note,
            });
        };
        add({ app: "n-act" }, "The cache is empty and the database holds the price of product 42, which is <code>20</code>. With cache-aside, the application manages both.");
        add({ app: "n-act", cache: "n-act", c: "e-act", key: "not found", foot: "miss" }, "Request 1 asks the cache first. The key is not there: a <b>miss</b>.");
        add({ app: "n-act", db: "n-act", d: "e-act", foot: "read from the database" }, "The application reads the database and gets <code>price = 20</code>.");
        add({ app: "n-done", cache: "n-done", c: "e-done", key: "20, TTL 317 s", foot: "TTL = 300 s + random extra" }, "It writes the value into the cache with a time to live (TTL). The random extra stops many keys from expiring together.");
        add({ who: "request 2", app: "n-done", cache: "n-done", c: "e-done", key: "20, TTL 240 s", foot: "hit: about 1 ms" }, "Request 2 finds the key: a <b>hit</b>. The database is not touched at all.");
        add({ who: "price update", app: "n-act", db: "n-done", cache: "n-act", c: "e-act", d: "e-act", row: "price = 25", key: "key deleted", foot: "write the database, then delete the key" }, "The price changes to <code>25</code>. The application updates the database and deletes the cached key. If the delete is ever missed, the TTL still limits how long the old value lives.");
        add({ who: "1000 requests", app: "n-act", cache: "n-act", db: "n-out", c: "e-act", d: "e-act", row: "1000 same reads", foot: "thundering herd" }, "A popular key is gone and 1000 requests arrive together. All miss and all hit the database at once: a <b>thundering herd</b>.");
        add({ who: "1 of 1000", app: "n-act", cache: "n-act", db: "n-act", c: "e-act", d: "e-act", row: "1 read", key: "lock:42 taken", foot: "only the lock holder reads" }, "The fix is a short per-key lock. One request takes it and reads the database. The other 999 wait a moment.");
        add({ who: "999 waiting", app: "n-done", cache: "n-done", c: "e-done", row: "price = 25", key: "25, TTL 342 s", foot: "they retry the cache and hit" }, "The lock holder fills the cache with <code>25</code> and releases the lock. The waiting requests try again and get a hit.");
        add({ who: "any request", app: "n-done", cache: "n-done", db: "n-done", c: "e-done", row: "price = 25", key: "25, with TTL", foot: "read cache, fall back to database" }, "<b>Conclusion.</b> Read the cache, fill it on a miss, delete on change, always set a TTL, and protect hot keys with a lock.");
        return f;
    },
};

/* ---- 32. A request through API Gateway ---- */

VIZ["api-request-pipeline"] = {
    title: "One request through API Gateway",
    legend: [["lg-act", "request here"], ["lg-done", "passed"], ["lg-out", "rejected"], ["lg-idle", "not reached"]],
    build() {
        const f = [];
        /* at = index of the last box reached (0 = client); bad = it rejected there */
        const add = (o, note) => {
            const names = ["client", "authorizer", "throttle", "validator", o.back || "Lambda"];
            const boxes = names.map((n, i) => {
                const state = i > o.at ? "n-idle" : i < o.at ? "n-done" : o.bad ? "n-out" : "n-act";
                return [8 + i * 132, 75, 116, 50, n, state];
            });
            const edges = [0, 1, 2, 3].map((i) => [124 + i * 132, 100, 140 + i * 132, 100, i < o.at ? "e-done" : "e-idle"]);
            f.push({
                stage: topoHTML(190, boxes, edges, [[330, 35, o.req], [330, 170, o.res || ""]]),
                note,
            });
        };
        add({ at: 0, req: "POST /orders" }, "A client sends <code>POST /orders</code> to a REST API. API Gateway runs several checks before any of your code runs.");
        add({ at: 1, bad: true, req: "POST /orders, no token", res: "401 Unauthorized" }, "There is no token. The authorizer rejects the call with <code>401</code>, and Lambda is never invoked.");
        add({ at: 2, req: "POST /orders, valid token", res: "identity confirmed" }, "With a valid token the authorizer passes it on. Next comes the rate limit for this client.");
        add({ at: 2, bad: true, req: "500 requests/s, limit 100/s", res: "429 Too Many Requests" }, "The client floods the API. Requests over the limit get <code>429</code> at the gateway, which shields the backend.");
        add({ at: 3, bad: true, req: "body without \"quantity\"", res: "400 Bad Request" }, "A request within the limit has a broken body. JSON schema validation rejects it with <code>400</code>.");
        add({ at: 4, req: "valid token, under limit, valid body", res: "201 Created" }, "A good request passes every check and reaches Lambda, which creates the order.");
        add({ at: 4, bad: true, req: "a report that takes 45 s", res: "504 after 29 s" }, "A slow job hits the default integration timeout of <code>29</code> seconds. The client gets <code>504</code>, even though the function may still be running.");
        add({ at: 4, back: "SQS queue", req: "POST /reports", res: "202 Accepted + status URL" }, "For long work, let the gateway put a message straight onto an SQS queue, with no Lambda in between, and answer <code>202</code> with a status URL.");
        add({ at: 0, req: "GET /reports/7", res: "status: done" }, "A worker processes the queue in its own time. The client asks the status URL until the report is ready.");
        add({ at: 4, req: "auth, limit, validate, then backend", res: "bad calls stop early" }, "<b>Conclusion.</b> The gateway rejects bad calls before they cost backend work. Keep requests short, and queue anything long.");
        return f;
    },
};

/* ---- 33. The order workflow in Step Functions ---- */

VIZ["order-workflow-run"] = {
    title: "Two runs of the order workflow: success and compensation",
    legend: [["lg-act", "running"], ["lg-done", "succeeded"], ["lg-out", "failed"], ["lg-idle", "not reached"]],
    build() {
        const f = [];
        const add = (o, note) => {
            f.push({
                stage: topoHTML(
                    260,
                    [
                        [10, 50, 180, 50, "ReserveStock", o.r || "n-idle", o.stock || "stock = 5"],
                        [240, 50, 180, 50, "ChargeCard", o.c || "n-idle", o.cSub || ""],
                        [470, 50, 180, 50, "ShipInParallel", o.s || "n-idle", o.sSub || "warehouse + e-mail"],
                        [240, 170, 180, 50, "ReleaseStock", o.u || "n-idle", "undo the reserve"],
                        [10, 170, 180, 50, "FailOrder", o.x || "n-idle", "end as Failed"],
                    ],
                    [
                        [190, 75, 240, 75, o.e1 || "e-idle"],
                        [420, 75, 470, 75, o.e2 || "e-idle"],
                        [330, 119, 330, 170, o.e3 || "e-idle"],
                        [240, 195, 190, 195, o.e4 || "e-idle"],
                    ],
                    [[330, 24, o.data || ""], [560, 200, o.side || ""]]
                ),
                note,
            });
        };
        const R = { r: "n-done", e1: "e-done", stock: "stock = 4" };
        add({ r: "n-act", data: "input: { sku }" }, "An execution starts at <code>ReserveStock</code> with the order as its input. There are <code>5</code> items in stock.");
        add({ r: "n-out", data: "DynamoDB.ThrottlingException", side: "attempt 1 of up to 4 retries" }, "DynamoDB throttles the update. The task has a <code>Retry</code> block for this error, so the execution does not fail.");
        add({ ...R, r: "n-done", data: "ResultPath: null keeps { sku }", side: "waited up to 1 s, then ok" }, "After a random wait of up to <code>1 s</code> (full jitter) the retry works and stock becomes <code>4</code>. <code>ResultPath: null</code> throws the answer away and keeps the order.");
        add({ ...R, c: "n-act", data: "input: { sku }", e2: "e-idle" }, "<code>ChargeCard</code> calls the <code>charge</code> Lambda function. The workflow records every finished step, so it knows exactly how far the order got.");
        add({ ...R, c: "n-done", s: "n-act", e2: "e-act", data: "{ sku, payment }", cSub: "charged" }, "The charge works and <code>ResultPath</code> adds it as <code>$.payment</code>. <code>ShipInParallel</code> now tells the warehouse and sends the e-mail at the same time.");
        add({ ...R, c: "n-done", s: "n-done", e2: "e-done", data: "execution SUCCEEDED", cSub: "charged", sSub: "both branches done" }, "Both branches finish, so the execution succeeds. Now follow a second order where the card is declined.");
        add({ ...R, c: "n-out", e3: "e-act", u: "n-act", stock: "stock = 3", cSub: "declined", data: "Catch: { sku, error }" }, "Second run: stock went from <code>4</code> to <code>3</code>, then the charge fails. <code>Catch</code> saves the error as <code>$.error</code> and jumps to <code>ReleaseStock</code>.");
        add({ ...R, c: "n-out", u: "n-done", x: "n-out", e3: "e-done", e4: "e-act", stock: "stock = 4", cSub: "declined", data: "execution FAILED: OrderFailed" }, "<code>ReleaseStock</code> puts the item back (<code>4</code> again). <code>FailOrder</code> then ends the run with the error <code>OrderFailed</code>. Nothing is left half done.");
        add({ ...R, c: "n-done", s: "n-out", e2: "e-done", cSub: "charged", sSub: "a branch fails", data: "no Catch here", side: "money taken, order failed" }, "Look for the gap: <code>ShipInParallel</code> has no <code>Catch</code>. If a branch fails there, the card stays charged. Add a <code>Catch</code> that refunds and then releases the stock.");
        add({ ...R, c: "n-done", s: "n-done", e2: "e-done", cSub: "charged", u: "n-idle", data: "every step: retry, then undo" }, "<b>Conclusion.</b> <code>Retry</code> handles short faults. <code>Catch</code> runs the undo steps for real failures. Give every step that changes something both.");
        return f;
    },
};

/* ---- 34. Readers of one shard ---- */

VIZ["stream-checkpoints"] = {
    title: "Two consumers read one shard at their own pace",
    legend: [["lg-act", "being read"], ["lg-done", "already read"], ["lg-out", "expired"], ["lg-idle", "not read yet"]],
    build() {
        const f = [];
        const add = (o, note) => {
            const count = o.n;
            const state = (i, pos, act) => (i < (o.gone || 0) ? "n-out" : act && act.includes(i) ? "n-act" : i < pos ? "n-done" : "n-idle");
            let s = "";
            const row = (y, name, pos, act) => {
                s += capHTML(10, y + 24, name, "start");
                for (let i = 0; i < count; i += 1) s += boxHTML(140 + i * 62, y, 52, 38, `r${i}`, state(i, pos, act));
                s += capHTML(140, y + 56, `checkpoint: next = r${pos}`, "start");
            };
            row(36, "billing", o.b, o.ba);
            row(130, "analytics", o.a, o.aa);
            s += capHTML(330, 18, o.cap) + capHTML(330, 222, o.foot || "");
            f.push({ stage: svgHTML(660, 236, s), note });
        };
        add({ n: 3, b: 0, a: 0, cap: "one shard, records in order" }, "A producer has written <code>r0</code>, <code>r1</code> and <code>r2</code> to one shard. Two consumers read it. Both rows show the <b>same records</b>, not copies.");
        add({ n: 3, b: 0, a: 0, ba: [0, 1, 2], cap: "billing reads r0 to r2" }, "Billing reads all three records. Reading does not remove anything from the shard.");
        add({ n: 3, b: 3, a: 1, aa: [0], cap: "analytics is slower" }, "Billing saves its position: next is <code>r3</code>. Analytics is slower and has only handled <code>r0</code>, so its position is <code>r1</code>.");
        add({ n: 6, b: 3, a: 1, cap: "producer appends r3, r4, r5", foot: "new records go to the end" }, "The producer adds three more records. They join the end of the log. A slow consumer does not slow down the producer.");
        add({ n: 6, b: 6, a: 4, ba: [3, 4, 5], aa: [1, 2, 3], cap: "each consumer moves on its own" }, "Billing handles <code>r3</code> to <code>r5</code> and moves to <code>r6</code>. Analytics is now at <code>r4</code>. Neither one waits for the other.");
        add({ n: 6, b: 6, a: 4, cap: "billing finds a bug", foot: "r2, r3, r4, r5 were handled wrongly" }, "Billing finds a bug that damaged every record from <code>r2</code> on. In a queue these messages would already be deleted.");
        add({ n: 6, b: 2, a: 4, cap: "rewind billing to r2" }, "After the fix, billing sets its checkpoint <b>back</b> to <code>r2</code>. The records are still there. Analytics is not touched.");
        add({ n: 6, b: 6, a: 4, ba: [2, 3, 4, 5], cap: "replay" }, "Billing reads <code>r2</code> to <code>r5</code> again. A replay repeats work, so writes must be safe to run twice.");
        add({ n: 6, b: 6, a: 4, gone: 2, cap: "retention time passes", foot: "r0 and r1 expire by age, not because they were read" }, "Records leave only when the retention time ends (1 to 365 days). A consumer that is slower than the retention time loses data.");
        add({ n: 6, b: 6, a: 6, aa: [4, 5], gone: 2, cap: "everyone is caught up" }, "<b>Conclusion.</b> A stream keeps the records. Each consumer keeps only its position, so many teams can read, and rewind, without affecting each other.");
        return f;
    },
};

/* ---- 35. Partition pruning in Athena ---- */

VIZ["athena-partition-pruning"] = {
    title: "How much data does one Athena query read?",
    legend: [["lg-act", "being read"], ["lg-done", "result"], ["lg-out", "read for nothing"], ["lg-idle", "skipped"]],
    build() {
        const f = [];
        const add = (o, note) => {
            const names = ["dt=12-27 / part-0001", "dt=12-27 / part-0002", "dt=12-28 / part-0001"];
            let s = boxHTML(10, 20, 150, 44, "SQL query", o.q || "n-idle") + boxHTML(10, 110, 150, 44, "Glue catalog", o.g || "n-idle", "partitions, columns");
            names.forEach((n, i) => {
                s += boxHTML(240, 20 + i * 62, 220, 44, n, (o.files || [])[i] || "n-idle", (o.subs || [])[i] || "256 MB");
            });
            s += arrowHTML(85, 64, 85, 110, o.e1 || "e-idle") + arrowHTML(160, 42, 240, 42, o.e2 || "e-idle");
            s += boxHTML(500, 82, 150, 44, o.read || "0 MB", o.res || "n-idle", "data scanned");
            s += capHTML(330, 222, o.sql || "");
            f.push({ stage: svgHTML(660, 236, s), note });
        };
        const three = (x) => [x, x, x];
        add({}, "The table has two days of data in three Parquet files of <code>256 MB</code> (<code>768 MB</code> in total). Say each file has 4 columns of equal size.");
        add({ q: "n-act", g: "n-act", e1: "e-act", sql: "SELECT sum(amount) ... WHERE dt = DATE '2026-12-28'" }, "A query arrives. Athena first asks the Glue Data Catalog for the columns and partitions. No file is read yet.");
        add({ q: "n-act", g: "n-done", e1: "e-done", files: ["n-idle", "n-idle", "n-cmp"], sql: "WHERE dt = DATE '2026-12-28'" }, "The filter is on the partition column <code>dt</code>. Athena can skip both files of 27 December without opening them.");
        add({ q: "n-act", e2: "e-act", files: ["n-idle", "n-idle", "n-act"], subs: ["skipped", "skipped", "1 column of 4"], read: "64 MB", sql: "read only the amount column" }, "It reads one file, and Parquet lets it read only the <code>amount</code> column: <code>256 / 4 = 64 MB</code>.");
        add({ q: "n-done", e2: "e-done", files: ["n-idle", "n-idle", "n-done"], subs: ["skipped", "skipped", "64 MB read"], read: "64 MB", res: "n-done", sql: "answer returned, billed for 64 MB" }, "The query scanned <code>64 MB</code> of <code>768 MB</code>. Athena bills by data scanned, so this is also the cheap query.");
        add({ q: "n-act", g: "n-out", e1: "e-act", sql: "WHERE date(event_time) = DATE '2026-12-28'" }, "Now the same question filters on <code>event_time</code>. The catalog does not know how that column relates to <code>dt</code>, so it cannot skip any file.");
        add({ q: "n-out", e2: "e-act", files: three("n-out"), subs: three("2 columns of 4"), read: "384 MB", res: "n-out", sql: "all files opened to check event_time" }, "All three files are read, now two columns each: <code>3 x 128 = 384 MB</code>. Same answer, <b>6 times</b> the data.");
        add({ q: "n-out", e2: "e-act", files: three("n-out"), subs: three("all 4 columns"), read: "768 MB", res: "n-out", sql: "SELECT * with no filter" }, "The worst case is <code>SELECT *</code> with no filter: every column of every file, <code>768 MB</code>. A workgroup scan limit stops such queries on big tables.");
        add({ q: "n-done", g: "n-done", e1: "e-done", e2: "e-done", files: ["n-idle", "n-idle", "n-done"], subs: ["skipped", "skipped", "2 columns read"], read: "128 MB", res: "n-done", sql: "Iceberg table: WHERE date(event_time) = ..." }, "An Iceberg table partitioned by day of <code>event_time</code> knows that relation. It skips the old files by itself and reads <code>128 MB</code>.");
        add({ q: "n-done", g: "n-done", files: ["n-idle", "n-idle", "n-done"], subs: ["skipped", "skipped", "needed data only"], read: "less", res: "n-done", sql: "partitions, columns, sensible file size" }, "<b>Conclusion.</b> Filter on the partition column and ask only for the columns you need. Data you skip is time and money you save.");
        return f;
    },
};

/* ---- 36. A canary release with an alarm ---- */

VIZ["canary-release"] = {
    title: "A canary release that rolls back, then succeeds",
    legend: [["lg-act", "new version on trial"], ["lg-done", "healthy"], ["lg-out", "failing"], ["lg-idle", "no traffic"]],
    build() {
        const f = [];
        const add = (o, note) => {
            f.push({
                stage: topoHTML(
                    250,
                    [
                        [10, 90, 140, 50, "users", "n-idle", "all requests"],
                        [260, 20, 180, 50, "version 1", o.v1 || "n-done", o.v1Sub || "current"],
                        [260, 160, 180, 50, o.name || "version 2", o.v2 || "n-idle", o.v2Sub || "not built"],
                        [500, 90, 150, 50, "alarm", o.al || "n-idle", o.alSub || "errors > 1%"],
                    ],
                    [
                        [150, 105, 260, 45, o.e1 || "e-done"],
                        [150, 125, 260, 185, o.e2 || "e-idle"],
                        [440, 185, 500, 130, o.e3 || "e-idle"],
                    ],
                    [[190, 50, o.p1 || "100%"], [190, 188, o.p2 || "0%"], [330, 244, o.foot || ""]]
                ),
                note,
            });
        };
        add({}, "Version 1 serves all traffic. A new commit is pushed, and we want to release it without risking every user.");
        add({ v2: "n-cmp", v2Sub: "digest sha256:ab1", foot: "build once, keep the digest" }, "The pipeline builds the artefact <b>once</b> and records its digest. Staging and production run exactly this digest.");
        add({ v2: "n-act", v2Sub: "smoke test", foot: "tested before any user traffic" }, "Version 2 is deployed but gets <code>0%</code> of the traffic. A pre-traffic test checks that it starts and answers.");
        add({ v2: "n-act", v2Sub: "canary", p1: "95%", p2: "5%", e2: "e-act", e3: "e-act", al: "n-act", alSub: "watching v2", foot: "wait 5 minutes" }, "The test passes, so <code>5%</code> of requests go to version 2. An alarm watches the error rate of <b>version 2 only</b>.");
        add({ v2: "n-out", v2Sub: "4% errors", p1: "95%", p2: "5%", e2: "e-act", e3: "e-act", al: "n-out", alSub: "ALARM", foot: "4% of 5% is only 0.2% of all requests" }, "Version 2 fails on <code>4%</code> of its requests. The alarm fires. An alarm on the whole service would see only <code>0.2%</code> and stay quiet.");
        add({ v2: "n-idle", v2Sub: "stopped", al: "n-done", alSub: "rolled back", foot: "automatic rollback, no rebuild" }, "Traffic returns to <code>100%</code> on version 1 automatically. Only a small share of users saw errors, and only for a short time.");
        add({ name: "version 2 fixed", v2: "n-act", v2Sub: "new digest, tested", foot: "fix, build, test again" }, "The bug is fixed in a new commit. It gets its own digest and goes through the same build and test steps.");
        add({ name: "version 2 fixed", v2: "n-act", v2Sub: "0.3% errors", p1: "95%", p2: "5%", e2: "e-act", e3: "e-act", al: "n-done", alSub: "stays OK", foot: "enough requests to judge" }, "The canary runs again. Its error rate is <code>0.3%</code>, under the limit for the whole waiting time. Low traffic would need a longer wait.");
        add({ name: "version 2 fixed", v2: "n-done", v2Sub: "current", v1: "n-idle", v1Sub: "kept for rollback", p1: "0%", p2: "100%", e1: "e-idle", e2: "e-done", al: "n-done", alSub: "OK" }, "All traffic moves to the fixed version. Version 1 is kept, so going back is one step.");
        add({ name: "version 2 fixed", v2: "n-done", v2Sub: "current", v1: "n-idle", v1Sub: "kept for rollback", p1: "0%", p2: "100%", e1: "e-idle", e2: "e-done", e3: "e-done", al: "n-done", alSub: "on guard", foot: "build once, try small, let the alarm decide" }, "<b>Conclusion.</b> Give the new version a little traffic, judge it on its own metrics, and roll back automatically. A bad release then hurts few users.");
        return f;
    },
};

/* ---- 37. How much to commit in a Savings Plan ---- */

VIZ["savings-commit-hours"] = {
    title: "Trying commitment levels against one day of usage",
    legend: [["lg-done", "covered by the plan"], ["lg-act", "paid On-Demand"], ["lg-out", "paid but not used"]],
    build() {
        const HOURS = [6, 6, 6, 6, 6, 7, 8, 10, 14, 16, 18, 18, 17, 18, 18, 17, 16, 14, 12, 10, 9, 8, 7, 6];
        const DISCOUNT = 0.28;
        const BASE = 200;
        const U = 9;
        const f = [];
        const add = (cover, note, caption, preview, hours = HOURS) => {
            let s = "";
            let over = 0;
            let idle = 0;
            hours.forEach((h, i) => {
                const x = 14 + i * 26;
                const applied = preview ? 0 : cover;
                const used = Math.min(h, applied);
                const extra = Math.max(0, h - applied);
                const lost = Math.max(0, applied - h);
                over += extra;
                idle += lost;
                if (used) s += `<rect x="${x}" y="${BASE - used * U}" width="22" height="${used * U}" class="n-done"/>`;
                if (extra) s += `<rect x="${x}" y="${BASE - h * U}" width="22" height="${extra * U}" class="n-act"/>`;
                if (lost) s += `<rect x="${x}" y="${BASE - cover * U}" width="22" height="${lost * U}" class="n-out"/>`;
                if (i % 4 === 0) s += capHTML(x + 11, BASE + 16, `${i}h`);
            });
            if (cover) s += arrowHTML(10, BASE - cover * U, 646, BASE - cover * U, "e-idle");
            const total = 24 * cover * (1 - DISCOUNT) + over;
            s += capHTML(330, 18, caption || `plan covers $${cover}/h: total $${total.toFixed(0)} per day`);
            s += capHTML(330, 238, preview ? "not applied yet" : `On-Demand part $${over} | unused plan hours worth $${idle}`);
            f.push({ stage: svgHTML(660, 250, s), note });
        };
        add(0, "One normal day, as On-Demand dollars per hour: <code>$6</code> at night, <code>$18</code> at the peak. With no plan the day costs <code>$273</code>.", "no plan: $273 per day");
        add(6, "Cover <code>$6/h</code>, the quietest level. With a 28% discount you pay <code>$4.32</code> every hour, used or not.", "a line at $6/h", true);
        add(6, "Every hour uses at least <code>$6</code>, so nothing is wasted. The day costs <code>$233</code>, which saves <b>15%</b>.");
        add(10, "Cover <code>$10/h</code>. The daytime is covered better, but the red parts at night would be paid for and not used.", "a line at $10/h", true);
        add(10, "The waste outweighs the extra discount: <code>$241</code> per day, a saving of only <b>12%</b>.");
        add(14, "Cover <code>$14/h</code>. More hours now fall below the line, and the unused part keeps growing: <code>$268</code>, only <b>2%</b> saved.");
        add(18, "Cover the peak, <code>$18/h</code>. The day costs <code>$311</code>, which is <b>14% more</b> than buying no plan at all.");
        add(8, "Try between the two best points: <code>$8/h</code> costs <code>$233</code>. It saves about the same as <code>$6/h</code>, so take the smaller commitment.");
        add(6, "Turn things off and right-size first. If the night load drops later, a plan sized for today turns into waste.", "night load cut to $3/h: a $6 plan now wastes money", false, HOURS.map((h) => (h <= 7 ? 3 : h)));
        add(6, "<b>Conclusion.</b> Commit near the level that is almost always used, not the average or the peak. Buy in small steps.", "$6/h: $233 per day, 15% saved");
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
