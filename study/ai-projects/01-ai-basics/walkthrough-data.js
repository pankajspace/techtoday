/* ==========================================================================
   01-ai-basics — data for the step-by-step demo walkthrough
   Demos: 1) Travel Guide (OpenAI gpt-5.4-mini)   2) Joke Generator (Groq)

   This file is the worked example of the plain-language fields:
     demo.summary, demo.watchFor, step.what, step.why, step.dataCaption
   The page itself is drawn by ../demo-walkthrough.js.
   ========================================================================== */

window.PROJECT_WALKTHROUGH = {
    id: "01-ai-basics",
    icon: "🧠",
    title: "AI Basics",
    tagline:
        "Two small apps that each ask an AI model one question: one uses OpenAI (GPT-5.4 mini), the other uses Groq (LLaMA 3.3 70B).",
    docLink: {
        href: "theory/llms-prompting.html",
        label: "📖 Theory guide: LLMs and prompting",
    },
    demos: [
        {
            id: "travel-guide",
            number: "01",
            title: "✈️ Travel Guide",
            concept:
                "One request to OpenAI's gpt-5.4-mini model: a system message sets a witty personality and a user message carries the city. The request and the reply have fixed shapes, defined with Pydantic.",
            summary:
                "You type a city, and the app asks an AI model (OpenAI's gpt-5.4-mini) for one fun thing to do there. You will follow that single request from the button click to the answer on the screen.",
            watchFor:
                "Step 3. The app sends two messages: a fixed one that sets the model's personality, and a changing one that carries your city.",
            endpoint: "POST /api/travel",
            explainerHref: "explanation/travel-guide.html",
            actionLabel: "Suggest Activity",
            busyLabel: "Asking OpenAI gpt-5.4-mini…",
            nodes: [
                { name: "Browser", sub: "the page where you type the city" },
                { name: "Flask server", sub: "checks the request and the limit of 30 per hour" },
                { name: "Messages", sub: "one system message and one user message" },
                { name: "OpenAI", sub: "the gpt-5.4-mini model, reached over HTTPS with a 15-second time limit" },
                { name: "Answer", sub: "the reply text, sent back to the page as JSON" },
            ],
            scenarios: [
                {
                    label: "Bangalore",
                    chipLabel: "Bangalore",
                    fields: [{ label: "Destination City", value: "Bangalore" }],
                    metrics: [
                        { k: "AI service", v: "OpenAI API" },
                        { k: "Model", v: "gpt-5.4-mini" },
                        { k: "Time taken", v: "580 ms" },
                        { k: "Tokens used", v: "22 in / 46 out" },
                    ],
                    output:
                        "✈️ Activity suggestion for Bangalore:\n\nGrab a crispy masala dosa and filter coffee at a legendary Cubbon Park-side darshini at 8 AM—because in Bangalore, the morning breeze beats the Silk Board traffic by at least three hours!",
                    steps: [
                        {
                            title: "Type a city",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You type <code>Bangalore</code> into the city box, or click the Bangalore example. As soon as the box holds a city, the page switches on the <strong>Suggest Activity</strong> button.",
                            why: "Nothing has left the browser yet. The page removes extra spaces and only lets you send a city that is not empty.",
                            dataCaption:
                                "What the page holds right now: the city you typed and whether the button is switched on.",
                            payload: `// Browser input state (src/js/main.js)
{
  "inputId": "travelInput",
  "city": "Bangalore",
  "buttonEnabled": true
}`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            buttonText: "Sending the city…",
                            statusText: "Sending the city to the server and checking the hourly limit…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends the city to the app's own server at <code>POST /api/travel</code>. The server is built with Flask, a Python web framework. Before anything else it checks two things: that you are under the limit of 30 requests per hour (the count is kept in a SQLite database), and that the city is not empty.",
                            why: "Both checks run before the AI model is called. A request that fails here never reaches OpenAI, so no paid call is made.",
                            dataCaption:
                                "The request exactly as the browser sends it. The last line is the result of the hourly-limit check: allowed, 29 left.",
                            payload: `POST /api/travel HTTP/1.1
Content-Type: application/json

{
  "city": "Bangalore"
}
# check_rate_limit(ip, max_requests=30, window=3600) -> ALLOWED (29 remaining)`,
                        },
                        {
                            title: "Build the messages",
                            uiState: "processing",
                            statusText: "Building the two messages for the model…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The Python function <code>get_travel_suggestion('Bangalore')</code> builds a list of two messages. The <code>system</code> message tells the model who it is: a witty travel guide. The <code>user</code> message says what you want: one thing to do in Bangalore.",
                            why: "Keeping the two apart keeps the tone the same for every city. Only the <code>user</code> message changes from one request to the next.",
                            dataCaption:
                                "The Python lines that create the OpenAI client, name the model and build the two messages.",
                            payload: `client = OpenAI(timeout=15.0)
model = "gpt-5.4-mini"
messages = [
  {"role": "system", "content": "You are a witty travel guide."},
  {"role": "user",   "content": "Suggest one thing to do in Bangalore."}
]`,
                        },
                        {
                            title: "Ask the model",
                            uiState: "processing",
                            statusText: "Waiting for OpenAI gpt-5.4-mini to answer…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "<code>client.chat.completions.create()</code> sends the two messages to OpenAI over a secure connection (HTTPS) and waits at most 15 seconds. The gpt-5.4-mini model writes a reply and sends back a <code>ChatCompletion</code> object: the reply text plus a count of the tokens used. A token is a small piece of text, such as a word or part of a word.",
                            why: "The call is stateless: OpenAI keeps no memory between requests, so everything the model needs must be inside these two messages. The time limit stops a slow network from leaving the app stuck.",
                            dataCaption:
                                "OpenAI's reply. The text is under choices, message, content; usage counts the tokens: 22 in, 46 out.",
                            payload: `{
  "id": "chatcmpl-A9f2kLp01",
  "model": "gpt-5.4-mini-2026-03-17",
  "choices": [{
    "index": 0,
    "finish_reason": "stop",
    "message": {
      "role": "assistant",
      "content": "Grab a crispy masala dosa and filter coffee at a legendary Cubbon Park-side darshini at 8 AM—because in Bangalore, the morning breeze beats the Silk Board traffic by at least three hours!"
    }
  }],
  "usage": { "prompt_tokens": 22, "completion_tokens": 46, "total_tokens": 68 }
}`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "Python takes the reply text out of <code>response.choices[0].message.content</code>. If the text is missing, it uses an empty string instead. The server sends the result to the browser as JSON with the code <code>200</code>, which means success, and the page shows it.",
                            why: "The model's reply arrives wrapped in several layers. The app unwraps just the text the user needs, and the empty-string fallback keeps the code safe when there is no text.",
                            dataCaption:
                                "The server's answer to the browser: the code 200 (OK) and JSON with the city and the suggestion. The page shows it in #travelResult.",
                            payload: `HTTP/1.1 200 OK
Content-Type: application/json

{
  "city": "Bangalore",
  "suggestion": "Grab a crispy masala dosa and filter coffee at a legendary Cubbon Park-side darshini at 8 AM—because in Bangalore, the morning breeze beats the Silk Board traffic by at least three hours!"
}`,
                        },
                    ],
                },
                {
                    label: "Tokyo",
                    chipLabel: "Tokyo",
                    fields: [{ label: "Destination City", value: "Tokyo" }],
                    metrics: [
                        { k: "AI service", v: "OpenAI API" },
                        { k: "Model", v: "gpt-5.4-mini" },
                        { k: "Time taken", v: "610 ms" },
                        { k: "Tokens used", v: "21 in / 48 out" },
                    ],
                    output:
                        "✈️ Activity suggestion for Tokyo:\n\nDuck into a 6-seat yakitori alley stall in Shinjuku's Omoide Yokocho at dusk, where smoky charcoal skewers and salaryman banter pack more flavor per square meter than anywhere else on Earth.",
                    steps: [
                        {
                            title: "Pick Tokyo",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click the Tokyo example. The city box (<code>#travelInput</code>) changes to <code>Tokyo</code>, and the Tokyo example is highlighted.",
                            why: "The box updates at once, inside the browser. The server has not been contacted yet.",
                            dataCaption: "What the page holds now: the city, and which example was clicked.",
                            payload: `{ "city": "Tokyo", "presetChip": "Tokyo" }`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            buttonText: "Sending the city…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends <code>Tokyo</code> to <code>POST /api/travel</code>. Flask checks the JSON it received and confirms that your address (IP) is still within the limit of 30 requests per hour.",
                            why: "Because the check comes first, an empty city gets an error (HTTP 400) before any paid call to the AI model is made.",
                            dataCaption: "The request in short: where it goes and the JSON it carries.",
                            payload: `POST /api/travel -> { "city": "Tokyo" }`,
                        },
                        {
                            title: "Build the messages",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The app builds the same two messages. The <code>system</code> message is word for word what it was for Bangalore. Only the <code>user</code> message changes: it now names <code>Tokyo</code>.",
                            why: "The same rule for how the model should behave is reused for every city. You change the input, not the rule.",
                            dataCaption: "The two messages for Tokyo. Compared with Bangalore, only the city is different.",
                            payload: `messages = [
  {"role": "system", "content": "You are a witty travel guide."},
  {"role": "user",   "content": "Suggest one thing to do in Tokyo."}
]`,
                        },
                        {
                            title: "Ask the model",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The app calls OpenAI again. OpenAI has no memory of the earlier Bangalore question, so it treats Tokyo as a brand-new request with a single turn.",
                            why: "Every request stands alone. No session is kept on OpenAI's servers between one call and the next.",
                            dataCaption:
                                "A short view of the reply: the model, why it stopped, and the token counts. This call took 610 ms.",
                            payload: `{
  "model": "gpt-5.4-mini",
  "finish_reason": "stop",
  "usage": { "prompt_tokens": 21, "completion_tokens": 48 }
}`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "Flask turns the Tokyo suggestion into JSON, and the browser puts it in the result area (<code>#travelResult</code>).",
                            why: "The page shows the suggestion as clean, readable text. The JSON wrapping stays out of sight.",
                            dataCaption: "The JSON the browser receives, with the code 200 (OK). The suggestion is cut short here.",
                            payload: `{
  "city": "Tokyo",
  "suggestion": "Duck into a 6-seat yakitori alley stall in Shinjuku's Omoide Yokocho at dusk..."
}`,
                        },
                    ],
                },
                {
                    label: "Paris",
                    chipLabel: "Paris",
                    fields: [{ label: "Destination City", value: "Paris" }],
                    metrics: [
                        { k: "AI service", v: "OpenAI API" },
                        { k: "Model", v: "gpt-5.4-mini" },
                        { k: "Time taken", v: "545 ms" },
                        { k: "Tokens used", v: "21 in / 44 out" },
                    ],
                    output:
                        "✈️ Activity suggestion for Paris:\n\nSkip the two-hour Louvre selfie queue and picnic along Canal Saint-Martin with a warm butter croissant—where even the pigeons judge your pastry flaking technique.",
                    steps: [
                        {
                            title: "Pick Paris",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You choose <strong>Paris</strong> in the Travel Guide card.",
                            why: "The page gets the request ready. It will carry one thing: the city <code>Paris</code>.",
                            dataCaption: "The data the page is about to send.",
                            payload: `{ "city": "Paris" }`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends the city to <code>POST /api/travel</code>. Flask checks that <code>city='Paris'</code> is acceptable and records the time of the request in SQLite.",
                            why: "Both checks pass: the request is within the hourly limit and the city is present.",
                            dataCaption: "The request in short: where it goes and the JSON it carries.",
                            payload: `POST /api/travel -> { "city": "Paris" }`,
                        },
                        {
                            title: "Build the messages",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The app pairs the witty travel guide personality with the request <code>Suggest one thing to do in Paris.</code>",
                            why: "The list of two messages, each marked with its role, is now ready to go to OpenAI.",
                            dataCaption: "The two messages for Paris: one with the role system, one with the role user.",
                            payload: `[
  {"role": "system", "content": "You are a witty travel guide."},
  {"role": "user",   "content": "Suggest one thing to do in Paris."}
]`,
                        },
                        {
                            title: "Ask the model",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "<code>gpt-5.4-mini</code> writes a short, witty suggestion for Paris. The call takes 545 ms.",
                            why: "This is a low-cost model, and it still finishes in about 0.55 seconds.",
                            dataCaption: 'A check on the reply: finish_reason is "stop", so the model ended its answer on its own.',
                            payload: `response.choices[0].finish_reason == "stop"`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The suggestion appears inside the Travel Guide card.",
                            why: "This is the final response, and the only part of the journey the user sees.",
                            dataCaption: "The JSON the browser receives, with the code 200 (OK). The suggestion is cut short here.",
                            payload: `{ "city": "Paris", "suggestion": "Skip the two-hour Louvre selfie queue..." }`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/01_chat_openai.py",
            code: `from openai import OpenAI
import os

def get_travel_suggestion(city: str = "Bangalore") -> str:
    # 1. Initialize OpenAI client with explicit 15s network timeout
    client = OpenAI(timeout=15.0)
    model = os.getenv("OPENAI_MODEL", "gpt-5.4-mini")

    # 2. Separate behavioral persona (system) from user task input (user)
    messages = [
        {"role": "system", "content": "You are a witty travel guide."},
        {"role": "user", "content": f"Suggest one thing to do in {city}."},
    ]

    # 3. Execute stateless Chat Completion and unwrap reply text
    response = client.chat.completions.create(model=model, messages=messages)
    return response.choices[0].message.content or ""`,
            takeaways: [
                "<strong>Two kinds of message.</strong> The <code>system</code> message sets the model's personality and the <code>user</code> message carries the request. Keeping them apart keeps the tone the same for any input.",
                "<strong>No memory between calls.</strong> Each <code>chat.completions.create()</code> call stands alone. Nothing about an earlier city leaks into the next request.",
                "<strong>Always set a time limit.</strong> Pass <code>timeout=15.0</code> to <code>OpenAI()</code> so a stalled network never leaves the web server's workers hanging.",
            ],
        },
        {
            id: "joke-generator",
            number: "02",
            title: "😂 Joke Generator",
            concept:
                "A very fast request to Groq's LLaMA 3.3 70B model (llama-3.3-70b-versatile), made with the standard OpenAI Python library pointed at Groq's OpenAI-compatible address (base_url).",
            summary:
                "You pick a topic, and the app asks a different AI service, Groq, for a joke about it. The code is almost the same as in the Travel Guide: it uses the same OpenAI library and only changes the address it talks to.",
            watchFor:
                "Step 3. Three settings change (the key, the address and the model name) and nothing else does.",
            endpoint: "POST /api/joke",
            explainerHref: "explanation/joke-generator.html",
            actionLabel: "Generate Joke",
            busyLabel: "Running LLaMA 3.3 70B on Groq…",
            nodes: [
                { name: "Browser", sub: "the page where you pick the topic" },
                { name: "Flask server", sub: "checks the request and the request limit" },
                { name: "OpenAI client", sub: "the same library as before, with base_url set to api.groq.com" },
                { name: "Groq", sub: "LLaMA 3.3 70B on an LPU chip, about 500+ tokens per second" },
                { name: "Joke", sub: "the reply text, sent back to the page as JSON" },
            ],
            scenarios: [
                {
                    label: "Artificial Intelligence",
                    chipLabel: "AI",
                    fields: [{ label: "Joke Topic", value: "Artificial Intelligence" }],
                    metrics: [
                        { k: "AI service", v: "Groq Cloud LPU" },
                        { k: "Model", v: "llama-3.3-70b-versatile" },
                        { k: "Time taken", v: "190 ms" },
                        { k: "Speed", v: "~540 tok/s" },
                    ],
                    output:
                        "😂 Joke about Artificial Intelligence:\n\nWhy did the neural network go to therapy?\n\nBecause it had way too many hidden layers and couldn't stop overfitting on past mistakes!",
                    steps: [
                        {
                            title: "Pick a topic",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click the <strong>AI</strong> example, which fills the topic box with <code>Artificial Intelligence</code>, and then press <strong>Generate Joke</strong>.",
                            why: "The page keeps the topic text and switches the button on. The topic is all the app needs from you.",
                            dataCaption: "The data the page is about to send: just the topic.",
                            payload: `{ "topic": "Artificial Intelligence" }`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            buttonText: "Sending the topic…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends the topic to <code>POST /api/joke</code>. Flask checks the request limit for your address (IP), then calls the Python function <code>get_groq_joke('Artificial Intelligence')</code> in the file <code>02_chat_groq.py</code>.",
                            why: "This is the same pattern as in the Travel Guide. The server checks the request first, and only then hands it to the code that talks to the AI service.",
                            dataCaption: "The request the browser sends: the address and the JSON with the topic.",
                            payload: `POST /api/joke HTTP/1.1
{ "topic": "Artificial Intelligence" }`,
                        },
                        {
                            title: "Point the client at Groq",
                            uiState: "processing",
                            statusText: "Pointing the OpenAI client at https://api.groq.com/openai/v1…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The app does not install a new SDK (a ready-made code library for one service). It creates the usual OpenAI client and gives it Groq's key and Groq's address: <code>base_url='https://api.groq.com/openai/v1'</code>.",
                            why: "Groq follows the same API rules as OpenAI. So moving to another AI service means changing only three settings: <code>api_key</code>, <code>base_url</code> and <code>model</code>.",
                            dataCaption:
                                "The Python lines that create the client. Only api_key, base_url and model differ from the Travel Guide.",
                            payload: `client = OpenAI(
  api_key=os.getenv("GROQ_API_KEY"),
  base_url="https://api.groq.com/openai/v1",
  timeout=15.0
)
model = "llama-3.3-70b-versatile"`,
                        },
                        {
                            title: "Groq writes the joke",
                            uiState: "processing",
                            statusText: "Groq is running LLaMA 3.3 70B on its LPU chip…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "Groq runs LLaMA 3.3, an open-weights model with 70 billion parameters, on its own kind of chip: the LPU (Language Processing Unit), which uses fast memory built into the chip (SRAM). The whole round trip takes about 190 ms.",
                            why: "The reply has the same <code>ChatCompletion</code> shape that OpenAI returns, so the rest of the app does not have to change. It arrives at about 500+ tokens per second.",
                            dataCaption: "Groq's reply. It has the same shape as OpenAI's, plus x_groq with Groq's own timings.",
                            payload: `{
  "model": "llama-3.3-70b-versatile",
  "choices": [{
    "message": {
      "role": "assistant",
      "content": "Why did the neural network go to therapy?\\n\\nBecause it had way too many hidden layers and couldn't stop overfitting on past mistakes!"
    }
  }],
  "x_groq": { "queue_time": 0.012, "completion_time": 0.071 }
}`,
                        },
                        {
                            title: "Show the joke",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The app reads the joke from <code>response.choices[0].message.content</code>, exactly as it did with OpenAI, and the page shows it.",
                            why: "The same reading code works for a closed model (OpenAI) and for an open-weights model (Groq).",
                            dataCaption:
                                "The JSON the browser receives, with the code 200 (OK). The joke is cut short here. The page shows it in #jokeResult.",
                            payload: `{
  "topic": "Artificial Intelligence",
  "joke": "Why did the neural network go to therapy?..."
}`,
                        },
                    ],
                },
                {
                    label: "Docker Containers",
                    chipLabel: "Docker",
                    fields: [{ label: "Joke Topic", value: "Docker" }],
                    metrics: [
                        { k: "AI service", v: "Groq Cloud LPU" },
                        { k: "Model", v: "llama-3.3-70b-versatile" },
                        { k: "Time taken", v: "175 ms" },
                        { k: "Speed", v: "~560 tok/s" },
                    ],
                    output:
                        "😂 Joke about Docker:\n\nA developer's spouse asked them to clean up the messy garage.\n\nThey just sealed the door shut, slapped a label saying 'garage:latest' on it, and declared: 'It works on my driveway!'",
                    steps: [
                        {
                            title: "Pick Docker",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click the <strong>Docker</strong> example in the Joke Generator card.",
                            why: "The example fills in the topic box for you, so there is nothing to type.",
                            dataCaption: "The data the page is about to send: just the topic.",
                            payload: `{ "topic": "Docker" }`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends the topic to <code>POST /api/joke</code>. Flask checks the data and calls <code>get_groq_joke('Docker')</code>.",
                            why: "The request passes both guards: the check of the input and the request limit.",
                            dataCaption: "The request in short: where it goes and the JSON it carries.",
                            payload: `POST /api/joke -> { "topic": "Docker" }`,
                        },
                        {
                            title: "Build the messages",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "With the client set to Groq's address (<code>base_url = https://api.groq.com/openai/v1</code>), the app builds the two messages: <code>You are a funny joke teller.</code> and <code>Tell me a joke about Docker.</code>",
                            why: "The OpenAI client now sends its HTTPS traffic to Groq instead of OpenAI. The messages keep the same system and user roles.",
                            dataCaption: "The two messages for Docker: one with the role system, one with the role user.",
                            payload: `messages = [
  {"role": "system", "content": "You are a funny joke teller."},
  {"role": "user",   "content": "Tell me a joke about Docker."}
]`,
                        },
                        {
                            title: "Groq writes the joke",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "LLaMA 3.3 70B writes the joke about containers in under 200 milliseconds. The full round trip takes 175 ms.",
                            why: "Under 200 ms, a 70B open-weights model feels instant in an app that people click and wait on.",
                            dataCaption: "Groq's own figures for this reply: 41 tokens written in 0.068 seconds.",
                            payload: `x_groq: { "completion_tokens": 41, "completion_time": 0.068 }`,
                        },
                        {
                            title: "Show the joke",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The joke appears in the result area of the page (<code>#jokeResult</code>).",
                            why: "The finished response is now on the screen for the user.",
                            dataCaption: "The JSON the browser receives, with the code 200 (OK). The joke is cut short here.",
                            payload: `{ "topic": "Docker", "joke": "A developer's spouse asked them..." }`,
                        },
                    ],
                },
                {
                    label: "Git Merge Conflicts",
                    chipLabel: "Git",
                    fields: [{ label: "Joke Topic", value: "Git Merge Conflicts" }],
                    metrics: [
                        { k: "AI service", v: "Groq Cloud LPU" },
                        { k: "Model", v: "llama-3.3-70b-versatile" },
                        { k: "Time taken", v: "182 ms" },
                        { k: "Speed", v: "~545 tok/s" },
                    ],
                    output:
                        "😂 Joke about Git Merge Conflicts:\n\n<<<<<<< HEAD\nI have a great Git joke.\n=======\nNo, MY Git joke is way better.\n>>>>>>> feature/comedy\n(Status: Nobody laughed, everyone ran git reset --hard.)",
                    steps: [
                        {
                            title: "Pick Git",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You click the <strong>Git</strong> example.",
                            why: "The topic changes to <code>Git Merge Conflicts</code>.",
                            dataCaption: "The data the page is about to send: just the topic.",
                            payload: `{ "topic": "Git Merge Conflicts" }`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends the topic to <code>POST /api/joke</code>. Flask checks the input and calls the Groq code.",
                            why: "The route itself does little. It hands the work to the file <code>02_chat_groq.py</code>.",
                            dataCaption: "The request in short: where it goes and the JSON it carries.",
                            payload: `POST /api/joke -> { "topic": "Git Merge Conflicts" }`,
                        },
                        {
                            title: "Build the messages",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The app writes the system and user messages in the form that Groq's OpenAI-compatible API expects. The client was created with <code>OpenAI(base_url=GROQ_BASE_URL)</code>.",
                            why: "One client that works with more than one AI service means this code is written once, not once per service.",
                            dataCaption: "The user message for this topic.",
                            payload: `{"role": "user", "content": "Tell me a joke about Git Merge Conflicts."}`,
                        },
                        {
                            title: "Groq writes the joke",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "LLaMA 3.3 70B writes a joke in the style of Git's conflict markers. The call takes 182 ms.",
                            why: "The LPU chip finishes the work very quickly.",
                            dataCaption: 'A check on the reply: finish_reason is "stop", so the model ended its answer on its own.',
                            payload: `finish_reason: "stop"`,
                        },
                        {
                            title: "Show the joke",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The browser shows the Git joke with its line breaks in place.",
                            why: "The result area of the page now holds the joke.",
                            dataCaption: "The JSON the browser receives, with the code 200 (OK). The joke is cut short here.",
                            payload: `{ "topic": "Git Merge Conflicts", "joke": "<<<<<<< HEAD..." }`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/02_chat_groq.py",
            code: `from openai import OpenAI
import os

def get_groq_joke(topic: str = "programming") -> str:
    # 1. Reuse the standard OpenAI SDK pointed at Groq's base_url
    client = OpenAI(
        api_key=os.getenv("GROQ_API_KEY"),
        base_url=os.getenv("GROQ_BASE_URL", "https://api.groq.com/openai/v1"),
        timeout=15.0,
    )
    model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    # 2. Build role-tagged system + user prompt messages
    messages = [
        {"role": "system", "content": "You are a funny joke teller."},
        {"role": "user", "content": f"Tell me a joke about {topic}."},
    ]

    # 3. Identical .chat.completions.create() call & response parsing!
    response = client.chat.completions.create(model=model, messages=messages)
    return response.choices[0].message.content or ""`,
            takeaways: [
                "<strong>Switch service with <code>base_url</code>.</strong> OpenAI's API rules are an industry standard, so moving from GPT-5.4 mini to Groq's LLaMA 3.3 70B needs no new SDK.",
                "<strong>Special chips are fast.</strong> Groq's LPU hardware returns answers from a 70B-parameter open-weights model in about 180 ms (about 500+ tokens per second).",
                "<strong>Keep settings outside the code.</strong> With <code>GROQ_API_KEY</code>, <code>GROQ_BASE_URL</code> and <code>GROQ_MODEL</code> in environment variables, you can change the model without editing any code.",
            ],
        },
    ],
};
