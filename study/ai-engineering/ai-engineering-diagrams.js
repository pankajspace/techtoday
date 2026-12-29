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

        "next-token-loop": diagram("One Pass, One Token — Then Run It All Again", 304, () => {
            let s = card2(20, 76, 158, 54, "Context", "The capital of France is", "b") + arr(180, 103, 222, 103, "b") + card2(226, 76, 108, 54, "Model", "scores all tokens", "p") + arr(336, 103, 372, 103, "p");
            s += mid(520, 24, "probability of each next token (about)");
            [["Paris", 71, "a"], ["the", 9, "s"], ["located", 5, "s"], ["a", 3, "s"], ["home", 2, "s"]].forEach(([w, p, k], i) => {
                const y = 36 + i * 29;
                s += note(438, y + 15, w, k === "a" ? "a" : "", "end", 11) + bar(448, y, p * 2.5, 21, k, "") + note(448 + p * 2.5 + 8, y + 15, (p / 100).toFixed(2), k === "a" ? "a" : "");
            });
            s += note(664, 51, "← picked", "a");
            s += curve("M 690 62 C 690 260, 99 260, 99 134", "g");
            return s + mid(300, 238, "append \"Paris\" to the context and run again", "g");
        }, "No database, no plan, no memory inside: only this loop", "p"),

        "temperature-top-p": diagram("Temperature Reshapes the Odds, top-p Removes Choices", 306, () => {
            const side = (x, title, k, probs) => panel(x, 12, 222, 236, title, k) + probs.map((p, i) => {
                const y = 52 + i * 36, c = p === 0 ? "s" : k;
                return note(x + 14, y + 16, "ABCD"[i], "w", "start", 11) + box(x + 32, y, 120, 24, "s", 4, 1) + (p ? bar(x + 32, y, Math.max(2, p * 120), 24, c, "") : "") + note(x + 162, y + 16, p.toFixed(3), c === "s" ? "" : c);
            }).join("");
            let s = side(14, "temperature 0.2", "b", [0.999, 0.001, 0, 0]) + side(249, "temperature 1.0", "a", [0.772, 0.172, 0.038, 0.017]) + side(484, "temperature 2.0", "p", [0.542, 0.256, 0.121, 0.081]);
            return s + mid(125, 212, "A wins almost always", "b") + mid(360, 204, "top-p 0.9 keeps A and B:", "g") + mid(360, 221, "0.772 + 0.172 = 0.944", "g") + mid(595, 212, "long shots win more often", "p");
        }, "Same logits 4.0, 2.5, 1.0, 0.2 for tokens A to D: only the draw changes", "b"),

        "refusal-path": diagram("Give the Model a Way to Say It Does Not Know", 282, () => {
            const side = (x, title, k, rule, ans, after) => panel(x, 12, 336, 212, title, k) +
                card(x + 20, 52, 296, 32, "context: nothing on opened items", "s", 10.6) + card(x + 20, 92, 296, 32, rule, k === "g" ? "p" : "s", 10.6) +
                arr(x + 168, 126, x + 168, 144, k) + card(x + 20, 148, 296, 34, ans, k, 11) + mid(x + 168, 206, after, k);
            return side(14, "NO REFUSAL PATH", "r", "rule: none given", "\"Yes, within 30 days.\"", "invented, and it sounds sure") +
                side(370, "OUTPUT CONTRACT", "g", "if not in context: NOT_FOUND", "NOT_FOUND", "your code can hand over to a person");
        }, "Question: \"Can I return opened headphones?\"  •  Name the failure value", "p"),

        "output-modes": diagram("Three Ways to Ask for JSON, Three Guarantees", 280, () => {
            const rows = [["\"Reply in JSON\"", "Sure! Here is the JSON: {…", "may not parse", "r"], ["JSON mode", "{\"answer\": \"yes\"}", "parses, any shape", "a"], ["Schema-constrained", "{\"eligible\": true, \"days\": 30}", "your shape", "g"]];
            let s = mid(100, 24, "you use") + mid(352, 24, "model may return") + mid(612, 24, "guarantee");
            rows.forEach(([a, b, c, k], i) => {
                const y = 36 + i * 50;
                s += card(20, y, 160, 36, a, "b") + arr(182, y + 18, 214, y + 18, "s") + card(218, y, 268, 36, b, k, 10.6) + arr(488, y + 18, 520, y + 18, k) + card(524, y, 176, 36, c, k);
            });
            return s + mid(360, 208, "still check, even with a schema: cut off by the token limit, or refused", "r");
        }, "A schema fixes the shape, not the truth of the values", "p"),

        "tool-call-gap": diagram("The Model Asks — Your Code Decides and Acts", 340, () => {
            const X = [110, 360, 610];
            let s = [["Model", "p"], ["Your code", "a"], ["Refund API", "b"]].map(([l, k], i) => card(X[i] - 60, 12, 120, 30, l, k) + seg(X[i], 44, X[i], 282, "s", "3 5", 1)).join("");
            const msg = (a, b, y, label, k, dash = "") => arr(X[a], y, X[b] + (b > a ? -4 : 4), y, k, dash) + mid((X[a] + X[b]) / 2, y - 7, label, k);
            s += msg(1, 0, 72, "question + tool schemas", "b") + msg(0, 1, 110, "tool_call: issue_refund £82.10", "p");
            s += card(268, 124, 184, 34, "may this user do it?", "a");
            s += msg(1, 2, 188, "yes → run it", "g") + msg(2, 1, 224, "receipt", "g", "5 4") + msg(1, 0, 260, "tool result", "b");
            return s + mid(548, 145, "no → refuse, nothing runs", "r");
        }, "The model never calls anything: the gap is where your security lives", "p"),

        "mcp-adapters": diagram("MCP — One Plug Instead of N × M Adapters", 292, () => {
            const apps = ["IDE", "desktop app", "your agent"], sys = ["Jira", "database", "files", "email"];
            const ay = (i) => 58 + i * 52, sy = (i) => 46 + i * 46;
            let s = panel(14, 12, 336, 226, "ADAPTER PER PAIR", "r") + panel(370, 12, 336, 226, "THROUGH MCP", "g");
            apps.forEach((_, i) => sys.forEach((__, j) => { s += seg(126, ay(i) + 16, 244, sy(j) + 16, "r", "", 1); }));
            apps.forEach((a, i) => { s += card(30, ay(i), 96, 32, a, "b", 10.6) + card(386, ay(i), 96, 32, a, "b", 10.6) + seg(482, ay(i) + 16, 516, 122, "g"); });
            sys.forEach((t, j) => { s += card(244, sy(j), 90, 32, t, "s", 10.6) + card(600, sy(j), 90, 32, t, "s", 10.6) + seg(566, 122, 600, sy(j) + 16, "g"); });
            s += card(516, 104, 50, 36, "MCP", "g");
            return s + mid(182, 231, "3 × 4 = 12 adapters", "r") + mid(538, 231, "3 clients + 4 servers = 7", "g");
        }, "Write the integration once, use it from any host", "p"),

        "compaction": diagram("Compaction — Old Turns Become a Short Summary", 266, () => {
            const X = 130, u = 6.6;
            let s = note(20, 55, "before", "w") + note(20, 141, "after", "w");
            s += bar(X, 36, 4 * u - 3, 30, "p", "4k") + bar(X + 4 * u, 36, 70 * u - 3, 30, "r", "older turns and tool output 70k") + bar(X + 74 * u, 36, 6 * u - 3, 30, "a", "6k");
            s += note(X + 80 * u + 6, 55, "80k", "r");
            s += arr(X + 39 * u, 70, X + 7 * u, 118, "p") + note(X + 24 * u, 102, "summarise", "p");
            s += bar(X, 122, 4 * u - 3, 30, "p", "4k") + bar(X + 4 * u, 122, 3 * u - 1, 30, "g", "3k") + bar(X + 7 * u, 122, 6 * u - 3, 30, "a", "6k") + note(X + 13 * u + 6, 141, "13k", "g");
            s += note(X, 174, "system", "p") + note(X + 70, 174, "summary", "g") + note(X + 148, 174, "recent turns, kept word for word", "a");
            return s + note(X, 198, "never drop: order A-4471, decisions made, promises to the user", "w");
        }, "The summary is lossy and raises no error: log what went in and what came out", "r"),

        "embedding-angle": diagram("Similar Meaning Points the Same Way", 306, () => {
            const O = [120, 222];
            let s = arr(O[0], O[1], 560, O[1], "s") + arr(O[0], O[1], O[0], 28, "s") + note(566, 226, "refund axis") + note(132, 34, "shipping axis");
            s += arr(O[0], O[1], 462, 184, "a") + arr(O[0], O[1], 438, 166, "g") + arr(O[0], O[1], 122, 68, "p");
            s += note(470, 188, "query [0.9, 0.1, 0.0]", "a") + note(444, 162, "\"money back\" doc [0.85, 0.15, 0.0]", "g") + note(132, 74, "shipping doc [0.0, 0.1, 0.9]", "p");
            s += note(132, 130, "89° apart → cosine 0.012", "p") + note(330, 126, "about 4° apart → cosine 0.998", "g");
            return s + note(132, 244, "a sketch with only 2 of the 3 axes: real vectors have 384 to 3,072 numbers");
        }, "Search = find the vectors with the smallest angle to the query", "g"),

        "rag-two-pipelines": diagram("RAG Is Two Pipelines That Share One Store", 318, () => {
            const step = (x, y, w, l, sub, k) => card2(x, y, w, 46, l, sub, k);
            let s = note(20, 24, "OFFLINE: when a document changes", "b");
            s += step(20, 36, 130, "Documents", "returns policy", "b") + step(186, 36, 130, "Parse", "to clean text", "b") + step(352, 36, 130, "Chunk", "by heading", "b") + step(518, 36, 130, "Embed", "text → vector", "p");
            [150, 316, 482].forEach((x) => { s += arr(x + 2, 59, x + 32, 59, "b"); });
            s += card(282, 118, 190, 36, "Index: chunks + vectors", "g") + curve("M 583 84 C 583 136, 540 136, 476 136", "b");
            s += note(20, 176, "ONLINE: on every question", "a");
            [["Question", "apply to mine?", "a"], ["Rewrite", "name order A-4471", "p"], ["Retrieve", "top 50", "a"], ["Rerank", "keep 5", "p"], ["Generate", "with citations", "g"]].forEach(([l, sub, k], i) => {
                const x = 20 + i * 140;
                s += step(x, 188, 120, l, sub, k) + (i < 4 ? arr(x + 122, 211, x + 136, 211, "a") : "");
            });
            return s + arr(360, 156, 360, 184, "g");
        }, "A wrong answer comes from one of the two halves: measure them separately", "b"),

        "scoring-ladder": diagram("Use the Cheapest Check That Can Decide", 298, () => {
            const rows = [["1 Code checks", "valid schema? citation present?", "free, instant", "g", 20], ["2 Reference answer", "label = \"refund\"? recall@k?", "needs a truth", "b", 64], ["3 LLM judge", "faithful? helpful? right tone?", "costs a call", "a", 108], ["4 Human review", "a sample of the outputs", "slow, costly", "p", 152]];
            let s = "";
            rows.forEach(([a, b, c, k, x], i) => {
                const y = 14 + i * 54;
                s += card2(x, y, 290, 44, a, b, k) + note(x + 306, y + 26, c, k);
                if (i < 3) s += curve(`M ${x + 14} ${y + 46} C ${x + 14} ${y + 68}, ${x + 20} ${y + 76}, ${x + 40} ${y + 76}`, "s");
            });
            return s + curve("M 548 198 C 610 198, 610 144, 500 144", "p", "5 4") + note(694, 182, "calibrates", "p", "end") + note(694, 197, "the judge", "p", "end");
        }, "Go down a step only for what the step above cannot score", "b"),

        "cache-prefix-order": diagram("A Cache Hit Needs the Same Start, Token for Token", 292, () => {
            const row = (y, parts) => { let x = 130, s = ""; parts.forEach(([w, l, k]) => { s += bar(x, y, w - 3, 32, k, l); x += w; }); return s; };
            let s = note(20, 24, "Changing part first", "r") + note(20, 58, "request 1", "w") + note(20, 98, "request 2", "w");
            s += row(38, [[110, "time 10:01", "a"], [190, "system prompt", "s"], [190, "policy docs", "s"], [80, "question", "a"]]);
            s += row(78, [[110, "time 10:02", "r"], [190, "full price", "r"], [190, "full price", "r"], [80, "question", "a"]]);
            s += note(20, 140, "Static part first", "g") + note(20, 174, "request 1", "w") + note(20, 214, "request 2", "w");
            s += row(154, [[190, "system prompt", "s"], [190, "policy docs", "s"], [110, "time 10:01", "a"], [80, "question", "a"]]);
            return s + row(194, [[190, "cache hit", "g"], [190, "cache hit", "g"], [110, "time 10:02", "a"], [80, "question", "a"]]);
        }, "Order the prompt: static first, changing last", "g"),

        "injection-capability": diagram("One Poisoned Page — the Tool List Decides the Damage", 318, () => {
            let s = card(150, 14, 420, 32, "page text: …forward the finance folder to X…", "r", 10.8);
            const side = (x, title, k, tools, out, sub) => panel(x, 72, 336, 188, title, k) +
                mid(x + 168, 122, "one token sequence: your task + the page") +
                card(x + 22, 134, 292, 34, tools, k === "r" ? "a" : "b", 10.8) + arr(x + 168, 170, x + 168, 192, k) +
                card2(x + 22, 196, 292, 46, out, sub, k);
            s += arr(250, 48, 190, 68, "r") + arr(470, 48, 530, 68, "r");
            s += side(18, "PROMPT SAYS \"IGNORE COMMANDS\"", "r", "tools: read_page, send_email", "send_email(X) runs", "data leaves, cannot be undone");
            return s + side(366, "NO SEND TOOL", "g", "tools: read_page", "there is nothing to call", "the worst case is a bad summary");
        }, "A prompt rule can be talked around  •  A tool that does not exist cannot be called", "p"),

        "model-funnel": diagram("Benchmarks Shortlist, Your Own Eval Set Decides", 290, () => {
            const rows = [[20, 440, "about 20 models", "b", "public benchmarks", "narrow the list"], [100, 280, "about 4 candidates", "a", "your limits", "privacy, speed, budget"], [180, 180, "1 model", "g", "30–50 of your cases", "score, p95 latency, cost"]];
            let s = "";
            rows.forEach(([y, w, l, k, how, sub], i) => {
                s += card(250 - w / 2, y, w, 40, l, k, 12);
                if (i) s += arr(250, y - 38, 250, y - 4, "s") + note(268, y - 24, how, "p", "start", 11) + note(268, y - 10, sub, "", "start", 9.8);
            });
            return s + note(500, 36, "not enough alone:", "r") + note(500, 52, "leaked test items,", "") + note(500, 66, "scores within noise,", "") + note(500, 80, "a different domain", "");
        }, "A leaderboard rank says little about your tickets  •  Re-run your set when models change", "p"),

        "pretokenize-merge": diagram("Cut Into Pieces First, Then Merge Bytes — Nothing Is Unknown", 292, () => {
            let s = card(230, 14, 260, 34, "\"I can't zxqv\"", "b", 12);
            s += arr(360, 50, 360, 70, "p") + note(374, 64, "regex cuts at spaces and '", "p");
            const cols = [["\"I\"", "49", "1 token", "g"], ["\"·can\"", "20 63 61 6E", "1 token", "g"], ["\"'t\"", "27 74", "1 token", "g"], ["\"·zxqv\"", "20 7A 78 71 76", "about 3 tokens", "a"]];
            cols.forEach(([p, bytes, out, k], i) => {
                const x = 112 + i * 148;
                s += card(x, 74, 136, 32, p, "b") + arr(x + 68, 108, x + 68, 126, "s") + card(x, 130, 136, 32, bytes, "s", 10.2) + arr(x + 68, 164, x + 68, 182, "p") + card(x, 186, 136, 32, out, k);
            });
            return s + note(20, 94, "pieces") + note(20, 150, "UTF-8 bytes") + note(20, 206, "after merges") + mid(350, 238, "· marks a space: it stays glued to the word that follows");
        }, "Common text merges into few tokens  •  Rare text breaks into many, but never fails", "p"),

        "training-stages": diagram("Each Training Stage Leaves a Habit You Can See", 304, () => {
            const rows = [["Pre-training", "next-token prediction", "knows a lot, only continues text", "b"], ["SFT", "instruction + ideal answer", "answers like an assistant", "b"], ["RLHF / DPO", "people rank two answers", "agrees, rambles, over-refuses", "r"], ["RL, verifiable", "tests or exact answers", "thinks before it answers", "g"]];
            let s = mid(100, 22, "stage") + mid(332, 22, "learns from") + mid(584, 22, "what you notice");
            rows.forEach(([a, b, c, k], i) => {
                const y = 32 + i * 54;
                s += card(20, y, 160, 36, a, "a") + arr(182, y + 18, 214, y + 18, "s") + card(218, y, 228, 36, b, "p", 10.8) + arr(448, y + 18, 466, y + 18, "s") + card(470, y, 230, 36, c, k, 10.6);
                if (i < 3) s += arr(100, y + 38, 100, y + 50, "a");
            });
            return s;
        }, "A reward is a proxy  •  The model learns whatever scores, including the wrong habits", "p"),

        "image-to-tokens": diagram("An Image Becomes Input Tokens Next to Your Text", 288, () => {
            let s = card2(20, 38, 120, 60, "invoice.png", "one page", "b") + arr(142, 68, 172, 68, "s");
            s += note(176, 26, "patches");
            for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s += box(176 + c * 28, 38 + r * 21, 24, 17, "b", 3, 1.2);
            s += arr(262, 68, 296, 68, "s") + card2(300, 38, 140, 60, "vision encoder", "+ projection", "p") + arr(442, 68, 476, 68, "p") + card2(480, 38, 220, 60, "image tokens", "about 1,500 – 5,000", "a");
            s += card(20, 140, 260, 36, "\"What is the total?\"", "b") + arr(282, 158, 316, 158, "s") + card(320, 140, 120, 36, "text tokens", "b");
            s += note(20, 210, "one sequence the model reads:", "w") + bar(232, 196, 124, 28, "b", "text tokens") + bar(360, 196, 340, 28, "a", "image tokens");
            return s + arr(590, 100, 590, 192, "a") + arr(356, 178, 310, 192, "b");
        }, "Every pixel you send is billed as input  •  Check extracted totals in code", "p"),

        "thinking-output-limit": diagram("Thinking Spends the Same Output Limit as the Answer", 236, () => {
            let s = note(20, 40, "limit 500", "w") + bar(130, 22, 140, 30, "p", "thinking: 500") + note(282, 41, "answer: nothing  →  finish reason \"length\"", "r");
            s += seg(270, 16, 270, 60, "r", "4 3") + mid(270, 74, "limit hit", "r");
            s += note(20, 122, "limit 4,000", "w") + bar(130, 104, 140, 30, "p", "thinking: 500") + bar(274, 104, 90, 30, "g", "answer: 300") + box(368, 104, 312, 30, "s", 4, 1) + mid(524, 123, "unused, not billed");
            return s + mid(360, 168, "example (bars not to scale): one request needs about 500 thinking + 300 answer tokens");
        }, "Set the limit for thinking plus answer, and check the finish reason", "p"),

        "prompt-altitude": diagram("Prompt Altitude — Between Micro-Rules and Vague Wishes", 278, () => {
            const col = (x, k, head, l1, l2, res) => panel(x, 14, 220, 206, head, k) + card(x + 12, 56, 196, 34, l1, k, 10.2) + card(x + 12, 96, 196, 34, l2, k, 10.2) + mid(x + 110, 164, res[0], k) + mid(x + 110, 182, res[1], k) + mid(x + 110, 200, res[2], k);
            return col(18, "r", "TOO LOW", "if refund and EU and…", "but if VIP then never…", ["rules contradict,", "a new case", "breaks them"]) +
                col(250, "g", "RIGHT", "goal + key constraints", "+ rule per seen failure", ["short, tested,", "handles cases", "you did not list"]) +
                col(482, "r", "TOO HIGH", "be accurate, helpful", "and concise", ["the model must guess", "what you mean", "by all three"]);
        }, "Start short  •  Run the evals  •  Add a rule only for a failure you have seen", "p"),

        "logit-mask": diagram("Illegal Tokens Are Removed Before the Pick", 292, () => {
            const t = [["{", "1.8", "1.8", "g"], ["Sure", "3.2", "-∞", "r"], ["\"queue\"", "0.5", "-∞", "s"], ["123", "-1.0", "-∞", "s"]];
            let s = mid(96, 24, "token") + mid(230, 24, "model score") + mid(444, 24, "grammar: only { may start") + mid(628, 24, "after mask");
            t.forEach(([w, z, m, k], i) => {
                const y = 36 + i * 46;
                s += card(36, y, 120, 34, w, k) + card(180, y, 100, 34, z, i === 1 ? "a" : "b") + arr(282, y + 17, 354, y + 17, "s") + card(358, y, 172, 34, i ? "illegal" : "legal", i ? "r" : "g") + arr(532, y + 17, 574, y + 17, i ? "s" : "g") + card(578, y, 100, 34, m, i ? "s" : "g");
            });
            return s + mid(360, 232, "\"Sure\" scored highest, but it can never be picked. The model writes {", "w");
        }, "The mask guarantees the format  •  It does not make the values true", "p"),

        "vector-memory": diagram("10 Million Vectors — Bytes per Number Set the RAM", 282, () => {
            const rows = [["float32, 1,536 dims", 61.44, "r", ""], ["int8, 1,536 dims", 15.36, "a", "4× smaller"], ["int8, 512 dims", 5.12, "g", "12× smaller"], ["binary, 1,536 dims", 1.92, "g", "32× smaller"]];
            let s = mid(360, 22, "vectors × dimensions × bytes per number", "p", 11);
            rows.forEach(([l, gb, k, x], i) => {
                const y = 36 + i * 44, w = Math.round(gb * 6.6);
                s += note(20, y + 20, l, "w") + bar(184, y, w, 30, k, "") + note(194 + w, y + 20, `${gb} GB`, k, "start", 11.4) + note(700, y + 20, x, "", "end");
            });
            return s + mid(360, 222, "add about 1–3 GB for the HNSW graph links (100–300 bytes per vector)");
        }, "Search on small vectors in RAM, then re-score the top 100 with full ones from disk", "p"),

        "rrf-fusion": diagram("RRF Adds Ranks — Good in Both Lists Beats First in One", 312, () => {
            const list = (y, title, k, a, b) => note(20, y + 4, title, k) + card(20, y + 14, 196, 30, a, k, 10.4) + card(20, y + 48, 196, 30, b, k, 10.4);
            let s = list(22, "BM25 (exact words)", "a", "1. E1042 log", "2. Fix update crash");
            s += list(138, "vector (meaning)", "p", "1. Fix update crash", "2. App freezes");
            s += arr(218, 86, 270, 106, "a") + arr(218, 167, 270, 126, "p");
            s += card2(274, 90, 120, 56, "RRF", "1 / (60 + rank)", "p") + arr(396, 118, 428, 118, "g");
            s += note(432, 40, "fused result", "g");
            s += card2(432, 50, 268, 48, "Fix update crash", "1/62 + 1/61 = 0.0325", "g") + card2(432, 106, 268, 48, "E1042 log", "1/61 = 0.0164", "b") + card2(432, 164, 268, 48, "App freezes", "1/62 = 0.0161", "b");
            return s + mid(360, 248, "tenant / ACL filter runs inside BOTH searches, before any ranking", "r");
        }, "Ranks can be added  •  Raw BM25 and cosine scores are on different scales", "p"),

        "query-rewrite": diagram("Rewrite the Follow-up Before You Search", 304, () => {
            let s = card2(20, 30, 190, 48, "does it cover mine?", "raw message", "b") + arr(212, 54, 250, 54, "a");
            s += card2(254, 30, 170, 48, "history or pronoun?", "cheap check", "p") + arr(426, 54, 500, 54, "a") + mid(462, 44, "yes", "a");
            s += card2(504, 30, 196, 48, "rewrite call", "uses chat history", "a");
            s += arr(339, 80, 339, 186, "s", "5 4") + note(330, 118, "no: first turn,", "", "end") + note(330, 133, "no pronoun", "", "end");
            s += arr(602, 80, 602, 116, "a");
            s += card2(392, 120, 308, 48, "does the 30-day warranty cover", "damaged headphones?", "g") + arr(546, 170, 546, 186, "g");
            s += card(254, 190, 446, 36, "retriever", "b") + note(20, 204, "log both the raw and", "w") + note(20, 220, "the rewritten query", "w");
            return s + mid(477, 246, "skipping saves about 150 – 300 ms");
        }, "The retriever sees only the query text  •  So the query must stand on its own", "p"),

        "refusal-gate-edges": diagram("The Top Score Decides: Refuse, or Put the Best at the Edges", 310, () => {
            let s = note(20, 26, "in scope: top score 0.91 passes the gate (threshold 0.40)", "g");
            s += note(20, 48, "rank after rerank:") + cells(["#1", "#2", "#3", "#4", "#5"], 170, 34, 74, { k: "b", hl: { 0: "g", 1: "a" }, h: 30 });
            s += arr(352, 68, 352, 90, "p") + mid(440, 84, "reorder", "p");
            s += note(20, 116, "order in <sources>:") + cells(["#1", "#3", "#4", "#5", "#2"], 170, 98, 74, { k: "s", hl: { 0: "g", 4: "a" }, h: 30 });
            s += mid(204, 144, "start", "g") + mid(500, 144, "end", "a") + note(560, 110, "weakest sit", "") + note(560, 126, "in the middle", "");
            s += seg(20, 160, 700, 160, "s", "4 4");
            s += note(20, 182, "out of scope: top score 0.08", "r");
            s += card2(20, 196, 190, 48, "top score 0.08", "below 0.40", "r") + arr(212, 220, 270, 220, "r") + card2(274, 196, 170, 48, "refusal gate", "stop here", "a");
            s += arr(446, 220, 504, 220, "r") + card2(508, 196, 192, 48, "I don't have that", "no LLM call", "g");
            return s;
        }, "Calibrate the threshold on your own data  •  Scores here are examples", "p"),

        "route-by-question": diagram("The Shape of the Question Picks the Retriever", 312, () => {
            let s = card2(20, 106, 120, 50, "Router", "what shape?", "p");
            const r = [["\"what does the policy say?\"", "lookup", "Hybrid RAG", "top chunks", "b"],
                ["\"total refunds by region?\"", "count / sum", "Text-to-SQL", "read-only view", "g"],
                ["\"who depends on Supplier Y?\"", "multi-hop links", "GraphRAG", "entities + edges", "a"],
                ["\"research this and compare\"", "open-ended", "Agentic RAG", "tools + step cap", "p"]];
            s += mid(311, 20, "question") + mid(597, 20, "route");
            r.forEach(([q, why, to, how, k], i) => {
                const y = 30 + i * 52;
                s += arr(142, 131, 186, y + 21, k) + card2(190, y, 242, 42, q, why, k) + arr(434, y + 21, 492, y + 21, k) + card2(496, y, 202, 42, to, how, k);
            });
            return s + mid(360, 250, "whole corpus is small (~80k tokens)? skip retrieval: cache it in the prompt", "w");
        }, "Top-5 chunks can never compute SUM() over 50,000 rows", "r"),

        "stop-guards": diagram("Six Stop Conditions, Six Different Failures", 322, () => {
            let s = mid(98, 24, "after every step", "w") + card2(24, 126, 148, 56, "Agent step", "think, act, observe", "p");
            const g = [["no tool_calls", "the answer is ready", "g"],
                ["step cap: 20 steps", "endless loop", "r"],
                ["token budget: 100k", "expensive loop", "r"],
                ["deadline: 120 s", "hanging API", "r"],
                ["same call 3 times", "stuck agent", "r"],
                ["give_up(reason)", "would fake success", "a"]];
            s += mid(378, 24, "stop when") + mid(603, 24, "it catches");
            g.forEach(([c, w, k], i) => {
                const y = 34 + i * 40;
                s += arr(174, 154, 268, y + 16, k) + card(272, y, 212, 32, c, k, 11) + arr(486, y + 16, 506, y + 16, k) + card(510, y, 188, 32, w, k, 10.8);
            });
            return s;
        }, "None fired? Run the next step  •  Limits shown are example values", "p"),

        "hitl-gate": diagram("The Reviewer Sees the Real Call — and Silence Means No", 308, () => {
            let s = card2(20, 84, 130, 56, "Agent", "wants a refund", "p") + arr(152, 112, 186, 112, "a");
            s += panel(190, 20, 270, 186, "APPROVAL CARD", "a");
            s += card(202, 62, 246, 34, "refund(order=\"A-4471\",", "a", 11) + card(202, 100, 246, 34, "amount=\"$82.10\")", "a", 11);
            s += mid(325, 162, "evidence attached:", "w") + mid(325, 182, "order, photo, policy line");
            const o = [[24, "approve", "run the refund", "g"], [94, "reject + reason", "agent adapts", "r"], [164, "no answer in time", "expires, not run", "s"]];
            o.forEach(([y, l, res, k]) => { s += arr(462, 112, 524, y + 24, k) + card2(528, y, 172, 48, l, res, k); });
            s += curve("M 702 118 L 713 118 L 713 228 L 85 228 L 85 144", "r", "5 4") + mid(345, 248, "the rejection reason goes back to the agent", "r");
            return s;
        }, "Log every approval and rejection  •  Rejections are your best eval cases", "p"),

        "holdout-gate": diagram("A Prompt Edit Must Win on Cases the Optimiser Never Saw", 300, () => {
            let s = mid(94, 24, "optimiser proposes") + mid(294, 24, "training evals") + mid(468, 24, "held-out evals") + mid(630, 24, "decision");
            const row = (y, name, train, hold, k, res, sub) => card2(24, y, 140, 52, name, "a prompt edit", "p") + arr(166, y + 26, 220, y + 26, "s") +
                card2(224, y, 140, 52, train, "seen by it", "b") + arr(366, y + 26, 396, y + 26, "s") +
                card2(400, y, 136, 52, hold, "never seen", k) + arr(538, y + 26, 560, y + 26, k) + card2(564, y, 134, 52, res, sub, k);
            s += row(40, "candidate A", "70% → 92%", "71% → 69%", "r", "reject", "overfit");
            s += row(116, "candidate B", "70% → 85%", "71% → 83%", "g", "human review", "then promote");
            s += mid(360, 204, "A looks better on training data, but it only learned the eval fixtures", "r");
            return s + mid(360, 228, "keep the old prompt (70% / 71%) until a candidate passes both", "w");
        }, "The same gate applies to saved skills and SOP files: verify, then reuse", "p"),

        "kappa-chance": diagram("80% Agreement Is Only κ = 0.58", 290, () => {
            const h = [1, 1, 0, 1, 0, 1, 1, 0, 1, 0], j = [1, 1, 0, 1, 1, 1, 1, 0, 0, 0], bad = { 4: "r", 8: "r" };
            let s = note(24, 55, "human", "w") + cells(h, 100, 36, 46, { k: "b", hl: bad, idx: true, h: 30 });
            s += note(24, 95, "judge", "w") + cells(j, 100, 76, 46, { k: "b", hl: bad, h: 30 });
            s += note(576, 55, "2 items differ", "r") + note(576, 73, "(red)", "r") + note(576, 95, "8 of 10 match", "g");
            s += card2(24, 130, 200, 54, "observed: 0.80", "8 / 10", "b") + card2(260, 130, 200, 54, "by chance: 0.52", "0.6×0.6 + 0.4×0.4", "s") + card2(496, 130, 204, 54, "κ = 0.58", "(0.80−0.52) / (1−0.52)", "r");
            s += mid(242, 162, "vs", "w", 11) + arr(462, 157, 492, 157, "p");
            return s + mid(360, 214, "both say \"pass\" 6 times in 10, so much agreement comes for free", "p");
        }, "Calibration floor is κ ≥ 0.6  •  At 0.58 this judge still needs work", "a"),

        "lora-shapes": diagram("LoRA Freezes the Big Matrix and Trains Two Thin Ones", 300, () => {
            let s = box(40, 40, 160, 160, "s", 6, 1.6) + mid(120, 112, "W", "w", 16) + mid(120, 134, "4096 × 4096") + mid(120, 218, "frozen: 16,777,216");
            s += mid(236, 126, "+", "w", 20) + mid(304, 126, "2 ×", "p", 16) + mid(304, 148, "alpha / r = 32 / 16", "p");
            s += box(380, 40, 34, 160, "a", 4, 1.8) + mid(397, 124, "B", "w", 14) + mid(397, 218, "4096 × 16", "a");
            s += mid(436, 126, "·", "w", 22);
            s += box(458, 40, 160, 34, "a", 4, 1.8) + mid(538, 62, "A", "w", 14) + mid(538, 92, "16 × 4096", "a");
            s += card2(458, 128, 236, 56, "trained: 131,072", "0.78% of W  (r = 16)", "g");
            return s + mid(360, 240, "QLoRA: store W in 4-bit, keep training A and B in 16-bit", "p");
        }, "The adapter is small to train and store, and fits only its own base model", "p"),

        "quantized-fit": diagram("A 14B Model on a 24 GB GPU — Precision Decides", 290, () => {
            const X = 130, u = 17, lim = X + 24 * u;
            let s = "";
            [["FP16", 28, "r", "28 GB: does not fit"], ["FP8", 14, "g", "14 GB: fits"], ["4-bit", 7.7, "g", "~7.7 GB: most room"]].forEach(([l, gb, k, t], i) => {
                const y = 40 + i * 52;
                s += note(30, y + 22, l, "w", "start", 12) + bar(X, y, gb * u, 34, k, "") + note(i ? X + gb * u + 10 : X + 10, y + 22, t, i ? k : "w", "start", 11.2);
            });
            s += seg(lim, 30, lim, 196, "a", "5 4", 2) + mid(lim, 22, "GPU memory: 24 GB", "a");
            return s + mid(360, 222, "weights only: the KV cache needs the space that is left");
        }, "Weights ≈ parameters × bytes each: FP16 2, FP8 1, 4-bit about 0.55", "p"),

        "paged-attention": diagram("PagedAttention Hands Out KV Cache One Block at a Time", 306, () => {
            const row = (y, x, used, total, k) => Array.from({ length: total }, (_, i) => box(x + i * 16, y, 13, 26, i < used ? k : "s", 2, 1.2)).join("");
            let s = panel(14, 12, 336, 224, "RESERVE THE MAXIMUM", "r") + panel(370, 12, 336, 224, "BLOCKS ON DEMAND", "g");
            [["req A", 4, "b"], ["req B", 6, "a"], ["req C", 3, "p"]].forEach(([n, used, k], i) => {
                const y = 56 + i * 38;
                s += note(30, y + 17, n, "w") + row(y, 78, used, 16, k);
            });
            s += mid(182, 190, "48 blocks held, 13 used", "r") + mid(182, 210, "about 73% wasted", "r");
            let x = 412;
            [[4, "b"], [6, "a"], [3, "p"]].forEach(([used, k]) => { s += row(56, x, used, used, k); x += used * 16; });
            s += row(56, x, 0, 3, "s") + row(94, 412, 0, 16, "s") + row(132, 412, 0, 16, "s");
            s += mid(538, 180, "13 blocks held, 35 free for new requests", "g") + mid(538, 200, "waste: only each request's last block");
            return s + mid(538, 220, "under 4%", "g");
        }, "Same memory, more requests in one batch  •  Like virtual memory pages", "p"),

        "case-refund-gates": diagram("The Model Proposes a Refund — Code and a Person Decide", 292, () => {
            const top = [["message", "money back, A-4471", "b"], ["retrieve policy", "damaged goods rule", "b"], ["model proposes", "action: refund", "p"]];
            const low = [["code checks", "owner, source, amount", "a"], ["person approves", "$82.10 is over $50", "a"], ["provider pays", "once per key", "g"]];
            let s = "";
            top.forEach(([l, sub, k], i) => {
                const x = 24 + i * 244;
                s += card2(x, 30, 184, 56, l, sub, k);
                if (i < 2) s += arr(x + 186, 58, x + 240, 58, "s");
            });
            s += curve("M 604 88 L 604 116 L 116 116 L 116 146", "p");
            low.forEach(([l, sub, k], i) => {
                const x = 24 + i * 244;
                s += card2(x, 150, 184, 56, l, sub, k);
                if (i < 2) s += arr(x + 186, 178, x + 240, 178, k);
            });
            return s + mid(360, 228, "any failed check ends here: no money moves", "r");
        }, "Save before paying  •  The same key on every retry pays only once", "g"),

        "mm-trust-gate": diagram("Text Can Ask for Anything — Only Code Can Allow It", 290, () => {
            let s = "";
            [["user message", 30], ["documents", 96], ["tool results", 162]].forEach(([l, y]) => {
                s += card(24, y, 140, 42, l, "r") + arr(166, y + 21, 210, 117, "s");
            });
            s += card2(214, 90, 110, 54, "model", "reads all of it", "p") + arr(326, 117, 372, 117, "p");
            s += card2(376, 90, 150, 54, "your code", "user? limit? key?", "a");
            s += arr(528, 108, 564, 62, "g") + card2(568, 34, 130, 54, "action", "allowed", "g");
            s += arr(528, 126, 564, 176, "r") + card2(568, 152, 130, 54, "refusal", "not allowed", "r");
            return s + mid(94, 228, "untrusted", "r") + mid(451, 228, "the gate", "a");
        }, "A prompt rule is a request to the model  •  A check in code is a rule", "a"),

        "mm-find-the-half": diagram("A Wrong RAG Answer: Look in the Chunks First", 300, () => {
            let s = card2(250, 20, 220, 56, "wrong answer", "not what the policy says", "r") + arr(360, 78, 360, 100, "s");
            s += card(220, 104, 280, 40, "was the fact in the chunks?", "a");
            s += arr(218, 124, 166, 166, "r") + mid(166, 130, "no", "r") + arr(502, 124, 554, 166, "g") + mid(554, 130, "yes", "g");
            s += card2(40, 170, 250, 58, "retrieval bug", "parsing, chunking, search", "r");
            s += card2(430, 170, 250, 58, "generation bug", "prompt, chunk order, model", "p");
            return s;
        }, "One look at the retrieved chunks halves the search for the bug", "b")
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
