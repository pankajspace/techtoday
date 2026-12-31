/* ==========================================================================
   TechToday - Low Level Design study guide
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
    ("abs all any bin bool bytes bytearray chr dict divmod enumerate filter float format frozenset getattr hash " +
        "hex id input int isinstance issubclass iter len list map max memoryview min next object ord pow print " +
        "range repr reversed round set setattr slice sorted str sum super tuple type zip " +
        "sqlite3 bisect heapq struct hashlib json math time collections deque defaultdict OrderedDict Counter dataclass field").split(" ")
);
const JS_KW = new Set(
    ("await break case catch class const continue debugger default delete do else export extends " +
        "finally for function if import in instanceof let new of return static super switch this " +
        "throw try typeof var void while yield async get set null undefined true false").split(" ")
);
const JS_BUILTIN = new Set(
    ("Array Object Map Set WeakMap WeakSet Math JSON Number String Boolean Symbol Promise BigInt " +
        "Infinity NaN globalThis console parseInt parseFloat isNaN isFinite Reflect Date Buffer DataView " +
        "ArrayBuffer Uint8Array Uint16Array Uint32Array Int32Array Float64Array RegExp Error TypeError " +
        "RangeError SyntaxError ReferenceError structuredClone queueMicrotask setTimeout setInterval " +
        "clearTimeout clearInterval require module exports process crypto").split(" ")
);
const TS_KW = new Set([
    ...JS_KW,
    ...("interface implements type enum abstract private protected public readonly declare namespace " +
        "keyof is as satisfies override infer asserts").split(" "),
]);
const TS_BUILTIN = new Set([
    ...JS_BUILTIN,
    ...("string number boolean void never unknown any object bigint symbol Record Partial Readonly Required Pick Omit").split(" "),
]);
const SQL_KW = new Set(
    ("SELECT FROM WHERE JOIN LEFT RIGHT INNER OUTER FULL CROSS NATURAL ON USING AS AND OR NOT IN IS NULL " +
        "GROUP BY ORDER ASC DESC NULLS FIRST LAST LIMIT OFFSET FETCH NEXT ONLY HAVING INSERT INTO VALUES " +
        "UPDATE SET DELETE MERGE RETURNING UPSERT CONFLICT DO NOTHING EXCLUDED " +
        "CREATE ALTER DROP TRUNCATE TABLE TEMP TEMPORARY INDEX CONCURRENTLY UNIQUE VIEW MATERIALIZED REFRESH " +
        "SCHEMA DATABASE EXTENSION SEQUENCE TYPE DOMAIN TRIGGER FUNCTION PROCEDURE POLICY ROLE USER " +
        "PRIMARY FOREIGN KEY REFERENCES CONSTRAINT CHECK DEFAULT GENERATED ALWAYS IDENTITY STORED VIRTUAL AUTOINCREMENT " +
        "WITH RECURSIVE UNION INTERSECT EXCEPT ALL DISTINCT CASE WHEN THEN ELSE END FILTER OVER PARTITION WINDOW " +
        "ROWS RANGE GROUPS BETWEEN UNBOUNDED PRECEDING FOLLOWING CURRENT ROW TIES EXCLUDE " +
        "EXISTS ANY SOME SIMILAR LIKE ILIKE GLOB ESCAPE LATERAL TABLESAMPLE " +
        "BEGIN START TRANSACTION WORK COMMIT ROLLBACK SAVEPOINT RELEASE ISOLATION LEVEL " +
        "READ UNCOMMITTED COMMITTED REPEATABLE SERIALIZABLE SNAPSHOT DEFERRABLE DEFERRED IMMEDIATE EXCLUSIVE " +
        "FOR SHARE NO KEY SKIP LOCKED NOWAIT " +
        "EXPLAIN ANALYZE BUFFERS COSTS VERBOSE FORMAT QUERY PLAN PRAGMA VACUUM REINDEX CLUSTER CHECKPOINT " +
        "GRANT REVOKE TO PUBLIC ENABLE ROW SECURITY LEVEL FORCE ATTACH DETACH CASCADE RESTRICT IF").split(" ")
);
const SQL_BUILTIN = new Set(
    ("COUNT SUM AVG MIN MAX TOTAL GROUP_CONCAT STRING_AGG ARRAY_AGG JSON_AGG JSONB_AGG BOOL_AND BOOL_OR " +
        "ROW_NUMBER RANK DENSE_RANK PERCENT_RANK CUME_DIST NTILE LAG LEAD FIRST_VALUE LAST_VALUE NTH_VALUE " +
        "COALESCE NULLIF GREATEST LEAST IIF CAST CONVERT TYPEOF " +
        "LOWER UPPER LENGTH OCTET_LENGTH TRIM LTRIM RTRIM SUBSTR SUBSTRING REPLACE CONCAT PRINTF FORMAT " +
        "ROUND ABS CEIL CEILING FLOOR MOD POWER SQRT EXP LN LOG RANDOM " +
        "NOW CURRENT_TIMESTAMP CURRENT_DATE CURRENT_TIME DATE TIME DATETIME STRFTIME DATE_TRUNC AGE EXTRACT EPOCH " +
        "JSON JSONB JSON_EXTRACT JSON_OBJECT JSON_ARRAY JSON_EACH JSON_TREE JSONB_BUILD_OBJECT JSONB_SET " +
        "TO_TSVECTOR TO_TSQUERY PLAINTO_TSQUERY WEBSEARCH_TO_TSQUERY TS_RANK " +
        "HEX UNHEX ENCODE DECODE MD5 SHA256 GEN_RANDOM_UUID " +
        "INT INTEGER SMALLINT BIGINT SERIAL BIGSERIAL REAL FLOAT DOUBLE PRECISION NUMERIC DECIMAL " +
        "TEXT VARCHAR CHAR CHARACTER BOOLEAN BOOL BLOB BYTEA UUID DATE TIME TIMESTAMP TIMESTAMPTZ INTERVAL VECTOR").split(" ")
);
const SH_KW = new Set(
    ("if then else elif fi for in do done while until case esac function return exit export local readonly set unset sudo").split(" ")
);
const SH_BUILTIN = new Set(
    ("echo printf cat grep sed awk curl head tail wc sort uniq tr cut find xargs ls cd mkdir rm cp mv chmod " +
        "psql sqlite3 pg_dump pg_restore pg_basebackup pgbench pgbouncer redis-cli python3 node docker").split(" ")
);
const YAML_KW = new Set("true false null yes no on off".split(" "));
const YAML_BUILTIN = new Set(
    ("version services image environment ports volumes networks command healthcheck interval timeout retries " +
        "pool_mode max_client_conn default_pool_size reserve_pool_size listen_port auth_type").split(" ")
);
const INI_KW = new Set("true false on off yes no replica logical minimal".split(" "));
const INI_BUILTIN = new Set(
    ("shared_buffers effective_cache_size work_mem maintenance_work_mem max_connections wal_level max_wal_size " +
        "checkpoint_timeout synchronous_commit random_page_cost seq_page_cost autovacuum pool_mode max_client_conn default_pool_size").split(" ")
);
const JSON_KW = new Set("true false null".split(" "));

const LANG_SPEC = {
    sql: [SQL_KW, SQL_BUILTIN],
    python: [PY_KW, PY_BUILTIN],
    javascript: [JS_KW, JS_BUILTIN],
    typescript: [TS_KW, TS_BUILTIN],
    bash: [SH_KW, SH_BUILTIN],
    yaml: [YAML_KW, YAML_BUILTIN],
    ini: [INI_KW, INI_BUILTIN],
    json: [JSON_KW, new Set()],
};

const buildTokenizer = (lang) => {
    const hashComment = lang === "python" || lang === "bash" || lang === "yaml" || lang === "ini";
    const comment =
        lang === "json"
            ? "(?!)"
            : lang === "sql"
                ? "--[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/"
                : hashComment
                    ? "#[^\\n]*"
                    : "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/";
    const tplInner = "`(?:\\\\[\\s\\S]|[^`\\\\])*`";
    const tpl = "`(?:\\\\[\\s\\S]|\\$\\{(?:" + tplInner + "|\\{[^{}]*\\}|[^{}`])*\\}|[^`\\\\])*`";
    const strings =
        lang === "python"
            ? "[rbfu]{0,2}\"\"\"[\\s\\S]*?\"\"\"|[rbfu]{0,2}'''[\\s\\S]*?'''|[rbfu]{0,2}\"(?:\\\\.|[^\"\\\\])*\"|[rbfu]{0,2}'(?:\\\\.|[^'\\\\])*'"
            : lang === "sql"
                ? "'(?:''|[^'])*'|\"(?:\"\"|[^\"])*\""
                : tpl + "|\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])*'";
    const regex =
        hashComment || lang === "json" || lang === "sql"
            ? "(?!)"
            : "\\/(?![*/])(?:\\\\.|\\[(?:\\\\.|[^\\]\\\\\\n])*\\]|[^/\\\\\\n\\[])+\\/[dgimsuvy]*";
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

