/* ==========================================================================
   TechToday - Git Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before git-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const { main, VIZ, cellsHTML, svgHTML, clone, boxHTML, capHTML, pathHTML, belowHTML,
        dataGridHTML, arrowHTML, codeHTML, panesHTML, timelineHTML, dagHTML } = api;

/* ---- 1. The three trees ---- */

VIZ["three-trees"] = {
    title: "The three trees: working tree, index, HEAD",
    legend: [["lg-act", "just changed"], ["lg-done", "recorded"], ["lg-out", "overwritten"], ["lg-idle", "unchanged"]],
    build() {
        const frames = [];
        const push = (w, i, h, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "Working tree", items: w },
                    { title: "Index", items: i },
                    { title: "HEAD commit", items: h },
                ]),
                note,
            });

        const f = (name, v, cls) => ({ text: `${name} v${v}`, cls });

        push(
            [f("app.py", 1), f("README", 1)],
            [f("app.py", 1), f("README", 1)],
            [f("app.py", 1), f("README", 1)],
            "A clean repository. All three trees hold identical content, so <code>git status</code> has nothing to report."
        );
        push(
            [f("app.py", 2, "is-act"), f("README", 1)],
            [f("app.py", 1), f("README", 1)],
            [f("app.py", 1), f("README", 1)],
            "You edit <code>app.py</code> in your editor. Only the working tree moved &mdash; Git calls this <em>modified, not staged</em>."
        );
        push(
            [f("app.py", 2, "is-act"), f("README", 2, "is-act")],
            [f("app.py", 1), f("README", 1)],
            [f("app.py", 1), f("README", 1)],
            "A second edit. Git has still done nothing; it only notices differences when you ask."
        );
        push(
            [f("app.py", 2), f("README", 2, "is-act")],
            [f("app.py", 2, "is-act"), f("README", 1)],
            [f("app.py", 1), f("README", 1)],
            "<code>git add app.py</code> copies that file's current bytes into the index. The index is now a draft of your next commit."
        );
        push(
            [f("app.py", 2), f("README", 2, "is-act")],
            [f("app.py", 2, "is-done"), f("README", 1)],
            [f("app.py", 2, "is-done"), f("README", 1)],
            "<code>git commit</code> snapshots the <em>index</em>, never your working tree. <code>README</code> stayed out of the commit because you never staged it."
        );
        push(
            [f("app.py", 2), f("README", 2)],
            [f("app.py", 2), f("README", 2, "is-act")],
            [f("app.py", 2), f("README", 1)],
            "<code>git add README</code> &mdash; but suppose you change your mind before committing."
        );
        push(
            [f("app.py", 2), f("README", 2)],
            [f("app.py", 2), f("README", 1, "is-out")],
            [f("app.py", 2), f("README", 1)],
            "<code>git restore --staged README</code> copies HEAD's version back into the index. Your file on disk is untouched, so the edit is still safe."
        );
        push(
            [f("app.py", 2), f("README", 1, "is-out")],
            [f("app.py", 2), f("README", 1)],
            [f("app.py", 2), f("README", 1)],
            "<code>git restore README</code> copies the index over your file. The edit is gone from your disk, and the working tree has no reflog. Here a copy survives only because you ran <code>git add</code> earlier: that blob can still be found with <code>git fsck --lost-found</code>."
        );
        push(
            [f("app.py", 2), f("README", 1)],
            [f("app.py", 2), f("README", 1)],
            [f("app.py", 2), f("README", 1)],
            "<b>Conclusion.</b> Read every Git command as one question: <em>which of the three trees does it move?</em> That single habit removes most Git confusion."
        );
        return frames;
    },
};

/* ---- 2. Content addressing ---- */

VIZ["content-addressing"] = {
    title: "Content addressing: the hash is the filename",
    legend: [["lg-act", "being hashed"], ["lg-done", "stored"], ["lg-cmp", "reused"], ["lg-idle", "not yet"]],
    build() {
        const frames = [];
        const head = ["file", "contents", "object id (first 7)"];
        const push = (rows, marks, store, note) =>
            frames.push({
                stage:
                    dataGridHTML([head, ...rows], marks) +
                    panesHTML([{ title: ".git/objects", items: store, empty: "empty" }]),
                note,
            });
        const H = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };

        push(
            [["a.txt", "hello world", "?"]],
            { ...H, "1,0": "is-act", "1,1": "is-act" },
            [],
            "You write one file. Git has not looked at it yet &mdash; nothing lands in the object database until you stage or commit."
        );
        push(
            [["a.txt", "hello world", "3b18e51"]],
            { ...H, "1,2": "is-act" },
            [],
            "<code>git add</code> prefixes the bytes with <code>blob 12\\0</code>, runs SHA&#8209;1 over the result, and gets <code>3b18e51&hellip;</code>. The name <em>is</em> the content."
        );
        push(
            [["a.txt", "hello world", "3b18e51"]],
            { ...H, "1,2": "is-done" },
            [{ text: "3b18e51  blob", cls: "is-done" }],
            "The blob is written to <code>.git/objects/3b/18e51&hellip;</code>. Objects are immutable: nothing ever edits that file again."
        );
        push(
            [["a.txt", "hello world", "3b18e51"], ["docs/b.txt", "hello world", "?"]],
            { ...H, "2,0": "is-act", "2,1": "is-act" },
            [{ text: "3b18e51  blob", cls: "is-done" }],
            "Now a second file, in a different directory, with byte-identical contents."
        );
        push(
            [["a.txt", "hello world", "3b18e51"], ["docs/b.txt", "hello world", "3b18e51"]],
            { ...H, "1,2": "is-cmp", "2,2": "is-cmp" },
            [{ text: "3b18e51  blob", cls: "is-cmp" }],
            "Same bytes, same hash, <em>same object</em>. Git stores one blob and both paths point at it &mdash; deduplication falls out of the design for free."
        );
        push(
            [["a.txt", "Hello world", "?"], ["docs/b.txt", "hello world", "3b18e51"]],
            { ...H, "1,1": "is-act" },
            [{ text: "3b18e51  blob", cls: "is-done" }],
            "Change exactly one byte in <code>a.txt</code>: lowercase <code>h</code> becomes <code>H</code>."
        );
        push(
            [["a.txt", "Hello world", "802992c"], ["docs/b.txt", "hello world", "3b18e51"]],
            { ...H, "1,2": "is-act" },
            [{ text: "3b18e51  blob", cls: "is-done" }],
            "The new id is <code>802992c&hellip;</code>. One flipped bit scrambles every hash digit &mdash; that avalanche is why a hash can act as an integrity check."
        );
        push(
            [["a.txt", "Hello world", "802992c"], ["docs/b.txt", "hello world", "3b18e51"]],
            { ...H, "1,2": "is-done", "2,2": "is-done" },
            [{ text: "3b18e51  blob", cls: "is-done" }, { text: "802992c  blob", cls: "is-done" }],
            "Both blobs now exist. Git never overwrites &mdash; it appends. That is the whole reason old versions are recoverable."
        );
        push(
            [["a.txt", "Hello world", "802992c"], ["docs/b.txt", "hello world", "3b18e51"]],
            H,
            [{ text: "3b18e51  blob", cls: "is-done" }, { text: "802992c  blob", cls: "is-done" }],
            "<b>Conclusion.</b> Blobs hold contents only &mdash; no filename, no path, no timestamp. Filenames live in trees, which is the next object type."
        );
        return frames;
    },
};

/* ---- 3. The object graph ---- */

VIZ["object-graph"] = {
    title: "How a commit is built out of four object types",
    legend: [["lg-act", "being created"], ["lg-done", "already stored"], ["lg-idle", "not yet"]],
    build() {
        const W = 660;
        const H = 300;
        const frames = [];
        /* blobs, trees, commit */
        const build = (on, note) => {
            const st = (k) => (on.done.includes(k) ? "n-done" : on.act.includes(k) ? "n-act" : "n-idle");
            const ed = (k) => (on.act.includes(k) || on.done.includes(k) ? "e-done" : "e-idle");
            let s = "";
            s += capHTML(80, 22, "working files", "middle");
            s += capHTML(280, 22, "blobs", "middle");
            s += capHTML(450, 22, "trees", "middle");
            s += capHTML(590, 22, "commit", "middle");

            s += boxHTML(20, 40, 120, 34, "a.txt", st("fa"));
            s += boxHTML(20, 110, 120, 34, "docs/b.txt", st("fb"));
            s += boxHTML(20, 180, 120, 34, "app.py", st("fp"));

            s += boxHTML(210, 40, 140, 34, "3b18e51", st("ba"), "hello world");
            s += boxHTML(210, 180, 140, 34, "b80e322", st("bp"), "print(\"hi\")");

            s += boxHTML(390, 110, 130, 34, "eee380d", st("td"), "tree docs/");
            s += boxHTML(390, 190, 130, 34, "83d44d3", st("tr"), "root tree");

            s += boxHTML(540, 190, 110, 34, "e7ffa10", st("c"), "commit");

            s += arrowHTML(140, 57, 210, 57, ed("ba"));
            s += arrowHTML(140, 127, 210, 70, ed("ba"));
            s += arrowHTML(140, 197, 210, 197, ed("bp"));
            s += arrowHTML(350, 57, 390, 120, ed("td"));
            s += arrowHTML(350, 197, 390, 205, ed("tr"));
            s += arrowHTML(455, 144, 455, 190, ed("tr"));
            s += arrowHTML(520, 207, 540, 207, ed("c"));
            frames.push({ stage: svgHTML(W, H, s), note });
        };

        build({ act: [], done: [] }, "Three files on disk. Git is about to turn them into four kinds of immutable object.");
        build({ act: ["fa", "fb", "fp"], done: [] }, "<code>git add .</code> reads every file's contents.");
        build({ act: ["ba"], done: ["fa", "fb", "fp"] }, "<code>a.txt</code> and <code>docs/b.txt</code> hold the same bytes, so they collapse into a single blob <code>3b18e51</code>.");
        build({ act: ["bp"], done: ["fa", "fb", "fp", "ba"] }, "<code>app.py</code> gets its own blob <code>b80e322</code>. Blobs know contents and nothing else.");
        build({ act: ["td"], done: ["fa", "fb", "fp", "ba", "bp"] }, "A <b>tree</b> for <code>docs/</code> lists one entry: mode <code>100644</code>, name <code>b.txt</code>, id <code>3b18e51</code>. Names live here, not in blobs.");
        build({ act: ["tr"], done: ["fa", "fb", "fp", "ba", "bp", "td"] }, "The root tree lists <code>a.txt</code>, <code>app.py</code> and the subtree <code>docs</code>. Trees reference trees, so one id names a whole directory structure.");
        build({ act: ["c"], done: ["fa", "fb", "fp", "ba", "bp", "td", "tr"] }, "The <b>commit</b> adds author, committer, message and parent ids on top of one root-tree id. That is the entire format.");
        build({ act: [], done: ["fa", "fb", "fp", "ba", "bp", "td", "tr", "c"] }, "<b>Conclusion.</b> Every id above is the hash of everything below it. Change one byte in <code>a.txt</code> and the blob, both trees and the commit id all change &mdash; history is tamper-evident by construction.");
        return frames;
    },
};

/* ---- 4. Branches are pointers ---- */

