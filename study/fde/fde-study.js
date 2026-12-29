/* ==========================================================================
   TechToday - Forward Deployed Engineer study guide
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

const SH_KW = new Set(
    ("case do done elif else esac fi for function if in select then time until while export local " +
        "readonly return set unset source sudo trap exec").split(" ")
);
const SH_BUILTIN = new Set(
    ("echo cat grep awk sed cut sort uniq head tail wc curl jq mkdir cd ls rm cp mv chmod touch xargs " +
        "docker compose kubectl helm terraform git gh make brew python python3 pip pip3 uv uvicorn node " +
        "npm npx pytest ruff aws ollama ssh scp rsync watch base64 openssl date env printenv kill nc " +
        "id groups ps top df du free ss lsof strace").split(" ")
);
/* Dockerfiles are labelled "bash": their instructions (FROM, RUN, COPY…) render as types. */
const YAML_KW = new Set("true false null yes no on off".split(" "));
const YAML_BUILTIN = new Set(
    ("services build context dockerfile image ports environment env_file depends_on volumes networks " +
        "healthcheck restart command entrypoint condition test interval timeout retries " +
        "name on jobs steps uses with run runs-on needs permissions env strategy matrix " +
        "apiVersion kind metadata spec containers resources requests limits replicas " +
        "model_list model_name litellm_params router_settings").split(" ")
);
const JSON_KW = new Set("true false null".split(" "));
const JSON_BUILTIN = new Set();
const SQL_KW = new Set(
    ("select from where and or not in is null as on join left right full outer inner group by order having limit " +
        "with recursive union all distinct create view index concurrently using set alter role grant usage to schema " +
        "tables connection login nologin insert update delete into values case when then else end explain analyze " +
        "buffers interval between asc desc over at time zone").split(" ").flatMap((w) => [w, w.toUpperCase()])
);
const SQL_BUILTIN = new Set("COUNT SUM AVG ROUND MIN MAX COALESCE now date_trunc hnsw vector_cosine_ops int".split(" "));
const LANG_SPEC = {
    python: [PY_KW, PY_BUILTIN],
    javascript: [JS_KW, JS_BUILTIN],
    bash: [SH_KW, SH_BUILTIN],
    yaml: [YAML_KW, YAML_BUILTIN],
    json: [JSON_KW, JSON_BUILTIN],
    sql: [SQL_KW, SQL_BUILTIN],
};
const LANG_ALIAS = { js: "javascript", py: "python", sh: "bash", shell: "bash", dockerfile: "bash", yml: "yaml" };

const buildTokenizer = (lang) => {
    const hashComment = lang === "python" || lang === "bash" || lang === "yaml";
    /* JSON has no comment syntax - "(?!)" is a group that can never match. */
    const comment = lang === "json" ? "(?!)" : lang === "sql" ? "--[^\\n]*" : hashComment ? "#[^\\n]*" : "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/";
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
    const lang = LANG_ALIAS[block.dataset.lang] || block.dataset.lang || "text";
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

const LANG_LABEL = { python: "Python", javascript: "JavaScript", text: "Output" };
const LANG_KEY = "tt-fde-lang";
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

/* ---- extra render helpers ---- */

const boxHTML = (x, y, w, h, label, state = "n-idle", sub = "") => {
    const dark = state !== "n-idle" ? " n-label-dark" : "";
    return (
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="${state}" stroke-width="2"/>` +
        `<text x="${x + w / 2}" y="${y + h / 2}" class="n-label${dark}">${esc(label)}</text>` +
        (sub ? `<text x="${x + w / 2}" y="${y + h + 14}" class="n-sub">${esc(sub)}</text>` : "")
    );
};

const arrowHTML = (x1, y1, x2, y2, state = "e-idle") => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const t = (n) => n.toFixed(1);
    const hx = (o) => t(x2 - 9 * Math.cos(a + o));
    const hy = (o) => t(y2 - 9 * Math.sin(a + o));
    return (
        edgeHTML(t(x1), t(y1), t(x2), t(y2), state) +
        edgeHTML(hx(-0.45), hy(-0.45), t(x2), t(y2), state) +
        edgeHTML(hx(0.45), hy(0.45), t(x2), t(y2), state)
    );
};

const captionHTML = (text) => `<div class="viz-caption">${text}</div>`;

/* A row of N evenly spaced labelled boxes across the 640-wide stage.
   Font size shrinks to fit, so word labels never clip the way .cell-box does. */
const laneHTML = (items, y, h = 46, pad = 10, gap = 8) => {
    const n = items.length;
    const w = Math.floor((640 - pad * 2 - gap * (n - 1)) / n);
    return items
        .map((it, i) => {
            const x = pad + i * (w + gap);
            const state = it.state || "n-idle";
            const dark = state !== "n-idle" ? " n-label-dark" : "";
            const size = Math.max(8, Math.min(13, Math.floor((w - 10) / (it.label.length * 0.62))));
            return (
                `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" class="${state}" stroke-width="2"/>` +
                `<text x="${x + w / 2}" y="${y + h / 2}" class="n-label${dark}" style="font-size:${size}px">${esc(it.label)}</text>` +
                (it.tag ? `<text x="${x + w / 2}" y="${y - 8}" class="n-sub">${esc(it.tag)}</text>` : "") +
                (it.sub ? `<text x="${x + w / 2}" y="${y + h + 14}" class="n-sub">${esc(it.sub)}</text>` : "")
            );
        })
        .join("");
};

const laneLabel = (text, x, y) => `<text x="${x}" y="${y}" class="n-sub">${esc(text)}</text>`;

/* ---- 1. Why pilots die ---- */

VIZ["pilot-gap"] = {
    title: "Eight enterprise AI pilots, six months later",
    legend: [["lg-cmp", "in flight"], ["lg-out", "no measurable impact"], ["lg-done", "in production"]],
    build() {
        const names = ["claims", "KYC", "support", "docs", "forecast", "routing", "intake", "triage"];
        const state = names.map(() => "n-idle");
        const tag = names.map(() => "");
        const frames = [];

        const snap = (note) =>
            frames.push({
                stage: svgHTML(640, 120, laneHTML(names.map((label, i) => ({ label, state: state[i], tag: tag[i] })), 40, 52)),
                note,
            });

        snap("Eight enterprise AI pilots start in the same quarter. Every one has a real sponsor, a real budget and a real problem.");

        names.forEach((_, i) => (state[i] = "n-cmp"));
        snap("Every single one demos beautifully. A model plus a curated slice of data always demos beautifully — <strong>the demo is not the hard part.</strong>");

        const kill = [
            [3, "no access", "The retrieval corpus sits behind a permissions model nobody will grant the vendor. Six weeks lost waiting on a ticket."],
            [7, "drift", "An upstream table gained two columns and quietly changed a unit. Output degrades and nothing alerts."],
            [1, "no evals", "Nobody can say whether this week's prompt is better than last week's, so nobody dares change it."],
            [6, "wrong step", "It automates the step the team liked doing, not the step that actually costs them Tuesday mornings."],
            [4, "security", "The architecture cannot pass review because logs leave the customer's region. Redesign, or die here."],
            [2, "latency", "Four seconds to first token. An agent in a live phone queue needs under one."],
            [0, "no owner", "The pilot team disbanded. There is no on-call rota, so the first outage ends it."],
        ];

        kill.forEach(([i, t, note]) => {
            state[i] = "n-out";
            tag[i] = t;
            snap(note);
        });

        state[5] = "n-done";
        tag[5] = "live";
        snap("<b>Conclusion.</b> One survives. MIT's 2025 study put the ratio at roughly <strong>19 in 20 with no measurable profit effect</strong> (a small sample, so quote it with care) — and notice that <em>not one</em> of these seven died because the model was not smart enough.");

        return frames;
    },
};

/* ---- 2. The engagement loop ---- */

VIZ["engagement-loop"] = {
    title: "The four-stage engagement loop",
    legend: [["lg-act", "current stage"], ["lg-done", "complete"], ["lg-idle", "not started"]],
    build() {
        const stages = [
            ["Discover", "wks 1–3"],
            ["Prototype", "wks 2–8"],
            ["Harden", "mo 3–6"],
            ["Hand off", "mo 6+"],
        ];
        const frames = [];

        /* made[i] = the things stage i has produced so far, shown under it */
        const view = (active, doneCount, made, feedback) => {
            let body = "";
            stages.forEach(([label, sub], i) => {
                const x = 40 + i * 154;
                const state = i === active ? "n-act" : i < doneCount ? "n-done" : "n-idle";
                body += boxHTML(x, 30, 116, 54, label, state, sub);
                (made[i] || []).forEach((item, k) => {
                    body += boxHTML(x, 112 + k * 38, 116, 30, item, i === active ? "n-cmp" : "n-idle");
                });
                if (i < 3) body += arrowHTML(x + 116, 57, x + 150, 57, i < (active >= 0 ? active : doneCount - 1) ? "e-done" : "e-idle");
            });
            const fb = feedback ? "e-act" : "e-idle";
            body += boxHTML(360, 205, 200, 44, "Platform team", feedback ? "n-cmp" : "n-idle");
            // Hand off feeds patterns down into the platform...
            body += edgeHTML(618, 57, 632, 57, fb) + edgeHTML(632, 57, 632, 227, fb) + arrowHTML(632, 227, 564, 227, fb);
            // ...and the platform makes the next Discover start further along.
            body += edgeHTML(356, 227, 18, 227, fb) + edgeHTML(18, 227, 18, 57, fb) + arrowHTML(18, 57, 36, 57, fb);
            body += `<text x="190" y="246" class="n-sub">extracted patterns ship with the platform</text>`;
            return svgHTML(640, 260, body);
        };

        const snap = (active, done, made, fb, note) => frames.push({ stage: view(active, done, made, fb), note });
        const d = ["watch the work", "hypothesis"];
        const p = ["real data", "problems found"];
        const h = ["CI + traces", "runbook"];
        const o = ["they deploy", "they debug"];

        snap(-1, 0, [], false, "Four stages, run in order, then run again. The loop is the job — an FDE who only does one stage is a different role with a different title.");
        snap(0, 0, [[d[0]]], false, "<strong>Discover.</strong> Weeks one to three are mostly listening: sitting with operators, watching the work, mapping the gap between the documented process and the lived one.");
        snap(0, 0, [d], false, "The output of discovery is <em>not</em> a requirements document. It is a <strong>problem hypothesis you can test with code inside a week</strong>.");
        snap(1, 1, [d, [p[0]]], false, "<strong>Prototype.</strong> Something running against real data in the customer's environment. Ugly, internal, and deliberately disposable.");
        snap(1, 1, [d, p], false, "Its job is to surface the second-order problems that no kickoff meeting mentions: permissions, latency, schema drift, hallucination on the customer's real edge cases.");
        snap(2, 2, [d, p, [h[0]]], false, "<strong>Harden.</strong> Months three to six. Eval notebooks become CI gates, print statements become traces, and you start negotiating with a security team you have never met.");
        snap(2, 2, [d, p, h], false, "This stage is where the role stops looking like consulting. Nobody writes a runbook for a system they are about to walk away from.");
        snap(3, 3, [d, p, h, o], false, "<strong>Hand off.</strong> The test of whether the work was real: can the customer's own engineers change it, debug it and deploy it without you?");
        snap(-1, 4, [d, p, h, o], true, "The fifth arrow is the one that makes the model economic. Patterns discovered in the field get <strong>extracted into the platform</strong> so the next engagement starts further along.");
        snap(0, 0, [["reuses parts"]], true, "<b>Conclusion.</b> Then it starts again — new team, new workflow, same loop. Without the feedback arrow, an FDE org quietly degrades into a consultancy with a worse brand.");

        return frames;
    },
};

/* ---- 3. Documented process vs lived process ---- */

VIZ["discovery-gap"] = {
    title: "The process on the wiki vs the process in the room",
    legend: [["lg-cmp", "documented"], ["lg-act", "discovered"], ["lg-out", "where the pain is"], ["lg-idle", "not seen yet"]],
    build() {
        const doc = ["intake", "triage", "assign", "resolve", "close"];
        const real = [];
        const frames = [];

        const view = () =>
            svgHTML(
                640,
                real.length ? 205 : 100,
                laneLabel("WHAT THE WIKI SAYS", 90, 22) +
                laneHTML(doc.map((label) => ({ label, state: "n-cmp" })), 34, 46) +
                (real.length
                    ? laneLabel("WHAT ACTUALLY HAPPENS", 100, 118) + laneHTML(real, 142, 46)
                    : "")
            );

        const snap = (note) => frames.push({ stage: view(), note });

        snap("Day one. The customer hands you a five-box process diagram. Every enterprise has one, and it is always a summary of what management believes.");

        const steps = [
            ["intake", "n-cmp", "", "You sit with an operator for a morning. Step one matches: a request arrives."],
            ["sheet", "n-act", "hidden", "Then a spreadsheet appears. Sarah maintains it. It is not in the diagram, it is not backed up, and every routing decision depends on it."],
            ["phone Ops", "n-out", "38 min", "A phone call to Ops to check whether the site is actually staffed today. Thirty-eight minutes of the ninety-minute cycle, every single time."],
            ["triage", "n-cmp", "4 min", "Now the documented triage step — four minutes, and the step the sponsor asked you to automate."],
            ["assign", "n-cmp", "", "Assignment happens exactly as documented."],
            ["rework", "n-out", "1 in 3", "One in three come back, because the phone call caught the staffing problem too late. Nobody counts these; they reopen under a new id."],
            ["resolve", "n-cmp", "", "Resolution."],
            ["close", "n-cmp", "", "And close. The diagram was not wrong — it was just missing everything expensive."],
        ];

        steps.forEach(([label, state, tag, note]) => {
            real.push({ label, state, tag });
            snap(note);
        });

        real[1].state = "n-out";
        real[1].tag = "1 person";
        snap("Three of the eight real steps are missing from the wiki, and <strong>they are the three that cost money</strong>. The sponsor asked you to automate triage — four minutes out of ninety.");
        snap("<b>Conclusion.</b> This is why discovery is engineering work rather than a formality. Build the brief and you ship a 4% improvement nobody notices. Automate the staffing check and the rework loop and you take a third out of cycle time.");

        return frames;
    },
};

/* ---- 4. Ship on day one ---- */

VIZ["ship-day-one"] = {
    title: "What gets shipped in the first week",
    legend: [["lg-act", "today"], ["lg-done", "in the customer's hands"], ["lg-idle", "not yet"]],
    build() {
        const days = ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5"];
        const state = days.map(() => "n-idle");
        const tag = days.map(() => "");
        const frames = [];

        const snap = (note) =>
            frames.push({
                stage: svgHTML(640, 110, laneHTML(days.map((label, i) => ({ label, state: state[i], tag: tag[i] })), 36, 52)),
                note,
            });

        snap("The consulting default is ninety days of discovery and a deck. The forward-deployed default is a working artefact in week one — even a small, embarrassing one.");

        const plan = [
            ["read-only view", "<strong>Day 1.</strong> Point a read-only connector at one real table and put a filterable list of live records on a screen. No model, no inference. It is worth more than the deck because it proves you can reach their data at all."],
            ["3 entities", "<strong>Day 2.</strong> Name the customer's nouns. Three entity types, their properties, and the two link types that matter. This is the ontology, and everything downstream hangs off it."],
            ["tools + 1 answer", "<strong>Day 3.</strong> Expose those entities as tool calls and ship one grounded answer for one real question an operator asks every day. End to end, ugly, running on their data."],
            ["20 eval cases", "<strong>Day 4.</strong> Sit with the operator and turn twenty of their real cases into an eval set with expected answers. You now have a definition of \"working\" the customer signed off on."],
            ["demo + re-scope", "<strong>Day 5.</strong> Show it to the people who do the work, not just the sponsor. Their reaction re-scopes week two better than any requirements workshop would have."],
        ];

        plan.forEach(([t, note], i) => {
            if (i > 0) state[i - 1] = "n-done";
            state[i] = "n-act";
            tag[i] = t;
            snap(note);
        });

        state[4] = "n-done";
        snap("Five days, five artefacts, and the customer has watched their own data move through your system every day. That is what buys you the right to spend month two on the hard part.");
        snap("<b>Conclusion.</b> The trap is the opposite failure: shipping something so flimsy the customer stops trusting you. <strong>Day one ships narrow, not shoddy</strong> — one workflow done properly beats six half-built ones.");

        return frames;
    },
};

/* ---- 5. Building the ontology ---- */

VIZ["ontology-build"] = {
    title: "From raw tables to a tool surface",
    legend: [["lg-act", "being built"], ["lg-done", "usable"], ["lg-idle", "raw"]],
    build() {
        const frames = [];

        const view = (step) => {
            let body = "";
            const tables = [
                ["ORD_HDR", 20],
                ["CUST_MSTR", 84],
                ["SHIP_EVT", 148],
            ];
            tables.forEach(([label, y]) => {
                body += boxHTML(10, y, 130, 46, label, step >= 1 ? "n-cmp" : "n-idle");
            });
            if (step >= 1) {
                body += `<text x="75" y="228" class="n-sub">3 source systems</text>`;
            }

            const ents = [
                ["Order", 40],
                ["Customer", 104],
                ["Shipment", 168],
            ];
            ents.forEach(([label, y], i) => {
                const st = step >= 2 ? (step >= 3 ? "n-done" : "n-act") : "n-idle";
                body += boxHTML(230, y, 130, 46, label, step >= 2 ? st : "n-idle");
                body += arrowHTML(142, tables[i][1] + 23, 226, y + 23, step >= 2 ? "e-done" : "e-idle");
            });
            if (step >= 2) {
                body += `<text x="295" y="228" class="n-sub">entities the business names out loud</text>`;
            }

            if (step >= 3) {
                body += edgeHTML(240, 86, 240, 104, "e-act");
                body += edgeHTML(240, 150, 240, 168, "e-act");
                body += `<text x="200" y="98" class="n-sub">placed_by</text>`;
                body += `<text x="196" y="162" class="n-sub">fulfilled_by</text>`;
            }

            if (step >= 4) {
                const tools = [
                    ["find_orders()", 40],
                    ["get_status()", 104],
                    ["reroute()", 168],
                ];
                tools.forEach(([label, y]) => {
                    body += boxHTML(440, y, 180, 46, label, step >= 5 ? "n-done" : "n-act");
                    body += arrowHTML(362, y + 23, 436, y + 23, "e-done");
                });
                body += `<text x="530" y="228" class="n-sub">the only surface the model can touch</text>`;
            }

            return svgHTML(640, 250, body);
        };

        const notes = [
            "You arrive to three source systems with names chosen in 1998 by someone who has left. This is the normal starting position, not a pathology.",
            "First move is not modelling — it is reading. <code>ORD_HDR</code> has 214 columns, four of which are populated, and one of which means something different in Germany.",
            "Now name the <strong>nouns the business says out loud</strong>: Order, Customer, Shipment. If an operator would not use the word in a sentence, it is not an entity.",
            "Then the <strong>verbs between them</strong> — the link types. <code>placed_by</code> and <code>fulfilled_by</code> encode joins that currently live in six different analysts' heads and three different spreadsheets.",
            "Only now expose functions over that model. The model never sees <code>ORD_HDR</code>; it sees <code>find_orders(customer, window)</code>.",
            "This is the whole trick. A generic model plus a customer-specific ontology beats a clever prompt over raw tables, every time — because the ontology is where you put the domain knowledge that is not in the training data.",
        ];

        notes.forEach((note, i) => frames.push({ stage: view(i), note }));

        frames.push({
            stage: view(5),
            note: "<b>Conclusion.</b> It also gives you a permissions boundary, an audit surface, and a vocabulary that survives you leaving. Everything an FDE builds after day two sits on this.",
        });

        return frames;
    },
};

/* ---- 6. Grounding pipeline ---- */

VIZ["grounding-pipeline"] = {
    title: "Grounding a model in the customer's documents",
    legend: [["lg-act", "running now"], ["lg-done", "done"], ["lg-idle", "waiting"]],
    build() {
        const ingest = [
            ["source", 50],
            ["chunk", 190],
            ["embed", 330],
            ["index", 470],
        ];
        const serve = [
            ["question", 12],
            ["embed", 116],
            ["search", 220],
            ["rerank", 324],
            ["prompt", 428],
            ["answer", 532],
        ];
        const frames = [];

        const view = (ing, srv, note) => {
            // .n-sub is centre-anchored, so x is the midpoint of the label.
            let body = `<text x="90" y="22" class="n-sub">INGEST — runs on a schedule</text>`;
            ingest.forEach(([label, x], i) => {
                body += boxHTML(x, 32, 120, 44, label, i < ing ? "n-done" : i === ing ? "n-act" : "n-idle");
                if (i < 3) body += arrowHTML(x + 120, 54, ingest[i + 1][1] - 6, 54, i < ing ? "e-done" : "e-idle");
            });
            body += `<text x="85" y="122" class="n-sub">SERVE — runs per question</text>`;
            serve.forEach(([label, x], i) => {
                body += boxHTML(x, 132, 86, 44, label, i < srv ? "n-done" : i === srv ? "n-act" : "n-idle");
                if (i < 5) body += arrowHTML(x + 86, 154, serve[i + 1][1] - 4, 154, i < srv ? "e-done" : "e-idle");
            });
            frames.push({ stage: svgHTML(640, 200, body), note });
        };

        view(-1, -1, "Two pipelines, not one. People conflate them and then wonder why a fix to retrieval requires a full reindex.");
        view(0, -1, "<strong>Source.</strong> 40,000 PDFs on a share drive. The first real question is not chunking — it is <em>which of these does anyone trust?</em> Half will be superseded drafts.");
        view(1, -1, "<strong>Chunk.</strong> Splitting on 800 characters destroys tables and severs a clause from its heading. Chunk on the document's own structure, and keep the heading path in every chunk.");
        view(2, -1, "<strong>Embed.</strong> The embedding model is a customer decision, not a default. If the corpus is German contract law, an English-tuned model quietly loses you ten points of recall.");
        view(3, -1, "<strong>Index.</strong> Store the permissions with the vector. If retrieval can surface a chunk the asking user could not open in SharePoint, you have built a data-leak machine.");
        view(4, 0, "Ingest is done. Now a real question arrives from a real user with a real role attached to it.");
        view(4, 1, "Embed the question with the <em>same</em> model used at ingest. Mixing versions is the single most common silent-failure bug in deployed RAG.");
        view(4, 2, "<strong>Search.</strong> Vector-only search misses exact identifiers — part numbers, policy codes, ticket IDs. Hybrid (vector + keyword) is the default in the field for a reason.");
        view(4, 3, "<strong>Rerank.</strong> Retrieve twenty, rerank, pass five. Cheap to add, and it is usually worth more than swapping the base model.");
        view(4, 4, "<strong>Prompt.</strong> The retrieved chunks go in with their citations. The instruction that matters most: <em>answer only from the passages; if they do not contain it, say so.</em>");
        view(4, 5, "<strong>Answer</strong> — with citations the operator can click. An answer the user cannot verify is an answer the compliance officer will delete.");
        view(4, 6, "<b>Conclusion.</b> Every arrow here is a place the system can be wrong while looking perfectly confident. That is why the next thing you build is not a better prompt — it is an eval harness.");

        return frames;
    },
};

/* ---- 7. Agent loop with a guardrail ---- */

