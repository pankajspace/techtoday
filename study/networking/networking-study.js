/* ==========================================================================
   TechToday - Computer networking study guide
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
        "NaN console parseInt parseFloat isNaN BigInt Int32Array Uint8Array structuredClone " +
        "require module process Buffer setTimeout setInterval fetch URL Headers Response Request").split(" ")
);
const SH_KW = new Set(
    ("case do done elif else esac fi for function if in select then time until while export local " +
        "readonly return set unset source sudo").split(" ")
);
const SH_BUILTIN = new Set(
    ("echo cat grep awk sed cut sort uniq head tail wc curl wget dig nslookup host ping traceroute " +
        "tracepath mtr ip ifconfig route arp ss netstat lsof tcpdump tshark wireshark nmap nc ncat " +
        "socat openssl iptables nft ethtool iperf3 telnet whois ipcalc sysctl systemd-resolve resolvectl " +
        "hostname nslookup5 wrk ab hey watch xargs jq").split(" ")
);
const LANG_SPEC = {
    python: [PY_KW, PY_BUILTIN],
    javascript: [JS_KW, JS_BUILTIN],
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

const LANG_LABEL = { python: "Python", javascript: "JavaScript", bash: "Shell", text: "Output" };
const LANG_KEY = "tt-networking-lang";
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
   Networking widgets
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

/* ---- 1. Encapsulation ---- */

VIZ["encapsulation"] = {
    title: "Encapsulation - one click becomes a frame on the wire",
    legend: [["lg-act", "header being added"], ["lg-done", "already wrapped"], ["lg-out", "being stripped"], ["lg-idle", "other layers"]],
    build() {
        const W = 660;
        const H = 296;
        const LAYERS = [
            ["4. Application", "HTTP"],
            ["3. Transport", "TCP"],
            ["2. Network", "IP"],
            ["1. Link", "Ethernet"],
        ];
        const ROWS = [
            [["GET /index.html", 300, 250]],
            [["TCP", 246, 54], ["GET /index.html", 300, 250]],
            [["IP", 192, 54], ["TCP", 246, 54], ["GET /index.html", 300, 250]],
            [["Eth", 138, 54], ["IP", 192, 54], ["TCP", 246, 54], ["GET /index.html", 300, 250], ["FCS", 550, 40]],
        ];
        const isNew = (i, j) => j === 0 || (i === 3 && j === 4);

        const draw = ({ act, strip }) => {
            let s = "";
            LAYERS.forEach((layer, i) => {
                const y = 26 + i * 62;
                s += capHTML(14, y + 16, layer[0], "start");
                s += capHTML(14, y + 32, layer[1], "start");
                ROWS[i].forEach((seg, j) => {
                    let cls = "n-idle";
                    if (i === act) cls = isNew(i, j) ? (strip ? "n-out" : "n-act") : "n-done";
                    s += boxHTML(seg[1], y, seg[2], 40, seg[0], cls);
                });
            });
            return svgHTML(W, H, s);
        };

        return [
            {
                stage: draw({ act: 0 }),
                note: "The browser has 250 bytes of text to send: <code>GET /index.html</code> plus headers. At this layer there is no network at all - just a message the two applications agree on.",
            },
            {
                stage: draw({ act: 1 }),
                note: "TCP prepends a <strong>20-byte header</strong>: source port, destination port, sequence number, ACK number, flags, window. It says <em>which conversation</em> the bytes belong to and <em>where in the stream</em> they sit.",
            },
            {
                stage: draw({ act: 2 }),
                note: "IP prepends its own 20-byte header: <code>src 10.0.0.7</code>, <code>dst 93.184.216.34</code>, TTL, protocol=6. IP knows nothing about ports or streams - only <em>which machine</em>, and only well enough to pick the next hop.",
            },
            {
                stage: draw({ act: 3 }),
                note: "Ethernet wraps the lot with the MAC addresses of <em>this hop only</em> - your NIC and your router's LAN port - plus a 4-byte checksum trailer. Total overhead so far: <code>54 bytes</code> around 250 bytes of payload.",
            },
            {
                stage: draw({ act: 3 }),
                note: "That frame goes onto the wire. Every router along the way rewrites the <strong>Ethernet</strong> layer and leaves the IP, TCP and HTTP layers untouched. The outermost wrapper is local; the inner ones are end to end.",
            },
            {
                stage: draw({ act: 3, strip: true }),
                note: "At the destination NIC the process runs in reverse. Ethernet checks the FCS, sees its own MAC in the destination field, strips the frame and hands the payload up because the type field says <code>0x0800 = IPv4</code>.",
            },
            {
                stage: draw({ act: 2, strip: true }),
                note: "IP checks that the destination address is really its own, strips its header, and looks at the protocol field - <code>6</code> means hand this to TCP.",
            },
            {
                stage: draw({ act: 1, strip: true }),
                note: "TCP finds the socket that matches the four-tuple <code>(src ip, src port, dst ip, dst port)</code>, puts the bytes in sequence order, and wakes whichever process is blocked in <code>recv()</code>.",
            },
            {
                stage: draw({ act: 0 }),
                note: "The server application reads exactly the 250 bytes the browser wrote. <strong>Each layer only ever talks to its opposite number</strong> - that is the whole point of layering, and why you can swap Wi-Fi for fibre without changing a line of HTTP.",
            },
        ];
    },
};

/* ---- 2. ARP ---- */

const LAN_W = 660;
const LAN_H = 292;

const lanHTML = (st, extra = "") => {
    let s = pathHTML("M156 48 H212 V132 H268", st.eA || "e-idle");
    s += pathHTML("M156 244 H212 V168 H268", st.eB || "e-idle");
    s += pathHTML("M504 48 H448 V132 H392", st.eC || "e-idle");
    s += pathHTML("M504 244 H448 V168 H392", st.eD || "e-idle");
    s += boxHTML(268, 118, 124, 64, "switch", st.sw || "n-idle");
    s += boxHTML(24, 26, 132, 44, "A", st.A || "n-idle", "10.0.0.7  aa:07");
    s += boxHTML(24, 222, 132, 44, "B", st.B || "n-idle", "10.0.0.8  bb:08");
    s += boxHTML(504, 26, 132, 44, "C", st.C || "n-idle", "10.0.0.9  cc:09");
    s += boxHTML(504, 222, 132, 44, "D", st.D || "n-idle", "10.0.0.10  dd:10");
    s += capHTML(214, 128, "port 1", "end");
    s += capHTML(214, 178, "port 2", "end");
    s += capHTML(446, 128, "port 3", "start");
    s += capHTML(446, 178, "port 4", "start");
    return svgHTML(LAN_W, LAN_H, s + extra);
};

VIZ["arp"] = {
    title: "ARP - turning an IP address into a MAC address",
    legend: [["lg-act", "sending / active link"], ["lg-done", "answered"], ["lg-out", "ignores the frame"], ["lg-idle", "quiet"]],
    build() {
        const cache = (rows, marks) =>
            dataGridHTML([["ARP cache", "IP", "MAC", "age"], ...rows], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
        const EMPTY = [["on A", "none yet", "-", "-"]];
        const RESOLVED = (age) => [["on A", "10.0.0.9", "cc:09", age]];

        return [
            {
                stage: lanHTML({ A: "n-act" }) + cache(EMPTY, head),
                note: "A wants to send an IP packet to <code>10.0.0.9</code>. Same subnet, so no router is involved - but the NIC cannot address anything by IP. It needs a <strong>MAC address</strong>, and it has none.",
            },
            {
                stage: lanHTML({ A: "n-act", eA: "e-act", sw: "n-act" }) + cache(EMPTY, head),
                note: "A builds an ARP request: <em>\"who has 10.0.0.9? tell 10.0.0.7\"</em>, and addresses the frame to <code>ff:ff:ff:ff:ff:ff</code> - the broadcast MAC. That is a question shouted at the entire segment.",
            },
            {
                stage: lanHTML({ A: "n-done", eA: "e-done", sw: "n-act", eB: "e-act", eC: "e-act", eD: "e-act", B: "n-act", C: "n-act", D: "n-act" }) + cache(EMPTY, head),
                note: "The switch has no choice with a broadcast: it floods the frame out of <em>every</em> port except the one it arrived on. Every machine on the segment is interrupted and has to look at it.",
            },
            {
                stage: lanHTML({ A: "n-done", eA: "e-done", sw: "n-done", eB: "e-done", eC: "e-done", eD: "e-done", B: "n-out", C: "n-act", D: "n-out" }) + cache(EMPTY, head),
                note: "B and D compare the target IP with their own, see no match and drop it. Only C matches - and while it is here it also records that <code>10.0.0.7</code> lives at <code>aa:07</code>. ARP is chatty but self-populating.",
            },
            {
                stage: lanHTML({ C: "n-act", eC: "e-act", sw: "n-act" }) + cache(EMPTY, head),
                note: "C replies - but as a <strong>unicast</strong>, straight back to <code>aa:07</code>. The answer does not need to be broadcast because C now knows exactly where A is.",
            },
            {
                stage: lanHTML({ C: "n-done", eC: "e-done", sw: "n-done", eA: "e-act", A: "n-act" }) + cache(RESOLVED("0s"), { ...head, "1,1": "is-act", "1,2": "is-act" }),
                note: "A caches the mapping. On Linux, <code>ip neigh</code> shows this table; entries live for minutes, not hours, so a machine that changes NIC is found again quickly.",
            },
            {
                stage: lanHTML({ A: "n-act", eA: "e-done", sw: "n-done", eC: "e-done", C: "n-done" }) + cache(RESOLVED("3s"), { ...head, "1,1": "is-done", "1,2": "is-done" }),
                note: "Only <em>now</em> does the real packet move, and every later packet skips all of this. <strong>ARP is the cost of the first packet to a new neighbour</strong> - one broadcast, one reply, then silence.",
            },
            {
                stage: lanHTML({ A: "n-done", eA: "e-done", sw: "n-done", eC: "e-done", C: "n-done" }) + cache([["on A", "10.0.0.9", "cc:09", "3s"], ["on A", "10.0.0.1", "ee:01", "12s"]], { ...head, "1,1": "is-done", "1,2": "is-done", "2,1": "is-done", "2,2": "is-done" }),
                note: "Two consequences worth remembering. ARP has <strong>no authentication</strong>, so anyone on the segment can claim any IP (ARP spoofing). And for an address <em>outside</em> the subnet, A ARPs for the <strong>router</strong>, not the destination - the second row here.",
            },
        ];
    },
};

/* ---- 3. Switch learning ---- */

VIZ["switching"] = {
    title: "How a switch learns where everyone is",
    legend: [["lg-act", "frame travelling here"], ["lg-done", "learned / delivered"], ["lg-out", "flooded needlessly"], ["lg-idle", "idle port"]],
    build() {
        const cam = (rows, marks) =>
            dataGridHTML([["MAC table", "MAC", "port"], ...rows], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };
        const EMPTY = [["entry", "none yet", "-"]];

        return [
            {
                stage: lanHTML({ sw: "n-idle" }) + cam(EMPTY, head),
                note: "A switch boots knowing nothing. Its <strong>MAC address table</strong> (the CAM table) is empty, so it cannot yet forward anything intelligently.",
            },
            {
                stage: lanHTML({ A: "n-act", eA: "e-act", sw: "n-act" }) + cam(EMPTY, head),
                note: "A sends a frame to C's MAC. It arrives on <strong>port 1</strong>. The switch does two independent things with it - learn, then forward.",
            },
            {
                stage: lanHTML({ A: "n-done", eA: "e-done", sw: "n-act" }) + cam([["learn", "aa:07", "1"]], { ...head, "1,1": "is-act", "1,2": "is-act" }),
                note: "<strong>Learning</strong> uses the <em>source</em> address: whoever sent this frame is reachable through port 1. The switch never needs to be configured - it deduces the topology from ordinary traffic.",
            },
            {
                stage: lanHTML({ A: "n-done", eA: "e-done", sw: "n-act", eB: "e-act", eC: "e-act", eD: "e-act", B: "n-out", C: "n-act", D: "n-out" }) + cam([["learn", "aa:07", "1"]], { ...head, "1,1": "is-done", "1,2": "is-done" }),
                note: "<strong>Forwarding</strong> uses the <em>destination</em> address - and <code>cc:09</code> is not in the table yet. An unknown unicast is <strong>flooded</strong> out of every other port, exactly like a broadcast. B and D drop it.",
            },
            {
                stage: lanHTML({ C: "n-act", eC: "e-act", sw: "n-act" }) + cam([["learn", "aa:07", "1"]], { ...head, "1,1": "is-done", "1,2": "is-done" }),
                note: "C replies. This frame arrives on <strong>port 3</strong>, so the switch learns the other half of the pair.",
            },
            {
                stage: lanHTML({ C: "n-done", eC: "e-done", sw: "n-done", eA: "e-act", A: "n-act" }) + cam([["entry", "aa:07", "1"], ["learn", "cc:09", "3"]], { ...head, "1,1": "is-done", "1,2": "is-done", "2,1": "is-act", "2,2": "is-act" }),
                note: "And because <code>aa:07</code> <em>is</em> now known, the reply is sent out of port 1 only. B and D never see it.",
            },
            {
                stage: lanHTML({ A: "n-act", eA: "e-act", sw: "n-done", eC: "e-act", C: "n-done", B: "n-idle", D: "n-idle" }) + cam([["entry", "aa:07", "1"], ["entry", "cc:09", "3"]], { ...head, "1,1": "is-done", "1,2": "is-done", "2,1": "is-done", "2,2": "is-done" }),
                note: "From here the conversation is <strong>switched</strong>, not flooded: a private path between ports 1 and 3 at full line rate, while B and D can talk to each other simultaneously. That is the difference between a switch and the old shared hub.",
            },
            {
                stage: lanHTML({ sw: "n-out", eA: "e-act", eB: "e-act", eC: "e-act", eD: "e-act", A: "n-out", B: "n-out", C: "n-out", D: "n-out" }) + cam([["entry", "aa:07", "1"], ["entry", "cc:09", "3"]], { ...head, "1,1": "is-done", "1,2": "is-done", "2,1": "is-done", "2,2": "is-done" }),
                note: "The failure mode: <strong>broadcasts are never learned away</strong>. ARP, DHCP and mDNS reach every port forever, which is why one flat LAN does not scale and why we cut it into VLANs and subnets. A loop between two switches turns this into a broadcast storm that melts the segment.",
            },
        ];
    },
};

/* ---- 4. Subnetting ---- */

const bits = (n, width = 8) => n.toString(2).padStart(width, "0");
const octets = (v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
const dotted = (v) => octets(v).join(".");

VIZ["subnetting"] = {
    title: "Reading a CIDR prefix",
    legend: [["lg-cmp", "network bits"], ["lg-act", "host bits"], ["lg-done", "computed result"], ["lg-idle", "given"]],
    options: [
        { value: "26", label: "Reading a /26 prefix" },
        { value: "24", label: "Reading a /24 prefix" },
        { value: "20", label: "Reading a /20 prefix" },
    ],
    build(option) {
        const prefix = Number(option || "26");
        const ipVal = (192 << 24) | (168 << 16) | (10 << 8) | 130;
        const maskVal = prefix === 0 ? 0 : (-1 << (32 - prefix)) >>> 0;
        const netVal = (ipVal & maskVal) >>> 0;
        const bcastVal = (netVal | (~maskVal >>> 0)) >>> 0;
        const hostBits = 32 - prefix;
        const usable = Math.pow(2, hostBits) - 2;

        const row = (label, value, note) => [label, ...octets(value).map((o) => bits(o)), note];
        const head = {};
        for (let c = 0; c < 6; c++) head[`0,${c}`] = "is-head";

        const table = (rows, marks) =>
            dataGridHTML(
                [["bits", "octet 1", "octet 2", "octet 3", "octet 4", "dotted"], ...rows],
                { ...head, ...marks }
            );
        const labelCol = (n) => {
            const m = {};
            for (let r = 1; r <= n; r++) m[`${r},0`] = "is-head";
            return m;
        };

        const frames = [];
        frames.push({
            stage: table([row("address", ipVal, dotted(ipVal))], labelCol(1)),
            note: `The address <code>${dotted(ipVal)}/${prefix}</code> is just <strong>32 bits</strong>. The dots are a human convenience - the machine never sees them, it sees this row of bits.`,
        });
        frames.push({
            stage: table(
                [row("address", ipVal, dotted(ipVal)), row("mask /" + prefix, maskVal, dotted(maskVal))],
                { ...labelCol(2), "2,1": "is-cmp", "2,2": "is-cmp", "2,3": "is-cmp", "2,4": "is-cmp" }
            ),
            note: `The prefix <code>/${prefix}</code> means <strong>the first ${prefix} bits are the network</strong>. Written out as a mask that is <code>${dotted(maskVal)}</code>. The 1s and the 0s never interleave - a mask is always a run of 1s followed by a run of 0s.`,
        });
        frames.push({
            stage: table(
                [row("address", ipVal, dotted(ipVal)), row("mask /" + prefix, maskVal, dotted(maskVal)), row("network", netVal, dotted(netVal))],
                { ...labelCol(3), "3,1": "is-done", "3,2": "is-done", "3,3": "is-done", "3,4": "is-done" }
            ),
            note: `<strong>Network address = address AND mask</strong>: keep the network bits, zero every host bit. Result <code>${dotted(netVal)}</code>. This is the single test a router performs, millions of times a second.`,
        });
        frames.push({
            stage: table(
                [row("address", ipVal, dotted(ipVal)), row("mask /" + prefix, maskVal, dotted(maskVal)), row("network", netVal, dotted(netVal)), row("broadcast", bcastVal, dotted(bcastVal))],
                { ...labelCol(4), "3,4": "is-done", "4,4": "is-act" }
            ),
            note: `<strong>Broadcast = network OR inverted mask</strong>: set every host bit to 1, giving <code>${dotted(bcastVal)}</code>. A packet sent here reaches every host in the subnet, so it cannot be given to any single machine.`,
        });
        frames.push({
            stage: table(
                [row("network", netVal, dotted(netVal)), row("first host", (netVal + 1) >>> 0, dotted((netVal + 1) >>> 0)), row("last host", (bcastVal - 1) >>> 0, dotted((bcastVal - 1) >>> 0)), row("broadcast", bcastVal, dotted(bcastVal))],
                { ...labelCol(4), "1,5": "is-cmp", "2,5": "is-act", "3,5": "is-act", "4,5": "is-cmp" }
            ),
            note: `So the usable range is <code>${dotted((netVal + 1) >>> 0)} - ${dotted((bcastVal - 1) >>> 0)}</code>. One address is lost at each end: <strong>${hostBits} host bits give 2^${hostBits} = ${Math.pow(2, hostBits)} addresses, ${usable} of them usable</strong>.`,
        });
        frames.push({
            stage: table(
                [row("network", netVal, dotted(netVal)), row("mask /" + prefix, maskVal, dotted(maskVal))],
                { ...labelCol(2), "2,4": "is-cmp" }
            ),
            note: `The arithmetic that matters in interviews: <strong>every extra prefix bit halves the subnet</strong>. /24 = 254 hosts, /25 = 126, /26 = 62, /27 = 30, /28 = 14, /29 = 6, /30 = 2. Memorise that ladder and you never need a calculator.`,
        });
        frames.push({
            stage: table(
                [
                    row("subnet A /" + (prefix + 2), netVal, dotted(netVal) + "/" + (prefix + 2)),
                    row("subnet B /" + (prefix + 2), (netVal + Math.pow(2, hostBits - 2)) >>> 0, dotted((netVal + Math.pow(2, hostBits - 2)) >>> 0) + "/" + (prefix + 2)),
                    row("subnet C /" + (prefix + 2), (netVal + 2 * Math.pow(2, hostBits - 2)) >>> 0, dotted((netVal + 2 * Math.pow(2, hostBits - 2)) >>> 0) + "/" + (prefix + 2)),
                    row("subnet D /" + (prefix + 2), (netVal + 3 * Math.pow(2, hostBits - 2)) >>> 0, dotted((netVal + 3 * Math.pow(2, hostBits - 2)) >>> 0) + "/" + (prefix + 2)),
                ],
                { ...labelCol(4), "1,4": "is-act", "2,4": "is-act", "3,4": "is-act", "4,4": "is-act" }
            ),
            note: `Borrowing <strong>2 more bits</strong> splits <code>/${prefix}</code> into four <code>/${prefix + 2}</code> blocks - which is exactly what you do when you carve a VPC into public and private subnets per availability zone. Nothing else changes; you just moved the boundary right.`,
        });
        return frames;
    },
};

/* ---- 5. Routing ---- */

const NET_NODES = {
    A: { x: 56, y: 140, r: 28, label: "A", sub: "10.0.0.7" },
    R1: { x: 176, y: 140, r: 26, label: "R1", sub: "your router" },
    R2: { x: 300, y: 68, r: 26, label: "R2", sub: "ISP core" },
    R3: { x: 300, y: 212, r: 26, label: "R3", sub: "peer" },
    R4: { x: 424, y: 140, r: 26, label: "R4", sub: "edge" },
    S: { x: 566, y: 140, r: 28, label: "S", sub: "93.184.216.34" },
};
const NET_EDGES = [["A", "R1"], ["R1", "R2"], ["R1", "R3"], ["R2", "R4"], ["R3", "R4"], ["R4", "S"]];

const netHTML = (states = {}, edgeStates = {}, caption = "") => {
    let s = "";
    NET_EDGES.forEach(([a, b]) => {
        const na = NET_NODES[a];
        const nb = NET_NODES[b];
        s += edgeHTML(na.x, na.y, nb.x, nb.y, edgeStates[`${a}-${b}`] || "e-idle");
    });
    Object.entries(NET_NODES).forEach(([id, n]) => {
        s += nodeHTML(n.x, n.y, n.label, states[id] || "n-idle", n.r, n.sub);
    });
    if (caption) s += capHTML(330, 24, caption);
    return svgHTML(660, 276, s);
};

VIZ["routing"] = {
    title: "Hop by hop - how a packet finds a machine it has never met",
    legend: [["lg-act", "holding the packet"], ["lg-done", "already forwarded"], ["lg-idle", "not on the path"]],
    build() {
        const table = (rows, marks) =>
            dataGridHTML([["R1 routing table", "destination", "prefix", "next hop"], ...rows.map((r) => [r[0] || "route", ...r.slice(1)])], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
        const rows = [
            ["", "10.0.0.0", "/24", "on-link (LAN)"],
            ["", "93.184.0.0", "/16", "R3"],
            ["", "93.184.216.0", "/24", "R2"],
            ["", "0.0.0.0", "/0", "R2 (default)"],
        ];
        const pick = (i) => {
            const m = { ...head };
            for (let r = 1; r <= 4; r++) m[`${r},0`] = "is-head";
            if (i !== undefined) { m[`${i},1`] = "is-act"; m[`${i},2`] = "is-act"; m[`${i},3`] = "is-act"; }
            return m;
        };

        return [
            {
                stage: netHTML({ A: "n-act" }, {}, "TTL 64") + table(rows, pick()),
                note: "A wants to reach <code>93.184.216.34</code>. It masks that against its own <code>/24</code>, sees a different network, and concludes: <strong>not local - send it to the default gateway</strong>. That is the only routing decision an ordinary host ever makes.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-act" }, { "A-R1": "e-act" }, "TTL 64") + table(rows, pick()),
                note: "The frame arrives at R1. R1 throws away the Ethernet header, looks at the IP destination, and consults its table. Note what it does <em>not</em> have: any knowledge of the route beyond the next hop.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-act" }, { "A-R1": "e-done" }, "TTL 64") + table(rows, pick(3)),
                note: "Three entries match. <code>0.0.0.0/0</code> matches everything, so it is always a candidate - which is why every host has a default route.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-act" }, { "A-R1": "e-done" }, "TTL 64") + table(rows, pick(2)),
                note: "<strong>Longest prefix match wins.</strong> <code>/24</code> beats <code>/16</code> beats <code>/0</code>, so the packet goes to R2 - regardless of the order the rows appear in. More specific always overrides more general.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R2: "n-act" }, { "A-R1": "e-done", "R1-R2": "e-act" }, "TTL 63") + table(rows, pick(2)),
                note: "R1 decrements <strong>TTL to 63</strong>, recomputes the header checksum, wraps the packet in a <em>brand new</em> Ethernet frame for the R1-R2 link, and sends it. The IP and TCP headers are untouched.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R2: "n-done", R4: "n-act" }, { "A-R1": "e-done", "R1-R2": "e-done", "R2-R4": "e-act" }, "TTL 62") + table(rows, pick(2)),
                note: "R2 repeats the identical algorithm with its own table. Nobody plans the whole route; each hop only knows the next one. <strong>Routing is a distributed algorithm with no coordinator.</strong>",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R2: "n-done", R4: "n-done", S: "n-act" }, { "A-R1": "e-done", "R1-R2": "e-done", "R2-R4": "e-done", "R4-S": "e-act" }, "TTL 61") + table(rows, pick(2)),
                note: "R4 sees the destination on a directly connected network, ARPs for it, and delivers. Four hops, four Ethernet rewrites, one unchanged IP header.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-out", R3: "n-out" }, { "A-R1": "e-done", "R1-R3": "e-act" }, "TTL 1 - discarded") + table(rows, pick(1)),
                note: "The safety net: if two routers ever disagree and pass a packet back and forth, <strong>TTL hits zero</strong> and the packet is destroyed. The router sends back an ICMP <em>time exceeded</em> - which is precisely the mechanism <code>traceroute</code> abuses to map the path.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R3: "n-act", R4: "n-idle" }, { "A-R1": "e-done", "R1-R3": "e-act" }, "same packet, different day") + table(rows, pick(1)),
                note: "Last idea: the path is <strong>not fixed</strong>. If R2 goes down, the protocols withdraw the <code>/24</code> and the very next packet leaves via R3. Two packets of the same TCP connection can take different routes - which is exactly why reordering exists and why TCP must number its bytes.",
            },
        ];
    },
};

