/* ==========================================================================
   Forward Deployed Engineer Crash Course - whiteboard SVG diagrams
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
        box(x, y, w, h, k, 9, 1.8) + txt(x + w / 2, y + h / 2 - 3, label, C.text, 11) + txt(x + w / 2, y + h / 2 + 12, sub, P[k][0], 9.4);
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
            const id = `dg${++uid}-arr-`;
            const defs = Object.values(P).map(([col, , name]) =>
                `<marker id="arr-${name}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${col}"/></marker>`).join("");
            const inner = `<defs>${defs}</defs>` + draw() + pill(18, H - 44, 684, 32, takeaway, k);
            return `<svg viewBox="0 0 720 ${H}" width="720" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(`${title}. ${takeaway}`)}">` +
                inner.replace(/id="arr-/g, `id="${id}`).replace(/url\(#arr-/g, `url(#${id}`) + "</svg>";
        },
    });

    const DIAGRAMS = {
        /* 1. FDE in One Picture */
        "fc01-one-picture": diagram("Forward Deployed Engineering in One Picture", 252, () => {
            let s = panel(18, 16, 152, 166, "Kestrel Platform", "b");
            s += card(30, 56, 128, 30, "Model API", "b") + card(30, 96, 128, 30, "Doc Search", "b") + card(30, 136, 128, 30, "Tool Registry", "b");
            s += arr(172, 99, 204, 99, "a");
            s += panel(208, 16, 286, 166, "FDE Delta (Last-Mile Gap)", "a");
            s += card2(222, 52, 120, 48, "1. Discover", "Scope & Real Data", "a");
            s += card2(360, 52, 120, 48, "2. Integrate", "Data, RAG & Tools", "p");
            s += arr(344, 76, 356, 76, "a");
            s += card2(222, 118, 120, 48, "3. Prove", "Evals & Security", "p");
            s += card2(360, 118, 120, 48, "4. Ship & Own", "VPC, Ops, Handover", "g");
            s += arr(344, 142, 356, 142, "g");
            s += arr(496, 99, 528, 99, "g");
            s += panel(532, 16, 170, 166, "Tarn Valley Water", "g");
            s += card2(544, 56, 146, 46, "Fault Desk Live", "6 min -> 2 min", "g");
            s += card2(544, 116, 146, 46, "Owner: Lukas", "Feeds Core Product", "b");
            return s;
        }, "Devs build one capability for many customers; Deltas (FDEs) close the gap for one outcome", "g"),

        /* 2. Engagement Loop (Parallel Tracks) */
        "fc02-engagement-loop": diagram("12-Week Engagement Runs in Parallel Tracks, Not a Single Line", 252, () => {
            let s = note(22, 36, "BUILD TRACK", "a") + card(128, 18, 108, 34, "W1-2 Discover", "a") + arr(238, 35, 256, 35, "a");
            s += card(260, 18, 102, 34, "W2 Demo", "a") + arr(364, 35, 382, 35, "p");
            s += card(386, 18, 134, 34, "W3-8 Build+Eval", "p") + arr(522, 35, 540, 35, "g");
            s += card(544, 18, 154, 34, "W11 Go-Live -> W12", "g");
            s += note(22, 92, "SECURITY", "p") + card(128, 74, 234, 34, "W1 Data-Flow Pack -> Priya", "p") + arr(364, 91, 382, 91, "p");
            s += card(386, 74, 154, 34, "W6 Pen-Test/Signoff", "p") + arr(542, 91, 566, 91, "g") + card(570, 74, 128, 34, "Gate Approved", "g");
            s += note(22, 148, "DATA & OWN", "b") + card(128, 130, 234, 34, "W1 Replica Ticket + Owner", "b") + arr(364, 147, 382, 147, "b");
            s += card(386, 130, 154, 34, "W6-10 Shadow Ops", "b") + arr(542, 147, 566, 147, "g") + card(570, 130, 128, 34, "Lukas Owns W12", "g");
            return s;
        }, "Start security review, DB replica access and handover ownership on Week 1 — never Week 9", "a"),

        /* 3. Discovery */
        "fc03-discovery": diagram("Discovery Turns a Vague Request into a Measurable Bottleneck", 232, () => {
            let s = card2(20, 56, 146, 56, "Initial Ask", "\"Build a chatbot\"", "r") + arr(168, 84, 198, 84, "a");
            s += card2(202, 56, 156, 56, "Shadow Operators", "Watch 3 live calls", "a") + arr(360, 84, 390, 84, "p");
            s += card2(394, 56, 144, 56, "Find Bottleneck", "3.4m lookup / 6m", "p") + arr(540, 84, 570, 84, "g");
            s += card2(574, 56, 128, 56, "Real Solution", "Priority + Draft", "g");
            s += note(202, 140, "Inspect 20 real messy reports on Day 1", "a");
            return s;
        }, "Saving 4 min across 1,900 weekly fault reports = ~127 dispatcher hours saved every week", "g"),

        /* 4. Scoping & First Demo */
        "fc04-scope-box": diagram("One-Page Scope Contract Walls Off Creep Before Week-2 Demo", 244, () => {
            let s = panel(22, 18, 324, 162, "IN SCOPE (12-Week Pilot)", "g");
            s += card(38, 60, 292, 32, "1. Propose Priority P1-P4 + Citations", "g");
            s += card(38, 100, 292, 32, "2. Draft WorkTrack Order (Human Gate)", "g");
            s += card(38, 140, 292, 28, "Bar: >=190/200, 8/8 P1, 6m -> 2m", "b", 10.2);
            s += panel(374, 18, 324, 162, "OUT OF SCOPE (Phase 2)", "r");
            s += card(390, 60, 292, 32, "Auto-dispatching crews alone", "r");
            s += card(390, 100, 292, 32, "Customer billing & invoicing", "r");
            s += card(390, 140, 292, 28, "Field crew mobile app", "r", 10.2);
            return s;
        }, "Every pilot criterion needs 6 slots: metric, baseline, target, guardrail, window, decision", "b"),

        /* 5. Data Access */
        "fc05-data-access": diagram("Read Replicas, Watermarks and Idempotent Writeback Keep OLTP Safe", 248, () => {
            let s = card2(20, 24, 146, 44, "WorkTrack Replica", "Read-only Postgres", "b");
            s += card2(20, 82, 146, 44, "PipeGIS API", "Paginated cursor", "b");
            s += card2(20, 140, 146, 44, "SOP PDFs", "Active version only", "b");
            s += arr(168, 46, 224, 96, "a") + arr(168, 104, 224, 104, "a") + arr(168, 162, 224, 112, "a");
            s += card2(228, 74, 162, 60, "Watermark Sync", "Normalise + UTC", "p") + arr(392, 104, 434, 104, "p");
            s += card2(438, 74, 122, 60, "Clean Store", "Indexed docs", "g") + arr(562, 104, 590, 104, "g");
            s += card2(594, 74, 108, 60, "Writeback", "Idem. Key", "a");
            return s;
        }, "Watermark resumes where sync stopped; idempotency key prevents duplicate work orders", "g"),

        /* 6. Domain Modelling */
        "fc06-domain-model": diagram("Ontology Maps Legacy Tables to Typed Objects, Links and Actions", 244, () => {
            let s = panel(18, 18, 152, 160, "Legacy Sources", "s");
            s += card(30, 62, 128, 34, "TBL_WRK_04", "s") + card(30, 114, 128, 34, "GIS_SHP_99", "s");
            s += arr(172, 98, 206, 98, "p");
            s += panel(210, 18, 310, 160, "Domain Objects & Links", "b");
            s += card2(224, 58, 122, 44, "FaultReport", "FR-48213", "a") + arr(348, 80, 384, 80, "a");
            s += card2(388, 58, 118, 44, "PipeAsset", "PIPE-N42", "b");
            s += arr(447, 104, 447, 126, "b") + card(388, 130, 118, 34, "District: North", "b", 10.2);
            s += arr(522, 98, 554, 98, "g");
            s += card2(558, 66, 144, 64, "Typed Action", "draftWorkOrder()", "g");
            return s;
        }, "Shield prompts and UI from legacy table renames; mutate state only via validated Actions", "b"),

        /* 7. Model Calls (Token Budget Bar) */
        "fc07-token-budget": diagram("Anatomy of One Fault Desk Call: Output Tokens Cost 3-5x More", 236, () => {
            let s = note(24, 42, "INPUT (2,600 tokens @ $3/M)", "b");
            s += card(24, 54, 176, 40, "System: 800", "b") + card(206, 54, 348, 40, "Retrieved SOPs + Asset: 1,600", "p") + card(560, 54, 136, 40, "Report: 200", "a");
            s += note(24, 128, "OUTPUT (180 tokens @ $15/M — sequential & latency-dominant)", "g");
            s += card(24, 140, 210, 38, "Compact JSON: 180 tok", "g") + note(250, 163, "8,200 calls/mo -> ~$86/mo total", "w");
            return s;
        }, "Keep outputs compact JSON, set max_tokens + timeouts, and check storm TPM headroom", "a"),

        /* 8. Grounding (RAG) */
        "fc08-grounding": diagram("Grounded Triage: Retrieve Active Evidence, Cite IDs, Verify in Code", 236, () => {
            let s = card2(18, 58, 112, 54, "Fault Report", "Elm St burst", "a") + arr(132, 85, 160, 85, "a");
            s += card2(164, 58, 136, 54, "Retriever", "Active SOPs+GIS", "p") + arr(302, 85, 330, 85, "p");
            s += card2(334, 58, 116, 54, "LLM Prompt", "Chunks + [IDs]", "b") + arr(452, 85, 480, 85, "b");
            s += card2(484, 58, 108, 54, "Code Check", "Verify [IDs]", "g") + arr(594, 85, 616, 85, "g");
            s += card2(620, 30, 84, 44, "Draft", "Cited P1", "g");
            s += arr(538, 114, 616, 136, "r", "4 3") + card2(620, 116, 84, 44, "Abstain", "Manual", "r");
            return s;
        }, "Validate every returned citation ID against retrieved chunks; allow safe abstention", "g"),

        /* 9. Tools & Human Approval */
        "fc09-tool-approval": diagram("Read Tools Auto-Run; Side-Effecting Writes Pause at Human Gate", 244, () => {
            let s = card2(20, 68, 112, 54, "Assistant", "Tool Request", "b");
            s += arr(134, 82, 198, 52, "g") + card2(202, 24, 176, 52, "Read Tools (AUTO)", "lookupPipe, searchSOP", "g");
            s += arr(134, 108, 198, 136, "a") + card2(202, 112, 176, 52, "Write Tool (GATED)", "createDraftOrder", "a");
            s += arr(380, 138, 424, 138, "a") + card2(428, 112, 134, 52, "Human Gate", "Dispatcher Clicks", "p");
            s += arr(564, 138, 594, 138, "g") + card2(598, 112, 104, 52, "WorkTrack", "Order Saved", "g");
            s += card2(428, 24, 274, 52, "SCADA / Valve Control", "FORBIDDEN — never exposed", "r");
            return s;
        }, "Enforce tool policies in application code — never rely on system-prompt warnings alone", "p"),

        /* 10. Evals */
        "fc10-eval-loop": diagram("Golden-Set Evals Gate Releases on Both Overall Score and P1 Slice", 240, () => {
            let s = card2(18, 58, 134, 54, "200 Reports", "Labelled by Ines", "b") + arr(154, 85, 184, 85, "b");
            s += card2(188, 58, 128, 54, "Assistant Run", "Candidate B", "a") + arr(318, 85, 348, 85, "a");
            s += card2(352, 58, 144, 54, "Code Graders", "Priority + Schema", "p");
            s += arr(498, 72, 544, 48, "g") + card2(548, 22, 152, 48, "Overall >= 190/200", "95% accuracy bar", "g");
            s += arr(498, 98, 544, 124, "r") + card2(548, 102, 152, 48, "P1 Slice == 8/8", "100% safety bar", "r");
            return s;
        }, "Candidate B (190/200, 8/8 P1) beats Candidate A (193/200, 7/8 P1) — never average safety", "g"),

        /* 11. Identity & Permissions */
        "fc11-permissions": diagram("Filter Records by Verified Session BEFORE Data Reaches the Model", 236, () => {
            let s = card2(18, 58, 136, 54, "Verified SSO", "districts=[North]", "g") + arr(156, 85, 190, 85, "g");
            s += card2(194, 58, 162, 54, "Pre-Filter Query", "WHERE dist IN (...)", "p") + arr(358, 85, 392, 85, "p");
            s += card2(396, 58, 134, 54, "Allowed Only", "North rows only", "b") + arr(532, 85, 566, 85, "b");
            s += card2(570, 58, 132, 54, "LLM Context", "Zero East data", "g");
            s += note(194, 140, "Missing or empty session -> fail closed (0 rows)", "r");
            return s;
        }, "A model cannot leak a record that was never placed in its context window", "g"),

        /* 12. Security Review */
        "fc12-security-pack": diagram("Five Week-1 Artefacts Unlock Priya Nair's Security Sign-Off", 244, () => {
            let s = card(22, 22, 200, 34, "1. 1-Page Data-Flow Map", "b");
            s += card(22, 64, 200, 34, "2. No-Training / ZDR Proof", "b");
            s += card(22, 106, 200, 34, "3. SSO + Pre-Filtered ACL", "b");
            s += card(246, 42, 200, 34, "4. Audit Log Schema", "p");
            s += card(246, 88, 200, 34, "5. EU Residency Profile", "p");
            s += arr(448, 80, 502, 80, "g");
            s += card2(506, 46, 192, 68, "Security Sign-Off", "Priya Nair (Week 6)", "g");
            s += note(246, 152, "Never test customer data on personal API keys", "r");
            return s;
        }, "Treat Information Security as a Week-1 design partner, not a Week-10 hurdle", "p"),

        /* 13. Deployment Options */
        "fc13-deployment-options": diagram("Three Deployment Topologies: Speed vs Network Isolation", 244, () => {
            let s = panel(18, 18, 214, 162, "1. Vendor SaaS", "b");
            s += card(32, 60, 186, 32, "Kestrel Cloud", "b") + card(32, 100, 186, 32, "Fastest upgrades", "g") + mid(125, 160, "Data crosses HTTPS", "");
            s += panel(252, 18, 216, 162, "2. Customer VPC", "g");
            s += card(266, 60, 188, 32, "AWS eu-central-1", "g") + card(266, 100, 188, 32, "PrivateLink->Bedrock", "g") + mid(360, 160, "Enterprise default", "g");
            s += panel(488, 18, 214, 162, "3. Air-Gapped", "a");
            s += card(502, 60, 186, 32, "Customer GPU + vLLM", "a") + card(502, 100, 186, 32, "Zero internet egress", "a") + mid(595, 160, "Highest ops cost", "r");
            return s;
        }, "Match topology to real security policy — don't build air-gapped when PrivateLink fits", "g"),

        /* 14. Monitoring & Handover */
        "fc14-handover-stages": diagram("Watch Override Rate Live and Transfer Ownership in Four Steps", 244, () => {
            let s = note(22, 34, "LIVE SIGNALS:", "a") + card(136, 16, 126, 32, "p95 Latency", "b") + card(272, 16, 118, 32, "5xx / 429", "r") + card(400, 16, 114, 32, "Daily Cost", "a") + card(524, 16, 174, 32, "Edit/Override %", "p");
            s += note(22, 108, "4-STEP HANDOVER:", "g");
            s += card2(18, 122, 152, 48, "1. Shadow", "Lukas watches W6-8", "b") + arr(172, 146, 192, 146, "b");
            s += card2(196, 122, 158, 48, "2. Reverse-Shadow", "Lukas drives W9-10", "a") + arr(356, 146, 376, 146, "a");
            s += card2(380, 122, 152, 48, "3. Primary+Backup", "Lukas on-call W11", "p") + arr(534, 146, 554, 146, "g");
            s += card2(558, 122, 144, 48, "4. Autonomous", "30d check-in W12+", "g");
            return s;
        }, "Uptime 99.9% hides silent quality drift — alert on dispatcher override-rate spikes", "g"),

        /* 15. Economics & Stakeholders */
        "fc15-stakeholder-map": diagram("Map All Four Stakeholder Roles and Feed Weekly Metric Updates", 248, () => {
            let s = card2(24, 22, 186, 50, "Executive Sponsor", "Tom Reiner (Budget)", "g");
            s += card2(24, 108, 186, 50, "Operational Champion", "Ines Carvalho (Pain)", "b");
            s += card2(510, 22, 186, 50, "Gatekeepers", "Priya (Sec), Mirela (Proc)", "r");
            s += card2(510, 108, 186, 50, "System Owner", "Lukas Brandt (Ops)", "p");
            s += card2(268, 62, 184, 58, "FDE + Strategist", "Weekly G/A/R Brief", "a");
            s += arr(266, 78, 214, 54, "g") + arr(266, 102, 214, 126, "b") + arr(454, 78, 506, 54, "r") + arr(454, 102, 506, 126, "p");
            return s;
        }, "Qualify ARR >= 3x FDE cost; never deliver bad news for the first time in steering", "a"),

        /* 16. Field to Product */
        "fc16-field-to-product": diagram("The Rule of Three: Graduate Field Solutions into Core Product", 236, () => {
            let s = card2(20, 56, 152, 58, "1st Customer", "Adapter Layer", "a") + arr(174, 85, 206, 85, "a");
            s += card2(210, 56, 158, 58, "2nd Customer", "Config Module", "p") + arr(370, 85, 402, 85, "p");
            s += card2(406, 56, 158, 58, "3rd Customer", "Kestrel Core", "g") + arr(566, 85, 596, 85, "g");
            s += card2(600, 56, 102, 58, "Next 10", "Out of Box", "b");
            s += note(210, 142, "Put P1-P4 / High-Med-Low in JSON config, never if (customer)", "g");
            return s;
        }, "Never fork core for one customer; graduate repeated primitives on the third customer", "g"),

        /* 17. CDC, Pipelines & Writeback */
        "fc17-cdc-pipeline": diagram("WAL CDC + Schema Gate + DLQ + Optimistic-Locked Writeback", 248, () => {
            let s = card2(18, 62, 118, 52, "WorkTrack", "Postgres WAL", "b") + arr(138, 88, 166, 88, "b");
            s += card2(170, 62, 114, 52, "Debezium", "CDC Stream", "a") + arr(286, 88, 314, 88, "a");
            s += card2(318, 62, 126, 52, "Schema Gate", "Validate types", "p");
            s += arr(446, 76, 488, 50, "g") + card2(492, 22, 210, 50, "Ontology Store", "UPSERT + Optimistic Lock", "g");
            s += arr(446, 102, 488, 130, "r", "4 3") + card2(492, 108, 210, 50, "Monitored DLQ", "Bad rows + Page Lukas", "r");
            return s;
        }, "Quarantine bad rows in a monitored DLQ; guard writeback with WHERE version = $expected", "p"),

        /* 18. MCP & Authorization */
        "fc18-mcp-auth": diagram("MCP 2026-07-28 Enterprise Authorization with User-Scoped OAuth", 244, () => {
            let s = card2(18, 64, 132, 54, "Kestrel Host", "MCP Client", "b") + arr(152, 78, 214, 48, "p");
            s += card2(218, 20, 186, 48, "Entra ID / Okta", "Mints aud+scope JWT", "p");
            s += arr(152, 102, 434, 102, "a") + mid(292, 92, "Bearer user JWT (never static key)", "a");
            s += card2(438, 64, 138, 54, "MCP Server", "Check iss, aud, scope", "g") + arr(578, 91, 604, 91, "g");
            s += card2(608, 64, 94, 54, "WorkTrack", "User rows", "b");
            return s;
        }, "MCP 2026-07-28 runs statelessly on HTTP; every server validates iss, aud and user scope", "g"),

        /* 19. Safe LLM Database Queries */
        "fc19-safe-sql": diagram("Five-Layer Guardrail for Letting a Model Query a Database", 244, () => {
            let s = card2(18, 64, 114, 54, "Question", "Open faults?", "b");
            s += arr(134, 78, 186, 46, "g") + card2(190, 20, 240, 48, "Preferred: Parameterised Tool", "listOpenFaults(dist, days)", "g");
            s += arr(134, 104, 186, 134, "a", "4 3") + card2(190, 110, 150, 48, "Ad-hoc SQL", "AST SELECT only", "a") + arr(342, 134, 366, 134, "p");
            s += card2(370, 110, 150, 48, "LIMIT + 3s", "Allowlisted views", "p") + arr(522, 134, 546, 134, "g");
            s += card2(550, 110, 152, 48, "RO Replica + RLS", "Zero write / leak", "g");
            return s;
        }, "Use fixed parameterised tools for 90% of queries; layer 5 controls on ad-hoc text-to-SQL", "g"),

        /* 20. Model Choice, Caching & Cost */
        "fc20-cost-routing": diagram("Static Prefix Caching + Tiered Routing Cuts Spend by ~70%", 244, () => {
            let s = panel(18, 22, 232, 154, "Cache-Friendly Prompt", "b");
            s += card(32, 62, 204, 42, "Static Prefix (90% off)", "g");
            s += card(32, 116, 204, 42, "Dynamic Fault Report", "a");
            s += arr(252, 99, 294, 99, "p");
            s += card2(298, 70, 128, 58, "Router", "Complexity check", "p");
            s += arr(428, 84, 480, 52, "g") + card2(484, 24, 214, 52, "Fast Model (85%)", "Routine P3/P4 triage", "g");
            s += arr(428, 114, 480, 142, "a") + card2(484, 114, 214, 52, "Flagship Model (15%)", "P1 / ambiguous cases", "a");
            return s;
        }, "Put timestamps below the cache breakpoint; pin model snapshots and eval before upgrading", "g"),

        /* 21. Structured Outputs, Hybrid RAG & Context */
        "fc21-hybrid-rag": diagram("Hybrid Retrieval (BM25 + Vector + RRF) + Strict JSON Output", 244, () => {
            let s = card2(18, 66, 98, 52, "Query", "VLV-8812", "a");
            s += arr(118, 80, 162, 48, "b") + card2(166, 22, 124, 48, "BM25", "Exact IDs", "b");
            s += arr(118, 104, 162, 134, "p") + card2(166, 110, 124, 48, "Vector", "Semantics", "p");
            s += arr(292, 46, 338, 82, "b") + arr(292, 134, 338, 100, "p");
            s += card2(342, 66, 110, 52, "RRF + Rerank", "Top 3 chunks", "a") + arr(454, 92, 482, 92, "g");
            s += card2(486, 66, 216, 52, "Strict JSON Schema", "{priority, citations[]}", "g");
            return s;
        }, "BM25 catches exact pipe codes; vectors catch meaning; strict schemas stop JSON parse crashes", "b"),

        /* 22. Agent Patterns */
        "fc22-workflow-vs-agent": diagram("Pick Fixed Workflows First; Bound Open Agents with Hard Caps", 244, () => {
            let s = panel(18, 18, 330, 160, "Fixed Workflow (Default)", "g");
            s += card(32, 62, 90, 38, "GIS+SOP", "b") + arr(124, 81, 144, 81, "g") + card(148, 62, 86, 38, "Classify", "p") + arr(236, 81, 256, 81, "g") + card(260, 62, 74, 38, "Draft", "g");
            s += mid(183, 136, "Predictable latency, low cost, high reliability", "g");
            s += panel(372, 18, 330, 160, "Bounded Agent (Open-Ended Only)", "a");
            s += card(386, 62, 92, 38, "Reason", "a") + arr(480, 81, 502, 81, "a") + card(506, 62, 92, 38, "Tool", "p") + arr(600, 81, 622, 81, "r");
            s += card(626, 62, 62, 38, "Cap", "r");
            s += mid(537, 136, "Enforce maxSteps, maxTokens & timeout", "a");
            return s;
        }, "5 chained steps at 90% each = 59% end-to-end — keep fault triage a simple workflow", "a"),

        /* 23. Eval Statistics & CI Gates */
        "fc23-ci-eval-gate": diagram("CI Eval Gate Uses pass^5 on Safety Slices and Weekly Prod Feedback", 240, () => {
            let s = card2(18, 56, 114, 54, "PR Change", "Prompt/Code", "b") + arr(134, 83, 162, 83, "b");
            s += card2(166, 56, 124, 54, "Smoke Eval", "30 fast cases", "a") + arr(292, 83, 320, 83, "a");
            s += card2(324, 56, 174, 54, "Release Gate", "200 cases + P1 pass^5", "p") + arr(500, 83, 528, 83, "g");
            s += card2(532, 56, 168, 54, "Canary -> Prod", "Edits feed golden set", "g");
            s += curve("M 616 114 C 616 156, 228 156, 228 114", "g", "5 4") + mid(422, 166, "Weekly dispatcher overrides added to golden set", "g");
            return s;
        }, "pass@5 = 1 of 5 succeeds; safety slices require pass^5 = all 5 of 5 succeed", "p"),

        /* 24. OAuth 2.0, OIDC, SCIM & Access Models */
        "fc24-identity-stack": diagram("Enterprise Identity: OIDC Login, SCIM Offboarding & Policy Engine", 244, () => {
            let s = card2(18, 64, 134, 56, "Entra ID / Okta", "Corporate IdP", "b");
            s += arr(154, 78, 212, 46, "g") + card2(216, 20, 176, 48, "OIDC + Auth Code", "PKCE (RFC 9700)", "g");
            s += arr(154, 106, 212, 136, "a") + card2(216, 110, 176, 48, "SCIM 2.0 Sync", "Instant offboarding", "a");
            s += arr(394, 44, 444, 80, "g") + arr(394, 134, 444, 102, "a");
            s += card2(448, 64, 128, 56, "Policy Check", "RBAC / ABAC", "p") + arr(578, 92, 606, 92, "p");
            s += card2(610, 64, 92, 56, "API", "Allowed", "g");
            return s;
        }, "Use Auth Code + PKCE (never Implicit), SCIM for offboarding, and simplest fit access model", "b"),

        /* 25. Permission-Aware Retrieval & RLS */
        "fc25-rls-rag": diagram("Defence in Depth: Transaction-Scoped Postgres RLS + Scoped Cache", 244, () => {
            let s = card2(18, 64, 124, 54, "Request", "user=ines (N)", "b") + arr(144, 91, 174, 91, "b");
            s += card2(178, 64, 148, 54, "BEGIN; SET LOCAL", "tx-scoped claim", "p") + arr(328, 91, 358, 91, "p");
            s += card2(362, 24, 168, 48, "Postgres RLS", "Rows: North only", "g");
            s += card2(362, 106, 168, 48, "Vector Pre-Filter", "ACL: district:N", "g");
            s += arr(328, 78, 358, 48, "g") + arr(328, 104, 358, 130, "g");
            s += arr(532, 48, 566, 78, "g") + arr(532, 130, 566, 102, "g");
            s += card2(570, 64, 132, 54, "Scoped Cache", "scope::query", "a");
            return s;
        }, "Always use SET LOCAL inside a transaction on pooled connections and scope cache keys", "g"),

        /* 26. Prompt Injection & OWASP LLM 2026 */
        "fc26-injection-containment": diagram("Break the Lethal Trifecta: Contain Indirect Injection in Code", 244, () => {
            let s = card2(18, 64, 136, 54, "Untrusted Input", "\"Ignore rules...\"", "r") + arr(156, 91, 186, 91, "r");
            s += card2(190, 64, 136, 54, "Data Slot", "Isolated tags", "a") + arr(328, 91, 358, 91, "a");
            s += card2(362, 64, 128, 54, "Code Gate", "No outbound/write", "p") + arr(492, 91, 522, 91, "g");
            s += card2(526, 64, 176, 54, "Safe Draft + Alert", "Human approves", "g");
            s += note(190, 146, "OWASP LLM 2026: LLM01 Injection, LLM02 Data Leak, LLM03 Excessive Agency", "r");
            return s;
        }, "Never combine private data + untrusted input + autonomous external write in one agent", "r"),

        /* 27. Data Handling & AI Governance */
        "fc27-governance-map": diagram("Three Governance Pillars: Data Controls, NIST AI RMF & EU AI Act", 244, () => {
            let s = panel(18, 18, 214, 160, "Data Controls", "b");
            s += card(32, 60, 186, 30, "PII Redaction", "b") + card(32, 98, 186, 30, "EU Residency", "b") + card(32, 136, 186, 30, "Zero Data Ret.", "g");
            s += panel(252, 18, 216, 160, "NIST AI RMF 1.0", "p");
            s += card(266, 60, 188, 30, "Govern & Map", "p") + card(266, 98, 188, 30, "Measure (Evals)", "p") + card(266, 136, 188, 30, "Manage (HITL)", "p");
            s += panel(488, 18, 214, 160, "EU AI Act Dates", "a");
            s += card(502, 60, 186, 30, "Aug 26: Transp.", "g") + card(502, 98, 186, 30, "Dec 27: Annex III", "a") + card(502, 136, 186, 30, "Aug 28: Annex I", "a");
            return s;
        }, "No-training != Zero Data Retention; supply technical facts, let customer legal classify", "p"),

        /* 28. Kubernetes, Private Access & Air-Gapped */
        "fc28-private-k8s": diagram("Hardened Customer-VPC Kubernetes with AWS PrivateLink to Bedrock", 244, () => {
            let s = panel(18, 16, 470, 166, "Tarn Valley Water VPC (AWS eu-central-1)", "b");
            s += card2(32, 66, 108, 54, "Ingress", "Internal SSO", "b") + arr(142, 93, 170, 93, "b");
            s += card2(174, 52, 152, 82, "K8s Pod", "non-root, @sha256", "g") + arr(328, 93, 358, 93, "g");
            s += card2(362, 66, 112, 54, "PrivateLink", "VPC Endpoint", "p");
            s += arr(476, 93, 524, 93, "p");
            s += card2(528, 28, 174, 52, "AWS Bedrock", "EU Private Backbone", "g");
            s += arr(250, 136, 524, 136, "a", "4 3") + card2(528, 110, 174, 52, "Air-Gapped Alt", "Offline Bundle + vLLM", "a");
            return s;
        }, "Pin digests, run non-root, keep /readyz local, and use PrivateLink (or offline vLLM)", "g"),

        /* 29. Releases, OTel, SLOs, Overload & Incidents */
        "fc29-sre-loop": diagram("Production SRE Loop: Canary, OTel, SLO Burn, Jittered Retry", 240, () => {
            let s = card2(18, 58, 116, 54, "Canary", "1 of 4 dists", "b") + arr(136, 85, 162, 85, "b");
            s += card2(166, 58, 116, 54, "OTel Trace", "Span+Tokens", "p") + arr(284, 85, 310, 85, "p");
            s += card2(314, 58, 122, 54, "SLO Burn", "99.5% budget", "a") + arr(438, 85, 464, 85, "a");
            s += card2(468, 58, 108, 54, "1 Retry Loop", "Jitter+Cap", "r") + arr(578, 85, 600, 85, "g");
            s += card2(604, 58, 98, 54, "Postmortem", "Blameless", "g");
            return s;
        }, "Set SDK max_retries=0, retry only transient codes inside a deadline, degrade to manual", "a"),

        /* 30. FDE Hiring Loop */
        "fc30-hiring-loop": diagram("FDE Hiring Loop: Four Rounds Powered by the 5-Step Lifecycle", 244, () => {
            let s = card(20, 20, 158, 36, "1. Decomposition", "a") + card(192, 20, 158, 36, "2. Practical Code", "b");
            s += card(364, 20, 158, 36, "3. Debug / Arch", "p") + card(536, 20, 164, 36, "4. Customer Role", "g");
            s += arr(99, 58, 99, 88, "a") + arr(271, 58, 271, 88, "b") + arr(443, 58, 443, 88, "p") + arr(618, 58, 618, 88, "g");
            s += panel(20, 92, 680, 86, "5-Step Decomposition Playbook", "g");
            s += card(34, 130, 118, 34, "1. Clarify", "a", 10.2) + arr(154, 147, 168, 147, "a");
            s += card(172, 130, 118, 34, "2. Data/ACL", "b", 10.2) + arr(292, 147, 306, 147, "b");
            s += card(310, 130, 118, 34, "3. Min Arch", "p", 10.2) + arr(430, 147, 444, 147, "p");
            s += card(448, 130, 118, 34, "4. Eval/Sec", "r", 10.2) + arr(568, 147, 582, 147, "g");
            s += card(586, 130, 100, 34, "5. Handover", "g", 10.2);
            return s;
        }, "Clarify the operational decision first; show pragmatic trade-offs over buzzword complexity", "g"),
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