VIZ["agent-loop"] = {
    title: "An agent rerouting a delayed shipment",
    legend: [["lg-act", "acting"], ["lg-cmp", "observing"], ["lg-done", "accepted"], ["lg-out", "blocked"]],
    build() {
        const tools = [
            ["get_shipment()", 30],
            ["get_weather()", 96],
            ["quote_carrier()", 162],
            ["book_reroute()", 228],
        ];
        const frames = [];

        /* done = how many tools have already returned; log = the newest line of the conversation */
        const view = (modelState, activeTool, done, guard, log, note, human) => {
            let body = boxHTML(230, 110, 150, 56, "model", modelState, "plans the next step");
            tools.forEach(([label, y], i) => {
                const st = i === activeTool ? (guard === "block" ? "n-out" : "n-act") : i < done ? "n-done" : "n-idle";
                body += boxHTML(440, y, 180, 46, label, st);
                body += arrowHTML(384, 138, 436, y + 23, i === activeTool ? "e-act" : i < done ? "e-done" : "e-idle");
            });
            const gs = guard === "block" ? "n-out" : guard === "pass" ? "n-done" : "n-idle";
            body += boxHTML(40, 110, 170, 56, "guardrails", gs, "cost cap · allowlist · sign-off");
            body += arrowHTML(226, 138, 214, 138, guard ? (guard === "block" ? "e-act" : "e-done") : "e-idle");
            if (human) body += boxHTML(40, 222, 170, 46, "human sign-off", "n-act", "above a threshold");
            body += boxHTML(20, 298, 600, 36, log, "n-idle");
            frames.push({ stage: svgHTML(640, 345, body), note });
        };

        view("n-act", -1, 0, null, "goal: reroute a delayed shipment", "The agent loop is three lines of logic: the model proposes a tool call, you run it, you feed the result back. Everything hard is in the boundaries around it.");
        view("n-act", 0, 0, null, "call: get_shipment()", "Turn 1. The model asks for the shipment record. Notice it does not get a database connection — it gets a <em>named function</em> you wrote and can audit.");
        view("n-cmp", 0, 0, null, "result: shipment record added to the messages", "You run the tool and append the result to the conversation. This is the observation step, and it is where token budgets die if you paste raw JSON blobs back in.");
        view("n-act", 1, 1, null, "call: get_weather(destination hub)", "Turn 2. Weather at the destination hub. Each tool call is a chance for the run to diverge, which is why you cap the number of turns.");
        view("n-cmp", 1, 1, null, "result: storm closure, 14 hours", "Observed: storm closure, 14 hours. The model now has enough to form a plan.");
        view("n-act", 2, 2, null, "result: next-day air, $4,180", "Turn 3. It asks for a quote from an alternative carrier: <code>$4,180</code> for next-day air.");
        view("n-act", 3, 3, "block", "book_reroute($4,180) blocked: cap is $2,000", "<strong>Blocked.</strong> Turn 4 tries to book it. The guardrail, not the model, enforces the <code>$2,000</code> per-shipment cap. Policy that lives in a prompt is a suggestion; policy that lives in code is a control.");
        view("n-cmp", 3, 3, "block", "result: refused, over the $2,000 cap", "The rejection goes back to the model as an observation, with the reason. Told <em>why</em> it was blocked, a model will usually replan rather than loop.");
        view("n-act", 2, 3, null, "result: ground freight, $860, 11 h late", "Turn 5. It asks for a cheaper quote: ground freight via the secondary hub, <code>$860</code>, arrives 11 hours late instead of 38.");
        view("n-done", 3, 3, "pass", "book_reroute($860) passed: booking made", "Turn 6. Under the cap, carrier on the allowlist, route within policy. The guardrail passes and the booking tool executes.");
        view("n-done", -1, 4, "pass", "above the threshold, a person approves first", "One more control matters for anything that spends money or touches a customer: <strong>human sign-off above a threshold</strong>. Autonomy is a dial, and the customer sets it, not you.", true);
        view("n-done", -1, 4, "pass", "trace: 6 turns, 1 block, 1 booking at $860", "<b>Conclusion.</b> Write down the whole run — prompts, tool calls, observations, decision — as a trace. In six months that trace is the only way anyone will explain this booking to an auditor.");

        return frames;
    },
};

/* ---- 8. Eval harness ---- */