VIZ["branch-pointers"] = {
    title: "Branches are 41-byte files, not copies",
    legend: [["lg-act", "HEAD is here"], ["lg-done", "new"], ["lg-cmp", "merge base"], ["lg-out", "no branch names it"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 320;
        const XS = [80, 200, 320, 440, 560];

        const draw = (spec, note) => {
            frames.push({ stage: dagHTML(W, H, spec.commits, spec.edges, spec.refs), note });
        };

        const base = (states = {}) => [
            { id: "a1", x: XS[0], y: 150, state: states.a1 || "n-idle" },
            { id: "b2", x: XS[1], y: 150, state: states.b2 || "n-idle" },
            { id: "c3", x: XS[2], y: 150, state: states.c3 || "n-idle" },
        ];
        const trunk = [["b2", "a1"], ["c3", "b2"]];
        /* The diverged shape used from step 6 on: d4 above, e5 below. */
        const forked = (d4 = "n-idle", e5 = "n-idle", c3 = "n-idle", d4sub = "") => [
            ...base({ c3 }),
            { id: "d4", x: XS[3], y: 66, state: d4, sub: d4sub },
            { id: "e5", x: XS[3], y: 200, state: e5 },
        ];
        const forkEdges = [...trunk, ["d4", "c3"], ["e5", "c3"]];

        draw(
            {
                commits: base(),
                edges: trunk,
                refs: [
                    { at: "c3", label: "main", state: "n-act", dy: -58 },
                    { at: "c3", label: "HEAD", state: "n-act", dy: -98 },
                ],
            },
            "Three commits, oldest on the left; every arrow points at a <em>parent</em>, because that is the only direction Git can travel. <code>main</code> is a file holding one 40-character id, and <code>HEAD</code> is a file holding the text <code>ref: refs/heads/main</code>."
        );
        draw(
            {
                commits: base(),
                edges: trunk,
                refs: [
                    { at: "c3", label: "main", state: "n-act", dy: -58 },
                    { at: "c3", label: "HEAD", state: "n-act", dy: -98 },
                    { at: "c3", label: "feature", state: "n-done", dy: 40 },
                ],
            },
            "<code>git branch feature</code> writes one new file with the id of <code>c3</code>: 41 bytes. Nothing is copied, which is why a branch is instant in a repo of any size. HEAD still names <code>main</code>, so you have not moved."
        );
        draw(
            {
                commits: base(),
                edges: trunk,
                refs: [
                    { at: "c3", label: "main", dy: -58 },
                    { at: "c3", label: "feature", state: "n-act", dy: 40 },
                    { at: "c3", label: "HEAD", state: "n-act", dy: 80 },
                ],
            },
            "<code>git switch feature</code> rewrites <code>.git/HEAD</code> to <code>ref: refs/heads/feature</code>. Both branches point at <code>c3</code>, so no file on disk changes. (<code>git switch -c feature</code> does this step and the last one together.)"
        );
        draw(
            {
                commits: [...base(), { id: "d4", x: XS[3], y: 150, state: "n-done" }],
                edges: [...trunk, ["d4", "c3", "e-done"]],
                refs: [
                    { at: "c3", label: "main", dy: -58 },
                    { at: "d4", label: "feature", state: "n-act", dy: 40 },
                    { at: "d4", label: "HEAD", state: "n-act", dy: 80 },
                ],
            },
            "You commit. Git writes <code>d4</code> with parent <code>c3</code>, then puts the id of <code>d4</code> into <em>the branch file that HEAD names</em>. <code>main</code> stays on <code>c3</code> because HEAD was not on it."
        );
        draw(
            {
                commits: [...base(), { id: "d4", x: XS[3], y: 150 }],
                edges: [...trunk, ["d4", "c3"]],
                refs: [
                    { at: "c3", label: "main", state: "n-act", dy: -58 },
                    { at: "c3", label: "HEAD", state: "n-act", dy: -98 },
                    { at: "d4", label: "feature", dy: 40 },
                ],
            },
            "<code>git switch main</code> points HEAD back at <code>main</code> and rewrites your working tree to match <code>c3</code>. The commit <code>d4</code> is still there, just not checked out."
        );
        draw(
            {
                commits: forked("n-idle", "n-done"),
                edges: [...trunk, ["d4", "c3"], ["e5", "c3", "e-done"]],
                refs: [
                    { at: "e5", label: "main", state: "n-act", dy: 40 },
                    { at: "e5", label: "HEAD", state: "n-act", dy: 80 },
                    { at: "d4", label: "feature", dy: -50 },
                ],
            },
            "Commit again, now on <code>main</code>: <code>e5</code> also gets the parent <code>c3</code>, and only <code>main</code> advances. The history <b>diverges</b>: two commits share one parent."
        );
        draw(
            {
                commits: forked("n-idle", "n-idle", "n-cmp"),
                edges: forkEdges,
                refs: [
                    { at: "e5", label: "main", dy: 40 },
                    { at: "d4", label: "feature", dy: -50 },
                    { at: "c3", label: "merge base", state: "n-cmp", dy: 62 },
                ],
            },
            "<code>c3</code> is the <b>merge base</b>: the newest commit that both <code>d4</code> and <code>e5</code> can reach by walking back. Merge and rebase exist to resolve this shape, and both start by finding it."
        );
        draw(
            {
                commits: forked("n-out", "n-idle", "n-idle", "no name"),
                edges: forkEdges,
                refs: [
                    { at: "e5", label: "main", state: "n-act", dy: 40 },
                    { at: "e5", label: "HEAD", state: "n-act", dy: 80 },
                ],
            },
            "Delete the branch: <code>git branch -d feature</code> refuses because <code>d4</code> is not merged, <code>-D</code> forces it. Only the 41-byte file is removed. <code>d4</code> still exists, but no name leads to it, so even <code>git log --all</code> no longer shows it."
        );
        draw(
            {
                commits: forked("n-done"),
                edges: forkEdges,
                refs: [
                    { at: "e5", label: "main", state: "n-act", dy: 40 },
                    { at: "e5", label: "HEAD", state: "n-act", dy: 80 },
                    { at: "d4", label: "feature", state: "n-done", dy: -50 },
                ],
            },
            "<b>Conclusion.</b> <code>git branch feature d4</code> sticks the note back on, because a branch is only a name plus one commit id. Creating, moving and deleting branches costs 41 bytes; the commits themselves stay where they are."
        );
        return frames;
    },
};

/* ---- 5. Detached HEAD ---- */

VIZ["detached-head"] = {
    title: "Detached HEAD, and the commit you nearly lost",
    legend: [["lg-act", "HEAD"], ["lg-done", "new"], ["lg-out", "unreachable"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 640;
        const H = 250;
        const row = (states = {}) => [
            { id: "a1", x: 80, y: 150, state: states.a1 || "n-idle" },
            { id: "b2", x: 210, y: 150, state: states.b2 || "n-idle" },
            { id: "c3", x: 340, y: 150, state: states.c3 || "n-idle" },
            { id: "d4", x: 470, y: 150, state: states.d4 || "n-idle" },
        ];
        const spine = [["b2", "a1"], ["c3", "b2"], ["d4", "c3"]];

        frames.push({
            stage: dagHTML(W, H, row(), spine, [
                { at: "d4", label: "main", state: "n-act", dy: -58 },
                { at: "d4", label: "HEAD", state: "n-act", dy: -98 },
            ]),
            note: "Normal state: HEAD points at a <em>branch name</em>, and the branch points at a commit. Two levels of indirection.",
        });
        frames.push({
            stage: dagHTML(W, H, row({ b2: "n-act" }), spine, [
                { at: "d4", label: "main", dy: -58 },
                { at: "b2", label: "HEAD", state: "n-act", dy: -58 },
            ]),
            note: "<code>git checkout b2</code> points HEAD straight at a commit. HEAD is now <b>detached</b>: there is no branch under it to move.",
        });
        frames.push({
            stage: dagHTML(
                W,
                H,
                [...row({ b2: "n-idle" }), { id: "x9", x: 210, y: 62, state: "n-done" }],
                [...spine, ["x9", "b2", "e-done"]],
                [
                    { at: "d4", label: "main", dy: -58 },
                    { at: "x9", label: "HEAD", state: "n-act", dy: -46 },
                ]
            ),
            note: "You commit anyway. <code>x9</code> is a real commit with a real id &mdash; but only HEAD refers to it. No branch does.",
        });
        frames.push({
            stage: dagHTML(
                W,
                H,
                [...row(), { id: "x9", x: 210, y: 62, state: "n-out" }],
                [...spine, ["x9", "b2"]],
                [
                    { at: "d4", label: "main", state: "n-act", dy: -58 },
                    { at: "d4", label: "HEAD", state: "n-act", dy: -98 },
                ]
            ),
            note: "<code>git switch main</code> moves HEAD away and Git warns you are leaving a commit behind. <code>x9</code> is now <b>unreachable</b>: no ref can find it.",
        });
        frames.push({
            stage: dagHTML(
                W,
                H,
                [...row(), { id: "x9", x: 210, y: 62, state: "n-out" }],
                [...spine, ["x9", "b2"]],
                [{ at: "d4", label: "main", dy: -58 }]
            ),
            note: "Unreachable is not deleted. <code>git reflog</code> still lists <code>x9</code>, and this entry protects the commit for about 30 days. After that <code>git gc</code> waits two more weeks before it deletes the object.",
        });
        frames.push({
            stage: dagHTML(
                W,
                H,
                [...row(), { id: "x9", x: 210, y: 62, state: "n-done" }],
                [...spine, ["x9", "b2", "e-done"]],
                [
                    { at: "d4", label: "main", dy: -58 },
                    { at: "x9", label: "rescue", state: "n-done", dy: -46 },
                ]
            ),
            note: "<b>Conclusion.</b> <code>git branch rescue x9</code> gives the commit a name and it is reachable again. Detached HEAD is only dangerous if you never learn <code>reflog</code>.",
        });
        return frames;
    },
};

/* ---- 6. The four diffs ---- */

VIZ["four-diffs"] = {
    title: "Which diff command spans which gap",
    legend: [["lg-act", "compared"], ["lg-done", "just changed"], ["lg-idle", "not involved"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 170;
        const lx = { w: 30, i: 250, h: 470 };

        /* v: the value of port in each tree; pair: the two trees a command compares;
           changed: the tree the last action wrote to; lines: the terminal below. */
        const draw = (v, pair, changed, cmd, lines, marks, note) => {
            const st = (k) => (pair && pair.includes(k) ? "n-act" : k === changed ? "n-done" : "n-idle");
            let s = "";
            const val = (k) => `<text x="${lx[k] + 75}" y="137" class="n-label">port = ${v[k]}</text>`;
            s += boxHTML(lx.w, 74, 150, 46, "Working tree", st("w")) + val("w");
            s += boxHTML(lx.i, 74, 150, 46, "Index", st("i")) + val("i");
            s += boxHTML(lx.h, 74, 150, 46, "HEAD", st("h")) + val("h");
            if (pair) {
                const [a, b] = pair;
                s += pathHTML(`M${lx[a] + 75} 70 C ${lx[a] + 75} 26, ${lx[b] + 75} 26, ${lx[b] + 75} 70`, "e-act");
                s += capHTML((lx[a] + lx[b]) / 2 + 75, 20, cmd);
            }
            s += capHTML(lx.w + 75, 160, "files on disk") + capHTML(lx.i + 75, 160, "next commit") + capHTML(lx.h + 75, 160, "last commit");
            frames.push({ stage: svgHTML(W, H, s) + codeHTML(lines, marks), note });
        };
        const minusPlus = { 1: "is-out", 2: "is-cmp" };

        draw(
            { w: 8080, i: 8080, h: 8080 }, null, "", "",
            ["$ git status -s", "# no output: the three trees are equal"], {},
            "Three trees, three gaps. <code>config.txt</code> holds <code>port = 8080</code> in all of them, so every diff command prints nothing. Each diff you know is a choice of two of these boxes."
        );
        draw(
            { w: 9090, i: 8080, h: 8080 }, null, "w", "",
            ["$ git status -s", " M config.txt", "# right letter M: changed on disk, not staged"], { 1: "is-act" },
            "You edit the file: <code>port = 9090</code> on disk. Only the working tree moved; the index and HEAD still say <code>8080</code>."
        );
        draw(
            { w: 9090, i: 8080, h: 8080 }, ["w", "i"], "", "git diff",
            ["$ git diff", "- port = 8080", "+ port = 9090"], minusPlus,
            "<code>git diff</code> with no arguments compares the <b>index with the working tree</b>: what you changed but have not staged. The <code>-</code> line is the index, the <code>+</code> line is your file."
        );
        draw(
            { w: 9090, i: 9090, h: 8080 }, null, "i", "",
            ["$ git add config.txt", "$ git status -s", "M  config.txt"], { 2: "is-act" },
            "<code>git add config.txt</code> copies the file into the index. The <code>M</code> moves to the left column: staged."
        );
        draw(
            { w: 9090, i: 9090, h: 8080 }, ["w", "i"], "", "git diff",
            ["$ git diff", "# no output"], {},
            "Run <code>git diff</code> again and it prints <b>nothing</b>. Nothing is lost: the working tree and the index are now equal (<code>9090</code> = <code>9090</code>), so this gap is empty. The change sits in the next gap."
        );
        draw(
            { w: 9090, i: 9090, h: 8080 }, ["i", "h"], "", "git diff --staged",
            ["$ git diff --staged", "- port = 8080", "+ port = 9090"], minusPlus,
            "<code>git diff --staged</code> (or <code>--cached</code>) compares <b>HEAD with the index</b>: exactly what your next commit will contain. Read it before every commit."
        );
        draw(
            { w: 7070, i: 9090, h: 8080 }, null, "w", "",
            ["$ git status -s", "MM config.txt", "# staged, then edited again"], { 1: "is-act" },
            "You edit once more: <code>port = 7070</code> on disk. Now all three trees differ, and <code>git status -s</code> shows <code>MM</code>: one letter for each gap."
        );
        draw(
            { w: 7070, i: 9090, h: 8080 }, ["w", "i"], "", "git diff",
            ["$ git diff", "- port = 9090", "+ port = 7070"], minusPlus,
            "<code>git diff</code> shows only the second edit, <code>9090</code> to <code>7070</code>. It starts from the index, so it never mentions <code>8080</code>."
        );
        draw(
            { w: 7070, i: 9090, h: 8080 }, ["w", "h"], "", "git diff HEAD",
            ["$ git diff HEAD", "- port = 8080", "+ port = 7070"], minusPlus,
            "<code>git diff HEAD</code> jumps over the index and compares <b>HEAD with the working tree</b>: everything that is not committed, staged or not."
        );
        draw(
            { w: 7070, i: 9090, h: 8080 }, null, "", "",
            ["$ git diff main..HEAD        # two commits, no working tree", "$ git diff main...feature    # feature against the merge base"], {},
            "<b>Conclusion.</b> Name the two trees and you know the command. A fourth form takes no working tree at all: <code>git diff A..B</code> compares two commits, and <code>A...B</code> compares B against the merge base &mdash; which is what a pull request shows you."
        );
        return frames;
    },
};
/* ---- 7. reset --soft / --mixed / --hard ---- */

VIZ["reset-modes"] = {
    title: "reset: one command, three stopping points",
    legend: [["lg-act", "moved"], ["lg-out", "lost / no branch"], ["lg-done", "kept"], ["lg-cmp", "looked at"], ["lg-idle", "unchanged"]],
    options: [
        { value: "soft", label: "--soft" },
        { value: "mixed", label: "--mixed (default)" },
        { value: "hard", label: "--hard" },
    ],
    build(option) {
        const mode = option || "soft";
        const frames = [];
        const W = 620;
        const H = 220;

        const trunk = [
            { id: "a1", x: 90, y: 150 },
            { id: "b2", x: 250, y: 150 },
            { id: "c3", x: 410, y: 150 },
        ];
        const edges = [["b2", "a1"], ["c3", "b2"]];
        /* The commit you make after a soft or mixed reset sits above the old line. */
        const s4 = { id: "s4", x: 250, y: 62 };

        const trees = (w, i, h) =>
            panesHTML([
                { title: "Working tree", items: w.map(([text, cls]) => ({ text, cls })) },
                { title: "Index", items: i.map(([text, cls]) => ({ text, cls })) },
                { title: "HEAD", items: h.map(([text, cls]) => ({ text, cls })) },
            ]);

        /* states: { commitId: class }; refs: dagHTML refs; extraCommit: add s4 */
        const push = (states, refs, w, i, h, note, withS4 = false) =>
            frames.push({
                stage:
                    dagHTML(
                        W,
                        H,
                        [...trunk, ...(withS4 ? [s4] : [])].map((c) => ({ ...c, state: states[c.id] || "n-idle" })),
                        withS4 ? [...edges, ["s4", "a1", states.s4 === "n-done" ? "e-done" : "e-idle"]] : edges,
                        refs
                    ) + trees(w, i, h),
                note,
            });

        const mainAt = (id, state = "n-act") => ({ at: id, label: "main", state, dy: -58 });
        const gone = { a1: "n-act", b2: "n-out", c3: "n-out" };

        push({}, [mainAt("c3")], [["app.py v3"]], [["app.py v3"]], [["app.py v3"]],
            "Three commits and a clean tree. Each commit changed <code>app.py</code>: <code>a1</code> holds version 1, <code>b2</code> version 2, <code>c3</code> version 3. All three trees hold <code>v3</code>.");
        push({ b2: "n-cmp", c3: "n-cmp" }, [mainAt("c3")], [["app.py v3"]], [["app.py v3"]], [["app.py v3"]],
            "You decide that <code>b2</code> and <code>c3</code> should not stay as they are. Nothing is pushed yet, so you may move the branch back to <code>a1</code>.");
        push({ a1: "n-act" }, [mainAt("c3", "n-idle"), { at: "a1", label: "target", state: "n-act", dy: 40 }], [["app.py v3"]], [["app.py v3"]], [["app.py v3"]],
            `You run <code>git reset --${mode} a1</code>. A reset has up to three steps: move the branch, reset the index, overwrite the working tree. The mode only decides after which step it stops.`);
        push(gone, [mainAt("a1")], [["app.py v3"]], [["app.py v3"]], [["app.py v1", "is-act"]],
            "Step 1, the same in every mode: the branch that HEAD names now points at <code>a1</code>, so HEAD's content is <code>v1</code>. <code>b2</code> and <code>c3</code> still exist &mdash; no branch names them any more.");

        if (mode === "soft") {
            push(gone, [mainAt("a1")], [["app.py v3", "is-done"]], [["app.py v3", "is-done"]], [["app.py v1"]],
                "<code>--soft</code> stops there. The index and the working tree were not touched and keep <code>v3</code>.");
            push(gone, [mainAt("a1")], [["app.py v3"]], [["app.py v3", "is-cmp"]], [["app.py v1", "is-cmp"]],
                "Look at the gap between HEAD (<code>v1</code>) and the index (<code>v3</code>): it is the work of both undone commits, already <b>staged</b>. <code>git status</code> shows <code>M&nbsp; app.py</code>.");
            push({ a1: "n-idle", b2: "n-out", c3: "n-out", s4: "n-done" }, [{ at: "s4", label: "main", state: "n-done", dy: -58 }], [["app.py v3"]], [["app.py v3"]], [["app.py v3", "is-done"]],
                "<code>git commit</code> turns the staged <code>v3</code> into one new commit <code>s4</code>. That is the squash trick: <code>git reset --soft HEAD~2 &amp;&amp; git commit</code> makes one commit out of two and loses nothing.", true);
            push({ b2: "n-out", c3: "n-out" }, [{ at: "s4", label: "main", state: "n-idle", dy: -58 }, { at: "c3", label: "in reflog", state: "n-cmp", dy: 40 }], [["app.py v3"]], [["app.py v3"]], [["app.py v3"]],
                "<b>Conclusion.</b> <code>--soft</code> moves only the branch, so your work stays staged. The old commits also survive: <code>git reflog</code> still lists <code>c3</code>, and <code>git reset --hard c3</code> undoes the undo.", true);
        } else if (mode === "mixed") {
            push(gone, [mainAt("a1")], [["app.py v3"]], [["app.py v1", "is-act"]], [["app.py v1"]],
                "Step 2: <code>--mixed</code> also copies HEAD into the index. The index now holds <code>v1</code>, so nothing is staged any more.");
            push(gone, [mainAt("a1")], [["app.py v3", "is-done"]], [["app.py v1"]], [["app.py v1"]],
                "<code>--mixed</code> stops there. The working tree keeps <code>v3</code>: every line you typed is still on disk, only <b>unstaged</b>. <code>git status</code> shows <code>&nbsp;M app.py</code>. This is the default, and the safe one.");
            push(gone, [mainAt("a1")], [["app.py v3"]], [["app.py v2", "is-act"]], [["app.py v1"]],
                "Now you can build better commits. <code>git add -p app.py</code> stages only the lines of the first change: the index holds <code>v2</code>, the rest waits on disk.");
            push({ a1: "n-idle", b2: "n-out", c3: "n-out", s4: "n-done" }, [{ at: "s4", label: "main", state: "n-done", dy: -58 }], [["app.py v3", "is-done"]], [["app.py v2"]], [["app.py v2", "is-done"]],
                "<code>git commit</code> records <code>v2</code> as the new commit <code>s4</code>. The remaining lines of <code>v3</code> are still in the working tree, ready for the next commit.", true);
            push({ b2: "n-out", c3: "n-out" }, [{ at: "s4", label: "main", state: "n-idle", dy: -58 }, { at: "c3", label: "in reflog", state: "n-cmp", dy: 40 }], [["app.py v3"]], [["app.py v2"]], [["app.py v2"]],
                "<b>Conclusion.</b> <code>--mixed</code> moves the branch and empties the staging area, but never touches your files. The old commits survive too: <code>git reflog</code> still lists <code>c3</code>.", true);
        } else {
            push(gone, [mainAt("a1")], [["app.py v3"]], [["app.py v1", "is-act"]], [["app.py v1"]],
                "Step 2: like <code>--mixed</code>, <code>--hard</code> copies HEAD into the index. The index now holds <code>v1</code>.");
            push(gone, [mainAt("a1")], [["app.py v1", "is-out"]], [["app.py v1"]], [["app.py v1"]],
                "Step 3, only in <code>--hard</code>: the index is copied over your <b>working tree</b>. <code>v3</code> is gone from disk. Here that is harmless, because <code>v3</code> was committed in <code>c3</code>.");
            push(gone, [mainAt("a1")], [["app.py v1"], ["unsaved edits: gone", "is-out"]], [["app.py v1"]], [["app.py v1"]],
                "The danger: edits that were <b>never committed</b> are overwritten in the same step, and no reflog brings them back. So commit or <code>git stash</code> first, or use <code>git reset --keep</code>, which stops when it would overwrite local edits.");
            push({ a1: "n-act", b2: "n-out", c3: "n-out" }, [mainAt("a1", "n-idle"), { at: "c3", label: "in reflog", state: "n-cmp", dy: 40 }], [["app.py v1"]], [["app.py v1"]], [["app.py v1"]],
                "<b>Conclusion.</b> <code>--hard</code> makes all three trees equal to the target. Committed work survives it: <code>git reflog</code> still lists <code>c3</code>, and <code>git reset --hard c3</code> undoes the undo. Uncommitted work does not.");
        }
        return frames;
    },
};

/* ---- 8. revert ---- */

VIZ["revert-flow"] = {
    title: "revert: undo by adding, not by deleting",
    legend: [["lg-out", "bad or thrown away"], ["lg-done", "the undo commit"], ["lg-act", "just moved"], ["lg-idle", "history"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 230;
        const base = [
            { id: "a1", x: 90, y: 120 },
            { id: "b2", x: 220, y: 120 },
            { id: "c3", x: 350, y: 120 },
            { id: "d4", x: 480, y: 120 },
        ];
        const e5 = { id: "e5", x: 590, y: 120 };
        const edges = [["b2", "a1"], ["c3", "b2"], ["d4", "c3"]];
        const bad = (list) => list.map((c) => ({ ...c, state: c.state || (c.id === "c3" ? "n-out" : "n-idle") }));
        const local = (at, state = "n-idle") => ({ at, label: "main", state, dy: -58 });
        const remote = (at, state = "n-idle") => ({ at, label: "origin/main", state, dy: 40 });

        const push = (commits, ed, refs, extra, note) =>
            frames.push({ stage: dagHTML(W, H, commits, ed, refs) + (extra || ""), note });

        push(bad(base), edges, [local("d4"), remote("d4")], "",
            "Four commits. <code>c3</code> shipped a bug, and <code>d4</code> is good work built on top of it. Both are pushed: <code>origin/main</code> shows that your teammates already have them.");
        push(
            base.map((c) => ({ ...c, state: ["c3", "d4"].includes(c.id) ? "n-out" : "n-idle" })),
            edges,
            [local("b2", "n-act"), remote("d4")],
            "",
            "The tempting way, <code>git reset --hard b2</code>, would throw away <code>d4</code> too and leave your <code>main</code> behind the server. A plain push is rejected, and a forced one breaks everyone who pulled. Do not do this on a shared branch."
        );
        push(
            bad(base),
            edges,
            [local("d4"), remote("d4")],
            codeHTML(["$ git show c3", "-  timeout = 30", "+  timeout = 0"], { 1: "is-out", 2: "is-cmp" }),
            "Instead, leave the branch where it is and look at what <code>c3</code> changed: it replaced <code>timeout = 30</code> with <code>timeout = 0</code>. You want the opposite of this one patch, on top of <code>d4</code>."
        );
        push(
            bad(base),
            edges,
            [local("d4"), remote("d4")],
            codeHTML(["$ git revert c3", "-  timeout = 0", "+  timeout = 30"], { 0: "is-act", 1: "is-out", 2: "is-cmp" }),
            "<code>git revert c3</code> turns the patch around: every <code>-</code> becomes a <code>+</code>. Git applies this inverse patch to your working tree and index. The work of <code>d4</code> is not touched."
        );
        push(
            bad([...base, { ...e5, state: "n-done" }]),
            [...edges, ["e5", "d4", "e-done"]],
            [local("e5", "n-act"), remote("d4")],
            "",
            "Git commits the result as a <b>new</b> commit <code>e5</code>, and <code>main</code> moves forward by one. <code>c3</code> and <code>d4</code> keep their ids; nothing was rewritten."
        );
        push(
            bad([...base, { ...e5, state: "n-done" }]),
            [...edges, ["e5", "d4"]],
            [local("e5"), remote("e5", "n-act")],
            "",
            "A plain <code>git push</code> works: the server only has to add <code>e5</code> after <code>d4</code>. No force is needed, and a teammate's next <code>git pull</code> is a simple fast-forward."
        );
        push(
            bad([...base, e5]),
            [...edges, ["e5", "d4"]],
            [local("e5"), remote("e5")],
            codeHTML(["$ git log --oneline -n 3", "e5 Revert \"set timeout to 0\"", "d4 add retry button", "c3 set timeout to 0"], { 1: "is-cmp", 3: "is-out" }),
            "The history now tells the whole story: the mistake <code>c3</code> and its undo <code>e5</code> are both visible. Like an accountant, you added a correcting entry and erased nothing."
        );
        push(
            bad([...base, e5]),
            [...edges, ["e5", "d4"]],
            [local("e5"), remote("e5")],
            "",
            "<b>Conclusion.</b> Use <b>revert</b> for anything other people already have, and <b>reset</b> only for commits that never left your machine. One special case: reverting a <em>merge</em> commit needs <code>-m 1</code> to say which parent is the mainline."
        );
        return frames;
    },
};

/* ---- 9. Merge shapes ---- */

VIZ["merge-types"] = {
    title: "Three things git merge can do",
    legend: [["lg-act", "HEAD"], ["lg-done", "result"], ["lg-cmp", "merge base / compared"], ["lg-out", "in the way / undone"], ["lg-idle", "existing"]],
    options: [
        { value: "ff", label: "Fast-forward" },
        { value: "three", label: "Three-way merge" },
        { value: "noff", label: "--no-ff" },
    ],
    build(option) {
        const mode = option || "ff";
        const frames = [];
        const W = 660;
        const H = 250;
        const st = (list, states) => list.map((c) => ({ ...c, state: states[c.id] || "n-idle" }));
        /* after: HTML placed under the graph; inSvg: extra SVG drawn inside it */
        const push = (commits, ed, refs, note, after = "", inSvg = "") => frames.push({ stage: dagHTML(W, H, commits, ed, refs, inSvg) + after, note });

        if (mode === "ff") {
            const a1 = { id: "a1", x: 100, y: 150 };
            const b2 = { id: "b2", x: 240, y: 150 };
            const c3 = { id: "c3", x: 380, y: 150 };
            const d4 = { id: "d4", x: 520, y: 150 };
            const cs = [a1, b2, c3, d4];
            const ed = [["b2", "a1"], ["c3", "b2"], ["d4", "c3"]];

            push([a1, b2], [["b2", "a1"]], [{ at: "b2", label: "main", state: "n-act", dy: -58 }],
                "<code>main</code> has two commits and HEAD is on it. You are about to start a small feature.");
            push(st(cs, { c3: "n-done", d4: "n-done" }), [["b2", "a1"], ["c3", "b2", "e-done"], ["d4", "c3", "e-done"]], [
                { at: "b2", label: "main", dy: -58 },
                { at: "d4", label: "feature", state: "n-act", dy: 40 },
            ], "<code>git switch -c feature</code>, then two commits: <code>c3</code> and <code>d4</code>. Only <code>feature</code> advanced. Nobody committed to <code>main</code> in the meantime.");
            push(cs, ed, [
                { at: "b2", label: "main", state: "n-act", dy: -58 },
                { at: "d4", label: "feature", dy: 40 },
            ], "<code>git switch main</code> puts HEAD back on <code>main</code>, which still points at <code>b2</code>. Now you run <code>git merge feature</code>.");
            push(st(cs, { b2: "n-cmp" }), ed, [
                { at: "b2", label: "main", state: "n-act", dy: -58 },
                { at: "d4", label: "feature", dy: 40 },
                { at: "b2", label: "merge base", state: "n-cmp", dy: 40 },
            ], "Git first finds the <b>merge base</b>: the newest commit that both tips can reach. Here it is <code>b2</code> &mdash; the very commit <code>main</code> points at.");
            push(st(cs, { b2: "n-cmp" }), [["b2", "a1"], ["c3", "b2", "e-act"], ["d4", "c3", "e-act"]], [
                { at: "b2", label: "main", state: "n-act", dy: -58 },
                { at: "d4", label: "feature", dy: 40 },
            ], "Merge base = tip of <code>main</code> means that <code>main</code> has nothing of its own to bring in. <code>d4</code> already contains all of <code>main</code>, so there is nothing to reconcile and a merge commit would add nothing.");
            push(st(cs, { d4: "n-done" }), ed, [
                { at: "d4", label: "main", state: "n-act", dy: -58 },
                { at: "d4", label: "feature", dy: 40 },
            ], "Git just writes the id of <code>d4</code> into <code>main</code> and prints <code>Fast-forward</code>. No new commit, no new object: the pointer slid forward along the arrows.");
            push(cs, ed, [{ at: "d4", label: "main", state: "n-act", dy: -58 }],
                "<code>git branch -d feature</code> removes the second name. It is safe: <code>-d</code> only deletes a branch whose commits are already merged.");
            push(
                st([a1, b2, { ...c3, y: 66 }, { ...d4, y: 66 }, { id: "e5", x: 380, y: 150 }], { e5: "n-out" }),
                [["b2", "a1"], ["c3", "b2"], ["d4", "c3"], ["e5", "b2", "e-act"]],
                [
                    { at: "e5", label: "main", state: "n-act", dy: 40 },
                    { at: "d4", label: "feature", dy: -48 },
                ],
                "What if a teammate had pushed <code>e5</code> to <code>main</code> first? Then <code>main</code> has moved, sliding is impossible, and <code>git merge --ff-only feature</code> stops with <code>fatal: Not possible to fast-forward</code>. A plain <code>git merge</code> makes a three-way merge instead."
            );
            push(cs, ed, [{ at: "d4", label: "main", dy: -58 }],
                "<b>Conclusion.</b> A fast-forward only moves a pointer, so the history stays one straight line and nothing records that a branch ever existed. Use <code>--no-ff</code> when that record matters.");
            return frames;
        }

        const cs = [
            { id: "a1", x: 100, y: 150 },
            { id: "b2", x: 230, y: 150 },
            { id: "c3", x: 360, y: 150 },
            { id: "x4", x: 230, y: 60 },
            { id: "y5", x: 360, y: 60 },
        ];
        const ed = [["b2", "a1"], ["c3", "b2"], ["x4", "a1"], ["y5", "x4"]];

        if (mode === "three") {
            const m6 = { id: "m6", x: 500, y: 105 };
            push(cs, ed, [
                { at: "c3", label: "main", state: "n-act", dy: 40 },
                { at: "y5", label: "feature", dy: -48 },
            ], "Both branches moved since they split: <code>main</code> gained <code>b2</code> and <code>c3</code>, <code>feature</code> gained <code>x4</code> and <code>y5</code>. HEAD is on <code>main</code> and you run <code>git merge feature</code>.");
            push(st(cs, { c3: "n-out" }), [["b2", "a1"], ["c3", "b2"], ["x4", "a1", "e-act"], ["y5", "x4", "e-act"]], [
                { at: "c3", label: "main", state: "n-act", dy: 40 },
                { at: "y5", label: "feature", dy: -48 },
            ], "Can <code>main</code> simply slide forward? Walk back from <code>y5</code>: <code>x4</code>, then <code>a1</code>. The walk never meets <code>c3</code>, so <code>y5</code> does not contain <code>main</code>'s work. A fast-forward is impossible.");
            push(st(cs, { a1: "n-cmp" }), ed, [
                { at: "c3", label: "main", state: "n-act", dy: 40 },
                { at: "y5", label: "feature", dy: -48 },
                { at: "a1", label: "merge base", state: "n-cmp", dy: 40 },
            ], "Git finds the <b>merge base</b> <code>a1</code> &mdash; the newest commit reachable from both tips. It is the last state both sides agreed on.");
            push(st(cs, { a1: "n-cmp", c3: "n-cmp", y5: "n-cmp" }), ed, [
                { at: "c3", label: "main", state: "n-act", dy: 40 },
                { at: "y5", label: "feature", dy: -48 },
            ], "Three-way merge compares <em>base with ours</em> and <em>base with theirs</em>, file by file. <code>main</code> changed only <code>config.yml</code>; <code>feature</code> changed only <code>app.py</code>.",
                panesHTML([
                    { title: "base a1", items: ["config.yml v1", "app.py v1"] },
                    { title: "ours c3", items: [{ text: "config.yml v2", cls: "is-act" }, "app.py v1"] },
                    { title: "theirs y5", items: ["config.yml v1", { text: "app.py v2", cls: "is-act" }] },
                ]));
            push(st(cs, { a1: "n-cmp", c3: "n-cmp", y5: "n-cmp" }), ed, [
                { at: "c3", label: "main", state: "n-act", dy: 40 },
                { at: "y5", label: "feature", dy: -48 },
            ], "For each file the side that changed it wins, because the other side still equals the base. The merged snapshot takes <code>config.yml v2</code> from ours and <code>app.py v2</code> from theirs. Had both changed the same lines, Git would stop with a conflict (§9).",
                panesHTML([
                    { title: "ours c3", items: [{ text: "config.yml v2", cls: "is-act" }, "app.py v1"] },
                    { title: "theirs y5", items: ["config.yml v1", { text: "app.py v2", cls: "is-act" }] },
                    { title: "merged result", items: [{ text: "config.yml v2", cls: "is-done" }, { text: "app.py v2", cls: "is-done" }] },
                ]));
            push(st([...cs, m6], { m6: "n-done" }), [...ed, ["m6", "c3", "e-done"], ["m6", "y5", "e-done"]], [
                { at: "m6", label: "main", state: "n-act", dy: 48 },
                { at: "y5", label: "feature", dy: -48 },
            ], "Git stores that snapshot as a <b>merge commit</b> <code>m6</code> with two parents, and <code>main</code> moves onto it. <code>feature</code> does not move.");
            push(st([...cs, m6], {}), [...ed, ["m6", "c3", "e-act"], ["m6", "y5"]], [
                { at: "m6", label: "main", state: "n-act", dy: 48 },
                { at: "y5", label: "feature", dy: -48 },
            ], "The order of the parents matters. The <b>first parent</b> <code>c3</code> is where you were; the second, <code>y5</code>, is what you merged in. <code>git log --first-parent</code> follows only the first and shows one line per merged branch.",
                "", capHTML(428, 157, "parent 1") + capHTML(440, 66, "parent 2"));
            push([...cs, m6], [...ed, ["m6", "c3"], ["m6", "y5"]], [{ at: "m6", label: "main", dy: 48 }],
                "<b>Conclusion.</b> After <code>git branch -d feature</code> the commits <code>x4</code> and <code>y5</code> are still reachable through <code>m6</code>. Nothing was rewritten: every original commit keeps its id. That is why merging is always safe on shared branches.");
            return frames;
        }

        /* --no-ff */
        const ff = [
            { id: "a1", x: 110, y: 150 },
            { id: "b2", x: 250, y: 150 },
            { id: "x4", x: 250, y: 60 },
            { id: "y5", x: 390, y: 60 },
        ];
        const ffEd = [["b2", "a1"], ["x4", "b2"], ["y5", "x4"]];
        const m6 = { id: "m6", x: 510, y: 105 };
        const merged = [...ffEd, ["m6", "b2"], ["m6", "y5"]];

        push(ff, ffEd, [
            { at: "b2", label: "main", state: "n-act", dy: 40 },
            { at: "y5", label: "feature", dy: -48 },
        ], "A situation that could fast-forward: <code>feature</code> added <code>x4</code> and <code>y5</code>, and <code>main</code> has not moved from <code>b2</code>. HEAD is on <code>main</code>.");
        push(st(ff, { y5: "n-cmp" }), [["b2", "a1"], ["x4", "b2", "e-act"], ["y5", "x4", "e-act"]], [
            { at: "y5", label: "main", state: "n-cmp", dy: 40 },
            { at: "y5", label: "feature", dy: -48 },
        ], "A plain <code>git merge feature</code> would slide <code>main</code> up to <code>y5</code>. Afterwards the history is one line <code>a1, b2, x4, y5</code>, and nobody can see which commits formed the feature.");
        push(st(ff, { b2: "n-cmp" }), ffEd, [
            { at: "b2", label: "main", state: "n-act", dy: 40 },
            { at: "y5", label: "feature", dy: -48 },
        ], "So you run <code>git merge --no-ff feature</code>. The merge base is still <code>b2</code>, the tip of <code>main</code>, so there is nothing to reconcile &mdash; but Git is told to create a commit anyway.");
        push(st([...ff, m6], { m6: "n-done" }), [...ffEd, ["m6", "b2", "e-done"], ["m6", "y5", "e-done"]], [
            { at: "m6", label: "main", state: "n-act", dy: 48 },
            { at: "y5", label: "feature", dy: -48 },
        ], "Git writes the merge commit <code>m6</code> with two parents: <code>b2</code> first, <code>y5</code> second. Its files are identical to <code>y5</code>; what it adds is the <em>shape</em>.");
        push([...ff, m6], merged, [{ at: "m6", label: "main", state: "n-act", dy: 48 }],
            "<code>git branch -d feature</code> removes the name, but the bubble stays: the two parents of <code>m6</code> record forever where the feature started and ended.");
        push(st([...ff, m6], { a1: "n-cmp", b2: "n-cmp", m6: "n-cmp" }), [["b2", "a1", "e-act"], ["x4", "b2"], ["y5", "x4"], ["m6", "b2", "e-act"], ["m6", "y5"]], [{ at: "m6", label: "main", state: "n-act", dy: 48 }],
            "<code>git log --first-parent main</code> follows only the first parents: <code>m6, b2, a1</code>. The log reads as one line per feature, and <code>x4</code>, <code>y5</code> are the details inside.");
        push(
            st([...ff, m6, { id: "r7", x: 610, y: 105 }], { x4: "n-out", y5: "n-out", r7: "n-done" }),
            [...merged, ["r7", "m6", "e-done"]],
            [{ at: "r7", label: "main", state: "n-act", dy: 48 }],
            "And if the feature turns out to be bad? <code>git revert -m 1 m6</code> adds one commit <code>r7</code> that undoes <code>x4</code> and <code>y5</code> together. <code>-m 1</code> says: keep the first-parent side."
        );
        push([...ff, m6], merged, [{ at: "m6", label: "main", dy: 48 }],
            "<b>Conclusion.</b> <code>--no-ff</code> buys a visible, revertable unit per feature; the cost is one extra commit per merge and a busier graph. Teams usually choose one policy for the whole repo with <code>merge.ff</code> rather than deciding per merge.");
        return frames;
    },
};

/* ---- 10. Merge conflicts ---- */

VIZ["merge-conflict"] = {
    title: "What a conflict actually is, and how to end it",
    legend: [["lg-act", "ours"], ["lg-cmp", "theirs"], ["lg-out", "conflicted"], ["lg-done", "resolved"]],
    build() {
        const frames = [];
        const push = (stage, note) => frames.push({ stage, note });

        push(
            panesHTML([
                { title: "base", items: ["timeout: 30"] },
                { title: "ours (main)", items: [{ text: "timeout: 60", cls: "is-act" }] },
                { title: "theirs (feature)", items: [{ text: "timeout: 10", cls: "is-cmp" }] },
            ]),
            "Both branches edited the <em>same line</em> of the same file, and they disagree. Git has no rule for choosing, so it refuses to guess."
        );
        push(
            codeHTML(
                [
                    "server:",
                    "<<<<<<< HEAD",
                    "  timeout: 60",
                    "=======",
                    "  timeout: 10",
                    ">>>>>>> feature",
                    "  retries: 3",
                ],
                { 1: "is-out", 3: "is-out", 5: "is-out", 2: "is-act", 4: "is-cmp" }
            ),
            "Git writes both versions into the file with markers. Between <code>&lt;&lt;&lt;</code> and <code>===</code> is <b>yours</b>; between <code>===</code> and <code>&gt;&gt;&gt;</code> is <b>theirs</b>."
        );
        push(
            panesHTML([
                { title: "Working tree", items: [{ text: "config.yml (markers)", cls: "is-out" }] },
                { title: "Index", items: [{ text: "stage 1 base", cls: "is-cmp" }, { text: "stage 2 ours", cls: "is-act" }, { text: "stage 3 theirs", cls: "is-cmp" }] },
                { title: "HEAD", items: ["config.yml"] },
            ]),
            "Meanwhile the index holds <b>three</b> entries for that path instead of one. That is literally what &lsquo;unmerged&rsquo; means &mdash; see it with <code>git ls-files -u</code>."
        );
        push(
            codeHTML(["server:", "  timeout: 45", "  retries: 3"], { 1: "is-act" }),
            "You edit the file into the answer you actually want. Resolution is a human decision, not a command &mdash; often neither side verbatim."
        );
        push(
            panesHTML([
                { title: "Working tree", items: [{ text: "config.yml", cls: "is-done" }] },
                { title: "Index", items: [{ text: "config.yml", cls: "is-done" }] },
                { title: "HEAD", items: ["config.yml"] },
            ]),
            "<code>git add config.yml</code> collapses the three stages to one. <code>git add</code> during a merge means &lsquo;I have resolved this&rsquo; &mdash; nothing else."
        );
        push(
            panesHTML([
                { title: "Working tree", items: [{ text: "config.yml", cls: "is-done" }] },
                { title: "Index", items: [{ text: "config.yml", cls: "is-done" }] },
                { title: "HEAD", items: [{ text: "merge commit", cls: "is-done" }] },
            ]),
            "<code>git commit</code> finishes the merge. If you would rather walk away, <code>git merge --abort</code> takes you back to the state before the merge."
        );
        push(
            codeHTML(
                [
                    "$ git checkout --ours   config.yml   # keep my whole file",
                    "$ git checkout --theirs config.yml   # keep their whole file",
                    "$ git checkout --merge  config.yml   # put the markers back",
                    "$ git config rerere.enabled true      # remember resolutions from now on",
                ],
                { 3: "is-done" }
            ),
            "<b>Conclusion.</b> A conflict is a question, and your edited file plus <code>git add</code> is the answer. Of the commands above, <code>rerere</code> is the one people miss: enable it once and Git replays your resolution every time the same conflict reappears."
        );
        return frames;
    },
};
/* ---- 11. Rebase versus merge ---- */

VIZ["rebase-vs-merge"] = {
    title: "Merge keeps the shape; rebase rewrites it",
    legend: [["lg-act", "HEAD / yours"], ["lg-done", "new commit"], ["lg-out", "abandoned original"], ["lg-cmp", "merge base / compared"], ["lg-idle", "existing"]],
    options: [
        { value: "merge", label: "git merge main" },
        { value: "rebase", label: "git rebase main" },
    ],
    build(option) {
        const mode = option || "merge";
        const frames = [];
        const W = 680;
        const H = 250;

        const trunk = [
            { id: "a1", x: 100, y: 160 },
            { id: "b2", x: 230, y: 160 },
            { id: "c3", x: 360, y: 160 },
        ];
        const topo = [["b2", "a1"], ["c3", "b2"]];
        const feat = [
            { id: "x4", x: 230, y: 66 },
            { id: "y5", x: 360, y: 66 },
        ];
        const featEd = [["x4", "a1"], ["y5", "x4"]];
        const st = (list, states) => list.map((c) => ({ ...c, state: states[c.id] || "n-idle" }));
        const push = (commits, ed, refs, note, after = "") => frames.push({ stage: dagHTML(W, H, commits, ed, refs) + after, note });
        const mainRef = (at = "c3", state = "n-idle") => ({ at, label: "main", state, dy: 46 });

        push([...trunk, ...feat], [...topo, ...featEd], [mainRef(), { at: "y5", label: "feature", state: "n-act", dy: -50 }],
            "You branched at <code>a1</code> and wrote <code>x4</code>, <code>y5</code>. Meanwhile <code>main</code> gained <code>b2</code> and <code>c3</code>. HEAD is on <code>feature</code>, and your work no longer sits on top of the trunk.");

        if (mode === "merge") {
            const m6 = { id: "m6", x: 490, y: 66 };
            const d7 = { id: "d7", x: 490, y: 160 };
            const m8 = { id: "m8", x: 610, y: 66 };
            const once = [...topo, ...featEd, ["m6", "y5"], ["m6", "c3"]];
            const twice = [...once, ["d7", "c3"], ["m8", "m6"], ["m8", "d7"]];

            push(st([...trunk, ...feat], { b2: "n-cmp", c3: "n-cmp" }), [...topo, ...featEd], [mainRef(), { at: "y5", label: "feature", state: "n-act", dy: -50 }],
                "The problem: <code>b2</code> and <code>c3</code> are missing from your branch. You test your feature against an old <code>main</code>, and the difference grows with every day.");
            push(st([...trunk, ...feat], { a1: "n-cmp" }), [...topo, ...featEd], [
                mainRef(),
                { at: "y5", label: "feature", state: "n-act", dy: -50 },
                { at: "a1", label: "base", state: "n-cmp", dy: 46 },
            ], "<code>git merge main</code> (while on <code>feature</code>) first finds the merge base <code>a1</code>, the last commit both sides share.");
            push(st([...trunk, ...feat], { a1: "n-cmp", c3: "n-cmp", y5: "n-cmp" }), [...topo, ...featEd], [mainRef(), { at: "y5", label: "feature", state: "n-act", dy: -50 }],
                "It compares the base with each tip, <b>once</b> for the whole branch: <em>ours</em> is your side (<code>a1</code> to <code>y5</code>), <em>theirs</em> is the branch you merge in (<code>a1</code> to <code>c3</code>). A conflict, if there is one, is solved here in one round.");
            push(st([...trunk, ...feat, m6], { m6: "n-done" }), [...topo, ...featEd, ["m6", "y5", "e-done"], ["m6", "c3", "e-done"]], [mainRef(), { at: "m6", label: "feature", state: "n-act", dy: -50 }],
                "One new commit <code>m6</code> with two parents, and <code>feature</code> moves onto it. <code>x4</code> and <code>y5</code> keep their ids, so anyone who already pulled <code>feature</code> is unaffected and a plain <code>git push</code> works.");
            push(st([...trunk, ...feat, m6, d7, m8], { d7: "n-cmp", m8: "n-done" }), [...once, ["d7", "c3"], ["m8", "m6", "e-done"], ["m8", "d7", "e-done"]], [mainRef("d7"), { at: "m8", label: "feature", state: "n-act", dy: -50 }],
                "Next week <code>main</code> gains <code>d7</code>, and you merge again: another merge commit <code>m8</code>. Each catch-up adds one, so a long-lived branch collects &ldquo;railroad tracks&rdquo; in <code>git log --graph</code>.");
            push(st([...trunk, ...feat, m6, d7, m8], {}), twice, [
                { at: "m8", label: "main", state: "n-done", dy: 46 },
                { at: "m8", label: "feature", state: "n-idle", dy: -50 },
            ], "The feature is done: <code>git switch main</code>, <code>git merge feature</code>. <code>main</code> at <code>d7</code> is an ancestor of <code>m8</code>, so it fast-forwards. Both merge commits become part of <code>main</code>'s history for good.");
            push([...trunk, ...feat, m6, d7, m8], twice, [{ at: "m8", label: "main", dy: 46 }],
                "<b>Conclusion.</b> Merge never changes a hash, so it is always safe for commits that others have. The cost: the graph forks and rejoins, and every catch-up leaves a merge commit. The benefit: the history is a true record of what happened.");
            return frames;
        }

        const x4n = { id: "x4'", x: 490, y: 160 };
        const y5n = { id: "y5'", x: 610, y: 160 };

        push(st([...trunk, ...feat], { x4: "n-act", y5: "n-act" }), [...topo, ["x4", "a1", "e-act"], ["y5", "x4", "e-act"]], [mainRef(), { at: "y5", label: "feature", state: "n-act", dy: -50 }],
            "<code>git rebase main</code> first works out which commits are yours: everything reachable from <code>feature</code> but not from <code>main</code>, so <code>x4</code> and <code>y5</code>. Git saves each one as a patch.");
        push([...trunk, ...feat], [...topo, ...featEd], [mainRef(), { at: "c3", label: "HEAD", state: "n-act", dy: -58 }, { at: "y5", label: "feature", dy: -50 }],
            "Then HEAD leaves your branch and jumps to the new base <code>c3</code>, the tip of <code>main</code>. The label <code>feature</code> stays on <code>y5</code> for now. From here Git replays your patches one by one.");
        push(st([...trunk, ...feat, x4n], { x4: "n-cmp", "x4'": "n-done" }), [...topo, ...featEd, ["x4'", "c3", "e-done"]], [mainRef(), { at: "x4'", label: "HEAD", state: "n-act", dy: 46 }, { at: "y5", label: "feature", dy: -50 }],
            "The patch of <code>x4</code> is applied on top of <code>c3</code> and committed. Same change, same message, but a different parent means a different hash: <code>x4'</code> is a <b>new commit</b>, not a moved one.");
        push(st([...trunk, ...feat, x4n], { y5: "n-cmp", "x4'": "n-idle" }), [...topo, ...featEd, ["x4'", "c3"]], [mainRef(), { at: "x4'", label: "HEAD", state: "n-act", dy: 46 }, { at: "y5", label: "feature", dy: -50 }],
            "Now the patch of <code>y5</code>. Suppose it touches a line that <code>main</code> also changed: the rebase <b>pauses</b>. Careful with the names: <em>ours</em> is the new base (HEAD, <code>main</code>'s side) and <em>theirs</em> is your own commit. Fix the file, <code>git add</code> it, then <code>git rebase --continue</code>.",
            codeHTML(["<<<<<<< HEAD", "timeout = 60", "=======", "timeout = 10", ">>>>>>> y5 (set timeout to 10)"], { 1: "is-act", 3: "is-cmp", 0: "is-out", 2: "is-out", 4: "is-out" }));
        push(st([...trunk, ...feat, x4n, y5n], { "y5'": "n-done" }), [...topo, ...featEd, ["x4'", "c3"], ["y5'", "x4'", "e-done"]], [mainRef(), { at: "y5'", label: "HEAD", state: "n-act", dy: 46 }, { at: "y5", label: "feature", dy: -50 }],
            "After <code>--continue</code> the second copy <code>y5'</code> exists. Conflicts are resolved <em>per commit</em>, which is why a long rebase can ask about the same lines several times.");
        push(st([...trunk, ...feat, x4n, y5n], { x4: "n-out", y5: "n-out" }), [...topo, ...featEd, ["x4'", "c3"], ["y5'", "x4'"]], [mainRef(), { at: "y5'", label: "feature", state: "n-act", dy: 46 }],
            "Last step: the label <code>feature</code> is moved to <code>y5'</code> and HEAD is attached to it again. The originals <code>x4</code>, <code>y5</code> have no branch any more; only the reflog still knows them.");
        push(st([...trunk, ...feat, x4n, y5n], { x4: "n-out", y5: "n-out" }), [...topo, ...featEd, ["x4'", "c3"], ["y5'", "x4'"]], [
            mainRef(),
            { at: "y5'", label: "feature", state: "n-act", dy: 46 },
            { at: "y5", label: "origin/feature", state: "n-out", dy: -50 },
        ], "The catch: if you had already pushed, the server and every teammate still have <code>x4</code>, <code>y5</code>. Your branch and theirs have now diverged. A plain push is rejected; only <code>git push --force-with-lease</code> gets through, and it breaks whoever built on the old commits.");
        push(st([...trunk, ...feat, x4n, y5n], { x4: "n-out", y5: "n-out" }), [...topo, ...featEd, ["x4'", "c3"], ["y5'", "x4'"]], [
            { at: "y5'", label: "main", state: "n-done", dy: 46 },
            { at: "y5'", label: "feature", dy: -58 },
        ], "On a private branch none of that hurts. <code>git switch main</code>, <code>git merge feature</code>: <code>main</code> at <code>c3</code> is an ancestor of <code>y5'</code>, so it fast-forwards. No merge commit is needed.");
        push([...trunk, x4n, y5n], [...topo, ["x4'", "c3"], ["y5'", "x4'"]], [{ at: "y5'", label: "main", dy: 46 }],
            "<b>Conclusion.</b> Rebase gives one straight line, at the price of new hashes. So the golden rule: <b>rebase commits that only you use; merge or revert everything that others already have.</b>");
        return frames;
    },
};

/* ---- 12. Interactive rebase ---- */

VIZ["interactive-rebase"] = {
    title: "Interactive rebase: editing your own history",
    legend: [["lg-act", "being edited"], ["lg-done", "result"], ["lg-out", "dropped"], ["lg-idle", "untouched"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 190;
        const row = (ids, states = {}) =>
            ids.map((id, i) => ({ id, x: 90 + i * 108, y: 110, state: states[id] || "n-idle" }));
        const edgesFor = (ids) => ids.slice(1).map((id, i) => [id, ids[i]]);

        const ids = ["a1", "b2", "c3", "d4", "e5"];
        const todo = [
            "pick b2  add parser",
            "pick c3  fix typo",
            "pick d4  wip",
            "pick e5  add tests",
        ];

        frames.push({
            stage: dagHTML(W, H, row(ids), edgesFor(ids), [{ at: "e5", label: "feature", dy: -50 }]),
            note: "Four commits on your branch, and they are honest but untidy: a typo fix, a &lsquo;wip&rsquo;, and tests that belong with the feature.",
        });
        frames.push({
            stage: dagHTML(W, H, row(ids, { b2: "n-act", c3: "n-act", d4: "n-act", e5: "n-act" }), edgesFor(ids), [{ at: "e5", label: "feature", dy: -50 }]) + codeHTML(todo),
            note: "<code>git rebase -i a1</code> opens a <b>todo list</b> &mdash; one line per commit, oldest first. Note the order is the opposite of <code>git log</code>.",
        });
        frames.push({
            stage: codeHTML(
                [
                    "pick   b2  add parser",
                    "squash c3  fix typo",
                    "drop   d4  wip",
                    "reword e5  add tests",
                    "",
                    "# p, pick   = keep as is",
                    "# r, reword = keep the change, edit the message",
                    "# s, squash = fold into the previous commit, merge messages",
                    "# f, fixup  = fold in and throw the message away",
                    "# e, edit   = stop here so you can amend",
                    "# d, drop   = delete the commit",
                ],
                { 1: "is-act", 2: "is-out", 3: "is-act" }
            ),
            note: "You edit the verbs. Deleting a line deletes the commit without a question, unless you set <code>rebase.missingCommitsCheck = error</code>.",
        });
        frames.push({
            stage: dagHTML(
                W,
                H,
                [
                    { id: "a1", x: 90, y: 110 },
                    { id: "b2'", x: 240, y: 110, state: "n-done" },
                ],
                [["b2'", "a1", "e-done"]],
                [{ at: "b2'", label: "HEAD", state: "n-act", dy: -50 }]
            ) + codeHTML(todo, { 0: "is-done" }),
            note: "Git rewinds to <code>a1</code> and replays. <code>b2</code> is applied first, producing the new commit <code>b2'</code>.",
        });
        frames.push({
            stage: dagHTML(
                W,
                H,
                [
                    { id: "a1", x: 90, y: 110 },
                    { id: "B", x: 240, y: 110, state: "n-done" },
                ],
                [["B", "a1", "e-done"]],
                [{ at: "B", label: "HEAD", state: "n-act", dy: -50 }]
            ) + codeHTML(todo, { 0: "is-done", 1: "is-done" }),
            note: "<code>squash c3</code> folds the typo fix into that same commit and opens an editor to combine the two messages. Two commits became one.",
        });
        frames.push({
            stage: dagHTML(
                W,
                H,
                [
                    { id: "a1", x: 90, y: 110 },
                    { id: "B", x: 240, y: 110 },
                ],
                [["B", "a1"]],
                [{ at: "B", label: "HEAD", state: "n-act", dy: -50 }]
            ) + codeHTML(todo, { 0: "is-done", 1: "is-done", 2: "is-out" }),
            note: "<code>drop d4</code> simply skips it. The &lsquo;wip&rsquo; commit never existed as far as the new history is concerned.",
        });
        frames.push({
            stage: dagHTML(
                W,
                H,
                [
                    { id: "a1", x: 90, y: 110 },
                    { id: "B", x: 240, y: 110 },
                    { id: "E", x: 390, y: 110, state: "n-done" },
                ],
                [["B", "a1"], ["E", "B", "e-done"]],
                [{ at: "E", label: "feature", state: "n-done", dy: -50 }]
            ) + codeHTML(todo, { 0: "is-done", 1: "is-done", 2: "is-out", 3: "is-done" }),
            note: "<code>reword e5</code> replays the change and stops for a better message. Four scrappy commits are now two reviewable ones.",
        });
        frames.push({
            stage: codeHTML(
                [
                    "$ git commit --fixup=b2        # marks a commit as a fix for b2",
                    "$ git rebase --autosquash a1     # orders and folds it (Git 2.44+ without -i)",
                    "$ git rebase --abort           # nothing happened, at any point",
                    "$ git reflog                    # the old commits are still listed",
                ],
                { 0: "is-act", 1: "is-act" }
            ),
            note: "<b>Conclusion.</b> In practice you rarely edit the list by hand: <code>--fixup</code> plus <code>--autosquash</code> does it for you. And an interactive rebase is abortable until the moment it finishes.",
        });
        return frames;
    },
};

/* ---- 13. rebase --onto ---- */

VIZ["rebase-onto"] = {
    title: "rebase --onto: moving a branch off the wrong base",
    legend: [["lg-act", "to move"], ["lg-done", "replayed"], ["lg-out", "left behind"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 680;
        const H = 380;
        const base = [
            { id: "a1", x: 90, y: 180 },
            { id: "b2", x: 210, y: 180 },
            { id: "f3", x: 330, y: 180 },
            { id: "f4", x: 450, y: 180 },
            { id: "g5", x: 330, y: 70 },
            { id: "g6", x: 450, y: 70 },
        ];
        const g5new = { id: "g5'", x: 330, y: 290 };
        const g6new = { id: "g6'", x: 450, y: 290 };
        const ed = [["b2", "a1"], ["f3", "b2"], ["f4", "f3"], ["g5", "f4"], ["g6", "g5"]];
        const refs = (tip = "g6", mainState, aState, bState) => [
            { at: "b2", label: "main", state: mainState, dy: 46 },
            { at: "f4", label: "feature-a", state: aState, dy: 46 },
            { at: tip, label: "feature-b", state: bState, dy: tip === "g6" ? -50 : 46 },
        ];
        const push = (states, extra, extraEdges, labels, note, below = "") =>
            frames.push({
                stage: dagHTML(W, H, [...base, ...extra].map((c) => ({ ...c, state: states[c.id] || "n-idle" })), [...ed, ...extraEdges], labels) + below,
                note,
            });
        const moving = { g5: "n-act", g6: "n-act" };
        const left = { g5: "n-out", g6: "n-out" };

        push({}, [], [], refs(), "You branched <code>feature-b</code> off <code>feature-a</code> by mistake. Now <code>feature-a</code> is going to be rejected, and <code>feature-b</code> must not carry its commits.");
        push({ f3: "n-out", f4: "n-out", g5: "n-act", g6: "n-act" }, [], [], refs(), "<code>git log --oneline main..feature-b</code> lists <code>g6, g5, f4, f3</code>. A pull request to <code>main</code> would bring in all four, including the two rejected ones.");
        push(moving, [], [], refs(), "You only want your own work. <code>git log --oneline feature-a..feature-b</code> lists exactly <code>g6, g5</code>. Always check this range before you run <code>--onto</code>.");
        push(moving, [], [], refs("g6", "n-cmp", "n-out", "n-act"), "<code>git rebase --onto main feature-a feature-b</code> answers three questions: put them <b>onto</b> <code>main</code>, take what comes <b>after</b> <code>feature-a</code>, up to <b>branch</b> <code>feature-b</code>.");
        push({ b2: "n-cmp", g5: "n-act", g6: "n-act" }, [], [], refs("g6", "n-cmp"), "Git switches to <code>feature-b</code>, saves <code>g5</code> and <code>g6</code> as a to-do list, and moves to the new base <code>b2</code>. The old commits are not changed.");
        push({ g5: "n-act", "g5'": "n-done" }, [g5new], [["g5'", "b2", "e-done"]], refs(), "The change from <code>g5</code> is replayed on <code>b2</code>. The result is <code>g5'</code>: a new commit with a new id. A conflict would stop here until <code>git rebase --continue</code>.");
        push({ g6: "n-act", "g6'": "n-done" }, [g5new, g6new], [["g5'", "b2"], ["g6'", "g5'", "e-done"]], refs(), "Then <code>g6</code> is replayed on top of <code>g5'</code> and becomes <code>g6'</code>. The branch label still points at the old <code>g6</code> until the last commit is done.");
        push({ ...left, "g6'": "n-done" }, [g5new, g6new], [["g5'", "b2"], ["g6'", "g5'"]], refs("g6'", undefined, undefined, "n-done"), "Git moves <code>feature-b</code> to <code>g6'</code>. It now sits directly on <code>main</code>. The old <code>g5</code> and <code>g6</code> are left behind and can still be found with <code>git reflog</code>.");
        push({ ...left, f3: "n-cmp", f4: "n-cmp" }, [g5new, g6new], [["g5'", "b2"], ["g6'", "g5'"]], refs("g6'", undefined, "n-cmp"), "<code>feature-a</code> is untouched. <code>git log --oneline main..feature-b</code> now lists only <code>g6', g5'</code>, so <code>feature-a</code> can be deleted when you like.");
        frames.push({
            stage: codeHTML([
                "# move your commits after feature-a onto main",
                "git rebase --onto main feature-a feature-b",
                "",
                "# drop one commit from the middle of a branch",
                "git rebase --onto bad~1 bad feature",
                "",
                "# move the last 3 commits of a branch onto release",
                "git rebase --onto release feature~3 feature",
            ], { 1: "is-done", 4: "is-done", 7: "is-done" }),
            note: "<b>Conclusion.</b> <code>--onto new old branch</code> means: replay <code>old..branch</code> on <code>new</code>. The same shape drops a commit from the middle or moves the last N commits to another base.",
        });
        return frames;
    },
};

/* ---- 14. Cherry-pick ---- */

VIZ["cherry-pick"] = {
    title: "cherry-pick: copy one commit's change somewhere else",
    legend: [["lg-act", "the commit"], ["lg-done", "the copy"], ["lg-cmp", "compared with"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 250;
        const base = [
            { id: "a1", x: 100, y: 170 },
            { id: "b2", x: 240, y: 170 },
            { id: "x3", x: 240, y: 70 },
            { id: "y4", x: 380, y: 70 },
            { id: "z5", x: 520, y: 70 },
        ];
        const copy = { id: "y4'", x: 380, y: 170 };
        const ed = [["b2", "a1"], ["x3", "a1"], ["y4", "x3"], ["z5", "y4"]];
        const push = (states, withCopy, tip, mainState, note, below = "") =>
            frames.push({
                stage: dagHTML(
                    W,
                    H,
                    (withCopy ? [...base, copy] : base).map((c) => ({ ...c, state: states[c.id] || "n-idle" })),
                    withCopy ? [...ed, ["y4'", "b2", "e-done"]] : ed,
                    [{ at: tip, label: "main", state: mainState, dy: 46 }, { at: "z5", label: "feature", dy: -50 }]
                ) + below,
                note,
            });

        push({}, false, "b2", undefined, "A long-running <code>feature</code> branch holds <code>x3</code>, <code>y4</code> and <code>z5</code>. Commit <code>y4</code> fixes a production bug, and <code>main</code> needs that fix today.");
        push({ x3: "n-out", y4: "n-act", z5: "n-out" }, false, "b2", undefined, "Merging <code>feature</code> would also bring the unfinished <code>x3</code> and <code>z5</code>. You want the change of <code>y4</code> only.");
        push({ y4: "n-act", b2: "n-act" }, false, "b2", "n-act", "First stand on the branch that needs the fix: <code>git switch main</code>. Then run <code>git cherry-pick -x y4</code>.");
        push({ x3: "n-cmp", y4: "n-act" }, false, "b2", undefined, "A commit is a snapshot, so Git compares <code>y4</code> with its parent <code>x3</code> to find what <code>y4</code> changed.");
        push({ y4: "n-act", b2: "n-cmp" }, false, "b2", "n-cmp", "Git applies that change to the files of <code>b2</code>. If the same lines differ, it stops: fix, <code>git add</code>, <code>git cherry-pick --continue</code>, or give up with <code>--abort</code>.");
        push({ "y4'": "n-done" }, true, "b2", undefined, "The result is saved as a <b>new commit</b> <code>y4'</code> with parent <code>b2</code>. Same change, different parent, so a different id.");
        push({ "y4'": "n-done" }, true, "y4'", "n-done", "<code>main</code> moves forward to <code>y4'</code>. The <code>feature</code> branch has not moved, and the original <code>y4</code> is still there.");
        push({ y4: "n-act", "y4'": "n-done" }, true, "y4'", undefined, "Because of <code>-x</code>, the message of <code>y4'</code> ends with <code>(cherry picked from commit y4)</code>. A later reader can trace where the fix came from.", codeHTML(["fix: handle null token", "", "(cherry picked from commit y4)"], { 2: "is-act" }));
        push({ x3: "n-cmp", y4: "n-act", z5: "n-act" }, true, "y4'", undefined, "For several commits, <code>x3..z5</code> means after <code>x3</code> up to <code>z5</code>: that is <code>y4</code> and <code>z5</code>. To include <code>x3</code> too, write <code>x3^..z5</code>.");
        push({ y4: "n-act", "y4'": "n-done" }, true, "y4'", undefined, "<b>Conclusion.</b> <code>cherry-pick</code> copies a change, not the commit itself. Use it for a few targeted fixes (add <code>-x</code> on release branches). To move a whole series, use <code>rebase --onto</code>.");
        return frames;
    },
};

/* ---- 15. Stash ---- */

VIZ["stash-flow"] = {
    title: "Stash: a stack of commits with no branch",
    legend: [["lg-act", "in flight"], ["lg-done", "restored"], ["lg-out", "cleared"], ["lg-idle", "idle"]],
    build() {
        const frames = [];
        const push = (w, stack, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "Working tree", items: w, empty: "clean" },
                    { title: "refs/stash", items: stack, stack: true, empty: "empty" },
                ]),
                note,
            });

        push([{ text: "app.py edited", cls: "is-act" }, { text: "new.py untracked", cls: "is-ghost" }], [], "Half-finished work on disk, and an urgent bug arrives on another branch. Switching now would carry the mess with you.");
        push([{ text: "app.py edited", cls: "is-act" }, { text: "new.py untracked", cls: "is-ghost" }], [], "<code>git stash push -m \"wip parser\"</code>. Git makes real commit objects for the index and the working tree, then resets you to HEAD.");
        push([{ text: "new.py untracked", cls: "is-ghost" }], [{ text: "stash@{0} wip parser", cls: "is-act" }], "The tracked file is back to HEAD. The stash is a <b>stack</b> under <code>refs/stash</code>, and <code>stash@{0}</code> is the newest entry. But look: <code>new.py</code> was <em>not</em> stashed and is still on disk. Untracked files need <code>-u</code>.");
        push([{ text: "hotfix edit", cls: "is-cmp" }, { text: "new.py untracked", cls: "is-ghost" }], [{ text: "stash@{0} wip parser" }], "You fix the bug, commit, and come back. A second <code>git stash</code> would push onto the same stack as <code>stash@{0}</code>, demoting this one to <code>stash@{1}</code>.");
        push([{ text: "app.py edited", cls: "is-done" }, { text: "new.py untracked", cls: "is-ghost" }], [{ text: "stash@{0} wip parser" }], "<code>git stash apply</code> replays the change onto your working tree and <b>keeps</b> the entry &mdash; safe if the apply conflicts.");
        push([{ text: "app.py edited", cls: "is-done" }, { text: "new.py untracked", cls: "is-ghost" }], [{ text: "stash@{0}", cls: "is-out" }], "<code>git stash pop</code> is apply plus drop. If it conflicts, the entry is kept, which surprises people who expect it gone.");
        push([{ text: "app.py edited", cls: "is-done" }, { text: "new.py untracked", cls: "is-ghost" }], [], "Useful flags: <code>-u</code> includes untracked files, <code>-p</code> stashes hunks interactively, <code>git stash branch fix</code> creates a branch from the entry when the base has moved on.");
        push([{ text: "app.py edited" }, { text: "new.py untracked", cls: "is-ghost" }], [], "<b>Conclusion.</b> A stash is a commit that only the stash list points to. After <code>drop</code> or <code>clear</code>, only <code>git fsck --unreachable</code> can still find it. Use a real branch for anything you care about.");
        return frames;
    },
};

/* ---- 16. Reflog rescue ---- */

VIZ["reflog-rescue"] = {
    title: "reflog: the undo history Git keeps for you",
    legend: [["lg-act", "in focus"], ["lg-out", "unreachable"], ["lg-done", "recovered"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 200;
        const ids = ["a1", "b2", "c3", "d4"];
        const ed = [["b2", "a1"], ["c3", "b2"], ["d4", "c3"]];
        const graph = (states, at, state) =>
            dagHTML(W, H, ids.map((id, i) => ({ id, x: 100 + i * 140, y: 120, state: states[id] || "n-idle" })), ed, [{ at, label: "main", state, dy: -58 }]);
        const lost = { c3: "n-out", d4: "n-out" };
        const log = [
            "b2  HEAD@{0}: reset: moving to HEAD~2",
            "d4  HEAD@{1}: commit: add retry logic",
            "c3  HEAD@{2}: commit: extract client",
            "b2  HEAD@{3}: commit: parse config",
        ];

        frames.push({ stage: graph({}, "d4", "n-act"), note: "<code>main</code> has four commits, two days of work. You want to remove only the last one with <code>git reset --hard HEAD~1</code>." });
        frames.push({ stage: graph(lost, "b2", "n-act"), note: "You type <code>HEAD~2</code> by mistake. <code>main</code> jumps back to <code>b2</code>, and your files are rewritten to match it." });
        frames.push({ stage: graph(lost, "b2", "n-idle") + codeHTML(["$ git log --oneline", "b2 parse config", "a1 init"]), note: "<code>git log</code> follows parent links from <code>b2</code>, so <code>c3</code> and <code>d4</code> are not shown. They look deleted, but the commit objects are still in <code>.git/objects</code>." });
        frames.push({ stage: graph(lost, "b2", "n-idle") + codeHTML(["$ git reflog", ...log], { 1: "is-act" }), note: "<code>git reflog</code> is a local journal of every value <code>HEAD</code> has had, newest first. The top line is the mistake: <code>reset: moving to HEAD~2</code>." });
        frames.push({ stage: graph({ c3: "n-out", d4: "n-act" }, "b2", "n-idle") + codeHTML(["$ git reflog", ...log], { 2: "is-done" }), note: "One line lower, <code>HEAD@{1}</code> is where <code>HEAD</code> was just before the reset: <code>d4</code>. That is the state you want back." });
        frames.push({ stage: graph({ c3: "n-out", d4: "n-done" }, "b2", "n-idle") + codeHTML(["$ git branch rescue d4", "$ git log --oneline rescue", "d4 add retry logic", "c3 extract client", "b2 parse config", "a1 init"], { 0: "is-act" }), note: "Want to look first? <code>git branch rescue d4</code> gives the commit a name without moving <code>main</code>. Its parent <code>c3</code> comes back with it." });
        frames.push({ stage: graph({ c3: "n-done", d4: "n-done" }, "d4", "n-done") + codeHTML(["$ git reset --hard 'HEAD@{1}'", "HEAD is now at d4 add retry logic"], { 0: "is-done" }), note: "<code>git reset --hard 'HEAD@{1}'</code> moves <code>main</code> back to <code>d4</code>. All four commits are reachable again. Commit any open edits first, because <code>--hard</code> discards them." });
        frames.push({ stage: codeHTML(["$ git reflog", "d4  HEAD@{0}: reset: moving to HEAD@{1}", "b2  HEAD@{1}: reset: moving to HEAD~2", "d4  HEAD@{2}: commit: add retry logic", "c3  HEAD@{3}: commit: extract client"], { 1: "is-done" }), note: "The rescue is logged too, so the numbers shift by one: <code>HEAD@{1}</code> now means <code>b2</code>. Read the reflog again before you use a number." });
        frames.push({ stage: codeHTML(["reachable entries      kept 90 days", "unreachable entries    kept 30 days", "clone / push           reflog is not copied", "edits never added      cannot be recovered"], { 1: "is-act", 3: "is-out" }), note: "Know the limits. Entries expire, the reflog is <b>local only</b>, and edits that were never committed or added are not stored anywhere in Git." });
        frames.push({ stage: graph({ a1: "n-done", b2: "n-done", c3: "n-done", d4: "n-done" }, "d4", "n-done"), note: "<b>Conclusion.</b> A bad <code>reset</code> moves a pointer and does not delete commits. Run <code>git reflog</code>, find the line before the mistake, and point a branch at that commit." });
        return frames;
    },
};
/* ---- 17. The remote model ---- */

VIZ["remote-model"] = {
    title: "Remote-tracking branches: your cached copy of their state",
    legend: [["lg-act", "just moved"], ["lg-done", "in sync"], ["lg-cmp", "stale"], ["lg-idle", "idle"]],
    build() {
        const frames = [];
        const push = (local, tracking, remote, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "main (yours)", items: local },
                    { title: "origin/main (cache)", items: tracking },
                    { title: "origin server", items: remote },
                ]),
                note,
            });

        push([{ text: "c3" }], [{ text: "c3" }], [{ text: "c3" }], "Just after a clone, all three agree. Three <em>different</em> things agree &mdash; that is the distinction most Git confusion hides in.");
        push([{ text: "c4", cls: "is-act" }], [{ text: "c3" }], [{ text: "c3" }], "You commit. Only your local branch moved; <code>git status</code> says <em>ahead by 1</em> by comparing it to the cache.");
        push([{ text: "c4" }], [{ text: "c3", cls: "is-cmp" }], [{ text: "c5", cls: "is-act" }], "A colleague pushes <code>c5</code>. Your machine has <b>no idea</b> &mdash; nothing about Git polls the server. <code>origin/main</code> is now stale and silently wrong.");
        push([{ text: "c4" }], [{ text: "c5", cls: "is-act" }], [{ text: "c5" }], "<code>git fetch</code> downloads the new objects and updates <code>origin/main</code>. It never touches your branch or your working tree &mdash; fetch is always safe.");
        push([{ text: "c4" }], [{ text: "c5" }], [{ text: "c5" }], "Now <code>git status</code> can tell the truth: <em>diverged, 1 and 1</em>. <code>git log --oneline main..origin/main</code> shows exactly what arrived.");
        push([{ text: "m6", cls: "is-done" }], [{ text: "c5" }], [{ text: "c5" }], "<code>git merge origin/main</code> (or <code>rebase</code>) reconciles locally. Still nothing has been sent anywhere.");
        push([{ text: "m6" }], [{ text: "m6", cls: "is-done" }], [{ text: "m6", cls: "is-done" }], "<code>git push</code> uploads and, if the server accepts, updates <code>origin/main</code> to match. <code>origin/main</code> only ever moves on fetch or a successful push.");
        push([{ text: "m6" }], [{ text: "m6" }], [{ text: "m6" }], "<b>Conclusion.</b> So <code>origin/main</code> is not the server &mdash; it is your last known photograph of it. Treat it as read-only and half of remote confusion disappears.");
        return frames;
    },
};