const highlightGeneric = (code, lang) => {
    const [kw, builtin] = LANG_SPEC[lang] || LANG_SPEC.javascript;
    const isSQL = lang === "sql";
    const re = buildTokenizer(lang);
    let out = "";
    let last = 0;
    let previous = "";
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
            const lookup = isSQL && word !== undefined ? word.toUpperCase() : word;
            afterValue =
                str !== undefined ||
                num !== undefined ||
                rx !== undefined ||
                (word !== undefined && (!kw.has(lookup) || /^(this|super|true|false|null|undefined)$/i.test(word))) ||
                pun === ")" ||
                pun === "]";
        }

        if (com !== undefined) {
            out += `<span class="tok-com">${esc(com)}</span>`;
        } else if (str !== undefined) {
            out += `<span class="tok-str">${esc(str)}</span>`;
        } else if (num !== undefined) {
            out += `<span class="tok-num">${esc(num)}</span>`;
        } else if (word !== undefined) {
            const after = code.slice(last).match(/^\s*\(/);
            const lookup = isSQL ? word.toUpperCase() : word;
            let cls = "";
            if (word.startsWith("@")) cls = "tok-fn";
            else if (kw.has(lookup)) cls = "tok-kw";
            else if (!isSQL && (previous === "def" || previous === "function")) cls = "tok-fn";
            else if (!isSQL && previous === "class") cls = "tok-typ";
            else if (builtin.has(lookup)) cls = "tok-bui";
            else if (after) cls = "tok-fn";
            else if (!isSQL && /^[A-Z][A-Za-z0-9_]*$/.test(word)) cls = "tok-typ";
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

const highlight = (code, lang) => highlightGeneric(code, lang);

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
    sql: "SQL",
    python: "Python",
    javascript: "JavaScript",
    typescript: "TypeScript",
    bash: "Bash",
    yaml: "YAML",
    ini: "Config",
    json: "JSON",
    text: "Output",
};
const LANG_KEY = "tt-lld-lang";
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

const codeHTML = (lines, marks = {}) =>
    `<div class="codeviz">${lines
        .map((src, i) => {
            const cls = marks[i] ? ` ${marks[i]}` : "";
            return `<div class="cline${cls}"><span class="cline-no">${i + 1}</span><span class="cline-src">${esc(src)}</span></div>`;
        })
        .join("")}</div>`;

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

/* ---- scene diagram helpers ---- */

const edgeId = (e) => e.id || `${e.a}>${e.b}`;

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

const chipHTML = (item) => {
    const it = typeof item === "string" ? { t: item } : item;
    return `<span class="chip${it.c ? ` ${it.c}` : ""}">${esc(it.t)}</span>`;
};
const chipsHTML = (items, marks = {}) =>
    `<div class="chips">${items.length
        ? items.map((t, i) => `<span class="chip ${marks[i] || ""}">${esc(t)}</span>`).join("")
        : '<span class="chip is-ghost">empty</span>'
    }</div>`;
const rowHTML = (label, items) =>
    Array.isArray(items)
        ? `<div class="vrow"><span class="vrow-label">${esc(label)}</span><div class="chips">${items.map(chipHTML).join("")}</div></div>`
        : `<div class="vrow"><span class="vrow-label">${esc(label)}</span>${items}</div>`;
const stackHTML = (...parts) => `<div class="vstack">${parts.join("")}</div>`;
const rectSVG = (x, y, w, h, cls = "", rx = 4) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="vz-rect ${cls}"/>`;
const textSVG = (x, y, t, cls = "") => `<text x="${x}" y="${y}" class="vz-text ${cls}">${esc(t)}</text>`;

/* ==========================================================================
   Structure diagrams: small UML class diagrams
   ==========================================================================
   n: { id: [x, y, w, name, { k: "i" | "a", eg, m: [members], v: 1 }] }
      k "i" = interface, "a" = abstract class; v marks the part you add or swap.
   e: [from, to, kind, label, shift, "hv" to leave sideways and arrive from below]
      is = inherits, impl = implements, has = holds a reference,
      agg = holds (passed in), own = holds (creates it), uses = creates or calls. */

const UML = {
    "cart-grasp": {
        n: {
            L: [20, 30, 190, "LineItem", { m: ["- unit_cents, qty", "+ subtotal_cents()"] }],
            C: [290, 24, 190, "Cart", { m: ["+ add_item(...)", "+ grand_total_cents()"] }],
            P: [570, 30, 170, "ShippingPolicy", { k: "i", m: ["+ fee_cents(sum)"] }],
            F: [555, 200, 200, "FreeOverThreshold", { v: 1 }],
        },
        e: [["C", "L", "own", "creates"], ["C", "P", "agg", "asks"], ["F", "P", "impl"]],
    },
    "uml-arrows": {
        n: {
            L: [20, 24, 170, "OrderLine", { eg: "dies with the order" }],
            O: [295, 20, 170, "Order", { m: ["+ total()"] }],
            C: [570, 24, 170, "Customer", { eg: "lives on its own" }],
            R: [20, 220, 170, "Printer", { eg: "only a parameter" }],
            G: [295, 210, 190, "PaymentGateway", { k: "i", m: ["+ charge(cents)"] }],
            S: [570, 226, 170, "StripeGateway", { v: 1 }],
        },
        e: [["O", "L", "own", "owns"], ["O", "C", "has", "knows"], ["O", "R", "uses", "", -50], ["O", "G", "agg", "given"], ["S", "G", "impl"]],
    },
    "hexagonal-ports": {
        n: {
            H: [20, 40, 170, "HttpController", { eg: "driving adapter" }],
            S: [285, 24, 190, "RefundService", { eg: "imperative shell", m: ["+ request_refund()"] }],
            D: [570, 40, 170, "RefundRules", { eg: "pure core" }],
            R: [270, 190, 220, "OrderRepository", { k: "i", m: ["+ get(id)", "+ save(order)"] }],
            M: [40, 330, 200, "InMemoryOrders", { eg: "for tests", v: 1 }],
            Q: [520, 330, 200, "PostgresOrders", { eg: "for production", v: 1 }],
        },
        e: [["H", "S", "uses", "calls"], ["S", "D", "uses", "asks"], ["S", "R", "agg"], ["M", "R", "impl"], ["Q", "R", "impl"]],
    },
    "vending-machine": {
        n: {
            I: [20, 34, 170, "Inventory", { m: ["+ has_stock(code)", "+ deduct(code)"] }],
            V: [285, 24, 190, "VendingMachine", { m: ["+ select_item(code)", "+ insert_coin(c)", "+ dispense()"] }],
            C: [570, 34, 170, "CoinBank", { m: ["+ make_change(c)"] }],
            S: [285, 200, 190, "State", { k: "i", m: ["+ dispense(vm)", "+ cancel(vm)"] }],
            A: [20, 350, 170, "IdleState"],
            B: [270, 350, 220, "AcceptingMoneyState"],
            O: [570, 350, 170, "OutOfService", { v: 1 }],
        },
        e: [["V", "I", "own", "stock"], ["V", "C", "own", "change"], ["V", "S", "has", "current state"], ["A", "S", "impl"], ["B", "S", "impl"], ["O", "S", "impl"]],
    },
    "parking-lot": {
        n: {
            F: [20, 30, 170, "Floor", { eg: "1..n per lot" }],
            L: [285, 20, 190, "ParkingLot", { m: ["+ park(plate, type)", "+ unpark(ticket)"] }],
            T: [570, 24, 170, "Ticket", { m: ["plate, spot", "entry_ts"] }],
            P: [20, 180, 170, "Spot", { m: ["id, size"] }],
            A: [270, 180, 180, "SpotAllocator", { k: "i", m: ["+ allocate(type)"] }],
            R: [540, 180, 200, "PricingPolicy", { k: "i", m: ["+ fee(type, time)"] }],
            S: [260, 330, 200, "SmallestFit", { v: 1 }],
            H: [540, 330, 200, "TieredHourly", { v: 1 }],
        },
        e: [["L", "F", "own", "has"], ["F", "P", "own"], ["L", "T", "uses", "creates"], ["L", "A", "agg"], ["L", "R", "agg", "", 50], ["S", "A", "impl"], ["H", "R", "impl"]],
    },
    "board-game": {
        n: {
            B: [20, 30, 170, "Board", { m: ["+ place(r, c, sym)", "+ clear(r, c)"] }],
            G: [285, 20, 190, "GameEngine", { m: ["+ play(r, c)", "+ undo()"] }],
            M: [570, 30, 170, "Move", { m: ["player, r, c"] }],
            P: [100, 190, 200, "Player", { k: "i", m: ["+ choose(board)"] }],
            W: [460, 190, 200, "WinRule", { k: "i", m: ["+ is_win(move)"] }],
            H: [20, 340, 150, "Human"],
            A: [220, 340, 150, "Bot", { v: 1 }],
            C: [400, 340, 150, "FullLine"],
            K: [600, 340, 150, "ConnectK", { v: 1 }],
        },
        e: [["G", "B", "own", "owns"], ["G", "M", "own", "history"], ["G", "P", "agg"], ["G", "W", "agg"], ["H", "P", "impl"], ["A", "P", "impl"], ["C", "W", "impl"], ["K", "W", "impl"]],
    },
    "cache-engine": {
        n: {
            S: [20, 34, 180, "ShardedCache", { m: ["+ get(key)", "+ put(key, value)"] }],
            C: [290, 34, 180, "Cache", { m: ["- store: Map", "- capacity"] }],
            P: [560, 24, 180, "EvictionPolicy", { k: "i", m: ["+ on_access(key)", "+ evict()"] }],
            L: [330, 200, 180, "LruPolicy", { v: 1 }],
            F: [570, 200, 170, "LfuPolicy", { v: 1 }],
        },
        e: [["S", "C", "own", "1..n"], ["C", "P", "agg", "asks"], ["L", "P", "impl"], ["F", "P", "impl"]],
    },
    "rate-limiter": {
        n: {
            M: [20, 40, 170, "Middleware", { eg: "sends 429" }],
            R: [285, 34, 190, "RateLimiter", { m: ["+ allow(key)"] }],
            A: [580, 24, 170, "Algorithm", { k: "i", m: ["+ allow(now)"] }],
            D: [285, 190, 190, "Decision", { m: ["allowed", "retry_after"] }],
            T: [510, 190, 110, "TokenBucket", { v: 1 }],
            W: [640, 190, 110, "SlidingLog", { v: 1 }],
        },
        e: [["M", "R", "uses", "asks"], ["R", "A", "own", "1 per key"], ["R", "D", "uses", "returns"], ["T", "A", "impl"], ["W", "A", "impl"]],
    },
    logger: {
        n: {
            L: [20, 30, 190, "Logger", { m: ["+ log(level, msg)", "- min_level"] }],
            S: [300, 24, 180, "Sink", { k: "i", m: ["+ emit(record)"] }],
            F: [570, 24, 170, "Formatter", { k: "i", m: ["+ format(rec)"] }],
            R: [20, 200, 190, "LogRecord", { eg: "immutable" }],
            C: [250, 200, 140, "ConsoleSink"],
            A: [420, 200, 130, "FileSink", { v: 1 }],
            J: [585, 200, 140, "JsonFormat", { v: 1 }],
        },
        e: [["L", "S", "agg", "1..n"], ["S", "F", "agg", "uses"], ["L", "R", "uses", "creates"], ["C", "S", "impl"], ["A", "S", "impl"], ["J", "F", "impl"]],
    },
    scheduler: {
        n: {
            H: [20, 34, 180, "MinHeap", { eg: "earliest first" }],
            S: [290, 24, 190, "Scheduler", { m: ["+ schedule(fn, delay)", "+ tick()"] }],
            C: [580, 34, 160, "Clock", { k: "i", m: ["+ now()"] }],
            T: [20, 190, 180, "TaskHandle", { m: ["run_at, seq", "+ cancel()"] }],
            W: [290, 194, 190, "WorkerPool", { m: ["+ submit(fn)"] }],
            F: [580, 194, 160, "FakeClock", { eg: "for tests", v: 1 }],
        },
        e: [["S", "H", "own", "owns"], ["S", "C", "agg", "asks"], ["H", "T", "agg"], ["S", "W", "agg", "hands over"], ["F", "C", "impl"]],
    },
    "pubsub-broker": {
        n: {
            T: [20, 24, 190, "Topic", { m: ["+ append(msg)", "+ read(offset)"] }],
            B: [290, 24, 190, "Broker", { m: ["+ publish(topic, m)", "+ poll(topic, group)"] }],
            G: [560, 24, 190, "ConsumerGroup", { m: ["- next_offset", "+ commit(offset)"] }],
            M: [20, 190, 190, "Message", { eg: "immutable", m: ["offset, key, body"] }],
            D: [290, 194, 190, "DeadLetterQueue", { eg: "after max attempts" }],
            H: [560, 190, 190, "Handler", { k: "i", m: ["+ handle(msg)"], v: 1 }],
        },
        e: [["B", "T", "own", "1..n"], ["B", "G", "own", "1..n"], ["T", "M", "own"], ["B", "D", "own"], ["G", "H", "agg"]],
    },
    "rule-engine": {
        n: {
            E: [20, 34, 180, "RuleEngine", { m: ["+ evaluate(cart)"] }],
            R: [290, 24, 180, "Rule", { m: ["priority", "stackable"] }],
            A: [560, 34, 180, "Action", { k: "i", m: ["+ discount(sum)"] }],
            S: [290, 180, 180, "Spec", { k: "i", m: ["+ is_met(cart)"] }],
            N: [60, 330, 180, "AndSpec", { eg: "holds other Specs" }],
            M: [310, 330, 150, "MinCart"],
            V: [540, 330, 150, "IsVip", { v: 1 }],
        },
        e: [["E", "R", "agg", "1..n"], ["R", "A", "agg", "then"], ["R", "S", "agg", "if"], ["N", "S", "impl"], ["M", "S", "impl"], ["V", "S", "impl"]],
    },
    elevator: {
        n: {
            D: [20, 30, 190, "Dispatcher", { m: ["+ hall_call(floor, dir)"] }],
            C: [300, 24, 180, "ElevatorCar", { m: ["+ add_stop(floor)", "+ tick()"] }],
            Q: [570, 30, 170, "StopQueue", { eg: "LOOK order" }],
            S: [20, 190, 190, "DispatchRule", { k: "i", m: ["+ cost(car, call)"] }],
            T: [300, 190, 180, "CarState", { eg: "IDLE, MOVING, DOORS" }],
            N: [20, 330, 190, "TurnaroundCost", { v: 1 }],
        },
        e: [["D", "C", "agg", "1..n"], ["C", "Q", "own", "owns"], ["D", "S", "agg"], ["C", "T", "has"], ["N", "S", "impl"]],
    },
    "movie-booking": {
        n: {
            S: [20, 24, 170, "Screen", { m: ["+ seats"] }],
            H: [290, 24, 180, "Show", { m: ["movie, start_ts", "+ hold(seats, user)"] }],
            B: [570, 24, 170, "Booking", { m: ["seats, payment"] }],
            T: [20, 180, 170, "Seat", { eg: "row A, number 1" }],
            W: [290, 180, 180, "ShowSeat", { m: ["free | held | booked", "hold_expires_at"] }],
            P: [560, 180, 190, "PaymentGateway", { k: "i", m: ["+ charge()", "+ refund()"], v: 1 }],
        },
        e: [["H", "S", "has", "plays in"], ["S", "T", "own"], ["H", "W", "own"], ["W", "T", "has", "for"], ["H", "B", "uses", "creates"], ["B", "P", "uses"]],
    },
    reservation: {
        n: {
            S: [20, 30, 200, "ReservationService", { m: ["+ book(room, range)"] }],
            R: [300, 24, 180, "RoomSchedule", { m: ["+ book(range)", "+ cancel(id)"] }],
            D: [570, 24, 170, "DateRange", { eg: "[start, end)", m: ["+ overlaps(other)"] }],
            P: [20, 190, 200, "PricingPolicy", { k: "i", m: ["+ quote(range)"] }],
            C: [300, 190, 200, "CancellationPolicy", { k: "i", m: ["+ refund(days)"] }],
            W: [20, 330, 200, "WeekendRates", { v: 1 }],
            F: [300, 330, 200, "FreeUntil48h", { v: 1 }],
        },
        e: [["S", "R", "agg", "1..n"], ["R", "D", "own", "sorted"], ["S", "P", "agg"], ["S", "C", "agg", "", 50], ["W", "P", "impl"], ["F", "C", "impl"]],
    },
    "ride-hailing": {
        n: {
            G: [20, 24, 180, "SpatialGrid", { m: ["+ update(driver, xy)", "+ nearby(xy)"] }],
            D: [290, 24, 180, "RideDispatcher", { m: ["+ request_ride()", "+ cancel_trip()"] }],
            T: [570, 24, 170, "Trip", { m: ["state, fare", "+ start(), end()"] }],
            M: [40, 190, 200, "MatchingStrategy", { k: "i", m: ["+ pick(drivers)"] }],
            P: [330, 190, 180, "FarePolicy", { k: "i", m: ["+ quote(km, min)"] }],
            V: [590, 200, 150, "Driver", { eg: "free or on a trip" }],
            N: [40, 330, 200, "NearestDriver", { v: 1 }],
            U: [330, 330, 180, "SurgeFare", { v: 1 }],
        },
        e: [["D", "G", "own", "nearby"], ["D", "T", "own", "creates"], ["D", "M", "agg", "", -50], ["D", "P", "agg"], ["T", "V", "has"], ["N", "M", "impl"], ["U", "P", "impl"]],
    },
    "food-delivery": {
        n: {
            M: [20, 30, 170, "Menu", { m: ["+ price_of(sku)"] }],
            C: [290, 24, 180, "Cart", { m: ["+ add_item()", "+ checkout()"] }],
            O: [570, 20, 170, "Order", { m: ["state", "+ accept(), reject()"] }],
            E: [20, 200, 170, "Courier", { eg: "one order at a time" }],
            D: [290, 194, 180, "Delivery", { m: ["+ pick_up()", "+ deliver()"] }],
            L: [570, 194, 170, "OrderLine", { eg: "price copied", m: ["sku, cents, qty"] }],
        },
        e: [["C", "M", "uses", "reads price"], ["C", "O", "uses", "creates"], ["O", "L", "own"], ["D", "O", "has"], ["D", "E", "has", "assigned"]],
    },
    splitwise: {
        n: {
            G: [20, 24, 180, "Group", { m: ["+ add(expense)", "+ balances()"] }],
            E: [290, 24, 180, "Expense", { m: ["payer, total", "shares"] }],
            S: [560, 24, 180, "SplitRule", { k: "i", m: ["+ split(total)"] }],
            D: [20, 190, 180, "DebtSimplifier", { m: ["+ settle(balances)"] }],
            Q: [392, 194, 112, "EqualSplit"],
            P: [514, 194, 112, "PercentSplit"],
            X: [636, 194, 112, "ExactSplit", { v: 1 }],
        },
        e: [["G", "E", "own", "1..n"], ["E", "S", "uses", "made by"], ["G", "D", "uses", "settles"], ["Q", "S", "impl"], ["P", "S", "impl"], ["X", "S", "impl"]],
    },
    ledger: {
        n: {
            W: [20, 30, 190, "TransferService", { m: ["+ transfer(a, b, c)"] }],
            L: [300, 24, 180, "Ledger", { m: ["+ post(key, legs)", "+ balance(id)"] }],
            E: [570, 24, 180, "JournalEntry", { eg: "never edited", m: ["legs sum to 0"] }],
            A: [300, 190, 180, "Account", { m: ["id, owner"] }],
            G: [570, 194, 180, "Leg", { m: ["account_id", "delta_cents"] }],
        },
        e: [["W", "L", "agg", "posts to"], ["L", "E", "own", "1..n"], ["E", "G", "own", "2..n"], ["G", "A", "has", "by ID"]],
    },
    chess: {
        n: {
            G: [20, 24, 190, "Game", { m: ["+ play(move)", "+ undo()"] }],
            P: [300, 24, 180, "Position", { m: ["+ legal_moves()", "+ in_check(color)"] }],
            K: [570, 30, 170, "Piece", { k: "i", m: ["+ attacks(sq)"] }],
            M: [20, 190, 190, "MoveRecord", { m: ["from, to, captured", "old castling flags"] }],
            R: [415, 200, 100, "Rook"],
            N: [525, 200, 90, "Knight"],
            Q: [625, 200, 126, "Queen", { eg: "Rook + Bishop" }],
        },
        e: [["G", "P", "own", "current"], ["P", "K", "agg", "asks"], ["G", "M", "own", "history"], ["R", "K", "impl"], ["N", "K", "impl"], ["Q", "K", "impl"]],
    },
    "file-system": {
        n: {
            F: [20, 24, 190, "FileSystem", { m: ["+ write(path, text)", "+ find(path, spec)"] }],
            N: [320, 24, 180, "Node", { k: "a", m: ["name", "+ size()"] }],
            S: [20, 200, 190, "Spec", { k: "i", m: ["+ matches(file)"], v: 1 }],
            I: [260, 206, 140, "File", { m: ["content"] }],
            D: [450, 206, 170, "Directory", { m: ["children: Node[]"] }],
        },
        e: [["F", "N", "own", "root"], ["F", "S", "uses", "filters by"], ["I", "N", "is"], ["D", "N", "is"], ["D", "D", "loop", "holds Nodes"]],
    },
    "text-editor": {
        n: {
            E: [20, 24, 190, "Editor", { m: ["+ execute(cmd)", "+ undo(), redo()"] }],
            C: [320, 24, 190, "Command", { k: "i", m: ["+ apply(text)", "+ revert(text)"] }],
            I: [220, 200, 160, "InsertCmd", { m: ["pos, text"] }],
            D: [440, 200, 160, "DeleteCmd", { m: ["pos, deleted"], v: 1 }],
        },
        e: [["E", "C", "own", "undo + redo"], ["I", "C", "impl"], ["D", "C", "impl"]],
    },
};

const umlSize = (n) => {
    const [x, y, w, name, o = {}] = n;
    const members = o.m || [];
    const head = 14 + (o.k === "i" ? 13 : 0) + 12 + (o.eg ? 14 : 0);
    return { x, y, w, name, ...o, m: members, head, h: head + (members.length ? 10 + members.length * 16 : 2) + 2 };
};

const umlBoxHTML = (b) => {
    const cx = b.x + b.w / 2;
    let s = `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="7" class="uml-box${b.v ? " is-vary" : ""}"/>`;
    let y = b.y + 14;
    if (b.k === "i") {
        s += `<text x="${cx}" y="${y}" class="uml-kind">\u00abinterface\u00bb</text>`;
        y += 14;
    }
    s += `<text x="${cx}" y="${y + 1}" class="uml-name${b.k === "a" ? " is-abstract" : ""}">${esc(b.name)}</text>`;
    if (b.eg) s += `<text x="${cx}" y="${y + 16}" class="uml-eg">${esc(b.eg)}</text>`;
    if (b.m.length) {
        const top = b.y + b.head + 2;
        s += `<line x1="${b.x}" y1="${top}" x2="${b.x + b.w}" y2="${top}" class="uml-rule"/>`;
        b.m.forEach((t, i) => (s += `<text x="${b.x + 10}" y="${top + 14 + i * 16}" class="uml-member">${esc(t)}</text>`));
    }
    return s;
};

/* A straight line when the boxes face each other, otherwise an elbow. */
const umlRoute = (A, B, shift = 0, hv = "") => {
    if (hv) {
        const y = A.y + A.h / 2;
        const x = B.x + B.w / 2;
        return [[A.x + A.w, y], [x, y], [x, B.y + B.h]];
    }
    const midOf = (a1, a2, b1, b2) => (Math.max(a1, b1) + Math.min(a2, b2)) / 2;
    const over = (a1, a2, b1, b2) => Math.min(a2, b2) - Math.max(a1, b1);
    if (over(A.y, A.y + A.h, B.y, B.y + B.h) > 14) {
        const y = midOf(A.y, A.y + A.h, B.y, B.y + B.h) + shift;
        const right = B.x > A.x;
        return [[right ? A.x + A.w : A.x, y], [right ? B.x : B.x + B.w, y]];
    }
    const gapX = Math.max(B.x - A.x - A.w, A.x - B.x - B.w);
    const gapY = Math.max(B.y - A.y - A.h, A.y - B.y - B.h);
    if (gapX > 60 && gapX > gapY) {
        const right = B.x > A.x;
        const x1 = right ? A.x + A.w : A.x;
        const x2 = right ? B.x : B.x + B.w;
        const midX = (x1 + x2) / 2;
        const yb = B.y + B.h / 2;
        const ya = A.y + A.h / 2 + (yb > A.y ? 1 : -1) * Math.min(22, A.h / 2 - 8);
        return [[x1, ya], [midX, ya], [midX, yb], [x2, yb]];
    }
    const down = B.y > A.y;
    const y1 = down ? A.y + A.h : A.y;
    const y2 = down ? B.y : B.y + B.h;
    if (over(A.x, A.x + A.w, B.x, B.x + B.w) > 40) {
        const x = midOf(A.x, A.x + A.w, B.x, B.x + B.w) + shift;
        return [[x, y1], [x, y2]];
    }
    const ax = A.x + A.w / 2 + shift;
    const side = B.x > A.x ? B.x + B.w * 0.18 : B.x + B.w * 0.82;
    const mid = (y1 + y2) / 2;
    return [[ax, y1], [ax, mid], [side, mid], [side, y2]];
};

const umlEdgeHTML = (boxes, [a, b, kind, label = "", shift = 0, hv = ""]) => {
    const A = boxes[a];
    const B = boxes[b];
    if (kind === "loop") {
        const x = A.x + A.w;
        const y = A.y + A.h / 2;
        return (
            `<path d="M${x} ${y - 14} H${x + 34} V${y + 14} H${x + 10}" class="uml-line"/>` +
            `<path d="M${x + 11} ${y + 8} L${x} ${y + 14} L${x + 11} ${y + 20}" class="uml-line"/>` +
            `<text x="${x + 42}" y="${y}" class="uml-label" style="text-anchor:start">${esc(label)}</text>`
        );
    }
    const pts = umlRoute(A, B, shift, hv);
    const unit = (p, q) => {
        const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        return [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
    };
    const tip = pts[pts.length - 1];
    const [ex, ey] = unit(pts[pts.length - 2], tip);
    const [sx, sy] = unit(pts[0], pts[1]);
    const dash = kind === "impl" || kind === "uses" ? " is-dashed" : "";
    const at = (p, ux, uy, along, across) => `${(p[0] + ux * along - uy * across).toFixed(1)} ${(p[1] + uy * along + ux * across).toFixed(1)}`;
    const line = pts.map((p) => p.slice());
    let marks = "";
    if (kind === "is" || kind === "impl") {
        marks += `<path d="M${at(tip, ex, ey, -13, 8)} L${at(tip, ex, ey, 0, 0)} L${at(tip, ex, ey, -13, -8)} Z" class="uml-line"/>`;
        line[line.length - 1] = [tip[0] - ex * 13, tip[1] - ey * 13];
    } else {
        marks += `<path d="M${at(tip, ex, ey, -10, 6)} L${at(tip, ex, ey, 0, 0)} L${at(tip, ex, ey, -10, -6)}" class="uml-line"/>`;
    }
    if (kind === "both") marks += `<path d="M${at(pts[0], sx, sy, 10, 6)} L${at(pts[0], sx, sy, 0, 0)} L${at(pts[0], sx, sy, 10, -6)}" class="uml-line"/>`;
    if (kind === "agg" || kind === "own") {
        marks += `<path d="M${at(pts[0], sx, sy, 0, 0)} L${at(pts[0], sx, sy, 9, 6)} L${at(pts[0], sx, sy, 18, 0)} L${at(pts[0], sx, sy, 9, -6)} Z" class="uml-line${kind === "own" ? " is-solid" : ""}"/>`;
        line[0] = [pts[0][0] + sx * 18, pts[0][1] + sy * 18];
    }
    let text = "";
    if (label) {
        const k = hv ? 0 : Math.floor((pts.length - 1) / 2);
        const [p, q] = [pts[k], pts[k + 1]];
        const flat = Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1]);
        text = flat
            ? `<text x="${(p[0] + q[0]) / 2}" y="${p[1] - 9}" class="uml-label">${esc(label)}</text>`
            : `<text x="${p[0] + 9}" y="${(p[1] + q[1]) / 2}" class="uml-label" style="text-anchor:start">${esc(label)}</text>`;
    }
    return `<path d="M${line.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L")}" class="uml-line${dash}"/>${marks}${text}`;
};

