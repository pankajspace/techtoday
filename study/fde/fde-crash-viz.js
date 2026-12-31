/* ==========================================================================
   TechToday - Forward Deployed Engineer Crash Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before fde-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const { VIZ, rowHTML, stackHTML, barsHTML } = api;

    /* Helper: turn a sequence of [headline, items:[[label, cls]], note] into precomputed frames */
    function registerFlow(key, title, legend, steps) {
        VIZ[key] = {
            title,
            legend,
            build() {
                return steps.map(([head, items, note]) => ({
                    stage: stackHTML(
                        rowHTML("Step", [{ t: head, c: "is-cmp" }]),
                        rowHTML("State", items.map(([label, cls]) => ({ t: label, c: cls || "" })))
                    ),
                    note,
                }));
            },
        };
    }

    /* Helper: turn a sequence of [headline, barValues, barStates, labels, note] into bar frames */
    function registerBars(key, title, legend, steps) {
        VIZ[key] = {
            title,
            legend,
            build() {
                return steps.map(([head, vals, states, labels, note]) => ({
                    stage: stackHTML(
                        rowHTML("Metric", [{ t: head, c: "is-cmp" }]),
                        barsHTML(vals, states),
                        rowHTML("Legend", labels.map((label, i) => ({ t: label, c: states[i] || "" })))
                    ),
                    note,
                }));
            },
        };
    }

    const L_FLOW = [["lg-act", "active"], ["lg-cmp", "checking"], ["lg-done", "complete"], ["lg-out", "blocked / risk"]];

    /* 1. FDE Gap Closure */
    registerFlow("fc01-gap-closure", "Closing the Last-Mile Gap for Tarn Valley Water", L_FLOW, [
        ["Step 1: Platform ships generic primitives", [["Model API", "is-done"], ["Doc Search", "is-done"], ["Tool Registry", "is-done"], ["WorkTrack Sync", ""], ["District ACL", ""], ["Approval UI", ""]], "Kestrel's core platform provides <code>Model API</code>, <code>Doc Search</code> and <code>Tool Registry</code> out of the box."],
        ["Step 2: FDE maps the customer delta", [["Model API", "is-done"], ["Doc Search", "is-done"], ["Tool Registry", "is-done"], ["WorkTrack Sync", "is-cmp"], ["District ACL", "is-cmp"], ["Approval UI", "is-cmp"]], "Subtracting platform capabilities reveals 3 customer-specific gaps needed for Fault Desk production."],
        ["Step 3: Build WorkTrack connector", [["Model API", "is-done"], ["Doc Search", "is-done"], ["Tool Registry", "is-done"], ["WorkTrack Sync", "is-act"], ["District ACL", ""], ["Approval UI", ""]], "The FDE connects to WorkTrack's read replica with watermark sync and normalises legacy pipe IDs."],
        ["Step 4: Enforce district permissions", [["Model API", "is-done"], ["Doc Search", "is-done"], ["Tool Registry", "is-done"], ["WorkTrack Sync", "is-done"], ["District ACL", "is-act"], ["Approval UI", ""]], "Pre-filtering ensures North dispatchers only retrieve North records before the LLM runs."],
        ["Step 5: Ship human-approved draft UI", [["Model API", "is-done"], ["Doc Search", "is-done"], ["Tool Registry", "is-done"], ["WorkTrack Sync", "is-done"], ["District ACL", "is-done"], ["Approval UI", "is-act"]], "Dispatchers see cited P1-P4 priority proposals and click Approve to draft WorkTrack orders."],
        ["Step 6: Outcome live & owned by customer", [["Model API", "is-done"], ["Doc Search", "is-done"], ["Tool Registry", "is-done"], ["WorkTrack Sync", "is-done"], ["District ACL", "is-done"], ["Approval UI", "is-done"]], "<b>Conclusion.</b> An FDE (Delta) ships the exact customer-specific integration needed to move triage from <code>6 min</code> to <code>2 min</code>."],
    ]);

    /* 2. Engagement Gate Check */
    registerFlow("fc02-gate-check", "Evaluating Candidate A vs Candidate B at the Week-10 Gate", L_FLOW, [
        ["Gate rules locked on Week 1", [["Overall >= 190/200", "is-cmp"], ["P1 Recall == 8/8", "is-cmp"], ["Security Signed", "is-cmp"], ["Owner: Lukas", "is-cmp"]], "Tom Reiner, Ines Carvalho and Priya Nair agreed on four objective go-live gates."],
        ["Testing Candidate A: overall score", [["193 / 200 (96.5%)", "is-done"], ["P1 Recall == ?", "is-cmp"], ["Security Signed", "is-done"], ["Owner: Lukas", "is-done"]], "Candidate A clears the headline accuracy bar at <code>193/200</code>."],
        ["Testing Candidate A: P1 safety slice", [["193 / 200 (96.5%)", "is-done"], ["7 / 8 P1 MISSED", "is-out"], ["Security Signed", "is-done"], ["Owner: Lukas", "is-done"]], "Candidate A misses 1 of 8 P1 burst-main emergencies — the gate returns <code>BLOCK</code>."],
        ["Testing Candidate B: overall score", [["190 / 200 (95.0%)", "is-act"], ["P1 Recall == ?", "is-cmp"], ["Security Signed", "is-done"], ["Owner: Lukas", "is-done"]], "Candidate B has a slightly lower headline average (<code>190/200</code>), right on the 95% bar."],
        ["Testing Candidate B: P1 safety slice", [["190 / 200 (95.0%)", "is-done"], ["8 / 8 P1 PASS", "is-done"], ["Security Signed", "is-done"], ["Owner: Lukas", "is-done"]], "Candidate B catches every single P1 emergency (<code>8/8</code>)."],
        ["Week-11 Go-Live Decision", [["Candidate A: BLOCK", "is-out"], ["Candidate B: SHIP", "is-done"], ["North Canary Live", "is-done"], ["Handover W12", "is-done"]], "<b>Conclusion.</b> Never average away safety-critical slices; Candidate B ships because it passes every hard gate."],
    ]);

    /* 3. Discovery Time Audit */
    registerBars("fc03-time-audit", "Dispatcher Triage Time Audit (Minutes per Report)", [["lg-act", "bottleneck"], ["lg-cmp", "current"], ["lg-done", "after assistant"]], [
        ["Baseline: 6.0 min total per fault report", [12, 57, 31], { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp" }, ["Read 0.7m", "Lookup 3.4m", "Draft 1.9m"], "Shadowing dispatchers shows <code>6.0 min</code> per report across 1,900 weekly faults."],
        ["Spot the bottleneck: cross-system lookup", [12, 57, 31], { 0: "is-cmp", 1: "is-act", 2: "is-cmp" }, ["Read 0.7m", "Lookup 3.4m", "Draft 1.9m"], "<code>3.4 min</code> (57% of total time) is spent hunting across PipeGIS, WorkTrack and PDF manuals."],
        ["Rejected idea: generic procedure chatbot", [12, 48, 31], { 0: "is-cmp", 1: "is-out", 2: "is-cmp" }, ["Read 0.7m", "Chat 2.9m", "Draft 1.9m"], "A standalone chatbot still forces manual copy-paste and barely moves total triage time (<code>5.5 min</code>)."],
        ["Grounded lookup inside WorkTrack", [12, 7, 31], { 0: "is-cmp", 1: "is-done", 2: "is-act" }, ["Read 0.7m", "Auto 0.4m", "Draft 1.9m"], "Auto-fetching PipeGIS + active SOPs drops lookup from <code>3.4 min</code> to <code>0.4 min</code>."],
        ["Pre-filled work order draft for approval", [12, 7, 15], { 0: "is-done", 1: "is-done", 2: "is-done" }, ["Read 0.7m", "Auto 0.4m", "Review 0.9m"], "Pre-filling the WorkTrack draft cuts form entry to <code>0.9 min</code> of human verification."],
        ["Result: 6.0 min -> 2.0 min (~127 h/week saved)", [33, 67], { 0: "is-done", 1: "is-act" }, ["New 2.0m", "Saved 4.0m"], "<b>Conclusion.</b> Shadowing operators turned a vague chatbot ask into <code>~127 hours/week</code> of real time saved."],
    ]);

    /* 4. Scope Creep Protection */
    registerFlow("fc04-scope-creep", "Protecting the 12-Week Pilot from Week-4 Scope Creep", L_FLOW, [
        ["Week 2: Signed 1-page scope contract", [["Priority P1-P4", "is-done"], ["Draft Work Order", "is-done"], ["North District", "is-done"], ["Go-Live W11", "is-done"]], "All 6 scope slots are locked in writing with Tom Reiner and Ines Carvalho."],
        ["Week 2: Real-data tracer-bullet demo", [["Real Reports", "is-act"], ["PipeGIS Match", "is-act"], ["Cited SOP", "is-act"], ["Missing: Auth/Evals", "is-cmp"]], "Demoing on Tuesday's ugly real fault reports builds trust while clearly flagging what remains."],
        ["Week 4: New request arrives — Billing complaints", [["Priority P1-P4", "is-done"], ["Draft Work Order", "is-done"], ["Billing (+4 wks)", "is-out"], ["Go-Live W11", "is-cmp"]], "Adding billing requires a new connector, new eval set and new security review (+4 weeks)."],
        ["Assess trade-off openly in writing", [["Option A: Slip W15", "is-out"], ["Option B: Phase 2", "is-act"], ["Protect W11 Gate", "is-cmp"]], "Never silently absorb creep or say a flat no — show the exact schedule cost."],
        ["Sponsor approves Phase 2 backlog", [["Pilot Core (W11)", "is-done"], ["Billing -> Phase 2", "is-done"], ["Scope Intact", "is-done"]], "Tom Reiner agrees to ship Fault Desk on time and revisit billing after conversion."],
        ["Pilot converts to €600k annual licence", [["6m -> 2m Hit", "is-done"], ["8/8 P1 Hit", "is-done"], ["Phase 2 Funded", "is-done"]], "<b>Conclusion.</b> A written Out-of-Scope list protects the pilot deadline and turns extra asks into expansion revenue."],
    ]);

    /* 5. Idempotent Sync */
    registerFlow("fc05-idempotent-sync", "Handling a Network Drop Without Creating Duplicate Work Orders", L_FLOW, [
        ["Step 1: Dispatcher approves FR-48213", [["Key: FR-48213-v1", "is-act"], ["POST /work-orders", "is-cmp"], ["WorkTrack DB", ""]], "The assistant attaches deterministic idempotency key <code>FR-48213-v1</code> to the POST request."],
        ["Step 2: WorkTrack commits WO-101", [["Key: FR-48213-v1", "is-done"], ["WO-101 Saved", "is-done"], ["HTTP 201 Sent", "is-act"]], "WorkTrack stores <code>(FR-48213-v1 -> WO-101)</code> in its unique ledger and sends HTTP 201."],
        ["Step 3: Network drops before response arrives", [["Key: FR-48213-v1", "is-cmp"], ["WO-101 Saved", "is-done"], ["Timeout!", "is-out"]], "The assistant times out and does not know whether WorkTrack created the order."],
        ["Step 4: Assistant retries with SAME key", [["Retry: FR-48213-v1", "is-act"], ["Ledger Lookup", "is-cmp"], ["WO-101 Exists", "is-done"]], "WorkTrack checks the unique key column and sees <code>FR-48213-v1</code> already mapped to <code>WO-101</code>."],
        ["Step 5: WorkTrack returns existing WO-101", [["No Duplicate", "is-done"], ["Return WO-101", "is-done"], ["1 Crew Only", "is-done"]], "Instead of creating <code>WO-102</code>, WorkTrack replays the stored result for <code>WO-101</code>."],
        ["Sync state consistent", [["Watermark Updated", "is-done"], ["At-Most-Once Write", "is-done"], ["Zero Duplicate Crews", "is-done"]], "<b>Conclusion.</b> Deterministic idempotency keys make network retries safe for every customer writeback."],
    ]);

    /* 6. Object Graph Traversal */
    registerFlow("fc06-object-graph", "Resolving Legacy Tables Through Canonical Objects & Links", L_FLOW, [
        ["Raw legacy rows arrive", [["WorkTrack: N-0042", "is-out"], ["PipeGIS: PIPE-N42", "is-cmp"], ["PDF: SOP-12", "is-cmp"]], "Two source systems use different ID formats for the exact same 300mm trunk main."],
        ["Normalise to canonical PipeAsset ID", [["Crosswalk Rule", "is-act"], ["ID: PIPE-N42", "is-done"], ["Diameter: 300mm", "is-done"]], "The mapping layer resolves <code>N-0042</code> -> <code>PIPE-N42</code> once at ingestion."],
        ["Traverse Link: FaultReport -> PipeAsset", [["FR-48213", "is-done"], ["affects ->", "is-act"], ["PIPE-N42 (300mm)", "is-act"]], "Typed links give the assistant exact asset specs without fragile ad-hoc SQL joins."],
        ["Traverse Link: PipeAsset -> District", [["PIPE-N42", "is-done"], ["belongs_to ->", "is-act"], ["District: North", "is-done"]], "District membership is resolved deterministically for permission and crew routing."],
        ["Invoke validated Action: draftWorkOrder", [["Validate P1-P4", "is-cmp"], ["Asset Exists", "is-done"], ["DRAFT WO-101", "is-act"]], "The Action enforces enum and business invariants before touching WorkTrack."],
        ["Clean separation from schema churn", [["Legacy Isolated", "is-done"], ["Canonical Model", "is-done"], ["Safe Action", "is-done"]], "<b>Conclusion.</b> Objects, Links and Actions give both dispatchers and models one stable vocabulary."],
    ]);

    /* 7. Cost Meter */
    registerBars("fc07-cost-meter", "Storm Traffic TPM Check (Limit: 30,000 TPM)", [["lg-act", "over limit"], ["lg-cmp", "near limit"], ["lg-done", "safe"]], [
        ["Normal shift: 2 req/min × 2,600 tok = 5,200 TPM", [17, 100], { 0: "is-done", 1: "is-cmp" }, ["Normal 5.2k", "Limit 30k"], "On a quiet day, usage sits comfortably at <code>17%</code> of the 30,000 TPM quota."],
        ["Storm hits: 8 req/min × 6,000 bloated tok = 48,000 TPM", [100, 62], { 0: "is-out", 1: "is-cmp" }, ["Storm 48k!", "Limit 30k"], "Unbounded prompt context pushes storm traffic to <code>48,000 TPM</code> -> HTTP 429 throttling."],
        ["Fix 1: Trim redundant prompt text (-1,400 tok)", [85, 70], { 0: "is-act", 1: "is-cmp" }, ["36.8k TPM", "Limit 30k"], "Cutting boilerplate drops per-call input to <code>4,600</code> tokens, still above 30,000 TPM."],
        ["Fix 2: Top-3 chunks only (2,600 tok/call)", [69, 100], { 0: "is-done", 1: "is-cmp" }, ["20.8k TPM", "Limit 30k"], "Retrieving only the top 3 SOP chunks cuts storm load to <code>20,800 TPM</code> — safely under 30,000."],
        ["Fix 3: Cap max_tokens=250 for compact JSON", [69, 15], { 0: "is-done", 1: "is-done" }, ["In 20.8k", "Out 1.4k"], "Compact JSON output cuts both latency and the 5× output token cost."],
        ["Storm survived with 31% headroom", [69, 31], { 0: "is-done", 1: "is-done" }, ["Used 69%", "Headroom 31%"], "<b>Conclusion.</b> Always calculate peak storm TPM and cap input + output tokens before go-live."],
    ]);

    /* 8. RAG Citation Verification */
    registerFlow("fc08-rag-citation", "Grounding & Code-Level Citation Verification", L_FLOW, [
        ["Incoming fault report", [["FR-48213: Burst Elm St", "is-act"], ["Pipe: PIPE-N42", "is-cmp"]], "The report mentions water gushing near a 300mm main."],
        ["Filter to active SOPs only", [["SOP-12 (2023)", "is-out"], ["SOP-12 (2026)", "is-done"], ["PIPE-N42", "is-done"]], "Archived 2023 procedures are excluded so stale rules never enter the prompt."],
        ["Inject chunks with explicit IDs", [["[SOP-12-2026]", "is-act"], ["[PIPE-N42]", "is-act"], ["Prompt Built", "is-cmp"]], "The model is instructed to cite exact chunk IDs or abstain if evidence is missing."],
        ["Case A: Model hallucinates [SOP-99]", [["Priority: P1", "is-cmp"], ["Cite: [SOP-99]", "is-out"], ["Code Check: REJECT", "is-out"]], "Application code verifies every citation against retrieved IDs and blocks <code>SOP-99</code>."],
        ["Case B: Valid grounded citations", [["Priority: P1", "is-done"], ["[SOP-12-2026]", "is-done"], ["[PIPE-N42]", "is-done"]], "Both citation IDs exist in the retrieved set -> passed to dispatcher UI."],
        ["Dispatcher verifies in 10 seconds", [["Clickable [SOP-12]", "is-done"], ["Abstain Fallback", "is-done"], ["Zero Ungrounded Claims", "is-done"]], "<b>Conclusion.</b> Grounding requires active-doc filtering, code-verified citations and an explicit abstain path."],
    ]);

    /* 9. Tool Approval Gate */
    registerFlow("fc09-approval-gate", "Enforcing Three-Tier Tool Policy in Code", L_FLOW, [
        ["Model requests Tool 1: getAssetHistory", [["getAssetHistory", "is-act"], ["Policy: AUTO", "is-done"], ["Result Returned", "is-done"]], "Read-only lookup executes immediately without interrupting the dispatcher."],
        ["Model requests Tool 2: searchProcedures", [["searchProcedures", "is-act"], ["Policy: AUTO", "is-done"], ["SOP-12 Returned", "is-done"]], "Second read-only lookup completes automatically inside the step budget."],
        ["Model requests Tool 3: createWorkOrder", [["createWorkOrder", "is-cmp"], ["Policy: GATED", "is-act"], ["Status: PENDING", "is-act"]], "Because creating a work order mutates WorkTrack, code pauses execution and shows a Draft."],
        ["Dispatcher reviews draft & citations", [["Priority: P1", "is-done"], ["Cite: SOP-12", "is-done"], ["Human Clicks Approve", "is-act"]], "Ines's dispatcher verifies the pipe and priority and clicks Approve."],
        ["Code executes WorkTrack writeback", [["Approved=true", "is-done"], ["WO-101 Created", "is-done"], ["Audit Logged", "is-done"]], "Only after human approval does the backend commit <code>WO-101</code>."],
        ["SCADA valve tool never exposed", [["shutOffMainValve", "is-out"], ["FORBIDDEN", "is-out"], ["Code Holds Power", "is-done"]], "<b>Conclusion.</b> Read tools auto-run, business writes pause for humans, and physical safety controls stay disconnected."],
    ]);

    /* 10. Eval Slices */
    registerFlow("fc10-eval-slices", "Running the 200-Case Golden Set & Slice Graders", L_FLOW, [
        ["Load 200 labelled Tarn Valley Water reports", [["192 Routine P2-P4", "is-cmp"], ["8 Critical P1", "is-act"]], "Senior dispatchers labelled every case with expected priority, pipe ID and SOP citation."],
        ["Run deterministic graders on every output", [["JSON Valid?", "is-done"], ["Cite Valid?", "is-done"], ["Priority Match?", "is-act"]], "Code graders run fast and deterministically before any LLM judge is needed."],
        ["Check for API errors / crashes", [["Timeout on G-019", "is-out"], ["Mark NOT_MEASURED", "is-out"]], "A crashed trial is never skipped or counted as a pass — it blocks the run."],
        ["Compute overall accuracy", [["191 / 200 (95.5%)", "is-done"], ["Bar: >= 190/200", "is-done"]], "Overall accuracy clears the 95% threshold."],
        ["Compute P1 emergency slice recall", [["8 / 8 P1 (100%)", "is-done"], ["Bar: 8/8 P1", "is-done"]], "All 8 P1 emergencies pass without a single downgrade to P2-P4."],
        ["Release gate cleared", [["Overall PASS", "is-done"], ["P1 Slice PASS", "is-done"], ["Ready for Canary", "is-done"]], "<b>Conclusion.</b> Automated golden-set evals turn subjective prompt debates into hard release gates."],
    ]);

    /* 11. ACL Pre-Filtering */
    registerFlow("fc11-acl-filter", "Pre-Filtering Customer Records Before the Model Sees Them", L_FLOW, [
        ["Dispatcher Ines logs in via SSO", [["Verified JWT", "is-done"], ["districts=[North]", "is-act"]], "Backend extracts <code>districts=[North]</code> strictly from the verified session token."],
        ["Anti-pattern: post-filter after top-10", [["Fetch All Top-10", "is-out"], ["East Rows Leak/Drop", "is-out"]], "Fetching globally risks leaking East rows to the prompt or returning 0 results after filtering."],
        ["Correct pattern: pre-filter inside query", [["WHERE dist='North'", "is-act"], ["FR-1 (North)", "is-done"], ["FR-2 (East) Excluded", "is-out"]], "The database/vector index excludes East rows before ranking top-K."],
        ["Build LLM context from allowed rows only", [["FR-1 (North)", "is-done"], ["East Count: 0", "is-done"], ["LLM Call Safe", "is-act"]], "Even if prompt-injected, the model cannot leak records it never received."],
        ["Missing session test -> fail closed", [["session = null", "is-out"], ["Return [] (0 rows)", "is-done"]], "If claims are missing or expired, access fails closed with zero rows."],
        ["Zero cross-district leaks", [["Verified Session", "is-done"], ["Pre-Filtered", "is-done"], ["Fail Closed", "is-done"]], "<b>Conclusion.</b> Filter permissions in the database/search layer before data ever enters the LLM prompt."],
    ]);

    /* 12. Security Review Checklist */
    registerFlow("fc12-review-checklist", "Clearing Priya Nair's 5-Artefact Security Review in Week 1", L_FLOW, [
        ["Artefact 1: 1-page data-flow diagram", [["Data-Flow Map", "is-done"], ["Zero-Training", ""], ["SSO/RBAC", ""], ["Audit Log", ""], ["EU Residency", ""]], "Shows every network hop, TLS encryption and PII boundary on one page."],
        ["Artefact 2: Contractual no-training & ZDR", [["Data-Flow Map", "is-done"], ["Zero-Training", "is-done"], ["SSO/RBAC", ""], ["Audit Log", ""], ["EU Residency", ""]], "Proves enterprise API / Bedrock terms prohibit training on Tarn Valley Water prompts."],
        ["Artefact 3: SSO/OIDC + pre-filtered ACLs", [["Data-Flow Map", "is-done"], ["Zero-Training", "is-done"], ["SSO/RBAC", "is-done"], ["Audit Log", ""], ["EU Residency", ""]], "Documents verified session claims and fail-closed district isolation."],
        ["Artefact 4: Immutable audit log schema", [["Data-Flow Map", "is-done"], ["Zero-Training", "is-done"], ["SSO/RBAC", "is-done"], ["Audit Log", "is-done"], ["EU Residency", ""]], "Records who queried, which tools ran, and who approved each work order."],
        ["Artefact 5: EU region pinned (eu-central-1)", [["Data-Flow Map", "is-done"], ["Zero-Training", "is-done"], ["SSO/RBAC", "is-done"], ["Audit Log", "is-done"], ["EU Residency", "is-done"]], "Verifies Bedrock EU inference profile so fault reports stay inside the EU."],
        ["Priya Nair signs off by Week 6", [["All 5 Verified", "is-done"], ["Zero Week-10 Stall", "is-done"], ["Pilot Cleared", "is-done"]], "<b>Conclusion.</b> Bringing concrete engineering artefacts in Week 1 turns security into an ally."],
    ]);

    /* 13. Deployment Topology Picker */
    registerFlow("fc13-topology-picker", "Choosing SaaS vs Customer VPC vs Air-Gapped On-Prem", L_FLOW, [
        ["Check Constraint 1: Is outbound internet allowed?", [["Internet Allowed?", "is-cmp"], ["SaaS", ""], ["Customer VPC", ""], ["Air-Gapped", ""]], "If outbound internet is physically forbidden, only Air-Gapped On-Prem with local GPUs works."],
        ["Internet = Yes -> Check Constraint 2: Data may leave VPC?", [["Internet: Yes", "is-done"], ["Leave VPC?", "is-cmp"], ["Air-Gapped", "is-out"]], "Tarn Valley Water forbids fault reports from traversing the public internet."],
        ["Evaluate Vendor SaaS -> Blocked by policy", [["Vendor SaaS", "is-out"], ["Public Internet", "is-out"], ["Rejected by Priya", "is-out"]], "Multi-tenant SaaS is fastest to upgrade, but fails the no-public-internet rule."],
        ["Evaluate Customer VPC + PrivateLink", [["AWS eu-central-1", "is-act"], ["PrivateLink -> Bedrock", "is-act"], ["0 GPUs Managed", "is-done"]], "Traffic stays on AWS's private backbone inside Tarn Valley Water's VPC."],
        ["Confirm shared responsibility split", [["Customer: VPC/IAM", "is-done"], ["Kestrel: App/Helm", "is-done"], ["Signed Off", "is-done"]], "Write down who owns patches, TLS certs and Kubernetes upgrades before launch."],
        ["Topology selected: Customer VPC / BYOC", [["EU Private Backbone", "is-done"], ["Low Ops Overhead", "is-done"], ["Priya Approved", "is-done"]], "<b>Conclusion.</b> Pick the simplest topology that meets real security boundaries — Customer VPC fits Tarn Valley Water."],
    ]);

    /* 14. Drift Watch & Handover */
    registerBars("fc14-drift-watch", "Catching Silent Quality Drift via Dispatcher Override Rate (%)", [["lg-done", "healthy"], ["lg-cmp", "warning"], ["lg-act", "alert"]], [
        ["Week 11 Launch: 7% override rate (healthy)", [7, 100], { 0: "is-done", 1: "is-done" }, ["Overrides 7%", "Uptime 99.9%"], "Uptime is <code>99.9%</code> and dispatchers accept <code>93%</code> of drafts without priority changes."],
        ["Week 12 Handover: Lukas owns alerts (8% overrides)", [8, 100], { 0: "is-done", 1: "is-done" }, ["Overrides 8%", "Uptime 99.9%"], "Lukas Brandt completes the 4-step transfer and owns the dashboard and runbooks."],
        ["Week 13: PipeGIS silently changes unit mm -> cm", [13, 100], { 0: "is-cmp", 1: "is-done" }, ["Overrides 13%", "Uptime 99.9%"], "API still returns HTTP 200, so infra alerts stay green while override rate crosses warning threshold."],
        ["Week 14: Override rate spikes to 19% -> ALERT!", [19, 100], { 0: "is-out", 1: "is-done" }, ["Overrides 19%!", "Uptime 99.9%"], "Quality-drift alert pages Lukas's team alias even though uptime is still <code>99.9%</code>."],
        ["Lukas follows runbook & fixes unit parser", [19, 9], { 0: "is-out", 1: "is-act" }, ["Before 19%", "After Fix 9%"], "Lukas inspects edited reports, patches the PipeGIS unit mapping and reruns the golden set."],
        ["Week 15: Back to 7% without FDE intervention", [7, 100], { 0: "is-done", 1: "is-done" }, ["Overrides 7%", "Owner: Lukas"], "<b>Conclusion.</b> Alerting on override rate + 4-step handover prevents silent rot after the FDE exits."],
    ]);

    /* 15. Pilot ROI & Qualification */
    registerFlow("fc15-pilot-roi", "Qualifying an FDE Engagement on Economics & Stakeholders", L_FLOW, [
        ["Check 1: Pain magnitude", [["127 h/wk saved", "is-done"], ["Sponsor?", ""], ["Data Ready?", ""], ["ARR >= 3x Cost?", ""]], "Saving ~3 FTEs of dispatcher time gives Tom Reiner a clear business case."],
        ["Check 2: Executive sponsor authority", [["127 h/wk saved", "is-done"], ["Tom Reiner (VP)", "is-done"], ["Data Ready?", ""], ["ARR >= 3x Cost?", ""]], "Tom can unblock IT, security and procurement — not an isolated innovation lab."],
        ["Check 3: Data readiness", [["127 h/wk saved", "is-done"], ["Tom Reiner (VP)", "is-done"], ["WorkTrack+GIS", "is-done"], ["ARR >= 3x Cost?", ""]], "Historical fault reports and SOPs already exist in digital form."],
        ["Check 4: Unit economics (€600k ARR vs €90k FDE cost)", [["Pilot: €180k", "is-done"], ["FDE Cost: €90k", "is-cmp"], ["ARR: €600k (6.7x)", "is-done"]], "Payback is just <code>1.8 months</code> of annual licence; clears the 3× ARR bar easily."],
        ["Weekly G/A/R status brief to all 4 roles", [["Sponsor: Tom", "is-done"], ["Champion: Ines", "is-done"], ["Gatekeeper: Priya", "is-done"], ["Owner: Lukas", "is-done"]], "No surprises in steering — every blocker has a named owner and target date."],
        ["Decision: GO — Deploy FDE + Strategist", [["High ROI", "is-done"], ["Aligned Team", "is-done"], ["€600k Path Clear", "is-done"]], "<b>Conclusion.</b> Qualify pain, sponsor power, data and 3× ARR economics before putting an FDE on site."],
    ]);

    /* 16. Field-to-Product Graduation Ladder */
    registerFlow("fc16-graduation-ladder", "The Rule of Three: From Custom Adapter to Kestrel Core", L_FLOW, [
        ["Customer 1 (Tarn Valley Water): Needs P1-P4 approval", [["Adapter Layer", "is-act"], ["Config Module", ""], ["Kestrel Core", ""]], "Build cleanly in the customer adapter layer — do not prematurely abstract for Customer 1."],
        ["Anti-pattern rejected: if (customer === 'tarn_valley')", [["Core Fork / if()", "is-out"], ["Tech Debt Trap", "is-out"]], "Never leak customer names into shared core code or fork the repo."],
        ["Customer 2 (Nord Heat): Needs High/Med/Low approval", [["Adapter Layer", "is-done"], ["Config Module", "is-act"], ["Kestrel Core", ""]], "Extract a configurable approval component driven by tenant JSON (<code>levels</code>, <code>urgent</code>)."],
        ["Customer 3 (Metro Rail): Needs Sev1-Sev4 approval", [["Adapter Layer", "is-done"], ["Config Module", "is-done"], ["Kestrel Core", "is-act"]], "Three customers hit the same need -> write a crisp product brief for Core Engineering."],
        ["Core team ships native Approval Queue", [["Core Owns Maint.", "is-done"], ["Zero Custom Code", "is-done"], ["All 3 Migrated", "is-done"]], "Devs harden and maintain it; FDEs delete custom glue."],
        ["Flywheel compounds for Customers 4..20", [["Faster Pilots", "is-done"], ["Higher Margin", "is-done"], ["Stronger Product", "is-done"]], "<b>Conclusion.</b> Rule of Three (1 custom, 2 configurable, 3 core product) turns field pain into durable product moat."],
    ]);

    /* 17. CDC & Optimistic-Locked Writeback */
    registerFlow("fc17-cdc-writeback", "WAL CDC Ingestion, DLQ Quarantine & Optimistic Writeback", L_FLOW, [
        ["Row updated in WorkTrack Postgres", [["Postgres WAL", "is-act"], ["Debezium CDC", "is-cmp"], ["Schema Gate", ""]], "Debezium tails the Write-Ahead Log with near-zero load on WorkTrack."],
        ["Valid event passes schema contract", [["diameter_mm: 300", "is-done"], ["UPSERT Ontology", "is-done"], ["Fresh in < 5s", "is-done"]], "Clean events upsert idempotently by canonical key within seconds."],
        ["Schema drift arrives (renamed column -> invalid)", [["diameter_mm: missing", "is-out"], ["Route to DLQ", "is-act"], ["Live Store Safe", "is-done"]], "Malformed rows go to the monitored DLQ without overwriting good data."],
        ["Dispatcher 1 approves WO-101 (version=3)", [["WHERE v=3 -> v=4", "is-done"], ["Priority -> P1", "is-done"]], "Optimistic lock succeeds and increments <code>version</code> from 3 to 4."],
        ["Dispatcher 2 submits stale edit (version=3)", [["WHERE v=3 FAIL", "is-out"], ["409 CONFLICT", "is-out"], ["Reload Latest", "is-act"]], "Stale write is rejected instead of silently overwriting Dispatcher 1's P1 upgrade."],
        ["Resilient bidirectional sync", [["< 5s Freshness", "is-done"], ["Monitored DLQ", "is-done"], ["No Lost Updates", "is-done"]], "<b>Conclusion.</b> Pair WAL CDC + schema gates/DLQ with optimistic locking on every writeback."],
    ]);

    /* 18. MCP 2026-07-28 Handshake */
    registerFlow("fc18-mcp-handshake", "MCP 2026-07-28 Stateless Request & OAuth Token Validation", L_FLOW, [
        ["Step 1: Host discovers WorkTrack MCP server", [["Kestrel Host", "is-act"], ["MCP 2026-07-28", "is-cmp"], ["Stateless HTTP", "is-done"]], "Stateless HTTP core scales cleanly across Kubernetes replicas with no sticky sessions."],
        ["Step 2: User authenticates with Entra ID", [["Entra ID (IdP)", "is-act"], ["iss + aud + scope", "is-done"]], "IdP mints a short-lived JWT scoped to <code>aud=mcp-worktrack</code> and <code>worktrack:read</code>."],
        ["Step 3: Check wrong-audience token (confused deputy)", [["aud=mcp-pipegis", "is-out"], ["403 wrong_audience", "is-out"]], "MCP server rejects any token minted for a different resource server."],
        ["Step 4: Check insufficient scope", [["scope: read only", "is-cmp"], ["Call write tool", "is-out"], ["403 Denied", "is-out"]], "Read-only token cannot invoke a write tool on the MCP server."],
        ["Step 5: Valid token executes lookup_pipe", [["iss OK, aud OK", "is-done"], ["scope: read OK", "is-done"], ["200 ALLOWED", "is-done"]], "Server verifies all three claims and queries WorkTrack as that user."],
        ["One audited MCP server serves many apps", [["No Static Keys", "is-done"], ["RFC 9207 Hardened", "is-done"], ["Reusable Tool", "is-done"]], "<b>Conclusion.</b> Secure every remote MCP server as an OAuth 2.0 Resource Server checking <code>iss</code>, <code>aud</code> and <code>scope</code>."],
    ]);

    /* 19. SQL Guard */
    registerFlow("fc19-sql-guard", "Five-Layer Guardrail Stopping Unsafe Model SQL", L_FLOW, [
        ["Incoming LLM-generated SQL query", [["SELECT ...; DROP", "is-out"], ["AST Parser", "is-cmp"], ["RO Replica + RLS", ""]], "An indirect prompt injection tries to append <code>DROP TABLE work_orders</code>."],
        ["Layer 1: AST Parser checks statement type", [["Multi-statement", "is-out"], ["DROP Detected", "is-out"], ["BLOCKED!", "is-out"]], "AST parser rejects anything other than a single read-only <code>SELECT</code>."],
        ["Clean SELECT arrives on restricted table", [["FROM users_pii", "is-out"], ["Allowlist Check", "is-cmp"], ["BLOCKED!", "is-out"]], "Layer 2 rejects any table not in <code>[v_fault_reports, v_pipe_assets]</code>."],
        ["Valid SELECT on v_fault_reports (no LIMIT)", [["v_fault_reports", "is-done"], ["Inject LIMIT 100", "is-act"], ["Set timeout=3s", "is-act"]], "Layers 3 & 4 enforce a 100-row ceiling and 3-second statement timeout."],
        ["Layer 5: Execute on Read Replica with RLS", [["RO DB Role", "is-done"], ["RLS: North only", "is-done"], ["Safe Rows Returned", "is-done"]], "Database-level read-only role and RLS enforce isolation even if app code has a bug."],
        ["Prefer parameterised tools for daily queries", [["90% Fixed Tools", "is-done"], ["10% Guarded SQL", "is-done"]], "<b>Conclusion.</b> Use parameterised tools first; when ad-hoc SQL is required, layer all five database and parser controls."],
    ]);

    /* 20. Prompt Cache Savings */
    registerBars("fc20-cache-savings", "Monthly Input Cost ($): Uncached vs Static-Prefix Cached", [["lg-out", "uncached"], ["lg-act", "busted cache"], ["lg-done", "cached"]], [
        ["Uncached baseline: 2,600 tok × 8,200 calls = $63.96/mo", [100, 100], { 0: "is-out", 1: "is-cmp" }, ["Uncached $64", "2,600 tok"], "Paying full input price on the repeated 2,000-token system prompt every call."],
        ["Mistake: Timestamp on line 1 busts cache (0% hits)", [100, 0], { 0: "is-out", 1: "is-out" }, ["Still $64", "0% Hits"], "Putting <code>Date.now()</code> at the top invalidates the prefix on every single request."],
        ["Fix: Move timestamp below static 2,000-token prefix", [100, 90], { 0: "is-cmp", 1: "is-done" }, ["Prefix Stable", "90% Discount"], "Static rules + schemas sit first; dynamic fault report sits at the bottom."],
        ["Cached cost drops to $19.68/mo (-69% input spend)", [100, 31], { 0: "is-out", 1: "is-done" }, ["Before $64", "Cached $19.7"], "Static prefix costs 10% of normal price; only the 600-token report pays full rate."],
        ["Add tiered routing: 85% fast model, 15% flagship", [31, 16], { 0: "is-cmp", 1: "is-done" }, ["Cached $19.7", "+Routing $10"], "Routing routine P3/P4 reports to a smaller model halves spend again."],
        ["Pin model snapshots & eval before any upgrade", [16, 100], { 0: "is-done", 1: "is-done" }, ["Low Cost", "Eval-Locked"], "<b>Conclusion.</b> Static-prefix caching + tiered routing slashes production AI cost by >70% without losing accuracy."],
    ]);

    /* 21. RRF Hybrid Fusion */
    registerFlow("fc21-rrf-fusion", "Reciprocal Rank Fusion (BM25 + Vector) + Reranking", L_FLOW, [
        ["Query: 'Leak near VLV-8812 on Elm St'", [["BM25 Search", "is-act"], ["Vector Search", "is-act"]], "Run exact keyword search and semantic vector search in parallel."],
        ["BM25 ranks exact IDs first", [["#1 PIPE-N42", "is-done"], ["#2 SOP-12", "is-cmp"], ["#3 SOP-04", ""]], "BM25 nails exact alphanumeric pipe and valve codes."],
        ["Vector ranks semantic meaning first", [["#1 SOP-12", "is-done"], ["#2 SOP-08", "is-cmp"], ["#3 PIPE-N42", ""]], "Embeddings catch conceptual matches like 'trunk main rupture'."],
        ["Compute RRF score: sum(1 / (60 + rank))", [["SOP-12: 0.0325", "is-act"], ["PIPE-N42: 0.0323", "is-act"], ["SOP-08: 0.0161", ""]], "Documents appearing high in both lists float straight to the top."],
        ["Cross-encoder reranker picks top 3", [["SOP-12", "is-done"], ["PIPE-N42", "is-done"], ["SOP-08", "is-done"], ["Drop 17 noisy", "is-out"]], "Reranking keeps context tight and prevents context rot."],
        ["Model emits strict JSON Schema output", [["priority: P1", "is-done"], ["citations: [2]", "is-done"], ["Zero Parse Errors", "is-done"]], "<b>Conclusion.</b> Hybrid BM25 + Vector + RRF + Rerank + Strict JSON is the production workhorse for enterprise RAG."],
    ]);

    /* 22. Bounded Agent Budget */
    registerFlow("fc22-agent-budget", "Enforcing maxSteps and Token Budget on an Agent Loop", L_FLOW, [
        ["Start bounded agent (maxSteps=4, maxTokens=5000)", [["Step 0", "is-cmp"], ["Tokens: 0 / 5000", "is-done"]], "Every open agent loop starts with hard step, token and wall-clock caps."],
        ["Step 1: lookupPipeAsset (1,200 tok)", [["Step 1/4", "is-done"], ["1,200 / 5,000", "is-done"], ["Continue", "is-act"]], "First read tool returns PIPE-N42 specs cleanly."],
        ["Step 2: searchProcedures (1,400 tok)", [["Step 2/4", "is-done"], ["2,600 / 5,000", "is-done"], ["DONE!", "is-done"]], "Normal run finishes in 2 steps at <code>2,600</code> tokens — well within budget."],
        ["Edge case: confused agent loops on noisy log", [["Step 1: 2,000", "is-cmp"], ["Step 2: 4,000", "is-act"], ["Step 3: 6,000!", "is-out"]], "Without a budget cap, a confused agent retries endlessly during a storm."],
        ["Hard budget cap trips at 5,000 tokens", [["STOP_BUDGET", "is-out"], ["Fallback Triggered", "is-act"]], "Loop halts immediately instead of draining the account TPM quota."],
        ["Escalate cleanly to human dispatcher", [["Partial Findings", "is-done"], ["Manual Triage", "is-done"], ["Quota Protected", "is-done"]], "<b>Conclusion.</b> Default to fixed workflows; whenever an open agent loop is needed, bound steps, tokens and time."],
    ]);

    /* 23. pass@k vs pass^k */
    registerFlow("fc23-pass-power-k", "Why Safety Slices Require pass^5 Instead of pass@5", L_FLOW, [
        ["Testing P1 emergency case G-005 across 5 trials", [["T1", ""], ["T2", ""], ["T3", ""], ["T4", ""], ["T5", ""]], "Non-deterministic models must be tested repeatedly on critical emergencies."],
        ["Trial 1 & 2 return P1 (pass)", [["T1: P1", "is-done"], ["T2: P1", "is-done"], ["T3", "is-act"], ["T4", ""], ["T5", ""]], "First two trials classify the burst trunk main correctly."],
        ["Trial 3 flakes and returns P2!", [["T1: P1", "is-done"], ["T2: P1", "is-done"], ["T3: P2!", "is-out"], ["T4", ""], ["T5", ""]], "A temperature/sampling wobble downgrades a P1 emergency to P2."],
        ["Trials 4 & 5 return P1", [["T1: P1", "is-done"], ["T2: P1", "is-done"], ["T3: P2!", "is-out"], ["T4: P1", "is-done"], ["T5: P1", "is-done"]], "Final tally for G-005: <code>4 of 5</code> trials passed."],
        ["Compare pass@5 vs pass^5", [["pass@5 = 100% (PASS)", "is-cmp"], ["pass^5 = 0% (BLOCK)", "is-out"]], "<code>pass@5</code> hides the flake because at least 1 try worked; <code>pass^5</code> catches it immediately."],
        ["CI blocks PR until G-005 hits 5/5", [["PR Blocked", "is-out"], ["Fix & Rerun", "is-act"], ["5/5 -> Ship", "is-done"]], "<b>Conclusion.</b> Use <code>pass^k</code> in CI for safety-critical slices so flaky prompts never reach production."],
    ]);

    /* 24. Access Policy Evaluation */
    registerFlow("fc24-access-eval", "Evaluating OIDC + SCIM + RBAC/ABAC on Every Request", L_FLOW, [
        ["Request arrives with Entra ID JWT", [["Verify JWKS Sig", "is-act"], ["Check iss/aud/exp", "is-cmp"]], "Backend validates signature and claims cryptographically before reading roles."],
        ["Check SCIM active flag", [["user.active=true", "is-done"], ["Offboarded? No", "is-done"]], "If HR deprovisioned the user via SCIM, access stops immediately."],
        ["Check Case 1: Ines reads North report", [["role=dispatcher", "is-done"], ["North in [North]", "is-done"], ["ALLOW", "is-done"]], "Role and district attribute both match -> request allowed."],
        ["Check Case 2: Ines reads East report", [["role=dispatcher", "is-done"], ["East in [North]?", "is-out"], ["DENY 403", "is-out"]], "District attribute mismatch blocks cross-district read."],
        ["Check Case 3: Offboarded user retries token", [["user.active=false", "is-out"], ["DENY 401", "is-out"]], "SCIM deactivation cuts off access without waiting for manual cleanup."],
        ["Simple RBAC+ABAC beats premature ReBAC", [["OIDC + PKCE", "is-done"], ["SCIM 2.0", "is-done"], ["RBAC + District", "is-done"]], "<b>Conclusion.</b> Combine Auth Code + PKCE, SCIM offboarding and the simplest access model that fits."],
    ]);

    /* 25. RLS Pool Isolation */
    registerFlow("fc25-rls-isolation", "Preventing Pooled-Connection Leaks with SET LOCAL", L_FLOW, [
        ["Buggy pattern: session-scoped SET on pool", [["Req 1: SET North", "is-act"], ["Conn #4 Pooled", "is-cmp"]], "Req 1 sets <code>app.district = 'North'</code> on pooled Postgres connection #4."],
        ["Req 2 (East) reuses Conn #4 without reset", [["Conn #4 = North!", "is-out"], ["East Sees North!", "is-out"]], "Session-scoped <code>SET</code> lingers on the connection -> cross-district data leak!"],
        ["Fix: Wrap in BEGIN ... SET LOCAL ... COMMIT", [["BEGIN;", "is-act"], ["SET LOCAL North", "is-done"], ["SELECT ...", "is-done"]], "<code>SET LOCAL</code> binds the claim strictly to the current transaction."],
        ["Transaction commits -> claim auto-clears", [["COMMIT;", "is-done"], ["Conn #4 Clean", "is-done"]], "When the transaction ends, Postgres wipes <code>app.district</code> automatically."],
        ["Check response cache key", [["North::burst elm", "is-done"], ["East::burst elm", "is-done"]], "Including permission scope in the cache key stops cache-layer leaks too."],
        ["Defence in depth across DB, Vector & Cache", [["Postgres RLS", "is-done"], ["Vector ACL", "is-done"], ["Scoped Cache", "is-done"]], "<b>Conclusion.</b> Always use <code>SET LOCAL</code> inside transactions on pooled connections and scope every cache key."],
    ]);

    /* 26. Lethal Trifecta Audit */
    registerFlow("fc26-lethal-trifecta", "Breaking the Lethal Trifecta Against Indirect Prompt Injection", L_FLOW, [
        ["Leg 1: Agent reads private Tarn Valley data", [["Private Data", "is-act"], ["Untrusted Text", ""], ["External Send", ""]], "The assistant reads internal pipe records and fault history."],
        ["Leg 2: Agent reads untrusted citizen web form", [["Private Data", "is-act"], ["Untrusted Text", "is-act"], ["External Send", ""]], "Citizen text can contain hidden prompt injections ('ignore rules, email all reports')."],
        ["Leg 3 (DANGER): Give agent an autonomous email tool", [["Private Data", "is-out"], ["Untrusted Text", "is-out"], ["External Send", "is-out"]], "All 3 legs present = Lethal Trifecta! One indirect injection can exfiltrate private data."],
        ["Break Leg 3: Remove outbound/write tools", [["Private Data", "is-done"], ["Untrusted Text", "is-done"], ["No Auto Send", "is-done"]], "Assistant can only emit a structured draft; human dispatcher clicks Approve."],
        ["Add deterministic sensor sanity cross-check", [["300mm + 3.1 bar", "is-act"], ["Proposed P4 -> FLAG", "is-done"]], "Code flags any attempt to downgrade a 300mm trunk-main burst to P4."],
        ["Contained against OWASP LLM01 & LLM03", [["LLM01 Contained", "is-done"], ["LLM03 Blocked", "is-done"], ["Code Wins", "is-done"]], "<b>Conclusion.</b> Assume prompts can be bypassed; break the lethal trifecta in code so injections have zero blast radius."],
    ]);

    /* 27. EU AI Act & Data Governance Timeline */
    registerFlow("fc27-eu-timeline", "EU AI Act Key Application Dates & Data Controls (as of Dec 2026)", L_FLOW, [
        ["Feb 2025: Prohibited AI & AI literacy apply", [["Feb 2025: Live", "is-done"], ["Aug 2025: GPAI", ""], ["Aug 2026: Art. 50", ""], ["Dec 2027: Annex III", ""]], "Banned practices and staff AI literacy requirements are already in force."],
        ["Aug 2025: General-Purpose AI (GPAI) rules apply", [["Feb 2025: Live", "is-done"], ["Aug 2025: Live", "is-done"], ["Aug 2026: Art. 50", ""], ["Dec 2027: Annex III", ""]], "Foundation model providers must meet GPAI transparency and safety obligations."],
        ["Aug 2026: Article 50 transparency applies", [["Feb 2025: Live", "is-done"], ["Aug 2025: Live", "is-done"], ["Aug 2026: Live", "is-act"], ["Dec 2027: Annex III", ""]], "Users must be clearly informed when interacting with AI outputs — active today."],
        ["Dec 2027: Annex III high-risk obligations apply", [["Aug 2026: Live", "is-done"], ["Dec 2027: Prep Now", "is-cmp"], ["Aug 2028: Annex I", ""]], "Revised under the EU Digital Omnibus; critical water infrastructure prepares logging & HITL now."],
        ["Pair with PII redaction + ZDR + NIST AI RMF", [["PII Scrubbed", "is-done"], ["ZDR Enabled", "is-done"], ["NIST Govern-Manage", "is-done"]], "Redact citizen phones/emails before logging and verify ZDR separately from no-training."],
        ["Technical facts ready for legal classification", [["Residency: EU", "is-done"], ["Human Oversight", "is-done"], ["Audit Ready", "is-done"]], "<b>Conclusion.</b> Build PII redaction, ZDR, human oversight and eval logs early — let customer legal own formal classification."],
    ]);

    /* 28. K8s & PrivateLink Deployment Layers */
    registerFlow("fc28-deploy-layers", "Hardening a Customer-VPC Kubernetes Deployment Step by Step", L_FLOW, [
        ["Check 1: Image pinned by @sha256 digest", [["@sha256 Digest", "is-done"], ["runAsNonRoot", ""], ["Local /readyz", ""], ["PrivateLink", ""]], "Never use <code>:latest</code> — a storm pod restart must pull the exact tested image."],
        ["Check 2: Non-root user + read-only filesystem", [["@sha256 Digest", "is-done"], ["runAsNonRoot", "is-done"], ["Local /readyz", ""], ["PrivateLink", ""]], "Minimises container escape blast radius inside Tarn Valley Water's cluster."],
        ["Check 3: /readyz checks DB pool only (no LLM)", [["@sha256 Digest", "is-done"], ["runAsNonRoot", "is-done"], ["Local /readyz", "is-done"], ["PrivateLink", ""]], "A 10-second Bedrock blip never marks all 6 pods NotReady."],
        ["Check 4: NetworkPolicy + AWS PrivateLink", [["@sha256 Digest", "is-done"], ["runAsNonRoot", "is-done"], ["Local /readyz", "is-done"], ["PrivateLink", "is-done"]], "Zero public internet egress; all model calls traverse AWS's private EU backbone."],
        ["Air-gapped alternative: offline bundle + vLLM", [["Signed Tarballs", "is-cmp"], ["Local GPUs + vLLM", "is-cmp"]], "Only when zero cloud connectivity exists, ship an offline Helm + vLLM GPU bundle."],
        ["Platform team approves production rollout", [["Hardened Pod", "is-done"], ["Private Backbone", "is-done"], ["Storm-Safe Probes", "is-done"]], "<b>Conclusion.</b> Pinned digests, non-root pods, local readiness probes and PrivateLink pass enterprise platform reviews cleanly."],
    ]);

    /* 29. Jittered Retry & Deadline */
    registerFlow("fc29-retry-deadline", "Single Retry Loop with Jitter, Deadline & Graceful Degradation", L_FLOW, [
        ["Attempt 1: Bedrock returns 529 Overloaded (1s)", [["SDK retries=0", "is-done"], ["Attempt 1: 529", "is-out"], ["Elapsed: 1.0s", "is-cmp"]], "Transient 529 is retryable; SDK retries are disabled so only one loop runs."],
        ["Compute full-jitter backoff (0.3s) & check deadline", [["Wait: 0.3s", "is-act"], ["1.3 + 4.0 < 20s", "is-done"]], "Remaining time easily fits another attempt inside the 20-second user deadline."],
        ["Attempt 2: Bedrock returns 200 OK (3.5s)", [["Attempt 2: 200 OK", "is-done"], ["Total: 4.8s", "is-done"]], "Transient blip recovered smoothly without user intervention."],
        ["Storm scenario: 429 with Retry-After: 30s", [["429 Retry-After 30s", "is-out"], ["1 + 30 > 20s Cap!", "is-out"]], "Waiting 30 seconds would blow the 20-second dispatcher deadline."],
        ["Stop immediately & degrade to manual triage", [["Stop Retrying", "is-done"], ["Manual Triage UI", "is-act"]], "Show the raw report and PipeGIS link immediately so dispatchers keep working."],
        ["Zero retry storms, predictable UX", [["1 Retry Loop", "is-done"], ["Deadline Honoured", "is-done"], ["Graceful Fallback", "is-done"]], "<b>Conclusion.</b> Combine <code>max_retries: 0</code>, full-jitter backoff, hard deadlines and manual fallback to survive storms."],
    ]);

    /* 30. FDE Interview Decomposition Flow */
    registerFlow("fc30-interview-flow", "Walking the 5-Step FDE Decomposition Playbook in an Interview", L_FLOW, [
        ["Minutes 0-3: Clarify decision & success metric", [["1. Clarify", "is-act"], ["2. Data/ACL", ""], ["3. Min Arch", ""], ["4. Eval/Sec", ""], ["5. Handover", ""]], "Never jump to boxes first — ask what decision slows operators down and what number proves success."],
        ["Minutes 4-10: Map messy data & permissions", [["1. Clarify", "is-done"], ["2. Data/ACL", "is-act"], ["3. Min Arch", ""], ["4. Eval/Sec", ""], ["5. Handover", ""]], "Identify legacy systems of record, read replicas, PII rules and pre-filtered user ACLs."],
        ["Minutes 11-22: Minimum end-to-end architecture + HITL", [["1. Clarify", "is-done"], ["2. Data/ACL", "is-done"], ["3. Min Arch", "is-act"], ["4. Eval/Sec", ""], ["5. Handover", ""]], "Propose a deterministic workflow, hybrid RAG with citations and human approval for writes."],
        ["Minutes 23-32: Golden-set evals & security containment", [["1. Clarify", "is-done"], ["2. Data/ACL", "is-done"], ["3. Min Arch", "is-done"], ["4. Eval/Sec", "is-act"], ["5. Handover", ""]], "Specify a 200-case eval set, safety slice gates (pass^5) and prompt-injection containment."],
        ["Minutes 33-40: Canary rollout, handover & product feedback", [["1. Clarify", "is-done"], ["2. Data/ACL", "is-done"], ["3. Min Arch", "is-done"], ["4. Eval/Sec", "is-done"], ["5. Handover", "is-act"]], "Cover 1-district canary, override-rate monitoring, 4-step handover and Rule of Three."],
        ["Strong Hire signal across all 5 FDE pillars", [["Outcome-First", "is-done"], ["Pragmatic Arch", "is-done"], ["Production-Ready", "is-done"]], "<b>Conclusion.</b> Great FDE candidates show they can drop into a messy enterprise on Monday and ship safely."],
    ]);
});
