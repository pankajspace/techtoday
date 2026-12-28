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