/* ---- 6. NAT ---- */

VIZ["nat"] = {
    title: "NAT - many private hosts behind one public address",
    legend: [["lg-act", "packet here now"], ["lg-done", "translated"], ["lg-idle", "waiting"]],
    build() {
        const W = 660;
        const H = 300;
        const draw = (st, hdr) => {
            let s = bandHTML(14, 40, 240, 224, "PRIVATE  10.0.0.0/24");
            s += bandHTML(410, 40, 236, 224, "PUBLIC INTERNET");
            s += boxHTML(36, 78, 190, 44, "laptop", st.A || "n-idle", "10.0.0.7:51514");
            s += boxHTML(36, 172, 190, 44, "phone", st.B || "n-idle", "10.0.0.8:51514");
            s += boxHTML(274, 118, 116, 66, "NAT", st.N || "n-idle", "203.0.113.5");
            s += boxHTML(436, 118, 190, 44, "web server", st.S || "n-idle", "93.184.216.34:443");
            s += pathHTML("M226 100 H250 V140 H274", st.eA || "e-idle");
            s += pathHTML("M226 194 H250 V162 H274", st.eB || "e-idle");
            s += pathHTML("M390 140 H436", st.eS || "e-idle");
            if (hdr) s += capHTML(330, 274, hdr);
            return svgHTML(W, H, s);
        };
        const table = (rows, marks) =>
            dataGridHTML([["NAT table", "inside", "outside", "destination"], ...rows.map((r) => [r[0] || "entry", ...r.slice(1)])], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
        const lab = (n) => { const m = { ...head }; for (let r = 1; r <= n; r++) m[`${r},0`] = "is-head"; return m; };

        return [
            {
                stage: draw({ A: "n-act" }, "src 10.0.0.7:51514  ->  dst 93.184.216.34:443") + table([["", "none yet", "-", "-"]], lab(1)),
                note: "The laptop sends a packet with its <strong>private</strong> source address. That address is not routable on the internet - every home network in the world reuses <code>10.0.0.0/8</code> or <code>192.168.0.0/16</code>, so no reply could ever find its way back.",
            },
            {
                stage: draw({ A: "n-done", eA: "e-act", N: "n-act" }, "src 10.0.0.7:51514  ->  dst 93.184.216.34:443") + table([["", "10.0.0.7:51514", "203.0.113.5:40001", "93.184.216.34:443"]], { ...lab(1), "1,1": "is-act", "1,2": "is-act" }),
                note: "The NAT router rewrites the source to <strong>its own public address and a spare port</strong>, and writes the swap into a table. This is really <em>NAPT</em> - port translation - which is why one public IP can serve a whole household.",
            },
            {
                stage: draw({ A: "n-done", eA: "e-done", N: "n-done", eS: "e-act", S: "n-act" }, "src 203.0.113.5:40001  ->  dst 93.184.216.34:443") + table([["", "10.0.0.7:51514", "203.0.113.5:40001", "93.184.216.34:443"]], { ...lab(1), "1,2": "is-done" }),
                note: "The server sees only <code>203.0.113.5:40001</code>. It has no idea a private network exists, and it replies to that address. <strong>NAT works because the reply is symmetric.</strong>",
            },
            {
                stage: draw({ N: "n-act", eS: "e-act", S: "n-done" }, "src 93.184.216.34:443  ->  dst 203.0.113.5:40001") + table([["", "10.0.0.7:51514", "203.0.113.5:40001", "93.184.216.34:443"]], { ...lab(1), "1,2": "is-act" }),
                note: "The reply arrives at the router. Port <code>40001</code> is the only clue about who asked - the router looks it up in the table.",
            },
            {
                stage: draw({ N: "n-done", eA: "e-act", A: "n-act" }, "src 93.184.216.34:443  ->  dst 10.0.0.7:51514") + table([["", "10.0.0.7:51514", "203.0.113.5:40001", "93.184.216.34:443"]], { ...lab(1), "1,1": "is-done" }),
                note: "Destination rewritten back to <code>10.0.0.7:51514</code>, delivered. The laptop never learns any of this happened.",
            },
            {
                stage: draw({ B: "n-act", eB: "e-act", N: "n-act" }, "src 10.0.0.8:51514  ->  dst 93.184.216.34:443") + table([["", "10.0.0.7:51514", "203.0.113.5:40001", "93.184.216.34:443"], ["", "10.0.0.8:51514", "203.0.113.5:40002", "93.184.216.34:443"]], { ...lab(2), "2,1": "is-act", "2,2": "is-act" }),
                note: "Now the phone dials the same server <em>from the same source port</em>. No conflict: the router simply picks a different outside port. The pair <code>(public ip, public port)</code> is what keeps the flows apart.",
            },
            {
                stage: draw({ S: "n-act", eS: "e-act", N: "n-out" }, "src 93.184.216.34  ->  dst 203.0.113.5:9999   DROPPED") + table([["", "10.0.0.7:51514", "203.0.113.5:40001", "93.184.216.34:443"], ["", "10.0.0.8:51514", "203.0.113.5:40002", "93.184.216.34:443"]], lab(2)),
                note: "The consequence people feel: an <strong>unsolicited inbound packet has no table entry</strong>, so it is dropped. That is a free firewall - and the reason you cannot run a server at home without port forwarding, and why peer-to-peer needs STUN, TURN and hole punching.",
            },
            {
                stage: draw({ A: "n-idle", B: "n-idle", N: "n-idle" }, "entries expire: TCP ~2h idle, UDP ~30s idle") + table([["", "expired", "-", "-"]], lab(1)),
                note: "Entries are <strong>soft state</strong> and time out. A long-idle TCP connection silently loses its mapping and then hangs - which is exactly why TCP keep-alives, and application-level pings on WebSockets, exist.",
            },
        ];
    },
};

/* ---- 7. DHCP ---- */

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

VIZ["dhcp"] = {
    title: "DHCP - how a machine gets an address before it has one",
    legend: [["lg-act", "this step"], ["lg-done", "completed"], ["lg-out", "not answering"], ["lg-idle", "not yet"]],
    build() {
        const W = 660;
        const H = 300;
        const lanes = (c, s, addr = "0.0.0.0", srv = "10.0.0.1") => [
            { x: 130, label: "new laptop", sub: addr, state: c || "n-idle" },
            { x: 530, label: "DHCP server", sub: srv, state: s || "n-idle" },
        ];
        const M = [
            { from: 0, to: 1, y: 120, text: "DISCOVER  (broadcast)" },
            { from: 1, to: 0, y: 172, text: "OFFER  10.0.0.42" },
            { from: 0, to: 1, y: 224, text: "REQUEST  10.0.0.42" },
            { from: 1, to: 0, y: 272, text: "ACK  lease 24h" },
        ];
        const upTo = (n, actIdx) => M.slice(0, n).map((m, i) => ({ ...m, state: i === actIdx ? "e-act" : "e-done" }));

        return [
            {
                stage: seqHTML(W, H, lanes("n-act"), [], [{ x: 130, y: 104, text: "I have no address at all" }, { x: 530, y: 104, text: "owns a pool of free addresses" }]),
                note: "A machine joining a network has a chicken-and-egg problem: it needs an IP address to talk, and it must talk to get one. Its address is <code>0.0.0.0</code> and it does not know where the server is. DHCP solves it with <strong>broadcast</strong>.",
            },
            {
                stage: seqHTML(W, H, lanes("n-act"), upTo(1, 0), [{ x: 130, y: 104, text: "src 0.0.0.0  dst 255.255.255.255" }]),
                note: "<strong>DISCOVER</strong> - sent from <code>0.0.0.0</code> to the broadcast address <code>255.255.255.255</code> on UDP port 67, so every machine on the segment sees it. Only a DHCP server is listening on that port.",
            },
            {
                stage: seqHTML(W, H, lanes("n-done", "n-act"), upTo(1, -1), [{ x: 530, y: 104, text: "10.0.0.42 is free: hold it" }]),
                note: "The server looks in its pool, finds <code>10.0.0.42</code> free and <strong>holds it</strong> for this laptop's MAC address, so nobody else is offered the same address in the meantime.",
            },
            {
                stage: seqHTML(W, H, lanes("n-done", "n-act"), upTo(2, 1), [{ x: 530, y: 104, text: "mask /24, gw 10.0.0.1, DNS, 24h" }]),
                note: "<strong>OFFER</strong> - the server proposes <code>10.0.0.42</code> plus everything else the client needs: subnet mask, default gateway, DNS servers, lease time. Most of what you think of as \"network settings\" arrives in this one message.",
            },
            {
                stage: seqHTML(W, H, lanes("n-act", "n-done"), upTo(3, 2), [{ x: 130, y: 104, text: "accepts one offer" }]),
                note: "<strong>REQUEST</strong> - also broadcast, and deliberately so: it tells any <em>other</em> DHCP server that its offer was declined, so it can return that address to the pool.",
            },
            {
                stage: seqHTML(W, H, lanes("n-done", "n-act"), upTo(4, 3), [{ x: 530, y: 104, text: "commits the lease" }]),
                note: "<strong>ACK</strong> - the lease is committed for <code>24h</code>. Four messages: <strong>D-O-R-A</strong>. Only now may the laptop start using the address.",
            },
            {
                stage: seqHTML(W, H, lanes("n-done", "n-done", "10.0.0.42/24"), upTo(4, -1), [{ x: 130, y: 104, text: "gw 10.0.0.1, DNS set, lease 24h" }, { x: 530, y: 104, text: "lease table updated" }]),
                note: "The laptop configures itself: address <code>10.0.0.42/24</code>, gateway <code>10.0.0.1</code>, DNS servers. The server records the lease against the laptop's MAC address. From here on the laptop can talk like any other host.",
            },
            {
                stage: seqHTML(W, H, lanes("n-act", "n-done", "10.0.0.42/24"), [
                    { from: 0, to: 1, y: 130, text: "REQUEST  renew 10.0.0.42  (unicast)", state: "e-act" },
                    { from: 1, to: 0, y: 190, text: "ACK  lease 24h again", state: "e-act" },
                ], [{ x: 330, y: 236, text: "12h later = 50% of the lease - no broadcast needed now" }]),
                note: "The address is <em>borrowed</em>, not owned. At 50% of the lease (<code>12h</code> of <code>24h</code>) the laptop quietly renews: a <strong>unicast</strong> REQUEST straight to <code>10.0.0.1</code>, answered by a fresh ACK. If the laptop leaves and never renews, the address goes back to the pool.",
            },
            {
                stage: seqHTML(W, H, lanes("n-act", "n-out", "169.254.17.9  (self-assigned)", "down or unreachable"), [
                    { from: 0, to: 1, y: 120, text: "DISCOVER  ---  no answer", state: "e-idle" },
                    { from: 0, to: 1, y: 170, text: "DISCOVER  ---  no answer", state: "e-idle" },
                    { from: 0, to: 1, y: 220, text: "DISCOVER  ---  no answer", state: "e-idle" },
                ], [{ x: 330, y: 262, text: "the laptop gives up and picks 169.254.x.x by itself" }]),
                note: "The failure case. If <strong>nobody answers the DISCOVER</strong>, the laptop retries, then assigns itself a link-local address from <code>169.254.0.0/16</code> (APIPA). It has no gateway and no DNS, so it reaches nothing useful. Seeing <code>169.254.x.x</code> means: go and check the DHCP path.",
            },
            {
                stage: seqHTML(W, H, lanes("n-done", "n-done", "10.0.0.42/24"), upTo(4, -1), [{ x: 130, y: 104, text: "borrowed 24h, renewed at 12h" }, { x: 530, y: 104, text: "servers get a reservation" }]),
                note: "<b>Conclusion.</b> DHCP breaks the chicken-and-egg with broadcast: DISCOVER, OFFER, REQUEST, ACK, and the laptop has an address, mask, gateway and DNS. The address is a lease, so it can change between reboots - which is why servers get <strong>reservations</strong> or static addresses - and <code>169.254.x.x</code> always means the DHCP exchange failed.",
            },
        ];
    },
};

/* ---- 8. Ports and sockets ---- */

VIZ["sockets"] = {
    title: "One port, many connections - the four-tuple",
    legend: [["lg-act", "new or active"], ["lg-cmp", "row the kernel matches"], ["lg-done", "established"], ["lg-out", "refused"], ["lg-idle", "not yet"]],
    build() {
        const W = 660;
        const H = 268;
        /* n = clients already accepted, act = index drawn as active,
           pend = index whose SYN has arrived but accept() has not returned yet */
        const draw = (n, act, pend = -1) => {
            let s = boxHTML(252, 20, 156, 44, "server :443", n === 0 && pend < 0 ? "n-act" : "n-done", "one listening socket");
            const ys = [110, 168, 226];
            const clients = ["client A  1.2.3.4:51514", "client B  5.6.7.8:44120", "client A  1.2.3.4:51520"];
            clients.forEach((c, i) => {
                const shown = i < n;
                const live = i === act || i === pend;
                s += boxHTML(30, ys[i] - 20, 210, 40, c, live ? "n-act" : shown ? "n-done" : "n-idle");
                s += pathHTML(`M240 ${ys[i]} H330 V64`, live ? "e-act" : shown ? "e-done" : "e-idle");
                s += boxHTML(420, ys[i] - 20, 210, 40, shown ? `fd ${4 + i}` : "-", !shown ? "n-idle" : i === act ? "n-act" : "n-done", shown ? "ESTABLISHED" : i === pend ? "handshake in the kernel" : "");
            });
            return svgHTML(W, H, s);
        };
        const table = (rows, marks) =>
            dataGridHTML([["socket table", "local", "remote", "state"], ...rows.map((r) => [r[0] || "socket", ...r.slice(1)])], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
        const lab = (n) => { const m = { ...head }; for (let r = 1; r <= n; r++) m[`${r},0`] = "is-head"; return m; };
        const R = [
            ["listen", "0.0.0.0:443", "*:*", "LISTEN"],
            ["", "9.9.9.9:443", "1.2.3.4:51514", "ESTABLISHED"],
            ["", "9.9.9.9:443", "5.6.7.8:44120", "ESTABLISHED"],
            ["", "9.9.9.9:443", "1.2.3.4:51520", "ESTABLISHED"],
        ];
        const refused = svgHTML(W, 112,
            boxHTML(30, 26, 210, 40, "client C  7.7.7.7:40000", "n-act") +
            arrowHTML(246, 38, 414, 38, "e-act", "SYN  to 9.9.9.9:8080") +
            arrowHTML(414, 56, 246, 56, "e-idle") +
            capHTML(330, 76, "RST  =  connection refused") +
            boxHTML(420, 26, 210, 40, "9.9.9.9:8080", "n-out", "no socket in LISTEN here")
        );

        return [
            {
                stage: draw(0) + table([R[0]], lab(1)),
                note: "A server calls <code>bind()</code> then <code>listen()</code> on port 443. That creates <strong>one</strong> socket, and it is not a connection - it is a queue for arriving handshakes. Its remote side is <code>*:*</code>: anyone.",
            },
            {
                stage: draw(0, -1, 0) + table([R[0]], { ...lab(1), "1,1": "is-cmp", "1,2": "is-cmp", "1,3": "is-cmp" }),
                note: "Client A sends a SYN from <code>1.2.3.4:51514</code>. The kernel looks for a socket with exactly that four-tuple and finds none, so it falls back to the <strong>LISTEN</strong> row, whose remote <code>*:*</code> matches anyone. The kernel completes the handshake by itself and puts the new connection in the queue.",
            },
            {
                stage: draw(1, 0) + table([R[0], R[1]], { ...lab(2), "2,2": "is-act" }),
                note: "<code>accept()</code> takes the connection out of the queue and returns a <em>new</em> file descriptor, <code>fd 4</code>. The listening socket is untouched and still on port 443 - two sockets now share that port number.",
            },
            {
                stage: draw(2, 1) + table([R[0], R[1], R[2]], { ...lab(3), "3,2": "is-act" }),
                note: "A second client connects to the same port and gets <code>fd 5</code>. No conflict: the kernel demultiplexes on the <strong>four-tuple</strong> <code>(src ip, src port, dst ip, dst port)</code>, and the remote address differs.",
            },
            {
                stage: draw(3, 2) + table(R, { ...lab(4), "4,2": "is-act" }),
                note: "Even the <em>same client</em> can open a second connection - it just picks a different ephemeral source port, <code>51520</code> instead of <code>51514</code>. Only one of the four fields has to differ for the tuple to be unique.",
            },
            {
                stage: draw(3, 1) + table(R, { ...lab(4), "3,1": "is-cmp", "3,2": "is-cmp", "3,3": "is-cmp" }),
                note: "Now a data packet arrives: source <code>5.6.7.8:44120</code>, destination <code>9.9.9.9:443</code>. The kernel looks up the full four-tuple, finds exactly one row, and puts the bytes in the buffer of <code>fd 5</code>. The other two sockets on port 443 never see them.",
            },
            {
                stage: draw(3, -1) + table(R, { ...lab(4), "2,1": "is-cmp", "3,1": "is-cmp", "4,1": "is-cmp" }),
                note: "The same local <code>9.9.9.9:443</code> appears three times, and it could appear a million times. So \"how many connections can a server take on port 443?\" has nothing to do with ports: it is bounded by memory and file descriptors, not by 65535. <strong>The client is the one that runs out of ports</strong> - roughly 28,000 ephemeral ports per destination pair on Linux.",
            },
            {
                stage: refused + table([["listen", "0.0.0.0:443", "*:*", "LISTEN"], ["listen", "127.0.0.1:8080", "*:*", "LISTEN"], ["", "9.9.9.9:443", "1.2.3.4:51514", "ESTABLISHED"]], { ...lab(3), "2,1": "is-act" }),
                note: "The failure case. A SYN arrives for <code>9.9.9.9:8080</code>. The only listener on 8080 is bound to <code>127.0.0.1</code>, which means this machine only, so no row matches and the kernel answers with a reset: <strong>connection refused</strong>. <code>0.0.0.0</code> would have meant every interface. This is the single most common container networking mistake.",
            },
            {
                stage: draw(3, -1) + table(R, { ...lab(4), "1,3": "is-done", "2,3": "is-done", "3,3": "is-done", "4,3": "is-done" }),
                note: "<b>Conclusion.</b> A port is not a connection. The kernel finds the socket by the full four-tuple, so one listening port serves any number of clients; the limits are memory and file descriptors on the server and ephemeral ports on the client. This table is what <code>ss -tanp</code> prints, and \"connection refused\" asks one question of it: <strong>is anything in LISTEN on that address and port?</strong>",
            },
        ];
    },
};

/* ---- 9. UDP vs TCP ---- */

VIZ["udp-vs-tcp"] = {
    title: "The same five messages, two transports",
    legend: [["lg-act", "in flight / just arrived"], ["lg-done", "delivered"], ["lg-cmp", "out of order"], ["lg-idle", "lost or not sent yet"]],
    options: [
        { value: "udp", label: "Five messages over UDP" },
        { value: "tcp", label: "Five messages over TCP" },
    ],
    build(option) {
        const mode = option || "udp";
        const W = 660;
        const H = 300;
        const lanes = [
            { x: 130, label: "sender", sub: mode === "udp" ? "sendto()" : "send()" },
            { x: 530, label: "receiver", sub: mode === "udp" ? "recvfrom()" : "recv()" },
        ];
        const app = (items, marks) => dataGridHTML([["what the app reads", ...items]], marks);
        const frames = [];

        if (mode === "udp") {
            const head = { "0,0": "is-head" };
            const ys = [108, 144, 180, 216, 252];
            /* datagrams in ARRIVAL order: 2 and 3 swap on the way, 4 never arrives */
            const order = ["datagram 1", "datagram 3", "datagram 2", "datagram 4  ---  lost", "datagram 5"];
            const arrived = (n, act = []) => order.slice(0, n).map((text, i) => ({ from: 0, to: 1, y: ys[i], text, state: i === 3 ? "e-idle" : act.includes(i) ? "e-act" : "e-done" }));

            frames.push({
                stage: seqHTML(W, H, lanes, [], [{ x: 330, y: 140, text: "no handshake - there is nothing to set up" }, { x: 330, y: 166, text: "5 messages waiting to go:  1  2  3  4  5" }]) + app(["nothing yet"], head),
                note: "The sender has five small messages. UDP has <strong>no setup</strong>: no handshake, no connection, no state on either side. The very first packet already carries data.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [{ from: 0, to: 1, y: ys[0], text: "datagram 1", state: "e-act" }]) + app(["1"], { ...head, "0,1": "is-act" }),
                note: "One <code>sendto()</code> becomes exactly one datagram on the wire, and it is delivered <strong>whole or not at all</strong>. Message 1 arrives and one <code>recvfrom()</code> returns exactly message 1 - boundaries are kept.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [
                    { from: 0, to: 1, y: ys[0], text: "datagram 1", state: "e-done" },
                    { from: 0, to: 1, y: ys[1], text: "datagram 2", state: "e-act" },
                    { from: 0, to: 1, y: ys[2], text: "datagram 3", state: "e-act" },
                ], [{ x: 330, y: 222, text: "no ACK came back for 1 - and none is expected" }]) + app(["1"], { ...head, "0,1": "is-done" }),
                note: "The sender does not wait for anything. It pushes 2 and 3 as fast as the NIC accepts them - there is no window, no ACK, no round trip to pay for. It also has no idea whether 1 arrived.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, arrived(3, [1, 2]), [{ x: 330, y: 222, text: "2 and 3 took different routes - 3 got there first" }]) + app(["1", "3", "2"], { ...head, "0,1": "is-done", "0,2": "is-cmp", "0,3": "is-cmp" }),
                note: "2 and 3 took different routes and arrive <strong>swapped</strong>. UDP hands them up in arrival order: the app reads <code>1, 3, 2</code>. If order matters to you, you must number the messages yourself.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, arrived(4), [{ x: 330, y: 238, text: "dropped by a full router queue" }]) + app(["1", "3", "2"], { ...head, "0,1": "is-done", "0,2": "is-done", "0,3": "is-done" }),
                note: "A router queue fills and drops number 4. <strong>Nobody is told.</strong> Not the sender, not the receiver, not the application - the packet simply never existed as far as either end knows.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, arrived(5, [4])) + app(["1", "3", "2", "5"], { ...head, "0,1": "is-done", "0,2": "is-done", "0,3": "is-done", "0,4": "is-act" }),
                note: "Datagram 5 arrives and is handed up at once: the app reads <code>1, 3, 2, 5</code>. UDP did not wait for 4 because UDP does not know a 4 was ever sent. No stall, no gap report.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, arrived(5)) + dataGridHTML([["what the app reads", "1", "3", "2", "5"], ["app's own numbering says", "ok", "early", "late", "4 missing"]], { ...head, "1,0": "is-head", "0,1": "is-done", "0,2": "is-done", "0,3": "is-done", "0,4": "is-done", "1,2": "is-cmp", "1,3": "is-cmp", "1,4": "is-act" }),
                note: "So the application does the work itself: it puts its own sequence number inside every message. Now it can see that 3 came early and that 4 never came, and <strong>it decides what to do</strong>. A voice call skips 4 (late audio is useless), DNS just asks again, QUIC resends it.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [
                    { from: 0, to: 1, y: 130, text: "5 sent, 0 round trips of setup", state: "e-done" },
                    { from: 0, to: 1, y: 190, text: "4 arrived, 2 of them swapped", state: "e-done" },
                ]) + app(["1", "3", "2", "5"], { ...head, "0,1": "is-done", "0,2": "is-done", "0,3": "is-done", "0,4": "is-done" }),
                note: "<b>Conclusion.</b> <strong>UDP = IP plus ports plus a checksum</strong>: 8 bytes of header, no setup and no promises. 4 of 5 messages arrived, out of order, with zero delay. You take it when late data is worthless (voice, video, games), when you have one small request and reply (DNS), or when you intend to build your own reliability (QUIC).",
            });
        } else {
            const hs = (states) => ["SYN", "SYN + ACK", "ACK"].map((text, i) => ({ from: i === 1 ? 1 : 0, to: i === 1 ? 0 : 1, y: 106 + i * 36, text, state: states[i] }));
            const blocked = { "0,0": "is-head", "0,1": "is-done", "0,2": "is-done", "0,3": "is-done", "0,4": "is-empty" };

            frames.push({
                stage: seqHTML(W, H, lanes, hs(["e-act", "e-idle", "e-idle"])) + app(["nothing yet"], { "0,0": "is-head" }),
                note: "TCP will not carry a single byte until both ends agree to talk. The sender starts with a <strong>SYN</strong>; the five messages wait.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, hs(["e-done", "e-done", "e-done"]), [{ x: 330, y: 222, text: "connection established: 1 round trip spent, 0 bytes delivered" }]) + app(["nothing yet"], { "0,0": "is-head" }),
                note: "SYN, SYN + ACK, ACK. You pay <strong>one full round trip</strong> before any data moves - the price of everything that follows. Both kernels now hold sequence numbers, buffers and timers for this connection.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [...hs(["e-done", "e-done", "e-done"]), { from: 0, to: 1, y: 220, text: "seq 1  bytes 1-3", state: "e-act" }]) + app(["1", "2", "3"], { "0,0": "is-head", "0,1": "is-act", "0,2": "is-act", "0,3": "is-act" }),
                note: "Now data flows - and it is a <strong>byte stream</strong>, not messages. Three application writes may arrive as one segment, or one write may be split across two. TCP preserves bytes, never boundaries.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [
                    { from: 0, to: 1, y: 110, text: "seq 1-3", state: "e-done" },
                    { from: 1, to: 0, y: 160, text: "ACK 4", state: "e-act" },
                ], [{ x: 330, y: 206, text: "ACK 4 = I have everything below 4, send 4 next" }]) + app(["1", "2", "3"], { "0,0": "is-head", "0,1": "is-done", "0,2": "is-done", "0,3": "is-done" }),
                note: "The receiver answers <code>ACK 4</code>: \"I have everything below 4, send 4 next\". Unlike UDP, the sender now <strong>knows</strong> that 1-3 arrived and can forget them.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [
                    { from: 0, to: 1, y: 106, text: "seq 1-3", state: "e-done" },
                    { from: 1, to: 0, y: 142, text: "ACK 4", state: "e-done" },
                    { from: 0, to: 1, y: 182, text: "seq 4  ---  lost", state: "e-idle" },
                    { from: 0, to: 1, y: 250, text: "seq 5", state: "e-act" },
                ], [{ x: 330, y: 204, text: "segment 4 dropped by a full queue" }]) + app(["1", "2", "3", "blocked"], blocked),
                note: "Segment 4 is lost. Segment 5 <em>arrives</em> - but TCP will not hand it up, because the app must see bytes in order. This is <strong>head-of-line blocking</strong>, and it is the price of the ordering guarantee.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [
                    { from: 0, to: 1, y: 120, text: "seq 5  (kept in the receive buffer)", state: "e-done" },
                    { from: 1, to: 0, y: 176, text: "dup ACK 4", state: "e-act" },
                ], [{ x: 330, y: 222, text: "the receiver holds 5 but can only say: still need 4" }]) + app(["1", "2", "3", "blocked"], blocked),
                note: "The receiver keeps 5 in its buffer and answers with <code>ACK 4</code> again - a <strong>duplicate ACK</strong>: \"something arrived, but I am still waiting for 4\". The sender has just learned that there is a hole.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [
                    { from: 1, to: 0, y: 120, text: "dup ACK 4", state: "e-done" },
                    { from: 0, to: 1, y: 176, text: "retransmit seq 4", state: "e-act" },
                ], [{ x: 330, y: 222, text: "triggered by 3 duplicate ACKs, or by the timer" }]) + app(["1", "2", "3", "blocked"], blocked),
                note: "The sender resends 4. Two things can trigger this: <strong>three duplicate ACKs</strong> (fast, about one round trip) or, when too little data follows the loss as here, the <strong>retransmission timer</strong>. Either way, the application knows nothing about any of it.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [
                    { from: 0, to: 1, y: 140, text: "seq 4 arrives", state: "e-done" },
                    { from: 1, to: 0, y: 200, text: "ACK 6", state: "e-done" },
                ]) + app(["1", "2", "3", "4", "5"], { "0,0": "is-head", "0,1": "is-done", "0,2": "is-done", "0,3": "is-done", "0,4": "is-act", "0,5": "is-act" }),
                note: "4 arrives, and 4 <em>and</em> 5 are released together; one <code>ACK 6</code> covers both. <strong>The application saw a perfect, ordered stream</strong> and never learned there was loss - only that there was a pause.",
            });
            frames.push({
                stage: seqHTML(W, H, lanes, [
                    { from: 0, to: 1, y: 130, text: "FIN", state: "e-done" },
                    { from: 1, to: 0, y: 170, text: "ACK", state: "e-done" },
                    { from: 1, to: 0, y: 210, text: "FIN", state: "e-done" },
                    { from: 0, to: 1, y: 250, text: "ACK", state: "e-done" },
                ]) + app(["1", "2", "3", "4", "5"], { "0,0": "is-head", "0,1": "is-done", "0,2": "is-done", "0,3": "is-done", "0,4": "is-done", "0,5": "is-done" }),
                note: "<b>Conclusion.</b> The connection is closed in each direction separately, and the kernel did all the work. Compare the two runs: <strong>UDP delivered 4 of 5 in the wrong order, instantly; TCP delivered 5 of 5 in order, with a setup round trip and a stall.</strong> Neither is better - they are different trades against latency.",
            });
        }
        return frames;
    },
};