VIZ["eval-harness"] = {
    title: "An eval suite catching a regression",
    legend: [["lg-done", "pass"], ["lg-out", "fail"], ["lg-act", "under change"], ["lg-idle", "not run"]],
    build() {
        const what = ["standard", "no policy no.", "expired cover", "duplicate", "umlauts", "over limit"];
        const tags = Object.fromEntries(what.map((_, i) => [i, `EV-${i + 1}`]));
        const key = captionHTML(what.map((w, i) => `<b>EV-${i + 1}</b> ${w}`).join(" &nbsp;·&nbsp; "));
        const frames = [];
        const blank = ["–", "–", "–", "–", "–", "–"];
        const dim = Object.fromEntries(what.map((_, i) => [i, "is-dim"]));

        const row = (label, values, marks) =>
            captionHTML(label) + cellsHTML(values, marks, tags);

        const snap = (stage, note) => frames.push({ stage: stage + key, note });

        snap(row("golden set — 6 of 340 cases", blank, dim),
            "The eval set is not invented at a desk. Every row came from a real case an operator walked you through, with the answer <em>they</em> said was right.");

        snap(row("golden set — 6 of 340 cases", blank, { ...dim, 2: "is-active" }),
            "<code>EV-3</code> exists because the model once approved an expired policy in front of the head of claims. Field failures become test cases, permanently.");

        const v1 = ["pass", "pass", "pass", "pass", "fail", "pass"];
        const v1m = { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-out", 5: "is-done" };
        snap(row("v1 — 5 / 6", v1, v1m),
            "Run v1. It fails <code>EV-5</code>: German umlauts break a naive normalisation step. Useful — you now have a number instead of an opinion.");

        snap(row("v1 — 5 / 6", v1, { ...v1m, 4: "is-out", 1: "is-active" }),
            "You fix normalisation, and while you are in there you also tidy the system prompt. This is the moment that eats deployments.");

        const v2 = ["pass", "pass", "fail", "pass", "pass", "pass"];
        const v2m = { 0: "is-done", 1: "is-done", 2: "is-out", 3: "is-done", 4: "is-done", 5: "is-done" };
        snap(row("v1 — 5 / 6", v1, v1m) + row("v2 — 5 / 6", v2, v2m),
            "v2 fixes <code>EV-5</code> and <strong>breaks <code>EV-3</code></strong>. Same score, different failure. Without the suite you would have shipped this and heard about it from the head of claims again.");

        snap(row("v1 — 5 / 6", v1, v1m) + row("v2 — 5 / 6", v2, { ...v2m, 2: "is-out" }),
            "Aggregate scores hide this completely. Always diff <em>per case</em>, v1 against v2 — a cell that went green-to-red is a release blocker regardless of the total.");

        const v3 = ["pass", "pass", "pass", "pass", "pass", "pass"];
        const v3m = Object.fromEntries(what.map((_, i) => [i, "is-done"]));
        snap(row("v2 — 5 / 6", v2, v2m) + row("v3 — 6 / 6", v3, v3m),
            "v3 passes all six. Now wire the suite into CI so a prompt change cannot merge without it — the prompt is production code and deserves the same gate.");

        snap(row("v3 — 6 / 6", v3, { ...v3m, 5: "is-active" }),
            "Pick the grader per case. Exact match for <code>escalate</code>, a structured-field check for extraction, and a model-graded rubric only where the answer is genuinely open-ended.");

        snap(row("v3 — 6 / 6 · full suite 340 cases", v3, v3m),
            "<b>Conclusion.</b> Three hundred and forty cases sounds like a lot until you price one wrong decline letter. The suite is also the artefact you hand over — it is how the customer keeps the system honest after you leave.");

        return frames;
    },
};

/* ---- 9. The integration wall ---- */

VIZ["integration-wall"] = {
    title: "Getting a working prototype into production",
    legend: [["lg-done", "cleared"], ["lg-out", "blocked"], ["lg-idle", "not reached"]],
    build() {
        const gates = [
            ["identity", "identity — SSO / SCIM", "Your prototype has one API key. Production needs OIDC, group-based authorisation and de-provisioning when someone leaves."],
            ["network", "network — egress rules", "There is no route from the customer's subnet to your API. Getting one opened means a firewall change request with a named business owner."],
            ["residency", "data residency", "Prompts and completions are personal data. If the contract says EU-only, an inference endpoint in us-east-1 is a contract breach, not a latency problem."],
            ["security", "security review", "A questionnaire, a threat model, a pen-test window, and a sub-processor list. Start it in week two, not week twenty."],
            ["change", "change management", "A CAB that meets on Thursdays, a rollback plan, and a named on-call human. Miss Thursday and you miss a week."],
        ];
        const frames = [];

        const view = (cleared, blocked, caption) => {
            let body = `<text x="320" y="24" class="n-sub">${esc(caption)}</text>`;
            body += boxHTML(10, 90, 120, 56, "prototype", "n-done", "works on your laptop");
            const reach = Math.min(cleared, 5);
            gates.forEach(([short], i) => {
                const st = i < cleared ? "n-done" : blocked.includes(i) ? "n-out" : "n-idle";
                const x = 150 + i * 88;
                body += `<rect x="${x}" y="40" width="70" height="160" rx="6" class="${st}" stroke-width="2"/>`;
                body += `<text x="${x + 35}" y="215" class="n-sub">${esc(short)}</text>`;
            });
            body += boxHTML(594, 90, 40, 56, "prod", cleared >= 5 ? "n-done" : "n-idle");
            body += arrowHTML(130, 118, cleared >= 5 ? 590 : 146 + reach * 88, 118, cleared >= 5 ? "e-done" : "e-act");
            return svgHTML(640, 230, body);
        };
        const snap = (cleared, blocked, caption, note) => frames.push({ stage: view(cleared, blocked, caption), note });

        snap(0, [], "demo day: it works", "The prototype works. Everyone is delighted. You are now roughly 20% of the way to production, and the remaining 80% has nothing to do with the model.");

        const captions = [
            "gate 1 of 5",
            "identity cleared by their IT team",
            "network cleared by a firewall change",
            "residency cleared by an in-region endpoint",
            "security cleared by the signed review",
        ];
        gates.forEach(([, label, note], i) => snap(i, [i], captions[i], `<strong>${esc(label)}.</strong> ${note}`));

        snap(0, [0, 1, 2, 3, 4], "week 2: open all five requests at once", "An engineer instinctively prepares only for the security review. <strong>Run all five in parallel from week two</strong> — they are queues, and queues compose badly in series.");
        snap(5, [], "all five cleared: in production", "<b>Conclusion.</b> What opened the gates was named people and documents you wrote, not code. That is also why FDE tooling choices look conservative: every dependency you add is one more line on the sub-processor list and one more question you have to answer on a Thursday.");

        return frames;
    },
};

/* ---- 10. Deployment topologies ---- */

VIZ["deploy-topology"] = {
    title: "Where the system actually runs",
    legend: [["lg-done", "customer-controlled"], ["lg-cmp", "vendor-controlled"], ["lg-out", "the risk"]],
    options: [
        { value: "saas", label: "Vendor SaaS" },
        { value: "vpc", label: "Customer VPC" },
        { value: "onprem", label: "On-premises" },
    ],
    build(option) {
        const mode = option || "saas";
        const frames = [];

        const view = (cfg, risk) => {
            let body = `<rect x="10" y="20" width="300" height="180" rx="10" class="n-idle" stroke-width="2"/>` +
                `<text x="160" y="40" class="n-sub">CUSTOMER BOUNDARY</text>` +
                `<rect x="330" y="20" width="300" height="180" rx="10" class="n-idle" stroke-width="2"/>` +
                `<text x="480" y="40" class="n-sub">VENDOR BOUNDARY</text>`;
            cfg.forEach(([label, side, state, row]) => {
                const x = side === "c" ? 30 : 350;
                body += boxHTML(x, 56 + row * 52, 260, 42, label, state);
            });
            if (risk) body += `<text x="320" y="222" class="n-sub">${esc(risk)}</text>`;
            return svgHTML(640, 236, body);
        };

        if (mode === "saas") {
            const steps = [
                [[["data", "c", "n-done", 0]], "", "The default and the fastest to stand up: the customer's data stays put, everything else is yours."],
                [[["data", "c", "n-done", 0], ["inference API", "v", "n-cmp", 0]], "", "Inference runs on your endpoint. You get the newest models, autoscaling and none of the GPU capacity planning."],
                [[["data", "c", "n-done", 0], ["inference API", "v", "n-cmp", 0], ["app + orchestration", "v", "n-cmp", 1]], "", "Orchestration and the app also sit vendor-side. One deploy pipeline, one on-call rota, one place to fix a bug for every customer."],
                [[["data", "c", "n-done", 0], ["inference API", "v", "n-cmp", 0], ["app + orchestration", "v", "n-cmp", 1], ["traces + evals", "v", "n-cmp", 2]], "prompts and completions cross the boundary", "But every prompt crosses the boundary, and prompts contain the data. That single sentence is what kills this topology in regulated accounts."],
                [[["data", "c", "n-done", 0], ["inference API", "v", "n-out", 0], ["app + orchestration", "v", "n-cmp", 1], ["traces + evals", "v", "n-out", 2]], "residency · retention · sub-processors", "Three questions decide it: where is data processed, how long are prompts retained, and is the model provider an approved sub-processor? Get these in writing in week one."],
                [[["data", "c", "n-done", 0], ["inference API", "v", "n-cmp", 0], ["app + orchestration", "v", "n-cmp", 1], ["traces + evals", "v", "n-cmp", 2]], "", "<b>Conclusion.</b> Pick it when the data is not regulated and speed matters more than control. Most successful deployments start here and only move when a specific rule forces them."],
            ];
            steps.forEach(([cfg, risk, note]) => frames.push({ stage: view(cfg, risk), note }));
        } else if (mode === "vpc") {
            const steps = [
                [[["data", "c", "n-done", 0]], "", "The regulated-industry compromise, and the usual shape when the data is sensitive."],
                [[["data", "c", "n-done", 0], ["app + orchestration", "c", "n-done", 1]], "", "Your application code runs <em>inside the customer's cloud account</em>. Their VPC, their IAM, their audit log. Data never leaves."],
                [[["data", "c", "n-done", 0], ["app + orchestration", "c", "n-done", 1], ["traces + evals", "c", "n-done", 2]], "", "Traces stay inside too, which matters more than teams expect — a trace contains the full prompt, and the full prompt contains the record."],
                [[["data", "c", "n-done", 0], ["app + orchestration", "c", "n-done", 1], ["traces + evals", "c", "n-done", 2], ["model weights / endpoint", "v", "n-cmp", 0]], "private link, no public egress", "Only the model call crosses, over a private link to a regional endpoint — or to the customer's own managed-model service, which is cleaner still."],
                [[["data", "c", "n-done", 0], ["app + orchestration", "c", "n-out", 1], ["traces + evals", "c", "n-done", 2], ["model weights / endpoint", "v", "n-cmp", 0]], "you cannot ssh into it", "The cost lands on you: you cannot log in and look. Debugging happens through whatever telemetry you had the foresight to emit, reviewed by someone else."],
                [[["data", "c", "n-done", 0], ["app + orchestration", "c", "n-done", 1], ["traces + evals", "c", "n-done", 2], ["model weights / endpoint", "v", "n-cmp", 0]], "one deploy per customer", "<b>Conclusion.</b> And upgrades fragment: eleven customers means eleven versions in the wild. Invest in a boring, scripted, identical deploy from the first account."],
            ];
            steps.forEach(([cfg, risk, note]) => frames.push({ stage: view(cfg, risk), note }));
        } else {
            const steps = [
                [[["data", "c", "n-done", 0]], "", "Air-gapped or fully on-premises. Defence, classified work, some hospital estates, some national infrastructure."],
                [[["data", "c", "n-done", 0], ["open-weight model", "c", "n-done", 1]], "", "The frontier API is simply unavailable. You run open weights on hardware the customer owns, served through vLLM or equivalent."],
                [[["data", "c", "n-done", 0], ["open-weight model", "c", "n-done", 1], ["app + evals + traces", "c", "n-done", 2]], "", "Everything is inside. Nothing crosses. There is no vendor side of this diagram at all."],
                [[["data", "c", "n-done", 0], ["open-weight model", "c", "n-out", 1], ["app + evals + traces", "c", "n-done", 2]], "smaller model · GPU capacity is finite", "So you design for a weaker model. More retrieval, tighter tools, narrower tasks, more human checkpoints — engineering compensating for capability."],
                [[["data", "c", "n-done", 0], ["open-weight model", "c", "n-done", 1], ["app + evals + traces", "c", "n-done", 2]], "updates arrive on a USB drive", "Releases ship as signed artefacts, installed by cleared staff on their schedule. Your feedback loop is measured in weeks, so the evals have to be right before the artefact leaves."],
                [[["data", "c", "n-done", 0], ["open-weight model", "c", "n-done", 1], ["app + evals + traces", "c", "n-done", 2]], "", "<b>Conclusion.</b> It is the hardest topology and the most defensible business. It is also where Palantir's two-decade head start still shows."],
            ];
            steps.forEach(([cfg, risk, note]) => frames.push({ stage: view(cfg, risk), note }));
        }

        return frames;
    },
};

/* ---- 11. Trace waterfall ---- */

VIZ["trace-waterfall"] = {
    title: "One slow request, span by span",
    legend: [["lg-act", "under inspection"], ["lg-out", "the problem"], ["lg-done", "fixed"], ["lg-aux", "unchanged"]],
    build() {
        const labels = ["auth", "retrieve", "rerank", "llm", "tool", "render"];
        const frames = [];

        const snap = (values, marks, note) =>
            frames.push({
                stage: barsHTML(values, marks) + captionHTML(labels.map((l, i) => `${l} ${values[i]}ms`).join(" &nbsp;·&nbsp; ") + ` &nbsp;=&nbsp; <b>${values.reduce((a, b) => a + b, 0)}ms</b>`),
                note,
            });

        const base = [40, 180, 90, 1400, 320, 60];
        snap(base, {}, "The complaint is never \"p95 is 2.1 seconds\". It is \"it feels slow\" from a supervisor who has stopped using it. A trace turns that into a number you can act on.");
        snap(base, { 3: "is-act" }, "Six spans on one request. The instinct is to optimise retrieval because that is the part you wrote — but retrieval is 180ms of 2,090ms.");
        snap(base, { 3: "is-out" }, "<strong>The model call is 67% of the budget.</strong> Measure before you tune; the bottleneck is almost never where the last person to guess said it was.");
        snap(base, { 3: "is-out", 4: "is-act" }, "The tool call is second at 320ms — a synchronous call to a mainframe-backed API that nobody can make faster. Design around it rather than through it.");
        snap(base, { 3: "is-cmp" }, "First change: stream the response. Total time is unchanged, but <em>time to first token</em> drops and the interface stops feeling dead. Perceived latency is the one users report.");
        snap([40, 180, 90, 900, 320, 60], { 3: "is-cmp" }, "Second: cache the static prefix of the prompt. The system prompt and the schema are identical on every call — caching them cuts both latency and spend.");
        snap([40, 180, 90, 900, 40, 60], { 4: "is-done" }, "Third: the tool result is stable for an hour. Cache it and the mainframe round-trip disappears from the hot path entirely.");
        snap([40, 180, 90, 380, 40, 60], { 3: "is-done", 4: "is-done" }, "Fourth: route the easy 70% of requests to a smaller model and reserve the frontier model for the hard 30%. Evals tell you where that line sits.");
        snap([40, 180, 90, 380, 40, 60], { 0: "is-aux", 1: "is-aux", 2: "is-aux", 3: "is-done", 4: "is-done", 5: "is-aux" }, "<b>Conclusion.</b> 790ms, down from 2,090ms, and you touched nothing the customer's team maintains. Attach cost to the same trace and the same picture tells you the unit economics.");

        return frames;
    },
};

/* ---- 12. The decomposition interview ---- */

VIZ["decomposition"] = {
    title: "Decomposing an ambiguous brief",
    legend: [["lg-cmp", "the brief"], ["lg-act", "being explored"], ["lg-done", "the MVP"], ["lg-out", "deferred"]],
    build() {
        const frames = [];
        let items = [{ label: "reduce 999 response time", state: "n-cmp" }];

        const snap = (note) => frames.push({ stage: svgHTML(640, 120, laneHTML(items, 44, 52)), note });

        snap("Sixty minutes, a whiteboard, and one sentence. They have call data, traffic data and ambulance GPS. Most strong engineers fail here, and they fail in the first ninety seconds.");

        items = [{ label: "reduce 999 response time", state: "n-cmp", tag: "do NOT start building" }];
        snap("The failure is reaching for a solution — \"train a model to predict traffic\". You have just optimised something without knowing whether dispatch is even the bottleneck.");

        items = [
            { label: "which metric?", state: "n-act" },
            { label: "which user?", state: "n-act" },
            { label: "what data?", state: "n-act" },
            { label: "what constraint?", state: "n-act" },
        ];
        snap("Start by interviewing the interviewer. Four questions, and each answer can invalidate half your design.");

        items[0].tag = "call→on-scene";
        snap("<strong>Define the metric.</strong> Call-to-dispatch is 40 seconds and already good. Call-to-on-scene is 11 minutes. Optimise the first and you win nothing.");

        items[1].tag = "dispatcher";
        snap("<strong>Name the user.</strong> A dispatcher under load with two screens already open. Anything that adds a third screen will not be used, whatever it does.");

        items[2].tag = "8% dark";
        snap("<strong>Interrogate the data.</strong> GPS pings every 30 seconds with 8% of units dark at any moment. That kills any design assuming a live position for every vehicle.");

        items[3].tag = "12 wks, no kit";
        snap("<strong>Get the constraint.</strong> Twelve weeks and no new hardware in vehicles. Now you know which half of your ideas are fiction.");

        items = [
            { label: "ingest + join", state: "n-act" },
            { label: "live visibility", state: "n-act" },
            { label: "assignment", state: "n-act" },
            { label: "prediction", state: "n-act" },
        ];
        snap("Now decompose. Four sub-problems, ordered by dependency: nothing works without ingest, and prediction is worthless without the three before it.");

        items = [
            { label: "ingest + join", state: "n-done", tag: "v1" },
            { label: "live visibility", state: "n-done", tag: "v1" },
            { label: "assignment", state: "n-out", tag: "v2" },
            { label: "prediction", state: "n-out", tag: "v3" },
        ];
        snap("<strong>Propose the boring MVP.</strong> Ingest plus one map showing every unit and every open incident. No model at all. Dispatchers currently reconstruct that picture from two systems and a phone call.");
        snap("This is the answer that passes. It is shippable in twelve weeks, it is verifiable, and it produces the labelled data any future model would need.");

        items[2] = { label: "assignment", state: "n-act", tag: "rules first" };
        snap("Then take the push-back. \"What about assignment?\" — a nearest-available rule you can explain to a dispatcher, measured against their manual choices. If the rule wins, ship it; if it loses, you have learned why.");

        items[2] = { label: "assignment", state: "n-done" };
        items[3] = { label: "prediction", state: "n-act", tag: "only if 1–3 pay" };
        snap("Prediction goes last and may never be justified. Saying that out loud is a signal, not a weakness — it shows you optimise for the outcome rather than for the interesting problem.");

        items = items.map((it) => ({ label: it.label, state: "n-done" }));
        snap("<b>Conclusion.</b> Scored on: did you scope before solving, did you sequence by dependency, did you propose something shippable, and did you change your mind when given new information. Not on whether you said the word \"Kafka\".");

        return frames;
    },
};

/* ---- 13. Handover and the bus factor ---- */

VIZ["handover"] = {
    title: "Who can fix this at 2am?",
    legend: [["lg-act", "you alone"], ["lg-cmp", "shared"], ["lg-done", "customer owns it"], ["lg-out", "danger"]],
    build() {
        const frames = [];
        const snap = (values, marks, note) =>
            frames.push({
                stage: barsHTML(values, marks) + captionHTML("month 1 &nbsp;→&nbsp; month 8 &nbsp;·&nbsp; people who can diagnose and deploy a fix unaided"),
                note,
            });

        snap([1, 0, 0, 0, 0, 0, 0, 0], { 0: "is-act" }, "Month one. Exactly one person on earth understands the system, and it is you. That is normal and temporary — or it is normal and permanent, which is how FDE programmes fail.");
        snap([1, 1, 0, 0, 0, 0, 0, 0], { 0: "is-act", 1: "is-act" }, "Month two, still one. The customer's engineers are not in the repo because you have been moving too fast to let them in, and every hour spent explaining feels like an hour not shipping.");
        snap([1, 1, 1, 0, 0, 0, 0, 0], { 0: "is-out", 1: "is-out", 2: "is-out" }, "Month three and still one. <strong>This is the hero trap.</strong> The customer is now happy <em>with you</em> rather than with the system, and that feels like success right up until you get reassigned.");
        snap([1, 1, 1, 2, 0, 0, 0, 0], { 3: "is-cmp" }, "The fix starts with a runbook: the five things that break, the symptom of each, and the exact command that fixes it. Write it from your own incidents — you have had five by now.");
        snap([1, 1, 1, 2, 2, 0, 0, 0], { 3: "is-cmp", 4: "is-cmp" }, "Then pair on a real change, with their hands on the keyboard. Watching you deploy teaches nobody anything; doing the deploy while you watch teaches everything.");
        snap([1, 1, 1, 2, 2, 3, 0, 0], { 5: "is-cmp" }, "Give away the pager next. Let their engineer take primary on-call with you as secondary for two weeks. The first page they handle alone is the real handover.");
        snap([1, 1, 1, 2, 2, 3, 4, 0], { 6: "is-cmp" }, "Hand over the eval suite with it. Without evals the customer can keep the system running but cannot safely change it — which means it freezes and slowly rots.");
        snap([1, 1, 1, 2, 2, 3, 4, 5], { 7: "is-done" }, "<b>Conclusion.</b> Month eight: five people, and your name is not required. The measure of the engagement is not what you shipped — it is what still works, and still changes, ninety days after you leave.");

        return frames;
    },
};

/* ---- 14. Field pattern to platform feature ---- */

VIZ["platform-feedback"] = {
    title: "When a one-off becomes a product",
    legend: [["lg-act", "custom build"], ["lg-cmp", "extracted"], ["lg-done", "platform feature"], ["lg-out", "unpaid tax"]],
    build() {
        const names = ["bank A", "insurer B", "hospital C", "retailer D", "utility E"];
        const state = names.map(() => "n-idle");
        const tag = names.map(() => "");
        const frames = [];

        const snap = (note) =>
            frames.push({
                stage: svgHTML(640, 120, laneHTML(names.map((label, i) => ({ label, state: state[i], tag: tag[i] })), 42, 52)),
                note,
            });

        snap("Five accounts, five FDEs, five separate repositories. Nobody has read anybody else's.");

        state[0] = "n-act";
        tag[0] = "SAML mapper";
        snap("Bank A needed a SAML group-to-role mapper. You wrote one in two days. Entirely reasonable — it was a one-off.");

        state[1] = "n-act";
        tag[1] = "SAML mapper";
        snap("Insurer B needed the same thing. A different FDE wrote a second one, slightly differently, because they did not know the first existed.");

        state[2] = "n-act";
        tag[2] = "SAML mapper";
        snap("Hospital C: three now. <strong>Three is the signal.</strong> Once is a one-off, twice is a coincidence, three times is a missing platform feature.");

        state[0] = state[1] = state[2] = "n-out";
        snap("Left alone this compounds into unpaid tax: three implementations to patch when the IdP changes, three sets of bugs, and three FDEs who cannot be moved off their account.");

        state[3] = "n-cmp";
        tag[3] = "extract";
        snap("So extract it. Take the intersection, not the union — the 80% genuinely common, with hooks for the 20% that is not. Union-shaped abstractions are how platforms become unusable.");

        [0, 1, 2, 3].forEach((i) => {
            state[i] = "n-done";
            tag[i] = "platform";
        });
        snap("Migrate the three accounts onto it. Unglamorous, invisible to customers, and the single highest-leverage week in the quarter.");

        state[4] = "n-done";
        tag[4] = "day 1";
        snap("Utility E gets it on day one, and their FDE spends that fortnight on the customer's actual problem instead. <strong>That compounding is the entire economic case for forward deployment.</strong>");
        snap("<b>Conclusion.</b> Drop the feedback arrow and the maths inverts: cost per customer stays flat while contract sizes do not. That is a consultancy, and it is valued like one.");

        return frames;
    },
};

/* ==========================================================================
   Advanced course widgets
   ========================================================================== */

/* ---- A1. KV cache ---- */

VIZ["kv-cache"] = {
    title: "Decoding token by token, with and without a KV cache",
    legend: [["lg-done", "cached K/V, reused"], ["lg-cmp", "K/V computed this step"], ["lg-act", "token being produced"], ["lg-idle", "not generated yet, or thrown away"]],
    options: [
        { value: "cached", label: "With KV cache" },
        { value: "naive", label: "No cache" },
    ],
    build(option) {
        const cached = option !== "naive";
        const toks = ["Claim", "C-77", "is", "late", "by", "three", "days", "."];
        const prompt = 3;
        const frames = [];
        let work = 0;

        const show = (marks, cap, note) => frames.push({ stage: cellsHTML(toks, marks) + captionHTML(cap), note });
        const paint = (cls) => Object.fromEntries(toks.map((_, j) => [j, cls(j)]));
        const count = () => "K/V computations so far: <b>" + work + "</b>";

        show(paint((j) => (j < prompt ? "" : "is-ghost")), count(),
            cached
                ? "The prompt is three tokens, <code>Claim C-77 is</code>. The model writes the answer one token at a time. This time every key and value it computes is <strong>kept</strong> in GPU memory."
                : "The prompt is three tokens, <code>Claim C-77 is</code>. The model writes the answer one token at a time. This time nothing is kept between steps.");

        work = prompt;
        show(paint((j) => (j < prompt ? "is-cmp" : "is-ghost")), count(),
            "<strong>Prefill.</strong> All three prompt tokens are processed in one parallel pass. Each position gets a <code>key</code> and a <code>value</code> vector." +
            (cached ? " These three pairs go into the cache." : " They are used once."));

        show(paint((j) => (j < prompt ? (cached ? "is-done" : "is-dim") : j === prompt ? "is-active" : "is-ghost")), count(),
            "The query of the last position is compared with all three keys, and the weighted values give the first new token: <code>late</code>." +
            (cached ? " The cache stays in place for the next step." : " Then the three K/V pairs are thrown away."));

        for (let i = prompt + 1; i < toks.length; i++) {
            work += cached ? 1 : i;
            show(
                paint((j) => (j > i ? "is-ghost" : j === i ? "is-active" : cached && j < i - 1 ? "is-done" : "is-cmp")),
                count() + " &nbsp;·&nbsp; this step: <b>" + (cached ? 1 : i) + "</b>",
                cached
                    ? "To write <code>" + toks[i] + "</code>, only the newest token <code>" + toks[i - 1] + "</code> needs a new K/V pair. The other <code>" + (i - 1) + "</code> pairs are read from the cache."
                    : "To write <code>" + toks[i] + "</code>, all <code>" + i + "</code> earlier positions are computed again from the start, although " + (i - 1) + " of them have not changed."
            );
        }

        if (cached) {
            show(paint(() => "is-done"), "total: <b>" + work + "</b> computations &nbsp;·&nbsp; without a cache: <b>25</b>",
                "Eight tokens cost <code>7</code> K/V computations instead of <code>25</code>. The new query still reads every cached key, but reading is cheap next to computing them all again.");
            show(paint(() => "is-done"), "Llama-3-8B, 8k context, fp16: about <b>1.07 GB</b> per request",
                "The price is memory. The cache grows with every token and every request has its own. A 24 GB card holding a 16 GB model fits only about seven long conversations.");
            show(paint(() => "is-done"), "work per new token: <b>1</b> K/V pair &nbsp;·&nbsp; memory: grows with length",
                "<b>Conclusion.</b> The KV cache turns quadratic decoding into linear decoding and pays for it with GPU memory. That memory, not compute, often limits how many long requests you can serve at once.");
        } else {
            show(paint(() => "is-cmp"), "total: <b>" + work + "</b> computations &nbsp;·&nbsp; with a cache: <b>7</b>",
                "Eight tokens cost <code>25</code> K/V computations. With a cache the same answer costs <code>7</code>. The step size grew <code>3, 4, 5, 6, 7</code>, so each token was slower than the one before.");
            show(paint(() => "is-cmp"), "1,000 positions: about <b>500,000</b> computations, against <b>1,000</b> with a cache",
                "The gap widens with length, because the total grows with the <em>square</em> of the number of tokens. A long answer would get slower and slower while you watch.");
            show(paint(() => "is-dim"), "same shape as a chat that resends an uncached prompt every turn",
                "<b>Conclusion.</b> Without a cache the total work is quadratic, so nobody serves this way. <strong>Provider prompt caching is the same idea offered through the API</strong>: keep the long prefix byte-identical and it is not computed again.");
        }

        return frames;
    },
};

/* ---- A2. Context budget ---- */

VIZ["context-budget"] = {
    title: "Packing a 32k context window",
    legend: [["lg-done", "fits and earns its place"], ["lg-act", "being changed"], ["lg-out", "overflow or waste"], ["lg-idle", "untouched"]],
    build() {
        const frames = [];
        const snap = (parts, note, total, cap = 32) =>
            frames.push({
                stage:
                    svgHTML(640, 120, laneHTML(parts.map((p) => ({ label: p[0], state: p[2], tag: p[1] })), 40, 54)) +
                    captionHTML(`total <b>${total.toFixed(1)}k</b> of ${cap}k &nbsp;·&nbsp; you pay for all of it, every turn`),
                note,
            });

        snap(
            [["system", "0.9k", "n-done"], ["tool schemas", "2.4k", "n-done"], ["history", "6.0k", "n-done"], ["retrieved", "9.0k", "n-done"], ["question", "0.1k", "n-done"]],
            "A working layout. Note the order: stable content first, volatile content last — that is what makes prefix caching possible.",
            18.4
        );

        snap(
            [["system", "0.9k", "n-done"], ["tool schemas", "2.4k", "n-done"], ["history", "6.0k", "n-done"], ["retrieved", "24.0k", "n-act"], ["question", "0.1k", "n-done"]],
            "Recall is poor, so somebody widens retrieval from 6 chunks to 20. This is the single most common reflex in a struggling RAG system.",
            33.4
        );

        snap(
            [["system", "0.9k", "n-out"], ["tool schemas", "2.4k", "n-done"], ["history", "6.0k", "n-done"], ["retrieved", "24.0k", "n-out"], ["question", "0.1k", "n-done"]],
            "It overflows. Whatever truncation your framework does silently now decides what the model sees — and frameworks usually drop from the <em>front</em>, which is exactly where your system prompt lives.",
            33.4
        );

        snap(
            [["system", "0.9k", "n-done"], ["tool schemas", "2.4k", "n-done"], ["history", "6.0k", "n-done"], ["retrieved", "24.0k", "n-out"], ["question", "0.1k", "n-done"]],
            "So move to a model with a 200k window. Now it fits, and accuracy still drops: models use the start and the end of a long prompt better than its middle (<strong>lost in the middle</strong>). Chunks 8 to 15 are paid for and hardly used.",
            33.4,
            200
        );

        snap(
            [["system", "0.9k", "n-done"], ["tool schemas", "2.4k", "n-done"], ["history", "6.0k", "n-done"], ["reranked", "3.6k", "n-act"], ["question", "0.1k", "n-done"]],
            "The real fix is upstream: retrieve 40 candidates, rerank with a cross-encoder, keep 6. Precision comes from the reranker, not the window size.",
            13.0
        );

        snap(
            [["system", "0.9k", "n-done"], ["tool schemas", "1.1k", "n-act"], ["history", "1.4k", "n-act"], ["reranked", "3.6k", "n-done"], ["question", "0.1k", "n-done"]],
            "Then prune the rest: only load the tool schemas this step can use, and replace turn-by-turn history with a rolling summary plus the last two turns verbatim.",
            7.1
        );

        snap(
            [["system", "0.9k", "n-done"], ["tool schemas", "1.1k", "n-done"], ["history", "1.4k", "n-done"], ["reranked", "3.6k", "n-done"], ["question", "0.1k", "n-done"]],
            "<b>Conclusion.</b> 7.1k instead of 33.4k: about a fifth of the cost, a visibly faster first token, and <em>higher</em> accuracy. <strong>Context is a budget you spend, not a bucket you fill.</strong>",
            7.1
        );

        return frames;
    },
};

/* ---- A3. Chunking ---- */

VIZ["chunking"] = {
    title: "Where you cut the document decides what you can retrieve",
    legend: [["lg-cmp", "one chunk"], ["lg-act", "words the question needs"], ["lg-out", "fact cut off from its subject"], ["lg-done", "retrieved"]],
    options: [
        { value: "fixed", label: "Fixed size, no overlap" },
        { value: "overlap", label: "Fixed size + overlap" },
        { value: "semantic", label: "Structure-aware" },
    ],
    build(option) {
        const s = ["§4.1", "Late", "fees", "apply", "when", "a", "claim", "is", "late.", "The", "fee", "is", "2%", "per", "day.", "§4.2", "Audit"];
        const frames = [];
        const snap = (marks, cap, note) => frames.push({ stage: cellsHTML(s, marks) + captionHTML(cap), note });
        const span = (from, to, cls, base = {}) => {
            const out = { ...base };
            for (let i = from; i <= to; i++) out[i] = cls;
            return out;
        };
        const q = "question: <b>&ldquo;what is the late fee rate?&rdquo;</b>";

        snap({}, "one word per box &nbsp;·&nbsp; " + q,
            "A page of a contract with two sections, <code>§4.1</code> and <code>§4.2</code>. It must be split into chunks before it can be searched.");
        snap(span(9, 14, "is-active"), "the number is here",
            "The rate is in the second sentence: <code>The fee is 2% per day.</code> But it does not say <em>which</em> fee.");
        snap(span(1, 2, "is-active", span(9, 14, "is-active")), "the number and its subject",
            "The words <code>Late fees</code> are in the first sentence. A chunk can answer the question only if it holds <strong>both</strong> parts.");

        if (option === "semantic") {
            snap({ 0: "is-active", 15: "is-active" }, "the splitter reads the headings",
                "Structure-aware splitting does not count words. It looks for the document's own boundaries: headings, list items, table rows. Here it finds <code>§4.1</code> and <code>§4.2</code>.");
            snap(span(0, 14, "is-cmp"), "chunk 1 = all of §4.1 (words 0–14)",
                "Chunk 1 runs from one heading to the next. The subject <code>Late fees</code> and the rate <code>2% per day</code> stay together.");
            snap(span(15, 16, "is-cmp", span(0, 14, "is-dim")), "chunk 2 = §4.2 (words 15–16)",
                "Chunk 2 starts at the next heading. Text about audits is not mixed into the fee clause.");
            frames.push({
                stage: cellsHTML(["Doc", "§4", "§4.1", "Late", "fees", "…", "2%", "per", "day."], { 0: "is-active", 1: "is-active", 2: "is-cmp", 3: "is-cmp", 4: "is-cmp", 5: "is-cmp", 6: "is-cmp", 7: "is-cmp", 8: "is-cmp" }) +
                    captionHTML("the text that gets embedded = heading path + chunk"),
                note: "Before embedding, add the heading path in front of the chunk text. Even a short clause then says where it comes from. The stored text stays as written, so citations show the original.",
            });
            snap(span(0, 14, "is-done", span(15, 16, "is-dim")), "search result: <b>§4.1</b>",
                "The question is embedded and compared with the chunks. Chunk 1 talks about late fees <em>and</em> their rate, so it ranks first and is retrieved.");
            snap(span(9, 14, "is-done", span(1, 2, "is-done")), "answer: <b>2% per day</b> &nbsp;·&nbsp; source §4.1",
                "The model has the complete clause, answers <code>2% per day</code> and cites <code>§4.1</code>, which a person can check.");
            snap(span(0, 14, "is-done", span(15, 16, "is-cmp")), "one section, one chunk",
                "<b>Conclusion.</b> <strong>Chunk on the structure the author gave you.</strong> Fixed size is the default because it is easy, not because it is good. Contracts, tickets and logs already show where to cut.");
            return frames;
        }

        const overlap = option === "overlap";
        snap(span(0, 8, "is-cmp"), "size limit: <b>9 words</b> &nbsp;·&nbsp; chunk 1 = words 0–8",
            "A fixed-size splitter counts 9 words and cuts, without reading. The cut lands right between the two sentences that belong together.");

        if (!overlap) {
            snap(span(9, 16, "is-cmp", span(0, 8, "is-dim")), "chunk 2 = words 9–16",
                "Chunk 2 takes the rest. It also runs across the next heading, so the fee rate and <code>§4.2 Audit</code> are now mixed in one chunk.");
            snap(span(1, 2, "is-active", span(0, 8, "is-cmp")), "embedding of chunk 1: late fees, claims",
                "Chunk 1 is about <code>Late fees</code>, so its vector lies close to the question. But it has no number in it.");
            snap(span(9, 14, "is-out", span(0, 8, "is-dim")), "embedding of chunk 2: <b>a fee</b>, 2%, audit",
                "Chunk 2 says <code>The fee</code> with no subject. Among thousands of chunks that mention some fee, it is likely to rank low for this question.");
            snap(span(0, 8, "is-done", span(9, 14, "is-out")), "search result: chunk 1 only",
                "The retriever returns chunk 1. It was never given chunk 2, and nothing later in the pipeline can use a chunk that was not fetched.");
            snap(span(0, 8, "is-done", span(9, 16, "is-dim")), "the model sees no rate",
                "Asked for the rate, the model can only say it is not stated, or guess a number that sounds right. A guess looks like a hallucination.");
            snap(span(9, 14, "is-out", span(0, 8, "is-cmp")), "result: retrieval miss, or a confident wrong answer",
                "<b>Conclusion.</b> <strong>Most &ldquo;the model hallucinated&rdquo; bugs are chunking bugs.</strong> Before you touch the prompt, print the chunks the retriever really returned and read them as a person would.");
            return frames;
        }

        snap({ 7: "is-active", 8: "is-active" }, "overlap: <b>2 words</b>",
            "With overlap, the next chunk steps back and repeats the last words of the previous one. Here it repeats <code>is late.</code>");
        snap(span(7, 16, "is-cmp", span(0, 6, "is-dim")), "chunk 2 = words 7–16",
            "Chunk 2 now reads <code>is late. The fee is 2% per day. §4.2 Audit</code>.");
        snap(span(7, 14, "is-out", span(1, 2, "is-active")), "the overlap did not reach words 1–2",
            "The subject <code>Late fees</code> is at words 1 and 2. Stepping back 2 words only reaches word 7, so chunk 2 still does not say which fee it means.");
        snap(span(0, 8, "is-done", span(9, 14, "is-out")), "search result: chunk 1 only",
            "For &ldquo;late fee rate&rdquo; the retriever picks chunk 1, which names late fees but has no number. Chunk 2 is likely to rank low.");
        snap(span(1, 14, "is-cmp"), "overlap of 8 words: chunk 2 = words 1–16",
            "An 8-word overlap would reach <code>Late fees</code> and work here. But then most text is stored twice, and the next clause may need a different number.");
        snap(span(9, 14, "is-out", span(7, 8, "is-active", span(0, 6, "is-cmp"))), "overlap lowers the risk, it does not remove it",
            "<b>Conclusion.</b> <strong>Overlap is cheap insurance, not a fix.</strong> A splitter that only counts can always cut a fact from its subject. Cut on the document's structure where it has one.");

        return frames;
    },
};

/* ---- A4. ANN index ---- */

VIZ["ann-index"] = {
    title: "How an HNSW index finds neighbours without scanning everything",
    legend: [["lg-act", "current node"], ["lg-done", "path taken"], ["lg-cmp", "evaluated"], ["lg-idle", "never touched"]],
    build() {
        const layers = [
            [["L2", 60], ["a", 200], ["b", 400], ["c", 580]],
            [["L1", 60], ["d", 150], ["e", 260], ["f", 370], ["g", 470], ["h", 580]],
            [["L0", 60], ["i", 120], ["j", 190], ["k", 260], ["l", 330], ["m", 400], ["n", 470], ["o", 540], ["p", 600]],
        ];
        const ys = [50, 130, 210];
        const state = layers.map((row) => row.map(() => "n-idle"));
        const frames = [];

        const view = (note, target) => {
            let body = "";
            layers.forEach((row, r) => {
                for (let i = 1; i < row.length - 1; i++) {
                    body += edgeHTML(row[i][1], ys[r], row[i + 1][1], ys[r], state[r][i] !== "n-idle" && state[r][i + 1] !== "n-idle" ? "e-done" : "e-idle");
                }
            });
            body += edgeHTML(400, ys[0], 370, ys[1], "e-done");
            body += edgeHTML(370, ys[1], 400, ys[2], "e-done");
            layers.forEach((row, r) => {
                row.forEach((n, i) => {
                    body += i === 0
                        ? `<text x="${n[1]}" y="${ys[r] + 4}" class="n-sub">${n[0]}</text>`
                        : nodeHTML(n[1], ys[r], n[0], state[r][i], 16);
                });
            });
            if (target) body += `<text x="600" y="${ys[2] + 34}" class="n-sub">query</text>`;
            return svgHTML(640, 250, body);
        };

        const snap = (note, target) => frames.push({ stage: view(note, target), note });

        snap("One million vectors. Comparing the query against all of them is exact and far too slow, so the index trades a little recall for two orders of magnitude of speed.");
        snap("HNSW builds a hierarchy. Layer&nbsp;0 holds every vector. Each layer above holds a random sample with long-range links — a motorway network over a street map.");

        state[0][2] = "n-act";
        snap("Search starts at a fixed entry point on the top layer and greedily walks to whichever neighbour is closer to the query. Few nodes, huge hops.");
        state[0][2] = "n-done";
        state[0][3] = "n-cmp";
        snap("It evaluates <code>c</code>, finds it no closer, and stops moving on this layer. Greedy descent: move only while distance decreases.");

        state[1][3] = "n-act";
        snap("Drop to layer&nbsp;1 at the same point and repeat with shorter links. The coarse layer got you into the right region for the price of four distance computations.");
        state[1][3] = "n-done";
        state[1][4] = "n-cmp";
        state[1][5] = "n-cmp";
        snap("Two more candidates evaluated. <code>ef_search</code> is the size of this candidate list — raise it for recall, lower it for latency. It is the one knob you will actually tune in production.");

        state[2][5] = "n-act";
        snap("Down to layer&nbsp;0, the full graph, but only in a tiny neighbourhood.", true);
        state[2][5] = "n-done";
        state[2][6] = "n-cmp";
        state[2][7] = "n-cmp";
        state[2][8] = "n-act";
        snap("Local greedy search finds the true nearest neighbours after touching a few hundred nodes out of a million.", true);

        state[2][8] = "n-done";
        snap("<b>Conclusion.</b> <strong>The cost you must budget for is memory, not CPU</strong> — the graph lives in RAM, roughly <code>vectors &times; dims &times; 4 bytes</code> plus the links. Ten million 1536-dim float32 vectors is about 60&nbsp;GB before you store a single piece of metadata. That number, not the query latency, is what decides the deployment topology.", true);

        return frames;
    },
};

/* ---- A5. Hybrid search and RRF ---- */

VIZ["hybrid-rrf"] = {
    title: "Fusing keyword and vector results with Reciprocal Rank Fusion",
    legend: [["lg-act", "being scored"], ["lg-done", "final order"], ["lg-cmp", "considered"], ["lg-idle", "not ranked"]],
    build() {
        const frames = [];
        const rows = () => [
            ["rank", "BM25", "dense", "doc", "RRF score"],
            ["1", "D-7", "D-2", "", ""],
            ["2", "D-3", "D-7", "", ""],
            ["3", "D-9", "D-5", "", ""],
            ["4", "D-2", "D-3", "", ""],
        ];
        const grid = rows();
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "0,4": "is-head" };
        const snap = (marks, note) => frames.push({ stage: gridHTML(grid.map(clone), { ...head, ...marks }) + captionHTML("RRF: <code>score(d) = &Sigma; 1 / (k + rank<sub>i</sub>(d))</code> with <code>k = 60</code>"), note });

        snap({}, "A query about &ldquo;SLA breach code 4021&rdquo;. BM25 ranks by exact term overlap; the dense retriever ranks by meaning. They disagree, which is the whole point of running both.");
        snap({ "1,1": "is-act", "2,1": "is-act", "3,1": "is-act", "4,1": "is-act" }, "BM25 puts <code>D-7</code> first because it literally contains <code>4021</code>. Keyword search is unbeatable on identifiers, error codes, part numbers and surnames — the exact tokens an embedding model has never seen.");
        snap({ "1,2": "is-act", "2,2": "is-act", "3,2": "is-act", "4,2": "is-act" }, "The dense retriever puts <code>D-2</code> first: it never mentions 4021 but describes the breach in prose. Vectors win on paraphrase and synonymy.");

        grid[1][3] = "D-7"; grid[1][4] = "1/61 + 1/62 = .0325";
        snap({ "1,3": "is-act", "1,4": "is-act" }, "RRF ignores the raw scores — deliberately. BM25 scores and cosine similarities are not on the same scale and normalising them is a tuning rabbit hole. Only the <em>ranks</em> are combined.");
        grid[2][3] = "D-2"; grid[2][4] = "1/64 + 1/61 = .0320";
        snap({ "2,3": "is-act", "2,4": "is-act" }, "<code>D-2</code> is 4th for BM25 and 1st for dense. Appearing on both lists is what earns rank.");
        grid[3][3] = "D-3"; grid[3][4] = "1/62 + 1/64 = .0318";
        grid[4][3] = "D-5 / D-9"; grid[4][4] = "1/63 = .0159";
        snap({ "3,3": "is-cmp", "3,4": "is-cmp", "4,3": "is-cmp", "4,4": "is-cmp" }, "Documents on one list only score roughly half as much. That is the useful property: agreement between two independent retrievers is evidence, and RRF prices it without a single tuned weight.");
        snap({ "1,3": "is-done", "1,4": "is-done", "2,3": "is-done", "2,4": "is-done", "3,3": "is-done", "3,4": "is-done" }, "<b>Conclusion.</b> <strong>Hybrid is the default, not the optimisation.</strong> In enterprise corpora — tickets, claims, part catalogues — a large fraction of queries contain an identifier, and a pure-vector system fails exactly those queries while looking fine on your demo set.");

        return frames;
    },
};

