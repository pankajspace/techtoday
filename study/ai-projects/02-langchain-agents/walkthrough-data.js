/* ==========================================================================
   02-langchain-agents — Interactive Animated Demo Walkthrough Data
   Covers: 1) LangChain Summarizer  2) Memory Chat  3) OpenAI Tool Agent
           4) LangChain One-Tool Agent  5) LangChain Multi-Tool Agent
   ========================================================================== */

window.PROJECT_WALKTHROUGH = {
    id: "02-langchain-agents",
    icon: "🦜",
    title: "LangChain & Agents",
    tagline:
        "Five small apps built on AI models: summarize text, chat with memory, and let a model ask your Python code to run tools.",
    docLink: {
        href: "theory/langchain-agents.html",
        label: "📖 Theory Guide: LangChain & Agents",
    },
    demos: [
        {
            id: "summarizer",
            number: "01",
            title: "📝 LangChain Summarizer",
            concept:
                "Declarative LangChain Expression Language (LCEL) pipe chain: ChatPromptTemplate | ChatOpenAI(temperature=0.3) | StrOutputParser.",
            summary:
                "You paste a passage and an AI model writes a short, friendly summary of it. LangChain, a Python library for building apps on AI models, links three parts: the prompt, the model and a parser that keeps only the text.",
            watchFor:
                "Step 3. A fixed instruction stays the same, and only the passage is dropped into its empty slot.",
            endpoint: "POST /api/summarize",
            explainerHref: "explanation/summarizer.html",
            actionLabel: "Summarize Text",
            busyLabel: "Summarizing with LangChain…",
            nodes: [
                { name: "Browser", sub: "the page where you paste the passage" },
                { name: "Flask server", sub: "checks the request and the limit of 30 per hour" },
                { name: "Prompt", sub: "the fixed instruction with a slot for your text" },
                { name: "Model", sub: "gpt-5.4-mini, called through LangChain's ChatOpenAI" },
                { name: "Parser", sub: "keeps only the text of the model's reply" },
            ],
            scenarios: [
                {
                    label: "RAG Passage",
                    chipLabel: "RAG",
                    fields: [
                        {
                            label: "Source Passage",
                            value:
                                "Retrieval-Augmented Generation (RAG) is an architectural pattern that optimizes the output of large language models by referencing an authoritative knowledge base outside of its training data sources before generating a response. This allows organizations to build domain-specific AI assistants without expensive fine-tuning.",
                        },
                    ],
                    metrics: [
                        { k: "Chain of parts", v: "prompt | model | parser" },
                        { k: "Model", v: "gpt-5.4-mini (temp 0.3)" },
                        { k: "Text length", v: "332 -> 168 chars" },
                        { k: "Time taken", v: "620 ms" },
                    ],
                    output:
                        "📝 Friendly Summary:\n\nRetrieval-Augmented Generation (RAG) improves LLM accuracy by looking up trusted external knowledge before answering. This lets teams build domain-expert AI assistants without costly model fine-tuning.",
                    steps: [
                        {
                            title: "Choose a passage",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click the <strong>RAG</strong> example, or paste an article into the text box (<code>#summarizerInput</code>). RAG, short for Retrieval-Augmented Generation, is the topic of the sample passage. Once the box is not empty, the page switches on <strong>Summarize Text</strong>.",
                            why: "Nothing has left the browser yet. Checking for empty text first stops a pointless request.",
                            dataCaption: "What the page holds: which text box it is, which example you picked and how many characters the passage has.",
                            payload: `// Browser input payload (src/index.html)
{
  "inputId": "summarizerInput",
  "preset": "RAG",
  "charCount": 332
}`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            buttonText: "Sending the passage…",
                            statusText: "Checking the request and the hourly limit…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends your text to <code>POST /api/summarize</code> on the app's server, built with Flask, a Python web framework. The server checks the limit of 30 requests per hour for your address (IP). It then passes the text to the <code>summarize(text)</code> function.",
                            why: "Empty text is rejected with an error (HTTP 400) before the AI model is involved, so no call is made for nothing.",
                            dataCaption: "The request the browser sends. The passage is shortened here with three dots.",
                            payload: `POST /api/summarize HTTP/1.1
Content-Type: application/json

{
  "text": "Retrieval-Augmented Generation (RAG) is an architectural pattern..."
}`,
                        },
                        {
                            title: "Fill in the prompt",
                            uiState: "processing",
                            statusText: "Putting your passage into the prompt…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The code runs <code>chain.invoke()</code> with your text under the name <code>data</code>. A chain is a set of parts run one after another. The first part, a prompt template, puts your text into the <code>{data}</code> slot of a fixed instruction. A prompt is the text given to an AI model.",
                            why: "The instruction is written once and reused for any passage. The finished prompt then goes to the model automatically.",
                            dataCaption: "The template in Python, and the finished message with the passage placed after the instruction.",
                            payload: `prompt = ChatPromptTemplate.from_template(
    "Give a short, friendly summary of this long text:\\n\\n{data}"
)
# Emitted ChatPromptValue:
messages = [
  HumanMessage(content="Give a short, friendly summary of this long text:\\n\\nRetrieval-Augmented Generation (RAG) is an architectural pattern...")
]`,
                        },
                        {
                            title: "Ask the model",
                            uiState: "processing",
                            statusText: "Waiting for gpt-5.4-mini to write the summary…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "<code>ChatOpenAI</code>, LangChain's connector to the model, sends the prompt to <code>gpt-5.4-mini</code> and waits at most 20 seconds. Temperature, a setting for how varied the wording is, is set low at <code>0.3</code>. The reply comes back as an <code>AIMessage</code> object.",
                            why: "A low temperature keeps the summary close to the source text and makes invented details less likely.",
                            dataCaption: "The model's reply object. It counts tokens, which are small pieces of text: 64 sent in, 35 written.",
                            payload: `AIMessage(
  content="Retrieval-Augmented Generation (RAG) improves LLM accuracy by looking up trusted external knowledge before answering. This lets teams build domain-expert AI assistants without costly model fine-tuning.",
  response_metadata={"model_name": "gpt-5.4-mini", "finish_reason": "stop"},
  usage_metadata={"input_tokens": 64, "output_tokens": 35, "total_tokens": 99}
)`,
                        },
                        {
                            title: "Show the summary",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The last part of the chain, <code>StrOutputParser()</code>, takes the plain text out of the <code>AIMessage</code>. The server sends that text back to the browser as JSON, a simple data format, and the page shows it.",
                            why: "The rest of the program gets an ordinary string. It does not need to know anything about LangChain's reply objects.",
                            dataCaption: "The server's answer: the code 200 (OK) and the summary as JSON.",
                            payload: `HTTP/1.1 200 OK
Content-Type: application/json

{
  "summary": "Retrieval-Augmented Generation (RAG) improves LLM accuracy by looking up trusted external knowledge before answering. This lets teams build domain-expert AI assistants without costly model fine-tuning."
}`,
                        },
                    ],
                },
                {
                    label: "Autonomous Agents Passage",
                    chipLabel: "Agents",
                    fields: [
                        {
                            label: "Source Passage",
                            value:
                                "Autonomous AI agents leverage reasoning engines and tools to perform tasks across multiple steps. They combine memory systems, tool invocation protocols, and planning frameworks to dynamically adapt to environment feedback.",
                        },
                    ],
                    metrics: [
                        { k: "Chain of parts", v: "prompt | model | parser" },
                        { k: "Model", v: "gpt-5.4-mini (temp 0.3)" },
                        { k: "Text length", v: "223 -> 142 chars" },
                        { k: "Time taken", v: "540 ms" },
                    ],
                    output:
                        "📝 Friendly Summary:\n\nAutonomous AI agents pair reasoning models with memory, planning, and external tools so they can execute multi-step tasks and adapt to live feedback.",
                    steps: [
                        {
                            title: "Choose a passage",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click the <strong>Agents</strong> example. The text box now holds a passage about autonomous AI agents, which are programs that use a model and tools to work through a task in steps.",
                            why: "The box changes at once, inside the browser. Nothing has been sent to the server yet.",
                            dataCaption: "What the page holds now: the example you picked and the passage length of 223 characters.",
                            payload: `{ "preset": "Agents", "charCount": 223 }`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            buttonText: "Sending the passage…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends the new passage to the same address. Flask, the app's Python web server, checks the request and runs the chain, meaning the prompt, model and parser linked together.",
                            why: "The chain is built once, when the server's code is loaded. Every request reuses it and only supplies new text.",
                            dataCaption: "The request in short: where it goes and the start of the passage.",
                            payload: `POST /api/summarize -> { "text": "Autonomous AI agents leverage reasoning engines..." }`,
                        },
                        {
                            title: "Fill in the prompt",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The same prompt template receives the new passage in its <code>{data}</code> slot. The instruction around it stays word for word the same.",
                            why: "A template separates what you ask for from the text you ask about. Changing the text cannot change your wording of the task.",
                            dataCaption: "The finished message: the same instruction, followed by the start of the Agents passage.",
                            payload: `HumanMessage(
  content="Give a short, friendly summary of this long text:\\n\\nAutonomous AI agents leverage reasoning engines and tools..."
)`,
                        },
                        {
                            title: "Ask the model",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "<code>gpt-5.4-mini</code> condenses the passage into one sentence. The passage talks about reasoning, memory and tools, and adapting to feedback.",
                            why: "Each call starts fresh. Nothing from the earlier RAG passage is carried into this summary.",
                            dataCaption: "The model's reply object, with the start of the summary.",
                            payload: `AIMessage(content="Autonomous AI agents pair reasoning models with memory, planning, and external tools...")`,
                        },
                        {
                            title: "Show the summary",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "<code>StrOutputParser</code> takes the text out of the reply, and the page shows the summary in the result box.",
                            why: "Both examples took the same path. Only the text going in and the summary coming out were different.",
                            dataCaption: "The JSON sent back to the browser, holding the finished summary.",
                            payload: `{
  "summary": "Autonomous AI agents pair reasoning models with memory, planning, and external tools so they can execute multi-step tasks and adapt to live feedback."
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/01_langchain_summarizer.py",
            code: `from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI
import os

# 1. Reusable prompt template with a named {data} variable
prompt = ChatPromptTemplate.from_template(
    "Give a short, friendly summary of this long text:\\n\\n{data}"
)

# 2. LangChain ChatOpenAI wrapper with low temperature & timeout
model = ChatOpenAI(
    model=os.getenv("OPENAI_MODEL", "gpt-5.4-mini"),
    temperature=0.3,
    timeout=20.0,
)

# 3. Compose declarative LCEL pipeline (| means "pipe output into next stage")
chain = prompt | model | StrOutputParser()

def summarize(long_text: str) -> str:
    return chain.invoke({"data": long_text})`,
            takeaways: [
                "<strong>A chain is three parts in a row.</strong> In <code>prompt | model | parser</code>, the <code>|</code> sign passes each part's result to the next, and <code>.invoke()</code> runs them all.",
                "<strong>Keep instructions and user text apart.</strong> A named slot such as <code>{data}</code> keeps your instruction fixed while the text changes.",
                "<strong>A parser hands back plain text.</strong> <code>StrOutputParser()</code> takes the text out of the model's reply, so the rest of your code gets an ordinary string.",
            ],
        },
        {
            id: "memory-chat",
            number: "02",
            title: "💬 Memory Chat",
            concept:
                "Multi-turn conversation memory over stateless LLMs by injecting client-persisted chat history into MessagesPlaceholder('history').",
            summary:
                "You chat with an AI model that seems to remember your name. The model keeps no memory of its own, so the app sends the earlier messages again with every new question.",
            watchFor:
                "Step 3. The earlier messages are slotted into the prompt, between the instructions and your new question.",
            endpoint: "POST /api/memory-chat",
            explainerHref: "explanation/memory-chat.html",
            actionLabel: "Send Message",
            busyLabel: "Sending chat with its history…",
            nodes: [
                { name: "Browser", sub: "the page that stores the chat so far" },
                { name: "Flask server", sub: "checks your message and the earlier ones" },
                { name: "Prompt", sub: "instructions, earlier messages, then your new question" },
                { name: "Model", sub: "gpt-5.4-mini, called through ChatOpenAI" },
                { name: "New history", sub: "your question and the reply added to the list" },
            ],
            scenarios: [
                {
                    label: "Step 1: Introduction (Turn 1)",
                    chipLabel: "1. Say your name",
                    fields: [
                        { label: "Stored History Sent", value: "[] (0 prior messages — fresh conversation)" },
                        { label: "Current Message", value: "Hi, my name is Alex." },
                    ],
                    metrics: [
                        { k: "Earlier messages", v: "0 messages" },
                        { k: "Messages sent", v: "2 (system + human)" },
                        { k: "History now", v: "2 messages stored" },
                        { k: "Time taken", v: "510 ms" },
                    ],
                    output:
                        "💬 Assistant:\nHello Alex! Nice to meet you—how can I help you today?\n\n🗂️ Updated Client History (2 messages):\n[1] user: \"Hi, my name is Alex.\"\n[2] assistant: \"Hello Alex! Nice to meet you—how can I help you today?\"",
                    steps: [
                        {
                            title: "Say your name",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You pick the first example, <code>Hi, my name is Alex.</code> The page keeps the chat so far in a list called <code>chatHistory</code>. This is the first message, so the list is empty.",
                            why: "The server does not remember earlier requests, so the browser has to keep the chat for each tab.",
                            dataCaption: "What will be sent: your new message and an empty history.",
                            payload: `{
  "message": "Hi, my name is Alex.",
  "history": []
}`,
                        },
                        {
                            title: "Check the message",
                            uiState: "submitting",
                            buttonText: "Sending your message…",
                            statusText: "Checking the message and the chat history…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends the message and history to the server, built with Flask, a Python web framework. Flask turns each earlier entry into a <code>ChatMessage</code>, using Pydantic, a library that checks data has the right shape. Then it calls <code>chat_with_memory()</code>.",
                            why: "Every history entry must say who spoke (<code>role</code>) and what was said (<code>content</code>). Bad data is caught before it reaches the model.",
                            dataCaption: "The Python lines in the server. The history list is empty, shown as [].",
                            payload: `# app.py
chat_history = [ChatMessage(**m) for m in history]  # -> []
reply, updated_history = chat_with_memory("Hi, my name is Alex.", [])`,
                        },
                        {
                            title: "Build the prompt",
                            uiState: "processing",
                            statusText: "Combining instructions, empty history and your message…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "LangChain, a library for building AI apps, assembles the prompt, the text the model will read. A slot called <code>MessagesPlaceholder('history')</code> is filled with the earlier messages. There are none yet, so only the system instruction and your message remain.",
                            why: "The same slot works whether the chat has no earlier messages or many, so the code never changes as the chat grows.",
                            dataCaption: "The two messages sent: the system instruction, which sets how to behave, and yours.",
                            payload: `messages = [
  SystemMessage(content="You are a friendly assistant. Use the conversation history to stay consistent."),
  # MessagesPlaceholder("history") -> [] (0 messages on Turn 1)
  HumanMessage(content="Hi, my name is Alex.")
]`,
                        },
                        {
                            title: "Ask the model",
                            uiState: "processing",
                            statusText: "Waiting for the model's reply…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "<code>ChatOpenAI</code>, LangChain's connector to the model, sends the prompt to <code>gpt-5.4-mini</code>. The model writes a greeting to Alex.",
                            why: "After sending this reply the model keeps nothing. If the name is to be remembered, the app must do it.",
                            dataCaption: "The reply object from the model, holding the greeting.",
                            payload: `AIMessage(content="Hello Alex! Nice to meet you—how can I help you today?")`,
                        },
                        {
                            title: "Save the chat",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "<code>chat_with_memory()</code> adds your message and the reply to the history. The server sends the reply and the updated list of 2 messages back to the browser.",
                            why: "The browser now holds what it needs to send along with your next question.",
                            dataCaption: "The server's answer: the reply plus the history, now 2 entries long.",
                            payload: `{
  "response": "Hello Alex! Nice to meet you—how can I help you today?",
  "history": [
    {"role": "user",      "content": "Hi, my name is Alex."},
    {"role": "assistant", "content": "Hello Alex! Nice to meet you—how can I help you today?"}
  ]
}`,
                        },
                    ],
                },
                {
                    label: "Step 2: Recall Name (Turn 2)",
                    chipLabel: "2. Ask your name",
                    fields: [
                        { label: "Stored History Sent", value: "[user: 'Hi, my name is Alex.', assistant: 'Hello Alex!...'] (2 msgs)" },
                        { label: "Current Message", value: "What is my name?" },
                    ],
                    metrics: [
                        { k: "Earlier messages", v: "2 messages replayed" },
                        { k: "Messages sent", v: "4 (sys + 2 hist + human)" },
                        { k: "History now", v: "4 messages stored" },
                        { k: "Time taken", v: "535 ms" },
                    ],
                    output:
                        "💬 Assistant:\nYour name is Alex!\n\n🗂️ Updated Client History (4 messages):\n[1] user: \"Hi, my name is Alex.\"\n[2] assistant: \"Hello Alex! Nice to meet you—how can I help you today?\"\n[3] user: \"What is my name?\"\n[4] assistant: \"Your name is Alex!\"",
                    steps: [
                        {
                            title: "Ask for your name",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click the second example, <code>What is my name?</code> The question never says Alex. The name is only in the 2 earlier messages that the browser sends along with it.",
                            why: "A model that was given this question alone would have no way to know the answer.",
                            dataCaption: "What will be sent: the new question and the 2 earlier messages.",
                            payload: `{
  "message": "What is my name?",
  "history": [
    {"role": "user",      "content": "Hi, my name is Alex."},
    {"role": "assistant", "content": "Hello Alex! Nice to meet you—how can I help you today?"}
  ]
}`,
                        },
                        {
                            title: "Check the message",
                            uiState: "submitting",
                            buttonText: "Sending chat so far…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "Flask, the app's web server, checks the 2 history entries as <code>ChatMessage</code> objects. They are then turned into pairs of speaker and text, a form LangChain understands.",
                            why: "LangChain reads each pair as either a message from you or a message from the model, so the model can tell who said what.",
                            dataCaption: "The history as pairs: one from the user and one from the assistant.",
                            payload: `lc_history = [
  ("user", "Hi, my name is Alex."),
  ("assistant", "Hello Alex! Nice to meet you—how can I help you today?")
]`,
                        },
                        {
                            title: "Build the prompt",
                            uiState: "processing",
                            statusText: "Building a prompt with 4 messages…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The <code>MessagesPlaceholder('history')</code> slot now receives the first question and its reply. They sit just before <code>What is my name?</code> in the prompt, after the system instruction.",
                            why: "For the model, memory is just reading the whole conversation again in one go.",
                            dataCaption: "The 4 messages sent: system instruction, your greeting, the reply and the new question.",
                            payload: `[
  SystemMessage(content="You are a friendly assistant. Use the conversation history to stay consistent."),
  HumanMessage(content="Hi, my name is Alex."),
  AIMessage(content="Hello Alex! Nice to meet you—how can I help you today?"),
  HumanMessage(content="What is my name?")
]`,
                        },
                        {
                            title: "Ask the model",
                            uiState: "processing",
                            statusText: "The model is reading the earlier messages…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The model reads all 4 messages. It connects <code>my name</code> in the new question to <code>my name is Alex</code> in your first message and answers correctly.",
                            why: "Everything sent again counts as input, so each turn of a chat sends more text than the one before.",
                            dataCaption: "The reply, with its token counts (tokens are small pieces of text): 58 sent in, 6 written.",
                            payload: `AIMessage(
  content="Your name is Alex!",
  usage_metadata={"input_tokens": 58, "output_tokens": 6}
)`,
                        },
                        {
                            title: "Save the chat",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The server adds the second question and answer to the history. It returns the answer and the list, now 4 messages, to the browser.",
                            why: "A third question would be sent with all 4 messages, so the conversation carries on where it left off.",
                            dataCaption: "The server's answer: the reply and the history of 4 messages.",
                            payload: `{
  "response": "Your name is Alex!",
  "history": [
    {"role": "user", "content": "Hi, my name is Alex."},
    {"role": "assistant", "content": "Hello Alex! Nice to meet you—how can I help you today?"},
    {"role": "user", "content": "What is my name?"},
    {"role": "assistant", "content": "Your name is Alex!"}
  ]
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/02_langchain_memory_chat.py",
            code: `from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_openai import ChatOpenAI
from pydantic import BaseModel

class ChatMessage(BaseModel):
    role: str
    content: str

prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a friendly assistant. Use the conversation history to stay consistent."),
    MessagesPlaceholder("history"),
    ("human", "{question}"),
])
chain = prompt | ChatOpenAI(model="gpt-5.4-mini", timeout=15.0)

def chat_with_memory(question: str, history: list[ChatMessage]):
    lc_history = [(msg.role, msg.content) for msg in history]
    answer = chain.invoke({"history": lc_history, "question": question}).content
    return answer, [
        *history,
        ChatMessage(role="user", content=question),
        ChatMessage(role="assistant", content=answer),
    ]`,
            takeaways: [
                "<strong>The model itself remembers nothing.</strong> The app stores earlier messages and sends them again on every call, using <code>MessagesPlaceholder</code> to slot them into the prompt.",
                "<strong>The history travels with the request.</strong> Because the browser (or a shared store such as Redis) holds it, any copy of the server can answer the next question.",
                "<strong>Long chats cost more.</strong> The text sent grows with every turn, so real apps keep only the latest messages or summarize the older ones.",
            ],
        },
        {
            id: "agent-one-tool",
            number: "03",
            title: "🔧 OpenAI Tool Agent",
            concept:
                "Under-the-hood OpenAI Function Calling loop: LLM emits structured tool_calls JSON -> Python executes local get_price(item) -> LLM synthesizes final answer.",
            summary:
                "You ask about a shop price, and an AI model asks your Python code to look it up. A function the model can ask for like this is called a tool, and a program that works this way is called an agent.",
            watchFor:
                "Step 2. The model does not answer yet. It replies with a request to run a function called get_price.",
            endpoint: "POST /api/agent",
            explainerHref: "explanation/agent-one-tool.html",
            actionLabel: "Ask Agent",
            busyLabel: "Running the price agent…",
            nodes: [
                { name: "Browser", sub: "the page where you ask about prices" },
                { name: "Model", sub: "reads your question and the list of tools it may ask for" },
                { name: "get_price", sub: "a Python function that looks up the price list" },
                { name: "Model again", sub: "gpt-5.4-mini writes the answer from the tool's result" },
                { name: "Reply", sub: "the finished answer, sent back to the page" },
            ],
            scenarios: [
                {
                    label: "Single Item (Shoes)",
                    chipLabel: "Shoes",
                    fields: [{ label: "Customer Question", value: "How much are the shoes?" }],
                    metrics: [
                        { k: "Model calls", v: "2 (Plan + Synthesize)" },
                        { k: "Tool used", v: "get_price('shoes')" },
                        { k: "Tool result", v: "₹799" },
                        { k: "Time taken", v: "940 ms" },
                    ],
                    output:
                        "🔧 Tool Trace:\n• get_price(item='shoes') -> '₹799'\n\n💬 Agent Answer:\nThe shoes cost ₹799.",
                    steps: [
                        {
                            title: "Ask for a price",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You pick <strong>Shoes</strong>, which asks <code>How much are the shoes?</code> The shop's prices sit in a Python dictionary called <code>PRICES</code>, a list of names with their values. The model, <code>gpt-5.4-mini</code>, has never seen that list.",
                            why: "The price exists only in your program, so the model needs a way to ask your code for it.",
                            dataCaption: "The request the browser sends: just your question.",
                            payload: `POST /api/agent
{ "message": "How much are the shoes?" }`,
                        },
                        {
                            title: "Model asks for a tool",
                            uiState: "submitting",
                            buttonText: "Asking the model what to do…",
                            statusText: "Sending the question and tool list to gpt-5.4-mini…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The server sends your question to the model, along with <code>TOOLS</code>, a description of the functions it may ask for. Instead of guessing a price, the model replies in <code>msg.tool_calls</code>: please run <code>get_price</code> for <code>shoes</code>.",
                            why: "The model never runs any code itself. It only returns a structured request, and your app carries it out.",
                            dataCaption: "The model's first reply: the text is empty (None) and it names the function and input it wants.",
                            payload: `# LLM Pass 1 response (content is null; tool_calls populated!)
ChatCompletionMessage(
  role="assistant",
  content=None,
  tool_calls=[{
    "id": "call_9xK2mQp1",
    "type": "function",
    "function": { "name": "get_price", "arguments": "{\\"item\\": \\"shoes\\"}" }
  }]
)`,
                        },
                        {
                            title: "Run the price lookup",
                            uiState: "processing",
                            statusText: "Looking up shoes in the price list…",
                            nodeStates: ["done", "done", "tool", "idle", "idle"],
                            nodeSubs: { 2: "looking up shoes, which returns ₹799" },
                            what: "Your Python code reads the request and runs <code>get_price('shoes')</code>. It adds the model's request to the list of messages, then the result, marked <code>role='tool'</code>. A matching <code>tool_call_id</code> links the result to the request.",
                            why: "OpenAI requires the request to come before its result and both to share the same id, so the model knows what the result answers.",
                            dataCaption: "The Python that reads the input, runs the lookup and records the result under the request's id.",
                            payload: `args = json.loads('{"item": "shoes"}')
result = get_price(args["item"])  # -> "₹799"

messages.append({
  "role": "tool",
  "tool_call_id": "call_9xK2mQp1",
  "content": "₹799"
})`,
                        },
                        {
                            title: "Model writes the answer",
                            uiState: "processing",
                            statusText: "Sending the price back to gpt-5.4-mini…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The server calls the model a second time. It sends your question, the tool request and the result <code>₹799</code>. The model turns these into a normal sentence.",
                            why: "A bare value is not a reply. The second call turns the looked-up fact into an answer a person can read.",
                            dataCaption: "The three messages sent on the second call, and the sentence that comes out.",
                            payload: `messages = [
  {"role": "user", "content": "How much are the shoes?"},
  ChatCompletionMessage(role="assistant", tool_calls=[...]),
  {"role": "tool", "tool_call_id": "call_9xK2mQp1", "content": "₹799"}
]
# Pass 2 output -> "The shoes cost ₹799."`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The server, built with Flask, a Python web framework, sends the finished sentence back to the browser, which shows it.",
                            why: "The price came from your own dictionary, not from the model's guess, so you can trust where it came from.",
                            dataCaption: "The JSON, a simple data format, that the browser receives.",
                            payload: `{
  "response": "The shoes cost ₹799."
}`,
                        },
                    ],
                },
                {
                    label: "Multi-Item Parallel Call (Bag & Hat)",
                    chipLabel: "Bag & Hat",
                    fields: [{ label: "Customer Question", value: "What is the price of the bag and the hat?" }],
                    metrics: [
                        { k: "Model calls", v: "2 (Parallel Tool Calls)" },
                        { k: "Tools used", v: "2x get_price()" },
                        { k: "Tool results", v: "₹1420 + ₹399" },
                        { k: "Time taken", v: "1.02 s" },
                    ],
                    output:
                        "🔧 Parallel Tool Trace:\n• get_price(item='bag') -> '₹1420'\n• get_price(item='hat') -> '₹399'\n\n💬 Agent Answer:\nThe bag costs ₹1,420 and the hat costs ₹399 (₹1,819 total for both).",
                    steps: [
                        {
                            title: "Ask for a price",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click <strong>Bag &amp; Hat</strong>, which asks for the prices of two items in one question.",
                            why: "This shows that one question can need more than one lookup.",
                            dataCaption: "The request the browser sends, naming both items.",
                            payload: `{ "message": "What is the price of the bag and the hat?" }`,
                        },
                        {
                            title: "Model asks for a tool",
                            uiState: "submitting",
                            buttonText: "Model asks for 2 lookups…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The model, <code>gpt-5.4-mini</code>, returns two tool requests at once in <code>msg.tool_calls</code>: one for the bag and one for the hat. A tool is a function it may ask your code to run. Each request has its own id.",
                            why: "The two lookups do not depend on each other, so asking for both together saves an extra trip to the model.",
                            dataCaption: "The two requests. Each has its own id, the function name and the item.",
                            payload: `msg.tool_calls = [
  {"id": "call_bag_01", "function": {"name": "get_price", "arguments": "{\\"item\\": \\"bag\\"}"}},
  {"id": "call_hat_02", "function": {"name": "get_price", "arguments": "{\\"item\\": \\"hat\\"}"}}
]`,
                        },
                        {
                            title: "Run the price lookup",
                            uiState: "processing",
                            statusText: "Looking up the bag and the hat…",
                            nodeStates: ["done", "done", "tool", "idle", "idle"],
                            nodeSubs: { 2: "bag is ₹1420 and hat is ₹399" },
                            what: "A <code>for</code> loop goes through every request. It runs <code>get_price('bag')</code> and <code>get_price('hat')</code> and adds two result messages, each marked <code>role='tool'</code>.",
                            why: "Because the code loops over all requests, it handles one item or several without any change.",
                            dataCaption: "The two results, each tied to its request by id: ₹1420 and ₹399.",
                            payload: `messages.append({"role": "tool", "tool_call_id": "call_bag_01", "content": "₹1420"})
messages.append({"role": "tool", "tool_call_id": "call_hat_02", "content": "₹399"})`,
                        },
                        {
                            title: "Model writes the answer",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The second model call reads both results and writes one reply that gives each price and the total for the two.",
                            why: "Both prices are in the messages before the model writes, so the answer rests on looked-up values.",
                            dataCaption: "The model's final sentence, with both prices and the total.",
                            payload: `AIMessage -> "The bag costs ₹1,420 and the hat costs ₹399 (₹1,819 total for both)."`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The browser shows the reply covering both items.",
                            why: "One question needed two lookups, yet the path through the app was the same as for one item.",
                            dataCaption: "The JSON the browser receives.",
                            payload: `{ "response": "The bag costs ₹1,420 and the hat costs ₹399 (₹1,819 total for both)." }`,
                        },
                    ],
                },
                {
                    label: "Missing Catalog Item (Jackets)",
                    chipLabel: "Unknown Item",
                    fields: [{ label: "Customer Question", value: "Do you sell jackets?" }],
                    metrics: [
                        { k: "Model calls", v: "2 (Lookup + Fallback)" },
                        { k: "Tool used", v: "get_price('jackets')" },
                        { k: "Tool result", v: "₹unknown" },
                        { k: "Safety", v: "No KeyError / No Guess" },
                    ],
                    output:
                        "🔧 Tool Trace:\n• get_price(item='jackets') -> '₹unknown'\n\n💬 Agent Answer:\nSorry, I couldn't find jackets in our current price catalog—we currently have pricing for items like shoes, hats, bags, shorts, and pants.",
                    steps: [
                        {
                            title: "Ask for a price",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click <strong>Unknown Item</strong>, which asks <code>Do you sell jackets?</code> Jackets are not in the price list.",
                            why: "A good agent has to cope with things it has no data for. This example tests that.",
                            dataCaption: "The request the browser sends.",
                            payload: `{ "message": "Do you sell jackets?" }`,
                        },
                        {
                            title: "Model asks for a tool",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The model asks your code to run <code>get_price</code> for <code>jackets</code>. A tool is a function it may ask your app to run.",
                            why: "The model checks the shop's own data instead of guessing what the shop sells.",
                            dataCaption: "The requested function and its input.",
                            payload: `function: { "name": "get_price", "arguments": "{\\"item\\": \\"jackets\\"}" }`,
                        },
                        {
                            title: "Run the price lookup",
                            uiState: "processing",
                            statusText: "Jackets are not in the list, so returning unknown…",
                            nodeStates: ["done", "done", "warn", "idle", "idle"],
                            nodeSubs: { 2: "jackets not found, so it returns ₹unknown" },
                            what: "The lookup uses <code>PRICES.get(item.lower(), 'unknown')</code>. Jackets are missing, so instead of failing with a <code>KeyError</code> the function returns the text <code>'₹unknown'</code>.",
                            why: "A clear not-found value lets the model reply politely. An unhandled error would break the request with a server error (500).",
                            dataCaption: "The lookup and the result message sent to the model, containing ₹unknown.",
                            payload: `PRICES.get("jackets", "unknown")  # -> "unknown"
# Appended tool result:
{"role": "tool", "tool_call_id": "call_jkt_01", "content": "₹unknown"}`,
                        },
                        {
                            title: "Model writes the answer",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The model reads <code>₹unknown</code> and says it could not find jackets in the price catalog. It does not make up a number.",
                            why: "Giving the model an honest tool result is what keeps it from inventing a price.",
                            dataCaption: "The start of the model's reply.",
                            payload: `msg.content = "Sorry, I couldn't find jackets in our current price catalog..."`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The browser shows the polite reply that jackets were not found.",
                            why: "A missing item still ends in a normal answer, not an error page.",
                            dataCaption: "The JSON the browser receives.",
                            payload: `{ "response": "Sorry, I couldn't find jackets in our current price catalog..." }`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/03_agent_one_tool.py",
            code: `PRICES = {"shoes": 799, "hat": 399, "bag": 1420, "shorts": 1299, "pants": 1699}

def get_price(item: str) -> str:
    return f"₹{PRICES.get(item.lower(), 'unknown')}"

def run_agent_with_tool(question: str) -> str:
    client = OpenAI(timeout=15.0)
    messages = [{"role": "user", "content": question}]

    # Pass 1: Let the LLM decide whether to call get_price
    msg = client.chat.completions.create(
        model="gpt-5.4-mini", messages=messages, tools=TOOLS
    ).choices[0].message
    if not msg.tool_calls:
        return msg.content or ""

    # Append assistant tool_calls + execute each local Python function
    messages.append(msg)
    for call in msg.tool_calls:
        args = json.loads(call.function.arguments)
        messages.append({
            "role": "tool",
            "tool_call_id": call.id,
            "content": get_price(args.get("item", "")),
        })

    # Pass 2: Send tool observations back for final natural-language answer
    return client.chat.completions.create(
        model="gpt-5.4-mini", messages=messages
    ).choices[0].message.content or ""`,
            takeaways: [
                "<strong>The model asks, your code acts.</strong> It returns the function name and inputs in <code>msg.tool_calls</code>, and your server decides what actually runs.",
                "<strong>Order and ids matter.</strong> Each result with <code>role='tool'</code> must come after the model's request and carry the same <code>tool_call_id</code>.",
                "<strong>Plan for missing data.</strong> <code>PRICES.get(..., 'unknown')</code> gives the model a clear answer to work with instead of crashing the request.",
            ],
        },
        {
            id: "langchain-one-tool",
            number: "04",
            title: "🌤️ LangChain One-Tool Agent",
            concept:
                "LangChain create_agent auto-deriving tool schemas from Python type hints + docstrings, dynamically invoking get_weather(city) only when needed.",
            summary:
                "An agent is an AI model that can ask your code to run functions, called tools. This one, built with the LangChain library, has a single weather tool and uses it only when the question needs it.",
            watchFor:
                "Step 3. Run both examples and see the model ask for the weather tool in one and answer directly in the other.",
            endpoint: "POST /api/langchain-one-tool",
            explainerHref: "explanation/langchain-one-tool.html",
            actionLabel: "Run Agent",
            busyLabel: "Running the weather agent…",
            nodes: [
                { name: "Browser", sub: "the page where you ask a question" },
                { name: "Agent", sub: "LangChain's create_agent, which describes the tool to the model" },
                { name: "Model", sub: "hosted by Groq, decides to use the tool or to answer" },
                { name: "get_weather", sub: "a Python function, run only if the model asks" },
                { name: "Answer", sub: "the reply, plus whether a tool was used" },
            ],
            scenarios: [
                {
                    label: "Weather Query (Calls Tool)",
                    chipLabel: "Weather question",
                    fields: [{ label: "User Question", value: "What is the weather like in New York?" }],
                    metrics: [
                        { k: "AI service", v: "Groq (temperature=0)" },
                        { k: "Tool used?", v: "true (ToolMessage found)" },
                        { k: "Tool run", v: "get_weather('New York')" },
                        { k: "Messages", v: "4 messages" },
                    ],
                    output:
                        "🛠️ tool_called: true — get_weather(city='New York')\n\n🌤️ Agent Response:\nThe current weather in New York is 28°C (too hot to handle!).",
                    steps: [
                        {
                            title: "Ask about the weather",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click the weather example, which asks <code>What is the weather like in New York?</code> A model only knows what it learned in training, so it cannot know the current weather by itself.",
                            why: "This question needs outside information, which is the case where a tool is useful.",
                            dataCaption: "The request the browser sends to the server.",
                            payload: `POST /api/langchain-one-tool
{ "message": "What is the weather like in New York?" }`,
                        },
                        {
                            title: "Describe the tool",
                            uiState: "submitting",
                            buttonText: "Starting the agent…",
                            statusText: "Giving the model a description of get_weather…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "<code>create_agent</code> reads your <code>get_weather</code> function. From its input type (<code>city: str</code>, meaning text) and its docstring, the description written inside the function, it builds the tool description that the model receives.",
                            why: "In the OpenAI Tool Agent demo this description was written by hand. Here your docstring becomes part of what the model reads.",
                            dataCaption: "The description built automatically from the Python function.",
                            payload: `# Auto-generated tool schema from Python signature:
{
  "name": "get_weather",
  "description": "Get the current weather for a given city.",
  "parameters": {
    "type": "object",
    "properties": { "city": { "type": "string" } },
    "required": ["city"]
  }
}`,
                        },
                        {
                            title: "Model picks the tool",
                            uiState: "processing",
                            statusText: "The model sees that this question needs the weather tool…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The model, hosted by the Groq service, sees a question about a city's weather. Its reply is not an answer but a tool call: run <code>get_weather</code> with the city <code>New York</code>.",
                            why: "Temperature, a setting for randomness, is <code>0</code>, so the model makes its choice as consistently as it can.",
                            dataCaption: "The model's reply: empty text, plus the tool name, the city and an id.",
                            payload: `AIMessage(
  content="",
  tool_calls=[{"name": "get_weather", "args": {"city": "New York"}, "id": "call_ny_01"}]
)`,
                        },
                        {
                            title: "Run the tool",
                            uiState: "processing",
                            statusText: "Running get_weather and sending the result to the model…",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "returns 28 degrees C, too hot to handle" },
                            what: "The agent runs <code>get_weather('New York')</code> in Python. It wraps the returned text in a <code>ToolMessage</code> and sends everything back to the model.",
                            why: "The agent handles this loop for you. You no longer read the request or match ids by hand, as in the OpenAI Tool Agent demo.",
                            dataCaption: "The tool's result message, linked to the request by the same id.",
                            payload: `ToolMessage(
  type="tool",
  name="get_weather",
  tool_call_id="call_ny_01",
  content="The weather in New York is too hot to handle, 28 degrees C."
)`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The code checks whether any message came from a tool. One did, so <code>tool_called</code> is <code>true</code>. The server returns that flag with the model's final sentence.",
                            why: "The flag lets the page show that a tool was used, so you are not left guessing where the answer came from.",
                            dataCaption: "The server's answer: the reply text and the tool_called flag.",
                            payload: `{
  "response": "The current weather in New York is 28°C (too hot to handle!).",
  "tool_called": true
}`,
                        },
                    ],
                },
                {
                    label: "General Knowledge (No Tool Called)",
                    chipLabel: "Capital question",
                    fields: [{ label: "User Question", value: "What is the capital of France?" }],
                    metrics: [
                        { k: "AI service", v: "Groq (temperature=0)" },
                        { k: "Tool used?", v: "false (Direct Answer)" },
                        { k: "Tool run", v: "None (Skipped!)" },
                        { k: "Messages", v: "2 messages (1 hop)" },
                    ],
                    output:
                        "⚡ tool_called: false — Answered directly without calling get_weather\n\n💬 Agent Response:\nThe capital of France is Paris.",
                    steps: [
                        {
                            title: "Ask about a capital",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click the capital example, which asks <code>What is the capital of France?</code> This is general knowledge the model already has.",
                            why: "It tests that the agent does <em>not</em> call the weather tool for every question.",
                            dataCaption: "The request the browser sends to the server.",
                            payload: `POST /api/langchain-one-tool
{ "message": "What is the capital of France?" }`,
                        },
                        {
                            title: "Describe the tool",
                            uiState: "submitting",
                            buttonText: "Starting the agent…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The same agent runs, and <code>get_weather</code> is still available to the model. Nothing in the code switches the tool off.",
                            why: "The choice is made by the model while it reads your question, by comparing the question with the tool's description.",
                            dataCaption: "The line that runs the agent with your question.",
                            payload: `agent.invoke({"messages": [{"role": "user", "content": "What is the capital of France?"}]})`,
                        },
                        {
                            title: "Model answers itself",
                            uiState: "processing",
                            statusText: "No weather needed, so the model answers directly…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            nodeSubs: { 3: "not needed for this question" },
                            what: "The model compares the question with the docstring, <em>Get the current weather for a given city.</em> They do not match, so it asks for no tool and writes the answer straight away.",
                            why: "Skipping a tool that is not needed avoids extra work and a second call to the model.",
                            dataCaption: "The model's reply: the answer text and an empty tool_calls list.",
                            payload: `AIMessage(
  content="The capital of France is Paris.",
  tool_calls=[]
)`,
                        },
                        {
                            title: "Skip the tool",
                            uiState: "processing",
                            statusText: "No tool requested, so the agent is finishing…",
                            nodeStates: ["done", "done", "done", "idle", "active"],
                            nodeSubs: { 3: "was never run" },
                            what: "Because the list of tool calls is empty, the agent's loop ends here. <code>get_weather</code> is never run.",
                            why: "The agent loops only while the model keeps asking for tools. An answer with no request ends it.",
                            dataCaption: "Just two messages: your question and the answer. No message came from a tool.",
                            payload: `messages = [
  HumanMessage(content="What is the capital of France?"),
  AIMessage(content="The capital of France is Paris.")
]
# any(m.type == "tool" for m in messages) -> False`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "idle", "done"],
                            nodeSubs: { 3: "skipped, so tool_called is false" },
                            what: "The server returns the answer with <code>tool_called</code> set to <code>false</code>, and the page shows both.",
                            why: "Compare this with the weather example: same agent and same tool, but a different path.",
                            dataCaption: "The server's answer: the reply text and tool_called set to false.",
                            payload: `{
  "response": "The capital of France is Paris.",
  "tool_called": false
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/04_langchain_one_tool.py",
            code: `from langchain.agents import create_agent
from langchain_openai import ChatOpenAI

# Type hints -> argument schema; Docstring -> WHEN to call this tool
def get_weather(city: str) -> str:
    """Get the current weather for a given city."""
    return f"The weather in {city} is too hot to handle, 28 degrees C."

agent = create_agent(
    model=ChatOpenAI(model=GROQ_MODEL, api_key=GROQ_KEY, base_url=GROQ_URL, temperature=0),
    tools=[get_weather],
    system_prompt=(
        "You are a helpful assistant. Use the available tools when needed. "
        "Always state the final result clearly and completely in your answer."
    ),
)

def run_langchain_one_tool(question: str) -> tuple[str, bool]:
    messages = agent.invoke({"messages": [{"role": "user", "content": question}]})["messages"]
    tool_called = any(m.type == "tool" for m in messages)
    return messages[-1].content, tool_called`,
            takeaways: [
                "<strong>A docstring guides the model.</strong> <code>create_agent</code> builds the tool description from the type hints and docstring, so a vague docstring leads to wrong choices.",
                "<strong>Tools are used only when needed.</strong> The agent calls <code>get_weather</code> for a weather question and answers a capital-city question in one model call.",
                "<strong>Check the messages to see what happened.</strong> <code>any(m.type == 'tool' for m in messages)</code> tells you whether a tool contributed to the answer.",
            ],
        },
        {
            id: "multi-tool-agent",
            number: "05",
            title: "🤖 Multi-Tool Agent",
            concept:
                "Multi-tool ReAct agent orchestrating 4 distinct Python tools (get_weather, add, multiply, get_population) across parallel and chained reasoning steps.",
            summary:
                "This agent is an AI model that can ask your code to run four Python functions, called tools. It picks the ones a question needs, running them together or one after another.",
            watchFor:
                "Step 3. Compare the examples: two tools are requested at once in one, but only the first of two in the other.",
            endpoint: "POST /api/multi-tool-agent",
            explainerHref: "explanation/multi-tool-agent.html",
            actionLabel: "Execute Multi-Tool Agent",
            busyLabel: "Running the four-tool agent…",
            nodes: [
                { name: "Browser", sub: "the page where you ask a question with two parts" },
                { name: "4 tools", sub: "weather, add, multiply and population" },
                { name: "Model", sub: "chooses which tools the question needs" },
                { name: "Run tools", sub: "Python runs the chosen functions" },
                { name: "Answer", sub: "one reply that combines the results" },
            ],
            scenarios: [
                {
                    label: "Weather + Math (Parallel Tools)",
                    chipLabel: "Weather + Math",
                    fields: [
                        {
                            label: "Compound Question",
                            value: "What's the weather in Tokyo, and what is 12 times 12?",
                        },
                    ],
                    metrics: [
                        { k: "Tools offered", v: "4 tools bound" },
                        { k: "Tools used", v: "get_weather + multiply" },
                        { k: "Tools skipped", v: "add, get_population" },
                        { k: "Tool used?", v: "true (2 ToolMessages)" },
                    ],
                    output:
                        "🛠️ Tools Executed:\n1. get_weather(city='Tokyo') -> 'The weather in Tokyo is sunny, 28 degrees C.'\n2. multiply(a=12, b=12) -> 144.0\n\n🤖 Final Agent Answer:\nThe weather in Tokyo is currently sunny and 28°C, and 12 times 12 is 144.",
                    steps: [
                        {
                            title: "Ask two things at once",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You pick <strong>Weather + Math</strong>. One question asks about the weather in Tokyo and also what 12 times 12 is.",
                            why: "The two parts need different tools, so this shows whether the agent can choose well and combine the results.",
                            dataCaption: "The request the browser sends.",
                            payload: `POST /api/multi-tool-agent
{ "message": "What's the weather in Tokyo, and what is 12 times 12?" }`,
                        },
                        {
                            title: "Offer the four tools",
                            uiState: "submitting",
                            buttonText: "Loading the four tools…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "<code>create_agent</code>, from the LangChain library, gives the model four Python functions: get the weather, add, multiply and get a city's population. Each has typed inputs and a short description.",
                            why: "The descriptions are clearly different from one another, so the model can tell which tool fits which question.",
                            dataCaption: "The four functions with the types of their inputs (str is text, float is a number).",
                            payload: `tools = [
  get_weather,     # (city: str) -> str
  add,             # (a: float, b: float) -> float
  multiply,        # (a: float, b: float) -> float
  get_population,  # (city: str) -> str
]`,
                        },
                        {
                            title: "Model picks two tools",
                            uiState: "processing",
                            statusText: "Splitting the question into 2 tool requests…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The model asks for <code>get_weather</code> for Tokyo and <code>multiply</code> for 12 and 12, both in the same reply. It leaves the other two tools alone.",
                            why: "Neither part needs the other's result, so both can be requested together. A tool also does the sum exactly, instead of the model guessing it.",
                            dataCaption: "The model's reply with two tool requests, each with its own id.",
                            payload: `AIMessage(tool_calls=[
  {"name": "get_weather", "args": {"city": "Tokyo"}, "id": "call_w1"},
  {"name": "multiply",    "args": {"a": 12, "b": 12}, "id": "call_m2"}
])`,
                        },
                        {
                            title: "Run both tools",
                            uiState: "processing",
                            statusText: "Running get_weather and multiply…",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "weather is sunny at 28°C, and the product is 144.0" },
                            what: "LangChain runs both functions in Python. Each result is added to the conversation as a <code>ToolMessage</code>, a message that carries what a tool returned.",
                            why: "The model can only use a result once it is part of the messages it reads.",
                            dataCaption: "The two results: the weather sentence and the product, 144.0.",
                            payload: `ToolMessage(name="get_weather", content="The weather in Tokyo is sunny, 28 degrees C.")
ToolMessage(name="multiply",    content="144.0")`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The model reads both results and writes one reply covering the sunny 28°C weather and the number 144. The server sends it to the page with <code>tool_called</code> set to <code>true</code>.",
                            why: "The system prompt, the standing instruction to the model, asks it to state results clearly and completely, so the numbers are not left out.",
                            dataCaption: "The server's answer: the reply text and the tool_called flag.",
                            payload: `{
  "response": "The weather in Tokyo is currently sunny and 28°C, and 12 times 12 is 144.",
  "tool_called": true
}`,
                        },
                    ],
                },
                {
                    label: "Population + Addition (Chained Multi-Step)",
                    chipLabel: "Population + sum",
                    fields: [
                        {
                            label: "Chained Question",
                            value: "What is the population of Tokyo plus 500,000?",
                        },
                    ],
                    metrics: [
                        { k: "How it ran", v: "Sequential 2-Hop ReAct" },
                        { k: "First tool", v: "get_population('Tokyo')" },
                        { k: "Second tool", v: "add(14000000, 500000)" },
                        { k: "Final number", v: "14,500,000" },
                    ],
                    output:
                        "🛠️ Sequential ReAct Trace:\n• Hop 1: get_population(city='Tokyo') -> '14 million'\n• Hop 2: add(a=14000000, b=500000) -> 14500000.0\n\n🤖 Final Agent Answer:\nThe approximate population of Tokyo is 14 million (14,000,000). Adding 500,000 gives 14,500,000 (14.5 million).",
                    steps: [
                        {
                            title: "Ask a two-step question",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You pick the population example, which asks <code>What is the population of Tokyo plus 500,000?</code> The agent cannot add until it has found the population.",
                            why: "Here the second step depends on the first, unlike the weather and maths example.",
                            dataCaption: "The request the browser sends.",
                            payload: `{ "message": "What is the population of Tokyo plus 500,000?" }`,
                        },
                        {
                            title: "Find the population",
                            uiState: "submitting",
                            buttonText: "Asking for the population…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The model has the same four tools, which are Python functions it can ask for. It first asks only for <code>get_population</code> with the city Tokyo.",
                            why: "This pattern is often called ReAct: the model reasons, acts with a tool, reads the result, then decides what to do next.",
                            dataCaption: "The first tool request: get_population for Tokyo.",
                            payload: `AIMessage(tool_calls=[
  {"name": "get_population", "args": {"city": "Tokyo"}, "id": "call_pop_1"}
])`,
                        },
                        {
                            title: "Turn words into a number",
                            uiState: "processing",
                            statusText: "Got '14 million', now asking to add 500000…",
                            nodeStates: ["done", "done", "active", "tool", "idle"],
                            nodeSubs: { 3: "get_population returned '14 million'" },
                            what: "<code>get_population</code> returns the text <code>'14 million'</code>. The model reads it, rewrites it as the number <code>14000000</code> and asks for <code>add</code> with 14000000 and 500000.",
                            why: "Each side does what it is good at: the model turns words into numbers, and Python does the exact sum.",
                            dataCaption: "The population result, then the model's second request with numbers as inputs.",
                            payload: `ToolMessage(name="get_population", content="14 million")
# LLM Hop 2 reasoning converts "14 million" -> 14000000:
AIMessage(tool_calls=[
  {"name": "add", "args": {"a": 14000000, "b": 500000}, "id": "call_add_2"}
])`,
                        },
                        {
                            title: "Do the addition",
                            uiState: "processing",
                            statusText: "Adding 14000000 and 500000 in Python…",
                            nodeStates: ["done", "done", "done", "tool", "idle"],
                            nodeSubs: { 3: "add returned 14500000.0" },
                            what: "Python runs <code>add(14000000, 500000)</code> and records the result, <code>14500000.0</code>, as another <code>ToolMessage</code> (a message holding what a tool returned).",
                            why: "Both results are now in the conversation, so the model has what it needs to answer.",
                            dataCaption: "The result of the add tool, tied to its request by id.",
                            payload: `ToolMessage(name="add", tool_call_id="call_add_2", content="14500000.0")`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "With no more tools needed, the model states the population and the total, and the server sends that reply to the page.",
                            why: "Neither tool could answer this alone. Chaining them, one result feeding the next, solved it.",
                            dataCaption: "The server's answer: the reply text and the tool_called flag.",
                            payload: `{
  "response": "The approximate population of Tokyo is 14 million (14,000,000). Adding 500,000 gives 14,500,000 (14.5 million).",
  "tool_called": true
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/05_langchain_multi_tools.py",
            code: `def get_weather(city: str) -> str:
    """Get the current weather for a given city."""
    return f"The weather in {city} is sunny, 28 degrees C."

def add(a: float, b: float) -> float:
    """Add two numbers together."""
    return a + b

def multiply(a: float, b: float) -> float:
    """Multiply two numbers together."""
    return a * b

def get_population(city: str) -> str:
    """Get the approximate population of a major city."""
    data = {"new york": "8.5 million", "london": "9 million", "bangalore": "13 million", "tokyo": "14 million"}
    return data.get(city.lower(), f"Sorry, I don't have population data for {city}.")

agent = create_agent(
    model=llm,
    tools=[get_weather, add, multiply, get_population],
    system_prompt="You are a helpful assistant. Use the available tools when needed. Always state the final result clearly and completely in your answer.",
)`,
            takeaways: [
                "<strong>Together or in turn.</strong> Parts that do not depend on each other can be requested at once. A part that needs an earlier result has to wait for it.",
                "<strong>Models can prepare inputs for tools.</strong> The model turned the text <code>'14 million'</code> into the number <code>14000000</code>, and Python did the addition.",
                "<strong>Say how you want the answer.</strong> The system prompt asks to <em>always state the final result clearly and completely</em>, which guards against replies that leave out the numbers.",
            ],
        },
    ],
};