document.querySelectorAll("[data-uml]").forEach((figure) => {
    const spec = UML[figure.dataset.uml];
    if (!spec) return;
    const boxes = Object.fromEntries(Object.entries(spec.n).map(([id, n]) => [id, umlSize(n)]));
    const height = Math.max(...Object.values(boxes).map((b) => b.y + b.h)) + 16;
    const label = `Class diagram: ${Object.values(boxes).map((b) => b.name).join(", ")}`;
    const wrap = document.createElement("div");
    wrap.className = "uml-scroll";
    wrap.tabIndex = 0;
    wrap.innerHTML =
        `<svg viewBox="0 0 760 ${height}" width="760" role="img" aria-label="${esc(label)}">` +
        spec.e.map((e) => umlEdgeHTML(boxes, e)).join("") +
        Object.values(boxes).map(umlBoxHTML).join("") +
        "</svg>";
    figure.prepend(wrap);
});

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

const VIZ_API = {
    VIZ,
    esc,
    clone,
    cellsHTML,
    barsHTML,
    gridHTML,
    dataGridHTML,
    svgHTML,
    nodeHTML,
    edgeHTML,
    boxHTML,
    capHTML,
    bandHTML,
    pathHTML,
    arrowHTML,
    seqHTML,
    codeHTML,
    panesHTML,
    timelineHTML,
    linkHTML,
    classHTML,
    headlineHTML,
    scene,
    chipHTML,
    chipsHTML,
    rowHTML,
    stackHTML,
    rectSVG,
    textSVG,
};