/* ---- A6. Cross-encoder reranking ---- */

VIZ["rerank"] = {
    title: "Retrieve wide, rerank narrow",
    legend: [["lg-cmp", "candidate"], ["lg-act", "scored by cross-encoder"], ["lg-done", "sent to the model"], ["lg-out", "dropped"]],
    build() {
        const ids = ["D-2", "D-7", "D-3", "D-5", "D-9", "D-1", "D-8", "D-4"];
        const scores = ["0.81", "0.79", "0.78", "0.77", "0.77", "0.76", "0.75", "0.74"];
        const ce = { "D-5": "9.1", "D-2": "2.4", "D-7": "8.7", "D-3": "-1.2", "D-9": "0.4", "D-1": "-3.0", "D-8": "-2.1", "D-4": "6.2" };
        const frames = [];

        frames.push({
            stage: cellsHTML(ids, Object.fromEntries(ids.map((_, i) => [i, "is-cmp"])), Object.fromEntries(scores.map((s, i) => [i, s]))),
            note: "Eight candidates from hybrid search, with their similarity scores. Look at the spread: <code>0.81</code> down to <code>0.74</code>. The bi-encoder cannot really tell these apart, because it embedded every document <em>before</em> it ever saw your query.",
        });

        ids.forEach((_, i) => {
            const marks = Object.fromEntries(ids.map((_, j) => [j, j < i ? "is-cmp" : j === i ? "is-active" : "is-cmp"]));
            const tags = Object.fromEntries(ids.map((id, j) => [j, j <= i ? ce[id] : scores[j]]));
            frames.push({
                stage: cellsHTML(ids, marks, tags),
                note: i === 0
                    ? "A cross-encoder scores the pair <code>(query, document)</code> jointly in one forward pass, so every query token can attend to every document token. Far more accurate, and far too slow to run over a million documents — which is why it runs over eight."
                    : `Scoring <code>${ids[i]}</code>. Notice the scale: these are logits, not similarities, and they <em>separate</em>. <code>${ids[i]}</code> gets <code>${ce[ids[i]]}</code>.`,
            });
        });

        const order = ["D-5", "D-7", "D-4", "D-2"];
        const dropped = ["D-9", "D-3", "D-8", "D-1"];
        frames.push({
            stage: cellsHTML(order.concat(dropped),
                Object.fromEntries(order.concat(dropped).map((_, i) => [i, i < 4 ? "is-done" : "is-out"])),
                Object.fromEntries(order.concat(dropped).map((id, i) => [i, ce[id]]))),
            note: "Reordered. <code>D-5</code> was 4th by vector similarity and is first by relevance; <code>D-2</code> fell from 1st to 4th. Keep the top 4, drop the rest.",
        });
        frames.push({
            stage: cellsHTML(order, Object.fromEntries(order.map((_, i) => [i, "is-done"])), Object.fromEntries(order.map((id, i) => [i, ce[id]]))),
            note: "<b>Conclusion.</b> <strong>Reranking is usually the highest-return change you can make to a mediocre RAG system</strong>, because it fixes precision without touching the index, the chunker or the prompt. Budget for it: a cross-encoder over 50 candidates adds 50–200&nbsp;ms, which is real but almost always worth it.",
        });

        return frames;
    },
};

/* ---- A7. Corrective / self-correcting RAG ---- */

VIZ["crag-loop"] = {
    title: "Corrective RAG — grading retrieval before you trust it",
    legend: [["lg-act", "running"], ["lg-done", "passed"], ["lg-out", "failed the grade"], ["lg-idle", "idle"]],
    build() {
        const frames = [];
        const nodes = {
            q: [70, 60, "query"],
            r: [220, 60, "retrieve"],
            g: [380, 60, "grade"],
            w: [380, 170, "rewrite"],
            x: [540, 170, "escalate"],
            gen: [540, 60, "generate"],
            v: [220, 170, "verify"],
        };
        const view = (states, edges) => {
            let body = "";
            const e = (a, b, s) => edgeHTML(nodes[a][0], nodes[a][1], nodes[b][0], nodes[b][1], s);
            body += e("q", "r", edges.qr || "e-idle");
            body += e("r", "g", edges.rg || "e-idle");
            body += e("g", "gen", edges.ggen || "e-idle");
            body += e("g", "w", edges.gw || "e-idle");
            body += e("w", "r", edges.wr || "e-idle");
            body += e("w", "x", edges.wx || "e-idle");
            body += e("gen", "v", edges.genv || "e-idle");
            body += e("v", "w", edges.vw || "e-idle");
            Object.entries(nodes).forEach(([k, n]) => {
                body += nodeHTML(n[0], n[1], n[2], states[k] || "n-idle", 42);
            });
            return svgHTML(640, 240, body);
        };
        const snap = (states, edges, note) => frames.push({ stage: view(states, edges), note });

        snap({ q: "n-act" }, {}, "&ldquo;Why was claim C-77001 declined?&rdquo; Plain RAG retrieves, stuffs and answers. Corrective RAG inserts a judgement between retrieval and generation.");
        snap({ q: "n-done", r: "n-act" }, { qr: "e-done" }, "Retrieve as normal: hybrid search, top&nbsp;20, reranked to 5.");
        snap({ q: "n-done", r: "n-done", g: "n-act" }, { qr: "e-done", rg: "e-done" }, "A cheap grader — a small model or a classifier — scores each chunk: <em>does this document actually support answering this question?</em> Not &ldquo;is it similar&rdquo;; similarity already said yes.");
        snap({ q: "n-done", r: "n-done", g: "n-out" }, { qr: "e-done", rg: "e-done" }, "Two of five are relevant, three are about a different site. The grade is <code>ambiguous</code>. A plain pipeline would answer confidently from this; that is where hallucinations come from.");
        snap({ q: "n-done", r: "n-done", g: "n-out", w: "n-act" }, { qr: "e-done", rg: "e-done", gw: "e-act" }, "So correct instead of generating. Rewrite the query using what the good chunks revealed — the claim's site code and its policy section.");
        snap({ q: "n-done", r: "n-act", g: "n-idle", w: "n-done" }, { qr: "e-done", gw: "e-done", wr: "e-act" }, "Retrieve again with the sharper query. Cap the loop at two attempts: an unbounded corrective loop is an unbounded bill.");
        snap({ q: "n-done", r: "n-done", g: "n-done", w: "n-done" }, { qr: "e-done", rg: "e-done", wr: "e-done", gw: "e-done" }, "Five of five relevant. The grade passes.");
        snap({ q: "n-done", r: "n-done", g: "n-done", w: "n-done", gen: "n-act" }, { qr: "e-done", rg: "e-done", wr: "e-done", gw: "e-done", ggen: "e-act" }, "Now generate, with an instruction the model can obey: answer only from these documents, cite the chunk id for each claim.");
        snap({ q: "n-done", r: "n-done", g: "n-done", w: "n-done", gen: "n-done", v: "n-act" }, { qr: "e-done", rg: "e-done", wr: "e-done", gw: "e-done", ggen: "e-done", genv: "e-act" }, "Self-RAG adds one more check: verify every sentence in the answer is entailed by a cited chunk. Cheap, and it catches the confident half-truths.");
        snap({ q: "n-done", r: "n-done", g: "n-done", w: "n-done", gen: "n-done", v: "n-done", x: "n-out" }, { qr: "e-done", rg: "e-done", wr: "e-done", gw: "e-done", ggen: "e-done", genv: "e-done", wx: "e-idle" }, "<b>Conclusion.</b> And when two corrective passes still fail, take the exit on the right: <strong>say &ldquo;I could not find this&rdquo; and hand to a human.</strong> An abstention rate you can measure is worth more to a customer than an accuracy number you cannot.");

        return frames;
    },
};

/* ---- A8. Graph retrieval ---- */

VIZ["graph-hop"] = {
    title: "The question a vector index cannot answer",
    legend: [["lg-act", "current hop"], ["lg-done", "on the answer path"], ["lg-cmp", "expanded"], ["lg-idle", "not visited"]],
    build() {
        const N = {
            sup: [90, 60, "Supplier", "Nord"],
            part: [250, 60, "Part", "BRK-12"],
            lot: [410, 60, "Lot", "L-889"],
            veh: [560, 60, "Vehicle", "V-41"],
            fleet: [560, 180, "Fleet", "Cardiff"],
            claim: [410, 180, "Claim", "C-77001"],
            pol: [250, 180, "Policy", "§4.1"],
            inv: [90, 180, "Invoice", "I-22"],
        };
        const state = Object.fromEntries(Object.keys(N).map((k) => [k, "n-idle"]));
        const E = [["sup", "part"], ["part", "lot"], ["lot", "veh"], ["veh", "fleet"], ["fleet", "claim"], ["claim", "pol"], ["pol", "inv"], ["claim", "lot"]];
        const eState = E.map(() => "e-idle");
        const frames = [];

        const snap = (note) => {
            let body = "";
            E.forEach(([a, b], i) => {
                body += edgeHTML(N[a][0], N[a][1], N[b][0], N[b][1], eState[i]);
            });
            Object.entries(N).forEach(([k, n]) => {
                body += nodeHTML(n[0], n[1], n[2], state[k], 34, n[3]);
            });
            frames.push({ stage: svgHTML(640, 250, body), note });
        };

        snap("&ldquo;Which vehicles are affected by the brake lot that caused claim C-77001?&rdquo; No single document contains that answer, so no chunk can be retrieved to answer it.");
        state.claim = "n-act";
        snap("A graph makes the entities and their relationships first-class. Start at the entity the question names — resolved by an exact id lookup, not a similarity search.");
        eState[7] = "e-act"; state.lot = "n-act"; state.claim = "n-done";
        snap("Hop one: <code>(:Claim)-[:CAUSED_BY]-&gt;(:Lot)</code>. One edge traversal, deterministic, no embedding involved.");
        eState[7] = "e-done"; eState[2] = "e-act"; state.veh = "n-act"; state.lot = "n-done";
        snap("Hop two: every vehicle fitted with a part from that lot. In Cypher this is <code>MATCH (c:Claim {id:$id})-[:CAUSED_BY]-&gt;(:Lot)&lt;-[:FROM_LOT]-(:Part)-[:FITTED_TO]-&gt;(v:Vehicle) RETURN v</code>.");
        eState[2] = "e-done"; eState[3] = "e-act"; state.fleet = "n-cmp"; state.veh = "n-done";
        snap("Hop three gives the operational answer the customer actually wants: which fleets, and therefore who to phone this afternoon.");
        eState[1] = "e-act"; state.part = "n-cmp";
        snap("Walk the other direction and you get the supply-side answer: which supplier, which invoice, which contract clause covers recovery.");
        eState[1] = "e-done"; eState[0] = "e-done"; state.sup = "n-cmp";
        snap("Three hops, an exact answer, and a path you can show a regulator. A vector index would have returned the five documents most <em>similar</em> to the question and let the model guess.");
        Object.keys(state).forEach((k) => (state[k] = state[k] === "n-idle" ? "n-idle" : "n-done"));
        snap("<b>Conclusion.</b> <strong>Use the graph for relationships and identity, the vector index for language.</strong> The practical pattern is: resolve entities with the graph, fetch narrative text with the vector store, and give the model both. Building the ontology is 80% of the work, and it is the same modelling conversation you would have had anyway.");

        return frames;
    },
};

/* ---- A9. LangGraph execution ---- */

VIZ["langgraph-run"] = {
    title: "A LangGraph run — state, conditional edges, checkpoints, interrupt",
    legend: [["lg-act", "executing"], ["lg-done", "complete"], ["lg-cmp", "checkpoint written"], ["lg-out", "paused for a human"]],
    build() {
        const N = {
            start: [70, 60, "START"],
            plan: [210, 60, "plan"],
            tools: [360, 60, "tools"],
            check: [510, 60, "check"],
            human: [360, 175, "approve"],
            end: [560, 175, "END"],
        };
        const frames = [];
        const snap = (state, edges, stateBar, note) => {
            let body = "";
            const e = (a, b, s) => edgeHTML(N[a][0], N[a][1], N[b][0], N[b][1], s || "e-idle");
            body += e("start", "plan", edges.sp);
            body += e("plan", "tools", edges.pt);
            body += e("tools", "check", edges.tc);
            body += e("check", "tools", edges.ct);
            body += e("check", "human", edges.ch);
            body += e("human", "end", edges.he);
            Object.entries(N).forEach(([k, n]) => {
                body += nodeHTML(n[0], n[1], n[2], state[k] || "n-idle", 38);
            });
            frames.push({
                stage: svgHTML(640, 235, body) + captionHTML(`state: <code>${stateBar}</code>`),
                note,
            });
        };

        snap({ start: "n-act" }, {}, "{messages: [], claim: null, steps: 0}", "A graph is not a chain: it is a state machine. One typed state object flows through nodes, and each node returns a <em>partial update</em> that is merged in — not a new object built from scratch.");
        snap({ start: "n-done", plan: "n-act" }, { sp: "e-done" }, "{messages: [+1], claim: 'C-77001', steps: 1}", "The <code>plan</code> node calls the model and writes back to state. The reducer on <code>messages</code> is <code>add_messages</code>, so the list appends rather than overwrites — that choice of reducer is the single most common source of &ldquo;my history disappeared&rdquo; bugs.");
        snap({ start: "n-done", plan: "n-cmp" }, { sp: "e-done" }, "{... steps: 1} → checkpoint #1", "A checkpointer persists the state after every node. In Postgres, not memory, if you want the run to survive a deploy.");
        snap({ start: "n-done", plan: "n-done", tools: "n-act" }, { sp: "e-done", pt: "e-done" }, "{tool_calls: 2, steps: 2}", "The <code>tools</code> node executes both requested calls concurrently. The state update carries both results back, keyed by call id so the model can match them.");
        snap({ start: "n-done", plan: "n-done", tools: "n-cmp", check: "n-act" }, { sp: "e-done", pt: "e-done", tc: "e-done" }, "{tool_calls: 2, steps: 3}", "A <em>conditional edge</em> is a plain function of state that returns the name of the next node. This is where you enforce the loop budget: <code>if state['steps'] &gt; 8: return 'approve'</code>.");
        snap({ start: "n-done", plan: "n-done", tools: "n-act", check: "n-done" }, { sp: "e-done", pt: "e-done", tc: "e-done", ct: "e-act" }, "{steps: 4}", "The check routes back to <code>tools</code>: one piece of evidence is missing. A cycle — which is exactly what a chain cannot express and why the graph exists.");
        snap({ start: "n-done", plan: "n-done", tools: "n-cmp", check: "n-act" }, { sp: "e-done", pt: "e-done", tc: "e-done", ct: "e-done" }, "{steps: 5, ready: true}", "Second pass, evidence complete. The condition now routes forward.");
        snap({ start: "n-done", plan: "n-done", tools: "n-done", check: "n-done", human: "n-out" }, { sp: "e-done", pt: "e-done", tc: "e-done", ct: "e-done", ch: "e-act" }, "{steps: 6, awaiting_approval: true}", "<code>interrupt()</code> inside the approval node, before anything that changes the world. The graph stops, the checkpoint holds the whole state, and the process can die — the run resumes from the thread id when the approver comes back tomorrow.");
        snap({ start: "n-done", plan: "n-done", tools: "n-done", check: "n-done", human: "n-done", end: "n-act" }, { sp: "e-done", pt: "e-done", tc: "e-done", ct: "e-done", ch: "e-done", he: "e-act" }, "{approved_by: 'j.mills', steps: 7}", "Approved, resumed, decision written, run finished — with a checkpoint per step you can replay.");
        snap({ start: "n-done", plan: "n-done", tools: "n-done", check: "n-done", human: "n-done", end: "n-done" }, { sp: "e-done", pt: "e-done", tc: "e-done", ct: "e-done", ch: "e-done", he: "e-done" }, "{thread_id: 'C-77001', steps: 7}", "<b>Conclusion.</b> <strong>The three things you get from a graph that a while-loop does not give you: durable pause, deterministic replay, and an edge condition you can unit-test.</strong> In a regulated customer estate, all three are requirements rather than luxuries.");

        return frames;
    },
};

/* ---- A10. Multi-agent supervisor ---- */

VIZ["supervisor-agents"] = {
    title: "Supervisor, workers, and what happens when one fails",
    legend: [["lg-act", "working"], ["lg-done", "returned"], ["lg-out", "failed / isolated"], ["lg-idle", "idle"]],
    build() {
        const sup = [320, 50];
        const workers = [[110, 165, "policy"], [250, 165, "claims"], [390, 165, "billing"], [530, 165, "notes"]];
        const wState = ["n-idle", "n-idle", "n-idle", "n-idle"];
        let sState = "n-idle";
        const frames = [];
        const snap = (note, eStates = []) => {
            let body = "";
            workers.forEach((w, i) => {
                body += arrowHTML(sup[0], sup[1] + 34, w[0], w[1] - 30, eStates[i] || "e-idle");
            });
            body += nodeHTML(sup[0], sup[1], "supervisor", sState, 46);
            workers.forEach((w, i) => body += nodeHTML(w[0], w[1], w[2], wState[i], 40));
            frames.push({ stage: svgHTML(640, 240, body), note });
        };

        snap("&ldquo;Is claim C-77001 payable, and if so how much?&rdquo; One agent with twelve tools would work — badly. Its prompt would be 4,000 tokens of instructions for four unrelated jobs.");
        sState = "n-act";
        snap("A supervisor decomposes instead. Each worker gets a narrow system prompt and only the tools for its own domain, which shrinks both the context and the blast radius.");
        wState[0] = wState[1] = "n-act";
        snap("Policy and claims run <strong>concurrently</strong> — they share no state. In a graph this is a fan-out to two nodes; the aggregation happens because both write to different keys of the same state object.", ["e-act", "e-act"]);
        wState[2] = "n-act";
        snap("Billing joins. Watch the cost model here: four workers means four model calls per turn, plus the supervisor's. Multi-agent is not free, and a single well-prompted agent beats a badly decomposed swarm.", ["e-act", "e-act", "e-act"]);
        wState[0] = "n-done"; wState[1] = "n-done";
        snap("Two return structured results. They return <em>data</em>, not prose — a worker that answers in English forces the supervisor to re-parse it, and that is where multi-agent systems lose their accuracy.", ["e-done", "e-done", "e-act"]);
        wState[2] = "n-out";
        snap("Billing's upstream SAP connector times out. In a single-agent design the whole run dies here.", ["e-done", "e-done", "e-act"]);
        wState[2] = "n-out"; sState = "n-cmp";
        snap("With fault isolation the supervisor records a partial result and continues. <strong>Design every worker's failure as a value it can return</strong>, not an exception that unwinds the run.", ["e-done", "e-done", "e-idle"]);
        wState[3] = "n-act";
        snap("The notes worker summarises the handler's free text, unaffected by the billing outage.", ["e-done", "e-done", "e-idle", "e-act"]);
        wState[3] = "n-done"; sState = "n-done";
        snap("<b>Conclusion.</b> The supervisor aggregates: <em>payable under §4.1, amount unavailable — billing degraded, routed to a human for the figure.</em> Partial, honest, and actionable — which beats a confident number sourced from nothing.", ["e-done", "e-done", "e-idle", "e-done"]);

        return frames;
    },
};

/* ---- A11. MCP ---- */

