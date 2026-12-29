/* ==========================================================================
   09-interviewiq — Interactive Animated Demo Walkthrough Data
   Covers:
   1) Evaluator ReAct Loop & STAR Diagnostic (POST /evaluate + 3 scoring tools)
   2) Adaptive Interviewer Agent — Pick Next Question (GET /next-question)
   3) Mid-Session AI Coach Chat & Final Executive Report (POST /coach, GET /report)
   ========================================================================== */

window.PROJECT_WALKTHROUGH = {
    id: "09-interviewiq",
    icon: "🎙️",
    title: "InterviewIQ",
    tagline: "A practice job interview with two AI agents: one scores your answers and coaches you, the other picks the next question.",
    docLink: {
        href: "explanation/interviewiq.html",
        label: "📖 Full explanation: design and code",
    },
    demos: [
        {
            id: "evaluator-react-loop",
            number: "01",
            title: "🎯 Score an answer",
            concept:
                "Authentic ReAct tool-calling evaluator: the LLM dynamically invokes score_relevance, check_star_structure, and detect_filler_words before synthesizing coaching feedback and persisting the turn in InterviewSessionMemory.",
            summary:
                "You answer a practice interview question, and an AI agent scores it with three small checking tools and writes advice. An agent is a program in which an AI model can choose tools to use before it replies.",
            watchFor:
                "Step 4. Ordinary Python code, not the AI model, works out the scores.",
            endpoint: "POST /evaluate",
            explainerHref: "explanation/interviewiq.html",
            actionLabel: "Evaluate Answer",
            busyLabel: "Checking your answer…",
            nodes: [
                { name: "Browser", sub: "the page with the question and your answer" },
                { name: "Flask server", sub: "finds the question and its expected words, and limits requests" },
                { name: "Evaluator", sub: "the agent in which an AI model picks the checks and writes the advice" },
                { name: "3 tools", sub: "Python checks for relevance, answer structure and filler words" },
                { name: "Memory", sub: "saves each scored answer and updates the page" },
            ],
            scenarios: [
                {
                    label: "Strong Behavioral STAR Answer (92/100 · STAR 100% · 0 Fillers)",
                    chipLabel: "Strong answer",
                    options: [
                        { label: "Category", value: "Behavioral (Question 1 of 5)" },
                        { label: "Expected Concepts", value: "12 rubric keywords" },
                    ],
                    fields: [
                        {
                            label: "Interview Question",
                            value: "Tell me about a time you had a major conflict or disagreement with a teammate and how you handled it.",
                        },
                        {
                            label: "Candidate Response",
                            value: "In my previous role, our team faced a major conflict and disagreement over API design. My task was achieving alignment and resolution. I facilitated technical reviews, actively listened to every perspective, and proposed a compromise. As a result, we delivered a 35% latency reduction.",
                        },
                    ],
                    metrics: [
                        { k: "Relevance score", v: "92 / 100 (9/12 kw)" },
                        { k: "STAR structure", v: "100% (S · T · A · R ✅)" },
                        { k: "Filler words", v: "0 (0.0% Density)" },
                        { k: "Tools used", v: "3 ReAct Tool Calls" },
                    ],
                    output:
                        "📊 Instant Diagnostic & AI Coach Observation (Turn #1 Logged):\n\n• `score_relevance` → 92/100 (Matched 9/12 rubric concepts via inflection-aware regex: conflict, disagreement, team, alignment, resolution, perspective, listen, compromise; missed: communication, collaborate, respect).\n• `check_star_structure` → 100.0% (`['Situation', 'Task', 'Action', 'Result']` all present, including quantifiable `35%` Result).\n• `detect_filler_words` → 0 fillers (`0.0%` density across 44 words).\n\n💬 Coach Feedback: \"Excellent behavioral response! You hit all four STAR stages cleanly—anchoring the API conflict (S/T), detailing how you facilitated reviews and listened (A), and closing with a concrete 35% latency win (R). Mentioning ongoing team collaboration norms would push relevance to 100.\"",
                    steps: [
                        {
                            title: "Write your answer",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "The page shows Question 1, about a disagreement with a teammate, and fills in a prepared answer. The answer follows STAR, a way to tell a work story in four parts: Situation, Task, Action and Result. You then click <strong>Evaluate Answer</strong>.",
                            why: "Each question has 12 keywords that a good answer is expected to touch on. This list, called a rubric, is what the answer is later compared with.",
                            dataCaption: "The question number, its category and the 12 expected keywords.",
                            payload: `{
  "question_id": 1,
  "category": "Behavioral",
  "expected_keywords": ["conflict", "disagreement", "perspective", "listen", "communication", "compromise", "resolution", "collaborate", "respect", "team", "alignment", "outcome"]
}`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            buttonText: "Sending your answer…",
                            statusText: "Checking the answer and looking up the question's keywords…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends the answer to <code>POST /evaluate</code> on a Flask server (Flask is a Python web framework). The server checks that the answer is not empty and that the limit of 30 requests per hour is not used up. It then looks up the question's keywords and hands both to the evaluator agent.",
                            why: "The keywords are kept on the server, in <code>interview_bank.py</code>. The browser cannot send its own list to get a better score.",
                            dataCaption: "The request: the question number and the start of the answer.",
                            payload: `POST /evaluate HTTP/1.1
{
  "question_id": 1,
  "answer": "In my previous role, our team faced a major conflict and disagreement over API design..."
}`,
                        },
                        {
                            title: "Model picks checks",
                            uiState: "processing",
                            statusText: "The model is asking for three checks…",
                            nodeStates: ["done", "done", "tool", "idle", "idle"],
                            what: "The agent asks an LLM (large language model, an AI that reads and writes text) what to do. The model asks for three tools, which are functions in the app's code: one for relevance, one for STAR parts and one for filler words such as um. If Groq, an AI service, garbles such a request, <code>_create_with_retry()</code> handles it.",
                            why: "The model is not allowed to make up scores. It asks code to measure, and keeps the writing of advice for itself. This ask, act and read pattern is often called ReAct.",
                            dataCaption: "The model's three tool requests, each naming a function and the values to pass to it.",
                            payload: `"tool_calls": [
  { "id": "call_rel",  "function": { "name": "score_relevance",     "arguments": "{\\"answer\\": \\"...\\", \\"expected_keywords\\": [...]}" } },
  { "id": "call_star", "function": { "name": "check_star_structure", "arguments": "{\\"answer\\": \\"...\\"}" } },
  { "id": "call_fil",  "function": { "name": "detect_filler_words",  "arguments": "{\\"answer\\": \\"...\\"}" } }
]`,
                        },
                        {
                            title: "Run the three checks",
                            uiState: "processing",
                            statusText: "Checking keywords, STAR parts and filler words…",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            what: "Python runs the three tools. A text-pattern check finds 9 of the 12 keywords, counting <code>listened</code> as <code>listen</code>, which the scoring turns into 92 out of 100. All four STAR parts are found, and there are no filler words.",
                            why: "Fixed rules give the same score every time for the same answer. The results come back as named numbers, not sentences, so they can be added up later.",
                            dataCaption: "The three results: relevance score 92, STAR score 100 and zero filler words.",
                            payload: `results_out = {
  "score_relevance":      { "score": 92, "total_matched": 9, "total_expected": 12, "unmatched_keywords": ["communication", "collaborate", "respect"] },
  "check_star_structure": { "star_score": 100.0, "is_star_complete": true, "covered_components": ["Situation", "Task", "Action", "Result"] },
  "detect_filler_words":  { "total_filler_count": 0, "filler_density_per_100_words": 0.0, "detected_fillers": {} }
}`,
                        },
                        {
                            title: "Show the advice",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The model is called again, reads the three results and writes specific, encouraging advice. <code>memory.add_turn()</code> saves this as Turn 1 (one question and answer) in the session memory. The page then shows the scores, lights up all four STAR letters and updates the scorecard.",
                            why: "The saved scores are used later: to choose the next question, to answer the coach chat and to build the final report.",
                            dataCaption: "The saved record of this turn: the three results and the start of the advice.",
                            payload: `{
  "turn": 1,
  "relevance_evaluation": { "score": 92 },
  "star_evaluation":      { "star_score": 100.0, "is_star_complete": true },
  "filler_evaluation":    { "total_filler_count": 0, "filler_density_per_100_words": 0.0 },
  "feedback": "Excellent behavioral response! You hit all four STAR stages cleanly..."
}`,
                        },
                    ],
                },
                {
                    label: "Weak Filler-Heavy Answer (28/100 · STAR 25% · High Fillers)",
                    chipLabel: "Weak answer",
                    options: [
                        { label: "Category", value: "Behavioral (Question 1 of 5)" },
                        { label: "Expected Concepts", value: "12 rubric keywords" },
                    ],
                    fields: [
                        {
                            label: "Interview Question",
                            value: "Tell me about a time you had a major conflict or disagreement with a teammate and how you handled it.",
                        },
                        {
                            label: "Candidate Response",
                            value: "Um, at my previous company, basically like a teammate had a disagreement with my PR, you know. Honestly I sort of told them my code worked right, so they eventually merged it.",
                        },
                    ],
                    metrics: [
                        { k: "Relevance score", v: "⚠️ 28 / 100 (2/12 kw)" },
                        { k: "STAR structure", v: "⚠️ 25% (Only 'S')" },
                        { k: "Filler words", v: "⚠️ 7 (21.9% Density)" },
                        { k: "Missing parts", v: "Task · Action · Result" },
                    ],
                    output:
                        "📊 Instant Diagnostic & AI Coach Observation:\n\n• `score_relevance` → 28/100 (Matched only 2/12 concepts: `disagreement`, `teammate/team`; missed `listen`, `perspective`, `compromise`, `resolution`, `alignment`, `outcome`).\n• `check_star_structure` → 25.0% (Covered `['Situation']` via 'at my previous company'; Missing `['Task', 'Action', 'Result']`).\n• `detect_filler_words` → 7 fillers (`21.9%` density!): `um (1), basically (1), like (1), you know (1), honestly (1), sort of (1), right (1)`.\n\n💬 Coach Feedback: \"You set the Situation, but 7 filler words (21.9% density) undercut clarity, and Task, Action, and Result are missing. Reframe around listening to your teammate's perspective (Action), finding an engineering compromise, and measuring the post-merge outcome (Result).\"",
                    steps: [
                        {
                            title: "Write a weak answer",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click <strong>Load Weak Answer</strong>. It fills the box with a loose reply full of filler words, the extra words people say while thinking: <em>um, basically, like, you know, honestly, sort of</em>.",
                            why: "This is the kind of answer someone might give without preparing. It shows what the checks do when an answer is poor.",
                            dataCaption: "The request data: the same question and the start of the casual answer.",
                            payload: `{ "question_id": 1, "answer": "Um, at my previous company, basically like a teammate had a disagreement..." }`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends the answer to <code>POST /evaluate</code>. The server, built with Flask (a Python web framework), checks it and calls <code>EvaluatorAgent.evaluate_answer()</code>, the part of the app that scores answers.",
                            why: "A poor answer travels exactly the same road as a good one. Nothing is judged until the checks run.",
                            dataCaption: "In short: the answer goes in with Question 1 and its 12 expected keywords.",
                            payload: `POST /evaluate -> Question #1 rubric (12 expected keywords)`,
                        },
                        {
                            title: "Model picks checks",
                            uiState: "processing",
                            nodeStates: ["done", "done", "tool", "idle", "idle"],
                            what: "The agent's AI model again asks for all three tools: <code>score_relevance</code>, <code>check_star_structure</code> and <code>detect_filler_words</code>.",
                            why: "Good and weak answers are measured by the same rules, so their scores can be compared fairly.",
                            dataCaption: "The names of the three tools the model asked for.",
                            payload: `tool_calls = ["score_relevance", "check_star_structure", "detect_filler_words"]`,
                        },
                        {
                            title: "Run the three checks",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "warn", "idle"],
                            nodeSubs: { 3: "scored the answer 28 out of 100 and found 7 filler words" },
                            what: "Only 2 of the 12 keywords are found, which gives 28 out of 100. STAR means Situation, Task, Action, Result, and only the Situation is found (25%). There are 7 filler words, which is 21.9 for every 100 words.",
                            why: "Each weakness is reported separately, with the missing keywords and STAR parts. That tells you what to fix, not only that the answer was weak.",
                            dataCaption: "The three results: a low relevance score, three missing STAR parts and 7 filler words.",
                            payload: `{
  "score_relevance":      { "score": 28, "total_matched": 2, "unmatched_keywords": ["conflict", "perspective", "listen", "compromise", "resolution"] },
  "check_star_structure": { "star_score": 25.0, "covered_components": ["Situation"], "missing_components": ["Task", "Action", "Result"] },
  "detect_filler_words":  { "total_filler_count": 7, "filler_density_per_100_words": 21.9 }
}`,
                        },
                        {
                            title: "Show how to fix it",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "warn", "done"],
                            what: "The model turns the results into helpful advice. The session memory records this turn with its score of 28. The page lights only the S of STAR and marks the high share of filler words in amber.",
                            why: "The saved low score lets the interviewer and the coach react to it later, for example when choosing the next question.",
                            dataCaption: "The short record saved for this turn: relevance, STAR score and number of fillers.",
                            payload: `{ "turn": 1, "relevance": 28, "star_score": 25.0, "fillers": 7 }`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/agent.py",
            code: `def _run_loop(self, messages: list, results_out: dict | None = None) -> str:
    for _ in range(MAX_TOOL_ROUNDS):
        response = self._create_with_retry(
            model=self._model, messages=messages, tools=TOOLS_SCHEMA, tool_choice="auto"
        )
        msg = response.choices[0].message
        if not msg.tool_calls:
            return msg.content or ""

        messages.append(msg)
        for call in msg.tool_calls:
            args = json.loads(call.function.arguments) if call.function.arguments else {}
            result = self._tool_functions[call.function.name](args)
            if results_out is not None and call.function.name != "generate_final_report":
                results_out[call.function.name] = result
            messages.append({
                "role": "tool",
                "tool_call_id": call.id,
                "content": result if isinstance(result, str) else json.dumps(result),
            })`,
            takeaways: [
                "<strong>Tools return structured data.</strong> Each check in <code>tools.py</code> returns a Python dict (named values), so the model can explain the results and the session memory can add up exact numbers.",
                "<strong>Allow for word forms.</strong> The keyword check counts related forms, such as <code>listened</code> for <code>listen</code>, so natural wording is not unfairly marked as missing.",
                "<strong>It still works without a key.</strong> With no API key set, <code>_deterministic_evaluate()</code> runs the same three checks offline, without calling an AI model.",
            ],
        },
        {
            id: "adaptive-interviewer-agent",
            number: "02",
            title: "🧭 Pick the next question",
            concept:
                "Minimalist two-agent orchestration: a specialized InterviewerAgent reads shared InterviewSessionMemory (read-only, zero scoring tools) to drill weak skill families (<60/100) or switch families for breadth after strong answers.",
            summary:
                "A second AI agent, the Interviewer, chooses your next question from your scores so far. An agent here is a part of the app with one job, helped by an AI model. It reads the saved results but never scores answers.",
            watchFor:
                "Step 4. A low score keeps you on similar skills, and a good score moves you to different ones.",
            endpoint: "GET /next-question",
            explainerHref: "explanation/interviewiq.html",
            actionLabel: "🧭 Interviewer: Pick Next",
            busyLabel: "Choosing your next question…",
            nodes: [
                { name: "Button", sub: "the click that sends GET /next-question" },
                { name: "Memory", sub: "the saved scores, which the Interviewer only reads" },
                { name: "Summary", sub: "a short recap of the scores, built by build_summary()" },
                { name: "Interviewer", sub: "the second agent, an AI model with a simple rule as backup" },
                { name: "Question", sub: "the chosen question, loaded on the page" },
            ],
            scenarios: [
                {
                    label: "Weak Technical Score (22/100) → System Design Engineering Probe",
                    chipLabel: "After a weak score",
                    options: [
                        { label: "Prior Session Turns", value: "T1 Behavioral 92/100 · T2 Technical 22/100" },
                        { label: "Weak Threshold", value: "< 60 / 100 (Stay in Family)" },
                    ],
                    fields: [
                        {
                            label: "Shared Session Memory Snapshot",
                            value: "Turn 1 [Behavioral · people]: 92/100 | Turn 2 [Technical · engineering]: 22/100 (WEAK) | Remaining: Problem-Solving, Leadership, System Design",
                        },
                    ],
                    metrics: [
                        { k: "Last score", v: "22/100 (< 60 WEAK)" },
                        { k: "Question family", v: "engineering (Stay)" },
                        { k: "Chosen category", v: "System Design (Q5)" },
                        { k: "Who decided", v: "llm (JSON verified)" },
                    ],
                    output:
                        "🧭 InterviewerAgent Decision (`GET /next-question`):\n\n• Chosen Question: Question #5 — **System Design** (*\"How would you design a distributed URL shortening service like TinyURL capable of handling billions of redirects?\"*)\n• Candidate-Facing Reason: *\"Your Technical microservices answer scored 22/100, so we're staying in the engineering family with System Design to give you another shot at distributed architecture skills.\"*\n• Policy Applied: Relevance `22 < 60` (`WEAK_THRESHOLD`) → stay within `engineering` (`Technical`, `System Design`, `Problem-Solving`) rather than jumping back to `people`.",
                    steps: [
                        {
                            title: "Ask for the next one",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You have scored 92 out of 100 on a Behavioral question and 22 on a Technical one. You click <strong>Interviewer: Pick Next</strong>. The browser sends <code>GET /next-question</code>, a request that only asks for information.",
                            why: "Because it only reads, this request does not count against the limit of 30 POST requests per hour. POST requests are the ones that send answers and coach questions.",
                            dataCaption: "The request, with a note: the memory already holds two answered questions.",
                            payload: `GET /next-question HTTP/1.1
# Shared _memory holds 2 completed turns (Q1 Behavioral=92, Q2 Technical=22)`,
                        },
                        {
                            title: "Find what is left",
                            uiState: "submitting",
                            buttonText: "Reading your results…",
                            statusText: "Finding the questions you have not answered yet…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The server calls <code>choose_next()</code>, which reads the saved turns (one question and answer each). Questions 1 and 2 are done, so Problem-Solving, Leadership and System Design remain. Categories form two families: people (Behavioral, Leadership) and engineering (the other three).",
                            why: "The two agents share information through one memory object inside the app. No network messages between them are needed.",
                            dataCaption: "The answered question numbers, the remaining categories and the family of each category.",
                            payload: `answered_ids = {1, 2}
available = ["Problem-Solving", "Leadership", "System Design"]
CATEGORY_FAMILIES = {
  "Behavioral": "people", "Leadership": "people",
  "Technical": "engineering", "System Design": "engineering", "Problem-Solving": "engineering"
}`,
                        },
                        {
                            title: "Summarize your scores",
                            uiState: "processing",
                            statusText: "Writing a short recap of your scores…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "<code>build_summary()</code> turns the saved results into a few plain lines. It lists each score, marks the latest answer as weak because it is below 60, and names the categories still available. STAR in these lines is a score for how well an answer is structured.",
                            why: "The Interviewer needs the scores, not the full answers. A short recap means far less text to send to the model.",
                            dataCaption: "The text the Interviewer's model will read: two scores, the verdict and the available categories.",
                            payload: `Answers so far (2):
- Turn 1 [Behavioral]: relevance 92/100, STAR 100.0%, fillers 0
- Turn 2 [Technical]: relevance 22/100, STAR 0.0%, fillers 0
Most recent answer: Technical (22/100, weak).
Available categories: Problem-Solving, Leadership, System Design.`,
                        },
                        {
                            title: "Choose the category",
                            uiState: "processing",
                            statusText: "Staying with engineering skills and choosing a category…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "An LLM (large language model, an AI that writes text) is told: after a score below 60, stay in the same family. It picks <code>System Design</code>, in the engineering family. <code>_parse_reply()</code> checks that this category is still available. If not, a fixed rule, <code>_rule_based()</code>, decides.",
                            why: "A model can answer with something that is not on the list. The check and the backup rule mean the app can still choose a valid question.",
                            dataCaption: "The model's reply in JSON, a standard text format: the category and a reason written to you.",
                            payload: `// Interviewer LLM JSON response:
{
  "category": "System Design",
  "reason": "Your Technical answer scored 22/100, so let's stay in engineering with System Design to practice distributed architecture."
}`,
                        },
                        {
                            title: "Show the question",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The server returns question number 5, its category and the reason. The page shows the reason in a banner and jumps to question 5, about designing a web address shortening service like TinyURL.",
                            why: "You can see why the interview changed direction, instead of getting a new question with no explanation.",
                            dataCaption: "The server's answer. source says the AI model made the choice (llm), not the backup rule.",
                            payload: `{
  "done": false,
  "question_id": 5,
  "category": "System Design",
  "reason": "Your Technical answer scored 22/100, so let's stay in engineering with System Design to practice distributed architecture.",
  "source": "llm"
}`,
                        },
                    ],
                },
                {
                    label: "Strong Engineering Turn (96/100) → Leadership Escalation",
                    chipLabel: "After strong score",
                    options: [
                        { label: "Prior Session Turns", value: "T1 Behavioral 92 · T2 Technical 98 · T3 SysDesign 96" },
                        { label: "Breadth Rule", value: ">= 60 / 100 (Switch Family)" },
                    ],
                    fields: [
                        {
                            label: "Shared Session Memory Snapshot",
                            value: "Turn 1 [Behavioral · people]: 92/100 | Turn 2 [Technical · engineering]: 98/100 | Turn 3 [System Design · engineering]: 96/100 (STRONG) | Remaining: Problem-Solving, Leadership",
                        },
                    ],
                    metrics: [
                        { k: "Last score", v: "96/100 (>= 60 STRONG)" },
                        { k: "Family change", v: "engineering → people" },
                        { k: "Chosen category", v: "Leadership (Q4)" },
                        { k: "Who decided", v: "llm (Breadth Rule)" },
                    ],
                    output:
                        "🧭 InterviewerAgent Decision (`GET /next-question`):\n\n• Chosen Question: Question #4 — **Leadership** (*\"Tell me about a high-stakes project you led where you had to manage tight deadlines and shifting requirements.\"*)\n• Candidate-Facing Reason: *\"Strong System Design answer (96/100) — switching from engineering back to people/executive skills with Leadership to test breadth under tight deadlines.\"*\n• Policy Applied: Relevance `96 >= 60` (`STRONG`) → switch family (`engineering` → `people`) to evaluate executive leadership and stakeholder management.",
                    steps: [
                        {
                            title: "Ask for the next one",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You scored 96 out of 100 on the System Design question and click <strong>Interviewer: Pick Next</strong>. The browser sends <code>GET /next-question</code>.",
                            why: "By now three strong answers are saved. The choice will be based on them.",
                            dataCaption: "The request and the numbers of the questions already answered: 1, 2 and 5.",
                            payload: `GET /next-question -> answered_ids = {1, 2, 5}`,
                        },
                        {
                            title: "Find what is left",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "Two categories remain: Problem-Solving, in the engineering family, and Leadership, in the people family.",
                            why: "One category is left in each family, so the agent can either stay or switch.",
                            dataCaption: "The list of categories that have not been answered.",
                            payload: `available = ["Problem-Solving", "Leadership"]`,
                        },
                        {
                            title: "Summarize your scores",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "<code>build_summary()</code> marks the latest answer, System Design, as strong because 96 is 60 or more.",
                            why: "The label strong is the signal to move to the other family and test a different kind of skill.",
                            dataCaption: "Two lines of the recap: the latest score and the categories still available.",
                            payload: `Most recent answer: System Design (96/100, strong).\nAvailable categories: Problem-Solving, Leadership.`,
                        },
                        {
                            title: "Choose the category",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The Interviewer switches from the engineering family to the people family and chooses <strong>Leadership</strong>, question number 4.",
                            why: "After you have shown a skill, asking about another one tells more about you. Human interviewers often do the same.",
                            dataCaption: "The reply in JSON, a standard text format: the category and the reason.",
                            payload: `{"category": "Leadership", "reason": "Strong System Design answer (96/100) — switching to Leadership to test breadth."}`,
                        },
                        {
                            title: "Show the question",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The page shows a banner about the switch to Leadership and loads question 4, which comes with its own 12 expected keywords.",
                            why: "Your next answer will be scored against those keywords, in the same way as the earlier ones.",
                            dataCaption: "The server's answer: question 4, Leadership, chosen by the AI model.",
                            payload: `{ "done": false, "question_id": 4, "category": "Leadership", "source": "llm" }`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/interviewer_agent.py",
            code: `def choose_next(self, memory) -> dict | None:
    answered_ids = {t["question_id"] for t in memory.turns}
    remaining = [q for q in QUESTIONS if q["id"] not in answered_ids]
    if not remaining:
        return None
    available = list(dict.fromkeys(q["category"] for q in remaining))

    # Ask specialized LLM planner first; fall back deterministically to _rule_based()
    decision = self._ask_llm(memory, available) if (self._client and len(available) > 1) else None
    if decision is None:
        decision = self._rule_based(memory, available)

    question = next(q for q in remaining if q["category"] == decision["category"])
    return {**decision, "question": question}`,
            takeaways: [
                "<strong>One job per agent.</strong> <code>EvaluatorAgent</code> scores answers with tools. <code>InterviewerAgent</code> only chooses what comes next, uses no tools and only reads the shared memory.",
                "<strong>Send a summary, not everything.</strong> The second agent gets a few lines of scores instead of the full answers, which keeps the request small and quick.",
                "<strong>Check the model's choice.</strong> The app accepts only a category that is still available. If the model fails, <code>_rule_based()</code> makes the choice instead.",
            ],
        },
        {
            id: "coach-chat-and-report",
            number: "03",
            title: "🤖 Coach and final report",
            concept:
                "Eliminates LLM recency bias during mid-session meta-questions ('What is my weakest area so far?') by calling generate_final_report over InterviewSessionMemory's global 3-key tuple sort, and compiles the Final Executive Assessment.",
            summary:
                "You can ask an AI coach about your progress at any time, or open a final report. Both use every saved score, not only the latest one. A score shows how well an answer covered the words expected for that question.",
            watchFor:
                "Step 4. Plain Python code finds your weakest answer, so the latest good one cannot hide it.",
            endpoint: "POST /coach · GET /report",
            explainerHref: "explanation/interviewiq.html",
            actionLabel: "Ask Coach / Pull Report",
            busyLabel: "Going through all your answers…",
            nodes: [
                { name: "Browser", sub: "the page with the coach chat and the report button" },
                { name: "Flask", sub: "the server, which passes the request to the agent or the memory" },
                { name: "Report tool", sub: "gathers the results of every answer in the session" },
                { name: "Weakest turn", sub: "found by comparing relevance, structure and filler words" },
                { name: "Reply", sub: "a chat answer or a report window" },
            ],
            scenarios: [
                {
                    label: "Mid-Session Meta-Query: 'What is my weakest area so far?'",
                    chipLabel: "Weakest area?",
                    options: [
                        { label: "Endpoint", value: "POST /coach" },
                        { label: "Session State", value: "T1: 92 · T2: 28 (Weakest!) · T3: 94 (Latest)" },
                    ],
                    fields: [
                        {
                            label: "Candidate Coach Chat Question",
                            value: "What is my weakest area so far, and what specific concepts did I miss?",
                        },
                    ],
                    metrics: [
                        { k: "Latest answer", v: "94/100 (Recency Trap)" },
                        { k: "Weakest so far", v: "Turn 2 Technical (28)" },
                        { k: "Tool used", v: "generate_final_report" },
                        { k: "Session average", v: "71.3 / 100 (3 Turns)" },
                    ],
                    output:
                        "🤖 InterviewIQ Coach Reply (Grounded in Full-Session Tool Aggregation):\n\n\"Across your 3 answers so far (71/100 average relevance), your weakest area is **Turn 2 — Technical (Microservices Architecture)** at **28/100** (even though your most recent Problem-Solving answer was a strong 94/100!).\n\nOn Turn 2, you missed core distributed-systems concepts including **api gateway, kafka/message queue, circuit breaker, database per service, and idempotency**. Before your next engineering turn, focus on decoupling data stores and handling async failure modes.\"",
                    steps: [
                        {
                            title: "Ask about weak spots",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "Your scores so far are 92, then 28, then 94 out of 100. You ask the coach: what is my weakest area so far, and what did I miss?",
                            why: "The latest answer was good, which can mislead an AI model that pays most attention to what it saw last. This is called recency bias.",
                            dataCaption: "The question as the page sends it, without leaving the current interview question.",
                            payload: `{
  "query": "What is my weakest area so far, and what specific concepts did I miss?"
}`,
                        },
                        {
                            title: "Send it to the agent",
                            uiState: "submitting",
                            buttonText: "Asking the coach…",
                            statusText: "Passing your question to the coach…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends the question to <code>POST /coach</code>. The server, built with Flask (a Python web framework), passes it to <code>ask_agent()</code>. This uses the same loop that scores answers: an AI model may ask to run tools, which are functions in the app, before it replies.",
                            why: "One loop handles both jobs, scoring an answer and coaching you about the whole session.",
                            dataCaption: "The two messages for the model: the app's standing instructions and your question.",
                            payload: `messages = [
  {"role": "system", "content": SYSTEM_PROMPT},
  {"role": "user",   "content": "What is my weakest area so far, and what specific concepts did I miss?"}
]`,
                        },
                        {
                            title: "Fetch all the results",
                            uiState: "processing",
                            statusText: "The model is asking for the results of all your answers…",
                            nodeStates: ["done", "done", "tool", "idle", "idle"],
                            what: "The model asks for the tool <code>generate_final_report</code>. It returns figures for every turn (one question and answer) saved in the session memory.",
                            why: "Each request starts with a new message list, so the model does not see your earlier answers. It has to fetch them from the app's memory, where they are stored exactly.",
                            dataCaption: "The model's tool request. It needs no input values.",
                            payload: `"tool_calls": [{
  "id": "call_rep_01",
  "function": { "name": "generate_final_report", "arguments": "{}" }
}]`,
                        },
                        {
                            title: "Find the weakest answer",
                            uiState: "processing",
                            statusText: "Comparing every answer to find the weakest…",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            what: "<code>get_weakest_area()</code> compares all turns by relevance score, then STAR score, then filler words. STAR scores how complete the story is (Situation, Task, Action, Result), and fillers are words like um. Turn 2 is the weakest, at 28, and its missed keywords are picked out.",
                            why: "Ordinary Python sorting treats old and new answers alike, so the order of your answers does not decide which one is called weakest.",
                            dataCaption: "Each turn as relevance, STAR score and filler count (negated), then the keywords Turn 2 missed.",
                            payload: `# sort_key(turn) = (rel, star, -fillers):
# Turn 1 [Behavioral]:      (92, 100.0, 0)
# Turn 2 [Technical]:       (28,   0.0, 0)  <-- min() GLOBAL WEAKEST!
# Turn 3 [Problem-Solving]: (94, 100.0, 0)
# Unmatched on Turn 2: ["api gateway", "kafka", "circuit breaker", "database per service", "idempotency"]`,
                        },
                        {
                            title: "Show the advice",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The model reads the figures and replies in the chat. It names Turn 2 and its score of 28, and lists the ideas about microservices (software built from many small services) that the answer missed.",
                            why: "The advice is based on stored figures, so it points at a real gap and tells you what to study next.",
                            dataCaption: "A shortened view of the reply the server sends to the chat panel.",
                            payload: `{
  "response": "Across your 3 answers so far (71/100 average), your weakest area is Turn 2 — Technical (28/100). Focus on api gateway, kafka, circuit breaker, database per service, and idempotency..."
}`,
                        },
                    ],
                },
                {
                    label: "Final Hiring Readiness Executive Report (GET /report)",
                    chipLabel: "Final report",
                    options: [
                        { label: "Endpoint", value: "GET /report" },
                        { label: "Completed Session", value: "4 Questions Answered across 4 Categories" },
                    ],
                    fields: [
                        {
                            label: "Session Scorecard Rollup Input",
                            value: "T1 Behavioral (92, STAR 100%, 0 fil) · T2 Technical (28, STAR 0%, 2 fil) · T3 Problem-Solving (94, STAR 100%, 0 fil) · T4 Leadership (91, STAR 100%, 1 fil)",
                        },
                    ],
                    metrics: [
                        { k: "Average score", v: "76.3 / 100 (4 Qs)" },
                        { k: "STAR success", v: "75.0% (3/4 >= 75%)" },
                        { k: "Total fillers", v: "3 (avg 0.8 / turn)" },
                        { k: "Best and worst", v: "Prob-Solv 94 / Tech 28" },
                    ],
                    output:
                        "🏆 InterviewIQ Final Assessment Report:\n\n• Top-Line KPIs: 4 Questions Answered | Average Relevance: 76.3/100 | STAR Framework Mastery: 75.0% | Total Fillers: 3 (0.8/turn).\n• Strongest Area: Problem-Solving (94/100 — Production Incident Diagnosis).\n• Weakest Area (Needs Focus): Technical (28/100 — Missing: api gateway, kafka, circuit breaker, database per service, idempotency).\n• Coach Recommendations:\n  1. Knowledge Depth: Solid baseline (76.3/100); deepen distributed microservices trade-offs.\n  2. Delivery: Clean, articulate delivery with minimal filler words (0.8/turn).\n  3. Structure: Consistently strong STAR narrative (75.0% mastery) with measurable Results.",
                    steps: [
                        {
                            title: "Open the final report",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "After answering 4 questions, you click <strong>Final Report</strong>. The browser sends <code>GET /report</code>, a request that only asks for information.",
                            why: "A GET request does not count against the limit on POST requests, so you can open the report again and again.",
                            dataCaption: "The request itself. It carries no data, because the server already holds the session.",
                            payload: `GET /report HTTP/1.1`,
                        },
                        {
                            title: "Ask the memory",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The server, built with Flask (a Python web framework), calls <code>_memory.generate_final_report_dict()</code> directly. No AI model is asked.",
                            why: "The results of every answer are already saved as numbers, so simple code can build the report at once.",
                            dataCaption: "The single function call that builds the report.",
                            payload: `_memory.generate_final_report_dict()`,
                        },
                        {
                            title: "Add up the scores",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The code works out the average relevance score and counts the answers that scored at least 75% on STAR (Situation, Task, Action, Result, the four parts of a good work story). It also adds up filler words, such as um, and averages the score for each category.",
                            why: "Every figure in the report comes from saved check results, so the same session gives the same numbers.",
                            dataCaption: "The count of well-structured answers, 3 of 4, and the score for each category.",
                            payload: `star_compliant = sum(1 for t in turns if star_score >= 75)  # 3 / 4 = 75.0%\ncategory_breakdown = {"Behavioral": 92.0, "Technical": 28.0, "Problem-Solving": 94.0, "Leadership": 91.0}`,
                        },
                        {
                            title: "Find best and worst",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "<code>get_strongest_area()</code> and <code>get_weakest_area()</code> pick the best and worst turns by comparing relevance, then structure, then fillers. For the weakest one, up to 5 missed keywords are collected.",
                            why: "Knowing your best and worst answers, and the words you missed, shows what to study after the interview.",
                            dataCaption: "The strongest turn (94) and the weakest turn (28) with its missed keywords.",
                            payload: `strongest = {"category": "Problem-Solving", "relevance_score": 94}\nweakest   = {"category": "Technical", "relevance_score": 28, "unmatched_keywords": ["api gateway", "kafka", "circuit breaker", "database per service", "idempotency"]}`,
                        },
                        {
                            title: "Show the report",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The server returns the figures as JSON (a standard text format for data) together with a formatted text report. The page shows the report in a full-screen window.",
                            why: "You get the whole session in one place: the average, the structure, the fillers, the best and worst areas and advice.",
                            dataCaption: "Four of the headline figures the server returns.",
                            payload: `{
  "total_questions": 4,
  "average_relevance": 76.3,
  "star_compliance_rate": 75.0,
  "total_fillers": 3
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/agent.py",
            code: `def get_weakest_area(self) -> dict | None:
    if not self._turns:
        return None

    # 3-key tuple sort explicitly avoids LLM recency bias:
    # lower relevance, lower STAR %, higher filler count = weaker turn
    def sort_key(turn):
        r = turn["results"]
        rel = r.get("score_relevance", {}).get("score", 50)
        star = r.get("check_star_structure", {}).get("star_score", 50)
        fillers = r.get("detect_filler_words", {}).get("total_filler_count", 0)
        return (rel, star, -fillers)

    weakest = min(self._turns, key=sort_key)
    rel_data = weakest["results"].get("score_relevance", {})
    return {
        "turn_id": weakest["turn_id"],
        "category": weakest["category"],
        "relevance_score": rel_data.get("score", 0),
        "unmatched_keywords": rel_data.get("unmatched_keywords", []),
    }`,
            takeaways: [
                "<strong>Let code do the ranking.</strong> A model can give too much weight to the latest message (recency bias). Python's <code>min()</code> and <code>max()</code> compare every turn the same way.",
                "<strong>One agent, two uses.</strong> <code>generate_final_report</code> is offered to the agent as a tool, so you can ask about your progress in your own words at any point in the interview.",
                "<strong>The report needs no AI call.</strong> Scores are saved as structured data, so <code>GET /report</code> builds the summary in Python without spending any tokens (pieces of text a model reads or writes).",
            ],
        },
    ],
};