/* ---- 18. fetch / pull / push ---- */

VIZ["fetch-pull-push"] = {
    title: "What fetch, pull and push each move",
    legend: [["lg-act", "moved now"], ["lg-done", "result"], ["lg-cmp", "downloaded"], ["lg-out", "not here yet / left behind"], ["lg-idle", "unchanged"]],
    options: [
        { value: "fetch", label: "git fetch" },
        { value: "merge", label: "git pull" },
        { value: "rebase", label: "git pull --rebase" },
        { value: "push", label: "git push" },
    ],
    build(option) {
        const mode = option || "fetch";
        const frames = [];
        const W = 660;
        const H = 320;
        const nodes = {
            a1: { id: "a1", x: 100, y: 160 },
            b2: { id: "b2", x: 230, y: 160 },
            c3: { id: "c3", x: 360, y: 240 },
            d4: { id: "d4", x: 360, y: 70 },
            "c3'": { id: "c3'", x: 500, y: 70 },
            m5: { id: "m5", x: 520, y: 160 },
        };
        const parents = { b2: ["a1"], c3: ["b2"], d4: ["b2"], "c3'": ["d4"], m5: ["c3", "d4"] };
        /* ids: the commits to draw; states: id -> class; refs: [at, label, state, dy] */
        const push = (ids, states, refs, note, below = []) => {
            const commits = ids.split(" ").map((id) => ({ ...nodes[id], state: states[id] || "n-idle", sub: id === "d4" && states.d4 === "n-out" ? "server only" : "" }));
            const edges = [];
            commits.forEach((c) => (parents[c.id] || []).forEach((p) => edges.push([c.id, p, states[c.id] === "n-done" ? "e-done" : "e-idle"])));
            frames.push({
                stage: dagHTML(W, H, commits, edges, refs.map(([at, label, state, dy]) => ({ at, label, state, dy }))) + (below.length ? codeHTML(below) : ""),
                note,
            });
        };
        const all = "a1 b2 c3 d4";
        const main = (at, state, dy = 40) => [at, "main", state, dy];
        const om = (at, state, dy = -50) => [at, "origin/main", state, dy];
        const hidden = { d4: "n-out" };

        if (mode === "fetch") {
            push(all, hidden, [main("c3", "n-act"), om("b2")], "You committed <code>c3</code>. A colleague pushed <code>d4</code> to the server. Your <code>origin/main</code> still says <code>b2</code>.");
            push(all, hidden, [main("c3"), om("b2", "n-cmp")], "<code>git status</code> says <em>ahead by 1</em>. It compares with <code>origin/main</code>, a saved copy, and does not contact the server.", ["$ git status", "Your branch is ahead of 'origin/main' by 1 commit."]);
            push(all, hidden, [main("c3"), om("b2")], "You run <code>git fetch</code>. The server answers with its branch list: its <code>main</code> is at <code>d4</code>.", ["$ git fetch", "server: refs/heads/main -> d4"]);
            push(all, { b2: "n-cmp", d4: "n-out" }, [main("c3"), om("b2")], "The two sides compare what you have. You already have <code>a1</code> and <code>b2</code>, so only <code>d4</code> with its new trees and blobs is missing.", ["have: a1 b2", "want: d4"]);
            push(all, { d4: "n-cmp" }, [main("c3"), om("b2")], "The missing objects are downloaded into <code>.git/objects</code>. <code>d4</code> is now on your disk.");
            push(all, { d4: "n-cmp" }, [main("c3"), om("d4", "n-act")], "Git moves the remote-tracking branch <code>origin/main</code> from <code>b2</code> to <code>d4</code>.");
            push(all, {}, [main("c3", "n-done"), om("d4")], "Your <code>main</code>, index and working files did not change. A fetch cannot cause a conflict or overwrite your work.");
            push(all, { c3: "n-act", d4: "n-cmp" }, [main("c3"), om("d4")], "Now you can look: you have 1 commit they do not have, and they have 1 that you do not have.", ["$ git log --oneline HEAD..origin/main", "d4 their change", "$ git status", "have diverged, 1 and 1 different commits"]);
            push(all, {}, [main("c3"), om("d4")], "<b>Conclusion.</b> <code>git fetch</code> downloads commits and moves only <code>origin/*</code>. Fetch first, look at what arrived, then decide whether to merge or rebase.");
            return frames;
        }

        if (mode === "push") {
            push(all, hidden, [main("c3", "n-act"), om("b2")], "You have <code>c3</code> to publish. A colleague pushed <code>d4</code> first, and you have not fetched it.");
            push(all, { c3: "n-act", d4: "n-out" }, [main("c3"), om("b2")], "<code>git push</code> offers the objects for <code>c3</code> and asks the server to move <em>its</em> <code>main</code> to <code>c3</code>.", ["$ git push", "request: main -> c3"]);
            push(all, { c3: "n-out", d4: "n-out" }, [main("c3"), om("b2")], "The server refuses. Its tip <code>d4</code> is not an ancestor of <code>c3</code>, so moving <code>main</code> there would drop <code>d4</code>.", ["! [rejected]  main -> main (fetch first)", "error: failed to push some refs"]);
            push(all, { d4: "n-cmp" }, [main("c3"), om("d4", "n-act")], "Do not force it, that would erase your colleague's commit. Run <code>git fetch</code>: <code>d4</code> arrives and <code>origin/main</code> moves to it.");
            push(all + " c3'", { c3: "n-out", "c3'": "n-done" }, [main("c3'", "n-done", -50), om("d4", undefined, 46)], "Put your work on top with <code>git rebase origin/main</code>. The copy <code>c3'</code> has <code>d4</code> as its parent. A merge would also work.");
            push(all + " c3'", { c3: "n-out", "c3'": "n-act" }, [main("c3'", undefined, -50), om("d4", undefined, 46)], "Push again. This time only <code>c3'</code> is new for the server, and it builds on the server tip <code>d4</code>.", ["$ git push", "request: main -> c3'"]);
            push("a1 b2 d4 c3'", { "c3'": "n-done" }, [main("c3'", undefined, -50), om("d4", undefined, 46)], "The server accepts, because this is a <b>fast-forward</b>: every commit it had is still in the history of <code>c3'</code>.", ["d4..c3'  main -> main"]);
            push("a1 b2 d4 c3'", {}, [main("c3'", "n-done", -50), om("c3'", "n-done", 46)], "After the successful push, Git moves <code>origin/main</code> to <code>c3'</code>. Your branch and the server now agree.");
            push("a1 b2 d4 c3'", {}, [main("c3'", undefined, -50), om("c3'", undefined, 46)], "<b>Conclusion.</b> A rejected push means: fetch, integrate, push again. If you must overwrite your own branch after a rewrite, use <code>--force-with-lease</code>, not <code>--force</code>.");
            return frames;
        }

        push(all, hidden, [main("c3", "n-act"), om("b2")], "You have the unpushed commit <code>c3</code>. The server has <code>d4</code>. You want both on your <code>main</code>.");
        push(all, hidden, [main("c3"), om("b2")], "<code>git pull</code> is two commands in one: <code>git fetch</code>, then a second step that you choose.", mode === "merge" ? ["$ git pull --no-rebase", "= git fetch + git merge origin/main"] : ["$ git pull --rebase", "= git fetch + git rebase origin/main"]);
        push(all, { d4: "n-cmp" }, [main("c3"), om("b2")], "Step one, the fetch, downloads <code>d4</code> into your repository.");
        push(all, { d4: "n-cmp" }, [main("c3"), om("d4", "n-act")], "The fetch also moves <code>origin/main</code> to <code>d4</code>. So far nothing of yours has changed.");
        push(all, { b2: "n-act", c3: "n-cmp", d4: "n-cmp" }, [main("c3"), om("d4")], "Step two: both sides have their own commit after <code>b2</code>, so a fast-forward is impossible. With no policy set, a plain <code>git pull</code> stops here and asks you.");
        if (mode === "merge") {
            push(all, { b2: "n-cmp", c3: "n-act", d4: "n-act" }, [main("c3"), om("d4")], "You chose merge. Git combines the changes <code>b2 → c3</code> with the changes <code>b2 → d4</code>. <code>b2</code> is the merge base.");
            push(all, { c3: "n-out", d4: "n-out" }, [main("c3"), om("d4")], "If both changed the same lines, the merge stops. Fix the file, <code>git add</code>, <code>git commit</code>, or undo with <code>git merge --abort</code>.", ["CONFLICT (content): Merge conflict in app.txt"]);
            push(all + " m5", { m5: "n-done" }, [main("c3"), om("d4")], "Git records the result as merge commit <code>m5</code> with two parents, <code>c3</code> and <code>d4</code>. Your <code>c3</code> keeps its id.");
            push(all + " m5", { m5: "n-done" }, [main("m5", "n-done"), om("d4")], "<code>main</code> moves to <code>m5</code>. <code>origin/main</code> stays at <code>d4</code>, so you are 2 commits ahead until you push.", ["$ git status", "Your branch is ahead of 'origin/main' by 2 commits."]);
            push(all + " m5", {}, [main("m5"), om("d4")], "<b>Conclusion.</b> <code>pull</code> with merge keeps every commit but adds a merge commit. If you prefer to decide yourself, use <code>git pull --ff-only</code>, which refuses when the branches diverged.");
        } else {
            push(all, { c3: "n-act" }, [main("c3", "n-act"), om("d4")], "You chose rebase. Git notes your commits that are not on the server (<code>origin/main..main</code>): only <code>c3</code>.");
            push(all + " c3'", { c3: "n-act", "c3'": "n-done" }, [main("c3"), om("d4", undefined, 46)], "Git checks out <code>d4</code> and replays the change of <code>c3</code> on top, which creates <code>c3'</code>. On a conflict: fix, <code>git add</code>, <code>git rebase --continue</code>.");
            push(all + " c3'", { c3: "n-out", "c3'": "n-done" }, [main("c3'", "n-done", -50), om("d4", undefined, 46)], "<code>main</code> moves to <code>c3'</code>. The old <code>c3</code> is left behind, and the reflog can still find it.");
            push("a1 b2 d4 c3'", {}, [main("c3'", undefined, -50), om("d4", undefined, 46)], "The history is one straight line. You are 1 commit ahead, and a normal <code>git push</code> will be a fast-forward.", ["$ git log --oneline", "c3' your change", "d4 their change", "b2", "a1"]);
            push("a1 b2 d4 c3'", { "c3'": "n-done" }, [main("c3'", undefined, -50), om("d4", undefined, 46)], "<b>Conclusion.</b> <code>pull --rebase</code> puts your unpushed commits on top of theirs, with no merge commit. It gives them new ids, so do not rebase commits that others already use.");
        }
        return frames;
    },
};

/* ---- 19. Bisect ---- */

VIZ["bisect"] = {
    title: "bisect: binary search over history",
    legend: [["lg-done", "known good"], ["lg-out", "known bad"], ["lg-act", "testing now"], ["lg-idle", "unknown"]],
    build() {
        const frames = [];
        const ids = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16"];
        const push = (marks, tags, note) => frames.push({ stage: cellsHTML(ids, marks, tags), note });

        push({}, {}, "Sixteen commits since the last release, and the test suite passes on <code>c1</code> but fails on <code>c16</code>. Somewhere in between, something broke.");
        push({ 0: "is-done", 15: "is-out" }, { 0: "good", 15: "bad" }, "<code>git bisect start; git bisect good c1; git bisect bad c16</code>. Two known points define the search window.");
        push({ 0: "is-done", 15: "is-out", 7: "is-active" }, { 0: "good", 15: "bad", 7: "test" }, "Git checks out the middle commit, <code>c8</code>, and hands your working tree to you. One test now eliminates half the range.");
        /* Cells ruled out by a test are dimmed, so the range visibly halves. */
        const dim = (from, to) => Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [from + i, "is-dim"]));
        const after8 = { ...dim(0, 6), 7: "is-done" };
        push({ ...after8, 15: "is-out" }, { 7: "good", 15: "bad" }, "It passes, so you run <code>git bisect good</code>. Everything up to <code>c8</code> is cleared: seven of the fifteen suspects (<code>c2</code>&ndash;<code>c16</code>) are gone in one step.");
        push({ ...after8, 15: "is-out", 11: "is-active" }, { 7: "good", 15: "bad", 11: "test" }, "Git jumps to <code>c12</code>. Note it never asks about commits it has already ruled out.");
        const after12 = { ...after8, ...dim(12, 15), 11: "is-out" };
        push(after12, { 7: "good", 11: "bad" }, "It fails: <code>git bisect bad</code>. The window is now <code>c9</code>&ndash;<code>c12</code>.");
        push({ ...after12, 9: "is-active" }, { 7: "good", 9: "test", 11: "bad" }, "Git checks out <code>c10</code>, the middle of what is left.");
        push({ ...after12, ...dim(0, 8), 9: "is-done", 10: "is-active" }, { 9: "good", 10: "test", 11: "bad" }, "<code>c10</code> passes, so only <code>c11</code> and <code>c12</code> are still suspects. Git checks out <code>c11</code>.");
        const found = { ...dim(0, 15), 9: "is-done", 10: "is-out" };
        push(found, { 9: "good", 10: "first bad" }, "<code>c11</code> fails, so Git prints <code>c11 is the first bad commit</code> with its author, message and diff. <code>git bisect reset</code> returns you to where you started.");
        push({ ...found, ...dim(0, 9), 10: "is-out" }, { 10: "first bad" }, "<b>Conclusion.</b> Four tests were enough for sixteen commits, and ten thousand need about fourteen. <code>git bisect run ./test.sh</code> does it alone: exit 0 is good, <b>125 is skip</b>, other codes from 1 to 127 are bad.");
        return frames;
    },
};

/* ---- 20. Branching strategies ---- */

VIZ["branching-strategies"] = {
    title: "Three ways teams arrange branches",
    legend: [["lg-act", "trunk"], ["lg-done", "merged / shipped"], ["lg-cmp", "feature"], ["lg-out", "stabilise / risk"]],
    options: [
        { value: "trunk", label: "Trunk-based" },
        { value: "github", label: "GitHub Flow" },
        { value: "gitflow", label: "Git Flow" },
    ],
    build(option) {
        const mode = option || "trunk";
        const W = 640;
        const ticks = ["Mon", "Tue", "Wed", "Thu", "Fri"].map((label, i) => ({ at: i / 4, label }));
        const frames = [];
        const dot = (at, state = "n-done") => ({ at, label: "", state });
        const bar = (at, width, label, state = "n-cmp") => ({ at, width, label, state });
        /* Each frame adds marks to a fixed set of lanes: add is { laneIndex: [marks] }. */
        const lanes = [];
        const push = (now, add, note) => {
            Object.entries(add).forEach(([i, marks]) => lanes[i].marks.push(...marks));
            frames.push({ stage: timelineHTML(W, lanes, ticks, now), note });
        };
        const setLanes = (...names) => names.forEach((label) => lanes.push({ label, marks: [] }));

        if (mode === "trunk") {
            setLanes("main", "ana", "ben", "deploys");
            push(0, { 0: [dot(0, "n-act")] }, "<b>Trunk-based development.</b> There is one long-lived branch, <code>main</code>. Everyone integrates into it at least once a day.");
            push(0.12, { 1: [bar(0.04, 0.12, "code")] }, "Ana creates a short branch from <code>main</code> for one small piece of a new checkout page.");
            push(0.2, { 1: [bar(0.17, 0.1, "PR")] }, "After a few hours she opens a small pull request. Automated tests and a quick review check it the same day.");
            push(0.28, { 0: [dot(0.3)] }, "It merges into <code>main</code> on Monday. The page is not finished, so it stays hidden behind a <b>feature flag</b>.");
            push(0.34, { 3: [bar(0.31, 0.1, "ship", "n-done")] }, "<code>main</code> is always releasable, so it is deployed right away. Users see nothing new, because the flag is off.");
            push(0.5, { 2: [bar(0.36, 0.14, "code")] }, "Ben branches on Tuesday from a <code>main</code> that already contains Ana's work. He builds on it instead of colliding with it later.");
            push(0.58, { 0: [dot(0.57)], 3: [bar(0.59, 0.1, "ship", "n-done")] }, "Ben merges and it ships. His branch was at most one day old, so any conflict is a few lines.");
            push(0.75, { 0: [dot(0.75)] }, "On Thursday the last piece is merged and the flag is switched on. <b>Deploying</b> code and <b>releasing</b> a feature are now two separate decisions.");
            push(1, {}, "<b>Conclusion.</b> Short branches plus feature flags: integrate every day, keep <code>main</code> deployable, and never let branches drift far apart.");
            return frames;
        }

        if (mode === "github") {
            setLanes("main", "feature/x", "feature/y", "deploys");
            push(0, { 0: [dot(0, "n-act")] }, "<b>GitHub Flow.</b> One protected <code>main</code>, plus one branch for each change. Nobody pushes to <code>main</code> directly.");
            push(0.1, { 1: [bar(0.05, 0.13, "code")] }, "Create <code>feature/x</code> from <code>main</code>, commit and push it.");
            push(0.22, { 1: [bar(0.19, 0.11, "PR")] }, "Open a pull request. It shows the diff and is the place where review and discussion happen.");
            push(0.32, { 1: [bar(0.31, 0.11, "CI")], 2: [bar(0.25, 0.2, "code")] }, "Required checks and at least one approval must pass. Meanwhile a colleague starts <code>feature/y</code> from the same <code>main</code>.");
            push(0.45, { 0: [dot(0.45)] }, "<code>feature/x</code> is merged and its branch is deleted. A squash merge puts one commit on <code>main</code>.");
            push(0.52, { 3: [bar(0.47, 0.1, "ship", "n-done")] }, "<code>main</code> is deployed. What is on <code>main</code> is what runs in production.");
            push(0.64, { 2: [bar(0.52, 0.14, "update")] }, "<code>feature/y</code> is now behind. It takes in the new <code>main</code> and runs the checks again, so that both changes are tested together.");
            push(0.8, { 0: [dot(0.78)], 3: [bar(0.8, 0.1, "ship", "n-done")] }, "<code>feature/y</code> is approved, merged and deployed in the same way.");
            push(1, {}, "<b>Conclusion.</b> Branch, pull request, checks, merge, deploy. Keep each pull request small: the longer a branch is open, the more it differs from <code>main</code>.");
            return frames;
        }

        setLanes("main", "develop", "feature/*", "release/*", "hotfix/*");
        push(0, { 0: [bar(0, 0.09, "v1.0", "n-done")], 1: [bar(0, 1, "", "n-act")] }, "<b>Git Flow.</b> Two permanent branches: <code>main</code> holds released versions only, and <code>develop</code> collects the work for the next one.");
        push(0.2, { 2: [bar(0.06, 0.28, "feature A")] }, "A feature branch starts from <code>develop</code>, not from <code>main</code>. It can live for weeks (the days here are squeezed).");
        push(0.36, { 1: [dot(0.36)] }, "When feature A is finished, it is merged back into <code>develop</code>. Nothing is released yet.");
        push(0.48, { 3: [bar(0.42, 0.24, "1.1 fixes", "n-out")] }, "To prepare version 1.1, cut <code>release/1.1</code> from <code>develop</code>. No new features go into it, only bug fixes.");
        push(0.56, { 2: [bar(0.48, 0.3, "feature B")] }, "Feature work for 1.2 continues on branches from <code>develop</code> while the release is being made stable.");
        push(0.68, { 0: [bar(0.68, 0.09, "v1.1", "n-done")] }, "The release is ready: merge <code>release/1.1</code> into <code>main</code> and tag it <code>v1.1</code>.");
        push(0.72, { 1: [dot(0.72)] }, "Merge <code>release/1.1</code> into <code>develop</code> <b>as well</b>, or the next version will not have the fixes.");
        push(0.85, { 4: [bar(0.79, 0.11, "bug", "n-out")] }, "A serious bug appears in production. <code>hotfix/1.1.1</code> starts from <code>main</code>, so no unreleased work comes with it.");
        push(0.89, { 0: [bar(0.9, 0.1, "1.1.1", "n-done")], 1: [dot(0.93)] }, "The hotfix is also merged twice: into <code>main</code> (tag <code>v1.1.1</code>) and into <code>develop</code>.");
        push(1, {}, "<b>Conclusion.</b> Git Flow suits versioned software with planned releases. Long branches and double merges are heavy overhead for a web service that ships daily.");
        return frames;
    },
};

/* ---- 21. Loose objects and packfiles ---- */

VIZ["packfile"] = {
    title: "Why a repo full of snapshots is not enormous",
    legend: [["lg-act", "being packed"], ["lg-done", "packed"], ["lg-cmp", "delta"], ["lg-idle", "loose"]],
    build() {
        const frames = [];
        const push = (loose, pack, note) =>
            frames.push({
                stage: panesHTML([
                    { title: ".git/objects (loose)", items: loose, empty: "none" },
                    { title: ".git/objects/pack", items: pack, empty: "none" },
                ]),
                note,
            });

        const act = (items) => items.map((o) => ({ ...o, cls: "is-act" }));
        const v1 = { text: "blob v1 1127304, 14 KB" };
        const later = [2, 3, 4, 5].map((n) => ({ text: `blob v${n}, about 14 KB` }));
        const meta = (n) => [{ text: `${n} tree${n > 1 ? "s" : ""}` }, { text: `${n} commit${n > 1 ? "s" : ""}` }];
        const zipped = [1, 2, 3, 4, 5].map((n) => ({ text: `blob v${n}, ~6.5 KB zlib` }));
        const full = { text: "1127304 full, 6,473 B", cls: "is-done" };
        const rest = { text: "5 trees + 5 commits", cls: "is-done" };
        const deltas = ["ad5dee7", "8f08ddd", "a9fc4b8", "54a4fc5"].map((id) => ({ text: `${id} delta, 19 B`, cls: "is-cmp" }));
        const idx = (cls) => ({ text: ".idx: ad5dee7 → offset 7176", cls });

        push([v1, ...meta(1)], [], "First commit of a 14&nbsp;KB file. Git writes three <b>loose objects</b>, one file each: a blob, a tree and a commit.");
        push([v1, { text: "blob v2, about 14 KB", cls: "is-act" }, ...meta(2)], [], "The second commit changes the file a little. Git stores a <em>complete</em> new blob, not a diff.");
        push([v1, ...later, ...meta(5)], [], "After five commits there are <code>15</code> loose objects: 5 blobs, 5 trees and 5 commits.");
        push([...zipped, ...meta(5)], [], "Each loose object is zlib-compressed on its own, but the five blobs still repeat almost the same text. <code>git count-objects -v</code> reports <code>size: 80</code> KiB.");
        push(act([...zipped, ...meta(5)]), [], "Now you run <code>git gc</code>. It gathers all <code>15</code> objects and compares similar ones with each other.");
        push(act(zipped.slice(1)), [full, rest], "The largest blob is stored in full. In this test the file got <em>shorter</em> with each commit, so that is the oldest one, <code>1127304</code>: 6,473 bytes.");
        push([], [full, ...deltas, rest], "The other four blobs become <b>deltas</b> against it, <code>19</code> bytes each in the pack. The loose files are removed: <code>in-pack: 15</code>, <code>size-pack: 8</code> KiB.");
        push([], [full, ...deltas, rest, idx("is-act")], "Next to the <code>.pack</code> file Git writes an <code>.idx</code> file. It maps each object id to an offset, so Git does not read the pack from the start.");
        push([], [full, { ...deltas[0], cls: "is-act" }, ...deltas.slice(1), rest, idx("is-act")], "To read <code>ad5dee7</code>, Git looks up offset <code>7176</code>, reads the delta and applies it to <code>1127304</code>. You get the whole file back.");
        push([{ text: "new blob, tree, commit", cls: "is-act" }], [full, ...deltas, rest, idx("is-done")], "<b>Conclusion.</b> Snapshots in the model, deltas on disk. New work lands loose again and is packed later. <code>git count-objects -vH</code> shows both.");
        return frames;
    },
};