/* ---- 10. TCP handshake and teardown ---- */

VIZ["tcp-handshake"] = {
    title: "Three-way handshake, data, four-way close",
    legend: [["lg-act", "this segment"], ["lg-done", "already sent"], ["lg-idle", "not yet"]],
    build() {
        const W = 660;
        const H = 460;
        const M = [
            { from: 0, to: 1, y: 108, text: "SYN  seq=x" },
            { from: 1, to: 0, y: 152, text: "SYN+ACK  seq=y ack=x+1" },
            { from: 0, to: 1, y: 196, text: "ACK  ack=y+1" },
            { from: 0, to: 1, y: 250, text: "GET /  (data, seq=x+1)" },
            { from: 1, to: 0, y: 294, text: "200 OK  (data + ACK)" },
            { from: 0, to: 1, y: 344, text: "FIN" },
            { from: 1, to: 0, y: 378, text: "ACK" },
            { from: 1, to: 0, y: 412, text: "FIN" },
            { from: 0, to: 1, y: 446, text: "ACK" },
        ];
        const upTo = (n) => M.slice(0, n).map((m, i) => ({ ...m, state: i === n - 1 ? "e-act" : "e-done" }));
        const lanes = (c, s) => [
            { x: 130, label: "client", sub: c, state: "n-idle" },
            { x: 530, label: "server", sub: s, state: "n-idle" },
        ];

        return [
            {
                stage: seqHTML(W, H, lanes("CLOSED", "LISTEN"), []),
                note: "The server is in <strong>LISTEN</strong>; the client has nothing at all. A TCP connection is not a wire - it is <em>agreed state in two kernels</em>, and the handshake is how they agree.",
            },
            {
                stage: seqHTML(W, H, lanes("SYN_SENT", "LISTEN"), upTo(1)),
                note: "<strong>SYN</strong> carries the client's randomly chosen initial sequence number <code>x</code>. Random, not zero, so an old or forged segment cannot be injected into a new connection.",
            },
            {
                stage: seqHTML(W, H, lanes("SYN_SENT", "SYN_RCVD"), upTo(2)),
                note: "<strong>SYN+ACK</strong> does two jobs at once: it acknowledges <code>x+1</code> and announces the server's own <code>y</code>. Both directions are being set up, because TCP is full duplex - two independent byte streams in one connection.",
            },
            {
                stage: seqHTML(W, H, lanes("ESTABLISHED", "SYN_RCVD"), upTo(3)),
                note: "<strong>ACK</strong> completes it. The client is ESTABLISHED here; the server becomes ESTABLISHED when this arrives, and <em>only then</em> does <code>accept()</code> return.",
            },
            {
                stage: seqHTML(W, H, lanes("ESTABLISHED", "ESTABLISHED"), upTo(4), [{ x: 330, y: 228, text: "1 RTT already spent before this byte moved" }]),
                note: "Only now can data flow. That is the tax: <strong>one full round trip before the first byte</strong>, plus another one or two if TLS follows. On a 80 ms path, a request that transfers 2 KB still takes 240 ms.",
            },
            {
                stage: seqHTML(W, H, lanes("ESTABLISHED", "ESTABLISHED"), upTo(5)),
                note: "The response comes back, and its ACK rides along in the same segment - <strong>piggybacking</strong>. Pure ACKs are avoided when there is data to carry them.",
            },
            {
                stage: seqHTML(W, H, lanes("FIN_WAIT_1", "ESTABLISHED"), upTo(6)),
                note: "Closing takes four segments because each direction closes separately. The client's <strong>FIN</strong> means \"I have no more data\" - not \"stop talking\".",
            },
            {
                stage: seqHTML(W, H, lanes("FIN_WAIT_2", "CLOSE_WAIT"), upTo(7)),
                note: "The server ACKs and enters <strong>CLOSE_WAIT</strong>. It may keep sending for as long as it likes. A pile of sockets stuck in CLOSE_WAIT is a famous bug signature: <em>the application forgot to call close()</em>.",
            },
            {
                stage: seqHTML(W, H, lanes("TIME_WAIT", "LAST_ACK"), upTo(8)),
                note: "When the server is finished it sends its own <strong>FIN</strong>. Now both directions are shut.",
            },
            {
                stage: seqHTML(W, H, lanes("TIME_WAIT  (2 x MSL)", "CLOSED"), upTo(9), [{ x: 130, y: 92, text: "waits ~60s before releasing the tuple" }]),
                note: "The final ACK closes the server immediately, but the client sits in <strong>TIME_WAIT</strong> for about 60 seconds. It is holding the four-tuple hostage so a delayed duplicate cannot land in a brand-new connection reusing the same ports.",
            },
            {
                stage: seqHTML(W, H, lanes("CLOSED", "CLOSED"), M.map((m) => ({ ...m, state: "e-done" }))),
                note: "Whoever closes first pays the TIME_WAIT. That is why a load generator - or a proxy that opens a fresh connection per request - exhausts local ports long before the server breaks a sweat, and why <strong>connection reuse (keep-alive) is the single biggest easy win</strong> in client performance.",
            },
        ];
    },
};

/* ---- 11. Reliability and retransmission ---- */

VIZ["tcp-retransmission"] = {
    title: "How TCP notices a segment is missing",
    legend: [["lg-act", "this segment"], ["lg-done", "acknowledged"], ["lg-out", "lost"], ["lg-idle", "waiting"]],
    options: [
        { value: "fast", label: "Recovery by fast retransmit" },
        { value: "rto", label: "Recovery by timeout (RTO)" },
    ],
    build(option) {
        const mode = option || "fast";
        const W = 660;
        const H = 340;
        const lanes = (c, s) => [
            { x: 130, label: "sender", sub: c },
            { x: 530, label: "receiver", sub: s },
        ];
        const f = [];

        if (mode === "fast") {
            f.push({
                stage: seqHTML(W, H, lanes("5 segments in flight", "expects seq 1000"), [1000, 2000, 3000, 4000, 5000].map((n, i) => ({ from: 0, to: 1, y: 110 + i * 44, text: `seq ${n}`, state: "e-act" }))),
                note: "Five segments of 1000 bytes go out back to back. TCP numbers <strong>bytes, not packets</strong>: <code>seq 2000</code> means \"this segment starts at byte 2000 of the stream\".",
            });
            f.push({
                stage: seqHTML(W, H, lanes("4 still unacknowledged", "got 1000-1999"), [
                    { from: 0, to: 1, y: 120, text: "seq 1000", state: "e-done" },
                    { from: 1, to: 0, y: 180, text: "ACK 2000", state: "e-act" },
                ], [{ x: 330, y: 226, text: "ACK 2000 = I have every byte below 2000" }]),
                note: "<code>seq 1000</code> arrives and the receiver answers <code>ACK 2000</code>. The ACK is <strong>cumulative</strong>: it means \"I have everything below 2000, send me 2000 next\".",
            });
            f.push({
                stage: seqHTML(W, H, lanes("knows nothing yet", "expects seq 2000"), [
                    { from: 0, to: 1, y: 120, text: "seq 1000", state: "e-done" },
                    { from: 0, to: 1, y: 180, text: "seq 2000  ---  lost", state: "e-idle" },
                ], [{ x: 330, y: 226, text: "queue overflow at a router - segment 2000 vanishes" }]),
                note: "Meanwhile <code>seq 2000</code> is dropped by a full queue somewhere in the middle of the network. Nobody reports it: the router just discards the packet, and the sender carries on.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("dupACK count = 1", "hole at 2000, holds 3000"), [
                    { from: 0, to: 1, y: 120, text: "seq 3000", state: "e-done" },
                    { from: 1, to: 0, y: 180, text: "dup ACK 2000  (1)", state: "e-act" },
                ], [{ x: 330, y: 226, text: "3000 is kept, but the ACK cannot move past the hole" }]),
                note: "<code>seq 3000</code> arrives. The receiver keeps it, but it cannot acknowledge it - the cumulative ACK is stuck at the hole. So it repeats <code>ACK 2000</code>. A <strong>duplicate ACK means \"something got through, but not the thing I need\"</strong>.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("dupACK count = 3", "hole at 2000, holds 3000-5999"), [
                    { from: 0, to: 1, y: 110, text: "seq 4000", state: "e-done" },
                    { from: 1, to: 0, y: 154, text: "dup ACK 2000  (2)", state: "e-act" },
                    { from: 0, to: 1, y: 198, text: "seq 5000", state: "e-done" },
                    { from: 1, to: 0, y: 242, text: "dup ACK 2000  (3)", state: "e-act" },
                ]),
                note: "4000 and 5000 arrive too, and each one produces one more <code>ACK 2000</code>. The sender has now counted <strong>three duplicates</strong> of the same ACK.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("3 duplicates: act now", "hole at 2000"), [
                    { from: 1, to: 0, y: 120, text: "dup ACK 2000  (1)", state: "e-done" },
                    { from: 1, to: 0, y: 160, text: "dup ACK 2000  (2)", state: "e-done" },
                    { from: 1, to: 0, y: 200, text: "dup ACK 2000  (3)", state: "e-act" },
                ], [{ x: 330, y: 244, text: "three duplicates = strong evidence of loss, not reordering" }]),
                note: "Why three? One or two duplicates usually just mean <em>reordering</em>. Three is the compromise: sensitive enough to react in well under a timeout, conservative enough not to retransmit healthy data.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("fast retransmit, window halved", "hole at 2000"), [
                    { from: 0, to: 1, y: 150, text: "retransmit seq 2000", state: "e-act" },
                ], [{ x: 330, y: 196, text: "sent immediately - no timer involved" }]),
                note: "<strong>Fast retransmit</strong>: resend the missing segment at once, without waiting for the retransmission timer. The sender also halves its congestion window, because loss is treated as a signal that the path is full.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("recovered", "stream complete to 5999"), [
                    { from: 0, to: 1, y: 130, text: "seq 2000", state: "e-done" },
                    { from: 1, to: 0, y: 190, text: "ACK 6000", state: "e-act" },
                ], [{ x: 330, y: 236, text: "one ACK covers 2000, 3000, 4000 and 5000" }]),
                note: "The hole is filled and the ACK jumps straight from <code>2000</code> to <code>6000</code> - one ACK covering everything that was buffered. The whole recovery cost about <strong>one round trip</strong>.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("resends only the gap", "lists what it holds"), [
                    { from: 1, to: 0, y: 130, text: "ACK 2000  +  SACK 3000-5999", state: "e-done" },
                    { from: 0, to: 1, y: 190, text: "resend 2000-2999 only", state: "e-done" },
                ], [{ x: 330, y: 236, text: "without SACK a naive sender would resend 2000 to 5999" }]),
                note: "<b>Conclusion.</b> Number every byte, acknowledge cumulatively, and treat three duplicate ACKs as proof of a hole: the lost segment is resent in about one round trip, with no timer. With <strong>SACK</strong> (always on today) each duplicate ACK also lists the blocks the receiver already holds, so the sender only ever resends the true gap.",
            });
        } else {
            f.push({
                stage: seqHTML(W, H, lanes("RTT ~ 50ms, RTO 250ms", "expects seq 1000"), [
                    { from: 0, to: 1, y: 130, text: "seq 1000", state: "e-act" },
                ], [{ x: 330, y: 176, text: "the last segment of a request - nothing follows it" }]),
                note: "Now the sender has only one segment outstanding - the last of a request, say. As it sends <code>seq 1000</code> it starts a timer, the <strong>retransmission timeout</strong> (RTO), here <code>250ms</code> on a path with a <code>50ms</code> round trip.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("timer running: 250ms", "expects seq 1000"), [
                    { from: 0, to: 1, y: 130, text: "seq 1000  ---  lost", state: "e-idle" },
                ], [{ x: 330, y: 176, text: "nothing else in flight to trigger duplicate ACKs" }]),
                note: "The segment is lost. Because nothing follows it, the receiver gets nothing at all, so <strong>no duplicate ACKs can ever arrive</strong>. Fast retransmit is useless here; only the timer can save the connection.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("waiting... 250ms", "silent"), [], [{ x: 330, y: 150, text: "RTO = smoothed RTT + 4 x RTT variance" }, { x: 330, y: 176, text: "measured continuously from every ACK" }]),
                note: "The timeout is derived from the measured round-trip time, not a constant: <code>RTO = SRTT + 4 x RTTVAR</code>. A jittery path gets a longer timer; a stable LAN gets a short one. Linux keeps the margin above the round trip at 200 ms or more.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("RTO fired at 250ms", "silent"), [
                    { from: 0, to: 1, y: 140, text: "retransmit seq 1000", state: "e-act" },
                ], [{ x: 330, y: 186, text: "cwnd collapses to 1 segment, slow start restarts" }]),
                note: "When the timer fires the reaction is brutal: retransmit, and drop the congestion window <strong>all the way back to one segment</strong>. A timeout is treated as evidence that the sender's whole model of the path was wrong.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("RTO doubled -> 500ms", "silent"), [
                    { from: 0, to: 1, y: 120, text: "retransmit  ---  lost again", state: "e-idle" },
                ], [{ x: 330, y: 168, text: "backoff: 250ms, 500ms, 1s, 2s, 4s ..." }]),
                note: "If that is lost too, the timer <strong>doubles</strong>. Exponential backoff protects a network that is already in trouble from being hammered - but it is why a brief outage can leave a connection frozen for seconds after the network is healthy again.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("RTO fired again at 750ms", "silent"), [
                    { from: 0, to: 1, y: 140, text: "retransmit seq 1000  (2nd try)", state: "e-act" },
                ], [{ x: 330, y: 186, text: "250ms + 500ms = 750ms after the first send" }]),
                note: "The second timer fires <code>500ms</code> later, so the third copy of <code>seq 1000</code> leaves <code>750ms</code> after the first one. This time the network lets it through.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("recovered, cwnd 1 segment", "got 1000-1999"), [
                    { from: 0, to: 1, y: 130, text: "retransmit seq 1000", state: "e-done" },
                    { from: 1, to: 0, y: 190, text: "ACK 2000", state: "e-act" },
                ], [{ x: 330, y: 236, text: "answered after about 800ms instead of 50ms" }]),
                note: "<code>ACK 2000</code> finally comes back about <code>800ms</code> after the first send - sixteen times the normal <code>50ms</code> round trip. And the sender restarts from a window of one segment, so the next few round trips are slow as well.",
            });
            f.push({
                stage: dataGridHTML([
                    ["recovery", "fast retransmit", "timeout (RTO)"],
                    ["noticed by", "3 dup ACKs", "the timer"],
                    ["wait", "~1 RTT (50ms)", "250ms or more"],
                    ["window", "halved", "1 segment"],
                ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,0": "is-head", "2,0": "is-head", "3,0": "is-head", "1,1": "is-done", "2,1": "is-done", "3,1": "is-done", "1,2": "is-act", "2,2": "is-act", "3,2": "is-act" }),
                note: "<b>Conclusion.</b> This is the difference you feel in production. Fast retransmit costs about <strong>one RTT</strong>; an RTO costs <strong>hundreds of milliseconds</strong> and destroys throughput. It is the usual explanation for a p99 latency of almost exactly ~200 ms or ~1 s while p50 is 5 ms.",
            });
        }
        return f;
    },
};

