/* ==========================================================================
   TechToday - Git study guide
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
        "find diff less tree printf test exit ssh scp python pip node npm npx make docker " +
        "git add am annotate apply archive bisect blame branch bundle checkout cherry " +
        "cherry-pick clean clone commit config describe fetch filter-branch fsck gc grep init " +
        "log ls-files ls-remote ls-tree maintenance merge merge-base mergetool mv notes pull " +
        "push range-diff rebase reflog remote repack replace rerere reset restore revert rev-list " +
        "rev-parse shortlog show show-ref sparse-checkout stash status submodule switch symbolic-ref " +
        "tag update-index update-ref worktree cat-file hash-object write-tree commit-tree " +
        "count-objects verify-pack for-each-ref check-ignore").split(" ")
);
/* GitHub Actions workflows and pre-commit configuration. */
const YAML_KW = new Set("true false null yes no on off".split(" "));
const YAML_BUILTIN = new Set(
    ("name on jobs steps run uses with needs env if runs-on strategy matrix permissions " +
        "concurrency defaults outputs secrets branches tags paths pull_request push workflow_dispatch " +
        "schedule cron fetch-depth ref repository token repos rev hooks id args stages " +
        "container services timeout-minutes continue-on-error working-directory shell").split(" ")
);
/* git config files: .gitconfig, .git/config, .gitmodules. */
const INI_KW = new Set("true false on off yes no".split(" "));
const INI_BUILTIN = new Set(
    ("core user alias remote branch push pull fetch merge mergetool diff difftool init commit " +
        "tag color credential gpg log status submodule rerere maintenance safe http url include " +
        "includeIf rebase blame advice pack gc feature protocol transfer receive uploadpack " +
        "name email editor autocrlf ignorecase filemode hooksPath excludesfile pager " +
        "defaultBranch default autoSetupRemote followTags ff rebase conflictStyle " +
        "autoStash autoSquash enabled tool prompt signingkey gpgsign insteadOf pushInsteadOf " +
        "fsmonitor untrackedCache longpaths symlinks bigFileThreshold directory").split(" ")
);
const JSON_KW = new Set("true false null".split(" "));
const JSON_BUILTIN = new Set(
    ("name version scripts dependencies devDependencies husky hooks lint-staged config " +
        "repository type url private engines files main").split(" ")
);
const LANG_SPEC = {
    python: [PY_KW, PY_BUILTIN],
    javascript: [JS_KW, JS_BUILTIN],
    bash: [SH_KW, SH_BUILTIN],
    yaml: [YAML_KW, YAML_BUILTIN],
    ini: [INI_KW, INI_BUILTIN],
    json: [JSON_KW, JSON_BUILTIN],
};

const buildTokenizer = (lang) => {
    const hashComment = lang === "python" || lang === "bash" || lang === "yaml" || lang === "ini";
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
    bash: "Shell",
    ini: "git config",
    yaml: "YAML",
    json: "JSON",
    python: "Python",
    javascript: "JavaScript",
    text: "Output",
};
const LANG_KEY = "tt-git-lang";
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
    apply("bash");
});