/* ---- 22. git rerere conflict resolution cache ---- */

VIZ["rerere-flow"] = {
    title: "git rerere — record once, replay automatically",
    legend: [["lg-out", "conflict"], ["lg-act", "recording / matching"], ["lg-done", "resolved"], ["lg-idle", "cached"]],
    build() {
        const frames = [];
        const push = (wt, cache, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "Working Tree (cfg.txt)", items: wt, empty: "clean" },
                    { title: ".git/rr-cache/", items: cache, empty: "empty" },
                ]),
                note,
            });

        push(
            [{ text: "port = 8080 (base)" }],
            [],
            "Start with <code>rerere.enabled = true</code>. The resolution cache <code>.git/rr-cache/</code> is empty."
        );
        push(
            [{ text: "<<<<<<< HEAD: 4000", cls: "is-out" }, { text: "||||||| base: 8080", cls: "is-cmp" }, { text: ">>>>>>> feat: 3000", cls: "is-out" }],
            [{ text: "preimage (hash 9f2a)", cls: "is-act" }],
            "Merge hits a conflict in <code>cfg.txt</code>. Git fingerprints the conflict markers and saves the <b>preimage</b> in <code>.git/rr-cache/9f2a/</code>."
        );
        push(
            [{ text: "port = 4000 (chosen)", cls: "is-done" }],
            [{ text: "preimage (hash 9f2a)" }, { text: "postimage (port = 4000)", cls: "is-act" }],
            "You resolve <code>cfg.txt</code>, run <code>git add</code> and commit. Git records your fix as the <b>postimage</b> for fingerprint <code>9f2a</code>."
        );
        push(
            [{ text: "<<<<<<< HEAD: 4000", cls: "is-out" }, { text: ">>>>>>> feat: 3000", cls: "is-out" }],
            [{ text: "9f2a: preimage MATCH!", cls: "is-act" }, { text: "postimage (port = 4000)" }],
            "Later, you abort &amp; retry or rebase onto a new base and hit the exact same conflict. Git hashes the conflict and finds <code>9f2a</code> in <code>rr-cache</code>."
        );
        push(
            [{ text: "port = 4000 (auto-applied)", cls: "is-done" }],
            [{ text: "9f2a: preimage → postimage", cls: "is-done" }],
            "<code>Resolved 'cfg.txt' using previous resolution.</code> Git replays your postimage automatically — zero manual editing."
        );
        push(
            [{ text: "port = 4000 (staged)", cls: "is-done" }],
            [{ text: "9f2a: cached", cls: "is-done" }],
            "<b>Conclusion.</b> <code>rerere</code> turns repeated rebase conflicts into a one-time fix; run <code>git rerere forget &lt;file&gt;</code> if you ever record a wrong resolution."
        );
        return frames;
    },
};

/* ---- 23. git worktree parallel checkouts ---- */

VIZ["worktrees-flow"] = {
    title: "git worktree — multiple working trees, one .git database",
    legend: [["lg-act", "active work"], ["lg-done", "safe / shared"], ["lg-cmp", "linked worktree"], ["lg-out", "refused"], ["lg-idle", "idle"]],
    build() {
        const frames = [];
        const push = (mainWt, store, hotfixWt, note, below = "") =>
            frames.push({
                stage: panesHTML([
                    { title: "/work/repo", items: mainWt, empty: "none" },
                    { title: "Shared .git (objects, refs)", items: store, empty: "none" },
                    { title: "/work/wt-hotfix", items: hotfixWt, empty: "not there" },
                ]) + (below ? belowHTML(below) : ""),
                note,
            });
        const head = { text: "HEAD → feat/refactor" };
        const dirty = [head, { text: "M billing.py" }, { text: "M parser.py" }];
        const refs = [{ text: "objects/" }, { text: "main" }, { text: "feat/refactor" }];
        const linked = [{ text: ".git file → gitdir", cls: "is-cmp" }, { text: "HEAD → hotfix/1", cls: "is-cmp" }];

        push([head, { text: "M billing.py", cls: "is-act" }, { text: "M parser.py", cls: "is-act" }], refs, [], "You are in the middle of a refactor with uncommitted changes. An urgent production bug must be fixed now.");
        push(dirty, refs, [], "Without worktrees you would <code>git stash</code>, switch, fix, switch back and <code>git stash pop</code>, or clone the repository a second time.", codeHTML(["git stash && git switch main    # disturbs your work", "git clone <url> ../copy         # second object database"]));
        push(dirty, [...refs, { text: "hotfix/1", cls: "is-act" }], [...linked, { text: "clean files of main", cls: "is-done" }], "<code>git worktree add -b hotfix/1 ../wt-hotfix main</code> creates the branch <code>hotfix/1</code> and checks it out in a new folder.", codeHTML(["$ git worktree add -b hotfix/1 ../wt-hotfix main", "Preparing worktree (new branch 'hotfix/1')"], { 0: "is-act" }));
        push(dirty, [...refs, { text: "hotfix/1" }, { text: "worktrees/wt-hotfix/", cls: "is-cmp" }], linked, "Inside the new folder, <code>.git</code> is a small file that points back. Each worktree has its own <code>HEAD</code> and index. Objects, branches and stashes are shared.", codeHTML(["$ cat ../wt-hotfix/.git", "gitdir: /work/repo/.git/worktrees/wt-hotfix"], { 1: "is-act" }));
        push(dirty, [...refs, { text: "hotfix/1" }], linked, "Git now knows two working trees. Ignored files such as <code>node_modules/</code> or <code>.env</code> are not copied, so set them up in the new folder.", codeHTML(["$ git worktree list", "/work/repo       [feat/refactor]", "/work/wt-hotfix  [hotfix/1]"], { 2: "is-act" }));
        push([head, { text: "M billing.py", cls: "is-done" }, { text: "M parser.py", cls: "is-done" }], [...refs, { text: "hotfix/1" }], [...linked, { text: "M checkout.py", cls: "is-act" }], "You fix the bug in <code>../wt-hotfix</code> and run the tests there. The unfinished files in <code>/work/repo</code> are not touched.");
        push(dirty, [...refs, { text: "new commit 9e1a", cls: "is-act" }, { text: "hotfix/1 → 9e1a", cls: "is-done" }], [...linked, { text: "clean after commit", cls: "is-done" }], "You commit in the hotfix folder. Commit <code>9e1a</code> goes into the shared store, so <code>/work/repo</code> can see it at once, with no push or pull between them.", codeHTML(["/work/repo$ git log --oneline -1 hotfix/1", "9e1a fix: null guard"], { 1: "is-done" }));
        push([head, { text: "M billing.py" }, { text: "M parser.py" }, { text: "switch hotfix/1", cls: "is-out" }], [...refs, { text: "hotfix/1 → 9e1a" }], linked, "One branch can be checked out in only one worktree. Git refuses the switch, so two folders never move the same branch.", codeHTML(["/work/repo$ git switch hotfix/1", "fatal: 'hotfix/1' is already used by worktree at '/work/wt-hotfix'"], { 1: "is-out" }));
        push(dirty, [...refs, { text: "hotfix/1 → 9e1a", cls: "is-done" }], [], "After <code>git push origin hotfix/1</code>, run <code>git worktree remove ../wt-hotfix</code>. The folder is gone, but the branch and its commit stay.", codeHTML(["$ git push origin hotfix/1", "$ git worktree remove ../wt-hotfix"], { 1: "is-done" }));
        push([{ ...head, cls: "is-act" }, { text: "M billing.py", cls: "is-done" }, { text: "M parser.py", cls: "is-done" }], [...refs, { text: "hotfix/1" }], [], "<b>Conclusion.</b> A worktree is a second working folder on the same repository. Use it to handle an urgent task or a review without stashing and without a second clone.");
        return frames;
    },
};

/* ---- 24. force-with-lease and the background fetch ---- */

VIZ["lease-race"] = {
    title: "--force-with-lease against a background fetch",
    legend: [["lg-act", "just moved"], ["lg-done", "safe"], ["lg-out", "in danger"], ["lg-idle", "unchanged"]],
    build() {
        const frames = [];
        const push = (local, tracking, server, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "feat (yours)", items: local },
                    { title: "origin/feat (your copy)", items: tracking },
                    { title: "feat on the server", items: server },
                ]),
                note,
            });

        push([{ text: "c3" }], [{ text: "c3" }], [{ text: "c3" }], "Your branch is pushed. All three places point to <code>c3</code>.");
        push([{ text: "c3'", cls: "is-act" }], [{ text: "c3" }], [{ text: "c3" }], "You rebase. Your branch now has the new commit <code>c3'</code>, so the next push must be a force-push.");
        push([{ text: "c3'" }], [{ text: "c3" }], [{ text: "c3" }, { text: "d4 by Bob", cls: "is-act" }], "At the same time Bob pushes <code>d4</code> to your branch. You do not know this.");
        push([{ text: "c3'" }], [{ text: "c3", cls: "is-act" }], [{ text: "c3" }, { text: "d4 by Bob", cls: "is-done" }], "<code>git push --force-with-lease</code> now asks the server: &lsquo;is <code>feat</code> still at <code>c3</code>?&rsquo; It is not. The push is rejected with <em>stale info</em>, and <code>d4</code> is safe.");
        push([{ text: "c3'" }], [{ text: "c3" }, { text: "d4 by Bob", cls: "is-act" }], [{ text: "c3" }, { text: "d4 by Bob" }], "Another day, the same race, but your IDE runs <code>git fetch</code> in the background. <code>origin/feat</code> silently moves to <code>d4</code>. You have still not looked at it.");
        push([{ text: "c3'" }], [{ text: "d4 by Bob" }], [{ text: "d4 by Bob", cls: "is-out" }], "Now the question is &lsquo;is <code>feat</code> still at <code>d4</code>?&rsquo; Yes, it is. The lease is satisfied, and the push would delete Bob's commit.");
        push([{ text: "reflog: c3, c3'", cls: "is-act" }], [{ text: "d4 by Bob", cls: "is-act" }], [{ text: "d4 by Bob", cls: "is-done" }], "<code>--force-if-includes</code> adds a second check: was <code>d4</code> ever part of your local branch? The reflog of <code>feat</code> knows only <code>c3</code> and <code>c3'</code>. Rejected: <em>remote ref updated since checkout</em>.");
        push([{ text: "c3' + d4'", cls: "is-done" }], [{ text: "c3' + d4'", cls: "is-done" }], [{ text: "c3' + d4'", cls: "is-done" }], "<b>Conclusion.</b> The lease protects against pushes that your computer has not seen; <code>--force-if-includes</code> protects against pushes that <em>you</em> have not seen. Use both, take <code>d4</code> into your branch, and push again.");
        return frames;
    },
};

/* ---- 25. Blobless partial clone ---- */

VIZ["partial-clone"] = {
    title: "Blobless clone: file contents arrive when you need them",
    legend: [["lg-act", "downloading"], ["lg-done", "on your disk"], ["lg-cmp", "only on the server"], ["lg-idle", "idle"]],
    build() {
        const frames = [];
        const names = ["f v1", "f v2", "f v3", "f v4 (HEAD)"];
        const push = (graph, blobs, cmd, note) =>
            frames.push({
                stage:
                    codeHTML([cmd], { 0: "is-act" }) +
                    panesHTML([
                        { title: "Commits and folder lists", items: [{ text: "4 commits", cls: graph }, { text: "their trees", cls: graph }] },
                        { title: "Contents of f on your disk", items: names.filter((n, i) => blobs[i]).map((n) => ({ text: n, cls: blobs[names.indexOf(n)] })), empty: "nothing yet" },
                        { title: "Contents only on the server", items: names.filter((n, i) => !blobs[i]).map((n) => ({ text: n, cls: "is-cmp" })), empty: "none" },
                    ]),
                note,
            });

        push("is-act", ["", "", "", ""], "git clone --filter=blob:none <url>", "The clone asks for all commits and all folder lists, but for no file contents. This part is small, also when the project is 20 years old.");
        push("is-done", ["", "", "", "is-act"], "(checkout at the end of the clone)", "To fill your folder, Git now downloads the contents of the newest versions, all in one request.");
        push("is-done", ["", "", "", "is-done"], "git log --oneline -- f", "The history of a file needs only commits and trees. It works offline and fast.");
        push("is-done", ["", "", "is-act", "is-done"], "git show HEAD~1:f", "An old version is missing, so Git fetches this one file and keeps it. You notice only a short pause.");
        push("is-done", ["is-act", "is-act", "is-done", "is-done"], "git blame f", "<code>blame</code> needs the old versions too. They are fetched one after another. For a file with 500 versions that means a long wait.");
        push("is-done", ["is-done", "is-done", "is-done", "is-done"], "git backfill", "<code>git backfill</code> (Git 2.49+) downloads the missing contents in large packages. Run it once before a day of history research, or before you travel.");
        push("is-done", ["is-done", "is-done", "is-done", "is-done"], "git blame f     # now without the network", "<b>Conclusion.</b> A blobless clone has the complete history and gets contents on demand. The clone is fast; commands that read old contents pay later, unless you fill the gap with <code>backfill</code>.");
        return frames;
    },
};

/* ---- 26. Stop tracking a file that is already committed ---- */