/* ---- 12. Flow control / sliding window ---- */

VIZ["tcp-window"] = {
    title: "Flow control - the receiver sets the pace",
    legend: [["lg-done", "acknowledged"], ["lg-act", "in flight"], ["lg-cmp", "may send now"], ["lg-idle", "blocked by the window"]],
    build() {
        const stream = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        const paint = (acked, inflight, winEnd) => {
            const marks = {};
            const tags = {};
            stream.forEach((_, i) => {
                if (i < acked) marks[i] = "is-done";
                else if (i < acked + inflight) marks[i] = "is-active";
                else if (i < winEnd) marks[i] = "is-window";
                else marks[i] = "is-dim";
            });
            if (acked < stream.length) tags[acked] = "snd.una";
            if (acked + inflight < stream.length) tags[acked + inflight] = "snd.nxt";
            if (winEnd < stream.length) tags[winEnd] = "win end";
            return cellsHTML(stream, marks, tags);
        };
        const buf = (used, cap, label) =>
            dataGridHTML([[label, ...Array.from({ length: cap }, (_, i) => (i < used ? "data" : ""))]], {
                "0,0": "is-head",
                ...Object.fromEntries(Array.from({ length: cap }, (_, i) => [`0,${i + 1}`, i < used ? "is-act" : "is-empty"])),
            });

        return [
            {
                stage: paint(0, 0, 6) + buf(0, 6, "receive buffer  (rwnd = 6)"),
                note: "The receiver advertises a <strong>window</strong> in every ACK: \"I have room for 6 more segments\". This has nothing to do with the network - it is purely about the receiver's own buffer.",
            },
            {
                stage: paint(0, 4, 6) + buf(0, 6, "receive buffer  (rwnd = 6)"),
                note: "The sender may have up to 6 unacknowledged segments outstanding. It sends 4. Everything past the window end is <strong>blocked</strong> even though the application has already written it.",
            },
            {
                stage: paint(2, 2, 8) + buf(2, 6, "receive buffer  (rwnd = 4)"),
                note: "Two segments arrive and are acknowledged, so the window <strong>slides</strong> right - the sender may now use bytes further along the stream. But the application has not read them yet, so the receiver's free space has <em>shrunk</em> to 4.",
            },
            {
                stage: paint(4, 2, 8) + buf(4, 6, "receive buffer  (rwnd = 2)"),
                note: "The application is slow - a database write, a GC pause, a blocked thread. Data keeps arriving and piling up. Every ACK now carries a <strong>smaller</strong> window: the receiver is applying the brakes without any explicit \"slow down\" message.",
            },
            {
                stage: paint(6, 0, 6) + buf(6, 6, "receive buffer  (rwnd = 0)  FULL"),
                note: "<strong>Zero window.</strong> The sender must stop dead, even if the network is completely idle. On the sending side <code>send()</code> now blocks (or returns <code>EAGAIN</code>) - which is how backpressure reaches your application code.",
            },
            {
                stage: paint(6, 1, 6) + buf(6, 6, "receive buffer  (rwnd = 0)  FULL"),
                note: "The sender periodically transmits a <strong>window probe</strong> - one byte - because if the window-opening ACK were lost, both sides would wait forever. Reliability protocols are full of these anti-deadlock pokes.",
            },
            {
                stage: paint(6, 0, 12) + buf(2, 6, "receive buffer  (rwnd = 4)"),
                note: "The application finally reads. Space frees, the receiver sends a <strong>window update</strong>, and the sender resumes. In <code>ss -ti</code> this whole story is visible as a growing <code>Recv-Q</code> on one side and <code>Send-Q</code> on the other.",
            },
            {
                stage: paint(9, 3, 12) + buf(1, 6, "receive buffer  (rwnd = 5)"),
                note: "Two windows govern every TCP sender: <strong>rwnd</strong> (what the receiver can absorb) and <strong>cwnd</strong> (what the network can absorb). The sender may have <code>min(rwnd, cwnd)</code> bytes in flight - and knowing which one is the binding constraint is most of TCP performance work.",
            },
            {
                stage: paint(12, 0, 12) + buf(0, 6, "receive buffer  drained"),
                note: "Finally: throughput is <code>window / RTT</code>. On a 100 ms path a 64 KB window caps you at about <strong>5 Mbit/s no matter how fat the pipe is</strong>. That is why window scaling exists - and why a long-distance transfer that refuses to go faster is usually a window problem, not a bandwidth problem.",
            },
        ];
    },
};

/* ---- 13. Congestion control ---- */

VIZ["congestion-control"] = {
    title: "Congestion control - finding the edge without falling off",
    legend: [["lg-act", "this round trip"], ["lg-done", "history"], ["lg-out", "loss detected"], ["lg-cmp", "probing"]],
    options: [
        { value: "reno", label: "Loss-based control (Reno, CUBIC)" },
        { value: "bbr", label: "Model-based control (BBR)" },
    ],
    build(option) {
        const mode = option || "reno";
        const series =
            mode === "reno"
                ? [1, 2, 4, 8, 16, 32, 64, 32, 33, 34, 35, 36, 18, 19, 20, 21]
                : [1, 2, 4, 8, 16, 32, 42, 40, 40, 50, 40, 40, 40, 50];
        const lossAt = mode === "reno" ? [6, 11] : [];
        const notes =
            mode === "reno"
                ? [
                    "A new connection knows <strong>nothing</strong> about the path. It refuses to guess, and starts small: one segment here, to keep the picture simple. Real systems start with ten.",
                    "Every acknowledged round trip <strong>doubles</strong> the window. This is <em>slow start</em> - a terrible name, because it is exponential growth.",
                    "Four segments. At this rate a fat pipe is filled in a handful of round trips, which is exactly the point: probing must be fast or short connections never reach full speed.",
                    "Eight. Notice the cost of an RTT here - on a 100 ms link, six round trips of probing is 600 ms before you are anywhere near line rate.",
                    "Sixteen. The sender is still climbing blind; nothing has pushed back yet.",
                    "Thirty-two. Somewhere ahead, a router queue is beginning to fill with the excess.",
                    "Sixty-four - and a segment is <strong>dropped</strong>. That drop is the network's only feedback signal. Loss is not a failure here; it is the measurement.",
                    "The sender <strong>halves</strong> the window and enters congestion avoidance. Multiplicative decrease: back off hard, because the cost of overshooting is a collapsed queue for everybody.",
                    "Now growth is <strong>additive</strong> - roughly one segment per round trip instead of doubling. This is AIMD, and it is what makes independent TCP flows converge on a fair share.",
                    "Still climbing, one at a time. The sender is cautiously feeling for the edge it just found.",
                    "Approaching the previous ceiling.",
                    "And loss again - the pattern repeats forever. Plot cwnd over time and you get the famous <strong>sawtooth</strong>.",
                    "Halved again. Note what the sawtooth means: a loss-based sender <em>deliberately</em> keeps the bottleneck queue full, because it only learns the limit by exceeding it.",
                    "Climbing again.",
                    "This is why one lost packet on a high-speed long-distance link is so expensive: recovering a large window one segment per RTT takes thousands of round trips.",
                    "<strong>CUBIC</strong> - the Linux default - keeps this shape but replaces the straight line with a cubic curve that races back toward the previous maximum, then flattens near it. Same idea, much better on fast, long paths.",
                ]
                : [
                    "BBR starts the same way - it must still discover the path from nothing.",
                    "Doubling while it measures two things on every ACK: the <strong>delivery rate</strong> and the <strong>minimum RTT</strong>.",
                    "Four. Delivery rate is still rising with the window, so the pipe is not full yet.",
                    "Eight. RTT is flat, which means no queue has formed anywhere.",
                    "Sixteen. Still no queueing delay - keep going.",
                    "Thirty-two, and now the delivery rate <strong>stops rising</strong> while RTT starts to climb. That is the bottleneck: extra packets are going into a queue, not into throughput.",
                    "BBR does not wait for loss. It sets the sending rate to the measured bandwidth and <strong>drains the queue it just built</strong>.",
                    "Cruising at <code>bandwidth x minRTT</code> - the bandwidth-delay product. Full utilisation with an almost <strong>empty</strong> bottleneck queue, so latency stays low.",
                    "Steady state. A loss-based sender would still be climbing until something broke.",
                    "Periodically it <strong>probes</strong>: send 25% faster for one round trip to see whether more bandwidth has appeared.",
                    "If the delivery rate did not improve, the extra was queued - so back off to the measured rate and drain again.",
                    "Cruise. The point of the whole design: <strong>loss and congestion are not the same thing</strong>. A wireless link loses packets when nothing is congested; a deep buffer congests badly while losing nothing.",
                    "That second case is <strong>bufferbloat</strong>: an over-large router buffer absorbs everything, so a loss-based sender keeps pushing and adds hundreds of milliseconds of pure queueing delay to every flow sharing that link.",
                    "The trade-off is real - BBR can be unfair to loss-based flows on a shared bottleneck. Choose it for long, lossy, high-bandwidth paths; measure before you switch.",
                ];

        return series.map((_, i) => {
            const shown = series.slice(0, i + 1);
            const marks = {};
            shown.forEach((__, j) => {
                if (lossAt.includes(j)) marks[j] = "is-out";
                else if (j === i) marks[j] = "is-act";
                else marks[j] = "is-done";
            });
            if (mode === "bbr" && (i === 9 || i === 13)) marks[i] = "is-cmp";
            return {
                stage: barsHTML(shown, marks) + `<div class="viz-caption">congestion window (segments) per round trip - RTT ${i + 1}</div>`,
                note: notes[i],
            };
        });
    },
};

/* ---- 14. MTU and fragmentation ---- */

VIZ["ip-fragmentation"] = {
    title: "MTU - what happens to a packet that does not fit",
    legend: [["lg-act", "being cut"], ["lg-done", "fits the link"], ["lg-out", "dropped"], ["lg-idle", "untouched"]],
    build() {
        const W = 660;
        const H = 250;
        const draw = (segs, note) => {
            let s = capHTML(20, 32, "sender  MTU 9000 (jumbo LAN)", "start");
            s += capHTML(640, 32, "next link  MTU 1500", "end");
            s += pathHTML("M20 60 H640", "e-idle");
            segs.forEach((sg) => {
                s += boxHTML(sg[0], sg[1], sg[2], 38, sg[3], sg[4] || "n-idle", sg[5] || "");
            });
            if (note) s += capHTML(330, 236, note);
            return svgHTML(W, H, s);
        };
        const table = (rows, marks) =>
            dataGridHTML([["fragments", "id", "offset", "more?", "payload"], ...rows.map((r) => [r[0] || "frag", ...r.slice(1)])], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "0,4": "is-head" };
        const lab = (n) => { const m = { ...head }; for (let r = 1; r <= n; r++) m[`${r},0`] = "is-head"; return m; };

        return [
            {
                stage: draw([[60, 90, 540, "IP datagram - 4000 bytes", "n-act"]]) + table([["", "-", "-", "-", "3980 bytes"]], lab(1)),
                note: "Every link has a <strong>maximum transmission unit</strong> - the biggest frame it will carry. Ethernet's is 1500 bytes. Our 4000-byte datagram is legal for IP but far too big for the next hop.",
            },
            {
                stage: draw([[60, 90, 540, "4000 bytes", "n-out"]], "1500-byte limit ahead") + table([["", "-", "-", "-", "3980 bytes"]], lab(1)),
                note: "The router has two options and no third: <strong>fragment it, or drop it</strong>. Which one depends on a single bit in the IP header.",
            },
            {
                stage: draw([
                    [60, 78, 176, "frag 1", "n-done", "offset 0"],
                    [242, 78, 176, "frag 2", "n-done", "offset 185"],
                    [424, 78, 176, "frag 3", "n-done", "offset 370"],
                ]) + table([
                    ["", "0x1a2b", "0", "yes", "1480 bytes"],
                    ["", "0x1a2b", "185", "yes", "1480 bytes"],
                    ["", "0x1a2b", "370", "no", "1020 bytes"],
                ], { ...lab(3), "1,2": "is-act", "2,2": "is-act", "3,2": "is-act" }),
                note: "Fragmenting: three packets sharing one <strong>identification</strong> value, each carrying a byte <strong>offset</strong> (counted in 8-byte units - hence 185, not 1480), and the last one clearing the <em>more fragments</em> flag so the receiver knows where the datagram ends.",
            },
            {
                stage: draw([
                    [60, 78, 176, "frag 1", "n-done"],
                    [242, 78, 176, "frag 2", "n-out"],
                    [424, 78, 176, "frag 3", "n-done"],
                ], "one fragment lost = whole datagram lost") + table([
                    ["", "0x1a2b", "0", "yes", "arrived"],
                    ["", "0x1a2b", "185", "yes", "LOST"],
                    ["", "0x1a2b", "370", "no", "arrived"],
                ], { ...lab(3), "2,4": "is-act" }),
                note: "Why fragmentation is disliked: <strong>reassembly is all or nothing</strong>. Lose one fragment and the other two are discarded after a timer, so a 1% packet loss rate becomes a 3% datagram loss rate. Reassembly also happens only at the <em>final destination</em>, and it burns memory there.",
            },
            {
                stage: draw([[60, 90, 540, "4000 bytes   DF = 1", "n-out"]], "router drops it and reports back") + table([["ICMP", "type 3 code 4", "-", "-", "next-hop MTU = 1500"]], lab(1)),
                note: "So modern senders set the <strong>don't fragment</strong> bit. The router now drops the packet and returns ICMP <em>fragmentation needed</em>, helpfully naming the MTU it can handle. IPv6 removed router fragmentation entirely - this is the only mechanism there.",
            },
            {
                stage: draw([
                    [60, 78, 176, "1500", "n-done"],
                    [242, 78, 176, "1500", "n-done"],
                    [424, 78, 176, "1020", "n-done"],
                ], "sender re-segments at the transport layer") + table([["TCP", "MSS clamped", "-", "-", "1460-byte segments"]], lab(1)),
                note: "<strong>Path MTU discovery</strong>: the sender shrinks its segments and re-sends. TCP does this naturally because it can choose its own segment size - which is why TCP mostly avoids fragmentation altogether by negotiating an MSS during the handshake.",
            },
            {
                stage: draw([[60, 90, 540, "4000 bytes   DF = 1", "n-out"]], "ICMP blocked by a firewall - silence") + table([["", "no reply", "-", "-", "connection hangs"]], lab(1)),
                note: "And the classic failure: a firewall that blocks all ICMP. The packet is dropped, the notification never arrives, and the sender retries the same oversized packet forever. Symptom: <strong>the handshake succeeds and small requests work, but any large response hangs</strong> - an <em>MTU black hole</em>. Suspect it whenever a VPN or tunnel is involved, since each layer of encapsulation steals more bytes.",
            },
        ];
    },
};

/* ---- 15. Traceroute ---- */

VIZ["traceroute"] = {
    title: "Traceroute - mapping a path you cannot see",
    legend: [["lg-act", "probe reaches here"], ["lg-done", "already mapped"], ["lg-out", "TTL expired here"], ["lg-idle", "unknown"]],
    build() {
        const hops = (n, marks) =>
            dataGridHTML([["traceroute", "hop", "router", "rtt"], ...n.map((r) => [r[0] || "probe", ...r.slice(1)])], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
        const lab = (n) => { const m = { ...head }; for (let r = 1; r <= n; r++) m[`${r},0`] = "is-head"; return m; };
        const ROWS = [
            ["", "1", "R1  10.0.0.1", "0.9 ms"],
            ["", "2", "R2  62.115.4.1", "11 ms"],
            ["", "3", "R4  213.155.2.9", "84 ms"],
            ["", "4", "S   93.184.216.34", "86 ms"],
        ];

        return [
            {
                stage: netHTML({ A: "n-act" }, {}, "probe 1 - TTL = 1") + hops([["", "1", "?", "?"]], lab(1)),
                note: "Traceroute has no special protocol. It sends an ordinary packet with the <strong>TTL deliberately set to 1</strong> - engineered to die at the first hop.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-out" }, { "A-R1": "e-act" }, "TTL 1 -> 0 at R1") + hops([ROWS[0]], { ...lab(1), "1,2": "is-act", "1,3": "is-act" }),
                note: "R1 decrements TTL to zero, discards the packet, and - as the standard requires - sends back <strong>ICMP time exceeded</strong>. That reply reveals R1's address and the round-trip time to it.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R2: "n-out" }, { "A-R1": "e-done", "R1-R2": "e-act" }, "probe 2 - TTL = 2") + hops([ROWS[0], ROWS[1]], { ...lab(2), "2,2": "is-act", "2,3": "is-act" }),
                note: "Now TTL = 2. It survives R1, dies at R2, and R2 identifies itself the same way. <strong>Increment and repeat</strong> - that is the entire algorithm.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R2: "n-done", R4: "n-out" }, { "A-R1": "e-done", "R1-R2": "e-done", "R2-R4": "e-act" }, "probe 3 - TTL = 3") + hops([ROWS[0], ROWS[1], ROWS[2]], { ...lab(3), "3,2": "is-act", "3,3": "is-act" }),
                note: "Hop 3 shows the jump from 11 ms to 84 ms. That step is the long-haul link - probably a submarine cable. <strong>Look for the step, not the absolute numbers.</strong>",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R2: "n-done", R4: "n-done", S: "n-act" }, { "A-R1": "e-done", "R1-R2": "e-done", "R2-R4": "e-done", "R4-S": "e-act" }, "probe 4 - reaches the destination") + hops(ROWS, { ...lab(4), "4,2": "is-done", "4,3": "is-done" }),
                note: "The destination is different: it does not report <em>time exceeded</em> but <em>port unreachable</em> (or an echo reply), and traceroute stops. Four hops mapped without any cooperation from the network.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R2: "n-done", R3: "n-idle", R4: "n-done", S: "n-done" }, { "A-R1": "e-done", "R1-R2": "e-done", "R2-R4": "e-done", "R4-S": "e-done" }, "read the output carefully") + hops([ROWS[0], ROWS[1], ["", "3", "* * *", "no reply"], ROWS[3]], { ...lab(4), "3,2": "is-empty", "3,3": "is-empty" }),
                note: "Two things people misread. <code>* * *</code> does <strong>not</strong> mean the packet was lost - most routers simply rate-limit or suppress ICMP, and traffic passes straight through them. And a high RTT at one hop does not mean that hop is slow: it means <em>the router was slow to answer a low-priority ICMP</em>. Only a rise that <strong>persists to the end</strong> is real latency.",
            },
            {
                stage: netHTML({ A: "n-done", R1: "n-done", R2: "n-done", R3: "n-act", R4: "n-done", S: "n-done" }, { "A-R1": "e-done", "R1-R2": "e-done", "R1-R3": "e-act", "R3-R4": "e-act", "R4-S": "e-done" }, "different probe, different path") + hops([ROWS[0], ROWS[1], ["", "3", "R3 (ECMP sibling)", "83 ms"], ROWS[3]], { ...lab(4), "3,2": "is-act" }),
                note: "Finally, <strong>the path is not a single path</strong>. With ECMP, each probe may be hashed onto a different parallel link, so consecutive hops can belong to different routes. Use <code>mtr</code> for a continuous view and <code>traceroute -T</code> to follow the same port your application actually uses - firewalls often treat UDP probes differently from real traffic.",
            },
        ];
    },
};

/* ---- 16. DNS resolution ---- */

