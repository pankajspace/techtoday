/* ==========================================================================
   03-ai-rag-chroma — Interactive Animated Demo Walkthrough Data
   Covers: 1) Text Chunking  2) Semantic Embeddings  3) Vector RAG QA
   ========================================================================== */

window.PROJECT_WALKTHROUGH = {
    id: "03-ai-rag-chroma",
    icon: "📚",
    title: "AI RAG & Chroma",
    tagline: "Three demos: cut a document into small pieces, compare what two sentences mean, and have an AI model answer from a paragraph you give it.",
    docLink: {
        href: "theory/rag-embeddings.html",
        label: "📖 Theory guide: RAG and embeddings",
    },
    demos: [
        {
            id: "chunking",
            number: "01",
            title: "✂️ Text Chunking",
            concept:
                "RecursiveCharacterTextSplitter breaking documents along natural hierarchy boundaries (\\n\\n -> \\n -> ' ' -> '') with sliding-window overlap.",
            summary:
                "The app cuts a long text into smaller pieces, called chunks, that a search system can handle one at a time. You choose how big each chunk may be and how much text neighbouring chunks share.",
            watchFor:
                "Step 4. The end of one chunk appears again at the start of the next. This shared text is called the overlap.",
            endpoint: "POST /api/chunk",
            explainerHref: "explanation/chunking.html",
            actionLabel: "Split into Chunks",
            busyLabel: "Splitting the text into chunks…",
            nodes: [
                { name: "Browser", sub: "the page where you enter the text, chunk size and overlap" },
                { name: "Flask server", sub: "reads the two numbers and checks that there is text" },
                { name: "Splitter", sub: "cuts at paragraph breaks first, then line breaks, then spaces" },
                { name: "Overlap", sub: "repeats some text so a cut does not lose the context" },
                { name: "Chunks", sub: "the list of pieces and how many there are" },
            ],
            scenarios: [
                {
                    label: "RAG & Chunking (250 / 40)",
                    chipLabel: "RAG & Chunking",
                    options: [
                        { label: "Chunk Size", value: "250 chars" },
                        { label: "Overlap", value: "40 chars" },
                    ],
                    fields: [
                        {
                            label: "Document Input (447 chars)",
                            value:
                                "Retrieval-Augmented Generation (RAG) combines search retrieval with generative AI models. Before documents can be searched efficiently, they must be broken down into smaller pieces. This process is called chunking. RecursiveCharacterTextSplitter splits documents on paragraph breaks, line breaks, and spaces to keep semantically related sentences together. Chunk overlap ensures that context across boundaries is not lost between adjacent chunks.",
                        },
                    ],
                    metrics: [
                        { k: "Text length", v: "447 chars" },
                        { k: "Size / overlap", v: "250 / 40 chars" },
                        { k: "Chunks made", v: "3 chunks" },
                        { k: "Cost", v: "0 tokens (CPU <2 ms)" },
                    ],
                    output:
                        "✂️ Split document into 3 chunks (size 250, overlap 40):\n\n[Chunk 1 · 214 chars] \"Retrieval-Augmented Generation (RAG) combines search retrieval with generative AI models. Before documents can be searched efficiently, they must be broken down into smaller pieces. This process is called chunking.\"\n\n[Chunk 2 · 174 chars · 32-char overlap] \"This process is called chunking. RecursiveCharacterTextSplitter splits documents on paragraph breaks, line breaks, and spaces to keep semantically related sentences together.\"\n\n[Chunk 3 · 117 chars · 27-char overlap] \"related sentences together. Chunk overlap ensures that context across boundaries is not lost between adjacent chunks.\"",
                    steps: [
                        {
                            title: "Set size and overlap",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You pick a chunk size of <code>250</code> characters and an overlap of <code>40</code>, using the <strong>RAG &amp; Chunking</strong> passage of 447 characters. A chunk is one piece of the text. The overlap is the text that two neighbouring chunks share.",
                            why: "The size limits how long each piece can be. The overlap lowers the risk of cutting an idea in half with nothing to connect the halves.",
                            dataCaption:
                                "The three values the splitter will work with: chunk size, overlap and the length of the text.",
                            payload: `{
  "chunk_size": 250,
  "chunk_overlap": 40,
  "text_length": 447
}`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            buttonText: "Sending the text…",
                            statusText: "Sending the text, chunk size and overlap to the server…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends the text and both numbers to the app's server at <code>POST /api/chunk</code>. The server is built with Flask, a Python web framework. It reads the numbers as whole numbers, checks that the text is not empty, and calls <code>mod_chunk.chunk_text()</code>.",
                            why: "Splitting is ordinary text processing on the app's own server. No AI model is called, so this step costs nothing.",
                            dataCaption:
                                "The request the browser sends, with the text cut short here.",
                            payload: `POST /api/chunk HTTP/1.1
Content-Type: application/json

{
  "text": "Retrieval-Augmented Generation (RAG) combines search retrieval...",
  "chunk_size": 250,
  "chunk_overlap": 40
}`,
                        },
                        {
                            title: "Find where to cut",
                            uiState: "processing",
                            statusText: "Looking for paragraph breaks, then line breaks, then spaces…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "A tool called <code>RecursiveCharacterTextSplitter</code> looks for a place to cut. It tries paragraph breaks first, then line breaks, then spaces, and cuts inside a word only as a last resort. This passage is one paragraph on one line, so it cuts at spaces.",
                            why: "Cutting every 250 characters exactly could break words in half. Cutting at a natural break keeps each piece readable.",
                            dataCaption:
                                "The Python lines that set up the splitter. The last comment says why this text is cut at spaces.",
                            payload: `splitter = RecursiveCharacterTextSplitter(
    chunk_size=250,
    chunk_overlap=40,
    # default separators: ["\\n\\n", "\\n", " ", ""]
)
# No '\\n\\n' or '\\n' in single paragraph -> splits cleanly on word spaces " "`,
                        },
                        {
                            title: "Add the overlap",
                            uiState: "processing",
                            statusText: "Filling chunks up to 250 characters, sharing up to 40…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The splitter fills each chunk with words, up to 250 characters, and repeats a few at the start of the next one. Here <code>This process is called chunking.</code> ends chunk 1 and also begins chunk 2. Chunks 2 and 3 share a phrase too.",
                            why: "A later search may match either chunk, and both contain the sentence around the cut. That way the connection between the two pieces is not lost.",
                            dataCaption:
                                "The three chunks, shortened. The rows of ^ marks show the text that two neighbours share: 32 and 27 characters.",
                            payload: `Chunk 1 (214c): "...broken down into smaller pieces. This process is called chunking."
                                                    ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ (32c shared!)
Chunk 2 (174c): "This process is called chunking. RecursiveCharacterTextSplitter splits... related sentences together."
                                                                                           ^^^^^^^^^^^^^^^^^^^^^^^^^^^ (27c shared!)
Chunk 3 (117c): "related sentences together. Chunk overlap ensures that context across boundaries is not lost..."`,
                        },
                        {
                            title: "Show the chunks",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The server sends back the number of chunks and the list of chunks. The page shows each one with its number.",
                            why: "Chunks of this size are ready to be turned into embeddings, which are lists of numbers that stand for meaning. The next demo shows how that works.",
                            dataCaption:
                                "The JSON answer, a standard text format for data: 3 chunks, with each chunk's text cut short.",
                            payload: `{
  "total_chunks": 3,
  "chunk_size": 250,
  "chunk_overlap": 40,
  "chunks": ["Retrieval-Augmented Generation...", "This process is called chunking...", "related sentences together..."]
}`,
                        },
                    ],
                },
                {
                    label: "AI Agents — Tight Chunks (150 / 20)",
                    chipLabel: "AI Agents (150/20)",
                    options: [
                        { label: "Chunk Size", value: "150 chars" },
                        { label: "Overlap", value: "20 chars" },
                    ],
                    fields: [
                        {
                            label: "Document Input (376 chars)",
                            value:
                                "Autonomous AI agents combine large language models with planning, memory, and external tools to accomplish multi-step objectives without constant human guidance. They observe their environment, reason about next actions, call external APIs, and iteratively refine their outputs. Memory allows them to remember past interactions and user preferences across conversation turns.",
                        },
                    ],
                    metrics: [
                        { k: "Text length", v: "376 chars" },
                        { k: "Size / overlap", v: "150 / 20 chars" },
                        { k: "Chunks made", v: "3 tight chunks" },
                        { k: "Chunk style", v: "High precision" },
                    ],
                    output:
                        "✂️ Split document into 3 chunks (size 150, overlap 20):\n\n[Chunk 1 · 144 chars] \"Autonomous AI agents combine large language models with planning, memory, and external tools to accomplish multi-step objectives without\"\n\n[Chunk 2 · 148 chars · 19-char overlap] \"objectives without constant human guidance. They observe their environment, reason about next actions, call external APIs, and iteratively refine\"\n\n[Chunk 3 · 119 chars · 18-char overlap] \"iteratively refine their outputs. Memory allows them to remember past interactions and user preferences across conversation turns.\"",
                    steps: [
                        {
                            title: "Set size and overlap",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You switch to the <strong>AI Agents</strong> passage and lower the chunk size to <code>150</code> characters and the overlap to <code>20</code>. A chunk is one piece of the text, and the overlap is what neighbouring chunks share.",
                            why: "Small chunks make it easier to find one exact fact. Chunks that are too small can split an explanation that needs several sentences.",
                            dataCaption:
                                "The new settings and the name of the example.",
                            payload: `{ "chunk_size": 150, "chunk_overlap": 20, "preset": "AI Agents" }`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            buttonText: "Sending the text…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The server, built with the Python web framework Flask, passes the text to <code>chunk_text()</code> with a size of <code>150</code> and an overlap of <code>20</code>.",
                            why: "Both numbers are chosen per request. You can try settings here before preparing a large set of documents.",
                            dataCaption:
                                "The function call with the new settings.",
                            payload: `chunk_text(text, chunk_size=150, chunk_overlap=20)`,
                        },
                        {
                            title: "Find where to cut",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The first sentence is longer than the 150 characters allowed in one chunk. There are no paragraph or line breaks to use, so the splitter cuts between words. The first chunk ends after <code>without</code>.",
                            why: "When a sentence does not fit, the splitter still keeps every word whole. It moves to a finer break only as far as it has to.",
                            dataCaption:
                                "Two notes on the first cut: the sentence is over the limit, and chunk 1 is 144 characters long.",
                            payload: `# Sentence 1 is 161 chars > 150 limit:
# Fallback to " " separator cuts cleanly after "without" (144 chars)`,
                        },
                        {
                            title: "Add the overlap",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The splitter repeats a two-word phrase across each cut. <code>objectives without</code> links chunks 1 and 2, and <code>iteratively refine</code> links chunks 2 and 3.",
                            why: "Even when a sentence is cut in two, the repeated words show how the two parts join.",
                            dataCaption:
                                "The shared phrases and their sizes. Both fit within the limit of 20 characters.",
                            payload: `Overlap 1->2: "objectives without" (18 chars <= 20)
Overlap 2->3: "iteratively refine" (18 chars <= 20)`,
                        },
                        {
                            title: "Show the chunks",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The page shows all three chunks with the number of characters in each.",
                            why: "Smaller chunks each cover less ground, so a search can be more focused. The cost is that each one carries less of the surrounding paragraph.",
                            dataCaption:
                                "A summary of the answer: the number of chunks and the settings used.",
                            payload: `{ "total_chunks": 3, "chunk_size": 150, "chunk_overlap": 20 }`,
                        },
                    ],
                },
                {
                    label: "Wide Context Window (400 / 80)",
                    chipLabel: "Wide (400/80)",
                    options: [
                        { label: "Chunk Size", value: "400 chars" },
                        { label: "Overlap", value: "80 chars" },
                    ],
                    fields: [
                        {
                            label: "Document Input (447 chars)",
                            value:
                                "Retrieval-Augmented Generation (RAG) combines search retrieval with generative AI models. Before documents can be searched efficiently, they must be broken down into smaller pieces. This process is called chunking. RecursiveCharacterTextSplitter splits documents on paragraph breaks, line breaks, and spaces to keep semantically related sentences together. Chunk overlap ensures that context across boundaries is not lost between adjacent chunks.",
                        },
                    ],
                    metrics: [
                        { k: "Text length", v: "447 chars" },
                        { k: "Size / overlap", v: "400 / 80 chars" },
                        { k: "Chunks made", v: "2 wide chunks" },
                        { k: "Chunk style", v: "Broad context" },
                    ],
                    output:
                        "✂️ Split document into 2 chunks (size 400, overlap 80):\n\n[Chunk 1 · 356 chars] \"Retrieval-Augmented Generation (RAG) combines search retrieval with generative AI models. Before documents can be searched efficiently, they must be broken down into smaller pieces. This process is called chunking. RecursiveCharacterTextSplitter splits documents on paragraph breaks, line breaks, and spaces to keep semantically related sentences together.\"\n\n[Chunk 2 · 162 chars · 72-char overlap] \" breaks, line breaks, and spaces to keep semantically related sentences together. Chunk overlap ensures that context across boundaries is not lost between adjacent chunks.\"",
                    steps: [
                        {
                            title: "Set size and overlap",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You raise the chunk size to <code>400</code> characters and the overlap to <code>80</code>, on the same 447-character RAG passage as the first example. A chunk is one piece of the text, and the overlap is what neighbouring chunks share.",
                            why: "Large chunks can keep an explanation that runs over several sentences together in one piece.",
                            dataCaption:
                                "The two new settings.",
                            payload: `{ "chunk_size": 400, "chunk_overlap": 80 }`,
                        },
                        {
                            title: "Send it to the server",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The server, built with the Python web framework Flask, checks the request and calls <code>chunk_text(text, 400, 80)</code>.",
                            why: "Only the two numbers differ from the first example. Any change in the result comes from them.",
                            dataCaption:
                                "The request in short: where it goes and the settings it carries.",
                            payload: `POST /api/chunk -> size=400, overlap=80`,
                        },
                        {
                            title: "Find where to cut",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The first four sentences take 356 characters, which fits under 400. Adding the fifth sentence would make 447, which is too long. So chunk 1 ends after the fourth sentence.",
                            why: "Larger chunks mean fewer pieces to store in ChromaDB, a database that searches by meaning.",
                            dataCaption:
                                "The length of chunk 1 and what it holds.",
                            payload: `Chunk 1 length = 356 chars (4 complete sentences)`,
                        },
                        {
                            title: "Add the overlap",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "Chunk 2 starts with the last 72 characters of chunk 1 and then adds the fifth sentence.",
                            why: "An overlap of 80 out of 400 is 20%, a common starting point in real search systems.",
                            dataCaption:
                                "The text that both chunks contain.",
                            payload: `Overlap = "breaks, line breaks, and spaces to keep semantically related sentences together."`,
                        },
                        {
                            title: "Show the chunks",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The page shows the two chunks, each larger than in the other examples.",
                            why: "This is the trade-off in chunk size: large chunks keep more context, but a search can point less precisely to one fact.",
                            dataCaption:
                                "A summary of the answer: the number of chunks and the settings used.",
                            payload: `{ "total_chunks": 2, "chunk_size": 400, "chunk_overlap": 80 }`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/01_chunking.py",
            code: `from langchain_text_splitters import RecursiveCharacterTextSplitter

def chunk_text(text: str, chunk_size: int = 250, chunk_overlap: int = 40) -> list[str]:
    # Tries paragraph breaks (\\n\\n), then lines (\\n), then spaces (' '),
    # keeping semantically related sentences together under chunk_size.
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,        # target max characters per chunk
        chunk_overlap=chunk_overlap,  # shared boundary characters (context glue)
    )
    return splitter.split_text(text)`,
            takeaways: [
                "<strong>Cut at natural breaks.</strong> <code>RecursiveCharacterTextSplitter</code> tries paragraphs, lines and spaces before it ever cuts inside a word.",
                "<strong>Let neighbouring chunks share text.</strong> An overlap of about 15 to 20% helps a fact that sits on a cut to be found in a single chunk.",
                "<strong>Chunk size is a trade-off.</strong> Small chunks make search more precise, while large chunks give the AI model more surrounding text.",
            ],
        },
        {
            id: "embedding",
            number: "02",
            title: "📐 Meaning as Numbers",
            concept:
                "Local 384-dimensional dense sentence embeddings (SentenceTransformer 'all-MiniLM-L6-v2') scored via cosine similarity dot(v1, v2) / (||v1|| * ||v2||).",
            summary:
                "The app turns two sentences into lists of numbers, called embeddings, that stand for their meaning. It then compares the lists to score how similar the two sentences are.",
            watchFor:
                "Step 4. One score shows how close the meanings are. Try all the examples and see how much the score changes.",
            endpoint: "POST /api/embedding",
            explainerHref: "explanation/embedding.html",
            actionLabel: "Compute Similarity",
            busyLabel: "Comparing the two sentences…",
            nodes: [
                { name: "Sentences", sub: "the two boxes where you type the texts" },
                { name: "Flask server", sub: "checks that both texts are there" },
                { name: "Model", sub: "all-MiniLM-L6-v2, which turns each text into 384 numbers" },
                { name: "Similarity", sub: "measures how closely the two lists of numbers point the same way" },
                { name: "Score", sub: "the similarity score and the first five numbers of each list" },
            ],
            scenarios: [
                {
                    label: "Cat vs Kitten (High Similarity)",
                    chipLabel: "Cat and kitten",
                    fields: [
                        { label: "First Text (text1)", value: "A cat is sleeping on the couch" },
                        { label: "Second Text (text2)", value: "A kitten is napping on the sofa" },
                    ],
                    metrics: [
                        { k: "Similarity score", v: "0.8412 (High Match)" },
                        { k: "Shared key words", v: "0 (cat!=kitten, couch!=sofa)" },
                        { k: "Numbers per text", v: "384 floats" },
                        { k: "Model", v: "all-MiniLM-L6-v2 (CPU)" },
                    ],
                    output:
                        "📐 Cosine Similarity: 0.8412 (Dimension: 384) — Strong Semantic Match!\n\n• v1[:5] (\"A cat is sleeping on the couch\"):\n  [0.0614, -0.0287, 0.0419, 0.0532, -0.0741]\n• v2[:5] (\"A kitten is napping on the sofa\"):\n  [0.0589, -0.0241, 0.0394, 0.0498, -0.0685]",
                    steps: [
                        {
                            title: "Enter two sentences",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You choose <strong>Cat and kitten</strong>. The two sentences mean almost the same thing, yet the main words all differ: <code>cat</code> and <code>kitten</code>, <code>sleeping</code> and <code>napping</code>, <code>couch</code> and <code>sofa</code>.",
                            why: "A search that only matches words would score this pair near zero. Comparing meaning is what lets RAG, answering with the help of searched text, find the right passage.",
                            dataCaption:
                                "The two sentences the page will send.",
                            payload: `{
  "text1": "A cat is sleeping on the couch",
  "text2": "A kitten is napping on the sofa"
}`,
                        },
                        {
                            title: "Send them to the server",
                            uiState: "submitting",
                            buttonText: "Sending both sentences…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends both sentences to <code>POST /api/embedding</code>. The server, built with the Python web framework Flask, checks that neither is empty and calls <code>compute_similarity(text1, text2)</code>.",
                            why: "The model that does the work runs on the server itself. It is loaded once at startup, so each comparison takes about 12 ms and no paid AI service is called.",
                            dataCaption:
                                "The request with both sentences.",
                            payload: `POST /api/embedding HTTP/1.1
{ "text1": "A cat is sleeping on the couch", "text2": "A kitten is napping on the sofa" }`,
                        },
                        {
                            title: "Turn text into numbers",
                            uiState: "processing",
                            statusText: "Turning each sentence into a list of 384 numbers…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "A small AI model, <code>all-MiniLM-L6-v2</code>, turns each sentence into a list of 384 numbers. Such a list is called an embedding, or a vector. It works like a position on a map of meaning.",
                            why: "Computers cannot compare meanings directly, but they can compare numbers. Sentences with similar meanings get similar lists.",
                            dataCaption:
                                "The first five numbers of each list. Their signs match and their sizes are close.",
                            payload: `v1 = model.encode("A cat is sleeping on the couch")
# v1[:5] -> [ 0.0614, -0.0287,  0.0419,  0.0532, -0.0741, ... 379 more]

v2 = model.encode("A kitten is napping on the sofa")
# v2[:5] -> [ 0.0589, -0.0241,  0.0394,  0.0498, -0.0685, ... 379 more]`,
                        },
                        {
                            title: "Compare the numbers",
                            uiState: "processing",
                            statusText: "Comparing the two lists of numbers…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The app measures the angle between the two lists, a method called cosine similarity. It multiplies the matching numbers, adds them up and divides by the length of each list. The result is <strong>0.8412</strong>, which is high.",
                            why: "The score runs from -1 to 1. Near 1 means very close in meaning, near 0 means unrelated, and -1 means pointing the opposite way.",
                            dataCaption:
                                "The calculation in Python. Both lists have length 1, so the division leaves the number unchanged.",
                            payload: `similarity = float(dot(v1, v2) / (norm(v1) * norm(v2)))
# dot(v1, v2) = 0.8412, ||v1|| = 1.0000, ||v2|| = 1.0000
# round(similarity, 4) -> 0.8412`,
                        },
                        {
                            title: "Show the score",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The server sends back the score, the count of numbers in each list (<code>384</code>) and the first five numbers of each. The page shows them.",
                            why: "The score captures that the two sentences say nearly the same thing. The few numbers shown let you see what an embedding looks like.",
                            dataCaption:
                                "The JSON answer (a standard text format for data): score, list size and the two previews.",
                            payload: `{
  "similarity": 0.8412,
  "dimensions": 384,
  "preview_text1": [0.0614, -0.0287, 0.0419, 0.0532, -0.0741],
  "preview_text2": [0.0589, -0.0241, 0.0394, 0.0498, -0.0685]
}`,
                        },
                    ],
                },
                {
                    label: "Cat vs Weather (Low Similarity)",
                    chipLabel: "Cat and weather",
                    fields: [
                        { label: "First Text (text1)", value: "A cat is sleeping on the couch" },
                        { label: "Second Text (text2)", value: "The stormy rain caused severe traffic delays" },
                    ],
                    metrics: [
                        { k: "Similarity score", v: "0.0318 (Unrelated)" },
                        { k: "Angle between", v: "~88.2° (Nearly Orthogonal)" },
                        { k: "Numbers per text", v: "384 floats" },
                        { k: "Effect in RAG", v: "Dropped from Top-k" },
                    ],
                    output:
                        "📐 Cosine Similarity: 0.0318 (Dimension: 384) — Unrelated Topics (Orthogonal Vectors)\n\n• v1[:5] (\"A cat is sleeping on the couch\"):\n  [0.0614, -0.0287, 0.0419, 0.0532, -0.0741]\n• v2[:5] (\"The stormy rain caused severe traffic delays\"):\n  [-0.0192, 0.0745, -0.0518, 0.0114, 0.0623]",
                    steps: [
                        {
                            title: "Enter two sentences",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You choose <strong>Cat and weather</strong>. One sentence is about a sleeping cat and the other about a storm causing traffic delays.",
                            why: "An unrelated pair gives something to compare the first example with. A search system has to rank good matches well above unrelated text.",
                            dataCaption:
                                "The two sentences the page will send.",
                            payload: `{
  "text1": "A cat is sleeping on the couch",
  "text2": "The stormy rain caused severe traffic delays"
}`,
                        },
                        {
                            title: "Send them to the server",
                            uiState: "submitting",
                            buttonText: "Sending both sentences…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The server, built with the Python web framework Flask, checks both sentences and passes them to the model that is already loaded.",
                            why: "Nothing has to be loaded again, because the server keeps the model in memory between requests.",
                            dataCaption:
                                "The function call with both sentences.",
                            payload: `compute_similarity("A cat is sleeping on the couch", "The stormy rain caused severe traffic delays")`,
                        },
                        {
                            title: "Turn text into numbers",
                            uiState: "processing",
                            statusText: "Turning both sentences into lists of numbers…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The model turns each sentence into a list of 384 numbers, called an embedding. This time the first numbers of the two lists show no clear pattern: the signs and sizes often differ.",
                            why: "Different topics end up pointing in very different directions. The next step measures exactly how different.",
                            dataCaption:
                                "The first five numbers of each list. Compare the signs, position by position.",
                            payload: `v1[:5] = [ 0.0614, -0.0287,  0.0419,  0.0532, -0.0741]
v2[:5] = [-0.0192,  0.0745, -0.0518,  0.0114,  0.0623]`,
                        },
                        {
                            title: "Compare the numbers",
                            uiState: "processing",
                            statusText: "Comparing the two lists of numbers…",
                            nodeStates: ["done", "done", "done", "warn", "idle"],
                            nodeSubs: { 3: "the score here is 0.0318, which is very low" },
                            what: "The app multiplies the two lists position by position and adds the results. Positive and negative values cancel out over 384 positions, so the cosine similarity score is only <strong>0.0318</strong>.",
                            why: "The gap between <code>0.8412</code> and <code>0.0318</code> is how ChromaDB, a database that searches by embeddings, can separate useful text from irrelevant text.",
                            dataCaption:
                                "The same calculation as before. The comment compares this score with the cat and kitten score.",
                            payload: `similarity = float(dot(v1, v2) / (norm(v1) * norm(v2)))
# -> 0.0318 (vs 0.8412 for Cat vs Kitten!)`,
                        },
                        {
                            title: "Show the score",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The page shows the score close to zero and the first numbers of both lists.",
                            why: "A score near zero tells a search system that this text is not about the same thing, so it can rank it at the bottom.",
                            dataCaption:
                                "The main part of the answer: the score and the size of each list.",
                            payload: `{ "similarity": 0.0318, "dimensions": 384 }`,
                        },
                    ],
                },
                {
                    label: "Coding vs Debugging (High Domain Match)",
                    chipLabel: "Coding and bugs",
                    fields: [
                        { label: "First Text (text1)", value: "Software engineers write code to solve business problems" },
                        { label: "Second Text (text2)", value: "Developers debug software and fix logic defects in programs" },
                    ],
                    metrics: [
                        { k: "Similarity score", v: "0.7185 (Strong Match)" },
                        { k: "Shared topic", v: "Software Engineering" },
                        { k: "Numbers per text", v: "384 floats" },
                        { k: "Time taken", v: "11 ms (Local CPU)" },
                    ],
                    output:
                        "📐 Cosine Similarity: 0.7185 (Dimension: 384) — Strong Technical Domain Match!\n\n• v1[:5]: [-0.0312, 0.0485, -0.0194, 0.0276, 0.0541]\n• v2[:5]: [-0.0268, 0.0521, -0.0149, 0.0318, 0.0479]",
                    steps: [
                        {
                            title: "Enter two sentences",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You choose <strong>Coding and bugs</strong>. One sentence says engineers write code, and the other says developers debug software and fix defects.",
                            why: "The two describe related work but not the same action. It tests whether the score can show something in between.",
                            dataCaption:
                                "The two sentences the page will send.",
                            payload: `{
  "text1": "Software engineers write code to solve business problems",
  "text2": "Developers debug software and fix logic defects in programs"
}`,
                        },
                        {
                            title: "Send them to the server",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The server, built with the Python web framework Flask, checks the two sentences and passes them on to be compared.",
                            why: "The request has to pass the checks and the request limit before any work is done.",
                            dataCaption:
                                "The request in short: where it goes and what it carries.",
                            payload: `POST /api/embedding -> 2 technical sentences`,
                        },
                        {
                            title: "Turn text into numbers",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The model turns each sentence into an embedding, a list of 384 numbers. It places <code>engineers write code</code> and <code>developers debug programs</code> close together.",
                            why: "The model was trained on many sentences to put related ideas near each other, even when the wording differs.",
                            dataCaption:
                                "The first five numbers of each list. All five pairs have matching signs.",
                            payload: `v1[:5] = [-0.0312, 0.0485, -0.0194, 0.0276, 0.0541]
v2[:5] = [-0.0268, 0.0521, -0.0149, 0.0318, 0.0479]`,
                        },
                        {
                            title: "Compare the numbers",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The cosine similarity score, which compares the direction of the two lists, is <strong>0.7185</strong>. That is a bit lower than the cat and kitten pair (<code>0.8412</code>) and far higher than the unrelated pair (<code>0.0318</code>).",
                            why: "The score is a sliding scale, not a yes or no. It can say that two texts are related without being the same.",
                            dataCaption:
                                "The line that rounds the score to four decimal places.",
                            payload: `round(similarity, 4)  # -> 0.7185`,
                        },
                        {
                            title: "Show the score",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The page shows the score and the first numbers of both lists.",
                            why: "With three examples you have a feel for the scale: near-identical meaning, related topic and no connection.",
                            dataCaption:
                                "The main part of the answer: the score and the size of each list.",
                            payload: `{ "similarity": 0.7185, "dimensions": 384 }`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/02_embedding.py",
            code: `from numpy import dot
from numpy.linalg import norm
from sentence_transformers import SentenceTransformer

# 1. Load compact 384-dimensional local embedding model once at startup
model = SentenceTransformer("all-MiniLM-L6-v2")

def compute_similarity(text1: str, text2: str) -> dict:
    # 2. Encode sentences into 384-D dense float32 vectors
    v1 = model.encode(text1)
    v2 = model.encode(text2)

    # 3. Cosine similarity = dot(v1, v2) / (||v1|| * ||v2||)
    similarity = float(dot(v1, v2) / (norm(v1) * norm(v2)))

    return {
        "similarity": round(similarity, 4),
        "dimensions": len(v1),
        "preview_text1": [round(float(x), 4) for x in v1[:5]],
        "preview_text2": [round(float(x), 4) for x in v2[:5]],
    }`,
            takeaways: [
                "<strong>Meaning counts, not spelling.</strong> Sentences such as the <em>cat on the couch</em> and the <em>kitten on the sofa</em> get nearby lists of numbers without sharing a key word.",
                "<strong>Load the model once.</strong> <code>SentenceTransformer('all-MiniLM-L6-v2')</code> is created when the server starts, so each request takes only about 10 ms on the processor.",
                "<strong>Cosine similarity compares direction.</strong> Dividing by the length of each list keeps scores comparable for short and long texts.",
            ],
        },
        {
            id: "rag",
            number: "03",
            title: "🔍 Answers From Your Text",
            concept:
                "Complete 4-stage RAG pipeline: Split (200/40) -> Ephemeral Chroma Vector Index (all-MiniLM-L6-v2) -> Top-3 Similarity Search -> Strictly Grounded GPT-5.4-mini Generation.",
            summary:
                "You give the app a paragraph and a question. It finds the most relevant pieces of the paragraph and asks an AI model to answer from those pieces only, a method called RAG.",
            watchFor:
                "Step 4. The instructions tell the model to use only the text it is given, and what to say if the answer is not there.",
            endpoint: "POST /api/rag",
            explainerHref: "explanation/rag.html",
            actionLabel: "Answer via RAG",
            busyLabel: "Searching your text for an answer…",
            nodes: [
                { name: "Split", sub: "cuts the paragraph into chunks of up to 200 characters" },
                { name: "Index", sub: "stores each chunk in Chroma as a list of 384 numbers" },
                { name: "Search", sub: "picks the 3 closest chunks, then clears the store" },
                { name: "Prompt", sub: "tells the model to use only the chunks it is given" },
                { name: "Answer", sub: "gpt-5.4-mini replies, and the sources come with it" },
            ],
            scenarios: [
                {
                    label: "Return Window (30 Days)",
                    chipLabel: "Return window",
                    fields: [
                        {
                            label: "Reference Knowledge Paragraph",
                            value:
                                "TechToday Return Policy: Customers may return any eligible product within 30 days of the purchase date. All returned merchandise must be unworn, undamaged, and in its original packaging with all tags attached. Refunds are processed back to the original payment method within 5 to 7 business days after inspection. Standard shipping fees are non-refundable unless the return is due to our fulfillment error. International orders and clearance items marked as final sale cannot be returned or exchanged.",
                        },
                        { label: "User Question", value: "How long do I have to return something?" },
                    ],
                    metrics: [
                        { k: "Chunks stored", v: "4 chunks (200/40)" },
                        { k: "Chunks fetched", v: "k = 3 chunks" },
                        { k: "Temperature", v: "0 (Deterministic)" },
                        { k: "Cleanup", v: "delete_collection()" },
                    ],
                    output:
                        "🔍 Grounded Answer:\nCustomers may return any eligible product within 30 days of the purchase date (merchandise must be unworn, undamaged, and in original packaging with all tags attached).\n\n📄 Top Retrieved Chroma Chunks (sources):\n1. \"TechToday Return Policy: Customers may return any eligible product within 30 days of the purchase date. All returned merchandise must be unworn, undamaged, and in its original packaging...\"\n2. \"International orders and clearance items marked as final sale cannot be returned or exchanged.\"",
                    steps: [
                        {
                            title: "Cut text into chunks",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You ask <code>How long do I have to return something?</code> about the TechToday Return Policy. The app cuts the 502-character policy into 4 chunks, which are small pieces of at most 200 characters that share up to 40.",
                            why: "Small pieces let the search pick out the part about your question, such as the return window, instead of handing over the whole policy.",
                            dataCaption:
                                "The Python lines that split the paragraph. The comments show the number of chunks and how the first one begins.",
                            payload: `splitter = RecursiveCharacterTextSplitter(chunk_size=200, chunk_overlap=40)
chunks = splitter.split_text(paragraph)
# len(chunks) == 4
# chunks[0] = "TechToday Return Policy: Customers may return any eligible product within 30 days of the purchase date. All returned merchandise must be unworn..."`,
                        },
                        {
                            title: "Store chunks for search",
                            uiState: "submitting",
                            buttonText: "Storing the chunks…",
                            statusText: "Turning 4 chunks into numbers and storing them in Chroma…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "The browser sends the paragraph and question to <code>POST /api/rag</code>. A model on the server, <code>all-MiniLM-L6-v2</code>, turns each chunk into an embedding, a list of numbers for its meaning. Chroma, a database that searches by meaning, holds them in memory.",
                            why: "Turning text into numbers on the app's own server is fast and costs nothing per use. It is what makes searching by meaning possible.",
                            dataCaption:
                                "The Python lines that load the model and fill the store with 4 lists of 384 numbers each.",
                            payload: `embedder = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
db = Chroma.from_texts(chunks, embedder)
# Indexed 4 vectors x 384 float32 dimensions in memory`,
                        },
                        {
                            title: "Find the best chunks",
                            uiState: "processing",
                            statusText: "Searching for the 3 chunks closest to your question…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "The question is turned into numbers the same way, and Chroma returns the 3 chunks closest to it. The app joins them into one block of text, the <code>context</code>. Then it deletes the stored chunks with <code>db.delete_collection()</code>.",
                            why: "Only relevant text goes to the AI model. Deleting the chunks stops one person's paragraph from appearing in a later request.",
                            dataCaption:
                                "The search and the cleanup. The first comment shows the best match, which mentions the 30 days.",
                            payload: `k = min(3, len(chunks))  # -> 3
relevant_chunks = [doc.page_content for doc in db.similarity_search(question, k=k)]
# Hit #1: "TechToday Return Policy: Customers may return any eligible product within 30 days..."
db.delete_collection()  # Crucial per-request cleanup!`,
                        },
                        {
                            title: "Build the prompt",
                            uiState: "processing",
                            statusText: "Writing the prompt for the AI model…",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The app writes a prompt, the text sent to the AI model. It holds the instructions, the chunks and your question. The model is told to use only this context, and otherwise to say <code>I couldn't find that in the provided paragraph.</code>",
                            why: "This guards against hallucination, when a model states something made up as if it were fact. Giving it a way to say it does not know makes guessing less likely.",
                            dataCaption:
                                "The full prompt: instructions first, then the context (cut short here), then your question.",
                            payload: `Answer the question using ONLY the context below. If the context doesn't contain
the answer, say "I couldn't find that in the provided paragraph."
Be concise and quote facts directly.

Context:
TechToday Return Policy: Customers may return any eligible product within 30 days...

Question: How long do I have to return something?`,
                        },
                        {
                            title: "Answer and show sources",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The model, gpt-5.4-mini, answers with <code>temperature=0</code>, a setting that keeps the wording as predictable as possible. It states the 30-day window. The page shows the answer together with the chunks it came from, the sources.",
                            why: "With the sources on screen, you can check each claim in the answer against the original text.",
                            dataCaption:
                                "What the server sends back: the answer and the source text, cut short here.",
                            payload: `{
  "answer": "Customers may return any eligible product within 30 days of the purchase date (merchandise must be unworn, undamaged, and in original packaging with all tags attached).",
  "sources": ["TechToday Return Policy: Customers may return any eligible product within 30 days..."]
}`,
                        },
                    ],
                },
                {
                    label: "Refund Timing (5–7 Business Days)",
                    chipLabel: "Refund timing",
                    fields: [
                        {
                            label: "Reference Knowledge Paragraph",
                            value:
                                "TechToday Return Policy: Customers may return any eligible product within 30 days of the purchase date. All returned merchandise must be unworn, undamaged, and in its original packaging with all tags attached. Refunds are processed back to the original payment method within 5 to 7 business days after inspection. Standard shipping fees are non-refundable unless the return is due to our fulfillment error. International orders and clearance items marked as final sale cannot be returned or exchanged.",
                        },
                        { label: "User Question", value: "When will I receive my refund after inspection?" },
                    ],
                    metrics: [
                        { k: "Best match", v: "Chunk #2 (Refunds)" },
                        { k: "Chunks fetched", v: "k = 3 chunks" },
                        { k: "Temperature", v: "0 (Deterministic)" },
                        { k: "Time taken", v: "640 ms" },
                    ],
                    output:
                        "🔍 Grounded Answer:\nRefunds are processed back to the original payment method within 5 to 7 business days after inspection.\n\n📄 Top Retrieved Chroma Chunk:\n1. \"Refunds are processed back to the original payment method within 5 to 7 business days after inspection. Standard shipping fees are non-refundable...\"",
                    steps: [
                        {
                            title: "Cut text into chunks",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You choose <strong>Refund timing</strong> and ask <code>When will I receive my refund after inspection?</code>. The policy paragraph is the same, so the app cuts it into the same 4 overlapping chunks.",
                            why: "A new question about the same text shows that the search, not the splitting, decides which part gets used. A chunk is a small piece of the text.",
                            dataCaption:
                                "The new question.",
                            payload: `{ "question": "When will I receive my refund after inspection?" }`,
                        },
                        {
                            title: "Store chunks for search",
                            uiState: "submitting",
                            buttonText: "Storing the chunks…",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "Each of the 4 chunks is turned into an embedding, a list of 384 numbers for its meaning. They go into a new, empty store in Chroma, a database that searches by meaning.",
                            why: "Each request starts with a fresh store, so nothing from an earlier question is mixed in.",
                            dataCaption:
                                "The line that builds the store from the chunks.",
                            payload: `db = Chroma.from_texts(chunks, embedder)`,
                        },
                        {
                            title: "Find the best chunks",
                            uiState: "processing",
                            statusText: "Ranking the chunks by how close they are to your question…",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "Chroma compares your question with each chunk. The chunk about refunds comes first, ahead of the one about the 30-day return window. The app then deletes the store.",
                            why: "The search ranks by meaning, so the part that answers this question rises to the top.",
                            dataCaption:
                                "The best match: the text that starts with the sentence about refunds.",
                            payload: `relevant_chunks[0] = "Refunds are processed back to the original payment method within 5 to 7 business days after inspection..."`,
                        },
                        {
                            title: "Build the prompt",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The app joins the 3 chunks, with a blank line between them, and puts them where the prompt says <code>{context}</code>. The prompt is the text sent to the AI model.",
                            why: "The model is told to answer from this policy text only, not from what it may know about other shops.",
                            dataCaption:
                                "The line that joins the chunks.",
                            payload: `context = "\\n\\n".join(relevant_chunks)`,
                        },
                        {
                            title: "Answer and show sources",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The model, gpt-5.4-mini, replies with the wording from the policy: <code>within 5 to 7 business days after inspection</code>.",
                            why: "The figure comes from the retrieved text, so you can check it. The model did not have to guess it.",
                            dataCaption:
                                "The answer the server sends back.",
                            payload: `{
  "answer": "Refunds are processed back to the original payment method within 5 to 7 business days after inspection."
}`,
                        },
                    ],
                },
                {
                    label: "Clearance Policy (Exclusion Check)",
                    chipLabel: "Clearance items",
                    fields: [
                        {
                            label: "Reference Knowledge Paragraph",
                            value:
                                "TechToday Return Policy: Customers may return any eligible product within 30 days of the purchase date. All returned merchandise must be unworn, undamaged, and in its original packaging with all tags attached. Refunds are processed back to the original payment method within 5 to 7 business days after inspection. Standard shipping fees are non-refundable unless the return is due to our fulfillment error. International orders and clearance items marked as final sale cannot be returned or exchanged.",
                        },
                        { label: "User Question", value: "Can clearance items be returned?" },
                    ],
                    metrics: [
                        { k: "Best match", v: "Chunk #4 (Exclusions)" },
                        { k: "Chunks fetched", v: "k = 3 chunks" },
                        { k: "Policy says", v: "Final sale — No returns" },
                        { k: "Time taken", v: "610 ms" },
                    ],
                    output:
                        "🔍 Grounded Answer:\nNo. Clearance items marked as final sale (along with international orders) cannot be returned or exchanged.\n\n📄 Top Retrieved Chroma Chunk:\n1. \"International orders and clearance items marked as final sale cannot be returned or exchanged.\"",
                    steps: [
                        {
                            title: "Cut text into chunks",
                            uiState: "input",
                            nodeStates: ["active", "idle", "idle", "idle", "idle"],
                            what: "You choose <strong>Clearance items</strong> and ask <code>Can clearance items be returned?</code>. The answer sits in the very last sentence of the policy. The app cuts the paragraph into the same chunks, small pieces of the text.",
                            why: "Exceptions are often at the end of a policy. Missing one would give a customer the wrong answer.",
                            dataCaption:
                                "The new question.",
                            payload: `{ "question": "Can clearance items be returned?" }`,
                        },
                        {
                            title: "Store chunks for search",
                            uiState: "submitting",
                            nodeStates: ["done", "active", "idle", "idle", "idle"],
                            what: "All 4 chunks are turned into embeddings, lists of numbers for their meaning, and stored in Chroma, a database that searches by meaning.",
                            why: "The last chunk keeps the whole sentence about final-sale items, so the search can find the complete rule.",
                            dataCaption:
                                "The last chunk, which holds the exception.",
                            payload: `chunks[3] = "...International orders and clearance items marked as final sale cannot be returned or exchanged."`,
                        },
                        {
                            title: "Find the best chunks",
                            uiState: "processing",
                            nodeStates: ["done", "done", "active", "idle", "idle"],
                            what: "Chroma matches your question to the last chunk, about final-sale items, and ranks it first. The app fetches 3 chunks and deletes the store.",
                            why: "Fetching 3 chunks can bring the general return rule along with the exception, so the model sees both.",
                            dataCaption:
                                "The best match: the sentence that excludes international orders and clearance items.",
                            payload: `relevant_chunks[0] = "International orders and clearance items marked as final sale cannot be returned or exchanged."`,
                        },
                        {
                            title: "Build the prompt",
                            uiState: "processing",
                            nodeStates: ["done", "done", "done", "active", "idle"],
                            what: "The prompt, the text sent to the AI model, puts the retrieved exception together with your yes-or-no question.",
                            why: "The model sees the exception next to the general 30-day rule, so it does not apply the general rule to clearance items.",
                            dataCaption:
                                "The last line of the prompt: your question.",
                            payload: `Question: Can clearance items be returned?`,
                        },
                        {
                            title: "Answer and show sources",
                            uiState: "complete",
                            nodeStates: ["done", "done", "done", "done", "done"],
                            what: "The model answers clearly that clearance items marked as final sale cannot be returned or exchanged. The page shows the answer and its source.",
                            why: "A short, direct answer backed by the policy sentence is something a customer can trust and check.",
                            dataCaption:
                                "The answer the server sends back.",
                            payload: `{
  "answer": "No. Clearance items marked as final sale (along with international orders) cannot be returned or exchanged."
}`,
                        },
                    ],
                },
            ],
            codeFile: "src/python/03_rag.py",
            code: `embedder = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
prompt = ChatPromptTemplate.from_template("""
Answer the question using ONLY the context below. If the context doesn't contain
the answer, say "I couldn't find that in the provided paragraph."
Be concise and quote facts directly.

Context:
{context}

Question: {question}
""")

def answer_rag(paragraph: str, question: str) -> dict:
    # 1. Split -> 2. Embed & Index -> 3. Retrieve Top-k -> 4. Cleanup -> 5. Generate
    chunks = RecursiveCharacterTextSplitter(chunk_size=200, chunk_overlap=40).split_text(paragraph)
    db = Chroma.from_texts(chunks, embedder)
    relevant_chunks = [d.page_content for d in db.similarity_search(question, k=min(3, len(chunks)))]
    db.delete_collection()

    model = ChatOpenAI(model="gpt-5.4-mini", temperature=0)
    answer = (prompt | model).invoke({"context": "\\n\\n".join(relevant_chunks), "question": question}).content
    return {"answer": answer.strip(), "sources": relevant_chunks}`,
            takeaways: [
                "<strong>RAG has four stages.</strong> Split the text into chunks, store them for search, fetch the closest ones, and let the model answer from them.",
                "<strong>Clear the store after each request.</strong> Calling <code>db.delete_collection()</code> stops one person's text from turning up in another person's answer.",
                "<strong>Limit the model to your text.</strong> <code>temperature=0</code> and the rule to use only the context sharply reduce the chance of made-up answers.",
            ],
        },
    ],
};