VIZ["untrack-ignored-file"] = {
    title: ".gitignore does not untrack: git rm --cached does",
    legend: [["lg-act", "just changed"], ["lg-cmp", "looked at"], ["lg-out", "removed / leaked"], ["lg-done", "kept / recorded"], ["lg-idle", "unchanged"]],
    build() {
        const frames = [];
        const it = (text, cls) => ({ text, cls });
        const push = (w, i, h, lines, marks, note, headTitle = "HEAD commit") =>
            frames.push({
                stage:
                    panesHTML([
                        { title: "Working tree", items: w },
                        { title: "Index", items: i },
                        { title: headTitle, items: h },
                    ]) + belowHTML(codeHTML(lines, marks)),
                note,
            });

        push(
            [it("app.py"), it(".env")], [it("app.py"), it(".env")], [it("app.py"), it(".env")],
            ["$ git status -s", "# no output: clean"], {},
            "Someone committed <code>.env</code> by mistake. It sits in all three trees, so for Git it is a <b>tracked</b> file like any other."
        );
        push(
            [it("app.py"), it(".env"), it(".gitignore  (.env)", "is-act")], [it("app.py"), it(".env")], [it("app.py"), it(".env")],
            ["$ echo '.env' >> .gitignore", "$ git status -s", "?? .gitignore"], { 2: "is-act" },
            "The obvious fix: add the pattern <code>.env</code> to <code>.gitignore</code>. It feels finished."
        );
        push(
            [it("app.py"), it(".env  (edited)", "is-act"), it(".gitignore  (.env)")], [it("app.py"), it(".env")], [it("app.py"), it(".env")],
            ["$ git status -s", " M .env", "?? .gitignore"], { 1: "is-out" },
            "You change a key in <code>.env</code>, and <code>git status</code> still reports it as modified. The ignore rule did nothing."
        );
        push(
            [it("app.py"), it(".env  (edited)"), it(".gitignore  (.env)")], [it("app.py"), it(".env", "is-cmp")], [it("app.py"), it(".env")],
            ["$ git ls-files .env", ".env"], { 1: "is-act" },
            "Why: Git looks in the <b>index</b> first. A path that is listed there is tracked, and ignore files are only asked about <em>untracked</em> paths. <code>git ls-files .env</code> proves that the index knows the file."
        );
        push(
            [it("app.py"), it(".env  (edited)", "is-done"), it(".gitignore  (.env)")], [it("app.py"), it(".env  removed", "is-out")], [it("app.py"), it(".env")],
            ["$ git rm --cached .env", "rm '.env'"], { 0: "is-act" },
            "<code>git rm --cached .env</code> takes the path out of the index. <code>--cached</code> means &ldquo;index only&rdquo;: the file on your disk stays exactly as it is."
        );
        push(
            [it("app.py"), it(".env  (ignored)", "is-ghost"), it(".gitignore  (.env)")], [it("app.py"), it(".gitignore", "is-act")], [it("app.py"), it(".env")],
            ["$ git add .gitignore", "$ git status -s", "D  .env", "A  .gitignore"], { 2: "is-out", 3: "is-cmp" },
            "Stage the ignore file too. <code>D</code> in the left column is a staged deletion. Note what is missing: no <code>?? .env</code> line. The file is untracked now, so the ignore rule finally applies."
        );
        push(
            [it("app.py"), it(".env  (ignored)", "is-ghost"), it(".gitignore  (.env)")], [it("app.py"), it(".gitignore")], [it("app.py", "is-done"), it(".gitignore", "is-done")],
            ["$ git commit -m \"chore: stop tracking .env\"", "[main d4e5f6a] chore: stop tracking .env", " 2 files changed, 1 insertion(+), 1 deletion(-)", " delete mode 100644 .env", " create mode 100644 .gitignore"], { 0: "is-act" },
            "Commit the removal together with the <code>.gitignore</code> change. The new snapshot has no <code>.env</code>. Warn your team: when they pull this commit, Git deletes <em>their</em> <code>.env</code> from disk, because for them it is a tracked file that was removed."
        );
        push(
            [it("app.py"), it(".env  (edited again)", "is-ghost"), it(".gitignore  (.env)")], [it("app.py"), it(".gitignore")], [it("app.py"), it(".gitignore")],
            ["$ git status -s", "# no output: clean", "$ git check-ignore -v .env", ".gitignore:1:.env\t.env"], { 3: "is-cmp" },
            "Edit <code>.env</code> again: <code>git status</code> stays silent. <code>git check-ignore -v .env</code> names the file and the line that ignores it: <code>.gitignore</code>, line 1."
        );
        push(
            [it("app.py"), it(".env  (ignored)", "is-ghost"), it(".gitignore  (.env)")], [it("app.py"), it(".gitignore")], [it("app.py"), it(".env  still here", "is-out")],
            ["$ git show HEAD~1:.env", "API_KEY=the-old-secret"], { 1: "is-out" },
            "One thing did not go away: the <b>older commit</b> still contains <code>.env</code>, and <code>git show HEAD~1:.env</code> prints it for anyone who has the repository. A secret that was committed once counts as leaked. Replace the key.",
            "HEAD~1 (old commit)"
        );
        push(
            [it("app.py"), it(".env  (ignored)", "is-ghost"), it(".gitignore  (.env)")], [it("app.py"), it(".gitignore")], [it("app.py"), it(".gitignore")],
            ["$ git rm --cached <file>      # 1. take it out of the index", "$ git add .gitignore           # 2. ignore it from now on", "$ git commit                   # 3. record both"], { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp" },
            "<b>Conclusion.</b> <code>.gitignore</code> only speaks about untracked files. To ignore a file that is already tracked, remove it from the index with <code>git rm --cached</code>, commit, and replace any secret it held, because history keeps the old copy."
        );
        return frames;
    },
};

/* ---- 27. Patch staging: one messy file, two clean commits ---- */

VIZ["add-p-staging"] = {
    title: "git add -p: one messy file, two clean commits",
    legend: [["lg-act", "the hunk Git asks about"], ["lg-done", "staged / committed"], ["lg-out", "skipped or thrown away"], ["lg-idle", "waiting on disk"]],
    build() {
        const frames = [];
        const it = (text, cls) => ({ text, cls });
        const FIX = "fix: hello world";
        const DBG = "print(\"DEBUG\")";
        const BYE = "new: def bye()";
        const push = (w, i, log, lines, marks, note) =>
            frames.push({
                stage:
                    panesHTML([
                        { title: "app.py on disk: hunks", items: w, empty: "no changes" },
                        { title: "Index: next commit", items: i, empty: "nothing staged" },
                        { title: "History", items: log },
                    ]) + belowHTML(codeHTML(lines, marks)),
                note,
            });
        const A1 = it("a1 init");
        const B2 = "b2 fix: greet the world";
        const C3 = "c3 feat: add bye()";

        push(
            [it(FIX), it(DBG), it(BYE)], [], [A1],
            ["$ git status -s", " M app.py"], {},
            "One file, three unrelated changes: a bug fix, a debug print you forgot, and the start of a new function. A <b>hunk</b> is one block of neighbouring changed lines. <code>git add .</code> would put all three into one commit."
        );
        push(
            [it(FIX, "is-act"), it(DBG), it(BYE)], [], [A1],
            ["$ git add -p app.py", "-print(\"hello\")", "+print(\"hello world\")", "(1/3) Stage this hunk [y,n,q,a,d,…,?]?"], { 1: "is-out", 2: "is-cmp", 3: "is-act" },
            "<code>git add -p app.py</code> shows the first hunk as a diff and waits. You decide hunk by hunk: <code>y</code> stage it, <code>n</code> skip it."
        );
        push(
            [it(FIX), it(DBG), it(BYE)], [it(FIX, "is-done")], [A1],
            ["(1/3) Stage this hunk [y,n,q,a,d,…,?]? y"], { 0: "is-cmp" },
            "<code>y</code>: only these lines are copied into the index. The file on disk does not change; the index now holds <code>app.py</code> with the fix and nothing else."
        );
        push(
            [it(FIX), it(DBG, "is-act"), it(BYE)], [it(FIX, "is-done")], [A1],
            ["+print(\"DEBUG\")", "(2/3) Stage this hunk [y,n,q,a,d,…,?]? n"], { 0: "is-cmp", 1: "is-out" },
            "Hunk 2 is the debug print. <code>n</code>: it stays on disk, unstaged. Had it been glued to the fix in one hunk, <code>s</code> would split the hunk, and <code>e</code> would let you edit it by hand."
        );
        push(
            [it(FIX), it(DBG), it(BYE, "is-act")], [it(FIX, "is-done")], [A1],
            ["+def bye():", "+    print(\"bye\")", "(3/3) Stage this hunk [y,n,q,a,d,…,?]? n"], { 0: "is-cmp", 1: "is-cmp", 2: "is-out" },
            "Hunk 3 is good code, but it belongs to a different commit. <code>n</code> again &mdash; not &ldquo;never&rdquo;, only &ldquo;not in this commit&rdquo;."
        );
        push(
            [it(FIX), it(DBG), it(BYE)], [it(FIX, "is-done")], [A1],
            ["$ git status -s", "MM app.py", "$ git diff --staged", "-print(\"hello\")", "+print(\"hello world\")"], { 1: "is-act", 3: "is-out", 4: "is-cmp" },
            "Check before you commit. <code>MM</code>: the same file is partly staged and partly not. <code>git diff --staged</code> shows exactly what goes in: the fix, and only the fix."
        );
        push(
            [it(DBG), it(BYE)], [], [A1, it(B2, "is-done")],
            ["$ git commit -m \"fix: greet the world\"", "[main b2] fix: greet the world", " 1 file changed, 1 insertion(+), 1 deletion(-)"], { 0: "is-act" },
            "<code>git commit</code> records the index as <code>b2</code>. The fix is no longer a change, so two hunks remain on disk."
        );
        push(
            [it(DBG, "is-out"), it(BYE)], [it(BYE, "is-done")], [A1, it(B2)],
            ["$ git add -p app.py", "(1/2) Stage this hunk [y,n,q,a,d,…,?]? n", "(2/2) Stage this hunk [y,n,q,a,d,…,?]? y"], { 1: "is-out", 2: "is-cmp" },
            "Second round: <code>n</code> for the debug print, <code>y</code> for <code>bye()</code>. Patch mode only walks files Git already tracks; a brand-new file needs <code>git add -N &lt;file&gt;</code> first."
        );
        push(
            [it(DBG)], [], [A1, it(B2), it(C3, "is-done")],
            ["$ git commit -m \"feat: add bye()\"", "[main c3] feat: add bye()", " 1 file changed, 2 insertions(+)"], { 0: "is-act" },
            "The second commit <code>c3</code> holds only the new function. Each commit can now be reviewed, reverted or cherry-picked on its own."
        );
        push(
            [it(DBG, "is-out")], [], [A1, it(B2), it(C3)],
            ["$ git restore -p app.py", "+print(\"DEBUG\")", "(1/1) Discard this hunk from worktree [y,n,q,a,d,…,?]? y"], { 0: "is-act", 1: "is-cmp", 2: "is-out" },
            "The same questions work in the other direction. <code>git restore -p</code> asks which hunks to <b>throw away</b> on disk: <code>y</code> removes the debug line for good."
        );
        push(
            [], [], [A1, it(B2, "is-done"), it(C3, "is-done")],
            ["$ git status -s", "# no output: clean", "$ git log --oneline -n 2", "c3 feat: add bye()", "b2 fix: greet the world"], { 3: "is-cmp", 4: "is-cmp" },
            "<b>Conclusion.</b> One messy file became two commits that each do one thing, and the debug line reached neither. Stage by hunk with <code>git add -p</code>, check with <code>git diff --staged</code>, then commit."
        );
        return frames;
    },
};

/* ---- Tags: a fixed name on one commit ---- */

VIZ["tag-release"] = {
    title: "Release v1.0.0: the branch moves, the tag stays",
    legend: [["lg-act", "just changed"], ["lg-done", "tagged release"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 190;
        const push = (o, local, remote, note) => {
            const commits = [{ id: "C1", x: 140, y: 100 }, { id: "C2", x: 320, y: 100, state: o.tag ? "n-done" : "n-idle" }];
            const edges = [["C2", "C1"]];
            if (o.c3) {
                commits.push({ id: "C3", x: 500, y: 100, state: o.c3 });
                edges.push(["C3", "C2"]);
            }
            const refs = [{ at: o.main, label: "main", state: o.mainState, dy: 36 }];
            if (o.tag) refs.push({ at: "C2", label: "v1.0.0", state: o.tag, dy: -58 });
            frames.push({
                stage:
                    dagHTML(W, H, commits, edges, refs) +
                    belowHTML(panesHTML([
                        { title: "your repository", items: local, empty: "no tags" },
                        { title: "origin (server)", items: remote, empty: "no tags" },
                    ])),
                note,
            });
        };
        const obj = { text: "tag object: tagger, message", cls: "is-done" };
        const ref = { text: "refs/tags/v1.0.0", cls: "is-done" };

        push({ main: "C2" }, [], [], "<code>main</code> points at commit <code>C2</code>. This is the code you want to ship as <code>v1.0.0</code>.");
        push({ main: "C2", tag: "n-act" }, [{ ...obj, cls: "is-act" }], [], "<code>git tag -a v1.0.0 -m \"Release v1.0.0\"</code> first writes a <b>tag object</b>. It records the target commit, the tagger, the date and the message.");
        push({ main: "C2", tag: "n-act" }, [obj, { ...ref, cls: "is-act" }], [], "Then it writes the ref <code>refs/tags/v1.0.0</code>, which holds the id of that tag object. A lightweight tag would skip the object and point straight at <code>C2</code>.");
        push({ main: "C3", c3: "n-act", mainState: "n-act", tag: "n-done" }, [obj, ref], [], "You keep working. A new commit <code>C3</code> moves <code>main</code> forward. The tag does <b>not</b> move: <code>v1.0.0</code> still means <code>C2</code>.");
        push({ main: "C3", c3: "n-idle", tag: "n-done" }, [obj, ref], [{ text: "main at C3", cls: "is-act" }], "<code>git push origin main</code> sends the commits. The tag is <b>not</b> sent, so the server has no <code>v1.0.0</code> yet.");
        push({ main: "C3", c3: "n-idle", tag: "n-done" }, [obj, ref], [{ text: "main at C3" }, { text: "refs/tags/v1.0.0 (new tag)", cls: "is-act" }], "<code>git push origin v1.0.0</code> sends the tag ref and its tag object. Now teammates and CI can build exactly this release.");
        push({ main: "C3", c3: "n-idle", tag: "n-done" }, [obj, ref], [{ text: "main at C3" }, { text: "refs/tags/v1.0.0", cls: "is-done" }], "<code>git describe C3</code> looks back for the nearest annotated tag and prints a name like <code>v1.0.0-1-g&lt;hash&gt;</code>: one commit after <code>v1.0.0</code>.");
        push({ main: "C3", c3: "n-idle", tag: "n-act" }, [obj, { text: "v1.0.0 moved to C3 with -f", cls: "is-out" }], [{ text: "main at C3" }, { text: "v1.0.0: rejected (already exists)", cls: "is-out" }], "Trying to move the tag (<code>git tag -f</code>) and push it again fails: <code>already exists</code>. A forced push would leave other clones with the old tag.");
        push({ main: "C3", c3: "n-done", tag: "n-done" }, [obj, ref, { text: "bug fix: tag v1.0.1", cls: "is-done" }], [{ text: "main at C3" }, ref], "<b>Conclusion.</b> A branch follows new commits, a tag stays on one. Push tags explicitly, and fix a bad release with a new version such as <code>v1.0.1</code>.");
        return frames;
    },
};

/* ---- Inside .git/: which files change on add and commit ---- */

VIZ["git-dir-writes"] = {
    title: "What git add and git commit write inside .git/",
    legend: [["lg-act", "written now"], ["lg-done", "already written"], ["lg-idle", "unchanged"]],
    build() {
        const frames = [];
        const files = ["HEAD", "index", "objects/", "refs/heads/main", "logs/", "COMMIT_EDITMSG"];
        const state = {
            "HEAD": "ref: refs/heads/main",
            "index": "src/app.py -> old blob",
            "objects/": "older objects",
            "refs/heads/main": "old commit id",
            "logs/": "older moves",
            "COMMIT_EDITMSG": "last message",
        };
        const written = new Set();
        const push = (cmd, changes, note) => {
            Object.assign(state, changes);
            const now = Object.keys(changes);
            const rows = files.map((f) => [f, state[f]]);
            const marks = {};
            files.forEach((f, r) => {
                const cls = now.includes(f) ? "is-act" : written.has(f) ? "is-done" : "";
                if (cls) marks[`${r},0`] = marks[`${r},1`] = cls;
            });
            now.forEach((f) => written.add(f));
            frames.push({ stage: codeHTML([`$ ${cmd}`]) + belowHTML(dataGridHTML(rows, marks)), note });
        };

        push("edit src/app.py", {}, "You edit <code>src/app.py</code>. Only the working tree changes. Nothing inside <code>.git/</code> is touched.");
        push("git add src/app.py", { "objects/": "+ new blob" }, "<code>git add</code> compresses the file contents and writes a new <b>blob</b> into <code>objects/</code>.");
        push("git add src/app.py", { "index": "src/app.py -> new blob" }, "It then updates the <code>index</code>. Git writes <code>index.lock</code> first and renames it, so a reader never sees half a file.");
        push("git commit -m \"fix tax\"", { "COMMIT_EDITMSG": "fix tax" }, "<code>git commit</code> saves the message in <code>COMMIT_EDITMSG</code>.");
        push("git commit -m \"fix tax\"", { "objects/": "+ blob + trees" }, "Git turns the index into <b>tree</b> objects: one for <code>src/</code> and one for the root.");
        push("git commit -m \"fix tax\"", { "objects/": "+ blob + trees + commit" }, "It writes the <b>commit</b> object with the root tree id, the old commit as parent, author and message. No ref points to it yet.");
        push("git commit -m \"fix tax\"", { "refs/heads/main": "new commit id" }, "Git reads <code>HEAD</code>, finds <code>refs/heads/main</code> and moves that ref to the new commit. <code>HEAD</code> itself does not change.");
        push("git commit -m \"fix tax\"", { "logs/": "+ old id -> new id" }, "The move is added to <code>logs/</code>. This is the reflog that can bring the old value back.");
        push("git log -1", {}, "<b>Conclusion.</b> A command is a few small file writes in <code>.git/</code>: objects first, the pointer last. If it stops halfway, the ref still names the old, complete commit.");
        return frames;
    },
};

/* ---- Blob: from file bytes to a path on disk ---- */

VIZ["blob-hash-steps"] = {
    title: "From file contents to .git/objects/11/b15b1a...",
    legend: [["lg-act", "this step"], ["lg-idle", "earlier step"], ["lg-out", "mismatch"]],
    build() {
        const frames = [];
        const id = "11b15b1a4584b08fa423a57964bdbf018b0da0d5";
        const lines = [
            "contents : print(\"hello\")\\n",
            "size     : 15 bytes",
            "header   : blob 15\\0",
            "hashed   : blob 15\\0print(\"hello\")\\n",
            "object id: " + id,
            "stored   : zlib(header + contents)",
            "path     : .git/objects/11/" + id.slice(2),
        ];
        const push = (shown, act, note, out = {}) => {
            const marks = {};
            for (let i = 0; i < shown; i += 1) marks[i] = "is-done";
            act.forEach((i) => (marks[i] = "is-act"));
            Object.assign(marks, out);
            frames.push({ stage: codeHTML(lines.slice(0, shown), marks), note });
        };

        push(1, [0], "Start with the bytes of <code>src/app.py</code>. The file name and its permissions are not part of a blob.");
        push(2, [1], "Count the bytes: <code>print(\"hello\")</code> is 14 and the newline makes <code>15</code>.");
        push(3, [2], "Build the header: the type <code>blob</code>, a space, the length <code>15</code> and one NUL byte <code>\\0</code>.");
        push(4, [3], "Put the header in front of the contents. These joined bytes are what Git hashes.");
        push(5, [4], "SHA-1 of those bytes gives 40 hex characters: <code>11b15b1a...</code>. <code>git hash-object src/app.py</code> prints the same id.");
        push(6, [5], "zlib compresses header and contents. The id was computed <b>before</b> compression.");
        push(7, [6], "The first 2 characters <code>11</code> name the folder. The other 38 name the file.");
        push(7, [], "A second file with the same 15 bytes produces the same id. The object already exists, so Git writes nothing new.");
        push(7, [], "If one byte of the stored object is damaged, its hash no longer fits the name. <code>git fsck --full</code> reports the object as corrupt.", { 4: "is-out", 6: "is-out" });
        push(7, [4], "<b>Conclusion.</b> The id is a hash of type, size and contents. Same contents give one object, and any change gives a new id.");
        return frames;
    },
};

/* ---- Revert a merge, then bring the branch back ---- */

VIZ["revert-merge-return"] = {
    title: "Revert a merge, then merge the fixed branch again",
    legend: [["lg-act", "just created"], ["lg-done", "content is in main"], ["lg-out", "content undone"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 250;
        const all = {
            A: { x: 60, y: 160 },
            M: { x: 210, y: 160, hash: "5cff888" },
            R: { x: 320, y: 160, hash: "479858e" },
            R2: { x: 440, y: 160, hash: "c96421f" },
            M2: { x: 570, y: 160, hash: "new merge" },
            F1: { x: 120, y: 80 },
            F2: { x: 380, y: 80 },
        };
        const links = [["M", "A"], ["M", "F1"], ["R", "M"], ["R2", "R"], ["M2", "R2"], ["M2", "F2"], ["F1", "A"], ["F2", "F1"]];
        const push = (states, main, feat, note) => {
            const commits = Object.keys(states).map((id) => ({ id, x: all[id].x, y: all[id].y, state: states[id] }));
            const edges = links.filter(([c, p]) => states[c] && states[p]);
            const caps = commits.map((c) => (all[c.id].hash ? capHTML(c.x, c.y > 100 ? c.y + 34 : c.y - 30, all[c.id].hash) : "")).join("");
            const refs = [
                { at: main, label: "main", state: "n-idle", dy: 46 },
                { at: feat, label: "feat/payments", state: "n-idle", dy: -66 },
            ];
            frames.push({ stage: dagHTML(W, H, commits, edges, refs, caps), note });
        };

        push({ A: "n-idle", F1: "n-idle" }, "A", "F1", "<code>feat/payments</code> has a commit <code>F1</code> that is not yet in <code>main</code>.");
        push({ A: "n-idle", F1: "n-done", M: "n-act" }, "M", "F1", "You merge it. The merge commit <code>M</code> has two parents: <code>A</code> (first) and <code>F1</code> (second).");
        push({ A: "n-idle", F1: "n-out", M: "n-idle", R: "n-act" }, "R", "F1", "A bug appears. <code>git revert -m 1 5cff888</code> adds commit <code>R</code>, which removes the changes of <code>F1</code> from the files.");
        push({ A: "n-idle", F1: "n-out", M: "n-idle", R: "n-idle" }, "R", "F1", "The content is gone, but the history is not: <code>F1</code> is still an ancestor of <code>main</code>. Git treats it as already merged.");
        push({ A: "n-idle", F1: "n-out", M: "n-idle", R: "n-idle", F2: "n-act" }, "R", "F2", "Two days later you fix the bug on the branch with a new commit <code>F2</code>.");
        push({ A: "n-idle", F1: "n-out", M: "n-idle", R: "n-idle", F2: "n-cmp" }, "R", "F2", "If you merged now, only <code>F2</code> would arrive. The work from <code>F1</code> would stay missing.");
        push({ A: "n-idle", F1: "n-done", M: "n-idle", R: "n-idle", R2: "n-act", F2: "n-idle" }, "R2", "F2", "So revert the revert first: <code>git revert 479858e</code> creates <code>R2</code>. The changes of <code>F1</code> are back.");
        push({ A: "n-idle", F1: "n-done", M: "n-idle", R: "n-idle", R2: "n-idle", F2: "n-done", M2: "n-act" }, "M2", "F2", "<code>git merge feat/payments</code> now brings only <code>F2</code>, on top of the restored <code>F1</code>.");
        push({ A: "n-done", F1: "n-done", M: "n-done", R: "n-idle", R2: "n-done", F2: "n-done", M2: "n-done" }, "M2", "F2", "<b>Conclusion.</b> Reverting a merge undoes files, not history. To bring the branch back: revert the revert, then merge the new commits.");
        return frames;
    },
};

/* ---- Which ignore rule wins ---- */

VIZ["ignore-lookup"] = {
    title: "Why is logs/keep.log not ignored?",
    legend: [["lg-act", "being checked"], ["lg-done", "decides"], ["lg-out", "blocked"], ["lg-idle", "matches, but overruled"]],
    build() {
        const frames = [];
        const lines = [
            "command line patterns        (none here)",
            "logs/.gitignore      line 1: !keep.log",
            ".gitignore (root)    line 1: *.log",
            ".git/info/exclude            (no match)",
            "core.excludesFile            (no match)",
        ];
        const push = (path, src, marks, note) =>
            frames.push({ stage: codeHTML([`path: ${path}`]) + belowHTML(codeHTML(src, marks)), note });

        push("logs/keep.log (untracked)", lines, {}, "Is <code>logs/keep.log</code> ignored? Git asks its rule sources from highest to lowest priority.");
        push("logs/keep.log (untracked)", lines, { 0: "is-act" }, "First the command line. Only a few commands accept patterns there, and here there are none.");
        push("logs/keep.log (untracked)", lines, { 1: "is-act" }, "Next the <code>.gitignore</code> closest to the file: <code>logs/.gitignore</code>. Its line <code>!keep.log</code> matches.");
        push("logs/keep.log (untracked)", lines, { 1: "is-cmp", 2: "is-done" }, "The root rule <code>*.log</code> also matches, but it has lower priority. The first source with a match decides.");
        push("logs/keep.log (untracked)", lines, { 1: "is-cmp", 2: "is-done" }, "Result: <b>not ignored</b>, because the deciding rule starts with <code>!</code>. <code>git check-ignore -v</code> shows which rule matched.");
        push("logs/debug.log (untracked)", lines, { 1: "is-act" }, "Now try <code>logs/debug.log</code>. The nearest file only names <code>keep.log</code>, so it has no match.");
        push("logs/debug.log (untracked)", lines, { 2: "is-cmp" }, "The search walks up to the root. <code>*.log</code> matches, so <code>debug.log</code> is <b>ignored</b>. The sources below are not needed.");
        const dist = [".gitignore  line 1: dist/", ".gitignore  line 2: !dist/README.md"];
        push("dist/README.md", dist, { 0: "is-out" }, "A special case. <code>dist/</code> ignores the whole folder, so Git never looks inside it. The <code>!</code> line is never applied.");
        push("dist/README.md", [".gitignore  line 1: dist/*", ".gitignore  line 2: !dist/README.md"], { 1: "is-cmp" }, "With <code>dist/*</code> Git opens the folder and tests each file. The last matching line wins, so <code>README.md</code> is kept.");
        push("logs/keep.log (untracked)", lines, { 1: "is-cmp" }, "<b>Conclusion.</b> The nearest matching rule wins, and inside one file the last match wins. You cannot re-include a file below an ignored folder.");
        return frames;
    },
};

/* ---- Revision ranges as set subtraction ---- */

VIZ["range-walk"] = {
    title: "How git log main..feat/rate picks commits",
    legend: [["lg-act", "walking"], ["lg-done", "printed"], ["lg-out", "excluded"], ["lg-cmp", "same patch"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 260;
        const pos = { e82: [90, 130], a5e: [280, 190], ed1: [470, 190], "416": [280, 70], "58c": [470, 70] };
        const links = [["a5e", "e82"], ["ed1", "a5e"], ["416", "e82"], ["58c", "416"]];
        const push = (cmd, st, note) => {
            const commits = Object.keys(pos).map((id) => ({ id, x: pos[id][0], y: pos[id][1], state: st[id] || "n-idle" }));
            const refs = [
                { at: "58c", label: "feat/rate", dy: -58 },
                { at: "ed1", label: "main", dy: 34 },
            ];
            frames.push({ stage: codeHTML([`$ git log ${cmd}`]) + belowHTML(dagHTML(W, H, commits, links, refs)), note });
        };

        push("main..feat/rate", {}, "<code>main</code> and <code>feat/rate</code> split at <code>e82</code>. <code>ed1</code> and <code>58c</code> are the same test commit, one a cherry-picked copy.");
        push("main..feat/rate", { "58c": "n-act" }, "<code>A..B</code> starts at the tip of <code>B</code>, here <code>58c</code>, and follows parent links.");
        push("main..feat/rate", { "58c": "n-act", "416": "n-act", e82: "n-act" }, "Everything reachable from <code>feat/rate</code> is a candidate: <code>58c</code>, <code>416</code> and <code>e82</code>.");
        push("main..feat/rate", { "58c": "n-act", "416": "n-act", ed1: "n-out", a5e: "n-out", e82: "n-out" }, "Then Git removes all that is reachable from <code>main</code>: <code>ed1</code>, <code>a5e</code> and the shared <code>e82</code>.");
        push("main..feat/rate", { "58c": "n-done", "416": "n-done", ed1: "n-out", a5e: "n-out", e82: "n-out" }, "Result: <code>58c</code> and <code>416</code>. These are the commits on <code>feat/rate</code> that <code>main</code> does not have.");
        push("--left-right main...feat/rate", { "58c": "n-done", "416": "n-done", ed1: "n-done", a5e: "n-done", e82: "n-out" }, "Three dots keep what is reachable from <b>either</b> tip, but not from both. Only the shared <code>e82</code> drops out.");
        push("--left-right main...feat/rate", { "58c": "n-done", "416": "n-done", ed1: "n-act", a5e: "n-act", e82: "n-out" }, "<code>--left-right</code> marks each one: <code>&lt;</code> for <code>ed1</code> and <code>a5e</code> (main), <code>&gt;</code> for <code>58c</code> and <code>416</code> (feat/rate).");
        push("--left-right --cherry-pick main...feat/rate", { ed1: "n-cmp", "58c": "n-cmp", "416": "n-act", a5e: "n-act", e82: "n-out" }, "<code>--cherry-pick</code> compares the patches. <code>ed1</code> and <code>58c</code> make the same change, although their hashes differ.");
        push("--left-right --cherry-pick main...feat/rate", { ed1: "n-out", "58c": "n-out", "416": "n-done", a5e: "n-done", e82: "n-out" }, "Both copies are hidden. What is left is the real difference: <code>a5e</code> on <code>main</code> and <code>416</code> on <code>feat/rate</code>.");
        push("main..feat/rate", { "58c": "n-done", "416": "n-done", ed1: "n-out", a5e: "n-out", e82: "n-out" }, "<b>Conclusion.</b> A range is set arithmetic on reachable commits. <code>..</code> means in B and not in A. <code>...</code> means in one side only.");
        return frames;
    },
};

/* ---- range-diff: compare two versions of a branch ---- */

VIZ["range-diff-pairing"] = {
    title: "git range-diff: compare version 1 and version 2 of a branch",
    legend: [["lg-act", "being compared"], ["lg-done", "v2"], ["lg-out", "v1 only"]],
    build() {
        const frames = [];
        const old = "4160422 feat: raise rate to 20%";
        const neu = "9d8a1c3 feat: raise rate to 20%";
        const push = (left, right, out, marks, note) =>
            frames.push({
                stage:
                    panesHTML([
                        { title: "v1: origin/main..origin/feat/rate", items: left, empty: "not read yet" },
                        { title: "v2: main..feat/rate", items: right, empty: "not read yet" },
                    ]) + (out.length ? belowHTML(codeHTML(out, marks)) : ""),
                note,
            });
        const l = (cls) => [{ text: old, cls }];
        const r = (cls) => [{ text: neu, cls }];
        const p1 = ["patch v1:  + return x * 0.2"];
        const p2 = [...p1, "patch v2:  + return round(x * 0.2, 2)"];
        const res = [
            "1:  4160422 ! 1:  9d8a1c3 feat: raise rate to 20%",
            "      def tax(x):",
            "     -    return x * 0.1",
            "    -+    return x * 0.2",
            "    ++    return round(x * 0.2, 2)",
        ];

        push([], [], [], {}, "You rebased <code>feat/rate</code> and fixed a review comment. The reviewer wants to see only what changed since version 1.");
        push(l("is-act"), [], [], {}, "Git reads the first range: the commits of the old branch that are not in the old <code>main</code>.");
        push(l(), r("is-act"), [], {}, "Then it reads the second range. The commit has a new hash, <code>9d8a1c3</code>, because it was rewritten.");
        push(l("is-act"), r("is-act"), p1, { 0: "is-act" }, "Hashes cannot pair them, so Git compares the <b>patches</b>: the changes each commit makes.");
        push(l("is-act"), r("is-act"), p2, { 1: "is-act" }, "The two patches are similar enough to be a pair: commit <code>1</code> of v1 is commit <code>1</code> of v2.");
        push(l(), r(), res.slice(0, 1), { 0: "is-act" }, "The patches are not identical, so the pair gets <code>!</code>. An unchanged commit would get <code>=</code>.");
        push(l(), r(), res.slice(0, 3), { 2: "is-done" }, "A diff of the two diffs follows. The line removing <code>x * 0.1</code> is the same in both versions, so its first column is empty.");
        push(l("is-out"), r(), res.slice(0, 4), { 3: "is-out" }, "<code>-+</code> means: an added line (<code>+</code>) that only version 1 had (<code>-</code>).");
        push(l(), r("is-done"), res, { 3: "is-out", 4: "is-cmp" }, "<code>++</code> means: an added line that only version 2 has. It replaced the old one.");
        push(l("is-done"), r("is-done"), res, { 3: "is-out", 4: "is-cmp" }, "<b>Conclusion.</b> <code>range-diff</code> pairs commits by their patches, then shows how each patch changed. Run it before you force-push a rebased branch.");
        return frames;
    },
};

/* ---- blame: walking back to the real author ---- */

VIZ["blame-walk"] = {
    title: "git blame: looking through a reformatting commit",
    legend: [["lg-act", "looking here"], ["lg-done", "real origin"], ["lg-idle", "formatting only"]],
    build() {
        const frames = [];
        const hist = [
            "f0a1b2c  style: reformat     (only indentation changed)",
            "4160422  feat: raise rate to 20%",
            "e82015d  init: tax calc",
        ];
        const push = (cmd, code, marks, note) =>
            frames.push({ stage: codeHTML([`$ ${cmd}`, code]) + belowHTML(codeHTML(hist, marks)), note });
        const plain = "git blame src/tax.py";
        const w = "git blame -w src/tax.py";
        const two = "2) return x * 0.2";
        const one = "1) def tax(x):";

        push(plain, two, {}, "Question: who decided that the rate is <code>0.2</code>? The history of <code>src/tax.py</code> has three commits.");
        push(plain, two, { 0: "is-act" }, "<code>git blame</code> starts at the newest version. Did <code>f0a1b2c</code> change line 2? Yes, its indentation changed.");
        push(plain, `f0a1b2c  ${two}`, { 0: "is-done" }, "So plain blame names <code>f0a1b2c</code>. That is the formatting commit, not the answer you want.");
        push(w, two, { 0: "is-act" }, "<code>-w</code> ignores whitespace. Without it, line 2 is equal before and after <code>f0a1b2c</code>.");
        push(w, two, { 0: "is-done", 1: "is-act" }, "Blame passes the line to the parent commit. <code>4160422</code> changed <code>0.1</code> into <code>0.2</code>: a real change.");
        push(w, `4160422  ${two}`, { 0: "is-done", 1: "is-cmp" }, "Line 2 is assigned to <code>4160422</code>. Its message explains the change.");
        push(w, one, { 0: "is-done", 1: "is-act" }, "Now line 1. <code>4160422</code> did not touch <code>def tax(x):</code>, so blame keeps walking back.");
        push(w, `^e82015d  ${one}`, { 0: "is-done", 2: "is-cmp" }, "The line was born in <code>e82015d</code>. The <code>^</code> marks the oldest commit that blame reached.");
        push("cat .git-blame-ignore-revs", "full hash of f0a1b2c", { 0: "is-done" }, "A formatter often changes more than spaces. List the full hash in <code>.git-blame-ignore-revs</code> and blame skips that commit.");
        push("git blame -w -C -C -C src/tax.py", `4160422  ${two}`, { 0: "is-done", 1: "is-cmp" }, "<b>Conclusion.</b> Blame walks each line back to the commit that last changed it. <code>-w</code> skips whitespace edits, <code>-C</code> follows code moved from other files.");
        return frames;
    },
};

/* ---- reset --hard and git clean: which files survive ---- */

VIZ["reset-vs-clean"] = {
    title: "reset --hard and git clean remove different files",
    legend: [["lg-act", "edited or staged"], ["lg-cmp", "untracked / ignored"], ["lg-done", "matches HEAD"], ["lg-out", "deleted"]],
    build() {
        const frames = [];
        const app = { text: "app.js  edited", cls: "is-act" };
        const appOk = { text: "app.js  = HEAD", cls: "is-done" };
        const junk = { text: "junk.tmp  untracked", cls: "is-cmp" };
        const dist = { text: "dist/  untracked", cls: "is-cmp" };
        const env = { text: ".env  ignored", cls: "is-cmp" };
        const push = (wt, index, note, cmd) =>
            frames.push({
                stage:
                    panesHTML([
                        { title: "Working tree", items: wt },
                        { title: "Index", items: index },
                        { title: "HEAD", items: ["app.js v1"] },
                    ]) + belowHTML(codeHTML([cmd || "$ git status"], { 0: "is-act" })),
                note,
            });
        const idxEdit = [{ text: "app.js v2", cls: "is-act" }];
        const idxOk = [{ text: "app.js v1", cls: "is-done" }];

        push([app, junk, dist, env], idxEdit, "Four kinds of files: <code>app.js</code> has a staged edit, <code>junk.tmp</code> and <code>dist/</code> are untracked, and <code>.env</code> is ignored by <code>.gitignore</code>.");
        push([app, junk, dist, env], idxOk, "First, a path reset: <code>git reset HEAD -- app.js</code> copies <code>app.js</code> from <code>HEAD</code> into the index only. The branch does not move and your edit stays on disk.", "$ git reset HEAD -- app.js");
        push([appOk, junk, dist, env], idxOk, "<code>git reset --hard</code> makes the index and every tracked file match <code>HEAD</code>. The edit in <code>app.js</code> is gone for good.", "$ git reset --hard");
        push([appOk, junk, dist, env], idxOk, "But <code>junk.tmp</code>, <code>dist/</code> and <code>.env</code> are still there. No snapshot contains them, so <code>reset</code> does not touch them here.", "$ git status --short   ->   ?? dist/   ?? junk.tmp");
        push([appOk, junk, dist, env], idxOk, "Before deleting, do a dry run. <code>git clean -nd</code> only lists <code>dist/</code> and <code>junk.tmp</code>. Nothing is removed yet.", "$ git clean -nd");
        push([appOk, { text: "junk.tmp  would go", cls: "is-act" }, { text: "dist/  would go", cls: "is-act" }, env], idxOk, "Read that list. The <code>-d</code> flag is why the folder <code>dist/</code> is included. <code>.env</code> is not listed because ignored files are skipped.", "Would remove dist/   Would remove junk.tmp");
        push([appOk, { text: "junk.tmp  deleted", cls: "is-out" }, { text: "dist/  deleted", cls: "is-out" }, env], idxOk, "<code>git clean -fd</code> deletes them. Git never stored these files, so there is no reflog or object to bring them back.", "$ git clean -fd");
        push([appOk, { text: ".env  would go too", cls: "is-out" }], idxOk, "Danger: adding <code>-x</code> also removes ignored files. <code>git clean -ndx</code> would now show <code>.env</code>, your local secrets.", "$ git clean -ndx   ->   Would remove .env");
        push([appOk, env], idxOk, "<b>Conclusion.</b> <code>reset --hard</code> restores tracked files; <code>git clean</code> removes untracked ones. Run <code>-n</code> first, and add <code>-x</code> only when you really want ignored files gone.", "$ git status   ->   working tree clean");
        return frames;
    },
};

/* ---- ort, -X ours/theirs, -s ours, --squash on the same two branches ---- */

VIZ["merge-options"] = {
    title: "One pair of branches, four ways to merge",
    legend: [["lg-act", "conflict"], ["lg-done", "taken into the result"], ["lg-out", "thrown away"], ["lg-cmp", "compared"]],
    build() {
        const frames = [];
        const push = (base, ours, theirs, result, note, cmd) =>
            frames.push({
                stage:
                    panesHTML([
                        { title: "Merge base", items: base },
                        { title: "main (ours)", items: ours },
                        { title: "feat/a (theirs)", items: theirs },
                        { title: "Result", items: result, empty: "not built yet" },
                    ]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
                note,
            });
        const b = ["port=80"];
        const o = ["port=8080"];
        const t = ["port=3000", "log.js (new)"];

        push(b, o, t, [], "<code>main</code> changed the port to <code>8080</code>. <code>feat/a</code> changed it to <code>3000</code> and also added <code>log.js</code>.", "$ git merge feat/a");
        push([{ text: "port=80", cls: "is-cmp" }], [{ text: "port=8080", cls: "is-cmp" }], [{ text: "port=3000", cls: "is-cmp" }, "log.js (new)"], [], "The default <code>ort</code> strategy compares each side with the merge base. Both sides changed the same line, so it cannot choose.", "$ git merge-base main feat/a");
        push(b, o, t, [{ text: "port: CONFLICT", cls: "is-act" }, { text: "log.js", cls: "is-done" }], "Plain merge: <code>log.js</code> comes in cleanly, the port line is a conflict. Git stops and waits for you.", "CONFLICT (content): Merge conflict");
        push(b, [{ text: "port=8080", cls: "is-done" }], [{ text: "port=3000", cls: "is-out" }, { text: "log.js (new)", cls: "is-done" }], [{ text: "port=8080", cls: "is-done" }, { text: "log.js", cls: "is-done" }], "<code>-X ours</code> is an option of <code>ort</code>. It breaks only the tie in our favor. <code>log.js</code> is still merged.", "$ git merge -X ours feat/a");
        push(b, [{ text: "port=8080", cls: "is-out" }], [{ text: "port=3000", cls: "is-done" }, { text: "log.js (new)", cls: "is-done" }], [{ text: "port=3000", cls: "is-done" }, { text: "log.js", cls: "is-done" }], "<code>-X theirs</code> is the mirror case: the conflicting line comes from <code>feat/a</code>.", "$ git merge -X theirs feat/a");
        push(b, [{ text: "port=8080", cls: "is-done" }], [{ text: "port=3000", cls: "is-out" }, { text: "log.js (new)", cls: "is-out" }], [{ text: "port=8080", cls: "is-done" }], "<code>-s ours</code> is a different <em>strategy</em>. It ignores <b>every</b> change from <code>feat/a</code>, even <code>log.js</code>, which did not conflict.", "$ git merge -s ours feat/a");
        push(b, o, t, [{ text: "port=8080", cls: "is-done" }, { text: "parents: main + feat/a", cls: "is-cmp" }], "Yet the <code>-s ours</code> commit has two parents. Git now believes <code>feat/a</code> is merged and will not bring its changes later.", "$ git log --oneline --graph");
        push(b, o, t, [{ text: "port=3000", cls: "is-done" }, { text: "log.js", cls: "is-done" }, { text: "parents: main only", cls: "is-act" }], "<code>--squash</code> with <code>-X theirs</code> stages the same files, but your commit has only one parent. Git forgets that <code>feat/a</code> was merged.", "$ git merge --squash -X theirs feat/a");
        push(b, o, t, [{ text: "-X: tie breaker", cls: "is-done" }, { text: "-s: whole strategy", cls: "is-act" }], "<b>Conclusion.</b> <code>-X ours</code> decides conflicting lines only. <code>-s ours</code> throws the other branch away. After <code>--squash</code>, delete the source branch.", "-X = option of ort    -s = choose strategy");
        return frames;
    },
};

/* ---- format-patch then am: a commit travels as a file ---- */

VIZ["patch-am-flow"] = {
    title: "A commit travels as a file: format-patch, then am",
    legend: [["lg-act", "in this step"], ["lg-done", "commit created"], ["lg-cmp", "compared"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const push = (mine, file, theirs, note, cmd) =>
            frames.push({
                stage:
                    panesHTML([
                        { title: "Your repo", items: mine },
                        { title: "Patch file", items: file, empty: "none yet" },
                        { title: "Their repo", items: theirs },
                    ]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
                note,
            });
        const mine = ["a1 base", { text: "65dd port 3000", cls: "is-done" }];
        const theirs = ["a1 base", "c7 docs"];
        const name = "0001-feat-port-3000.patch";
        const file = [name, "From: Ada  Date: 10 Jan", "Subject: feat: port 3000", "diff of cfg.txt"];
        const hl = (i) => file.map((x, n) => (n === i ? { text: x, cls: "is-act" } : x));

        push(mine, [], theirs, "You made commit <code>65dd</code>, but you cannot push to their repository. Their branch also has its own commit <code>c7</code>.", "$ git log --oneline -1");
        push([mine[0], { text: "65dd port 3000", cls: "is-act" }], file, theirs, "<code>git format-patch -1</code> writes the commit into a mail-style text file.", "$ git format-patch -1 feat/a");
        push(mine, hl(1), theirs, "The header keeps the <b>author</b> and the <b>date</b>. A plain <code>git diff</code> would lose both.", "From: Ada Lovelace   Date: Sat, 10 Jan 2026");
        push(mine, hl(3), theirs, "Below the message is the diff. It only says how lines change; it does not contain the whole snapshot.", "-port = 80   +port = 3000");
        push(mine, hl(0), theirs, "The file is sent by mail or USB stick. No network connection between the two repositories is needed.", "send " + name);
        push(mine, file, [theirs[0], { text: "c7 docs", cls: "is-cmp" }], "Their <code>HEAD</code> is <code>c7</code>, not <code>a1</code>. With <code>-3</code>, Git can fall back to a three-way merge if the context lines moved.", "$ git am -3 " + name);
        push(mine, file, [...theirs, { text: "9e2 port 3000", cls: "is-done" }], "<code>git am</code> creates a real commit <code>9e2</code> with the same author, date and message. The parent and committer differ, so the hash differs.", "Applying: feat: port 3000");
        push(mine, file, [...theirs, { text: "files changed, no commit", cls: "is-act" }], "Compare: <code>git apply</code> only changes the working tree. You would have to write the commit and its author yourself.", "$ git apply changes.diff");
        push(mine, file, [...theirs, { text: "9e2 port 3000", cls: "is-done" }], "<b>Conclusion.</b> <code>format-patch</code> + <code>am</code> moves commits with their history details. <code>diff</code> + <code>apply</code> moves only the changes.", "$ git log --format='%h %an %s'");
        return frames;
    },
};

/* ---- A staged file is lost and found again ---- */

VIZ["dangling-recovery"] = {
    title: "Recover a staged file after reset --hard",
    legend: [["lg-act", "in this step"], ["lg-done", "safe"], ["lg-out", "gone"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const push = (wt, index, objects, note, cmd) =>
            frames.push({
                stage:
                    panesHTML([
                        { title: "Working tree", items: wt, empty: "no new.py" },
                        { title: "Index", items: index, empty: "no new.py" },
                        { title: ".git/objects", items: objects, empty: "no blob yet" },
                    ]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
                note,
            });
        const f = [{ text: "new.py  200 lines", cls: "is-done" }];

        push([{ text: "new.py  200 lines", cls: "is-act" }], [], [], "You wrote <code>new.py</code>. It is only on disk; Git has not stored anything yet.", "$ git status --short   ->   ?? new.py");
        push(f, [{ text: "new.py -> 8a12", cls: "is-act" }], [{ text: "blob 8a12", cls: "is-act" }], "<code>git add new.py</code> already writes the content as blob <code>8a12</code>. The index points to it. No commit exists.", "$ git add new.py");
        push([{ text: "new.py deleted", cls: "is-out" }], [{ text: "entry removed", cls: "is-out" }], [{ text: "blob 8a12" }], "<code>git reset --hard</code> removes the file from the index and the disk. It was never committed, so the reflog cannot help.", "$ git reset --hard");
        push([], [], [{ text: "blob 8a12  dangling", cls: "is-act" }], "The blob is still in <code>.git/objects</code>. Nothing refers to it: it is <b>dangling</b>.", "no ref, no index entry, no tree");
        push([], [], [{ text: "blob 8a12  dangling", cls: "is-cmp" }], "<code>git fsck --lost-found</code> scans all objects and reports it.", "$ git fsck --lost-found   ->   dangling blob 8a12...");
        push([], [], [{ text: "blob 8a12" }, { text: "lost-found/other/8a12", cls: "is-act" }], "It also writes the content to <code>.git/lost-found/other/</code>. The file name is the hash, the old name is lost.", "$ ls .git/lost-found/other/");
        push([], [], [{ text: "blob 8a12" }, { text: "lost-found/other/8a12", cls: "is-cmp" }], "Find the right one by searching for a line you remember, such as <code>retry_backoff</code>.", "$ grep -rn retry_backoff .git/lost-found/other/");
        push([{ text: "new.py  restored", cls: "is-done" }], [], [{ text: "blob 8a12" }], "Copy it back under its old name, then <code>git add</code> and commit so that a ref protects it.", "$ cp .git/lost-found/other/8a12... new.py");
        push([{ text: "new.py  restored", cls: "is-done" }], [], [{ text: "blob 8a12 after gc: pruned", cls: "is-out" }], "Do not wait too long. Once the blob is older than the 2 week grace period, <code>git gc</code> may delete it, and <code>--prune=now</code> deletes it at once.", "$ git gc --prune=now   (never while recovering)");
        push([{ text: "new.py  restored", cls: "is-done" }], [], [{ text: "stored = recoverable", cls: "is-done" }], "<b>Conclusion.</b> Anything you <code>git add</code> can usually be recovered for a while with <code>git fsck --lost-found</code>. Content that was never added cannot.", "add, then fsck --lost-found, then copy");
        return frames;
    },
};

/* ---- Where hooks run between commit and the server ---- */

VIZ["hook-pipeline"] = {
    title: "A change passes the hooks on its way to main",
    legend: [["lg-act", "running"], ["lg-done", "passed"], ["lg-out", "rejected / skipped"], ["lg-idle", "not yet"]],
    build() {
        const frames = [];
        const W = 680;
        const H = 210;
        const steps = [
            ["pc", 20, 40, "pre-commit", "your laptop"],
            ["cm", 190, 40, "commit-msg", "your laptop"],
            ["pp", 360, 40, "pre-push", "your laptop"],
            ["pr", 530, 40, "pre-receive", "server"],
        ];
        const push = (states, main, note, cmd) => {
            let s = "";
            steps.forEach(([id, x, y, label, sub], i) => {
                s += boxHTML(x, y, 130, 44, label, states[id] || "n-idle", sub);
                if (i < 3) s += arrowHTML(x + 134, y + 22, x + 166, y + 22);
            });
            s += arrowHTML(595, 106, 595, 142);
            s += boxHTML(530, 146, 130, 40, "main", main || "n-idle");
            frames.push({ stage: svgHTML(W, H, s) + belowHTML(codeHTML([cmd], { 0: "is-act" })), note });
        };

        push({}, undefined, "A change travels from your laptop to <code>main</code> on your own Git server. Four hooks can stop it on the way.", "$ git config core.hooksPath .githooks");
        push({ pc: "n-act" }, undefined, "<code>git commit</code> first runs <code>pre-commit</code>. It checks the <b>staged</b> files, not the files on disk.", "$ git commit -m \"update stuff\"");
        push({ pc: "n-done", cm: "n-out" }, undefined, "Next <code>commit-msg</code> reads the message. <code>update stuff</code> has no <code>type:</code> prefix, so it exits 1 and no commit is made.", "commit-msg: expected \"type(scope): summary\"");
        push({ pc: "n-done", cm: "n-done" }, undefined, "With <code>fix(api): reject empty keys</code> both hooks exit 0, and the commit is created.", "$ git commit -m \"fix(api): reject empty keys\"");
        push({ pc: "n-done", cm: "n-done", pp: "n-act" }, undefined, "<code>git push</code> runs <code>pre-push</code> before anything is uploaded, a good place for fast unit tests.", "$ git push origin main");
        push({ pc: "n-out", cm: "n-out", pp: "n-out" }, undefined, "But client hooks can be skipped: <code>--no-verify</code> on commit or push bypasses them. They help you; they enforce nothing.", "$ git commit --no-verify ; git push --no-verify");
        push({ pc: "n-out", cm: "n-out", pp: "n-out", pr: "n-act" }, undefined, "On the server, <code>pre-receive</code> runs for every push. It reads <code>old new ref</code> lines. The client cannot skip it.", "stdin: <old-id> <new-id> refs/heads/main");
        push({ pr: "n-out" }, undefined, "A force-push arrives: <code>old</code> is not an ancestor of <code>new</code>. The hook exits 1 and the whole push is rejected. <code>main</code> stays as it was.", "remote: force-push to main is not allowed");
        push({ pc: "n-done", cm: "n-done", pp: "n-done", pr: "n-done" }, "n-done", "A normal push adds commits on top of <code>old</code>. <code>pre-receive</code> accepts it and <code>main</code> moves.", "$ git push origin main   ->   main -> main");
        push({ pr: "n-done" }, "n-done", "<b>Conclusion.</b> Client hooks give fast feedback; rules that must hold belong on the server (<code>pre-receive</code>, or branch protection on GitHub and GitLab).", "laptop = convenience    server = enforcement");
        return frames;
    },
};

/* ---- Scrubbing a leaked secret with git filter-repo ---- */

VIZ["secret-scrub"] = {
    title: "A leaked secret: revoke first, then rewrite history",
    legend: [["lg-act", "has the secret"], ["lg-done", "safe"], ["lg-out", "replaced"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 250;
        const push = (states, fresh, at, note, cmd) => {
            const commits = [
                { id: "c1", x: 90, y: 90 },
                { id: "c2", x: 240, y: 90 },
                { id: "c3", x: 390, y: 90 },
                { id: "c4", x: 540, y: 90 },
            ];
            const edges = [["c2", "c1"], ["c3", "c2"], ["c4", "c3"]];
            if (fresh) {
                commits.push({ id: "c2'", x: 240, y: 190 }, { id: "c3'", x: 390, y: 190 }, { id: "c4'", x: 540, y: 190 });
                edges.push(["c2'", "c1"], ["c3'", "c2'"], ["c4'", "c3'"]);
            }
            const main = { at, label: "main", state: "n-idle", dy: at.endsWith("'") ? 32 : -58 };
            frames.push({
                stage:
                    dagHTML(W, H, commits.map((c) => ({ ...c, state: states[c.id] || "n-idle" })), edges, [main]) +
                    belowHTML(codeHTML([cmd], { 0: "is-act" })),
                note,
            });
        };
        const bad = { c2: "n-act", c3: "n-act", c4: "n-act" };
        const old = { c2: "n-out", c3: "n-out", c4: "n-out" };
        const clean = { ...old, c1: "n-done", "c2'": "n-done", "c3'": "n-done", "c4'": "n-done" };

        push({ c2: "n-act" }, false, "c4", "Commit <code>c2</code> added <code>.env</code> with an API key, together with some code. It was pushed.", "$ git log --oneline -- .env");
        push(bad, false, "c4", "Deleting the file in a new commit is not enough: the snapshots from <code>c2</code> on still contain it and anyone can read it.", "$ git show c2:.env");
        push(bad, false, "c4", "<b>First revoke the key</b> at the provider and create a new one. Someone may already have copied it, and no rewrite can undo that.", "1. revoke and rotate the API key");
        push(bad, false, "c4", "If the data must also leave the history, work in a fresh mirror clone, which holds every branch and tag.", "$ git clone --mirror <url>");
        push({ ...bad, "c2'": "n-done" }, true, "c4", "<code>filter-repo</code> goes through every commit and drops <code>.env</code>. <code>c1</code> never had it, so it keeps its id. <code>c2</code> becomes <code>c2'</code>.", "$ git filter-repo --sensitive-data-removal --path .env --invert-paths");
        push({ ...bad, "c2'": "n-done", "c3'": "n-done", "c4'": "n-done" }, true, "c4", "<code>c3</code> and <code>c4</code> change too, although their files may be fine: each commit id includes its parent id.", "new parent -> new commit id");
        push(clean, true, "c4'", "<code>main</code> now points at <code>c4'</code>. Check that no commit still has the file.", "$ git log --oneline --all -- .env   (no output)");
        push(clean, true, "c4'", "Force-push all branches and tags. On GitHub the <code>refs/pull/</code> refs are read-only: ask support to remove them and the cached views.", "$ git push --force --mirror origin");
        push({ ...clean, c2: "n-act", c3: "n-act", c4: "n-act" }, true, "c4'", "Risk: a teammate pulls and pushes from an old clone, and <code>c2</code> to <code>c4</code> come back with the secret. Everyone must clone again.", "old clone: git pull && git push");
        push(clean, true, "c4'", "<b>Conclusion.</b> Revoke first. Rewriting is for data you cannot revoke; it changes every later id, breaks old signatures and needs fresh clones.", "revoke -> rewrite -> force-push -> re-clone");
        return frames;
    },
};

/* ---- Case study: a hotfix on top of the release tag ---- */

VIZ["case-hotfix-run"] = {
    title: "The Friday hotfix, from bug report to two release lines",
    legend: [["lg-act", "working here"], ["lg-done", "good or fixed"], ["lg-out", "the bug"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const W = 660;
        const H = 260;
        const all = { A: 50, B: 140, C: 230, D: 320, E: 410, W: 500, "R'": 600 };
        const chain = [["B", "A"], ["C", "B"], ["D", "C"], ["E", "D"], ["W", "E"], ["R'", "W"]];
        const push = (states, refs, cmd, note) => {
            const commits = Object.keys(all).filter((id) => id !== "R'" || states[id]).map((id) => ({ id, x: all[id], y: 170, state: states[id] || "n-idle" }));
            const edges = [...chain];
            if (states.R) {
                commits.push({ id: "R", x: 500, y: 80, state: states.R });
                edges.push(["R", "E"]);
            }
            const shown = edges.filter(([c]) => commits.some((x) => x.id === c));
            frames.push({ stage: dagHTML(W, H, commits, shown, refs) + belowHTML(codeHTML([cmd], { 0: "is-act" })), note });
        };
        const ref = (at, label, state = "n-idle", dy = 34) => ({ at, label, state, dy });
        const rel = [ref("A", "v1.3.0"), ref("E", "v1.4.0")];
        const tags = [...rel, ref("W", "main")];

        push({}, tags, "feat/cart: cart.txt has uncommitted edits", "Customers report a wrong tax. <code>v1.4.0</code> is live, <code>main</code> already has an unreleased commit <code>W</code>, and you are in the middle of a feature.");
        push({ W: "n-act" }, tags, "$ git worktree add --detach ../wt-hotfix main", "A second folder opens at <code>W</code>. Your feature folder keeps its files and its uncommitted edits.");
        push({ A: "n-done", E: "n-out", C: "n-act" }, tags, "$ git bisect start v1.4.0 v1.3.0", "You name one bad and one good release. Git checks out the middle commit, <code>C</code>.");
        push({ A: "n-done", C: "n-out", B: "n-act", E: "n-out" }, tags, "$ git bisect run node ../check.mjs", "<code>C</code> fails the test, so the bug is in <code>C</code> or before it. Git now tests <code>B</code>.");
        push({ A: "n-done", B: "n-done", C: "n-out" }, tags, "4e39ecc is the first bad commit", "<code>B</code> passes. So <code>C</code>, the commit <code>4e39ecc</code>, brought the bug.");
        push({ C: "n-out", E: "n-act" }, [...tags, ref("E", "HEAD", "n-act", -60)], "$ git bisect reset && git switch -c hotfix/1.4.1 v1.4.0", "The fix starts at the tag, not at <code>main</code>. So the unreleased commit <code>W</code> cannot ship by accident.");
        push({ C: "n-out", R: "n-act" }, [...tags, ref("R", "hotfix/1.4.1", "n-act", -60)], "$ git revert --no-edit 4e39ecc", "<code>R</code> is a new commit that undoes <code>C</code>. The test passes again.");
        push({ C: "n-out", R: "n-done" }, [...tags, ref("R", "v1.4.1", "n-done", -60)], "$ git push --atomic origin hotfix/1.4.1 v1.4.1", "You tag <code>R</code> and push branch and tag together. The server takes both or neither.");
        push({ C: "n-out", R: "n-done", "R'": "n-act" }, [...rel, ref("R", "v1.4.1", "n-idle", -60), ref("R'", "main", "n-act")], "$ git switch main && git cherry-pick -x hotfix/1.4.1", "A copy <code>R'</code> lands on <code>main</code>. It has a new hash, and its message names the original.");
        push({ C: "n-out", R: "n-done", "R'": "n-done" }, [...rel, ref("R", "v1.4.1", "n-idle", -60), ref("R'", "main")], "$ git push origin main && git worktree remove ../wt-hotfix", "<b>Conclusion.</b> The release has only the fix, <code>main</code> has it too, and your feature work was never touched.");
        return frames;
    },
};

/* ---- question animations, batch 1 ---- */

VIZ["q-1-restore-source"] = {
    title: "git restore copies from the index, not from HEAD",
    legend: [["lg-act", "just changed"], ["lg-cmp", "copy source"], ["lg-out", "lost"], ["lg-idle", "unchanged"]],
    build() {
        const frames = [];
        const push = (w, i, h, note) => {
            const pane = (title, [text, cls]) => ({ title, items: [{ text, cls }] });
            frames.push({ stage: panesHTML([pane("Working tree", w), pane("Index", i), pane("HEAD commit", h)]), note });
        };
        push(["limit.txt: 1"], ["limit.txt: 1"], ["limit.txt: 1"], "The committed value of <code>limit.txt</code> is 1. All three trees hold it.");
        push(["limit.txt: 2", "is-act"], ["limit.txt: 1"], ["limit.txt: 1"], "You write 2 into the file. Only the working tree changes.");
        push(["limit.txt: 2"], ["limit.txt: 2", "is-act"], ["limit.txt: 1"], "<code>git add limit.txt</code> copies the 2 into the index.");
        push(["limit.txt: 3", "is-act"], ["limit.txt: 2"], ["limit.txt: 1"], "You write 3. It exists only on disk, because you did not stage it.");
        push(["limit.txt: 3"], ["limit.txt: 2", "is-cmp"], ["limit.txt: 1"], "<code>git restore limit.txt</code> takes its copy from the <b>index</b>, not from HEAD.");
        push(["limit.txt: 2", "is-act"], ["limit.txt: 2"], ["limit.txt: 1"], "The file now contains <b>2</b>.");
        push(["3 is gone", "is-out"], ["limit.txt: 2"], ["limit.txt: 1"], "The 3 was never copied into Git, so Git cannot bring it back.");
        push(["limit.txt: 2"], ["limit.txt: 2"], ["limit.txt: 1", "is-cmp"], "To drop the staged 2 as well, name both places: <code>git restore --staged --worktree limit.txt</code>. The source is now HEAD.");
        push(["limit.txt: 1", "is-act"], ["limit.txt: 1", "is-act"], ["limit.txt: 1"], "HEAD's 1 is copied into the index and onto the disk. <code>cat limit.txt</code> prints 1.");
        push(["limit.txt: 1"], ["limit.txt: 1"], ["limit.txt: 1"], "<b>Conclusion.</b> Plain <code>git restore</code> copies index to disk. The file holds 2, and the unstaged 3 is lost.");
        return frames;
    },
};

VIZ["q-2-rename-storage"] = {
    title: "A rename commit stores no new file content",
    legend: [["lg-act", "being written"], ["lg-cmp", "reused"], ["lg-done", "stored"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const push = (path, objects, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "Path", items: [path] },
                    { title: "Object database", items: objects.map(([text, cls]) => ({ text, cls })) },
                ]),
                note,
            });
        const blob = (cls) => ["blob 45b983b", cls];
        const oldT = ["old tree"], oldC = ["old commit"];
        push({ text: "cart.js" }, [blob(), oldT, oldC], "The last commit holds <code>cart.js</code>. Its content is stored as blob <code>45b983b</code>.");
        push({ text: "basket.js", cls: "is-act" }, [blob(), oldT, oldC], "<code>git mv cart.js basket.js</code> changes the path. The bytes in the file stay the same.");
        push({ text: "basket.js" }, [blob("is-act"), oldT, oldC], "Git hashes the content of <code>basket.js</code> and gets <code>45b983b</code> again, because the name is not part of a blob.");
        push({ text: "basket.js" }, [blob("is-cmp"), oldT, oldC], "That object already exists, so <b>no new content</b> is written.");
        push({ text: "basket.js" }, [blob("is-cmp"), oldT, oldC, ["new tree", "is-act"]], "The commit writes a new tree that lists the name <code>basket.js</code> with the same blob id.");
        push({ text: "basket.js" }, [blob("is-cmp"), oldT, oldC, ["new tree", "is-done"], ["a5d181d commit", "is-act"]], "It also writes a new commit, <code>a5d181d</code>, that points at the new tree. Nothing else is added.");
        push({ text: "cart.js gone", cls: "is-out" }, [blob("is-cmp"), ["old tree", "is-cmp"], oldC, ["new tree", "is-cmp"], ["a5d181d commit", "is-done"]], "Git stores no rename record. <code>git show</code> compares the two trees and sees that one path disappeared.");
        push({ text: "cart.js => basket.js", cls: "is-done" }, [blob("is-cmp"), ["old tree", "is-cmp"], oldC, ["new tree", "is-cmp"], ["a5d181d commit", "is-done"]], "Another path has the same blob, so Git prints a rename with 0 insertions and 0 deletions.");
        push({ text: "basket.js", cls: "is-done" }, [blob("is-done"), oldT, oldC, ["new tree", "is-done"], ["a5d181d commit", "is-done"]], "<b>Conclusion.</b> A rename commit stores no file content: only a new tree and a new commit. Both paths lead to blob <code>45b983b</code>.");
        return frames;
    },
};

VIZ["q-3-move-pointers"] = {
    title: "Commits landed on main: move two pointers",
    legend: [["lg-act", "moved or HEAD"], ["lg-done", "safe"], ["lg-cmp", "no change needed"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const ids = [["init", 90, "6d71cd9"], ["one", 250, "711ec30"], ["two", 410, "af77bff"]];
        const push = (n, states, main, fix, head, note) => {
            const commits = ids.slice(0, n).map(([id, x, sub]) => ({ id, x, y: 130, sub: "", state: states[id] || "n-idle" }));
            const edges = [["one", "init"], ["two", "one"]];
            const hash = commits.map((c, i) => capHTML(c.x + 34, 124, ids[i][2], "start")).join("");
            const refs = [
                { at: main[0], label: "main", state: main[1], dy: -58 },
                { at: fix[0], label: "fix/login", state: fix[1], dy: 36 },
                { at: head, label: "HEAD", state: "n-act", dy: head === main[0] ? -98 : 72 },
            ];
            frames.push({ stage: dagHTML(500, 230, commits, edges, refs, hash), note });
        };
        push(1, {}, ["init", "n-idle"], ["init", "n-idle"], "init", "You are on <code>main</code> at <code>6d71cd9</code>. <code>git branch fix/login</code> created a pointer there, but HEAD stayed on <code>main</code>.");
        push(2, { one: "n-done" }, ["one", "n-act"], ["init", "n-idle"], "one", "Your first commit, <code>711ec30</code>, moves <code>main</code>, because HEAD names <code>main</code>.");
        push(3, { two: "n-done" }, ["two", "n-act"], ["init", "n-idle"], "two", "The second commit, <code>af77bff</code>, moves <code>main</code> again. <code>fix/login</code> still points at the old commit.");
        push(3, { one: "n-cmp", two: "n-cmp" }, ["two", "n-idle"], ["init", "n-idle"], "two", "No work is lost. Both commits exist; only the two branch names point at the wrong places.");
        push(3, { one: "n-done", two: "n-done" }, ["two", "n-idle"], ["two", "n-act"], "two", "<code>git branch -f fix/login main</code> moves <code>fix/login</code> to <code>af77bff</code>. Now both commits have the right name.");
        push(3, { one: "n-cmp", two: "n-cmp" }, ["two", "n-cmp"], ["two", "n-done"], "two", "Run <code>git status</code> before the next step: <code>reset --hard</code> also deletes uncommitted edits.");
        push(3, { one: "n-done", two: "n-done" }, ["init", "n-act"], ["two", "n-done"], "init", "<code>git reset --hard HEAD~2</code> moves <code>main</code> back two commits, to <code>6d71cd9</code>. HEAD goes with it.");
        push(3, { one: "n-done", two: "n-done" }, ["init", "n-idle"], ["two", "n-act"], "two", "<code>git switch fix/login</code> puts HEAD on the branch that holds your two commits.");
        push(3, { init: "n-done", one: "n-done", two: "n-done" }, ["init", "n-done"], ["two", "n-done"], "two", "<b>Conclusion.</b> <code>git branch</code> does not switch. Move <code>fix/login</code> forward first, then move <code>main</code> back, and no commit is lost.");
        return frames;
    },
};

VIZ["q-4-reset-author"] = {
    title: "Rewrite the wrong email on two commits",
    legend: [["lg-act", "being rewritten"], ["lg-out", "wrong email"], ["lg-done", "fixed"], ["lg-idle", "unchanged"]],
    build() {
        const frames = [];
        const push = (setting, c1, c2, note) =>
            frames.push({
                stage:
                    panesHTML([{ title: "user.email setting", items: [{ text: setting[0], cls: setting[1] }] }]) +
                    belowHTML(dataGridHTML([["commit", "hash", "email"], ["feat: cart", c1[0], c1[1]], ["feat: cart total", c2[0], c2[1]]],
                        { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,1": c1[2], "1,2": c1[2], "2,1": c2[2], "2,2": c2[2] })),
                note,
            });
        const bad = ["old", "home", "is-out"];
        const home = ["home email", "is-out"];
        const work = ["ada@work.example", "is-done"];
        push(home, bad, bad, "Two commits on your private branch <code>feat/cart</code> carry your home email.");
        push(["ada@work.example", "is-act"], bad, bad, "Fix the setting first with <code>git config set user.email ada@work.example</code>. Otherwise the next commit is wrong again.");
        push(work, bad, bad, "The setting does not change old commits. They must be rewritten.");
        push(work, ["old", "home", "is-act"], bad, "<code>git rebase main --exec '...'</code> replays your commits on <code>main</code>. It starts with <code>feat: cart</code>.");
        push(work, ["ab6a054", "work", "is-act"], bad, "After that replay, <code>commit --amend --reset-author</code> takes name and email from the settings. The new hash is <code>ab6a054</code>.");
        push(work, ["ab6a054", "work", "is-done"], ["old", "home", "is-act"], "The rebase then replays the second commit, <code>feat: cart total</code>.");
        push(work, ["ab6a054", "work", "is-done"], ["b9cb5e4", "work", "is-act"], "The same amend runs again and gives <code>b9cb5e4</code>. <code>--reset-author</code> also sets the author date to now.");
        push(work, ["ab6a054", "work", "is-done"], ["b9cb5e4", "work", "is-done"], "<code>git log --format='%h %ae %s' main..</code> confirms that both commits show the work email.");
        push(work, ["ab6a054", "work"], ["b9cb5e4", "work"], "<b>Conclusion.</b> Fix the setting, then rewrite the commits. Hashes change, so do this only on a branch nobody else uses, then open the pull request.");
        return frames;
    },
};

VIZ["q-5-edit-hunk"] = {
    title: "Edit a hunk to stage only the rate",
    legend: [["lg-act", "looked at or changed"], ["lg-done", "staged"], ["lg-out", "not staged"], ["lg-idle", "unchanged"]],
    build() {
        const frames = [];
        const hunk = [" function tax(x) {", "-  return x * 0.1;", "+  console.log(\"DEBUG\", x);", "+  return x * 0.2;", " }"];
        const edited = [" function tax(x) {", "-  return x * 0.1;", "+  return x * 0.2;", " }"];
        const push = (lines, marks, index, disk, note) =>
            frames.push({
                stage:
                    codeHTML(lines, marks) +
                    belowHTML(panesHTML([
                        { title: "Index", items: index.map(([text, cls]) => ({ text, cls })) },
                        { title: "File on disk", items: disk.map(([text, cls]) => ({ text, cls })) },
                    ])),
                note,
            });
        const old = [["rate 0.1"]];
        const disk = [["rate 0.2"], ["console.log"]];
        push(hunk, {}, old, disk, "<code>git add -p tax.js</code> shows one hunk that holds both changes: the new rate and a <code>console.log</code>.");
        push(hunk, { 2: "is-act", 3: "is-act" }, old, disk, "Answering <code>s</code> fails: no unchanged line stands between the two changes.");
        push(hunk, { 0: "is-act", 4: "is-act" }, old, disk, "Answer <code>e</code> instead. Git opens the whole hunk in your editor.");
        push(hunk, { 2: "is-out" }, old, disk, "Pick the <code>+</code> line that you do not want to stage: the <code>console.log</code>.");
        push(edited, {}, old, disk, "Delete that line from the hunk. Keep the <code>-</code> and <code>+</code> lines of the rate.");
        push(edited, { 1: "is-act", 2: "is-act" }, [["rate 0.2", "is-done"]], disk, "Save and close. Git applies the edited hunk to the index.");
        push(edited, { 1: "is-done", 2: "is-done" }, [["rate 0.2", "is-done"]], disk, "<code>git diff --staged</code> shows only the rate change.");
        push(["+  console.log(\"DEBUG\", x);"], { 0: "is-out" }, [["rate 0.2", "is-done"]], [["rate 0.2"], ["console.log", "is-out"]], "<code>git diff</code> shows the <code>console.log</code>: it is still on disk, but not staged.");
        push(edited, { 2: "is-done" }, [["rate 0.2", "is-done"]], [["rate 0.2", "is-done"], ["console.log", "is-out"]], "<b>Conclusion.</b> When <code>s</code> cannot split, use <code>e</code> and delete the unwanted <code>+</code> line. Your file on disk is not changed.");
        return frames;
    },
};

VIZ["q-6-after-holiday"] = {
    title: "What changed on main while you were away",
    legend: [["lg-act", "being read"], ["lg-done", "new to you"], ["lg-cmp", "compared"], ["lg-idle", "known"]],
    build() {
        const frames = [];
        const F = "fetch";
        const push = (n, states, origin, main, extra, note) => {
            const all = [
                { id: "old", x: 80, y: 110 },
                { id: "#41", x: 230, y: 110 },
                { id: "#42", x: 380, y: 110 },
            ].slice(0, n).map((c) => ({ ...c, state: states[c.id] || "n-idle" }));
            const refs = [
                { at: "old", label: "main", state: main, dy: -58 },
                { at: origin[0], label: "origin/main", state: origin[1], dy: 36 },
            ];
            frames.push({ stage: dagHTML(480, 190, all, [["#41", "old"], ["#42", "#41"]], refs) + (extra ? belowHTML(extra) : ""), note });
        };
        const list = ["38f485c Merge #42 from ada/feat-tax", "71c498c Merge #41 from bob/cart"];
        const stat = ["src/cart.js | 40 ++++++++", "src/tax.js  |  2 +-", "2 files, 41(+), 1(-)"];
        push(1, {}, ["old", "n-idle"], "n-idle", "", "After a week away, your computer still shows <code>main</code> and <code>origin/main</code> where you left them.");
        push(1, {}, ["old", "n-cmp"], "n-cmp", codeHTML(["git log main..origin/main", "(empty)"], { 0: "is-act" }), "Without a " + F + ", <code>git log</code> knows only what is on your computer, so the range is empty.");
        push(3, { "#41": "n-done", "#42": "n-done" }, ["#42", "n-act"], "n-idle", codeHTML(["git " + F + ""], { 0: "is-act" }), "<code>git " + F + "</code> downloads the new commits and moves <code>origin/main</code>.");
        push(3, { "#41": "n-done", "#42": "n-done" }, ["#42", "n-idle"], "n-act", "", "Your local <code>main</code> did not move. It marks the point where your holiday began.");
        push(3, { "#41": "n-act", "#42": "n-act" }, ["#42", "n-idle"], "n-idle", codeHTML(["git log --oneline --first-parent", "    main..origin/main"]), "The range <code>main..origin/main</code> is exactly the week you missed. <code>--first-parent</code> lists one line per merge.");
        push(3, { "#41": "n-done", "#42": "n-act" }, ["#42", "n-idle"], "n-idle", codeHTML(list, { 0: "is-act" }), "Newest first: <code>38f485c</code> merged pull request #42 from <code>ada/feat-tax</code>.");
        push(3, { "#41": "n-act", "#42": "n-done" }, ["#42", "n-idle"], "n-idle", codeHTML(list, { 1: "is-act" }), "Then <code>71c498c</code> merged pull request #41 from <code>bob/cart</code>. That completes the list.");
        push(3, { old: "n-cmp", "#42": "n-cmp" }, ["#42", "n-cmp"], "n-cmp", codeHTML(["git diff --stat main origin/main"], { 0: "is-act" }), "Now read the code. <code>git diff</code> compares the two end points, <code>main</code> and <code>origin/main</code>.");
        push(3, { old: "n-cmp", "#42": "n-cmp" }, ["#42", "n-cmp"], "n-cmp", codeHTML(stat, { 0: "is-act" }), "The stat shows two files: most of the change is in <code>src/cart.js</code>.");
        push(3, { "#41": "n-done", "#42": "n-done" }, ["#42", "n-done"], "n-idle", codeHTML(stat), "<b>Conclusion.</b> Fetch first, then compare <code>main</code> with <code>origin/main</code>: the log gives the list, the diff gives the code.");
        return frames;
    },
};

VIZ["q-7-revert-conflict"] = {
    title: "Why a revert can conflict",
    legend: [["lg-act", "looked at"], ["lg-cmp", "compared"], ["lg-out", "conflict"], ["lg-done", "resolved"], ["lg-idle", "history"]],
    build() {
        const frames = [];
        const push = (hist, sides, file, note) =>
            frames.push({
                stage:
                    cellsHTML(hist.map((h) => h[0]), Object.fromEntries(hist.map((h, i) => [i, h[1]]))) +
                    (sides.length ? belowHTML(panesHTML(sides.map(([title, text, cls]) => ({ title, items: [{ text, cls }] })))) : "") +
                    belowHTML(panesHTML([{ title: "File cfg", items: file[0].map((text) => ({ text, cls: file[1] })) }])),
                note,
            });
        const h = (a = "", b = "", c = "") => [["c1: 1", a], ["c2: 2", b], ["c3: 3", c]];
        const base = (cls) => ["Base: c2", "timeout=2", cls];
        const ours = (cls) => ["Ours: c3", "timeout=3", cls];
        const theirs = (cls) => ["Wanted: c1", "timeout=1", cls];
        const now = [["timeout=3"]];
        push(h(), [], now, "Three commits set the timeout to 1, then 2, then 3. The file says 3 today.");
        push(h("", "is-act"), [], now, "<code>git revert HEAD~1</code> asks Git to undo <code>c2</code>, the change from 1 to 2.");
        push(h("", "is-cmp"), [base("is-act")], now, "A revert is a three-way merge. Its base is <code>c2</code>, the commit being undone.");
        push(h("is-cmp", "is-cmp"), [base(), theirs("is-act")], now, "One side is the parent <code>c1</code>: compared with the base, it wants to change 2 back to 1.");
        push(h("is-cmp", "is-cmp", "is-cmp"), [base(), ours("is-act"), theirs()], now, "The other side is today's <code>c3</code>: compared with the base, it changed 2 to 3.");
        push(h("", "is-cmp", "is-out"), [base(), ours("is-out"), theirs("is-out")], [["timeout=3", "or timeout=1 ?"], "is-out"], "Both sides changed the same line in different ways. Git cannot know which text you want: <b>conflict</b> in <code>cfg</code>.");
        push(h("", "", "is-act"), [], [["timeout=3"], "is-act"], "You decide what the file should say today: keep the newer value with <code>echo \"timeout=3\" &gt; cfg</code>.");
        push(h(), [], [["timeout=3"], "is-done"], "<code>git add cfg</code> marks the conflict as resolved.");
        push(h("", "", "is-done"), [], [["timeout=3"], "is-done"], "<code>git revert --continue</code> finishes the revert. If you prefer to stop, <code>git revert --abort</code> goes back.");
        push(h("is-done", "is-done", "is-done"), [], [["timeout=3"], "is-done"], "<b>Conclusion.</b> A revert conflicts when a later commit changed the same lines. Decide the content, stage it and continue, or abort.");
        return frames;
    },
};

VIZ["q-8-merge-base"] = {
    title: "The merge base tells added from deleted",
    legend: [["lg-act", "looked at"], ["lg-cmp", "compared"], ["lg-done", "result"], ["lg-out", "removed"], ["lg-idle", "not read"]],
    build() {
        const frames = [];
        const push = (base, a, b, result, note) =>
            frames.push({
                stage:
                    panesHTML([{ title: "Merge base", items: [{ text: base[0], cls: base[1] }] }]) +
                    belowHTML(panesHTML([
                        { title: "Branch A", items: [{ text: a[0], cls: a[1] }] },
                        { title: "Branch B", items: [{ text: b[0], cls: b[1] }] },
                    ])) +
                    belowHTML(panesHTML([{ title: "Merge result", items: [{ text: result[0], cls: result[1] }] }])),
                note,
            });
        const L = "retry = 3", no = "no line", q = "?";
        push([q], [L], [no], [q], "Branch A has the line <code>retry = 3</code>. Branch B does not have it. Should the merge keep it?");
        push([q], [L, "is-cmp"], [no, "is-cmp"], ["add or delete?"], "From the two tips alone you cannot tell: did A add the line, or did B delete it?");
        push(["read it", "is-act"], [L], [no], [q], "Git finds the common ancestor, the merge base, and reads the same place there.");
        push([no, "is-act"], [L], [no], [q], "<b>Case 1:</b> the line is absent in the base.");
        push([no, "is-cmp"], [L, "is-act"], [no, "is-cmp"], [q], "B matches the base, so B changed nothing. A is the side that <b>added</b> the line.");
        push([no], [L], [no], [L, "is-done"], "The merge keeps A's new line.");
        push([L, "is-act"], [L], [no], [q], "<b>Case 2:</b> the same two tips, but now the line is present in the base.");
        push([L, "is-cmp"], [L, "is-cmp"], [no, "is-act"], [q], "A matches the base, so A changed nothing. B is the side that <b>deleted</b> the line.");
        push([L], [L], [no], ["removed", "is-out"], "The merge removes the line.");
        push(["decides", "is-done"], ["compare"], ["compare"], ["resolved", "is-done"], "<b>Conclusion.</b> Two tips show only a difference. The merge base shows which side made the change, so Git can apply it.");
        return frames;
    },
};

VIZ["q-9-lock-file"] = {
    title: "Resolve package.json, then regenerate the lock file",
    legend: [["lg-act", "working on it"], ["lg-out", "conflicted"], ["lg-cmp", "one side only"], ["lg-done", "staged"]],
    build() {
        const frames = [];
        const push = (pkg, lock, cmd, note) =>
            frames.push({
                stage:
                    dataGridHTML([["file", "state"], ["package.json", pkg[0]], ["package-lock.json", lock[0]]],
                        { "0,0": "is-head", "0,1": "is-head", "1,1": pkg[1], "2,1": lock[1] }) +
                    belowHTML(codeHTML([cmd], { 0: "is-act" })),
                note,
            });
        const bad = ["conflict", "is-out"], done = ["staged", "is-done"], lbad = ["400 markers", "is-out"];
        push(bad, lbad, "git merge", "Both files conflict. The lock file has 400 conflict markers.");
        push(bad, ["generated", "is-cmp"], "# do not hand-edit the lock", "The lock file is generated, so let npm generate it again instead of editing it.");
        push(["editing", "is-act"], lbad, "edit package.json", "Resolve <code>package.json</code> first, by hand. It holds the human decision.");
        push(["resolved", "is-act"], lbad, "# markers removed", "Remove every marker. If any stay, npm stops with <code>Merge conflict detected in your package.json</code>.");
        push(done, lbad, "git add package.json", "Stage the finished <code>package.json</code>.");
        push(done, ["our side", "is-cmp"], "git checkout --ours package-lock.json", "Take our lock file as a starting point. This keeps the versions of all other packages, which deleting the file would not.");
        push(done, ["updating", "is-act"], "npm install --package-lock-only", "npm reads your resolved <code>package.json</code> and adds what the lock file is missing.");
        push(done, done, "git add package-lock.json", "Stage the regenerated lock file. No file is in conflict now.");
        push(done, done, "git merge --continue", "This finishes the merge.");
        push(["tested", "is-done"], ["tested", "is-done"], "npm ci && npm test", "<code>npm ci</code> installs from the lock file, then the tests check the merged result.");
        push(done, done, "# package.json, then lock", "<b>Conclusion.</b> Decide <code>package.json</code> by hand, take one side of the lock file, and let npm regenerate it. Never hand-edit it.");
        return frames;
    },
};

VIZ["q-10-transplant"] = {
    title: "Move your one commit onto a force-pushed branch",
    legend: [["lg-act", "working on it"], ["lg-done", "new version"], ["lg-cmp", "compared"], ["lg-out", "old copy"], ["lg-idle", "shared"]],
    build() {
        const frames = [];
        const F = "fetch";
        const push = (o, note) => {
            const commits = [
                { id: "base", x: 60, y: 130 },
                { id: "f1", x: 190, y: 190 },
                { id: "f2", x: 300, y: 190 },
                { id: "me", x: 430, y: 190 },
            ];
            const edges = [["f1", "base"], ["f2", "f1"], ["me", "f2"]];
            if (o.fetched) {
                commits.push({ id: "main", x: 150, y: 70 }, { id: "f1'", x: 260, y: 70 }, { id: "f2'", x: 370, y: 70 });
                edges.push(["main", "base"], ["f1'", "main"], ["f2'", "f1'"]);
            }
            if (o.moved) {
                commits.push({ id: "me'", x: 480, y: 70 });
                edges.push(["me'", "f2'", "e-done"]);
            }
            commits.forEach((c) => (c.state = (o.states || {})[c.id] || "n-idle"));
            const refs = [{ at: o.local || "me", label: "feat/pay", state: o.localState || "n-idle", dy: 36 }];
            refs.push({ at: o.fetched ? "f2'" : "f2", label: "origin/feat/pay", state: o.originState || "n-idle", dy: o.fetched ? -58 : -62 });
            if (o.prev) refs.push({ at: "f2", label: "@{1}", state: "n-cmp", dy: -62 });
            frames.push({ stage: dagHTML(540, 260, commits, edges, refs), note });
        };
        const oldTwo = { f1: "n-out", f2: "n-out" };
        push({ states: { me: "n-act" } }, "Before the " + F + ", <code>origin/feat/pay</code> stands on the old <code>f2</code>. Your one commit, <code>me</code>, sits on top of it.");
        push({ fetched: true, originState: "n-act", states: { main: "n-done", "f1'": "n-done", "f2'": "n-done", me: "n-act" } }, "<code>git " + F + "</code> shows Ada's forced update: <code>2bf7783...87d9ec3</code>. Her rebased commits sit on a newer <code>main</code> commit.");
        push({ fetched: true, states: { f1: "n-cmp", f2: "n-cmp", me: "n-cmp", main: "n-cmp", "f1'": "n-cmp", "f2'": "n-cmp" } }, "That is why <code>git status</code> says 3 and 3: <code>f1</code>, <code>f2</code>, <code>me</code> on your side, three commits on hers.");
        push({ fetched: true, states: { ...oldTwo, me: "n-act" } }, "Only <code>me</code> is really yours. <code>f1</code> and <code>f2</code> are old copies of her commits, so a merge would bring in both versions.");
        push({ fetched: true, prev: true, states: { f2: "n-cmp", me: "n-act" } }, "The reflog remembers the tip before the " + F + ": <code>origin/feat/pay@{1}</code> is the old <code>f2</code>. Everything after it is your work.");
        push({ fetched: true, prev: true, originState: "n-act", states: { "f2'": "n-act", f2: "n-cmp", me: "n-act" } }, "<code>git rebase --onto origin/feat/pay 'origin/feat/pay@{1}' feat/pay</code> means: take what follows the old tip and put it on the new one.");
        push({ fetched: true, moved: true, prev: true, states: { me: "n-act", "me'": "n-done" } }, "Git replays <code>me</code> on <code>f2'</code>. The copy, <code>me'</code>, is commit <code>8fbad16</code>.");
        push({ fetched: true, moved: true, local: "me'", localState: "n-act", states: { ...oldTwo, me: "n-out", "me'": "n-done" } }, "<code>feat/pay</code> moves to <code>8fbad16</code>. The old commits no longer belong to the branch.");
        push({ fetched: true, moved: true, local: "me'", localState: "n-done", states: { main: "n-done", "f1'": "n-done", "f2'": "n-done", "me'": "n-done", ...oldTwo, me: "n-out" } }, "<code>git log</code> shows <code>8fbad16</code>, <code>87d9ec3</code>, <code>8454b18</code>, <code>cbf98a1</code>: each commit once. <code>git pull --rebase</code> gives the same result.");
        push({ fetched: true, moved: true, local: "me'", localState: "n-done", states: { "me'": "n-done" } }, "<b>Conclusion.</b> After a force-push, transplant only your own commits from the old tip to the new one. A plain merge pull would duplicate hers.");
        return frames;
    },
};

/* ---- question animations, batch 2 ---- */

VIZ["q-11-stash-branch"] = {
    title: "Restore an old stash with git stash branch",
    legend: [["lg-act", "this step"], ["lg-done", "safe"], ["lg-out", "conflict or old copy"], ["lg-idle", "existing"]],
    build() {
        const pos = { A: [50, 130], B: [140, 130], C: [230, 130], W: [140, 60], "W'": [330, 60] };
        const links = [["B", "A"], ["C", "B"], ["W", "A"], ["W'", "C"]];
        const frames = [];
        const push = (states, fix, tree, stash, note) => {
            const commits = Object.keys(states).map((id) => ({ id, x: pos[id][0], y: pos[id][1], state: states[id] }));
            const edges = links.filter(([c, p]) => states[c] && states[p]);
            const refs = [{ at: "C", label: "main", state: "n-idle", dy: 46 }];
            if (fix) refs.push({ at: fix, label: "fix/retry", state: "n-act", dy: fix === "A" ? 46 : -52 });
            frames.push({
                stage: dagHTML(380, 210, commits, edges, refs) + belowHTML(panesHTML([
                    { title: "Working tree", items: tree, empty: "clean" },
                    { title: "Stash list", items: stash, empty: "empty" },
                ])),
                note,
            });
        };
        const base = { A: "n-idle", B: "n-idle", C: "n-idle" };
        const kept = [{ text: "stash@{0}" }];
        push(base, null, [], kept, "Three weeks ago you stashed work on <code>main</code> at commit <code>A</code>. Since then <code>main</code> moved on to <code>C</code>.");
        push({ ...base, C: "n-out" }, null, [{ text: "many conflicts", cls: "is-out" }], kept, "<code>git stash pop</code> on today's <code>main</code> gives many conflicts. A conflicted pop keeps the stash entry.");
        push({ ...base, A: "n-act" }, null, [], [{ text: "stash@{0} on A", cls: "is-act" }], "A stash remembers the commit it was made on: <code>A</code>. On that commit the stashed change always fits.");
        push({ ...base, A: "n-act" }, "A", [], kept, "<code>git stash branch fix/retry</code> first creates the branch exactly at <code>A</code> and switches to it.");
        push(base, "A", [{ text: "retry.js modified", cls: "is-done" }], kept, "Then it applies the stash there. No conflict: <code>retry.js</code> shows as modified.");
        push(base, "A", [{ text: "retry.js modified", cls: "is-done" }], [], "Because the apply worked, Git drops the stash entry. The work is now in your working tree.");
        push({ ...base, W: "n-done" }, "W", [], [], "<code>git commit -am \"wip: retry backoff\"</code> saves it as commit <code>W</code>. Now it is safe in the history.");
        push({ ...base, C: "n-act", W: "n-act" }, "W", [{ text: "rebasing on main", cls: "is-act" }], [], "<code>git rebase main</code> replays <code>W</code> on <code>C</code>. Conflicts appear here, with full history, and <code>git rebase --abort</code> can take you back.");
        push({ ...base, W: "n-out", "W'": "n-act" }, "W'", [], [], "You solve the conflicts and continue. The result is a new commit <code>W'</code> on top of <code>C</code>.");
        push({ ...base, "W'": "n-done" }, "W'", [], [], "<b>Conclusion.</b> Apply an old stash on the commit where it was made with <code>git stash branch</code>, commit, then rebase onto <code>main</code>.");
        return frames;
    },
};

VIZ["q-12-push-rejected"] = {
    title: "A rejected push: integrate, then push",
    legend: [["lg-act", "just changed"], ["lg-done", "in sync"], ["lg-out", "rejected"], ["lg-cmp", "their commit"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const push = (mine, cache, server, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "main (yours)", items: mine },
                    { title: "origin/main", items: cache },
                    { title: "Server main", items: server },
                ]),
                note,
            });
        const b = { text: "base" };
        const t = { text: "ba416d7", cls: "is-cmp" };
        const y = { text: "your commit" };
        const n = { text: "7e2c91a" };
        push([b, y], [b], [b], "You have one local commit on <code>main</code>. <code>origin/main</code> is your cached view from the last fetch.");
        push([b, y], [b], [b, { ...t, cls: "is-act" }], "Someone else pushes <code>ba416d7</code>. Your clone does not know it yet.");
        push([b, { ...y, cls: "is-out" }], [b], [b, t], "<code>git push</code> is rejected with <code>(fetch first)</code>. The server cannot fast-forward to your commit without losing <code>ba416d7</code>.");
        push([b, y], [b, { ...t, cls: "is-act" }], [b, t], "<code>git pull --rebase origin main</code> starts with a fetch. <code>origin/main</code> now shows <code>ba416d7</code>.");
        push([b, { ...t, cls: "is-act" }], [b, t], [b, t], "The rebase sets your commit aside and moves <code>main</code> to <code>ba416d7</code>.");
        push([b, t, { ...n, cls: "is-act" }], [b, t], [b, t], "Your commit is replayed on top as <code>7e2c91a</code>. <code>--no-rebase</code> would make a merge commit instead.");
        push([b, t, n], [b, t], [b, t, { ...n, cls: "is-act" }], "<code>git push</code> again. It is now a fast-forward <code>ba416d7..7e2c91a</code>, so the server accepts it.");
        push([b, t, n], [b, t, { ...n, cls: "is-act" }], [b, t, n], "The successful push also moves <code>origin/main</code> to <code>7e2c91a</code>.");
        const all = [b, { text: "ba416d7", cls: "is-done" }, { text: "7e2c91a", cls: "is-done" }];
        push(all, all, all, "<b>Conclusion.</b> A rejected push means the remote moved ahead. Fetch and integrate their commits, then push. Nobody's work is lost.");
        return frames;
    },
};

VIZ["q-13-describe-shallow"] = {
    title: "Why git describe fails in a shallow CI clone",
    legend: [["lg-act", "looking here"], ["lg-cmp", "just fetched"], ["lg-done", "found"], ["lg-out", "missing in CI"], ["lg-idle", "present"]],
    build() {
        const frames = [];
        const names = ["older", "+1", "+2", "+3", "HEAD"];
        const push = (states, tag, lines, note) => {
            let s = "";
            names.forEach((label, i) => {
                const x = 6 + i * 70;
                s += boxHTML(x, 50, 58, 34, i === 0 ? "tagged" : label, states[i], i === 4 ? "0e9b1c5" : "");
                if (i) s += arrowHTML(x, 67, x - 12, 67);
            });
            if (tag) s += boxHTML(4, 8, 62, 24, "v1.0.0", tag);
            frames.push({ stage: svgHTML(360, 108, s) + belowHTML(codeHTML(lines)), note });
        };
        const all = ["n-idle", "n-idle", "n-idle", "n-idle", "n-idle"];
        const shallow = ["n-out", "n-out", "n-out", "n-out", "n-idle"];
        const got = ["n-cmp", "n-cmp", "n-cmp", "n-cmp", "n-idle"];
        push(all, "n-done", ["laptop: full clone", "git describe  # works"], "On your laptop the clone has the tag <code>v1.0.0</code> and every commit after it, so <code>git describe</code> works.");
        push(shallow, "n-idle", ["CI: git clone --depth 1"], "CI clones with <code>--depth 1</code> to save time. Only the commit at <code>HEAD</code> is downloaded.");
        push(shallow, "n-out", ["CI: clone without tags"], "It also clones without tags, so <code>v1.0.0</code> is missing too.");
        push(["n-out", "n-out", "n-out", "n-out", "n-act"], "n-out", ["$ git describe"], "<code>git describe</code> starts at <code>HEAD</code> and searches back for the nearest tag. <code>HEAD</code> has none.");
        push(["n-out", "n-out", "n-out", "n-out", "n-idle"], "n-out", ["$ git describe", "fatal: No names found,", "cannot describe anything."], "There are no tags and no older commits to search, so it fails.");
        push(got, "n-out", ["$ git fetch --unshallow --tags"], "<code>--unshallow</code> downloads the missing older commits.");
        push(got, "n-cmp", ["$ git fetch --unshallow --tags"], "<code>--tags</code> brings the tag <code>v1.0.0</code>.");
        push(["n-idle", "n-act", "n-act", "n-act", "n-act"], "n-idle", ["$ git describe", "commits since a tag: 4"], "Now the search walks back from <code>HEAD</code> and passes 4 commits.");
        push(["n-done", "n-idle", "n-idle", "n-idle", "n-idle"], "n-done", ["$ git describe", "tag found: v1.0.0"], "The next commit carries <code>v1.0.0</code>. The search can stop.");
        push(["n-done", "n-idle", "n-idle", "n-idle", "n-done"], "n-done", ["$ git describe", "v1.0.0-4-g0e9b1c5"], "The result reads: tag <code>v1.0.0</code>, then 4 commits, then <code>g</code> plus the short hash <code>0e9b1c5</code>.");
        push(["n-done", "n-done", "n-done", "n-done", "n-done"], "n-done", ["actions/checkout:", "  fetch-depth: 0"], "<b>Conclusion.</b> <code>git describe</code> needs tags and the history back to the tag. In GitHub Actions set <code>fetch-depth: 0</code>.");
        return frames;
    },
};

VIZ["q-14-repair-forced-main"] = {
    title: "Repair a force-pushed main from a reflog",
    legend: [["lg-act", "just changed"], ["lg-done", "repaired"], ["lg-out", "wrong state"], ["lg-cmp", "remembered"], ["lg-idle", "unchanged"]],
    build() {
        const frames = [];
        const push = (server, mine, log, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "Server main", items: server },
                    { title: "Your origin/main", items: mine },
                ]) + belowHTML(panesHTML([{ title: "reflog of origin/main", items: log, stack: true, empty: "not looked at yet" }])),
                note,
            });
        const good = [{ text: "bbcaa74" }, { text: "has 4 merges" }];
        const bad = [{ text: "bd54b9c", cls: "is-out" }, { text: "4 merges gone", cls: "is-out" }];
        const fixed = [{ text: "bbcaa74", cls: "is-done" }, { text: "has 4 merges", cls: "is-done" }];
        const log = [{ text: "@{0} bd54b9c forced", cls: "is-out" }, { text: "@{1} bbcaa74", cls: "is-cmp" }];
        push(good, good, [], "Before the accident, the server and your <code>origin/main</code> are both at <code>bbcaa74</code>, which holds the four merged commits.");
        push(bad, good, [], "Somebody force-pushes an old state. The server is now at <code>bd54b9c</code>. Your clone still has the old position.");
        push(bad, [{ text: "bd54b9c", cls: "is-act" }], [], "<code>git fetch</code> reports <code>(forced update)</code> and moves your <code>origin/main</code> to <code>bd54b9c</code>.");
        push(bad, [{ text: "bd54b9c" }], log, "<code>git reflog show origin/main</code> remembers both positions. <code>origin/main@{1}</code> is <code>bbcaa74</code>.");
        push(bad, [{ text: "bbcaa74 kept", cls: "is-cmp" }], log, "The commits still exist in your clone, although the server's branch no longer points to them.");
        push([{ text: "bd54b9c", cls: "is-act" }, { text: "ancestor of bbcaa74" }], [{ text: "bbcaa74 kept", cls: "is-cmp" }], log, "<code>bbcaa74</code> is a descendant of <code>bd54b9c</code>. Pushing it is a normal fast-forward and needs no force.");
        push(fixed, [{ text: "bd54b9c" }], log, "<code>git push origin 'origin/main@{1}:refs/heads/main'</code> puts <code>bbcaa74</code> back on the server.");
        push(fixed, [{ text: "bbcaa74", cls: "is-act" }], [], "The successful push moves your <code>origin/main</code> forward too. If new commits sat on the wrong state, you would merge or cherry-pick them first.");
        push([...fixed, { text: "protected", cls: "is-act" }], [{ text: "bbcaa74" }], [], "Then protect <code>main</code> on the server, so that nobody can force-push to it again.");
        push([...fixed, { text: "protected", cls: "is-done" }], [{ text: "bbcaa74", cls: "is-done" }], [], "<b>Conclusion.</b> A force push moves a pointer. Push the old commit back from a clone's reflog, then protect the branch.");
        return frames;
    },
};

VIZ["q-16-index-lock"] = {
    title: "index.lock: when is it safe to delete?",
    legend: [["lg-act", "this step"], ["lg-done", "works"], ["lg-out", "blocked"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const push = (files, procs, term, note) =>
            frames.push({
                stage: panesHTML([
                    { title: ".git/", items: files },
                    { title: "Git processes", items: procs, empty: "none" },
                ]) + belowHTML(codeHTML(term)),
                note,
            });
        const idx = { text: "index" };
        const lock = { text: "index.lock" };
        push([idx], [], ["$ git add cart.js"], "Normal case: only <code>.git/index</code> exists and no Git process is running.");
        push([idx, { ...lock, cls: "is-act" }], [{ text: "a git command", cls: "is-act" }], ["writing index.lock"], "Git writes the new index into <code>index.lock</code>. While this file exists, no other process may write.");
        push([{ text: "index", cls: "is-done" }], [], ["rename index.lock -> index"], "Then Git renames it to <code>index</code>. Normally the lock lives for milliseconds.");
        push([idx, { ...lock, cls: "is-out" }], [], ["lock file left behind"], "Problem case: <code>index.lock</code> stays. Either a Git process is still busy, or a process was killed.");
        push([idx, { ...lock, cls: "is-out" }], [], ["$ git add cart.js", "fatal: Unable to create", "'.git/index.lock': File exists."], "Your command refuses to write, because the lock file is there.");
        push([idx, { ...lock, cls: "is-out" }], [{ text: "?", cls: "is-act" }], ["$ ps aux | grep '[g]it '"], "Do not delete it yet. First look for a running process, such as an IDE, a watch script or an open commit editor.");
        push([idx, { ...lock, cls: "is-out" }], [{ text: "editor open", cls: "is-act" }], ["a process is found", "wait or close it"], "If one is running, let it finish. Deleting the lock now would let two processes write at the same time.");
        push([idx, { ...lock, cls: "is-out" }], [], ["$ ps aux | grep '[g]it '", "(nothing found)"], "If nothing is running, the lock is stale: a killed process left it behind.");
        push([{ ...idx, cls: "is-act" }], [], ["$ rm .git/index.lock"], "Now it is safe to remove only the lock file. The <code>index</code> itself stays.");
        push([{ ...idx, cls: "is-done" }], [], ["$ git status", "works again"], "<b>Conclusion.</b> <code>index.lock</code> guards index writes. Delete it only after you checked that no Git process is running.");
        return frames;
    },
};

VIZ["q-17-header-hash"] = {
    title: "sha1sum vs git hash-object",
    legend: [["lg-act", "this step"], ["lg-done", "Git id"], ["lg-out", "not the Git id"], ["lg-idle", "earlier step"]],
    build() {
        const frames = [];
        const push = (plain, pm, git, gm, note) =>
            frames.push({
                stage: codeHTML(["sha1sum app.py", ...plain], pm) + belowHTML(codeHTML(["git hash-object app.py", ...git], gm)),
                note,
            });
        const body = "print(\"hello\")\\n";
        const p1 = ["input: " + body];
        const p2 = [...p1, "SHA-1: 43d0290e3b7d..."];
        push(p1, { 1: "is-act" }, [], {}, "<code>app.py</code> holds <code>print(\"hello\")</code> and a newline. Both tools read the same file.");
        push(p2, { 2: "is-act" }, [], {}, "<code>sha1sum</code> hashes only the bytes of the file and gets <code>43d0290e...</code>.");
        push(p2, {}, ["type: blob"], { 1: "is-act" }, "Git does not hash the bytes alone. It builds a header, starting with the object type <code>blob</code>.");
        push(p2, {}, ["type: blob", "size: 15"], { 2: "is-act" }, "After a space comes the size of the content: <code>15</code> bytes.");
        push(p2, {}, ["header: blob 15\\0"], { 1: "is-act" }, "A NUL byte <code>\\0</code> closes the header.");
        const g = ["header: blob 15\\0", "input: header + file"];
        push(p2, {}, g, { 2: "is-act" }, "The input for Git is the header followed by the file bytes. That is a different input.");
        const g2 = [...g, "SHA-1: 11b15b1a4584..."];
        push(p2, {}, g2, { 3: "is-act" }, "SHA-1 of this longer input gives <code>11b15b1a...</code>.");
        push(p2, { 2: "is-out" }, g2, { 3: "is-done" }, "Different input, different hash. So <code>sha1sum</code> can never give the Git id of the file.");
        push(p2, {}, [...g2, "tree / commit: other header"], { 4: "is-act" }, "The type in the header also makes a blob, a tree and a commit with the same bytes different objects.");
        push(p2, { 2: "is-out" }, [...g2, "without Git: add header"], { 3: "is-done", 4: "is-done" }, "<b>Conclusion.</b> A Git id is the hash of header plus content. Add <code>blob &lt;size&gt;\\0</code> yourself and you can compute it without Git.");
        return frames;
    },
};

VIZ["q-18-slow-status"] = {
    title: "What makes git status slow, and what skips it",
    legend: [["lg-act", "this step"], ["lg-done", "work saved"], ["lg-out", "slow work"], ["lg-idle", "not yet"]],
    build() {
        const frames = [];
        const push = (tracked, folders, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "Tracked files", items: tracked },
                    { title: "Untracked search", items: folders },
                ]),
                note,
            });
        const t = (text, cls) => ({ text, cls });
        push([t("300,000 files")], [t("all folders")], "<code>git status</code> needs four seconds in this repository. It does two separate jobs.");
        push([t("lstat() each one", "is-out")], [t("all folders")], "Job one: call <code>lstat()</code> for every one of the 300,000 tracked files and compare it with the index.");
        push([t("lstat() each one", "is-out")], [t("walk them all", "is-out")], "Job two: walk all folders to find untracked files.");
        push([t("fsmonitor on", "is-act")], [t("walk them all", "is-out")], "<code>git config set core.fsmonitor true</code> starts a small daemon that collects file change events.");
        push([t("ask: what changed?", "is-done")], [t("walk them all", "is-out")], "Git now asks the daemon what changed, instead of checking every file.");
        push([t("ask: what changed?", "is-done")], [t("untrackedCache on", "is-act")], "<code>git config set core.untrackedCache true</code> lets Git remember which folders had no new files.");
        push([t("daemon started", "is-act")], [t("cache filled", "is-act")], "The first <code>git status</code> starts the daemon and fills the cache.");
        push([t("changes only", "is-done")], [t("cached folders", "is-done")], "Later runs use both, so <code>time git status --short</code> measures much less work.");
        push([t("changes only", "is-done")], [t("cached folders", "is-done"), t("node_modules/ skipped", "is-act")], "Check that big generated folders are ignored. An ignored folder is skipped as a whole.");
        push([t("changes only", "is-done"), t("sparse checkout", "is-act")], [t("cached folders", "is-done"), t("node_modules/ skipped", "is-done")], "Sparse checkout puts fewer files on disk, so there is less to check.");
        push([t("changes only", "is-done"), t("fewer files", "is-done")], [t("cached folders", "is-done"), t("node_modules/ skipped", "is-done")], "<b>Conclusion.</b> <code>status</code> is slow because it scans files and folders. Cache both, and keep fewer files to scan.");
        return frames;
    },
};

VIZ["q-19-foxtrot-merge"] = {
    title: "The foxtrot merge: swapped parents",
    legend: [["lg-act", "this step"], ["lg-done", "on first-parent walk"], ["lg-out", "skipped by the walk"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const at = { init: [55, 130, "bd54b9c"], ada: [185, 200, "9ed416e"], bob: [185, 75, "12523b2"], merge: [320, 130, "3beee7f"] };
        const links = [["ada", "init"], ["bob", "init"], ["merge", "ada"], ["merge", "bob"]];
        const push = (states, main, origin, marks, note, extra) => {
            const commits = Object.keys(states).map((id) => ({ id, x: at[id][0], y: at[id][1], state: states[id], sub: at[id][2] }));
            const edges = links.filter(([c, p]) => states[c] && states[p]).map(([c, p]) => [c, p, marks[`${c}-${p}`] || "e-idle"]);
            const refs = [];
            if (main === origin) refs.push({ at: main, label: "both mains", state: "n-idle", dy: -58 });
            else refs.push(
                { at: main, label: "main", state: "n-idle", dy: main === "bob" ? 44 : -58 },
                { at: origin, label: "origin/main", state: "n-idle", dy: origin === "init" ? 46 : -58 }
            );
            frames.push({ stage: dagHTML(380, 250, commits, edges, refs) + (extra ? belowHTML(codeHTML(extra)) : ""), note });
        };
        const all = { init: "n-idle", ada: "n-idle", bob: "n-idle", merge: "n-idle" };
        const fp = { "merge-ada": "e-act" };
        push({ init: "n-idle" }, "init", "init", {}, "Ada's <code>main</code> and <code>origin/main</code> both start at <code>init</code>.");
        push({ init: "n-idle", ada: "n-act" }, "ada", "init", {}, "Ada commits on her local <code>main</code>.");
        push({ init: "n-idle", ada: "n-idle", bob: "n-act" }, "ada", "bob", {}, "Meanwhile the official <code>main</code> on the server gets bob's work.");
        push({ ...all, merge: "n-act" }, "merge", "bob", fp, "Ada runs <code>git pull</code>. It merges <code>origin/main</code> into her branch. The first parent of the merge is <em>her</em> commit.");
        push({ ...all, bob: "n-act" }, "merge", "bob", { ...fp, "merge-bob": "e-act" }, "The second parent is the official <code>main</code> with everyone else's work. The parents are the wrong way round.");
        push({ ...all, merge: "n-act" }, "merge", "merge", fp, "Her push is a fast-forward, so the server accepts it. The merge is now the official tip.");
        push({ ...all, merge: "n-done" }, "merge", "merge", {}, "<code>git log --first-parent</code> starts at the tip, <code>3beee7f</code>.", ["3beee7f Merge"]);
        push({ ...all, merge: "n-done", ada: "n-done" }, "merge", "merge", fp, "It follows only the first parent, so it goes to Ada's commit.", ["3beee7f Merge", "9ed416e ada work"]);
        push({ init: "n-done", ada: "n-done", bob: "n-out", merge: "n-done" }, "merge", "merge", { ...fp, "ada-init": "e-act" }, "Then it reaches <code>init</code>. Bob's commit, and with it the official pull requests, is missing from the list.", ["3beee7f Merge", "9ed416e ada work", "bd54b9c init"]);
        push({ ...all, bob: "n-act" }, "merge", "merge", { "merge-bob": "e-act" }, "Nothing is lost: bob's commit is still reachable through the second parent. Only first-parent tools miss it.");
        push(all, "merge", "merge", {}, "Everyone can prevent accidental merges on <code>main</code> with this setting.", ["git config set --global pull.ff only"]);
        push({ init: "n-done", ada: "n-done", bob: "n-done", merge: "n-done" }, "merge", "merge", {}, "<b>Conclusion.</b> A pull can swap the parents. The real protection is on the server: no direct pushes to <code>main</code>, only pull requests.");
        return frames;
    },
};

VIZ["q-20-ref-file-folder"] = {
    title: "Why fix blocks the branch fix/login",
    legend: [["lg-act", "this step"], ["lg-done", "created"], ["lg-out", "blocks"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const push = (refs, term, note) =>
            frames.push({
                stage: panesHTML([{ title: ".git/refs/heads/", items: refs }]) + belowHTML(codeHTML(term)),
                note,
            });
        const main = { text: "main (file)" };
        const fix = { text: "fix (file)" };
        const old = { text: "fix/old-cart (file)" };
        push([main, fix], ["$ git branch", "  fix", "* main"], "There is a branch with the plain name <code>fix</code>. In the file format a branch is a file.");
        push([main, fix, { text: "fix/login (wanted)", cls: "is-act" }], ["$ git switch -c fix/login"], "<code>fix/login</code> means a file <code>login</code> inside a folder <code>fix</code>.");
        push([main, { ...fix, cls: "is-out" }, { text: "fix/login (wanted)", cls: "is-act" }], ["needs folder: fix/", "exists as file: fix"], "A path cannot be a file and a folder at the same time.");
        push([main, { ...fix, cls: "is-out" }], ["$ git switch -c fix/login", "fatal: cannot lock ref", "'refs/heads/fix' exists"], "So Git fails, although nobody has a branch called <code>fix/login</code>. The same rule holds with reftable.");
        push([main, { ...fix, cls: "is-act" }], ["$ git branch -m fix fix/old-cart"], "Rename the short branch (or delete it) to free the name.");
        push([main, { ...old, cls: "is-done" }], ["$ git branch -m fix fix/old-cart"], "The file <code>fix</code> is gone. Now <code>fix/</code> is a folder that holds <code>old-cart</code>.");
        push([main, old, { text: "fix/login (file)", cls: "is-done" }], ["$ git switch -c fix/login", "Switched to a new branch", "'fix/login'"], "The same command now works. Both branches live in the folder <code>fix/</code>.");
        push([main, old, { text: "fix/login (file)" }], ["a push can fail too if", "the server still has: fix"], "If the server has a branch <code>fix</code>, pushing <code>fix/login</code> fails the same way until somebody removes it there.");
        push([main, old, { text: "fix/login (file)" }], ["only a stale origin/fix?", "$ git fetch --prune"], "If the conflict is only with an old remote-tracking branch, <code>git fetch --prune</code> removes it.");
        push([main, { ...old, cls: "is-done" }, { text: "fix/login (file)", cls: "is-done" }], ["prefix/name branches:", "never a plain 'prefix'"], "<b>Conclusion.</b> A branch name is a path. A branch <code>fix</code> blocks every <code>fix/...</code> branch, so rename or delete it.");
        return frames;
    },
};

VIZ["q-21-crlf-script"] = {
    title: "Fix CRLF in a shell script for the whole team",
    legend: [["lg-act", "just changed"], ["lg-done", "correct (LF)"], ["lg-out", "CRLF problem"], ["lg-idle", "unchanged"]],
    build() {
        const frames = [];
        const push = (idx, work, attr, term, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "Index (i/)", items: [idx] },
                    { title: "On disk (w/)", items: [work] },
                    { title: ".gitattributes", items: attr, empty: "no rule" },
                ]) + belowHTML(codeHTML(term)),
                note,
            });
        const bad = { text: "crlf", cls: "is-out" };
        const lf = { text: "lf", cls: "is-done" };
        const rule = [{ text: "*.sh eol=lf" }];
        push(bad, bad, [], ["#!/bin/sh\\r"], "<code>deploy.sh</code> has Windows line endings. The first line is really <code>#!/bin/sh\\r</code>.");
        push(bad, bad, [], ["/bin/sh^M: bad interpreter"], "In the Linux container, Linux looks for a program with a carriage return in its name, and the script fails.");
        push(bad, bad, [], ["$ git ls-files --eol deploy.sh", "i/crlf w/crlf attr/"], "Check both places: the index and the disk both have <code>crlf</code>, and no rule applies.");
        push(bad, bad, [{ text: "*.sh eol=lf", cls: "is-act" }], ["echo '*.sh text eol=lf'", "  >> .gitattributes"], "Add a rule so shell scripts always get LF, whatever each developer has configured.");
        push({ text: "lf", cls: "is-act" }, bad, rule, ["$ git add --renormalize ."], "<code>--renormalize</code> stores the file again, now with LF in the index.");
        push(lf, bad, rule, ["$ git ls-files --eol deploy.sh", "i/lf w/crlf attr/text eol=lf"], "The file on disk did not change. It still has <code>crlf</code>.");
        push(lf, bad, rule, ["$ git commit -m \"fix: ...\"", "  .gitattributes deploy.sh"], "Commit the rule and the script together, so the whole team gets both.");
        push(lf, { text: "(removed)", cls: "is-act" }, rule, ["$ rm deploy.sh"], "Remove the old copy on your disk, so that Git has to write it again.");
        push(lf, { text: "lf", cls: "is-act" }, rule, ["$ git restore deploy.sh"], "<code>git restore</code> writes the file from the index and applies the rule: LF.");
        push(lf, lf, rule, ["first line: #!/bin/sh", "Linux can run it"], "A checkout for the Linux container now gets LF, so the shebang names <code>/bin/sh</code> correctly.");
        push(lf, lf, [{ text: "*.sh eol=lf", cls: "is-done" }], ["rule is in the repository"], "<b>Conclusion.</b> Fix line endings in the repository, not on one laptop: a <code>.gitattributes</code> rule plus <code>git add --renormalize</code>.");
        return frames;
    },
};

