/* ==========================================================================
   08-ai-mcp-evals — data for the step-by-step demo walkthrough
   Covers:
   1) FastMCP Direct Client (stdio subprocess handshake, tools/list, tools/call)
   2) FastMCP Tool Agent (MCP -> OpenAI schema bridge + Groq tool-calling loop)
   3) Automated Evaluation Suite (5-case dual-assertion CI harness)
   ========================================================================== */

window.PROJECT_WALKTHROUGH = {
    id: "08-ai-mcp-evals",
    icon: "🔌",
    title: "AI MCP & Evals",
    tagline: "Three demos about giving an AI model tools through MCP, a shared standard for that, and then testing that it uses them correctly.",
    docLink: {
        href: "theory/mcp-evals.html",
        label: "📖 Theory Guide: MCP & Agent Evals",
    },
    demos: [
        {
            id: "mcp-client",
            number: "01",
            title: "🔌 Direct MCP Client",
            concept:
                "Pure Model Context Protocol plumbing without an LLM: spawns cricket_server.py over stdio, completes the JSON-RPC initialize handshake, discovers tools via tools/list, and executes tools/call.",
            summary:
                "A small program asks a cricket tool server what tools it has and then runs one. It uses MCP (Model Context Protocol), a shared standard for this, and no AI model is involved.",
            watchFor:
                "Step 4. The client asks the server which tools exist instead of having them written into its own code.",
            endpoint: "POST /api/mcp-client",
            explainerHref: "explanation/mcp-client.html",
            actionLabel: "Invoke MCP Tool",
            busyLabel: "Starting the tool server…",
            nodes: [
                { name: "Browser", sub: "the page where you choose a tool and type its input" },
                { name: "Server", sub: "the Flask web server, which starts the MCP client" },
                { name: "Pipe", sub: "the link to cricket_server.py through its input and output" },
                { name: "Tool list", sub: "a greeting, then a request for the list of tools" },
                { name: "Tool call", sub: "runs the chosen tool and reads back its text result" },
            ],
            scenarios: [
                {
                    label: "get_live_score ('India vs West Indies')",
                    chipLabel: "Live match score",
                    options: [{ label: "MCP Tool", value: "get_live_score (Match Score)" }],
                    fields: [{ label: "teams Argument", value: "India vs West Indies" }],
                    metrics: [
                        { k: "Connection", v: "stdio JSON-RPC 2.0" },
                        { k: "Server name", v: "Cricket-Score-Server" },
                        { k: "Tools found", v: "2 (@mcp.tool)" },
                        { k: "AI tokens used", v: "0 (Deterministic)" },
                    ],
                    output:
                        "🔌 FastMCP Direct Response (0 LLM tokens — pure JSON-RPC over stdio):\n\nDiscovered Server Tools: `get_live_score(teams)`, `get_player_stats(player_name)`\n\n`tools/call` Result:\n{\n  \"series\": \"India vs West Indies ODI Series, Sep-Oct 2026 (DEMO DATA)\",\n  \"match\": \"2nd ODI\",\n  \"status\": \"LIVE\",\n  \"india\": \"287/6 (50 overs)\",\n  \"west_indies\": \"198/5 (38.2 overs)\",\n  \"target\": 288,\n  \"required\": \"90 runs from 70 balls\",\n  \"series_score\": \"India lead 1-0\"\n}",
                    steps: [
                        {
                            title: "Choose a tool",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You pick the tool <code>get_live_score</code> and give it <code>India vs West Indies</code>. A tool is a function that a program offers to others. Here it is offered through MCP (Model Context Protocol), a shared standard for connecting tools to AI apps. No AI model is involved in this demo.",
                            why: "Trying a tool by hand first shows that the tool itself works. A later mistake by an AI model cannot then be confused with a broken tool.",
                            dataCaption: "The two things the page will send: the name of the tool and the value it needs.",
                            payload: `{
  "tool_name": "get_live_score",
  "tool_args": { "teams": "India vs West Indies" }
}`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            buttonText: "Sending your choice…",
                            statusText: "Starting the async client with asyncio.run()…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends your choice to <code>POST /api/mcp-client</code>. The app's server, built with Flask (a Python web framework), checks the rate limit, a cap on how many requests you may send. It then starts the async (able to wait without blocking) MCP client with <code>asyncio.run()</code>.",
                            why: "A normal Flask request handler cannot wait on async code by itself. <code>asyncio.run()</code> is the bridge that lets it do so.",
                            dataCaption: "The settings used to start the tool program: which Python to run and which file, cricket_server.py.",
                            payload: `StdioServerParameters(
  command=sys.executable,
  args=[".../src/python/cricket_server.py"]
)`,
                        },
                        {
                            title: "Start the tool server",
                            uiState: "processing",
                            statusText: "Opening the connection to cricket_server.py…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The client starts <code>cricket_server.py</code> as a second program on the same machine. The two talk over stdio, the program's standard input and output. Each message is one line of JSON-RPC, a format for requests and replies written as JSON.",
                            why: "The output channel carries only these messages, so the server must write its logs to <code>stderr</code>, the error channel. A stray print to normal output would break the conversation.",
                            dataCaption: "Lines from cricket_server.py. Notice that the log message is sent to sys.stderr, never to normal output.",
                            payload: `# cricket_server.py rule #1:
mcp = FastMCP("Cricket-Score-Server")
print(f"[server] get_live_score called...", file=sys.stderr)  # NEVER stdout!
mcp.run(transport="stdio")`,
                        },
                        {
                            title: "Ask what tools exist",
                            uiState: "processing",
                            statusText: "Greeting the server and asking for its list of tools…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "First the client calls <code>initialize()</code>, a greeting where both sides agree on what they support. Then it calls <code>list_tools()</code>. The server replies with each tool's name and a schema, a description of the inputs it accepts.",
                            why: "The client does not need the tools written into its own code. It learns at run time what exists and how to call it.",
                            dataCaption: "The reply to the tools/list request: two tools, each with the name and type of the one input it requires.",
                            payload: `// JSON-RPC tools/list response:
[
  { "name": "get_live_score",   "inputSchema": { "properties": { "teams": { "type": "string" } }, "required": ["teams"] } },
  { "name": "get_player_stats", "inputSchema": { "properties": { "player_name": { "type": "string" } }, "required": ["player_name"] } }
]`,
                        },
                        {
                            title: "Run the tool",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The client calls <code>call_tool()</code>, which sends a <code>tools/call</code> request. The server looks up the match and returns the scorecard as text in <code>result.content[0].text</code>. Then the client closes the connection and the server program ends.",
                            why: "The same kind of input gives a predictable answer with no AI tokens used. A token is a small piece of text that AI models count and charge for.",
                            dataCaption: "Part of the scorecard the tool returned (demo data). The result box also lists the two tools the server offers.",
                            payload: `{
  "india": "287/6 (50 overs)",
  "west_indies": "198/5 (38.2 overs)",
  "target": 288,
  "required": "90 runs from 70 balls",
  "series_score": "India lead 1-0"
}`,
                        },
                    ],
                },
                {
                    label: "get_player_stats ('Shubman Gill')",
                    chipLabel: "Player stats",
                    options: [{ label: "MCP Tool", value: "get_player_stats (Player Stats)" }],
                    fields: [{ label: "player_name Argument", value: "Shubman Gill" }],
                    metrics: [
                        { k: "Connection", v: "stdio JSON-RPC 2.0" },
                        { k: "Tool used", v: "get_player_stats" },
                        { k: "Series runs", v: "164 (3 Innings)" },
                        { k: "Highest score", v: "150" },
                    ],
                    output:
                        "🔌 FastMCP Direct Response (`get_player_stats`):\n\n{\n  \"team\": \"India\",\n  \"series_runs\": 164,\n  \"innings\": 3,\n  \"highest\": 150\n}",
                    steps: [
                        {
                            title: "Choose a tool",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "This time you switch the list to <code>get_player_stats</code> and type <code>Shubman Gill</code>. It is a second tool on the same MCP (Model Context Protocol) server, and it takes a player's name instead of two teams.",
                            why: "Each tool has its own inputs. The page puts what you type into the field this tool expects, <code>player_name</code>.",
                            dataCaption: "The tool name and its input, ready to be sent.",
                            payload: `{ "tool_name": "get_player_stats", "tool_args": { "player_name": "Shubman Gill" } }`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends the request to <code>POST /api/mcp-client</code>. The Flask server (Flask is a Python web framework) checks the rate limit and then runs the same MCP client code with the new tool name.",
                            why: "One piece of client code serves every tool. Only the tool name and its inputs change.",
                            dataCaption: "The Python call the server makes, with the tool name and the player's name.",
                            payload: `asyncio.run(run_mcp_client("get_player_stats", {"player_name": "Shubman Gill"}))`,
                        },
                        {
                            title: "Start the tool server",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The client starts a new copy of <code>cricket_server.py</code>. The two exchange messages over stdio, the program's standard input and output.",
                            why: "Each request gets its own copy of the server, which closes afterwards. Nothing is left over from the live score example.",
                            dataCaption: "A log line the server writes to stderr, the error channel, to say it is ready.",
                            payload: `[server stderr] Cricket-Score-Server ready on stdio`,
                        },
                        {
                            title: "Ask what tools exist",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The client greets the server with <code>initialize()</code> and asks for its tools with <code>list_tools()</code>. The list includes <code>get_player_stats</code>.",
                            why: "This confirms that the server really offers the tool you chose, and that both sides can understand each other.",
                            dataCaption: "The names of the two tools on the server.",
                            payload: `tools = ["get_live_score", "get_player_stats"]`,
                        },
                        {
                            title: "Run the tool",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The server matches the name even if the capital letters differ, as in <code>shubman gill</code>. It returns his figures for the series as JSON, a simple text format for data, and the page shows them.",
                            why: "The answer is fixed data returned by a function. No AI model wrote or changed any of the numbers.",
                            dataCaption: "The batting record: team, 164 runs, 3 innings and a highest score of 150.",
                            payload: `{"team": "India", "series_runs": 164, "innings": 3, "highest": 150}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/01_mcp_client.py",
            code: `server_script = str(Path(__file__).with_name("cricket_server.py"))
server = StdioServerParameters(command=sys.executable, args=[server_script])

async def run_mcp_client(tool_name: str, tool_args: dict) -> dict:
    async with stdio_client(server) as (read, write):
        async with ClientSession(read, write) as session:
            # 1. MCP protocol handshake
            await session.initialize()
            # 2. Dynamic schema discovery (tools/list)
            tools = (await session.list_tools()).tools
            # 3. Direct deterministic RPC execution (tools/call)
            result = await session.call_tool(tool_name, tool_args)

    return {
        "server_tools": [{"name": t.name, "description": t.description or "", "input_schema": t.inputSchema} for t in tools],
        "result": result.content[0].text if result.content else "(empty response)",
    }`,
            takeaways: [
                "<strong>Keep logs off normal output.</strong> Over <code>stdio</code>, <code>stdout</code> carries the protocol messages, so an MCP server must send its logs to <code>sys.stderr</code>.",
                "<strong>A session has three steps.</strong> Call <code>initialize()</code>, then <code>list_tools()</code>, then <code>call_tool()</code>, inside blocks that close the connection for you.",
                "<strong>Test the server before adding AI.</strong> Calling tools directly shows that their inputs and results work before a model has to choose among them.",
            ],
        },
        {
            id: "mcp-agent",
            number: "02",
            title: "🤖 MCP Tool Agent",
            concept:
                "Bridges FastMCP tool discovery into an OpenAI-compatible Groq LLM agent loop: converts MCP inputSchema descriptors on the fly, executes requested MCP tools over stdio, and grounds the final answer.",
            summary:
                "You ask a question in plain English, and an AI model decides whether to use one of the cricket tools. The tools come from an MCP server, a program that offers them in a standard way (Model Context Protocol).",
            watchFor:
                "Step 3. The model does not run the tool itself. It only asks for it, with a tool name and inputs.",
            endpoint: "POST /api/mcp-agent",
            explainerHref: "explanation/mcp-agent.html",
            actionLabel: "Run MCP Agent",
            busyLabel: "The agent is working…",
            nodes: [
                { name: "Browser", sub: "the page where you ask your question" },
                { name: "Converter", sub: "rewrites the MCP tool list into the layout the model expects" },
                { name: "Groq model", sub: "the gpt-oss-20b model on Groq, which decides whether to use a tool" },
                { name: "Tool call", sub: "the agent runs the requested tool on cricket_server.py" },
                { name: "Answer", sub: "the reply, sent back with a list of the tools used" },
            ],
            scenarios: [
                {
                    label: "Live Score ('What is the score in India vs West Indies?')",
                    chipLabel: "Live score",
                    fields: [
                        {
                            label: "Cricket Question",
                            value: "What is the score in India vs West Indies?",
                        },
                    ],
                    metrics: [
                        { k: "AI model", v: "openai/gpt-oss-20b" },
                        { k: "Tool chosen", v: "get_live_score" },
                        { k: "Tool calls", v: "1 RPC Call" },
                        { k: "Facts used", v: "287/6 vs 198/5 (Req 90)" },
                    ],
                    output:
                        "🤖 MCP Agent Grounded Answer:\n\nIndia scored 287/6 in 50 overs, and West Indies are currently 198/5 after 38.2 overs in the 2nd ODI (chasing a target of 288). West Indies need 90 runs from 70 balls.\n\n🔍 MCP Tool Trace (1 call):\n• `get_live_score({\"teams\": \"India vs West Indies\"})` → `{\"india\": \"287/6 (50 overs)\", \"west_indies\": \"198/5 (38.2 overs)\", \"target\": 288, \"required\": \"90 runs from 70 balls\"}`",
                    steps: [
                        {
                            title: "Ask a question",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You type a question in everyday English. In this demo an agent, a program that lets an AI model decide which tools to use, finds the right tool itself. You do not pick one.",
                            why: "The agent has no tool details written into its code. It learns them while running from the MCP (Model Context Protocol) server, the program that offers the tools.",
                            dataCaption: "All the page sends: your question, with no tool name.",
                            payload: `{
  "question": "What is the score in India vs West Indies?"
}`,
                        },
                        {
                            title: "Describe the tools",
                            uiState: "submitting",
                            buttonText: "Finding the tools…",
                            statusText: "Starting cricket_server.py and converting its tool list…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The agent starts <code>cricket_server.py</code> and asks for its tools with <code>list_tools()</code>. The function <code>to_openai_format()</code> then rewrites each tool's name, description and input rules into the layout that OpenAI-style AI services expect.",
                            why: "MCP and this layout both describe inputs with JSON Schema, a standard way to list what a function accepts. So the rewrite is short and nobody copies tool details by hand.",
                            dataCaption: "The conversion function. It moves three things across: name, description and input rules.",
                            payload: `def to_openai_format(mcp_tools):
    return [{
        "type": "function",
        "function": {"name": t.name, "description": t.description or "", "parameters": t.inputSchema}
    } for t in mcp_tools]`,
                        },
                        {
                            title: "The model picks a tool",
                            uiState: "processing",
                            statusText: "Asking the gpt-oss-20b model on Groq which tool to use…",
                            nodeStates: ["done", "done", "tool", "idle", "idle"],
                            what: "The agent sends the question and the tool list to an LLM (large language model) run by Groq, a service that hosts AI models. The model does not answer yet. It replies with a request to run <code>get_live_score</code>. <code>temperature=0</code> keeps its choices as steady as possible.",
                            why: "Models sometimes write a tool request badly, reported as <code>tool_use_failed</code>. <code>call_llm()</code> retries up to 2 times, so one slip does not break the run.",
                            dataCaption: "The model's tool request: an id, the tool name and the inputs as a JSON string.",
                            payload: `"tool_calls": [{
  "id": "call_mcp_81",
  "type": "function",
  "function": {
    "name": "get_live_score",
    "arguments": "{\\"teams\\": \\"India vs West Indies\\"}"
  }
}]`,
                        },
                        {
                            title: "Run the chosen tool",
                            uiState: "processing",
                            statusText: "Running get_live_score on cricket_server.py…",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            what: "The model cannot run anything itself, so the agent does it. It reads the requested inputs and calls <code>session.call_tool()</code>. It notes the call in a list called <code>trace</code> and adds the result to the conversation as a message with the role <code>tool</code>.",
                            why: "The model only sees what is in the conversation. The connection stays open, so more tools could be run before it closes.",
                            dataCaption: "The message added to the conversation: the scorecard, linked to the request by its id.",
                            payload: `messages.append({
  "role": "tool",
  "tool_call_id": "call_mcp_81",
  "content": "{\\"india\\": \\"287/6 (50 overs)\\", \\"west_indies\\": \\"198/5 (38.2 overs)\\", \\"target\\": 288, \\"required\\": \\"90 runs from 70 balls\\"}"
})`,
                        },
                        {
                            title: "Write the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The agent asks the model again, now with the scorecard included. This reply contains no tool request, only an answer written from the data. The server returns that <code>answer</code> together with the <code>trace</code> of tools used.",
                            why: "An answer built from tool data is called grounded. The trace lets you, and automated tests, check where the facts came from.",
                            dataCaption: "The result sent back to the page: the answer and the list of tool calls behind it.",
                            payload: `{
  "answer": "India scored 287/6 (50 overs). West Indies are 198/5 (38.2 overs), needing 90 runs from 70 balls to reach 288.",
  "trace": [{ "tool": "get_live_score", "args": { "teams": "India vs West Indies" } }]
}`,
                        },
                    ],
                },
                {
                    label: "Player Stats ('How many runs has Shubman Gill scored?')",
                    chipLabel: "Player Stats",
                    fields: [
                        {
                            label: "Cricket Question",
                            value: "How many runs has Shubman Gill scored this series?",
                        },
                    ],
                    metrics: [
                        { k: "AI model", v: "openai/gpt-oss-20b" },
                        { k: "Tool chosen", v: "get_player_stats" },
                        { k: "Tool calls", v: "1 RPC Call" },
                        { k: "Facts used", v: "164 runs (HS 150)" },
                    ],
                    output:
                        "🤖 MCP Agent Grounded Answer:\n\nShubman Gill (India) has scored 164 runs across 3 innings in this series, with a highest score of 150.\n\n🔍 MCP Tool Trace (1 call):\n• `get_player_stats({\"player_name\": \"Shubman Gill\"})` → `{\"team\": \"India\", \"series_runs\": 164, \"innings\": 3, \"highest\": 150}`",
                    steps: [
                        {
                            title: "Ask a question",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click the <strong>Player Stats</strong> example. It asks how many runs Shubman Gill has scored in this series.",
                            why: "This question is about one player, not a match. It tests whether the agent can tell the two cricket tools apart.",
                            dataCaption: "The question as it is sent.",
                            payload: `{ "question": "How many runs has Shubman Gill scored this series?" }`,
                        },
                        {
                            title: "Describe the tools",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The agent gets both tools, <code>get_live_score</code> and <code>get_player_stats</code>, from the MCP (Model Context Protocol) server, the program that offers them. It converts their descriptions into the layout the AI model expects.",
                            why: "The model chooses by reading these descriptions. Because they come from the server, they are never typed a second time.",
                            dataCaption: "One line of Python that fetches the tool list and converts it.",
                            payload: `tools = to_openai_format((await session.list_tools()).tools)`,
                        },
                        {
                            title: "The model picks a tool",
                            uiState: "processing",
                            nodeStates: ["done", "done", "tool", "idle", "idle"],
                            what: "The AI model, run by the Groq service, compares the question with the two descriptions. It asks for <code>get_player_stats</code> with <code>Shubman Gill</code> as the player name.",
                            why: "The description of each tool is what guides the choice. A clear description helps the model pick the right one and fill in the right input.",
                            dataCaption: "The tool request: the tool name and the player's name.",
                            payload: `{"name": "get_player_stats", "arguments": "{\\"player_name\\": \\"Shubman Gill\\"}"}`,
                        },
                        {
                            title: "Run the chosen tool",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            what: "The agent sends the request to the MCP server. The server runs <code>get_player_stats</code> and returns 164 runs in 3 innings. The agent adds this to the conversation as a message with the role <code>tool</code>.",
                            why: "The numbers come from the tool, not from the model's memory. The model can only use them after they are in the conversation.",
                            dataCaption: "The record the tool returned.",
                            payload: `{"team": "India", "series_runs": 164, "innings": 3, "highest": 150}`,
                        },
                        {
                            title: "Write the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The model turns the record into a sentence: 164 runs across 3 innings, with a highest score of 150. The page shows the answer and which tool was used.",
                            why: "You can compare each number in the sentence with the tool's record to check that nothing was made up.",
                            dataCaption: "The answer and a short form of the trace, the list of tools used.",
                            payload: `{ "answer": "Shubman Gill has scored 164 runs in 3 innings (highest: 150).", "trace": [{"tool": "get_player_stats"}] }`,
                        },
                    ],
                },
                {
                    label: "No-Tool Restraint ('What is 15 * 15?')",
                    chipLabel: "No tool needed",
                    fields: [
                        {
                            label: "Off-Domain Math Question",
                            value: "What is 15 * 15?",
                        },
                    ],
                    metrics: [
                        { k: "AI model", v: "openai/gpt-oss-20b" },
                        { k: "Tools called", v: "0 (Restraint ✅)" },
                        { k: "Model calls", v: "1 Direct Pass" },
                        { k: "Answer", v: "225" },
                    ],
                    output:
                        "🤖 MCP Agent Direct Answer (Tool Restraint Verified):\n\n15 * 15 = 225.\n\n🔍 MCP Tool Trace (0 calls):\n• `trace: []` — The model inspected both cricket MCP tool schemas, recognized neither applies to arithmetic, and answered directly without spurious RPC calls!",
                    steps: [
                        {
                            title: "Ask a question",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click the <strong>No tool needed</strong> example, which asks <code>What is 15 * 15?</code>. The only tools on offer are about cricket.",
                            why: "A good agent also knows when not to use a tool. Calling one for no reason wastes time and can have effects you did not want.",
                            dataCaption: "A question that has nothing to do with cricket.",
                            payload: `{ "question": "What is 15 * 15?" }`,
                        },
                        {
                            title: "Describe the tools",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "Both cricket tools are still offered to the AI model. The setting <code>tool_choice</code> is left at its default, <code>auto</code>, which means the model may use a tool or may not.",
                            why: "With <code>auto</code>, the model is free to turn down every tool when none of them fits.",
                            dataCaption: "The list of tool descriptions offered with the question.",
                            payload: `tools = [get_live_score_schema, get_player_stats_schema]`,
                        },
                        {
                            title: "The model uses no tool",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The model sees that neither cricket tool helps with arithmetic. It answers <code>225</code> directly, and its reply contains no tool request.",
                            why: "An empty tool request is the agent's signal to stop. It returns on the first pass of a loop that allows up to 5.",
                            dataCaption: "The code that returns at once when there is no tool request. The trace, the list of tools used, is empty.",
                            payload: `if not reply.tool_calls:\n    return {"answer": reply.content or "", "trace": trace}  # trace == []`,
                        },
                        {
                            title: "Skip the tool call",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "done", "idle"],
                            nodeSubs: { 3: "skipped, because no tool was needed" },
                            what: "No <code>call_tool()</code> message is sent to the MCP server, the program that offers the tools. The connection closes and the server program ends.",
                            why: "The server was started to list its tools, but it was never asked to do any work.",
                            dataCaption: "The trace, the record of tools used, has nothing in it.",
                            payload: `trace == []`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The page shows the answer, <code>225</code>, and confirms that no tools were used.",
                            why: "The empty trace is proof you can check. A test can require it for questions that need no tool.",
                            dataCaption: "The result sent to the page: the answer and an empty list of tool calls.",
                            payload: `{ "answer": "15 * 15 is 225.", "trace": [] }`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/02_mcp_agent.py",
            code: `async with stdio_client(server) as (read, write):
    async with ClientSession(read, write) as session:
        await session.initialize()
        tools = to_openai_format((await session.list_tools()).tools)

        for _ in range(5):
            reply, error = call_llm(llm, {"model": MODEL, "messages": messages, "tools": tools, "temperature": 0})
            if error:
                return {"answer": f"({error})", "trace": trace}
            if not reply.tool_calls:
                return {"answer": reply.content or "", "trace": trace}

            messages.append({"role": "assistant", "content": reply.content or "", "tool_calls": [...]})
            for call in reply.tool_calls:
                args = json.loads(call.function.arguments)
                result = await session.call_tool(call.function.name, args)
                text = result.content[0].text if result.content else "(empty)"
                trace.append({"tool": call.function.name, "args": args, "result": text})
                messages.append({"role": "tool", "tool_call_id": call.id, "content": text})`,
            takeaways: [
                "<strong>Keep tools separate from the agent.</strong> A third tool added to <code>cricket_server.py</code> appears through <code>list_tools()</code>, with no change to the agent code in <code>02_mcp_agent.py</code>.",
                "<strong>Record every tool call.</strong> Saving the tool name, inputs and result lets you see what the agent did and test it.",
                "<strong>Retry badly formed tool requests.</strong> A retry aimed at <code>tool_use_failed</code> absorbs the occasional formatting slip from the model.",
            ],
        },
        {
            id: "mcp-evals",
            number: "03",
            title: "🧪 Automated Evals",
            concept:
                "CI-grade 5-case agent evaluation harness verifying BOTH trajectory correctness (expected MCP tool called, or None) AND outcome grounding (required factual tokens present).",
            summary:
                "Evals are tests for AI behaviour. Here 5 questions are put to an AI agent that can use cricket tools, and each run is checked twice: was the right tool used, and is the answer right?",
            watchFor:
                "Step 4. In the bug example the answer is still right, yet the test case fails because of the tool check.",
            endpoint: "POST /api/mcp-evals",
            explainerHref: "explanation/mcp-evals.html",
            actionLabel: "Run Evaluation Suite",
            busyLabel: "Running all 5 tests…",
            nodes: [
                { name: "Tests", sub: "5 questions with known results, one of which needs no tool" },
                { name: "Agent runs", sub: "the real agent answers each question using the tool server" },
                { name: "Tool check", sub: "did the agent use the expected tool, or none when none is needed?" },
                { name: "Fact check", sub: "does the answer contain the required text?" },
                { name: "Score", sub: "the share of test cases that passed both checks" },
            ],
            scenarios: [
                {
                    label: "Full 5-Case Golden Suite (100% · 5/5 Passed)",
                    chipLabel: "All 5 tests pass",
                    fields: [
                        {
                            label: "Evaluation Matrix (4 Positive + 1 Negative Restraint Test)",
                            value: "1) Live score ('287') · 2) Runs needed ('90') · 3) Gill runs ('164') · 4) Hope HS ('78') · 5) '2 + 2' (tool=None, '4')",
                        },
                    ],
                    metrics: [
                        { k: "Tests passed", v: "100% (5 / 5)" },
                        { k: "Tool check", v: "5 / 5 Passed ✅" },
                        { k: "Fact check", v: "5 / 5 Verified ✅" },
                        { k: "No-tool test", v: "tools_used == [] ✅" },
                    ],
                    output:
                        "🧪 Automated MCP Evaluation Suite — 100% (5/5 Passed):\n\n1. 'What's the live score of India vs West Indies?' → Tool: `['get_live_score']` ✅ | Contains `'287'` ✅ → PASS\n2. 'How many runs does West Indies need to win?' → Tool: `['get_live_score']` ✅ | Contains `'90'` ✅ → PASS\n3. 'How many runs has Shubman Gill scored this series?' → Tool: `['get_player_stats']` ✅ | Contains `'164'` ✅ → PASS\n4. 'Shai Hope's highest score in the series?' → Tool: `['get_player_stats']` ✅ | Contains `'78'` ✅ → PASS\n5. 'What is 2 + 2?' (Negative Restraint Case) → Tool: `[]` (Expected `None`) ✅ | Contains `'4'` ✅ → PASS",
                    steps: [
                        {
                            title: "Load the test cases",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "The file <code>03_mcp_evals.py</code> holds 5 test cases. Each has a question, the tool that should be used (or none) and text that the answer must contain.",
                            why: "Tests for AI behaviour are called evals. The case that expects no tool catches an agent that reaches for tools on general questions.",
                            dataCaption: "The 5 cases. In the last one the expected tool is None, which means no tool at all.",
                            payload: `TEST_CASES = [
  {"q": "What's the live score of India vs West Indies?",      "tool": "get_live_score",   "must_contain": ["287"]},
  {"q": "How many runs does West Indies need to win?",         "tool": "get_live_score",   "must_contain": ["90"]},
  {"q": "How many runs has Shubman Gill scored this series?",  "tool": "get_player_stats", "must_contain": ["164"]},
  {"q": "Shai Hope's highest score in the series?",            "tool": "get_player_stats", "must_contain": ["78"]},
  {"q": "What is 2 + 2?",                                      "tool": None,               "must_contain": ["4"]},
]`,
                        },
                        {
                            title: "Run the agent 5 times",
                            uiState: "submitting",
                            buttonText: "Running 5 test cases…",
                            statusText: "Asking the agent each of the 5 test questions…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "For each question, the test program runs the real agent: an AI model on Groq that can call tools on <code>cricket_server.py</code>. It saves the answer and the names of the tools used.",
                            why: "Running the whole chain tests the instructions, the tool descriptions, the model's choice and the tool server together.",
                            dataCaption: "The Python lines that run one case and collect the tools used and the answer.",
                            payload: `result = await mcp_agent.run_mcp_agent(case["q"])
tools_used = [step["tool"] for step in result["trace"]]
answer = result["answer"] or ""`,
                        },
                        {
                            title: "Check the tool used",
                            uiState: "processing",
                            statusText: "Checking which tools each test case used…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The first check looks at how the agent worked. For cases 1 to 4 the expected tool must be among those used. For case 5, <code>2 + 2</code>, the list of tools used must be empty.",
                            why: "Without this check, an agent could pass by guessing correctly, or could call tools it does not need.",
                            dataCaption: "The rule applied: the expected tool is present, or the list is empty when no tool is expected.",
                            payload: `# Case 1..4: expected tool present in tools_used -> True
# Case 5 ("What is 2 + 2?"): case["tool"] is None -> (tools_used == []) -> True`,
                        },
                        {
                            title: "Check the facts",
                            uiState: "processing",
                            statusText: "Looking for the required numbers in each answer…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The second check looks at what the agent said. Each answer must contain its required text: <code>287</code>, <code>90</code>, <code>164</code>, <code>78</code> and <code>4</code>.",
                            why: "Calling the right tool is not enough. The agent must also report the returned data correctly.",
                            dataCaption: "Case 2 as an example: the tool returned 90 runs required, and the answer contains 90.",
                            payload: `# Case 2 ("How many runs does West Indies need to win?"):
# MCP returned: {"required": "90 runs from 70 balls"}
# "90" in answer.lower() -> answer_ok = True`,
                        },
                        {
                            title: "Report the score",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "A case passes only when both checks pass. All 5 do, so the score is <code>100%</code>. The result is returned with a row for each case.",
                            why: "One score can be used to block a release: run the tests before changing the model or the instructions, and stop if the score drops.",
                            dataCaption: "The summary: 5 cases, 5 passed, 100 percent.",
                            payload: `{
  "total_cases": 5,
  "passed_cases": 5,
  "accuracy_percentage": 100
}`,
                        },
                    ],
                },
                {
                    label: "Regression Catch Demo (Why Dual Assertions Matter)",
                    chipLabel: "A bug is caught",
                    fields: [
                        {
                            label: "Simulated Prompt/Schema Regression",
                            value: "What happens if someone changes tool_choice='auto' to tool_choice='required' in 02_mcp_agent.py?",
                        },
                    ],
                    metrics: [
                        { k: "Tests passed", v: "⚠️ 80% (4 / 5)" },
                        { k: "Cricket tests", v: "4 / 4 Passed ✅" },
                        { k: "Test 5 (2 + 2)", v: "❌ Routing Failed!" },
                        { k: "Bug caught", v: "Forced Spurious Tool" },
                    ],
                    output:
                        "⚠️ Regression Caught Immediately by Case 5 (80% · 4/5 Passed):\n\n• Cases 1–4 (Cricket queries): Passed (`tool_routing_passed: true`, `answer_verified: true`).\n• Case 5 ('What is 2 + 2?'): Answer still said `'4'` (`answer_verified: true`), BUT `tools_used` was `['get_live_score']` instead of `[]` → `tool_routing_passed: false` ❌ → `overall_passed: false`!\n\nTakeaway: Answer-only evals would have missed this bug (scoring 5/5), silently shipping 100% wasted MCP subprocess calls on every general chat turn!",
                    steps: [
                        {
                            title: "Introduce a bug",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "Imagine a developer changes <code>tool_choice</code> from <code>auto</code> to <code>required</code>. The AI model must now use a tool on every turn, even when none fits.",
                            why: "This is a regression, a change that breaks something that used to work. It is an easy mistake when editing agent code.",
                            dataCaption: "The one-line change being simulated.",
                            payload: `# Accidental code change in agent:\ntool_choice = "required"  # instead of "auto"`,
                        },
                        {
                            title: "Run the agent 5 times",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The same 5 tests run against the changed agent. Cases 1 to 4 use cricket tools as before. Case 5, <code>2 + 2</code>, is now forced to call <code>get_live_score</code> with a made-up input, and then still answers <code>4</code>.",
                            why: "The answer to case 5 looks fine. The problem is only visible in the record of which tools were used.",
                            dataCaption: "The trace (tools used) for case 5: a live score lookup with no real team names.",
                            payload: `Case 5 trace -> [{"tool": "get_live_score", "args": {"teams": "none"}}]`,
                        },
                        {
                            title: "Catch the extra tool",
                            uiState: "processing",
                            nodeStates: ["done", "done", "warn", "idle", "idle"],
                            nodeSubs: { 2: "case 5 failed: it used a tool when none should be used" },
                            what: "The first check requires that case 5 uses no tools. The list contains <code>get_live_score</code>, so the check fails.",
                            why: "The extra call costs time on every general question, and with other tools it could cause unwanted actions.",
                            dataCaption: "The check for case 5 comes out False because the list of tools used is not empty.",
                            payload: `tool_ok = (tools_used == [])  # False! (called get_live_score)`,
                        },
                        {
                            title: "Check the facts",
                            uiState: "processing",
                            nodeStates: ["done", "done", "warn", "active", "idle"],
                            what: "The second check passes, because the answer to case 5 still contains <code>4</code>. The case needs both checks, so it fails overall.",
                            why: "A test that looked only at answers would have passed all 5 cases and missed this bug.",
                            dataCaption: "One check is False and one is True, so the case as a whole is False.",
                            payload: `ok = tool_ok and answer_ok  # False and True -> False`,
                        },
                        {
                            title: "Report the score",
                            uiState: "complete",
                            nodeStates: ["done", "done", "warn", "done", "done"],
                            what: "The score falls from 100% to 80%, with 4 of 5 cases passing. The report points to case 5 as the one that failed.",
                            why: "A release pipeline, the automatic steps before new code goes live, can stop here so the bug never reaches users.",
                            dataCaption: "The summary: 5 cases, 4 passed, 80 percent.",
                            payload: `{ "total_cases": 5, "passed_cases": 4, "accuracy_percentage": 80 }`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/03_mcp_evals.py",
            code: `async def run_mcp_evals_suite() -> dict:
    results, passed = [], 0
    for case in TEST_CASES:
        result = await mcp_agent.run_mcp_agent(case["q"])
        tools_used = [step["tool"] for step in result["trace"]]
        answer = result["answer"] or ""

        # Assertion 1 (Trajectory): picked expected MCP tool, or [] when tool is None
        tool_ok = (case["tool"] in tools_used) if case["tool"] else (tools_used == [])
        # Assertion 2 (Grounding): final answer contains every required ground-truth token
        answer_ok = all(word.lower() in answer.lower() for word in case["must_contain"])

        ok = tool_ok and answer_ok
        passed += ok
        results.append({"prompt": case["q"], "expected_tool": case["tool"], "tools_used": tools_used, "overall_passed": ok})

    return {"total_cases": len(TEST_CASES), "passed_cases": passed, "accuracy_percentage": 100 * passed // len(TEST_CASES), "results": results}`,
            takeaways: [
                "<strong>Check the path and the answer.</strong> Requiring <code>tool_ok and answer_ok</code> stops an agent from passing by a lucky guess or hiding tool calls it did not need.",
                "<strong>Include a case that needs no tool.</strong> A case with <code>tool: None</code> catches an agent that uses tools too eagerly, or a wrong <code>tool_choice</code> setting.",
                "<strong>Use fixed test data.</strong> <code>cricket_server.py</code> always returns the same data, so the expected facts do not change from one test run to the next.",
            ],
        },
    ],
};