VIZ["dns-resolution"] = {
    title: "Resolving www.example.com from nothing",
    legend: [["lg-act", "question in flight"], ["lg-done", "answered"], ["lg-idle", "not consulted"]],
    build() {
        const W = 660;
        const H = 274;
        const draw = (st) => {
            let s = boxHTML(16, 116, 150, 46, "browser", st.b || "n-idle", "stub resolver");
            s += boxHTML(216, 116, 160, 46, "resolver", st.r || "n-idle", "8.8.8.8 - recursive");
            s += boxHTML(462, 18, 182, 40, "root  .", st.root || "n-idle", "13 anycast clusters");
            s += boxHTML(462, 118, 182, 40, "TLD  .com", st.tld || "n-idle", "Verisign");
            s += boxHTML(462, 216, 182, 40, "ns1.example.com", st.auth || "n-idle", "authoritative");
            s += arrowHTML(166, 139, 212, 139, st.e0 || "e-idle");
            s += arrowHTML(376, 128, 458, 44, st.e1 || "e-idle");
            s += arrowHTML(376, 139, 458, 138, st.e2 || "e-idle");
            s += arrowHTML(376, 150, 458, 232, st.e3 || "e-idle");
            return svgHTML(W, H, s);
        };
        const cache = (rows, marks) => dataGridHTML([["resolver cache", "name", "type", "answer", "TTL"], ...rows.map((r) => [r[0] || "entry", ...r.slice(1)])], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head", "0,4": "is-head" };
        const lab = (n) => { const m = { ...head }; for (let r = 1; r <= n; r++) m[`${r},0`] = "is-head"; return m; };

        return [
            {
                stage: draw({ b: "n-act" }) + cache([["", "cold", "-", "-", "-"]], lab(1)),
                note: "Nothing on the internet routes on names. Before a single packet can be sent, <code>www.example.com</code> must become an IP address - and the browser itself is not going to do the work.",
            },
            {
                stage: draw({ b: "n-done", e0: "e-act", r: "n-act" }) + cache([["", "cold", "-", "-", "-"]], lab(1)),
                note: "The <strong>stub resolver</strong> asks one question of one server and expects a complete answer. All the hard work is delegated to the <strong>recursive resolver</strong> - your ISP's, or 8.8.8.8, or 1.1.1.1. This is one UDP packet on port 53.",
            },
            {
                stage: draw({ r: "n-act", e1: "e-act", root: "n-act" }) + cache([["", "cold", "-", "-", "-"]], lab(1)),
                note: "The resolver starts at the <strong>root</strong>. The root does not know <code>www.example.com</code> and never will - it knows only who is responsible for <code>.com</code>. DNS is a <em>referral</em> system, not a directory.",
            },
            {
                stage: draw({ r: "n-act", root: "n-done", e1: "e-done", e2: "e-act", tld: "n-act" }) + cache([["", ".com", "NS", "a.gtld-servers.net", "172800"]], { ...lab(1), "1,3": "is-act" }),
                note: "Referral to the <code>.com</code> nameservers, cached for two days. The resolver asks again - and gets another referral, this time to the nameservers for <code>example.com</code> itself.",
            },
            {
                stage: draw({ r: "n-act", root: "n-done", tld: "n-done", e1: "e-done", e2: "e-done", e3: "e-act", auth: "n-act" }) + cache([["", ".com", "NS", "a.gtld-servers.net", "172800"], ["", "example.com", "NS", "ns1.example.com", "86400"]], { ...lab(2), "2,3": "is-act" }),
                note: "Third question, to the <strong>authoritative</strong> server - the only machine in the world that actually holds the record. Whoever controls this server controls the name.",
            },
            {
                stage: draw({ r: "n-done", auth: "n-done", e3: "e-done", e0: "e-act", b: "n-act" }) + cache([["", ".com", "NS", "a.gtld-servers.net", "172800"], ["", "example.com", "NS", "ns1.example.com", "86400"], ["", "www.example.com", "A", "93.184.216.34", "300"]], { ...lab(3), "3,3": "is-act", "3,4": "is-act" }),
                note: "<code>A 93.184.216.34</code>, TTL 300. Four queries, then the answer goes back to the browser. Only now does anything in the earlier animations - ARP, TCP, TLS - begin.",
            },
            {
                stage: draw({ b: "n-act", e0: "e-act", r: "n-done" }) + cache([["", "www.example.com", "A", "93.184.216.34", "241"]], { ...lab(1), "1,3": "is-done" }),
                note: "The next person to ask gets it from cache in <strong>under a millisecond</strong> - and there are caches at every level: the browser, the OS, the resolver. This is why DNS at internet scale works at all with so few authoritative servers.",
            },
            {
                stage: draw({ b: "n-act", e0: "e-act", r: "n-act" }) + cache([["", "www.example.com", "A", "93.184.216.34", "0  EXPIRED"]], { ...lab(1), "1,4": "is-empty" }),
                note: "<strong>TTL is a promise you cannot take back.</strong> Once handed out, a record lives in caches you do not control for its full TTL. That is why you lower TTL to 60 s <em>days before</em> a migration, not on the day.",
            },
            {
                stage: draw({ b: "n-done", r: "n-done", root: "n-done", tld: "n-done", auth: "n-done", e0: "e-done", e1: "e-done", e2: "e-done", e3: "e-done" }) + cache([
                    ["", "example.com", "A", "93.184.216.34", "300"],
                    ["", "example.com", "MX", "mail.example.com", "3600"],
                    ["", "www", "CNAME", "example.com", "300"],
                    ["", "example.com", "TXT", "v=spf1 ...", "3600"],
                ], lab(4)),
                note: "The record types you will actually meet: <strong>A</strong>/<strong>AAAA</strong> (address), <strong>CNAME</strong> (alias - and it cannot coexist with other records at the same name, which is why the apex of a domain needs ALIAS/ANAME instead), <strong>MX</strong> (mail), <strong>TXT</strong> (SPF, DKIM, domain verification), <strong>NS</strong> (delegation). And when something is broken, <code>dig +trace</code> replays exactly the walk you just watched.",
            },
        ];
    },
};

/* ---- 17. HTTP versions ---- */

VIZ["http-versions"] = {
    title: "Three requests, three generations of HTTP",
    legend: [["lg-act", "in flight"], ["lg-done", "delivered"], ["lg-out", "blocked / lost"], ["lg-idle", "queued"]],
    options: [
        { value: "h1", label: "Three requests over HTTP/1.1" },
        { value: "h2", label: "Three requests over HTTP/2" },
        { value: "h3", label: "Three requests over HTTP/3" },
    ],
    build(option) {
        const v = option || "h1";
        const W = 660;
        const H = 320;
        const lanes = (sub) => [
            { x: 130, label: "browser", sub },
            { x: 530, label: "server", sub: v === "h3" ? "QUIC over UDP" : "TCP" },
        ];
        const f = [];

        if (v === "h1") {
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [], [{ x: 330, y: 140, text: "3 files wanted:  index.html   style.css   app.js" }, { x: 330, y: 166, text: "rule: one request in flight per connection" }]),
                note: "The browser needs three files from one server and has one open connection. HTTP/1.1 messages are plain text with no labels on them, so the rule is: <strong>one request in flight per connection</strong>.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 0, to: 1, y: 110, text: "GET /index.html", state: "e-act" },
                ], [{ x: 330, y: 150, text: "requests 2 and 3 cannot start yet" }]),
                note: "The first request goes out. The other two sit in a queue in the browser, doing nothing.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 0, to: 1, y: 110, text: "GET /index.html", state: "e-done" },
                    { from: 1, to: 0, y: 160, text: "200 OK  (14 KB)", state: "e-act" },
                ], [{ x: 330, y: 200, text: "still waiting..." }]),
                note: "The response must complete before anything else can be asked for. Messages are delimited by <code>Content-Length</code> or chunked encoding - there is no framing that would let two responses interleave.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 0, to: 1, y: 110, text: "GET /index.html", state: "e-done" },
                    { from: 1, to: 0, y: 150, text: "200 OK  (14 KB)", state: "e-done" },
                    { from: 0, to: 1, y: 200, text: "GET /style.css", state: "e-act" },
                ], [{ x: 330, y: 240, text: "app.js is still in the queue" }]),
                note: "Only when the first response is finished does the second request go out. <code>/app.js</code> is still queued: it has already waited one full round trip, and it must wait for another.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 0, to: 1, y: 110, text: "GET /style.css", state: "e-done" },
                    { from: 1, to: 0, y: 150, text: "200 OK", state: "e-done" },
                    { from: 0, to: 1, y: 200, text: "GET /app.js", state: "e-act" },
                    { from: 1, to: 0, y: 240, text: "200 OK", state: "e-idle" },
                ], [{ x: 330, y: 282, text: "serialised: 3 round trips minimum" }]),
                note: "The third request finally leaves. Three assets = <strong>three round trips</strong>, one after the other, and a page with 80 assets is a disaster.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 0, to: 1, y: 110, text: "GET /index.html", state: "e-done" },
                    { from: 1, to: 0, y: 160, text: "200 OK  ---  server needs 2 s", state: "e-idle" },
                ], [{ x: 330, y: 204, text: "style.css and app.js are tiny, but they wait 2 s too" }]),
                note: "The failure case. If the first response is slow - say the server needs <code>2 s</code> to build it - everything queued behind it waits <code>2 s</code> as well, however small. This is <strong>head-of-line blocking at the HTTP layer</strong>.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("6 connections"), [
                    { from: 0, to: 1, y: 110, text: "GET /index.html   (conn 1)", state: "e-act" },
                    { from: 0, to: 1, y: 160, text: "GET /style.css    (conn 2)", state: "e-act" },
                    { from: 0, to: 1, y: 210, text: "GET /app.js       (conn 3)", state: "e-act" },
                ], [{ x: 330, y: 254, text: "6 handshakes, 6 congestion windows, 6 sets of buffers" }]),
                note: "The workaround browsers actually use: <strong>open six connections per host</strong>. It works, but every connection repeats the TCP and TLS handshake and starts its own slow start - and six flows compete with each other for the same bottleneck.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("6 connections"), [
                    { from: 0, to: 1, y: 130, text: "sharding: img1.cdn, img2.cdn ...", state: "e-done" },
                    { from: 0, to: 1, y: 190, text: "sprites, concatenated bundles, inlined CSS", state: "e-done" },
                ], [{ x: 330, y: 236, text: "every trick works around: one request at a time" }]),
                note: "<b>Conclusion.</b> HTTP/1.1 carries one request at a time per connection, so one slow response blocks everything behind it. Every HTTP/1.1 performance trick you have heard of - <strong>six connections, domain sharding, sprite sheets, giant bundles, inlining</strong> - exists to work around this one limitation. On HTTP/2 most of them are actively harmful.",
            });
        } else if (v === "h2") {
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [], [{ x: 330, y: 140, text: "3 files wanted:  index.html   style.css   app.js" }, { x: 330, y: 166, text: "every frame carries a stream ID:  1,  3,  5" }]),
                note: "Same three files, one connection. HTTP/2 replaces text with <strong>binary frames</strong>, and every frame is stamped with a <strong>stream ID</strong>, so both ends can tell which request a frame belongs to.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 0, to: 1, y: 104, text: "HEADERS  stream 1  GET /index.html", state: "e-act" },
                    { from: 0, to: 1, y: 144, text: "HEADERS  stream 3  GET /style.css", state: "e-act" },
                    { from: 0, to: 1, y: 184, text: "HEADERS  stream 5  GET /app.js", state: "e-act" },
                ], [{ x: 330, y: 226, text: "nothing waits in a queue" }]),
                note: "All three requests leave immediately on <em>one</em> connection - this is <strong>multiplexing</strong>. Stream <code>1</code> is the page, <code>3</code> the CSS, <code>5</code> the script.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 1, to: 0, y: 104, text: "DATA  stream 3  (style.css, complete)", state: "e-act" },
                    { from: 1, to: 0, y: 144, text: "DATA  stream 1  (index.html, part 1)", state: "e-act" },
                ], [{ x: 330, y: 186, text: "the small file did not wait for the big one" }]),
                note: "The server answers in whatever order it is ready. The small CSS on stream <code>3</code> comes back first, complete, while the big page on stream <code>1</code> has only started.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 1, to: 0, y: 104, text: "DATA  stream 3", state: "e-done" },
                    { from: 1, to: 0, y: 144, text: "DATA  stream 1", state: "e-done" },
                    { from: 1, to: 0, y: 184, text: "DATA  stream 5", state: "e-done" },
                    { from: 1, to: 0, y: 224, text: "DATA  stream 1", state: "e-act" },
                ], [{ x: 330, y: 266, text: "frames of different streams are interleaved" }]),
                note: "Responses come back <strong>interleaved</strong>: stream <code>3</code>, a piece of <code>1</code>, stream <code>5</code>, another piece of <code>1</code>. A slow API call no longer blocks a small file behind it, and the browser can signal priorities.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 connection"), [
                    { from: 0, to: 1, y: 120, text: "HEADERS  (HPACK compressed)", state: "e-done" },
                    { from: 0, to: 1, y: 180, text: "~30 bytes instead of ~800", state: "e-done" },
                ]),
                note: "Headers are compressed with <strong>HPACK</strong>, which keeps a shared table of previously sent header fields. Repeated cookies and user-agent strings stop being resent on every request - a huge win on mobile uplinks.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 TCP connection"), [
                    { from: 1, to: 0, y: 110, text: "DATA stream 1  ---  packet lost", state: "e-idle" },
                    { from: 1, to: 0, y: 160, text: "DATA stream 3  (arrived, but held)", state: "e-done" },
                    { from: 1, to: 0, y: 210, text: "DATA stream 5  (arrived, but held)", state: "e-done" },
                ], [{ x: 330, y: 254, text: "TCP holds ALL streams until the gap is repaired" }]),
                note: "But one problem survived. All streams share <strong>one TCP connection</strong>, and TCP delivers bytes strictly in order. One lost packet stalls <em>every</em> stream, even the ones whose data already arrived.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 TCP connection"), [
                    { from: 1, to: 0, y: 120, text: "retransmit: DATA stream 1", state: "e-act" },
                ], [{ x: 330, y: 166, text: "about 1 round trip later the gap is filled" }, { x: 330, y: 192, text: "only now does TCP hand over streams 1, 3 and 5" }]),
                note: "TCP resends the lost packet. Only when it arrives does the kernel release the bytes of streams <code>1</code>, <code>3</code> and <code>5</code> to the browser - all three paid for a loss that touched one of them.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("1 TCP connection"), [
                    { from: 0, to: 1, y: 130, text: "1 connection, 3 streams side by side", state: "e-done" },
                    { from: 1, to: 0, y: 190, text: "1 lost packet = all 3 streams wait", state: "e-idle" },
                ], [{ x: 330, y: 236, text: "blocking left HTTP and moved down into TCP" }]),
                note: "<b>Conclusion.</b> HTTP/2 removes blocking at the HTTP layer: binary frames with stream IDs let many requests share one connection, and HPACK shrinks the headers. But all streams still ride one ordered TCP byte stream, so <strong>head-of-line blocking moved from HTTP down into TCP</strong>. On a lossy mobile link, HTTP/2 can be slower than six HTTP/1.1 connections.",
            });
        } else {
            f.push({
                stage: seqHTML(W, H, lanes("QUIC"), [], [{ x: 330, y: 140, text: "QUIC = a reliable, encrypted transport built on UDP" }, { x: 330, y: 166, text: "it runs in user space, inside the browser and the server" }]),
                note: "HTTP/3 keeps the streams of HTTP/2 but swaps what is underneath: instead of TCP it runs over <strong>QUIC</strong>, a reliable, encrypted transport built on top of UDP, in user space, inside the browser and the server.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("QUIC"), [
                    { from: 0, to: 1, y: 110, text: "Initial: QUIC + TLS 1.3 together", state: "e-act" },
                    { from: 1, to: 0, y: 160, text: "handshake complete", state: "e-act" },
                    { from: 0, to: 1, y: 210, text: "GET /index.html", state: "e-act" },
                ], [{ x: 330, y: 254, text: "1 RTT to first byte - or 0 RTT on a repeat visit" }]),
                note: "Transport setup and TLS are merged into <strong>one</strong> round trip instead of two or three. On a repeat visit the browser can even send the request with the very first packet.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("QUIC"), [
                    { from: 0, to: 1, y: 110, text: "stream 0  GET /index.html", state: "e-act" },
                    { from: 0, to: 1, y: 160, text: "stream 4  GET /style.css", state: "e-act" },
                    { from: 0, to: 1, y: 210, text: "stream 8  GET /app.js", state: "e-act" },
                ], [{ x: 330, y: 254, text: "each request gets its own QUIC stream" }]),
                note: "All three requests go out at once, each on its own QUIC stream (QUIC numbers them <code>0</code>, <code>4</code>, <code>8</code>). So far this looks just like HTTP/2 multiplexing.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("QUIC"), [
                    { from: 1, to: 0, y: 110, text: "stream 0  ---  packet lost", state: "e-idle" },
                    { from: 1, to: 0, y: 160, text: "stream 4  delivered", state: "e-done" },
                    { from: 1, to: 0, y: 210, text: "stream 8  delivered", state: "e-done" },
                ], [{ x: 330, y: 254, text: "only stream 0 waits for the retransmission" }]),
                note: "The headline fix: QUIC tracks loss and ordering <strong>per stream</strong>. A lost packet stalls only the stream it belonged to; the others are delivered to the application immediately.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("QUIC"), [
                    { from: 1, to: 0, y: 120, text: "retransmit: stream 0 data", state: "e-act" },
                ], [{ x: 330, y: 166, text: "style.css and app.js are already in use by the page" }, { x: 330, y: 192, text: "index.html alone paid for the loss" }]),
                note: "QUIC resends the missing data for stream <code>0</code> and only that stream had to wait. Compare with HTTP/2, where the same loss froze all three. Head-of-line blocking is genuinely gone.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("connection ID 0x9f2a"), [
                    { from: 0, to: 1, y: 120, text: "Wi-Fi:  10.0.0.7:51514", state: "e-done" },
                    { from: 0, to: 1, y: 190, text: "LTE:    100.64.3.9:44120  - same connection", state: "e-act" },
                ], [{ x: 330, y: 240, text: "identified by connection ID, not by the four-tuple" }]),
                note: "<strong>Connection migration.</strong> A QUIC connection is identified by a connection ID carried in each packet, not by IP and port - so walking out of Wi-Fi range does not kill the download. TCP could never do this.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("QUIC"), [
                    { from: 0, to: 1, y: 130, text: "everything encrypted, including most of the header", state: "e-done" },
                    { from: 1, to: 0, y: 190, text: "middleboxes cannot inspect or 'optimise' it", state: "e-done" },
                ], [{ x: 330, y: 236, text: "some networks block or throttle UDP" }]),
                note: "The costs are real: UDP is sometimes blocked or throttled, per-packet CPU is higher than kernel TCP, and network operators lose the visibility they used to have.",
            });
            f.push({
                stage: seqHTML(W, H, lanes("tries HTTP/3 next time"), [
                    { from: 1, to: 0, y: 120, text: "Alt-Svc: h3=\":443\"   (sent over HTTP/2)", state: "e-done" },
                    { from: 0, to: 1, y: 180, text: "next visit: HTTP/3 over UDP port 443", state: "e-act" },
                ], [{ x: 330, y: 226, text: "UDP blocked?  fall back to HTTP/2 over TCP" }]),
                note: "<b>Conclusion.</b> HTTP/3 moves the streams onto QUIC, which tracks loss per stream, merges the transport and TLS handshakes into one round trip, and survives a change of network. Because UDP does not work everywhere, the deployment strategy in practice is: <strong>advertise HTTP/3 via <code>Alt-Svc</code> and let clients fall back</strong> to HTTP/2.",
            });
        }
        return f;
    },
};

/* ---- 18. TLS ---- */

VIZ["tls-handshake"] = {
    title: "TLS 1.3 - what happens before the first byte of HTTP",
    legend: [["lg-act", "this step"], ["lg-done", "completed"], ["lg-idle", "not yet"]],
    build() {
        const W = 660;
        const H = 330;
        const lanes = (c, s) => [
            { x: 130, label: "client", sub: c },
            { x: 530, label: "server", sub: s },
        ];
        const M = [
            { from: 0, to: 1, y: 112, text: "ClientHello + key share" },
            { from: 1, to: 0, y: 164, text: "ServerHello + key share" },
            { from: 1, to: 0, y: 210, text: "Certificate + signature  (encrypted)" },
            { from: 0, to: 1, y: 258, text: "Finished" },
            { from: 0, to: 1, y: 304, text: "GET /  (encrypted)" },
        ];
        const upTo = (n) => M.slice(0, n).map((m, i) => ({ ...m, state: i === n - 1 ? "e-act" : "e-done" }));

        return [
            {
                stage: seqHTML(W, H, lanes("TCP established", "TCP established"), []),
                note: "TCP is connected, but everything so far is plain text on the wire. TLS provides three separate things - <strong>confidentiality</strong>, <strong>integrity</strong>, and <strong>identity</strong> - and the third is the one people forget.",
            },
            {
                stage: seqHTML(W, H, lanes("sends a key share", ""), upTo(1)),
                note: "<strong>ClientHello</strong>: supported versions and cipher suites, the SNI (which hostname it wants - sent in the clear, which is how one IP can host many sites), and a <strong>Diffie-Hellman key share</strong>. TLS 1.3 guesses the algorithm and sends the key material immediately to save a round trip.",
            },
            {
                stage: seqHTML(W, H, lanes("", "picks the cipher"), upTo(2)),
                note: "<strong>ServerHello</strong> returns the server's own key share. Both sides now independently compute the same shared secret. Crucially the secret <em>itself</em> never crosses the wire, and it is thrown away afterwards - that is <strong>forward secrecy</strong>: recording the traffic today and stealing the private key tomorrow does not decrypt it.",
            },
            {
                stage: seqHTML(W, H, lanes("verifies the chain", "proves identity"), upTo(3)),
                note: "The <strong>certificate</strong> arrives - already encrypted, in TLS 1.3. The client checks that the name matches, the dates are valid, the chain reaches a trusted root, and that the server has signed the handshake with the matching private key. <strong>Encryption without this step is worthless</strong> - you would have a private conversation with an attacker.",
            },
            {
                stage: seqHTML(W, H, lanes("Finished", "Finished"), upTo(4)),
                note: "<strong>Finished</strong> is a MAC over the entire transcript. If anyone tampered with a single byte of the handshake - stripping a cipher, downgrading a version - the two transcripts differ and the connection dies here.",
            },
            {
                stage: seqHTML(W, H, lanes("ESTABLISHED + encrypted", "ESTABLISHED + encrypted"), upTo(5), [{ x: 330, y: 88, text: "1 RTT of TLS on top of 1 RTT of TCP" }]),
                note: "Only now does HTTP begin. Budget: <strong>TLS 1.3 costs one round trip</strong> (TLS 1.2 cost two). On a 100 ms path that is the difference between 200 ms and 300 ms before the first request is even seen.",
            },
            {
                stage: seqHTML(W, H, lanes("resumption ticket", "accepts early data"), [
                    { from: 0, to: 1, y: 130, text: "ClientHello + PSK + GET /  (0-RTT)", state: "e-act" },
                    { from: 1, to: 0, y: 200, text: "200 OK", state: "e-act" },
                ]),
                note: "<strong>Session resumption</strong> uses a ticket from a previous visit to skip straight to data - <strong>0-RTT</strong>. The catch is that early data is <em>replayable</em> by an attacker, so it must only be used for idempotent requests. Never for a POST.",
            },
            {
                stage: seqHTML(W, H, lanes("mutual TLS", "verifies client cert"), [
                    { from: 1, to: 0, y: 120, text: "CertificateRequest", state: "e-done" },
                    { from: 0, to: 1, y: 180, text: "client Certificate + signature", state: "e-act" },
                    { from: 1, to: 0, y: 240, text: "Finished", state: "e-done" },
                ]),
                note: "Two extras worth knowing. <strong>mTLS</strong> makes the client prove identity too - the basis of service-to-service auth in a service mesh. And <strong>TLS termination</strong> at a load balancer means the traffic behind it is plaintext unless you re-encrypt: a padlock in the browser says nothing about your internal network.",
            },
        ];
    },
};

/* ---- 19. Load balancing ---- */