/* ---- question animations, batch 3 ---- */

VIZ["q-22-restore-deleted"] = {
    title: "Find the commit that deleted discount.js, then restore it",
    legend: [["lg-act", "in this step"], ["lg-done", "found / restored"], ["lg-out", "gone"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const push = (cmd, out, marks, disk, note) =>
            frames.push({
                stage: codeHTML([cmd], { 0: "is-act" }) + belowHTML(codeHTML(out, marks)) +
                    belowHTML(panesHTML([{ title: "Your disk", items: disk, empty: "no src/promo/" }])),
                note,
            });
        const del = ["a034e48 chore: remove old promotions", " delete mode 100644 src/promo/discount.js"];
        const back = [{ text: "src/promo/discount.js", cls: "is-done" }];

        push("# discount.js is gone", ["You remember the name,", "not the folder."], {}, [], "The file existed last year. You need two things: the commit that <b>deleted</b> it, and its last content.");
        push("git log -- discount.js", ["(no output)"], { 0: "is-out" }, [], "A path without a wildcard is relative to your current folder, so this finds nothing here.");
        push("git log -- '*discount.js'", ["all commits that touched", "discount.js, in any folder"], { 0: "is-act", 1: "is-act" }, [], "With <code>*</code> the pathspec finds the name in every folder. But this would list every change to the file.");
        push("git log --diff-filter=D -- '*discount.js'", ["only commits that", "deleted the file"], { 0: "is-cmp", 1: "is-cmp" }, [], "<code>--diff-filter=D</code> keeps only commits that deleted something.");
        push("git log --oneline --diff-filter=D --summary -- '*discount.js'", del, { 0: "is-done", 1: "is-done" }, [], "Found: commit <code>a034e48</code>. <code>--summary</code> also shows the full path, <code>src/promo/discount.js</code>.");
        push("# which version to take?", ["a034e48^  file still exists", "a034e48   file is deleted"], { 0: "is-done", 1: "is-out" }, [], "In <code>a034e48</code> itself the file is already gone. Its parent, <code>a034e48^</code>, still has it.");
        push("git restore --source='a034e48^' -- src/promo/discount.js", del, { 1: "is-act" }, back, "<code>git restore</code> copies the file from the parent commit back to your disk. No branch moves.");
        push("git status --short", ["?? src/promo/"], { 0: "is-act" }, back, "Git reports the folder <code>src/promo/</code> as untracked: the file is back, but not staged or committed yet.");
        push("# done", ["1. log --diff-filter=D", "2. restore from <commit>^"], { 0: "is-done", 1: "is-done" }, back, "<b>Conclusion.</b> Find the deleting commit with <code>--diff-filter=D</code> and a <code>*</code> pathspec, then restore the file from its parent with <code>^</code>.");
        return frames;
    },
};

VIZ["q-23-forty-files"] = {
    title: "Two dots or three dots: what does the diff compare?",
    legend: [["lg-act", "looking here"], ["lg-cmp", "compared"], ["lg-done", "branch work"], ["lg-out", "misleading"]],
    build() {
        const frames = [];
        const push = (st, cmd, out, marks, note) => {
            const pos = [["M", 40, 120], ["T2", 140, 190], ["R", 250, 190], ["T", 140, 70], ["F", 250, 70]];
            const commits = pos.map(([id, x, y]) => ({ id, x, y, state: st[id] || "n-idle" }));
            const links = [["T", "M"], ["F", "T"], ["T2", "M"], ["R", "T2"]];
            const refs = [{ at: "F", label: "feat/rate", dy: -58 }, { at: "R", label: "main", dy: 34 }];
            frames.push({
                stage: dagHTML(320, 260, commits, links, refs) + belowHTML(codeHTML([cmd])) + belowHTML(codeHTML(out, marks)),
                note,
            });
        };
        const two = ["README.md  | 1 -", "src/tax.py | 2 +-"];
        const three = ["src/tax.py | 2 +-", "tests/t    | 1 +"];

        push({}, "# why so many files?", ["branch is two weeks old"], {}, "<code>feat/rate</code> left <code>main</code> at <code>M</code>. Since then both moved on. <code>T2</code> on <code>main</code> is a copy of the test commit <code>T</code>.");
        push({ R: "n-cmp", F: "n-cmp" }, "git diff --stat main..feat/rate", ["comparing R with F"], { 0: "is-cmp" }, "First check what is compared with what. Two dots compare the two <b>tips</b> directly.");
        push({ R: "n-cmp", F: "n-cmp" }, "git diff --stat main..feat/rate", two, { 0: "is-out" }, "<code>README.md</code> loses a line. The branch never deleted it: <code>main</code> added it later, and the diff shows that in reverse.");
        push({ R: "n-cmp", F: "n-cmp", T: "n-out", T2: "n-out" }, "git diff --stat main..feat/rate", [...two, "tests/t is missing"], { 0: "is-out", 2: "is-out" }, "It also hides <code>tests/t</code>, because <code>main</code> already contains a copy of that commit.");
        push({ M: "n-act" }, "git diff --stat main...feat/rate", ["merge base: M"], { 0: "is-act" }, "Three dots first find the <b>merge base</b>, the point where the two branches split.");
        push({ M: "n-cmp", F: "n-cmp" }, "git diff --stat main...feat/rate", ["comparing M with F"], { 0: "is-cmp" }, "Then they compare the merge base with the branch tip. Newer work on <code>main</code> is not part of it.");
        push({ M: "n-cmp", T: "n-done", F: "n-done" }, "git diff --stat main...feat/rate", three, { 0: "is-done", 1: "is-done" }, "Only the work of the branch is left: <code>src/tax.py</code> and <code>tests/t</code>.");
        push({ T: "n-done", F: "n-done" }, "git diff --stat -w main...feat/rate", ["without whitespace changes"], { 0: "is-act" }, "Still 40 files with three dots? Then try <code>-w</code> and look for a formatter that ran on save or for changed line endings.");
        push({ T: "n-act", F: "n-act" }, "git log --oneline main..feat/rate", ["merged the wrong branch?"], { 0: "is-act" }, "Also check the branch's commits for a merge of the wrong branch.");
        push({ M: "n-cmp", T: "n-done", F: "n-done" }, "git diff --stat main...feat/rate", three, { 0: "is-done", 1: "is-done" }, "<b>Conclusion.</b> To see what a branch changed, compare from the merge base with <code>main...branch</code>. Two dots also show what happened on <code>main</code>.");
        return frames;
    },
};

VIZ["q-24-find-pr"] = {
    title: "From commit 510adec to its pull request",
    legend: [["lg-act", "walking"], ["lg-cmp", "on the path"], ["lg-done", "answer"], ["lg-out", "not wanted"]],
    build() {
        const frames = [];
        const push = (st, cmd, out, marks, note) => {
            const pos = [["base", 40, 70], ["510", 120, 170], ["38f", 210, 70], ["M2", 295, 70]];
            const commits = pos.map(([id, x, y]) => ({ id, x, y, state: st[id] || "n-idle" }));
            const links = [["510", "base"], ["38f", "base"], ["38f", "510"], ["M2", "38f"]];
            const refs = [{ at: "M2", label: "main", dy: -58 }, { at: "510", label: "510adec", dy: 34 }];
            frames.push({
                stage: dagHTML(340, 240, commits, links, refs) + belowHTML(codeHTML([cmd])) + belowHTML(codeHTML(out, marks)),
                note,
            });
        };
        const cmd = "git log --merges --oneline --reverse --ancestry-path 510adec..main";

        push({ "510": "n-act" }, "git blame  ->  510adec", ["fix: round tax"], {}, "<code>git blame</code> points to <code>510adec</code>. Its message says too little. The discussion is in the pull request.");
        push({ "510": "n-act", "38f": "n-cmp" }, "# where is the PR recorded?", ["in the merge commit"], { 0: "is-cmp" }, "The merge commit that brought <code>510adec</code> into <code>main</code> records the pull request. Here <code>38f</code> is that merge.");
        push({ "510": "n-act", "38f": "n-cmp", M2: "n-cmp", base: "n-out" }, "git log 510adec..main", ["commits on main after it"], {}, "Start with the range <code>510adec..main</code>: what <code>main</code> has that is not already in <code>510adec</code>.");
        push({ "510": "n-act", "38f": "n-cmp", M2: "n-cmp", base: "n-out" }, "git log --ancestry-path 510adec..main", ["only the path to main"], {}, "<code>--ancestry-path</code> keeps only commits between the two points: those that descend from <code>510adec</code>.");
        push({ "38f": "n-cmp", M2: "n-cmp", base: "n-out" }, "git log --merges --ancestry-path 510adec..main", ["merge M2 (later, newest first)", "merge 38f"], {}, "<code>--merges</code> keeps only merge commits. A later merge <code>M2</code> is on the path too, and it is listed first.");
        push({ "38f": "n-act", M2: "n-out" }, cmd, ["merge 38f", "merge M2"], { 0: "is-act" }, "<code>--reverse</code> puts the oldest first, so the first merge after <code>510adec</code> is now on top.");
        push({ "38f": "n-done", M2: "n-out" }, cmd + " | head -n 1", ["38f485c Merge pull request #42 from ada/feat-tax"], { 0: "is-done" }, "<code>head -n 1</code> keeps that line. The answer is pull request <code>#42</code>.");
        push({ "510": "n-cmp" }, "# squash merge instead?", ["no merge commit exists", "subject ends with (#42)"], { 1: "is-cmp" }, "With squash merges there is no merge commit. The squash commit itself normally carries the number, for example <code>(#42)</code>.");
        push({ "510": "n-cmp", "38f": "n-done" }, "# on GitHub", ["open the commit page", "PR is shown below the title"], { 1: "is-done" }, "<b>Conclusion.</b> The first merge on the ancestry path to <code>main</code> names the pull request. On GitHub, the commit page shows it too.");
        return frames;
    },
};

VIZ["q-25-soft-squash"] = {
    title: "Squash 3 commits with reset --soft",
    legend: [["lg-act", "in this step"], ["lg-done", "committed"], ["lg-cmp", "staged"], ["lg-out", "left behind"]],
    build() {
        const frames = [];
        const push = (branch, index, work, cmd, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "Branch (newest first)", items: branch },
                    { title: "Index", items: index, empty: "nothing staged" },
                    { title: "Working tree", items: work },
                ]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
                note,
            });
        const t = (text, cls) => ({ text, cls });
        const all = (cls) => [t("C3", cls), t("C2", cls), t("C1", cls)];
        const base = t("base", "is-done");
        const staged = [t("changes of C1+C2+C3", "is-cmp")];
        const work = ["latest files"];

        push([...all(), base], [], work, "git log --oneline", "You have three unpushed commits, <code>C1</code>, <code>C2</code> and <code>C3</code>. You want one commit, without opening an editor.");
        push([...all("is-act"), base], [], work, "# the last 3 commits", "<code>HEAD~3</code> means the commit three steps back from the tip. Here that is <code>base</code>.");
        push([t("base  <- branch", "is-act")], staged, work, "git reset --soft HEAD~3", "The first command moves the branch pointer back to <code>base</code>.");
        push([base, t("C1 C2 C3: off branch", "is-out")], staged, work, "git reset --soft HEAD~3", "The three old commits are no longer on the branch. They are not needed for the next step.");
        push([base], [t("changes of C1+C2+C3", "is-act")], work, "git status", "<code>--soft</code> does not touch the index. All the combined changes stay <b>staged</b>.");
        push([base], staged, [t("latest files", "is-act")], "git status", "It does not touch the working tree either, so no file changes on disk.");
        push([t("new commit", "is-act"), base], [], work, "git commit -m \"feat: implement complete tax calculator\"", "The second command commits everything staged as one new commit on top of <code>base</code>.");
        push([t("new commit", "is-done"), base], [], work, "git log --oneline", "<b>Conclusion.</b> <code>git reset --soft HEAD~3</code> plus one <code>git commit</code> squashes the last 3 unpushed commits, with no rebase editor.");
        return frames;
    },
};

