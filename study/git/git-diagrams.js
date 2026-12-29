/* ==========================================================================
   Git Course - whiteboard SVG diagrams
   Fills every <div class="cs-diagram" data-cs-diagram="key"></div>.
   Static pictures of Git mechanisms. No dependencies.
   ========================================================================== */
(() => {
    const F = 'font-family="ui-monospace,SFMono-Regular,Consolas,monospace"';
    const C = { bg: "#0d1116", text: "#f3f8fc", muted: "#94a0ad" };
    /* One-letter colour key -> [stroke/label colour, fill, marker name] */
    const P = {
        b: ["#8cc8ff", "rgba(140,200,255,0.12)", "blue"],
        a: ["#e0af68", "rgba(224,175,104,0.12)", "amber"],
        g: ["#73c991", "rgba(115,201,145,0.14)", "green"],
        p: ["#c586c0", "rgba(197,134,192,0.12)", "purple"],
        r: ["#f7768e", "rgba(247,118,142,0.12)", "red"],
        s: ["#8ea0b5", C.bg, "slate"],
    };
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    /* ---- primitives */
    const box = (x, y, w, h, k = "b", rx = 7, sw = 1.6) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="${sw}"/>`;
    const txt = (x, y, s, fill = C.text, size = 11, anchor = "middle") =>
        `<text x="${x}" y="${y}" fill="${fill}" ${F} font-size="${size}" font-weight="700" text-anchor="${anchor}">${esc(s)}</text>`;
    /* Free text. k: "" muted, "w" white, or a colour key */
    const note = (x, y, s, k = "", anchor = "start", size = 10.4) => txt(x, y, s, k === "w" ? C.text : k ? P[k][0] : C.muted, size, anchor);
    const mid = (x, y, s, k = "", size = 10.4) => note(x, y, s, k, "middle", size);
    /* Box with one centred label, or a label and a coloured sub-label */
    const card = (x, y, w, h, label, k = "b", size = 11.5) => box(x, y, w, h, k) + txt(x + w / 2, y + h / 2 + 4, label, k === "s" ? C.muted : C.text, size);
    const card2 = (x, y, w, h, label, sub, k = "b") =>
        box(x, y, w, h, k, 9, 1.8) + txt(x + w / 2, y + h / 2 - 3, label, C.text, 11.2) + txt(x + w / 2, y + h / 2 + 12, sub, P[k][0], 9.4);
    /* Titled region that groups other shapes */
    const panel = (x, y, w, h, title, k = "b") =>
        box(x, y, w, h, k, 10) + txt(x + w / 2, y + 21, title, P[k][0], 10.6) +
        `<line x1="${x + 12}" y1="${y + 30}" x2="${x + w - 12}" y2="${y + 30}" stroke="${P[k][0]}" stroke-opacity="0.35"/>`;
    const pill = (x, y, w, h, label, k = "b", size = 10.6) => box(x, y, w, h, k, 7, 1.4) + txt(x + w / 2, y + h / 2 + 4, label, P[k][0], size);

    /* ---- connectors: leave a 4px gap before the target box */
    const seg = (x1, y1, x2, y2, k = "s", dash = "", sw = 1.6) =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${P[k][0]}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    const arr = (x1, y1, x2, y2, k = "s", dash = "") => seg(x1, y1, x2, y2, k, dash, 1.8).replace("/>", ` marker-end="url(#arr-${P[k][2]})"/>`);
    const curve = (d, k = "g", dash = "") =>
        `<path d="${d}" fill="none" stroke="${P[k][0]}" stroke-width="1.8"${dash ? ` stroke-dasharray="${dash}"` : ""} marker-end="url(#arr-${P[k][2]})"/>`;

    /* ---- composites */
    /* Row of cells. opts: { k, hl: { index: colour }, idx: show indices above, h } */
    const cells = (list, x, y, cw, { k = "b", hl = {}, idx = false, h = 32 } = {}) =>
        list.map((v, i) => card(x + i * cw, y, cw - 6, h, v, hl[i] || k, 11.8) + (idx ? mid(x + i * cw + (cw - 6) / 2, y - 7, i, "", 9.4) : "")).join("");
    /* nodes: { id: [x, y, label, colour] }, edges: [[from, to, colour, dash]] */
    const net = (nodes, edges, directed = false, r = 18) => edges.map(([a, b, k = "s", dash = ""]) => {
        const [x1, y1] = nodes[a], [x2, y2] = nodes[b];
        const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
        return (directed ? arr : seg)(x1 + ux * r, y1 + uy * r, x2 - ux * (r + (directed ? 4 : 0)), y2 - uy * (r + (directed ? 4 : 0)), k, dash);
    }).join("") + Object.values(nodes).map(([x, y, label, k = "b"]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>` + txt(x, y + 4, label, C.text, 11.4)).join("");

    /* ---- frame: 720 wide, arrow markers with unique ids, takeaway strip at the bottom */
    let uid = 0;
    const diagram = (title, H, draw, takeaway, k = "b") => ({
        title,
        render() {
            const id = `dg${++uid}-arr-`;
            const defs = Object.values(P).map(([col, , name]) =>
                `<marker id="arr-${name}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${col}"/></marker>`).join("");
            const inner = `<defs>${defs}</defs>` + draw() + pill(18, H - 44, 684, 32, takeaway, k);
            return `<svg viewBox="0 0 720 ${H}" width="720" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(`${title}. ${takeaway}`)}">` +
                inner.replace(/id="arr-/g, `id="${id}`).replace(/url\(#arr-/g, `url(#${id}`) + "</svg>";
        },
    });

    /* Commit circles in a row or graph. list: [x, y, label, colour]; arrows point to the parent */
    const commits = (list, r = 17) => list.map(([x, y, label, k = "b"]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>` + txt(x, y + 4, label, k === "s" ? C.muted : C.text, 10.4)).join("");
    const link = (x1, y1, x2, y2, k = "s", dash = "", r = 17) => {
        const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
        return arr(x1 + ux * r, y1 + uy * r, x2 - ux * (r + 4), y2 - uy * (r + 4), k, dash);
    };

    const DIAGRAMS = {
        "status-letters": diagram("Status Letters — Two Letters Are Two Comparisons", 262, () => {
            let s = card2(30, 40, 150, 50, "HEAD", "last commit", "b") + card2(285, 40, 150, 50, "Index", "next commit", "p") + card2(540, 40, 150, 50, "Working tree", "files on disk", "a");
            s += arr(184, 65, 281, 65, "p") + arr(439, 65, 536, 65, "a");
            s += mid(232, 55, "compare", "p") + mid(487, 55, "compare", "a");
            s += seg(232, 74, 232, 124, "p", "4 4") + seg(487, 74, 487, 124, "a", "4 4");
            s += card(202, 128, 60, 40, "M", "p", 16) + card(457, 128, 60, 40, "M", "a", 16);
            s += mid(232, 188, "left letter: staged", "p") + mid(487, 188, "right letter: not staged", "a");
            return s + mid(360, 146, "MM app.js", "w", 12.4) + mid(360, 164, "staged, then edited again", "", 9.8);
        }, "A space means \"no difference here\"  •  ?? means that Git does not know the file", "p"),

        "undo-decision": diagram("Which Undo? — First Ask Where the Mistake Is", 330, () => {
            const rows = [["only on disk", "git restore <file>", "the edit is gone for good", "r"], ["staged", "git restore --staged <file>", "the edit stays on disk", "g"], ["committed, not pushed", "git reset  /  commit --amend", "the reflog keeps the old commit", "g"], ["pushed, others have it", "git revert <hash>", "a new commit, history stays", "g"]];
            let s = mid(110, 24, "where is the mistake?", "a") + mid(365, 24, "command", "p") + mid(594, 24, "what happens", "");
            rows.forEach(([where, cmd, eff, k], i) => {
                const y = 36 + i * 60;
                s += card(20, y, 180, 42, where, "a", 11.2) + arr(204, y + 21, 246, y + 21, "s") + card(250, y, 230, 42, cmd, "p", 10.8) + arr(484, y + 21, 500, y + 21, "s") + card(504, y, 196, 42, eff, k, 9.8);
            });
            return s;
        }, "Local mistakes may be rewritten  •  Shared mistakes get a new, opposite commit", "g"),

        "merge-ff-or-three-way": diagram("git merge Chooses by One Question — Did main Move?", 310, () => {
            let s = card(250, 14, 220, 34, "git merge feat/health", "b", 11.2) + arr(360, 52, 360, 68, "s");
            s += card2(215, 72, 290, 48, "has main moved since the branch started?", "no = the merge base is the tip of main", "a");
            s += seg(360, 124, 360, 140, "s") + seg(170, 140, 550, 140, "s") + arr(170, 140, 170, 164, "g") + arr(550, 140, 550, 164, "a");
            s += note(180, 157, "no", "g") + note(560, 157, "yes: both moved", "a");
            s += card2(40, 168, 260, 50, "fast-forward", "main slides 6ee98bc → 9dc5fe9", "g") + card2(420, 168, 260, 50, "three-way merge", "one new commit with two parents", "g");
            return s + mid(170, 240, "--no-ff: make a merge commit anyway", "p") + mid(550, 240, "--ff-only: stops here, merges nothing", "r");
        }, "git merge --ff-only never surprises you: it fast-forwards or it fails", "p"),

        "merge-shapes": diagram("One Branch, Three Ways to Bring It into main", 300, () => {
            const base = (x0, title, k) => panel(x0, 12, 220, 228, title, k);
            let s = base(14, "FAST-FORWARD", "b") + base(250, "MERGE COMMIT", "g") + base(486, "SQUASH", "a");
            // ff
            s += link(94, 110, 44, 110) + link(144, 110, 94, 110) + link(194, 110, 144, 110) + commits([[44, 110, "a"], [94, 110, "b"], [144, 110, "x", "b"], [194, 110, "y", "b"]]);
            s += pill(166, 158, 56, 24, "main", "g") + arr(194, 156, 194, 132, "g") + mid(124, 212, "the pointer moves", "") + mid(124, 228, "no new commit", "");
            // merge
            s += link(330, 80, 280, 80) + link(330, 146, 280, 80, "s") + link(380, 146, 330, 146) + link(430, 80, 330, 80, "g") + link(430, 80, 380, 146, "g") + commits([[280, 80, "a"], [330, 80, "c"], [330, 146, "x"], [380, 146, "y"], [430, 80, "M", "g"]]);
            s += pill(402, 158, 56, 24, "main", "g") + arr(430, 156, 430, 102, "g") + mid(360, 212, "M has two parents", "") + mid(360, 228, "the branch stays visible", "");
            // squash
            s += link(566, 80, 516, 80) + link(566, 146, 516, 80, "s") + link(616, 146, 566, 146) + link(666, 80, 566, 80, "a") + commits([[516, 80, "a"], [566, 80, "c"], [566, 146, "x", "s"], [616, 146, "y", "s"], [666, 80, "S", "a"]]);
            s += pill(638, 158, 56, 24, "main", "g") + arr(666, 156, 666, 102, "g") + mid(596, 212, "S = x + y, one parent", "") + mid(596, 228, "no link to the branch", "");
            return s;
        }, "After a squash, delete the branch: Git does not know that it was merged", "a"),

        "ours-theirs-flip": diagram("\"Ours\" Is the Place Where HEAD Stands", 300, () => {
            let s = panel(14, 12, 336, 232, "git merge main   (you are on feat)", "b") + panel(370, 12, 336, 232, "git rebase main   (you are on feat)", "p");
            s += note(32, 66, "HEAD stays on your branch") + card2(32, 82, 140, 52, "ours", "feat: your code", "g") + card2(192, 82, 140, 52, "theirs", "main", "a");
            s += note(32, 162, "<<<<<<< HEAD", "g") + note(150, 162, "your code", "w") + note(32, 182, "=======") + note(32, 202, ">>>>>>> main", "a") + note(150, 202, "their code", "w") + mid(182, 230, "one conflict round for the whole merge", "", 9.8);
            s += note(388, 66, "HEAD goes to main, then replays you") + card2(388, 82, 140, 52, "ours", "main", "a") + card2(548, 82, 140, 52, "theirs", "your commit", "g");
            s += note(388, 162, "<<<<<<< HEAD", "a") + note(506, 162, "main's code", "w") + note(388, 182, "=======") + note(388, 202, ">>>>>>> d9eab5b", "g") + note(506, 202, "your code", "w") + mid(538, 230, "one conflict round for each commit", "", 9.8);
            return s;
        }, "Read the label after >>>>>>> : it always names the side that comes in", "p"),

        "diverged-pull": diagram("git pull After Both Sides Moved — Three Possible Answers", 318, () => {
            let s = mid(108, 26, "after git fetch", "w", 11.4);
            s += link(100, 130, 40, 130) + link(172, 80, 100, 130) + link(172, 180, 100, 130) + commits([[40, 130, "a1"], [100, 130, "b2"], [172, 80, "c3", "g"], [172, 180, "d4", "a"]]);
            s += mid(172, 52, "main (you)", "g") + mid(172, 216, "origin/main", "a");
            const row = (y, cmd, k) => box(236, y, 466, 74, k, 9) + note(250, y + 20, cmd, k, "start", 10.8);
            s += row(14, "--ff-only", "r") + mid(560, 56, "stops: \"Not possible to fast-forward\"", "r", 10.6) + note(250, 58, "nothing changes, you decide");
            s += row(98, "--rebase", "g") + note(250, 142, "your commit moves behind theirs") + link(560, 135, 500, 135) + link(620, 135, 560, 135, "g") + commits([[500, 135, "b2"], [560, 135, "d4", "a"], [620, 135, "c3'", "g"]]);
            s += row(182, "--no-rebase", "b") + note(250, 226, "merge commit, two parents") + link(560, 202, 500, 219) + link(560, 236, 500, 219) + link(630, 219, 560, 202, "b") + link(630, 219, 560, 236, "b") + commits([[500, 219, "b2"], [560, 202, "c3", "g"], [560, 236, "d4", "a"], [630, 219, "m5", "b"]], 14);
            return s;
        }, "Set a default once: git config set --global pull.ff only", "g"),

        "blob-hash": diagram("From File Content to Object Name", 258, () => {
            let s = card2(20, 40, 160, 50, "print(\"hello\")⏎", "15 bytes, no file name", "b") + arr(184, 65, 216, 65, "p");
            s += card2(220, 40, 220, 50, "blob 15\\0 + content", "header: type, size, NUL byte", "p") + arr(444, 65, 502, 65, "p") + mid(472, 55, "SHA-1", "p");
            s += card2(506, 40, 194, 50, "11b15b1a4584…", "object name, 40 characters", "a");
            s += arr(330, 94, 330, 138, "s") + note(340, 120, "zlib compress") + arr(603, 94, 603, 138, "a") + note(596, 120, "split after 2 characters", "a", "end");
            s += box(220, 142, 480, 46, "g", 9, 1.8) + txt(460, 170, ".git/objects/11/b15b1a4584b08fa423a57964bdbf018b0da0d5", C.text, 11);
            return s + mid(110, 162, "same content", "", 10.4) + mid(110, 178, "= same name, stored once", "g", 10.4);
        }, "The name depends only on the bytes: change one byte and it is another object", "p"),

        "conflict-stages": diagram("A Conflict Is Three Index Entries for One Path", 278, () => {
            let s = panel(14, 12, 186, 208, "NORMAL", "b") + panel(222, 12, 276, 208, "DURING THE CONFLICT", "r") + panel(520, 12, 186, 208, "AFTER git add", "g");
            s += card2(30, 92, 154, 50, "0  config.txt", "port = 8080", "b") + mid(107, 176, "one entry, stage 0", "");
            [["1  base", "port = 8080", "s"], ["2  ours", "port = 4000", "g"], ["3  theirs", "port = 3000", "a"]].forEach(([a, b, k], i) => { s += box(238, 54 + i * 50, 244, 40, k, 7) + note(252, 78 + i * 50, a, k, "start", 11.4) + note(468, 78 + i * 50, b, "w", "end", 11); });
            s += arr(200, 117, 218, 117, "r") + arr(498, 117, 516, 117, "g");
            return s + card2(536, 92, 154, 50, "0  config.txt", "your decision", "g") + mid(613, 176, "one entry again", "") + mid(360, 211, "git show :1:config.txt", "", 9.8);
        }, "git show :1:file  :2:file  :3:file  prints the base, our and their version", "p"),

        "tilde-caret": diagram("~ Goes Back, ^ Chooses a Parent", 280, () => {
            const p = { M: [600, 80], c: [450, 80], b: [300, 80], a: [150, 80], y: [450, 178], x: [300, 178] };
            const l = (f, t, k = "s") => link(...p[f], ...p[t], k, "", 20);
            let s = l("M", "c", "g") + l("c", "b", "g") + l("b", "a", "s") + l("M", "y", "a") + l("y", "x", "a") + l("x", "a", "s");
            s += commits([[...p.M, "M", "p"], [...p.c, "c", "g"], [...p.b, "b", "g"], [...p.a, "a"], [...p.y, "y", "a"], [...p.x, "x", "a"]], 20);
            s += mid(600, 44, "HEAD (merge)", "p", 11) + mid(450, 44, "HEAD~1 = HEAD^1", "g", 10.6) + mid(300, 44, "HEAD~2", "g", 10.6) + mid(150, 44, "HEAD~3", "", 10.6);
            s += mid(450, 218, "HEAD^2", "a", 10.6) + mid(300, 218, "HEAD^2~1", "a", 10.6);
            return s + note(626, 76, "first parent:") + note(626, 92, "main", "g") + note(560, 160, "second parent:") + note(560, 176, "merged branch", "a");
        }, "HEAD~2 is two steps back  •  HEAD^2 is one step back, on the other side", "p"),

        "range-dots": diagram("Two Dots or Three — Which Commits Do You Get?", 306, () => {
            const graph = (x0, l, r, sh) => {
                const q = { a: [x0 + 40, 128], b: [x0 + 96, 128], m1: [x0 + 160, 88], m2: [x0 + 216, 88], f1: [x0 + 160, 168], f2: [x0 + 216, 168] };
                const k = (f, t) => link(...q[f], ...q[t], "s", "", 15);
                return k("b", "a") + k("m1", "b") + k("m2", "m1") + k("f1", "b") + k("f2", "f1") + commits([[...q.a, "", sh], [...q.b, "", sh], [...q.m1, "m1", l], [...q.m2, "m2", l], [...q.f1, "f1", r], [...q.f2, "f2", r]], 15) + note(x0 + 242, 92, "main", l === "s" ? "" : l) + note(x0 + 242, 172, "feat", r);
            };
            let s = panel(14, 12, 336, 234, "git log main..feat", "g") + graph(14, "s", "g", "s") + mid(182, 214, "f1, f2", "g", 12) + mid(182, 232, "what feat adds", "");
            return s + panel(370, 12, 336, 234, "git log main...feat", "a") + graph(370, "a", "a", "s") + mid(538, 214, "m1, m2, f1, f2", "a", 12) + mid(538, 232, "everything that is not shared", "");
        }, "In git diff, main...feat means: from the merge base to feat, as in a pull request", "p"),

        "fixup-flow": diagram("--autosquash Moves a Fix to the Commit It Belongs To", 288, () => {
            let s = note(24, 38, "before", "", "start", 10.8);
            const row = (y, list) => list.map(([w, label, sub, k], i, arr2) => { const x = 96 + arr2.slice(0, i).reduce((a, c) => a + c[0] + 26, 0); return card2(x, y, w, 46, label, sub, k) + (i ? arr(x - 2, y + 23, x - 22, y + 23, "s") : ""); }).join("");
            s += row(14, [[96, "init", "bd54b9c", "b"], [136, "feat: tax", "fc63361", "p"], [136, "docs: rate", "aa7eb2f", "b"], [156, "fixup! feat: tax", "973c6af", "a"]]);
            s += curve("M 610 64 C 600 122, 330 122, 292 66", "a", "5 4") + mid(450, 128, "goes below its target", "a");
            s += arr(360, 138, 360, 166, "p") + note(374, 156, "git rebase --autosquash main", "p");
            s += note(24, 200, "after", "", "start", 10.8) + row(176, [[96, "init", "bd54b9c", "b"], [136, "feat: tax", "37aa13f  new", "g"], [136, "docs: rate", "39a2c20  new", "g"]]);
            return s + note(522, 196, "three commits,", "") + note(522, 212, "no fixup! left", "g");
        }, "Every commit after the target gets a new hash: use it only on your own branch", "a"),

        "stack-after-squash": diagram("A Stack After the Bottom Pull Request Was Squash-Merged", 320, () => {
            let s = panel(14, 12, 336, 254, "BEFORE", "r") + panel(370, 12, 336, 254, "AFTER", "g");
            s += link(104, 78, 44, 78) + commits([[44, 78, "a"], [104, 78, "S", "g"]]) + mid(104, 108, "main", "g") + note(130, 82, "S = db1 + db2, squashed", "");
            s += link(104, 160, 44, 78, "s") + link(160, 160, 104, 160) + link(216, 160, 160, 160) + link(272, 160, 216, 160) + commits([[104, 160, "db1", "r"], [160, 160, "db2", "r"], [216, 160, "api", "a"], [272, 160, "ui", "a"]]);
            s += mid(160, 192, "feat/db", "r") + note(196, 208, "feat/api", "a") + mid(272, 192, "feat/ui", "a") + seg(188, 138, 188, 226, "r", "5 4") + mid(188, 246, "cut here", "r");
            s += link(460, 78, 400, 78) + link(530, 78, 460, 78, "g") + link(600, 78, 530, 78, "g") + commits([[400, 78, "a"], [460, 78, "S", "g"], [530, 78, "api'", "g"], [600, 78, "ui'", "g"]]);
            s += mid(460, 108, "main", "g") + mid(530, 108, "feat/api", "g") + mid(600, 108, "feat/ui", "g");
            s += mid(538, 158, "git rebase --update-refs", "w", 10.8) + mid(538, 176, "--onto main feat/db feat/ui", "w", 10.8);
            return s + mid(538, 210, "take the commits after feat/db", "") + mid(538, 226, "and put them on main", "");
        }, "A plain \"git rebase main\" would replay db1 and db2 again and conflict", "g"),

        "object-lifetime": diagram("How Long Does a \"Lost\" Commit Survive?", 246, () => {
            let s = arr(24, 150, 700, 150, "s");
            s += box(30, 62, 150, 60, "g", 9) + mid(105, 88, "branch or tag", "w", 11.2) + mid(105, 106, "safe for ever", "g");
            s += box(196, 62, 238, 60, "b", 9) + mid(315, 88, "only in the reflog", "w", 11.2) + mid(315, 106, "about 30 days", "b");
            s += box(450, 62, 130, 60, "a", 9) + mid(515, 88, "cruft pack", "w", 11.2) + mid(515, 106, "2 weeks", "a");
            s += box(596, 62, 94, 60, "r", 9) + mid(643, 88, "deleted", "w", 11.2) + mid(643, 106, "by git gc", "r");
            s += seg(188, 144, 188, 156, "s") + seg(442, 144, 442, 156, "s") + seg(588, 144, 588, 156, "s");
            s += mid(188, 174, "reset --hard, branch -D", "", 9.8) + mid(442, 174, "reflog entry expires", "", 9.8) + mid(600, 174, "grace period over", "", 9.8);
            return s + note(30, 24, "find it with:") + mid(105, 48, "git log", "g") + mid(315, 48, "git reflog", "b") + mid(515, 48, "git fsck --lost-found", "a") + "";
        }, "Edits that you never staged or committed are not on this line: Git has no copy", "r"),

        "merge-queue": diagram("A Merge Queue Tests the Combination, Not the Single Branch", 296, () => {
            let s = panel(14, 12, 216, 228, "CHECKS ALONE", "b");
            s += card2(34, 58, 176, 52, "A: rename total()", "main + A   passes", "g") + card2(34, 130, 176, 52, "B: new call of total()", "main + B   passes", "g") + mid(122, 214, "both look fine", "");
            s += arr(234, 126, 264, 126, "s") + panel(268, 12, 438, 228, "IN THE QUEUE", "p");
            s += card(288, 62, 150, 40, "main + A", "b") + arr(442, 82, 492, 82, "g") + card(496, 62, 190, 40, "passes → merge A", "g", 11);
            s += card(288, 134, 150, 40, "main + A + B", "b") + arr(442, 154, 492, 154, "r") + card(496, 134, 190, 40, "fails → B leaves", "r", 11);
            return s + mid(487, 206, "B still calls the old name: no text conflict,", "") + mid(487, 222, "but the build of the combination fails", "");
        }, "main moves only to a state that was really tested", "g"),

        "hook-points": diagram("Where Hooks Run — and Which Ones Can Be Skipped", 288, () => {
            let s = panel(14, 12, 456, 220, "YOUR COMPUTER   (--no-verify skips these)", "a") + panel(520, 12, 186, 220, "SERVER", "g");
            s += card2(34, 66, 124, 50, "pre-commit", "lint staged files", "a") + arr(162, 91, 182, 91, "s") + card2(186, 66, 124, 50, "commit-msg", "check the message", "a") + arr(314, 91, 334, 91, "s") + card2(338, 66, 114, 50, "pre-push", "fast tests", "a");
            s += arr(248, 160, 248, 120, "s", "4 4") + mid(248, 180, "git commit runs the first two, git push the third", "") + mid(248, 202, "not cloned with the repository", "r");
            s += arr(456, 91, 536, 91, "g") + mid(495, 81, "push", "g", 9.8);
            return s + card2(540, 66, 146, 50, "pre-receive", "or branch rules + CI", "g") + mid(613, 156, "runs for everybody", "g") + mid(613, 176, "exit 1 = push rejected", "");
        }, "Local hooks save time  •  Only the server can enforce a rule", "g"),

        "worktree-share": diagram("Two Worktrees, One Repository", 300, () => {
            const side = (x, title, branch, k, st) => panel(x, 12, 216, 186, title, k) + card(x + 16, 54, 184, 30, `HEAD → ${branch}`, k, 10.6) + card(x + 16, 92, 184, 30, "own index", k, 10.6) + card(x + 16, 130, 184, 30, st, k, 10.6) + mid(x + 108, 184, "own node_modules, own .env", "", 9.8);
            let s = side(14, "/work/shop", "feat/refactor", "a", "files: 2 edited") + side(490, "/work/wt-hotfix", "hotfix/1", "b", "files: clean");
            s += box(262, 60, 196, 110, "g", 10, 1.8) + mid(360, 84, "/work/shop/.git", "g", 11.4) + mid(360, 106, "objects, branches, tags", "w") + mid(360, 124, "stashes, hooks, config", "w") + mid(360, 150, "exists only once", "g");
            s += arr(234, 115, 258, 115, "g") + arr(486, 115, 462, 115, "g");
            return s + mid(360, 224, "a commit made on one side is visible on the other side at once", "");
        }, "A branch can be checked out in only one worktree at a time", "a"),

        "clone-types": diagram("What Is Downloaded by Each Kind of Clone?", 330, () => {
            const head = ["commits", "folder lists (trees)", "old file contents"];
            let s = head.map((h, i) => mid(300 + i * 160, 28, h, "", 10.6)).join("");
            const rows = [["full", "git clone", ["all", "all", "all"]], ["blobless", "--filter=blob:none", ["all", "all", "on demand"]], ["treeless", "--filter=tree:0", ["all", "on demand", "on demand"]], ["shallow", "--depth=1", ["only 1", "only 1", "none"]]];
            rows.forEach(([name, flag, vals], r) => {
                const y = 42 + r * 58;
                s += note(24, y + 20, name, "w", "start", 12) + note(24, y + 36, flag, "", "start", 9.8);
                vals.forEach((v, i) => { s += card(230 + i * 160, y, 140, 42, v, v === "all" ? "g" : v === "on demand" ? "a" : "r", 11.2); });
            });
            return s;
        }, "Every clone gets the files of HEAD  •  \"On demand\" needs a connection to the server", "a"),

        "pack-delta": diagram("Five Versions of One File, Before and After Packing", 292, () => {
            let s = panel(14, 12, 300, 224, "LOOSE: every version complete", "r") + panel(406, 12, 300, 224, "PACKED: one full copy + deltas", "g");
            const v = ["v1", "v2", "v3", "v4", "v5"];
            v.forEach((n, i) => { const y = 54 + i * 28; s += note(32, y + 15, n, "w") + box(60, y, 170, 20, "r", 4, 1.2) + note(240, y + 14, "6.4 KB"); });
            s += mid(164, 216, "about 32 KB of file content", "r", 10.8);
            v.forEach((n, i) => { const y = 54 + i * 28; s += note(424, y + 15, n, "w") + (i ? box(452, y, 8, 20, "a", 2, 1.2) + note(470, y + 14, "19 bytes: change against v1", "a") : box(452, y, 170, 20, "g", 4, 1.2) + note(632, y + 14, "6.4 KB")); });
            return s + mid(556, 216, "about 6.5 KB of file content", "g", 10.8) + arr(320, 124, 400, 124, "p") + mid(360, 112, "git gc", "p");
        }, "The full copy is the largest version. That is usually, but not always, the newest", "p"),

        "sign-verify": diagram("Signing Uses the Private Key, Verifying Needs a List", 280, () => {
            let s = panel(14, 12, 320, 212, "ADA SIGNS", "p") + panel(386, 12, 320, 212, "BOB VERIFIES", "g");
            s += card2(32, 56, 128, 50, "commit", "tree, parent, text", "b") + card2(188, 56, 128, 50, "private key", "stays on her disk", "r");
            s += arr(96, 110, 150, 146, "s") + arr(252, 110, 200, 146, "s") + card2(72, 150, 204, 48, "commit + signature", "the hash covers both", "p");
            s += arr(280, 174, 420, 174, "p") + mid(360, 164, "push", "p");
            s += card2(424, 150, 130, 48, "check", "git verify-commit", "g");
            s += card2(404, 56, 284, 50, "allowed_signers", "ada@example.com  →  her public key", "a") + arr(489, 110, 489, 146, "a");
            return s + arr(558, 174, 588, 174, "g") + card(592, 156, 98, 36, "G  good", "g", 11.4);
        }, "No line for this email in allowed_signers: Git cannot say \"good\"", "a"),

        /* ---- Basic level, topics 1-10 */
        "three-trees-copies": diagram("Every Daily Command Copies from One Tree to Another", 300, () => {
            let s = card2(30, 112, 160, 50, "Working tree", "files on disk", "a") + card2(280, 112, 160, 50, "Index", "next commit", "p") + card2(530, 112, 160, 50, "HEAD", "last commit", "b");
            s += curve("M 120 108 C 120 62, 340 62, 340 108", "g") + curve("M 380 108 C 380 62, 600 62, 600 108", "g");
            s += mid(230, 44, "git add", "g", 11.6) + mid(230, 60, "stage this version") + mid(490, 44, "git commit", "g", 11.6) + mid(490, 60, "seal the index");
            s += curve("M 600 166 C 600 212, 380 212, 380 166", "a") + curve("M 340 166 C 340 212, 120 212, 120 166", "r");
            s += mid(490, 220, "git restore --staged", "a", 11.6) + mid(490, 236, "unstage, the disk stays") + mid(230, 220, "git restore", "r", 11.6) + mid(230, 236, "the edit on disk is gone", "r");
            return s;
        }, "For any command, ask: from which tree does it copy, and to which tree?", "p"),

        "snapshot-sharing": diagram("Two Commits, Two Full Snapshots — the Unchanged File Is Stored Once", 304, () => {
            let s = mid(105, 24, "commits") + mid(305, 24, "trees (folder lists)") + mid(585, 24, "blobs (file contents)");
            s += card2(30, 36, 150, 46, "commit 1", "adds both files", "b") + card2(30, 186, 150, 46, "commit 2", "edits app.py", "b");
            s += arr(105, 182, 105, 86, "s") + note(115, 138, "parent");
            s += card2(240, 36, 130, 46, "tree 1", "2 entries", "p") + card2(240, 186, 130, 46, "tree 2", "2 entries", "p");
            s += arr(184, 59, 236, 59, "s") + arr(184, 209, 236, 209, "s");
            s += card2(480, 36, 210, 46, "blob 11b15b1", "print(\"hello\")", "b") + card2(480, 111, 210, 46, "blob 0805455", "README text: stored once", "g") + card2(480, 186, 210, 46, "blob 8cde782", "print(\"hello world\")", "a");
            s += arr(374, 50, 476, 50, "s") + mid(425, 42, "app.py") + arr(374, 70, 476, 122, "g") + arr(374, 198, 476, 146, "g") + note(384, 138, "README.md", "g");
            return s + arr(374, 218, 476, 218, "a") + mid(425, 236, "app.py", "a") + mid(585, 250, "the only new content", "a");
        }, "A commit stores no diff: Git compares two snapshots when you ask for one", "g"),

        "hash-chain-rewrite": diagram("Change One Old Commit and Every Later Hash Changes", 296, () => {
            const row = (y, list) => list.map(([label, sub, k], i) => card2(24 + i * 156, y, 130, 46, label, sub, k) + (i ? arr(20 + i * 156, y + 23, 2 + i * 156, y + 23, "s") : "")).join("");
            let s = note(24, 34, "before") + row(44, [["e954914", "init", "b"], ["ee85ed2", "feat: port 9090", "b"], ["6ee98bc", "revert", "b"]]);
            s += arr(245, 96, 245, 152, "p") + note(259, 118, "reword the message", "p") + note(259, 134, "of ee85ed2", "p");
            s += note(24, 162, "after") + row(172, [["e954914", "unchanged", "s"], ["new hash", "message changed", "a"], ["new hash", "parent changed", "a"]]);
            s += panel(490, 12, 212, 228, "A COMMIT HASH COVERS", "p");
            [["the tree (snapshot)", "s"], ["the parent hashes", "a"], ["author and date", "s"], ["committer and date", "s"], ["the message", "a"]].forEach(([t, k], i) => { s += pill(506, 52 + i * 36, 180, 26, t, k); });
            return s;
        }, "A rewrite never edits a commit: it makes new commits and leaves the old ones behind", "a"),

        "branch-is-a-file": diagram("A Branch Is One Small File That Holds One Commit ID", 304, () => {
            let s = mid(113, 84, "names a branch", "a") + card2(18, 94, 190, 50, ".git/HEAD", "ref: refs/heads/feat/login", "a");
            s += mid(365, 28, "unchanged") + card2(260, 38, 210, 50, ".git/refs/heads/main", "9aa7c2f…  (41 bytes)", "b");
            s += card2(260, 150, 210, 50, ".git/refs/heads/feat/login", "9aa7c2f…  (41 bytes)", "g") + mid(365, 218, "new: git switch -c feat/login", "g") + mid(365, 234, "Git wrote this one file, nothing else");
            s += arr(212, 128, 256, 160, "a") + arr(474, 66, 526, 102, "b") + arr(474, 172, 526, 136, "g");
            s += card2(530, 94, 172, 50, "commit 9aa7c2f", "your whole project", "b") + arr(616, 148, 616, 172, "s") + pill(561, 176, 110, 24, "older commits", "s");
            return s + mid(616, 218, "two names, one commit") + mid(616, 234, "no file was copied", "w");
        }, "git commit writes the new commit's ID into the branch file that HEAD names", "a"),

        "head-attached-vs-detached": diagram("HEAD Names a Branch — or, When Detached, a Commit", 312, () => {
            const side = (x0, title, k) => panel(x0, 12, 336, 240, title, k) + link(x0 + 126, 176, x0 + 56, 176) + link(x0 + 196, 176, x0 + 126, 176) + commits([[x0 + 56, 176, "a"], [x0 + 126, 176, "b"], [x0 + 196, 176, "c"]]);
            let s = side(14, "ATTACHED   (git switch main)", "g") + card2(125, 48, 170, 44, "HEAD", "ref: refs/heads/main", "a") + arr(210, 96, 210, 108, "a") + pill(176, 112, 68, 24, "main", "g") + arr(210, 140, 210, 155, "g");
            s += link(290, 176, 210, 176, "g", "4 4") + commits([[290, 176, "d", "g"]]) + curve("M 248 124 C 280 124, 290 136, 290 155", "g", "4 4") + note(262, 112, "moves", "g");
            s += mid(182, 222, "git commit adds d and moves main") + mid(182, 238, "d has a name: safe", "g");
            s += side(370, "DETACHED   (git checkout 9aa7c2f)", "r") + card2(481, 48, 170, 44, "HEAD", "9aa7c2f… (a commit id)", "a") + arr(566, 96, 566, 155, "a");
            s += pill(398, 112, 68, 24, "main", "s") + arr(470, 132, 546, 164, "s") + link(646, 176, 566, 176, "r", "4 4") + commits([[646, 176, "d", "r"]]);
            return s + mid(538, 222, "git commit adds d, no branch moves") + mid(538, 238, "switch away and d has no name", "r");
        }, "Keep detached work before you leave: git switch -c rescue", "a"),
        "config-precedence": diagram("The Most Specific Config File Wins — user.email in Four Layers", 290, () => {
            const rows = [["1  system", "/etc/gitconfig", "not set", "s"], ["2  global", "~/.gitconfig", "ada@example.com (replaced)", "b"], ["3  local", ".git/config", "ada@work.example ← wins", "g"], ["4  one command", "git -c key=value", "not used here", "s"]];
            let s = "";
            rows.forEach(([scope, file, val, k], i) => {
                const y = 18 + i * 50;
                s += box(24, y, 440, 40, k, 8) + note(38, y + 17, scope, k === "s" ? "" : "w", "start", 11.2) + note(38, y + 32, file, "", "start", 9.6) + note(450, y + 25, val, k === "s" ? "" : k, "end", 10.8);
            });
            s += mid(244, 232, "Git reads from 1 to 4: a later value replaces an earlier one");
            s += arr(468, 138, 502, 138, "g") + mid(604, 100, "git config get user.email", "p") + card2(506, 112, 196, 52, "ada@work.example", "in this repository", "g");
            return s + mid(604, 186, "in every other repository:") + mid(604, 202, "ada@example.com", "b");
        }, "git config --show-origin user.email prints the file that set the value", "p"),

        "ignore-file-choice": diagram("Three Ignore Files — Choose by Who Produces the File", 314, () => {
            let s = card(250, 16, 220, 40, "is the file already tracked?", "a", 11) + arr(474, 36, 506, 36, "r") + mid(490, 27, "yes", "r") + card2(510, 12, 192, 48, "git rm --cached .env", "ignore files skip tracked files", "r");
            s += arr(360, 60, 360, 88, "g") + note(368, 78, "no", "g") + card(250, 92, 220, 40, "who produces the file?", "a", 11);
            s += seg(360, 132, 360, 154, "s") + seg(126, 154, 594, 154, "s") + arr(126, 154, 126, 184, "s") + arr(360, 154, 360, 184, "s") + arr(594, 154, 594, 184, "s");
            s += note(118, 172, "every developer", "", "end") + note(352, 172, "only my computer", "", "end") + note(586, 172, "only me, this repo", "", "end");
            s += card2(18, 188, 216, 48, ".gitignore", "node_modules/   dist/   .env", "g") + card2(252, 188, 216, 48, "~/.config/git/ignore", ".DS_Store   .idea/   *.swp", "g") + card2(486, 188, 216, 48, ".git/info/exclude", "your own scratch files", "g");
            return s + mid(126, 254, "committed and shared") + mid(360, 254, "all your repos, not shared") + mid(594, 254, "one repo, not shared");
        }, "git check-ignore -v <path> prints the file and the line that ignores a path", "p"),

        "add-p-hunks": diagram("git add -p — One Hunk Goes into the Commit, the Other Stays on Disk", 296, () => {
            let s = panel(14, 12, 236, 186, "app.py ON DISK: 2 HUNKS", "a") + panel(470, 12, 236, 186, "AFTER git add -p", "g");
            s += card2(30, 54, 204, 52, "hunk 1", "+ print(\"hello world\")", "b") + card2(30, 126, 204, 52, "hunk 2", "+ print(\"DEBUG\")", "b");
            s += mid(360, 46, "Stage this hunk?", "p") + seg(254, 80, 336, 80, "g") + pill(340, 66, 40, 28, "y", "g", 12.4) + arr(384, 80, 466, 80, "g");
            s += seg(254, 152, 336, 152, "s") + pill(340, 138, 40, 28, "n", "r", 12.4) + arr(384, 152, 466, 152, "s");
            s += card2(486, 54, 204, 52, "in the index", "print(\"hello world\")", "g") + card2(486, 126, 204, 52, "not staged", "print(\"DEBUG\") stays on disk", "s");
            return s + mid(360, 222, "s splits a big hunk into smaller ones   •   e opens the hunk in your editor") + mid(360, 240, "the next commit contains hunk 1 only", "g");
        }, "Check before you commit: git diff --staged shows exactly what goes in", "p"),

        "commit-type-version": diagram("Conventional Commits — the Type Chooses the Next Version", 292, () => {
            const rows = [["fix:", "corrects a bug", "1.4.3", "patch: last number + 1", "g"], ["feat:", "adds something", "1.5.0", "minor: middle number + 1", "g"], ["feat!:", "breaking change", "2.0.0", "major: first number + 1", "a"], ["docs:   chore:", "also refactor:  test:", "no release", "the version stays 1.4.2", "s"]];
            let s = card2(24, 92, 140, 56, "1.4.2", "version now", "b");
            rows.forEach(([type, what, ver, how, k], i) => {
                const y = 16 + i * 56;
                s += arr(168, 120, 236, y + 23, k === "s" ? "s" : "p") + card2(240, y, 190, 46, type, what, "p") + arr(434, y + 23, 486, y + 23, k) + card2(490, y, 206, 46, ver, how, k);
            });
            return s;
        }, "This is a team rule that tools read: Git itself gives these words no meaning", "p"),
        "diff-three-outputs": diagram("One File, Three Versions — What Each git diff Prints", 298, () => {
            let s = card2(30, 16, 160, 50, "HEAD", "port = 8080", "b") + card2(280, 16, 160, 50, "Index", "port = 9090", "p") + card2(530, 16, 160, 50, "Working tree", "port = 7070", "a");
            const span = (x1, x2, y, cmd, minus, plus) => seg(x1, 70, x1, y, "p") + seg(x1, y, x2, y, "p") + seg(x2, y, x2, 70, "p") + mid((x1 + x2) / 2, y + 19, cmd, "p", 11.4) + mid((x1 + x2) / 2, y + 36, minus, "r") + mid((x1 + x2) / 2, y + 51, plus, "g");
            s += span(120, 350, 92, "git diff --staged", "- port = 8080", "+ port = 9090") + span(370, 600, 92, "git diff", "- port = 9090", "+ port = 7070");
            return s + span(60, 660, 166, "git diff HEAD", "- port = 8080", "+ port = 7070") + note(24, 240, "staged, then edited again:") + note(696, 240, "status shows MM config.txt", "", "end");
        }, "Everything is staged? Then git diff prints nothing: use git diff --staged", "p"),

        "log-walk-from-head": diagram("git log Starts at HEAD and Follows the Parents", 280, () => {
            let s = pill(346, 22, 108, 24, "HEAD → main", "a") + arr(400, 50, 400, 76, "a") + pill(540, 22, 108, 24, "feat/health", "s") + arr(594, 50, 594, 76, "s");
            s += card2(24, 80, 128, 46, "e954914", "init", "g") + card2(180, 80, 128, 46, "ee85ed2", "feat: port 9090", "g") + card2(336, 80, 128, 46, "6ee98bc", "revert", "g") + card2(530, 80, 128, 46, "9dc5fe9", "feat: health", "s");
            s += arr(176, 103, 156, 103, "s") + arr(332, 103, 312, 103, "s") + arr(526, 103, 468, 103, "s");
            s += arr(400, 152, 68, 152, "a") + mid(400, 146, "1", "a") + mid(244, 146, "2", "a") + mid(88, 146, "3", "a");
            s += mid(244, 176, "git log prints these three, newest first", "g") + mid(244, 194, "each commit names its parent: Git can only walk back");
            return s + mid(594, 150, "not reachable from HEAD", "") + mid(594, 168, "shown only with --all", "w") + mid(594, 198, "6ee98bc does not know", "", 9.8) + mid(594, 212, "that it has a child", "", 9.8);
        }, "git log lists what HEAD can reach  •  git log --all starts at every branch and tag", "a"),

        "reset-reach": diagram("git reset — Each Mode Reaches One Tree Further", 304, () => {
            let s = card(190, 16, 150, 34, "HEAD + branch", "b", 11) + card(360, 16, 150, 34, "Index", "p", 11) + card(530, 16, 150, 34, "Working tree", "a", 11);
            const rows = [["--soft", "", 150, "g", ["moved back", "still staged", "untouched"]], ["--mixed", "the default", 320, "a", ["moved back", "reset", "untouched"]], ["--hard", "", 490, "r", ["moved back", "reset", "overwritten"]]];
            rows.forEach(([mode, sub, w, k, cellsText], i) => {
                const y = 70 + i * 54;
                s += note(24, y + (sub ? 19 : 25), mode, "w", "start", 12) + (sub ? note(24, y + 34, sub, "", "start", 9.6) : "") + box(190, y, w, 40, k, 8);
                cellsText.forEach((t, c) => { s += mid(265 + c * 170, y + 25, t, 190 + c * 170 < 190 + w ? "w" : ""); });
            });
            return s + mid(435, 244, "the undone commits stay in the reflog in all three modes");
        }, "--hard is the only mode that can destroy work that was never committed", "r"),

        "conflict-only-when-both": diagram("Three-Way Merge — Git Stops Only When Both Sides Changed the Line", 276, () => {
            let s = mid(215, 24, "base") + mid(345, 24, "ours (main)", "g") + mid(475, 24, "theirs (feat)", "a") + mid(634, 24, "result");
            const rows = [["only we changed it", ["8080", "4000", "8080"], ["s", "g", "s"], "port = 4000", "takes ours", "g"], ["only they changed it", ["8080", "8080", "3000"], ["s", "s", "a"], "port = 3000", "takes theirs", "g"], ["both changed it", ["8080", "4000", "3000"], ["s", "g", "a"], "CONFLICT", "you decide", "r"]];
            rows.forEach(([cap, vals, ks, res, how, k], i) => {
                const y = 36 + i * 56;
                s += note(18, y + 27, cap, k === "r" ? "r" : "", "start", 10.2);
                vals.forEach((v, c) => { s += card(156 + c * 130, y, 118, 44, "port = " + v, ks[c], 10.8); });
                s += arr(540, y + 22, 562, y + 22, k) + card2(566, y, 136, 44, res, how, k);
            });
            return s + mid(360, 222, "Git compares each side with the base: the side that did not change gives way");
        }, "Changes in different places merge by themselves  •  The same or neighbouring lines do not", "p"),

        "conflict-lifecycle": diagram("A Conflict Is a Paused Merge — Finish It or Cancel It", 290, () => {
            let s = card2(18, 96, 132, 54, "clean", "on main", "b") + card2(202, 96, 132, 54, "MERGING", "UU config.txt", "r") + card2(386, 96, 132, 54, "resolved", "staged, no markers", "a") + card2(570, 96, 132, 54, "merge commit", "two parents", "g");
            s += arr(154, 123, 198, 123, "r") + arr(338, 123, 382, 123, "a") + arr(522, 123, 566, 123, "g");
            s += mid(176, 66, "git merge", "w") + mid(176, 82, "feat/port-a", "w") + mid(360, 66, "edit the file,", "w") + mid(360, 82, "git add config.txt", "w") + mid(544, 82, "git commit", "w");
            s += curve("M 268 154 C 268 200, 84 200, 84 154", "s", "5 4") + mid(176, 208, "git merge --abort", "w") + mid(176, 224, "back to the state before the merge");
            return s + mid(544, 190, "run the tests before git commit:", "a") + mid(544, 206, "a merge without markers") + mid(544, 222, "can still break the build");
        }, "While the merge is paused, git add means only: this file is resolved", "p"),

        "merge-vs-rebase-result": diagram("Same Start — Merge Keeps Your Commits, Rebase Copies Them", 306, () => {
            let s = panel(14, 12, 336, 234, "git merge main   (on feat)", "b") + panel(370, 12, 336, 234, "git rebase main   (on feat)", "p");
            s += link(124, 150, 54, 150) + link(194, 150, 124, 150) + link(124, 80, 54, 150) + link(194, 80, 124, 80) + link(280, 115, 194, 80, "g") + link(280, 115, 194, 150, "g");
            s += commits([[54, 150, "a"], [124, 150, "b"], [194, 150, "c"], [124, 80, "x"], [194, 80, "y"], [280, 115, "M", "g"]]) + mid(194, 184, "main", "") + note(304, 119, "feat", "g");
            s += mid(182, 214, "x and y keep their hashes", "w") + mid(182, 232, "one new commit M with two parents");
            s += link(465, 150, 410, 150) + link(520, 150, 465, 150) + link(590, 150, 520, 150, "g") + link(660, 150, 590, 150, "g") + link(465, 80, 410, 150) + link(520, 80, 465, 80);
            s += commits([[410, 150, "a"], [465, 150, "b"], [520, 150, "c"], [590, 150, "x'", "g"], [660, 150, "y'", "g"], [465, 80, "x", "s"], [520, 80, "y", "s"]]) + mid(520, 184, "main", "") + mid(660, 184, "feat", "g") + note(546, 84, "old x, y: left behind", "");
            return s + mid(538, 214, "x' and y' are new commits, new hashes", "w") + mid(538, 232, "a straight line, no merge commit");
        }, "Rebase only commits that nobody else has  •  Merge is always safe for shared commits", "a"),
    };

    /* Node: export for check-diagrams.js. Browser: fill the placeholders. */
    if (typeof document === "undefined") {
        module.exports = DIAGRAMS;
        return;
    }
    document.querySelectorAll(".cs-diagram[data-cs-diagram]").forEach((el) => {
        const spec = DIAGRAMS[el.dataset.csDiagram];
        if (!spec) return console.error(`Unknown diagram: ${el.dataset.csDiagram}`);
        el.innerHTML = `<div class="cs-diagram-title">${esc(spec.title)}</div><div class="cs-diagram-stage">${spec.render()}</div>`;
    });
})();