if (Array.isArray(window.COURSE_VIZ_PLUGINS)) {
    window.COURSE_VIZ_PLUGINS.forEach((register) => register(VIZ_API));
}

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

(() => {
    const CARD_BODY = ":scope > .topic-content, :scope > .part-body";

    const toggleCard = (card, headerSelector, forceOpen = null) => {
        if (!card) return;
        const header = card.querySelector(headerSelector);
        const willOpen = forceOpen !== null ? forceOpen : card.classList.contains("is-collapsed");
        card.classList.toggle("is-collapsed", !willOpen);
        if (header) {
            header.setAttribute("aria-expanded", String(willOpen));
        }
        const body = card.querySelector(CARD_BODY);
        if (body && willOpen) {
            body.removeAttribute("hidden");
        } else if (body) {
            body.setAttribute("hidden", "until-found");
        }
    };

    // Let browser Find search collapsed cards and open the one it matches
    [
        [".topic-section", ".topic-header"],
        [".part-section", ".part-header"],
    ].forEach(([cardSelector, headerSelector]) => {
        document.querySelectorAll(cardSelector).forEach((card) => {
            const body = card.querySelector(CARD_BODY);
            if (!body) return;
            body.addEventListener("beforematch", () => toggleCard(card, headerSelector, true));
            if (card.classList.contains("is-collapsed")) toggleCard(card, headerSelector, false);
        });
    });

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

        const part = target.closest(".part-section");
        if (part) {
            toggleCard(part, ".part-header", true);
        }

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
        sql: "SQL",
        python: "Python",
        javascript: "JavaScript",
        typescript: "TypeScript",
        java: "Java",
        c: "C",
        go: "Go",
        rust: "Rust",
        bash: "Bash",
        yaml: "YAML",
        ini: "Config",
        json: "JSON",
        hcl: "HCL",
        proto: "Protobuf",
        graphql: "GraphQL",
        html: "HTML",
        css: "CSS",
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