VIZ["q-26-criss-cross"] = {
    title: "Criss-cross merge: two merge bases become one",
    legend: [["lg-act", "in this step"], ["lg-cmp", "merge base"], ["lg-done", "result"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const push = (n, st, cmd, note, virtual) => {
            const pos = { O: [40, 130], a1: [120, 70], b1: [120, 190], A: [260, 70], B: [260, 190], V: [120, 130] };
            const ids = ["O", "a1", "b1", "A", "B"].slice(0, n);
            if (virtual) ids.push("V");
            const commits = ids.map((id) => ({ id, x: pos[id][0], y: pos[id][1], state: st[id] || "n-idle" }));
            const links = [["a1", "O"], ["b1", "O"], ["A", "a1"], ["A", "b1"], ["B", "b1"], ["B", "a1"], ["V", "a1", "e-act"], ["V", "b1", "e-act"]];
            const refs = [];
            if (ids.includes("A")) refs.push({ at: "A", label: "branch A", dy: -58 });
            if (ids.includes("B")) refs.push({ at: "B", label: "branch B", dy: 34 });
            frames.push({ stage: dagHTML(320, 260, commits, links, refs) + belowHTML(codeHTML([cmd], { 0: "is-act" })), note });
        };

        push(1, {}, "# common start", "Both branches start from one common commit, <code>O</code>.");
        push(3, { a1: "n-act", b1: "n-act" }, "# one commit on each side", "Branch <code>A</code> makes its first commit <code>a1</code>, and branch <code>B</code> makes <code>b1</code>.");
        push(4, { A: "n-act" }, "# on A: merge b1", "<code>A</code> merges <code>B</code>'s first commit. The new merge commit has both <code>a1</code> and <code>b1</code> as ancestors.");
        push(5, { B: "n-act" }, "# on B: merge a1", "<code>B</code> merges <code>A</code>'s first commit. The merge lines now cross: a <b>criss-cross</b>.");
        push(5, { A: "n-act", B: "n-act" }, "git merge A  (on B)", "Now you merge the two tips. A three-way merge needs one merge base: the most recent common ancestor.");
        push(5, { A: "n-act", B: "n-act", a1: "n-cmp", b1: "n-cmp" }, "git merge-base --all A B", "There are two equally recent ones. The command prints two hashes, <code>4d73059...</code> and <code>60f3ea8...</code>: here <code>a1</code> and <code>b1</code>.");
        push(5, { a1: "n-cmp", b1: "n-cmp", V: "n-act" }, "# ort: merge the bases first", "<code>ort</code> first merges those two ancestors, recursively, into a temporary <b>virtual merge base</b> <code>V</code>.", true);
        push(5, { A: "n-act", B: "n-act", V: "n-cmp" }, "# three-way merge against V", "Then it runs the normal three-way merge of <code>A</code> and <code>B</code> with <code>V</code> as the base.", true);
        push(5, { A: "n-done", B: "n-done" }, "# V is only temporary", "<b>Conclusion.</b> A criss-cross gives two merge bases. <code>ort</code> merges them into one virtual base first, then does a normal three-way merge.");
        return frames;
    },
};

VIZ["q-27-rerere-forget"] = {
    title: "Make rerere forget a bad resolution",
    legend: [["lg-act", "in this step"], ["lg-done", "correct"], ["lg-out", "wrong"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const push = (file, cache, cmd, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "cfg.txt", items: file },
                    { title: "rerere cache", items: cache, empty: "nothing saved" },
                ]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
                note,
            });
        const t = (text, cls) => ({ text, cls });
        const markers = (cls) => [t("<<<<<<< markers", cls), t("two sides", cls)];
        const bad = [t("conflict"), t("answer: wrong", "is-out")];

        push(markers("is-act"), [], "git rebase main", "A rebase stops on a conflict in <code>cfg.txt</code>. rerere is enabled and has no answer for it yet.");
        push([t("wrong fix", "is-out")], bad, "git add cfg.txt && git rebase --continue", "You resolve it <b>incorrectly</b> and continue. rerere saves the conflict together with your answer.");
        push([t("before rebase")], bad, "git rebase --abort", "Aborting puts the branch back. It does <b>not</b> clear the rerere cache.");
        push([t("wrong fix", "is-out")], [t("conflict"), t("answer: wrong", "is-act")], "git rebase main   # Resolved 'cfg.txt' using previous resolution.", "On every retry the same conflict appears, and rerere writes your bad answer into the file again.");
        push([t("wrong fix", "is-out")], [t("conflict"), t("answer removed", "is-act")], "git rerere forget cfg.txt", "While the rebase is paused, <code>forget</code> erases the saved resolution for this conflict. The file on disk still holds the wrong text.");
        push(markers("is-act"), [t("conflict")], "git checkout --conflict=zdiff3 cfg.txt", "This brings the conflict markers back: <code>Recreated 1 merge conflict</code>.");
        push([t("correct fix", "is-act")], [t("conflict")], "# edit cfg.txt", "Now you solve the conflict again, this time correctly.");
        push([t("correct fix", "is-done")], [t("conflict"), t("answer: correct", "is-done")], "git add cfg.txt && git rebase --continue", "You stage it and continue. rerere saves the new, correct answer for next time.");
        push([t("correct fix", "is-done")], [t("answer: correct", "is-done")], "# next retry replays the good one", "<b>Conclusion.</b> A rerere answer survives <code>--abort</code>. Clear it with <code>git rerere forget &lt;path&gt;</code> while paused on the conflict, then resolve again.");
        return frames;
    },
};