VIZ["load-balancing"] = {
    title: "Spreading requests across backends",
    legend: [["lg-act", "chosen backend"], ["lg-done", "healthy"], ["lg-out", "failing health checks"], ["lg-idle", "idle"]],
    options: [
        { value: "rr", label: "Balancing by round robin" },
        { value: "least", label: "Balancing by least connections" },
        { value: "hash", label: "Balancing by consistent hash" },
    ],
    build(option) {
        const mode = option || "rr";
        const W = 660;
        const H = 290;
        const draw = (pick, loads, down, reqLabel, caption) => {
            const picked = [].concat(pick);
            let s = boxHTML(16, 118, 140, 46, "clients", "n-done", reqLabel);
            s += boxHTML(232, 118, 150, 46, "load balancer", "n-act", mode === "rr" ? "round robin" : mode === "least" ? "least connections" : "hash(client ip)");
            const ys = [26, 118, 210];
            ["backend 1", "backend 2", "backend 3"].forEach((b, i) => {
                const st = down === i ? "n-out" : picked.includes(i) ? "n-act" : "n-done";
                s += boxHTML(462, ys[i], 182, 46, b, st, down === i ? "health check failed" : `${loads[i]} active connections`);
                s += pathHTML(`M382 141 H422 V${ys[i] + 23} H462`, down === i ? "e-idle" : picked.includes(i) ? "e-act" : "e-done");
            });
            s += arrowHTML(156, 141, 228, 141, "e-act");
            if (caption) s += capHTML(220, 22, caption);
            return svgHTML(W, H, s);
        };
        const f = [];
        const step = (pick, loads, down, reqLabel, caption, note) => f.push({ stage: draw(pick, loads, down, reqLabel, caption), note });

        if (mode === "rr") {
            step(-1, [0, 0, 0], -1, "waiting", "counter = 0", "<strong>Round robin</strong>: the load balancer keeps one counter and hands each new request to the next backend in turn. It needs to know nothing about how busy a backend is.");
            step(0, [1, 0, 0], -1, "request 1", "counter 0 picks backend 1", "Request 1 goes to <code>backend 1</code> and the counter moves on.");
            step(1, [1, 1, 0], -1, "request 2", "counter 1 picks backend 2", "Request 2 goes to <code>backend 2</code>. No lookups and no measuring, so there is very little that can go wrong.");
            step(2, [1, 1, 1], -1, "request 3", "counter 2 picks backend 3", "Request 3 goes to <code>backend 3</code>. Each backend now has <code>1</code> request: perfectly even <em>by count</em>.");
            step(0, [2, 1, 1], -1, "request 4", "counter wraps back to backend 1", "The counter wraps, so request 4 goes to <code>backend 1</code> again. When every request costs about the same, this is all you need.");
            step(0, [4, 0, 1], -1, "mixed costs", "slow requests pile up on backend 1", "The flaw: <strong>even by count is not even by load</strong>. Suppose <code>backend 1</code> keeps getting the slow report exports. It holds <code>4</code> requests while <code>backend 2</code> has <code>0</code>, and it still gets every third new one.");
            step(-1, [4, 1, 0], 2, "health check", "backend 3 is removed from the pool", "<code>backend 3</code> fails its <strong>health check</strong> and is taken out of the pool. A good check calls a real endpoint, not just an open port.");
            step([0, 1], [5, 2, 0], 2, "new requests", "only backends 1 and 2 take turns", "New requests now alternate between the two survivors. Clients keep getting answers without knowing that a backend is gone.");
            step([0, 1], [6, 3, 0], 2, "same traffic", "each survivor: 1/3 of traffic becomes 1/2", "But size for it: each survivor now takes <code>1/2</code> of the traffic instead of <code>1/3</code>, which is <strong>50% more load</strong>. A pool running at <code>70%</code> would need <code>105%</code> and fall over.");
            step(-1, [1, 1, 1], -1, "steady state", "backend 3 healthy again", "<b>Conclusion.</b> Round robin is the right default when requests cost about the same. It is blind to slow requests, and health checks plus spare capacity are what keep you up when a backend dies.");
        } else if (mode === "least") {
            step(-1, [0, 0, 0], -1, "waiting", "rule: send to the smallest count", "<strong>Least connections</strong>: the load balancer counts how many requests each backend is handling right now and sends the next one to the smallest number. Ties go to the first.");
            step(0, [1, 0, 0], -1, "request 1", "counts 0,0,0: a tie, pick backend 1", "All three are at <code>0</code>, so request 1 goes to <code>backend 1</code>. It turns out to be a slow one.");
            step(1, [1, 1, 0], -1, "request 2", "counts 1,0,0: pick backend 2", "<code>backend 2</code> and <code>backend 3</code> are tied at <code>0</code>, so request 2 goes to <code>backend 2</code>.");
            step(2, [1, 1, 1], -1, "request 3", "counts 1,1,0: pick backend 3", "<code>backend 3</code> has the smallest count, so it gets request 3.");
            step(-1, [1, 0, 0], -1, "replies sent", "requests 2 and 3 finish, 1 is still running", "Requests 2 and 3 were quick and their counts drop back to <code>0</code>. Request 1 is still running, so <code>backend 1</code> stays at <code>1</code>.");
            step(1, [1, 1, 0], -1, "request 4", "counts 1,0,0: pick backend 2", "Request 4 skips the busy <code>backend 1</code> and goes to <code>backend 2</code>.");
            step(2, [1, 1, 1], -1, "request 5", "counts 1,1,0: pick backend 3", "Request 5 goes to <code>backend 3</code>. A strict round robin would by now have given <code>backend 1</code> a second request on top of its slow one. The count is a live measure of how busy a backend is.");
            step(-1, [6, 5, 0], -1, "busy period", "backend 3 restarts with 0 connections", "A catch: <code>backend 3</code> restarts during a busy period. It comes back with <code>0</code> connections while the others hold <code>6</code> and <code>5</code>, and its caches are cold.");
            step(2, [6, 5, 5], -1, "next 5 requests", "all 5 go to the cold backend 3", "Because it has the smallest count, <code>backend 3</code> gets the next <code>5</code> requests in a row, just when it is slowest. <strong>Slow-start</strong> in the load balancer raises its share gradually instead.");
            step(-1, [2, 2, 2], -1, "steady state", "counts even out again", "<b>Conclusion.</b> Use least connections when request cost varies a lot (APIs, uploads, database queries), so slow backends stop attracting work. Turn on slow-start so a fresh backend is not flooded.");
        } else {
            step(-1, [0, 0, 0], -1, "waiting", "ring 0-99: backend 1 at 20, 2 at 50, 3 at 80", "<strong>Consistent hashing</strong>: backends and keys are placed on a circle numbered <code>0-99</code> here. Each key goes to the <strong>next backend clockwise</strong>. The key can be a client IP, a cookie or a cache key.");
            step(1, [0, 1, 0], -1, "1.2.3.4", "hash 35: next point is 50 (backend 2)", "Client <code>1.2.3.4</code> hashes to <code>35</code>. The next backend clockwise is <code>backend 2</code> at <code>50</code>.");
            step(1, [0, 2, 0], -1, "1.2.3.4 again", "hash is 35 again: backend 2 again", "The same key gives the same hash, so it reaches the <em>same</em> backend and finds its session or cache there. This is <strong>session affinity</strong>.");
            step(2, [0, 2, 1], -1, "5.6.7.8", "hash 64: next point is 80 (backend 3)", "Client <code>5.6.7.8</code> hashes to <code>64</code> and lands on <code>backend 3</code>.");
            step(0, [2, 2, 1], -1, "two more clients", "hashes 93 and 14: both reach 20 (backend 1)", "Hash <code>93</code> is past the last point, so it wraps around to <code>backend 1</code> at <code>20</code>. Hash <code>14</code> goes there too. One heavy client or one big NAT could still overload a single backend.");
            step(-1, [2, 0, 1], 1, "backend 2 dies", "point 50 is removed from the ring", "<code>backend 2</code> fails and its point leaves the ring. The points for <code>backend 1</code> and <code>backend 3</code> do not move.");
            step(2, [2, 0, 3], 1, "1.2.3.4", "hash 35: next point is now 80 (backend 3)", "Only the key that lived on <code>backend 2</code> moves: hash <code>35</code> now reaches <code>backend 3</code>. The other <code>3</code> keys stay put, so their caches still work.");
            step([0, 2], [2, 0, 3], 1, "naive hash % n", "% 3 becomes % 2: hashes 64, 93, 14 move", "Compare with <code>hash % n</code>: going from <code>3</code> to <code>2</code> backends moves <code>3</code> of our <code>4</code> keys, including two that were not on the dead one. Across a cache fleet that means a flood of misses.");
            step([0, 2], [3, 0, 2], 1, "virtual nodes", "many ring points per backend", "With one point each, all of the dead backend's keys fall on one neighbour. Giving every backend <strong>many points</strong> on the ring spreads them over all the survivors.");
            step(-1, [3, 0, 2], 1, "steady state", "only the lost backend's keys moved", "<b>Conclusion.</b> Consistent hashing keeps a key on the same backend and moves only a small share when the pool changes. The price: pinned users make drains and deploys harder, so prefer stateless backends with sessions in Redis.");
        }
        return f;
    },
};

/* ---- 20. CDN ---- */

VIZ["cdn"] = {
    title: "Why a CDN is mostly about distance",
    legend: [["lg-act", "serving this request"], ["lg-done", "cached / warm"], ["lg-out", "cache miss"], ["lg-idle", "idle"]],
    build() {
        const W = 660;
        const H = 280;
        const draw = (st, caption) => {
            let s = boxHTML(16, 40, 140, 44, "user in Sydney", st.u1 || "n-idle");
            s += boxHTML(16, 180, 140, 44, "user in Berlin", st.u2 || "n-idle");
            s += boxHTML(224, 40, 160, 44, "edge  Sydney", st.e1 || "n-idle", "2 ms away");
            s += boxHTML(224, 180, 160, 44, "edge  Frankfurt", st.e2 || "n-idle", "5 ms away");
            s += boxHTML(462, 110, 176, 46, "origin  Virginia", st.o || "n-idle", "200 ms from Sydney");
            s += arrowHTML(156, 62, 220, 62, st.a1 || "e-idle");
            s += arrowHTML(156, 202, 220, 202, st.a2 || "e-idle");
            s += pathHTML("M384 62 H424 V128 H462", st.b1 || "e-idle");
            s += pathHTML("M384 202 H424 V140 H462", st.b2 || "e-idle");
            if (caption) s += capHTML(330, 264, caption);
            return svgHTML(W, H, s);
        };

        return [
            {
                stage: draw({ u1: "n-act", o: "n-idle" }, "without a CDN: 200 ms each way"),
                note: "Light in fibre travels about 200 km per millisecond, and real paths are far from straight. Sydney to Virginia is roughly <strong>200 ms round trip</strong> - a hard physical floor no amount of server tuning can beat.",
            },
            {
                stage: draw({ u1: "n-act", a1: "e-act", e1: "n-out" }, "first request: cache MISS"),
                note: "With a CDN, DNS or anycast routes the user to the <strong>nearest edge</strong> - 2 ms away. The edge has never seen this object, so it is a <strong>miss</strong>.",
            },
            {
                stage: draw({ u1: "n-done", a1: "e-done", e1: "n-act", b1: "e-act", o: "n-act" }, "edge fetches once from origin"),
                note: "The edge fetches from origin over an already-warm, long-lived, tuned connection. The user pays the long trip <em>this once</em>.",
            },
            {
                stage: draw({ u1: "n-act", a1: "e-act", e1: "n-done", o: "n-done" }, "cached at the edge for its TTL"),
                note: "The response is stored according to <code>Cache-Control: public, max-age=31536000</code>. Now the object lives 2 ms from the user.",
            },
            {
                stage: draw({ u2: "n-act", a2: "e-act", e2: "n-out", b2: "e-act", o: "n-done" }, "Berlin: separate edge, separate cache"),
                note: "A user in Berlin hits a <em>different</em> edge with its own cache, so the first request there misses too. A CDN is many independent caches, not one - which is why cache hit ratio matters far more than raw edge count.",
            },
            {
                stage: draw({ u1: "n-act", u2: "n-act", a1: "e-act", a2: "e-act", e1: "n-done", e2: "n-done", o: "n-idle" }, "steady state: origin sees almost nothing"),
                note: "In steady state the origin serves a trickle. Two wins at once: <strong>latency</strong> collapses because TCP and TLS handshakes now terminate metres away, and <strong>origin load</strong> collapses because a 95% hit ratio means 20x fewer requests reach it.",
            },
            {
                stage: draw({ u1: "n-act", a1: "e-act", e1: "n-out", b1: "e-act", o: "n-act" }, "invalidation: the hard part"),
                note: "The hard problem is <strong>invalidation</strong>. A purge must reach every edge, and until it does some users see stale content. The standard escape is <strong>content hashing in the filename</strong> - <code>app.9f2a1c.js</code> - so a new deploy is a new URL and old objects can be cached forever without ever needing a purge.",
            },
            {
                stage: draw({ u1: "n-done", u2: "n-done", e1: "n-done", e2: "n-done", o: "n-done", a1: "e-done", a2: "e-done" }, "dynamic content benefits too"),
                note: "Even uncacheable, personalised responses gain: the client's TCP and TLS handshakes complete at the nearby edge, and the edge-to-origin leg reuses a persistent connection. <strong>You save the round trips, not the bytes</strong> - often the larger half of page load time.",
            },
        ];
    },
};

/* ---- 21. BGP ---- */

VIZ["bgp"] = {
    title: "BGP - how the internet learns where a prefix lives",
    legend: [["lg-act", "announcing now"], ["lg-done", "route installed"], ["lg-out", "route withdrawn"], ["lg-idle", "no route yet"]],
    build() {
        const W = 660;
        const H = 260;
        const AS = [
            { x: 74, y: 130, label: "AS 64500", sub: "your ISP" },
            { x: 250, y: 60, label: "AS 3356", sub: "transit" },
            { x: 250, y: 200, label: "AS 1299", sub: "transit" },
            { x: 430, y: 130, label: "AS 2914", sub: "transit" },
            { x: 590, y: 130, label: "AS 15133", sub: "holds 93.184.216.0/24" },
        ];
        const E = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
        const draw = (st, es, caption) => {
            let s = "";
            E.forEach(([a, b], i) => {
                s += edgeHTML(AS[a].x, AS[a].y, AS[b].x, AS[b].y, es[i] || "e-idle");
            });
            AS.forEach((n, i) => {
                s += nodeHTML(n.x, n.y, n.label, st[i] || "n-idle", 34, n.sub);
            });
            if (caption) s += capHTML(330, 22, caption);
            return svgHTML(W, H, s);
        };
        const table = (rows, marks) => dataGridHTML([["AS 64500 best path", "prefix", "AS path", "chosen"], ...rows.map((r) => [r[0] || "route", ...r.slice(1)])], marks);
        const head = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "0,3": "is-head" };
        const lab = (n) => { const m = { ...head }; for (let r = 1; r <= n; r++) m[`${r},0`] = "is-head"; return m; };

        return [
            {
                stage: draw({ 4: "n-act" }, {}, "AS 15133 announces its own prefix") + table([["", "-", "-", "-"]], lab(1)),
                note: "The internet is about 75,000 <strong>autonomous systems</strong> - independently run networks. Routing between them is not a shortest-path calculation; it is an <strong>announcement</strong>: \"I can reach <code>93.184.216.0/24</code>\".",
            },
            {
                stage: draw({ 4: "n-done", 3: "n-act" }, { 4: "e-act" }, "path: 15133") + table([["", "-", "-", "-"]], lab(1)),
                note: "AS 2914 receives it, and before passing it on it <strong>prepends its own AS number</strong>. The route now carries the list of networks it has traversed.",
            },
            {
                stage: draw({ 4: "n-done", 3: "n-done", 1: "n-act", 2: "n-act" }, { 4: "e-done", 2: "e-act", 3: "e-act" }, "path: 2914 15133") + table([["", "-", "-", "-"]], lab(1)),
                note: "Both transit providers learn it and propagate it further. That accumulating <strong>AS path</strong> is also the loop-prevention mechanism: an AS that sees its own number in the path discards the route immediately.",
            },
            {
                stage: draw({ 4: "n-done", 3: "n-done", 1: "n-done", 2: "n-done", 0: "n-act" }, { 4: "e-done", 2: "e-done", 3: "e-done", 0: "e-act", 1: "e-act" }, "two candidate paths arrive") + table([
                    ["", "93.184.216.0/24", "3356 2914 15133", "?"],
                    ["", "93.184.216.0/24", "1299 2914 15133", "?"],
                ], lab(2)),
                note: "Your ISP now has <strong>two</strong> ways to reach the prefix. It must pick one - and the choice is not about speed.",
            },
            {
                stage: draw({ 4: "n-done", 3: "n-done", 1: "n-act", 2: "n-idle", 0: "n-done" }, { 4: "e-done", 2: "e-done", 0: "e-done", 1: "e-idle", 3: "e-done" }, "best path installed via AS 3356") + table([
                    ["", "93.184.216.0/24", "3356 2914 15133", "yes"],
                    ["", "93.184.216.0/24", "1299 2914 15133", "backup"],
                ], { ...lab(2), "1,2": "is-act", "1,3": "is-act" }),
                note: "Selection order in practice: <strong>local preference</strong> first (a business decision - prefer the cheaper transit), then <strong>shortest AS path</strong>, then a chain of tie-breakers. <strong>BGP optimises for money and policy, not latency</strong> - which is why a packet from London to Paris can go via New York.",
            },
            {
                stage: draw({ 4: "n-done", 3: "n-done", 1: "n-out", 2: "n-act", 0: "n-act" }, { 4: "e-done", 2: "e-done", 0: "e-idle", 1: "e-act", 3: "e-done" }, "AS 3356 link fails - route withdrawn") + table([
                    ["", "93.184.216.0/24", "3356 2914 15133", "withdrawn"],
                    ["", "93.184.216.0/24", "1299 2914 15133", "yes"],
                ], { ...lab(2), "2,3": "is-act" }),
                note: "When the link fails, a <strong>withdrawal</strong> propagates and the backup path takes over. Convergence is measured in <em>tens of seconds to minutes</em>, not milliseconds - the internet heals slowly and visibly.",
            },
            {
                stage: draw({ 4: "n-out", 3: "n-out", 1: "n-out", 2: "n-out", 0: "n-out" }, { 0: "e-act", 1: "e-act", 2: "e-act", 3: "e-act", 4: "e-act" }, "a wrong announcement is believed") + table([
                    ["", "93.184.216.0/25", "64999", "MORE SPECIFIC - wins"],
                ], { ...lab(1), "1,2": "is-act" }),
                note: "The uncomfortable part: <strong>BGP is built on trust</strong>. Announce a more specific prefix than the real owner and, thanks to longest-prefix match, the internet sends you their traffic. That is a BGP hijack - and it has taken large services offline more than once. RPKI signing is the fix, and it is still only partially deployed.",
            },
        ];
    },
};

/* ---- 22. The whole journey ---- */

VIZ["packet-journey"] = {
    title: "Typing a URL - the whole stack in one timeline",
    legend: [["lg-act", "happening now"], ["lg-done", "finished"], ["lg-idle", "not started"]],
    build() {
        const W = 660;
        const H = 300;
        const STEPS = [
            ["DNS lookup", 40, "cache miss - 4 queries"],
            ["ARP for the gateway", 10, "first packet only"],
            ["TCP handshake", 80, "1 RTT"],
            ["TLS 1.3 handshake", 80, "1 RTT"],
            ["HTTP request sent", 40, "half an RTT"],
            ["server thinks", 60, "app + database"],
            ["response transfers", 90, "slow start limits it"],
            ["render + subresources", 120, "more connections, more RTTs"],
        ];
        const total = STEPS.reduce((a, s) => a + s[1], 0);
        const draw = (act) => {
            let s = capHTML(20, 24, "time ->", "start");
            let x = 20;
            STEPS.forEach((st, i) => {
                const w = Math.round((st[1] / total) * 600);
                const cls = i < act ? "n-done" : i === act ? "n-act" : "n-idle";
                s += `<rect x="${x}" y="36" width="${w - 3}" height="30" rx="5" class="${cls}" stroke-width="2"/>`;
                x += w;
            });
            if (act >= 0) {
                s += boxHTML(120, 110, 420, 48, STEPS[act][0], "n-act", STEPS[act][2]);
                s += capHTML(330, 200, `${STEPS[act][1]} ms of the ${total} ms budget`);
                s += capHTML(330, 226, `elapsed: ${STEPS.slice(0, act + 1).reduce((a, st) => a + st[1], 0)} ms`);
            }
            return svgHTML(W, H, s);
        };
        const NOTES = [
            "<strong>DNS.</strong> Before anything else, the name must become an address - possibly four queries up the delegation chain. On a cache hit this is free; on a miss it can be 100 ms, and it happens before a single byte of your site is requested.",
            "<strong>ARP.</strong> The IP address is outside our subnet, so the packet must go to the default gateway - and the machine needs the gateway's MAC address. One broadcast, one reply, then cached for minutes.",
            "<strong>TCP.</strong> SYN, SYN-ACK, ACK. A full round trip spent purely on agreeing that a connection exists. Every extra host you connect to pays this again.",
            "<strong>TLS.</strong> One more round trip to agree keys and verify the certificate. This is where 0-RTT resumption and connection reuse earn their keep.",
            "<strong>HTTP.</strong> Finally the request goes out - a few hundred bytes, after roughly 200 ms of pure setup. This is why <em>latency, not bandwidth, dominates</em> small requests.",
            "<strong>Server time.</strong> The only part your application code controls, and usually the only part anyone measures. Notice how small a share of the total it is.",
            "<strong>Transfer.</strong> The response cannot use the full pipe immediately - <strong>slow start</strong> means the first ~14 KB goes out in one round trip, the next ~28 KB in the second. Keeping the critical response under 14 KB is a real optimisation.",
            "<strong>Render.</strong> Parsing HTML uncovers CSS, JS and images - and each new host repeats DNS, TCP and TLS. This is why HTTP/2 multiplexing, connection reuse and a CDN change page load far more than making the server 20% faster.",
        ];
        return STEPS.map((_, i) => ({ stage: draw(i), note: NOTES[i] })).concat([
            {
                stage: draw(STEPS.length - 1),
                note: "Read the whole bar at once: <strong>server processing is a fraction of it</strong>. Setup round trips, DNS, and transfer ramp-up dominate. Every serious web performance technique - keep-alive, HTTP/2, TLS resumption, CDNs, preconnect, HTTP/3 - attacks the <em>round trips</em>, not the compute.",
            },
        ]);
    },
};

/* ---- 23. The accept queue ---- */