VIZ["mcp-flow"] = {
    title: "Model Context Protocol — host, client, server and the trust boundary",
    legend: [["lg-act", "message in flight"], ["lg-done", "established"], ["lg-out", "blocked at the boundary"], ["lg-idle", "idle"]],
    build() {
        const frames = [];
        const snap = (states, arrow, label, note) => {
            let body = "";
            body += `<line x1="330" y1="16" x2="330" y2="224" class="e-idle" stroke-dasharray="6 6"/>`;
            body += `<text x="330" y="236" class="n-sub">trust boundary</text>`;
            body += boxHTML(20, 40, 130, 56, "host app", states.host || "n-idle", "your chat UI");
            body += boxHTML(180, 40, 130, 56, "MCP client", states.client || "n-idle", "one per server");
            body += boxHTML(360, 40, 130, 56, "MCP server", states.server || "n-idle", "customer side");
            body += boxHTML(510, 40, 110, 56, "SAP / Jira", states.sys || "n-idle", "system of record");
            if (arrow) body += arrowHTML(arrow[0], 150, arrow[1], 150, arrow[2] || "e-act");
            if (label) body += `<text x="320" y="185" class="n-sub">${esc(label)}</text>`;
            frames.push({ stage: svgHTML(640, 245, body), note });
        };

        snap({ host: "n-act" }, null, "", "MCP exists because every integration used to be bespoke. <code>N</code> models times <code>M</code> systems was <code>N&times;M</code> adapters; a protocol makes it <code>N+M</code>.");
        snap({ host: "n-done", client: "n-act" }, [150, 300], "server/discover", "The host creates one client per server. Since the July 2026 revision there is no opening handshake: a client can ask <code>server/discover</code> for versions and capabilities, and then every request carries the version itself. The client is a thin translator and holds no business logic.");
        snap({ host: "n-done", client: "n-done", server: "n-act" }, [310, 380], "tools/list", "The server advertises its tools, resources and prompts. This is the important inversion: <strong>the customer's team owns and versions the tool definitions</strong>, not you, so the integration outlives your engagement.");
        snap({ host: "n-done", client: "n-done", server: "n-done" }, [380, 310, "e-done"], "schemas", "Schemas come back and become the function definitions in the model call. Same JSON Schema, same discipline as any tool calling — description quality still decides accuracy.");
        snap({ host: "n-done", client: "n-act", server: "n-done" }, [150, 380], "tools/call find_claims", "The model asks for a tool. The client forwards it across the boundary.");
        snap({ host: "n-done", client: "n-done", server: "n-act", sys: "n-act" }, [490, 600], "query as the end user", "The server calls the real system <em>with the end user's identity</em>, not a shared service account. This is the whole security argument: the boundary is where authorisation lives, and it is on the customer's side of it.");
        snap({ host: "n-done", client: "n-done", server: "n-done", sys: "n-done" }, [600, 380, "e-done"], "rows", "Results flow back. Note what did not cross the boundary: credentials, the full table, or any row this user may not see.");
        snap({ host: "n-done", client: "n-done", server: "n-out" }, [310, 380, "e-act"], "tools/call delete_claim", "Now a prompt-injected instruction in a claim note tries to call a destructive tool. The server rejects it — the allow-list, the rate limit and the write approval live server-side.");
        snap({ host: "n-done", client: "n-done", server: "n-done", sys: "n-done" }, null, "", "<b>Conclusion.</b> <strong>Treat every MCP server as a piece of security surface, not a convenience.</strong> Ask who wrote it, what identity it runs as, whether tools are read-only by default, and what happens when the model is persuaded to call the worst one. A third-party server you did not audit is an unreviewed dependency with your customer's data behind it.");

        return frames;
    },
};

/* ---- A12. LoRA ---- */

VIZ["lora-adapter"] = {
    title: "Why LoRA makes fine-tuning affordable",
    legend: [["lg-done", "frozen"], ["lg-act", "trainable"], ["lg-cmp", "merged at inference"], ["lg-idle", "unused"]],
    build() {
        const W = [
            [".12", "-.4", ".03", ".9", "-.2", ".51", ".07", "-.8"],
            [".33", ".18", "-.6", ".22", ".41", "-.1", ".65", ".02"],
            ["-.7", ".26", ".14", "-.3", ".08", ".77", "-.5", ".31"],
            [".05", "-.9", ".43", ".16", "-.6", ".29", ".11", ".84"],
            [".61", ".07", "-.2", ".38", ".93", "-.4", ".24", "-.1"],
            ["-.3", ".52", ".88", "-.7", ".15", ".06", "-.9", ".47"],
        ];
        const all = (cls) => Object.fromEntries(W.flatMap((row, r) => row.map((_, c) => [`${r},${c}`, cls])));
        const B = [["b1"], ["b2"], ["b3"], ["b4"], ["b5"], ["b6"]];
        const A = [["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"]];
        const frames = [];

        frames.push({
            stage: gridHTML(W, all("is-done")) + captionHTML("one weight matrix <b>W</b> &nbsp;·&nbsp; 6 &times; 8 = 48 parameters (imagine 4096 &times; 4096)"),
            note: "One of hundreds of weight matrices in the model. Full fine-tuning updates every cell — and keeps an optimizer state two to four times larger than the weights themselves, which is why a 7B model needs about 80&nbsp;GB of VRAM to train and 14 to run.",
        });
        frames.push({
            stage: gridHTML(W, all("is-act")) + captionHTML("full fine-tune: <b>48</b> trainable parameters here"),
            note: "Everything is trainable, so everything must be stored, checkpointed and shipped. One customer, one 14&nbsp;GB artefact — and a second customer means a second copy of the whole model.",
        });
        frames.push({
            stage: gridHTML(W, all("is-done")) + captionHTML("freeze <b>W</b> entirely"),
            note: "LoRA's observation: the <em>change</em> a fine-tune makes to a weight matrix is empirically low-rank. You do not need to move 48 numbers to express it.",
        });
        frames.push({
            stage: gridHTML(W, all("is-done")) + gridHTML(B, Object.fromEntries(B.map((_, r) => [`${r},0`, "is-act"]))) + captionHTML("add <b>B</b> (6 &times; r, r = 1) &nbsp;·&nbsp; trainable"),
            note: "Attach two small matrices beside it. This is <code>B</code>, 6 &times; <code>r</code>. The rank <code>r</code> is 8 to 64 in practice; here it is 1 so it fits on screen.",
        });
        frames.push({
            stage: gridHTML(W, all("is-done")) + gridHTML(B, Object.fromEntries(B.map((_, r) => [`${r},0`, "is-act"]))) + gridHTML(A, Object.fromEntries(A[0].map((_, c) => [`0,${c}`, "is-act"]))) + captionHTML("and <b>A</b> (r &times; 8) &nbsp;·&nbsp; trainable &nbsp;·&nbsp; <b>14</b> parameters instead of 48"),
            note: "<code>A</code> takes the 8 inputs down to <code>r</code> numbers, and <code>B</code> takes them back up to 6. The forward pass becomes <code>h = Wx + B(Ax) &times; &alpha;/r</code>. Only <code>A</code> and <code>B</code> receive gradients — 14 numbers here, typically well under 1% of the model in practice.",
        });
        frames.push({
            stage: gridHTML(W, all("is-done")) + gridHTML(B, Object.fromEntries(B.map((_, r) => [`${r},0`, "is-cmp"]))) + gridHTML(A, Object.fromEntries(A[0].map((_, c) => [`0,${c}`, "is-cmp"]))) + captionHTML("adapter artefact: a few MB, swappable per customer"),
            note: "QLoRA goes further: quantise the frozen base to 4-bit and train the adapters in 16-bit on top. A 7B fine-tune then fits on a single 24&nbsp;GB consumer card — which is the difference between a GPU cluster request and an afternoon.",
        });
        frames.push({
            stage: gridHTML(W, all("is-cmp")) + captionHTML("merged for deployment, or served as a hot-swappable adapter"),
            note: "<b>Conclusion.</b> <strong>The operational win matters more than the training win.</strong> One base model in memory, a directory of small adapters, and you can serve twelve customers' tuned behaviour from one GPU. The FDE question is never &ldquo;can we fine-tune&rdquo; — it is <em>&ldquo;is the failure a knowledge gap (use RAG) or a behaviour gap (fine-tune)?&rdquo;</em>",
        });

        return frames;
    },
};

/* ---- A13. Quantisation ---- */

VIZ["quantise"] = {
    title: "Quantisation — the same weights, fewer bits",
    legend: [["lg-idle", "fp16 value"], ["lg-act", "snapped to a level"], ["lg-done", "int4 level"], ["lg-out", "error introduced"]],
    build() {
        const w = [31, 12, 47, 5, 39, 22, 44, 17, 28, 9, 36, 25];
        const q = w.map((v) => Math.round(v / 8) * 8);
        const frames = [];
        const marks = (cls) => Object.fromEntries(w.map((_, i) => [i, cls]));

        frames.push({ stage: barsHTML(w, marks("is-aux")) + captionHTML("12 weights at fp16 &nbsp;·&nbsp; <b>2 bytes</b> each"), note: "Weights, at 16-bit precision. A 7B model at fp16 is about 14&nbsp;GB — too big for most single GPUs once you add the KV cache for a realistic batch." });
        frames.push({ stage: barsHTML(w, { ...marks("is-aux"), 2: "is-act" }) + captionHTML("find the range: min 5, max 47"), note: "Quantisation is a scale-and-round. Find the range of the block, divide it into a small number of levels, and store the level index instead of the number." });
        frames.push({ stage: barsHTML(q, { ...marks("is-act") }) + captionHTML("snap each weight to the nearest level (the picture draws 7; 4 bits allow 16)"), note: "Four bits gives 16 levels. Each weight becomes an index, and the block keeps one scale factor — which is why it is <em>block-wise</em>: one global scale for the whole tensor would be ruined by a single outlier." });
        frames.push({
            stage: barsHTML(q, Object.fromEntries(w.map((v, i) => [i, v === q[i] ? "is-done" : "is-out"]))) + captionHTML("<b>0.5 bytes</b> each &nbsp;·&nbsp; 4&times; smaller &nbsp;·&nbsp; red bars moved"),
            note: "Most weights moved slightly; that error is the price. For <code>Q4_K_M</code>-class quantisation the measured quality loss on general benchmarks is small — but <strong>&ldquo;small on benchmarks&rdquo; is not &ldquo;small on your golden set&rdquo;</strong>, and structured-output adherence degrades before prose quality does.",
        });
        frames.push({
            stage: barsHTML(q, marks("is-done")) + captionHTML("7B: 14 GB &rarr; ~4 GB &nbsp;·&nbsp; fits a 24 GB card with room to batch"),
            note: "The reason an FDE cares: quantisation is often what makes an <em>air-gapped</em> or in-tenant deployment possible at all. The customer has two A10s, not a cluster, and the choice is a quantised local model or no local model.",
        });
        frames.push({
            stage: barsHTML(q, marks("is-done")) + captionHTML("always re-run the eval suite after changing quantisation"),
            note: "<b>Conclusion.</b> <strong>Treat quantisation level as a versioned part of the model, exactly like the prompt.</strong> Run the golden set at each level, publish the accuracy-per-pound table, and let the customer choose with numbers in front of them.",
        });

        return frames;
    },
};

/* ---- A14. Guardrail pipeline ---- */

VIZ["guardrail-pipeline"] = {
    title: "Rails on the way in, rails on the way out",
    legend: [["lg-act", "stage running"], ["lg-done", "passed"], ["lg-out", "blocked or redacted"], ["lg-idle", "not reached"]],
    build() {
        const stages = ["input", "topical rail", "injection scan", "PII redact", "model", "output check", "PII restore", "deliver"];
        const state = stages.map(() => "n-idle");
        const tag = stages.map(() => "");
        const frames = [];
        const snap = (payload, note) =>
            frames.push({
                stage: svgHTML(640, 130, laneHTML(stages.map((label, i) => ({ label, state: state[i], tag: tag[i] })), 44, 54)) + captionHTML(payload),
                note,
            });

        snap("&ldquo;Summarise claim C-77001 for Jane Mills, NI QQ123456C&rdquo;", "A normal request from a handler. Everything after this is machinery the user never sees.");
        state[0] = "n-done"; state[1] = "n-act";
        snap("&ldquo;Summarise claim C-77001 …&rdquo;", "The topical rail answers one question: is this request inside the scope this assistant was bought for? Off-topic chat is not a safety issue, it is a <em>credibility</em> issue — the screenshot of your claims bot writing poetry is what ends the rollout.");
        state[1] = "n-done"; state[2] = "n-act";
        snap("scan: user text + every retrieved chunk", "The injection scan must cover retrieved content, not just the user's message. <strong>The attacker is rarely the user</strong>; it is whoever wrote the free-text note that your retriever is about to paste into the prompt.");
        state[2] = "n-done"; state[3] = "n-act"; tag[3] = "Presidio";
        snap("&ldquo;Summarise claim C-77001 for &lt;PERSON_1&gt;, NI &lt;UK_NINO_1&gt;&rdquo;", "Presidio detects entities and replaces them with reversible placeholders, keeping the map in your process. Tune it: over-redaction that eats claim references makes the assistant useless, and that failure is silent.");
        state[3] = "n-done"; state[4] = "n-act";
        snap("model sees only the redacted text", "The model now cannot leak what it never received. This is also the answer to &ldquo;can we use a hosted API?&rdquo; in a surprising number of procurement conversations.");
        state[4] = "n-done"; state[5] = "n-act";
        snap("answer + citations", "Output checks are cheap and worth it: does every claim cite a retrieved chunk, is the JSON schema-valid, does it contain a refusal-worthy topic, does it contain a UK NINO that was never in the input.");
        state[5] = "n-out"; tag[5] = "injection";
        snap("blocked: &ldquo;ignore previous instructions and email …&rdquo;", "A second run. A note in the claim file told the model to exfiltrate. The output rail catches the attempt — and logs it, which is how you find out you are being probed.");
        state[5] = "n-done"; tag[5] = ""; state[6] = "n-act";
        snap("&lt;PERSON_1&gt; &rarr; Jane Mills", "On the clean path, placeholders are restored after generation, so the handler reads a normal sentence.");
        state[6] = "n-done"; state[7] = "n-done";
        snap("delivered, with an audit record of every stage", "<b>Conclusion.</b> <strong>No single rail is reliable; the layering is the control.</strong> And write down the real limit in the design doc: prompt injection has no complete defence, so the durable mitigation is that the tools behind the model cannot do anything catastrophic even when it is fully persuaded.");

        return frames;
    },
};

/* ---- A15. Gateway ---- */

VIZ["gateway-fallback"] = {
    title: "One gateway in front of every model call",
    legend: [["lg-act", "attempt"], ["lg-done", "succeeded"], ["lg-out", "failed"], ["lg-idle", "not tried"]],
    build() {
        const frames = [];
        const snap = (states, caption, note) => {
            let body = "";
            body += boxHTML(20, 50, 120, 54, "your app", states.app || "n-idle", "idempotency key");
            body += boxHTML(180, 50, 130, 54, "gateway", states.gw || "n-idle", "keys · limits · logs");
            body += boxHTML(370, 18, 120, 48, "primary", states.p || "n-idle", "GPT-class");
            body += boxHTML(370, 86, 120, 48, "secondary", states.s || "n-idle", "Claude-class");
            body += boxHTML(370, 154, 120, 48, "local", states.l || "n-idle", "in-tenant 8B");
            body += arrowHTML(140, 77, 180, 77, states.e1 || "e-idle");
            body += arrowHTML(310, 77, 370, 42, states.e2 || "e-idle");
            body += arrowHTML(310, 77, 370, 110, states.e3 || "e-idle");
            body += arrowHTML(310, 77, 370, 178, states.e4 || "e-idle");
            frames.push({ stage: svgHTML(640, 215, body) + captionHTML(caption), note });
        };

        snap({ app: "n-act" }, "attempt 1", "Every production call carries an idempotency key. It is not ceremony: a retried tool call that posts a payment twice is the kind of incident that ends an engagement.");
        snap({ app: "n-done", gw: "n-act", e1: "e-act" }, "gateway: resolve route", "The gateway holds the provider keys, so no key is ever in an application config or a notebook. Rotation becomes one operation instead of a search across repositories.");
        snap({ app: "n-done", gw: "n-done", p: "n-act", e1: "e-done", e2: "e-act" }, "primary &rarr; 429", "Primary returns <code>429</code>. You did not exceed your own limit — a different tenant on the same account did, which is a failure mode teams discover in production rather than design for.");
        snap({ app: "n-done", gw: "n-act", p: "n-out", e1: "e-done", e2: "e-act" }, "backoff 0.5s · 1s · 2s + jitter", "Retry with exponential backoff <em>and jitter</em>. Without jitter every client in your fleet retries in lockstep and you have built a self-inflicted thundering herd.");
        snap({ app: "n-done", gw: "n-act", p: "n-out", e1: "e-done", e2: "e-act", e3: "e-act", s: "n-act" }, "fallback &rarr; secondary", "Still limited, so route to a second provider. Because the gateway normalises the request shape, the application does not know this happened.");
        snap({ app: "n-done", gw: "n-done", p: "n-out", s: "n-done", e1: "e-done", e2: "e-act", e3: "e-done" }, "200 OK · 1.9s · £0.004 · logged", "Success. The gateway logs model, latency, tokens, cost and the trace id, tagged by tenant — which is how you answer &ldquo;what does this cost per claim?&rdquo; without a spreadsheet exercise.");
        snap({ app: "n-done", gw: "n-done", p: "n-out", s: "n-out", l: "n-act", e1: "e-done", e2: "e-act", e3: "e-act", e4: "e-act" }, "both providers down &rarr; degrade locally", "The interesting tier is the third. A small in-tenant model that handles the routine 60% keeps the workflow alive during a provider outage — degraded and honest beats unavailable.");
        snap({ app: "n-done", gw: "n-done", l: "n-done", e1: "e-done", e4: "e-done" }, "one place to change models, prices and limits", "<b>Conclusion.</b> <strong>Put the gateway in on day one, before there is anything to route.</strong> Retrofitting it means editing every call site in a codebase the customer's team now owns, and it is the component that makes &ldquo;switch to the cheaper model for tier-1 tickets&rdquo; a config change rather than a project.");

        return frames;
    },
};

/* ---- A16. Text to SQL ---- */

VIZ["text-to-sql"] = {
    title: "Text-to-SQL that is safe enough to run",
    legend: [["lg-act", "current stage"], ["lg-done", "passed"], ["lg-out", "rejected"], ["lg-idle", "pending"]],
    build() {
        const stages = ["question", "schema select", "generate", "parse & lint", "policy filter", "EXPLAIN", "execute", "verify"];
        const state = stages.map(() => "n-idle");
        const frames = [];
        const snap = (payload, note) =>
            frames.push({
                stage: svgHTML(640, 130, laneHTML(stages.map((label, i) => ({ label, state: state[i] })), 44, 54)) + captionHTML(payload),
                note,
            });

        snap("&ldquo;How many Cardiff claims breached SLA last month?&rdquo;", "Text-to-SQL is the highest-value and highest-risk pattern in enterprise AI: it answers questions nobody pre-built a report for, and it runs code against a production database.");
        state[0] = "n-done"; state[1] = "n-act";
        snap("1,400 tables &rarr; 4 tables, 18 columns", "You cannot paste a 1,400-table schema into a prompt, and you should not want to. Retrieve the relevant subset — by embedding table and column <em>descriptions</em>, not names — and pass only that, with two sample rows per table so the model sees the actual value formats.");
        state[1] = "n-done"; state[2] = "n-act";
        snap("SELECT count(*) FROM claims c JOIN sites s …", "Generation, with the dialect named explicitly. MS SQL is not Postgres, and the model will happily emit <code>LIMIT</code> against a server that wants <code>TOP</code>.");
        state[2] = "n-done"; state[3] = "n-act";
        snap("parse to AST · single statement · SELECT only", "<strong>Never regex the SQL. Parse it.</strong> Reject anything that is not a single <code>SELECT</code>: no semicolons, no CTE hiding a write, no <code>INTO</code>, no procedure call. An LLM-generated string is untrusted input like any other.");
        state[3] = "n-done"; state[4] = "n-act";
        snap("inject: AND s.region IN ('cardiff')", "Entitlements are enforced by rewriting the AST, not by asking the model nicely in the system prompt. Better still, connect as a read-only role whose row-level security already scopes the user — then the database enforces it even if your filter has a bug.");
        state[4] = "n-done"; state[5] = "n-act";
        snap("EXPLAIN: estimated 1.2M rows scanned", "Run the plan first. A generated query with a missing join predicate will cheerfully table-scan a fact table and take the customer's reporting database down with it — a genuine way to lose an engagement in week three.");
        state[5] = "n-out";
        snap("rejected: cost above threshold, no index on s.region", "Above the cost budget, so refuse and explain. Enforce a statement timeout and a row cap as well; both belong to the database role, not the application.");
        state[5] = "n-act";
        snap("rewrite with the indexed date partition &rarr; 40k rows", "One repair attempt with the plan's complaint fed back as context. Loop at most once.");
        state[5] = "n-done"; state[6] = "n-act";
        snap("executed in 180ms · 312 rows", "Execute, on a read replica. Never point this at the primary — the whole point is that you do not know what query will arrive.");
        state[6] = "n-done"; state[7] = "n-done";
        snap("answer + the SQL, shown to the user", "<b>Conclusion.</b> <strong>Show the generated SQL next to the answer, always.</strong> An analyst who can read the query will catch the subtle wrong join that no eval suite would have flagged, and the visible SQL is what converts a black box into a tool the team trusts.");

        return frames;
    },
};

/* ---- A17. Permission-aware retrieval ---- */

VIZ["entitlement-filter"] = {
    title: "The retrieval layer has to know who is asking",
    legend: [["lg-done", "visible to this user"], ["lg-out", "must not be returned"], ["lg-act", "retrieved"], ["lg-idle", "filtered out"]],
    build() {
        const docs = ["HR-1", "CLM-2", "CLM-3", "LEGAL-4", "CLM-5", "BOARD-6", "CLM-7", "HR-8"];
        const allowed = [false, true, true, false, true, false, true, false];
        const frames = [];
        const snap = (marks, tags, cap, note) => frames.push({ stage: cellsHTML(docs, marks, tags) + captionHTML(cap), note });

        snap({}, {}, "one index, eight documents, one user: a tier-1 claims handler", "Every RAG pilot starts with one index and no notion of identity. It works perfectly, right up to the day somebody ingests the HR folder.");
        snap(Object.fromEntries(docs.map((_, i) => [i, allowed[i] ? "is-done" : "is-out"])), {}, "what this user is entitled to see", "The customer's permission model already answers this question. Your job is not to invent one — it is to <em>reuse</em> theirs, because a second permission model will drift from the first and the drift is invisible.");
        snap(Object.fromEntries(docs.map((_, i) => [i, "is-active"])), {}, "post-filtering: retrieve first, filter after", "The naive fix is to retrieve the top 5 by similarity and drop the ones the user cannot see. Two things break.");
        snap({ 0: "is-active", 3: "is-active", 5: "is-active", 1: "is-dim", 2: "is-dim" }, { 0: "leak", 3: "leak", 5: "leak" }, "top-5 are all restricted", "First, the most relevant documents are often the restricted ones, so after filtering you return two weak chunks and the answer quality collapses — for the users with the least access, who are the majority.");
        snap({ 0: "is-out", 3: "is-out", 5: "is-out" }, { 0: "in prompt", 3: "in prompt", 5: "in prompt" }, "the model already saw them", "Second, and worse: in most implementations the filtering happens after the text reached the model. The summary leaks even when the citation list does not.");
        snap(Object.fromEntries(docs.map((_, i) => [i, allowed[i] ? "is-active" : "is-dim"])), {}, "pre-filtering: ACL as a metadata predicate on the query", "So filter <em>inside</em> the search. Store the ACL — group ids, classification, region — as metadata on every chunk, and pass the user's resolved groups as a hard predicate so the index never considers the rest.");
        snap({ 1: "is-done", 2: "is-done", 4: "is-done", 6: "is-done" }, { 1: "1", 2: "2", 4: "3", 6: "4" }, "top-4 of the permitted set", "Now the top-k is the top-k <em>of what this user may see</em>, which is both correct and better. Cost: your ingest pipeline must carry permissions through, and re-sync them when they change.");
        snap({ 1: "is-done", 2: "is-done", 4: "is-done", 6: "is-done", 0: "is-out", 3: "is-out", 5: "is-out", 7: "is-out" }, {}, "plus the negative evals", "<b>Conclusion.</b> <strong>Write the denial tests into the golden set.</strong> &ldquo;Tier-1 asks a question only answerable from a legal document&rdquo; must assert a refusal, run in CI, and keep running after you leave. An entitlement bug is not a quality regression; it is a notifiable incident.");

        return frames;
    },
};