VIZ["q-28-split-commit"] = {
    title: "Split commit 2 of 4 with an interactive rebase",
    legend: [["lg-act", "in this step"], ["lg-done", "committed"], ["lg-cmp", "waiting"], ["lg-out", "undone"]],
    build() {
        const frames = [];
        const push = (todo, marks, branch, loose, cmd, note) =>
            frames.push({
                stage: codeHTML(todo, marks) + belowHTML(panesHTML([
                    { title: "Branch (oldest first)", items: branch },
                    { title: "Uncommitted edits", items: loose, empty: "none" },
                ])) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
                note,
            });
        const t = (text, cls) => ({ text, cls });
        const todo = ["pick #1", "pick #2", "pick #3", "pick #4"];
        const edit = ["pick #1", "edit #2", "pick #3", "pick #4"];
        const a = t("file_a.py", "is-act");
        const b = t("file_b.py", "is-act");

        push(todo, {}, ["#1", "#2  (a + b)", "#3", "#4"], [], "git log --oneline", "The branch has 4 unpushed commits. Commit <code>#2</code> changes both <code>file_a.py</code> and <code>file_b.py</code>.");
        push(todo, { 0: "is-act", 1: "is-act", 2: "is-act", 3: "is-act" }, ["#1", "#2  (a + b)", "#3", "#4"], [], "git rebase -i HEAD~4", "An interactive rebase opens a todo list of the last 4 commits, oldest first.");
        push(edit, { 1: "is-act" }, ["#1", "#2  (a + b)", "#3", "#4"], [], "# change pick to edit", "Change the verb of commit <code>#2</code> from <code>pick</code> to <code>edit</code>, then save and close.");
        push(edit, { 0: "is-done", 1: "is-act", 2: "is-cmp", 3: "is-cmp" }, ["#1", t("#2  (a + b)", "is-act")], [], "# rebase pauses at #2", "Git pauses right after applying <code>#2</code>. Commits <code>#3</code> and <code>#4</code> wait.");
        push(edit, { 0: "is-done", 1: "is-act", 2: "is-cmp", 3: "is-cmp" }, ["#1", t("#2 removed", "is-out")], [a, b], "git reset HEAD~1", "This takes the commit off again but keeps its edits in the working tree.");
        push(edit, { 0: "is-done", 1: "is-act", 2: "is-cmp", 3: "is-cmp" }, ["#1", t("part one", "is-done")], [b], "git add file_a.py && git commit -m \"feat: part one\"", "Stage and commit the first half.");
        push(edit, { 0: "is-done", 1: "is-done", 2: "is-cmp", 3: "is-cmp" }, ["#1", t("part one", "is-done"), t("part two", "is-done")], [], "git add file_b.py && git commit -m \"feat: part two\"", "Stage and commit the second half. Nothing is left uncommitted.");
        push(edit, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }, ["#1", "part one", "part two", t("#3 (new hash)", "is-act"), t("#4 (new hash)", "is-act")], [], "git rebase --continue", "The rebase replays <code>#3</code> and <code>#4</code> on top. Their parents changed, so they get new hashes.");
        push(edit, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }, ["#1", t("part one", "is-done"), t("part two", "is-done"), "#3", "#4"], [], "git log --oneline", "<b>Conclusion.</b> To split a commit: mark it <code>edit</code>, <code>git reset HEAD~1</code>, commit the parts, then <code>git rebase --continue</code>.");
        return frames;
    },
};

VIZ["q-29-stacked-prs"] = {
    title: "Fix a bottom branch of a three-branch stack",
    legend: [["lg-act", "in this step"], ["lg-done", "tidy / merged"], ["lg-cmp", "under review"], ["lg-idle", "existing"]],
    build() {
        const frames = [];
        const push = (items, cmd, note) =>
            frames.push({
                stage: panesHTML([{ title: "Stack (top first)", items, stack: false }]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
                note,
            });
        const t = (text, cls) => ({ text, cls });
        const stack = (db, api, ui, top) => [...(top ? [top] : []), t("feat/ui", ui), t("feat/api", api), t("feat/db", db), t("main")];

        push(stack(), "git log --oneline --graph", "Three stacked pull requests: <code>feat/db</code> on <code>main</code>, <code>feat/api</code> on it, <code>feat/ui</code> on top.");
        push(stack("is-cmp"), "# review bottom up", "Review from the bottom. Each pull request uses the one below as its base, so the reviewer sees only one step.");
        push(stack("is-act"), "git switch feat/ui ; git add db/schema.sql", "A correction for <code>feat/db</code> is needed. Stay on the top of the stack and stage <code>db/schema.sql</code>.");
        push(stack(undefined, undefined, undefined, t("fixup! (for cf39fba)", "is-act")), "git commit --fixup=cf39fba", "Fix at the right level: this fixup commit belongs to commit <code>cf39fba</code> in <code>feat/db</code>.");
        push(stack("is-act"), "git rebase --autosquash --update-refs main", "<code>--autosquash</code> folds the fixup into its commit in <code>feat/db</code>.");
        push(stack("is-done", "is-act", "is-act"), "git rebase --autosquash --update-refs main", "<code>--update-refs</code> moves <code>feat/db</code> and <code>feat/api</code> along with <code>feat/ui</code>, so the stack stays connected.");
        push(stack("is-done", "is-done", "is-done"), "git push --force-with-lease origin feat/db feat/api feat/ui", "Push all branches together, so the server never shows a half-moved stack.");
        push([t("feat/ui", "is-cmp"), t("feat/api", "is-cmp"), t("main + squashed db", "is-done")], "# squash-merge feat/db", "Merge from the bottom: <code>feat/db</code> goes into <code>main</code> first, as one squash commit.");
        push([t("feat/ui", "is-act"), t("feat/api", "is-act"), t("main + squashed db", "is-done")], "git rebase --onto main feat/db feat/ui --update-refs", "Then cut the merged part off with <code>--onto</code>, so the old <code>feat/db</code> commits are not replayed.");
        push([t("feat/ui", "is-done"), t("feat/api", "is-done"), t("main + squashed db", "is-done")], "# keep the stack short", "<b>Conclusion.</b> Review bottom up, fix at the right level, push together, merge bottom first. Three levels are fine; with six, one small fix costs six reviews.");
        return frames;
    },
};

VIZ["q-30-am-conflict"] = {
    title: "git am stops on patch 2 of 3",
    legend: [["lg-act", "stopped / working"], ["lg-done", "applied"], ["lg-cmp", "waiting"], ["lg-out", "undone"]],
    build() {
        const frames = [];
        const push = (p, commits, cmd, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "Patch series", items: ["patch 1", "patch 2", "patch 3"].map((text, i) => ({ text, cls: p[i] })) },
                    { title: "Your branch", items: commits },
                ]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
                note,
            });
        const t = (text, cls) => ({ text, cls });
        const start = t("before am");

        push(["is-cmp", "is-cmp", "is-cmp"], [start], "git am *.patch", "You have a series of 3 patches to apply to your branch.");
        push(["is-done", "is-cmp", "is-cmp"], [start, t("commit 1", "is-done")], "git am *.patch", "Patch 1 applies and becomes a commit.");
        push(["is-done", "is-act", "is-cmp"], [start, t("commit 1", "is-done")], "# conflict in patch 2", "Patch 2 fails with a conflict. <code>git am</code> pauses; patch 3 still waits. You now have two choices.");
        push(["is-done", "is-act", "is-cmp"], [start, t("commit 1", "is-done"), t("resolving file", "is-act")], "# edit the file, then: git add <file>", "Choice 1: resolve the conflict and stage the file with <code>git add</code>.");
        push(["is-done", "is-done", "is-cmp"], [start, t("commit 1", "is-done"), t("commit 2", "is-done")], "git am --continue", "<code>--continue</code> commits your resolution as patch 2.");
        push(["is-done", "is-done", "is-done"], [start, t("commit 1", "is-done"), t("commit 2", "is-done"), t("commit 3", "is-done")], "git am --continue", "Then it goes on with patch 3. The series is finished.");
        push(["is-done", "is-act", "is-cmp"], [start, t("commit 1", "is-done")], "# other choice, at the same stop", "Choice 2: go back to the stop at patch 2. You decide not to apply this series now.");
        push(["is-out", "is-out", "is-out"], [t("before am", "is-act")], "git am --abort", "<code>--abort</code> cancels the whole series. The repository is as it was before <code>git am</code>, so commit 1 is gone too.");
        push(["is-cmp", "is-cmp", "is-cmp"], [t("before am", "is-done")], "# continue or abort", "<b>Conclusion.</b> To finish: fix, <code>git add</code>, <code>git am --continue</code>. To give up the whole series: <code>git am --abort</code>.");
        return frames;
    },
};

VIZ["q-31-stash-recover"] = {
    title: "Get back a stash after git stash clear",
    legend: [["lg-act", "in this step"], ["lg-done", "recovered"], ["lg-cmp", "compared"], ["lg-out", "gone"]],
    build() {
        const frames = [];
        const push = (list, objects, cmd, note) =>
            frames.push({
                stage: panesHTML([
                    { title: "git stash list", items: list, empty: "empty" },
                    { title: "Object database", items: objects },
                ]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
                note,
            });
        const t = (text, cls) => ({ text, cls });
        const s = (cls) => t("25af10a wip", cls);
        const h = (cls) => t("aff897b index", cls);

        push(["wip: retry backoff"], [s(), h()], "git stash list", "A stash is a normal commit. The stash list is only the reflog of <code>refs/stash</code>.");
        push([t("cleared", "is-out")], [s(), h()], "git stash clear", "<code>clear</code> deletes that list. The stash you wanted is gone from it.");
        push([], [s("is-act"), h("is-act")], "git reflog   # not there", "<code>git reflog</code> does not show it. The commits are still in the object database, until the next clean-up.");
        push([], [s("is-cmp"), h("is-cmp")], "git fsck --no-reflogs --unreachable", "<code>fsck</code> lists all commits that nothing refers to.");
        push([], [s("is-cmp"), h("is-cmp")], "... | xargs git log --no-walk --format='%h %ad %s'", "Print date and message of each. A stash has a message like <code>On main: ...</code> or <code>WIP on main: ...</code>.");
        push([], [s("is-cmp"), h("is-out")], "25af10a 2026-01-10 On main: wip: retry backoff", "<code>aff897b</code> says <code>index on main: 6d71cd9 init</code>. It is only a helper commit of the same stash.");
        push([], [s("is-act"), h()], "25af10a 2026-01-10 On main: wip: retry backoff", "<code>25af10a</code> carries your message, <code>wip: retry backoff</code>. This is the one.");
        push([t("recovered: retry backoff", "is-act")], [s("is-done"), h()], "git stash store -m \"recovered: retry backoff\" 25af10a", "<code>git stash store</code> puts the commit back into the stash list.");
        push([t("stash@{0} recovered", "is-done")], [s("is-done"), h()], "git stash list", "<b>Conclusion.</b> A cleared stash can be recovered if you act before clean-up: find the unreachable commit with <code>git fsck</code>, then <code>git stash store</code> it.");
        return frames;
    },
};

/* ---- question animations, batch 4 ---- */

VIZ["q-32-widen-refspec"] = {
    title: "A missing branch: the fetch rule names only main",
    legend: [["lg-act", "just changed"], ["lg-done", "fixed"], ["lg-cmp", "not fetched"], ["lg-out", "failed"], ["lg-idle", "idle"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (server, rule, refs, local, cmd, note) => ({
            stage:
                panesHTML([
                    { title: "Branches on GitHub", items: server },
                    { title: "Fetch rule", items: rule },
                    { title: "origin/* here", items: refs },
                    { title: "Your branches", items: local },
                ]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
            note,
        });
        const srv = (cls) => [it("main"), it("feat/cart", cls)];
        const one = (cls) => [it("main → main", cls)];
        const all = (cls) => [it("* → *", cls)];
        const m = [it("origin/main")];
        const both = (cls) => [it("origin/main"), it("origin/feat/cart", cls)];
        const me = [it("main")];
        return [
            f(srv(), [it("not checked")], m, me, "GitHub shows feat/cart", "The branch <code>feat/cart</code> exists on GitHub, but your clone has only <code>origin/main</code>."),
            f(srv(), [it("not checked")], m, [it("main"), it("feat/cart ?", "is-out")], "git switch feat/cart", "Git answers <code>fatal: invalid reference: feat/cart</code>. It has no local branch and no <code>origin/feat/cart</code> to create one from."),
            f(srv("is-cmp"), [it("not checked")], m, me, "git fetch     # prints nothing", "<code>git fetch</code> prints nothing and brings nothing new. So check what it is told to ask for."),
            f(srv("is-cmp"), one("is-out"), m, me, "git config get remote.origin.fetch", "The rule names only <code>main</code>. A clone with <code>--single-branch</code> or <code>--depth 1</code> sets it like this, so Git never asks for other branches."),
            f(srv("is-cmp"), all("is-act"), m, me, "git remote set-branches origin '*'", "You widen the rule. Only the configuration changed; nothing has been downloaded yet."),
            f(srv("is-act"), all("is-done"), m, me, "git config get remote.origin.fetch", "The rule is now <code>+refs/heads/*:refs/remotes/origin/*</code>, which covers every branch on the server."),
            f(srv("is-done"), all("is-done"), both("is-act"), me, "git fetch", "This time fetch reports <code>[new branch] feat/cart -&gt; origin/feat/cart</code>."),
            f(srv("is-done"), all("is-done"), both("is-done"), [it("main"), it("feat/cart", "is-act")], "git switch feat/cart", "Git creates the local <code>feat/cart</code> from <code>origin/feat/cart</code>, sets up tracking and switches to it."),
            f(srv("is-done"), all("is-done"), both("is-done"), [it("main"), it("feat/cart", "is-done")], "rule → remote → spelling", "<b>Conclusion.</b> If fetch never shows a branch, check the fetch refspec first. Other causes: the branch is on another remote (a fork), or upper and lower case differ."),
        ];
    },
};

VIZ["q-33-stale-lease"] = {
    title: "Force-push rejected as stale: look before you push",
    legend: [["lg-act", "just changed"], ["lg-done", "safe"], ["lg-out", "rejected / in danger"], ["lg-cmp", "out of date"], ["lg-idle", "unchanged"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (local, tracking, server, cmd, note) => ({
            stage:
                panesHTML([
                    { title: "feat/rate (yours)", items: local },
                    { title: "origin/feat/rate", items: tracking },
                    { title: "Server", items: server },
                ]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
            note,
        });
        const base = it("base");
        const mine = it("your work");
        const bob = (cls) => it("216d1f7 bob", cls);
        return [
            f([base, mine], [base, it("old tip", "is-cmp")], [base, it("old tip"), bob("is-act")], "somebody else pushed", "The server has <code>216d1f7</code>, a commit that your <code>origin/feat/rate</code> does not know."),
            f([base, mine], [base, it("old tip", "is-cmp")], [base, it("old tip"), bob()], "git push --force-with-lease", "You push with a lease. Git asks: is the server branch still where your <code>origin/feat/rate</code> says?"),
            f([base, it("your work", "is-out")], [base, it("old tip", "is-out")], [base, it("old tip"), bob("is-done")], "! [rejected]  (stale info)", "It is not, so the push is rejected with <code>stale info</code>. Bob's commit is still safe."),
            f([base, mine], [base, it("old tip", "is-cmp")], [base, it("old tip"), bob("is-out")], "git push --force     # do not run", "The colleague suggests <code>--force</code>. It skips the check and would delete <code>216d1f7</code> from the server."),
            f([base, mine], [base, it("old tip"), bob("is-act")], [base, it("old tip"), bob()], "git fetch", "Instead you fetch. <code>origin/feat/rate</code> moves forward and now includes Bob's commit. Your own branch does not change."),
            f([base, mine], [base, it("old tip"), bob("is-act")], [base, it("old tip"), bob()], "git log --oneline 'origin/feat/rate@{1}..origin/feat/rate'", "The log lists what is new since before the fetch: <code>216d1f7 fix: bob</code>. This would have been lost."),
            f([base, mine, bob("is-act")], [base, it("old tip"), bob()], [base, it("old tip"), bob()], "git cherry-pick 216d1f7", "You copy the fix into your branch. The copy gets a new hash, but your version now contains Bob's change."),
            f([base, mine, bob("is-done")], [base, it("old tip"), bob("is-act")], [base, it("old tip"), bob("is-act")], "git push --force-with-lease", "Now the server is exactly where <code>origin/feat/rate</code> says, so the lease check will pass."),
            f([base, mine, bob("is-done")], [base, mine, bob("is-done")], [base, mine, bob("is-done")], "server = your rewritten branch", "The push succeeds. The server has your work and Bob's fix."),
            f([it("fetch", "is-done")], [it("read", "is-done")], [it("include, push", "is-done")], "fetch → look → include → push", "<b>Conclusion.</b> <code>stale info</code> means someone else pushed. Never answer it with <code>--force</code>: fetch, look, take the commit in, and push with the lease again."),
        ];
    },
};

VIZ["q-34-merge-queue"] = {
    title: "A merge queue tests the combination before main moves",
    legend: [["lg-act", "testing"], ["lg-done", "passed / merged"], ["lg-out", "broken / removed"], ["lg-cmp", "waiting"], ["lg-idle", "idle"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (prs, queue, main, note) => ({
            stage: panesHTML([
                { title: "Pull requests", items: prs, empty: "none" },
                { title: "Merge queue", items: queue },
                { title: "main", items: main },
            ]),
            note,
        });
        const old = it("old main");
        const none = [];
        return [
            f([it("pr-101", "is-done"), it("pr-102", "is-done")], [it("not in use")], [old], "Two pull requests are both green. Each was tested alone against the same old <code>main</code>."),
            f([it("pr-102", "is-cmp")], [it("not in use")], [old, it("+ pr-101", "is-act")], "<code>pr-101</code> is merged first. <code>main</code> is no longer what <code>pr-102</code> was tested against."),
            f(none, [it("not in use")], [old, it("+ pr-101"), it("+ pr-102", "is-out")], "<code>pr-102</code> merges with no text conflict, but <code>npm test</code> now fails. <code>main</code> is broken although every check was green."),
            f([it("pr-101", "is-cmp"), it("pr-102", "is-cmp")], [it("empty", "is-act")], [old], "Replay it with a merge queue. Nobody merges directly; approved pull requests line up."),
            f([it("pr-102", "is-cmp")], [it("main + 101", "is-act")], [old], "The server first builds <code>main</code> plus <code>pr-101</code> and runs the required tests on that combination."),
            f([it("pr-102", "is-cmp")], [it("main + 101", "is-done")], [old, it("+ pr-101", "is-done")], "The tests pass, so <code>pr-101</code> really enters <code>main</code>."),
            f(none, [it("main + 102", "is-act")], [old, it("+ pr-101", "is-done")], "Next it builds the new <code>main</code> plus <code>pr-102</code>. This is the combination nobody had tested before."),
            f(none, [it("main + 102", "is-out")], [old, it("+ pr-101", "is-done")], "The tests fail in the queue. <code>main</code> has not moved and stays green."),
            f([it("pr-102 removed", "is-out")], [it("empty")], [old, it("+ pr-101", "is-done")], "The queue removes <code>pr-102</code>. Its author fixes it and queues it again; the other pull requests go on."),
            f([it("40 per day")], [it("fast tests", "is-act"), it("< 10 minutes")], [it("slow tests"), it("after merge")], "The cost is extra CI runs and one more test run of waiting per merge. So the queue runs a fast required set, and slow tests run after the merge."),
            f([it("green alone", "is-cmp")], [it("green together", "is-done")], [it("stays working", "is-done")], "<b>Conclusion.</b> Green pull requests can still clash. A merge queue tests each one on top of those before it, so a bad combination never reaches <code>main</code>."),
        ];
    },
};

VIZ["q-35-ide-path"] = {
    title: "Why a hook finds node in the terminal but not the IDE",
    legend: [["lg-act", "checking here"], ["lg-done", "works"], ["lg-out", "fails"], ["lg-idle", "not reached"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (start, path, hook, cmd, note) => ({
            stage:
                panesHTML([
                    { title: "Started from", items: start },
                    { title: "PATH it has", items: path },
                    { title: "pre-commit", items: hook },
                ]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
            note,
        });
        const sh = it("shell file read");
        return [
            f([it("Terminal", "is-act")], [it("not yet set")], [it("waiting")], "git commit     # in the terminal", "The same hook is run from two places. Start with the terminal, where it works."),
            f([it("Terminal"), sh], [it("system dirs"), it("nvm node", "is-act")], [it("waiting")], "~/.zshrc  or  ~/.bashrc", "The terminal loads your shell file, where a version manager such as nvm adds Node.js to <code>PATH</code>."),
            f([it("Terminal"), sh], [it("system dirs"), it("nvm node", "is-done")], [it("finds node", "is-done")], "hook inherits this PATH", "Git and then the hook inherit that environment, so <code>node</code> is found."),
            f([it("IDE (dock)", "is-act")], [it("not yet set")], [it("waiting")], "commit button in the IDE", "Now you commit from an IDE that was started from the dock."),
            f([it("IDE (dock)")], [it("short PATH", "is-act")], [it("waiting")], "shell file never read", "The IDE never read your shell file. Its <code>PATH</code> is short and has no nvm entry."),
            f([it("IDE (dock)")], [it("short PATH", "is-out")], [it("node not found", "is-out")], "node: command not found", "The hook inherits the short <code>PATH</code> and fails. The script is the same; only the environment differs."),
            f([it("IDE (dock)")], [it("short PATH"), it("+ usual dirs", "is-act")], [it("fixing")], "export PATH=\"$PATH:/usr/local/bin:/opt/homebrew/bin\"", "Fix it inside the hook. First add the usual install folders to <code>PATH</code>."),
            f([it("IDE (dock)")], [it("+ usual dirs"), it("+ nvm node", "is-act")], [it("fixing")], "[ -s \"$HOME/.nvm/nvm.sh\" ] && . \"$HOME/.nvm/nvm.sh\"", "Then the hook loads nvm itself, so it no longer depends on who started Git."),
            f([it("IDE (dock)")], [it("+ nvm node", "is-done")], [it("finds node", "is-done")], "npx --no-install lint-staged", "<code>node</code> is found and the checks run. If it were still missing, the hook would print the <code>PATH</code> and exit 1."),
            f([it("any program", "is-done")], [it("set by hook", "is-done")], [it("same result", "is-done")], "or start the IDE from a terminal", "<b>Conclusion.</b> A hook gets the environment of the program that started Git. Set up what it needs inside the hook, or start the IDE from a terminal."),
        ];
    },
};

VIZ["q-36-flaky-bisect"] = {
    title: "One lucky pass sends bisect to the wrong commit",
    legend: [["lg-done", "marked good"], ["lg-out", "marked bad"], ["lg-act", "testing now"], ["lg-idle", "unknown"]],
    build() {
        const ids = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8"];
        const f = (marks, tags, note) => ({ stage: cellsHTML(ids, marks, tags), note });
        const G = "is-done", B = "is-out", A = "is-active";
        const ends = { 0: G, 7: B };
        return [
            f({}, { 2: "bug", 5: "README" }, "A small example: the bug really starts in <code>c3</code> but appears only sometimes. <code>c6</code> only changes a README."),
            f(ends, { 0: "good", 7: "bad" }, "You give bisect one good commit, <code>c1</code>, and one bad commit, <code>c8</code>."),
            f({ ...ends, 3: A }, { 3: "test" }, "Bisect tests <code>c4</code>. It contains the bug, but this run happens not to show it."),
            f({ ...ends, 3: G }, { 3: "good ?!" }, "The test passes, so <code>c4</code> is marked good. That answer is wrong, and bisect never looks at <code>c1</code> to <code>c4</code> again."),
            f({ ...ends, 3: G, 5: B }, { 3: "good ?!", 5: "bad" }, "In the remaining half, <code>c6</code> is tested. The bug shows this time, so it is marked bad."),
            f({ ...ends, 3: G, 4: G, 5: B }, { 4: "good ?!", 5: "first bad" }, "<code>c5</code> passes by luck too. Bisect names the README commit <code>c6</code> as the first bad commit."),
            f({ ...ends, 3: A }, { 3: "10 runs" }, "Start again with a test that runs ten times in a fixed environment. One failure is enough to say bad."),
            f({ ...ends, 3: B }, { 3: "bad" }, "One of the runs on <code>c4</code> fails, so it is bad. With a 30% failure rate, ten clean runs by luck happen in only about 3% of cases."),
            f({ ...ends, 1: G, 3: B }, { 1: "good", 3: "bad" }, "<code>c2</code> passes all ten runs: it really is good."),
            f({ ...ends, 1: G, 2: B, 3: B }, { 1: "good", 2: "first bad" }, "<code>c3</code> fails, so it is the first bad commit. This is where the bug really started."),
            f({ 1: G, 2: B }, { 2: "real cause" }, "<b>Conclusion.</b> Bisect trusts every answer and never goes back. For a flaky bug, repeat the test and fix the environment (lock file, clock, database), and check the run log."),
        ];
    },
};

VIZ["q-37-parallel-worktrees"] = {
    title: "Three tasks, three worktrees, one repository",
    legend: [["lg-act", "just changed"], ["lg-done", "working safely"], ["lg-out", "clash / refused"], ["lg-idle", "idle"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (main, cart, search, login, cmd, note) => ({
            stage:
                panesHTML([
                    { title: "main folder", items: main },
                    { title: "wt-cart", items: cart, empty: "not there" },
                    { title: "wt-search", items: search, empty: "not there" },
                    { title: "wt-login", items: login, empty: "not there" },
                ]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
            note,
        });
        const main = [it("main")];
        const w = (name, cls) => [it(`task/${name}`, cls)];
        const wd = (name, cls) => [it(`task/${name}`, cls), it("deps", cls)];
        return [
            f([it("1 index"), it("1 HEAD")], [], [], [], "three tasks, one folder", "You want three agents, or three long test runs, on the same repository at once."),
            f([it("cart switches", "is-out"), it("search stages", "is-out")], [], [], [], "git switch ...   git add ...", "In one folder they share one index and one <code>HEAD</code>. A switch or a staged file from one destroys the state of another."),
            f(main, w("cart", "is-act"), [], [], "git worktree add -b task/cart ../wt-cart main", "A worktree gives the first task its own files, index and branch, without a second download."),
            f(main, wd("cart", "is-done"), w("search", "is-act"), [], "git worktree add -b task/search ../wt-search main", "The loop does the same for search. Each folder also installs its own dependencies with <code>npm ci</code>."),
            f(main, wd("cart", "is-done"), wd("search", "is-done"), w("login", "is-act"), "git worktree add -b task/login ../wt-login main", "And for login. One task, one worktree, one branch: Git refuses to check out the same branch twice."),
            f([it("main"), it("sees commits", "is-act")], wd("cart", "is-done"), wd("search", "is-done"), wd("login", "is-done"), "git log --all --oneline", "The tasks run side by side. They share the object store, so you see every commit at once in the main folder."),
            f([it("shared stash", "is-out"), it("no gc prune", "is-out")], wd("cart"), wd("search"), wd("login"), "avoid: git stash, gc --prune=now", "Some things stay shared. Do not run <code>git stash</code> in parallel, run <code>git gc --prune=now</code>, or rewrite shared branches while others work."),
            f(main, [it("task/cart"), it("uncommitted", "is-out")], wd("search"), wd("login"), "git worktree remove ../wt-cart", "At the end you remove each worktree. Git refuses here because <code>wt-cart</code> still has modified or untracked files: a useful last check."),
            f(main, [], wd("search"), wd("login"), "commit, then remove again", "After you commit or clean up those files, the remove works. The branch <code>task/cart</code> and its commits stay."),
            f([it("main"), it("all commits", "is-done")], [], [], [], "one task = one worktree = one branch", "<b>Conclusion.</b> Worktrees isolate files, index and branch while sharing the history. Keep one branch per task, avoid repository-wide operations, and remove them when done."),
        ];
    },
};

VIZ["q-38-submodule-unpushed"] = {
    title: "CI cannot fetch a submodule commit that was never pushed",
    legend: [["lg-act", "just changed"], ["lg-done", "on the server"], ["lg-out", "missing / refused"], ["lg-idle", "existing"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (ada, parent, lib, ci, cmd, note) => ({
            stage:
                panesHTML([
                    { title: "Ada's laptop", items: ada },
                    { title: "Server: parent", items: parent },
                    { title: "Server: lib", items: lib },
                    { title: "CI", items: ci },
                ]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
            note,
        });
        const old = it("old id");
        const pin = (cls) => it("pins 2ff68b93", cls);
        const c = (cls) => it("2ff68b93", cls);
        const idle = [it("idle")];
        return [
            f([c("is-act")], [old], [old], idle, "cd lib && git commit", "Ada commits inside the submodule <code>lib</code>. The new commit <code>2ff68b93</code> exists only on her laptop."),
            f([c(), pin("is-act")], [old], [old], idle, "git add lib && git commit", "In the parent repository she commits the new submodule id. The parent stores only the id, not the files."),
            f([c(), pin()], [pin("is-act")], [old], idle, "git push origin main     # parent only", "She pushes the parent and forgets the submodule."),
            f([c(), pin()], [pin()], [old], [it("clones parent", "is-act")], "git clone --recurse-submodules ...", "CI clones the parent and reads that <code>lib</code> must be at <code>2ff68b93</code>."),
            f([c(), pin()], [pin()], [it("no 2ff68b93", "is-out")], [it("not our ref", "is-out")], "fatal: upload-pack: not our ref 2ff68b93...", "The <code>lib</code> server does not have that commit, so CI fails. It works for Ada because her laptop has it."),
            f([c("is-act"), pin()], [pin()], [old, c("is-act")], idle, "push the commit from lib", "The repair: Ada pushes the submodule. The server now has the commit that the parent points to."),
            f([c(), pin()], [pin("is-done")], [old, c("is-done")], [it("passes", "is-done")], "re-run the CI job", "CI fetches <code>2ff68b93</code> and passes. The parent commit did not need to change."),
            f([it("check", "is-act")], [pin("is-done")], [c("is-done")], idle, "git config set push.recurseSubmodules check", "To prevent a repeat, she turns on a check that runs before every push of the parent."),
            f([it("new lib commit"), it("push refused", "is-out")], [pin("is-done")], [c("is-done")], idle, "git push origin main", "The next time she forgets, Git aborts and names <code>lib</code> as having changes that are on no remote."),
            f([it("pushed both", "is-done")], [it("pins new id", "is-done")], [it("new commit", "is-done")], idle, "git push --recurse-submodules=on-demand", "<code>on-demand</code> pushes <code>lib</code> first and then the parent, which is the right order."),
            f([it("1. lib", "is-done")], [it("2. parent", "is-done")], [it("id exists", "is-done")], [it("can clone", "is-done")], "push submodule first, then parent", "<b>Conclusion.</b> A parent repository only records a commit id. Push that commit before the parent, and let <code>push.recurseSubmodules</code> enforce the order."),
        ];
    },
};

VIZ["q-39-gc-reachable"] = {
    title: "Why gc keeps the deleted videos",
    legend: [["lg-act", "checking"], ["lg-done", "kept: reachable"], ["lg-out", "videos"], ["lg-idle", "existing"]],
    build() {
        const f = (states, refs, cmd, note, fresh) => {
            const commits = [
                { id: "old", x: 70, y: 100 },
                { id: "add", x: 200, y: 100, sub: "videos in" },
                { id: "del", x: 330, y: 100, sub: "deleted" },
            ];
            const edges = [["add", "old"], ["del", "add"]];
            if (fresh) {
                commits.push({ id: "add'", x: 200, y: 200, sub: "no videos" });
                edges.push(["add'", "old"]);
            }
            return {
                stage:
                    dagHTML(400, 250, commits.map((c) => ({ ...c, state: states[c.id] || "n-idle" })), edges, refs) +
                    belowHTML(codeHTML([cmd], { 0: "is-act" })),
                note,
            };
        };
        const main = [{ at: "del", label: "main" }];
        const live = [{ at: "del", label: "main", state: "n-act" }];
        return [
            f({ add: "n-out" }, main, "du -sh .git", "Commit <code>3c9e1b7</code> (here <code>add</code>) brought in 2 GB of videos. Last month the folder was deleted and merged."),
            f({ del: "n-act" }, main, "git ls-files '*.mp4'     # no output", "The newest snapshot, <code>del</code>, has no videos. That is all that deleting a file changes."),
            f({ add: "n-out" }, main, "git gc --prune=now", "<code>gc</code> runs, but <code>.git</code> keeps its size. It removes only objects that nothing can reach."),
            f({ del: "n-done" }, live, "start at main", "Follow reachability. <code>gc</code> starts at the refs, here <code>main</code>, so <code>del</code> is kept."),
            f({ del: "n-done", add: "n-act" }, live, "parent of del", "<code>del</code> records its parent, the commit that added the videos. So <code>add</code> is reachable too."),
            f({ del: "n-done", add: "n-done", old: "n-done" }, live, "git log --oneline --all -- '*.mp4'", "The whole chain is reachable, and so is every video blob in the snapshot of <code>add</code>. Nothing may be deleted."),
            f({ del: "n-done", add: "n-out", old: "n-done" }, main, "reachable blobs: 2049.3 MB", "Counting the reachable blobs confirms it: 2049.3 MB are still part of history."),
            f({ add: "n-out", "add'": "n-act" }, main, "rewrite history (topic 40)", "Only a history rewrite drops them: new commits without the videos get new hashes.", true),
            f({ add: "n-out", "add'": "n-done", old: "n-done" }, [{ at: "add'", label: "main", state: "n-done", dy: -58 }], "everybody clones again", "Once no ref or reflog reaches the old commits, <code>gc</code> can remove them. The price is new hashes and a new clone for everybody.", true),
            f({ add: "n-done", del: "n-done", old: "n-done" }, main, "git clone --filter=blob:none <url>", "If you only want faster clones, use a partial clone (topic 38). Old videos are downloaded only when needed, and nothing changes for others."),
            f({ add: "n-out", del: "n-done", old: "n-done" }, main, "deleted file != deleted history", "<b>Conclusion.</b> <code>gc</code> removes only unreachable objects. Files in old commits stay until history is rewritten; a partial clone avoids downloading them."),
        ];
    },
};

VIZ["q-40-unverified-signature"] = {
    title: "Good locally, Unverified on GitHub: two server checks",
    legend: [["lg-act", "checking"], ["lg-done", "passes"], ["lg-out", "fails"], ["lg-idle", "not checked"]],
    build() {
        const it = (text, cls) => ({ text, cls });
        const f = (local, key, mail, badge, cmd, note) => ({
            stage:
                panesHTML([
                    { title: "Your machine", items: local },
                    { title: "Check 1: signing key", items: key },
                    { title: "Check 2: email", items: mail },
                    { title: "GitHub badge", items: badge },
                ]) + belowHTML(codeHTML([cmd], { 0: "is-act" })),
            note,
        });
        const good = [it("Good", "is-done")];
        const q = [it("unknown")];
        const un = [it("Unverified", "is-out")];
        return [
            f(good, q, q, un, "git log --show-signature", "Git says the signature is <code>Good</code>, yet GitHub shows <code>Unverified</code>. So look at what only the server checks."),
            f([it("SHA256:dW0s…", "is-act")], q, q, un, "git log -1 --format='%cn <%ce>  %G?  %GF'", "The commit shows <code>ada@example.com</code>, status <code>G</code>, and a key fingerprint starting <code>SHA256:dW0s</code>."),
            f([it("SHA256:dW0s…", "is-act")], [it("compare", "is-act")], q, un, "ssh-keygen -lf ~/.ssh/id_ed25519.pub", "The local key must show the same <code>SHA256</code> value as the key on GitHub."),
            f(good, [it("login key only", "is-out")], q, un, "GitHub key list", "Suppose the key was added only for login. That does not count for signatures."),
            f(good, [it("signing key", "is-done")], q, un, "add the key again as a signing key", "Add the same public key a second time, this time as a signing key. The first check now passes."),
            f(good, [it("signing key", "is-done")], [it("ada@example.com", "is-act")], un, "Still Unverified? Check the email", "Second check: the committer email inside the commit must be a verified email of your account."),
            f(good, [it("signing key", "is-done")], [it("not verified", "is-out")], un, "git config user.email", "Suppose it is missing from the account: a private address, or a typing mistake in <code>user.email</code>. The signature is still correct."),
            f(good, [it("signing key", "is-done")], [it("verified", "is-done")], [it("waiting", "is-cmp")], "verify the email, or fix user.email", "Verify that address on GitHub. If it was a typo, fix <code>user.email</code> and make the commit again, since the email is part of the commit."),
            f(good, [it("signing key", "is-done")], [it("verified", "is-done")], [it("Verified", "is-done")], "both checks pass", "With a registered signing key and a verified committer email, GitHub shows <code>Verified</code>."),
            f([it("signature ok", "is-done")], [it("key known", "is-done")], [it("email yours", "is-done")], [it("Verified", "is-done")], "signature + signing key + email", "<b>Conclusion.</b> A good local signature is not enough. GitHub also needs your key registered as a signing key and the committer email verified on your account."),
        ];
    },
};

});