let storedLang = "bash";
try {
    storedLang = localStorage.getItem(LANG_KEY) || "bash";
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
    `<div class="cells" style="padding-top:12px">${arr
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

/* Puts a block (a terminal listing, usually) under a row of panes, with a gap. */
const belowHTML = (html) => `<div style="margin-top:10px">${html}</div>`;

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
   Git widgets
   ========================================================================== */

/* ---- git-specific render helper ----
   A commit graph. Arrows run from a commit to its parent, because that is the
   only direction Git can travel: a commit records where it came from and can
   never know what came after it.

   commits: [{ id, x, y, state, sub }]
   edges:   [[childId, parentId, state]]
   refs:    [{ at, label, state, dy }]   dy is the offset from the commit's y */
const dagHTML = (W, H, commits, edges, refs = [], extra = "") => {
    const pos = {};
    commits.forEach((c) => (pos[c.id] = c));
    let s = "";
    edges.forEach(([childId, parentId, state]) => {
        const child = pos[childId];
        const parent = pos[parentId];
        if (!child || !parent) return;
        const dx = parent.x - child.x;
        const dy = parent.y - child.y;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        s += arrowHTML(
            +(child.x + ux * 21).toFixed(1),
            +(child.y + uy * 21).toFixed(1),
            +(parent.x - ux * 21).toFixed(1),
            +(parent.y - uy * 21).toFixed(1),
            state || "e-idle"
        );
    });
    commits.forEach((c) => {
        s += nodeHTML(c.x, c.y, c.id, c.state || "n-idle", 20, c.sub || "");
    });
    /* Connector lines first, label boxes on top: when two labels are stacked
       on one commit, the outer label's line passes behind the inner label. */
    let labels = "";
    refs.forEach((r) => {
        const c = pos[r.at];
        if (!c) return;
        const w = Math.max(54, r.label.length * 8 + 18);
        const y = c.y + (r.dy === undefined ? -58 : r.dy);
        const live = r.state && r.state !== "n-idle" ? "e-act" : "e-idle";
        const above = y + 24 <= c.y - 20;
        s += edgeHTML(c.x, above ? y + 24 : y, c.x, above ? c.y - 20 : c.y + 20, live);
        labels += boxHTML(c.x - w / 2, y, w, 24, r.label, r.state || "n-idle");
    });
    return svgHTML(W, H, s + labels + extra);
};

/* ---- 1. The three trees ---- */

VIZ["three-trees"] = {
    title: "The three trees: working tree, index, HEAD",
    legend: [["lg-act", "just changed"], ["lg-done", "recorded"], ["lg-out", "overwritten"], ["lg-idle", "unchanged"]],
    build() {
        const frames = [];
        const push = (w, i, h, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "Working tree", items: w },
                    { title: "Index", items: i },
                    { title: "HEAD commit", items: h },
                ]),
                note,
            });

        const f = (name, v, cls) => ({ text: `${name} v${v}`, cls });

        push(
            [f("app.py", 1), f("README", 1)],
            [f("app.py", 1), f("README", 1)],
            [f("app.py", 1), f("README", 1)],
            "A clean repository. All three trees hold identical content, so <code>git status</code> has nothing to report."
        );
        push(
            [f("app.py", 2, "is-act"), f("README", 1)],
            [f("app.py", 1), f("README", 1)],
            [f("app.py", 1), f("README", 1)],
            "You edit <code>app.py</code> in your editor. Only the working tree moved &mdash; Git calls this <em>modified, not staged</em>."
        );
        push(
            [f("app.py", 2, "is-act"), f("README", 2, "is-act")],
            [f("app.py", 1), f("README", 1)],
            [f("app.py", 1), f("README", 1)],
            "A second edit. Git has still done nothing; it only notices differences when you ask."
        );
        push(
            [f("app.py", 2), f("README", 2, "is-act")],
            [f("app.py", 2, "is-act"), f("README", 1)],
            [f("app.py", 1), f("README", 1)],
            "<code>git add app.py</code> copies that file's current bytes into the index. The index is now a draft of your next commit."
        );
        push(
            [f("app.py", 2), f("README", 2, "is-act")],
            [f("app.py", 2, "is-done"), f("README", 1)],
            [f("app.py", 2, "is-done"), f("README", 1)],
            "<code>git commit</code> snapshots the <em>index</em>, never your working tree. <code>README</code> stayed out of the commit because you never staged it."
        );
        push(
            [f("app.py", 2), f("README", 2)],
            [f("app.py", 2), f("README", 2, "is-act")],
            [f("app.py", 2), f("README", 1)],
            "<code>git add README</code> &mdash; but suppose you change your mind before committing."
        );
        push(
            [f("app.py", 2), f("README", 2)],
            [f("app.py", 2), f("README", 1, "is-out")],
            [f("app.py", 2), f("README", 1)],
            "<code>git restore --staged README</code> copies HEAD's version back into the index. Your file on disk is untouched, so the edit is still safe."
        );
        push(
            [f("app.py", 2), f("README", 1, "is-out")],
            [f("app.py", 2), f("README", 1)],
            [f("app.py", 2), f("README", 1)],
            "<code>git restore README</code> copies the index over your file. The edit is gone from your disk, and the working tree has no reflog. Here a copy survives only because you ran <code>git add</code> earlier: that blob can still be found with <code>git fsck --lost-found</code>."
        );
        push(
            [f("app.py", 2), f("README", 1)],
            [f("app.py", 2), f("README", 1)],
            [f("app.py", 2), f("README", 1)],
            "<b>Conclusion.</b> Read every Git command as one question: <em>which of the three trees does it move?</em> That single habit removes most Git confusion."
        );
        return frames;
    },
};

/* ---- 2. Content addressing ---- */

VIZ["content-addressing"] = {
    title: "Content addressing: the hash is the filename",
    legend: [["lg-act", "being hashed"], ["lg-done", "stored"], ["lg-cmp", "reused"], ["lg-idle", "not yet"]],
    build() {
        const frames = [];
        const head = ["file", "contents", "object id (first 7)"];
        const push = (rows, marks, store, note) =>
            frames.push({
                stage:
                    dataGridHTML([head, ...rows], marks) +
                    panesHTML([{ title: ".git/objects", items: store, empty: "empty" }]),
                note,
            });
        const H = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };

        push(
            [["a.txt", "hello world", "?"]],
            { ...H, "1,0": "is-act", "1,1": "is-act" },
            [],
            "You write one file. Git has not looked at it yet &mdash; nothing lands in the object database until you stage or commit."
        );
        push(
            [["a.txt", "hello world", "3b18e51"]],
            { ...H, "1,2": "is-act" },
            [],
            "<code>git add</code> prefixes the bytes with <code>blob 12\\0</code>, runs SHA&#8209;1 over the result, and gets <code>3b18e51&hellip;</code>. The name <em>is</em> the content."
        );
        push(
            [["a.txt", "hello world", "3b18e51"]],
            { ...H, "1,2": "is-done" },
            [{ text: "3b18e51  blob", cls: "is-done" }],
            "The blob is written to <code>.git/objects/3b/18e51&hellip;</code>. Objects are immutable: nothing ever edits that file again."
        );
        push(
            [["a.txt", "hello world", "3b18e51"], ["docs/b.txt", "hello world", "?"]],
            { ...H, "2,0": "is-act", "2,1": "is-act" },
            [{ text: "3b18e51  blob", cls: "is-done" }],
            "Now a second file, in a different directory, with byte-identical contents."
        );
        push(
            [["a.txt", "hello world", "3b18e51"], ["docs/b.txt", "hello world", "3b18e51"]],
            { ...H, "1,2": "is-cmp", "2,2": "is-cmp" },
            [{ text: "3b18e51  blob", cls: "is-cmp" }],
            "Same bytes, same hash, <em>same object</em>. Git stores one blob and both paths point at it &mdash; deduplication falls out of the design for free."
        );
        push(
            [["a.txt", "Hello world", "?"], ["docs/b.txt", "hello world", "3b18e51"]],
            { ...H, "1,1": "is-act" },
            [{ text: "3b18e51  blob", cls: "is-done" }],
            "Change exactly one byte in <code>a.txt</code>: lowercase <code>h</code> becomes <code>H</code>."
        );
        push(
            [["a.txt", "Hello world", "802992c"], ["docs/b.txt", "hello world", "3b18e51"]],
            { ...H, "1,2": "is-act" },
            [{ text: "3b18e51  blob", cls: "is-done" }],
            "The new id is <code>802992c&hellip;</code>. One flipped bit scrambles every hash digit &mdash; that avalanche is why a hash can act as an integrity check."
        );
        push(
            [["a.txt", "Hello world", "802992c"], ["docs/b.txt", "hello world", "3b18e51"]],
            { ...H, "1,2": "is-done", "2,2": "is-done" },
            [{ text: "3b18e51  blob", cls: "is-done" }, { text: "802992c  blob", cls: "is-done" }],
            "Both blobs now exist. Git never overwrites &mdash; it appends. That is the whole reason old versions are recoverable."
        );
        push(
            [["a.txt", "Hello world", "802992c"], ["docs/b.txt", "hello world", "3b18e51"]],
            H,
            [{ text: "3b18e51  blob", cls: "is-done" }, { text: "802992c  blob", cls: "is-done" }],
            "<b>Conclusion.</b> Blobs hold contents only &mdash; no filename, no path, no timestamp. Filenames live in trees, which is the next object type."
        );
        return frames;
    },
};

/* ---- 3. The object graph ---- */

VIZ["object-graph"] = {
    title: "How a commit is built out of four object types",
    legend: [["lg-act", "being created"], ["lg-done", "already stored"], ["lg-idle", "not yet"]],
    build() {
        const W = 660;
        const H = 300;
        const frames = [];
        /* blobs, trees, commit */
        const build = (on, note) => {
            const st = (k) => (on.done.includes(k) ? "n-done" : on.act.includes(k) ? "n-act" : "n-idle");
            const ed = (k) => (on.act.includes(k) || on.done.includes(k) ? "e-done" : "e-idle");
            let s = "";
            s += capHTML(80, 22, "working files", "middle");
            s += capHTML(280, 22, "blobs", "middle");
            s += capHTML(450, 22, "trees", "middle");
            s += capHTML(590, 22, "commit", "middle");

            s += boxHTML(20, 40, 120, 34, "a.txt", st("fa"));
            s += boxHTML(20, 110, 120, 34, "docs/b.txt", st("fb"));
            s += boxHTML(20, 180, 120, 34, "app.py", st("fp"));

            s += boxHTML(210, 40, 140, 34, "3b18e51", st("ba"), "hello world");
            s += boxHTML(210, 180, 140, 34, "b80e322", st("bp"), "print(\"hi\")");

            s += boxHTML(390, 110, 130, 34, "eee380d", st("td"), "tree docs/");
            s += boxHTML(390, 190, 130, 34, "83d44d3", st("tr"), "root tree");

            s += boxHTML(540, 190, 110, 34, "e7ffa10", st("c"), "commit");

            s += arrowHTML(140, 57, 210, 57, ed("ba"));
            s += arrowHTML(140, 127, 210, 70, ed("ba"));
            s += arrowHTML(140, 197, 210, 197, ed("bp"));
            s += arrowHTML(350, 57, 390, 120, ed("td"));
            s += arrowHTML(350, 197, 390, 205, ed("tr"));
            s += arrowHTML(455, 144, 455, 190, ed("tr"));
            s += arrowHTML(520, 207, 540, 207, ed("c"));
            frames.push({ stage: svgHTML(W, H, s), note });
        };

        build({ act: [], done: [] }, "Three files on disk. Git is about to turn them into four kinds of immutable object.");
        build({ act: ["fa", "fb", "fp"], done: [] }, "<code>git add .</code> reads every file's contents.");
        build({ act: ["ba"], done: ["fa", "fb", "fp"] }, "<code>a.txt</code> and <code>docs/b.txt</code> hold the same bytes, so they collapse into a single blob <code>3b18e51</code>.");
        build({ act: ["bp"], done: ["fa", "fb", "fp", "ba"] }, "<code>app.py</code> gets its own blob <code>b80e322</code>. Blobs know contents and nothing else.");
        build({ act: ["td"], done: ["fa", "fb", "fp", "ba", "bp"] }, "A <b>tree</b> for <code>docs/</code> lists one entry: mode <code>100644</code>, name <code>b.txt</code>, id <code>3b18e51</code>. Names live here, not in blobs.");
        build({ act: ["tr"], done: ["fa", "fb", "fp", "ba", "bp", "td"] }, "The root tree lists <code>a.txt</code>, <code>app.py</code> and the subtree <code>docs</code>. Trees reference trees, so one id names a whole directory structure.");
        build({ act: ["c"], done: ["fa", "fb", "fp", "ba", "bp", "td", "tr"] }, "The <b>commit</b> adds author, committer, message and parent ids on top of one root-tree id. That is the entire format.");
        build({ act: [], done: ["fa", "fb", "fp", "ba", "bp", "td", "tr", "c"] }, "<b>Conclusion.</b> Every id above is the hash of everything below it. Change one byte in <code>a.txt</code> and the blob, both trees and the commit id all change &mdash; history is tamper-evident by construction.");
        return frames;
    },
};

/* ---- 4. Branches are pointers ---- */

VIZ["branch-pointers"] = {
    title: "Branches are 41-byte files, not copies",
    legend: [["lg-act", "HEAD is here"], ["lg-done", "new"], ["lg-cmp", "merge base"], ["lg-out", "no branch names it"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 320;
        const XS = [80, 200, 320, 440, 560];

        const draw = (spec, note) => {
            frames.push({ stage: dagHTML(W, H, spec.commits, spec.edges, spec.refs), note });
        };

        const base = (states = {}) => [
            { id: "a1", x: XS[0], y: 150, state: states.a1 || "n-idle" },
            { id: "b2", x: XS[1], y: 150, state: states.b2 || "n-idle" },
            { id: "c3", x: XS[2], y: 150, state: states.c3 || "n-idle" },
        ];
        const trunk = [["b2", "a1"], ["c3", "b2"]];
        /* The diverged shape used from step 6 on: d4 above, e5 below. */
        const forked = (d4 = "n-idle", e5 = "n-idle", c3 = "n-idle", d4sub = "") => [
            ...base({ c3 }),
            { id: "d4", x: XS[3], y: 66, state: d4, sub: d4sub },
            { id: "e5", x: XS[3], y: 200, state: e5 },
        ];
        const forkEdges = [...trunk, ["d4", "c3"], ["e5", "c3"]];

        draw(
            {
                commits: base(),
                edges: trunk,
                refs: [
                    { at: "c3", label: "main", state: "n-act", dy: -58 },
                    { at: "c3", label: "HEAD", state: "n-act", dy: -98 },
                ],
            },
            "Three commits, oldest on the left; every arrow points at a <em>parent</em>, because that is the only direction Git can travel. <code>main</code> is a file holding one 40-character id, and <code>HEAD</code> is a file holding the text <code>ref: refs/heads/main</code>."
        );
        draw(
            {
                commits: base(),
                edges: trunk,
                refs: [
                    { at: "c3", label: "main", state: "n-act", dy: -58 },
                    { at: "c3", label: "HEAD", state: "n-act", dy: -98 },
                    { at: "c3", label: "feature", state: "n-done", dy: 40 },
                ],
            },
            "<code>git branch feature</code> writes one new file with the id of <code>c3</code>: 41 bytes. Nothing is copied, which is why a branch is instant in a repo of any size. HEAD still names <code>main</code>, so you have not moved."
        );
        draw(
            {
                commits: base(),
                edges: trunk,
                refs: [
                    { at: "c3", label: "main", dy: -58 },
                    { at: "c3", label: "feature", state: "n-act", dy: 40 },
                    { at: "c3", label: "HEAD", state: "n-act", dy: 80 },
                ],
            },
            "<code>git switch feature</code> rewrites <code>.git/HEAD</code> to <code>ref: refs/heads/feature</code>. Both branches point at <code>c3</code>, so no file on disk changes. (<code>git switch -c feature</code> does this step and the last one together.)"
        );
        draw(
            {
                commits: [...base(), { id: "d4", x: XS[3], y: 150, state: "n-done" }],
                edges: [...trunk, ["d4", "c3", "e-done"]],
                refs: [
                    { at: "c3", label: "main", dy: -58 },
                    { at: "d4", label: "feature", state: "n-act", dy: 40 },
                    { at: "d4", label: "HEAD", state: "n-act", dy: 80 },
                ],
            },
            "You commit. Git writes <code>d4</code> with parent <code>c3</code>, then puts the id of <code>d4</code> into <em>the branch file that HEAD names</em>. <code>main</code> stays on <code>c3</code> because HEAD was not on it."
        );
        draw(
            {
                commits: [...base(), { id: "d4", x: XS[3], y: 150 }],
                edges: [...trunk, ["d4", "c3"]],
                refs: [
                    { at: "c3", label: "main", state: "n-act", dy: -58 },
                    { at: "c3", label: "HEAD", state: "n-act", dy: -98 },
                    { at: "d4", label: "feature", dy: 40 },
                ],
            },
            "<code>git switch main</code> points HEAD back at <code>main</code> and rewrites your working tree to match <code>c3</code>. The commit <code>d4</code> is still there, just not checked out."
        );
        draw(
            {
                commits: forked("n-idle", "n-done"),
                edges: [...trunk, ["d4", "c3"], ["e5", "c3", "e-done"]],
                refs: [
                    { at: "e5", label: "main", state: "n-act", dy: 40 },
                    { at: "e5", label: "HEAD", state: "n-act", dy: 80 },
                    { at: "d4", label: "feature", dy: -50 },
                ],
            },
            "Commit again, now on <code>main</code>: <code>e5</code> also gets the parent <code>c3</code>, and only <code>main</code> advances. The history <b>diverges</b>: two commits share one parent."
        );
        draw(
            {
                commits: forked("n-idle", "n-idle", "n-cmp"),
                edges: forkEdges,
                refs: [
                    { at: "e5", label: "main", dy: 40 },
                    { at: "d4", label: "feature", dy: -50 },
                    { at: "c3", label: "merge base", state: "n-cmp", dy: 62 },
                ],
            },
            "<code>c3</code> is the <b>merge base</b>: the newest commit that both <code>d4</code> and <code>e5</code> can reach by walking back. Merge and rebase exist to resolve this shape, and both start by finding it."
        );
        draw(
            {
                commits: forked("n-out", "n-idle", "n-idle", "no name"),
                edges: forkEdges,
                refs: [
                    { at: "e5", label: "main", state: "n-act", dy: 40 },
                    { at: "e5", label: "HEAD", state: "n-act", dy: 80 },
                ],
            },
            "Delete the branch: <code>git branch -d feature</code> refuses because <code>d4</code> is not merged, <code>-D</code> forces it. Only the 41-byte file is removed. <code>d4</code> still exists, but no name leads to it, so even <code>git log --all</code> no longer shows it."
        );
        draw(
            {
                commits: forked("n-done"),
                edges: forkEdges,
                refs: [
                    { at: "e5", label: "main", state: "n-act", dy: 40 },
                    { at: "e5", label: "HEAD", state: "n-act", dy: 80 },
                    { at: "d4", label: "feature", state: "n-done", dy: -50 },
                ],
            },
            "<b>Conclusion.</b> <code>git branch feature d4</code> sticks the note back on, because a branch is only a name plus one commit id. Creating, moving and deleting branches costs 41 bytes; the commits themselves stay where they are."
        );
        return frames;
    },
};

/* ---- 5. Detached HEAD ---- */

VIZ["detached-head"] = {
    title: "Detached HEAD, and the commit you nearly lost",
    legend: [["lg-act", "HEAD"], ["lg-done", "new"], ["lg-out", "unreachable"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 640;
        const H = 250;
        const row = (states = {}) => [
            { id: "a1", x: 80, y: 150, state: states.a1 || "n-idle" },
            { id: "b2", x: 210, y: 150, state: states.b2 || "n-idle" },
            { id: "c3", x: 340, y: 150, state: states.c3 || "n-idle" },
            { id: "d4", x: 470, y: 150, state: states.d4 || "n-idle" },
        ];
        const spine = [["b2", "a1"], ["c3", "b2"], ["d4", "c3"]];

        frames.push({
            stage: dagHTML(W, H, row(), spine, [
                { at: "d4", label: "main", state: "n-act", dy: -58 },
                { at: "d4", label: "HEAD", state: "n-act", dy: -98 },
            ]),
            note: "Normal state: HEAD points at a <em>branch name</em>, and the branch points at a commit. Two levels of indirection.",
        });
        frames.push({
            stage: dagHTML(W, H, row({ b2: "n-act" }), spine, [
                { at: "d4", label: "main", dy: -58 },
                { at: "b2", label: "HEAD", state: "n-act", dy: -58 },
            ]),
            note: "<code>git checkout b2</code> points HEAD straight at a commit. HEAD is now <b>detached</b>: there is no branch under it to move.",
        });
        frames.push({
            stage: dagHTML(
                W,
                H,
                [...row({ b2: "n-idle" }), { id: "x9", x: 210, y: 62, state: "n-done" }],
                [...spine, ["x9", "b2", "e-done"]],
                [
                    { at: "d4", label: "main", dy: -58 },
                    { at: "x9", label: "HEAD", state: "n-act", dy: -46 },
                ]
            ),
            note: "You commit anyway. <code>x9</code> is a real commit with a real id &mdash; but only HEAD refers to it. No branch does.",
        });
        frames.push({
            stage: dagHTML(
                W,
                H,
                [...row(), { id: "x9", x: 210, y: 62, state: "n-out" }],
                [...spine, ["x9", "b2"]],
                [
                    { at: "d4", label: "main", state: "n-act", dy: -58 },
                    { at: "d4", label: "HEAD", state: "n-act", dy: -98 },
                ]
            ),
            note: "<code>git switch main</code> moves HEAD away and Git warns you are leaving a commit behind. <code>x9</code> is now <b>unreachable</b>: no ref can find it.",
        });
        frames.push({
            stage: dagHTML(
                W,
                H,
                [...row(), { id: "x9", x: 210, y: 62, state: "n-out" }],
                [...spine, ["x9", "b2"]],
                [{ at: "d4", label: "main", dy: -58 }]
            ),
            note: "Unreachable is not deleted. <code>git reflog</code> still lists <code>x9</code>, and this entry protects the commit for about 30 days. After that <code>git gc</code> waits two more weeks before it deletes the object.",
        });
        frames.push({
            stage: dagHTML(
                W,
                H,
                [...row(), { id: "x9", x: 210, y: 62, state: "n-done" }],
                [...spine, ["x9", "b2", "e-done"]],
                [
                    { at: "d4", label: "main", dy: -58 },
                    { at: "x9", label: "rescue", state: "n-done", dy: -46 },
                ]
            ),
            note: "<b>Conclusion.</b> <code>git branch rescue x9</code> gives the commit a name and it is reachable again. Detached HEAD is only dangerous if you never learn <code>reflog</code>.",
        });
        return frames;
    },
};

/* ---- 6. The four diffs ---- */

VIZ["four-diffs"] = {
    title: "Which diff command spans which gap",
    legend: [["lg-act", "compared"], ["lg-done", "just changed"], ["lg-idle", "not involved"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 170;
        const lx = { w: 30, i: 250, h: 470 };

        /* v: the value of port in each tree; pair: the two trees a command compares;
           changed: the tree the last action wrote to; lines: the terminal below. */
        const draw = (v, pair, changed, cmd, lines, marks, note) => {
            const st = (k) => (pair && pair.includes(k) ? "n-act" : k === changed ? "n-done" : "n-idle");
            let s = "";
            const val = (k) => `<text x="${lx[k] + 75}" y="137" class="n-label">port = ${v[k]}</text>`;
            s += boxHTML(lx.w, 74, 150, 46, "Working tree", st("w")) + val("w");
            s += boxHTML(lx.i, 74, 150, 46, "Index", st("i")) + val("i");
            s += boxHTML(lx.h, 74, 150, 46, "HEAD", st("h")) + val("h");
            if (pair) {
                const [a, b] = pair;
                s += pathHTML(`M${lx[a] + 75} 70 C ${lx[a] + 75} 26, ${lx[b] + 75} 26, ${lx[b] + 75} 70`, "e-act");
                s += capHTML((lx[a] + lx[b]) / 2 + 75, 20, cmd);
            }
            s += capHTML(lx.w + 75, 160, "files on disk") + capHTML(lx.i + 75, 160, "next commit") + capHTML(lx.h + 75, 160, "last commit");
            frames.push({ stage: svgHTML(W, H, s) + codeHTML(lines, marks), note });
        };
        const minusPlus = { 1: "is-out", 2: "is-cmp" };

        draw(
            { w: 8080, i: 8080, h: 8080 }, null, "", "",
            ["$ git status -s", "# no output: the three trees are equal"], {},
            "Three trees, three gaps. <code>config.txt</code> holds <code>port = 8080</code> in all of them, so every diff command prints nothing. Each diff you know is a choice of two of these boxes."
        );
        draw(
            { w: 9090, i: 8080, h: 8080 }, null, "w", "",
            ["$ git status -s", " M config.txt", "# right letter M: changed on disk, not staged"], { 1: "is-act" },
            "You edit the file: <code>port = 9090</code> on disk. Only the working tree moved; the index and HEAD still say <code>8080</code>."
        );
        draw(
            { w: 9090, i: 8080, h: 8080 }, ["w", "i"], "", "git diff",
            ["$ git diff", "- port = 8080", "+ port = 9090"], minusPlus,
            "<code>git diff</code> with no arguments compares the <b>index with the working tree</b>: what you changed but have not staged. The <code>-</code> line is the index, the <code>+</code> line is your file."
        );
        draw(
            { w: 9090, i: 9090, h: 8080 }, null, "i", "",
            ["$ git add config.txt", "$ git status -s", "M  config.txt"], { 2: "is-act" },
            "<code>git add config.txt</code> copies the file into the index. The <code>M</code> moves to the left column: staged."
        );
        draw(
            { w: 9090, i: 9090, h: 8080 }, ["w", "i"], "", "git diff",
            ["$ git diff", "# no output"], {},
            "Run <code>git diff</code> again and it prints <b>nothing</b>. Nothing is lost: the working tree and the index are now equal (<code>9090</code> = <code>9090</code>), so this gap is empty. The change sits in the next gap."
        );
        draw(
            { w: 9090, i: 9090, h: 8080 }, ["i", "h"], "", "git diff --staged",
            ["$ git diff --staged", "- port = 8080", "+ port = 9090"], minusPlus,
            "<code>git diff --staged</code> (or <code>--cached</code>) compares <b>HEAD with the index</b>: exactly what your next commit will contain. Read it before every commit."
        );
        draw(
            { w: 7070, i: 9090, h: 8080 }, null, "w", "",
            ["$ git status -s", "MM config.txt", "# staged, then edited again"], { 1: "is-act" },
            "You edit once more: <code>port = 7070</code> on disk. Now all three trees differ, and <code>git status -s</code> shows <code>MM</code>: one letter for each gap."
        );
        draw(
            { w: 7070, i: 9090, h: 8080 }, ["w", "i"], "", "git diff",
            ["$ git diff", "- port = 9090", "+ port = 7070"], minusPlus,
            "<code>git diff</code> shows only the second edit, <code>9090</code> to <code>7070</code>. It starts from the index, so it never mentions <code>8080</code>."
        );
        draw(
            { w: 7070, i: 9090, h: 8080 }, ["w", "h"], "", "git diff HEAD",
            ["$ git diff HEAD", "- port = 8080", "+ port = 7070"], minusPlus,
            "<code>git diff HEAD</code> jumps over the index and compares <b>HEAD with the working tree</b>: everything that is not committed, staged or not."
        );
        draw(
            { w: 7070, i: 9090, h: 8080 }, null, "", "",
            ["$ git diff main..HEAD        # two commits, no working tree", "$ git diff main...feature    # feature against the merge base"], {},
            "<b>Conclusion.</b> Name the two trees and you know the command. A fourth form takes no working tree at all: <code>git diff A..B</code> compares two commits, and <code>A...B</code> compares B against the merge base &mdash; which is what a pull request shows you."
        );
        return frames;
    },
};
/* ---- 7. reset --soft / --mixed / --hard ---- */

VIZ["reset-modes"] = {
    title: "reset: one command, three stopping points",
    legend: [["lg-act", "moved"], ["lg-out", "lost / no branch"], ["lg-done", "kept"], ["lg-cmp", "looked at"], ["lg-idle", "unchanged"]],
    options: [
        { value: "soft", label: "--soft" },
        { value: "mixed", label: "--mixed (default)" },
        { value: "hard", label: "--hard" },
    ],
    build(option) {
        const mode = option || "soft";
        const frames = [];
        const W = 620;
        const H = 220;

        const trunk = [
            { id: "a1", x: 90, y: 150 },
            { id: "b2", x: 250, y: 150 },
            { id: "c3", x: 410, y: 150 },
        ];
        const edges = [["b2", "a1"], ["c3", "b2"]];
        /* The commit you make after a soft or mixed reset sits above the old line. */
        const s4 = { id: "s4", x: 250, y: 62 };

        const trees = (w, i, h) =>
            panesHTML([
                { title: "Working tree", items: w.map(([text, cls]) => ({ text, cls })) },
                { title: "Index", items: i.map(([text, cls]) => ({ text, cls })) },
                { title: "HEAD", items: h.map(([text, cls]) => ({ text, cls })) },
            ]);

        /* states: { commitId: class }; refs: dagHTML refs; extraCommit: add s4 */
        const push = (states, refs, w, i, h, note, withS4 = false) =>
            frames.push({
                stage:
                    dagHTML(
                        W,
                        H,
                        [...trunk, ...(withS4 ? [s4] : [])].map((c) => ({ ...c, state: states[c.id] || "n-idle" })),
                        withS4 ? [...edges, ["s4", "a1", states.s4 === "n-done" ? "e-done" : "e-idle"]] : edges,
                        refs
                    ) + trees(w, i, h),
                note,
            });

        const mainAt = (id, state = "n-act") => ({ at: id, label: "main", state, dy: -58 });
        const gone = { a1: "n-act", b2: "n-out", c3: "n-out" };

        push({}, [mainAt("c3")], [["app.py v3"]], [["app.py v3"]], [["app.py v3"]],
            "Three commits and a clean tree. Each commit changed <code>app.py</code>: <code>a1</code> holds version 1, <code>b2</code> version 2, <code>c3</code> version 3. All three trees hold <code>v3</code>.");
        push({ b2: "n-cmp", c3: "n-cmp" }, [mainAt("c3")], [["app.py v3"]], [["app.py v3"]], [["app.py v3"]],
            "You decide that <code>b2</code> and <code>c3</code> should not stay as they are. Nothing is pushed yet, so you may move the branch back to <code>a1</code>.");
        push({ a1: "n-act" }, [mainAt("c3", "n-idle"), { at: "a1", label: "target", state: "n-act", dy: 40 }], [["app.py v3"]], [["app.py v3"]], [["app.py v3"]],
            `You run <code>git reset --${mode} a1</code>. A reset has up to three steps: move the branch, reset the index, overwrite the working tree. The mode only decides after which step it stops.`);
        push(gone, [mainAt("a1")], [["app.py v3"]], [["app.py v3"]], [["app.py v1", "is-act"]],
            "Step 1, the same in every mode: the branch that HEAD names now points at <code>a1</code>, so HEAD's content is <code>v1</code>. <code>b2</code> and <code>c3</code> still exist &mdash; no branch names them any more.");

        if (mode === "soft") {
            push(gone, [mainAt("a1")], [["app.py v3", "is-done"]], [["app.py v3", "is-done"]], [["app.py v1"]],
                "<code>--soft</code> stops there. The index and the working tree were not touched and keep <code>v3</code>.");
            push(gone, [mainAt("a1")], [["app.py v3"]], [["app.py v3", "is-cmp"]], [["app.py v1", "is-cmp"]],
                "Look at the gap between HEAD (<code>v1</code>) and the index (<code>v3</code>): it is the work of both undone commits, already <b>staged</b>. <code>git status</code> shows <code>M&nbsp; app.py</code>.");
            push({ a1: "n-idle", b2: "n-out", c3: "n-out", s4: "n-done" }, [{ at: "s4", label: "main", state: "n-done", dy: -58 }], [["app.py v3"]], [["app.py v3"]], [["app.py v3", "is-done"]],
                "<code>git commit</code> turns the staged <code>v3</code> into one new commit <code>s4</code>. That is the squash trick: <code>git reset --soft HEAD~2 &amp;&amp; git commit</code> makes one commit out of two and loses nothing.", true);
            push({ b2: "n-out", c3: "n-out" }, [{ at: "s4", label: "main", state: "n-idle", dy: -58 }, { at: "c3", label: "in reflog", state: "n-cmp", dy: 40 }], [["app.py v3"]], [["app.py v3"]], [["app.py v3"]],
                "<b>Conclusion.</b> <code>--soft</code> moves only the branch, so your work stays staged. The old commits also survive: <code>git reflog</code> still lists <code>c3</code>, and <code>git reset --hard c3</code> undoes the undo.", true);
        } else if (mode === "mixed") {
            push(gone, [mainAt("a1")], [["app.py v3"]], [["app.py v1", "is-act"]], [["app.py v1"]],
                "Step 2: <code>--mixed</code> also copies HEAD into the index. The index now holds <code>v1</code>, so nothing is staged any more.");
            push(gone, [mainAt("a1")], [["app.py v3", "is-done"]], [["app.py v1"]], [["app.py v1"]],
                "<code>--mixed</code> stops there. The working tree keeps <code>v3</code>: every line you typed is still on disk, only <b>unstaged</b>. <code>git status</code> shows <code>&nbsp;M app.py</code>. This is the default, and the safe one.");
            push(gone, [mainAt("a1")], [["app.py v3"]], [["app.py v2", "is-act"]], [["app.py v1"]],
                "Now you can build better commits. <code>git add -p app.py</code> stages only the lines of the first change: the index holds <code>v2</code>, the rest waits on disk.");
            push({ a1: "n-idle", b2: "n-out", c3: "n-out", s4: "n-done" }, [{ at: "s4", label: "main", state: "n-done", dy: -58 }], [["app.py v3", "is-done"]], [["app.py v2"]], [["app.py v2", "is-done"]],
                "<code>git commit</code> records <code>v2</code> as the new commit <code>s4</code>. The remaining lines of <code>v3</code> are still in the working tree, ready for the next commit.", true);
            push({ b2: "n-out", c3: "n-out" }, [{ at: "s4", label: "main", state: "n-idle", dy: -58 }, { at: "c3", label: "in reflog", state: "n-cmp", dy: 40 }], [["app.py v3"]], [["app.py v2"]], [["app.py v2"]],
                "<b>Conclusion.</b> <code>--mixed</code> moves the branch and empties the staging area, but never touches your files. The old commits survive too: <code>git reflog</code> still lists <code>c3</code>.", true);
        } else {
            push(gone, [mainAt("a1")], [["app.py v3"]], [["app.py v1", "is-act"]], [["app.py v1"]],
                "Step 2: like <code>--mixed</code>, <code>--hard</code> copies HEAD into the index. The index now holds <code>v1</code>.");
            push(gone, [mainAt("a1")], [["app.py v1", "is-out"]], [["app.py v1"]], [["app.py v1"]],
                "Step 3, only in <code>--hard</code>: the index is copied over your <b>working tree</b>. <code>v3</code> is gone from disk. Here that is harmless, because <code>v3</code> was committed in <code>c3</code>.");
            push(gone, [mainAt("a1")], [["app.py v1"], ["unsaved edits: gone", "is-out"]], [["app.py v1"]], [["app.py v1"]],
                "The danger: edits that were <b>never committed</b> are overwritten in the same step, and no reflog brings them back. So commit or <code>git stash</code> first, or use <code>git reset --keep</code>, which stops when it would overwrite local edits.");
            push({ a1: "n-act", b2: "n-out", c3: "n-out" }, [mainAt("a1", "n-idle"), { at: "c3", label: "in reflog", state: "n-cmp", dy: 40 }], [["app.py v1"]], [["app.py v1"]], [["app.py v1"]],
                "<b>Conclusion.</b> <code>--hard</code> makes all three trees equal to the target. Committed work survives it: <code>git reflog</code> still lists <code>c3</code>, and <code>git reset --hard c3</code> undoes the undo. Uncommitted work does not.");
        }
        return frames;
    },
};

/* ---- 8. revert ---- */

VIZ["revert-flow"] = {
    title: "revert: undo by adding, not by deleting",
    legend: [["lg-out", "bad or thrown away"], ["lg-done", "the undo commit"], ["lg-act", "just moved"], ["lg-idle", "history"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 230;
        const base = [
            { id: "a1", x: 90, y: 120 },
            { id: "b2", x: 220, y: 120 },
            { id: "c3", x: 350, y: 120 },
            { id: "d4", x: 480, y: 120 },
        ];
        const e5 = { id: "e5", x: 590, y: 120 };
        const edges = [["b2", "a1"], ["c3", "b2"], ["d4", "c3"]];
        const bad = (list) => list.map((c) => ({ ...c, state: c.state || (c.id === "c3" ? "n-out" : "n-idle") }));
        const local = (at, state = "n-idle") => ({ at, label: "main", state, dy: -58 });
        const remote = (at, state = "n-idle") => ({ at, label: "origin/main", state, dy: 40 });

        const push = (commits, ed, refs, extra, note) =>
            frames.push({ stage: dagHTML(W, H, commits, ed, refs) + (extra || ""), note });

        push(bad(base), edges, [local("d4"), remote("d4")], "",
            "Four commits. <code>c3</code> shipped a bug, and <code>d4</code> is good work built on top of it. Both are pushed: <code>origin/main</code> shows that your teammates already have them.");
        push(
            base.map((c) => ({ ...c, state: ["c3", "d4"].includes(c.id) ? "n-out" : "n-idle" })),
            edges,
            [local("b2", "n-act"), remote("d4")],
            "",
            "The tempting way, <code>git reset --hard b2</code>, would throw away <code>d4</code> too and leave your <code>main</code> behind the server. A plain push is rejected, and a forced one breaks everyone who pulled. Do not do this on a shared branch."
        );
        push(
            bad(base),
            edges,
            [local("d4"), remote("d4")],
            codeHTML(["$ git show c3", "-  timeout = 30", "+  timeout = 0"], { 1: "is-out", 2: "is-cmp" }),
            "Instead, leave the branch where it is and look at what <code>c3</code> changed: it replaced <code>timeout = 30</code> with <code>timeout = 0</code>. You want the opposite of this one patch, on top of <code>d4</code>."
        );
        push(
            bad(base),
            edges,
            [local("d4"), remote("d4")],
            codeHTML(["$ git revert c3", "-  timeout = 0", "+  timeout = 30"], { 0: "is-act", 1: "is-out", 2: "is-cmp" }),
            "<code>git revert c3</code> turns the patch around: every <code>-</code> becomes a <code>+</code>. Git applies this inverse patch to your working tree and index. The work of <code>d4</code> is not touched."
        );
        push(
            bad([...base, { ...e5, state: "n-done" }]),
            [...edges, ["e5", "d4", "e-done"]],
            [local("e5", "n-act"), remote("d4")],
            "",
            "Git commits the result as a <b>new</b> commit <code>e5</code>, and <code>main</code> moves forward by one. <code>c3</code> and <code>d4</code> keep their ids; nothing was rewritten."
        );
        push(
            bad([...base, { ...e5, state: "n-done" }]),
            [...edges, ["e5", "d4"]],
            [local("e5"), remote("e5", "n-act")],
            "",
            "A plain <code>git push</code> works: the server only has to add <code>e5</code> after <code>d4</code>. No force is needed, and a teammate's next <code>git pull</code> is a simple fast-forward."
        );
        push(
            bad([...base, e5]),
            [...edges, ["e5", "d4"]],
            [local("e5"), remote("e5")],
            codeHTML(["$ git log --oneline -n 3", "e5 Revert \"set timeout to 0\"", "d4 add retry button", "c3 set timeout to 0"], { 1: "is-cmp", 3: "is-out" }),
            "The history now tells the whole story: the mistake <code>c3</code> and its undo <code>e5</code> are both visible. Like an accountant, you added a correcting entry and erased nothing."
        );
        push(
            bad([...base, e5]),
            [...edges, ["e5", "d4"]],
            [local("e5"), remote("e5")],
            "",
            "<b>Conclusion.</b> Use <b>revert</b> for anything other people already have, and <b>reset</b> only for commits that never left your machine. One special case: reverting a <em>merge</em> commit needs <code>-m 1</code> to say which parent is the mainline."
        );
        return frames;
    },
};

/* ---- 9. Merge shapes ---- */

VIZ["merge-types"] = {
    title: "Three things git merge can do",
    legend: [["lg-act", "HEAD"], ["lg-done", "result"], ["lg-cmp", "merge base / compared"], ["lg-out", "in the way / undone"], ["lg-idle", "existing"]],
    options: [
        { value: "ff", label: "Fast-forward" },
        { value: "three", label: "Three-way merge" },
        { value: "noff", label: "--no-ff" },
    ],
    build(option) {
        const mode = option || "ff";
        const frames = [];
        const W = 660;
        const H = 250;
        const st = (list, states) => list.map((c) => ({ ...c, state: states[c.id] || "n-idle" }));
        /* after: HTML placed under the graph; inSvg: extra SVG drawn inside it */
        const push = (commits, ed, refs, note, after = "", inSvg = "") => frames.push({ stage: dagHTML(W, H, commits, ed, refs, inSvg) + after, note });

        if (mode === "ff") {
            const a1 = { id: "a1", x: 100, y: 150 };
            const b2 = { id: "b2", x: 240, y: 150 };
            const c3 = { id: "c3", x: 380, y: 150 };
            const d4 = { id: "d4", x: 520, y: 150 };
            const cs = [a1, b2, c3, d4];
            const ed = [["b2", "a1"], ["c3", "b2"], ["d4", "c3"]];

            push([a1, b2], [["b2", "a1"]], [{ at: "b2", label: "main", state: "n-act", dy: -58 }],
                "<code>main</code> has two commits and HEAD is on it. You are about to start a small feature.");
            push(st(cs, { c3: "n-done", d4: "n-done" }), [["b2", "a1"], ["c3", "b2", "e-done"], ["d4", "c3", "e-done"]], [
                { at: "b2", label: "main", dy: -58 },
                { at: "d4", label: "feature", state: "n-act", dy: 40 },
            ], "<code>git switch -c feature</code>, then two commits: <code>c3</code> and <code>d4</code>. Only <code>feature</code> advanced. Nobody committed to <code>main</code> in the meantime.");
            push(cs, ed, [
                { at: "b2", label: "main", state: "n-act", dy: -58 },
                { at: "d4", label: "feature", dy: 40 },
            ], "<code>git switch main</code> puts HEAD back on <code>main</code>, which still points at <code>b2</code>. Now you run <code>git merge feature</code>.");
            push(st(cs, { b2: "n-cmp" }), ed, [
                { at: "b2", label: "main", state: "n-act", dy: -58 },
                { at: "d4", label: "feature", dy: 40 },
                { at: "b2", label: "merge base", state: "n-cmp", dy: 40 },
            ], "Git first finds the <b>merge base</b>: the newest commit that both tips can reach. Here it is <code>b2</code> &mdash; the very commit <code>main</code> points at.");
            push(st(cs, { b2: "n-cmp" }), [["b2", "a1"], ["c3", "b2", "e-act"], ["d4", "c3", "e-act"]], [
                { at: "b2", label: "main", state: "n-act", dy: -58 },
                { at: "d4", label: "feature", dy: 40 },
            ], "Merge base = tip of <code>main</code> means that <code>main</code> has nothing of its own to bring in. <code>d4</code> already contains all of <code>main</code>, so there is nothing to reconcile and a merge commit would add nothing.");
            push(st(cs, { d4: "n-done" }), ed, [
                { at: "d4", label: "main", state: "n-act", dy: -58 },
                { at: "d4", label: "feature", dy: 40 },
            ], "Git just writes the id of <code>d4</code> into <code>main</code> and prints <code>Fast-forward</code>. No new commit, no new object: the pointer slid forward along the arrows.");
            push(cs, ed, [{ at: "d4", label: "main", state: "n-act", dy: -58 }],
                "<code>git branch -d feature</code> removes the second name. It is safe: <code>-d</code> only deletes a branch whose commits are already merged.");
            push(
                st([a1, b2, { ...c3, y: 66 }, { ...d4, y: 66 }, { id: "e5", x: 380, y: 150 }], { e5: "n-out" }),
                [["b2", "a1"], ["c3", "b2"], ["d4", "c3"], ["e5", "b2", "e-act"]],
                [
                    { at: "e5", label: "main", state: "n-act", dy: 40 },
                    { at: "d4", label: "feature", dy: -48 },
                ],
                "What if a teammate had pushed <code>e5</code> to <code>main</code> first? Then <code>main</code> has moved, sliding is impossible, and <code>git merge --ff-only feature</code> stops with <code>fatal: Not possible to fast-forward</code>. A plain <code>git merge</code> makes a three-way merge instead."
            );
            push(cs, ed, [{ at: "d4", label: "main", dy: -58 }],
                "<b>Conclusion.</b> A fast-forward only moves a pointer, so the history stays one straight line and nothing records that a branch ever existed. Use <code>--no-ff</code> when that record matters.");
            return frames;
        }

        const cs = [
            { id: "a1", x: 100, y: 150 },
            { id: "b2", x: 230, y: 150 },
            { id: "c3", x: 360, y: 150 },
            { id: "x4", x: 230, y: 60 },
            { id: "y5", x: 360, y: 60 },
        ];
        const ed = [["b2", "a1"], ["c3", "b2"], ["x4", "a1"], ["y5", "x4"]];

        if (mode === "three") {
            const m6 = { id: "m6", x: 500, y: 105 };
            push(cs, ed, [
                { at: "c3", label: "main", state: "n-act", dy: 40 },
                { at: "y5", label: "feature", dy: -48 },
            ], "Both branches moved since they split: <code>main</code> gained <code>b2</code> and <code>c3</code>, <code>feature</code> gained <code>x4</code> and <code>y5</code>. HEAD is on <code>main</code> and you run <code>git merge feature</code>.");
            push(st(cs, { c3: "n-out" }), [["b2", "a1"], ["c3", "b2"], ["x4", "a1", "e-act"], ["y5", "x4", "e-act"]], [
                { at: "c3", label: "main", state: "n-act", dy: 40 },
                { at: "y5", label: "feature", dy: -48 },
            ], "Can <code>main</code> simply slide forward? Walk back from <code>y5</code>: <code>x4</code>, then <code>a1</code>. The walk never meets <code>c3</code>, so <code>y5</code> does not contain <code>main</code>'s work. A fast-forward is impossible.");
            push(st(cs, { a1: "n-cmp" }), ed, [
                { at: "c3", label: "main", state: "n-act", dy: 40 },
                { at: "y5", label: "feature", dy: -48 },
                { at: "a1", label: "merge base", state: "n-cmp", dy: 40 },
            ], "Git finds the <b>merge base</b> <code>a1</code> &mdash; the newest commit reachable from both tips. It is the last state both sides agreed on.");
            push(st(cs, { a1: "n-cmp", c3: "n-cmp", y5: "n-cmp" }), ed, [
                { at: "c3", label: "main", state: "n-act", dy: 40 },
                { at: "y5", label: "feature", dy: -48 },
            ], "Three-way merge compares <em>base with ours</em> and <em>base with theirs</em>, file by file. <code>main</code> changed only <code>config.yml</code>; <code>feature</code> changed only <code>app.py</code>.",
                panesHTML([
                    { title: "base a1", items: ["config.yml v1", "app.py v1"] },
                    { title: "ours c3", items: [{ text: "config.yml v2", cls: "is-act" }, "app.py v1"] },
                    { title: "theirs y5", items: ["config.yml v1", { text: "app.py v2", cls: "is-act" }] },
                ]));
            push(st(cs, { a1: "n-cmp", c3: "n-cmp", y5: "n-cmp" }), ed, [
                { at: "c3", label: "main", state: "n-act", dy: 40 },
                { at: "y5", label: "feature", dy: -48 },
            ], "For each file the side that changed it wins, because the other side still equals the base. The merged snapshot takes <code>config.yml v2</code> from ours and <code>app.py v2</code> from theirs. Had both changed the same lines, Git would stop with a conflict (§9).",
                panesHTML([
                    { title: "ours c3", items: [{ text: "config.yml v2", cls: "is-act" }, "app.py v1"] },
                    { title: "theirs y5", items: ["config.yml v1", { text: "app.py v2", cls: "is-act" }] },
                    { title: "merged result", items: [{ text: "config.yml v2", cls: "is-done" }, { text: "app.py v2", cls: "is-done" }] },
                ]));
            push(st([...cs, m6], { m6: "n-done" }), [...ed, ["m6", "c3", "e-done"], ["m6", "y5", "e-done"]], [
                { at: "m6", label: "main", state: "n-act", dy: 48 },
                { at: "y5", label: "feature", dy: -48 },
            ], "Git stores that snapshot as a <b>merge commit</b> <code>m6</code> with two parents, and <code>main</code> moves onto it. <code>feature</code> does not move.");
            push(st([...cs, m6], {}), [...ed, ["m6", "c3", "e-act"], ["m6", "y5"]], [
                { at: "m6", label: "main", state: "n-act", dy: 48 },
                { at: "y5", label: "feature", dy: -48 },
            ], "The order of the parents matters. The <b>first parent</b> <code>c3</code> is where you were; the second, <code>y5</code>, is what you merged in. <code>git log --first-parent</code> follows only the first and shows one line per merged branch.",
                "", capHTML(428, 157, "parent 1") + capHTML(440, 66, "parent 2"));
            push([...cs, m6], [...ed, ["m6", "c3"], ["m6", "y5"]], [{ at: "m6", label: "main", dy: 48 }],
                "<b>Conclusion.</b> After <code>git branch -d feature</code> the commits <code>x4</code> and <code>y5</code> are still reachable through <code>m6</code>. Nothing was rewritten: every original commit keeps its id. That is why merging is always safe on shared branches.");
            return frames;
        }

        /* --no-ff */
        const ff = [
            { id: "a1", x: 110, y: 150 },
            { id: "b2", x: 250, y: 150 },
            { id: "x4", x: 250, y: 60 },
            { id: "y5", x: 390, y: 60 },
        ];
        const ffEd = [["b2", "a1"], ["x4", "b2"], ["y5", "x4"]];
        const m6 = { id: "m6", x: 510, y: 105 };
        const merged = [...ffEd, ["m6", "b2"], ["m6", "y5"]];

        push(ff, ffEd, [
            { at: "b2", label: "main", state: "n-act", dy: 40 },
            { at: "y5", label: "feature", dy: -48 },
        ], "A situation that could fast-forward: <code>feature</code> added <code>x4</code> and <code>y5</code>, and <code>main</code> has not moved from <code>b2</code>. HEAD is on <code>main</code>.");
        push(st(ff, { y5: "n-cmp" }), [["b2", "a1"], ["x4", "b2", "e-act"], ["y5", "x4", "e-act"]], [
            { at: "y5", label: "main", state: "n-cmp", dy: 40 },
            { at: "y5", label: "feature", dy: -48 },
        ], "A plain <code>git merge feature</code> would slide <code>main</code> up to <code>y5</code>. Afterwards the history is one line <code>a1, b2, x4, y5</code>, and nobody can see which commits formed the feature.");
        push(st(ff, { b2: "n-cmp" }), ffEd, [
            { at: "b2", label: "main", state: "n-act", dy: 40 },
            { at: "y5", label: "feature", dy: -48 },
        ], "So you run <code>git merge --no-ff feature</code>. The merge base is still <code>b2</code>, the tip of <code>main</code>, so there is nothing to reconcile &mdash; but Git is told to create a commit anyway.");
        push(st([...ff, m6], { m6: "n-done" }), [...ffEd, ["m6", "b2", "e-done"], ["m6", "y5", "e-done"]], [
            { at: "m6", label: "main", state: "n-act", dy: 48 },
            { at: "y5", label: "feature", dy: -48 },
        ], "Git writes the merge commit <code>m6</code> with two parents: <code>b2</code> first, <code>y5</code> second. Its files are identical to <code>y5</code>; what it adds is the <em>shape</em>.");
        push([...ff, m6], merged, [{ at: "m6", label: "main", state: "n-act", dy: 48 }],
            "<code>git branch -d feature</code> removes the name, but the bubble stays: the two parents of <code>m6</code> record forever where the feature started and ended.");
        push(st([...ff, m6], { a1: "n-cmp", b2: "n-cmp", m6: "n-cmp" }), [["b2", "a1", "e-act"], ["x4", "b2"], ["y5", "x4"], ["m6", "b2", "e-act"], ["m6", "y5"]], [{ at: "m6", label: "main", state: "n-act", dy: 48 }],
            "<code>git log --first-parent main</code> follows only the first parents: <code>m6, b2, a1</code>. The log reads as one line per feature, and <code>x4</code>, <code>y5</code> are the details inside.");
        push(
            st([...ff, m6, { id: "r7", x: 610, y: 105 }], { x4: "n-out", y5: "n-out", r7: "n-done" }),
            [...merged, ["r7", "m6", "e-done"]],
            [{ at: "r7", label: "main", state: "n-act", dy: 48 }],
            "And if the feature turns out to be bad? <code>git revert -m 1 m6</code> adds one commit <code>r7</code> that undoes <code>x4</code> and <code>y5</code> together. <code>-m 1</code> says: keep the first-parent side."
        );
        push([...ff, m6], merged, [{ at: "m6", label: "main", dy: 48 }],
            "<b>Conclusion.</b> <code>--no-ff</code> buys a visible, revertable unit per feature; the cost is one extra commit per merge and a busier graph. Teams usually choose one policy for the whole repo with <code>merge.ff</code> rather than deciding per merge.");
        return frames;
    },
};

/* ---- 10. Merge conflicts ---- */

VIZ["merge-conflict"] = {
    title: "What a conflict actually is, and how to end it",
    legend: [["lg-act", "ours"], ["lg-cmp", "theirs"], ["lg-out", "conflicted"], ["lg-done", "resolved"]],
    build() {
        const frames = [];
        const push = (stage, note) => frames.push({ stage, note });

        push(
            panesHTML([
                { title: "base", items: ["timeout: 30"] },
                { title: "ours (main)", items: [{ text: "timeout: 60", cls: "is-act" }] },
                { title: "theirs (feature)", items: [{ text: "timeout: 10", cls: "is-cmp" }] },
            ]),
            "Both branches edited the <em>same line</em> of the same file, and they disagree. Git has no rule for choosing, so it refuses to guess."
        );
        push(
            codeHTML(
                [
                    "server:",
                    "<<<<<<< HEAD",
                    "  timeout: 60",
                    "=======",
                    "  timeout: 10",
                    ">>>>>>> feature",
                    "  retries: 3",
                ],
                { 1: "is-out", 3: "is-out", 5: "is-out", 2: "is-act", 4: "is-cmp" }
            ),
            "Git writes both versions into the file with markers. Between <code>&lt;&lt;&lt;</code> and <code>===</code> is <b>yours</b>; between <code>===</code> and <code>&gt;&gt;&gt;</code> is <b>theirs</b>."
        );
        push(
            panesHTML([
                { title: "Working tree", items: [{ text: "config.yml (markers)", cls: "is-out" }] },
                { title: "Index", items: [{ text: "stage 1 base", cls: "is-cmp" }, { text: "stage 2 ours", cls: "is-act" }, { text: "stage 3 theirs", cls: "is-cmp" }] },
                { title: "HEAD", items: ["config.yml"] },
            ]),
            "Meanwhile the index holds <b>three</b> entries for that path instead of one. That is literally what &lsquo;unmerged&rsquo; means &mdash; see it with <code>git ls-files -u</code>."
        );
        push(
            codeHTML(["server:", "  timeout: 45", "  retries: 3"], { 1: "is-act" }),
            "You edit the file into the answer you actually want. Resolution is a human decision, not a command &mdash; often neither side verbatim."
        );
        push(
            panesHTML([
                { title: "Working tree", items: [{ text: "config.yml", cls: "is-done" }] },
                { title: "Index", items: [{ text: "config.yml", cls: "is-done" }] },
                { title: "HEAD", items: ["config.yml"] },
            ]),
            "<code>git add config.yml</code> collapses the three stages to one. <code>git add</code> during a merge means &lsquo;I have resolved this&rsquo; &mdash; nothing else."
        );
        push(
            panesHTML([
                { title: "Working tree", items: [{ text: "config.yml", cls: "is-done" }] },
                { title: "Index", items: [{ text: "config.yml", cls: "is-done" }] },
                { title: "HEAD", items: [{ text: "merge commit", cls: "is-done" }] },
            ]),
            "<code>git commit</code> finishes the merge. If you would rather walk away, <code>git merge --abort</code> takes you back to the state before the merge."
        );
        push(
            codeHTML(
                [
                    "$ git checkout --ours   config.yml   # keep my whole file",
                    "$ git checkout --theirs config.yml   # keep their whole file",
                    "$ git checkout --merge  config.yml   # put the markers back",
                    "$ git config rerere.enabled true      # remember resolutions from now on",
                ],
                { 3: "is-done" }
            ),
            "<b>Conclusion.</b> A conflict is a question, and your edited file plus <code>git add</code> is the answer. Of the commands above, <code>rerere</code> is the one people miss: enable it once and Git replays your resolution every time the same conflict reappears."
        );
        return frames;
    },
};
/* ---- 11. Rebase versus merge ---- */

VIZ["rebase-vs-merge"] = {
    title: "Merge keeps the shape; rebase rewrites it",
    legend: [["lg-act", "HEAD / yours"], ["lg-done", "new commit"], ["lg-out", "abandoned original"], ["lg-cmp", "merge base / compared"], ["lg-idle", "existing"]],
    options: [
        { value: "merge", label: "git merge main" },
        { value: "rebase", label: "git rebase main" },
    ],
    build(option) {
        const mode = option || "merge";
        const frames = [];
        const W = 680;
        const H = 250;

        const trunk = [
            { id: "a1", x: 100, y: 160 },
            { id: "b2", x: 230, y: 160 },
            { id: "c3", x: 360, y: 160 },
        ];
        const topo = [["b2", "a1"], ["c3", "b2"]];
        const feat = [
            { id: "x4", x: 230, y: 66 },
            { id: "y5", x: 360, y: 66 },
        ];
        const featEd = [["x4", "a1"], ["y5", "x4"]];
        const st = (list, states) => list.map((c) => ({ ...c, state: states[c.id] || "n-idle" }));
        const push = (commits, ed, refs, note, after = "") => frames.push({ stage: dagHTML(W, H, commits, ed, refs) + after, note });
        const mainRef = (at = "c3", state = "n-idle") => ({ at, label: "main", state, dy: 46 });

        push([...trunk, ...feat], [...topo, ...featEd], [mainRef(), { at: "y5", label: "feature", state: "n-act", dy: -50 }],
            "You branched at <code>a1</code> and wrote <code>x4</code>, <code>y5</code>. Meanwhile <code>main</code> gained <code>b2</code> and <code>c3</code>. HEAD is on <code>feature</code>, and your work no longer sits on top of the trunk.");

        if (mode === "merge") {
            const m6 = { id: "m6", x: 490, y: 66 };
            const d7 = { id: "d7", x: 490, y: 160 };
            const m8 = { id: "m8", x: 610, y: 66 };
            const once = [...topo, ...featEd, ["m6", "y5"], ["m6", "c3"]];
            const twice = [...once, ["d7", "c3"], ["m8", "m6"], ["m8", "d7"]];

            push(st([...trunk, ...feat], { b2: "n-cmp", c3: "n-cmp" }), [...topo, ...featEd], [mainRef(), { at: "y5", label: "feature", state: "n-act", dy: -50 }],
                "The problem: <code>b2</code> and <code>c3</code> are missing from your branch. You test your feature against an old <code>main</code>, and the difference grows with every day.");
            push(st([...trunk, ...feat], { a1: "n-cmp" }), [...topo, ...featEd], [
                mainRef(),
                { at: "y5", label: "feature", state: "n-act", dy: -50 },
                { at: "a1", label: "base", state: "n-cmp", dy: 46 },
            ], "<code>git merge main</code> (while on <code>feature</code>) first finds the merge base <code>a1</code>, the last commit both sides share.");
            push(st([...trunk, ...feat], { a1: "n-cmp", c3: "n-cmp", y5: "n-cmp" }), [...topo, ...featEd], [mainRef(), { at: "y5", label: "feature", state: "n-act", dy: -50 }],
                "It compares the base with each tip, <b>once</b> for the whole branch: <em>ours</em> is your side (<code>a1</code> to <code>y5</code>), <em>theirs</em> is the branch you merge in (<code>a1</code> to <code>c3</code>). A conflict, if there is one, is solved here in one round.");
            push(st([...trunk, ...feat, m6], { m6: "n-done" }), [...topo, ...featEd, ["m6", "y5", "e-done"], ["m6", "c3", "e-done"]], [mainRef(), { at: "m6", label: "feature", state: "n-act", dy: -50 }],
                "One new commit <code>m6</code> with two parents, and <code>feature</code> moves onto it. <code>x4</code> and <code>y5</code> keep their ids, so anyone who already pulled <code>feature</code> is unaffected and a plain <code>git push</code> works.");
            push(st([...trunk, ...feat, m6, d7, m8], { d7: "n-cmp", m8: "n-done" }), [...once, ["d7", "c3"], ["m8", "m6", "e-done"], ["m8", "d7", "e-done"]], [mainRef("d7"), { at: "m8", label: "feature", state: "n-act", dy: -50 }],
                "Next week <code>main</code> gains <code>d7</code>, and you merge again: another merge commit <code>m8</code>. Each catch-up adds one, so a long-lived branch collects &ldquo;railroad tracks&rdquo; in <code>git log --graph</code>.");
            push(st([...trunk, ...feat, m6, d7, m8], {}), twice, [
                { at: "m8", label: "main", state: "n-done", dy: 46 },
                { at: "m8", label: "feature", state: "n-idle", dy: -50 },
            ], "The feature is done: <code>git switch main</code>, <code>git merge feature</code>. <code>main</code> at <code>d7</code> is an ancestor of <code>m8</code>, so it fast-forwards. Both merge commits become part of <code>main</code>'s history for good.");
            push([...trunk, ...feat, m6, d7, m8], twice, [{ at: "m8", label: "main", dy: 46 }],
                "<b>Conclusion.</b> Merge never changes a hash, so it is always safe for commits that others have. The cost: the graph forks and rejoins, and every catch-up leaves a merge commit. The benefit: the history is a true record of what happened.");
            return frames;
        }

        const x4n = { id: "x4'", x: 490, y: 160 };
        const y5n = { id: "y5'", x: 610, y: 160 };

        push(st([...trunk, ...feat], { x4: "n-act", y5: "n-act" }), [...topo, ["x4", "a1", "e-act"], ["y5", "x4", "e-act"]], [mainRef(), { at: "y5", label: "feature", state: "n-act", dy: -50 }],
            "<code>git rebase main</code> first works out which commits are yours: everything reachable from <code>feature</code> but not from <code>main</code>, so <code>x4</code> and <code>y5</code>. Git saves each one as a patch.");
        push([...trunk, ...feat], [...topo, ...featEd], [mainRef(), { at: "c3", label: "HEAD", state: "n-act", dy: -58 }, { at: "y5", label: "feature", dy: -50 }],
            "Then HEAD leaves your branch and jumps to the new base <code>c3</code>, the tip of <code>main</code>. The label <code>feature</code> stays on <code>y5</code> for now. From here Git replays your patches one by one.");
        push(st([...trunk, ...feat, x4n], { x4: "n-cmp", "x4'": "n-done" }), [...topo, ...featEd, ["x4'", "c3", "e-done"]], [mainRef(), { at: "x4'", label: "HEAD", state: "n-act", dy: 46 }, { at: "y5", label: "feature", dy: -50 }],
            "The patch of <code>x4</code> is applied on top of <code>c3</code> and committed. Same change, same message, but a different parent means a different hash: <code>x4'</code> is a <b>new commit</b>, not a moved one.");
        push(st([...trunk, ...feat, x4n], { y5: "n-cmp", "x4'": "n-idle" }), [...topo, ...featEd, ["x4'", "c3"]], [mainRef(), { at: "x4'", label: "HEAD", state: "n-act", dy: 46 }, { at: "y5", label: "feature", dy: -50 }],
            "Now the patch of <code>y5</code>. Suppose it touches a line that <code>main</code> also changed: the rebase <b>pauses</b>. Careful with the names: <em>ours</em> is the new base (HEAD, <code>main</code>'s side) and <em>theirs</em> is your own commit. Fix the file, <code>git add</code> it, then <code>git rebase --continue</code>.",
            codeHTML(["<<<<<<< HEAD", "timeout = 60", "=======", "timeout = 10", ">>>>>>> y5 (set timeout to 10)"], { 1: "is-act", 3: "is-cmp", 0: "is-out", 2: "is-out", 4: "is-out" }));
        push(st([...trunk, ...feat, x4n, y5n], { "y5'": "n-done" }), [...topo, ...featEd, ["x4'", "c3"], ["y5'", "x4'", "e-done"]], [mainRef(), { at: "y5'", label: "HEAD", state: "n-act", dy: 46 }, { at: "y5", label: "feature", dy: -50 }],
            "After <code>--continue</code> the second copy <code>y5'</code> exists. Conflicts are resolved <em>per commit</em>, which is why a long rebase can ask about the same lines several times.");
        push(st([...trunk, ...feat, x4n, y5n], { x4: "n-out", y5: "n-out" }), [...topo, ...featEd, ["x4'", "c3"], ["y5'", "x4'"]], [mainRef(), { at: "y5'", label: "feature", state: "n-act", dy: 46 }],
            "Last step: the label <code>feature</code> is moved to <code>y5'</code> and HEAD is attached to it again. The originals <code>x4</code>, <code>y5</code> have no branch any more; only the reflog still knows them.");
        push(st([...trunk, ...feat, x4n, y5n], { x4: "n-out", y5: "n-out" }), [...topo, ...featEd, ["x4'", "c3"], ["y5'", "x4'"]], [
            mainRef(),
            { at: "y5'", label: "feature", state: "n-act", dy: 46 },
            { at: "y5", label: "origin/feature", state: "n-out", dy: -50 },
        ], "The catch: if you had already pushed, the server and every teammate still have <code>x4</code>, <code>y5</code>. Your branch and theirs have now diverged. A plain push is rejected; only <code>git push --force-with-lease</code> gets through, and it breaks whoever built on the old commits.");
        push(st([...trunk, ...feat, x4n, y5n], { x4: "n-out", y5: "n-out" }), [...topo, ...featEd, ["x4'", "c3"], ["y5'", "x4'"]], [
            { at: "y5'", label: "main", state: "n-done", dy: 46 },
            { at: "y5'", label: "feature", dy: -58 },
        ], "On a private branch none of that hurts. <code>git switch main</code>, <code>git merge feature</code>: <code>main</code> at <code>c3</code> is an ancestor of <code>y5'</code>, so it fast-forwards. No merge commit is needed.");
        push([...trunk, x4n, y5n], [...topo, ["x4'", "c3"], ["y5'", "x4'"]], [{ at: "y5'", label: "main", dy: 46 }],
            "<b>Conclusion.</b> Rebase gives one straight line, at the price of new hashes. So the golden rule: <b>rebase commits that only you use; merge or revert everything that others already have.</b>");
        return frames;
    },
};

/* ---- 12. Interactive rebase ---- */

VIZ["interactive-rebase"] = {
    title: "Interactive rebase: editing your own history",
    legend: [["lg-act", "being edited"], ["lg-done", "result"], ["lg-out", "dropped"], ["lg-idle", "untouched"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 190;
        const row = (ids, states = {}) =>
            ids.map((id, i) => ({ id, x: 90 + i * 108, y: 110, state: states[id] || "n-idle" }));
        const edgesFor = (ids) => ids.slice(1).map((id, i) => [id, ids[i]]);

        const ids = ["a1", "b2", "c3", "d4", "e5"];
        const todo = [
            "pick b2  add parser",
            "pick c3  fix typo",
            "pick d4  wip",
            "pick e5  add tests",
        ];

        frames.push({
            stage: dagHTML(W, H, row(ids), edgesFor(ids), [{ at: "e5", label: "feature", dy: -50 }]),
            note: "Four commits on your branch, and they are honest but untidy: a typo fix, a &lsquo;wip&rsquo;, and tests that belong with the feature.",
        });
        frames.push({
            stage: dagHTML(W, H, row(ids, { b2: "n-act", c3: "n-act", d4: "n-act", e5: "n-act" }), edgesFor(ids), [{ at: "e5", label: "feature", dy: -50 }]) + codeHTML(todo),
            note: "<code>git rebase -i a1</code> opens a <b>todo list</b> &mdash; one line per commit, oldest first. Note the order is the opposite of <code>git log</code>.",
        });
        frames.push({
            stage: codeHTML(
                [
                    "pick   b2  add parser",
                    "squash c3  fix typo",
                    "drop   d4  wip",
                    "reword e5  add tests",
                    "",
                    "# p, pick   = keep as is",
                    "# r, reword = keep the change, edit the message",
                    "# s, squash = fold into the previous commit, merge messages",
                    "# f, fixup  = fold in and throw the message away",
                    "# e, edit   = stop here so you can amend",
                    "# d, drop   = delete the commit",
                ],
                { 1: "is-act", 2: "is-out", 3: "is-act" }
            ),
            note: "You edit the verbs. Deleting a line deletes the commit without a question, unless you set <code>rebase.missingCommitsCheck = error</code>.",
        });
        frames.push({
            stage: dagHTML(
                W,
                H,
                [
                    { id: "a1", x: 90, y: 110 },
                    { id: "b2'", x: 240, y: 110, state: "n-done" },
                ],
                [["b2'", "a1", "e-done"]],
                [{ at: "b2'", label: "HEAD", state: "n-act", dy: -50 }]
            ) + codeHTML(todo, { 0: "is-done" }),
            note: "Git rewinds to <code>a1</code> and replays. <code>b2</code> is applied first, producing the new commit <code>b2'</code>.",
        });
        frames.push({
            stage: dagHTML(
                W,
                H,
                [
                    { id: "a1", x: 90, y: 110 },
                    { id: "B", x: 240, y: 110, state: "n-done" },
                ],
                [["B", "a1", "e-done"]],
                [{ at: "B", label: "HEAD", state: "n-act", dy: -50 }]
            ) + codeHTML(todo, { 0: "is-done", 1: "is-done" }),
            note: "<code>squash c3</code> folds the typo fix into that same commit and opens an editor to combine the two messages. Two commits became one.",
        });
        frames.push({
            stage: dagHTML(
                W,
                H,
                [
                    { id: "a1", x: 90, y: 110 },
                    { id: "B", x: 240, y: 110 },
                ],
                [["B", "a1"]],
                [{ at: "B", label: "HEAD", state: "n-act", dy: -50 }]
            ) + codeHTML(todo, { 0: "is-done", 1: "is-done", 2: "is-out" }),
            note: "<code>drop d4</code> simply skips it. The &lsquo;wip&rsquo; commit never existed as far as the new history is concerned.",
        });
        frames.push({
            stage: dagHTML(
                W,
                H,
                [
                    { id: "a1", x: 90, y: 110 },
                    { id: "B", x: 240, y: 110 },
                    { id: "E", x: 390, y: 110, state: "n-done" },
                ],
                [["B", "a1"], ["E", "B", "e-done"]],
                [{ at: "E", label: "feature", state: "n-done", dy: -50 }]
            ) + codeHTML(todo, { 0: "is-done", 1: "is-done", 2: "is-out", 3: "is-done" }),
            note: "<code>reword e5</code> replays the change and stops for a better message. Four scrappy commits are now two reviewable ones.",
        });
        frames.push({
            stage: codeHTML(
                [
                    "$ git commit --fixup=b2        # marks a commit as a fix for b2",
                    "$ git rebase --autosquash a1     # orders and folds it (Git 2.44+ without -i)",
                    "$ git rebase --abort           # nothing happened, at any point",
                    "$ git reflog                    # the old commits are still listed",
                ],
                { 0: "is-act", 1: "is-act" }
            ),
            note: "<b>Conclusion.</b> In practice you rarely edit the list by hand: <code>--fixup</code> plus <code>--autosquash</code> does it for you. And an interactive rebase is abortable until the moment it finishes.",
        });
        return frames;
    },
};

/* ---- 13. rebase --onto ---- */

VIZ["rebase-onto"] = {
    title: "rebase --onto: moving a branch off the wrong base",
    legend: [["lg-act", "to move"], ["lg-done", "replayed"], ["lg-out", "left behind"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 680;
        const H = 380;
        const base = [
            { id: "a1", x: 90, y: 180 },
            { id: "b2", x: 210, y: 180 },
            { id: "f3", x: 330, y: 180 },
            { id: "f4", x: 450, y: 180 },
            { id: "g5", x: 330, y: 70 },
            { id: "g6", x: 450, y: 70 },
        ];
        const g5new = { id: "g5'", x: 330, y: 290 };
        const g6new = { id: "g6'", x: 450, y: 290 };
        const ed = [["b2", "a1"], ["f3", "b2"], ["f4", "f3"], ["g5", "f4"], ["g6", "g5"]];
        const refs = (tip = "g6", mainState, aState, bState) => [
            { at: "b2", label: "main", state: mainState, dy: 46 },
            { at: "f4", label: "feature-a", state: aState, dy: 46 },
            { at: tip, label: "feature-b", state: bState, dy: tip === "g6" ? -50 : 46 },
        ];
        const push = (states, extra, extraEdges, labels, note, below = "") =>
            frames.push({
                stage: dagHTML(W, H, [...base, ...extra].map((c) => ({ ...c, state: states[c.id] || "n-idle" })), [...ed, ...extraEdges], labels) + below,
                note,
            });
        const moving = { g5: "n-act", g6: "n-act" };
        const left = { g5: "n-out", g6: "n-out" };

        push({}, [], [], refs(), "You branched <code>feature-b</code> off <code>feature-a</code> by mistake. Now <code>feature-a</code> is going to be rejected, and <code>feature-b</code> must not carry its commits.");
        push({ f3: "n-out", f4: "n-out", g5: "n-act", g6: "n-act" }, [], [], refs(), "<code>git log --oneline main..feature-b</code> lists <code>g6, g5, f4, f3</code>. A pull request to <code>main</code> would bring in all four, including the two rejected ones.");
        push(moving, [], [], refs(), "You only want your own work. <code>git log --oneline feature-a..feature-b</code> lists exactly <code>g6, g5</code>. Always check this range before you run <code>--onto</code>.");
        push(moving, [], [], refs("g6", "n-cmp", "n-out", "n-act"), "<code>git rebase --onto main feature-a feature-b</code> answers three questions: put them <b>onto</b> <code>main</code>, take what comes <b>after</b> <code>feature-a</code>, up to <b>branch</b> <code>feature-b</code>.");
        push({ b2: "n-cmp", g5: "n-act", g6: "n-act" }, [], [], refs("g6", "n-cmp"), "Git switches to <code>feature-b</code>, saves <code>g5</code> and <code>g6</code> as a to-do list, and moves to the new base <code>b2</code>. The old commits are not changed.");
        push({ g5: "n-act", "g5'": "n-done" }, [g5new], [["g5'", "b2", "e-done"]], refs(), "The change from <code>g5</code> is replayed on <code>b2</code>. The result is <code>g5'</code>: a new commit with a new id. A conflict would stop here until <code>git rebase --continue</code>.");
        push({ g6: "n-act", "g6'": "n-done" }, [g5new, g6new], [["g5'", "b2"], ["g6'", "g5'", "e-done"]], refs(), "Then <code>g6</code> is replayed on top of <code>g5'</code> and becomes <code>g6'</code>. The branch label still points at the old <code>g6</code> until the last commit is done.");
        push({ ...left, "g6'": "n-done" }, [g5new, g6new], [["g5'", "b2"], ["g6'", "g5'"]], refs("g6'", undefined, undefined, "n-done"), "Git moves <code>feature-b</code> to <code>g6'</code>. It now sits directly on <code>main</code>. The old <code>g5</code> and <code>g6</code> are left behind and can still be found with <code>git reflog</code>.");
        push({ ...left, f3: "n-cmp", f4: "n-cmp" }, [g5new, g6new], [["g5'", "b2"], ["g6'", "g5'"]], refs("g6'", undefined, "n-cmp"), "<code>feature-a</code> is untouched. <code>git log --oneline main..feature-b</code> now lists only <code>g6', g5'</code>, so <code>feature-a</code> can be deleted when you like.");
        frames.push({
            stage: codeHTML([
                "# move your commits after feature-a onto main",
                "git rebase --onto main feature-a feature-b",
                "",
                "# drop one commit from the middle of a branch",
                "git rebase --onto bad~1 bad feature",
                "",
                "# move the last 3 commits of a branch onto release",
                "git rebase --onto release feature~3 feature",
            ], { 1: "is-done", 4: "is-done", 7: "is-done" }),
            note: "<b>Conclusion.</b> <code>--onto new old branch</code> means: replay <code>old..branch</code> on <code>new</code>. The same shape drops a commit from the middle or moves the last N commits to another base.",
        });
        return frames;
    },
};

/* ---- 14. Cherry-pick ---- */

VIZ["cherry-pick"] = {
    title: "cherry-pick: copy one commit's change somewhere else",
    legend: [["lg-act", "the commit"], ["lg-done", "the copy"], ["lg-cmp", "compared with"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 250;
        const base = [
            { id: "a1", x: 100, y: 170 },
            { id: "b2", x: 240, y: 170 },
            { id: "x3", x: 240, y: 70 },
            { id: "y4", x: 380, y: 70 },
            { id: "z5", x: 520, y: 70 },
        ];
        const copy = { id: "y4'", x: 380, y: 170 };
        const ed = [["b2", "a1"], ["x3", "a1"], ["y4", "x3"], ["z5", "y4"]];
        const push = (states, withCopy, tip, mainState, note, below = "") =>
            frames.push({
                stage: dagHTML(
                    W,
                    H,
                    (withCopy ? [...base, copy] : base).map((c) => ({ ...c, state: states[c.id] || "n-idle" })),
                    withCopy ? [...ed, ["y4'", "b2", "e-done"]] : ed,
                    [{ at: tip, label: "main", state: mainState, dy: 46 }, { at: "z5", label: "feature", dy: -50 }]
                ) + below,
                note,
            });

        push({}, false, "b2", undefined, "A long-running <code>feature</code> branch holds <code>x3</code>, <code>y4</code> and <code>z5</code>. Commit <code>y4</code> fixes a production bug, and <code>main</code> needs that fix today.");
        push({ x3: "n-out", y4: "n-act", z5: "n-out" }, false, "b2", undefined, "Merging <code>feature</code> would also bring the unfinished <code>x3</code> and <code>z5</code>. You want the change of <code>y4</code> only.");
        push({ y4: "n-act", b2: "n-act" }, false, "b2", "n-act", "First stand on the branch that needs the fix: <code>git switch main</code>. Then run <code>git cherry-pick -x y4</code>.");
        push({ x3: "n-cmp", y4: "n-act" }, false, "b2", undefined, "A commit is a snapshot, so Git compares <code>y4</code> with its parent <code>x3</code> to find what <code>y4</code> changed.");
        push({ y4: "n-act", b2: "n-cmp" }, false, "b2", "n-cmp", "Git applies that change to the files of <code>b2</code>. If the same lines differ, it stops: fix, <code>git add</code>, <code>git cherry-pick --continue</code>, or give up with <code>--abort</code>.");
        push({ "y4'": "n-done" }, true, "b2", undefined, "The result is saved as a <b>new commit</b> <code>y4'</code> with parent <code>b2</code>. Same change, different parent, so a different id.");
        push({ "y4'": "n-done" }, true, "y4'", "n-done", "<code>main</code> moves forward to <code>y4'</code>. The <code>feature</code> branch has not moved, and the original <code>y4</code> is still there.");
        push({ y4: "n-act", "y4'": "n-done" }, true, "y4'", undefined, "Because of <code>-x</code>, the message of <code>y4'</code> ends with <code>(cherry picked from commit y4)</code>. A later reader can trace where the fix came from.", codeHTML(["fix: handle null token", "", "(cherry picked from commit y4)"], { 2: "is-act" }));
        push({ x3: "n-cmp", y4: "n-act", z5: "n-act" }, true, "y4'", undefined, "For several commits, <code>x3..z5</code> means after <code>x3</code> up to <code>z5</code>: that is <code>y4</code> and <code>z5</code>. To include <code>x3</code> too, write <code>x3^..z5</code>.");
        push({ y4: "n-act", "y4'": "n-done" }, true, "y4'", undefined, "<b>Conclusion.</b> <code>cherry-pick</code> copies a change, not the commit itself. Use it for a few targeted fixes (add <code>-x</code> on release branches). To move a whole series, use <code>rebase --onto</code>.");
        return frames;
    },
};

/* ---- 15. Stash ---- */

VIZ["stash-flow"] = {
    title: "Stash: a stack of commits with no branch",
    legend: [["lg-act", "in flight"], ["lg-done", "restored"], ["lg-out", "cleared"], ["lg-idle", "idle"]],
    build() {
        const frames = [];
        const push = (w, stack, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "Working tree", items: w, empty: "clean" },
                    { title: "refs/stash", items: stack, stack: true, empty: "empty" },
                ]),
                note,
            });

        push([{ text: "app.py edited", cls: "is-act" }, { text: "new.py untracked", cls: "is-ghost" }], [], "Half-finished work on disk, and an urgent bug arrives on another branch. Switching now would carry the mess with you.");
        push([{ text: "app.py edited", cls: "is-act" }, { text: "new.py untracked", cls: "is-ghost" }], [], "<code>git stash push -m \"wip parser\"</code>. Git makes real commit objects for the index and the working tree, then resets you to HEAD.");
        push([{ text: "new.py untracked", cls: "is-ghost" }], [{ text: "stash@{0} wip parser", cls: "is-act" }], "The tracked file is back to HEAD. The stash is a <b>stack</b> under <code>refs/stash</code>, and <code>stash@{0}</code> is the newest entry. But look: <code>new.py</code> was <em>not</em> stashed and is still on disk. Untracked files need <code>-u</code>.");
        push([{ text: "hotfix edit", cls: "is-cmp" }, { text: "new.py untracked", cls: "is-ghost" }], [{ text: "stash@{0} wip parser" }], "You fix the bug, commit, and come back. A second <code>git stash</code> would push onto the same stack as <code>stash@{0}</code>, demoting this one to <code>stash@{1}</code>.");
        push([{ text: "app.py edited", cls: "is-done" }, { text: "new.py untracked", cls: "is-ghost" }], [{ text: "stash@{0} wip parser" }], "<code>git stash apply</code> replays the change onto your working tree and <b>keeps</b> the entry &mdash; safe if the apply conflicts.");
        push([{ text: "app.py edited", cls: "is-done" }, { text: "new.py untracked", cls: "is-ghost" }], [{ text: "stash@{0}", cls: "is-out" }], "<code>git stash pop</code> is apply plus drop. If it conflicts, the entry is kept, which surprises people who expect it gone.");
        push([{ text: "app.py edited", cls: "is-done" }, { text: "new.py untracked", cls: "is-ghost" }], [], "Useful flags: <code>-u</code> includes untracked files, <code>-p</code> stashes hunks interactively, <code>git stash branch fix</code> creates a branch from the entry when the base has moved on.");
        push([{ text: "app.py edited" }, { text: "new.py untracked", cls: "is-ghost" }], [], "<b>Conclusion.</b> A stash is a commit that only the stash list points to. After <code>drop</code> or <code>clear</code>, only <code>git fsck --unreachable</code> can still find it. Use a real branch for anything you care about.");
        return frames;
    },
};

/* ---- 16. Reflog rescue ---- */

VIZ["reflog-rescue"] = {
    title: "reflog: the undo history Git keeps for you",
    legend: [["lg-act", "in focus"], ["lg-out", "unreachable"], ["lg-done", "recovered"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 200;
        const ids = ["a1", "b2", "c3", "d4"];
        const ed = [["b2", "a1"], ["c3", "b2"], ["d4", "c3"]];
        const graph = (states, at, state) =>
            dagHTML(W, H, ids.map((id, i) => ({ id, x: 100 + i * 140, y: 120, state: states[id] || "n-idle" })), ed, [{ at, label: "main", state, dy: -58 }]);
        const lost = { c3: "n-out", d4: "n-out" };
        const log = [
            "b2  HEAD@{0}: reset: moving to HEAD~2",
            "d4  HEAD@{1}: commit: add retry logic",
            "c3  HEAD@{2}: commit: extract client",
            "b2  HEAD@{3}: commit: parse config",
        ];

        frames.push({ stage: graph({}, "d4", "n-act"), note: "<code>main</code> has four commits, two days of work. You want to remove only the last one with <code>git reset --hard HEAD~1</code>." });
        frames.push({ stage: graph(lost, "b2", "n-act"), note: "You type <code>HEAD~2</code> by mistake. <code>main</code> jumps back to <code>b2</code>, and your files are rewritten to match it." });
        frames.push({ stage: graph(lost, "b2", "n-idle") + codeHTML(["$ git log --oneline", "b2 parse config", "a1 init"]), note: "<code>git log</code> follows parent links from <code>b2</code>, so <code>c3</code> and <code>d4</code> are not shown. They look deleted, but the commit objects are still in <code>.git/objects</code>." });
        frames.push({ stage: graph(lost, "b2", "n-idle") + codeHTML(["$ git reflog", ...log], { 1: "is-act" }), note: "<code>git reflog</code> is a local journal of every value <code>HEAD</code> has had, newest first. The top line is the mistake: <code>reset: moving to HEAD~2</code>." });
        frames.push({ stage: graph({ c3: "n-out", d4: "n-act" }, "b2", "n-idle") + codeHTML(["$ git reflog", ...log], { 2: "is-done" }), note: "One line lower, <code>HEAD@{1}</code> is where <code>HEAD</code> was just before the reset: <code>d4</code>. That is the state you want back." });
        frames.push({ stage: graph({ c3: "n-out", d4: "n-done" }, "b2", "n-idle") + codeHTML(["$ git branch rescue d4", "$ git log --oneline rescue", "d4 add retry logic", "c3 extract client", "b2 parse config", "a1 init"], { 0: "is-act" }), note: "Want to look first? <code>git branch rescue d4</code> gives the commit a name without moving <code>main</code>. Its parent <code>c3</code> comes back with it." });
        frames.push({ stage: graph({ c3: "n-done", d4: "n-done" }, "d4", "n-done") + codeHTML(["$ git reset --hard 'HEAD@{1}'", "HEAD is now at d4 add retry logic"], { 0: "is-done" }), note: "<code>git reset --hard 'HEAD@{1}'</code> moves <code>main</code> back to <code>d4</code>. All four commits are reachable again. Commit any open edits first, because <code>--hard</code> discards them." });
        frames.push({ stage: codeHTML(["$ git reflog", "d4  HEAD@{0}: reset: moving to HEAD@{1}", "b2  HEAD@{1}: reset: moving to HEAD~2", "d4  HEAD@{2}: commit: add retry logic", "c3  HEAD@{3}: commit: extract client"], { 1: "is-done" }), note: "The rescue is logged too, so the numbers shift by one: <code>HEAD@{1}</code> now means <code>b2</code>. Read the reflog again before you use a number." });
        frames.push({ stage: codeHTML(["reachable entries      kept 90 days", "unreachable entries    kept 30 days", "clone / push           reflog is not copied", "edits never added      cannot be recovered"], { 1: "is-act", 3: "is-out" }), note: "Know the limits. Entries expire, the reflog is <b>local only</b>, and edits that were never committed or added are not stored anywhere in Git." });
        frames.push({ stage: graph({ a1: "n-done", b2: "n-done", c3: "n-done", d4: "n-done" }, "d4", "n-done"), note: "<b>Conclusion.</b> A bad <code>reset</code> moves a pointer and does not delete commits. Run <code>git reflog</code>, find the line before the mistake, and point a branch at that commit." });
        return frames;
    },
};
/* ---- 17. The remote model ---- */

VIZ["remote-model"] = {
    title: "Remote-tracking branches: your cached copy of their state",
    legend: [["lg-act", "just moved"], ["lg-done", "in sync"], ["lg-cmp", "stale"], ["lg-idle", "idle"]],
    build() {
        const frames = [];
        const push = (local, tracking, remote, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "main (yours)", items: local },
                    { title: "origin/main (cache)", items: tracking },
                    { title: "origin server", items: remote },
                ]),
                note,
            });

        push([{ text: "c3" }], [{ text: "c3" }], [{ text: "c3" }], "Just after a clone, all three agree. Three <em>different</em> things agree &mdash; that is the distinction most Git confusion hides in.");
        push([{ text: "c4", cls: "is-act" }], [{ text: "c3" }], [{ text: "c3" }], "You commit. Only your local branch moved; <code>git status</code> says <em>ahead by 1</em> by comparing it to the cache.");
        push([{ text: "c4" }], [{ text: "c3", cls: "is-cmp" }], [{ text: "c5", cls: "is-act" }], "A colleague pushes <code>c5</code>. Your machine has <b>no idea</b> &mdash; nothing about Git polls the server. <code>origin/main</code> is now stale and silently wrong.");
        push([{ text: "c4" }], [{ text: "c5", cls: "is-act" }], [{ text: "c5" }], "<code>git fetch</code> downloads the new objects and updates <code>origin/main</code>. It never touches your branch or your working tree &mdash; fetch is always safe.");
        push([{ text: "c4" }], [{ text: "c5" }], [{ text: "c5" }], "Now <code>git status</code> can tell the truth: <em>diverged, 1 and 1</em>. <code>git log --oneline main..origin/main</code> shows exactly what arrived.");
        push([{ text: "m6", cls: "is-done" }], [{ text: "c5" }], [{ text: "c5" }], "<code>git merge origin/main</code> (or <code>rebase</code>) reconciles locally. Still nothing has been sent anywhere.");
        push([{ text: "m6" }], [{ text: "m6", cls: "is-done" }], [{ text: "m6", cls: "is-done" }], "<code>git push</code> uploads and, if the server accepts, updates <code>origin/main</code> to match. <code>origin/main</code> only ever moves on fetch or a successful push.");
        push([{ text: "m6" }], [{ text: "m6" }], [{ text: "m6" }], "<b>Conclusion.</b> So <code>origin/main</code> is not the server &mdash; it is your last known photograph of it. Treat it as read-only and half of remote confusion disappears.");
        return frames;
    },
};

/* ---- 18. fetch / pull / push ---- */

VIZ["fetch-pull-push"] = {
    title: "What fetch, pull and push each move",
    legend: [["lg-act", "moved now"], ["lg-done", "result"], ["lg-cmp", "downloaded"], ["lg-out", "not here yet / left behind"], ["lg-idle", "unchanged"]],
    options: [
        { value: "fetch", label: "git fetch" },
        { value: "merge", label: "git pull" },
        { value: "rebase", label: "git pull --rebase" },
        { value: "push", label: "git push" },
    ],
    build(option) {
        const mode = option || "fetch";
        const frames = [];
        const W = 660;
        const H = 320;
        const nodes = {
            a1: { id: "a1", x: 100, y: 160 },
            b2: { id: "b2", x: 230, y: 160 },
            c3: { id: "c3", x: 360, y: 240 },
            d4: { id: "d4", x: 360, y: 70 },
            "c3'": { id: "c3'", x: 500, y: 70 },
            m5: { id: "m5", x: 520, y: 160 },
        };
        const parents = { b2: ["a1"], c3: ["b2"], d4: ["b2"], "c3'": ["d4"], m5: ["c3", "d4"] };
        /* ids: the commits to draw; states: id -> class; refs: [at, label, state, dy] */
        const push = (ids, states, refs, note, below = []) => {
            const commits = ids.split(" ").map((id) => ({ ...nodes[id], state: states[id] || "n-idle", sub: id === "d4" && states.d4 === "n-out" ? "server only" : "" }));
            const edges = [];
            commits.forEach((c) => (parents[c.id] || []).forEach((p) => edges.push([c.id, p, states[c.id] === "n-done" ? "e-done" : "e-idle"])));
            frames.push({
                stage: dagHTML(W, H, commits, edges, refs.map(([at, label, state, dy]) => ({ at, label, state, dy }))) + (below.length ? codeHTML(below) : ""),
                note,
            });
        };
        const all = "a1 b2 c3 d4";
        const main = (at, state, dy = 40) => [at, "main", state, dy];
        const om = (at, state, dy = -50) => [at, "origin/main", state, dy];
        const hidden = { d4: "n-out" };

        if (mode === "fetch") {
            push(all, hidden, [main("c3", "n-act"), om("b2")], "You committed <code>c3</code>. A colleague pushed <code>d4</code> to the server. Your <code>origin/main</code> still says <code>b2</code>.");
            push(all, hidden, [main("c3"), om("b2", "n-cmp")], "<code>git status</code> says <em>ahead by 1</em>. It compares with <code>origin/main</code>, a saved copy, and does not contact the server.", ["$ git status", "Your branch is ahead of 'origin/main' by 1 commit."]);
            push(all, hidden, [main("c3"), om("b2")], "You run <code>git fetch</code>. The server answers with its branch list: its <code>main</code> is at <code>d4</code>.", ["$ git fetch", "server: refs/heads/main -> d4"]);
            push(all, { b2: "n-cmp", d4: "n-out" }, [main("c3"), om("b2")], "The two sides compare what you have. You already have <code>a1</code> and <code>b2</code>, so only <code>d4</code> with its new trees and blobs is missing.", ["have: a1 b2", "want: d4"]);
            push(all, { d4: "n-cmp" }, [main("c3"), om("b2")], "The missing objects are downloaded into <code>.git/objects</code>. <code>d4</code> is now on your disk.");
            push(all, { d4: "n-cmp" }, [main("c3"), om("d4", "n-act")], "Git moves the remote-tracking branch <code>origin/main</code> from <code>b2</code> to <code>d4</code>.");
            push(all, {}, [main("c3", "n-done"), om("d4")], "Your <code>main</code>, index and working files did not change. A fetch cannot cause a conflict or overwrite your work.");
            push(all, { c3: "n-act", d4: "n-cmp" }, [main("c3"), om("d4")], "Now you can look: you have 1 commit they do not have, and they have 1 that you do not have.", ["$ git log --oneline HEAD..origin/main", "d4 their change", "$ git status", "have diverged, 1 and 1 different commits"]);
            push(all, {}, [main("c3"), om("d4")], "<b>Conclusion.</b> <code>git fetch</code> downloads commits and moves only <code>origin/*</code>. Fetch first, look at what arrived, then decide whether to merge or rebase.");
            return frames;
        }

        if (mode === "push") {
            push(all, hidden, [main("c3", "n-act"), om("b2")], "You have <code>c3</code> to publish. A colleague pushed <code>d4</code> first, and you have not fetched it.");
            push(all, { c3: "n-act", d4: "n-out" }, [main("c3"), om("b2")], "<code>git push</code> offers the objects for <code>c3</code> and asks the server to move <em>its</em> <code>main</code> to <code>c3</code>.", ["$ git push", "request: main -> c3"]);
            push(all, { c3: "n-out", d4: "n-out" }, [main("c3"), om("b2")], "The server refuses. Its tip <code>d4</code> is not an ancestor of <code>c3</code>, so moving <code>main</code> there would drop <code>d4</code>.", ["! [rejected]  main -> main (fetch first)", "error: failed to push some refs"]);
            push(all, { d4: "n-cmp" }, [main("c3"), om("d4", "n-act")], "Do not force it, that would erase your colleague's commit. Run <code>git fetch</code>: <code>d4</code> arrives and <code>origin/main</code> moves to it.");
            push(all + " c3'", { c3: "n-out", "c3'": "n-done" }, [main("c3'", "n-done", -50), om("d4", undefined, 46)], "Put your work on top with <code>git rebase origin/main</code>. The copy <code>c3'</code> has <code>d4</code> as its parent. A merge would also work.");
            push(all + " c3'", { c3: "n-out", "c3'": "n-act" }, [main("c3'", undefined, -50), om("d4", undefined, 46)], "Push again. This time only <code>c3'</code> is new for the server, and it builds on the server tip <code>d4</code>.", ["$ git push", "request: main -> c3'"]);
            push("a1 b2 d4 c3'", { "c3'": "n-done" }, [main("c3'", undefined, -50), om("d4", undefined, 46)], "The server accepts, because this is a <b>fast-forward</b>: every commit it had is still in the history of <code>c3'</code>.", ["d4..c3'  main -> main"]);
            push("a1 b2 d4 c3'", {}, [main("c3'", "n-done", -50), om("c3'", "n-done", 46)], "After the successful push, Git moves <code>origin/main</code> to <code>c3'</code>. Your branch and the server now agree.");
            push("a1 b2 d4 c3'", {}, [main("c3'", undefined, -50), om("c3'", undefined, 46)], "<b>Conclusion.</b> A rejected push means: fetch, integrate, push again. If you must overwrite your own branch after a rewrite, use <code>--force-with-lease</code>, not <code>--force</code>.");
            return frames;
        }

        push(all, hidden, [main("c3", "n-act"), om("b2")], "You have the unpushed commit <code>c3</code>. The server has <code>d4</code>. You want both on your <code>main</code>.");
        push(all, hidden, [main("c3"), om("b2")], "<code>git pull</code> is two commands in one: <code>git fetch</code>, then a second step that you choose.", mode === "merge" ? ["$ git pull --no-rebase", "= git fetch + git merge origin/main"] : ["$ git pull --rebase", "= git fetch + git rebase origin/main"]);
        push(all, { d4: "n-cmp" }, [main("c3"), om("b2")], "Step one, the fetch, downloads <code>d4</code> into your repository.");
        push(all, { d4: "n-cmp" }, [main("c3"), om("d4", "n-act")], "The fetch also moves <code>origin/main</code> to <code>d4</code>. So far nothing of yours has changed.");
        push(all, { b2: "n-act", c3: "n-cmp", d4: "n-cmp" }, [main("c3"), om("d4")], "Step two: both sides have their own commit after <code>b2</code>, so a fast-forward is impossible. With no policy set, a plain <code>git pull</code> stops here and asks you.");
        if (mode === "merge") {
            push(all, { b2: "n-cmp", c3: "n-act", d4: "n-act" }, [main("c3"), om("d4")], "You chose merge. Git combines the changes <code>b2 → c3</code> with the changes <code>b2 → d4</code>. <code>b2</code> is the merge base.");
            push(all, { c3: "n-out", d4: "n-out" }, [main("c3"), om("d4")], "If both changed the same lines, the merge stops. Fix the file, <code>git add</code>, <code>git commit</code>, or undo with <code>git merge --abort</code>.", ["CONFLICT (content): Merge conflict in app.txt"]);
            push(all + " m5", { m5: "n-done" }, [main("c3"), om("d4")], "Git records the result as merge commit <code>m5</code> with two parents, <code>c3</code> and <code>d4</code>. Your <code>c3</code> keeps its id.");
            push(all + " m5", { m5: "n-done" }, [main("m5", "n-done"), om("d4")], "<code>main</code> moves to <code>m5</code>. <code>origin/main</code> stays at <code>d4</code>, so you are 2 commits ahead until you push.", ["$ git status", "Your branch is ahead of 'origin/main' by 2 commits."]);
            push(all + " m5", {}, [main("m5"), om("d4")], "<b>Conclusion.</b> <code>pull</code> with merge keeps every commit but adds a merge commit. If you prefer to decide yourself, use <code>git pull --ff-only</code>, which refuses when the branches diverged.");
        } else {
            push(all, { c3: "n-act" }, [main("c3", "n-act"), om("d4")], "You chose rebase. Git notes your commits that are not on the server (<code>origin/main..main</code>): only <code>c3</code>.");
            push(all + " c3'", { c3: "n-act", "c3'": "n-done" }, [main("c3"), om("d4", undefined, 46)], "Git checks out <code>d4</code> and replays the change of <code>c3</code> on top, which creates <code>c3'</code>. On a conflict: fix, <code>git add</code>, <code>git rebase --continue</code>.");
            push(all + " c3'", { c3: "n-out", "c3'": "n-done" }, [main("c3'", "n-done", -50), om("d4", undefined, 46)], "<code>main</code> moves to <code>c3'</code>. The old <code>c3</code> is left behind, and the reflog can still find it.");
            push("a1 b2 d4 c3'", {}, [main("c3'", undefined, -50), om("d4", undefined, 46)], "The history is one straight line. You are 1 commit ahead, and a normal <code>git push</code> will be a fast-forward.", ["$ git log --oneline", "c3' your change", "d4 their change", "b2", "a1"]);
            push("a1 b2 d4 c3'", { "c3'": "n-done" }, [main("c3'", undefined, -50), om("d4", undefined, 46)], "<b>Conclusion.</b> <code>pull --rebase</code> puts your unpushed commits on top of theirs, with no merge commit. It gives them new ids, so do not rebase commits that others already use.");
        }
        return frames;
    },
};

/* ---- 19. Bisect ---- */

VIZ["bisect"] = {
    title: "bisect: binary search over history",
    legend: [["lg-done", "known good"], ["lg-out", "known bad"], ["lg-act", "testing now"], ["lg-idle", "unknown"]],
    build() {
        const frames = [];
        const ids = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16"];
        const push = (marks, tags, note) => frames.push({ stage: cellsHTML(ids, marks, tags), note });

        push({}, {}, "Sixteen commits since the last release, and the test suite passes on <code>c1</code> but fails on <code>c16</code>. Somewhere in between, something broke.");
        push({ 0: "is-done", 15: "is-out" }, { 0: "good", 15: "bad" }, "<code>git bisect start; git bisect good c1; git bisect bad c16</code>. Two known points define the search window.");
        push({ 0: "is-done", 15: "is-out", 7: "is-active" }, { 0: "good", 15: "bad", 7: "test" }, "Git checks out the middle commit, <code>c8</code>, and hands your working tree to you. One test now eliminates half the range.");
        /* Cells ruled out by a test are dimmed, so the range visibly halves. */
        const dim = (from, to) => Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [from + i, "is-dim"]));
        const after8 = { ...dim(0, 6), 7: "is-done" };
        push({ ...after8, 15: "is-out" }, { 7: "good", 15: "bad" }, "It passes, so you run <code>git bisect good</code>. Everything up to <code>c8</code> is cleared: seven of the fifteen suspects (<code>c2</code>&ndash;<code>c16</code>) are gone in one step.");
        push({ ...after8, 15: "is-out", 11: "is-active" }, { 7: "good", 15: "bad", 11: "test" }, "Git jumps to <code>c12</code>. Note it never asks about commits it has already ruled out.");
        const after12 = { ...after8, ...dim(12, 15), 11: "is-out" };
        push(after12, { 7: "good", 11: "bad" }, "It fails: <code>git bisect bad</code>. The window is now <code>c9</code>&ndash;<code>c12</code>.");
        push({ ...after12, 9: "is-active" }, { 7: "good", 9: "test", 11: "bad" }, "Git checks out <code>c10</code>, the middle of what is left.");
        push({ ...after12, ...dim(0, 8), 9: "is-done", 10: "is-active" }, { 9: "good", 10: "test", 11: "bad" }, "<code>c10</code> passes, so only <code>c11</code> and <code>c12</code> are still suspects. Git checks out <code>c11</code>.");
        const found = { ...dim(0, 15), 9: "is-done", 10: "is-out" };
        push(found, { 9: "good", 10: "first bad" }, "<code>c11</code> fails, so Git prints <code>c11 is the first bad commit</code> with its author, message and diff. <code>git bisect reset</code> returns you to where you started.");
        push({ ...found, ...dim(0, 9), 10: "is-out" }, { 10: "first bad" }, "<b>Conclusion.</b> Four tests were enough for sixteen commits, and ten thousand need about fourteen. <code>git bisect run ./test.sh</code> does it alone: exit 0 is good, <b>125 is skip</b>, other codes from 1 to 127 are bad.");
        return frames;
    },
};

/* ---- 20. Branching strategies ---- */

VIZ["branching-strategies"] = {
    title: "Three ways teams arrange branches",
    legend: [["lg-act", "trunk"], ["lg-done", "merged / shipped"], ["lg-cmp", "feature"], ["lg-out", "stabilise / risk"]],
    options: [
        { value: "trunk", label: "Trunk-based" },
        { value: "github", label: "GitHub Flow" },
        { value: "gitflow", label: "Git Flow" },
    ],
    build(option) {
        const mode = option || "trunk";
        const W = 640;
        const ticks = ["Mon", "Tue", "Wed", "Thu", "Fri"].map((label, i) => ({ at: i / 4, label }));
        const frames = [];
        const dot = (at, state = "n-done") => ({ at, label: "", state });
        const bar = (at, width, label, state = "n-cmp") => ({ at, width, label, state });
        /* Each frame adds marks to a fixed set of lanes: add is { laneIndex: [marks] }. */
        const lanes = [];
        const push = (now, add, note) => {
            Object.entries(add).forEach(([i, marks]) => lanes[i].marks.push(...marks));
            frames.push({ stage: timelineHTML(W, lanes, ticks, now), note });
        };
        const setLanes = (...names) => names.forEach((label) => lanes.push({ label, marks: [] }));

        if (mode === "trunk") {
            setLanes("main", "ana", "ben", "deploys");
            push(0, { 0: [dot(0, "n-act")] }, "<b>Trunk-based development.</b> There is one long-lived branch, <code>main</code>. Everyone integrates into it at least once a day.");
            push(0.12, { 1: [bar(0.04, 0.12, "code")] }, "Ana creates a short branch from <code>main</code> for one small piece of a new checkout page.");
            push(0.2, { 1: [bar(0.17, 0.1, "PR")] }, "After a few hours she opens a small pull request. Automated tests and a quick review check it the same day.");
            push(0.28, { 0: [dot(0.3)] }, "It merges into <code>main</code> on Monday. The page is not finished, so it stays hidden behind a <b>feature flag</b>.");
            push(0.34, { 3: [bar(0.31, 0.1, "ship", "n-done")] }, "<code>main</code> is always releasable, so it is deployed right away. Users see nothing new, because the flag is off.");
            push(0.5, { 2: [bar(0.36, 0.14, "code")] }, "Ben branches on Tuesday from a <code>main</code> that already contains Ana's work. He builds on it instead of colliding with it later.");
            push(0.58, { 0: [dot(0.57)], 3: [bar(0.59, 0.1, "ship", "n-done")] }, "Ben merges and it ships. His branch was at most one day old, so any conflict is a few lines.");
            push(0.75, { 0: [dot(0.75)] }, "On Thursday the last piece is merged and the flag is switched on. <b>Deploying</b> code and <b>releasing</b> a feature are now two separate decisions.");
            push(1, {}, "<b>Conclusion.</b> Short branches plus feature flags: integrate every day, keep <code>main</code> deployable, and never let branches drift far apart.");
            return frames;
        }

        if (mode === "github") {
            setLanes("main", "feature/x", "feature/y", "deploys");
            push(0, { 0: [dot(0, "n-act")] }, "<b>GitHub Flow.</b> One protected <code>main</code>, plus one branch for each change. Nobody pushes to <code>main</code> directly.");
            push(0.1, { 1: [bar(0.05, 0.13, "code")] }, "Create <code>feature/x</code> from <code>main</code>, commit and push it.");
            push(0.22, { 1: [bar(0.19, 0.11, "PR")] }, "Open a pull request. It shows the diff and is the place where review and discussion happen.");
            push(0.32, { 1: [bar(0.31, 0.11, "CI")], 2: [bar(0.25, 0.2, "code")] }, "Required checks and at least one approval must pass. Meanwhile a colleague starts <code>feature/y</code> from the same <code>main</code>.");
            push(0.45, { 0: [dot(0.45)] }, "<code>feature/x</code> is merged and its branch is deleted. A squash merge puts one commit on <code>main</code>.");
            push(0.52, { 3: [bar(0.47, 0.1, "ship", "n-done")] }, "<code>main</code> is deployed. What is on <code>main</code> is what runs in production.");
            push(0.64, { 2: [bar(0.52, 0.14, "update")] }, "<code>feature/y</code> is now behind. It takes in the new <code>main</code> and runs the checks again, so that both changes are tested together.");
            push(0.8, { 0: [dot(0.78)], 3: [bar(0.8, 0.1, "ship", "n-done")] }, "<code>feature/y</code> is approved, merged and deployed in the same way.");
            push(1, {}, "<b>Conclusion.</b> Branch, pull request, checks, merge, deploy. Keep each pull request small: the longer a branch is open, the more it differs from <code>main</code>.");
            return frames;
        }

        setLanes("main", "develop", "feature/*", "release/*", "hotfix/*");
        push(0, { 0: [bar(0, 0.09, "v1.0", "n-done")], 1: [bar(0, 1, "", "n-act")] }, "<b>Git Flow.</b> Two permanent branches: <code>main</code> holds released versions only, and <code>develop</code> collects the work for the next one.");
        push(0.2, { 2: [bar(0.06, 0.28, "feature A")] }, "A feature branch starts from <code>develop</code>, not from <code>main</code>. It can live for weeks (the days here are squeezed).");
        push(0.36, { 1: [dot(0.36)] }, "When feature A is finished, it is merged back into <code>develop</code>. Nothing is released yet.");
        push(0.48, { 3: [bar(0.42, 0.24, "1.1 fixes", "n-out")] }, "To prepare version 1.1, cut <code>release/1.1</code> from <code>develop</code>. No new features go into it, only bug fixes.");
        push(0.56, { 2: [bar(0.48, 0.3, "feature B")] }, "Feature work for 1.2 continues on branches from <code>develop</code> while the release is being made stable.");
        push(0.68, { 0: [bar(0.68, 0.09, "v1.1", "n-done")] }, "The release is ready: merge <code>release/1.1</code> into <code>main</code> and tag it <code>v1.1</code>.");
        push(0.72, { 1: [dot(0.72)] }, "Merge <code>release/1.1</code> into <code>develop</code> <b>as well</b>, or the next version will not have the fixes.");
        push(0.85, { 4: [bar(0.79, 0.11, "bug", "n-out")] }, "A serious bug appears in production. <code>hotfix/1.1.1</code> starts from <code>main</code>, so no unreleased work comes with it.");
        push(0.89, { 0: [bar(0.9, 0.1, "1.1.1", "n-done")], 1: [dot(0.93)] }, "The hotfix is also merged twice: into <code>main</code> (tag <code>v1.1.1</code>) and into <code>develop</code>.");
        push(1, {}, "<b>Conclusion.</b> Git Flow suits versioned software with planned releases. Long branches and double merges are heavy overhead for a web service that ships daily.");
        return frames;
    },
};

/* ---- 21. Loose objects and packfiles ---- */

VIZ["packfile"] = {
    title: "Why a repo full of snapshots is not enormous",
    legend: [["lg-act", "being packed"], ["lg-done", "packed"], ["lg-cmp", "delta"], ["lg-idle", "loose"]],
    build() {
        const frames = [];
        const push = (loose, pack, note) =>
            frames.push({
                stage: panesHTML([
                    { title: ".git/objects (loose)", items: loose, empty: "none" },
                    { title: ".git/objects/pack", items: pack, empty: "none" },
                ]),
                note,
            });

        const act = (items) => items.map((o) => ({ ...o, cls: "is-act" }));
        const v1 = { text: "blob v1 1127304, 14 KB" };
        const later = [2, 3, 4, 5].map((n) => ({ text: `blob v${n}, about 14 KB` }));
        const meta = (n) => [{ text: `${n} tree${n > 1 ? "s" : ""}` }, { text: `${n} commit${n > 1 ? "s" : ""}` }];
        const zipped = [1, 2, 3, 4, 5].map((n) => ({ text: `blob v${n}, ~6.5 KB zlib` }));
        const full = { text: "1127304 full, 6,473 B", cls: "is-done" };
        const rest = { text: "5 trees + 5 commits", cls: "is-done" };
        const deltas = ["ad5dee7", "8f08ddd", "a9fc4b8", "54a4fc5"].map((id) => ({ text: `${id} delta, 19 B`, cls: "is-cmp" }));
        const idx = (cls) => ({ text: ".idx: ad5dee7 → offset 7176", cls });

        push([v1, ...meta(1)], [], "First commit of a 14&nbsp;KB file. Git writes three <b>loose objects</b>, one file each: a blob, a tree and a commit.");
        push([v1, { text: "blob v2, about 14 KB", cls: "is-act" }, ...meta(2)], [], "The second commit changes the file a little. Git stores a <em>complete</em> new blob, not a diff.");
        push([v1, ...later, ...meta(5)], [], "After five commits there are <code>15</code> loose objects: 5 blobs, 5 trees and 5 commits.");
        push([...zipped, ...meta(5)], [], "Each loose object is zlib-compressed on its own, but the five blobs still repeat almost the same text. <code>git count-objects -v</code> reports <code>size: 80</code> KiB.");
        push(act([...zipped, ...meta(5)]), [], "Now you run <code>git gc</code>. It gathers all <code>15</code> objects and compares similar ones with each other.");
        push(act(zipped.slice(1)), [full, rest], "The largest blob is stored in full. In this test the file got <em>shorter</em> with each commit, so that is the oldest one, <code>1127304</code>: 6,473 bytes.");
        push([], [full, ...deltas, rest], "The other four blobs become <b>deltas</b> against it, <code>19</code> bytes each in the pack. The loose files are removed: <code>in-pack: 15</code>, <code>size-pack: 8</code> KiB.");
        push([], [full, ...deltas, rest, idx("is-act")], "Next to the <code>.pack</code> file Git writes an <code>.idx</code> file. It maps each object id to an offset, so Git does not read the pack from the start.");
        push([], [full, { ...deltas[0], cls: "is-act" }, ...deltas.slice(1), rest, idx("is-act")], "To read <code>ad5dee7</code>, Git looks up offset <code>7176</code>, reads the delta and applies it to <code>1127304</code>. You get the whole file back.");
        push([{ text: "new blob, tree, commit", cls: "is-act" }], [full, ...deltas, rest, idx("is-done")], "<b>Conclusion.</b> Snapshots in the model, deltas on disk. New work lands loose again and is packed later. <code>git count-objects -vH</code> shows both.");
        return frames;
    },
};

/* ---- 22. git rerere conflict resolution cache ---- */

VIZ["rerere-flow"] = {
    title: "git rerere — record once, replay automatically",
    legend: [["lg-out", "conflict"], ["lg-act", "recording / matching"], ["lg-done", "resolved"], ["lg-idle", "cached"]],
    build() {
        const frames = [];
        const push = (wt, cache, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "Working Tree (cfg.txt)", items: wt, empty: "clean" },
                    { title: ".git/rr-cache/", items: cache, empty: "empty" },
                ]),
                note,
            });

        push(
            [{ text: "port = 8080 (base)" }],
            [],
            "Start with <code>rerere.enabled = true</code>. The resolution cache <code>.git/rr-cache/</code> is empty."
        );
        push(
            [{ text: "<<<<<<< HEAD: 4000", cls: "is-out" }, { text: "||||||| base: 8080", cls: "is-cmp" }, { text: ">>>>>>> feat: 3000", cls: "is-out" }],
            [{ text: "preimage (hash 9f2a)", cls: "is-act" }],
            "Merge hits a conflict in <code>cfg.txt</code>. Git fingerprints the conflict markers and saves the <b>preimage</b> in <code>.git/rr-cache/9f2a/</code>."
        );
        push(
            [{ text: "port = 4000 (chosen)", cls: "is-done" }],
            [{ text: "preimage (hash 9f2a)" }, { text: "postimage (port = 4000)", cls: "is-act" }],
            "You resolve <code>cfg.txt</code>, run <code>git add</code> and commit. Git records your fix as the <b>postimage</b> for fingerprint <code>9f2a</code>."
        );
        push(
            [{ text: "<<<<<<< HEAD: 4000", cls: "is-out" }, { text: ">>>>>>> feat: 3000", cls: "is-out" }],
            [{ text: "9f2a: preimage MATCH!", cls: "is-act" }, { text: "postimage (port = 4000)" }],
            "Later, you abort &amp; retry or rebase onto a new base and hit the exact same conflict. Git hashes the conflict and finds <code>9f2a</code> in <code>rr-cache</code>."
        );
        push(
            [{ text: "port = 4000 (auto-applied)", cls: "is-done" }],
            [{ text: "9f2a: preimage → postimage", cls: "is-done" }],
            "<code>Resolved 'cfg.txt' using previous resolution.</code> Git replays your postimage automatically — zero manual editing."
        );
        push(
            [{ text: "port = 4000 (staged)", cls: "is-done" }],
            [{ text: "9f2a: cached", cls: "is-done" }],
            "<b>Conclusion.</b> <code>rerere</code> turns repeated rebase conflicts into a one-time fix; run <code>git rerere forget &lt;file&gt;</code> if you ever record a wrong resolution."
        );
        return frames;
    },
};

/* ---- 23. git worktree parallel checkouts ---- */

VIZ["worktrees-flow"] = {
    title: "git worktree — multiple working trees, one .git database",
    legend: [["lg-act", "active work"], ["lg-done", "safe / shared"], ["lg-cmp", "linked worktree"], ["lg-out", "refused"], ["lg-idle", "idle"]],
    build() {
        const frames = [];
        const push = (mainWt, store, hotfixWt, note, below = "") =>
            frames.push({
                stage: panesHTML([
                    { title: "/work/repo", items: mainWt, empty: "none" },
                    { title: "Shared .git (objects, refs)", items: store, empty: "none" },
                    { title: "/work/wt-hotfix", items: hotfixWt, empty: "not there" },
                ]) + (below ? belowHTML(below) : ""),
                note,
            });
        const head = { text: "HEAD → feat/refactor" };
        const dirty = [head, { text: "M billing.py" }, { text: "M parser.py" }];
        const refs = [{ text: "objects/" }, { text: "main" }, { text: "feat/refactor" }];
        const linked = [{ text: ".git file → gitdir", cls: "is-cmp" }, { text: "HEAD → hotfix/1", cls: "is-cmp" }];

        push([head, { text: "M billing.py", cls: "is-act" }, { text: "M parser.py", cls: "is-act" }], refs, [], "You are in the middle of a refactor with uncommitted changes. An urgent production bug must be fixed now.");
        push(dirty, refs, [], "Without worktrees you would <code>git stash</code>, switch, fix, switch back and <code>git stash pop</code>, or clone the repository a second time.", codeHTML(["git stash && git switch main    # disturbs your work", "git clone <url> ../copy         # second object database"]));
        push(dirty, [...refs, { text: "hotfix/1", cls: "is-act" }], [...linked, { text: "clean files of main", cls: "is-done" }], "<code>git worktree add -b hotfix/1 ../wt-hotfix main</code> creates the branch <code>hotfix/1</code> and checks it out in a new folder.", codeHTML(["$ git worktree add -b hotfix/1 ../wt-hotfix main", "Preparing worktree (new branch 'hotfix/1')"], { 0: "is-act" }));
        push(dirty, [...refs, { text: "hotfix/1" }, { text: "worktrees/wt-hotfix/", cls: "is-cmp" }], linked, "Inside the new folder, <code>.git</code> is a small file that points back. Each worktree has its own <code>HEAD</code> and index. Objects, branches and stashes are shared.", codeHTML(["$ cat ../wt-hotfix/.git", "gitdir: /work/repo/.git/worktrees/wt-hotfix"], { 1: "is-act" }));
        push(dirty, [...refs, { text: "hotfix/1" }], linked, "Git now knows two working trees. Ignored files such as <code>node_modules/</code> or <code>.env</code> are not copied, so set them up in the new folder.", codeHTML(["$ git worktree list", "/work/repo       [feat/refactor]", "/work/wt-hotfix  [hotfix/1]"], { 2: "is-act" }));
        push([head, { text: "M billing.py", cls: "is-done" }, { text: "M parser.py", cls: "is-done" }], [...refs, { text: "hotfix/1" }], [...linked, { text: "M checkout.py", cls: "is-act" }], "You fix the bug in <code>../wt-hotfix</code> and run the tests there. The unfinished files in <code>/work/repo</code> are not touched.");
        push(dirty, [...refs, { text: "new commit 9e1a", cls: "is-act" }, { text: "hotfix/1 → 9e1a", cls: "is-done" }], [...linked, { text: "clean after commit", cls: "is-done" }], "You commit in the hotfix folder. Commit <code>9e1a</code> goes into the shared store, so <code>/work/repo</code> can see it at once, with no push or pull between them.", codeHTML(["/work/repo$ git log --oneline -1 hotfix/1", "9e1a fix: null guard"], { 1: "is-done" }));
        push([head, { text: "M billing.py" }, { text: "M parser.py" }, { text: "switch hotfix/1", cls: "is-out" }], [...refs, { text: "hotfix/1 → 9e1a" }], linked, "One branch can be checked out in only one worktree. Git refuses the switch, so two folders never move the same branch.", codeHTML(["/work/repo$ git switch hotfix/1", "fatal: 'hotfix/1' is already used by worktree at '/work/wt-hotfix'"], { 1: "is-out" }));
        push(dirty, [...refs, { text: "hotfix/1 → 9e1a", cls: "is-done" }], [], "After <code>git push origin hotfix/1</code>, run <code>git worktree remove ../wt-hotfix</code>. The folder is gone, but the branch and its commit stay.", codeHTML(["$ git push origin hotfix/1", "$ git worktree remove ../wt-hotfix"], { 1: "is-done" }));
        push([{ ...head, cls: "is-act" }, { text: "M billing.py", cls: "is-done" }, { text: "M parser.py", cls: "is-done" }], [...refs, { text: "hotfix/1" }], [], "<b>Conclusion.</b> A worktree is a second working folder on the same repository. Use it to handle an urgent task or a review without stashing and without a second clone.");
        return frames;
    },
};

/* ---- 24. force-with-lease and the background fetch ---- */

VIZ["lease-race"] = {
    title: "--force-with-lease against a background fetch",
    legend: [["lg-act", "just moved"], ["lg-done", "safe"], ["lg-out", "in danger"], ["lg-idle", "unchanged"]],
    build() {
        const frames = [];
        const push = (local, tracking, server, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "feat (yours)", items: local },
                    { title: "origin/feat (your copy)", items: tracking },
                    { title: "feat on the server", items: server },
                ]),
                note,
            });

        push([{ text: "c3" }], [{ text: "c3" }], [{ text: "c3" }], "Your branch is pushed. All three places point to <code>c3</code>.");
        push([{ text: "c3'", cls: "is-act" }], [{ text: "c3" }], [{ text: "c3" }], "You rebase. Your branch now has the new commit <code>c3'</code>, so the next push must be a force-push.");
        push([{ text: "c3'" }], [{ text: "c3" }], [{ text: "c3" }, { text: "d4 by Bob", cls: "is-act" }], "At the same time Bob pushes <code>d4</code> to your branch. You do not know this.");
        push([{ text: "c3'" }], [{ text: "c3", cls: "is-act" }], [{ text: "c3" }, { text: "d4 by Bob", cls: "is-done" }], "<code>git push --force-with-lease</code> now asks the server: &lsquo;is <code>feat</code> still at <code>c3</code>?&rsquo; It is not. The push is rejected with <em>stale info</em>, and <code>d4</code> is safe.");
        push([{ text: "c3'" }], [{ text: "c3" }, { text: "d4 by Bob", cls: "is-act" }], [{ text: "c3" }, { text: "d4 by Bob" }], "Another day, the same race, but your IDE runs <code>git fetch</code> in the background. <code>origin/feat</code> silently moves to <code>d4</code>. You have still not looked at it.");
        push([{ text: "c3'" }], [{ text: "d4 by Bob" }], [{ text: "d4 by Bob", cls: "is-out" }], "Now the question is &lsquo;is <code>feat</code> still at <code>d4</code>?&rsquo; Yes, it is. The lease is satisfied, and the push would delete Bob's commit.");
        push([{ text: "reflog: c3, c3'", cls: "is-act" }], [{ text: "d4 by Bob", cls: "is-act" }], [{ text: "d4 by Bob", cls: "is-done" }], "<code>--force-if-includes</code> adds a second check: was <code>d4</code> ever part of your local branch? The reflog of <code>feat</code> knows only <code>c3</code> and <code>c3'</code>. Rejected: <em>remote ref updated since checkout</em>.");
        push([{ text: "c3' + d4'", cls: "is-done" }], [{ text: "c3' + d4'", cls: "is-done" }], [{ text: "c3' + d4'", cls: "is-done" }], "<b>Conclusion.</b> The lease protects against pushes that your computer has not seen; <code>--force-if-includes</code> protects against pushes that <em>you</em> have not seen. Use both, take <code>d4</code> into your branch, and push again.");
        return frames;
    },
};

/* ---- 25. Blobless partial clone ---- */

VIZ["partial-clone"] = {
    title: "Blobless clone: file contents arrive when you need them",
    legend: [["lg-act", "downloading"], ["lg-done", "on your disk"], ["lg-cmp", "only on the server"], ["lg-idle", "idle"]],
    build() {
        const frames = [];
        const names = ["f v1", "f v2", "f v3", "f v4 (HEAD)"];
        const push = (graph, blobs, cmd, note) =>
            frames.push({
                stage:
                    codeHTML([cmd], { 0: "is-act" }) +
                    panesHTML([
                        { title: "Commits and folder lists", items: [{ text: "4 commits", cls: graph }, { text: "their trees", cls: graph }] },
                        { title: "Contents of f on your disk", items: names.filter((n, i) => blobs[i]).map((n) => ({ text: n, cls: blobs[names.indexOf(n)] })), empty: "nothing yet" },
                        { title: "Contents only on the server", items: names.filter((n, i) => !blobs[i]).map((n) => ({ text: n, cls: "is-cmp" })), empty: "none" },
                    ]),
                note,
            });

        push("is-act", ["", "", "", ""], "git clone --filter=blob:none <url>", "The clone asks for all commits and all folder lists, but for no file contents. This part is small, also when the project is 20 years old.");
        push("is-done", ["", "", "", "is-act"], "(checkout at the end of the clone)", "To fill your folder, Git now downloads the contents of the newest versions, all in one request.");
        push("is-done", ["", "", "", "is-done"], "git log --oneline -- f", "The history of a file needs only commits and trees. It works offline and fast.");
        push("is-done", ["", "", "is-act", "is-done"], "git show HEAD~1:f", "An old version is missing, so Git fetches this one file and keeps it. You notice only a short pause.");
        push("is-done", ["is-act", "is-act", "is-done", "is-done"], "git blame f", "<code>blame</code> needs the old versions too. They are fetched one after another. For a file with 500 versions that means a long wait.");
        push("is-done", ["is-done", "is-done", "is-done", "is-done"], "git backfill", "<code>git backfill</code> (Git 2.49+) downloads the missing contents in large packages. Run it once before a day of history research, or before you travel.");
        push("is-done", ["is-done", "is-done", "is-done", "is-done"], "git blame f     # now without the network", "<b>Conclusion.</b> A blobless clone has the complete history and gets contents on demand. The clone is fast; commands that read old contents pay later, unless you fill the gap with <code>backfill</code>.");
        return frames;
    },
};

/* ---- 26. Stop tracking a file that is already committed ---- */

VIZ["untrack-ignored-file"] = {
    title: ".gitignore does not untrack: git rm --cached does",
    legend: [["lg-act", "just changed"], ["lg-cmp", "looked at"], ["lg-out", "removed / leaked"], ["lg-done", "kept / recorded"], ["lg-idle", "unchanged"]],
    build() {
        const frames = [];
        const it = (text, cls) => ({ text, cls });
        const push = (w, i, h, lines, marks, note, headTitle = "HEAD commit") =>
            frames.push({
                stage:
                    panesHTML([
                        { title: "Working tree", items: w },
                        { title: "Index", items: i },
                        { title: headTitle, items: h },
                    ]) + belowHTML(codeHTML(lines, marks)),
                note,
            });

        push(
            [it("app.py"), it(".env")], [it("app.py"), it(".env")], [it("app.py"), it(".env")],
            ["$ git status -s", "# no output: clean"], {},
            "Someone committed <code>.env</code> by mistake. It sits in all three trees, so for Git it is a <b>tracked</b> file like any other."
        );
        push(
            [it("app.py"), it(".env"), it(".gitignore  (.env)", "is-act")], [it("app.py"), it(".env")], [it("app.py"), it(".env")],
            ["$ echo '.env' >> .gitignore", "$ git status -s", "?? .gitignore"], { 2: "is-act" },
            "The obvious fix: add the pattern <code>.env</code> to <code>.gitignore</code>. It feels finished."
        );
        push(
            [it("app.py"), it(".env  (edited)", "is-act"), it(".gitignore  (.env)")], [it("app.py"), it(".env")], [it("app.py"), it(".env")],
            ["$ git status -s", " M .env", "?? .gitignore"], { 1: "is-out" },
            "You change a key in <code>.env</code>, and <code>git status</code> still reports it as modified. The ignore rule did nothing."
        );
        push(
            [it("app.py"), it(".env  (edited)"), it(".gitignore  (.env)")], [it("app.py"), it(".env", "is-cmp")], [it("app.py"), it(".env")],
            ["$ git ls-files .env", ".env"], { 1: "is-act" },
            "Why: Git looks in the <b>index</b> first. A path that is listed there is tracked, and ignore files are only asked about <em>untracked</em> paths. <code>git ls-files .env</code> proves that the index knows the file."
        );
        push(
            [it("app.py"), it(".env  (edited)", "is-done"), it(".gitignore  (.env)")], [it("app.py"), it(".env  removed", "is-out")], [it("app.py"), it(".env")],
            ["$ git rm --cached .env", "rm '.env'"], { 0: "is-act" },
            "<code>git rm --cached .env</code> takes the path out of the index. <code>--cached</code> means &ldquo;index only&rdquo;: the file on your disk stays exactly as it is."
        );
        push(
            [it("app.py"), it(".env  (ignored)", "is-ghost"), it(".gitignore  (.env)")], [it("app.py"), it(".gitignore", "is-act")], [it("app.py"), it(".env")],
            ["$ git add .gitignore", "$ git status -s", "D  .env", "A  .gitignore"], { 2: "is-out", 3: "is-cmp" },
            "Stage the ignore file too. <code>D</code> in the left column is a staged deletion. Note what is missing: no <code>?? .env</code> line. The file is untracked now, so the ignore rule finally applies."
        );
        push(
            [it("app.py"), it(".env  (ignored)", "is-ghost"), it(".gitignore  (.env)")], [it("app.py"), it(".gitignore")], [it("app.py", "is-done"), it(".gitignore", "is-done")],
            ["$ git commit -m \"chore: stop tracking .env\"", "[main d4e5f6a] chore: stop tracking .env", " 2 files changed, 1 insertion(+), 1 deletion(-)", " delete mode 100644 .env", " create mode 100644 .gitignore"], { 0: "is-act" },
            "Commit the removal together with the <code>.gitignore</code> change. The new snapshot has no <code>.env</code>. Warn your team: when they pull this commit, Git deletes <em>their</em> <code>.env</code> from disk, because for them it is a tracked file that was removed."
        );
        push(
            [it("app.py"), it(".env  (edited again)", "is-ghost"), it(".gitignore  (.env)")], [it("app.py"), it(".gitignore")], [it("app.py"), it(".gitignore")],
            ["$ git status -s", "# no output: clean", "$ git check-ignore -v .env", ".gitignore:1:.env\t.env"], { 3: "is-cmp" },
            "Edit <code>.env</code> again: <code>git status</code> stays silent. <code>git check-ignore -v .env</code> names the file and the line that ignores it: <code>.gitignore</code>, line 1."
        );
        push(
            [it("app.py"), it(".env  (ignored)", "is-ghost"), it(".gitignore  (.env)")], [it("app.py"), it(".gitignore")], [it("app.py"), it(".env  still here", "is-out")],
            ["$ git show HEAD~1:.env", "API_KEY=the-old-secret"], { 1: "is-out" },
            "One thing did not go away: the <b>older commit</b> still contains <code>.env</code>, and <code>git show HEAD~1:.env</code> prints it for anyone who has the repository. A secret that was committed once counts as leaked. Replace the key.",
            "HEAD~1 (old commit)"
        );
        push(
            [it("app.py"), it(".env  (ignored)", "is-ghost"), it(".gitignore  (.env)")], [it("app.py"), it(".gitignore")], [it("app.py"), it(".gitignore")],
            ["$ git rm --cached <file>      # 1. take it out of the index", "$ git add .gitignore           # 2. ignore it from now on", "$ git commit                   # 3. record both"], { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp" },
            "<b>Conclusion.</b> <code>.gitignore</code> only speaks about untracked files. To ignore a file that is already tracked, remove it from the index with <code>git rm --cached</code>, commit, and replace any secret it held, because history keeps the old copy."
        );
        return frames;
    },
};

/* ---- 27. Patch staging: one messy file, two clean commits ---- */

VIZ["add-p-staging"] = {
    title: "git add -p: one messy file, two clean commits",
    legend: [["lg-act", "the hunk Git asks about"], ["lg-done", "staged / committed"], ["lg-out", "skipped or thrown away"], ["lg-idle", "waiting on disk"]],
    build() {
        const frames = [];
        const it = (text, cls) => ({ text, cls });
        const FIX = "fix: hello world";
        const DBG = "print(\"DEBUG\")";
        const BYE = "new: def bye()";
        const push = (w, i, log, lines, marks, note) =>
            frames.push({
                stage:
                    panesHTML([
                        { title: "app.py on disk: hunks", items: w, empty: "no changes" },
                        { title: "Index: next commit", items: i, empty: "nothing staged" },
                        { title: "History", items: log },
                    ]) + belowHTML(codeHTML(lines, marks)),
                note,
            });
        const A1 = it("a1 init");
        const B2 = "b2 fix: greet the world";
        const C3 = "c3 feat: add bye()";

        push(
            [it(FIX), it(DBG), it(BYE)], [], [A1],
            ["$ git status -s", " M app.py"], {},
            "One file, three unrelated changes: a bug fix, a debug print you forgot, and the start of a new function. A <b>hunk</b> is one block of neighbouring changed lines. <code>git add .</code> would put all three into one commit."
        );
        push(
            [it(FIX, "is-act"), it(DBG), it(BYE)], [], [A1],
            ["$ git add -p app.py", "-print(\"hello\")", "+print(\"hello world\")", "(1/3) Stage this hunk [y,n,q,a,d,…,?]?"], { 1: "is-out", 2: "is-cmp", 3: "is-act" },
            "<code>git add -p app.py</code> shows the first hunk as a diff and waits. You decide hunk by hunk: <code>y</code> stage it, <code>n</code> skip it."
        );
        push(
            [it(FIX), it(DBG), it(BYE)], [it(FIX, "is-done")], [A1],
            ["(1/3) Stage this hunk [y,n,q,a,d,…,?]? y"], { 0: "is-cmp" },
            "<code>y</code>: only these lines are copied into the index. The file on disk does not change; the index now holds <code>app.py</code> with the fix and nothing else."
        );
        push(
            [it(FIX), it(DBG, "is-act"), it(BYE)], [it(FIX, "is-done")], [A1],
            ["+print(\"DEBUG\")", "(2/3) Stage this hunk [y,n,q,a,d,…,?]? n"], { 0: "is-cmp", 1: "is-out" },
            "Hunk 2 is the debug print. <code>n</code>: it stays on disk, unstaged. Had it been glued to the fix in one hunk, <code>s</code> would split the hunk, and <code>e</code> would let you edit it by hand."
        );
        push(
            [it(FIX), it(DBG), it(BYE, "is-act")], [it(FIX, "is-done")], [A1],
            ["+def bye():", "+    print(\"bye\")", "(3/3) Stage this hunk [y,n,q,a,d,…,?]? n"], { 0: "is-cmp", 1: "is-cmp", 2: "is-out" },
            "Hunk 3 is good code, but it belongs to a different commit. <code>n</code> again &mdash; not &ldquo;never&rdquo;, only &ldquo;not in this commit&rdquo;."
        );
        push(
            [it(FIX), it(DBG), it(BYE)], [it(FIX, "is-done")], [A1],
            ["$ git status -s", "MM app.py", "$ git diff --staged", "-print(\"hello\")", "+print(\"hello world\")"], { 1: "is-act", 3: "is-out", 4: "is-cmp" },
            "Check before you commit. <code>MM</code>: the same file is partly staged and partly not. <code>git diff --staged</code> shows exactly what goes in: the fix, and only the fix."
        );
        push(
            [it(DBG), it(BYE)], [], [A1, it(B2, "is-done")],
            ["$ git commit -m \"fix: greet the world\"", "[main b2] fix: greet the world", " 1 file changed, 1 insertion(+), 1 deletion(-)"], { 0: "is-act" },
            "<code>git commit</code> records the index as <code>b2</code>. The fix is no longer a change, so two hunks remain on disk."
        );
        push(
            [it(DBG, "is-out"), it(BYE)], [it(BYE, "is-done")], [A1, it(B2)],
            ["$ git add -p app.py", "(1/2) Stage this hunk [y,n,q,a,d,…,?]? n", "(2/2) Stage this hunk [y,n,q,a,d,…,?]? y"], { 1: "is-out", 2: "is-cmp" },
            "Second round: <code>n</code> for the debug print, <code>y</code> for <code>bye()</code>. Patch mode only walks files Git already tracks; a brand-new file needs <code>git add -N &lt;file&gt;</code> first."
        );
        push(
            [it(DBG)], [], [A1, it(B2), it(C3, "is-done")],
            ["$ git commit -m \"feat: add bye()\"", "[main c3] feat: add bye()", " 1 file changed, 2 insertions(+)"], { 0: "is-act" },
            "The second commit <code>c3</code> holds only the new function. Each commit can now be reviewed, reverted or cherry-picked on its own."
        );
        push(
            [it(DBG, "is-out")], [], [A1, it(B2), it(C3)],
            ["$ git restore -p app.py", "+print(\"DEBUG\")", "(1/1) Discard this hunk from worktree [y,n,q,a,d,…,?]? y"], { 0: "is-act", 1: "is-cmp", 2: "is-out" },
            "The same questions work in the other direction. <code>git restore -p</code> asks which hunks to <b>throw away</b> on disk: <code>y</code> removes the debug line for good."
        );
        push(
            [], [], [A1, it(B2, "is-done"), it(C3, "is-done")],
            ["$ git status -s", "# no output: clean", "$ git log --oneline -n 2", "c3 feat: add bye()", "b2 fix: greet the world"], { 3: "is-cmp", 4: "is-cmp" },
            "<b>Conclusion.</b> One messy file became two commits that each do one thing, and the debug line reached neither. Stage by hunk with <code>git add -p</code>, check with <code>git diff --staged</code>, then commit."
        );
        return frames;
    },
};

/* ---- Tags: a fixed name on one commit ---- */

VIZ["tag-release"] = {
    title: "Release v1.0.0: the branch moves, the tag stays",
    legend: [["lg-act", "just changed"], ["lg-done", "tagged release"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 190;
        const push = (o, local, remote, note) => {
            const commits = [{ id: "C1", x: 140, y: 100 }, { id: "C2", x: 320, y: 100, state: o.tag ? "n-done" : "n-idle" }];
            const edges = [["C2", "C1"]];
            if (o.c3) {
                commits.push({ id: "C3", x: 500, y: 100, state: o.c3 });
                edges.push(["C3", "C2"]);
            }
            const refs = [{ at: o.main, label: "main", state: o.mainState, dy: 36 }];
            if (o.tag) refs.push({ at: "C2", label: "v1.0.0", state: o.tag, dy: -58 });
            frames.push({
                stage:
                    dagHTML(W, H, commits, edges, refs) +
                    belowHTML(panesHTML([
                        { title: "your repository", items: local, empty: "no tags" },
                        { title: "origin (server)", items: remote, empty: "no tags" },
                    ])),
                note,
            });
        };
        const obj = { text: "tag object: tagger, message", cls: "is-done" };
        const ref = { text: "refs/tags/v1.0.0", cls: "is-done" };

        push({ main: "C2" }, [], [], "<code>main</code> points at commit <code>C2</code>. This is the code you want to ship as <code>v1.0.0</code>.");
        push({ main: "C2", tag: "n-act" }, [{ ...obj, cls: "is-act" }], [], "<code>git tag -a v1.0.0 -m \"Release v1.0.0\"</code> first writes a <b>tag object</b>. It records the target commit, the tagger, the date and the message.");
        push({ main: "C2", tag: "n-act" }, [obj, { ...ref, cls: "is-act" }], [], "Then it writes the ref <code>refs/tags/v1.0.0</code>, which holds the id of that tag object. A lightweight tag would skip the object and point straight at <code>C2</code>.");
        push({ main: "C3", c3: "n-act", mainState: "n-act", tag: "n-done" }, [obj, ref], [], "You keep working. A new commit <code>C3</code> moves <code>main</code> forward. The tag does <b>not</b> move: <code>v1.0.0</code> still means <code>C2</code>.");
        push({ main: "C3", c3: "n-idle", tag: "n-done" }, [obj, ref], [{ text: "main at C3", cls: "is-act" }], "<code>git push origin main</code> sends the commits. The tag is <b>not</b> sent, so the server has no <code>v1.0.0</code> yet.");
        push({ main: "C3", c3: "n-idle", tag: "n-done" }, [obj, ref], [{ text: "main at C3" }, { text: "refs/tags/v1.0.0 (new tag)", cls: "is-act" }], "<code>git push origin v1.0.0</code> sends the tag ref and its tag object. Now teammates and CI can build exactly this release.");
        push({ main: "C3", c3: "n-idle", tag: "n-done" }, [obj, ref], [{ text: "main at C3" }, { text: "refs/tags/v1.0.0", cls: "is-done" }], "<code>git describe C3</code> looks back for the nearest annotated tag and prints a name like <code>v1.0.0-1-g&lt;hash&gt;</code>: one commit after <code>v1.0.0</code>.");
        push({ main: "C3", c3: "n-idle", tag: "n-act" }, [obj, { text: "v1.0.0 moved to C3 with -f", cls: "is-out" }], [{ text: "main at C3" }, { text: "v1.0.0: rejected (already exists)", cls: "is-out" }], "Trying to move the tag (<code>git tag -f</code>) and push it again fails: <code>already exists</code>. A forced push would leave other clones with the old tag.");
        push({ main: "C3", c3: "n-done", tag: "n-done" }, [obj, ref, { text: "bug fix: tag v1.0.1", cls: "is-done" }], [{ text: "main at C3" }, ref], "<b>Conclusion.</b> A branch follows new commits, a tag stays on one. Push tags explicitly, and fix a bad release with a new version such as <code>v1.0.1</code>.");
        return frames;
    },
};

/* ---- Inside .git/: which files change on add and commit ---- */

VIZ["git-dir-writes"] = {
    title: "What git add and git commit write inside .git/",
    legend: [["lg-act", "written now"], ["lg-done", "already written"], ["lg-idle", "unchanged"]],
    build() {
        const frames = [];
        const files = ["HEAD", "index", "objects/", "refs/heads/main", "logs/", "COMMIT_EDITMSG"];
        const state = {
            "HEAD": "ref: refs/heads/main",
            "index": "src/app.py -> old blob",
            "objects/": "older objects",
            "refs/heads/main": "old commit id",
            "logs/": "older moves",
            "COMMIT_EDITMSG": "last message",
        };
        const written = new Set();
        const push = (cmd, changes, note) => {
            Object.assign(state, changes);
            const now = Object.keys(changes);
            const rows = files.map((f) => [f, state[f]]);
            const marks = {};
            files.forEach((f, r) => {
                const cls = now.includes(f) ? "is-act" : written.has(f) ? "is-done" : "";
                if (cls) marks[`${r},0`] = marks[`${r},1`] = cls;
            });
            now.forEach((f) => written.add(f));
            frames.push({ stage: codeHTML([`$ ${cmd}`]) + belowHTML(dataGridHTML(rows, marks)), note });
        };

        push("edit src/app.py", {}, "You edit <code>src/app.py</code>. Only the working tree changes. Nothing inside <code>.git/</code> is touched.");
        push("git add src/app.py", { "objects/": "+ new blob" }, "<code>git add</code> compresses the file contents and writes a new <b>blob</b> into <code>objects/</code>.");
        push("git add src/app.py", { "index": "src/app.py -> new blob" }, "It then updates the <code>index</code>. Git writes <code>index.lock</code> first and renames it, so a reader never sees half a file.");
        push("git commit -m \"fix tax\"", { "COMMIT_EDITMSG": "fix tax" }, "<code>git commit</code> saves the message in <code>COMMIT_EDITMSG</code>.");
        push("git commit -m \"fix tax\"", { "objects/": "+ blob + trees" }, "Git turns the index into <b>tree</b> objects: one for <code>src/</code> and one for the root.");
        push("git commit -m \"fix tax\"", { "objects/": "+ blob + trees + commit" }, "It writes the <b>commit</b> object with the root tree id, the old commit as parent, author and message. No ref points to it yet.");
        push("git commit -m \"fix tax\"", { "refs/heads/main": "new commit id" }, "Git reads <code>HEAD</code>, finds <code>refs/heads/main</code> and moves that ref to the new commit. <code>HEAD</code> itself does not change.");
        push("git commit -m \"fix tax\"", { "logs/": "+ old id -> new id" }, "The move is added to <code>logs/</code>. This is the reflog that can bring the old value back.");
        push("git log -1", {}, "<b>Conclusion.</b> A command is a few small file writes in <code>.git/</code>: objects first, the pointer last. If it stops halfway, the ref still names the old, complete commit.");
        return frames;
    },
};

/* ---- Blob: from file bytes to a path on disk ---- */

VIZ["blob-hash-steps"] = {
    title: "From file contents to .git/objects/11/b15b1a...",
    legend: [["lg-act", "this step"], ["lg-idle", "earlier step"], ["lg-out", "mismatch"]],
    build() {
        const frames = [];
        const id = "11b15b1a4584b08fa423a57964bdbf018b0da0d5";
        const lines = [
            "contents : print(\"hello\")\\n",
            "size     : 15 bytes",
            "header   : blob 15\\0",
            "hashed   : blob 15\\0print(\"hello\")\\n",
            "object id: " + id,
            "stored   : zlib(header + contents)",
            "path     : .git/objects/11/" + id.slice(2),
        ];
        const push = (shown, act, note, out = {}) => {
            const marks = {};
            for (let i = 0; i < shown; i += 1) marks[i] = "is-done";
            act.forEach((i) => (marks[i] = "is-act"));
            Object.assign(marks, out);
            frames.push({ stage: codeHTML(lines.slice(0, shown), marks), note });
        };

        push(1, [0], "Start with the bytes of <code>src/app.py</code>. The file name and its permissions are not part of a blob.");
        push(2, [1], "Count the bytes: <code>print(\"hello\")</code> is 14 and the newline makes <code>15</code>.");
        push(3, [2], "Build the header: the type <code>blob</code>, a space, the length <code>15</code> and one NUL byte <code>\\0</code>.");
        push(4, [3], "Put the header in front of the contents. These joined bytes are what Git hashes.");
        push(5, [4], "SHA-1 of those bytes gives 40 hex characters: <code>11b15b1a...</code>. <code>git hash-object src/app.py</code> prints the same id.");
        push(6, [5], "zlib compresses header and contents. The id was computed <b>before</b> compression.");
        push(7, [6], "The first 2 characters <code>11</code> name the folder. The other 38 name the file.");
        push(7, [], "A second file with the same 15 bytes produces the same id. The object already exists, so Git writes nothing new.");
        push(7, [], "If one byte of the stored object is damaged, its hash no longer fits the name. <code>git fsck --full</code> reports the object as corrupt.", { 4: "is-out", 6: "is-out" });
        push(7, [4], "<b>Conclusion.</b> The id is a hash of type, size and contents. Same contents give one object, and any change gives a new id.");
        return frames;
    },
};

/* ---- Revert a merge, then bring the branch back ---- */

VIZ["revert-merge-return"] = {
    title: "Revert a merge, then merge the fixed branch again",
    legend: [["lg-act", "just created"], ["lg-done", "content is in main"], ["lg-out", "content undone"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 250;
        const all = {
            A: { x: 60, y: 160 },
            M: { x: 210, y: 160, hash: "5cff888" },
            R: { x: 320, y: 160, hash: "479858e" },
            R2: { x: 440, y: 160, hash: "c96421f" },
            M2: { x: 570, y: 160, hash: "new merge" },
            F1: { x: 120, y: 80 },
            F2: { x: 380, y: 80 },
        };
        const links = [["M", "A"], ["M", "F1"], ["R", "M"], ["R2", "R"], ["M2", "R2"], ["M2", "F2"], ["F1", "A"], ["F2", "F1"]];
        const push = (states, main, feat, note) => {
            const commits = Object.keys(states).map((id) => ({ id, x: all[id].x, y: all[id].y, state: states[id] }));
            const edges = links.filter(([c, p]) => states[c] && states[p]);
            const caps = commits.map((c) => (all[c.id].hash ? capHTML(c.x, c.y > 100 ? c.y + 34 : c.y - 30, all[c.id].hash) : "")).join("");
            const refs = [
                { at: main, label: "main", state: "n-idle", dy: 46 },
                { at: feat, label: "feat/payments", state: "n-idle", dy: -66 },
            ];
            frames.push({ stage: dagHTML(W, H, commits, edges, refs, caps), note });
        };

        push({ A: "n-idle", F1: "n-idle" }, "A", "F1", "<code>feat/payments</code> has a commit <code>F1</code> that is not yet in <code>main</code>.");
        push({ A: "n-idle", F1: "n-done", M: "n-act" }, "M", "F1", "You merge it. The merge commit <code>M</code> has two parents: <code>A</code> (first) and <code>F1</code> (second).");
        push({ A: "n-idle", F1: "n-out", M: "n-idle", R: "n-act" }, "R", "F1", "A bug appears. <code>git revert -m 1 5cff888</code> adds commit <code>R</code>, which removes the changes of <code>F1</code> from the files.");
        push({ A: "n-idle", F1: "n-out", M: "n-idle", R: "n-idle" }, "R", "F1", "The content is gone, but the history is not: <code>F1</code> is still an ancestor of <code>main</code>. Git treats it as already merged.");
        push({ A: "n-idle", F1: "n-out", M: "n-idle", R: "n-idle", F2: "n-act" }, "R", "F2", "Two days later you fix the bug on the branch with a new commit <code>F2</code>.");
        push({ A: "n-idle", F1: "n-out", M: "n-idle", R: "n-idle", F2: "n-cmp" }, "R", "F2", "If you merged now, only <code>F2</code> would arrive. The work from <code>F1</code> would stay missing.");
        push({ A: "n-idle", F1: "n-done", M: "n-idle", R: "n-idle", R2: "n-act", F2: "n-idle" }, "R2", "F2", "So revert the revert first: <code>git revert 479858e</code> creates <code>R2</code>. The changes of <code>F1</code> are back.");
        push({ A: "n-idle", F1: "n-done", M: "n-idle", R: "n-idle", R2: "n-idle", F2: "n-done", M2: "n-act" }, "M2", "F2", "<code>git merge feat/payments</code> now brings only <code>F2</code>, on top of the restored <code>F1</code>.");
        push({ A: "n-done", F1: "n-done", M: "n-done", R: "n-idle", R2: "n-done", F2: "n-done", M2: "n-done" }, "M2", "F2", "<b>Conclusion.</b> Reverting a merge undoes files, not history. To bring the branch back: revert the revert, then merge the new commits.");
        return frames;
    },
};

/* ---- Which ignore rule wins ---- */

VIZ["ignore-lookup"] = {
    title: "Why is logs/keep.log not ignored?",
    legend: [["lg-act", "being checked"], ["lg-done", "decides"], ["lg-out", "blocked"], ["lg-idle", "matches, but overruled"]],
    build() {
        const frames = [];
        const lines = [
            "command line patterns        (none here)",
            "logs/.gitignore      line 1: !keep.log",
            ".gitignore (root)    line 1: *.log",
            ".git/info/exclude            (no match)",
            "core.excludesFile            (no match)",
        ];
        const push = (path, src, marks, note) =>
            frames.push({ stage: codeHTML([`path: ${path}`]) + belowHTML(codeHTML(src, marks)), note });

        push("logs/keep.log (untracked)", lines, {}, "Is <code>logs/keep.log</code> ignored? Git asks its rule sources from highest to lowest priority.");
        push("logs/keep.log (untracked)", lines, { 0: "is-act" }, "First the command line. Only a few commands accept patterns there, and here there are none.");
        push("logs/keep.log (untracked)", lines, { 1: "is-act" }, "Next the <code>.gitignore</code> closest to the file: <code>logs/.gitignore</code>. Its line <code>!keep.log</code> matches.");
        push("logs/keep.log (untracked)", lines, { 1: "is-cmp", 2: "is-done" }, "The root rule <code>*.log</code> also matches, but it has lower priority. The first source with a match decides.");
        push("logs/keep.log (untracked)", lines, { 1: "is-cmp", 2: "is-done" }, "Result: <b>not ignored</b>, because the deciding rule starts with <code>!</code>. <code>git check-ignore -v</code> shows which rule matched.");
        push("logs/debug.log (untracked)", lines, { 1: "is-act" }, "Now try <code>logs/debug.log</code>. The nearest file only names <code>keep.log</code>, so it has no match.");
        push("logs/debug.log (untracked)", lines, { 2: "is-cmp" }, "The search walks up to the root. <code>*.log</code> matches, so <code>debug.log</code> is <b>ignored</b>. The sources below are not needed.");
        const dist = [".gitignore  line 1: dist/", ".gitignore  line 2: !dist/README.md"];
        push("dist/README.md", dist, { 0: "is-out" }, "A special case. <code>dist/</code> ignores the whole folder, so Git never looks inside it. The <code>!</code> line is never applied.");
        push("dist/README.md", [".gitignore  line 1: dist/*", ".gitignore  line 2: !dist/README.md"], { 1: "is-cmp" }, "With <code>dist/*</code> Git opens the folder and tests each file. The last matching line wins, so <code>README.md</code> is kept.");
        push("logs/keep.log (untracked)", lines, { 1: "is-cmp" }, "<b>Conclusion.</b> The nearest matching rule wins, and inside one file the last match wins. You cannot re-include a file below an ignored folder.");
        return frames;
    },
};

/* ---- Revision ranges as set subtraction ---- */

VIZ["range-walk"] = {
    title: "How git log main..feat/rate picks commits",
    legend: [["lg-act", "walking"], ["lg-done", "printed"], ["lg-out", "excluded"], ["lg-cmp", "same patch"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 260;
        const pos = { e82: [90, 130], a5e: [280, 190], ed1: [470, 190], "416": [280, 70], "58c": [470, 70] };
        const links = [["a5e", "e82"], ["ed1", "a5e"], ["416", "e82"], ["58c", "416"]];
        const push = (cmd, st, note) => {
            const commits = Object.keys(pos).map((id) => ({ id, x: pos[id][0], y: pos[id][1], state: st[id] || "n-idle" }));
            const refs = [
                { at: "58c", label: "feat/rate", dy: -58 },
                { at: "ed1", label: "main", dy: 34 },
            ];
            frames.push({ stage: codeHTML([`$ git log ${cmd}`]) + belowHTML(dagHTML(W, H, commits, links, refs)), note });
        };

        push("main..feat/rate", {}, "<code>main</code> and <code>feat/rate</code> split at <code>e82</code>. <code>ed1</code> and <code>58c</code> are the same test commit, one a cherry-picked copy.");
        push("main..feat/rate", { "58c": "n-act" }, "<code>A..B</code> starts at the tip of <code>B</code>, here <code>58c</code>, and follows parent links.");
        push("main..feat/rate", { "58c": "n-act", "416": "n-act", e82: "n-act" }, "Everything reachable from <code>feat/rate</code> is a candidate: <code>58c</code>, <code>416</code> and <code>e82</code>.");
        push("main..feat/rate", { "58c": "n-act", "416": "n-act", ed1: "n-out", a5e: "n-out", e82: "n-out" }, "Then Git removes all that is reachable from <code>main</code>: <code>ed1</code>, <code>a5e</code> and the shared <code>e82</code>.");
        push("main..feat/rate", { "58c": "n-done", "416": "n-done", ed1: "n-out", a5e: "n-out", e82: "n-out" }, "Result: <code>58c</code> and <code>416</code>. These are the commits on <code>feat/rate</code> that <code>main</code> does not have.");
        push("--left-right main...feat/rate", { "58c": "n-done", "416": "n-done", ed1: "n-done", a5e: "n-done", e82: "n-out" }, "Three dots keep what is reachable from <b>either</b> tip, but not from both. Only the shared <code>e82</code> drops out.");
        push("--left-right main...feat/rate", { "58c": "n-done", "416": "n-done", ed1: "n-act", a5e: "n-act", e82: "n-out" }, "<code>--left-right</code> marks each one: <code>&lt;</code> for <code>ed1</code> and <code>a5e</code> (main), <code>&gt;</code> for <code>58c</code> and <code>416</code> (feat/rate).");
        push("--left-right --cherry-pick main...feat/rate", { ed1: "n-cmp", "58c": "n-cmp", "416": "n-act", a5e: "n-act", e82: "n-out" }, "<code>--cherry-pick</code> compares the patches. <code>ed1</code> and <code>58c</code> make the same change, although their hashes differ.");
        push("--left-right --cherry-pick main...feat/rate", { ed1: "n-out", "58c": "n-out", "416": "n-done", a5e: "n-done", e82: "n-out" }, "Both copies are hidden. What is left is the real difference: <code>a5e</code> on <code>main</code> and <code>416</code> on <code>feat/rate</code>.");
        push("main..feat/rate", { "58c": "n-done", "416": "n-done", ed1: "n-out", a5e: "n-out", e82: "n-out" }, "<b>Conclusion.</b> A range is set arithmetic on reachable commits. <code>..</code> means in B and not in A. <code>...</code> means in one side only.");
        return frames;
    },
};

/* ---- range-diff: compare two versions of a branch ---- */

VIZ["range-diff-pairing"] = {
    title: "git range-diff: compare version 1 and version 2 of a branch",
    legend: [["lg-act", "being compared"], ["lg-done", "v2"], ["lg-out", "v1 only"]],
    build() {
        const frames = [];
        const old = "4160422 feat: raise rate to 20%";
        const neu = "9d8a1c3 feat: raise rate to 20%";
        const push = (left, right, out, marks, note) =>
            frames.push({
                stage:
                    panesHTML([
                        { title: "v1: origin/main..origin/feat/rate", items: left, empty: "not read yet" },
                        { title: "v2: main..feat/rate", items: right, empty: "not read yet" },
                    ]) + (out.length ? belowHTML(codeHTML(out, marks)) : ""),
                note,
            });
        const l = (cls) => [{ text: old, cls }];
        const r = (cls) => [{ text: neu, cls }];
        const p1 = ["patch v1:  + return x * 0.2"];
        const p2 = [...p1, "patch v2:  + return round(x * 0.2, 2)"];
        const res = [
            "1:  4160422 ! 1:  9d8a1c3 feat: raise rate to 20%",
            "      def tax(x):",
            "     -    return x * 0.1",
            "    -+    return x * 0.2",
            "    ++    return round(x * 0.2, 2)",
        ];

        push([], [], [], {}, "You rebased <code>feat/rate</code> and fixed a review comment. The reviewer wants to see only what changed since version 1.");
        push(l("is-act"), [], [], {}, "Git reads the first range: the commits of the old branch that are not in the old <code>main</code>.");
        push(l(), r("is-act"), [], {}, "Then it reads the second range. The commit has a new hash, <code>9d8a1c3</code>, because it was rewritten.");
        push(l("is-act"), r("is-act"), p1, { 0: "is-act" }, "Hashes cannot pair them, so Git compares the <b>patches</b>: the changes each commit makes.");
        push(l("is-act"), r("is-act"), p2, { 1: "is-act" }, "The two patches are similar enough to be a pair: commit <code>1</code> of v1 is commit <code>1</code> of v2.");
        push(l(), r(), res.slice(0, 1), { 0: "is-act" }, "The patches are not identical, so the pair gets <code>!</code>. An unchanged commit would get <code>=</code>.");
        push(l(), r(), res.slice(0, 3), { 2: "is-done" }, "A diff of the two diffs follows. The line removing <code>x * 0.1</code> is the same in both versions, so its first column is empty.");
        push(l("is-out"), r(), res.slice(0, 4), { 3: "is-out" }, "<code>-+</code> means: an added line (<code>+</code>) that only version 1 had (<code>-</code>).");
        push(l(), r("is-done"), res, { 3: "is-out", 4: "is-cmp" }, "<code>++</code> means: an added line that only version 2 has. It replaced the old one.");
        push(l("is-done"), r("is-done"), res, { 3: "is-out", 4: "is-cmp" }, "<b>Conclusion.</b> <code>range-diff</code> pairs commits by their patches, then shows how each patch changed. Run it before you force-push a rebased branch.");
        return frames;
    },
};

/* ---- blame: walking back to the real author ---- */

VIZ["blame-walk"] = {
    title: "git blame: looking through a reformatting commit",
    legend: [["lg-act", "looking here"], ["lg-done", "real origin"], ["lg-idle", "formatting only"]],
    build() {
        const frames = [];
        const hist = [
            "f0a1b2c  style: reformat     (only indentation changed)",
            "4160422  feat: raise rate to 20%",
            "e82015d  init: tax calc",
        ];
        const push = (cmd, code, marks, note) =>
            frames.push({ stage: codeHTML([`$ ${cmd}`, code]) + belowHTML(codeHTML(hist, marks)), note });
        const plain = "git blame src/tax.py";
        const w = "git blame -w src/tax.py";
        const two = "2) return x * 0.2";
        const one = "1) def tax(x):";

        push(plain, two, {}, "Question: who decided that the rate is <code>0.2</code>? The history of <code>src/tax.py</code> has three commits.");
        push(plain, two, { 0: "is-act" }, "<code>git blame</code> starts at the newest version. Did <code>f0a1b2c</code> change line 2? Yes, its indentation changed.");
        push(plain, `f0a1b2c  ${two}`, { 0: "is-done" }, "So plain blame names <code>f0a1b2c</code>. That is the formatting commit, not the answer you want.");
        push(w, two, { 0: "is-act" }, "<code>-w</code> ignores whitespace. Without it, line 2 is equal before and after <code>f0a1b2c</code>.");
        push(w, two, { 0: "is-done", 1: "is-act" }, "Blame passes the line to the parent commit. <code>4160422</code> changed <code>0.1</code> into <code>0.2</code>: a real change.");
        push(w, `4160422  ${two}`, { 0: "is-done", 1: "is-cmp" }, "Line 2 is assigned to <code>4160422</code>. Its message explains the change.");
        push(w, one, { 0: "is-done", 1: "is-act" }, "Now line 1. <code>4160422</code> did not touch <code>def tax(x):</code>, so blame keeps walking back.");
        push(w, `^e82015d  ${one}`, { 0: "is-done", 2: "is-cmp" }, "The line was born in <code>e82015d</code>. The <code>^</code> marks the oldest commit that blame reached.");
        push("cat .git-blame-ignore-revs", "full hash of f0a1b2c", { 0: "is-done" }, "A formatter often changes more than spaces. List the full hash in <code>.git-blame-ignore-revs</code> and blame skips that commit.");
        push("git blame -w -C -C -C src/tax.py", `4160422  ${two}`, { 0: "is-done", 1: "is-cmp" }, "<b>Conclusion.</b> Blame walks each line back to the commit that last changed it. <code>-w</code> skips whitespace edits, <code>-C</code> follows code moved from other files.");
        return frames;
    },
};

/* ---- reset --hard and git clean: which files survive ---- */

VIZ["reset-vs-clean"] = {
    title: "reset --hard and git clean remove different files",
    legend: [["lg-act", "edited or staged"], ["lg-cmp", "untracked / ignored"], ["lg-done", "matches HEAD"], ["lg-out", "deleted"]],
    build() {
        const frames = [];
        const app = { text: "app.js  edited", cls: "is-act" };
        const appOk = { text: "app.js  = HEAD", cls: "is-done" };
        const junk = { text: "junk.tmp  untracked", cls: "is-cmp" };
        const dist = { text: "dist/  untracked", cls: "is-cmp" };
        const env = { text: ".env  ignored", cls: "is-cmp" };
        const push = (wt, index, note, cmd) =>
            frames.push({
                stage:
                    panesHTML([
                        { title: "Working tree", items: wt },
                        { title: "Index", items: index },
                        { title: "HEAD", items: ["app.js v1"] },
                    ]) + belowHTML(codeHTML([cmd || "$ git status"], { 0: "is-act" })),
                note,
            });
        const idxEdit = [{ text: "app.js v2", cls: "is-act" }];
        const idxOk = [{ text: "app.js v1", cls: "is-done" }];

        push([app, junk, dist, env], idxEdit, "Four kinds of files: <code>app.js</code> has a staged edit, <code>junk.tmp</code> and <code>dist/</code> are untracked, and <code>.env</code> is ignored by <code>.gitignore</code>.");
        push([app, junk, dist, env], idxOk, "First, a path reset: <code>git reset HEAD -- app.js</code> copies <code>app.js</code> from <code>HEAD</code> into the index only. The branch does not move and your edit stays on disk.", "$ git reset HEAD -- app.js");
        push([appOk, junk, dist, env], idxOk, "<code>git reset --hard</code> makes the index and every tracked file match <code>HEAD</code>. The edit in <code>app.js</code> is gone for good.", "$ git reset --hard");
        push([appOk, junk, dist, env], idxOk, "But <code>junk.tmp</code>, <code>dist/</code> and <code>.env</code> are still there. No snapshot contains them, so <code>reset</code> does not touch them here.", "$ git status --short   ->   ?? dist/   ?? junk.tmp");
        push([appOk, junk, dist, env], idxOk, "Before deleting, do a dry run. <code>git clean -nd</code> only lists <code>dist/</code> and <code>junk.tmp</code>. Nothing is removed yet.", "$ git clean -nd");
        push([appOk, { text: "junk.tmp  would go", cls: "is-act" }, { text: "dist/  would go", cls: "is-act" }, env], idxOk, "Read that list. The <code>-d</code> flag is why the folder <code>dist/</code> is included. <code>.env</code> is not listed because ignored files are skipped.", "Would remove dist/   Would remove junk.tmp");
        push([appOk, { text: "junk.tmp  deleted", cls: "is-out" }, { text: "dist/  deleted", cls: "is-out" }, env], idxOk, "<code>git clean -fd</code> deletes them. Git never stored these files, so there is no reflog or object to bring them back.", "$ git clean -fd");
        push([appOk, { text: ".env  would go too", cls: "is-out" }], idxOk, "Danger: adding <code>-x</code> also removes ignored files. <code>git clean -ndx</code> would now show <code>.env</code>, your local secrets.", "$ git clean -ndx   ->   Would remove .env");
        push([appOk, env], idxOk, "<b>Conclusion.</b> <code>reset --hard</code> restores tracked files; <code>git clean</code> removes untracked ones. Run <code>-n</code> first, and add <code>-x</code> only when you really want ignored files gone.", "$ git status   ->   working tree clean");
        return frames;
    },
};

/* ---- ort, -X ours/theirs, -s ours, --squash on the same two branches ---- */

VIZ["merge-options"] = {
    title: "One pair of branches, four ways to merge",
    legend: [["lg-act", "conflict"], ["lg-done", "taken into the result"], ["lg-out", "thrown away"], ["lg-cmp", "compared"]],
    build() {
        const frames = [];
        const push = (base, ours, theirs, result, note, cmd) =>
            frames.push({
                stage:
                    panesHTML([
                        { title: "Merge base", items: base },
                        { title: "main (ours)", items: ours },
                        { title: "feat/a (theirs)", items: theirs },
                        { title: "Result", items: result, empty: "not built yet" },
                    ]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
                note,
            });
        const b = ["port=80"];
        const o = ["port=8080"];
        const t = ["port=3000", "log.js (new)"];

        push(b, o, t, [], "<code>main</code> changed the port to <code>8080</code>. <code>feat/a</code> changed it to <code>3000</code> and also added <code>log.js</code>.", "$ git merge feat/a");
        push([{ text: "port=80", cls: "is-cmp" }], [{ text: "port=8080", cls: "is-cmp" }], [{ text: "port=3000", cls: "is-cmp" }, "log.js (new)"], [], "The default <code>ort</code> strategy compares each side with the merge base. Both sides changed the same line, so it cannot choose.", "$ git merge-base main feat/a");
        push(b, o, t, [{ text: "port: CONFLICT", cls: "is-act" }, { text: "log.js", cls: "is-done" }], "Plain merge: <code>log.js</code> comes in cleanly, the port line is a conflict. Git stops and waits for you.", "CONFLICT (content): Merge conflict");
        push(b, [{ text: "port=8080", cls: "is-done" }], [{ text: "port=3000", cls: "is-out" }, { text: "log.js (new)", cls: "is-done" }], [{ text: "port=8080", cls: "is-done" }, { text: "log.js", cls: "is-done" }], "<code>-X ours</code> is an option of <code>ort</code>. It breaks only the tie in our favor. <code>log.js</code> is still merged.", "$ git merge -X ours feat/a");
        push(b, [{ text: "port=8080", cls: "is-out" }], [{ text: "port=3000", cls: "is-done" }, { text: "log.js (new)", cls: "is-done" }], [{ text: "port=3000", cls: "is-done" }, { text: "log.js", cls: "is-done" }], "<code>-X theirs</code> is the mirror case: the conflicting line comes from <code>feat/a</code>.", "$ git merge -X theirs feat/a");
        push(b, [{ text: "port=8080", cls: "is-done" }], [{ text: "port=3000", cls: "is-out" }, { text: "log.js (new)", cls: "is-out" }], [{ text: "port=8080", cls: "is-done" }], "<code>-s ours</code> is a different <em>strategy</em>. It ignores <b>every</b> change from <code>feat/a</code>, even <code>log.js</code>, which did not conflict.", "$ git merge -s ours feat/a");
        push(b, o, t, [{ text: "port=8080", cls: "is-done" }, { text: "parents: main + feat/a", cls: "is-cmp" }], "Yet the <code>-s ours</code> commit has two parents. Git now believes <code>feat/a</code> is merged and will not bring its changes later.", "$ git log --oneline --graph");
        push(b, o, t, [{ text: "port=3000", cls: "is-done" }, { text: "log.js", cls: "is-done" }, { text: "parents: main only", cls: "is-act" }], "<code>--squash</code> with <code>-X theirs</code> stages the same files, but your commit has only one parent. Git forgets that <code>feat/a</code> was merged.", "$ git merge --squash -X theirs feat/a");
        push(b, o, t, [{ text: "-X: tie breaker", cls: "is-done" }, { text: "-s: whole strategy", cls: "is-act" }], "<b>Conclusion.</b> <code>-X ours</code> decides conflicting lines only. <code>-s ours</code> throws the other branch away. After <code>--squash</code>, delete the source branch.", "-X = option of ort    -s = choose strategy");
        return frames;
    },
};

/* ---- format-patch then am: a commit travels as a file ---- */

VIZ["patch-am-flow"] = {
    title: "A commit travels as a file: format-patch, then am",
    legend: [["lg-act", "in this step"], ["lg-done", "commit created"], ["lg-cmp", "compared"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const push = (mine, file, theirs, note, cmd) =>
            frames.push({
                stage:
                    panesHTML([
                        { title: "Your repo", items: mine },
                        { title: "Patch file", items: file, empty: "none yet" },
                        { title: "Their repo", items: theirs },
                    ]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
                note,
            });
        const mine = ["a1 base", { text: "65dd port 3000", cls: "is-done" }];
        const theirs = ["a1 base", "c7 docs"];
        const name = "0001-feat-port-3000.patch";
        const file = [name, "From: Ada  Date: 10 Jan", "Subject: feat: port 3000", "diff of cfg.txt"];
        const hl = (i) => file.map((x, n) => (n === i ? { text: x, cls: "is-act" } : x));

        push(mine, [], theirs, "You made commit <code>65dd</code>, but you cannot push to their repository. Their branch also has its own commit <code>c7</code>.", "$ git log --oneline -1");
        push([mine[0], { text: "65dd port 3000", cls: "is-act" }], file, theirs, "<code>git format-patch -1</code> writes the commit into a mail-style text file.", "$ git format-patch -1 feat/a");
        push(mine, hl(1), theirs, "The header keeps the <b>author</b> and the <b>date</b>. A plain <code>git diff</code> would lose both.", "From: Ada Lovelace   Date: Sat, 10 Jan 2026");
        push(mine, hl(3), theirs, "Below the message is the diff. It only says how lines change; it does not contain the whole snapshot.", "-port = 80   +port = 3000");
        push(mine, hl(0), theirs, "The file is sent by mail or USB stick. No network connection between the two repositories is needed.", "send " + name);
        push(mine, file, [theirs[0], { text: "c7 docs", cls: "is-cmp" }], "Their <code>HEAD</code> is <code>c7</code>, not <code>a1</code>. With <code>-3</code>, Git can fall back to a three-way merge if the context lines moved.", "$ git am -3 " + name);
        push(mine, file, [...theirs, { text: "9e2 port 3000", cls: "is-done" }], "<code>git am</code> creates a real commit <code>9e2</code> with the same author, date and message. The parent and committer differ, so the hash differs.", "Applying: feat: port 3000");
        push(mine, file, [...theirs, { text: "files changed, no commit", cls: "is-act" }], "Compare: <code>git apply</code> only changes the working tree. You would have to write the commit and its author yourself.", "$ git apply changes.diff");
        push(mine, file, [...theirs, { text: "9e2 port 3000", cls: "is-done" }], "<b>Conclusion.</b> <code>format-patch</code> + <code>am</code> moves commits with their history details. <code>diff</code> + <code>apply</code> moves only the changes.", "$ git log --format='%h %an %s'");
        return frames;
    },
};

/* ---- A staged file is lost and found again ---- */

VIZ["dangling-recovery"] = {
    title: "Recover a staged file after reset --hard",
    legend: [["lg-act", "in this step"], ["lg-done", "safe"], ["lg-out", "gone"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const push = (wt, index, objects, note, cmd) =>
            frames.push({
                stage:
                    panesHTML([
                        { title: "Working tree", items: wt, empty: "no new.py" },
                        { title: "Index", items: index, empty: "no new.py" },
                        { title: ".git/objects", items: objects, empty: "no blob yet" },
                    ]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
                note,
            });
        const f = [{ text: "new.py  200 lines", cls: "is-done" }];

        push([{ text: "new.py  200 lines", cls: "is-act" }], [], [], "You wrote <code>new.py</code>. It is only on disk; Git has not stored anything yet.", "$ git status --short   ->   ?? new.py");
        push(f, [{ text: "new.py -> 8a12", cls: "is-act" }], [{ text: "blob 8a12", cls: "is-act" }], "<code>git add new.py</code> already writes the content as blob <code>8a12</code>. The index points to it. No commit exists.", "$ git add new.py");
        push([{ text: "new.py deleted", cls: "is-out" }], [{ text: "entry removed", cls: "is-out" }], [{ text: "blob 8a12" }], "<code>git reset --hard</code> removes the file from the index and the disk. It was never committed, so the reflog cannot help.", "$ git reset --hard");
        push([], [], [{ text: "blob 8a12  dangling", cls: "is-act" }], "The blob is still in <code>.git/objects</code>. Nothing refers to it: it is <b>dangling</b>.", "no ref, no index entry, no tree");
        push([], [], [{ text: "blob 8a12  dangling", cls: "is-cmp" }], "<code>git fsck --lost-found</code> scans all objects and reports it.", "$ git fsck --lost-found   ->   dangling blob 8a12...");
        push([], [], [{ text: "blob 8a12" }, { text: "lost-found/other/8a12", cls: "is-act" }], "It also writes the content to <code>.git/lost-found/other/</code>. The file name is the hash, the old name is lost.", "$ ls .git/lost-found/other/");
        push([], [], [{ text: "blob 8a12" }, { text: "lost-found/other/8a12", cls: "is-cmp" }], "Find the right one by searching for a line you remember, such as <code>retry_backoff</code>.", "$ grep -rn retry_backoff .git/lost-found/other/");
        push([{ text: "new.py  restored", cls: "is-done" }], [], [{ text: "blob 8a12" }], "Copy it back under its old name, then <code>git add</code> and commit so that a ref protects it.", "$ cp .git/lost-found/other/8a12... new.py");
        push([{ text: "new.py  restored", cls: "is-done" }], [], [{ text: "blob 8a12 after gc: pruned", cls: "is-out" }], "Do not wait too long. Once the blob is older than the 2 week grace period, <code>git gc</code> may delete it, and <code>--prune=now</code> deletes it at once.", "$ git gc --prune=now   (never while recovering)");
        push([{ text: "new.py  restored", cls: "is-done" }], [], [{ text: "stored = recoverable", cls: "is-done" }], "<b>Conclusion.</b> Anything you <code>git add</code> can usually be recovered for a while with <code>git fsck --lost-found</code>. Content that was never added cannot.", "add, then fsck --lost-found, then copy");
        return frames;
    },
};

/* ---- Where hooks run between commit and the server ---- */

VIZ["hook-pipeline"] = {
    title: "A change passes the hooks on its way to main",
    legend: [["lg-act", "running"], ["lg-done", "passed"], ["lg-out", "rejected / skipped"], ["lg-idle", "not yet"]],
    build() {
        const frames = [];
        const W = 680;
        const H = 210;
        const steps = [
            ["pc", 20, 40, "pre-commit", "your laptop"],
            ["cm", 190, 40, "commit-msg", "your laptop"],
            ["pp", 360, 40, "pre-push", "your laptop"],
            ["pr", 530, 40, "pre-receive", "server"],
        ];
        const push = (states, main, note, cmd) => {
            let s = "";
            steps.forEach(([id, x, y, label, sub], i) => {
                s += boxHTML(x, y, 130, 44, label, states[id] || "n-idle", sub);
                if (i < 3) s += arrowHTML(x + 134, y + 22, x + 166, y + 22);
            });
            s += arrowHTML(595, 106, 595, 142);
            s += boxHTML(530, 146, 130, 40, "main", main || "n-idle");
            frames.push({ stage: svgHTML(W, H, s) + belowHTML(codeHTML([cmd], { 0: "is-act" })), note });
        };

        push({}, undefined, "A change travels from your laptop to <code>main</code> on your own Git server. Four hooks can stop it on the way.", "$ git config core.hooksPath .githooks");
        push({ pc: "n-act" }, undefined, "<code>git commit</code> first runs <code>pre-commit</code>. It checks the <b>staged</b> files, not the files on disk.", "$ git commit -m \"update stuff\"");
        push({ pc: "n-done", cm: "n-out" }, undefined, "Next <code>commit-msg</code> reads the message. <code>update stuff</code> has no <code>type:</code> prefix, so it exits 1 and no commit is made.", "commit-msg: expected \"type(scope): summary\"");
        push({ pc: "n-done", cm: "n-done" }, undefined, "With <code>fix(api): reject empty keys</code> both hooks exit 0, and the commit is created.", "$ git commit -m \"fix(api): reject empty keys\"");
        push({ pc: "n-done", cm: "n-done", pp: "n-act" }, undefined, "<code>git push</code> runs <code>pre-push</code> before anything is uploaded, a good place for fast unit tests.", "$ git push origin main");
        push({ pc: "n-out", cm: "n-out", pp: "n-out" }, undefined, "But client hooks can be skipped: <code>--no-verify</code> on commit or push bypasses them. They help you; they enforce nothing.", "$ git commit --no-verify ; git push --no-verify");
        push({ pc: "n-out", cm: "n-out", pp: "n-out", pr: "n-act" }, undefined, "On the server, <code>pre-receive</code> runs for every push. It reads <code>old new ref</code> lines. The client cannot skip it.", "stdin: <old-id> <new-id> refs/heads/main");
        push({ pr: "n-out" }, undefined, "A force-push arrives: <code>old</code> is not an ancestor of <code>new</code>. The hook exits 1 and the whole push is rejected. <code>main</code> stays as it was.", "remote: force-push to main is not allowed");
        push({ pc: "n-done", cm: "n-done", pp: "n-done", pr: "n-done" }, "n-done", "A normal push adds commits on top of <code>old</code>. <code>pre-receive</code> accepts it and <code>main</code> moves.", "$ git push origin main   ->   main -> main");
        push({ pr: "n-done" }, "n-done", "<b>Conclusion.</b> Client hooks give fast feedback; rules that must hold belong on the server (<code>pre-receive</code>, or branch protection on GitHub and GitLab).", "laptop = convenience    server = enforcement");
        return frames;
    },
};

/* ---- Scrubbing a leaked secret with git filter-repo ---- */

VIZ["secret-scrub"] = {
    title: "A leaked secret: revoke first, then rewrite history",
    legend: [["lg-act", "has the secret"], ["lg-done", "safe"], ["lg-out", "replaced"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 250;
        const push = (states, fresh, at, note, cmd) => {
            const commits = [
                { id: "c1", x: 90, y: 90 },
                { id: "c2", x: 240, y: 90 },
                { id: "c3", x: 390, y: 90 },
                { id: "c4", x: 540, y: 90 },
            ];
            const edges = [["c2", "c1"], ["c3", "c2"], ["c4", "c3"]];
            if (fresh) {
                commits.push({ id: "c2'", x: 240, y: 190 }, { id: "c3'", x: 390, y: 190 }, { id: "c4'", x: 540, y: 190 });
                edges.push(["c2'", "c1"], ["c3'", "c2'"], ["c4'", "c3'"]);
            }
            const main = { at, label: "main", state: "n-idle", dy: at.endsWith("'") ? 32 : -58 };
            frames.push({
                stage:
                    dagHTML(W, H, commits.map((c) => ({ ...c, state: states[c.id] || "n-idle" })), edges, [main]) +
                    belowHTML(codeHTML([cmd], { 0: "is-act" })),
                note,
            });
        };
        const bad = { c2: "n-act", c3: "n-act", c4: "n-act" };
        const old = { c2: "n-out", c3: "n-out", c4: "n-out" };
        const clean = { ...old, c1: "n-done", "c2'": "n-done", "c3'": "n-done", "c4'": "n-done" };

        push({ c2: "n-act" }, false, "c4", "Commit <code>c2</code> added <code>.env</code> with an API key, together with some code. It was pushed.", "$ git log --oneline -- .env");
        push(bad, false, "c4", "Deleting the file in a new commit is not enough: the snapshots from <code>c2</code> on still contain it and anyone can read it.", "$ git show c2:.env");
        push(bad, false, "c4", "<b>First revoke the key</b> at the provider and create a new one. Someone may already have copied it, and no rewrite can undo that.", "1. revoke and rotate the API key");
        push(bad, false, "c4", "If the data must also leave the history, work in a fresh mirror clone, which holds every branch and tag.", "$ git clone --mirror <url>");
        push({ ...bad, "c2'": "n-done" }, true, "c4", "<code>filter-repo</code> goes through every commit and drops <code>.env</code>. <code>c1</code> never had it, so it keeps its id. <code>c2</code> becomes <code>c2'</code>.", "$ git filter-repo --sensitive-data-removal --path .env --invert-paths");
        push({ ...bad, "c2'": "n-done", "c3'": "n-done", "c4'": "n-done" }, true, "c4", "<code>c3</code> and <code>c4</code> change too, although their files may be fine: each commit id includes its parent id.", "new parent -> new commit id");
        push(clean, true, "c4'", "<code>main</code> now points at <code>c4'</code>. Check that no commit still has the file.", "$ git log --oneline --all -- .env   (no output)");
        push(clean, true, "c4'", "Force-push all branches and tags. On GitHub the <code>refs/pull/</code> refs are read-only: ask support to remove them and the cached views.", "$ git push --force --mirror origin");
        push({ ...clean, c2: "n-act", c3: "n-act", c4: "n-act" }, true, "c4'", "Risk: a teammate pulls and pushes from an old clone, and <code>c2</code> to <code>c4</code> come back with the secret. Everyone must clone again.", "old clone: git pull && git push");
        push(clean, true, "c4'", "<b>Conclusion.</b> Revoke first. Rewriting is for data you cannot revoke; it changes every later id, breaks old signatures and needs fresh clones.", "revoke -> rewrite -> force-push -> re-clone");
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