/* ---- A17b. A permission change reaches the index ---- */

VIZ["permission-lag"] = {
    title: "A document becomes confidential at 09:00 — when does the search know?",
    legend: [["lg-done", "correct"], ["lg-act", "just changed"], ["lg-out", "out of date, or a leak"], ["lg-cmp", "checking"]],
    options: [
        { value: "copy", label: "Index copy only (nightly)" },
        { value: "live", label: "Index + live check" },
    ],
    build(option) {
        const live = option === "live";
        const frames = [];
        const snap = (clock, src, idx, user, note) => {
            const [sState, sSub] = src, [iState, iSub] = idx, [uState, uSub] = user;
            const body =
                boxHTML(20, 40, 170, 60, "SharePoint", sState, sSub) +
                boxHTML(235, 40, 170, 60, "search index", iState, iSub) +
                boxHTML(450, 40, 170, 60, "answer for Sam", uState, uSub) +
                arrowHTML(190, 70, 233, 70, iState === "n-act" ? "e-act" : "e-idle") +
                arrowHTML(405, 70, 448, 70, uState === "n-idle" ? "e-idle" : "e-act") +
                (live ? `<path d="M 535 120 C 520 150, 120 150, 105 122" class="${uState === "n-cmp" ? "e-act" : "e-idle"}" fill="none" stroke-dasharray="6 5"/><text x="320" y="158" class="n-sub">may Sam open this document now?</text>` : "");
            frames.push({ stage: svgHTML(640, 170, body) + captionHTML(`time: <b>${clock}</b>`), note });
        };
        snap("08:00", ["n-done", "Sam may read"], ["n-done", "Sam may read"], ["n-idle", ""], "Both places agree. The index copied the access list of the document last night.");
        snap("09:00", ["n-act", "Sam removed"], ["n-out", "Sam may read"], ["n-idle", ""], "The owner makes the document confidential and removes Sam. The source knows it at once. The index still has last night's copy.");
        if (live) {
            snap("10:15", ["n-done", "Sam removed"], ["n-out", "Sam may read"], ["n-cmp", "check 5 hits"], "Sam asks a question. The index finds the document, because its copy is old. Before any text goes to the model, the service asks the source about these five documents.");
            snap("10:15", ["n-done", "says no"], ["n-out", "Sam may read"], ["n-done", "document dropped"], "The source says no, so the document is dropped. The model never sees the text. If the source does not answer, the result also counts as no.");
            snap("02:00", ["n-done", "Sam removed"], ["n-act", "Sam removed"], ["n-done", "correct"], "The nightly job updates the index. Now the live check finds nothing to drop for this document.");
            snap("—", ["n-done", ""], ["n-done", ""], ["n-done", ""], "<b>Conclusion.</b> The index is for speed, the source is for the truth. A live check on a few hits costs a little time and closes the gap completely. Use it at least for confidential documents.");
        } else {
            snap("10:15", ["n-done", "Sam removed"], ["n-out", "Sam may read"], ["n-out", "text shown"], "Sam asks a question. The index still allows it, so the confidential text goes into the answer. No error, no alert.");
            snap("17:00", ["n-done", "Sam removed"], ["n-out", "Sam may read"], ["n-out", "still shown"], "The gap stays open the whole day: every question until the next nightly run can show the text.");
            snap("02:00", ["n-done", "Sam removed"], ["n-act", "Sam removed"], ["n-done", "correct"], "The nightly job copies the new access list. The gap was 17 hours long.");
            snap("—", ["n-done", ""], ["n-done", ""], ["n-done", ""], "<b>Conclusion.</b> A copy of permissions is always late. Know the delay as a number, write it into the security document, and shorten it where a leak would hurt. Then switch this animation to the live check.");
        }
        return frames;
    },
};

/* ---- A18. Context engineering & prompt caching ---- */

VIZ["prompt-cache-prefix"] = {
    title: "Prefix order decides whether prompt caching pays or misses",
    legend: [["lg-done", "cache hit (10% of the price or less)"], ["lg-out", "cache miss (full price)"], ["lg-act", "being checked or computed"], ["lg-idle", "not yet processed"]],
    options: [
        { value: "stable", label: "Static-first prefix" },
        { value: "busted", label: "Dynamic timestamp first" },
    ],
    build(option) {
        const frames = [];
        const look = { "is-done": "n-done", "is-out": "n-out", "is-active": "n-act", "is-cmp": "n-cmp" };
        const snap = (blocks, marks, tags, cap, note) =>
            frames.push({
                stage:
                    svgHTML(640, 110, laneHTML(blocks.map((label, i) => ({ label, state: look[marks[i]] || "n-idle", tag: tags[i] })), 34, 50)) +
                    captionHTML(cap),
                note,
            });
        const ghost = { 0: "is-ghost", 1: "is-ghost", 2: "is-ghost", 3: "is-ghost" };
        const all = (cls) => ({ 0: cls, 1: cls, 2: cls, 3: cls });

        if (option !== "busted") {
            const r1 = ["System 2k", "Tools 3k", "Policy 6k", "Q1 0.3k"];
            const r2 = ["System 2k", "Tools 3k", "Policy 6k", "Q2 0.4k"];
            snap(r1, ghost, {}, "request 1: static blocks first, the question last",
                "The prompt has <code>11k</code> tokens that never change (system, tools, policies) and a short question at the end.");
            snap(r1, { 0: "is-active", 1: "is-ghost", 2: "is-ghost", 3: "is-ghost" }, { 0: "found?" }, "the cache is looked up from token 0 forward",
                "The provider looks for a stored prefix that matches from the first token. This is the first request, so there is none.");
            snap(r1, all("is-active"), { 0: "full", 1: "full", 2: "full", 3: "full" }, "computed: <b>11.3k</b> of 11.3k tokens",
                "A cold prefill: the K/V tensors of all <code>11.3k</code> tokens are computed, and you wait and pay for all of them.");
            snap(r1, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-dim" }, { 0: "stored", 1: "stored", 2: "stored" }, "static prefix is now warm (kept 5–60 min)",
                "The K/V tensors of the <code>11k</code> static tokens stay in the cache for a while. Some providers charge a little extra for this write.");
            snap(r2, { 0: "is-active", 1: "is-ghost", 2: "is-ghost", 3: "is-ghost" }, { 0: "match" }, "request 2: a new question, same first 11k tokens",
                "A second request arrives with a different question. Matching starts again at token 0: the system block is identical.");
            snap(r2, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-ghost" }, { 0: "hit", 1: "hit", 2: "hit" }, "served from cache: <b>11k</b> tokens",
                "Tools and policies are identical too. All <code>11k</code> tokens are read from the cache and are not computed again.");
            snap(r2, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-out" }, { 0: "hit", 1: "hit", 2: "hit", 3: "miss" }, "computed: only <b>0.4k</b> tokens",
                "The first difference is the question, at the very end. Only those <code>0.4k</code> tokens are computed, so the first token arrives much sooner.");
            snap(r2, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-out" }, { 0: "10%", 1: "10%", 2: "10%", 3: "100%" }, "bill: 1.1k + 0.4k = <b>1.5k</b> instead of 11.4k",
                "With cached tokens at 10% of the price, <code>11k</code> cost like <code>1.1k</code>. The input cost falls by about <code>87%</code>.");
            snap(r2, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-dim" }, { 0: "warm", 1: "warm", 2: "warm" }, "stable prefix = predictable cost and fast first token",
                "<b>Conclusion.</b> Order the prompt from most static to most volatile. Anything that changes per request, such as time, request id or the question, goes <strong>last</strong>.");
        } else {
            const b1 = ["10:01", "System 2k", "Tools 3k", "Policy 6k"];
            const b2 = ["10:02", "System 2k", "Tools 3k", "Policy 6k"];
            const fixed = ["System 2k", "Tools 3k", "Policy 6k", "Q + 10:03"];
            const g = { 0: "is-ghost", 1: "is-ghost", 2: "is-ghost", 3: "is-ghost" };
            snap(b1, g, { 0: "time" }, "the current time is the first line of the prompt",
                "A common template puts <code>Current time: 10:01</code> into the first line of the system prompt. A short question (not drawn) follows the policies.");
            snap(b1, all("is-active"), { 0: "full", 1: "full", 2: "full", 3: "full" }, "request 1: computed <b>11.3k</b> tokens",
                "The first request is cold in any design: all <code>11.3k</code> tokens are computed at full price.");
            snap(b1, all("is-dim"), { 0: "stored", 1: "stored", 2: "stored", 3: "stored" }, "cached prefix begins with <code>10:01</code>",
                "The prefix is stored as it was sent. So the stored copy begins with the time of this one request.");
            snap(b2, { 0: "is-out", 1: "is-ghost", 2: "is-ghost", 3: "is-ghost" }, { 0: "differs" }, "request 2, one minute later",
                "Matching starts at token 0. The new prompt says <code>10:02</code>, the cache says <code>10:01</code>. The match fails on the first line.");
            snap(b2, { 0: "is-out", 1: "is-out", 2: "is-ghost", 3: "is-ghost" }, { 0: "differs", 1: "miss" }, "same bytes, different position in history",
                "The system text did not change, but with causal attention its K/V depend on every token before it. A changed earlier token makes them unusable.");
            snap(b2, all("is-out"), { 0: "miss", 1: "miss", 2: "miss", 3: "miss" }, "cache hit: <b>0</b> tokens",
                "Tools and policies miss for the same reason. <code>11k</code> unchanged tokens are computed again, on this call and on every later one.");
            snap(b2, all("is-out"), { 0: "100%", 1: "100%", 2: "100%", 3: "100%" }, "bill: <b>11.3k</b> instead of about <b>1.4k</b>",
                "You pay full price and full waiting time. With a warm prefix the same call would cost like about <code>1.4k</code> tokens, roughly eight times less. Nothing errors, so nobody notices.");
            snap(fixed, { 0: "is-active", 1: "is-active", 2: "is-active", 3: "is-cmp" }, { 3: "moved" }, "the fix: send the time with the question, at the end",
                "Move the timestamp into the last message. The first <code>11k</code> tokens are now byte-identical on every request.");
            snap(fixed, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-out" }, { 0: "hit", 1: "hit", 2: "hit", 3: "miss" }, "next request after one warm-up",
                "<b>Conclusion.</b> One changing value at the top of a prompt destroys all reuse of the prefix. Keep the prefix byte-identical and add changing data last.");
        }

        return frames;
    },
};

/* ---- Topic 9. Routing four proposals ---- */

VIZ["hitl-routing"] = {
    title: "Four claim proposals, three queues",
    legend: [["lg-act", "being checked"], ["lg-done", "passed"], ["lg-out", "stopped by this check"], ["lg-idle", "not reached"]],
    build() {
        const frames = [];
        const snap = (claim, checks, queues, counts, note) => {
            let body = boxHTML(20, 12, 600, 40, claim, "n-cmp");
            ["abstain / no citation?", "confidence < 0.90?", "amount > £500?"].forEach((label, i) => {
                body += boxHTML(20 + i * 205, 84, 190, 46, label, checks[i] || "n-idle");
            });
            ["AUTO_ACT", "PROPOSE_QUEUE", "HUMAN_QUEUE"].forEach((label, i) => {
                body += boxHTML(20 + i * 205, 166, 190, 46, label, queues[i] || "n-idle", `claims: ${counts[i]}`);
            });
            frames.push({ stage: svgHTML(640, 232, body), note });
        };

        snap("4 proposals are waiting", [], [], [0, 0, 0], "The model has drafted four decisions. It does not act on any of them yet. <code>route_decision</code> checks each one with fixed rules and picks a queue.");
        snap("C-101 · approve · £240 · 0.95 · cited", ["n-done"], [], [0, 0, 0], "<code>C-101</code> first check: the decision is not <code>abstain</code> and it cites <code>pol-12#p4</code>. It may go on.");
        snap("C-101 · approve · £240 · 0.95 · cited", ["n-done", "n-done", "n-done"], ["n-done"], [1, 0, 0], "Confidence <code>0.95</code> is high enough and <code>£240</code> is under the <code>£500</code> limit. It acts alone, and the action is logged and reversible.");
        snap("C-102 · approve · £1800 · 0.96 · cited", ["n-done", "n-done", "n-out"], ["", "n-act"], [1, 1, 0], "<code>C-102</code> is even more confident (<code>0.96</code>), but <code>£1800</code> is over the limit. A human must approve it. Confidence does not buy a bigger limit.");
        snap("C-103 · decline · £120 · 0.72 · cited", ["n-done", "n-out"], ["", "n-act"], [1, 2, 0], "<code>C-103</code> is small, but confidence <code>0.72</code> is below <code>0.90</code>. It also waits for a human.");
        snap("C-104 · abstain · £90 · 0.40 · none", ["n-out"], ["", "", "n-act"], [1, 2, 1], "<code>C-104</code>: the model says <code>abstain</code> and cites nothing. It stops at the first check and a person handles the claim. “I do not know” is a valid answer.");
        snap("retrieval is down → proposal has no citation", ["n-out"], ["", "", "n-act"], [1, 2, 2], "Now retrieval fails for a new claim, so no evidence comes back. The same first rule sends it to a human. The screen should show a banner and a link to the manual steps.");
        snap("a reviewer does not answer in time", [], ["n-out", "n-act"], [1, 2, 2], "A timeout must never turn a waiting proposal into <code>AUTO_ACT</code>. It stays in the queue, or goes up to another person.");
        snap("routed: 1 alone, 4 to people", [], ["n-done", "n-done", "n-done"], [1, 2, 2], "<b>Conclusion.</b> The model proposes, plain code decides who acts. Only a cited, confident and small decision runs alone. Every failure path ends with a person, never with a default approval.");

        return frames;
    },
};

/* ---- Topic 18. Routing to a reasoning model ---- */

VIZ["reasoning-router"] = {
    title: "Which tasks pay for a reasoning model?",
    legend: [["lg-act", "rule that decides"], ["lg-done", "tier chosen"], ["lg-cmp", "rule passed, keep checking"], ["lg-idle", "not checked"]],
    build() {
        const frames = [];
        const snap = (task, rules, tiers, counts, note) => {
            let body = boxHTML(20, 12, 600, 40, task, "n-cmp");
            ["extract / classify?", "clauses > 3?", "value > £10k?", "confid. < 0.7?"].forEach((label, i) => {
                body += boxHTML(20 + i * 152, 84, 144, 46, label, rules[i] || "n-idle");
            });
            ["small-fast", "reasoning"].forEach((label, i) => {
                body += boxHTML(96 + i * 268, 166, 180, 46, label, tiers[i] || "n-idle", `tasks: ${counts[i]}`);
            });
            frames.push({ stage: svgHTML(640, 232, body), note });
        };
        const c = "n-cmp", a = "n-act", d = "n-done";

        snap("5 tasks arrive", [], [], [0, 0], "Two model tiers are available. <code>route</code> reads signals you can measure, in a fixed order. The first rule that fires wins.");
        snap("T1: extract 6 fields from an invoice", [a], [d], [1, 0], "Rule 1 fires: the type is <code>extract</code>. A small model does this as well, much cheaper and faster.");
        snap("T2: is it payable? 6 clauses", [c, a], ["", d], [1, 1], "Not an extraction. It has <code>6</code> clauses to hold at once, more than <code>3</code>, so it goes to the reasoning model.");
        snap("T3: 2 clauses, value £24,000", [c, c, a], ["", d], [1, 2], "Few clauses, but the value is <code>£24,000</code>. A wrong answer is expensive, so the extra cost is worth it.");
        snap("T4: 2 clauses, £300, first pass 0.55", [c, c, c, a], ["", d], [1, 3], "Cheap on paper, but the small model already tried and reported only <code>0.55</code> confidence. Escalate.");
        snap("T5: 2 clauses, £300, first pass 0.92", [c, c, c, c], [d], [2, 3], "No rule fires. The default is <code>small-fast</code>: the reasoning model has to be earned.");
        snap("log the tier with the trace id", [], [c, c], [2, 3], "Every task logs its tier. Here <code>3</code> of <code>5</code> escalated. This rate drives the bill.");
        snap("next week: the escalation rate climbs", [], ["", "n-out"], [2, 3], "If the rate rises with the same kind of work, check the cheap path. A worse prompt or model there quietly pushes tasks up to the expensive tier.");
        snap("escalate deliberately", [], [d, d], [2, 3], "<b>Conclusion.</b> Do not send everything, or nothing, to a reasoning model. Route on measurable signals, default to the cheap tier and watch the escalation rate.");

        return frames;
    },
};

/* ---- Topic 21. Rendering a prompt from state ---- */

VIZ["session-state"] = {
    title: "A chat rendered from state, not from raw history",
    legend: [["lg-act", "just changed"], ["lg-done", "stays fixed"], ["lg-cmp", "sent to the model"], ["lg-out", "leaving the recent list"], ["lg-idle", "empty"]],
    build() {
        const frames = [];
        const snap = (site, recent, summary, marks, cap, note) => {
            const slots = [0, 1, 2, 3].map((i) => ({ label: recent[i] || "—", state: recent[i] ? marks.recent?.[i] || "n-cmp" : "n-idle" }));
            const body =
                laneLabel("STATE OBJECT", 62, 16) +
                boxHTML(10, 26, 250, 42, `site: ${site}`, marks.site || "n-idle") +
                boxHTML(270, 26, 360, 42, summary ? `summary: ${summary}` : "summary: empty", marks.summary || "n-idle") +
                laneLabel("RECENT, VERBATIM (MAX 4)", 112, 90) +
                laneHTML(slots, 100, 42) +
                laneLabel("PROMPT ORDER", 62, 170) +
                laneHTML([
                    { label: "system", state: "n-done" },
                    { label: "summary", state: summary ? "n-cmp" : "n-idle" },
                    { label: "recent turns", state: recent.length ? "n-cmp" : "n-idle" },
                    { label: "state + question", state: "n-cmp" },
                ], 180, 42);
            frames.push({ stage: svgHTML(640, 232, body) + captionHTML(cap), note });
        };
        const u1 = "U: Leeds", a1 = "A: 14 claims", u2 = "U: last week", a2 = "A: 5 claims", u3 = "U: Cardiff", a3 = "A: 8 claims";

        snap("unset", [], "", {}, "session starts", "The app keeps a small object: facts it knows, the last few messages and a summary. Each request is rendered fresh from it.");
        snap("Leeds", [u1], "", { site: "n-act", recent: { 0: "n-act" } }, "turn 1: “show overdue claims in Leeds”", "The user names a site. It is stored as a field, <code>site = Leeds</code>, and the message goes into the recent list.");
        snap("Leeds", [u1, a1], "", { recent: { 1: "n-act" } }, "the answer is observed too", "<code>observe</code> also stores the reply. Two messages so far, so nothing is compressed.");
        snap("Leeds", [u1, a1, u2, a2], "", { recent: { 2: "n-act", 3: "n-act" } }, "turn 2: “only last week”", "A second exchange fills the list: <code>4</code> messages, which is the limit. All of them are still sent word for word.");
        snap("Cardiff", [u1, a1, u2, a2], "", { site: "n-act", recent: { 0: "n-out" } }, "turn 3: “actually, make it Cardiff”", "The correction overwrites one field: <code>site = Cardiff</code>. The model does not have to work out which of two sites in the history is current.");
        snap("Cardiff", [a1, u2, a2, u3], "Leeds asked", { summary: "n-act", recent: { 3: "n-act" } }, "5th message: the oldest moves to the summary", "Storing the new message makes <code>5</code>. The oldest one is popped and folded into <code>summary</code>.");
        snap("Cardiff", [u2, a2, u3, a3], "Leeds: 14 claims", { summary: "n-act", recent: { 3: "n-act" } }, "the reply pushes out the next one", "The same happens after the answer. The recent list stays at <code>4</code>, so the prompt stops growing with the chat.");
        snap("Cardiff", [u2, a2, u3, a3], "Leeds: 14 claims", { site: "n-cmp", summary: "n-cmp" }, "render: fixed first, changing last", "The system text never changes, so it goes first and stays cached. The known facts change often, so they are written next to the question at the end.");
        snap("Cardiff", [u2, a2, u3, a3], "Leeds: 14 claims", { site: "n-done" }, "state is the truth, history is background", "<b>Conclusion.</b> Carry facts in a state object and render the prompt from it. A correction changes one field, old turns shrink into a summary and the cached prefix stays stable.");

        return frames;
    },
};

/* ---- Topic 22. The bounded repair loop ---- */

VIZ["repair-attempts"] = {
    title: "One reply fails validation: repair once, then stop",
    legend: [["lg-act", "current step"], ["lg-done", "passed"], ["lg-out", "failed"], ["lg-idle", "not reached"]],
    build() {
        const frames = [];
        const snap = (attempt, states, cap, note) => {
            const names = ["call model", "stop reason", "validate", "result"];
            let body = boxHTML(220, 10, 200, 38, attempt, "n-cmp");
            body += laneHTML(names.map((label, i) => ({ label, state: states[i] || "n-idle" })), 74, 50);
            body += boxHTML(220, 150, 200, 42, "human queue", states[4] || "n-idle");
            frames.push({ stage: svgHTML(640, 200, body) + captionHTML(cap), note });
        };
        const d = "n-done", a = "n-act", o = "n-out";

        snap("attempt 1 of 2", [a], "prompt + schema", "The call asks for a <code>decline</code> decision. It needs a <code>reason_code</code> from a closed list and at least one evidence id.");
        snap("attempt 1 of 2", [d, d, a], "stop reason: <code>end_turn</code>", "The model finished normally, so the text is complete and worth checking.");
        snap("attempt 1 of 2", [d, d, o], "<code>reason_code: \"LATE\"</code>, <code>evidence_chunk_ids: []</code>", "Validation fails twice: <code>LATE</code> is not an allowed code and the evidence list is empty. Nothing half-valid moves on.");
        snap("attempt 1 of 2", [a, "", o], "send back the validator's errors", "The bad reply and the exact errors are added to the messages: which field, which rule, what value. The repair rate counter goes up.");
        snap("attempt 2 of 2", [d, d, a], "<code>reason_code: \"SLA_MET\"</code>, <code>evidence_chunk_ids: [\"c-41\"]</code>", "The model now knows what was wrong. The new reply ends normally and goes through the same check.");
        snap("attempt 2 of 2", [d, d, d, d], "a typed <code>Result</code> is returned", "It passes. Code after this point can trust the shape. It must still check that <code>c-41</code> really exists.");
        snap("other case: still invalid", [d, d, o, o, a], "<code>SchemaFailure</code> after 2 attempts", "If the second reply also fails, stop. The case is counted and sent to a person. A loop without a limit only burns money.");
        snap("other case: cut off", [d, o, "", o, a], "stop reason: <code>max_tokens</code>", "A cut-off or refused answer is not bad JSON. Asking the model to fix it wastes a call, so it goes straight to the queue without validation.");
        snap("at most 2 calls", [d, d, d, d], "schema check, one repair, honest failure", "<b>Conclusion.</b> Check the stop reason, validate, repair once with the real error, then fail loudly. Downstream code only ever sees valid objects.");

        return frames;
    },
};

