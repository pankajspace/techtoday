/* ==========================================================================
   10-shipment-exception-desk — Interactive Animated Demo Walkthrough Data
   Covers:
   1) LCEL Exception Triage & Policy Escalation Pipeline (POST /api/triage)
   2) Daily Triage Ledger & Category Payout Aggregation (GET /api/log & /api/summary)
   ========================================================================== */

window.PROJECT_WALKTHROUGH = {
    id: "10-shipment-exception-desk",
    icon: "🚚",
    title: "Shipment Exception Desk",
    tagline: "A desk for Northwind Logistics shipping problems: AI sorts each report, fixed Python rules set the payout, and some cases go to a manager.",
    docLink: {
        href: "explanation/shipment-exception-desk.html",
        label: "📖 How the whole app and its code work",
    },
    demos: [
        {
            id: "lcel-triage-pipeline",
            number: "01",
            title: "🚚 Sort and price claims",
            concept:
                "5-step hybrid AI + deterministic workflow: LangChain LCEL classify_chain categorizes free-text reports, Python policy calculators price payouts, tier-aware rules gate escalation ($100 Standard vs $50 Premium + auto-escalate unknown), and branched LCEL chains draft communications.",
            summary:
                "A customer reports a shipping problem in their own words. An AI model names the type of problem, fixed Python rules work out the payout and decide whether a manager must check it, and the AI drafts the message.",
            watchFor:
                "Step 4. A plain Python rule, not the AI model, decides whether a manager has to check the claim.",
            endpoint: "POST /api/triage",
            explainerHref: "explanation/shipment-exception-desk.html",
            actionLabel: "🚀 Triage & Process Exception",
            busyLabel: "Working on the report…",
            nodes: [
                { name: "Checks", sub: "the app's server, checking the report text, value and account type" },
                { name: "Classify", sub: "an AI model that names the type of problem" },
                { name: "Payout", sub: "fixed Python rules that work out the money in US dollars" },
                { name: "Manager?", sub: "the limit is $100 for Standard accounts and $50 for Premium" },
                { name: "Draft + log", sub: "a customer email or a manager note, then the claim is recorded" },
            ],
            scenarios: [
                {
                    label: "Mild delay on a $50 Standard shipment: settled automatically with $15.00",
                    chipLabel: "Mild delay, $50",
                    options: [
                        { label: "Shipment Value", value: "$50.00 USD" },
                        { label: "Customer Account Tier", value: "Standard ($100 Cap)" },
                    ],
                    fields: [
                        {
                            label: "Exception Report Text",
                            value: "My shipment was scheduled for delivery yesterday afternoon. Tracking now indicates a weather delay at the regional depot and delivery is rescheduled for tomorrow.",
                        },
                    ],
                    metrics: [
                        { k: "Type of problem", v: "DELAYED" },
                        { k: "Approved payout", v: "$15.00 ($15 min floor)" },
                        { k: "What happened", v: "✅ Auto-Resolved" },
                        { k: "Writing chain", v: "draft_email_chain" },
                    ],
                    output:
                        "✅ AUTO-RESOLVED & APPROVED (Northwind Guarantee):\n\n• Step 1 [Classify]: Report classified as `'DELAYED'` via LCEL `classify_chain`.\n• Step 2 [Compensate]: `calculate_delay_compensation(50.0)` → 20% of $50.00 ($10.00) raised to `$15.00` minimum courtesy credit.\n• Step 3 [Escalation Check]: Auto-Resolved — `$15.00 <= $100.00` Standard tier auto-approval limit.\n• Step 4 [Draft]: `draft_email_chain` generated empathetic customer resolution email confirming `$15.00` credit within 2–3 business days.\n• Step 5 [Session]: Logged to daily triage ledger.",
                    steps: [
                        {
                            title: "Report the delay",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click the <strong>Mild delay</strong> example and submit it. The report, the shipment value ($50) and the account type (Standard) go to <code>POST /api/triage</code> on the app's server, built with Flask, a Python web framework. It checks that the text is not empty, the value is not negative and the type is <code>standard</code> or <code>premium</code>.",
                            why: "Triage means sorting cases by what they need. A request with a bad value or account type is rejected with an error (HTTP 400) before any AI model is called.",
                            dataCaption: "The request the browser sends: the report text, the shipment value and the customer's account type.",
                            payload: `POST /api/triage HTTP/1.1
{
  "report_text": "My shipment was scheduled for delivery yesterday afternoon. Tracking now indicates a weather delay...",
  "shipment_value": 50.0,
  "customer_tier": "standard"
}`,
                        },
                        {
                            title: "Name the problem",
                            uiState: "submitting",
                            buttonText: "Naming the problem…",
                            statusText: "Asking the AI model what type of problem this is…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The server runs <code>classify_chain</code>, built with LangChain, a Python toolkit for AI apps. A chain is several steps joined in a row. It fills in the instructions, asks the gpt-5.4-mini model, keeps the reply as text and tidies it. The result is <code>delayed</code>.",
                            why: "The temperature setting, which controls randomness, is 0.0, so the model answers as consistently as it can. The tidying step means later code only sees a known word.",
                            dataCaption: "The chain in code, joined with the pipe symbol, and how the model's raw reply passes through the tidying function.",
                            payload: `classify_chain = _classify_prompt | llm | StrOutputParser() | RunnableLambda(_clean_category)
# Raw LLM output: "delayed" -> _clean_category() -> "delayed"`,
                        },
                        {
                            title: "Work out the payout",
                            uiState: "processing",
                            statusText: "Taking 20% of the value, with a $15.00 minimum…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "Ordinary Python code, not the AI, runs <code>calculate_delay_compensation(50.0)</code>. The rule is 20% of the value, which is $10.00 here. That is below the minimum credit of $15.00, so the payout becomes $15.00. A delay payout can never be more than the shipment is worth.",
                            why: "Money rules in Python give the same result every time and can be tested. A model asked to do the sum might get it wrong.",
                            dataCaption: "The calculation and the result it returns: the type, the amount, the currency and the reason.",
                            payload: `base_compensation = 50.0 * 0.20          # $10.00
compensation = min(max(10.0, 15.0), 50.0) # $15.00
# -> {"category": "delayed", "amount": 15.0, "currency": "USD", "reason": "Delay compensation: 20% of $50.00 (with $15.00 minimum credit...)"}`,
                        },
                        {
                            title: "Decide on a manager",
                            uiState: "processing",
                            statusText: "Comparing $15.00 with the Standard limit of $100.00…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The function <code>evaluate_escalation</code> compares the payout with the limit for the account type. To escalate means to pass a case to a person, here an operations manager. The Standard limit is $100.00 and the payout is $15.00, so the claim is marked <em>Auto-Resolved</em>.",
                            why: "Small, routine claims are settled at once, so managers spend their time only on the cases that need judgment.",
                            dataCaption: "The two limits, and the result of the check: not escalated, with the reason in words.",
                            payload: `ESCALATION_THRESHOLDS = {"standard": 100.0, "premium": 50.0}
# category != "unknown" and 15.0 <= 100.0 -> (False, "Compensation ($15.00) is within Standard tier auto-approval limit ($100.00).")`,
                        },
                        {
                            title: "Write the email and log",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "Since no manager is needed, the chain <code>draft_email_chain</code> asks the model for a warm email to the customer that mentions the $15.00 credit. The app then saves the claim in its list of records and sends the whole result back to the page.",
                            why: "The customer gets a clear answer, and the page shows each step taken, so anyone can check later why $15.00 was paid.",
                            dataCaption: "The result sent back. Its steps list is the app's own record, and it counts naming the problem as Step 1.",
                            payload: `{
  "category": "delayed",
  "compensation_amount": 15.0,
  "escalated": false,
  "action_taken": "Auto-Resolved",
  "steps": ["Step 1 [Classify]...", "Step 2 [Compensate]...", "Step 3 [Escalation Check]...", "Step 4 [Draft]...", "Step 5 [Session]..."]
}`,
                        },
                    ],
                },
                {
                    label: "Lost cargo worth $500, Standard account: sent to a manager",
                    chipLabel: "Lost cargo, $500",
                    options: [
                        { label: "Shipment Value", value: "$500.00 USD" },
                        { label: "Customer Account Tier", value: "Standard ($100 Cap)" },
                    ],
                    fields: [
                        {
                            label: "Exception Report Text",
                            value: "Our pallet of high-end consumer electronics was marked delivered, but our warehouse never received it. The carrier has officially confirmed the cargo was lost in transit.",
                        },
                    ],
                    metrics: [
                        { k: "Type of problem", v: "LOST" },
                        { k: "Payout", v: "$500.00 (100% Value)" },
                        { k: "What happened", v: "🚨 Manager Queue" },
                        { k: "Writing chain", v: "escalate_chain" },
                    ],
                    output:
                        "🚨 ESCALATED TO OPERATIONS MANAGER:\n\n• Step 1 [Classify]: Classified as `'LOST'`.\n• Step 2 [Compensate]: `calculate_lost_compensation(500.0)` → 100% full replacement value = `$500.00`.\n• Step 3 [Escalation Check]: Escalated to Manager — `$500.00` exceeds Standard tier threshold (`$100.00`).\n• Step 4 [Draft]: Routed to `escalate_chain` → `[ESCALATION REQUIRED] LOST — Standard Tier ($500.00 at risk)` internal briefing with carrier trace & Dock POD audit actions.\n• Step 5 [Session]: Logged to daily triage ledger.",
                    steps: [
                        {
                            title: "Report lost cargo",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click the <strong>Lost cargo</strong> example: a pallet of electronics that never arrived, worth $500, on a Standard account. It goes to the same address, <code>POST /api/triage</code>.",
                            why: "This claim is for far more money than the delay, so watch where its path splits from the first example.",
                            dataCaption: "The two business details sent with the report: the value and the account type.",
                            payload: `{ "shipment_value": 500.0, "customer_tier": "standard" }`,
                        },
                        {
                            title: "Name the problem",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The same <code>classify_chain</code> reads that the pallet was marked delivered, never received and confirmed lost. It answers <code>lost</code>.",
                            why: "The customer did not pick a category from a menu. The AI model turns their own sentences into one word the code can act on.",
                            dataCaption: "The call to the chain and the word it returns.",
                            payload: `classify_chain.invoke({"report_text": "..."}) -> "lost"`,
                        },
                        {
                            title: "Work out the payout",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "For lost cargo the Python rule pays the full replacement value, which is 100% of $500.00.",
                            why: "Each type of problem has its own rule. The word chosen in the last step decides which one runs.",
                            dataCaption: "The payout result: lost, 500.00 US dollars.",
                            payload: `{"category": "lost", "amount": 500.0, "currency": "USD"}`,
                        },
                        {
                            title: "Decide on a manager",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "warn", "idle"],
                            nodeSubs: { 3: "$500 is more than the Standard limit of $100" },
                            what: "The payout of $500.00 is more than the Standard limit of $100.00. The app does not pay it automatically and sends the claim to an operations manager.",
                            why: "A person checks large sums before money leaves the company.",
                            dataCaption: "The result of the check: escalated, with the reason in words.",
                            payload: `escalated = True\nreason = "Compensation amount ($500.00) exceeds Standard tier threshold ($100.00)."`,
                        },
                        {
                            title: "Brief the manager and log",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "warn", "done"],
                            what: "This time the app runs <code>escalate_chain</code> instead. It writes an internal note for the manager, not an email that promises the customer money. The claim is then recorded as escalated.",
                            why: "Nothing should be promised to a customer before a person has approved it.",
                            dataCaption: "The outcome: lost, 500.00, escalated to a manager.",
                            payload: `{ "category": "lost", "compensation_amount": 500.0, "escalated": true, "action_taken": "Escalated to Manager" }`,
                        },
                    ],
                },
                {
                    label: "Damaged $120 parcel, Premium account: $60 is over the $50 limit",
                    chipLabel: "Premium damage",
                    options: [
                        { label: "Shipment Value", value: "$120.00 USD" },
                        { label: "Customer Account Tier", value: "Premium ($50 White-Glove Cap)" },
                    ],
                    fields: [
                        {
                            label: "Exception Report Text",
                            value: "Package carton arrived torn and contents slightly scratched. We are a priority enterprise account.",
                        },
                    ],
                    metrics: [
                        { k: "Type of problem", v: "DAMAGED" },
                        { k: "Payout", v: "$60.00 (50% Partial)" },
                        { k: "Premium limit", v: "🚨 $60 > $50 Prem Cap" },
                        { k: "If Standard", v: "Would Auto-Pay <=$100" },
                    ],
                    output:
                        "🚨 WHITE-GLOVE TIER ESCALATION (Premium Account Policy):\n\n• Step 1 [Classify]: Classified as `'DAMAGED'`.\n• Step 2 [Compensate]: `calculate_damage_compensation(120.0)` → 50% partial damage = `$60.00`.\n• Step 3 [Escalation Check]: Escalated to Manager — `$60.00` exceeds **Premium** tier threshold (`$50.00`)! (Note: A Standard account at `$60.00` would auto-resolve under `$100.00`, but Premium accounts trigger early human white-glove outreach above `$50.00`.)\n• Step 4 [Draft]: `escalate_chain` generated `[ESCALATION REQUIRED] DAMAGED — Premium Tier` briefing.",
                    steps: [
                        {
                            title: "Report Premium damage",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click <strong>Premium damage</strong>: a torn carton with slightly scratched contents, worth $120. The example also switches the account type to <code>Premium</code>.",
                            why: "The account type is not part of the report text, yet it will change what happens to this claim.",
                            dataCaption: "The two business details sent with the report: the value and the Premium account type.",
                            payload: `{ "shipment_value": 120.0, "customer_tier": "premium" }`,
                        },
                        {
                            title: "Name the problem",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "<code>classify_chain</code> reads that the carton arrived torn and the contents scratched, and answers <code>damaged</code>.",
                            why: "The single word is enough for the code to choose the damage rule.",
                            dataCaption: "The type of problem the chain returned.",
                            payload: `category = "damaged"`,
                        },
                        {
                            title: "Work out the payout",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "<code>calculate_damage_compensation(120.0)</code> applies the partial damage rule: 50% of $120.00, which is $60.00.",
                            why: "The calculation is the same for Standard and Premium customers. The account type only matters in the next step.",
                            dataCaption: "The payout result: damaged, 60.00 US dollars.",
                            payload: `{"category": "damaged", "amount": 60.0, "currency": "USD"}`,
                        },
                        {
                            title: "Decide on a manager",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "warn", "idle"],
                            nodeSubs: { 3: "$60 is more than the Premium limit of $50" },
                            what: "Premium accounts have a lower limit than Standard ones: $50.00 instead of $100.00. The payout of $60.00 is over it, so the claim goes to a manager.",
                            why: "Important customers get a person's attention sooner. A Standard account with the same $60.00 would have been settled automatically.",
                            dataCaption: "The Premium limit is looked up, and 60.0 is more than it, so the claim is escalated.",
                            payload: `threshold = ESCALATION_THRESHOLDS["premium"]  # 50.0\n60.0 > 50.0 -> escalated = True`,
                        },
                        {
                            title: "Brief the manager and log",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "warn", "done"],
                            what: "<code>escalate_chain</code> writes a priority note for the manager about this Premium customer. The $60.00 damage claim is then recorded.",
                            why: "The record shows that the Premium limit caused the escalation, so the decision can be explained later.",
                            dataCaption: "The outcome: a Premium customer, 60.00 payout, escalated.",
                            payload: `{ "category": "damaged", "customer_tier": "premium", "compensation_amount": 60.0, "escalated": true }`,
                        },
                    ],
                },
                {
                    label: "Unreadable report on a $10 shipment: always sent to a person",
                    chipLabel: "Garbled, $10",
                    options: [
                        { label: "Shipment Value", value: "$10.00 USD" },
                        { label: "Customer Account Tier", value: "Standard ($100 Cap)" },
                    ],
                    fields: [
                        {
                            label: "Corrupted / Garbled Exception Text",
                            value: "asdf1234 !!@@##$$ order ?? xx zz 998234 lkjasdf invalid token received",
                        },
                    ],
                    metrics: [
                        { k: "Type of problem", v: "⚠️ UNKNOWN" },
                        { k: "Automatic payout", v: "$0.00 (Safety Hold)" },
                        { k: "What happened", v: "🚨 Mandatory Review" },
                        { k: "Safety rule", v: "unknown → Always Esc" },
                    ],
                    output:
                        "⚠️ UNCLASSIFIABLE REPORT — AUTO-ESCALATED FOR MANUAL REVIEW:\n\n• Step 1 [Classify]: Corrupted payload classified as `'UNKNOWN'` (`_clean_category` fallback guardrail).\n• Step 2 [Compensate]: `calculate_unknown_compensation(10.0)` → `$0.00` automatic payout.\n• Step 3 [Escalation Check]: Escalated to Manager — Even though `$0.00 <= $100.00` and shipment is only `$10.00`, `category == 'unknown'` escalates unconditionally so corrupted EDI/webhook payloads never fail silently!\n• Step 4 [Draft]: `escalate_chain` generated manual operations triage briefing.",
                    steps: [
                        {
                            title: "Submit a garbled report",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click the <strong>Garbled</strong> example. The text is nonsense, such as a damaged message from a carrier's computer system or a form filled with random keys. The shipment is worth only $10.",
                            why: "Real systems receive broken input. The safe response is to notice it, not to guess a payout.",
                            dataCaption: "The request: unreadable text, a value of 10.0 and a Standard account.",
                            payload: `{
  "report_text": "asdf1234 !!@@##$$ order ?? xx zz 998234 lkjasdf invalid token received",
  "shipment_value": 10.0,
  "customer_tier": "standard"
}`,
                        },
                        {
                            title: "Fall back to unknown",
                            uiState: "submitting",
                            buttonText: "Reading the garbled text…",
                            statusText: "Classifying the text, with a fallback to unknown…",
                            nodeStates: ["done", "warn", "idle", "idle", "idle"],
                            nodeSubs: { 1: "the reply can only be one of four words, here unknown" },
                            what: "The model is told to choose from four words: delayed, damaged, lost or unknown. The Python function <code>_clean_category</code> then checks the reply. If none of the four is in it, the function returns <code>unknown</code>.",
                            why: "There are two layers of protection: the instructions to the model, and code that still works if the model ignores them.",
                            dataCaption: "The tidying function. Its last line is the fallback that returns unknown.",
                            payload: `def _clean_category(raw_output: str) -> str:
    cleaned = raw_output.strip().lower().replace('"', "").replace("'", "")
    for cat in ["delayed", "damaged", "lost", "unknown"]:
        if cat in cleaned:
            return cat
    return "unknown"  # <-- fail-safe fallback`,
                        },
                        {
                            title: "Pay nothing automatically",
                            uiState: "processing",
                            statusText: "Setting the automatic payout to $0.00…",
                            nodeStates: ["done", "warn", "warn", "idle", "idle"],
                            nodeSubs: { 2: "$0.00 is held until a person has reviewed it" },
                            what: "<code>calculate_unknown_compensation</code> sets the automatic payout to $0.00, whatever the shipment is worth.",
                            why: "If nobody knows what happened, no money should be paid without a person looking.",
                            dataCaption: "The payout result: amount 0.0, with the reason that the report goes to manual review.",
                            payload: `{
  "category": "unknown",
  "amount": 0.0,
  "currency": "USD",
  "reason": "Unclassified exception: no automatic compensation calculated; routed for manual review"
}`,
                        },
                        {
                            title: "Force a human review",
                            uiState: "processing",
                            statusText: "Unknown type: sending to a manager whatever the amount…",
                            nodeStates: ["done", "warn", "warn", "warn", "idle"],
                            nodeSubs: { 3: "unknown is always escalated, whatever the amount" },
                            what: "<code>evaluate_escalation</code> checks for <code>unknown</code> before it looks at any amount. So the claim is escalated, although $0.00 is far below the $100.00 limit.",
                            why: "Without this check the $0.00 claim would be marked Auto-Resolved and closed, and nobody would ever read it.",
                            dataCaption: "The two lines of Python that send every unknown report to a person.",
                            payload: `if category == "unknown":
    return True, "Unclassifiable or garbled report requires manual operations review."`,
                        },
                        {
                            title: "Brief the manager and log",
                            uiState: "complete",
                            nodeStates: ["done", "warn", "warn", "warn", "done"],
                            what: "<code>escalate_chain</code> writes a note asking for the matter to be looked into and for the carrier to clarify. <code>log_exception</code> records the claim.",
                            why: "The claim is counted in the day's escalation rate, so broken input shows up in the figures instead of vanishing.",
                            dataCaption: "The outcome: unknown, nothing paid, escalated for manual review.",
                            payload: `{
  "category": "unknown",
  "compensation_amount": 0.0,
  "escalated": true,
  "escalation_reason": "Unclassifiable or garbled report requires manual operations review."
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/pipeline.py",
            code: `ESCALATION_THRESHOLDS = {"standard": 100.0, "premium": 50.0}

def evaluate_escalation(category: str, compensation_amount: float, customer_tier: str) -> tuple[bool, str]:
    tier = customer_tier.strip().lower()
    threshold = ESCALATION_THRESHOLDS.get(tier, 100.0)
    if category == "unknown":
        return True, "Unclassifiable or garbled report requires manual operations review."
    if compensation_amount > threshold:
        return True, f"Compensation (\${compensation_amount:.2f}) exceeds {tier.capitalize()} tier threshold (\${threshold:.2f})."
    return False, f"Compensation (\${compensation_amount:.2f}) is within {tier.capitalize()} tier auto-approval limit (\${threshold:.2f})."

def process_exception(report_text: str, shipment_value: float, customer_tier: str = "standard") -> dict:
    category = classify_chain.invoke({"report_text": report_text})
    comp_result = ROUTER[category](shipment_value)
    escalated, reason = evaluate_escalation(category, comp_result["amount"], customer_tier)
    draft = (escalate_chain if escalated else draft_email_chain).invoke({...})
    return log_exception({"category": category, "compensation_amount": comp_result["amount"], "escalated": escalated, "draft": draft})`,
            takeaways: [
                "<strong>Split the work between AI and rules.</strong> Let the model read and write free text, and keep payout percentages and approval limits in plain Python.",
                "<strong>Clean up the model's answer.</strong> The <code>_clean_category</code> function makes sure the next step only ever receives one of four known words.",
                "<strong>Check for unknown first.</strong> Test <code>category == 'unknown'</code> before comparing amounts, or a $0.00 claim that nobody understood would close by itself.",
            ],
        },
        {
            id: "daily-ledger-aggregation",
            number: "02",
            title: "📊 The day's totals",
            concept:
                "Real-time operational analytics over in-memory session records: rolls up individual triage events into Total Exceptions, Total Compensation Paid, Escalation Rate, Costliest Category by cumulative dollars, and per-category payout shares.",
            summary:
                "The app keeps a record of every claim it has handled. This demo adds those records up into totals, the share sent to a manager, and the type of problem that has cost the most money.",
            watchFor:
                "Step 4. Claims are grouped by type, and the dollars paid for each group are added up.",
            endpoint: "GET /api/log · GET /api/summary",
            explainerHref: "explanation/shipment-exception-desk.html",
            actionLabel: "🔄 Refresh Daily Rollup",
            busyLabel: "Adding up the records…",
            nodes: [
                { name: "Refresh", sub: "the page asks for new data after a claim or a click" },
                { name: "Records", sub: "the list of handled claims, kept in the server's memory" },
                { name: "Totals", sub: "the number of claims, money paid and share sent to a manager" },
                { name: "Categories", sub: "money paid for each type of problem" },
                { name: "Dashboard", sub: "four headline figures and a table" },
            ],
            scenarios: [
                {
                    label: "Totals for the four example claims: $575.00 paid, lost cargo costs the most",
                    chipLabel: "Shift of 4 claims",
                    options: [
                        { label: "Session Records", value: "4 Processed Claims (Delay, Loss, Prem Damage, Unknown)" },
                        { label: "Fetch Pattern", value: "Parallel GET /api/log + GET /api/summary" },
                    ],
                    fields: [
                        {
                            label: "Logged Session Claims in _SESSION_RECORDS",
                            value: "1) Delayed $50 Std → $15.00 (Resolved) · 2) Lost $500 Std → $500.00 (Escalated) · 3) Damaged $120 Prem → $60.00 (Escalated) · 4) Unknown $10 Std → $0.00 (Escalated)",
                        },
                    ],
                    metrics: [
                        { k: "Claims handled", v: "4 Claims" },
                        { k: "Total paid", v: "$575.00" },
                        { k: "Sent to manager", v: "75.0% (3 esc / 1 res)" },
                        { k: "Costliest type", v: "LOST ($500 · 87.0%)" },
                    ],
                    output:
                        "📊 Northwind Logistics — Daily Aggregation Summary (4 Claims):\n\n• Total Exceptions Processed: `4`\n• Total Compensation Paid: `$575.00` (`$15.00 + $500.00 + $60.00 + $0.00`)\n• Escalation Rate: `75.0%` (`3` escalated / `1` auto-resolved)\n• Costliest Category: **LOST** (`$500.00` cumulative payout — `87.0%` share)\n\nCategory Payout Breakdown:\n1. LOST — 1 claim | `$500.00` | 1 escalated | `87.0%` share\n2. DAMAGED — 1 claim | `$60.00` | 1 escalated | `10.4%` share\n3. DELAYED — 1 claim | `$15.00` | 0 escalated | `2.6%` share\n4. UNKNOWN — 1 claim | `$0.00` | 1 escalated | `0.0%` share",
                    steps: [
                        {
                            title: "Ask for fresh data",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "After each claim, or when you click <strong>Refresh</strong>, the page sends two requests at the same time: <code>GET /api/log</code> for the list of claims and <code>GET /api/summary</code> for the totals. A GET request only reads data.",
                            why: "Asking for both at once saves waiting. These reads do not count toward the limit of 30 per hour, which applies only to requests that send data (POST).",
                            dataCaption: "The page's JavaScript. Promise.all starts both requests together and waits for both answers.",
                            payload: `const [logRes, summaryRes] = await Promise.all([
  fetch(\`\${API}/api/log\`),
  fetch(\`\${API}/api/summary\`)
]);`,
                        },
                        {
                            title: "Read the records",
                            uiState: "submitting",
                            buttonText: "Loading the records…",
                            statusText: "Reading the saved claims and their times…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "On the server, <code>get_triage_log()</code> returns copies of the four claims stored in <code>_SESSION_RECORDS</code>, a list held in memory. Each has a time stamp. The page shows the newest first.",
                            why: "This list is the history of what was decided. Handing out copies means the stored records are not changed by whoever reads them.",
                            dataCaption: "The four records: a delayed, a lost, a damaged and an unknown claim, each with its payout.",
                            payload: `[
  { "timestamp": "2026-10-19 09:14:02", "category": "delayed", "shipment_value": 50.0,  "compensation_amount": 15.0,  "customer_tier": "standard", "escalated": false },
  { "timestamp": "2026-10-19 09:14:18", "category": "lost",    "shipment_value": 500.0, "compensation_amount": 500.0, "customer_tier": "standard", "escalated": true },
  { "timestamp": "2026-10-19 09:14:35", "category": "damaged", "shipment_value": 120.0, "compensation_amount": 60.0,  "customer_tier": "premium",  "escalated": true },
  { "timestamp": "2026-10-19 09:14:51", "category": "unknown", "shipment_value": 10.0,  "compensation_amount": 0.0,   "customer_tier": "standard", "escalated": true }
]`,
                        },
                        {
                            title: "Add up the totals",
                            uiState: "processing",
                            statusText: "Adding the payouts and counting the escalations…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "<code>generate_daily_summary()</code> adds the four payouts to get $575.00. It counts three claims sent to a manager and one settled automatically. So the escalation rate, the share sent to a manager, is 75.0%.",
                            why: "Plain Python does the sums. AI models can make arithmetic mistakes when asked to add up columns.",
                            dataCaption: "The sums written out: the number of claims, total money, the two counts and the rate.",
                            payload: `total_exceptions   = 4
total_compensation = 15.0 + 500.0 + 60.0 + 0.0  # $575.00
escalated_count    = 3
resolved_count     = 1
escalation_rate    = (3 / 4) * 100.0            # 75.0%`,
                        },
                        {
                            title: "Group by type",
                            uiState: "processing",
                            statusText: "Adding up claims and money for each type of problem…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The same function puts the claims into four groups: delayed, damaged, lost and unknown. For each it counts the claims and adds the money paid. Lost cargo, at $500.00, is the costliest type.",
                            why: "One grand total does not show where the money goes. The groups do, along with each type's share of the total.",
                            dataCaption: "Count, money and escalations for each type. The note at the end of each line is its share of all payouts.",
                            payload: `category_breakdown = {
  "lost":    { "count": 1, "total_compensation": 500.0, "escalated": 1 }, // 87.0%
  "damaged": { "count": 1, "total_compensation": 60.0,  "escalated": 1 }, // 10.4%
  "delayed": { "count": 1, "total_compensation": 15.0,  "escalated": 0 }, //  2.6%
  "unknown": { "count": 1, "total_compensation": 0.0,   "escalated": 1 }  //  0.0%
}`,
                        },
                        {
                            title: "Show the dashboard",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The function <code>renderSummary()</code> fills four cards with the headline figures. It also fills a table with one row per type, ordered from the largest share of money to the smallest.",
                            why: "A team lead can see the state of the day at a glance, without reading every claim.",
                            dataCaption: "The headline figures the server returned for the cards.",
                            payload: `{
  "total_exceptions": 4,
  "total_compensation": 575.0,
  "escalation_rate": 75.0,
  "costliest_category": "lost",
  "costliest_category_amount": 500.0
}`,
                        },
                    ],
                },
                {
                    label: "Many small damage claims together cost more than one lost pallet",
                    chipLabel: "Shift of 8 claims",
                    options: [
                        { label: "Session Records", value: "8 Claims (6× Auto-Resolved $90 Damage + 1× $500 Loss + 1× $15 Delay)" },
                        { label: "Aggregation Insight", value: "Cumulative volume beats single outlier!" },
                    ],
                    fields: [
                        {
                            label: "High-Volume Packaging Shift Ledger",
                            value: "6× Standard Damaged parcels ($180 value → $90.00 auto-resolved each = $540.00 total) + 1× Lost pallet ($500.00 escalated) + 1× Mild Delay ($15.00 auto-resolved)",
                        },
                    ],
                    metrics: [
                        { k: "Claims handled", v: "8 Claims" },
                        { k: "Total paid", v: "$1,055.00" },
                        { k: "Sent to manager", v: "12.5% (1 esc / 7 res)" },
                        { k: "Costliest type", v: "DAMAGED ($540 · 51.2%)" },
                    ],
                    output:
                        "📊 Cumulative Volume Insight — Costliest Category Flips to **DAMAGED**:\n\n• Even though every single DAMAGED claim ($90.00) stayed *under* the $100 Standard threshold and auto-resolved without alerting a manager, 6 damaged claims accumulated `$540.00` (51.2% of total spend) — overtaking the single `$500.00` LOST escalation (47.4%)!\n• Escalation Rate: Only `12.5%` (1/8 escalated), proving why operations teams need cumulative category payout aggregation alongside per-ticket escalation alerts.",
                    steps: [
                        {
                            title: "Handle a busy shift",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "This example imagines a shift with rough parcel handling. Six Standard parcels worth $180 each are damaged and get $90.00 automatically. There is also one $500 loss and one $15 delay.",
                            why: "Each $90 claim is under the $100 limit, so no manager is alerted. Only adding them up can show the pattern.",
                            dataCaption: "The six small damage payouts and their combined cost.",
                            payload: `6 * $90.00 (Auto-Resolved) = $540.00 cumulative DAMAGED spend`,
                        },
                        {
                            title: "Read the records",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The list now holds eight claims. Seven were settled automatically and one was sent to a manager.",
                            why: "Looked at one by one, almost everything seems fine: most claims needed no person at all.",
                            dataCaption: "The count of claims settled automatically and claims escalated.",
                            payload: `resolved_count = 7, escalated_count = 1`,
                        },
                        {
                            title: "Add up the totals",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "<code>generate_daily_summary()</code> finds $1,055.00 paid across the eight claims. Only one claim was escalated, a rate of 12.5%.",
                            why: "A low escalation rate does not mean low cost. The two figures answer different questions.",
                            dataCaption: "The total money paid and the escalation rate.",
                            payload: `total_compensation = 1055.0, escalation_rate = 12.5`,
                        },
                        {
                            title: "Group by type",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "Grouped by type, the six damage claims add up to $540.00. That is more than the one lost pallet at $500.00, so <code>damaged</code> is now the costliest type.",
                            why: "Limits on single claims would miss this. Grouping shows a repeated problem that may be worth fixing at its source.",
                            dataCaption: "The money paid per type. Damaged comes first with a 51.2% share.",
                            payload: `payout_per_category = {"damaged": 540.0, "lost": 500.0, "delayed": 15.0, "unknown": 0.0}\ncostliest_category = "damaged"  # 51.2% share`,
                        },
                        {
                            title: "Show what costs most",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The dashboard puts <strong>damaged</strong> at the top of the table, with $540.00.",
                            why: "The warehouse team now has a reason to check how parcels are packed, even though no damage claim reached a manager.",
                            dataCaption: "The figures for the cards: the costliest type, its amount and the escalation rate.",
                            payload: `{ "costliest_category": "damaged", "costliest_category_amount": 540.0, "escalation_rate": 12.5 }`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/session.py",
            code: `def generate_daily_summary() -> Dict[str, Any]:
    total_exceptions = len(_SESSION_RECORDS)
    total_compensation = sum(float(r.get("compensation_amount", 0.0)) for r in _SESSION_RECORDS)
    escalated_count = sum(1 for r in _SESSION_RECORDS if r.get("escalated"))
    escalation_rate = (escalated_count / total_exceptions) * 100.0

    categories = ["delayed", "damaged", "lost", "unknown"]
    category_breakdown = {
        cat: {
            "count": sum(1 for r in _SESSION_RECORDS if r.get("category") == cat),
            "total_compensation": round(sum(float(r.get("compensation_amount", 0.0)) for r in _SESSION_RECORDS if r.get("category") == cat), 2),
            "escalated": sum(1 for r in _SESSION_RECORDS if r.get("category") == cat and r.get("escalated")),
        }
        for cat in categories
    }
    costliest_category = max(categories, key=lambda k: category_breakdown[k]["total_compensation"])
    return {"total_exceptions": total_exceptions, "total_compensation": round(total_compensation, 2), "escalation_rate": round(escalation_rate, 2), "costliest_category": costliest_category, "category_breakdown": category_breakdown}`,
            takeaways: [
                "<strong>Add up small claims too.</strong> Many claims approved automatically can together cost more than one large claim that a manager saw.",
                "<strong>Keep reading separate from sending.</strong> <code>/api/log</code> and <code>/api/summary</code> only read data, so refreshing the page does not use up the hourly limit on new claims.",
                "<strong>Use code for the sums.</strong> Once the AI model has turned a report into a clean record, ordinary code can do all the totals.",
            ],
        },
    ],
};
