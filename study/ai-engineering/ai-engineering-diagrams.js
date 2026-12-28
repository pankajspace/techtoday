/* ==========================================================================
   AI Engineering Course - whiteboard SVG diagrams
   Fills every <div class="cs-diagram" data-cs-diagram="key"></div>.
   Same visual language as study/dsa/dsa-my-diagrams.js. No dependencies.
   ========================================================================== */
(() => {
    const F = 'font-family="ui-monospace,SFMono-Regular,Consolas,monospace"';
    const C = { bg: "#0d1116", text: "#f3f8fc", muted: "#94a0ad" };
    /* One-letter colour key -> [stroke/label colour, fill, marker name] */
    const P = {
        b: ["#8cc8ff", "rgba(140,200,255,0.12)", "blue"],
        a: ["#e0af68", "rgba(224,175,104,0.12)", "amber"],
        g: ["#73c991", "rgba(115,201,145,0.14)", "green"],
        p: ["#c586c0", "rgba(197,134,192,0.12)", "purple"],
        r: ["#f7768e", "rgba(247,118,142,0.12)", "red"],
        s: ["#8ea0b5", C.bg, "slate"],
    };
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    /* ---- primitives */
    const box = (x, y, w, h, k = "b", rx = 7, sw = 1.6) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="${sw}"/>`;
    const txt = (x, y, s, fill = C.text, size = 11, anchor = "middle") =>
        `<text x="${x}" y="${y}" fill="${fill}" ${F} font-size="${size}" font-weight="700" text-anchor="${anchor}">${esc(s)}</text>`;
    /* Free text. k: "" muted, "w" white, or a colour key */
    const note = (x, y, s, k = "", anchor = "start", size = 10.4) => txt(x, y, s, k === "w" ? C.text : k ? P[k][0] : C.muted, size, anchor);
    const mid = (x, y, s, k = "", size = 10.4) => note(x, y, s, k, "middle", size);
    /* Box with one centred label, or a label and a coloured sub-label */
    const card = (x, y, w, h, label, k = "b", size = 11.5) => box(x, y, w, h, k) + txt(x + w / 2, y + h / 2 + 4, label, k === "s" ? C.muted : C.text, size);
    const card2 = (x, y, w, h, label, sub, k = "b") =>
        box(x, y, w, h, k, 9, 1.8) + txt(x + w / 2, y + h / 2 - 3, label, C.text, 11.2) + txt(x + w / 2, y + h / 2 + 12, sub, P[k][0], 9.4);
    /* Titled region that groups other shapes */
    const panel = (x, y, w, h, title, k = "b") =>
        box(x, y, w, h, k, 10) + txt(x + w / 2, y + 21, title, P[k][0], 10.6) +
        `<line x1="${x + 12}" y1="${y + 30}" x2="${x + w - 12}" y2="${y + 30}" stroke="${P[k][0]}" stroke-opacity="0.35"/>`;
    const pill = (x, y, w, h, label, k = "b", size = 10.6) => box(x, y, w, h, k, 7, 1.4) + txt(x + w / 2, y + h / 2 + 4, label, P[k][0], size);

    /* ---- connectors: leave a 4px gap before the target box */
    const seg = (x1, y1, x2, y2, k = "s", dash = "", sw = 1.6) =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${P[k][0]}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    const arr = (x1, y1, x2, y2, k = "s", dash = "") => seg(x1, y1, x2, y2, k, dash, 1.8).replace("/>", ` marker-end="url(#arr-${P[k][2]})"/>`);
    const curve = (d, k = "g", dash = "") =>
        `<path d="${d}" fill="none" stroke="${P[k][0]}" stroke-width="1.8"${dash ? ` stroke-dasharray="${dash}"` : ""} marker-end="url(#arr-${P[k][2]})"/>`;

    /* ---- composites */
    /* Row of cells. opts: { k, hl: { index: colour }, idx: show indices above, h } */
    const cells = (list, x, y, cw, { k = "b", hl = {}, idx = false, h = 32 } = {}) =>
        list.map((v, i) => card(x + i * cw, y, cw - 6, h, v, hl[i] || k, 11.8) + (idx ? mid(x + i * cw + (cw - 6) / 2, y - 7, i, "", 9.4) : "")).join("");
    /* nodes: { id: [x, y, label, colour] }, edges: [[from, to, colour, dash]] */
    const net = (nodes, edges, directed = false, r = 18) => edges.map(([a, b, k = "s", dash = ""]) => {
        const [x1, y1] = nodes[a], [x2, y2] = nodes[b];
        const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
        return (directed ? arr : seg)(x1 + ux * r, y1 + uy * r, x2 - ux * (r + (directed ? 4 : 0)), y2 - uy * (r + (directed ? 4 : 0)), k, dash);
    }).join("") + Object.values(nodes).map(([x, y, label, k = "b"]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>` + txt(x, y + 4, label, C.text, 11.4)).join("");

    /* ---- frame: 720 wide, arrow markers with unique ids, takeaway strip at the bottom */
    let uid = 0;
    const diagram = (title, H, draw, takeaway, k = "b") => ({
        title,
        render() {
            const id = `dg${++uid}-arr-`;
            const defs = Object.values(P).map(([col, , name]) =>
                `<marker id="arr-${name}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${col}"/></marker>`).join("");
            const inner = `<defs>${defs}</defs>` + draw() + pill(18, H - 44, 684, 32, takeaway, k);
            return `<svg viewBox="0 0 720 ${H}" width="720" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(`${title}. ${takeaway}`)}">` +
                inner.replace(/id="arr-/g, `id="${id}`).replace(/url\(#arr-/g, `url(#${id}`) + "</svg>";
        },
    });

    /* ==== Diagrams */
    const bar = (x, y, w, h, k, label, size = 10.6) => box(x, y, w, h, k, 4, 1.4) + (label ? txt(x + w / 2, y + h / 2 + 4, label, C.text, size) : "");
    const DIAGRAMS = {
        "stateless-cost": diagram("No Memory — Every Turn Pays for All Earlier Turns Again", 296, () => {
            let s = "";
            for (let t = 1; t <= 5; t++) {
                const y = 18 + (t - 1) * 42;
                s += note(24, y + 21, `turn ${t}`, "w");
                for (let i = 1; i <= t; i++) s += bar(88 + (i - 1) * 86, y, 80, 32, i === t ? "a" : "s", i === t ? "250 new" : "250 again");
                s += note(540, y + 21, `${(t * 250).toLocaleString("en-US")} tokens billed`, t === 5 ? "r" : "");
            }
            return s;
        }, "1,250 tokens of new text, 3,750 billed  •  Caching makes the grey part cheap", "p"),

        "compounding-errors": diagram("Small Errors Multiply — 95% per Step Is 36% After 20 Steps", 272, () => {
            const rows = [["1 step", 95, "g"], ["5 steps", 77, "g"], ["10 steps", 60, "a"], ["20 steps", 36, "r"]];
            return rows.map(([l, p, k], i) => {
                const y = 22 + i * 48;
                return note(30, y + 21, l, "w", "start", 11.4) + box(120, y, 500, 32, "s", 4, 1) + bar(120, y, p * 5, 32, k, "") + note(636, y + 21, `${p}%`, k, "start", 12.4);
            }).join("");
        }, "0.95 × 0.95 × … : fewer steps, or checked retries, beat a slightly better model", "p"),

        "workflow-or-agent": diagram("Take the First Option That Works", 270, () => {
            const o = [["1 prompt", "one good call", "g"], ["Fixed chain", "steps known", "b"], ["1 agent", "path unknown", "a"], ["Many agents", "context too big", "r"]];
            const q = ["not enough", "steps depend on results", "drowns in context"];
            let s = "";
            o.forEach(([a, b, k], i) => { const x = 22 + i * 176; s += card2(x, 40 + i * 24, 128, 52, a, b, k); if (i < 3) s += arr(x + 130, 66 + i * 24, x + 172, 84 + i * 24, "s"); });
            s += q.map((t, i) => mid(116 + i * 176 + 38, 30 + i * 24, t, "", 9.6)).join("");
            return s + note(24, 194, "cheap, fast, easy to debug", "g") + arr(200, 190, 508, 190, "s") + note(696, 194, "slow, costly, hard to debug", "r", "end");
        }, "Move right only when a measurement says that the simpler option fails", "p"),

        "four-properties": diagram("Four Properties, Four Failures, Four Controls", 286, () => {
            const r = [["next-token predictor", "invented facts", "sources + refusal"], ["stateless", "forgets, cost grows", "store + caching"], ["probabilistic", "fails 1 time in 50", "schema + evals"], ["data = instructions", "prompt injection", "least privilege"]];
            return mid(116, 24, "the model is…", "b") + mid(360, 24, "so you get…", "r") + mid(604, 24, "so you add…", "g") + r.map(([a, b, c], i) => {
                const y = 36 + i * 48;
                return card(20, y, 192, 36, a, "b") + arr(214, y + 18, 260, y + 18, "s") + card(264, y, 192, 36, b, "r") + arr(458, y + 18, 504, y + 18, "s") + card(508, y, 192, 36, c, "g");
            }).join("");
        }, "New failure? Find its row first, then choose the control", "p"),

        "moe-active": diagram("Mixture of Experts — All Loaded, Only a Few Run", 268, () => {
            let s = card2(20, 84, 112, 46, "refund", "one token", "a") + arr(134, 107, 172, 107, "a") + card2(176, 84, 104, 46, "Router", "picks 2 of 8", "p");
            for (let i = 0; i < 8; i++) {
                const x = 356 + (i % 2) * 170, y = 14 + Math.floor(i / 2) * 50, on = i === 2 || i === 4;
                s += card(x, y, 156, 36, `expert ${i + 1}` + (on ? "  runs" : "  idle"), on ? "g" : "s");
            }
            return s + arr(282, 100, 352, 84, "g") + arr(282, 114, 352, 130, "g");
        }, "Compute follows the 2 active experts  •  Memory must hold all 8"),

        "gpu-memory-map": diagram("70B Model on Two 80 GB GPUs — Where the Memory Goes", 236, () => {
            const X = 22, W = 676, u = W / 160;
            let s = note(X, 24, "160 GB in total", "w");
            s += bar(X, 36, 70 * u - 3, 54, "p", "weights in FP8: 70 GB", 11.6) + bar(X + 70 * u, 36, 10 * u - 3, 54, "s", "10") + box(X + 80 * u, 36, 80 * u, 54, "b", 4, 1.4);
            for (let i = 0; i < 29; i++) s += bar(X + 80 * u + 4 + i * 11.4, 58, 8.6, 26, "g", "");
            s += mid(X + 120 * u, 52, "KV cache: 80 GB", "b");
            s += mid(X + 75 * u - 26, 108, "overhead: 10") + note(X + 80 * u, 114, "one green block = one user with 8k tokens = 2.7 GB", "g");
            return s + note(X, 138, "In FP16 the weights take 140 GB:") + note(X + 214, 138, "only 3 users fit", "r") + note(X, 160, "With 32k tokens per user:") + note(X + 214, 160, "only 7 users fit", "r");
        }, "Users at the same time = free memory ÷ KV cache per user  →  80 ÷ 2.7 ≈ 29", "g"),

        "parallel-tools": diagram("Four Reads Together, Two Writes in Order", 316, () => {
            const u = 0.3, x0 = 100;
            let s = note(20, 26, "one after another", "r");
            for (let i = 0; i < 6; i++) s += bar(x0 + i * 300 * u, 36, 300 * u - 4, 28, i < 4 ? "b" : "a", i < 4 ? `read ${i + 1}` : `write ${i - 3}`);
            s += note(x0 + 1800 * u + 6, 54, "1,800 ms", "r");
            s += note(20, 96, "grouped", "g");
            for (let i = 0; i < 4; i++) s += bar(x0, 106 + i * 34, 300 * u - 4, 28, "b", `read ${i + 1}`);
            s += seg(x0 + 300 * u - 1, 104, x0 + 300 * u - 1, 238, "s", "4 4");
            s += bar(x0 + 300 * u + 2, 157, 300 * u - 6, 28, "a", "write 1") + bar(x0 + 600 * u, 157, 300 * u - 4, 28, "a", "write 2") + note(x0 + 900 * u + 6, 175, "900 ms", "g");
            return s + note(x0 + 300 * u + 6, 228, "wait for all reads, then write one by one", "");
        }, "Reads may run together  •  Writes: one at a time, each with an idempotency key", "p"),

        "mcp-stateless": diagram("MCP 2026-07-28 — Any Replica Can Answer Any Request", 292, () => {
            const side = (x, title, k, sub) => panel(x, 12, 336, 226, title, k) + card(x + 16, 96, 84, 40, "client", "b");
            let s = side(14, "BEFORE: SESSION", "r") + side(370, "NOW: STATELESS", "g");
            s += card2(216, 54, 116, 44, "replica A", "holds session 7", "a") + card2(216, 150, 116, 44, "replica B", "knows nothing", "s");
            s += arr(116, 108, 212, 80, "b") + arr(116, 124, 212, 166, "r", "5 4") + mid(156, 80, "request 1", "b", 9.6) + mid(146, 172, "request 2", "r", 9.6) + mid(170, 222, "request 2 fails: session unknown", "r");
            s += card2(572, 54, 116, 44, "replica A", "no memory", "g") + card2(572, 150, 116, 44, "replica B", "no memory", "g");
            s += arr(472, 108, 568, 80, "b") + arr(472, 124, 568, 166, "b") + mid(512, 80, "request 1", "b", 9.6) + mid(502, 172, "request 2", "b", 9.6);
            return s + mid(538, 222, "each request carries its version", "g");
        }, "State that must survive goes into a handle, such as cart_id, passed as an argument", "p"),

        "context-budget": diagram("A Budget for 100,000 Tokens", 236, () => {
            const X = 22, u = 6.76, parts = [[8, "p", "8k"], [6, "a", "6k"], [40, "b", "recent turns 40k"], [26, "g", "retrieved data 26k"], [20, "s", "free 20k"]];
            let x = X, s = "";
            parts.forEach(([n, k, l]) => { s += bar(x, 56, n * u - 3, 60, k, l, 11); x += n * u; });
            s += mid(X + 4 * u, 44, "system", "p") + mid(X + 11 * u + 8, 134, "summary", "a");
            s += arr(X, 158, X + 54 * u, 158, "p") + note(X, 176, "grows only at its end: read from the cache", "p") + note(X + 58 * u, 176, "new in every request: full price", "g");
            return s + note(X + 80 * u, 44, "room for the answer", "");
        }, "Compact at a fixed size (here 80k), not a little on every turn", "a"),

        "harness-loop": diagram("The Test Output Decides, Not the Model's Opinion", 268, () => {
            let s = card2(30, 40, 130, 50, "Model", "proposes an edit", "p") + arr(162, 65, 226, 65, "p") + card2(230, 40, 130, 50, "Edit file", "in a sandbox", "b") + arr(362, 65, 426, 65, "b") + card2(430, 40, 130, 50, "Run tests", "npm test", "a");
            s += arr(562, 65, 604, 65, "g") + card(608, 44, 88, 42, "exit 0", "g") + mid(652, 106, "done", "g");
            s += curve("M 495 94 C 495 176, 95 176, 95 96", "r") + mid(295, 138, "exit 1: last lines of the error", "r");
            return s + note(30, 196, "also stops at: step limit, same edit repeated, a test file was changed", "");
        }, "A fast, exact error message turns guessing into a guided search", "p"),

        "parent-child": diagram("Search Small, Read Big", 268, () => {
            let s = card2(20, 86, 150, 50, "gift card return?", "question", "a") + arr(172, 111, 226, 111, "a") + mid(199, 100, "match", "a", 9.6);
            s += box(230, 14, 220, 196, "b", 10) + mid(340, 34, "section: Returns (1,000 tokens)", "b", 9.8);
            [["30-day rule", "s"], ["Gift cards: final sale", "g"], ["Opened items", "s"], ["How to claim", "s"]].forEach(([l, k], i) => { s += card(242, 46 + i * 40, 196, 32, l, k, 11); });
            s += arr(452, 111, 516, 111, "b") + mid(484, 100, "whole", "b", 9.6) + card2(520, 76, 178, 70, "Prompt", "rule + its context", "g");
            return s + note(520, 176, "child: 200 tokens, exact", "g") + note(520, 194, "parent: enough to answer", "b");
        }, "Index the small pieces  •  Give the model the section around the best piece", "b"),

        "rag-debug": diagram("Wrong RAG Answer — One Question Splits All Bugs", 296, () => {
            let s = card(230, 14, 260, 40, "Was the answer in the chunks?", "a") + arr(300, 56, 176, 92, "r") + mid(214, 70, "no", "r") + arr(420, 56, 544, 92, "g") + mid(506, 70, "yes", "g");
            s += panel(20, 96, 320, 146, "RETRIEVAL BUG", "r") + panel(380, 96, 320, 146, "GENERATION BUG", "b");
            ["not in the index: parser, import", "in the index, not found: chunks, hybrid", "found at rank 20: add a reranker", "removed: filter, permissions"].forEach((t, i) => { s += note(36, 146 + i * 23, `${i + 1}. ${t}`, "w", "start", 10.4); });
            ["prompt allows guessing", "rule lost between other chunks", "old and new version both present", "answer cut off: finish reason"].forEach((t, i) => { s += note(396, 146 + i * 23, `${i + 1}. ${t}`, "w", "start", 10.4); });
            return s;
        }, "Read the chunks before you touch the prompt", "p"),

        "double-refund": diagram("Save Before You Act — or the Crash Pays Twice", 316, () => {
            const side = (x, title, k, rows) => panel(x, 12, 336, 248, title, k) + rows.map(([l, c], i) => card(x + 20, 52 + i * 40, 296, 32, l, c, 11)).join("");
            return side(14, "SAVED AFTER THE TOOL", "r", [["model asks: refund, id call_2", "b"], ["refund paid, key run:call_2", "a"], ["CRASH, nothing was saved", "r"], ["model asked again: id call_3", "b"], ["new key: paid a second time", "r"]]) +
                side(370, "SAVED BEFORE THE TOOL", "g", [["model asks: refund, id call_2", "b"], ["call_2 saved, then refund paid", "a"], ["CRASH", "r"], ["restart runs the saved call_2", "b"], ["same key: old receipt returned", "g"]]);
        }, "Idempotency works only if the key survives the crash", "p"),

        "memory-tiers": diagram("Four Memories, Four Lifetimes", 284, () => {
            const r = [["Working", "context window", "one request", 90, "a"], ["Episodic", "checkpoints, summary", "one task", 190, "b"], ["Semantic", "facts about the user", "all sessions", 330, "g"], ["Procedural", "prompts, skills", "until edited", 430, "p"]];
            return r.map(([n, w, l, len, k], i) => {
                const y = 18 + i * 52;
                return note(24, y + 16, n, k, "start", 12) + note(24, y + 32, w, "", "start", 9.8) + box(190, y, 500, 36, "s", 5, 1) + bar(190, y, len, 36, k, "") + note(190 + len + 10 > 600 ? 200 : 200, y + 23, l, "w", "start", 10.6);
            }).join("");
        }, "Longer life means more damage from a wrong entry: check before you save", "r"),

        "agent-topology": diagram("One Orchestrator or a Group Chat", 296, () => {
            let s = panel(14, 12, 336, 226, "HIERARCHY", "g") + panel(370, 12, 336, 226, "GROUP CHAT", "r");
            s += net({ o: [182, 84, "lead", "a"], a: [82, 164, "A", "b"], b: [182, 164, "B", "b"], c: [282, 164, "C", "b"] }, [["o", "a", "g"], ["o", "b", "g"], ["o", "c", "g"]], false, 22);
            s += net({ a: [470, 84, "A", "b"], b: [606, 84, "B", "b"], c: [470, 164, "C", "b"], d: [606, 164, "D", "b"] }, [["a", "b", "r"], ["a", "c", "r"], ["a", "d", "r"], ["b", "c", "r"], ["b", "d", "r"], ["c", "d", "r"]], false, 22);
            return s + mid(182, 218, "3 connections, one finisher", "g") + mid(538, 218, "6 connections, nobody in charge", "r");
        }, "With n agents: n − 1 connections against n × (n − 1) ÷ 2", "p"),

        "eval-sample-size": diagram("A Score of 90% — How Sure Can You Be?", 268, () => {
            const X = 130, W = 540, at = (p) => X + (p - 65) / 35 * W, rows = [["20 cases", 70, 97, "r"], ["50 cases", 79, 96, "a"], ["100 cases", 83, 94, "a"], ["500 cases", 87, 92, "g"]];
            let s = "";
            [70, 90, 100].forEach((p) => { s += seg(at(p), 30, at(p), 206, p === 90 ? "b" : "s", "3 5", 1) + mid(at(p), 22, `${p}%`, p === 90 ? "b" : ""); });
            rows.forEach(([l, a, b, k], i) => { const y = 40 + i * 42; s += note(24, y + 17, l, "w", "start", 11) + bar(at(a), y, at(b) - at(a), 26, k, "") + note(at(a) - 8, y + 17, `${a}% to ${b}%`, k, "end"); });
            return s;
        }, "Below 100 cases, 88% and 92% are the same result  •  Bars: 95% interval", "p"),

        "agent-trace": diagram("One Agent Run as a Trace — 9.4 Seconds", 276, () => {
            const X = 150, u = 56, rows = [["agent run", 0, 9.4, "p", "9.4 s"], ["  model call 1", 0, 2.2, "b", "2.2 s"], ["  search tool", 2.2, 0.4, "a", ""], ["  model call 2", 2.6, 3.8, "b", "3.8 s"], ["  order tool", 6.4, 1.0, "a", "1.0"], ["  model call 3", 7.4, 2.0, "b", "2.0 s"]];
            return rows.map(([l, t, d, k, n], i) => { const y = 14 + i * 34; return note(20, y + 17, l.trim(), i ? "" : "w") + bar(X + t * u, y, d * u, 26, k, n); }).join("") + note(X + 2.2 * u + 30, 14 + 2 * 34 + 17, "0.4 s", "a");
        }, "3 model calls = 8.0 s  •  2 tools = 1.4 s  →  optimise model call 2 first", "b"),

        "cache-breakeven": diagram("Ten Requests, One Shared Prefix of 10,000 Tokens", 252, () => {
            const X = 130, u = 0.0052;
            let s = note(20, 58, "no cache", "w") + note(20, 134, "with cache", "w");
            for (let i = 0; i < 10; i++) s += bar(X + i * 10000 * u, 40, 10000 * u - 3, 30, "r", "10k");
            s += note(X, 90, "paid like 100,000 tokens", "r");
            s += bar(X, 116, 12500 * u - 3, 30, "a", "12.5k");
            for (let i = 0; i < 9; i++) s += bar(X + 12500 * u + i * 1000 * u * 2.4, 116, 1000 * u * 2.4 - 3, 30, "g", "");
            s += note(X + 12500 * u + 9 * 12.5 + 10, 135, "1 write at 1.25x + 9 reads at 0.1x", "g");
            return s + note(X, 166, "paid like 21,500 tokens", "g") + note(X, 188, "(reads are drawn wider than they are, 1,000 tokens each)", "");
        }, "Pays off from the 2nd request: 1.25 + 0.1 = 1.35 instead of 2.0", "g"),

        "lethal-trifecta": diagram("Three Abilities That Must Not Meet in One Agent", 292, () => {
            let s = card2(24, 30, 190, 52, "Private data", "mail, files, customers", "b") + card2(24, 102, 190, 52, "Untrusted content", "web page, incoming mail", "a") + card2(24, 174, 190, 52, "A way out", "email, URL, comment", "p");
            s += arr(216, 56, 310, 116, "s") + arr(216, 128, 310, 128, "s") + arr(216, 200, 310, 140, "s") + card2(314, 102, 150, 52, "One agent", "has all three", "r") + arr(466, 128, 526, 128, "r") + card2(530, 102, 166, 52, "Data leak", "one hidden sentence", "r");
            return s + note(300, 200, "Remove any ONE of the three", "g", "start", 11.4) + note(300, 220, "and the attack has no path.", "g", "start", 11.4);
        }, "A prompt cannot fix this combination; a missing tool can", "g"),

        "rollout-stages": diagram("Four Stages, a Gate Before Each", 272, () => {
            const o = [["Offline evals", "users see 0%", "b"], ["Shadow", "users see 0%", "p"], ["Canary", "users see 5%", "a"], ["Everyone", "100%", "g"]], g = ["pass rate", "cost, latency", "refusals, votes"];
            let s = "";
            o.forEach(([a, b, k], i) => { const x = 20 + i * 180; s += card2(x, 52, 124, 54, a, b, k); if (i < 3) s += arr(x + 126, 79, x + 176, 79, "s") + mid(x + 152, 40, g[i], "", 9.6); });
            s += card2(334, 154, 216, 48, "Old version", "still running, ready", "s") + arr(442, 108, 442, 150, "r", "5 4") + arr(622, 108, 556, 168, "r", "5 4");
            return s + note(318, 182, "one switch back", "r", "end");
        }, "Shadow: the new version answers real requests, but nobody sees the answers", "p"),

        "voice-latency": diagram("One Voice Turn — 750 ms Until the User Hears Something", 226, () => {
            const X = 22, u = 0.8, p = [[100, "a", "end of", "speech"], [100, "b", "speech", "to text"], [300, "p", "first LLM token", ""], [150, "g", "text to", "speech"], [100, "s", "net-", "work"]];
            let x = X, s = "";
            p.forEach(([ms, k, a, b]) => { const w = ms * u; s += box(x, 48, w - 3, 58, k, 4, 1.4) + txt(x + w / 2 - 1, b ? 72 : 81, a, C.text, 10.4) + (b ? txt(x + w / 2 - 1, 88, b, C.text, 10.4) : "") + mid(x + w / 2, 38, `${ms} ms`, k); x += w; });
            s += seg(X + 800 * u, 28, X + 800 * u, 132, "r", "4 4") + mid(X + 800 * u, 148, "800 ms limit", "r");
            return s + note(X, 134, "all stages stream: speech starts with the first sentence", "g");
        }, "The first LLM token is the largest part: small model, short prompt, warm cache", "p"),
    };

    /* Node: export for check-diagrams.js. Browser: fill the placeholders. */
    if (typeof document === "undefined") {
        module.exports = DIAGRAMS;
        return;
    }
    document.querySelectorAll(".cs-diagram[data-cs-diagram]").forEach((el) => {
        const spec = DIAGRAMS[el.dataset.csDiagram];
        if (!spec) return console.error(`Unknown diagram: ${el.dataset.csDiagram}`);
        el.innerHTML = `<div class="cs-diagram-title">${esc(spec.title)}</div><div class="cs-diagram-stage">${spec.render()}</div>`;
    });
})();