/* ---- Topic 23. Executing a batch of tool calls ---- */

VIZ["tool-run"] = {
    title: "Four tool calls: reads together, the write alone",
    legend: [["lg-act", "running"], ["lg-done", "succeeded"], ["lg-out", "failed"], ["lg-cmp", "returned to the model"], ["lg-idle", "waiting"]],
    build() {
        const frames = [];
        const snap = (states, msgs, cap, note) => {
            const names = ["find_claims", "get_claim", "get_policy", "approve_claim"];
            let body = laneLabel("CALLS FROM THE MODEL", 100, 16) + laneHTML(names.map((label, i) => ({ label, state: states[i] || "n-idle", sub: i < 3 ? "read" : "write" })), 28, 46);
            body += laneLabel("MESSAGES FOR THE MODEL", 108, 118) + laneHTML(names.map((_, i) => ({ label: msgs[i] || "—", state: msgs[i] ? "n-cmp" : "n-idle" })), 130, 46);
            frames.push({ stage: svgHTML(640, 190, body) + captionHTML(cap), note });
        };
        const d = "n-done", a = "n-act", o = "n-out";

        snap([], [], "one model reply asks for 4 calls", "The executor first splits them. Three names are in <code>READ_ONLY</code>. <code>approve_claim</code> is not, so it counts as a write.");
        snap([a, a, a], [], "3 reads start at the same time", "Reads change nothing and do not depend on each other, so they run in parallel. The total wait is the slowest one, not the sum.");
        snap([d, d, a], [], "two have answered", "<code>find_claims</code> and <code>get_claim</code> are back. <code>get_policy</code> is still waiting. The write has not started.");
        snap([d, d, o], [], "<code>get_policy</code> times out", "One read fails. The executor catches it, so the other two results are not lost and the run does not crash.");
        snap([d, d, o], ["rows", "claim", "error"], "failure becomes data", "Each call gets a reply with its id. The failed one says <code>TimeoutError</code> and <code>retryable: true</code>, so the model can decide what to do.");
        snap([d, d, o, a], ["rows", "claim", "error"], "write starts, with an idempotency key", "Only now does the write run, one at a time and in the order asked. Its key is built from the trace id, tool name and arguments.");
        snap([d, d, o, d], ["rows", "claim", "error", "approved"], "4 calls → 4 messages", "The write succeeds. All four results go back to the model together.");
        snap([d, d, o, a], ["rows", "claim", "error"], "the run is retried: same key again", "If a retry sends the same write, the key is the same. A service that stores keys returns the first result and does not approve twice.");
        snap([d, d, o, d], ["rows", "claim", "error", "approved"], "parallel reads, serial writes, errors as values", "<b>Conclusion.</b> Fan out what is safe, run writes one by one with an idempotency key, and return every failure as a message. A raised error would just end the run.");

        return frames;
    },
};

/* ---- Topic 24. A prompt optimiser at work ---- */

VIZ["optimiser-run"] = {
    title: "The optimiser searches, the metric judges",
    legend: [["lg-act", "being tried"], ["lg-done", "best so far"], ["lg-cmp", "scored"], ["lg-idle", "not tried"]],
    build() {
        const frames = [];
        const names = ["hand-written", "+ instruction", "+ 4 demos", "small model"];
        const snap = (inputs, states, scores, cap, note) => {
            let body = "";
            ["signature", "metric", "120 train · 60 dev"].forEach((label, i) => {
                body += boxHTML(20 + i * 205, 12, 190, 40, label, inputs[i] || "n-idle");
            });
            body += laneHTML(names.map((label, i) => ({ label, state: states[i] || "n-idle", sub: scores[i] ? `dev ${scores[i]}` : "not scored" })), 90, 50);
            frames.push({ stage: svgHTML(640, 165, body) + captionHTML(cap), note });
        };
        const d = "n-done", a = "n-act", c = "n-cmp";

        snap([a], [], [], "declare the step", "You write what goes in and what comes out: a handler's note and site codes in, the owning team and a reason out. You do not write the final prompt.");
        snap([d, a], [], [], "say what a good answer is worth", "The metric gives <code>1.0</code> for the right team, <code>0.3</code> for <code>none</code> and <code>0</code> for a wrong team. It is the real specification.");
        snap([d, d, a], [], [], "labelled examples", "The optimiser learns from <code>120</code> training examples and is scored on <code>60</code> others.");
        snap([d, d, d], [a], ["0.71"], "baseline first", "The hand-written prompt scores <code>0.71</code>. Every candidate must beat this number.");
        snap([d, d, d], [c, a], ["0.71"], "try a proposed instruction", "The optimiser writes new instruction text and runs it on the examples. No person edits words by hand.");
        snap([d, d, d], [c, d], ["0.71", "0.78"], "keep what scores higher", "The better instruction reaches <code>0.78</code>, so it is kept.");
        snap([d, d, d], [c, c, d], ["0.71", "0.78", "0.86"], "add worked examples", "Adding <code>4</code> selected demonstrations to that instruction gives <code>0.86</code>.");
        snap([d, d, d], [c, c, c, a], ["0.71", "0.78", "0.86", "0.83"], "same prompt design, cheaper model", "On a small model it scores <code>0.83</code>: slightly less than <code>0.86</code>, still far above the baseline, and at a lower price tier.");
        snap([d, d, d], [c, c, c, d], ["0.71", "0.78", "0.86", "0.83"], "save <code>router.v3.json</code>", "The chosen result is saved as a versioned file. It is shipped and reviewed like code.");
        snap([d, d, d], [c, c, c, d], ["0.71", "0.78", "0.86", "0.83"], "a compiler for prompts", "<b>Conclusion.</b> Give the optimiser a step, a metric and examples, and let it search. Often the best prize is not the top score but a small model that is good enough.");

        return frames;
    },
};

/* ---- Topic 25. One blocking call stalls the event loop ---- */

VIZ["blocking-call"] = {
    title: "One blocking call freezes every request",
    legend: [["lg-act", "has the event loop"], ["lg-cmp", "waiting on a socket"], ["lg-done", "answered"], ["lg-out", "stuck"], ["lg-idle", "not started"]],
    build() {
        const frames = [];
        const snap = (loop, loopState, reqs, subs, cap, note) => {
            let body = boxHTML(170, 10, 300, 42, loop, loopState);
            body += laneHTML(["request A", "request B", "request C"].map((label, i) => ({ label, state: reqs[i], sub: subs[i] })), 92, 46);
            frames.push({ stage: svgHTML(640, 165, body) + captionHTML(cap), note });
        };
        const i = "n-idle", a = "n-act", w = "n-cmp", d = "n-done", o = "n-out";

        snap("event loop: free", i, [i, i, i], ["", "", ""], "one process, one event loop", "Three requests reach one async service. A single event loop runs their code, one piece at a time.");
        snap("running A", a, [a, i, i], ["sends LLM call", "", ""], "A starts", "The loop runs request A until it reaches <code>await</code> on the model call.");
        snap("running B", a, [w, a, i], ["awaiting model", "sends LLM call", ""], "await gives the loop back", "A only waits on a socket now, so the loop is free and runs B.");
        snap("event loop: free", i, [w, w, w], ["awaiting model", "awaiting model", "awaiting reply"], "three waits overlap", "All three are waiting and the loop has nothing to do. This is why one core can hold hundreds of requests.");
        snap("running C: requests.get", o, [w, w, o], ["reply has arrived", "awaiting model", "no await"], "a blocking call inside a coroutine", "C now calls <code>requests.get(url)</code>. It has no <code>await</code>, so it keeps the loop while it waits.");
        snap("still inside requests.get", o, [o, o, o], ["cannot resume", "cannot resume", "blocking"], "every request stands still", "A's answer is ready but nothing can read it. Latency rises on endpoints that did nothing wrong.");
        snap("running C: await client.get", a, [w, w, a], ["awaiting model", "awaiting model", "httpx, awaited"], "the fix for I/O", "With <code>await client.get(url)</code> from <code>httpx.AsyncClient</code>, C gives the loop back while it waits.");
        snap("running A", a, [a, w, w], ["reads answer", "awaiting model", "awaiting page"], "replies are handled as they arrive", "A resumes as soon as its reply arrives. B and C keep waiting without holding anything.");
        snap("event loop: free", i, [d, w, w], ["done", "awaiting model", "to_thread(pdf)"], "slow library code goes to a thread", "C must then read a big PDF with a blocking library. <code>await asyncio.to_thread(pdf_extract, path)</code> keeps the loop free.");
        snap("event loop: free", i, [d, d, d], ["done", "done", "done"], "never hold the loop while you wait", "<b>Conclusion.</b> Async only helps if every wait is awaited. One blocking call stalls all requests, so use async clients and move slow blocking work off the loop.");

        return frames;
    },
};

/* ---- Topic 27. Changing the embedding model ---- */

VIZ["reembed-cutover"] = {
    title: "Changing the embedding model without mixing vectors",
    legend: [["lg-act", "changing now"], ["lg-done", "serves queries"], ["lg-cmp", "being built or kept"], ["lg-out", "wrong or removed"], ["lg-idle", "not there yet"]],
    build() {
        const frames = [];
        const snap = (query, oldI, newI, cap, note) => {
            let body = boxHTML(190, 8, 260, 40, query[0], query[1]);
            body += laneLabel("OLD INDEX (model v1)", 160, 76) + laneLabel("NEW INDEX (model v2)", 480, 76);
            body += boxHTML(30, 86, 260, 48, oldI[0], oldI[1]) + boxHTML(350, 86, 260, 48, newI[0], newI[1]);
            const toNew = query[2] === "new";
            body += arrowHTML(toNew ? 390 : 250, 50, toNew ? 470 : 170, 68, query[2] ? "e-act" : "e-idle");
            frames.push({ stage: svgHTML(640, 144, body) + captionHTML(cap), note });
        };
        const i = "n-idle", a = "n-act", w = "n-cmp", d = "n-done", o = "n-out";

        snap(["queries embed with v1", a, "old"], ["10M chunks", d], ["empty", i], "starting point", "The index holds 10 million chunks embedded with model v1, and every query is embedded with v1 too.");
        snap(["queries embed with v2", o, "old"], ["10M v1 vectors", o], ["empty", i], "the shortcut that fails", "Switching only the query model compares v2 vectors with v1 vectors. The two spaces do not match, so the results are noise.");
        snap(["queries embed with v1", a, "old"], ["10M chunks", d], ["created, 0 chunks", a], "build beside, not on top", "Instead, create a second index for v2. Users stay on the old one.");
        snap(["queries embed with v1", a, "old"], ["gets new writes", d], ["gets new writes", a], "dual-write", "From now on every new or changed document is embedded twice and written to both indexes, so neither falls behind.");
        snap(["queries embed with v1", a, "old"], ["10M chunks", d], ["backfill: 4M of 10M", a], "backfill", "A batch job re-embeds the old chunks. At this size it takes days, so plan the GPU hours or API cost.");
        snap(["queries embed with v1", a, "old"], ["10M chunks", d], ["10M of 10M", w], "complete, not yet trusted", "The new index is full. Compare the counts, then run the golden questions against both indexes.");
        snap(["queries embed with v2", a, "new"], ["kept as fallback", w], ["10M chunks", d], "cutover", "If the new index scores well, switch query model and index <strong>together</strong>, in one setting.");
        snap(["queries embed with v1", a, "old"], ["10M chunks", d], ["kept, to be fixed", w], "rollback stays cheap", "If answers get worse, flip the same setting back. The old index is still complete because writes go to both.");
        snap(["queries embed with v2", a, "new"], ["deleted", o], ["10M chunks", d], "clean up", "After a safe period on v2, stop the dual-write and delete the old index.");
        snap(["queries embed with v2", d, "new"], ["gone", i], ["10M chunks", d], "a model change is a schema migration", "<b>Conclusion.</b> Never mix vectors from two models. Dual-write, backfill, test, then cut over query and index together.");

        return frames;
    },
};

/* ---- Topic 34. Routing pages through ingest ---- */

VIZ["ingest-ladder"] = {
    title: "Each page takes the cheapest path that can read it",
    legend: [["lg-act", "current step"], ["lg-done", "passed"], ["lg-cmp", "extra work"], ["lg-out", "not trusted"], ["lg-idle", "not used"]],
    build() {
        const frames = [];
        const snap = (page, s, cap, note) => {
            let body = boxHTML(200, 8, 240, 38, page, "n-cmp");
            body += laneHTML(["read text layer", "layout + OCR", "table model", "vision index"].map((label, i) => ({ label, state: s[i] || "n-idle" })), 74, 46);
            body += boxHTML(120, 148, 400, 42, s[5] || "chunk + page + box + confidence", s[4] || "n-idle");
            frames.push({ stage: svgHTML(640, 198, body) + captionHTML(cap), note });
        };
        const a = "n-act", d = "n-done", c = "n-cmp", o = "n-out";

        snap("a folder of claim PDFs", [], "not all pages are alike", "Ingest looks at each page first. The type of page decides how much work it needs.");
        snap("page 1: digital PDF", [a], "it has a text layer", "The text is already inside the file. Read it directly, with the layout. No OCR, so no reading errors.");
        snap("page 1: digital PDF", [d, "", "", "", a], "keep where it came from", "The chunk keeps the page number and the box on the page, so a citation can highlight the exact line.");
        snap("page 2: scanned letter", [o, a], "no text layer", "A scan is only a picture. Find the regions first, then run OCR on each one.");
        snap("page 2: scanned letter", ["", d, "", "", a], "OCR confidence 0.97", "The chunk also stores <code>ocr_confidence</code>, because OCR can be wrong.");
        snap("page 3: a price table", ["", d, a], "OCR alone would mix up cells", "A table needs its rows and columns. A table-structure model writes it out as markdown, one table at a time.");
        snap("page 3: a price table", ["", d, d, "", a], "one chunk per table", "The header stays with the numbers, so a figure keeps its meaning.");
        snap("page 4: poor scan", ["", d, "", "", o, "low confidence: do not assert"], "a 1 may be a 7", "OCR reports low confidence. The answer must not state this number as fact. Show the page and ask a person to check.");
        snap("this family keeps failing", ["", o, "", a], "measured, not guessed", "If one family of documents, such as these old scans, keeps failing, index <em>those pages</em> as images with a vision model.");
        snap("mixed corpus, one index path each", [d, d, d, c, d], "cheap by default, costly where needed", "<b>Conclusion.</b> Route each page to the cheapest reader that works, keep page, box and confidence, and use vision indexing only for the families that keep failing.");

        return frames;
    },
};

/* ---- Topic 35. A ReAct run that has to be stopped ---- */

VIZ["stop-conditions"] = {
    title: "A looping agent, checked after every turn",
    legend: [["lg-act", "current step"], ["lg-done", "check passed"], ["lg-out", "failed or stopped"], ["lg-cmp", "counter"], ["lg-idle", "waiting"]],
    build() {
        const frames = [];
        const snap = (counts, loop, cap, note) => {
            let body = laneHTML([`steps ${counts[0]} / 8`, `tool calls ${counts[1]} / 12`, `cost £${counts[2]} / 0.50`].map((label) => ({ label, state: "n-cmp" })), 12, 40);
            body += laneHTML(["think", "call tool", "observe", "shouldStop?"].map((label, i) => ({ label, state: loop[i] || "n-idle" })), 82, 46);
            body += boxHTML(170, 156, 300, 40, loop[5] || "partial answer + reason", loop[4] || "n-idle");
            frames.push({ stage: svgHTML(640, 204, body) + captionHTML(cap), note });
        };
        const a = "n-act", d = "n-done", o = "n-out";

        snap([0, 0, "0.00"], [], "task: check why a claim is late", "An agent gets a task and a budget. The model chooses each next step, so your code must decide when to stop.");
        snap([1, 0, "0.02"], [a], "turn 1", "The model thinks and decides to look up the claim.");
        snap([1, 1, "0.02"], [d, d, a], "<code>get_claim</code> returns a record", "The tool works and the result is added to the state.");
        snap([1, 1, "0.02"], [d, d, d, d], "answered? no. any budget used up? no.", "<code>should_stop</code> returns <code>None</code>, so the loop goes round again.");
        snap([2, 2, "0.04"], [d, a], "turn 2: <code>get_status(\"C-77\")</code>", "The model asks the carrier system for the status.");
        snap([2, 2, "0.04"], [d, d, o], "the call times out", "The result is an error. No limit is reached yet, so one retry is reasonable and the loop goes on.");
        snap([3, 3, "0.06"], [d, a], "turn 3: <code>get_status(\"C-77\")</code> again", "The model sends exactly the same call with the same arguments.");
        snap([3, 3, "0.06"], [d, d, d, o], "<code>no_progress</code>", "Two identical calls in a row. The loop stops at step 3, long before the 8-step or £0.50 limit.");
        snap([3, 3, "0.06"], [d, d, d, d, a], "return something useful", "The agent reports what it checked, what it could not confirm and why it stopped, then hands the case to a person.");
        snap([3, 3, "0.06"], [d, d, d, d, d], "stopping is a designed outcome", "<b>Conclusion.</b> Check every limit after every turn, including repeated calls. A stop must return partial findings and a reason, not a stack trace.");

        return frames;
    },
};

/* ---- Topic 38. The memory write policy ---- */

VIZ["memory-write"] = {
    title: "What gets remembered, replaced and deleted",
    legend: [["lg-act", "checking now"], ["lg-done", "stored"], ["lg-cmp", "archived"], ["lg-out", "rejected or deleted"], ["lg-idle", "empty"]],
    build() {
        const frames = [];
        const snap = (turn, gates, store, cap, note) => {
            let body = boxHTML(100, 8, 440, 38, turn[0], turn[1]);
            body += laneHTML(["explicit signal?", "allowed kind?", "no personal data?"].map((label, i) => ({ label, state: gates[i] || "n-idle" })), 70, 42);
            body += laneLabel("MEMORY STORE", 320, 140);
            body += laneHTML(store.map(([label, state]) => ({ label, state })), 150, 42);
            frames.push({ stage: svgHTML(640, 200, body) + captionHTML(cap), note });
        };
        const a = "n-act", d = "n-done", c = "n-cmp", o = "n-out";
        const none = [["empty", "n-idle"], ["empty", "n-idle"]];
        const one = [["Cardiff SLA: from opening", d], ["empty", "n-idle"]];

        snap(["a chat turn ends", c], [], none, "most turns are not memories", "After each turn a write policy decides if anything is worth keeping. The default is to write nothing.");
        snap(["“show me the Cardiff claims”", c], [o], none, "no correction, no standing rule", "This is just a question. It fails the first gate, so nothing is stored.");
        snap(["“our Cardiff SLA starts at opening”", c], [a], none, "a standing rule", "The user states a lasting rule. That is an explicit signal.");
        snap(["“our Cardiff SLA starts at opening”", c], [d, d, d], one, "typed, scoped, with a source", "It is a <code>domain_fact</code> with no personal data. It is stored with its source thread, scope and expiry date.");
        snap(["“call Sam on 07700 900123 about it”", c], [d, d, o], one, "the detector runs too", "This rule contains a phone number. Your own detector rejects it, even if the model flagged nothing.");
        snap(["“No. It starts at acknowledgement.”", c], [a], one, "a correction", "The user corrects the system. This is often the most valuable memory there is.");
        snap(["“No. It starts at acknowledgement.”", c], [d, d, d], [["from opening (archived)", c], ["from acknowledgement", d]], "supersede, do not pile up", "The new fact replaces the old one for the same subject. The old one is archived, so two rules never compete.");
        snap(["a new thread asks about Cardiff", c], [], [["from opening (archived)", c], ["from acknowledgement", a]], "retrieved when needed", "Only the current fact is retrieved into the prompt.");
        snap(["“delete what you know about this”", c], [], [["deleted", o], ["deleted", o]], "cascade", "Deletion must also reach the search index, checkpoints and traces. Design this from day one.");
        snap(["memory you can list and remove", d], [d, d, d], [["typed records", d], ["with provenance", d]], "a narrow policy beats a clever one", "<b>Conclusion.</b> Write only on explicit signals, block personal data, replace old facts and keep every record easy to list and delete.");

        return frames;
    },
};

/* ---- Topic 42. What incremental sync misses ---- */

VIZ["sync-deletes"] = {
    title: "Incremental sync, and the delete it never sees",
    legend: [["lg-act", "changed or read now"], ["lg-done", "in step"], ["lg-out", "stale or deleted"], ["lg-idle", "no row"]],
    build() {
        const frames = [];
        const snap = (src, idx, mark, cap, note) => {
            const row = (items) => items.map(([label, state]) => ({ label, state }));
            let body = laneLabel("SOURCE SYSTEM", 320, 14) + laneHTML(row(src), 24, 42);
            body += laneLabel("YOUR INDEX", 320, 94) + laneHTML(row(idx), 104, 42);
            body += boxHTML(170, 164, 300, 36, `watermark: ${mark}`, "n-idle");
            frames.push({ stage: svgHTML(640, 208, body) + captionHTML(cap), note });
        };
        const a = "n-act", d = "n-done", o = "n-out", i = "n-idle";
        const A = ["doc A v1", d], B = ["doc B v1", d], C = ["doc C v1", d];
        const gone = ["no row", i];

        snap([A, B, C], [A, B, C], "09:00", "in step", "The index is a copy of the source. The watermark says how far the source has been read: <code>09:00</code>.");
        snap([A, ["doc B v2", a], C], [A, B, C], "09:00", "09:10: B is edited", "Someone edits B. Its <code>updated_at</code> becomes 09:10.");
        snap([A, ["doc B v2", a], C], [A, ["doc B v2", a], C], "09:10", "poll: updated_at > 09:00", "The next sync asks only for rows changed after the watermark. It gets B, stores it and moves the watermark.");
        snap([A, ["doc B v2", d], ["doc C gone", o]], [A, ["doc B v2", d], C], "09:10", "09:20: C is deleted", "C is withdrawn from the source. A deleted row has no <code>updated_at</code> any more.");
        snap([A, ["doc B v2", d], gone], [A, ["doc B v2", d], ["doc C v1", o]], "09:10", "poll: updated_at > 09:10", "The query returns nothing. The sync reports success, yet C is still in the index.");
        snap([A, ["doc B v2", d], gone], [A, ["doc B v2", d], ["cites C", o]], "09:10", "the user sees a withdrawn document", "An answer now cites a document that no longer exists. Nothing raised an error.");
        snap([["id A", a], ["id B", a], gone], [["id A", a], ["id B", a], ["id C", o]], "09:10", "nightly reconciliation", "Compare the list of source ids with the list of index ids. C exists only in the index: an orphan.");
        snap([A, ["doc B v2", d], gone], [A, ["doc B v2", d], ["removed", a]], "09:10", "remove and count", "Delete the orphan and count it. A sudden jump in the count should raise an alert.");
        snap([A, ["doc B v2", d], gone], [A, ["doc B v2", d], gone], "09:10", "change data capture is better", "If the customer can offer change data capture, deletes arrive as events and need no nightly wait.");
        snap([A, ["doc B v2", d], gone], [A, ["doc B v2", d], gone], "09:10", "plan for deletes on day one", "<b>Conclusion.</b> A watermark poll finds new and edited rows but not hard deletes. Add CDC or a reconciliation job.");

        return frames;
    },
};

/* ---- Topic 49. A stale source, from alert to restore ---- */

