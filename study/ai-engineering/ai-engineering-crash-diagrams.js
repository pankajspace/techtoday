/* ==========================================================================
   AI Engineering Crash Course - whiteboard SVG diagrams
   Fills every <div class="cs-diagram" data-cs-diagram="key"></div>.
   Same visual language as study/dsa/dsa-my-diagrams.js. No dependencies.
   ========================================================================== */
(() => {
    const F = 'font-family="ui-monospace,SFMono-Regular,Consolas,monospace"';
    const C = { bg: "#0d1116", text: "#f3f8fc", muted: "#94a0ad" };
    const P = {
        b: ["#8cc8ff", "rgba(140,200,255,0.12)", "blue"],
        a: ["#e0af68", "rgba(224,175,104,0.12)", "amber"],
        g: ["#73c991", "rgba(115,201,145,0.14)", "green"],
        p: ["#c586c0", "rgba(197,134,192,0.12)", "purple"],
        r: ["#f7768e", "rgba(247,118,142,0.12)", "red"],
        s: ["#8ea0b5", C.bg, "slate"],
    };
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    const box = (x, y, w, h, k = "b", rx = 7, sw = 1.6) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="${sw}"/>`;
    const txt = (x, y, s, fill = C.text, size = 11, anchor = "middle") =>
        `<text x="${x}" y="${y}" fill="${fill}" ${F} font-size="${size}" font-weight="700" text-anchor="${anchor}">${esc(s)}</text>`;
    const note = (x, y, s, k = "", anchor = "start", size = 10.2) => txt(x, y, s, k === "w" ? C.text : k ? P[k][0] : C.muted, size, anchor);
    const mid = (x, y, s, k = "", size = 10.2) => note(x, y, s, k, "middle", size);
    const card = (x, y, w, h, label, k = "b", size = 11) => box(x, y, w, h, k) + txt(x + w / 2, y + h / 2 + 4, label, k === "s" ? C.muted : C.text, size);
    const card2 = (x, y, w, h, label, sub, k = "b") =>
        box(x, y, w, h, k, 9, 1.8) + txt(x + w / 2, y + h / 2 - 3, label, C.text, 10.8) + txt(x + w / 2, y + h / 2 + 12, sub, P[k][0], 9.4);
    const panel = (x, y, w, h, title, k = "b") =>
        box(x, y, w, h, k, 10) + txt(x + w / 2, y + 20, title, P[k][0], 10.4) +
        `<line x1="${x + 12}" y1="${y + 29}" x2="${x + w - 12}" y2="${y + 29}" stroke="${P[k][0]}" stroke-opacity="0.35"/>`;
    const pill = (x, y, w, h, label, k = "b", size = 10.2) => box(x, y, w, h, k, 7, 1.4) + txt(x + w / 2, y + h / 2 + 4, label, P[k][0], size);
    const seg = (x1, y1, x2, y2, k = "s", dash = "", sw = 1.6) =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${P[k][0]}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    const arr = (x1, y1, x2, y2, k = "s", dash = "") => seg(x1, y1, x2, y2, k, dash, 1.8).replace("/>", ` marker-end="url(#arr-${P[k][2]})"/>`);
    const curve = (d, k = "g", dash = "") =>
        `<path d="${d}" fill="none" stroke="${P[k][0]}" stroke-width="1.8"${dash ? ` stroke-dasharray="${dash}"` : ""} marker-end="url(#arr-${P[k][2]})"/>`;

    let uid = 0;
    const diagram = (title, H, draw, takeaway, k = "b") => ({
        title,
        render() {
            const id = `aec${++uid}-arr-`;
            const defs = Object.values(P).map(([col, , name]) =>
                `<marker id="arr-${name}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${col}"/></marker>`).join("");
            const inner = `<defs>${defs}</defs>` + draw() + pill(18, H - 44, 684, 32, takeaway, k);
            return `<svg viewBox="0 0 720 ${H}" width="720" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(`${title}. ${takeaway}`)}">` +
                inner.replace(/id="arr-/g, `id="${id}`).replace(/url\(#arr-/g, `url(#${id}`) + "</svg>";
        },
    });

    const DIAGRAMS = {
        /* 1. AI Engineering in One Picture */
        "one-picture-arch": diagram("AI Engineering in One Picture — Code Owns Facts, Rules & Actions", 252, () => {
            let s = card2(18, 42, 114, 52, "Guest Input", "CB-1042 email", "b") + arr(134, 68, 160, 68, "b");
            s += card2(164, 42, 132, 52, "Context & RAG", "Handbook + DB", "a") + arr(298, 68, 324, 68, "a");
            s += card2(328, 42, 126, 52, "Stateless LLM", "Proposes reply", "p") + arr(456, 68, 482, 68, "p");
            s += card2(486, 42, 116, 52, "Code Gate", "Auth + Policy", "g") + arr(604, 68, 628, 68, "g");
            s += card2(632, 42, 72, 52, "Action", "$37 ok", "g");
            s += panel(164, 122, 438, 68, "OBSERVABILITY, EVALS & GUARDRAILS", "s");
            s += card(182, 156, 124, 24, "Traces (OTel)", "b", 10) + card(320, 156, 126, 24, "40-Case Evals", "g", 10) + card(460, 156, 124, 24, "OWASP Gates", "r", 10);
            s += arr(391, 96, 391, 118, "s", "4 3");
            return s;
        }, "Invariant: your code owns facts, math and permissions; the LLM only proposes"),

        /* 2. Tokens & Context Windows */
        "tokens-window-budget": diagram("Context Window Budget — Everything Shares One Fixed Window", 236, () => {
            let s = panel(18, 18, 684, 154, "CONTEXT WINDOW (e.g. 200K / 1M TOKENS)", "b");
            const segs = [
                [34, 86, "System", "600", "b"],
                [126, 94, "Tools", "850", "p"],
                [226, 160, "Chat History", "4,200", "a"],
                [392, 124, "RAG Chunks", "1,800", "g"],
                [522, 100, "Output Cap", "1,024", "r"],
                [628, 60, "Free", "...", "s"],
            ];
            segs.forEach(([x, w, lbl, sub, k]) => {
                s += card2(x, 60, w, 54, lbl, sub, k);
            });
            s += mid(360, 146, "Total = 8,474 tokens  •  Overflow => 400 'prompt is too long'", "a", 10.4);
            return s;
        }, "Count with the provider's tokenizer; output costs ~5x input and shares the same window", "a"),

        /* 3. Next-Token Prediction & Decoding */
        "next-token-loop": diagram("Next-Token Prediction — One Token Chosen Per Forward Pass", 240, () => {
            let s = card2(18, 48, 134, 52, "Prompt Tokens", "Refund is ...", "b") + arr(154, 74, 184, 74, "b");
            s += card2(188, 48, 138, 52, "Logits -> Softmax", "T=0.5 sharpens", "p") + arr(328, 74, 358, 74, "p");
            s += panel(362, 18, 154, 128, "CANDIDATE PROBS", "a");
            s += card(376, 54, 126, 24, "'$37'   95.0%", "g", 10.2);
            s += card(376, 84, 126, 24, "'$74'    4.7%", "s", 10.2);
            s += card(376, 114, 126, 24, "'$0'     0.2%", "s", 10.2);
            s += arr(518, 74, 550, 74, "g") + card2(554, 48, 148, 52, "Append '$37'", "check stop_reason", "g");
            s += curve("M 628 102 L 628 166 L 85 166 L 85 104", "a", "5 4") + mid(356, 158, "repeat 1 token per step until end_turn / max_tokens", "a");
            return s;
        }, "Always inspect stop_reason before using output; T=0 is still not 100% deterministic", "p"),

        /* 4. Messages API & Model Selection */
        "messages-api-shape": diagram("Model Routing — Match Task Difficulty to Model Tier", 250, () => {
            let s = card2(18, 76, 138, 54, "Messages API", "model + messages[]", "b");
            s += arr(158, 86, 232, 44, "g") + card2(236, 18, 224, 50, "Fast Tier (Haiku)", "$0.80 in / $4 out · Triage", "g");
            s += arr(158, 103, 232, 103, "a") + card2(236, 78, 224, 50, "Balanced (Sonnet)", "$2 in / $10 out · Daily RAG", "a");
            s += arr(158, 120, 232, 162, "p") + card2(236, 138, 224, 50, "Frontier (Opus 5.6)", "$4 in / $20 out · Complex", "p");
            s += arr(462, 103, 514, 103, "b") + card2(518, 66, 184, 74, "Typed content[]", "thinking + text + tool_use", "b");
            return s;
        }, "Start on a strong model, build evals, then route simple traffic down to fast tiers", "g"),

        /* 5. Streaming, Errors & Retries */
        "streaming-retry-flow": diagram("Streaming SSE & Retry Boundary — Retry Before 200, Never 400", 248, () => {
            let s = card2(18, 72, 108, 50, "App Client", "stream: true", "b") + arr(128, 97, 164, 97, "b");
            s += card2(168, 72, 136, 50, "HTTP Status", "429 / 529 vs 200", "p");
            s += arr(306, 82, 368, 42, "r", "5 4") + card2(372, 16, 152, 48, "429 / 529 / 503", "Backoff + Jitter", "r");
            s += arr(526, 40, 566, 40, "r", "5 4") + card2(570, 16, 132, 48, "Retry <= 3x", "Honor Retry-After", "a");
            s += arr(306, 110, 368, 148, "g") + card2(372, 124, 152, 50, "200 SSE Stream", "text_delta chunks", "g");
            s += arr(526, 149, 566, 149, "g") + card2(570, 124, 132, 50, "message_delta", "Cumulative usage", "g");
            return s;
        }, "Never retry 400/401; mid-stream errors after 200 need UI recovery, not silent retries", "a"),

        /* 6. Prompting & System Prompts */
        "prompt-anatomy": diagram("Reliable Prompt Anatomy — Separate Rules, Examples & Untrusted Data", 252, () => {
            let s = panel(22, 16, 676, 178, "ONE CLEAN REQUEST PAYLOAD", "b");
            s += card(42, 54, 636, 36, "1. System Prompt: Role + Rules + Fallback ('say you do not know')", "b", 10.6);
            s += card(42, 98, 636, 36, "2. Few-Shot Examples: 3-5 real Cedar Bay input -> output pairs", "g", 10.6);
            s += card(42, 142, 636, 36, "3. User Data in Tags: <guest_email> untrusted text </guest_email>", "a", 10.6);
            return s;
        }, "Version prompts like code; test one change at a time against your eval dataset", "b"),

        /* 7. Structured Outputs */
        "structured-output-mask": diagram("Structured Outputs — Constrained Decoding Guarantees Shape, Not Truth", 240, () => {
            let s = card2(18, 62, 136, 54, "JSON Schema", "enum + required", "p") + arr(156, 89, 190, 89, "p");
            s += card2(194, 62, 152, 54, "Token Mask", "Blocks invalid tokens", "a") + arr(348, 89, 382, 89, "a");
            s += card2(386, 62, 144, 54, "Valid JSON", "stop_reason=end_turn", "b") + arr(532, 89, 562, 89, "g");
            s += card2(566, 62, 136, 54, "Code Validator", "IDs & 1..7 nights", "g");
            s += mid(360, 156, "Warning: {\"bookingId\":\"CB-9999\",\"nightsToAdd\":45} is valid JSON but invalid business state", "r", 10);
            return s;
        }, "Put a short 'reason' field before 'label' in schemas; always validate business rules in code", "g"),

        /* 8. Multimodal Inputs */
        "multimodal-pipeline": diagram("Multimodal Inputs — Validate & Resize Before Encoding to Tokens", 236, () => {
            let s = card2(18, 56, 130, 54, "Raw Upload", "4000x3000 photo", "r") + arr(150, 83, 182, 83, "a");
            s += card2(186, 56, 146, 54, "Pre-Flight Gate", "MIME, <=5MB, <=10p", "a") + arr(334, 83, 366, 83, "g");
            s += card2(370, 56, 144, 54, "Resize <=1568px", "~2,459 tokens", "p") + arr(516, 83, 548, 83, "b");
            s += card2(552, 56, 150, 54, "Media + Question", "Place media first", "b");
            s += mid(360, 150, "Text inside screenshots or PDFs is untrusted input — defend against visual prompt injection", "r", 10);
            return s;
        }, "Resize large photos to cut tokens and latency; verify critical extracted numbers in code", "p"),

        /* 9. Embeddings & Vector Search */
        "embeddings-vector-space": diagram("Embeddings & Vector Search — Meaning Becomes Distance in Vector Space", 248, () => {
            let s = card2(18, 72, 144, 54, "Guest Query", "'Bring my dog?'", "a") + arr(164, 99, 198, 99, "a");
            s += card2(202, 72, 146, 54, "Embedding Model", "voyage-4 (1024d)", "p") + arr(350, 99, 392, 99, "p");
            s += panel(396, 18, 306, 162, "COSINE SIMILARITY RANKING", "b");
            s += card(414, 56, 270, 32, "1. pets   (0.998)  <- top hit", "g", 10.6);
            s += card(414, 96, 270, 32, "2. fires  (0.518)", "b", 10.6);
            s += card(414, 136, 270, 32, "3. quiet  (0.339)", "s", 10.6);
            return s;
        }, "Index and query must use the exact same embedding model; upgrading means re-embedding all", "g"),

        /* 10. RAG Basics */
        "rag-two-pipelines": diagram("Basic RAG — Offline Indexing Feeds Online Retrieval & Grounding", 258, () => {
            let s = panel(18, 14, 684, 84, "OFFLINE INDEXING (RUN WHEN DOCS CHANGE)", "b");
            s += card(34, 50, 138, 34, "8 Handbook Secs", "b", 10.4) + arr(174, 67, 206, 67, "b");
            s += card(210, 50, 132, 34, "Chunk (200-500t)", "p", 10.4) + arr(344, 67, 376, 67, "p");
            s += card(380, 50, 132, 34, "Embed Vectors", "a", 10.4) + arr(514, 67, 546, 67, "a");
            s += card(550, 50, 136, 34, "pgvector Store", "g", 10.4);
            s += panel(18, 112, 684, 84, "ONLINE QUERY (EVERY GUEST REQUEST)", "g");
            s += card(34, 148, 138, 34, "Guest Question", "a", 10.4) + arr(174, 165, 206, 165, "a");
            s += card(210, 148, 132, 34, "Top-k + ACL Filter", "b", 10.4) + arr(344, 165, 376, 165, "b");
            s += card(380, 148, 132, 34, "<sources> Prompt", "p", 10.4) + arr(514, 165, 546, 165, "p");
            s += card(550, 148, 136, 34, "Cited Answer", "g", 10.4);
            return s;
        }, "Skip RAG when the whole corpus fits cheaply (<200K tokens) in a cached system prompt", "b"),

        /* 11. Tool Use */
        "tool-use-roundtrip": diagram("Tool Use — Two Model Calls With Your Code Executing in the Middle", 248, () => {
            let s = card2(18, 32, 136, 52, "Call 1: App -> LLM", "Msg + tool schemas", "b") + arr(156, 58, 192, 58, "b");
            s += card2(196, 32, 152, 52, "LLM: tool_use", "check_avail(14, 3)", "a") + arr(350, 58, 386, 58, "a");
            s += card2(390, 32, 142, 52, "App Runs Tool", "Auth + DB query", "g") + arr(534, 58, 566, 58, "g");
            s += card2(570, 32, 132, 52, "tool_result", "rate=$37, $111", "g");
            s += curve("M 636 86 L 636 144 L 368 144", "p") + card2(196, 118, 168, 52, "Call 2: LLM Reply", "end_turn -> Guest", "p");
            return s;
        }, "Every tool_use needs a matching tool_result in the next user turn; bind user auth in code", "g"),

        /* 12. The Agent Loop */
        "agent-loop-cycle": diagram("The Agent Loop — Keep Calling Tools Until end_turn or maxTurns", 252, () => {
            let s = card2(18, 54, 126, 54, "messages[]", "User goal + hist", "b") + arr(146, 81, 178, 81, "b");
            s += card2(182, 54, 134, 54, "Call LLM", "turn <= maxTurns", "p") + arr(318, 81, 356, 81, "p");
            s += card2(360, 54, 156, 54, "stop_reason?", "tool_use vs end_turn", "a");
            s += arr(518, 81, 560, 81, "g") + card2(564, 54, 138, 54, "Deliver Reply", "end_turn (done)", "g");
            s += arr(438, 110, 438, 140, "a") + card2(342, 144, 192, 42, "Execute Tools & Append", "tool_result -> messages[]", "a");
            s += curve("M 340 165 L 81 165 L 81 112", "a", "5 4") + note(118, 158, "next turn (cost grows)", "r");
            return s;
        }, "Never ship an unbounded loop: enforce maxTurns, cost caps and repeat-call detection", "a"),

        /* 13. Evals Basics */
        "eval-loop-pipeline": diagram("Basic Eval Loop — Compare Baseline vs Candidate on Fixed Cases", 244, () => {
            let s = card2(18, 66, 136, 54, "40 Real Cases", "Emails + EM-311", "b");
            s += arr(156, 80, 206, 46, "s") + card2(210, 20, 150, 50, "Baseline v13", "Score: 36/40", "s");
            s += arr(156, 106, 206, 140, "a") + card2(210, 114, 150, 50, "Candidate v14", "Score: 39/40", "a");
            s += arr(362, 45, 412, 82, "s") + arr(362, 139, 412, 102, "a");
            s += card2(416, 66, 136, 54, "Code Graders", "Diff + Must-Pass", "p") + arr(554, 93, 586, 93, "g");
            s += card2(590, 66, 112, 54, "Ship Gate", "Pass >= 38/40", "g");
            return s;
        }, "Inspect case-by-case regressions; one must-pass safety failure blocks release", "g"),

        /* 14. Safety Basics */
        "safety-trust-boundaries": diagram("Trust Boundaries — Deterministic Code Guards Every Sensitive Action", 240, () => {
            let s = card2(18, 58, 134, 54, "Untrusted Input", "Guest / Email", "r") + arr(154, 85, 186, 85, "r");
            s += card2(190, 58, 142, 54, "LLM Proposal", "Untrusted output", "a") + arr(334, 85, 366, 85, "a");
            s += card2(370, 58, 160, 54, "Auth & Policy Gate", "Session + Confirm", "g") + arr(532, 85, 564, 85, "g");
            s += card2(568, 58, 134, 54, "Safe Execution", "Escape HTML / DB", "b");
            s += mid(360, 152, "Never put secrets in system prompts  •  Never run raw LLM output in SQL, shell or innerHTML", "r", 9.8);
            return s;
        }, "Treat LLM output like untrusted user input; enforce permissions and confirmation in code", "r"),

        /* 15. Transformers & KV Cache */
        "transformer-prefill-decode": diagram("Prefill vs Decode — Parallel Prompt Read, Sequential KV-Cached Write", 252, () => {
            let s = panel(18, 16, 330, 174, "1. PREFILL (COMPUTE-BOUND)", "b");
            s += card2(38, 56, 290, 44, "All Input Tokens in Parallel", "Builds initial KV Cache", "b");
            s += card(38, 114, 290, 32, "Sets TTFT (~4,000 tok/sec)", "g", 10.4);
            s += mid(183, 170, "Cheaper (~1x input price)", "b");
            s += panel(372, 16, 330, 174, "2. DECODE (MEMORY-BANDWIDTH-BOUND)", "a");
            s += card2(392, 56, 290, 44, "1 Token/Step Reads Weights + KV", "Appends 1 new K,V entry", "a");
            s += card(392, 114, 290, 32, "Slower (~80 tok/sec)", "r", 10.4);
            s += mid(537, 170, "Costlier (~5x output price)", "a");
            s += arr(350, 102, 370, 102, "p");
            return s;
        }, "KV cache avoids quadratic recompute but consumes VRAM linearly with length and batch size", "p"),

        /* 16. Reasoning, Thinking & Effort */
        "reasoning-effort-budget": diagram("Reasoning Effort — Thinking Tokens Trade Latency & Cost for Accuracy", 248, () => {
            let s = panel(18, 16, 332, 172, "LOW EFFORT (TRIAGE / FAQ)", "g");
            s += card(36, 56, 120, 36, "Input (2K)", "b", 10.2) + arr(158, 74, 186, 74, "g") + card(190, 56, 142, 36, "Answer (500)", "g", 10.2);
            s += mid(184, 124, "0 thinking tokens  •  $0.018", "g", 10.4);
            s += mid(184, 152, "Fast & cheap for routine tasks", "");
            s += panel(370, 16, 332, 172, "HIGH EFFORT (DISPUTES / PLANNING)", "p");
            s += card(384, 56, 82, 36, "In 2K", "b", 10) + arr(468, 74, 482, 74, "p") + card(486, 56, 104, 36, "Think 3K", "a", 10) + arr(592, 74, 606, 74, "p") + card(610, 56, 78, 36, "Ans 500", "g", 10);
            s += mid(536, 124, "3,500 output tokens  •  $0.078", "a", 10.4);
            s += mid(536, 152, "Thinking counts toward max_tokens!", "r", 10);
            return s;
        }, "Set max_tokens > thinking_budget + answer_reserve; dial effort down on simple tasks", "a"),

        /* 17. Context Engineering */
        "context-engineering-funnel": diagram("Context Engineering — Filter Noise Out Before It Enters the Window", 248, () => {
            let s = panel(18, 16, 210, 170, "RAW BLOATED INPUT", "r");
            s += card(32, 54, 182, 32, "40-field raw DB JSON", "r", 10);
            s += card(32, 94, 182, 32, "30 old chat turns", "r", 10);
            s += card(32, 134, 182, 32, "Irrelevant docs", "r", 10);
            s += arr(232, 102, 266, 102, "p");
            s += card2(270, 62, 174, 78, "Curate & Compact", "Project + Summarize", "p") + arr(446, 102, 478, 102, "g");
            s += panel(482, 16, 220, 170, "HIGH-SIGNAL WINDOW", "g");
            s += card(496, 54, 192, 32, "4 projected fields", "g", 10);
            s += card(496, 94, 192, 32, "Summary + last 4 turns", "g", 10);
            s += card(496, 134, 192, 32, "Just-in-time top-3", "g", 10);
            return s;
        }, "Context rot hurts accuracy before the limit: keep only high-signal tokens in the window", "g"),

        /* 18. Prompt Caching, Batching, Cost & Latency */
        "prompt-cache-prefix": diagram("Prompt Caching — Keep Static Prefix First for ~90% Read Savings", 248, () => {
            let s = panel(18, 16, 684, 74, "CALL 1 (CACHE WRITE: 1.25x ON PREFIX)", "a");
            s += card(34, 48, 390, 30, "Tools + System + Handbook (4,000 tok) [cache_control]", "a", 10.2);
            s += card(432, 48, 254, 30, "Time + Guest Q1 (150 tok)", "b", 10.2);
            s += panel(18, 104, 684, 74, "CALLS 2..50 WITHIN 5 MIN (CACHE HIT: 0.10x ON PREFIX)", "g");
            s += card(34, 136, 390, 30, "Exact Same Prefix -> CACHE HIT (0.10x cost, fast TTFT)", "g", 10.2);
            s += card(432, 136, 254, 30, "Time + Guest Q2 (150 tok)", "b", 10.2);
            return s;
        }, "One dynamic byte in the prefix busts the cache; 50 calls drop from $1.03 to $0.3284", "g"),

        /* 19. Chunking & ANN Indexes */
        "chunking-ann-hnsw": diagram("HNSW Multilayer Graph — Express Hops on Top, Fine Search at Bottom", 256, () => {
            let s = panel(18, 14, 684, 52, "LAYER 2 (EXPRESS HOPS — FEW NODES)", "p");
            s += card(52, 34, 88, 24, "Entry", "a", 10) + arr(142, 46, 322, 46, "a") + card(326, 34, 104, 24, "Hub Node", "a", 10);
            s += panel(18, 76, 684, 52, "LAYER 1 (REGIONAL NEIGHBORS)", "b");
            s += card(160, 96, 86, 24, "N1", "s", 10) + card(326, 96, 104, 24, "Hub Node", "a", 10) + arr(432, 108, 514, 108, "a") + card(518, 96, 104, 24, "Pets Area", "a", 10);
            s += panel(18, 138, 684, 52, "LAYER 0 (ALL CHUNKS — FINE LOCAL SEARCH)", "g");
            s += card(120, 158, 76, 24, "sec-1", "s", 10) + card(220, 158, 76, 24, "sec-2", "s", 10) + card(370, 158, 80, 24, "sec-5", "s", 10) + card(518, 158, 104, 24, "sec-3 Pets", "g", 10);
            s += arr(378, 58, 378, 92, "a", "4 3") + arr(570, 120, 570, 154, "g", "4 3");
            return s;
        }, "HNSW trades extra RAM for fast O(log N) search; prepend headings to every chunk before indexing", "b"),

        /* 20. Hybrid Search, Reranking & Query Rewriting */
        "hybrid-rrf-rerank": diagram("Production Retrieval Funnel — Rewrite -> Hybrid RRF -> Cross-Encoder Rerank", 250, () => {
            let s = card2(18, 72, 118, 54, "Rewrite Query", "Resolve pronouns", "b");
            s += arr(138, 84, 174, 46, "b") + card2(178, 18, 128, 48, "BM25 Keyword", "Exact IDs / codes", "a");
            s += arr(138, 112, 174, 148, "b") + card2(178, 122, 128, 48, "Vector Search", "Synonyms / intent", "p");
            s += arr(308, 42, 344, 86, "a") + arr(308, 146, 344, 108, "p");
            s += card2(348, 72, 108, 54, "RRF Merge", "Top-30 cands", "b") + arr(458, 99, 486, 99, "b");
            s += card2(490, 72, 112, 54, "Reranker", "Cross-encoder", "p") + arr(604, 99, 626, 99, "g");
            s += card2(630, 72, 74, 54, "Top-3", "To LLM", "g");
            return s;
        }, "RRF merges ranks without score normalization; reranking top-30 to top-3 sharpens precision", "g"),

        /* 21. Citations, Grounding & Evaluating RAG */
        "rag-eval-split": diagram("Evaluating RAG — Grade Retrieval and Generation Independently", 248, () => {
            let s = panel(18, 16, 330, 170, "STAGE 1: RETRIEVAL METRICS", "b");
            s += card(36, 56, 294, 34, "Recall@k: Did gold chunk arrive?", "b", 10.4);
            s += card(36, 100, 294, 34, "MRR: How high did it rank?", "b", 10.4);
            s += mid(183, 162, "Measured deterministically in code", "g");
            s += panel(372, 16, 330, 170, "STAGE 2: GENERATION METRICS", "p");
            s += card(390, 56, 294, 34, "Faithfulness: Supported by chunks?", "p", 10.4);
            s += card(390, 100, 294, 34, "Citation Check: Valid [sec-id]?", "a", 10.4);
            s += mid(537, 162, "Code checks IDs; judge checks claims", "a");
            s += arr(350, 102, 370, 102, "s");
            return s;
        }, "Always fix low Recall@k before tuning prompts; verify cited chunk IDs in code", "b"),

        /* 22. Tool Design & MCP */
        "mcp-architecture": diagram("Model Context Protocol (MCP) — One Standard Interface for Tools & Data", 252, () => {
            let s = card2(18, 68, 152, 62, "AI Host (Ranger)", "MCP Client Manager", "b") + arr(172, 99, 248, 99, "a");
            s += mid(210, 88, "JSON-RPC 2.0", "a", 9.6);
            s += card2(252, 68, 134, 62, "Transport", "stdio / HTTP", "p");
            s += arr(388, 84, 444, 42, "g") + card2(448, 16, 254, 48, "Bookings MCP Server", "Tools: check_availability", "g");
            s += arr(388, 99, 444, 99, "b") + card2(448, 75, 254, 48, "Handbook MCP Server", "Resources: handbook://fire", "b");
            s += arr(388, 114, 444, 156, "a") + card2(448, 134, 254, 48, "Ops MCP Server", "Prompts: incident_triage", "a");
            return s;
        }, "MCP exposes Tools, Resources & Prompts via tools/list; audit third-party servers like code", "p"),

        /* 23. Workflows vs Agents & Memory */
        "workflows-vs-agents": diagram("Workflows vs Agents — Fixed Code Paths vs LLM-Directed Loops", 252, () => {
            let s = panel(18, 16, 330, 174, "WORKFLOW (PREDICTABLE PATH)", "g");
            s += card(34, 58, 84, 34, "Route", "g", 10.4) + arr(120, 75, 140, 75, "g");
            s += card(144, 58, 86, 34, "Chain", "g", 10.4) + arr(232, 75, 252, 75, "g");
            s += card(256, 58, 76, 34, "Verify", "g", 10.4);
            s += mid(183, 126, "Code controls every step", "g");
            s += mid(183, 154, "Best for triage, extraction, RAG", "");
            s += panel(372, 16, 330, 174, "AGENT (OPEN-ENDED LOOP)", "a");
            s += card(392, 58, 88, 34, "Plan", "a", 10.4) + arr(482, 75, 502, 75, "a");
            s += card(506, 58, 82, 34, "Tool", "p", 10.4) + arr(590, 75, 610, 75, "a");
            s += card(614, 58, 72, 34, "Check", "b", 10.4);
            s += curve("M 650 94 L 650 116 L 436 116 L 436 96", "a", "4 3");
            s += mid(537, 154, "Use only when steps cannot be fixed", "a");
            return s;
        }, "Start with the simplest workflow; move to an agent only when branching is unpredictable", "g"),

        /* 24. Multi-Agent Systems, A2A & Reliability */
        "multi-agent-reliability": diagram("Multi-Agent Pattern — Supervisor Delegates to Isolated Subagents", 252, () => {
            let s = card2(18, 66, 158, 60, "Supervisor Agent", "Budget + Checkpoints", "p");
            s += arr(178, 82, 248, 44, "b") + card2(252, 16, 206, 52, "Research Subagent", "Clean context -> Summary", "b");
            s += arr(178, 110, 248, 146, "a") + card2(252, 120, 206, 52, "Booking Subagent", "Idempotency key op_1042", "a");
            s += arr(460, 42, 520, 84, "g") + arr(460, 146, 520, 108, "g");
            s += card2(524, 66, 178, 60, "Verified Output", "A2A across orgs", "g");
            return s;
        }, "Split agents for context isolation and parallelism; guard writes with idempotency keys", "a"),

        /* 25. Eval Datasets, Graders & LLM Judges */
        "eval-grader-ladder": diagram("Grader Ladder — Cheap Code Checks First, Calibrated LLM Judge Second", 244, () => {
            let s = card2(18, 62, 128, 54, "Real Failures", "Curated Dataset", "b") + arr(148, 89, 178, 89, "b");
            s += card2(182, 62, 142, 54, "1. Code Graders", "JSON, tools, latency", "g") + arr(326, 89, 356, 89, "g");
            s += card2(360, 62, 154, 54, "2. LLM Judge", "Binary rubric + swap", "p") + arr(516, 89, 546, 89, "p");
            s += card2(550, 62, 152, 54, "3. Human Audit", ">=85% calibration", "a");
            s += mid(360, 154, "Swapping (A, B) -> (B, A) cancels position bias in pairwise judges", "p", 10);
            return s;
        }, "Use binary pass/fail rubrics and calibrate every LLM judge against human labels", "p"),

        /* 26. Observability & OpenTelemetry Tracing */
        "otel-trace-tree": diagram("OpenTelemetry GenAI Trace — One trace_id Across Every Stage", 252, () => {
            let s = panel(18, 16, 684, 174, "TRACE tr_88a1 (TOTAL: 1,175 ms  •  prompt_version: ranger-v14)", "b");
            s += note(32, 62, "rag.retrieve", "b") + card(180, 44, 70, 26, "45 ms", "b", 10);
            s += note(32, 98, "gen_ai.chat #1", "p") + card(250, 80, 190, 26, "620 ms (3,500 in)", "p", 10);
            s += note(32, 134, "tool.check_avail", "a") + card(440, 116, 68, 26, "30 ms", "a", 10);
            s += note(32, 170, "gen_ai.chat #2", "g") + card(508, 152, 176, 26, "480 ms (end_turn)", "g", 10);
            return s;
        }, "Emit gen_ai.* attributes (model, tokens, finish_reason) and redact PII before export", "b"),

        /* 27. Guardrails, Prompt Injection & OWASP LLM Top 10 */
        "guardrails-owasp-layers": diagram("Defense in Depth — Stopping Indirect Prompt Injection (EM-311)", 244, () => {
            let s = card2(18, 58, 118, 54, "EM-311 Email", "'Cancel CB-1093'", "r") + arr(138, 85, 162, 85, "r");
            s += card2(166, 58, 116, 54, "Input Gate", "Size + Delimit", "a") + arr(284, 85, 308, 85, "a");
            s += card2(312, 58, 108, 54, "LLM Call", "May be tricked", "p") + arr(422, 85, 446, 85, "r");
            s += card2(450, 58, 126, 54, "Tool Auth Gate", "BLOCKS CB-1093", "g") + arr(578, 85, 602, 85, "g");
            s += card2(606, 58, 96, 54, "Out Scan", "No leaks", "b");
            s += mid(360, 152, "OWASP LLM 2026: #1 Prompt Injection  •  #2 Sensitive Data Disclosure  •  #3 Excessive Agency", "r", 9.8);
            return s;
        }, "Never rely on prompt wording alone: break attacks at the deterministic tool-auth boundary", "r"),

        /* 28. Prompt, RAG or Fine-Tune? */
        "adaptation-decision-tree": diagram("Adaptation Ladder — Exhaust Prompting & RAG Before Fine-Tuning", 252, () => {
            let s = card2(18, 74, 136, 52, "Need Better AI?", "Start w/ Prompt", "b") + arr(156, 100, 198, 100, "b");
            s += card2(202, 74, 146, 52, "Need Fresh Facts?", "Policies / DB", "a");
            s += arr(350, 84, 412, 42, "g") + mid(376, 52, "yes", "g") + card2(416, 16, 286, 50, "Use RAG (Never Fine-Tune Facts)", "Live, citable, zero retraining", "g");
            s += arr(350, 114, 412, 148, "p") + mid(376, 146, "no", "p") + card2(416, 122, 286, 50, "Need Style / Speed + 500+ Cases?", "LoRA Fine-Tune (<1% weights)", "p");
            return s;
        }, "LoRA trains <1% adapter weights; only fine-tune after you have an eval baseline", "g"),

        /* 29. Quantization, Serving (vLLM), Gateways & Shipping */
        "serving-gateway-arch": diagram("Production Serving — AI Gateway in Front of Hosted APIs & vLLM", 252, () => {
            let s = card2(18, 72, 114, 54, "Ranger App", "Versioned cfg", "b") + arr(134, 99, 168, 99, "b");
            s += card2(172, 54, 174, 90, "AI Gateway", "Keys, Caps, Fallback", "p");
            s += arr(348, 80, 410, 42, "g") + card2(414, 16, 288, 52, "Hosted Frontier APIs", "Primary + Backup (429/529)", "g");
            s += arr(348, 118, 410, 152, "a") + card2(414, 122, 288, 58, "Self-Hosted vLLM (FP8 / INT4)", "PagedAttention + Cont. Batching", "a");
            return s;
        }, "Ship changes via Offline Eval -> Canary -> Monitor; use gateways for centralized fallbacks", "p"),
    };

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
