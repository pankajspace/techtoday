/* ==========================================================================
   05-ai-aws-strands — data for the step-by-step demo walkthrough
   12 AWS Strands Agents and LangGraph patterns on Amazon Bedrock (Nova Lite)
   The page itself is drawn by ../demo-walkthrough.js.
   ========================================================================== */

window.PROJECT_WALKTHROUGH = {
    id: "05-ai-aws-strands",
    icon: "☁️",
    title: "AWS Strands Agents",
    tagline:
        "Twelve small demos of AI agents on AWS: a model on Amazon Bedrock answers questions and asks your Python code to run tools.",
    docLink: {
        href: "theory/aws-strands.html",
        label: "📖 Theory Guide: AWS Strands & Bedrock Agents",
    },
    demos: [
        /* ==================================================================
           01. Hello World Agent
           ================================================================== */
        {
            id: "hello-world-agent",
            number: "01",
            title: "👋 Hello World Agent",
            concept:
                "Minimal single-turn Amazon Nova Lite agent invocation via the AWS Strands Agents SDK wrapping BedrockModel('amazon.nova-lite-v1:0') in an autonomous agentic loop.",
            summary:
                "You send one message to an AI agent built with AWS Strands Agents, a Python toolkit from AWS. The agent asks Amazon's Nova Lite model once and shows you the reply.",
            watchFor:
                "Step 4. The model says it is finished and asks for no tool, so the agent stops after one call.",
            endpoint: "POST /api/hello-world-agent",
            explainerHref: "explanation/hello-world-agent.html",
            actionLabel: "Run Hello Agent",
            busyLabel: "Asking the agent…",
            nodes: [
                { name: "Browser", sub: "the page where you type your message" },
                { name: "Flask server", sub: "checks the request and the hourly limit" },
                { name: "Agent", sub: "the Strands agent that runs the conversation with the model" },
                { name: "Nova Lite", sub: "Amazon's model, running on the Amazon Bedrock service" },
                { name: "Answer", sub: "the reply text, sent back to the page" },
            ],
            scenarios: [
                {
                    label: "Capabilities Check",
                    chipLabel: "What can you do?",
                    fields: [{ label: "Prompt", value: "Hello! What can you do?" }],
                    metrics: [
                        { k: "Toolkit", v: "AWS Strands SDK" },
                        { k: "Model", v: "amazon.nova-lite-v1:0" },
                        { k: "Model turns", v: "1 (0 tool calls)" },
                        { k: "Time taken", v: "490 ms" },
                    ],
                    output:
                        "Hello! I'm an AI assistant running on Amazon Nova Lite via the AWS Strands Agents SDK.\n\nRight now I'm configured as a zero-tool conversational agent—I can answer questions, summarize concepts, draft code, and reason step by step. Attach @tool functions and I'll autonomously plan and execute actions too!",
                    steps: [
                        {
                            title: "Type a message",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You type <code>Hello! What can you do?</code> into the first demo card. Clicking <strong>Run Hello Agent</strong> gets that text ready to send to the app's server.",
                            why:
                                "The page trims extra spaces and checks that the message is not empty, so a blank request is never sent.",
                            dataCaption:
                                "What the page holds before sending: the input box and the message in it.",
                            payload: `// Browser input state (src/js/main.js)
{
  "inputId": "helloInput",
  "prompt": "Hello! What can you do?"
}`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            buttonText: "Sending your message…",
                            statusText: "Checking the hourly limit of 30 requests…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The browser sends your message to <code>POST /api/hello-world-agent</code> on the app's server, built with Flask, a Python web framework. The server checks that your address (IP) is under 30 requests per hour, then passes the message to <code>run_hello_world_agent()</code>.",
                            why:
                                "The limit is checked before the AI model is called, so a flood of requests cannot use up the paid Amazon Bedrock quota.",
                            dataCaption:
                                "The request as the browser sends it. The last line shows the hourly-limit check: allowed.",
                            payload: `POST /api/hello-world-agent HTTP/1.1
Content-Type: application/json

{
  "prompt": "Hello! What can you do?"
}
# SQLite WAL check_rate_limit(max_requests=30, window_seconds=3600) -> ALLOWED`,
                        },
                        {
                            title: "Create the agent",
                            uiState: "processing",
                            statusText: "Setting up the agent with the Nova Lite model…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The Python code picks Nova Lite, an AI model that runs on Amazon Bedrock (AWS's service for AI models). It wraps it in an agent from AWS Strands Agents, a toolkit that manages the conversation with a model. This agent has no tools, which are functions a model can ask to run.",
                            why:
                                "The agent looks after the message history, the message format and the AWS sign-in, so your code only has to pass in the text.",
                            dataCaption:
                                "The Python lines that set up the model and agent. The last comment shows your message added as the user's turn.",
                            payload: `model_id = os.getenv("BEDROCK_NOVA_LITE", "amazon.nova-lite-v1:0")
model = BedrockModel(model_id=model_id)
agent = Agent(model=model)  # tools=[] (zero-tool baseline)
# Appends {"role": "user", "content": [{"text": "Hello! What can you do?"}]}`,
                        },
                        {
                            title: "Ask the model",
                            uiState: "processing",
                            statusText: "Waiting for Nova Lite to reply…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what:
                                "The agent sends your message through Converse, Bedrock's common interface for chatting with any of its models. Nova Lite writes a reply and reports <code>stopReason: \"end_turn\"</code>, which means it has finished and wants no tool run.",
                            why:
                                "That stop reason tells the agent it can stop. If the model had asked for a tool, the agent would have run it and called the model again.",
                            dataCaption:
                                "The model's reply. Note stopReason, and usage: a token is a small piece of text, with 11 sent in and 61 written.",
                            payload: `{
  "output": {
    "message": {
      "role": "assistant",
      "content": [{
        "text": "Hello! I'm an AI assistant running on Amazon Nova Lite via the AWS Strands Agents SDK..."
      }]
    }
  },
  "stopReason": "end_turn",
  "usage": { "inputTokens": 11, "outputTokens": 61, "totalTokens": 72 }
}`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "<code>str(response)</code> turns the agent's result into plain text. The server sends it back as JSON, a structured text format, with the code <code>200</code>, which means success, and the page shows it.",
                            why:
                                "These few lines of agent code are the base that every later demo builds on by adding tools.",
                            dataCaption:
                                "The server's answer to the browser. The same reply appears under both response and result, cut short here.",
                            payload: `HTTP/1.1 200 OK
Content-Type: application/json

{
  "prompt": "Hello! What can you do?",
  "response": "Hello! I'm an AI assistant running on Amazon Nova Lite via the AWS Strands Agents SDK...",
  "result": "Hello! I'm an AI assistant running on Amazon Nova Lite via the AWS Strands Agents SDK..."
}`,
                        },
                    ],
                },
                {
                    label: "AI Agents Fun Fact",
                    chipLabel: "Fun fact",
                    fields: [{ label: "Prompt", value: "Hello! Tell me a fun fact about AI agents." }],
                    metrics: [
                        { k: "Toolkit", v: "AWS Strands SDK" },
                        { k: "Model", v: "amazon.nova-lite-v1:0" },
                        { k: "Model turns", v: "1 (end_turn)" },
                        { k: "Tokens used", v: "14 in / 54 out" },
                    ],
                    output:
                        "Fun fact: The 'ReAct' (Reason + Act) loop behind modern AI agents was inspired by how humans talk themselves through unfamiliar tasks—alternating silent inner reasoning thoughts with concrete external actions and observations!",
                    steps: [
                        {
                            title: "Pick the fun-fact prompt",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You choose the fun-fact example. It is the same text the code uses as its default message in <code>01_hello_world_agent.py</code>.",
                            why:
                                "This is a new, single question. The page keeps no history of the earlier one.",
                            dataCaption: "The message about to be sent.",
                            payload: `{ "prompt": "Hello! Tell me a fun fact about AI agents." }`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            buttonText: "Sending your message…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The browser sends the new message to the same address. Flask, the app's Python web framework, checks the request and calls <code>run_hello_world_agent()</code>.",
                            why:
                                "An empty message is rejected with the error code 400 before any agent is created.",
                            dataCaption: "The request in short: where it goes and the message it carries.",
                            payload: `POST /api/hello-world-agent -> { "prompt": "Hello! Tell me a fun fact about AI agents." }`,
                        },
                        {
                            title: "Create a new agent",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The code creates a fresh <code>Agent(model=model)</code> for this request, using the Strands Agents toolkit. Its list of messages starts empty, so it knows nothing about your first question.",
                            why:
                                "Many people can use the web app at once. A separate agent for each request keeps their messages from mixing.",
                            dataCaption:
                                "The Python line that creates the agent. The comment notes the message list starts empty.",
                            payload: `agent = Agent(model=model)
# agent.messages starts empty [] for this request`,
                        },
                        {
                            title: "Ask the model",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what:
                                "The agent sends the message to Nova Lite, an Amazon model, over a secure connection signed with AWS credentials. The model writes a short fact about the ReAct (reason, then act) pattern of agents and finishes in one turn.",
                            why:
                                "No third-party API key is involved. The same AWS access rules that protect other services also control who may call the model.",
                            dataCaption:
                                "A short view of the reply: the model, why it stopped, and the tokens (14 in, 54 out).",
                            payload: `{
  "modelId": "amazon.nova-lite-v1:0",
  "stopReason": "end_turn",
  "usage": { "inputTokens": 14, "outputTokens": 54 }
}`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "Flask packs the fun fact into JSON and the page puts it in the result box.",
                            why:
                                "The same five stages as before produced a different answer. Only the message changed.",
                            dataCaption: "The JSON the browser receives, with the reply cut short here.",
                            payload: `{
  "prompt": "Hello! Tell me a fun fact about AI agents.",
  "response": "Fun fact: The 'ReAct' (Reason + Act) loop behind modern AI agents..."
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/01_hello_world_agent.py",
            code: `import os
from strands import Agent
from strands.models.bedrock import BedrockModel

# 1. Configure Amazon Nova Lite on Amazon Bedrock
model_id = os.getenv("BEDROCK_NOVA_LITE", os.getenv("BEDROCK_MODEL_ID", "amazon.nova-lite-v1:0"))
model = BedrockModel(model_id=model_id)

def run_hello_world_agent(prompt: str = "Hello! Tell me a fun fact about AI agents.") -> dict:
    # 2. Wrap the foundation model in a Strands Agent instance
    agent = Agent(model=model)

    # 3. Execute natural language prompt through the agentic loop
    response = agent(prompt)
    return {"prompt": prompt, "response": str(response)}`,
            takeaways: [
                "<strong>Three lines make an agent.</strong> <code>Agent(model=BedrockModel(...))</code> already runs the conversation with the model, so adding tools later needs no new loop.",
                "<strong>AWS handles the sign-in.</strong> <code>BedrockModel</code> uses your normal AWS credentials through <code>boto3</code>, AWS's Python library, instead of a separate API key.",
                "<strong>Each request gets a new agent.</strong> Creating it inside the function gives every user an empty message history, so no one sees another person's messages.",
            ],
        },

        /* ==================================================================
           02. LangGraph ReAct Agent
           ================================================================== */
        {
            id: "langgraph-agent",
            number: "02",
            title: "🕸️ LangGraph Agent",
            concept:
                "Explicit StateGraph ReAct cycle using LangGraph's create_react_agent with ChatBedrockConverse (Nova Lite) and a @tool greet(name) function.",
            summary:
                "You ask to greet some people. An agent built with LangGraph, a Python library that draws an agent's work as boxes and arrows, calls a greeting function once per person and then sums up.",
            watchFor:
                "Step 3. The model's requests are carried out by a separate box in the graph, one greeting for each name.",
            endpoint: "POST /api/langgraph-agent",
            explainerHref: "explanation/langgraph-agent.html",
            actionLabel: "Run LangGraph",
            busyLabel: "Running the agent graph…",
            nodes: [
                { name: "Prompt", sub: "the message that starts the list of messages" },
                { name: "Agent step", sub: "the box where the Nova Lite model decides what to do" },
                { name: "Tool step", sub: "the box that runs the greet function" },
                { name: "Loop back", sub: "the tool results go back to the model" },
                { name: "Answer", sub: "the final reply and the list of tool calls" },
            ],
            scenarios: [
                {
                    label: "Greet Alice & Bob",
                    chipLabel: "Alice & Bob",
                    fields: [{ label: "Prompt", value: "Please greet Alice and Bob." }],
                    metrics: [
                        { k: "Agent library", v: "LangGraph StateGraph" },
                        { k: "Model interface", v: "bedrock_converse" },
                        { k: "Tool calls", v: "2 × greet(name)" },
                        { k: "Path taken", v: "agent → tools → agent" },
                    ],
                    output:
                        "I have greeted both Alice and Bob for you!\n\n• Alice: \"Hello, Alice! Welcome to the world of AI agents.\"\n• Bob: \"Hello, Bob! Welcome to the world of AI agents.\"\n\nObserved Tool Calls:\n1. greet -> Hello, Alice! Welcome to the world of AI agents.\n2. greet -> Hello, Bob! Welcome to the world of AI agents.",
                    steps: [
                        {
                            title: "Ask to greet two people",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You type <code>Please greet Alice and Bob.</code> Because it names two people, you can watch the agent make two separate calls to its greeting tool. A tool is a Python function the model can ask to run.",
                            why:
                                "With two names, one tool call is not enough, so the path through the graph becomes easy to follow.",
                            dataCaption: "The message about to be sent.",
                            payload: `{
  "prompt": "Please greet Alice and Bob."
}`,
                        },
                        {
                            title: "Start the agent graph",
                            uiState: "submitting",
                            buttonText: "Starting the graph…",
                            statusText: "Sending your message to the model in the agent box…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The code connects to Nova Lite, an Amazon model, through Bedrock's Converse interface. It builds a LangGraph graph, a set of boxes joined by arrows, that has one tool, <code>greet</code>. In the first turn the model asks for <code>greet</code> twice.",
                            why:
                                "The model cannot run code itself. It only writes down which function it wants and with which inputs, and the graph takes it from there.",
                            dataCaption:
                                "The setup code, then the model's two requests, one for Alice and one for Bob, each with its own id.",
                            payload: `llm = init_chat_model("amazon.nova-lite-v1:0", model_provider="bedrock_converse", region_name="us-east-1")
agent = create_react_agent(model=llm, tools=[greet])
# Turn 1 AIMessage emits 2 tool_calls:
tool_calls = [
  {"name": "greet", "args": {"name": "Alice"}, "id": "tooluse_01"},
  {"name": "greet", "args": {"name": "Bob"},   "id": "tooluse_02"}
]`,
                        },
                        {
                            title: "Run the greet tool",
                            uiState: "processing",
                            statusText: "Running greet('Alice') and greet('Bob')…",
                            nodeStates: ["done", "done", "tool", "idle", "idle"],
                            nodeSubs: { 2: "greet('Alice'), greet('Bob')" },
                            what:
                                "The graph sees that the model's message contains tool requests, so it moves to the tool box. There Python runs <code>greet('Alice')</code> and <code>greet('Bob')</code> and adds both results to the list of messages.",
                            why:
                                "Each result carries the id of the request it answers, so the model can tell which greeting belongs to which call.",
                            dataCaption: "The two result messages added to the list, one per tool call.",
                            payload: `# Appended to GraphState["messages"]:
ToolMessage(name="greet", tool_call_id="tooluse_01",
            content="Hello, Alice! Welcome to the world of AI agents."),
ToolMessage(name="greet", tool_call_id="tooluse_02",
            content="Hello, Bob! Welcome to the world of AI agents.")`,
                        },
                        {
                            title: "Let the model sum up",
                            uiState: "processing",
                            statusText: "Sending the greetings back to the model…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what:
                                "An arrow leads from the tool box back to the agent box. The model reads both greetings, sees that nothing is left to do, and writes a final reply without asking for any tool.",
                            why:
                                "A reply with no tool requests is the signal to leave the loop. The graph then goes to <code>END</code>, its finishing point.",
                            dataCaption:
                                "The model's second message. Its tool_calls list is empty, so the graph ends.",
                            payload: `# Turn 2 AIMessage:
{
  "type": "ai",
  "tool_calls": [],
  "content": "I have greeted both Alice and Bob for you! ..."
}
# Conditional edge sees tool_calls == [] -> routes to END`,
                        },
                        {
                            title: "Show reply and tool log",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "Python takes the text of the last message as the answer. It also collects every tool result from the message list and sends both back to the page.",
                            why:
                                "The log shows what the tools actually returned, so you do not have to trust the model's summary alone.",
                            dataCaption:
                                "What the browser receives: the reply and a tool_calls list with both greetings.",
                            payload: `{
  "prompt": "Please greet Alice and Bob.",
  "response": "I have greeted both Alice and Bob for you!...",
  "tool_calls": [
    "greet -> Hello, Alice! Welcome to the world of AI agents.",
    "greet -> Hello, Bob! Welcome to the world of AI agents."
  ]
}`,
                        },
                    ],
                },
                {
                    label: "Greet 3 Team Members",
                    chipLabel: "Priya, Dev & Maya",
                    fields: [{ label: "Prompt", value: "Say hello to Priya, Dev, and Maya." }],
                    metrics: [
                        { k: "Agent library", v: "LangGraph StateGraph" },
                        { k: "Model", v: "amazon.nova-lite-v1:0" },
                        { k: "Tool calls", v: "3 × greet(name)" },
                        { k: "Reused graph", v: "_agent Singleton" },
                    ],
                    output:
                        "Everyone has been welcomed!\n\n• Hello, Priya! Welcome to the world of AI agents.\n• Hello, Dev! Welcome to the world of AI agents.\n• Hello, Maya! Welcome to the world of AI agents.",
                    steps: [
                        {
                            title: "Ask to greet three people",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You type <code>Say hello to Priya, Dev, and Maya.</code> You never name the <code>greet</code> function, a tool the model can ask to run.",
                            why:
                                "The model matches your everyday wording to the tool using the tool's description, so users need not know function names.",
                            dataCaption: "The message about to be sent.",
                            payload: `{ "prompt": "Say hello to Priya, Dev, and Maya." }`,
                        },
                        {
                            title: "Reuse the same graph",
                            uiState: "submitting",
                            buttonText: "Reusing the graph…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The code does not build the LangGraph graph (boxes joined by arrows) again. It reuses the one kept in <code>_agent</code> and hands it a new list containing only your message.",
                            why:
                                "The graph saves no conversation by itself, so reusing it is safe and saves setup work.",
                            dataCaption: "The call to the reused graph with a fresh message list.",
                            payload: `# Cached _agent reused; fresh state passed to invoke():
agent.invoke({"messages": [{"role": "user", "content": "Say hello to Priya, Dev, and Maya."}]})`,
                        },
                        {
                            title: "Run the greet tool",
                            uiState: "processing",
                            nodeStates: ["done", "done", "tool", "idle", "idle"],
                            nodeSubs: { 2: "three greet calls: Priya, Dev and Maya" },
                            what:
                                "The Nova Lite model asks for <code>greet</code> three times. The tool box runs it for Priya, Dev and Maya.",
                            why:
                                "The number of tool calls follows the request. The same graph handled two names before and handles three now.",
                            dataCaption: "The three calls and the greeting each one returned.",
                            payload: `greet(name="Priya") -> "Hello, Priya! Welcome to the world of AI agents."
greet(name="Dev")   -> "Hello, Dev! Welcome to the world of AI agents."
greet(name="Maya")  -> "Hello, Maya! Welcome to the world of AI agents."`,
                        },
                        {
                            title: "Let the model sum up",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what:
                                "The model reads all three results and writes the final reply. It asks for no more tools, so the graph ends.",
                            why: "The loop stops as soon as the model has nothing more to request.",
                            dataCaption:
                                "The note says the last message is from the model and has no tool calls, so the graph ends.",
                            payload: `messages[-1].type == "ai"  # tool_calls == [] -> END`,
                        },
                        {
                            title: "Show reply and tool log",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The server returns the reply together with the record of all three tool calls, and the page shows the list of welcomes.",
                            why:
                                "Three entries in the log confirm that each person was greeted by a real call.",
                            dataCaption: "The tool_calls list the browser receives, one line per person.",
                            payload: `{
  "tool_calls": [
    "greet -> Hello, Priya! Welcome to the world of AI agents.",
    "greet -> Hello, Dev! Welcome to the world of AI agents.",
    "greet -> Hello, Maya! Welcome to the world of AI agents."
  ]
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/02_hello_world_langgraph.py",
            code: `from langchain.chat_models import init_chat_model
from langchain.tools import tool
from langgraph.prebuilt import create_react_agent

@tool
def greet(name: str) -> str:
    """Greet someone by name."""
    return f"Hello, {name}! Welcome to the world of AI agents."

def run_langgraph_agent(prompt: str = "Please greet Alice and Bob.") -> dict:
    llm = init_chat_model("amazon.nova-lite-v1:0", model_provider="bedrock_converse", region_name="us-east-1")
    agent = create_react_agent(model=llm, tools=[greet])

    # Invoke explicit ReAct StateGraph (agent -> tools -> agent -> END)
    response = agent.invoke({"messages": [{"role": "user", "content": prompt}]})
    messages = response["messages"]
    tool_calls = [f"{m.name} -> {m.content}" for m in messages if m.type == "tool"]
    return {"prompt": prompt, "response": messages[-1].text, "tool_calls": tool_calls}`,
            takeaways: [
                "<strong>Two styles, one job.</strong> Strands runs the agent loop for you in a few lines, while LangGraph has you lay out each step as a box and each move as an arrow.",
                "<strong>The model underneath can be the same.</strong> Here LangGraph calls Nova Lite through Amazon Bedrock's Converse interface, just as the Strands demos do.",
                "<strong>You can see every message.</strong> LangGraph returns the user's message, the model's messages and each tool's result, so you can check what happened.",
            ],
        },

        /* ==================================================================
           03. Function-to-Tool Health Check
           ================================================================== */
        {
            id: "function-to-tool",
            number: "03",
            title: "⚙️ Function as a Tool",
            concept:
                "Strands @tool decorator reflection converting check_server_status(server_url: str), its type hints, and its docstring into a Bedrock toolSpec schema for live HTTP probes.",
            summary:
                "An ordinary Python function that checks a web address is turned into a tool an AI model can ask for. You ask whether a server is running, and the agent finds out by really contacting it.",
            watchFor:
                "Step 2. The function's name, inputs and description are turned into the instructions the model reads.",
            endpoint: "POST /api/function-to-tool",
            explainerHref: "explanation/function-to-tool.html",
            actionLabel: "Run Health Tool",
            busyLabel: "Checking the server…",
            nodes: [
                { name: "Question", sub: "a plain question that includes a web address" },
                { name: "Tool info", sub: "the description of the function that the model reads" },
                { name: "Model", sub: "Nova Lite decides which function to ask for" },
                { name: "Web check", sub: "Python contacts the address and waits at most 5 seconds" },
                { name: "Answer", sub: "a reply about the server and the list of tool calls" },
            ],
            scenarios: [
                {
                    label: "Live Staging URL (HTTP 200)",
                    chipLabel: "Server is up",
                    fields: [
                        {
                            label: "Server Health Question",
                            value: "Is the staging server running? Check https://httpbin.org/get",
                        },
                    ],
                    metrics: [
                        { k: "Tool used", v: "check_server_status" },
                        { k: "Web reply", v: "200 OK (timeout=5s)" },
                        { k: "Model", v: "amazon.nova-lite-v1:0" },
                        { k: "Model turns", v: "2 (tool_use → end_turn)" },
                    ],
                    output:
                        "Yes, the staging server at https://httpbin.org/get is up and responding normally (HTTP Status Code: 200).\n\nTool Call Trace:\n• check_server_status({'server_url': 'https://httpbin.org/get'})",
                    steps: [
                        {
                            title: "Ask about a server",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask <code>Is the staging server running? Check https://httpbin.org/get</code>. An AI model cannot open web addresses by itself, so it needs a tool: a function it can ask to run.",
                            why:
                                "Without a tool, the model could only refuse or guess whether the server is up.",
                            dataCaption: "The question about to be sent.",
                            payload: `{
  "question": "Is the staging server running? Check https://httpbin.org/get"
}`,
                        },
                        {
                            title: "Describe the function",
                            uiState: "submitting",
                            buttonText: "Describing the tool…",
                            statusText: "Reading the function's name, inputs and description…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "Strands Agents, AWS's agent toolkit, reads the Python function <code>check_server_status</code>. From the <code>@tool</code> marker, the type hints (this input is text) and the docstring, its built-in description, it builds a tool description for Amazon Bedrock, AWS's model service.",
                            why:
                                "The model never sees your code. This description is all it has to decide when to use the tool and what to pass in.",
                            dataCaption:
                                "The tool description in the format Bedrock expects. It says server_url is required text.",
                            payload: `{
  "toolSpec": {
    "name": "check_server_status",
    "description": "Check if a server is responding by making an HTTP request.",
    "inputSchema": {
      "json": {
        "type": "object",
        "properties": {
          "server_url": { "type": "string", "description": "The URL of the server to check" }
        },
        "required": ["server_url"]
      }
    }
  }
}`,
                        },
                        {
                            title: "Model asks for the tool",
                            uiState: "processing",
                            statusText: "The model is picking out the address…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The Nova Lite model reads your question and the tool description. It picks out the address and, instead of answering, replies with a request to run the tool. It marks this with <code>stopReason: \"tool_use\"</code>.",
                            why:
                                "Bedrock does not run your Python. It only asks, and the toolkit on your server does the running.",
                            dataCaption:
                                "The model's request: the tool's name and the address it wants checked.",
                            payload: `{
  "stopReason": "tool_use",
  "output": {
    "message": {
      "role": "assistant",
      "content": [{
        "toolUse": {
          "toolUseId": "tooluse_9kP2",
          "name": "check_server_status",
          "input": { "server_url": "https://httpbin.org/get" }
        }
      }]
    }
  }
}`,
                        },
                        {
                            title: "Contact the server",
                            uiState: "processing",
                            statusText: "Contacting https://httpbin.org/get (5-second limit)…",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "httpbin.org answered with code 200" },
                            what:
                                "Strands runs <code>check_server_status</code> on your server. <code>requests.get()</code> contacts the address, gets the code <code>200</code> (success), and the result is wrapped up to send back to the model.",
                            why:
                                "The 5-second time limit stops a server that never answers from tying up your app.",
                            dataCaption: "The tool's result, marked success, with the status code it found.",
                            payload: `# Python execution result wrapped in Bedrock toolResult:
{
  "role": "user",
  "content": [{
    "toolResult": {
      "toolUseId": "tooluse_9kP2",
      "status": "success",
      "content": [{ "text": "Server is up. Status code: 200" }]
    }
  }]
}`,
                        },
                        {
                            title: "Report the result",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The model reads the result and answers that the server is up. The code also collects the tool calls from the agent's messages and returns them with the reply.",
                            why:
                                "The tool log shows the answer came from a real check, not from the model's guess.",
                            dataCaption:
                                "What the browser receives: your question, the reply and the tool call.",
                            payload: `{
  "question": "Is the staging server running? Check https://httpbin.org/get",
  "response": "Yes, the staging server at https://httpbin.org/get is up and responding normally (HTTP Status Code: 200).",
  "tool_calls": ["check_server_status({'server_url': 'https://httpbin.org/get'})"]
}`,
                        },
                    ],
                },
                {
                    label: "Unreachable Host (Graceful Catch)",
                    chipLabel: "Unreachable host",
                    fields: [
                        {
                            label: "Server Health Question",
                            value: "Check whether https://offline-staging.internal.invalid/healthz is responding",
                        },
                    ],
                    metrics: [
                        { k: "Tool used", v: "check_server_status" },
                        { k: "Error caught", v: "RequestException" },
                        { k: "Did it crash?", v: "No (Graceful String)" },
                        { k: "Time limit", v: "5.0 seconds" },
                    ],
                    output:
                        "The server at https://offline-staging.internal.invalid/healthz appears to be down or unreachable. Please verify DNS settings, firewall rules, or service health.\n\nTool Call Trace:\n• check_server_status({'server_url': 'https://offline-staging.internal.invalid/healthz'})",
                    steps: [
                        {
                            title: "Ask about a dead address",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask the agent to check <code>https://offline-staging.internal.invalid/healthz</code>, an address that cannot be reached.",
                            why:
                                "Networks fail in real life. This example shows what a tool should do when they do.",
                            dataCaption: "The question about to be sent.",
                            payload: `{ "question": "Check whether https://offline-staging.internal.invalid/healthz is responding" }`,
                        },
                        {
                            title: "Describe the function",
                            uiState: "submitting",
                            buttonText: "Sending your question…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The server checks your question and creates the agent with the same tool. The model is told that <code>server_url</code> must be plain text.",
                            why:
                                "The type hint in the code is what tells the model what kind of value to pass.",
                            dataCaption:
                                "The tool list given to the agent. The comment notes the required input.",
                            payload: `tools = [check_server_status]  # reflected inputSchema requires server_url: str`,
                        },
                        {
                            title: "Model asks for the tool",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The Nova Lite model picks out the address and asks to run <code>check_server_status</code> on it.",
                            why:
                                "A differently worded question still leads to the same tool, because the model goes by meaning, not exact words.",
                            dataCaption: "The model's request, with the unreachable address.",
                            payload: `toolUse = {
  "name": "check_server_status",
  "input": { "server_url": "https://offline-staging.internal.invalid/healthz" }
}`,
                        },
                        {
                            title: "Catch the error",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "warn", "idle"],
                            nodeSubs: { 3: "the connection failed and the tool caught the error" },
                            what:
                                "<code>requests.get()</code> fails with a connection error. The <code>except</code> block in the tool catches it and returns the text <code>Server is down or unreachable</code>.",
                            why:
                                "Because the tool returns a message instead of crashing, the model can still explain the problem to you.",
                            dataCaption:
                                "The part of the tool that handles the failure and returns the message.",
                            payload: `try:
    response = requests.get(server_url, timeout=5)
except requests.exceptions.RequestException:
    return "Server is down or unreachable"  # Returned cleanly as toolResult!`,
                        },
                        {
                            title: "Report the outage",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The model reads the message and tells you the server appears to be down or unreachable. The page shows that along with the tool call.",
                            why:
                                "A clear message inside the tool turns a program error into an answer a person can act on.",
                            dataCaption:
                                "What the browser receives: the reply, cut short here, and the tool call.",
                            payload: `{
  "response": "The server at https://offline-staging.internal.invalid/healthz appears to be down or unreachable...",
  "tool_calls": ["check_server_status({'server_url': 'https://offline-staging.internal.invalid/healthz'})"]
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/03_function_to_tool.py",
            code: `import requests
from strands import Agent, tool
from strands.models.bedrock import BedrockModel

@tool                                              # 1. Decorator exposes function to agent
def check_server_status(server_url: str) -> str:   # 2. Type hints define JSON schema types
    """Check if a server is responding by making an HTTP request.

    Args:
        server_url: The URL of the server to check
    """                                            # 3. Docstring teaches LLM when to call it
    try:
        response = requests.get(server_url, timeout=5)
        return f"Server is up. Status code: {response.status_code}"
    except requests.exceptions.RequestException:
        return "Server is down or unreachable"

def run_function_to_tool_agent(question: str) -> dict:
    agent = Agent(model=BedrockModel(model_id="amazon.nova-lite-v1:0"), tools=[check_server_status])
    response = agent(question)
    return {"question": question, "response": str(response)}`,
            takeaways: [
                "<strong>Three things make a tool.</strong> The <code>@tool</code> marker, the type hints and the docstring (the text under the function's first line) become the description the model reads.",
                "<strong>The docstring is an instruction.</strong> A vague one such as <code>\"\"\"Does a thing.\"\"\"</code> can make the model skip the tool or use it wrongly.",
                "<strong>Turn errors into messages.</strong> Catching the network error inside the tool lets the agent report that a server is down instead of crashing.",
            ],
        },

        /* ==================================================================
           04. Multi-Parameter Tip & Split Agent
           ================================================================== */
        {
            id: "tip-calculator",
            number: "04",
            title: "💳 Tip Calculator",
            concept:
                "Intent-driven extraction of multiple typed arguments and optional defaults into @tool calculate_tip(bill_amount: float, tip_percentage: float, num_people: int = 1).",
            summary:
                "You describe a restaurant bill in everyday English. The AI model picks out the numbers, and a Python function does the tip and split arithmetic.",
            watchFor:
                "Step 3. A sentence with a dollar sign, a percent sign and \"4 ways\" becomes three clean numbers.",
            endpoint: "POST /api/tip-calculator",
            explainerHref: "explanation/tip-calculator.html",
            actionLabel: "Calculate Tip",
            busyLabel: "Working out the tip…",
            nodes: [
                { name: "Question", sub: "a bill described in your own words" },
                { name: "Inputs list", sub: "which numbers the function needs and which are optional" },
                { name: "Model", sub: "Nova Lite picks the numbers out of your sentence" },
                { name: "Python maths", sub: "the calculate_tip function does the arithmetic" },
                { name: "Answer", sub: "the tip, the total and each person's share" },
            ],
            scenarios: [
                {
                    label: "$85 Bill · 20% · 4 Ways",
                    chipLabel: "$85, split 4 ways",
                    fields: [
                        {
                            label: "Billing Query",
                            value: "The bill is $85. What's a 20% tip, and how much does each person pay if we're splitting it 4 ways?",
                        },
                    ],
                    metrics: [
                        { k: "Bill and tip", v: "$85.00 + $17.00" },
                        { k: "Total", v: "$102.00" },
                        { k: "Share of each", v: "$25.50 / person" },
                        { k: "Input types", v: "float, float, int" },
                    ],
                    output:
                        "For an $85.00 bill with a 20% tip split 4 ways:\n\n• Tip Amount (20%): $17.00\n• Total Bill: $102.00\n• Per Person (4 people): $25.50 each\n\nTool Call: calculate_tip({'bill_amount': 85, 'tip_percentage': 20, 'num_people': 4})",
                    steps: [
                        {
                            title: "Ask about a bill",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You type one sentence that holds a bill of <code>$85</code>, a tip of <code>20%</code> and a split of <code>4 ways</code>.",
                            why:
                                "You do not need three separate boxes. The model will work out which number is which.",
                            dataCaption: "The question about to be sent.",
                            payload: `{
  "query": "The bill is $85. What's a 20% tip, and how much does each person pay if we're splitting it 4 ways?"
}`,
                        },
                        {
                            title: "List the function inputs",
                            uiState: "submitting",
                            buttonText: "Listing the inputs…",
                            statusText: "Telling the model which inputs the function takes…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The app uses a tool, a Python function the model can ask to run. Strands Agents, AWS's agent toolkit, reads its inputs: the bill and tip percentage are required numbers, and the number of people is optional, with a default of 1.",
                            why:
                                "The model follows this list to know which values it must supply. A default value in Python is what makes an input optional.",
                            dataCaption:
                                "The list of inputs the model sees. Note that num_people is not under required.",
                            payload: `{
  "properties": {
    "bill_amount":    { "type": "number",  "description": "Total bill amount in dollars" },
    "tip_percentage": { "type": "number",  "description": "Tip percentage (e.g., 15, 18, 20)" },
    "num_people":     { "type": "integer", "description": "Number of people splitting the bill (default: 1)" }
  },
  "required": ["bill_amount", "tip_percentage"]
}`,
                        },
                        {
                            title: "Pick out the numbers",
                            uiState: "processing",
                            statusText: "Reading the bill, tip and number of people…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The Nova Lite model drops the <code>$</code> and <code>%</code> signs, reads \"splitting it 4 ways\" as 4 people, and asks to run <code>calculate_tip</code> with those values.",
                            why:
                                "Turning loose wording into exact inputs is the job the model is good at. The arithmetic comes next, elsewhere.",
                            dataCaption:
                                "The model's request to run the tool, with the three numbers it found.",
                            payload: `{
  "toolUse": {
    "toolUseId": "tooluse_tip01",
    "name": "calculate_tip",
    "input": {
      "bill_amount": 85,
      "tip_percentage": 20,
      "num_people": 4
    }
  }
}`,
                        },
                        {
                            title: "Do the maths in Python",
                            uiState: "processing",
                            statusText: "Calculating the tip, total and share…",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "each person pays $25.50" },
                            what:
                                "The function works out the tip (17 dollars), the total (102 dollars) and each share (25.50 dollars), rounded to two decimals.",
                            why:
                                "Language models can make arithmetic mistakes. Ordinary code gives the same correct result every time.",
                            dataCaption: "The values the function returns: bill, tip, total and per_person.",
                            payload: `# Returned dict serialized into toolResult:
{
  "bill": 85.0,
  "tip": 17.0,
  "total": 102.0,
  "per_person": 25.5
}`,
                        },
                        {
                            title: "Show the split",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The model writes the numbers as a short, readable receipt. The server returns it with the record of the tool call, and the page shows it.",
                            why: "The function gives exact numbers and the model gives friendly wording.",
                            dataCaption:
                                "What the browser receives: the reply and the exact tool call behind it.",
                            payload: `{
  "response": "For an $85.00 bill with a 20% tip split 4 ways: Tip $17.00, Total $102.00, Per Person $25.50.",
  "tool_calls": ["calculate_tip({'bill_amount': 85, 'tip_percentage': 20, 'num_people': 4})"]
}`,
                        },
                    ],
                },
                {
                    label: "$142.50 Solo · 18% (Default num_people=1)",
                    chipLabel: "$142.50, solo",
                    fields: [
                        {
                            label: "Billing Query",
                            value: "Dinner came to $142.50 and I'd like to leave an 18% tip just for myself.",
                        },
                    ],
                    metrics: [
                        { k: "Bill and tip", v: "$142.50 + $25.65" },
                        { k: "Total due", v: "$168.15" },
                        { k: "Default used", v: "num_people = 1" },
                        { k: "Tool calls", v: "1 × calculate_tip" },
                    ],
                    output:
                        "For a solo dinner bill of $142.50 with an 18% tip:\n\n• Tip Amount (18%): $25.65\n• Total to Pay: $168.15",
                    steps: [
                        {
                            title: "Ask about a solo dinner",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You say dinner came to <code>$142.50</code> and you want to leave an <code>18%</code> tip just for yourself.",
                            why:
                                "This tests an amount with cents and what happens when there is nobody to split with.",
                            dataCaption: "The question about to be sent.",
                            payload: `{ "query": "Dinner came to $142.50 and I'd like to leave an 18% tip just for myself." }`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            buttonText: "Sending your question…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The server checks the question and creates the agent with the <code>calculate_tip</code> tool, a function the model can ask to run.",
                            why:
                                "Because the number of people is optional, the model may leave it out or send 1.",
                            dataCaption: "The request, marked as allowed by the server's checks.",
                            payload: `POST /api/tip-calculator -> ALLOWED`,
                        },
                        {
                            title: "Pick out the numbers",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The Nova Lite model passes 142.5 as the bill and 18 as the tip percentage. It leaves out <code>num_people</code>, so Python uses the default of 1.",
                            why: "The model only has to send what differs from the defaults.",
                            dataCaption: "The model's request. There is no num_people in it.",
                            payload: `{
  "name": "calculate_tip",
  "input": { "bill_amount": 142.5, "tip_percentage": 18 }
}`,
                        },
                        {
                            title: "Do the maths in Python",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "tip $25.65, total $168.15" },
                            what:
                                "The function works out a tip of 25.65 dollars and a total of 168.15 dollars. With one person, the share is the whole total.",
                            why:
                                "Rounding to two decimals avoids odd computer results such as <code>25.650000000000002</code>.",
                            dataCaption: "The values the function returns. per_person equals total.",
                            payload: `{
  "bill": 142.5,
  "tip": 25.65,
  "total": 168.15,
  "per_person": 168.15
}`,
                        },
                        {
                            title: "Show the receipt",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The model sums up the tip and the total, and the page shows them.",
                            why: "One function served both a group of four and a single diner.",
                            dataCaption:
                                "What the browser receives: the reply and the tool call, which has only two inputs.",
                            payload: `{
  "response": "For a solo dinner bill of $142.50 with an 18% tip: Tip $25.65, Total $168.15.",
  "tool_calls": ["calculate_tip({'bill_amount': 142.5, 'tip_percentage': 18})"]
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/04_tip_calculator.py",
            code: `from strands import Agent, tool
from strands.models.bedrock import BedrockModel

@tool
def calculate_tip(bill_amount: float, tip_percentage: float, num_people: int = 1) -> dict:
    """Calculate tip and split the bill among people.

    Args:
        bill_amount: Total bill amount in dollars
        tip_percentage: Tip percentage (e.g., 15, 18, 20)
        num_people: Number of people splitting the bill (default: 1)
    """
    tip = bill_amount * (tip_percentage / 100)
    total = bill_amount + tip
    return {
        "bill": bill_amount,
        "tip": round(tip, 2),
        "total": round(total, 2),
        "per_person": round(total / num_people, 2),
    }

def run_tip_calculator_agent(query: str) -> dict:
    agent = Agent(model=BedrockModel(model_id="amazon.nova-lite-v1:0"), tools=[calculate_tip])
    return {"query": query, "response": str(agent(query))} `,
            takeaways: [
                "<strong>No form is needed.</strong> The model turns money signs, percentages and phrases such as <em>\"4 ways\"</em> into the clean numbers a function expects.",
                "<strong>Examples in the description help.</strong> Writing <code>(e.g., 15, 18, 20)</code> tells the model to pass <code>20</code> for 20%, not <code>0.20</code>.",
                "<strong>Defaults make inputs optional.</strong> Because <code>num_people: int = 1</code> has a default, the model may leave it out when you eat alone.",
            ],
        },

        /* ==================================================================
           05. Multi-Tool Sales Pipeline
           ================================================================== */
        {
            id: "multi-tool-sales",
            number: "05",
            title: "🏷️ Sales Task Chain",
            concept:
                "Autonomous multi-tool planning across 3 unordered single-purpose tools: get_sales_data(quarter) → analyze_sales(revenue, deals, quarter) → send_email(to, subject, body).",
            summary:
                "An agent gets three separate tools: fetch sales data, analyse it, and send an email. Nobody tells it the order. It works that out from your request and from what each tool needs.",
            watchFor: "Step 3. The numbers returned by the first tool become the inputs of the second one.",
            endpoint: "POST /api/multi-tool-sales",
            explainerHref: "explanation/multi-tool-sales.html",
            actionLabel: "Run Sales Chain",
            busyLabel: "Working through the sales task…",
            nodes: [
                { name: "Goal", sub: "your task, plus three tools listed in no set order" },
                { name: "Get data", sub: "returns the revenue and number of deals for a quarter" },
                { name: "Analyze", sub: "works out the average deal size" },
                { name: "Send email", sub: "sends the report" },
                { name: "Answer", sub: "a summary and the list of tool calls" },
            ],
            scenarios: [
                {
                    label: "Full 3-Step Q4 Pipeline + Email",
                    chipLabel: "Q4 report + email",
                    fields: [
                        {
                            label: "Sales Pipeline Task",
                            value: "Pull Q4 sales data, analyze the metrics, and email a summary to team@company.com",
                        },
                    ],
                    metrics: [
                        { k: "Revenue", v: "$1,250,000 (47 deals)" },
                        { k: "Avg deal size", v: "$26,596" },
                        { k: "Tools used", v: "3 Sequential Calls" },
                        { k: "Model turns", v: "4 Bedrock Rounds" },
                    ],
                    output:
                        "Done! I pulled Q4 sales data, calculated the key metrics, and emailed the executive summary to team@company.com.\n\n• Metrics: Q4: $1,250,000 revenue, 47 deals, $26,596 avg deal size\n• Delivery: Email sent to team@company.com\n\nTool Chain Executed:\n1. get_sales_data({'quarter': '4'})\n2. analyze_sales({'revenue': 1250000, 'deals': 47, 'quarter': '4'})\n3. send_email({'to': 'team@company.com', 'subject': 'Q4 Sales Summary', ...})",
                    steps: [
                        {
                            title: "Give the goal",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask the agent to pull Q4 sales data, analyze it and email the team. The code hands it three tools, which are Python functions it can ask to run, but sets no order: the model has to plan it.",
                            why:
                                "<code>analyze_sales</code> needs revenue and deal numbers that only <code>get_sales_data</code> can supply, so there is just one sensible order.",
                            dataCaption: "The task about to be sent.",
                            payload: `{
  "task": "Pull Q4 sales data, analyze the metrics, and email a summary to team@company.com"
}`,
                        },
                        {
                            title: "Fetch the sales data",
                            uiState: "submitting",
                            buttonText: "Tool 1 of 3: fetching data…",
                            statusText: "Fetching revenue and deal count for Q4…",
                            nodeStates: ["done", "tool", "idle", "idle", "idle"],
                            what:
                                "The Nova Lite model has no sales figures, so it first asks for <code>get_sales_data</code> for quarter 4. The function returns revenue of 1,250,000 dollars from 47 deals.",
                            why:
                                "The result is added to the agent's message history, where the model can read it on its next turn.",
                            dataCaption: "The first tool call and the values it returned.",
                            payload: `# Tool 1 Call & Result:
get_sales_data(quarter="4")
-> { "revenue": 1250000, "deals": 47, "quarter": "4" }`,
                        },
                        {
                            title: "Work out the figures",
                            uiState: "processing",
                            buttonText: "Tool 2 of 3: analyzing…",
                            statusText: "Calculating the average deal size…",
                            nodeStates: ["done", "done", "tool", "idle", "idle"],
                            what:
                                "The model takes the revenue and deal count from the first result and passes them into <code>analyze_sales</code>. It returns a line of text with an average deal size of 26,596 dollars.",
                            why:
                                "You wrote no code to connect the two functions. The model moved the values from one to the other.",
                            dataCaption: "The second call. Its inputs match what the first tool returned.",
                            payload: `# Tool 2 Call & Result:
analyze_sales(revenue=1250000, deals=47, quarter="4")
-> "Q4: $1,250,000 revenue, 47 deals, $26,596 avg deal size"`,
                        },
                        {
                            title: "Send the email",
                            uiState: "processing",
                            buttonText: "Tool 3 of 3: sending email…",
                            statusText: "Sending the summary to team@company.com…",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            what:
                                "With the summary ready, the model writes a subject and body and asks for <code>send_email</code> to <code>team@company.com</code>.",
                            why:
                                "Sending an email cannot be undone, so it matters that it happens only after the data and the analysis exist.",
                            dataCaption:
                                "The third call, with the address, subject and body, and the confirmation it returned.",
                            payload: `# Tool 3 Call & Result:
send_email(
  to="team@company.com",
  subject="Q4 Sales Performance Summary",
  body="Hi team, Here is our Q4 summary — Q4: $1,250,000 revenue, 47 deals, $26,596 avg deal size."
)
-> "Email sent to team@company.com"`,
                        },
                        {
                            title: "Report what was done",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The model sees the email was sent and ends its work. The server returns a summary along with the three tool calls in the order they ran.",
                            why: "The ordered list lets you check which actions the agent really took.",
                            dataCaption:
                                "What the browser receives: a summary, cut short here, and the three calls in order.",
                            payload: `{
  "response": "Done! I pulled Q4 sales data, calculated the key metrics, and emailed the executive summary...",
  "tool_calls": [
    "get_sales_data({'quarter': '4'})",
    "analyze_sales({'revenue': 1250000, 'deals': 47, 'quarter': '4'})",
    "send_email({'to': 'team@company.com', 'subject': 'Q4 Sales Performance Summary', ...})"
  ]
}`,
                        },
                    ],
                },
                {
                    label: "Q3 Metrics Only (Skips Email Tool)",
                    chipLabel: "Q3, no email",
                    fields: [
                        {
                            label: "Sales Pipeline Task",
                            value: "Fetch Q3 sales numbers and compute the average deal size—do not send any email.",
                        },
                    ],
                    metrics: [
                        { k: "Revenue", v: "$1,250,000 (47 deals)" },
                        { k: "Avg deal size", v: "$26,596" },
                        { k: "Tools used", v: "2 of 3 (send_email skipped)" },
                        { k: "Tool choice", v: "Goal-Conditioned" },
                    ],
                    output:
                        "Here is the Q3 sales analysis (no email was sent):\n\n• Q3: $1,250,000 revenue, 47 deals, $26,596 avg deal size\n\nTool Chain Executed:\n1. get_sales_data({'quarter': '3'})\n2. analyze_sales({'revenue': 1250000, 'deals': 47, 'quarter': '3'})",
                    steps: [
                        {
                            title: "Ask without an email",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask for Q3 numbers and the average deal size, and say not to send any email. The same three tools, functions the model can ask to run, are available.",
                            why:
                                "A fixed script would send the email anyway. An agent should leave out steps you do not want.",
                            dataCaption: "The task about to be sent.",
                            payload: `{ "task": "Fetch Q3 sales numbers and compute the average deal size—do not send any email." }`,
                        },
                        {
                            title: "Fetch the sales data",
                            uiState: "submitting",
                            buttonText: "Tool 1 of 2: fetching data…",
                            nodeStates: ["done", "tool", "idle", "idle", "idle"],
                            what:
                                "The Nova Lite model asks for <code>get_sales_data</code> for quarter 3 and receives the revenue and number of deals.",
                            why: "The analysis depends on these values, so this still comes first.",
                            dataCaption: "The first tool call and what it returned.",
                            payload: `get_sales_data(quarter="3") -> {"revenue": 1250000, "deals": 47, "quarter": "3"}`,
                        },
                        {
                            title: "Work out the figures",
                            uiState: "processing",
                            buttonText: "Tool 2 of 2: analyzing…",
                            nodeStates: ["done", "done", "tool", "idle", "idle"],
                            what:
                                "The model passes the Q3 values into <code>analyze_sales</code>, which calculates an average deal size of 26,596 dollars.",
                            why:
                                "The summary line is now in the conversation, so the model has all it needs to answer.",
                            dataCaption: "The second call and the summary text it returned.",
                            payload: `analyze_sales(revenue=1250000, deals=47, quarter="3")
-> "Q3: $1,250,000 revenue, 47 deals, $26,596 avg deal size"`,
                        },
                        {
                            title: "Skip the email",
                            uiState: "processing",
                            statusText: "The task is done, so no email is sent…",
                            nodeStates: ["done", "done", "done", "idle", "active"],
                            nodeSubs: { 3: "skipped because you asked for no email" },
                            what:
                                "The model notes your instruction <em>\"do not send any email\"</em>. It leaves <code>send_email</code> unused and ends its turn.",
                            why: "The agent adjusts how many steps it takes to what you asked for.",
                            dataCaption:
                                "Only two tool calls were made, and the model reports that it is finished.",
                            payload: `# tool_calls count == 2 (send_email never invoked)
stopReason = "end_turn"`,
                        },
                        {
                            title: "Report the Q3 numbers",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "idle", "done"],
                            nodeSubs: { 3: "skipped, so nothing was emailed" },
                            what:
                                "The page shows the Q3 figures, and the tool list confirms that only two tools ran.",
                            why: "The same setup can carry out a shorter job without any change to the code.",
                            dataCaption: "The tool_calls list the browser receives. It has two entries.",
                            payload: `{
  "tool_calls": [
    "get_sales_data({'quarter': '3'})",
    "analyze_sales({'revenue': 1250000, 'deals': 47, 'quarter': '3'})"
  ]
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/05_multi_tool_sales.py",
            code: `from strands import Agent, tool
from strands.models.bedrock import BedrockModel

@tool
def get_sales_data(quarter: str) -> dict:
    """Retrieve sales data for a specific quarter."""
    return {"revenue": 1250000, "deals": 47, "quarter": quarter}

@tool
def analyze_sales(revenue: int, deals: int, quarter: str) -> str:
    """Calculate key metrics from sales data."""
    avg_deal = revenue / deals
    return f"Q{quarter}: \${revenue:,} revenue, {deals} deals, \${avg_deal:,.0f} avg deal size"

@tool
def send_email(to: str, subject: str, body: str) -> str:
    """Send an email message."""
    return f"Email sent to {to}"

def run_multi_tool_sales_agent(task: str) -> dict:
    # Tools passed with NO explicit execution order — agent plans the chain
    agent = Agent(model=BedrockModel(model_id="amazon.nova-lite-v1:0"),
                  tools=[get_sales_data, analyze_sales, send_email])
    return {"task": task, "response": str(agent(task))}`,
            takeaways: [
                "<strong>The order comes from the inputs.</strong> The analysis needs revenue and deal counts, so the model knows it must fetch the data first.",
                "<strong>Small tools beat one big tool.</strong> Three focused functions can be combined or skipped, while a single do-everything function would always send the email.",
                "<strong>Results feed the next call.</strong> Each tool's result goes back to the model, which passes the exact values on to the next tool.",
            ],
        },

        /* ==================================================================
           06. Custom Inventory Lookup Tool
           ================================================================== */
        {
            id: "custom-inventory",
            number: "06",
            title: "📦 Stock Lookup",
            concept:
                "Domain-specific @tool check_inventory(product_id: str) grounding Amazon Nova Lite against a proprietary SKU catalog (PROD-123, PROD-456, PROD-789) with zero hallucination.",
            summary:
                "You ask whether products are in stock. The AI model cannot know your stock levels, so it asks a function you wrote, which looks them up in a small product list.",
            watchFor: "Step 3. Two products lead to two tool requests in the same reply from the model.",
            endpoint: "POST /api/custom-inventory",
            explainerHref: "explanation/custom-inventory.html",
            actionLabel: "Query Stock",
            busyLabel: "Looking up the stock…",
            nodes: [
                { name: "Question", sub: "a question naming one or more product codes" },
                { name: "Server", sub: "checks the request and creates the agent" },
                { name: "Model", sub: "Nova Lite asks for the lookups it needs" },
                { name: "Stock lookup", sub: "your function reads the product list" },
                { name: "Answer", sub: "unit counts taken from the lookup" },
            ],
            scenarios: [
                {
                    label: "PROD-123 (In Stock) & PROD-456 (Out)",
                    chipLabel: "Two products",
                    fields: [
                        {
                            label: "Inventory Question",
                            value: "Is PROD-123 in stock? Also check PROD-456.",
                        },
                    ],
                    metrics: [
                        { k: "PROD-123", v: "15 units in stock" },
                        { k: "PROD-456", v: "0 (Out of stock)" },
                        { k: "Tool calls", v: "2 × check_inventory" },
                        { k: "Made-up answers", v: "Eliminated (DB Grounded)" },
                    ],
                    output:
                        "Here is the current stock status for both items:\n\n• PROD-123: In stock — 15 units available.\n• PROD-456: Currently out of stock (0 units).\n\nTool Calls:\n1. check_inventory({'product_id': 'PROD-123'})\n2. check_inventory({'product_id': 'PROD-456'})",
                    steps: [
                        {
                            title: "Ask about two products",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask whether <code>PROD-123</code> is in stock and to check <code>PROD-456</code> too. These product codes (SKUs) are private, so the AI model knows nothing about them on its own.",
                            why:
                                "To answer correctly, the agent has to fetch the real numbers instead of guessing.",
                            dataCaption: "The question about to be sent.",
                            payload: `{
  "question": "Is PROD-123 in stock? Also check PROD-456."
}`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            buttonText: "Sending your question…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The server, built with Flask, a Python web framework, checks your question and creates an agent with one tool, <code>check_inventory</code>. A tool is a function the model can ask to run.",
                            why:
                                "The tool's description includes the example <code>\"PROD-123\"</code>, which shows the model what a product code looks like.",
                            dataCaption: "The request the browser sends.",
                            payload: `POST /api/custom-inventory -> { "question": "Is PROD-123 in stock? Also check PROD-456." }`,
                        },
                        {
                            title: "Ask for both lookups",
                            uiState: "processing",
                            statusText: "Asking for stock of PROD-123 and PROD-456…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The Nova Lite model sees that the two lookups do not depend on each other. It asks for <code>check_inventory</code> twice in one reply.",
                            why: "One reply with two requests avoids an extra round trip to the model.",
                            dataCaption: "Two tool requests in a single message, one for each product code.",
                            payload: `"content": [
  { "toolUse": { "toolUseId": "tu_1", "name": "check_inventory", "input": { "product_id": "PROD-123" } } },
  { "toolUse": { "toolUseId": "tu_2", "name": "check_inventory", "input": { "product_id": "PROD-456" } } }
]`,
                        },
                        {
                            title: "Look up the stock",
                            uiState: "processing",
                            statusText: "Reading the product list for both codes…",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "PROD-123 has 15 units, PROD-456 has none" },
                            what:
                                "The function looks each code up in a small product list kept in the code. It returns a sentence for each: 15 units for <code>PROD-123</code> and out of stock for <code>PROD-456</code>.",
                            why:
                                "In a real system the list could be replaced by a database query inside the function, and the agent would not need to change.",
                            dataCaption: "The two sentences the function returned.",
                            payload: `check_inventory("PROD-123") -> "Product PROD-123 is in stock. We have 15 units available."
check_inventory("PROD-456") -> "Product PROD-456 is currently out of stock."`,
                        },
                        {
                            title: "Report the stock",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The model combines both results into one answer. The server returns it with the list of tool calls.",
                            why:
                                "Every unit count in the answer comes from the lookup, not from the model's memory.",
                            dataCaption: "What the browser receives: the reply and the two tool calls.",
                            payload: `{
  "response": "Here is the current stock status for both items: PROD-123 has 15 units available; PROD-456 is out of stock.",
  "tool_calls": [
    "check_inventory({'product_id': 'PROD-123'})",
    "check_inventory({'product_id': 'PROD-456'})"
  ]
}`,
                        },
                    ],
                },
                {
                    label: "Low-Stock PROD-789 & Unknown PROD-999",
                    chipLabel: "Unknown product",
                    fields: [
                        {
                            label: "Inventory Question",
                            value: "Check stock levels for PROD-789 and PROD-999.",
                        },
                    ],
                    metrics: [
                        { k: "PROD-789", v: "8 units available" },
                        { k: "PROD-999", v: "0 (Safe dict.get default)" },
                        { k: "Lookup crashed?", v: "No (inventory.get(..., 0))" },
                        { k: "Tool calls", v: "2 × check_inventory" },
                    ],
                    output:
                        "Stock check complete:\n\n• PROD-789: In stock — 8 units available.\n• PROD-999: Currently out of stock.\n\nTool Calls:\n1. check_inventory({'product_id': 'PROD-789'})\n2. check_inventory({'product_id': 'PROD-999'})",
                    steps: [
                        {
                            title: "Include an unknown code",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask about <code>PROD-789</code>, which is in the list, and <code>PROD-999</code>, which is not.",
                            why:
                                "People mistype codes or ask about discontinued items, so a tool must cope with them.",
                            dataCaption: "The question about to be sent.",
                            payload: `{ "question": "Check stock levels for PROD-789 and PROD-999." }`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            buttonText: "Sending your question…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The server checks the question and the hourly limit, then hands it to <code>run_custom_inventory_agent()</code>.",
                            why: "Only a request that passes these checks reaches the agent.",
                            dataCaption: "The request, marked as allowed.",
                            payload: `POST /api/custom-inventory -> ALLOWED`,
                        },
                        {
                            title: "Ask for both lookups",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The Nova Lite model picks out both codes and asks for one lookup each, using its <code>check_inventory</code> tool.",
                            why: "The model cannot tell which code is real. Finding out is the tool's job.",
                            dataCaption: "The two tool requests, one for each code.",
                            payload: `[
  { "name": "check_inventory", "input": { "product_id": "PROD-789" } },
  { "name": "check_inventory", "input": { "product_id": "PROD-999" } }
]`,
                        },
                        {
                            title: "Handle the unknown code",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "PROD-789 has 8 units, PROD-999 counts as 0" },
                            what:
                                "The function finds 8 units for <code>PROD-789</code>. For <code>PROD-999</code> it uses <code>inventory.get(product_id, 0)</code>, which gives 0 for a missing code instead of raising an error.",
                            why:
                                "A safe default keeps the tool working on unexpected input. Note that the reply then says out of stock, not unknown product.",
                            dataCaption:
                                "The two sentences returned. The unknown code is reported as out of stock.",
                            payload: `PROD-789 -> "Product PROD-789 is in stock. We have 8 units available."
PROD-999 -> "Product PROD-999 is currently out of stock."`,
                        },
                        {
                            title: "Report the stock",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The model reports 8 units for <code>PROD-789</code> and says <code>PROD-999</code> is out of stock. The page shows the reply.",
                            why:
                                "The answer is only as precise as the tool. To say a code does not exist, the function would need its own message.",
                            dataCaption: "The reply the browser receives.",
                            payload: `{
  "response": "PROD-789 is in stock with 8 units available, while PROD-999 is currently out of stock."
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/06_custom_tool_inventory.py",
            code: `from strands import Agent, tool
from strands.models.bedrock import BedrockModel

@tool
def check_inventory(product_id: str) -> str:
    """Check if a product is in stock.

    Args:
        product_id: The product ID to check (e.g., "PROD-123")
    """
    inventory = {"PROD-123": 15, "PROD-456": 0, "PROD-789": 8}
    quantity = inventory.get(product_id, 0)
    if quantity > 0:
        return f"Product {product_id} is in stock. We have {quantity} units available."
    return f"Product {product_id} is currently out of stock."

def run_custom_inventory_agent(question: str = "Is PROD-123 in stock?") -> dict:
    agent = Agent(model=BedrockModel(model_id="amazon.nova-lite-v1:0"), tools=[check_inventory])
    return {"question": question, "response": str(agent(question))}`,
            takeaways: [
                "<strong>Tools connect your own data.</strong> A function marked <code>@tool</code> lets the model read private records without being retrained on them.",
                "<strong>Show the format you expect.</strong> Writing <code>(e.g., \"PROD-123\")</code> in the description helps the model send product codes in the right shape.",
                "<strong>Several calls can go out at once.</strong> When the lookups do not depend on each other, the model can ask for all of them in one reply.",
            ],
        },

        /* ==================================================================
           07. Prebuilt Calculator Tool
           ================================================================== */
        {
            id: "prebuilt-calculator",
            number: "07",
            title: "🧮 Ready-Made Calculator",
            concept:
                "Off-the-shelf SymPy-backed calculator from strands_tools paired with a standing system_prompt ('You are a helpful math assistant.') for exact high-precision math.",
            summary:
                "Instead of writing your own tool, you use a ready-made calculator that comes with the Strands toolkit. The AI model turns your question into a sum, and the calculator works it out.",
            watchFor:
                "Step 3. The model only rewrites your words as a formula. It leaves the arithmetic to the tool.",
            endpoint: "POST /api/prebuilt-calculator",
            explainerHref: "explanation/prebuilt-calculator.html",
            actionLabel: "Compute Expression",
            busyLabel: "Calculating…",
            nodes: [
                { name: "Question", sub: "a maths question in plain English" },
                { name: "Setup", sub: "a standing instruction and the ready-made calculator" },
                { name: "Model", sub: "Nova Lite decides to use the calculator" },
                { name: "Calculator", sub: "the ready-made tool that does the exact maths" },
                { name: "Answer", sub: "the exact result and the tool call" },
            ],
            scenarios: [
                {
                    label: "42 Raised to Power of 9",
                    chipLabel: "42 to the power 9",
                    fields: [{ label: "Math Problem", value: "What's 42 raised to the power of 9?" }],
                    metrics: [
                        { k: "Ready-made tool", v: "strands_tools.calculator" },
                        { k: "Sum sent", v: "42 ** 9" },
                        { k: "Exact result", v: "406,671,383,849,472" },
                        { k: "Your tool code", v: "0 Lines Written" },
                    ],
                    output:
                        "42 raised to the power of 9 is 406,671,383,849,472.\n\nTool Call:\n• calculator({'expression': '42**9', 'mode': 'evaluate'})",
                    steps: [
                        {
                            title: "Ask a maths question",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask what 42 raised to the power of 9 is. AI models write text piece by piece and often get digits wrong in numbers this long.",
                            why:
                                "A tool, which is a function the model can ask to run, can calculate the answer exactly instead.",
                            dataCaption: "The question about to be sent.",
                            payload: `{
  "query": "What's 42 raised to the power of 9?"
}`,
                        },
                        {
                            title: "Add a ready-made tool",
                            uiState: "submitting",
                            buttonText: "Setting up the agent…",
                            statusText: "Adding the calculator tool and the instruction…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The code imports <code>calculator</code> from <code>strands_tools</code>, a package of ready-made tools for Strands Agents, AWS's agent toolkit. It also sets a system prompt, a standing instruction: \"You are a helpful math assistant.\"",
                            why:
                                "You write no tool of your own. The tool already comes with the description the model needs.",
                            dataCaption:
                                "The Python lines: one import, then the agent with its model, tool and system prompt.",
                            payload: `from strands_tools import calculator

agent = Agent(
    model=BedrockModel(model_id="amazon.nova-lite-v1:0"),
    tools=[calculator],
    system_prompt="You are a helpful math assistant.",
)`,
                        },
                        {
                            title: "Turn words into a formula",
                            uiState: "processing",
                            statusText: "Writing your question as 42**9…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The Nova Lite model reads your sentence and asks to run the calculator with the expression <code>42**9</code>, where <code>**</code> means \"to the power of\".",
                            why:
                                "The model is good at understanding the wording. The tool is good at the arithmetic.",
                            dataCaption: "The model's request. The expression is the only input.",
                            payload: `{
  "toolUse": {
    "toolUseId": "tu_calc_01",
    "name": "calculator",
    "input": { "expression": "42**9" }
  }
}`,
                        },
                        {
                            title: "Calculate exactly",
                            uiState: "processing",
                            statusText: "The calculator is working out 42**9…",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "42**9 gives 406671383849472" },
                            what:
                                "The calculator works out <code>42**9</code> using SymPy, a Python maths library, and returns <code>406671383849472</code>.",
                            why:
                                "It gives an exact result without using Python's <code>eval()</code>, which could run harmful code hidden in an input.",
                            dataCaption: "The tool's result, marked success, with the full number.",
                            payload: `toolResult = {
  "toolUseId": "tu_calc_01",
  "status": "success",
  "content": [{ "text": "Result: 406671383849472" }]
}`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The model writes the number with commas so it is easy to read, and the page shows it with the tool call.",
                            why: "You got exact maths without writing any tool code.",
                            dataCaption:
                                "What the browser receives: the question, the reply and the tool call.",
                            payload: `{
  "query": "What's 42 raised to the power of 9?",
  "response": "42 raised to the power of 9 is 406,671,383,849,472.",
  "tool_calls": ["calculator({'expression': '42**9'})"]
}`,
                        },
                    ],
                },
                {
                    label: "5-Year 10% Compound Interest",
                    chipLabel: "Compound interest",
                    fields: [
                        {
                            label: "Math Problem",
                            value: "If I invest 100000 at 10% annual compound interest for 5 years, how much interest do I earn?",
                        },
                    ],
                    metrics: [
                        { k: "Formula", v: "100000 * (1.10**5) - 100000" },
                        { k: "Final value", v: "161,051" },
                        { k: "Interest earned", v: "61,051" },
                        { k: "Calculator", v: "strands_tools.calculator" },
                    ],
                    output:
                        "Investing 100,000 at 10% compounded annually for 5 years grows to 161,051, earning you exactly 61,051 in compound interest.\n\nTool Call:\n• calculator({'expression': '100000 * (1 + 0.10)**5 - 100000'})",
                    steps: [
                        {
                            title: "Ask about interest",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask how much interest 100000 earns at 10% a year, compounded, over 5 years. Compounded means each year's interest also earns interest.",
                            why: "This needs the right formula first, not only a calculation.",
                            dataCaption: "The question about to be sent.",
                            payload: `{ "query": "If I invest 100000 at 10% annual compound interest for 5 years, how much interest do I earn?" }`,
                        },
                        {
                            title: "Add the instruction",
                            uiState: "submitting",
                            buttonText: "Sending your question…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The server calls <code>run_prebuilt_calculator_agent()</code>, which builds the agent with the same calculator tool and system prompt, a standing instruction to the model.",
                            why:
                                "The system prompt applies to every question, so you do not repeat it in your message.",
                            dataCaption: "The standing instruction given to the model.",
                            payload: `system_prompt = "You are a helpful math assistant."`,
                        },
                        {
                            title: "Turn words into a formula",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The Nova Lite model writes the formula <code>100000 * (1 + 0.10)**5 - 100000</code> and asks the calculator to work it out.",
                            why:
                                "The model supplies the knowledge of how compound interest works. The tool supplies the exact numbers.",
                            dataCaption: "The model's request with the full formula.",
                            payload: `{ "name": "calculator", "input": { "expression": "100000 * (1 + 0.10)**5 - 100000" } }`,
                        },
                        {
                            title: "Calculate exactly",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "the interest comes to 61051" },
                            what:
                                "The calculator multiplies the growth over five years and subtracts the starting 100000. The result is <code>61051</code>.",
                            why:
                                "The result goes back into the agent's messages, so the model can quote it instead of estimating.",
                            dataCaption: "The value the calculator returned.",
                            payload: `Result: 61051.0`,
                        },
                        {
                            title: "Explain the result",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The model explains that the money grows to 161,051, of which 61,051 is interest. The page shows this.",
                            why:
                                "The answer gives both numbers, so you can see what you started with and what you gained.",
                            dataCaption: "The reply the browser receives.",
                            payload: `{ "response": "Investing 100,000 at 10% compounded annually for 5 years earns 61,051 in interest (total 161,051)." }`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/07_prebuilt_tools.py",
            code: `from strands import Agent
from strands.models.bedrock import BedrockModel
from strands_tools import calculator

def run_prebuilt_calculator_agent(query: str = "What's 42 raised to the power of 9?") -> dict:
    # Combine off-the-shelf community calculator tool with a standing system prompt
    agent = Agent(
        model=BedrockModel(model_id="amazon.nova-lite-v1:0"),
        tools=[calculator],
        system_prompt="You are a helpful math assistant.",
    )
    response = agent(query)
    return {"query": query, "response": str(response)}`,
            takeaways: [
                "<strong>Reuse ready-made tools.</strong> The <code>strands-agents-tools</code> package includes tools for maths, web requests and AWS, so you do not write them yourself.",
                "<strong>The model sets up, the tool computes.</strong> The language model turns words into a formula and the calculator does the exact arithmetic.",
                "<strong>A system prompt stays in force.</strong> This standing instruction shapes how the model behaves on every turn of the agent.",
            ],
        },

        /* ==================================================================
           08. Multi-Prebuilt Tools (HTTP + Calculator)
           ================================================================== */
        {
            id: "multi-prebuilt-tools",
            number: "08",
            title: "🧰 Web Data + Calculator",
            concept:
                "Chaining two prebuilt strands_tools—http_request (live external JSON fetch) and calculator (exact arithmetic)—inside a single data-analysis agent pipeline.",
            summary:
                "An agent uses two ready-made tools together. One fetches data from a web address and the other calculates. The AI model reads the data and decides what to do with it.",
            watchFor:
                "Step 3. The model reads the fetched data itself and writes the sum for the second tool.",
            endpoint: "POST /api/multi-prebuilt-tools",
            explainerHref: "explanation/multi-prebuilt-tools.html",
            actionLabel: "Run Suite",
            busyLabel: "Fetching and calculating…",
            nodes: [
                { name: "Task", sub: "a job that needs web data and a calculation" },
                { name: "Web request", sub: "the ready-made tool that fetches the data" },
                { name: "Read data", sub: "Nova Lite reads the data and plans the sum" },
                { name: "Calculator", sub: "the ready-made tool that does the exact maths" },
                { name: "Answer", sub: "a summary and the list of tool calls" },
            ],
            scenarios: [
                {
                    label: "Fetch httpbin JSON + 18% Tax Calc",
                    chipLabel: "Web data + tax",
                    fields: [
                        {
                            label: "Multi-Tool Data Task",
                            value: "Fetch https://httpbin.org/json and use the calculator to compute 1250 * 1.18",
                        },
                    ],
                    metrics: [
                        { k: "First tool", v: "http_request (GET 200)" },
                        { k: "Second tool", v: "calculator (1475.0)" },
                        { k: "Instruction", v: "Data analysis helper" },
                        { k: "Disk writes", v: "0 (Safe UI Return)" },
                    ],
                    output:
                        "Data fetch & calculation complete:\n\n1. Live JSON (https://httpbin.org/json): Retrieved slideshow \"Sample Slide Show\" by Yours Truly (2 slides: \"Wake up to WonderWidgets!\" and \"Overview\").\n2. Calculation (1250 * 1.18): 1,475.00\n\nTool Sequence:\n• http_request({'method': 'GET', 'url': 'https://httpbin.org/json'})\n• calculator({'expression': '1250 * 1.18'})",
                    steps: [
                        {
                            title: "Give a two-part task",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask the agent to fetch <code>https://httpbin.org/json</code> and also calculate <code>1250 * 1.18</code>. It has two ready-made tools, which are functions it can ask to run.",
                            why:
                                "One part needs the internet and the other needs exact maths. The model cannot do either reliably alone.",
                            dataCaption: "The task about to be sent.",
                            payload: `{
  "task": "Fetch https://httpbin.org/json and use the calculator to compute 1250 * 1.18"
}`,
                        },
                        {
                            title: "Fetch the web data",
                            uiState: "submitting",
                            buttonText: "Tool 1 of 2: fetching data…",
                            statusText: "Reading data from https://httpbin.org/json…",
                            nodeStates: ["done", "tool", "idle", "idle", "idle"],
                            what:
                                "The Nova Lite model asks for the <code>http_request</code> tool with a <code>GET</code> request, which means \"read this address\". The tool comes back with JSON, a structured text format, describing a slide show.",
                            why:
                                "The ready-made tool handles the connection details, so you write no networking code.",
                            dataCaption:
                                "The request and the reply: code 200 (success) and the slide show's author, title and slides.",
                            payload: `http_request(method="GET", url="https://httpbin.org/json")
-> 200 OK: {
  "slideshow": {
    "author": "Yours Truly",
    "title": "Sample Slide Show",
    "slides": [{ "title": "Wake up to WonderWidgets!" }, { "title": "Overview" }]
  }
}`,
                        },
                        {
                            title: "Read it and plan the sum",
                            uiState: "processing",
                            statusText: "Reading the data, then calling the calculator…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The fetched data is now in the agent's messages. The model reads it, then asks for the <code>calculator</code> tool with <code>1250 * 1.18</code>.",
                            why:
                                "The model links the two tools: it reads one result and decides the next call.",
                            dataCaption: "The model's request to the calculator.",
                            payload: `# Assistant Turn 2 emits calculator toolUse:
{
  "name": "calculator",
  "input": { "expression": "1250 * 1.18" }
}`,
                        },
                        {
                            title: "Calculate exactly",
                            uiState: "processing",
                            buttonText: "Tool 2 of 2: calculating…",
                            statusText: "Working out 1250 * 1.18…",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "1250 * 1.18 gives 1475.0" },
                            what:
                                "The calculator works out <code>1250 * 1.18</code> and returns <code>1475.0</code>.",
                            why: "Both results are now in the conversation, so the answer can rest on them.",
                            dataCaption: "The value the calculator returned.",
                            payload: `toolResult -> "Result: 1475.0"`,
                        },
                        {
                            title: "Return the summary",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The server sends back the reply and <code>tool_sequence</code>, the ordered list of tool calls. The agent was not given a tool for writing files.",
                            why:
                                "On a public website, leaving out file writing stops strangers from changing files on your server.",
                            dataCaption: "What the browser receives: a summary and the two calls in order.",
                            payload: `{
  "response": "Retrieved 'Sample Slide Show' (2 slides) from httpbin.org/json, and 1250 * 1.18 = 1,475.00.",
  "tool_sequence": [
    "http_request({'method': 'GET', 'url': 'https://httpbin.org/json'})",
    "calculator({'expression': '1250 * 1.18'})"
  ]
}`,
                        },
                    ],
                },
                {
                    label: "5-Day AAPL Closing Price Mean",
                    chipLabel: "AAPL average",
                    fields: [
                        {
                            label: "Multi-Tool Data Task",
                            value: "Fetch 5-day AAPL chart data from Yahoo Finance, extract the closing prices, and calculate the 5-day average price",
                        },
                    ],
                    metrics: [
                        { k: "Prices fetched", v: "5 Daily Close Prices" },
                        { k: "5-day average", v: "$226.80" },
                        { k: "Tool order", v: "http_request → calculator" },
                        { k: "Parsing code", v: "0 JSON Parsers Written" },
                    ],
                    output:
                        "5-Day AAPL Closing Price Summary:\n\n• Daily Closes: $224.50, $226.10, $225.80, $228.40, $229.20\n• 5-Day Average Price: $226.80 (up +2.09% over the window)\n\nTool Sequence:\n1. http_request({'method': 'GET', 'url': 'https://query1.finance.yahoo.com/v8/finance/chart/AAPL?interval=1d&range=5d'})\n2. calculator({'expression': '(224.50 + 226.10 + 225.80 + 228.40 + 229.20) / 5'})",
                    steps: [
                        {
                            title: "Ask for a price average",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask for five days of AAPL (Apple share) prices from Yahoo Finance and their average closing price, the price at the end of each day.",
                            why:
                                "Normally you would write code to dig the prices out of the reply. Here the model will do that.",
                            dataCaption: "The task about to be sent.",
                            payload: `{ "task": "Fetch 5-day AAPL chart data from Yahoo Finance, extract the closing prices, and calculate the 5-day average price" }`,
                        },
                        {
                            title: "Fetch the web data",
                            uiState: "submitting",
                            buttonText: "Fetching AAPL prices…",
                            nodeStates: ["done", "tool", "idle", "idle", "idle"],
                            what:
                                "The <code>http_request</code> tool fetches the chart data from Yahoo Finance. It is JSON, a structured text format, with the closing prices nested several levels deep.",
                            why: "The whole reply is added to what the model can read.",
                            dataCaption:
                                "The part of the reply that matters: the list of five closing prices.",
                            payload: `"indicators": {
  "quote": [{ "close": [224.50, 226.10, 225.80, 228.40, 229.20] }]
}`,
                        },
                        {
                            title: "Read it and plan the sum",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The Nova Lite model finds the <code>close</code> list in the data. It writes a sum for the <code>calculator</code> tool that adds the five prices and divides by 5.",
                            why: "No fixed path through the data had to be coded by hand.",
                            dataCaption: "The expression the model wrote for the calculator.",
                            payload: `expression = "(224.50 + 226.10 + 225.80 + 228.40 + 229.20) / 5"`,
                        },
                        {
                            title: "Calculate exactly",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "1134.0 divided by 5 is 226.80" },
                            what:
                                "The calculator adds the five prices to get 1134.0, divides by 5, and returns <code>226.8</code>.",
                            why:
                                "Letting the tool do the average avoids the adding mistakes a language model can make.",
                            dataCaption: "The value the calculator returned.",
                            payload: `Result: 226.8`,
                        },
                        {
                            title: "Show the average",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The page shows the five prices, their average and <code>tool_sequence</code>, the list of tool calls in order.",
                            why: "A short piece of Python fetched live data and analyzed it.",
                            dataCaption: "What the browser receives. The tool calls are shortened here.",
                            payload: `{
  "response": "AAPL 5-day average closing price is $226.80 across [224.50, 226.10, 225.80, 228.40, 229.20].",
  "tool_sequence": ["http_request(...)", "calculator(...)"]
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/08_multi_prebuilt_tools.py",
            code: `from strands import Agent
from strands.models.bedrock import BedrockModel
from strands_tools import calculator, http_request

def run_multi_prebuilt_tools_agent(task: str) -> dict:
    # Chain live HTTP fetching + exact SymPy calculation with zero custom tool code
    agent = Agent(
        model=BedrockModel(model_id="amazon.nova-lite-v1:0"),
        tools=[http_request, calculator],
        system_prompt="You help with data analysis tasks.",
    )
    response = agent(task)
    tool_calls = [
        f"{block['toolUse']['name']}({block['toolUse']['input']})"
        for message in agent.messages
        for block in message["content"] if "toolUse" in block
    ]
    return {"task": task, "response": str(response), "tool_sequence": tool_calls}`,
            takeaways: [
                "<strong>The model reads the data.</strong> It picks numbers out of nested JSON and passes them to the calculator, so you write no code to dig through it.",
                "<strong>Give only the tools needed.</strong> This web app leaves out <code>file_write</code>, so people using it cannot write files on the server.",
                "<strong>Keep a record of the calls.</strong> <code>tool_sequence</code> lists every address fetched and sum worked out, so you can check or repeat the run.",
            ],
        },

        /* ==================================================================
           09. Natural-Language AWS CLI (use_aws)
           ================================================================== */
        {
            id: "use-aws",
            number: "09",
            title: "☁️ Ask AWS in English",
            concept:
                "Prebuilt use_aws tool from strands_tools translating plain-English cloud questions into live boto3 service_name + operation_name + parameters calls under IAM guardrails.",
            summary:
                "You ask about your AWS cloud account in plain English. The agent turns the question into a real AWS request with a ready-made tool called use_aws.",
            watchFor:
                "Step 3. The tool is held to read-only actions, both by a confirmation check and by AWS permissions.",
            endpoint: "POST /api/use-aws",
            explainerHref: "explanation/use-aws.html",
            actionLabel: "Run AWS Tool",
            busyLabel: "Asking AWS…",
            nodes: [
                { name: "Question", sub: "a plain-English question about your AWS account" },
                { name: "Translate", sub: "Nova Lite picks the AWS service and action" },
                { name: "Safety", sub: "read-only actions pass, changes are blocked" },
                { name: "AWS call", sub: "the use_aws tool sends the request to AWS" },
                { name: "Answer", sub: "a summary and the calls that were made" },
            ],
            scenarios: [
                {
                    label: "List All S3 Buckets",
                    chipLabel: "List S3 buckets",
                    fields: [{ label: "AWS Resource Query", value: "List all S3 buckets in my account" }],
                    metrics: [
                        { k: "AWS service", v: "s3" },
                        { k: "Action", v: "list_buckets" },
                        { k: "Permissions", v: "ReadOnly Policy" },
                        { k: "Region", v: "us-east-1" },
                    ],
                    output:
                        "Here are the S3 buckets in your AWS account:\n\n1. techtoday-ai-artifacts-prod (Created: 2025-08-14)\n2. strands-agent-eval-datasets (Created: 2025-09-03)\n3. cloudtrail-audit-logs-useast1 (Created: 2025-04-21)\n\nAWS Operations Executed:\n• use_aws({'service_name': 's3', 'operation_name': 'list_buckets', 'parameters': {}, 'region': 'us-east-1', 'label': 'List all S3 buckets'})",
                    steps: [
                        {
                            title: "Ask about your buckets",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask <code>List all S3 buckets in my account</code>. S3 is AWS's file storage service, and a bucket is a top-level container in it.",
                            why: "You do not need to remember any command-line options.",
                            dataCaption: "The question about to be sent.",
                            payload: `{
  "prompt": "List all S3 buckets in my account"
}`,
                        },
                        {
                            title: "Translate into an AWS call",
                            uiState: "submitting",
                            buttonText: "Choosing the AWS action…",
                            statusText: "Picking the S3 service and the list_buckets action…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The Nova Lite model fills in the inputs of <code>use_aws</code>, a ready-made tool (a function the model can ask to run). It chooses the service <code>s3</code>, the action <code>list_buckets</code>, no extra settings and the region <code>us-east-1</code>.",
                            why:
                                "The same small set of inputs can describe a request to many AWS services, so one tool is enough.",
                            dataCaption:
                                "The model's request. A region is the area of the world where AWS runs the service.",
                            payload: `{
  "toolUse": {
    "name": "use_aws",
    "input": {
      "service_name": "s3",
      "operation_name": "list_buckets",
      "parameters": {},
      "region": "us-east-1",
      "label": "List all S3 buckets"
    }
  }
}`,
                        },
                        {
                            title: "Check that it is safe",
                            uiState: "processing",
                            statusText: "Checking that the action only reads…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "<code>list_buckets</code> only reads, so it may run. An action such as <code>delete_bucket</code> would ask for confirmation, which a server with no keyboard refuses. AWS permissions for the app (IAM) also allow reading only.",
                            why:
                                "Instructions to a model can be ignored or misread. Permissions enforced by AWS cannot be talked around.",
                            dataCaption: "The two layers of protection, written as comments.",
                            payload: `# Defense in depth:
# Layer 1: use_aws mutating-op confirmation gate (refused when no TTY)
# Layer 2: EC2 / container IAM Role restricted to ReadOnlyAccess`,
                        },
                        {
                            title: "Call AWS",
                            uiState: "processing",
                            statusText: "Requesting the bucket list from AWS…",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "S3 returned 3 buckets" },
                            what:
                                "The tool uses <code>boto3</code>, AWS's Python library, to run <code>list_buckets()</code>. AWS returns the bucket names and creation dates.",
                            why:
                                "This is live data from the account. It goes back to the model as the tool's result.",
                            dataCaption: "The reply from S3 with three buckets.",
                            payload: `{
  "Buckets": [
    { "Name": "techtoday-ai-artifacts-prod", "CreationDate": "2025-08-14T09:12:00Z" },
    { "Name": "strands-agent-eval-datasets", "CreationDate": "2025-09-03T14:40:11Z" },
    { "Name": "cloudtrail-audit-logs-useast1", "CreationDate": "2025-04-21T06:00:00Z" }
  ]
}`,
                        },
                        {
                            title: "Show the buckets",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The model lists the buckets and their dates. The code also returns <code>operations_executed</code>, the record of AWS calls made.",
                            why:
                                "You can see both the readable summary and the exact call, which helps when reviewing what was done.",
                            dataCaption:
                                "What the browser receives: your question and the recorded AWS call.",
                            payload: `{
  "prompt": "List all S3 buckets in my account",
  "operations_executed": [
    "use_aws({'service_name': 's3', 'operation_name': 'list_buckets', 'parameters': {}, 'region': 'us-east-1'})"
  ]
}`,
                        },
                    ],
                },
                {
                    label: "Describe Running EC2 in us-west-2",
                    chipLabel: "EC2 in us-west-2",
                    fields: [
                        {
                            label: "AWS Resource Query",
                            value: "Show all running EC2 instances in us-west-2 with their instance types",
                        },
                    ],
                    metrics: [
                        { k: "AWS service", v: "ec2" },
                        { k: "Action", v: "describe_instances" },
                        { k: "Filter", v: "instance-state-name=running" },
                        { k: "Region", v: "us-west-2" },
                    ],
                    output:
                        "Running EC2 instances in us-west-2:\n\n• i-0a94f21c8e7b10432 — t3.medium (strands-demo-host, Private IP: 10.0.1.42)\n• i-0f31d88b4c2019aa7 — g5.xlarge (inference-worker-01, Private IP: 10.0.2.19)\n\nAWS Operations Executed:\n• use_aws({'service_name': 'ec2', 'operation_name': 'describe_instances', 'region': 'us-west-2', 'parameters': {'Filters': [{'Name': 'instance-state-name', 'Values': ['running']}]}})",
                    steps: [
                        {
                            title: "Ask about your servers",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask for the running EC2 instances in <code>us-west-2</code> with their types. An EC2 instance is a virtual server, and a region such as this is an AWS location.",
                            why:
                                "The question names a region and a condition, so the request has more detail to fill in.",
                            dataCaption: "The question about to be sent.",
                            payload: `{ "prompt": "Show all running EC2 instances in us-west-2 with their instance types" }`,
                        },
                        {
                            title: "Translate into an AWS call",
                            uiState: "submitting",
                            buttonText: "Building the EC2 filter…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The Nova Lite model chooses the service <code>ec2</code> and the action <code>describe_instances</code> for the <code>use_aws</code> tool. It adds a filter so that only running servers are returned.",
                            why:
                                "AWS expects the filter in an exact nested shape, and the model writes it for you.",
                            dataCaption:
                                "The request: service, action, region and the filter for running instances.",
                            payload: `{
  "service_name": "ec2",
  "operation_name": "describe_instances",
  "region": "us-west-2",
  "parameters": {
    "Filters": [{ "Name": "instance-state-name", "Values": ["running"] }]
  }
}`,
                        },
                        {
                            title: "Check that it is safe",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "<code>describe_instances</code> only reads information, and the app's AWS permissions (IAM) allow it in <code>us-west-2</code>.",
                            why:
                                "Actions that destroy things, such as <code>terminate_instances</code>, stay blocked by both the tool and the permissions.",
                            dataCaption: "The permission check and its result: allowed.",
                            payload: `IAM check: ec2:DescribeInstances on us-west-2 -> ALLOW`,
                        },
                        {
                            title: "Call AWS",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "AWS returned 2 running servers" },
                            what:
                                "The tool asks the EC2 service in <code>us-west-2</code> with <code>boto3</code>, AWS's Python library. AWS returns detailed data about 2 running instances.",
                            why: "The raw reply is long and nested, so it is handed to the model to tidy up.",
                            dataCaption: "A short view of the reply: the two instance ids and their types.",
                            payload: `Reservations -> 2 instances: i-0a94f21c8e7b10432 (t3.medium), i-0f31d88b4c2019aa7 (g5.xlarge)`,
                        },
                        {
                            title: "Show the servers",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The model cuts the long AWS reply down to two lines, one for each server, and the page shows them.",
                            why: "A dense technical reply becomes something you can read at a glance.",
                            dataCaption:
                                "What the browser receives: the reply and the AWS call, cut short here.",
                            payload: `{
  "response": "Running EC2 instances in us-west-2: i-0a94f21c8e7b10432 (t3.medium), i-0f31d88b4c2019aa7 (g5.xlarge).",
  "operations_executed": ["use_aws({'service_name': 'ec2', 'operation_name': 'describe_instances', ...})"]
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/09_use_aws.py",
            code: `from strands import Agent
from strands.models.bedrock import BedrockModel
from strands_tools import use_aws

def run_use_aws_agent(prompt: str = "List all S3 buckets in my account") -> dict:
    # Prebuilt use_aws exposes boto3 services (attach a ReadOnly IAM policy in production!)
    agent = Agent(
        model=BedrockModel(model_id="amazon.nova-lite-v1:0"),
        tools=[use_aws],
        system_prompt="You are an AWS assistant that helps manage cloud resources.",
    )
    response = agent(prompt)
    ops = [
        f"{block['toolUse']['name']}({block['toolUse']['input']})"
        for message in agent.messages
        for block in message["content"] if "toolUse" in block
    ]
    return {"prompt": prompt, "response": str(response), "operations_executed": ops}`,
            takeaways: [
                "<strong>One tool reaches many services.</strong> <code>use_aws</code> takes a service, an action, its settings and a region, so it covers what AWS's Python library can do.",
                "<strong>Give it the least access.</strong> These are real account calls, so the role (the identity the app runs as) should be allowed to read only.",
                "<strong>Changes need a yes.</strong> <code>use_aws</code> asks for confirmation before actions that change things or reveal secrets, and a web server with no keyboard cannot give it.",
            ],
        },

        /* ==================================================================
           10. Stateful Class-Based Inventory Tools
           ================================================================== */
        {
            id: "class-based-tools",
            number: "10",
            title: "🏛️ Tools That Share Data",
            concept:
                "Shared-resource class pattern: InventoryTools encapsulates persistent state (self.products / shared inventory store) across bound @tool methods check_stock and update_stock.",
            summary:
                "Two tools, one to read stock and one to change it, belong to the same Python object, so they share the same data. You update a product and then check that the change is there.",
            watchFor: "Step 4. The read sees the new value, because both tools work on the same object.",
            endpoint: "POST /api/class-based-tools",
            explainerHref: "explanation/class-based-tools.html",
            actionLabel: "Execute Class Tool",
            busyLabel: "Updating and checking stock…",
            nodes: [
                { name: "Request", sub: "what you want to change or check" },
                { name: "Shared object", sub: "one InventoryTools object holding the product list" },
                { name: "Update", sub: "the tool that changes a stock number" },
                { name: "Check", sub: "the tool that reads stock and price" },
                { name: "Answer", sub: "a reply based on the shared stock data" },
            ],
            scenarios: [
                {
                    label: "Restock PROD-456 to 25 & Confirm",
                    chipLabel: "Restock PROD-456",
                    fields: [
                        {
                            label: "Class Tool Query",
                            value: "Update PROD-456 stock to 25 units, then confirm the new level",
                        },
                    ],
                    metrics: [
                        { k: "Before", v: "0 units (USB-C Cable)" },
                        { k: "After", v: "25 units ($12.99)" },
                        { k: "Methods used", v: "update_stock → check_stock" },
                        { k: "Shared object", v: "inventory = InventoryTools()" },
                    ],
                    output:
                        "PROD-456 (USB-C Cable) has been updated and verified:\n\n• Action: Updated PROD-456 from 0 to 25 units.\n• Confirmed Stock: USB-C Cable — 25 units at $12.99.\n• Live Inventory Snapshot: {'PROD-123': 15, 'PROD-456': 25, 'PROD-789': 8}\n\nTool Calls:\n1. update_stock({'product_id': 'PROD-456', 'quantity': 25})\n2. check_stock({'product_id': 'PROD-456'})",
                    steps: [
                        {
                            title: "Ask to change and check",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask to set <code>PROD-456</code> to 25 units and then confirm the new level. That takes two tools, which are functions the model can ask to run.",
                            why:
                                "If each function kept its own copy of the data, the check might not see the change.",
                            dataCaption: "The request about to be sent.",
                            payload: `{
  "query": "Update PROD-456 stock to 25 units, then confirm the new level"
}`,
                        },
                        {
                            title: "Share one stock object",
                            uiState: "submitting",
                            buttonText: "Connecting the two tools…",
                            statusText: "Giving the agent both methods of the shared object…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The code creates one object from the class <code>InventoryTools</code>. It holds the product list in memory and gives the agent two methods, functions that belong to the object: <code>check_stock</code> and <code>update_stock</code>.",
                            why:
                                "Both methods use the same list, which here stands in for a shared database connection.",
                            dataCaption: "The product list before any change. PROD-456 has 0 units.",
                            payload: `# Shared instance state before mutation:
inventory.products = {
  "PROD-123": {"name": "Wireless Mouse", "quantity": 15, "price": 29.99},
  "PROD-456": {"name": "USB-C Cable",    "quantity": 0,  "price": 12.99},
  "PROD-789": {"name": "Laptop Stand",   "quantity": 8,  "price": 49.99}
}`,
                        },
                        {
                            title: "Update the stock",
                            uiState: "processing",
                            buttonText: "Tool 1 of 2: updating…",
                            statusText: "Setting PROD-456 to 25 units…",
                            nodeStates: ["done", "done", "tool", "idle", "idle"],
                            nodeSubs: { 2: "PROD-456 changes from 0 to 25" },
                            what:
                                "The Nova Lite model asks for <code>update_stock</code> with <code>PROD-456</code> and 25. The method changes the quantity from 0 to 25 inside the shared object.",
                            why:
                                "The object stays alive after the call, so the new number is still there for later calls and requests.",
                            dataCaption: "The call, the line of data it changes and the message it returns.",
                            payload: `update_stock(self, product_id="PROD-456", quantity=25)
# self.products["PROD-456"]["quantity"] = 25
-> "Updated PROD-456 to 25 units"`,
                        },
                        {
                            title: "Confirm the new level",
                            uiState: "processing",
                            buttonText: "Tool 2 of 2: confirming…",
                            statusText: "Reading the new quantity…",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "USB-C Cable now has 25 units at $12.99" },
                            what:
                                "Because you asked to confirm, the model then calls <code>check_stock</code>. It reads 25 units from the same product list.",
                            why:
                                "The second tool sees what the first one wrote. That is the point of sharing one object.",
                            dataCaption:
                                "The second call and the text it returns, with the new quantity and price.",
                            payload: `check_stock(self, product_id="PROD-456")
-> "USB-C Cable: 25 units at $12.99"`,
                        },
                        {
                            title: "Show the confirmation",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The server returns the reply, the two tool calls and <code>current_inventory</code>, a snapshot of the stock that shows <code>PROD-456</code> at 25.",
                            why:
                                "The snapshot lets you verify the change directly, not only from the model's words.",
                            dataCaption:
                                "What the browser receives. current_inventory shows the stock after the change.",
                            payload: `{
  "response": "Updated PROD-456 (USB-C Cable) to 25 units and confirmed: 25 units in stock at $12.99.",
  "tool_calls": [
    "update_stock({'product_id': 'PROD-456', 'quantity': 25})",
    "check_stock({'product_id': 'PROD-456'})"
  ],
  "current_inventory": { "PROD-123": 15, "PROD-456": 25, "PROD-789": 8 }
}`,
                        },
                    ],
                },
                {
                    label: "Audit PROD-123 & PROD-789 Catalog Value",
                    chipLabel: "Check 123 & 789",
                    fields: [
                        {
                            label: "Class Tool Query",
                            value: "Check current stock and unit prices for PROD-123 and PROD-789",
                        },
                    ],
                    metrics: [
                        { k: "PROD-123", v: "Wireless Mouse (15 @ $29.99)" },
                        { k: "PROD-789", v: "Laptop Stand (8 @ $49.99)" },
                        { k: "Method used", v: "2 × inventory.check_stock" },
                        { k: "Shared data", v: "1 Shared Instance" },
                    ],
                    output:
                        "Current catalog levels from shared inventory:\n\n• PROD-123 (Wireless Mouse): 15 units at $29.99\n• PROD-789 (Laptop Stand): 8 units at $49.99\n\nTool Calls:\n1. check_stock({'product_id': 'PROD-123'})\n2. check_stock({'product_id': 'PROD-789'})",
                    steps: [
                        {
                            title: "Ask to check two items",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask for the stock and price of <code>PROD-123</code> and <code>PROD-789</code>. Nothing should change.",
                            why: "The agent has a read tool and a write tool, so it has to choose correctly.",
                            dataCaption: "The request about to be sent.",
                            payload: `{ "query": "Check current stock and unit prices for PROD-123 and PROD-789" }`,
                        },
                        {
                            title: "Share one stock object",
                            uiState: "submitting",
                            buttonText: "Sending your request…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The server reuses the <code>inventory</code> object that already exists. It hands the agent both of its methods as tools.",
                            why:
                                "Nothing is set up again, so an earlier restock of <code>PROD-456</code> would still be in the data.",
                            dataCaption: "The two tools taken from the shared object.",
                            payload: `tools = [inventory.check_stock, inventory.update_stock]`,
                        },
                        {
                            title: "Skip the update",
                            uiState: "processing",
                            nodeStates: ["done", "done", "idle", "active", "idle"],
                            nodeSubs: { 2: "skipped, because you only asked to look" },
                            what:
                                "The Nova Lite model leaves <code>update_stock</code> unused and asks for <code>check_stock</code> twice.",
                            why:
                                "Clear descriptions of each tool help the model avoid changing data when you only asked to look.",
                            dataCaption: "The two read requests. There is no update call.",
                            payload: `toolUse -> check_stock("PROD-123"), check_stock("PROD-789")`,
                        },
                        {
                            title: "Read the stock",
                            uiState: "processing",
                            nodeStates: ["done", "done", "idle", "tool", "idle"],
                            nodeSubs: { 3: "15 units at $29.99 and 8 units at $49.99" },
                            what:
                                "<code>check_stock</code> returns the name, quantity and price of each product from the shared list.",
                            why: "Both reads come from the one copy of the data.",
                            dataCaption: "The text returned for each product.",
                            payload: `PROD-123 -> "Wireless Mouse: 15 units at $29.99"
PROD-789 -> "Laptop Stand: 8 units at $49.99"`,
                        },
                        {
                            title: "Show the results",
                            uiState: "complete",
                            nodeStates: ["done", "done", "idle", "done", "done"],
                            what:
                                "The page shows both product names with their stock counts and unit prices.",
                            why:
                                "Keeping reading and changing in separate tools lets the agent do one without the other.",
                            dataCaption: "What the browser receives: the reply and the two read calls.",
                            payload: `{
  "response": "Wireless Mouse (PROD-123): 15 units at $29.99; Laptop Stand (PROD-789): 8 units at $49.99.",
  "tool_calls": ["check_stock({'product_id': 'PROD-123'})", "check_stock({'product_id': 'PROD-789'})"]
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/10_class_based_tools.py",
            code: `from strands import Agent, tool
from strands.models.bedrock import BedrockModel

class InventoryTools:
    """Grouped inventory tools sharing a single state / DB pool."""
    def __init__(self):
        self.products = {
            "PROD-123": {"name": "Wireless Mouse", "quantity": 15, "price": 29.99},
            "PROD-456": {"name": "USB-C Cable",    "quantity": 0,  "price": 12.99},
            "PROD-789": {"name": "Laptop Stand",   "quantity": 8,  "price": 49.99},
        }

    @tool
    def check_stock(self, product_id: str) -> str:
        """Check the current stock level and price for a product."""
        p = self.products.get(product_id)
        return f"{p['name']}: {p['quantity']} units at \${p['price']}" if p else f"Product {product_id} not found"

    @tool
    def update_stock(self, product_id: str, quantity: int) -> str:
        """Update product stock quantity."""
        self.products[product_id]["quantity"] = quantity
        return f"Updated {product_id} to {quantity} units"

inventory = InventoryTools()  # Shared stateful instance
agent = Agent(model=BedrockModel(model_id="amazon.nova-lite-v1:0"),
              tools=[inventory.check_stock, inventory.update_stock])`,
            takeaways: [
                "<strong>Set things up once.</strong> A class can open costly connections, such as to a database, when it is created and reuse them on every tool call.",
                "<strong><code>self</code> stays hidden.</strong> Strands leaves out <code>self</code>, Python's name for the object itself, from the inputs the model sees.",
                "<strong>Changes are seen at once.</strong> What <code>update_stock</code> writes into <code>self.products</code>, <code>check_stock</code> reads on the next turn.",
            ],
        },

        /* ==================================================================
           11. Async Parallel Warehouse Tools
           ================================================================== */
        {
            id: "async-tools",
            number: "11",
            title: "⚡ Checks in Parallel",
            concept:
                "Non-blocking @tool async def check_warehouse_inventory(product_id, warehouse) executed via await agent.invoke_async()—cutting 3 × 2s warehouse probes from ~6.0s sequential to ~2.1s parallel.",
            summary:
                "You ask whether three warehouses together hold enough of a product. The agent checks all three at the same time, so the wait is about 2 seconds instead of about 6.",
            watchFor: "Step 4. Three 2-second waits overlap, so together they take about 2 seconds.",
            endpoint: "POST /api/async-tools",
            explainerHref: "explanation/async-tools.html",
            actionLabel: "Run Async Parallel",
            busyLabel: "Checking three warehouses…",
            nodes: [
                { name: "Question", sub: "how many units you want to ship" },
                { name: "Async run", sub: "an agent run that can wait on several tasks at once" },
                { name: "3 calls", sub: "the model asks for all three checks together" },
                { name: "Warehouses", sub: "three 2-second lookups that overlap" },
                { name: "Answer", sub: "the total, the decision and the time taken" },
            ],
            scenarios: [
                {
                    label: "Ship 100 × PROD-123 (135 Available · ~2.1s)",
                    chipLabel: "Ship 100 units",
                    fields: [
                        {
                            label: "Multi-Warehouse Fulfillment Query",
                            value: "Can we ship 100 units of PROD-123? Check all warehouses: east, west, and central.",
                        },
                    ],
                    metrics: [
                        { k: "Warehouse total", v: "45 + 30 + 60 = 135" },
                        { k: "Can ship 100?", v: "Yes (+35 surplus)" },
                        { k: "Time taken", v: "2.1 s (3 coroutines)" },
                        { k: "One at a time", v: "~6.0 s (2.9× slower)" },
                    ],
                    output:
                        "Yes, we can ship 100 units of PROD-123! Across all three warehouses we have 135 units total (35 units remaining after fulfillment):\n\n• East Warehouse: 45 units\n• West Warehouse: 30 units\n• Central Warehouse: 60 units\n\n⚡ Parallel Tool Duration: 2.1s (vs ~6.0s sequential)",
                    steps: [
                        {
                            title: "Ask about shipping",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask whether 100 units of <code>PROD-123</code> can be shipped from the east, west and central warehouses. In this demo each warehouse takes 2 seconds to answer.",
                            why: "Asked one after another, the three checks would take about 6 seconds.",
                            dataCaption: "The question about to be sent.",
                            payload: `{
  "query": "Can we ship 100 units of PROD-123? Check all warehouses: east, west, and central."
}`,
                        },
                        {
                            title: "Start an async run",
                            uiState: "submitting",
                            buttonText: "Starting the run…",
                            statusText: "Starting the timer and the async agent run…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The server starts a timer and calls <code>agent.invoke_async()</code>. Async means the program can start a task, and work on others while it waits.",
                            why:
                                "The tool is written with <code>async def</code> and the agent is called this way. Both are needed for the checks to overlap.",
                            dataCaption: "The three Python lines that time the run.",
                            payload: `start = time.time()
response = await agent.invoke_async(query)
elapsed = round(time.time() - start, 1)`,
                        },
                        {
                            title: "Ask for all three checks",
                            uiState: "processing",
                            statusText: "Asking for east, west and central together…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The Nova Lite model asks for the <code>check_warehouse_inventory</code> tool (a function it can ask to run) three times in one reply, once per warehouse.",
                            why:
                                "No check needs another's result, so there is no reason to ask one at a time.",
                            dataCaption:
                                "Three tool requests in one message. Only the warehouse name differs.",
                            payload: `"content": [
  { "toolUse": { "name": "check_warehouse_inventory", "input": { "product_id": "PROD-123", "warehouse": "east" } } },
  { "toolUse": { "name": "check_warehouse_inventory", "input": { "product_id": "PROD-123", "warehouse": "west" } } },
  { "toolUse": { "name": "check_warehouse_inventory", "input": { "product_id": "PROD-123", "warehouse": "central" } } }
]`,
                        },
                        {
                            title: "Check them side by side",
                            uiState: "processing",
                            buttonText: "Waiting on 3 warehouses…",
                            statusText: "east, west and central are answering at once…",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "45, 30 and 60 units arrive after about 2 seconds" },
                            what:
                                "All three tool calls start and pause at <code>await asyncio.sleep(2)</code>, which stands in for a slow network lookup. They finish together about 2 seconds later with 45, 30 and 60 units.",
                            why:
                                "<code>await</code> lets the other calls run during a pause. A plain <code>time.sleep(2)</code> would stop everything and add the waits up to 6 seconds.",
                            dataCaption: "The three results, which arrive together after about 2 seconds.",
                            payload: `# Concurrent coroutine completions at t ≈ 2.0s:
east    -> {"warehouse": "east",    "product_id": "PROD-123", "quantity": 45}
west    -> {"warehouse": "west",    "product_id": "PROD-123", "quantity": 30}
central -> {"warehouse": "central", "product_id": "PROD-123", "quantity": 60}`,
                        },
                        {
                            title: "Total the stock",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The model adds 45, 30 and 60 to get 135, which is enough for 100. The server also returns <code>parallel_duration_seconds</code>, the time the run took: 2.1.",
                            why: "The whole job took about as long as one warehouse check, not three.",
                            dataCaption: "The reply, the measured time and the three tool calls.",
                            payload: `{
  "response": "Yes, we can ship 100 units of PROD-123! Total available is 135 units (east: 45, west: 30, central: 60).",
  "parallel_duration_seconds": 2.1,
  "tool_calls": [
    "check_warehouse_inventory({'product_id': 'PROD-123', 'warehouse': 'east'})",
    "check_warehouse_inventory({'product_id': 'PROD-123', 'warehouse': 'west'})",
    "check_warehouse_inventory({'product_id': 'PROD-123', 'warehouse': 'central'})"
  ]
}`,
                        },
                    ],
                },
                {
                    label: "Ship 50 × PROD-456 (37 Available · Shortfall)",
                    chipLabel: "Ship 50 units",
                    fields: [
                        {
                            label: "Multi-Warehouse Fulfillment Query",
                            value: "Do we have 50 units of PROD-456 across east, west, and central warehouses?",
                        },
                    ],
                    metrics: [
                        { k: "Warehouse total", v: "12 + 0 + 25 = 37" },
                        { k: "Can ship 50?", v: "No (13-unit shortfall)" },
                        { k: "Time taken", v: "2.1 s (3 coroutines)" },
                        { k: "Speed-up", v: "~3× Faster" },
                    ],
                    output:
                        "No, we cannot fulfill 50 units of PROD-456 right now. Total stock across all warehouses is 37 units (short by 13 units):\n\n• East Warehouse: 12 units\n• West Warehouse: 0 units\n• Central Warehouse: 25 units\n\n⚡ Parallel Tool Duration: 2.1s",
                    steps: [
                        {
                            title: "Ask about shipping",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask whether there are 50 units of <code>PROD-456</code> across the three warehouses.",
                            why:
                                "This time there is not enough stock, so the agent has to report a shortfall.",
                            dataCaption: "The question about to be sent.",
                            payload: `{ "query": "Do we have 50 units of PROD-456 across east, west, and central warehouses?" }`,
                        },
                        {
                            title: "Start an async run",
                            uiState: "submitting",
                            buttonText: "Starting the run…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The server calls <code>agent.invoke_async()</code> and times it. Async means tasks can wait side by side.",
                            why: "The same setup as before lets the lookups overlap.",
                            dataCaption: "The call that runs the agent.",
                            payload: `await agent.invoke_async(query)`,
                        },
                        {
                            title: "Ask for all three checks",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The Nova Lite model asks for the east, west and central lookups in one batch, using the warehouse tool, a function it can ask to run.",
                            why: "Asking together is what lets the three waits happen at the same time.",
                            dataCaption: "The three calls, written in one line.",
                            payload: `check_warehouse_inventory("PROD-456", "east" | "west" | "central")`,
                        },
                        {
                            title: "Check them side by side",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "warn", "idle"],
                            nodeSubs: { 3: "12, 0 and 25 make 37, which is under 50" },
                            what:
                                "After one shared wait of about 2 seconds, the warehouses report 12, 0 and 25 units.",
                            why:
                                "A warehouse with no stock takes just as long to answer, but its wait overlaps the others.",
                            dataCaption: "The three counts and their sum, 37.",
                            payload: `east -> 12, west -> 0, central -> 25  # sum = 37`,
                        },
                        {
                            title: "Report the shortfall",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The model says 37 units are available, 13 fewer than you need, and lists each warehouse. The page shows this with the 2.1-second time.",
                            why: "You learn quickly that the order cannot be filled, and by how much.",
                            dataCaption: "The reply and the measured time.",
                            payload: `{
  "response": "No — only 37 units of PROD-456 are available across east (12), west (0), and central (25), leaving a 13-unit shortfall.",
  "parallel_duration_seconds": 2.1
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/11_async_tools.py",
            code: `import asyncio, time
from strands import Agent, tool
from strands.models.bedrock import BedrockModel

@tool
async def check_warehouse_inventory(product_id: str, warehouse: str) -> dict:
    """Check inventory at a specific warehouse (east, west, central)."""
    await asyncio.sleep(2)  # Non-blocking 2s network I/O simulation
    data = {
        "east":    {"PROD-123": 45, "PROD-456": 12},
        "west":    {"PROD-123": 30, "PROD-456": 0},
        "central": {"PROD-123": 60, "PROD-456": 25},
    }
    return {"warehouse": warehouse, "product_id": product_id,
            "quantity": data.get(warehouse, {}).get(product_id, 0)}

async def run_async_tools_agent(query: str) -> dict:
    agent = Agent(model=BedrockModel(model_id="amazon.nova-lite-v1:0"),
                  tools=[check_warehouse_inventory])
    start = time.time()
    response = await agent.invoke_async(query)  # Runs all 3 tool calls concurrently (~2s vs ~6s)
    return {"query": query, "response": str(response),
            "parallel_duration_seconds": round(time.time() - start, 1)}`,
            takeaways: [
                "<strong>Overlap the waiting.</strong> When lookups are independent, running them together takes about as long as the slowest one, not all of them added up.",
                "<strong>Do not block inside async tools.</strong> Use waits that let other work continue, such as <code>asyncio.sleep</code> or <code>httpx.AsyncClient</code>, not <code>time.sleep</code> or <code>requests</code>.",
                "<strong>Call the agent the async way.</strong> Pair <code>async def</code> tools with <code>await agent.invoke_async(query)</code> so their waits can run side by side.",
            ],
        },

        /* ==================================================================
           12. Multi-Tool Travel Assistant Capstone
           ================================================================== */
        {
            id: "travel-assistant",
            number: "12",
            title: "🌍 Travel Assistant",
            concept:
                "Capstone 4-tool orchestrator combining get_weather_forecast, suggest_packing_list, estimate_trip_cost (INR), and prebuilt calculator under a structured travel-planner system_prompt.",
            summary:
                "This last demo puts it together. One agent uses four tools to plan a trip: check the weather, suggest what to pack, estimate the cost and compare it with your budget.",
            watchFor: "Step 2. The weather returned by the first tool is passed into the packing tool.",
            endpoint: "POST /api/travel-assistant",
            explainerHref: "explanation/travel-assistant.html",
            actionLabel: "Plan Entire Trip",
            busyLabel: "Planning your trip…",
            nodes: [
                { name: "Weather", sub: "gets the temperatures and conditions for the city" },
                { name: "Packing", sub: "suggests what to take, based on the weather" },
                { name: "Cost", sub: "adds up stay, food and local travel in rupees" },
                { name: "Budget", sub: "the ready-made calculator compares cost with budget" },
                { name: "Trip plan", sub: "the plan, the verdict and the list of tool calls" },
            ],
            scenarios: [
                {
                    label: "Goa · 3 Days · 3 Travellers · ₹20,000 Budget",
                    chipLabel: "Goa, 3 people",
                    fields: [
                        {
                            label: "Travel Planning Query",
                            value: "I'm going to Goa for 3 days with 2 friends. My budget is 20000 rupees. What should I pack, and does it fit my budget?",
                        },
                    ],
                    metrics: [
                        { k: "Goa weather", v: "32°C / 26°C (Showers)" },
                        { k: "Cost for 3", v: "₹23,700 (₹7,900/person)" },
                        { k: "Vs ₹20,000", v: "₹3,700 Over Group Budget" },
                        { k: "Tools used", v: "4 Tools Orchestrated" },
                    ],
                    output:
                        "🌴 3-Day Goa Trip Plan (You + 2 Friends = 3 Travellers)\n\n1. Weather: 32°C high / 26°C low — humid, occasional showers.\n2. Packing List: 4 sets of clothes, toiletries, phone charger, light cotton clothing, sunscreen, sunglasses, reusable water bottle, compact umbrella, quick-dry footwear.\n3. Estimated Group Cost (INR):\n   • Stay (₹3,500 × 3 nights): ₹10,500\n   • Food (₹1,200 × 3 days × 3 travellers): ₹10,800\n   • Local Travel (₹800 × 3 days): ₹2,400\n   • Total Group Cost: ₹23,700 (₹7,900 per person)\n4. Budget Verdict: Total group cost (₹23,700) exceeds a ₹20,000 group budget by ₹3,700—though if ₹20,000 is your personal share (₹7,900/person), you fit comfortably with ₹12,100 to spare!",
                    steps: [
                        {
                            title: "Check the weather",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask about 3 days in Goa with 2 friends on a ₹20,000 budget. The system prompt, a standing instruction, says to check weather first, so the Nova Lite model asks for <code>get_weather_forecast</code>, a tool (function it can ask to run).",
                            why:
                                "Packing depends on the weather, so it has to be known first. The model also counts you plus 2 friends as 3 travellers.",
                            dataCaption:
                                "The weather call and its result: 32 high, 26 low, humid with occasional showers.",
                            payload: `get_weather_forecast(city="Goa", days=3)
-> {
  "city": "Goa",
  "days": 3,
  "high_c": 32,
  "low_c": 26,
  "conditions": "humid, occasional showers"
}`,
                        },
                        {
                            title: "Build the packing list",
                            uiState: "submitting",
                            buttonText: "Step 2 of 4: packing list…",
                            statusText: "Using the Goa weather to build a packing list…",
                            nodeStates: ["done", "tool", "idle", "idle", "idle"],
                            nodeSubs: { 1: "9 items for hot, rainy weather" },
                            what:
                                "The model passes the temperatures, days and conditions into <code>suggest_packing_list</code>. The heat and the showers each add items, giving 9 in all.",
                            why:
                                "Feeding one tool's result into the next means the advice fits this city's weather.",
                            dataCaption: "The call, using the weather values, and the list it returned.",
                            payload: `suggest_packing_list(high_c=32, low_c=26, days=3, conditions="humid, occasional showers")
-> [
  "4 sets of clothes", "toiletries", "phone charger",
  "light cotton clothing", "sunscreen", "sunglasses", "reusable water bottle",
  "compact umbrella", "quick-dry footwear"
]`,
                        },
                        {
                            title: "Estimate the cost",
                            uiState: "processing",
                            buttonText: "Step 3 of 4: trip cost…",
                            statusText: "Adding up stay, food and local travel…",
                            nodeStates: ["done", "done", "tool", "idle", "idle"],
                            nodeSubs: { 2: "the total comes to ₹23,700" },
                            what:
                                "The model calls <code>estimate_trip_cost</code> for 3 days and 3 travellers. It returns ₹10,500 for the stay, ₹10,800 for food and ₹2,400 for local travel: ₹23,700 in total.",
                            why:
                                "The prices and the formula live in your Python code, so the model does not invent them.",
                            dataCaption: "The cost call and its breakdown in Indian rupees (INR).",
                            payload: `estimate_trip_cost(city="Goa", days=3, travellers=3)
-> {
  "city": "Goa", "days": 3, "travellers": 3,
  "stay_inr": 10500,
  "food_inr": 10800,
  "local_travel_inr": 2400,
  "total_inr": 23700
}`,
                        },
                        {
                            title: "Compare with the budget",
                            uiState: "processing",
                            buttonText: "Step 4 of 4: budget check…",
                            statusText: "Comparing the total with ₹20,000…",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "the cost is ₹3,700 over the budget" },
                            what:
                                "The model asks the ready-made <code>calculator</code> tool for two sums: the total minus ₹20,000, and the total divided by 3. The trip is ₹3,700 over the group budget, or ₹7,900 per person.",
                            why: "A budget verdict must be exact, so the arithmetic goes to a tool.",
                            dataCaption: "The two calculations and their results.",
                            payload: `calculator(expression="23700 - 20000") -> 3700
calculator(expression="23700 / 3")     -> 7900.0`,
                        },
                        {
                            title: "Show the trip plan",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The model writes the weather, the packing list, the costs and the verdict as one plan. The server also returns <code>workflow_steps</code>, the list of tool calls.",
                            why:
                                "One request led to several tools, each feeding what came next, and the list shows the path taken.",
                            dataCaption: "The list of tool calls the server records, in order.",
                            payload: `{
  "workflow_steps": [
    "get_weather_forecast({'city': 'Goa', 'days': 3})",
    "suggest_packing_list({'high_c': 32, 'low_c': 26, 'days': 3, 'conditions': 'humid, occasional showers'})",
    "estimate_trip_cost({'city': 'Goa', 'days': 3, 'travellers': 3})",
    "calculator({'expression': '23700 - 20000'})"
  ]
}`,
                        },
                    ],
                },
                {
                    label: "Manali · 4 Days · 2 Travellers · ₹30,000 Budget",
                    chipLabel: "Manali, 2 people",
                    fields: [
                        {
                            label: "Travel Planning Query",
                            value: "Plan a 4-day trip to Manali for 2 people on a 30000 rupee budget. What should we pack and are we within budget?",
                        },
                    ],
                    metrics: [
                        { k: "Manali weather", v: "14°C / 3°C (Chance of Snow)" },
                        { k: "Cost for 2", v: "₹24,000 (₹12,000/person)" },
                        { k: "Vs ₹30,000", v: "Fits! ₹6,000 Under Budget" },
                        { k: "Snow gear", v: "Thermals + Boots + Gloves" },
                    ],
                    output:
                        "🏔️ 4-Day Manali Trip Plan (2 Travellers)\n\n1. Weather: 14°C high / 3°C low — cold, chance of snow.\n2. Winter Packing List: 5 sets of clothes, toiletries, phone charger, warm jacket, thermal layer, gloves, woollen cap, waterproof boots.\n3. Estimated Cost (INR):\n   • Stay (₹2,800 × 4 nights): ₹11,200\n   • Food (₹1,200 × 4 days × 2 travellers): ₹9,600\n   • Local Travel (₹800 × 4 days): ₹3,200\n   • Total Cost: ₹24,000 (₹12,000 per person)\n4. Budget Verdict: Yes! ₹24,000 fits comfortably inside your ₹30,000 budget with ₹6,000 to spare.",
                    steps: [
                        {
                            title: "Check the weather",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You ask for 4 days in Manali for 2 people on a ₹30,000 budget. The model first calls <code>get_weather_forecast</code>, a tool (function it can ask to run), which returns 14 high, 3 low, cold with a chance of snow.",
                            why:
                                "The weather is very different from Goa, so the later advice will differ too.",
                            dataCaption: "The weather call and its result.",
                            payload: `get_weather_forecast(city="Manali", days=4)
-> { "city": "Manali", "days": 4, "high_c": 14, "low_c": 3, "conditions": "cold, chance of snow" }`,
                        },
                        {
                            title: "Build the packing list",
                            uiState: "submitting",
                            buttonText: "Step 2 of 4: packing list…",
                            nodeStates: ["done", "tool", "idle", "idle", "idle"],
                            nodeSubs: { 1: "warm layers and waterproof boots" },
                            what:
                                "<code>suggest_packing_list</code> sees a low of 3 degrees and the word snow. It adds a warm jacket, a thermal layer, gloves, a woollen cap and waterproof boots.",
                            why:
                                "These rules are written in Python, so the cold-weather items are added every time the conditions match.",
                            dataCaption: "The call and the list it returned.",
                            payload: `suggest_packing_list(high_c=14, low_c=3, days=4, conditions="cold, chance of snow")
-> ["5 sets of clothes", "toiletries", "phone charger", "warm jacket", "thermal layer", "gloves", "woollen cap", "waterproof boots"]`,
                        },
                        {
                            title: "Estimate the cost",
                            uiState: "processing",
                            buttonText: "Step 3 of 4: trip cost…",
                            nodeStates: ["done", "done", "tool", "idle", "idle"],
                            nodeSubs: { 2: "the total comes to ₹24,000" },
                            what:
                                "<code>estimate_trip_cost</code> adds ₹11,200 for the stay, ₹9,600 for food and ₹3,200 for local travel, giving ₹24,000.",
                            why:
                                "The tool returns each part separately, so the answer can show where the money goes.",
                            dataCaption: "The cost breakdown in Indian rupees (INR).",
                            payload: `{
  "stay_inr": 11200,
  "food_inr": 9600,
  "local_travel_inr": 3200,
  "total_inr": 24000
}`,
                        },
                        {
                            title: "Compare with the budget",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "₹6,000 of the budget is left" },
                            what:
                                "The <code>calculator</code> tool subtracts ₹24,000 from ₹30,000 and returns 6000.",
                            why: "The trip fits, with ₹6,000 left over.",
                            dataCaption: "The calculation and its result.",
                            payload: `calculator(expression="30000 - 24000") -> 6000`,
                        },
                        {
                            title: "Show the trip plan",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The page shows the winter packing list, the ₹24,000 cost and the ₹6,000 left over.",
                            why:
                                "The same four tools handled a hot, rainy trip and a snowy one without any change to the code.",
                            dataCaption: "The reply and the list of tool calls, shortened here.",
                            payload: `{
  "response": "Manali 4-day trip for 2 costs ₹24,000 (₹6,000 under your ₹30,000 budget). Pack thermals, warm jacket, gloves, woollen cap, and waterproof boots.",
  "workflow_steps": ["get_weather_forecast(...)", "suggest_packing_list(...)", "estimate_trip_cost(...)", "calculator(...)"]
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/12_travel_assistant.py",
            code: `from strands import Agent, tool
from strands.models.bedrock import BedrockModel
from strands_tools import calculator

@tool
def get_weather_forecast(city: str, days: int) -> dict:
    """Get the weather forecast for a city over a number of days."""
    forecasts = {
        "goa":    {"high_c": 32, "low_c": 26, "conditions": "humid, occasional showers"},
        "manali": {"high_c": 14, "low_c": 3,  "conditions": "cold, chance of snow"},
    }
    return {"city": city, "days": days, **forecasts.get(city.lower(), {"high_c": 28, "low_c": 20, "conditions": "moderate"})}

@tool
def estimate_trip_cost(city: str, days: int, travellers: int = 1) -> dict:
    """Estimate the cost of a trip in Indian rupees."""
    per_night = {"goa": 3500, "bangalore": 3000, "jaipur": 2500, "manali": 2800}
    stay, food, local = per_night.get(city.lower(), 3000) * days, 1200 * days * travellers, 800 * days
    return {"stay_inr": stay, "food_inr": food, "local_travel_inr": local, "total_inr": stay + food + local}

agent = Agent(
    model=BedrockModel(model_id="amazon.nova-lite-v1:0"),
    tools=[get_weather_forecast, suggest_packing_list, estimate_trip_cost, calculator],
    system_prompt="You are a practical travel assistant. Check weather first, suggest packing, estimate cost, and verify budget.",
)`,
            takeaways: [
                "<strong>Mix your own and ready-made tools.</strong> Your own functions hold the trip rules and prices, and the ready-made calculator handles the arithmetic.",
                "<strong>A system prompt can set the order.</strong> Saying weather first, then packing, cost and budget keeps a chain of tools predictable.",
                "<strong>The model reads between the lines.</strong> From <em>\"with 2 friends\"</em> it works out <code>travellers=3</code> before calling the pricing tool.",
            ],
        },
    ],
};
