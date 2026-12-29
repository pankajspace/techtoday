/* ==========================================================================
   04-ai-model-training-chromadb — Interactive Animated Demo Walkthrough Data
   Covers: 1) QuickBite Delivery ETA (scikit-learn RandomForestRegressor)
           2) ScalerGPT ChromaDB Notes (Persistent/Ephemeral Chroma RAG)
           3) DeskBuddy Redis Agent (Stateful Tool Agent + Redis Memory)
   ========================================================================== */

window.PROJECT_WALKTHROUGH = {
    id: "04-ai-model-training-chromadb",
    icon: "🏋️",
    title: "AI Model Training & ChromaDB",
    tagline:
        "Three apps: a model that learns to predict delivery time, a helper that answers from course notes, and an assistant that remembers chats.",
    docLink: {
        href: "theory/docker.html",
        label: "📖 Theory Guide: Docker, ChromaDB & Redis",
    },
    demos: [
        {
            id: "model-training",
            number: "01",
            title: "🍔 QuickBite Delivery ETA",
            concept:
                "Supervised scikit-learn RandomForestRegressor (60 trees) trained on 5,000 synthetic delivery records, persisted via joblib (eta_model.pkl), and served in sub-5ms.",
            summary:
                "You describe a food order, and a small model trained on past orders predicts how many minutes delivery will take. You will follow the order from the screen to the answer. No chatbot or paid AI service is involved.",
            watchFor:
                "Step 3. The model is trained only if no saved copy exists. Otherwise the saved one is loaded and reused.",
            endpoint: "POST /api/model-training",
            explainerHref: "explanation/model-training.html",
            actionLabel: "Predict Delivery ETA",
            busyLabel: "Predicting the delivery time…",
            nodes: [
                { name: "Order", sub: "the four order details you pick on the page" },
                { name: "Server", sub: "checks the four values it receives" },
                { name: "Saved model", sub: "the trained model, saved in a file called eta_model.pkl" },
                { name: "Random forest", sub: "60 decision trees that each guess the time, then the guesses are averaged" },
                { name: "ETA", sub: "the estimated time of arrival, sent back in minutes" },
            ],
            scenarios: [
                {
                    label: "Mid-City Rainy Order (Default)",
                    chipLabel: "4.5km · Rain",
                    options: [
                        { label: "Distance", value: "4.5 km (Mid-city)" },
                        { label: "Kitchen Prep", value: "15 min (Standard)" },
                        { label: "Rider", value: "Rider Available (1)" },
                        { label: "Weather", value: "Rain / Storm (1)" },
                    ],
                    fields: [],
                    metrics: [
                        { k: "Predicted time", v: "41.1 min 🍔" },
                        { k: "Model made of", v: "60 Decision Trees" },
                        { k: "Trained on", v: "5,000 synthetic orders" },
                        { k: "Time to predict", v: "2.4 ms (In-Memory)" },
                    ],
                    output:
                        "🍔 Predicted Arrival: 41.1 min\n\n📊 Feature Contribution Breakdown (Learned by RandomForest):\n• Base dispatch overhead: ~8.0 min\n• Trip distance (4.5 km × ~3.0 min/km): +13.5 min\n• Kitchen prep (15 min × ~0.7): +10.5 min\n• Rain / storm penalty (is_raining=1): +9.0 min\n• Rider available (rider_available=1): +0.0 min wait",
                    steps: [
                        {
                            title: "Describe the order",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You choose four facts about an order: a distance of <code>4.5 km</code>, <code>15 min</code> for the kitchen to cook, a rider who is free, and rain. The page stores yes-or-no facts as <code>1</code> or <code>0</code>.",
                            why:
                                "A model that predicts a number needs its inputs as numbers in fixed columns. These four are the only things it looks at.",
                            dataCaption:
                                "The four values for this order: rider_available 1 means a rider is free, and is_raining 1 means it is raining.",
                            payload: `{
  "distance_km": 4.5,
  "prep_time_min": 15,
  "rider_available": 1,
  "is_raining": 1
}`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            buttonText: "Sending the order…",
                            statusText: "Checking that distance and cooking time are above zero…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The browser sends the four values to <code>POST /api/model-training</code>. The server, built with the Python web framework Flask, turns them into numbers. A distance or cooking time of zero or less is rejected with error 400. Good values go to <code>predict_delivery_eta()</code>.",
                            why:
                                "The model will produce a number even for nonsense input. Checking first stops impossible orders from getting a believable-looking answer.",
                            dataCaption:
                                "The request the browser sends, with the four values.",
                            payload: `POST /api/model-training HTTP/1.1
{ "distance_km": 4.5, "prep_time_min": 15.0, "rider_available": 1, "is_raining": 1 }`,
                        },
                        {
                            title: "Get the trained model",
                            uiState: "processing",
                            statusText: "Looking for a saved model, in memory or on disk…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "A model has to be trained, which means it learns patterns from examples. If no saved file exists, <code>get_or_train_model()</code> makes 5,000 practice orders, trains a random forest (60 decision trees) and saves it as <code>eta_model.pkl</code> using the <code>joblib</code> library. It then keeps the model in memory.",
                            why:
                                "Training is the slow part, so it is done once. Later requests only have to use the finished model, which is much quicker.",
                            dataCaption:
                                "The training code. The comment shows the rule used to invent the practice delivery times, including a little random noise.",
                            payload: `# Trained once if MODEL_PATH (/tmp/eta_model.pkl) is absent:
# eta_min = 8 + dist*3 + prep*0.7 + rain*9 + (1 - rider)*6 + Normal(0, 2)
model = RandomForestRegressor(n_estimators=60, random_state=42).fit(X, y)
joblib.dump(model, MODEL_PATH)`,
                        },
                        {
                            title: "Predict the time",
                            uiState: "processing",
                            statusText: "Averaging the estimates of 60 decision trees…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what:
                                "The four values go into a one-row table, using pandas, a Python library for tables. Each of the 60 decision trees, a chain of yes-or-no questions, gives its own estimate. The model averages them and predicts <strong>41.1 minutes</strong>.",
                            why:
                                "A single tree can be thrown off by random noise in its training examples. Averaging 60 trees, each trained on a slightly different sample, smooths that out.",
                            dataCaption:
                                "The code that builds the one-row table and asks the model. The last line shows the result, 41.1.",
                            payload: `X = pd.DataFrame([{
  "distance_km": 4.5, "prep_time_min": 15.0,
  "rider_available": 1, "is_raining": 1
}])
eta = round(float(model.predict(X)[0]), 1)  # -> 41.1`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The server sends back the four values, the predicted <code>eta_minutes</code> and a short message. The page shows <code>Predicted Arrival: 41.1 min</code>. ETA means estimated time of arrival.",
                            why:
                                "The whole prediction ran on the app's own server. It cost nothing in outside AI fees and works without an internet AI service.",
                            dataCaption:
                                "The JSON reply, a simple text format for data. The answer is in eta_minutes.",
                            payload: `{
  "distance_km": 4.5,
  "prep_time_min": 15.0,
  "rider_available": 1,
  "is_raining": 1,
  "eta_minutes": 41.1,
  "message": "Your food arrives in 41.1 min 🍔"
}`,
                        },
                    ],
                },
                {
                    label: "Nearby Fast Food · Clear Sky",
                    chipLabel: "1.5km · Fast",
                    options: [
                        { label: "Distance", value: "1.5 km (Nearby)" },
                        { label: "Kitchen Prep", value: "10 min (Fast food)" },
                        { label: "Rider", value: "Rider Available (1)" },
                        { label: "Weather", value: "Clear Sky (0)" },
                    ],
                    fields: [],
                    metrics: [
                        { k: "Predicted time", v: "19.6 min 🍔" },
                        { k: "Model taken from", v: "_cached_model (RAM)" },
                        { k: "Added for rain", v: "+0 min (Clear)" },
                        { k: "Time to predict", v: "1.8 ms" },
                    ],
                    output:
                        "🍔 Predicted Arrival: 19.6 min\n\n📊 Feature Contribution Breakdown:\n• Base dispatch overhead: ~8.0 min\n• Short distance (1.5 km × ~3.0): +4.5 min\n• Fast-food prep (10 min × ~0.7): +7.0 min\n• Clear sky & rider ready: +0.0 min penalties",
                    steps: [
                        {
                            title: "Describe the order",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You change the choices to a nearby order: <code>1.5 km</code>, <code>10 min</code> of cooking, a free rider and clear sky.",
                            why:
                                "These are easy delivery conditions, so this example shows how short the model's predictions get.",
                            dataCaption:
                                "The four values for this order. is_raining is now 0.",
                            payload: `{ "distance_km": 1.5, "prep_time_min": 10, "rider_available": 1, "is_raining": 0 }`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            buttonText: "Sending the order…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The server checks the values as before and calls <code>predict_delivery_eta(1.5, 10.0, 1, 0)</code>. The numbers are in the order distance, cooking time, free rider, rain.",
                            why:
                                "Every order goes through the same checks, whatever its values are.",
                            dataCaption:
                                "The function call the server makes for this order.",
                            payload: `predict_delivery_eta(1.5, 10.0, 1, 0)`,
                        },
                        {
                            title: "Get the trained model",
                            uiState: "processing",
                            statusText: "Reusing the model already in memory…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The model is already in memory from an earlier request, held in <code>_cached_model</code>. Python returns it at once, without training and without reading the file from disk.",
                            why:
                                "Keeping the model in memory saves work on every request. The saved file is still there for when the server restarts.",
                            dataCaption:
                                "The two lines of code that return the model already in memory.",
                            payload: `if _cached_model is not None:
    return _cached_model  # -> RandomForestRegressor(n_estimators=60)`,
                        },
                        {
                            title: "Predict the time",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what:
                                "The 60 trees estimate this order and the average is <strong>19.6 minutes</strong>. It is less than half of the 41.1 minutes of the rainy order: the trip is 3 km shorter, cooking takes 5 minutes less and there is no rain.",
                            why:
                                "The model learned from its 5,000 examples that each of these makes delivery quicker. Nobody wrote that rule into the prediction code.",
                            dataCaption:
                                "The line that asks the model, with its result, 19.6.",
                            payload: `round(float(model.predict(X)[0]), 1)  # -> 19.6`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The page shows the predicted time of 19.6 minutes.",
                            why:
                                "Compare this with the first example: the same model and the same steps give a very different answer because the inputs changed.",
                            dataCaption:
                                "The key parts of the reply: the minutes and the message.",
                            payload: `{ "eta_minutes": 19.6, "message": "Your food arrives in 19.6 min 🍔" }`,
                        },
                    ],
                },
                {
                    label: "Suburbs Fine Dining · Storm & No Rider",
                    chipLabel: "9km · No rider",
                    options: [
                        { label: "Distance", value: "9.0 km (Suburbs)" },
                        { label: "Kitchen Prep", value: "30 min (Fine dining)" },
                        { label: "Rider", value: "Waiting for Rider (0)" },
                        { label: "Weather", value: "Rain / Storm (1)" },
                    ],
                    fields: [],
                    metrics: [
                        { k: "Predicted time", v: "70.8 min 🍔" },
                        { k: "Added for rain", v: "+9.0 min" },
                        { k: "Added: no rider", v: "+6.0 min" },
                        { k: "Time to predict", v: "1.9 ms" },
                    ],
                    output:
                        "🍔 Predicted Arrival: 70.8 min (High-Delay Conditions)\n\n📊 Feature Contribution Breakdown:\n• Base dispatch: ~8.0 min\n• Suburban trip (9.0 km × ~3.0): +27.0 min\n• Fine-dining kitchen prep (30 min × ~0.7): +21.0 min\n• Rain / storm penalty (is_raining=1): +9.0 min\n• Waiting for available rider (rider_available=0): +6.0 min",
                    steps: [
                        {
                            title: "Describe the order",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You set up a hard case: <code>9.0 km</code> to the suburbs, <code>30 min</code> of fine-dining cooking, no rider free yet, and rain or storm.",
                            why:
                                "Rain and a missing rider both delay delivery. This example shows what happens when they come together.",
                            dataCaption:
                                "The four values for this order. rider_available is 0 and is_raining is 1.",
                            payload: `{ "distance_km": 9.0, "prep_time_min": 30, "rider_available": 0, "is_raining": 1 }`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The server checks the values and passes all four to the prediction function. A <code>0</code> for no free rider is a valid value.",
                            why:
                                "Only distance and cooking time must be above zero. The two yes-or-no values may be zero.",
                            dataCaption:
                                "The function call the server makes for this order.",
                            payload: `predict_delivery_eta(9.0, 30.0, 0, 1)`,
                        },
                        {
                            title: "Get the trained model",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The app takes the model it already holds in memory.",
                            why:
                                "Hard orders need no special model. The one trained earlier handles every case.",
                            dataCaption:
                                "The model in memory: a random forest of 60 trees.",
                            payload: `_cached_model -> RandomForestRegressor(n_estimators=60)`,
                        },
                        {
                            title: "Predict the time",
                            uiState: "processing",
                            statusText: "Asking the trees about a long, rainy trip…",
                            nodeStates: ["done", "done", "done", "warn", "idle"],
                            nodeSubs: { 3: "a long wait is predicted: 70.8 minutes" },
                            what:
                                "Inside each tree, the questions about rain and a free rider send this order down the delayed paths. The average of the trees is <strong>70.8 minutes</strong>.",
                            why:
                                "Trees handle yes-or-no delays as well as steady effects, such as more minutes for more kilometres.",
                            dataCaption:
                                "The line that asks the model, with its result, 70.8.",
                            payload: `eta = round(float(model.predict(X)[0]), 1)  # -> 70.8`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The page shows the estimate of 70.8 minutes.",
                            why:
                                "Telling the customer about a long wait in advance avoids an unpleasant surprise.",
                            dataCaption:
                                "The key parts of the reply: the minutes and the message.",
                            payload: `{ "eta_minutes": 70.8, "message": "Your food arrives in 70.8 min 🍔" }`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/01_model_training.py",
            code: `def get_or_train_model() -> RandomForestRegressor:
    global _cached_model
    if _cached_model is not None:
        return _cached_model

    if not MODEL_PATH.exists():
        np.random.seed(42)
        df = pd.DataFrame({
            "distance_km": np.random.uniform(0.5, 12, 5000),
            "prep_time_min": np.random.uniform(5, 30, 5000),
            "rider_available": np.random.randint(0, 2, 5000),
            "is_raining": np.random.randint(0, 2, 5000),
        })
        df["eta_min"] = (
            8 + df.distance_km * 3 + df.prep_time_min * 0.7
            + df.is_raining * 9 + (1 - df.rider_available) * 6 + np.random.normal(0, 2, 5000)
        )
        X, y = df.drop(columns=["eta_min"]), df["eta_min"]
        joblib.dump(RandomForestRegressor(n_estimators=60, random_state=42).fit(X, y), MODEL_PATH)

    _cached_model = joblib.load(MODEL_PATH)
    return _cached_model`,
            takeaways: [
                "<strong>Pick the right kind of model.</strong> Predicting a number from rows of data is faster, cheaper and more accurate with a scikit-learn model than with a chatbot-style language model.",
                "<strong>Train once, then reuse.</strong> A file saved with <code>joblib</code> survives restarts, and a copy kept in memory means the file is not read again for every request.",
                "<strong>Keep the column names.</strong> Each order goes in as a one-row table with the same column names used in training, so no value lands in the wrong column.",
            ],
        },
        {
            id: "chromadb",
            number: "02",
            title: "📚 ScalerGPT ChromaDB Notes",
            concept:
                "ChromaDB collection ('notes') auto-ingesting curriculum markdown files from docs/ with OpenAI text-embedding-3-small, source metadata tags, and grounded GPT-5.4-mini synthesis.",
            summary:
                "You ask a question about the course notes. The app finds the most relevant passages and has an AI model answer from them. This is called RAG (retrieval-augmented generation): look things up first, then write the answer.",
            watchFor:
                "Step 4. In the first example, only the 3 best-matching passages of the notes are handed to the model, not all of them.",
            endpoint: "POST /api/chromadb",
            explainerHref: "explanation/chromadb.html",
            actionLabel: "Query Notes",
            busyLabel: "Searching the notes…",
            nodes: [
                { name: "Question", sub: "what you ask about the course" },
                { name: "ChromaDB", sub: "a database that searches text by meaning" },
                { name: "Note chunks", sub: "the notes cut into paragraphs and turned into numbers for searching" },
                { name: "Search", sub: "picks the 3 chunks closest in meaning to your question" },
                { name: "Answer", sub: "gpt-5.4-mini writes it from those chunks and names the files" },
            ],
            scenarios: [
                {
                    label: "Docker Cache Layers (requirements.txt)",
                    chipLabel: "Docker caching",
                    fields: [
                        {
                            label: "Curriculum Question",
                            value: "Why should I copy requirements.txt before the rest of my code?",
                        },
                    ],
                    metrics: [
                        { k: "Chunks stored", v: "15 chunks (3 .md files)" },
                        { k: "Embedding model", v: "text-embedding-3-small" },
                        { k: "Best source", v: "docker-basics.md::4" },
                        { k: "Chunks found", v: "3 chunks" },
                    ],
                    output:
                        "📚 ScalerGPT Answer:\nEvery Dockerfile instruction creates a cached layer, and Docker reuses unchanged layers from cache. Copying requirements.txt and installing dependencies BEFORE copying the rest of your source code keeps builds fast because dependencies change rarely while application code changes constantly.\n\n🗂️ Retrieved ChromaDB Sources (docs_indexed: 15):\n• [docker-basics.md] \"Layer caching is what makes Docker builds fast. Every instruction in a Dockerfile creates a layer, and Docker reuses unchanged layers from cache...\"\n• [docker-basics.md] \"A Dockerfile is the recipe. It is a plain text file listing the steps needed to build an image...\"",
                    steps: [
                        {
                            title: "Ask a question",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You pick <strong>Docker caching</strong>, which asks: <code>Why should I copy requirements.txt before the rest of my code?</code>",
                            why:
                                "The answer sits in one paragraph of the notes file <code>docker-basics.md</code>. The app has to find that paragraph by itself.",
                            dataCaption:
                                "The request the page sends: your question, to the address /api/chromadb.",
                            payload: `POST /api/chromadb
{ "question": "Why should I copy requirements.txt before the rest of my code?" }`,
                        },
                        {
                            title: "Connect to ChromaDB",
                            uiState: "submitting",
                            buttonText: "Connecting to ChromaDB…",
                            statusText: "Looking for a ChromaDB server, or using memory…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The app opens ChromaDB, a vector database: a store that can search text by meaning. If the setting <code>CHROMA_HOST</code> is filled in, as with Docker Compose, it connects to a separate server at <code>chroma:8000</code>. If not, it runs ChromaDB in its own memory.",
                            why:
                                "The same code then works both on your own computer and in a setup with several containers, which are isolated packages that each run one program.",
                            dataCaption:
                                "The code that chooses between a ChromaDB server and the in-memory version.",
                            payload: `if chroma_host:
    _chroma_client = chromadb.HttpClient(host=chroma_host, port=8000)
else:
    _chroma_client = chromadb.EphemeralClient()`,
                        },
                        {
                            title: "Load the notes",
                            uiState: "processing",
                            statusText: "Splitting 3 note files into 15 chunks and storing them…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The collection, a named group of stored texts, is empty. So the app splits 3 note files at blank lines, drops pieces of 40 characters or fewer, and stores the 15 chunks left, noting each one's file. An embedding model turns each chunk into a list of numbers that captures its meaning.",
                            why:
                                "Small chunks let the search return just the relevant paragraph. Fixed IDs mean that loading the same notes again does not create copies.",
                            dataCaption:
                                "A short view of what is stored: an ID and a source file for each chunk.",
                            payload: `# 3 files x 5 paragraphs > 40 chars = 15 chunks upserted once:
ids       = ["compose-and-volumes.md::0", ..., "docker-basics.md::4", ..., "rag-notes.md::4"]
metadatas = [{"source": "compose-and-volumes.md"}, ..., {"source": "docker-basics.md"}, ...]
collection.upsert(ids=ids, documents=documents, metadatas=metadatas)`,
                        },
                        {
                            title: "Find matching chunks",
                            uiState: "processing",
                            statusText: "Searching for the 3 closest chunks…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what:
                                "The question is turned into numbers the same way, with <code>text-embedding-3-small</code>. ChromaDB returns the 3 chunks closest in meaning, with <code>docker-basics.md::4</code> first. The app puts them into the system prompt, the instructions given to the model.",
                            why:
                                "The model did not learn these notes in training. It can only use them if the app places the right passages in front of it.",
                            dataCaption:
                                "The search call, followed by the start of the best-matching paragraph.",
                            payload: `hits = collection.query(query_texts=[question], n_results=3)
# Top hit (source: "docker-basics.md"):
# "Layer caching is what makes Docker builds fast. Every instruction in a Dockerfile creates a layer, and Docker reuses unchanged layers from cache. This is why you copy requirements.txt and install dependencies BEFORE copying the rest of your source code..."`,
                        },
                        {
                            title: "Answer from the notes",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The model <code>gpt-5.4-mini</code> is told to answer using only those chunks. The reply holds the answer, the number of stored chunks, <code>15</code>, and the source chunks with their file names.",
                            why:
                                "Showing the sources lets you check the answer. The stored chunks stay ready, so the next question does not have to load the notes again.",
                            dataCaption:
                                "A shortened view of the reply: the answer, the chunk count and a source.",
                            payload: `{
  "answer": "Every Dockerfile instruction creates a cached layer...",
  "docs_indexed": 15,
  "sources": [
    {"source": "docker-basics.md", "content": "Layer caching is what makes Docker builds fast..."}
  ]
}`,
                        },
                    ],
                },
                {
                    label: "RAG Pipeline Components",
                    chipLabel: "RAG Components",
                    fields: [
                        {
                            label: "Curriculum Question",
                            value: "What are the essential components of a RAG pipeline?",
                        },
                    ],
                    metrics: [
                        { k: "Chunks stored", v: "15 (Warm Collection)" },
                        { k: "Re-indexing cost", v: "0 (Already Indexed!)" },
                        { k: "Best source", v: "rag-notes.md::1..3" },
                        { k: "Chunks found", v: "3 chunks" },
                    ],
                    output:
                        "📚 ScalerGPT Answer:\nAccording to the notes, a RAG pipeline has three core stages supported by embeddings, chunking, and a vector database:\n1. Retrieval — embed the user's question and search a vector database (such as Chroma) for the most semantically similar chunks.\n2. Augmentation — insert those retrieved chunks into the prompt as context.\n3. Generation — have the LLM write an answer grounded in that supplied context rather than its own memory.\n\n🗂️ Retrieved ChromaDB Sources:\n• [rag-notes.md] \"The pipeline has three stages. First, retrieval... Second, augmentation... Third, generation...\"\n• [rag-notes.md] \"A vector database such as Chroma stores these embeddings alongside the original text...\"",
                    steps: [
                        {
                            title: "Ask a question",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You pick <strong>RAG Components</strong>, which asks: <code>What are the essential components of a RAG pipeline?</code>",
                            why:
                                "This question is about a different notes file from the Docker one. The search must find the right topic among all stored chunks.",
                            dataCaption:
                                "The question the page sends.",
                            payload: `{ "question": "What are the essential components of a RAG pipeline?" }`,
                        },
                        {
                            title: "Connect to ChromaDB",
                            uiState: "submitting",
                            buttonText: "Searching the notes…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The app reuses its existing ChromaDB connection and opens the collection named <code>notes</code>.",
                            why:
                                "Reusing a connection avoids setting it up again for every question.",
                            dataCaption:
                                "The line that opens the notes collection and names the embedding function.",
                            payload: `collection = _chroma_client.get_or_create_collection(name="notes", embedding_function=openai_ef)`,
                        },
                        {
                            title: "Load the notes",
                            uiState: "processing",
                            statusText: "The 15 chunks are already stored, so loading is skipped…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            nodeSubs: { 2: "skipped, since 15 chunks are already stored" },
                            what:
                                "The collection already holds <code>15</code> chunks, so the app skips reading the files and storing them. It moves on to the search.",
                            why:
                                "Storing text means paying the embedding model to turn it into numbers. Unchanged notes do not need that twice.",
                            dataCaption:
                                "The check in the code: the count is not zero, so loading is skipped.",
                            payload: `if collection.count() == 0:  # False (15 == 15) -> skipped!`,
                        },
                        {
                            title: "Find matching chunks",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what:
                                "ChromaDB finds that 3 paragraphs from <code>rag-notes.md</code> match best: the three stages of RAG, embeddings, and the Chroma database. They rank above every Docker paragraph.",
                            why:
                                "Searching by meaning picked the right file without anyone telling it which file to look in.",
                            dataCaption:
                                "The source file of each of the 3 chunks found.",
                            payload: `retrieved_metas = [
  {"source": "rag-notes.md"},
  {"source": "rag-notes.md"},
  {"source": "rag-notes.md"}
]`,
                        },
                        {
                            title: "Answer from the notes",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The model summarises the three stages: retrieval (find), augmentation (add to the prompt) and generation (write). The page also shows the passages from <code>rag-notes.md</code> that it used.",
                            why:
                                "The model can combine several chunks into one clear answer while still staying with what the notes say.",
                            dataCaption:
                                "A shortened view of the reply, with one of the sources.",
                            payload: `{ "docs_indexed": 15, "sources": [{"source": "rag-notes.md", "content": "The pipeline has three stages..."}] }`,
                        },
                    ],
                },
                {
                    label: "Volumes vs Bind Mounts (Grounding Guardrail)",
                    chipLabel: "Volumes",
                    fields: [
                        {
                            label: "Curriculum Question",
                            value: "What is the difference between bind mounts and named volumes?",
                        },
                    ],
                    metrics: [
                        { k: "Chunks stored", v: "15 chunks" },
                        { k: "Best source", v: "compose-and-volumes.md::3" },
                        { k: "In the notes?", v: "Volumes ✓ / Bind Mounts ✗" },
                        { k: "Guard rule", v: "Active (ONLY context)" },
                    ],
                    output:
                        "📚 ScalerGPT Answer:\nBased on the provided notes, volumes provide persistent storage outside the container lifecycle so data survives `docker compose down` (unless deleted with `docker compose down -v`). However, the provided context does not mention bind mounts, so I don't know the difference between bind mounts and named volumes from these notes alone.\n\n🗂️ Retrieved ChromaDB Source:\n• [compose-and-volumes.md] \"Volumes provide persistent storage. Containers are disposable and lose everything written to their filesystem when removed. A volume lives outside the container lifecycle...\"",
                    steps: [
                        {
                            title: "Ask a question",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You pick <strong>Volumes</strong>, which asks: <code>What is the difference between bind mounts and named volumes?</code> The notes explain volumes but never mention bind mounts.",
                            why:
                                "A question the notes only half cover tests whether the assistant admits a gap or fills it from what the model already knows.",
                            dataCaption:
                                "The question the page sends.",
                            payload: `{ "question": "What is the difference between bind mounts and named volumes?" }`,
                        },
                        {
                            title: "Connect to ChromaDB",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The app connects to the <code>notes</code> collection, which already holds 15 chunks.",
                            why:
                                "Nothing needs to be loaded or converted again before searching.",
                            dataCaption:
                                "The chunk count: 15.",
                            payload: `collection.count()  # -> 15`,
                        },
                        {
                            title: "Find matching chunks",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what:
                                "ChromaDB returns the paragraph about persistent volumes from <code>compose-and-volumes.md</code>, along with two paragraphs about Docker Compose. A volume is storage that outlives a container.",
                            why:
                                "A search always returns the closest chunks it has, even when they do not cover everything you asked.",
                            dataCaption:
                                "The best match. It talks about volumes and says nothing about bind mounts.",
                            payload: `# compose-and-volumes.md::3
"Volumes provide persistent storage. Containers are disposable and lose everything written to their filesystem when removed. A volume lives outside the container lifecycle, so data survives docker compose down..."`,
                        },
                        {
                            title: "Stick to the notes",
                            uiState: "processing",
                            statusText: "Telling the model to use only the found notes…",
                            nodeStates: ["done", "done", "done", "warn", "active"],
                            nodeSubs: { 3: "the notes found say nothing about bind mounts" },
                            what:
                                "The system prompt tells the model: <code>Answer using ONLY the context below. If the context does not contain the answer, say you don't know</code>. The chunks say nothing about bind mounts, so GPT-5.4 mini is steered away from inventing details.",
                            why:
                                "Without this rule the model could answer from its training, and you could not tell which parts came from your notes.",
                            dataCaption:
                                "The instructions given to the model. The found chunks are inserted where context appears.",
                            payload: `system_prompt = (
  "You are ScalerGPT, a helpful teaching assistant. "
  "Answer the user's question using ONLY the context below. "
  "If the context does not contain the answer, say you don't know.\\n\\n"
  f"CONTEXT:\\n{context}"
)`,
                        },
                        {
                            title: "Answer from the notes",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The model explains persistent volumes from <code>compose-and-volumes.md</code> and says plainly that the notes do not mention bind mounts.",
                            why:
                                "An honest partial answer is more useful than a confident guess. The attached source lets you see why it answered this way.",
                            dataCaption:
                                "A shortened view of the reply. Read the second sentence of the answer.",
                            payload: `{
  "answer": "Based on the provided notes, volumes provide persistent storage... However, the provided context does not mention bind mounts...",
  "sources": [{"source": "compose-and-volumes.md", "content": "Volumes provide persistent storage..."}]
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/02_chromadb.py",
            code: `def _get_collection():
    # Connect to Chroma container (HttpClient) or fallback in-memory EphemeralClient
    client = chromadb.HttpClient(host=CHROMA_HOST, port=8000) if CHROMA_HOST else chromadb.EphemeralClient()
    openai_ef = embedding_functions.OpenAIEmbeddingFunction(api_key=API_KEY, model_name="text-embedding-3-small")
    collection = client.get_or_create_collection(name="notes", embedding_function=openai_ef)

    if collection.count() == 0:
        for path in sorted(DOCS_DIR.glob("*.md")):
            chunks = [c.strip() for c in path.read_text().split("\\n\\n") if len(c.strip()) > 40]
            collection.upsert(
                ids=[f"{path.name}::{i}" for i in range(len(chunks))],
                documents=chunks,
                metadatas=[{"source": path.name} for _ in chunks],
            )
    return collection`,
            takeaways: [
                "<strong>One code, two setups.</strong> The app talks to a ChromaDB server when one is configured, as in Docker Compose, and otherwise keeps the data in memory.",
                "<strong>Give every chunk an ID and a source.</strong> IDs like <code>docker-basics.md::4</code> avoid duplicate copies, and the file name lets each answer show where it came from.",
                "<strong>Tell the model to stick to the notes.</strong> The instructions ask it to say when something, like bind mounts here, is not in the notes instead of filling the gap.",
            ],
        },
        {
            id: "redis",
            number: "03",
            title: "🤖 DeskBuddy Redis Agent",
            concept:
                "Stateful OpenAI tool-calling agent (calculator + get_datetime) with bounded 5-lap execution loop and Redis list persistence (history:{session_id}) with automatic in-memory fallback.",
            summary:
                "You chat with an assistant that can use tools and remembers the conversation. An agent like this lets the AI model ask for a calculator or a clock, then answer. The memory is kept in Redis, a fast data store.",
            watchFor:
                "Step 5. The whole exchange, tool results included, is saved, so the next example can build on it. Run the examples in order.",
            endpoint: "POST /api/redis",
            explainerHref: "explanation/redis.html",
            actionLabel: "Send to DeskBuddy",
            busyLabel: "DeskBuddy is working…",
            nodes: [
                { name: "Message", sub: "your new message and a session ID that names the chat" },
                { name: "Redis memory", sub: "loads the earlier messages saved under history:demo" },
                { name: "Agent loop", sub: "asks the model again and again, at most 5 times, until it answers" },
                { name: "Tools", sub: "a calculator and a clock that the app runs for the model" },
                { name: "Save", sub: "writes the full conversation back to Redis" },
            ],
            scenarios: [
                {
                    label: "Step 1: Math & Clock (2 Parallel Tools)",
                    chipLabel: "1. Math and time",
                    fields: [
                        { label: "Session ID", value: "demo (0 stored messages before turn)" },
                        { label: "User Message", value: "What is 23*47, and what time is it right now?" },
                    ],
                    metrics: [
                        { k: "Stored under", v: "history:demo" },
                        { k: "Tools used", v: "calculator + get_datetime" },
                        { k: "Model rounds", v: "2 / 5 max laps" },
                        { k: "Messages saved", v: "5 messages saved" },
                    ],
                    output:
                        "🤖 DeskBuddy:\n23 × 47 equals 1,081, and the current date and time is 2026-10-19T14:32:10.\n\n🔧 Tool Calls Trace (2):\n1. calculator({\"expression\": \"23*47\"}) -> {\"result\": 1081}\n2. get_datetime({}) -> {\"now\": \"2026-10-19T14:32:10\"}\n\n🗄️ Storage: redis (history:demo · 5 messages persisted)",
                    steps: [
                        {
                            title: "Send a message",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You click <strong>1. Math and time</strong>, which asks: <code>What is 23*47, and what time is it right now?</code> The page sends only this message and the session ID <code>demo</code>, a name for this chat.",
                            why:
                                "The page does not send the chat history. The server keeps it, so requests stay small and any copy of the server can continue the chat.",
                            dataCaption:
                                "The request: the session ID, your message, and reset_session set to false, meaning keep the memory.",
                            payload: `POST /api/redis
{
  "session_id": "demo",
  "message": "What is 23*47, and what time is it right now?",
  "reset_session": false
}`,
                        },
                        {
                            title: "Load the memory",
                            uiState: "submitting",
                            buttonText: "Loading the chat memory…",
                            statusText: "Loading the saved chat from Redis…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The app looks up <code>history:demo</code> in Redis, a fast data store that runs beside the app. It is empty, because this is the first message. The app then adds your message to the list. If Redis does not answer within 1.5 seconds, the app uses its own memory instead.",
                            why:
                                "The AI model remembers nothing between calls. Any earlier conversation must be loaded and sent to it each time.",
                            dataCaption:
                                "The Redis command that reads the saved list, its empty result, and the list after adding your message.",
                            payload: `# Redis command:
LRANGE history:demo 0 -1   # -> [] (0 prior messages)
# Appended in memory:
history = [{"role": "user", "content": "What is 23*47, and what time is it right now?"}]`,
                        },
                        {
                            title: "Model asks for tools",
                            uiState: "processing",
                            statusText: "Round 1 of 5: the model asks for two tools…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "The app sends the chat to <code>gpt-5.4-mini</code> with a description of two tools. The model does not run them itself. It replies with a tool call, a request to run one, and here it asks for both: <code>calculator</code> and <code>get_datetime</code>. This is round 1 of at most 5.",
                            why:
                                "A model cannot read a clock and can get arithmetic wrong. Asking for a tool gets a real value instead of a guess.",
                            dataCaption:
                                "The two tool calls the model sent back, with the input for each.",
                            payload: `msg.tool_calls = [
  {"id": "call_calc_1", "function": {"name": "calculator",   "arguments": "{\\"expression\\": \\"23*47\\"}"}},
  {"id": "call_time_2", "function": {"name": "get_datetime", "arguments": "{}"}}
]`,
                        },
                        {
                            title: "Run the tools",
                            uiState: "processing",
                            statusText: "Running the calculator and reading the clock…",
                            nodeStates: ["done", "done", "active", "tool", "idle"],
                            nodeSubs: { 3: "calculating 23*47 and reading the time" },
                            what:
                                "The app's Python code does the work. The calculator evaluates <code>23*47</code> and gets <code>1081</code>, and the clock reads the server's time. Both results are added to the chat as messages with the role <code>tool</code>.",
                            why:
                                "The calculator runs the text it is given as code. It switches off Python's built-in functions, such as <code>open</code>, to limit what that code can do.",
                            dataCaption:
                                "A record of each tool that ran: its name, its input and its result.",
                            payload: `tool_calls_trace = [
  {"tool": "calculator",   "args": {"expression": "23*47"}, "result": {"result": 1081}},
  {"tool": "get_datetime", "args": {},                      "result": {"now": "2026-10-19T14:32:10"}}
]`,
                        },
                        {
                            title: "Answer and save",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "The app asks the model again. This time it asks for no tools and writes the answer, so the loop ends. The app saves all 5 messages to Redis: yours, the tool request, two tool results and the answer.",
                            why:
                                "Saving the tool requests and results, not only the answer, lets later turns look back at what was actually calculated.",
                            dataCaption:
                                "The Redis commands that replace the old list with the 5 new messages.",
                            payload: `# Persisted in Redis list "history:demo" (5 messages):
DEL history:demo
RPUSH history:demo '{"role":"user","content":"What is 23*47, and what time is it right now?"}'
RPUSH history:demo '{"role":"assistant","tool_calls":[...]}'
RPUSH history:demo '{"role":"tool","tool_call_id":"call_calc_1","content":"{\\"result\\": 1081}"}'
RPUSH history:demo '{"role":"tool","tool_call_id":"call_time_2","content":"{\\"now\\": \\"2026-10-19T14:32:10\\"}"}'
RPUSH history:demo '{"role":"assistant","content":"23 × 47 equals 1,081, and the current date and time is 2026-10-19T14:32:10."}'`,
                        },
                    ],
                },
                {
                    label: "Step 2: Recall & Multiply (Session Memory + Tool)",
                    chipLabel: "2. Reuse result",
                    fields: [
                        { label: "Session ID", value: "demo (5 prior messages loaded from Redis)" },
                        { label: "User Message", value: "Now multiply that previous result by 2." },
                    ],
                    metrics: [
                        { k: "Loaded first", v: "5 prior messages" },
                        { k: "\"That\" meant", v: "'previous result' -> 1081" },
                        { k: "Tool used", v: "calculator('1081*2') -> 2162" },
                        { k: "Messages saved", v: "9 messages saved" },
                    ],
                    output:
                        "🤖 DeskBuddy:\nMultiplying the previous result (1,081) by 2 gives 2,162.\n\n🔧 Tool Calls Trace (1):\n1. calculator({\"expression\": \"1081*2\"}) -> {\"result\": 2162}\n\n🗄️ Storage: redis (history:demo · 9 messages persisted)",
                    steps: [
                        {
                            title: "Send a message",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You click <strong>2. Reuse result</strong>, which asks: <code>Now multiply that previous result by 2.</code> The request carries only the session ID <code>demo</code> and this sentence.",
                            why:
                                "The sentence does not say which result. Only the saved conversation can answer that, so this tests the memory.",
                            dataCaption:
                                "The request: no chat history, just the session ID and the new sentence.",
                            payload: `POST /api/redis
{
  "session_id": "demo",
  "message": "Now multiply that previous result by 2."
}`,
                        },
                        {
                            title: "Load the memory",
                            uiState: "submitting",
                            buttonText: "Loading the chat memory…",
                            statusText: "Loading 5 saved messages from Redis…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The app reads the 5 messages saved last time from <code>history:demo</code> in Redis, a fast data store. They include the result <code>1081</code>. It adds your new message as number 6.",
                            why:
                                "Because the chat lives in Redis, even a different copy of the server could handle this turn with the full conversation.",
                            dataCaption:
                                "The code that reads the saved messages and adds the new one.",
                            payload: `history = [json.loads(m) for m in r.lrange("history:demo", 0, -1)]  # 5 msgs
history.append({"role": "user", "content": "Now multiply that previous result by 2."})`,
                        },
                        {
                            title: "Model asks for tools",
                            uiState: "processing",
                            statusText: "Using the saved 1081 and asking for the calculator…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what:
                                "Reading the history, <code>gpt-5.4-mini</code> works out that <em>that previous result</em> means <code>1081</code>. It replies with a tool call, a request for the app to run the <code>calculator</code> on <code>1081*2</code>.",
                            why:
                                "The memory supplies the missing number, and the calculator makes sure the arithmetic is exact.",
                            dataCaption:
                                "The tool call: the calculator with the expression 1081*2.",
                            payload: `msg.tool_calls = [{
  "id": "call_calc_3",
  "function": {"name": "calculator", "arguments": "{\\"expression\\": \\"1081*2\\"}"}
}]`,
                        },
                        {
                            title: "Run the tools",
                            uiState: "processing",
                            statusText: "Calculating 1081 * 2…",
                            nodeStates: ["done", "done", "active", "tool", "idle"],
                            nodeSubs: { 3: "calculating 1081 * 2 = 2162" },
                            what:
                                "Python calculates <code>2162</code> and adds it to the chat as a <code>tool</code> message.",
                            why:
                                "The model sees the result on its next round and can put it into a sentence.",
                            dataCaption:
                                "The tool message that is added, holding the result.",
                            payload: `{"role": "tool", "tool_call_id": "call_calc_3", "content": "{\\"result\\": 2162}"}`,
                        },
                        {
                            title: "Answer and save",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what:
                                "In round 2 the model writes the final answer. The app then saves the updated chat, now <code>9</code> messages, to <code>history:demo</code>.",
                            why:
                                "Each turn builds on the one before. The saved list now holds two complete exchanges, tools included.",
                            dataCaption:
                                "The reply: the answer, the tool used, 9 stored messages and Redis as the storage.",
                            payload: `{
  "session_id": "demo",
  "answer": "Multiplying the previous result (1,081) by 2 gives 2,162.",
  "tool_calls": [{"tool": "calculator", "args": {"expression": "1081*2"}, "result": {"result": 2162}}],
  "stored_messages_count": 9,
  "storage_backend": "redis"
}`,
                        },
                    ],
                },
                {
                    label: "Step 3: History Check (Pure Memory Recall)",
                    chipLabel: "3. What was first?",
                    fields: [
                        { label: "Session ID", value: "demo (9 prior messages loaded from Redis)" },
                        { label: "User Message", value: "What did we calculate first?" },
                    ],
                    metrics: [
                        { k: "Loaded first", v: "9 prior messages" },
                        { k: "Tools used", v: "0 (Answered from memory)" },
                        { k: "Model rounds", v: "1 / 5 max laps" },
                        { k: "Messages saved", v: "11 messages saved" },
                    ],
                    output:
                        "🤖 DeskBuddy:\nFirst, we calculated 23 * 47, which gave 1,081 (and also checked the current date and time).\n\n🔧 Tool Calls Trace (0):\n• None — answered directly from Redis session history in 1 lap\n\n🗄️ Storage: redis (history:demo · 11 messages persisted)",
                    steps: [
                        {
                            title: "Send a message",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what:
                                "You click <strong>3. What was first?</strong>, which asks: <code>What did we calculate first?</code>",
                            why:
                                "The latest calculation was <code>1081*2</code>. To answer, the assistant has to remember further back, to the first turn.",
                            dataCaption:
                                "The request: the session ID and the question.",
                            payload: `{ "session_id": "demo", "message": "What did we calculate first?" }`,
                        },
                        {
                            title: "Load the memory",
                            uiState: "submitting",
                            buttonText: "Loading the chat memory…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what:
                                "The app reads all 9 saved messages from the two earlier turns out of Redis, a fast data store, and adds your question.",
                            why:
                                "The loaded list includes every tool request and result, so the first calculation is still there.",
                            dataCaption:
                                "The message count: 9 saved plus your new one makes 10.",
                            payload: `len(history)  # 9 prior messages + 1 new user message = 10`,
                        },
                        {
                            title: "Answer without tools",
                            uiState: "processing",
                            statusText: "No tool needed, so the loop ends after round 1…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            nodeSubs: { 3: "no tools used" },
                            what:
                                "The model sees <code>23*47</code> and its result <code>1081</code> near the top of the history. It answers directly in round 1 without asking for a tool, so the loop ends at once.",
                            why:
                                "Tools are optional. The model asks for one only when it needs something the conversation does not already contain.",
                            dataCaption:
                                "The check in the code: with no tool call, the loop stops.",
                            payload: `if not msg.tool_calls:
    break  # Exits on Lap 1 of 5!`,
                        },
                        {
                            title: "Save the memory",
                            uiState: "processing",
                            statusText: "Saving 11 messages to Redis…",
                            nodeStates: ["done", "done", "done", "idle", "active"],
                            nodeSubs: { 3: "skipped, no tool was asked for" },
                            what:
                                "The app adds your question and the answer and saves the list of 11 messages back to Redis. The <strong>Reset Session</strong> option deletes <code>history:demo</code> when you want to start fresh.",
                            why:
                                "If the new turn were not saved, the next question could not refer to it.",
                            dataCaption:
                                "The code that replaces the saved list with all 11 messages.",
                            payload: `r.delete("history:demo")
for m in history:  # 11 messages
    r.rpush("history:demo", json.dumps(m))`,
                        },
                        {
                            title: "Show the answer",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "idle", "done"],
                            nodeSubs: { 3: "skipped, answered from memory" },
                            what:
                                "DeskBuddy says the first calculation was <code>23 * 47</code>, which gave <code>1,081</code>, and that it also checked the date and time. The tool list in the reply is empty.",
                            why:
                                "Across three turns you have seen an agent use tools, reuse an earlier result and recall from memory alone.",
                            dataCaption:
                                "The reply: tool_calls is empty and 11 messages are stored.",
                            payload: `{
  "session_id": "demo",
  "answer": "First, we calculated 23 * 47, which gave 1,081 (and also checked the current date and time).",
  "tool_calls": [],
  "stored_messages_count": 11,
  "storage_backend": "redis"
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/03_redis.py",
            code: `def _load_history(session_id: str) -> tuple[list[dict], str]:
    key = f"history:{session_id}"
    r = _get_redis()
    if r is not None:
        return [json.loads(m) for m in r.lrange(key, 0, -1)], "redis"
    return list(_fallback_memory.get(key, [])), "in-memory (redis fallback)"

def run_redis_agent(session_id: str = "demo", message: str = "", reset_session: bool = False) -> dict:
    history, backend = _load_history(session_id)
    history.append({"role": "user", "content": message})

    # Bounded agent loop (max 5 laps safety fuse: Think -> Act -> Observe)
    tool_calls_trace = []
    for _ in range(5):
        msg = llm.chat.completions.create(model=model, messages=history, tools=TOOL_DEFS).choices[0].message
        if not msg.tool_calls:
            break
        history.append(msg.model_dump(exclude_none=True))
        for tc in msg.tool_calls:
            args = json.loads(tc.function.arguments)
            result = call_tool(tc.function.name, args)
            tool_calls_trace.append({"tool": tc.function.name, "args": args, "result": result})
            history.append({"role": "tool", "tool_call_id": tc.id, "content": json.dumps(result)})

    answer = (msg.content if msg else "") or ""
    history.append({"role": "assistant", "content": answer})
    _save_history(session_id, history)
    return {"answer": answer, "tool_calls": tool_calls_trace, "stored_messages_count": len(history), "storage_backend": backend}`,
            takeaways: [
                "<strong>Keep the memory outside the app.</strong> Messages stored in Redis under <code>history:{session_id}</code> can be read by any copy of the web server.",
                "<strong>Have a backup plan.</strong> If Redis does not answer within 1.5 seconds, the app keeps the chat in its own memory, so it still runs.",
                "<strong>Limit the agent loop.</strong> <code>for _ in range(5):</code> means the model can be asked at most 5 times per message, which stops runaway loops and costs.",
            ],
        },
    ],
};