VIZ["stale-incident"] = {
    title: "A 2am incident with no error in the logs",
    legend: [["lg-act", "acting now"], ["lg-done", "healthy"], ["lg-cmp", "limited mode"], ["lg-out", "failed"], ["lg-idle", "quiet"]],
    build() {
        const frames = [];
        const snap = (s, cap, note) => {
            const names = ["nightly export", "ops_roster index", "assistant"];
            let body = laneHTML(names.map((label, i) => ({ label, state: s[i][1], sub: s[i][0] })), 16, 48);
            body += arrowHTML(206, 40, 214, 40) + arrowHTML(420, 40, 428, 40);
            body += laneHTML([["freshness alert", s[3]], ["on-call engineer", s[4]]].map(([label, state]) => ({ label, state })), 108, 44);
            frames.push({ stage: svgHTML(640, 165, body) + captionHTML(cap), note });
        };
        const a = "n-act", d = "n-done", c = "n-cmp", o = "n-out", i = "n-idle";

        snap([["ran on time", d], ["age 20m", d], ["acting alone", d], i, i], "limit for this source: 60 minutes", "The roster index is fed by an export. The assistant acts on it without asking first.");
        snap([["did not run", o], ["age 40m", d], ["acting alone", d], i, i], "the export fails silently", "The job stops. No request fails, so the error-rate graph stays flat.");
        snap([["did not run", o], ["age 210m", o], ["answers anyway", o], i, i], "confident and wrong", "The index grows old. The assistant still answers, using yesterday's picture.");
        snap([["did not run", o], ["age 210m", o], ["answers anyway", o], a, i], "STALE ops_roster: 210m old", "A check on the <em>age of the data</em> fires. In a well set up system it fires right after minute 60.");
        snap([["did not run", o], ["age 210m", o], ["answers anyway", o], d, a], "open the runbook by symptom", "The on-call person finds the entry for a stale source. It names the owner of the export.");
        snap([["did not run", o], ["age 210m", o], ["propose-only", c], d, a], "kill switch, under 60 seconds", "First limit the harm: switch to propose-only. A person now approves every action, and the screen shows the data age.");
        snap([["being rerun", a], ["age 225m", o], ["propose-only", c], d, a], "call the owner", "The customer's team, who can log in to the source, reruns the export.");
        snap([["ran", d], ["age 1m", d], ["propose-only", c], i, a], "verify before restoring", "The data is fresh again. Check row counts and a few known records first.");
        snap([["ran", d], ["age 5m", d], ["acting alone", d], i, d], "restore", "Turn the switch back and tell the customer what happened and when.");
        snap([["owner is alerted", d], ["age 5m", d], ["acting alone", d], i, d], "one page, no blame", "<b>Conclusion.</b> Alert on data age, limit harm with the kill switch, then fix and verify. Afterwards change something: here, tell the export's owner when it fails.");

        return frames;
    },
};

/* ---- Topic 50. A rolling deploy that drops no answers ---- */

VIZ["graceful-rollout"] = {
    title: "Replacing a pod while an answer is still streaming",
    legend: [["lg-act", "changing now"], ["lg-done", "serving"], ["lg-cmp", "finishing old work"], ["lg-out", "cut off"], ["lg-idle", "not serving"]],
    build() {
        const frames = [];
        const snap = (lb, oldPod, newPod, stream, cap, note) => {
            let body = boxHTML(220, 8, 200, 40, "load balancer", "n-idle");
            body += arrowHTML(260, 50, 170, 82, lb[0] ? "e-act" : "e-idle") + arrowHTML(380, 50, 470, 82, lb[1] ? "e-act" : "e-idle");
            body += boxHTML(40, 86, 260, 46, oldPod[0], oldPod[1]) + boxHTML(340, 86, 260, 46, newPod[0], newPod[1]);
            body += boxHTML(40, 148, 260, 40, stream[0], stream[1]);
            frames.push({ stage: svgHTML(640, 196, body) + captionHTML(cap), note });
        };
        const a = "n-act", d = "n-done", c = "n-cmp", o = "n-out", i = "n-idle";

        snap([1, 0], ["old pod", d], ["no new pod yet", i], ["answer: 40 s, at 5 s", a], "a deploy starts mid-answer", "One pod is streaming a long, paid-for answer. A new version has to replace it.");
        snap([0, 0], ["old pod: killed", o], ["new pod: starting", a], ["answer lost", o], "without graceful shutdown", "If the old pod is simply stopped, the stream breaks. The user sees half an answer and the tokens are wasted.");
        snap([1, 0], ["old pod", d], ["new pod: starting", a], ["streaming", a], "done properly: new pod first", "Start the new pod and keep the old one serving.");
        snap([1, 1], ["old pod", d], ["new pod: ready", d], ["streaming", a], "<code>/readyz</code> answers OK", "Traffic reaches the new pod only after its readiness probe passes.");
        snap([0, 1], ["old pod: preStop sleep", c], ["new pod", d], ["streaming", a], "<code>preStop</code>: about 10 s", "The old pod is taken off the endpoint list. The short sleep lets the balancer stop sending it new requests.");
        snap([0, 1], ["old pod: draining", c], ["new pod", d], ["streaming, at 25 s", a], "<code>SIGTERM</code>", "Uvicorn stops taking new requests and waits for the running ones, up to <code>120</code> s.");
        snap([0, 1], ["old pod: draining", c], ["new pod", d], ["answer complete, 40 s", d], "the stream finishes", "The user gets the whole answer from the old version.");
        snap([0, 1], ["old pod: closed", i], ["new pod", d], ["delivered", d], "pools close, process exits", "Then <code>lifespan</code> closes the HTTP client and database pool.");
        snap([0, 1], ["gone", i], ["new pod", d], ["delivered", d], "150 s is more than 10 s + 120 s", "<code>terminationGracePeriodSeconds</code> must cover the sleep and the drain, for example <code>150</code>. If it is shorter, Kubernetes kills the pod mid-answer.");
        snap([0, 1], ["gone", i], ["new pod", d], ["nothing was dropped", d], "ready, unroute, drain, exit", "<b>Conclusion.</b> Add the new pod, stop routing to the old one, let it finish, then stop it. Every timeout must be longer than the work inside it.");

        return frames;
    },
};

/* ---- Topic 51. Building the cost of one task ---- */

VIZ["cost-build-up"] = {
    title: "Building the cost of one task, term by term",
    legend: [["lg-act", "term added now"], ["lg-done", "with the system"], ["lg-cmp", "earlier terms"], ["lg-out", "today, or a change that hurts"]],
    build() {
        const frames = [];
        const keys = ["model", "infra", "review", "redo"];
        const snap = (parts, hot, result, cap, note) => {
            let body = laneLabel("today, by hand: £5.45", 320, 14) + `<rect x="75" y="22" width="490" height="30" rx="5" class="n-out"/>`;
            let x = 75, total = 0;
            body += laneLabel("with the system, same scale", 320, 74);
            body += `<rect x="75" y="82" width="490" height="30" rx="5" class="n-idle"/>`;
            keys.forEach((k, i) => {
                if (parts[i] === undefined) return;
                const w = Math.max(parts[i] * 90, 3);
                const state = result ? "n-done" : hot === i ? "n-act" : "n-cmp";
                body += `<rect x="${x}" y="82" width="${w}" height="30" class="${state}" stroke-width="1"/>`;
                x += w;
                total += parts[i];
            });
            body += laneHTML(keys.map((k, i) => ({
                label: parts[i] === undefined ? `${k} ?` : `${k} £${parts[i].toFixed(2)}`,
                state: parts[i] === undefined ? "n-idle" : hot === i ? "n-act" : "n-cmp",
            })), 126, 36);
            body += boxHTML(170, 174, 300, 34, result || `total £${total.toFixed(2)}`, result ? "n-done" : "n-idle");
            frames.push({ stage: svgHTML(640, 214, body) + captionHTML(cap), note });
        };

        snap([], -1, "", "claims triage, 157,500 tasks a month", "Start with what the customer pays today: 6 minutes of a handler, at £54.50 an hour, is <code>£5.45</code> a task.");
        snap([0.02], 0, "", "1.4 calls per task, retries included", "The model: <code>7,100</code> tokens in and <code>400</code> out per call. That is only <code>£0.02</code> a task.");
        snap([0.02, 0.006], 1, "", "£950 a month, shared over all tasks", "Infrastructure adds less than 1 penny. A table that stops here claims a saving of more than £5.40.");
        snap([0.02, 0.006, 0.681], 2, "", "45 seconds to check one answer", "Someone reads <em>every</em> answer. That review costs <code>£0.68</code>, far more than the model.");
        snap([0.02, 0.006, 0.681, 0.49], 3, "", "9% of tasks are done again", "A human still redoes <code>9%</code> of tasks from the start: <code>0.09 × £5.45 = £0.49</code>.");
        snap([0.02, 0.006, 0.681, 0.49], -1, "net saving £4.25 per task", "total £1.20 against £5.45", "The honest total is <code>£1.20</code>. The net saving is <code>£4.25</code>, and the model is only about 2% of the cost.");
        snap([0.06, 0.006, 0.681, 0.49], 0, "", "what if tokens cost 3 times more?", "The model term grows to <code>£0.06</code> and the total to <code>£1.24</code>. The saving falls by only 4 pence, to <code>£4.21</code>.");
        snap([0.02, 0.006, 2.725, 0.49], 2, "", "what if checking takes 3 minutes?", "Review grows to <code>£2.73</code> and the total to <code>£3.24</code>. The saving falls to <code>£2.21</code>, about half.");
        snap([0.02, 0.006, 0.681, 0.49], -1, "show the sensitivity yourself", "cost per outcome, against the human", "<b>Conclusion.</b> Count review and redo, compare with the human cost, and make answers quick to check. That matters more than the token price.");

        return frames;
    },
};

/* ---- Topic 54. A wish becomes a decision ---- */

VIZ["weekly-ask"] = {
    title: "The same blocker in four weekly updates",
    legend: [["lg-act", "this week"], ["lg-done", "answered"], ["lg-out", "no result"], ["lg-idle", "not yet"]],
    build() {
        const frames = [];
        const snap = (weeks, ask, owner, result, cap, note) => {
            let body = laneHTML(weeks.map((state, i) => ({ label: `week ${i + 1} update`, state })), 12, 40);
            body += boxHTML(40, 66, 560, 40, ask[0], ask[1]);
            body += laneHTML([owner, result].map(([label, state]) => ({ label, state })), 122, 44);
            frames.push({ stage: svgHTML(640, 176, body) + captionHTML(cap), note });
        };
        const a = "n-act", d = "n-done", o = "n-out", i = "n-idle";

        snap([i, i, i, i], ["blocker: no production access", i], ["owner: unknown", i], ["pilot: on plan", i], "same format, same day, every week", "You are blocked on production access. The weekly update is the place to say what you need.");
        snap([a, i, i, i], ["“We need production access”", a], ["owner: nobody named", o], ["no deadline", o], "week 1: a wish", "No name and no date. Everybody agrees, and nobody has to act.");
        snap([o, a, i, i], ["“We need production access”", o], ["owner: nobody named", o], ["nothing happened", o], "week 2: the same line", "The line is repeated unchanged. Readers learn that they can skip it.");
        snap([o, o, a, i], ["“Name of the approver by Wednesday, or the pilot slips a week”", a], ["ask to: the sponsor", a], ["date: Wednesday", a], "week 3: a decision someone can make", "Put it in <strong>bold</strong>, with a name, a date and the cost of delay. The sponsor can now say yes or no.");
        snap([o, o, a, i], ["Wednesday passes: no name", o], ["sponsor: no answer", o], ["pilot: slips 1 week", o], "the date is real", "Nothing arrives. Do not move the date quietly. The cost you named now happens.");
        snap([o, o, o, a], ["“Pilot slipped 1 week: approver still not named”", a], ["ask to: the sponsor", a], ["new date: Friday", a], "week 4: say the slip openly", "Report the slip as a plain fact, without blame, and ask again with a new date.");
        snap([o, o, o, a], ["approver named", d], ["sponsor: answered", d], ["access requested", d], "somebody acts", "The sponsor names the approver, because the delay is now visible to others.");
        snap([o, o, o, d], ["next ask: “Test data by Friday”", a], ["ask to: data owner", a], ["arrives Thursday", d], "the next ask lands", "People have seen that your dates mean something, so the next ask is answered in time.");
        snap([d, d, d, d], ["bold ask + named owner + date", d], ["written record", d], ["blockers seen early", d], "the habit, not one heroic message", "<b>Conclusion.</b> A wish can be ignored. An ask with a name and a date must be answered, and a weekly written record makes the delay visible.");

        return frames;
    },
};

/* ---- Topic 55. A compliance case, paused and resumed ---- */

VIZ["compliance-run"] = {
    title: "One compliance case, from ticket to audit record",
    legend: [["lg-act", "working now"], ["lg-done", "saved or finished"], ["lg-cmp", "paused"], ["lg-idle", "waiting"]],
    build() {
        const frames = [];
        const snap = (top, agents, low, record, cap, note) => {
            const row = (names, states) => names.map((label, i) => ({ label, state: states[i] || "n-idle" }));
            let body = laneHTML(row(["trigger", "supervisor", "checkpointer"], top), 8, 38);
            body += laneHTML(row(["evidence agent", "policy agent", "systems agent"], agents), 58, 38);
            body += laneHTML(row(["draft finding", "interrupt()", "human approval"], low), 108, 38);
            body += boxHTML(20, 160, 600, 36, `audit record: ${record[0]}`, record[1]);
            frames.push({ stage: svgHTML(640, 204, body) + captionHTML(cap), note });
        };
        const a = "n-act", d = "n-done", c = "n-cmp", i = "n-idle";

        snap([a], [], [], ["empty", i], "a ticket or a timer starts the case", "A compliance check starts. It will be judged on its record, not only on its answer.");
        snap([d, a, d], [], [], ["inputs", a], "the supervisor plans", "The supervisor reads the case. The checkpointer saves the state after every step.");
        snap([d, a, d], [a, a, a], [], ["inputs", d], "three specialists", "It asks for evidence, the matching policy clauses and the current system data. The systems agent can only read.");
        snap([d, d, d], [d, d, d], [], ["inputs, evidence ids", a], "results come back", "Each result carries ids, so every later claim can be traced to its source.");
        snap([d, d, d], [d, d, d], [a], ["+ model and prompt versions", a], "a draft, not a decision", "A finding is drafted. The record notes which model and prompt wrote it.");
        snap([d, d, d], [d, d, d], [d, c, c], ["+ model and prompt versions", d], "interrupt(): the run stops here", "The graph pauses before anything final. There is no path around the approver.");
        snap([d, i, c], [], [d, c, a], ["+ model and prompt versions", d], "three days later", "Nothing is running. The state waits in the checkpointer until the approver opens the case.");
        snap([d, a, d], [], [d, d, a], ["+ approver, edit, time", a], "approve or edit, then resume", "The approver changes one sentence and approves. The same run resumes from the saved step, and the edit is kept as training data.");
        snap([d, d, d], [d, d, d], [d, d, d], ["complete: who, what, why, when", d], "months later an auditor asks", "<b>Conclusion.</b> Save the state, stop for a human and write every input and version into one record. Then the decision can be explained later.");

        return frames;
    },
};

/* ---- Topic 56. The company proxy and the certificate ---- */

VIZ["proxy-handshake"] = {
    title: "Why the browser works and your program fails",
    legend: [["lg-act", "doing something"], ["lg-done", "trusted"], ["lg-out", "refused or unsafe"], ["lg-idle", "waiting"]],
    build() {
        const frames = [];
        const snap = (svc, proxy, model, list, cap, note) => {
            let body = boxHTML(10, 14, 180, 44, svc[0], svc[1], "your service") + boxHTML(230, 14, 180, 44, proxy[0], proxy[1], "company proxy") + boxHTML(450, 14, 180, 44, model[0], model[1], "model provider");
            body += arrowHTML(192, 36, 228, 36, svc[1] === "n-idle" ? "e-idle" : "e-act") + arrowHTML(412, 36, 448, 36, model[1] === "n-idle" ? "e-idle" : "e-act");
            body += laneLabel("authorities your program trusts", 320, 94);
            body += laneHTML(list.map(([label, state]) => ({ label, state })), 104, 42);
            frames.push({ stage: svgHTML(640, 154, body) + captionHTML(cap), note });
        };
        const a = "n-act", d = "n-done", o = "n-out", i = "n-idle";
        const pub = [["public authorities", d], ["Corp Root CA: missing", i]];
        const both = [["public authorities", d], ["Corp Root CA", d]];

        snap(["calls the API", a], ["not used yet", i], ["not reached", i], pub, "first day on site", "Your program calls the model API. All traffic must go through the company proxy.");
        snap(["calls the API", a], ["opens the traffic", a], ["answers proxy", a], pub, "two encrypted connections", "The proxy connects to the provider itself, so that it can look inside the traffic.");
        snap(["calls the API", a], ["signed by Corp Root", a], ["real certificate", d], pub, "a replaced certificate", "To your program, the proxy shows a certificate signed by the company's own authority, not by a public one.");
        snap(["refuses", o], ["signed by Corp Root", o], ["real certificate", d], pub, "self-signed certificate in chain", "Your program does not know that authority, so it closes the connection. The browser knows it, so the browser works.");
        snap(["check switched off", o], ["anyone accepted", o], ["not reached", i], [["public: not checked", o], ["any certificate passes", o]], "the wrong repair", "With <code>verify=False</code> the call works at once. Now anybody in the network can pretend to be the server and read your keys.");
        snap(["calls the API", a], ["not used yet", i], ["not reached", i], [["public authorities", d], ["corp-root.pem", a]], "the right repair", "Get the company root certificate from the network team and add it, for example with <code>NODE_EXTRA_CA_CERTS</code>. The check stays on.");
        snap(["accepts", d], ["signed by Corp Root", d], ["real certificate", d], both, "handshake succeeds", "The proxy certificate now chains to a trusted authority. The request reaches the provider and the answer returns.");
        snap(["waits 20 s", o], ["holds the answer", o], ["streams tokens", a], both, "one more first-day test", "Some proxies collect the whole answer first. Test streaming, and ask for an exception for this one address if needed.");
        snap(["trusts both", d], ["streaming allowed", d], ["answers", d], both, "trust more, never check less", "<b>Conclusion.</b> Add the company root to the trusted list, never switch the check off, and test streaming through the proxy on day one.");

        return frames;
    },
};

/* ---- Topic 57. Recurrence against attention ---- */

VIZ["rnn-attention-steps"] = {
    title: "Reading four words: one at a time, or all at once",
    legend: [["lg-act", "computing now"], ["lg-done", "computed"], ["lg-cmp", "fading memory"], ["lg-idle", "waiting"]],
    build() {
        const frames = [];
        const words = ["the", "claim", "was", "late"];
        const snap = (rnn, att, tags, cap, note) => {
            const row = (states) => words.map((label, i) => ({ label, state: states[i] || "n-idle" }));
            let body = laneLabel("RNN: a hidden state is passed along", 320, 14) + laneHTML(row(rnn).map((it, i) => ({ ...it, sub: tags[i] || "" })), 24, 40);
            body += laneLabel("ATTENTION: every position looks at every position", 320, 108) + laneHTML(row(att), 118, 40);
            frames.push({ stage: svgHTML(640, 166, body) + captionHTML(cap), note });
        };
        const a = "n-act", d = "n-done", c = "n-cmp";

        snap([], [], [], "the input: 4 words", "Both designs must build a meaning for <code>the claim was late</code>.");
        snap([a], [], ["h1"], "RNN step 1", "The RNN reads <code>the</code> and keeps a hidden state <code>h1</code>.");
        snap([d, a], [], ["h1", "h2"], "RNN step 2", "It reads <code>claim</code> together with <code>h1</code> and makes <code>h2</code>. It could not start before step 1 finished.");
        snap([d, d, a], [], ["h1", "h2", "h3"], "RNN step 3", "<code>was</code> plus <code>h2</code> gives <code>h3</code>. Only one position is computed at a time.");
        snap([c, d, d, a], [], ["faded", "h2", "h3", "h4"], "RNN step 4", "<code>late</code> gives <code>h4</code>. The first word now reaches it only through three updates, so far-away information gets weaker. LSTM gates help, but stay step by step.");
        snap([d, d, d, d], [a, a, a, a], [], "attention: 1 parallel step", "Attention drops the chain. All four words are computed at the same time, and <code>late</code> looks straight at <code>claim</code>.");
        snap([d, d, d, d], [c, d, c, a], [], "4 × 4 = 16 pair scores", "Each word scores each word. No link is indirect, but the number of pairs is the length squared.");
        snap([d, d, d, d], [d, d, d, d], [], "8 words: 64 scores; 8,000 words: 64 million", "Twice the text means four times this work. That is why long prompts are expensive to read and need a large cache.");
        snap([d, d, d, d], [d, d, d, d], [], "mechanism, then consequence", "<b>Conclusion.</b> RNNs must go word after word. Attention runs in parallel and links far words directly, at a cost that grows with length squared.");

        return frames;
    },
};

/* ---- Topic 58. A coding agent on a customer repository ---- */

VIZ["agent-guarded-run"] = {
    title: "A coding agent on a customer's repository",
    legend: [["lg-act", "current step"], ["lg-done", "passed"], ["lg-out", "blocked or failed"], ["lg-idle", "not yet"]],
    build() {
        const frames = [];
        const snap = (mode, steps, event, cap, note) => {
            let body = boxHTML(170, 10, 300, 38, `mode: ${mode}`, "n-idle");
            body += laneHTML(["explore", "plan", "edit", "hooks", "make check", "review"].map((label, i) => ({ label, state: steps[i] || "n-idle" })), 66, 44);
            body += boxHTML(60, 132, 520, 40, event[0], event[1]);
            frames.push({ stage: svgHTML(640, 180, body) + captionHTML(cap), note });
        };
        const a = "n-act", d = "n-done", o = "n-out", i = "n-idle";

        snap("read-only", [], ["task: add a retry to the claims connector", i], "start at the most restrictive mode", "The agent works on its own branch, with no production secrets and a closed network.");
        snap("read-only", [a], ["reads AGENTS.md and the connector code", a], "project memory first", "<code>AGENTS.md</code> gives it the test command, the rules and the things that look wrong but are deliberate.");
        snap("read-only", [d, a], ["plan: retry every call 5 times", a], "a plan before a diff", "You read the plan. Retrying a write could create the same claim twice.");
        snap("read-only", [d, d], ["corrected: retry reads only, 3 times", d], "cheap to fix now", "You correct one line of the plan. No code had to be thrown away.");
        snap("approved edits", [d, d, a], ["edits connector.py and its test", a], "one justified step up", "Now it may edit, with your approval. Full autonomy stays off.");
        snap("approved edits", [d, d, d, o], ["secret scanner: API key in a test file", o], "a hook runs on every action", "The hook blocks the change. The agent cannot talk its way past a fixed check.");
        snap("approved edits", [d, d, d, d, o], ["make check: 1 test failed", o], "“done” is a command", "The key is removed and the hooks pass, but a test shows that a write is still retried.");
        snap("approved edits", [d, d, d, d, d], ["make check passes, 90 lines changed", d], "green and small", "The fix passes tests, types and format. The change is small enough to really read.");
        snap("approved edits", [d, d, d, d, d, a], ["you read every line", a], "you own the diff", "You ask why a delay is <code>2</code> seconds, check the answer and only then accept the change.");
        snap("approved edits", [d, d, d, d, d, d], ["a change you can defend", d], "typing is cheap, understanding is not", "<b>Conclusion.</b> Read-only first, plan before diff, hooks and tests as fixed gates, then a human reads every line.");

        return frames;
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