VIZ["accept-queue"] = {
    title: "The two queues behind listen()",
    legend: [["lg-act", "just changed"], ["lg-done", "waiting for accept()"], ["lg-out", "dropped"], ["lg-idle", "empty slot"]],
    build() {
        const SLOTS = 4;
        const W = 660;
        const frames = [];
        let queue = [];
        const snap = (note, { fresh = "", syn = "", app = "app: accept()", busy = false, dropped = "" } = {}) => {
            let s = bandHTML(10, 10, 480, 160, "KERNEL - completes handshakes without asking your program");
            s += boxHTML(28, 62, 110, 44, syn || "-", syn ? "n-act" : "n-idle", "SYN queue");
            for (let i = 0; i < SLOTS; i++) {
                const c = queue[i];
                s += boxHTML(190 + i * 70, 62, 60, 44, c || "", c ? (c === fresh ? "n-act" : "n-done") : "n-idle");
            }
            s += capHTML(325, 126, `accept queue: ${queue.length} of ${SLOTS}`);
            s += arrowHTML(142, 84, 184, 84, syn ? "e-act" : "e-idle");
            s += boxHTML(520, 62, 126, 44, app, busy ? "n-out" : "n-idle", busy ? "blocked" : "your code");
            if (dropped) s += boxHTML(190, 182, 270, 34, `${dropped}: no room, dropped`, "n-out");
            frames.push({ stage: svgHTML(W, 226, s), note });
        };

        snap("Your program called <code>listen()</code> with a backlog of 4. From here on the kernel does the handshakes by itself. Your code only collects the finished connections.");
        snap("Client <code>c1</code> sends a SYN. It is half-open, so it waits in the <strong>SYN queue</strong> for the final ACK.", { syn: "c1" });
        queue.push("c1");
        snap("The ACK arrives. <code>c1</code> is now <strong>fully established</strong> and moves to the accept queue. The client believes it is connected, and it is right.", { fresh: "c1" });
        queue.shift();
        snap("Your program calls <code>accept()</code> and takes <code>c1</code>. A healthy server keeps this queue almost empty.", { app: "got c1" });
        snap("Now your program gets stuck: a slow query, a garbage collection, a blocked event loop. It stops calling <code>accept()</code>.", { app: "slow query", busy: true });
        for (const c of ["c2", "c3", "c4", "c5"]) {
            queue.push(c);
            snap(c === "c5"
                ? "<code>c5</code> takes the last slot. <code>ss -lnt</code> now shows <code>Recv-Q</code> equal to <code>Send-Q</code>, the unmistakable sign of trouble."
                : `<code>${c}</code> connects and waits. The CPU is idle and the log is silent, because your code has not seen this connection yet.`,
            { fresh: c, app: "slow query", busy: true });
        }
        snap("<code>c6</code> completes its handshake but there is nowhere to put it. Linux drops it, the client retries after a second or more, and the user sees a <strong>random timeout</strong>. Only the counter <code>ListenOverflows</code> records it.", { app: "slow query", busy: true, dropped: "c6" });
        queue = [];
        snap("<strong>Result:</strong> connections were lost before your program knew that they existed. A longer backlog delays this moment; only calling <code>accept()</code> promptly prevents it.");
        return frames;
    },
};

/* ---- 24. HTTP caching ---- */

VIZ["http-cache"] = {
    title: "One file, requested five times",
    legend: [["lg-act", "active now"], ["lg-done", "answered from here"], ["lg-idle", "not involved"]],
    build() {
        const W = 660;
        const draw = (st) => {
            let s = boxHTML(16, 40, 130, 48, "page", "n-idle", "asks for app.css");
            s += boxHTML(240, 40, 150, 48, st.cache || "empty", st.cs || "n-idle", "browser cache");
            s += boxHTML(504, 40, 140, 48, st.server || "origin", st.ss || "n-idle", "100 ms away");
            s += arrowHTML(150, 64, 234, 64, "e-act");
            if (st.req) s += arrowHTML(396, 54, 498, 54, "e-act", st.req);
            if (st.res) {
                s += arrowHTML(498, 76, 396, 76, "e-act");
                s += capHTML(447, 96, st.res);
            }
            s += capHTML(330, 140, st.cost);
            return svgHTML(W, 160, s);
        };
        return [
            {
                stage: draw({ cs: "n-act", ss: "n-act", server: "v1", req: "GET", res: "200 + 50 KB", cost: "cost: 1 round trip + 50 KB" }),
                note: "<strong>First visit.</strong> The cache is empty, so the request goes to the origin. The reply carries <code>Cache-Control: max-age=60</code> and <code>ETag: \"v1\"</code>.",
            },
            {
                stage: draw({ cache: "v1, fresh", cs: "n-done", cost: "cost: nothing at all" }),
                note: "<strong>10 seconds later.</strong> The copy is younger than 60 seconds, so it is <strong>fresh</strong> and is used immediately. No packet leaves the machine. Nothing is faster than this.",
            },
            {
                stage: draw({ cache: "v1, stale", cs: "n-act", ss: "n-act", server: "v1", req: "If-None-Match v1", res: "304, no body", cost: "cost: 1 round trip + 0 KB" }),
                note: "<strong>90 seconds later.</strong> The copy is stale, which does not mean wrong. The browser asks: \"I have <code>v1</code>, is it still good?\" The origin answers <code>304 Not Modified</code>, and the copy is fresh for another 60 seconds.",
            },
            {
                stage: draw({ cache: "v2", cs: "n-act", ss: "n-act", server: "v2", req: "If-None-Match v1", res: "200 + 50 KB", cost: "cost: 1 round trip + 50 KB" }),
                note: "<strong>After a deploy.</strong> The same question gets a different answer. The tags do not match, so the new file is sent in full and replaces the old one.",
            },
            {
                stage: draw({ cache: "app.9f2a1c.css", cs: "n-done", cost: "cost: nothing, for a year" }),
                note: "<strong>With a hashed file name.</strong> <code>app.9f2a1c.css</code> can never change, so it is cached for a year and never checked. A deploy uses a new name, and there is nothing to invalidate.",
            },
            {
                stage: draw({ cache: "freshness first", cs: "n-done", cost: "best: no request  -  good: 304  -  worst: 200" }),
                note: "<strong>Result:</strong> freshness saves the whole round trip, while validation saves only the bytes. Use long lifetimes with hashed names for assets, and validation for the HTML that refers to them.",
            },
        ];
    },
};

/* ---- 25. A VPN tunnel ---- */

VIZ["vpn-tunnel"] = {
    title: "A packet inside a packet",
    legend: [["lg-act", "added or removed now"], ["lg-done", "encrypted"], ["lg-cmp", "readable on the wire"]],
    build() {
        const W = 660;
        const draw = (layers, where, size) => {
            let x = 20;
            let s = capHTML(20, 22, where, "start");
            layers.forEach(([label, w, state, sub]) => {
                s += boxHTML(x, 40, w, 50, label, state, sub);
                x += w + 6;
            });
            s += capHTML(20, 136, size, "start");
            return svgHTML(W, 150, s);
        };
        return [
            {
                stage: draw([["IP to 10.0.0.8", 150, "n-cmp", "20 B"], ["TCP", 70, "n-cmp", "20 B"], ["your data", 150, "n-cmp", "up to 1380 B"]], "on your laptop, before the tunnel", "1420 bytes: the most this tunnel will accept"),
                note: "Your program connects to <code>10.0.0.8</code>, a private server at work. The routing table sends that range to a virtual interface, <code>wg0</code>. So far this is an ordinary packet.",
            },
            {
                stage: draw([["header", 90, "n-act", "32 B with tag"], ["IP to 10.0.0.8", 150, "n-done", "encrypted"], ["TCP", 70, "n-done", "encrypted"], ["your data", 150, "n-done", "encrypted"]], "inside the VPN software", "1452 bytes: the original packet is now opaque"),
                note: "The VPN encrypts the <strong>whole packet</strong>, headers included. The private address, the port and the data all become unreadable bytes, sealed so that any change is detected.",
            },
            {
                stage: draw([["IP to 203.0.113.9", 160, "n-act", "20 B"], ["UDP", 60, "n-act", "8 B"], ["encrypted packet", 230, "n-done", "1452 B"]], "leaving your laptop", "1480 bytes: fits a normal 1500-byte link"),
                note: "A new outer packet is wrapped around it, addressed to the VPN server's <strong>public</strong> address. Any router can carry this. It has no idea that there is another packet inside.",
            },
            {
                stage: draw([["IP to 203.0.113.9", 160, "n-cmp", "visible"], ["UDP", 60, "n-cmp", "visible"], ["?", 230, "n-done", "unreadable"]], "what the cafe Wi-Fi sees", "only: you, the VPN server, sizes and timing"),
                note: "An observer on the path learns that you talk to a VPN server, and how much. Not which site, not which port, and nothing of the contents.",
            },
            {
                stage: draw([["IP to 10.0.0.8", 150, "n-cmp", "20 B"], ["TCP", 70, "n-cmp", "20 B"], ["your data", 150, "n-cmp", "readable again"]], "after the VPN server unwraps it", "1420 bytes, travelling on the private network"),
                note: "The server removes the outer headers, decrypts, checks the seal and forwards the original packet. <strong>From here on the VPN protects nothing</strong>, which is why you still want TLS inside it.",
            },
            {
                stage: draw([["outer 28", 90, "n-act", "IP + UDP"], ["VPN 32", 90, "n-act", "header + tag"], ["inner packet 1420", 260, "n-done", "tunnel MTU"], ["spare 20", 90, "n-idle", "IPv6 outer"]], "the budget of one 1500-byte frame", "28 + 32 + 1420 + 20 = 1500"),
                note: "<strong>Result:</strong> a tunnel is just encapsulation once more, with encryption in the middle. Every wrapper takes bytes from the inside, and that is why VPNs and MTU problems go together.",
            },
        ];
    },
};

/* ---- Layers: swap one, keep the rest ---- */

VIZ["layer-swap"] = {
    title: "Replace one layer, keep the others",
    legend: [["lg-act", "working or changing now"], ["lg-done", "done, unchanged"], ["lg-out", "rule broken here"], ["lg-idle", "waiting"]],
    build() {
        const NAMES = ["app", "transport", "network", "link"];
        const BASE = ["HTTP/1.1", "TCP", "IPv4", "Ethernet"];
        const draw = ({ a = [], b = [], wire = "e-idle", peer = -1, cap = "", names = BASE, box = null }) => {
            let s = capHTML(110, 18, "your laptop") + capHTML(550, 18, "server");
            NAMES.forEach((layer, i) => {
                const y = 30 + i * 56;
                s += boxHTML(30, y, 160, 38, names[i], a[i] || "n-idle");
                s += boxHTML(470, y, 160, 38, names[i], b[i] || "n-idle");
                s += capHTML(204, y + 23, layer, "start");
                if (i === peer) s += pathHTML(`M286 ${y + 19} H462`, "e-act") + capHTML(374, y + 11, "same layer talks");
            });
            s += pathHTML("M110 236 V264 H550 V236", wire) + capHTML(330, 256, names[3] === "Wi-Fi" ? "radio" : "copper wire");
            if (box) s += boxHTML(270, 128, 130, 38, box, "n-out");
            return svgHTML(660, 298, s + capHTML(330, 288, cap));
        };
        const all = ["n-done", "n-done", "n-done", "n-done"];
        const WIFI = ["HTTP/1.1", "TCP", "IPv4", "Wi-Fi"];
        const V6 = ["HTTP/1.1", "TCP", "IPv6", "Wi-Fi"];
        const H3 = ["HTTP/3", "QUIC + UDP", "IPv6", "Wi-Fi"];
        return [
            {
                stage: draw({ cap: "each layer has one job and uses only the layer below" }),
                note: "Two machines, four layers each. The program wants to say <code>GET /</code> to a program on the server. Each layer solves one difficulty and asks the layer below to carry the result.",
            },
            {
                stage: draw({ a: ["n-act", "n-act", "n-act", "n-act"], cap: "on the laptop the message goes down" }),
                note: "<strong>Down the stack.</strong> HTTP gives the request to TCP, TCP gives a segment to IPv4, IPv4 gives a packet to Ethernet. Each layer adds only what it needs.",
            },
            {
                stage: draw({ a: all, wire: "e-act", b: ["n-idle", "n-idle", "n-idle", "n-act"], cap: "only the bottom layer touches the wire" }),
                note: "Only the <strong>link layer</strong> touches the medium. Ethernet moves the frame across the wire and checks for corruption. It does not know the frame holds a web request.",
            },
            {
                stage: draw({ a: all, b: ["n-act", "n-act", "n-act", "n-done"], cap: "on the server the message goes up" }),
                note: "<strong>Up the stack.</strong> Each layer on the server removes what its twin added and passes the rest up, until HTTP reads <code>GET /</code>.",
            },
            {
                stage: draw({ a: all, b: all, peer: 1, cap: "TCP talks to TCP, using the layers below as a service" }),
                note: "<strong>The guarantee.</strong> Layer N on one machine only talks to layer N on the other. TCP reads what TCP wrote and never needs to know whether Ethernet or anything else carried it.",
            },
            {
                stage: draw({ names: WIFI, a: ["n-done", "n-done", "n-done", "n-act"], b: ["n-done", "n-done", "n-done", "n-act"], wire: "e-act", cap: "swap 1: the link layer changes" }),
                note: "<strong>Swap 1.</strong> The cable is replaced by <code>Wi-Fi</code>. Signalling and sharing now work in a completely different way, but <code>IPv4</code>, <code>TCP</code> and <code>HTTP</code> are not rewritten.",
            },
            {
                stage: draw({ names: V6, a: ["n-done", "n-done", "n-act", "n-done"], b: ["n-done", "n-done", "n-act", "n-done"], cap: "swap 2: the network layer changes" }),
                note: "<strong>Swap 2.</strong> <code>IPv4</code> is replaced by <code>IPv6</code>. The addresses grow from 32 to 128 bits. HTTP carries on unchanged and Wi-Fi just carries the new packets.",
            },
            {
                stage: draw({ names: H3, a: ["n-act", "n-act", "n-done", "n-done"], b: ["n-act", "n-act", "n-done", "n-done"], cap: "swap 3: the top two layers change together" }),
                note: "<strong>Swap 3.</strong> <code>HTTP/3</code> runs on <code>QUIC</code> inside <code>UDP</code>. A transport inside a transport bends the tidy model, yet IPv6 and Wi-Fi do not notice.",
            },
            {
                stage: draw({ names: WIFI, a: all, b: all, box: "NAT box", cap: "a device in the middle reads and rewrites ports" }),
                note: "<strong>Where it breaks.</strong> On an ordinary IPv4 network, a NAT box is a network device, yet it rewrites transport ports. Layering is a model, not a law, and a surprising middlebox is often where the bug is.",
            },
            {
                stage: draw({ names: H3, a: all, b: all, cap: "fixed interfaces, changing insides" }),
                note: "<b>Conclusion.</b> Layers exist so each part can change on its own. The interface between layers stays fixed while the implementation below or above it is replaced.",
            },
        ];
    },
};

/* ---- Bandwidth-delay product ---- */

VIZ["bdp-window"] = {
    title: "Window size on a 100 Mbit/s link with 80 ms RTT",
    legend: [["lg-act", "data in flight"], ["lg-done", "ACKs coming back"], ["lg-out", "link sitting idle"], ["lg-idle", "empty"]],
    build() {
        const draw = (data, ack, t, win, status, state = "n-idle") => {
            let s = capHTML(20, 20, "t = " + t, "start") + capHTML(640, 20, "window = " + win, "end");
            s += boxHTML(14, 62, 92, 56, "sender", "n-idle") + boxHTML(554, 62, 92, 56, "receiver", "n-idle");
            for (let i = 0; i < 8; i++) {
                const x = 122 + i * 53;
                s += boxHTML(x, 48, 46, 34, "", data.includes(i) ? "n-act" : "n-idle");
                s += boxHTML(x, 100, 46, 34, "", ack.includes(i) ? "n-done" : "n-idle");
            }
            s += capHTML(330, 40, "data → (40 ms one way)") + capHTML(330, 150, "← ACKs (40 ms back)");
            s += boxHTML(130, 166, 400, 36, status, state);
            return svgHTML(660, 212, s);
        };
        const ALL = [0, 1, 2, 3, 4, 5, 6, 7];
        return [
            {
                stage: draw([], [], "0 ms", "64 KB", "nothing sent yet"),
                note: "A link carries <code>100 Mbit/s</code> and the round trip is <code>80 ms</code>. The sender may have at most one <strong>window</strong> of <code>64 KB</code> unacknowledged. Each slot is 5 ms of travel.",
            },
            {
                stage: draw([0], [], "5 ms", "64 KB", "window used up: sender must stop", "n-out"),
                note: "At 100 Mbit/s, <code>64 KB</code> takes only about <code>5 ms</code> to send. The window is now full of unacknowledged bytes, so the sender has to stop.",
            },
            {
                stage: draw([4], [], "25 ms", "64 KB", "idle, waiting for an ACK", "n-out"),
                note: "The small block is travelling down the pipe. The rest of the link is empty. More bandwidth would not help here, because the sender is not using what it already has.",
            },
            {
                stage: draw([], [7], "45 ms", "64 KB", "idle, waiting for an ACK", "n-out"),
                note: "The data has reached the receiver, <code>40 ms</code> after it was sent. The ACK has only now started the trip back.",
            },
            {
                stage: draw([0], [], "85 ms", "64 KB", "ACK arrived at 80 ms: next 64 KB", "n-act"),
                note: "The ACK reaches the sender at about <code>80 ms</code> and opens the window. Another 5 ms of sending, then another wait. This repeats for the whole transfer.",
            },
            {
                stage: draw([0], [], "every 80 ms", "64 KB", "64 KB / 80 ms = 6.5 Mbit/s", "n-out"),
                note: "<strong>Throughput = window ÷ RTT</strong> = <code>64 KB ÷ 80 ms</code> = <code>6.5 Mbit/s</code>. That is under 7% of the link.",
            },
            {
                stage: draw(ALL, ALL, "steady state", "1 MB", "BDP = 100 Mbit/s x 80 ms = 1 MB", "n-act"),
                note: "How much must be in flight to keep the pipe busy? <strong>BDP = bandwidth × RTT</strong> = <code>100 Mbit/s × 0.08 s</code> = 8 Mbit, which is <code>1 MB</code>.",
            },
            {
                stage: draw([0, 1, 2, 3], [], "20 ms", "1 MB", "still sending", "n-act"),
                note: "Start again with a <code>1 MB</code> window. The sender keeps going long after 5 ms because the window is not used up yet, and data fills the pipe.",
            },
            {
                stage: draw(ALL, [4, 5, 6, 7], "60 ms", "1 MB", "still sending, ACKs on the way", "n-act"),
                note: "The first bytes arrived at <code>40 ms</code> and their ACKs are heading back. The sender is still sending, so the data direction is full.",
            },
            {
                stage: draw(ALL, ALL, "80 ms onward", "1 MB", "never idle: 100 Mbit/s", "n-done"),
                note: "<b>Conclusion.</b> The first ACK arrives just as the window would run out, so the sender never stops. A window smaller than the BDP leaves the link idle; compute the BDP first when a transfer will not speed up.",
            },
        ];
    },
};

/* ---- Wi-Fi: listen, back off, send, acknowledge ---- */

VIZ["wifi-csma-ca"] = {
    title: "Wi-Fi sharing the air: CSMA/CA",
    legend: [["lg-act", "transmitting"], ["lg-done", "delivered"], ["lg-out", "waiting or lost"], ["lg-idle", "quiet"]],
    build() {
        const draw = (a, b, ap, eA, eB, ta, tb, air) => {
            let s = boxHTML(24, 40, 150, 46, "laptop A", a, ta);
            s += boxHTML(486, 40, 150, 46, "laptop B", b, tb);
            s += boxHTML(255, 150, 150, 46, "access point", ap);
            s += pathHTML("M99 108 V173 H247", eA) + pathHTML("M561 108 V173 H413", eB);
            s += capHTML(330, 30, air);
            return svgHTML(660, 220, s);
        };
        return [
            {
                stage: draw("n-idle", "n-idle", "n-act", "e-idle", "e-idle", "has a frame", "has a frame", "air: busy, someone else is sending"),
                note: "Laptops A and B each have a frame for the access point. A radio cannot listen while it transmits, so it cannot detect a collision. It must try to <strong>avoid</strong> one.",
            },
            {
                stage: draw("n-out", "n-out", "n-idle", "e-idle", "e-idle", "listening", "listening", "air: just became quiet"),
                note: "<strong>Listen first.</strong> Both wait until the channel is quiet. If both sent the moment it cleared, they would collide, so each picks a random wait.",
            },
            {
                stage: draw("n-out", "n-out", "n-idle", "e-idle", "e-idle", "backoff 3", "backoff 7", "air: quiet, both count down"),
                note: "<strong>Random backoff.</strong> A picks <code>3</code> slots and B picks <code>7</code>. Each counts down only while the air is quiet.",
            },
            {
                stage: draw("n-act", "n-out", "n-act", "e-act", "e-idle", "backoff 0: send", "frozen at 4", "air: A is sending"),
                note: "A reaches <code>0</code> first and sends. B hears the air become busy and <strong>freezes</strong> its counter at <code>4</code>.",
            },
            {
                stage: draw("n-done", "n-out", "n-act", "e-done", "e-idle", "got the ACK", "frozen at 4", "air: access point sends ACK"),
                note: "<strong>Acknowledge.</strong> The access point replies with an ACK. That reply is A's only proof that the frame arrived.",
            },
            {
                stage: draw("n-idle", "n-act", "n-act", "e-idle", "e-act", "nothing to send", "4, 3, 2, 1, 0: send", "air: B is sending"),
                note: "The air is quiet again, so B resumes from <code>4</code> instead of picking a new number. It reaches <code>0</code> and sends. Waiting turns are fairly kept.",
            },
            {
                stage: draw("n-act", "n-act", "n-out", "e-act", "e-act", "new frame: send", "new frame: send", "air: two frames overlap"),
                note: "<strong>Hidden node.</strong> Later both have a new frame. Suppose they sit on opposite sides of the access point and cannot hear each other. Both find the air quiet, both send, and the signals collide at the access point.",
            },
            {
                stage: draw("n-out", "n-out", "n-idle", "e-idle", "e-idle", "no ACK: backoff 11", "no ACK: backoff 2", "air: quiet, no ACK arrived"),
                note: "No ACK means \"send it again\". Both choose a new random wait from a <strong>larger range</strong>, here <code>11</code> and <code>2</code>, so they are unlikely to collide twice.",
            },
            {
                stage: draw("n-out", "n-done", "n-act", "e-idle", "e-done", "waiting", "got the ACK", "air: B sends again, ACK received"),
                note: "B's shorter wait ends first, its frame gets through and is acknowledged. A follows later. The application never sees the collision, only extra <strong>delay</strong>.",
            },
            {
                stage: draw("n-done", "n-done", "n-done", "e-done", "e-done", "delivered", "delivered", "air: shared, one sender at a time"),
                note: "<b>Conclusion.</b> Wi-Fi listens, waits a random time, sends and expects an ACK. Loss is often hidden as delay, and every station shares the same air, so test on a cable when the network feels slow.",
            },
        ];
    },
};

/* ---- NAT64 and DNS64 ---- */

VIZ["nat64"] = {
    title: "IPv6-only phone, IPv4-only server: DNS64 + NAT64",
    legend: [["lg-act", "this step"], ["lg-done", "completed"], ["lg-out", "cannot help"], ["lg-idle", "not yet"]],
    build() {
        const draw = (st, hops, lines) => {
            let s = boxHTML(20, 20, 160, 44, "phone", st.p || "n-idle", "2001:db8::10");
            s += boxHTML(250, 20, 160, 44, "DNS64", st.d || "n-idle", "resolver");
            s += boxHTML(250, 138, 160, 44, "NAT64", st.n || "n-idle", "203.0.113.5");
            s += boxHTML(480, 138, 160, 44, "server", st.s || "n-idle", "93.184.216.34");
            s += pathHTML("M180 42 H244", hops.pd || "e-idle");
            s += pathHTML("M100 82 V160 H244", hops.pn || "e-idle");
            s += pathHTML("M410 160 H474", hops.ns || "e-idle");
            lines.forEach((t, i) => (s += capHTML(330, 222 + i * 18, t)));
            return svgHTML(660, 250, s);
        };
        return [
            {
                stage: draw({ p: "n-act" }, {}, ["the phone has only an IPv6 address", "the server has only an IPv4 address"]),
                note: "The phone speaks only IPv6 and <code>example.com</code> has only the IPv4 address <code>93.184.216.34</code>. They cannot talk to each other directly.",
            },
            {
                stage: draw({ p: "n-done", d: "n-act" }, { pd: "e-act" }, ["query: AAAA example.com ?"]),
                note: "The phone asks its resolver for an <code>AAAA</code> record, which is an IPv6 address for the name.",
            },
            {
                stage: draw({ p: "n-done", d: "n-out" }, { pd: "e-done" }, ["AAAA record: none", "A record: 93.184.216.34"]),
                note: "DNS64 looks it up and finds <strong>no AAAA</strong> record, only an <code>A</code> record. A plain resolver would stop here and the phone could not connect.",
            },
            {
                stage: draw({ p: "n-done", d: "n-act" }, { pd: "e-done" }, ["64:ff9b::  +  5d.b8.d8.22", "= 64:ff9b::5db8:d822"]),
                note: "DNS64 <strong>builds</strong> an address: the prefix <code>64:ff9b::/96</code> followed by the 32 bits of <code>93.184.216.34</code>, which are <code>5d b8 d8 22</code> in hex.",
            },
            {
                stage: draw({ p: "n-act", d: "n-done" }, { pd: "e-act" }, ["answer: 64:ff9b::5db8:d822"]),
                note: "The phone receives <code>64:ff9b::5db8:d822</code>. To the phone it looks like any other IPv6 address.",
            },
            {
                stage: draw({ p: "n-done", d: "n-done", n: "n-act" }, { pd: "e-done", pn: "e-act" }, ["IPv6: 2001:db8::10 → 64:ff9b::5db8:d822"]),
                note: "The phone sends an ordinary IPv6 packet. The network routes the <code>64:ff9b::/96</code> prefix to the <strong>NAT64 gateway</strong>.",
            },
            {
                stage: draw({ p: "n-done", d: "n-done", n: "n-act", s: "n-act" }, { pd: "e-done", pn: "e-done", ns: "e-act" }, ["IPv4: 203.0.113.5 → 93.184.216.34", "gateway remembers: 2001:db8::10 asked for this"]),
                note: "The gateway reads the IPv4 address from the last 32 bits, sends an IPv4 packet from its own address and <strong>remembers the mapping</strong>.",
            },
            {
                stage: draw({ p: "n-done", d: "n-done", n: "n-act", s: "n-done" }, { pd: "e-done", pn: "e-done", ns: "e-act" }, ["reply: 93.184.216.34 → 203.0.113.5"]),
                note: "The server answers to <code>203.0.113.5</code> in plain IPv4. It never learns that the client uses IPv6.",
            },
            {
                stage: draw({ p: "n-act", d: "n-done", n: "n-done", s: "n-done" }, { pd: "e-done", pn: "e-act", ns: "e-done" }, ["IPv6: 64:ff9b::5db8:d822 → 2001:db8::10"]),
                note: "The gateway looks up the mapping, turns the reply back into IPv6 and delivers it to the phone.",
            },
            {
                stage: draw({ p: "n-done", d: "n-done", n: "n-done", s: "n-done" }, { pd: "e-done", pn: "e-done", ns: "e-done" }, ["DNS64 invents the address, NAT64 translates packets", "an app with a literal IPv4 address skips DNS: needs 464XLAT"]),
                note: "<b>Conclusion.</b> DNS64 gives the phone an IPv6 address that hides the IPv4 one, and NAT64 translates both directions. Apps that use a literal IPv4 address never ask DNS, which is why 464XLAT exists.",
            },
        ];
    },
};

/* ---- OSPF: flood, build the map, run Dijkstra ---- */

VIZ["ospf-flood-spf"] = {
    title: "OSPF: flood the links, then compute the paths",
    legend: [["lg-act", "working now"], ["lg-done", "complete or chosen"], ["lg-idle", "not yet"]],
    build() {
        const POS = { R1: [80, 150], R2: [200, 50], R3: [460, 50], R4: [580, 150] };
        const LINKS = [["R1", "R2", 1, 118, 94], ["R2", "R3", 1, 330, 38], ["R3", "R4", 1, 542, 94], ["R1", "R4", 10, 330, 140]];
        const draw = ({ n = {}, e = {}, sub = {}, lines = [] }) => {
            let s = "";
            LINKS.forEach(([a, b, cost, x, y]) => {
                const st = e[a + b] || "e-idle";
                const line = edgeHTML(POS[a][0], POS[a][1], POS[b][0], POS[b][1], st === "e-out" ? "e-idle" : st);
                s += st === "e-out" ? line.replace("/>", ' stroke-dasharray="4 6"/>') : line;
                s += capHTML(x, y, st === "e-out" ? "link down" : "cost " + cost);
            });
            Object.entries(POS).forEach(([name, [x, y]]) => (s += nodeHTML(x, y, name, n[name] || "n-idle", 22, sub[name] || "")));
            lines.forEach((t, i) => (s += capHTML(330, 222 + i * 19, t)));
            return svgHTML(660, 272, s);
        };
        const all = (v) => ({ R1: v, R2: v, R3: v, R4: v });
        const ring = (v) => ({ R1R2: v, R2R3: v, R3R4: v, R1R4: v });
        const tree = { R1R2: "e-done", R2R3: "e-done", R3R4: "e-done" };
        return [
            {
                stage: draw({ lines: ["R1 knows only its own links: R2 (cost 1), R4 (cost 10)"] }),
                note: "Four routers, four links. At the start each router knows only the links that touch it. R1 has no idea that R3 exists.",
            },
            {
                stage: draw({ n: all("n-act"), lines: ["R1 says: R2 = 1, R4 = 10  |  R2 says: R1 = 1, R3 = 1", "R3 says: R2 = 1, R4 = 1  |  R4 says: R3 = 1, R1 = 10"] }),
                note: "Each router writes a short description of <strong>its own links</strong> and their costs. It does not send a routing table, only facts it can see for itself.",
            },
            {
                stage: draw({ n: all("n-act"), e: ring("e-act"), sub: all("has 3 of 4"), lines: ["R1 now has the descriptions of R1, R2 and R4"] }),
                note: "<strong>Flooding, hop 1.</strong> Every router sends its description to its neighbours. R1 hears from <code>R2</code> and <code>R4</code>, but not yet from <code>R3</code>, which is two hops away.",
            },
            {
                stage: draw({ n: all("n-done"), e: ring("e-act"), sub: all("has 4 of 4"), lines: ["every router holds the same four descriptions", "this is the link-state database"] }),
                note: "<strong>Flooding, hop 2.</strong> Neighbours pass on what they received, unchanged. Now all four routers hold the <strong>same map</strong> of the network.",
            },
            {
                stage: draw({ n: { R1: "n-done", R2: "n-act", R4: "n-act" }, e: { R1R2: "e-act", R1R4: "e-act" }, sub: { R1: "0", R2: "1", R4: "10?" }, lines: ["R1 runs Dijkstra with itself as the start", "seen so far: R2 = 1, R4 = 10"] }),
                note: "<strong>Dijkstra at R1.</strong> R1 starts at cost <code>0</code> and looks at its neighbours: <code>R2 = 1</code> and <code>R4 = 10</code>. The cheapest one, R2, is now final.",
            },
            {
                stage: draw({ n: { R1: "n-done", R2: "n-done", R3: "n-act", R4: "n-act" }, e: { R1R2: "e-done", R2R3: "e-act" }, sub: { R1: "0", R2: "1", R3: "2", R4: "10?" }, lines: ["through R2: R3 = 1 + 1 = 2"] }),
                note: "From R2 it can reach R3 for <code>1 + 1 = 2</code>. That is cheaper than anything else waiting, so R3 becomes final next.",
            },
            {
                stage: draw({ n: all("n-done"), e: tree, sub: { R1: "0", R2: "1", R3: "2", R4: "3" }, lines: ["through R3: R4 = 2 + 1 = 3, which beats 10", "R1 sends traffic for R4 to R2"] }),
                note: "Through R3, the cost to R4 is <code>3</code>, so the direct link of cost <code>10</code> is dropped. The result is R1's shortest-path tree: the next hop to R4 is <code>R2</code>.",
            },
            {
                stage: draw({ n: { R2: "n-act", R3: "n-act" }, e: { R2R3: "e-out", R1R2: "e-act", R3R4: "e-act", R1R4: "e-act" }, lines: ["R2 says: R1 = 1  |  R3 says: R4 = 1", "the news is flooded at once"] }),
                note: "<strong>The R2-R3 link fails.</strong> R2 and R3 notice it and flood new descriptions right away. No router waits for a 30 second timer.",
            },
            {
                stage: draw({ n: all("n-done"), e: { R2R3: "e-out", R1R2: "e-done", R1R4: "e-done", R3R4: "e-done" }, sub: { R1: "0", R2: "1", R3: "11", R4: "10" }, lines: ["R1 runs Dijkstra again on the new map", "R4 = 10 (direct), R3 = 10 + 1 = 11"] }),
                note: "Every router updates its database and recomputes. R1 now reaches <code>R4</code> over the slow direct link and <code>R3</code> through R4. There is no counting upwards, because nobody relies on a neighbour's claim of distance.",
            },
            {
                stage: draw({ n: all("n-done"), e: { R2R3: "e-out", R1R2: "e-done", R1R4: "e-done", R3R4: "e-done" }, lines: ["RIP shares distances; OSPF shares the map", "each router computes its own paths"] }),
                note: "<b>Conclusion.</b> OSPF floods facts about links, so all routers build the same map and each runs Dijkstra on it. A failure is fixed by flooding the change and computing again.",
            },
        ];
    },
};

/* ---- Circuit breaker ---- */

VIZ["circuit-breaker"] = {
    title: "A circuit breaker: stop calling a sick service",
    legend: [["lg-act", "calling now"], ["lg-done", "healthy"], ["lg-out", "failing or blocked"], ["lg-idle", "not involved"]],
    build() {
        const draw = ({ state = "CLOSED", bs = "n-done", ss = "n-done", cs = "n-idle", left = "e-act", right = "e-act", health = "healthy", lines = [] }) => {
            let s = boxHTML(20, 30, 150, 50, "your service", cs, "the caller");
            s += boxHTML(255, 30, 150, 50, state, bs, "circuit breaker");
            s += boxHTML(490, 30, 150, 50, "payments", ss, health);
            s += arrowHTML(172, 55, 251, 55, left);
            if (right) s += arrowHTML(407, 55, 486, 55, right);
            lines.forEach((t, i) => (s += capHTML(330, 130 + i * 19, t)));
            return svgHTML(660, 180, s);
        };
        return [
            {
                stage: draw({ lines: ["failures in a row: 0 of 5", "timeout per call: 1 s"] }),
                note: "The breaker sits between your code and the <code>payments</code> service. <strong>Closed</strong> means calls pass through. In this example it gives up after <code>5</code> failures in a row.",
            },
            {
                stage: draw({ cs: "n-act", ss: "n-out", health: "hanging", lines: ["failures in a row: 1 of 5", "this call waited the full 1 s"] }),
                note: "The service gets sick and stops answering. A call waits for its whole <code>1 s</code> timeout and fails. The breaker counts it.",
            },
            {
                stage: draw({ cs: "n-act", ss: "n-out", health: "hanging", lines: ["failures in a row: 4 of 5", "more and more threads are waiting"] }),
                note: "Failures pile up. Each caller holds a thread for a full second, so your own service starts to slow down too. This is how a small failure spreads.",
            },
            {
                stage: draw({ state: "OPEN", bs: "n-out", ss: "n-out", health: "hanging", right: "e-idle", lines: ["failures in a row: 5 of 5", "open for 30 s"] }),
                note: "The fifth failure <strong>opens</strong> the breaker. For the next <code>30 s</code> it will not send any call to the service.",
            },
            {
                stage: draw({ state: "OPEN", bs: "n-out", cs: "n-act", ss: "n-idle", health: "no calls reach it", right: "", lines: ["answer: error at once, about 0 ms", "no thread waits"] }),
                note: "New calls <strong>fail immediately</strong> at the breaker. Your code can show a friendly message or use a fallback, and its threads stay free.",
            },
            {
                stage: draw({ state: "OPEN", bs: "n-out", ss: "n-act", health: "restarting", right: "", left: "e-idle", lines: ["15 s of the 30 s have passed", "the sick service gets no extra load"] }),
                note: "Meanwhile the sick service gets <strong>room to recover</strong>. Without the breaker it would still be receiving calls and retries.",
            },
            {
                stage: draw({ state: "HALF-OPEN", bs: "n-act", cs: "n-act", ss: "n-act", health: "still sick", lines: ["30 s are over", "exactly one trial call is let through"] }),
                note: "After the wait the breaker is <strong>half-open</strong>: it lets one trial call through to test the service. Everyone else still fails at once.",
            },
            {
                stage: draw({ state: "OPEN", bs: "n-out", ss: "n-out", health: "still sick", right: "e-idle", lines: ["trial failed", "open for another 30 s"] }),
                note: "The trial call fails, so the breaker opens again for another <code>30 s</code>. Only one request was spent to find out.",
            },
            {
                stage: draw({ cs: "n-done", health: "healthy again", left: "e-done", right: "e-done", lines: ["next trial succeeded", "failures in a row: 0 of 5"] }),
                note: "The next trial succeeds. The breaker <strong>closes</strong>, resets the counter and normal traffic flows again, with no person involved.",
            },
            {
                stage: draw({ health: "healthy", lines: ["closed → open → half-open → closed", "fail fast while sick, test before trusting again"] }),
                note: "<b>Conclusion.</b> A circuit breaker turns slow failures into fast ones. It protects the caller's threads and gives the failing service time to recover.",
            },
        ];
    },
};

/* ---- Security group and network ACL: the path of a reply ---- */

VIZ["sg-vs-nacl-walk"] = {
    title: "Why the reply gets blocked on the way out",
    legend: [["lg-act", "checking now"], ["lg-done", "allowed"], ["lg-out", "blocked"], ["lg-idle", "not reached"]],
    build() {
        const draw = ({ c = "n-idle", a = "n-idle", g = "n-idle", v = "n-idle", e1 = "e-idle", e2 = "e-idle", e3 = "e-idle", back = false, out = "no rule", memo = "empty", pkt = "" }) => {
            let s = bandHTML(178, 8, 470, 116, "subnet");
            s += boxHTML(16, 46, 130, 44, "client", c, "198.51.100.7");
            s += boxHTML(194, 46, 130, 44, "network ACL", a, "no memory");
            s += boxHTML(350, 46, 130, 44, "security group", g, "remembers");
            s += boxHTML(506, 46, 130, 44, "server", v, "10.0.1.5:443");
            [[148, 190, e1], [326, 346, e2], [482, 502, e3]].forEach(([x1, x2, st]) => {
                s += back ? arrowHTML(x2, 68, x1, 68, st) : arrowHTML(x1, 68, x2, 68, st);
            });
            s += capHTML(330, 148, pkt);
            s += capHTML(330, 176, "network ACL: in allow 443  |  out " + out);
            s += capHTML(330, 195, "security group: in allow 443  |  remembered: " + memo);
            return svgHTML(660, 208, s);
        };
        const REQ = "request: from port 51000 to port 443";
        const RES = "reply (SYN-ACK): from port 443 to port 51000";
        return [
            {
                stage: draw({ pkt: "a client wants to open a connection to port 443" }),
                note: "A request must pass two filters: the <strong>network ACL</strong> at the edge of the subnet, then the <strong>security group</strong> on the instance. Both allow inbound <code>443</code>. Nobody wrote an outbound rule in the ACL.",
            },
            {
                stage: draw({ c: "n-act", a: "n-act", e1: "e-act", pkt: REQ }),
                note: "The request reaches the network ACL. Its inbound rule for destination port <code>443</code> matches, so it passes.",
            },
            {
                stage: draw({ c: "n-done", a: "n-done", g: "n-act", e1: "e-done", e2: "e-act", memo: "51000 ↔ 443", pkt: REQ }),
                note: "The security group allows it too, and because it is <strong>stateful</strong> it writes down the connection: client port <code>51000</code>, server port <code>443</code>.",
            },
            {
                stage: draw({ a: "n-done", g: "n-done", v: "n-act", e1: "e-done", e2: "e-done", e3: "e-act", memo: "51000 ↔ 443", pkt: REQ }),
                note: "The server receives it and answers. The reply goes <em>to</em> the client's temporary port <code>51000</code>, not to port 443.",
            },
            {
                stage: draw({ v: "n-done", g: "n-act", back: true, e3: "e-act", memo: "51000 ↔ 443", pkt: RES }),
                note: "On the way out the security group finds this connection in its memory. The reply is allowed with <strong>no outbound rule needed</strong> for it.",
            },
            {
                stage: draw({ v: "n-done", g: "n-done", a: "n-out", back: true, e3: "e-done", e2: "e-act", memo: "51000 ↔ 443", pkt: RES }),
                note: "The network ACL is <strong>stateless</strong>. It does not remember the request. It checks the reply as a new packet to port <code>51000</code>, finds no outbound rule and drops it.",
            },
            {
                stage: draw({ c: "n-out", a: "n-out", back: true, memo: "51000 ↔ 443", pkt: "the client waits, retries and then times out" }),
                note: "The client never gets the reply, so the connection attempt <strong>times out</strong>. The server saw the request arrive, which makes this confusing to debug.",
            },
            {
                stage: draw({ a: "n-act", out: "allow 1024-65535", pkt: "fix: add an outbound ACL rule for the client's ports" }),
                note: "<strong>The fix.</strong> Add an outbound ACL rule for the temporary ports <code>1024-65535</code>. Clients pick a different one for each connection, so the whole range is needed.",
            },
            {
                stage: draw({ c: "n-done", a: "n-done", g: "n-done", v: "n-done", back: true, e1: "e-act", e2: "e-done", e3: "e-done", out: "allow 1024-65535", memo: "51000 ↔ 443", pkt: RES }),
                note: "The client tries again. This time the reply passes the security group by memory and the network ACL by the new rule, and reaches port <code>51000</code>.",
            },
            {
                stage: draw({ c: "n-done", a: "n-done", g: "n-done", v: "n-done", out: "allow 1024-65535", pkt: "stateful: one rule  |  stateless: a rule for each direction" }),
                note: "<b>Conclusion.</b> A security group needs a rule only for who starts the conversation. A network ACL needs a rule for <strong>both directions</strong>, including the temporary return ports.",
            },
        ];
    },
};

/* ---- Climb the layers ---- */

VIZ["climb-the-layers"] = {
    title: "Finding a fault: climb the layers",
    legend: [["lg-act", "testing now"], ["lg-done", "works"], ["lg-out", "fails"], ["lg-idle", "not tested"]],
    build() {
        const NAMES = ["link", "address", "gateway", "name", "port", "TLS", "HTTP"];
        const draw = (ok, at, state, lines) => {
            let s = "";
            NAMES.forEach((name, i) => {
                const st = i < ok ? "n-done" : i === at ? state : "n-idle";
                s += boxHTML(19 + i * 90, 24, 82, 42, name, st);
            });
            lines.forEach((t, i) => (s += capHTML(330, 100 + i * 20, t)));
            return svgHTML(660, 150, s);
        };
        return [
            {
                stage: draw(0, -1, "n-idle", ["your app cannot reach https://api.example.com", "it fails only from the new server, every time"]),
                note: "First say exactly what fails, and for whom. The same request works from your laptop and fails from one new server. That difference is the clue. Now test from the bottom up, on that server.",
            },
            {
                stage: draw(0, 0, "n-act", ["ip link", "eth0 is UP"]),
                note: "<strong>Link.</strong> <code>ip link</code> shows that the network interface is up. This layer works.",
            },
            {
                stage: draw(1, 1, "n-act", ["ip addr", "10.0.1.20/24"]),
                note: "<strong>Address.</strong> The server has <code>10.0.1.20/24</code>, not a <code>169.254.x.x</code> address. DHCP or the static setup worked.",
            },
            {
                stage: draw(2, 2, "n-act", ["ping 10.0.1.1", "replies arrive"]),
                note: "<strong>Gateway.</strong> The router <code>10.0.1.1</code> answers, so packets can leave the local network.",
            },
            {
                stage: draw(3, 3, "n-act", ["dig api.example.com", "answer: 203.0.113.10"]),
                note: "<strong>Name.</strong> DNS returns <code>203.0.113.10</code>, the same answer your laptop gets. The problem is not DNS.",
            },
            {
                stage: draw(4, 4, "n-out", ["nc -vz 203.0.113.10 443", "connection timed out"]),
                note: "<strong>Port.</strong> The TCP connection to <code>443</code> times out. This is the first failing layer, so stop climbing. TLS and HTTP cannot work until this does.",
            },
            {
                stage: draw(4, 4, "n-out", ["tcpdump at both ends", "the SYN leaves the server but never reaches the API side"]),
                note: "<strong>Capture at both ends.</strong> The <code>SYN</code> leaves but does not arrive. A timeout and a lost packet point at something in between that drops it silently.",
            },
            {
                stage: draw(4, 4, "n-act", ["what changed? the new server is in a new subnet", "the firewall does not allow 10.0.1.0/24 out: add the rule"]),
                note: "<strong>Ask what changed.</strong> The new server sits in a new subnet, and the outbound firewall rule lists only the old ones. Add the rule and test the same layer again.",
            },
            {
                stage: draw(7, -1, "n-idle", ["curl -v https://api.example.com", "TCP connects, the certificate is valid, the reply is 200"]),
                note: "The port now connects. Climb the rest: <code>curl -v</code> shows that <strong>TLS</strong> and <strong>HTTP</strong> work too. The original failing request succeeds.",
            },
            {
                stage: draw(7, -1, "n-idle", ["test from the bottom up", "stop at the first layer that fails"]),
                note: "<b>Conclusion.</b> Narrow the problem first, climb one layer at a time and stop at the first failure. Then capture at both ends and ask what changed.",
            },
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
