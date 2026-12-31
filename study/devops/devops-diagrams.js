/* ==========================================================================
   DevOps Course - whiteboard SVG diagrams
   Fills every <div class="cs-diagram" data-cs-diagram="key"></div>.
   Same visual language as study/dsa/dsa-my-diagrams.js. No dependencies.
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

    /* ==== Diagrams, in course order. Every number here also appears in the text beside it. */
    const DIAGRAMS = {
        "dora-five-deploys": diagram("Five Deploys, Five Numbers: How Each DORA Metric Is Counted", 300, () => {
            const deploys = [["d1", "lead 35 min", "b"], ["d2 failed", "lead 50, repair 18", "r"], ["d3 hotfix", "lead 12, unplanned", "a"], ["d4", "lead 40 min", "b"], ["d5", "lead 30 min", "b"]];
            let s = deploys.map(([l, sub, k], i) => card2(22 + i * 138, 14, 124, 48, l, sub, k)).join("");
            s += panel(14, 78, 424, 166, "THROUGHPUT: HOW MUCH GETS THROUGH", "b") + panel(452, 78, 254, 166, "INSTABILITY: HOW OFTEN IT FAILS", "r");
            [["change lead time", "median 35 min"], ["deploy frequency", "5 in this sample"], ["recovery time", "18 min, from d2"]].forEach(([l, sub], i) => { s += card2(26 + i * 136, 120, 128, 50, l, sub, "g"); });
            s += card2(464, 120, 110, 50, "fail rate", "1 of 5 = 20%", "r") + card2(584, 120, 110, 50, "rework rate", "1 of 5 = 20%", "a");
            s += mid(226, 198, "lead times sorted: 12, 30, 35, 40, 50") + mid(226, 216, "the middle one, 35, is the median", "g");
            return s + mid(579, 198, "d2 needed a repair", "r") + mid(579, 216, "d3 exists only because of d2", "a");
        }, "Read the five together: one number alone can improve while nothing real improves", "p"),

        "branch-age": diagram("Merge Pain Grows With Branch Age: Three Weeks Apart vs One Day Apart", 280, () => {
            const row = (x, ks) => Object.fromEntries(ks.map((k, i) => ["m" + i, [x + i * 52, 78, String(i + 1), k]]));
            const chain = [0, 1, 2, 3, 4].map((i) => ["m" + i, "m" + (i + 1), "s"]);
            let s = panel(14, 12, 336, 212, "ONE BRANCH, OPEN FOR 3 WEEKS", "r") + note(28, 50, "main") + note(28, 154, "feature") + mid(312, 50, "merge day", "r");
            s += net({ ...row(52, ["b", "b", "b", "b", "b", "r"]), f0: [130, 150, "a", "a"], f1: [182, 150, "b", "a"], f2: [234, 150, "c", "a"], f3: [286, 150, "d", "a"] },
                [...chain, ["m0", "f0", "a"], ["f0", "f1", "a"], ["f1", "f2", "a"], ["f2", "f3", "a"], ["f3", "m5", "r"]], true, 13);
            s += mid(182, 192, "4 changes on each side, never run together", "r") + mid(182, 210, "the text merges, the behaviour can break");
            s += panel(370, 12, 336, 212, "SMALL BRANCHES, MERGED WITHIN A DAY", "g") + note(384, 50, "main") + note(384, 142, "PR");
            s += net({ ...row(408, ["b", "g", "b", "g", "b", "g"]), a: [434, 138, "a", "a"], b: [538, 138, "b", "a"], c: [642, 138, "c", "a"] },
                [...chain, ["m0", "a", "a"], ["a", "m1", "g"], ["m2", "b", "a"], ["b", "m3", "g"], ["m4", "c", "a"], ["c", "m5", "g"]], true, 13);
            return s + mid(538, 192, "each branch: 1 small change, merged that day", "g") + mid(538, 210, "CI tests the real, combined main each time");
        }, "Merge small pull requests into main every day; hide unfinished work behind a feature flag", "g"),

        "one-digest-promoted": diagram("One Image Digest Goes to Dev, Staging and Prod: Only the Config Differs", 284, () => {
            let s = card2(14, 82, 108, 46, "commit", "9f4c2a1", "b") + arr(124, 105, 146, 105, "b") + card2(150, 82, 112, 46, "CI build", "runs once", "p") + arr(264, 105, 286, 105, "p") + card2(290, 82, 136, 46, "image", "sha256:7d3e…", "a");
            s += arr(68, 130, 146, 180, "r", "5 4") + card2(150, 164, 152, 46, "rebuild for prod", "new, untested bytes", "r") + note(312, 184, "never do this", "r");
            [["dev", "same digest", "b", "dev-db"], ["staging", "tested here", "b", "staging-db"], ["prod", "same bytes", "g", "prod-db"]].forEach(([l, sub, k, db], i) => {
                const y = 38 + i * 62;
                s += arr(428, 105, 474, y + 22, "a") + card2(478, y, 100, 44, l, sub, k) + arr(606, y + 22, 582, y + 22, "p") + pill(608, y + 7, 98, 30, db, "p", 10);
            });
            return s + mid(657, 26, "config, injected", "p", 9.4);
        }, "Promote the digest, never rebuild: production runs the exact bytes that staging tested", "g"),

        "lockfile-same-tree": diagram("^1.3.0 Can Install a Different Version Each Day; the Lockfile Installs One", 280, () => {
            const side = (x, title, k, cmd, rows, last) => panel(x, 12, 336, 212, title, k) + rows.map(([who, v, c], i) => {
                const y = 50 + i * 44;
                return note(x + 14, y + 20, who) + arr(x + 122, y + 16, x + 226, y + 16, c) + mid(x + 172, y + 9, cmd, c, 9.4) + card(x + 230, y, 92, 32, v, c);
            }).join("") + mid(x + 168, 204, last, k);
            return side(14, "ONLY package.json: left-pad ^1.3.0", "r", "npm install", [["Mon  laptop", "1.3.0", "b"], ["Thu  CI", "1.3.1", "r"], ["Fri  teammate", "1.3.2", "r"]], "three installs, three different trees") +
                side(370, "WITH package-lock.json: 1.3.0 + HASH", "g", "npm ci", [["Mon  laptop", "1.3.0", "g"], ["Thu  CI", "1.3.0", "g"], ["Fri  teammate", "1.3.0", "g"]], "same version every time, hash checked");
        }, "Commit the lockfile and install with npm ci: every machine gets the same dependency tree", "g"),

        "cooldown-window": diagram("A 7-Day Cool-Down Never Installs a Version That Was Removed After Hours", 262, () => {
            const X = (d) => 160 + d * 60;
            let s = seg(X(0), 30, X(0), 186, "r", "4 4") + mid(X(0), 22, "1.3.1 published", "r") + seg(X(7), 30, X(7), 186, "g", "4 4") + mid(X(7), 22, "7 days old", "g");
            s += note(148, 61, "registry", "", "end") + box(X(0), 44, 14, 26, "r", 3) + note(X(0) + 24, 61, "malicious, found and removed within hours", "r");
            s += note(148, 107, "no cool-down", "", "end") + box(X(0), 90, 14, 26, "r", 3) + note(X(0) + 24, 107, "upgraded on day 0: tokens stolen", "r");
            s += note(148, 153, "min-release-age=7", "", "end") + box(X(0), 136, X(7) - X(0), 26, "g", 3) + mid(X(3.5), 153, "too young: keeps installing 1.3.0", "g") + note(X(7) + 8, 153, "1.3.1 gone", "g");
            [0, 1, 2, 3, 4, 5, 6, 7].forEach((d) => { s += mid(X(d), 202, "day " + d); });
            return s;
        }, "Waiting costs nothing: most bad versions are caught while you still use the old one", "g"),

        "vm-vs-container": diagram("A VM Brings Its Own Kernel, a Container Borrows the Host's", 300, () => {
            let s = panel(14, 12, 336, 232, "TWO VIRTUAL MACHINES", "a") + card(26, 208, 312, 26, "hardware", "s") + card(26, 174, 312, 26, "hypervisor", "p");
            [26, 188].forEach((x, i) => { s += card(x, 126, 150, 40, "guest kernel", "a") + card(x, 88, 150, 30, "libraries", "b") + card(x, 50, 150, 30, "app " + (i ? "B" : "A"), "g"); });
            s += panel(370, 12, 336, 232, "THREE CONTAINERS", "g") + card(382, 208, 312, 26, "hardware", "s") + card(382, 174, 312, 26, "one host kernel", "a") + card(382, 140, 312, 26, "namespaces + cgroups", "p");
            ["A", "B", "C"].forEach((n, i) => { s += card(382 + i * 107, 95, 98, 34, "libraries", "b") + card(382 + i * 107, 50, 98, 34, "app " + n, "g"); });
            return s;
        }, "VM: stronger wall, a kernel to boot  •  Container: starts in under a second, shares the kernel"),

        "namespaces-vs-cgroups": diagram("One Process, Two Fences: Namespaces Limit What It Sees, cgroups What It Uses", 270, () => {
            const list = (x, rows, k) => rows.map((t, i) => pill(x, 50 + i * 38, 226, 30, t, k)).join("");
            return panel(14, 12, 250, 202, "NAMESPACES: WHAT IT SEES", "b") + list(26, ["pid: only itself, as PID 1", "mnt: its own root folder /", "net: its own IP and ports", "uts: its own hostname"], "b") +
                card2(286, 84, 148, 56, "nginx", "a normal host process", "a") + arr(266, 112, 282, 112, "b") + arr(454, 112, 438, 112, "p") +
                panel(456, 12, 250, 202, "CGROUPS: WHAT IT MAY USE", "p") + list(468, ["memory: at most 256 MiB", "cpu: a capped share", "pids: a capped number"], "p") +
                mid(581, 180, "counted and enforced", "p") + mid(581, 195, "by the host kernel", "p");
        }, "No second kernel: the host kernel hides things from this process and counts what it uses"),

        "layer-order": diagram("One Changed Source File: the Wrong Order Repeats the Install", 290, () => {
            const side = (x, title, k, rows) => panel(x, 12, 336, 222, title, k) + rows.map(([line, what, c], i) =>
                card(x + 14, 50 + i * 36, 186, 28, line, c, 10.6) + note(x + 210, 68 + i * 36, what, c === "s" ? "" : c)).join("");
            return side(14, "SOURCE COPIED FIRST", "r", [["FROM node:26-alpine", "cached", "s"], ["COPY . .", "changed", "a"], ["RUN npm ci", "runs again", "r"], ["RUN npm run build", "runs again", "r"]]) +
                side(370, "DEPENDENCIES COPIED FIRST", "g", [["FROM node:26-alpine", "cached", "s"], ["COPY package*.json ./", "cached", "s"], ["RUN npm ci", "cached", "g"], ["COPY src/ ./src/", "changed", "a"], ["RUN npm run build", "runs again", "a"]]);
        }, "The first changed line invalidates every line below it: what changes often goes last", "p"),

        "shared-image-layers": diagram("docker rm Deletes One Thin Writable Layer; the Image Below Is Untouched", 246, () => {
            let s = note(18, 42, "writable layer", "a") + note(18, 56, "one per container") + note(18, 126, "image layers", "b") + note(18, 140, "read-only");
            s += card(160, 26, 194, 36, "A: removed by docker rm", "r", 11) + card(366, 26, 194, 36, "B: its own new files", "a", 11);
            ["COPY src/ ./src/", "RUN pip install", "FROM python:3.14-slim"].forEach((t, i) => { s += card(160, 80 + i * 36, 400, 30, t, "b", 11); });
            return s + note(574, 42, "private, dies with", "r") + note(574, 56, "its container", "r") + note(574, 126, "shared by A and B,", "g") + note(574, 140, "never modified", "g");
        }, "Each COPY, ADD or RUN adds a read-only layer; a container adds one writable layer on top"),

        "two-stage-copy": diagram("Only What COPY --from Carries Across Reaches the Final Image", 292, () => {
            const rows = (x, list) => list.map(([t, k], i) => card(x, 50 + i * 36, 272, 28, t, k, 10.8)).join("");
            let s = panel(14, 12, 300, 224, "STAGE builder: THROWN AWAY", "s") + rows(28, [["TypeScript compiler, devDependencies", "s"], ["src/, tsconfig.json", "s"], ["dist/", "a"], ["node_modules, pruned", "a"], ["package.json", "a"]]);
            s += panel(406, 12, 300, 224, "STAGE runtime: SHIPPED, 258 MB", "g") + rows(420, [["node:26-alpine, a fresh base", "b"], ["USER node, no compiler, no token", "b"], ["dist/", "g"], ["node_modules", "g"], ["package.json", "g"]]);
            [2, 3, 4].forEach((i) => { s += arr(304, 64 + i * 36, 416, 64 + i * 36, "a"); });
            return s + mid(360, 62, "stays behind", "", 9.4) + mid(360, 106, "COPY", "a", 9.4) + mid(360, 118, "--from=builder", "a", 9.4);
        }, "Build tools and sources stay in the builder stage: the final image never contains them", "g"),

        "arg-vs-secret-mount": diagram("ARG NPM_TOKEN Stays in the Image History; a Secret Mount Leaves No Trace", 286, () => {
            const side = (x, title, k, steps) => panel(x, 12, 336, 218, title, k) + steps.map(([l, sub, c], i) =>
                card2(x + 18, 46 + i * 60, 300, 44, l, sub, c) + (i ? arr(x + 168, 32 + i * 60, x + 168, 42 + i * 60, c) : "")).join("");
            return side(14, "TOKEN AS A BUILD ARGUMENT", "r", [["docker build --build-arg NPM_TOKEN=…", "the token becomes part of the build", "a"], ["RUN npm ci", "runs with NPM_TOKEN set", "p"], ["docker history --no-trunc", "prints NPM_TOKEN=… in clear text", "r"]]) +
                side(370, "TOKEN AS A SECRET MOUNT", "g", [["docker build --secret id=npmrc", "the file stays on the build machine", "a"], ["RUN --mount=type=secret npm ci", "readable only during this one step", "p"], ["final image and its history", "no token anywhere", "g"]]);
        }, "ARG and ENV are stored with the image. Only --mount=type=secret is gone after the step", "g"),

        "runtime-base-sizes": diagram("Four Runtime Bases for Node 26: From 1.8 GB Down to 248 MB", 262, () => {
            const rows = [["node:26", 1800, "1.8 GB: build stage only", "r"], ["node:26-slim", 360, "360 MB: Debian without build tools, the safe default", "a"], ["node:26-alpine", 253, "253 MB: small, but musl instead of glibc", "b"], ["distroless nodejs26", 248, "248 MB: no shell, fewest packages to patch", "g"]];
            return note(18, 30, "last FROM line") + note(176, 30, "size on disk, drawn to scale") + rows.map(([l, mb, t, k], i) => {
                const y = 44 + i * 40, w = mb * 0.15;
                return note(18, y + 19, l, k) + box(176, y, w, 28, k, 5) + note(176 + w + 10, y + 18, t, k);
            }).join("");
        }, "Below slim the gain is fewer packages to patch, not megabytes. Pin the base by digest", "p"),

        "port-path": diagram("A Published Port Reaches eth0, Never the Container's Loopback", 270, () => {
            let s = card2(14, 92, 116, 46, "curl", "localhost:8080", "b") + arr(132, 115, 174, 115, "b");
            s += card2(178, 92, 124, 46, "Docker host", "port 8080", "p") + mid(342, 104, "forward", "p");
            s += panel(382, 12, 324, 200, "CONTAINER, OWN NETWORK", "s") + card2(394, 92, 104, 46, "eth0", "172.17.0.2", "a") + arr(304, 115, 390, 115, "p");
            s += arr(500, 104, 556, 78, "g") + card2(560, 50, 134, 46, "0.0.0.0:8000", "answers", "g");
            s += arr(500, 126, 556, 158, "r", "5 4") + card2(560, 142, 134, 46, "127.0.0.1:8000", "nobody on eth0", "r");
            return s + note(424, 172, "connection", "r") + note(424, 186, "reset", "r");
        }, "-p 8080:8000 delivers to eth0: a server bound to 127.0.0.1 never sees the request"),

        "volume-lifetimes": diagram("After docker rm, Only Data Outside the Writable Layer Is Still There", 240, () => {
            const xs = [176, 358, 540];
            const rows = [["writable layer", ["10,000 rows", "b"], ["deleted", "r"], ["starts empty", "r"]], ["named volume", ["10,000 rows", "b"], ["kept by Docker", "g"], ["10,000 rows", "g"]], ["bind mount", ["./src files", "b"], ["kept on the host", "g"], ["./src files", "g"]]];
            return ["container runs", "docker rm", "new container"].map((h, i) => mid(xs[i] + 80, 30, h, i === 1 ? "a" : "")).join("") +
                rows.map(([l, ...cs], r) => note(18, 65 + r * 46, l, "w") + cs.map(([t, k], i) => card(xs[i], 44 + r * 46, 160, 32, t, k, 11) + (i ? arr(xs[i] - 20, 60 + r * 46, xs[i] - 4, 60 + r * 46, "s") : "")).join("")).join("");
        }, "Databases and uploads go in a named volume; a bind mount is for source code in development", "g"),

        "compose-network": diagram("Compose: One Port Is Published, Everything Else Is Reached by Service Name", 280, () => {
            let s = panel(200, 12, 506, 212, "ONE PRIVATE NETWORK WITH ITS OWN DNS", "s") + card2(14, 96, 124, 46, "browser", "localhost:8000", "b") + arr(140, 119, 214, 119, "a") + mid(169, 109, "8000:8000", "a", 9.4);
            s += card2(218, 96, 124, 46, "api", "listens on :8000", "a") + mid(280, 162, "the only", "a", 9.4) + mid(280, 175, "published port", "a", 9.4);
            s += arr(344, 108, 448, 74, "g") + mid(374, 76, "db:5432", "g") + card2(452, 50, 124, 46, "db", "postgres:18-alpine", "b") + arr(578, 73, 596, 73, "s") + card2(600, 50, 94, 46, "pgdata", "volume", "g");
            s += arr(344, 130, 448, 166, "g") + mid(376, 172, "cache:6379", "g") + card2(452, 144, 124, 46, "cache", "redis:8-alpine", "b");
            return s + note(592, 162, "not published,", "", "start", 9.4) + note(592, 175, "reached by name", "", "start", 9.4);
        }, "Inside the network use the service name and the real port: db:5432, never localhost"),

        "stop-timeline": diagram("docker stop: 0.2 Seconds With a Handler, 10 Seconds Without", 262, () => {
            const X = (t) => 160 + t * 48;
            let s = seg(X(0), 30, X(0), 186, "a", "4 4") + mid(X(0), 22, "SIGTERM", "a") + seg(X(10), 30, X(10), 186, "r", "4 4") + mid(X(10), 22, "SIGKILL", "r");
            s += note(148, 60, "handler in code", "", "end") + box(X(0), 44, 12, 26, "g", 3) + note(X(0) + 22, 61, "0.2 s   drained, exit 0", "g");
            s += note(148, 106, "no handler", "", "end") + box(X(0), 90, 480, 26, "r", 3) + mid(X(5), 107, "PID 1 ignores the signal and keeps serving", "r") + note(X(10) + 6, 107, "137", "r");
            s += note(148, 152, "docker run --init", "", "end") + box(X(0), 136, 12, 26, "b", 3) + note(X(0) + 22, 153, "0.2 s   stopped at once, open requests lost, exit 143", "b");
            [0, 2, 4, 6, 8, 10].forEach((t) => { s += mid(X(t), 202, t + " s"); });
            return s;
        }, "For PID 1 the kernel drops signals without a handler: the handler makes the difference", "g"),

        "pid1-shell-vs-exec": diagram("Shell Form Puts /bin/sh in Front of Your App, and SIGTERM Stops There", 280, () => {
            const side = (x, title, k, pid1, sub1, k1) => panel(x, 12, 336, 212, title, k) + card(x + 14, 56, 106, 40, "docker stop", "b") + arr(x + 122, 76, x + 172, 76, "a") + mid(x + 147, 66, "SIGTERM", "a", 9.4) + card2(x + 176, 52, 146, 48, pid1, sub1, k1);
            let s = side(14, "SHELL FORM: CMD node server.js", "r", "PID 1  /bin/sh -c", "does not pass it on", "r");
            s += arr(263, 102, 263, 134, "s", "4 4") + card2(190, 138, 146, 48, "PID 7  node", "hears nothing", "s") + note(28, 158, "10 s later:", "r") + note(28, 173, "SIGKILL, exit 137", "r") + mid(182, 210, "open requests are cut off", "r");
            s += side(370, 'EXEC FORM: CMD ["node","server.js"]', "g", "PID 1  node", "its handler runs", "a");
            return s + arr(619, 102, 619, 134, "g") + card2(546, 138, 146, 48, "exit 0", "after 0.2 s", "g") + note(384, 158, "stops accepting,", "g") + note(384, 173, "finishes requests", "g") + mid(538, 210, "no request is lost", "g");
        }, "Exec form makes your app PID 1; the SIGTERM handler in your code does the rest", "p"),

        "reconcile-loop": diagram("A Controller Repeats One Comparison: spec Says 3, status Says 2, Create 1", 280, () => {
            let s = card2(30, 40, 160, 50, "spec.replicas: 3", "what you wrote", "b") + mid(110, 108, "kubectl apply changes this", "b", 9.4) + arr(192, 65, 262, 65, "b");
            s += card2(266, 40, 188, 50, "controller compares", "3 wanted - 2 ready = 1", "p") + arr(528, 65, 458, 65, "a") + card2(530, 40, 160, 50, "status: 2 ready", "what exists now", "a");
            s += arr(360, 92, 360, 134, "p") + card2(266, 138, 188, 50, "creates 1 Pod", "closes the gap", "g") + curve("M456 163 Q610 163 610 96", "g") + note(476, 186, "status becomes 3 ready", "g");
            return s + mid(360, 214, "next round: 3 wanted - 3 ready = 0, nothing to do") + note(30, 163, "watch, compare, act,") + note(30, 178, "write status: forever");
        }, "Debug the way the controller works: compare spec with status, then read the events", "p"),

        "ownership-chain": diagram("One kubectl apply: Six Steps, and Each Has One Owner", 246, () => {
            const cols = [["Deployment", "3 replicas", "b", "you", "write it"], ["ReplicaSet", "wants 3 Pods", "b", "Deployment", "controller"], ["3 Pods", "no node yet", "a", "ReplicaSet", "controller"],
                ["3 Pods", "node chosen", "a", "Scheduler", "picks nodes"], ["Containers", "running", "a", "kubelet", "starts them"], ["Endpoints", "Ready Pods", "g", "EndpointSlice", "controller"]];
            return cols.map(([obj, sub, k, who, what], i) => {
                const x = 14 + i * 118;
                return card2(x, 44, 102, 50, obj, sub, k) + (i ? arr(x - 15, 69, x - 4, 69, "s") : "") + arr(x + 51, 132, x + 51, 98, "p") + box(x, 134, 102, 46, "p", 7, 1.4) + txt(x + 51, 153, who, C.text, 10.4) + txt(x + 51, 169, what, P.p[0], 9.4);
            }).join("") + note(14, 30, "WHAT EXISTS NOW") + note(706, 30, "WHO DOES IT: ROW BELOW", "p", "end");
        }, "The apply returns after step 1: everything else happens later and can fail later"),

        "requests-limits": diagram("The Scheduler Looks at Requests, the Kernel at Limits", 236, () => {
            const X = (m) => 40 + m * 1.05;
            let s = card(X(0), 78, 268.8, 44, "request: reserved on the node", "g", 11) + card(X(256), 78, 268.8, 44, "borrowed: evicted first", "a", 11) + box(X(512), 78, 128, 44, "r") + txt(X(512) + 64, 97, "OOM kill", C.text, 11) + txt(X(512) + 64, 112, "exit 137", P.r[0], 9.4);
            s += mid(X(0) + 10, 142, "0") + mid(X(256), 142, "request 256 MiB", "g") + mid(X(512), 142, "limit 512 MiB", "r");
            return s + arr(X(310), 42, X(310), 74, "b") + mid(X(310), 32, "usage now: 310 MiB", "b") + mid(360, 170, "memory of one container");
        }, "CPU is different: above the limit a container is slowed down, never killed", "p"),

        "gateway-roles": diagram("From the Internet to a Pod With the Gateway API", 262, () => {
            let s = card2(14, 96, 106, 46, "Client", "api.acme.com", "b") + arr(122, 119, 148, 119, "b");
            s += panel(138, 14, 150, 194, "PLATFORM TEAM", "a") + card2(152, 96, 122, 46, "Gateway", ":443 + TLS", "a") + arr(276, 119, 312, 119, "a");
            s += panel(302, 14, 404, 194, "APP TEAM, NAMESPACE PROD", "g") + card2(316, 96, 116, 46, "HTTPRoute", "path /orders", "p") + arr(434, 119, 456, 119, "p") + card2(460, 96, 108, 46, "orders-api", "Service :80", "b");
            s += arr(570, 108, 600, 74, "g") + arr(570, 119, 600, 119, "g");
            return s + card(604, 58, 90, 30, "Pod ready", "g", 10.6) + card(604, 104, 90, 30, "Pod ready", "g", 10.6) + card(604, 150, 90, 30, "not ready", "s", 10.6) + mid(649, 195, "gets no traffic", "", 9.4);
        }, "Each team changes only its own object: no shared Ingress file with fifty annotations", "g"),

        "overlay-layers": diagram("OverlayFS: Four Layers Look Like One Disk", 304, () => {
            const rows = [["what the app sees", 16, ["config.json v2", "server", ""], ["g", "g", "s"]], ["writable layer", 74, ["config.json v2", "", "whiteout"], ["a", "s", "r"]], ["image layer 3", 118, ["", "server  15 MB", ""], ["s", "b", "s"]],
                ["image layer 2", 162, ["", "", "archive.tar 200 MB"], ["s", "s", "b"]], ["image layer 1", 206, ["config.json v1", "", ""], ["b", "s", "s"]]];
            return rows.map(([name, y, files, ks]) => note(18, y + 21, name, y < 60 ? "g" : y < 100 ? "a" : "") + files.map((f, i) => f ? card(170 + i * 182, y, 168, 34, f, ks[i], 11) : i === 0 ? "" : seg(170 + i * 182 + 66, y + 17, 170 + i * 182 + 102, y + 17, "s", "3 4")).join("")).join("") +
                seg(18, 62, 702, 62, "s", "4 4") + arr(254, 204, 254, 112, "a", "5 4") + note(262, 182, "copied up on", "a", "start", 9.4) + note(262, 194, "first write", "a", "start", 9.4);
        }, "Deleting hides a file: the 200 MB stay in layer 2 and are pushed and pulled every time", "r"),

        "cfs-throttle": diagram("Four Threads Use Up the CPU Quota in 12.5 ms, Then Everybody Waits", 252, () => {
            const X = (ms) => 128 + ms * 2.8;
            let s = "";
            [0, 1, 2, 3].forEach((i) => {
                const y = 46 + i * 32;
                s += note(18, y + 17, "thread " + (i + 1));
                [0, 100].forEach((p) => { s += pill(X(p), y, 35, 24, "run", "g", 9.4) + box(X(p + 12.5), y, 245, 24, "r", 4) + (i === 1 ? mid(X(p + 56), y + 16, "frozen for 87.5 ms", "r") : ""); });
            });
            [[0, "0"], [12.5, "12.5"], [100, "100 ms"], [112.5, ""], [200, "200 ms"]].forEach(([t, l]) => { s += l ? mid(X(t) + (t === 0 ? 0 : t === 12.5 ? 8 : 0), 190, l) : ""; });
            return s + note(128, 32, "limit 500m = 50 ms of CPU time in each period of 100 ms", "p");
        }, "4 threads × 12.5 ms = 50 ms: the average looks low, but one request waits 87.5 ms", "r"),

        "termination-race": diagram("Deleting a Pod Starts Two Paths at the Same Time", 274, () => {
            const X = (t) => 142 + t * 46;
            let s = note(18, 57, "network") + pill(X(0), 40, 136, 28, "removing address", "a", 9.8) + pill(X(3), 40, 412, 28, "no new requests arrive", "g");
            s += note(18, 109, "with preStop") + pill(X(0), 92, 228, 28, "sleep 5 s, still serving", "p") + pill(X(5), 92, 274, 28, "drain open requests", "g") + note(X(11) + 6, 110, "exit 0", "g", "start", 9.4);
            s += note(18, 161, "without") + pill(X(0), 144, 136, 28, "new ones fail: 502", "r", 9.8) + pill(X(3), 144, 136, 28, "drain", "s");
            [[0, "0 s"], [3, "3 s"], [5, "5 s: SIGTERM"], [11, "11 s"]].forEach(([t, l]) => { s += mid(X(t), 200, l) + seg(X(t), 180, X(t), 188); });
            return s + mid(X(0) + 60, 28, "kubectl delete, rollout, drain", "b");
        }, "The pause must be longer than the time the network needs: then no request meets a closed door", "g"),

        "grpc-l4-l7": diagram("gRPC Uses One Connection: Balance the Calls, Not the Connections", 274, () => {
            const side = (x, title, k, mName, mSub, share, ks) => {
                let s = panel(x, 12, 336, 200, title, k) + card2(x + 12, 98, 88, 46, "client", "4,000 calls", "b") + arr(x + 102, 121, x + 124, 121, "b") + card2(x + 128, 98, 90, 46, mName, mSub, "p");
                share.forEach((p, i) => { const y = 50 + i * 40; s += (p ? arr(x + 220, 121, x + 248, y + 15, ks) : "") + card(x + 252, y, 74, 30, p || "idle", p ? ks : "s", 11); });
                return s;
            };
            return side(14, "SERVICE (CLUSTERIP), LAYER 4", "r", "ClusterIP", "connections", ["4,000", "", "", ""], "r") + side(370, "PROXY OR CLIENT, LAYER 7", "g", "L7 proxy", "single calls", ["1,000", "1,000", "1,000", "1,000"], "g");
        }, "Scaling from 1 to 4 Pods changes nothing on the left: the old connection stays where it is", "p"),

        "retry-amplification": diagram("Three Retries on Three Layers: 1 Request Becomes 64", 244, () => {
            const rows = [["web → orders", 4, "a"], ["orders → pricing", 16, "a"], ["pricing → database", 64, "r"]];
            return note(18, 32, "The database is down. Every layer tries once and then retries 3 times.") + rows.map(([l, n, k], i) => {
                const y = 52 + i * 44, w = n * 7.6;
                return note(18, y + 19, l) + box(168, y, w, 28, k, 5) + (n === 64 ? mid(168 + w / 2, y + 18, "4 × 4 × 4 = 64 calls", k) : note(168 + w + 10, y + 18, n + " calls", k));
            }).join("");
        }, "Retry on one layer only, with backoff and a limit on the total number of retries", "g"),

        "oidc-exchange": diagram("OIDC: Cloud Access Without a Stored Key", 304, () => {
            const J = 100, G = 350, A = 612;
            let s = [[J, "Workflow job", "b"], [G, "GitHub OIDC", "a"], [A, "Cloud IAM", "p"]].map(([x, l, k]) => card(x - 66, 12, 132, 30, l, k) + (x === A ? seg(x, 44, x, 156, "s", "4 5") + seg(x, 202, x, 246, "s", "4 5") : seg(x, 44, x, 246, "s", "4 5"))).join("");
            s += arr(J, 74, G - 4, 74, "b") + mid(225, 66, "1. who am I?", "b") + arr(G, 108, J + 4, 108, "a") + mid(225, 100, "2. signed token", "a") + note(G + 12, 104, "repo, branch, workflow", "a");
            s += arr(J, 146, A - 4, 146, "b") + mid(481, 138, "3. shows the token", "b");
            s += box(A - 86, 158, 172, 42, "p") + txt(A, 176, "4. check signature", C.text, 10.4) + txt(A, 191, "and trust policy", P.p[0], 10.4);
            return s + arr(A, 228, J + 4, 228, "g") + mid(225, 220, "5. credentials for 1 hour", "g");
        }, "GitHub stores no key, the cloud stores only a rule: this repository, this branch", "g"),

        "expand-contract": diagram("Renaming a Column: at Every Step, All Running Code Works", 292, () => {
            const rows = [["1 expand", ["read + write", "b"], ["empty", "s"], ["works", "g"], ["–", "s"]], ["2 write both", ["read + write", "b"], ["written", "a"], ["works", "g"], ["works", "g"]], ["3 backfill", ["read + write", "b"], ["filled", "a"], ["gone", "s"], ["works", "g"]],
                ["4 read new", ["written", "a"], ["read + write", "b"], ["gone", "s"], ["works", "g"]], ["5 contract", ["dropped", "r"], ["read + write", "b"], ["gone", "s"], ["works", "g"]]];
            const xs = [150, 292, 434, 576];
            return ["column name", "column full_name", "old Pods", "new Pods"].map((h, i) => mid(xs[i] + 65, 28, h, i < 2 ? "b" : "g")).join("") +
                rows.map(([l, ...cs], r) => note(18, 61 + r * 40, l, "w") + cs.map(([t, k], i) => card(xs[i], 42 + r * 40, 130, 30, t, k, 11)).join("")).join("");
        }, "Until step 5 the old column is always correct: rolling the code back is safe", "g"),

        "p99-average": diagram("The Average of Ten p99 Values Is a Number Nobody Experiences", 266, () => {
            const base = 192, H = (ms) => Math.max(2, ms * 0.16);
            let s = "";
            for (let i = 0; i < 10; i++) { const hot = i === 9, h = H(hot ? 900 : 10); s += box(30 + i * 40, base - h, 28, h, hot ? "r" : "b", 2, 1.4); }
            s += seg(24, base - H(99), 438, base - H(99), "a", "6 4") + note(24, base - H(99) - 8, "average of the ten values: 99 ms", "a");
            s += mid(204, 210, "Pods 1 to 9: 1 request/s, p99 = 10 ms", "b") + note(382, 68, "900 ms", "r", "end");
            return s + mid(404, 210, "Pod 10", "r", 9.8) + mid(404, 38, "1,000 req/s", "r", 9.8) + card2(480, 60, 222, 50, "average of p99: 99 ms", "wrong", "r") + card2(480, 130, 222, 50, "p99 of all requests: 900 ms", "99 of 100 requests hit Pod 10", "g");
        }, "Add up the histogram buckets of all Pods first, then calculate the quantile once", "g"),

        "burn-rate": diagram("How Long a 30-Day Error Budget Lasts", 262, () => {
            const rows = [["1×", 30, "30 days: exactly as planned", "g"], ["3×", 10, "10 days → ticket, look at it tomorrow", "b"], ["6×", 5, "5 days → page, if it lasts for 6 hours", "a"], ["14.4×", 30 / 14.4, "50 hours → page at once", "r"]];
            return note(18, 30, "burn rate") + note(110, 30, "time until the budget is empty") + rows.map(([l, d, t, k], i) => {
                const y = 44 + i * 40, w = d * 19;
                return note(18, y + 19, l, k, "start", 12) + box(110, y, w, 28, k, 5) + (d === 30 ? mid(110 + w / 2, y + 18, t, k) : note(110 + w + 10, y + 18, t, k));
            }).join("");
        }, "Burn rate = measured error ratio ÷ allowed error ratio. SLO 99.9%: 1.44% errors = 14.4×", "p"),

        "verify-before-run": diagram("Every Hand-Off Carries a Proof That the Next Step Checks", 280, () => {
            const cols = [["Source", "commit", "b", "reviewed PR"], ["CI build", "one digest", "a", "signature"], ["Registry", "sha256:7d3e…", "s", "proofs beside"], ["Admission", "the check", "p", "right repo?"], ["Pod", "runs", "g", "exactly the"]];
            const second = ["protected main", "SBOM, provenance", "the image", "right workflow?", "tested bytes"];
            let s = cols.map(([l, sub, k, n], i) => { const x = 14 + i * 144; return card2(x, 40, 116, 50, l, sub, k) + (i ? arr(x - 26, 65, x - 4, 65, i === 4 ? "g" : "s") : "") + mid(x + 58, 112, n, k === "s" ? "" : k, 9.8) + mid(x + 58, 127, second[i], k === "s" ? "" : k, 9.8); }).join("");
            return s + arr(504, 136, 504, 166, "r", "5 4") + box(312, 170, 384, 40, "r") + txt(504, 194, "refused: unsigned, other repository, changed image", C.text, 10.8);
        }, "Signing without checking has no effect: the gate is the admission policy in the cluster", "g"),

        "rollout-two-replicasets": diagram("Mid-Rollout: One Deployment, Two ReplicaSets, Still 4 Ready Pods", 298, () => {
            let s = card2(260, 14, 200, 46, "Deployment orders-api", "replicas: 4", "p");
            s += curve("M 300 62 C 260 80, 188 76, 184 90", "s") + curve("M 420 62 C 460 80, 532 76, 536 90", "a");
            s += panel(14, 94, 342, 112, "OLD REPLICASET (v1): SHRINKING", "s") + panel(364, 94, 342, 112, "NEW REPLICASET (v2): GROWING", "a");
            ["v1 ready", "v1 ready", "v1 ready"].forEach((l, i) => { s += card(26 + i * 108, 136, 100, 34, l, "b", 10.6); });
            s += card(376, 136, 100, 34, "v2 ready", "g", 10.6) + card(484, 136, 100, 34, "v2 starting", "a", 10.6);
            s += mid(185, 192, "1 of 4 old Pods already removed") + mid(535, 192, "gets traffic only when ready", "a");
            return s + mid(360, 228, "ready: 3 old + 1 new = 4   (maxUnavailable: 0)", "g", 11) + mid(360, 244, "total: 3 old + 2 new = 5   (maxSurge: 1)", "a", 11);
        }, "The old ReplicaSet is kept at 0 Pods afterwards, so kubectl rollout undo is fast", "g"),

        "ci-fail-fast": diagram("A Lint Error Costs 15 Seconds When Lint Runs First", 274, () => {
            const stage = (x, y, w, label, k) => box(x, y, w - 3, 32, k, 5) + mid(x + w / 2, y + 20, label, k === "s" ? "" : "w", 10);
            /* 1 px = 1 s: lint 15 s, unit 60 s, build about 180 s, integration about 240 s */
            let s = note(18, 28, "fastest first", "g", "start", 11.4) + stage(130, 40, 18, "", "r") + stage(148, 40, 60, "unit", "s") + stage(208, 40, 180, "build", "s") + stage(388, 40, 240, "integration", "s");
            s += note(18, 60, "lint fails", "r") + note(130, 92, "red after 15 s: nothing else runs", "r");
            s += note(18, 130, "slowest first", "r", "start", 11.4) + stage(130, 142, 240, "integration", "p") + stage(370, 142, 180, "build", "p") + stage(550, 142, 60, "unit", "p") + stage(610, 142, 18, "", "r");
            s += note(18, 162, "lint fails", "r") + note(628, 192, "red after about 8 min", "r", "end");
            return s + note(130, 92 + 122, "bar lengths to scale; build and integration times are examples");
        }, "Order the stages from cheapest to slowest and keep the whole gate under 10 minutes", "g"),

        "debug-by-status": diagram("The STATUS Column Picks Your Next kubectl Command", 318, () => {
            let s = card2(270, 12, 180, 46, "kubectl get pods", "read STATUS, READY", "a");
            const rows = [["Pending", "describe pod: Events", "no node fits"], ["ImagePullBackOff", "describe pod: Events", "wrong name, no access"], ["CreateContainerConfigError", "describe pod: Events", "missing Secret or ConfigMap"], ["CrashLoopBackOff", "logs --previous", "the app exits again"], ["Running, but 502 / 503", "get endpointslices", "probe, selector or port"]];
            s += seg(34, 35, 266, 35, "a") + seg(34, 35, 34, 247, "a");
            rows.forEach(([st, cmd, why], i) => {
                const y = 70 + i * 40;
                s += arr(34, y + 17, 50, y + 17, "a") + pill(54, y, 210, 32, st, "r") + arr(268, y + 16, 300, y + 16, "s") + pill(304, y, 180, 32, cmd, "p") + arr(488, y + 16, 514, y + 16, "g") + pill(518, y, 186, 32, why, "g", 10);
            });
            return s;
        }, "Cluster problems show in Events, app problems show in the logs of the crashed run", "a"),

        "three-signals": diagram("One Slow Request: Three Signals Answer Three Questions", 282, () => {
            let s = panel(14, 12, 204, 210, "METRICS: IS IT BROKEN?", "r") + panel(228, 12, 264, 210, "TRACE: WHERE IS TIME LOST?", "a") + panel(502, 12, 204, 210, "LOGS: WHY?", "g");
            s += card2(30, 60, 172, 48, "p99 latency", "about 900 ms, was 100", "r") + mid(116, 138, "counts all requests,") + mid(116, 154, "cheap to keep") + mid(116, 198, "gives you the alarm", "r");
            [["API", 14, "b"], ["auth", 20, "b"], ["Postgres", 140, "a"], ["Redis", 6, "b"]].forEach(([l, w, k], i) => {
                const y = 54 + i * 30, x = [306, 320, 340, 480][i];
                s += note(240, y + 15, l, k) + box(x, y, w, 20, k, 3);
            });
            s += mid(360, 198, "Postgres takes most of it", "a");
            s += card2(518, 60, 172, 48, "request_id", "req_8f2a", "g") + mid(604, 138, "all lines of this one") + mid(604, 154, "request, as JSON") + mid(604, 198, "gives you the cause", "g");
            return s + arr(218, 84, 226, 84, "s") + arr(492, 84, 500, 84, "s") + mid(360, 180, "bar length = time spent (example)");
        }, "Alert on metrics, narrow down with the trace, then read the logs of that one request", "b"),

        "exit-137-two-causes": diagram("Exit 137 Only Says SIGKILL: Check Who Sent It", 278, () => {
            let s = card2(14, 24, 190, 52, "memory limit reached", "kernel OOM killer", "r") + card2(14, 140, 190, 52, "SIGTERM ignored 30 s", "kubelet gives up", "a");
            s += card2(282, 82, 156, 52, "SIGKILL (9)", "cannot be caught", "p") + card2(528, 82, 178, 52, "exit code 137", "128 + 9", "r");
            s += curve("M 206 50 C 250 50, 250 98, 278 100", "r") + curve("M 206 166 C 250 166, 250 118, 278 116", "a") + arr(440, 108, 524, 108, "r");
            s += mid(109, 96, "OOMKilled: true", "r") + mid(109, 212, "OOMKilled: false", "a");
            return s + note(282, 176, "same rule: SIGTERM (15) gives 143") + note(282, 194, "SIGSEGV (11) gives 139");
        }, "Run kubectl describe pod and look for OOMKilled before you raise the memory limit", "a"),

        "tag-index-digests": diagram("One Tag, One Index, and the Right Image for Each CPU", 290, () => {
            let s = card2(14, 90, 120, 52, "tag :1.4.2", "can be moved", "a") + card2(184, 90, 150, 52, "image index", "sha256:7d3e…", "p");
            s += arr(136, 116, 180, 116, "a");
            s += card2(404, 30, 140, 52, "amd64 manifest", "sha256:11aa…", "b") + card2(404, 154, 140, 52, "arm64 manifest", "sha256:33bb…", "b");
            s += curve("M 336 106 C 370 106, 370 56, 400 56", "b") + curve("M 336 126 C 370 126, 370 180, 400 180", "b");
            s += card2(590, 30, 116, 52, "config, layers", "x86_64 bytes", "g") + card2(590, 154, 116, 52, "config, layers", "ARM bytes", "g");
            s += arr(546, 56, 586, 56, "g") + arr(546, 180, 586, 180, "g");
            return s + mid(474, 104, "cloud x86_64 node", "b") + mid(474, 228, "Apple Silicon laptop", "b") + mid(259, 162, "one digest covers both", "p") + mid(74, 162, "a label only", "a");
        }, "Deploy by digest: the same @sha256 always means the same bytes, a tag does not", "g"),

        "compose-watch": diagram("Compose Watch: Code Is Copied In, New Dependencies Force a Rebuild", 280, () => {
            let s = card2(14, 24, 190, 52, "save orders/src/…", "a code edit", "b") + card2(14, 114, 190, 52, "save requirements.txt", "a dependency edit", "a");
            s += card2(282, 24, 156, 52, "action: sync", "copy the file", "p") + card2(282, 114, 156, 52, "action: rebuild", "build a new image", "p");
            s += card2(528, 24, 178, 52, "running container", "/app/src updated", "g") + card2(528, 114, 178, 52, "new container", "replaces the old one", "g");
            s += arr(206, 50, 278, 50, "b") + arr(440, 50, 524, 50, "g") + arr(206, 140, 278, 140, "a") + arr(440, 140, 524, 140, "g");
            s += mid(360, 96, "seconds", "g") + mid(360, 186, "slower: reinstalls packages", "a");
            return s + mid(360, 215, "jaeger has a profile: plain up skips it, --profile observability starts it", "", 10.6);
        }, "Core services start fast; optional ones stay off until you name their profile", "b"),

        "hardening-blocks": diagram("An Attacker Gets Code Execution: Each Rule Removes One Next Step", 306, () => {
            let s = card2(14, 100, 130, 56, "RCE bug", "code runs in app", "r");
            const rows = [["look for a shell and tools", "distroless or slim base", "few or none"], ["act as root", "runAsNonRoot, UID 10001", "ordinary user"], ["change program files", "readOnlyRootFilesystem", "only /tmp"], ["use root powers", "drop: [ALL], no escalation", "none left"], ["call mount or reboot", "seccomp RuntimeDefault", "call blocked"]];
            s += seg(144, 128, 160, 128, "r") + seg(160, 30, 160, 222, "r");
            rows.forEach(([a, b, c], i) => {
                const y = 14 + i * 48;
                s += arr(160, y + 16, 176, y + 16, "r") + pill(180, y, 190, 32, a, "r", 10.2) + arr(372, y + 16, 394, y + 16, "s") + pill(398, y, 188, 32, b, "p", 10.2) + arr(588, y + 16, 598, y + 16, "g") + pill(602, y, 108, 32, c, "g", 9.6);
            });
            return s;
        }, "No single rule is enough; together they keep a small bug from becoming a takeover", "g"),

        "four-controllers": diagram("Four Controllers for Pods That Are Not Interchangeable", 310, () => {
            let s = panel(14, 12, 342, 114, "JOB: RUN UNTIL IT SUCCEEDS", "b") + panel(364, 12, 342, 114, "CRONJOB: A JOB ON A SCHEDULE", "p");
            s += card(28, 58, 92, 34, "run fails", "r", 10.4) + arr(122, 75, 138, 75) + card(142, 58, 92, 34, "retry", "a", 10.4) + arr(236, 75, 252, 75) + card(256, 58, 86, 34, "done", "g", 10.4) + mid(185, 112, "for a database migration");
            s += card(378, 58, 100, 34, "0 2 * * *", "p", 10.4) + arr(480, 75, 516, 75, "p") + card(520, 58, 172, 34, "new Job each night", "b", 10.4) + mid(535, 112, "Forbid: runs never overlap");
            s += panel(14, 136, 342, 118, "STATEFULSET: STABLE NAME AND DISK", "a") + panel(364, 136, 342, 118, "DAEMONSET: ONE POD PER NODE", "g");
            [0, 1, 2].forEach((i) => {
                const x = 28 + i * 108;
                s += card(x, 176, 98, 28, "kafka-" + i, "a", 10.4) + arr(x + 49, 204, x + 49, 214, "a") + card(x, 218, 98, 26, "own disk " + i, "s", 9.6);
                const y = 378 + i * 108;
                s += box(y, 176, 98, 68, "s") + mid(y + 49, 194, "node " + (i + 1)) + card(y + 8, 204, 82, 30, "log agent", "g", 9.8);
            });
            return s;
        }, "All identical and replaceable? Deployment. Otherwise pick one of these four", "a"),

        "pdb-drain": diagram("minAvailable: 2 Makes a Node Drain Wait for a Replacement", 290, () => {
            const rows = [["before", ["ready", "ready", "ready"], ["g", "g", "g"], "1 eviction allowed"], ["evict pod 1", ["starting", "ready", "ready"], ["a", "g", "g"], "0 allowed: wait"], ["evict pod 2?", ["starting", "ready", "ready"], ["a", "g", "g"], "refused for now"], ["new pod ready", ["ready", "ready", "ready"], ["g", "g", "g"], "pod 2 may go now"]];
            let s = "";
            rows.forEach(([l, pods, ks, res], i) => {
                const y = 14 + i * 50;
                s += note(18, y + 21, l, "w", "start", 11);
                pods.forEach((p, j) => { s += card(150 + j * 128, y, 118, 34, "pod " + (j + 1) + " " + p, ks[j], 10.2); });
                s += pill(552, y + 2, 154, 30, res, i === 0 || i === 3 ? "g" : "r", 10);
            });
            return s + mid(337, 226, "pod 1 restarts on another node");
        }, "A PDB covers planned drains only, not a crashed node; keep replicas above minAvailable", "a"),

        "taint-and-selector": diagram("A Reserved GPU Node Needs Both: a Taint and a nodeSelector", 290, () => {
            const col = (x, title, k, pod, sub, land, lk, why) => panel(x, 12, 224, 214, title, k) + card2(x + 22, 54, 180, 48, pod, sub, "b") + arr(x + 112, 104, x + 112, 130, lk) + card2(x + 22, 134, 180, 48, land, why, lk) ;
            return col(14, "OTHER POD", "s", "web", "no toleration", "normal node", "g", "GPU node refuses it") + mid(126, 208, "the taint keeps it away", "g") +
                col(248, "TOLERATION ONLY", "r", "trainer", "tolerates gpu", "may hit a normal node", "r", "no attraction") + mid(360, 208, "permission is not a pull", "r") +
                col(482, "BOTH", "g", "trainer", "toleration + selector", "GPU node", "g", "label gpu=true") + mid(594, 208, "goes there, and only there", "g");
        }, "Taint = the node refuses others. Selector or affinity = the Pod chooses the node", "p"),

        "hpa-then-node": diagram("The HPA Adds Pods; a Second Autoscaler Adds the Node They Need", 286, () => {
            let s = card2(14, 30, 180, 54, "CPU 90%, target 65%", "4 replicas now", "r") + card2(270, 30, 180, 54, "HPA", "ceil(4 × 90/65) = 6", "p") + card2(526, 30, 180, 54, "2 new Pods", "Pending: no room", "a");
            s += arr(196, 57, 266, 57, "r") + arr(452, 57, 522, 57, "p") + arr(616, 86, 616, 134, "a");
            s += card2(526, 138, 180, 54, "node autoscaler", "Karpenter or CA", "p") + card2(270, 138, 180, 54, "new node", "1 to 3 minutes", "b") + card2(14, 138, 180, 54, "2 Pods Running", "ready: take traffic", "g");
            s += arr(524, 165, 454, 165, "p") + arr(268, 165, 198, 165, "g");
            return s + mid(360, 214, "the node autoscaler counts Pod requests, not real usage") + mid(360, 108, "polls about every 15 s");
        }, "Scale early, at 60 to 70% CPU: new capacity takes time to arrive", "a"),

        "kustomize-overlays": diagram("One Base, Three Overlays: Only the Differences Are Written Again", 300, () => {
            let s = card2(250, 14, 220, 54, "base/", "plain YAML: the shared 95%", "b");
            const envs = [["dev", "replicas: 1", "about 10 lines", "s"], ["staging", "replicas: 2", "about 10 lines", "s"], ["prod", "replicas: 6", "image 1.4.2@sha256", "a"]];
            envs.forEach(([env, r, sub, k], i) => {
                const x = 22 + i * 232, cx = x + 106;
                s += arr(320 + i * 40, 70, cx, 104, k) + card2(x, 108, 212, 50, "overlays/" + env + "/", r + ", " + sub, k);
                s += arr(cx, 160, cx, 186, k) + card2(x, 190, 212, 50, env + " manifests", i === 2 ? "kubectl apply -k" : "rendered by Kustomize", i === 2 ? "g" : "b");
            });
            return s;
        }, "Fix the base once and every environment gets the fix: no copied YAML to drift", "g"),

        "merge-queue": diagram("A Merge Queue Tests Your PR on the main It Will Really Join", 300, () => {
            let s = panel(14, 12, 336, 232, "WITHOUT A QUEUE", "r") + panel(370, 12, 336, 232, "WITH A MERGE QUEUE", "g");
            s += card2(28, 54, 148, 48, "PR A", "renames price()", "b") + card2(188, 54, 148, 48, "PR B", "calls price()", "b");
            s += mid(102, 120, "passes on old main", "g") + mid(262, 120, "passes on old main", "g");
            s += arr(102, 128, 150, 154, "r") + arr(262, 128, 214, 154, "r") + card2(82, 158, 200, 50, "main = A + B", "build fails: no price()", "r");
            s += mid(182, 230, "each was tested without the other", "r");
            s += card2(384, 54, 148, 48, "test 1", "main + A", "g") + card2(544, 54, 148, 48, "test 2", "main + A + B", "r");
            s += arr(458, 104, 458, 154, "g") + arr(618, 104, 618, 154, "r");
            s += card2(384, 158, 148, 50, "A merges", "main stays green", "g") + card2(544, 158, 148, 50, "B is removed", "fix, queue again", "a");
            return s + mid(538, 230, "the break is found before it reaches main", "g");
        }, "The queue needs the merge_group trigger in CI, or it waits for a check that never starts", "a"),

        "plan-three-inputs": diagram("terraform plan Compares Code, State and Cloud Before Changing Anything", 310, () => {
            let s = card2(14, 18, 190, 52, ".tf files", "what you want", "b") + card2(14, 96, 190, 52, "state file", "block to real resource", "b") + card2(14, 174, 190, 52, "cloud APIs", "what really exists", "b");
            s += arr(206, 44, 270, 106, "p") + arr(206, 122, 270, 122, "p") + arr(206, 200, 270, 138, "p");
            s += card2(274, 92, 140, 60, "terraform plan", "exact diff", "p");
            s += arr(416, 106, 468, 44, "g") + arr(416, 122, 468, 122, "a") + arr(416, 138, 468, 200, "r");
            s += card2(472, 18, 234, 52, "+ create", "bucket versioning is new", "g") + card2(472, 96, 234, 52, "~ update in place", "a tag changed on a bucket", "a") + card2(472, 174, 234, 52, "-/+ destroy and replace", "storage_encrypted on a database", "r");
            return s + mid(344, 176, "nothing is touched yet") + mid(589, 244, "new database is empty", "r");
        }, "Read every -/+ before you approve: apply does exactly what the plan says", "r"),

        "v2-traffic-share": diagram("Share of Traffic on v2: Creeping Up, Flipping, or Stepping Behind a Gate", 312, () => {
            let s = note(190, 24, "start") + note(318, 24, "step 1") + note(446, 24, "step 2") + note(574, 24, "end");
            const rows = [["Rolling", "mixed v1 and v2", [0, 30, 70, 100], "b"], ["Blue-green", "2x capacity for a while", [0, 0, 100, 100], "p"], ["Canary", "metrics gate each step", [0, 5, 25, 100], "a"]];
            rows.forEach(([name, sub, vals, k], i) => {
                const y = 34 + i * 72;
                s += note(18, y + 24, name, "w", "start", 12) + note(18, y + 41, sub, k);
                vals.forEach((v, j) => {
                    const x = 190 + j * 128;
                    s += box(x, y + 8, 108, 24, "s", 4, 1.2);
                    if (v) s += box(x, y + 8, Math.max(5, 108 * v / 100), 24, j === 3 ? "g" : k, 4, 1.8);
                    s += mid(x + 54, y + 48, v + "% on v2", v ? "w" : "");
                });
            });
            return s + mid(372, 254, "blue-green step 1: green is up, smoke-tested privately", "p");
        }, "A bad canary reaches about 5% of users; a bad blue-green flip reaches all, but flips back", "a"),

        "push-vs-pull": diagram("Push CD Hands CI the Keys; GitOps Lets the Cluster Pull From Git", 300, () => {
            let s = panel(14, 12, 336, 232, "PUSH: CI DEPLOYS", "r") + panel(370, 12, 336, 232, "PULL: GITOPS", "g");
            s += card2(92, 54, 180, 48, "CI runner", "holds cluster admin keys", "r") + arr(182, 104, 182, 150, "r") + note(192, 131, "kubectl apply", "r");
            s += card2(92, 154, 180, 48, "prod cluster", "replicas: 6", "b") + mid(182, 222, "a manual kubectl edit stays unnoticed", "r");
            s += card2(384, 54, 128, 48, "CI runner", "no cluster keys", "b") + arr(514, 78, 560, 78, "b") + mid(537, 68, "commit") + card2(564, 54, 128, 48, "Git repo", "digest of v1.4.3", "g");
            s += box(384, 134, 308, 74, "s", 9) + note(394, 150, "prod cluster") + card2(564, 154, 118, 46, "Argo CD", "selfHeal: true", "p") + card2(394, 154, 110, 46, "workloads", "match Git", "g");
            s += arr(622, 152, 622, 106, "p") + note(612, 122, "pulls", "p", "end") + arr(562, 177, 508, 177, "p") + mid(533, 168, "apply", "p");
            return s + mid(538, 228, "a manual edit is reverted to match Git", "g");
        }, "In GitOps a rollback is a git revert, and Git is the record of what runs in prod", "g"),

        "flag-buckets": diagram("At 25% the Flag Is On for Buckets 0 to 24, and Each User Keeps Theirs", 280, () => {
            const X = (b) => 40 + b * 6.4;
            let s = mid(360, 30, 'bucket = sha256("new-checkout:" + userId) % 100', "p", 12);
            s += box(X(0), 112, 160, 34, "g", 5) + box(X(25), 112, 480, 34, "s", 5);
            s += mid(X(12.5), 133, "ON: new checkout", "w") + mid(X(62.5), 133, "OFF: old checkout");
            [["user_103", 19, "g", 56], ["user_101", 34, "s", 56], ["user_104", 44, "s", 164], ["user_102", 86, "s", 56]].forEach(([u, b, k, y]) => {
                s += card2(X(b) - 44, y, 88, 38, u, "bucket " + b, k) + arr(X(b), y < 100 ? y + 40 : y - 2, X(b), y < 100 ? 108 : 150, k);
            });
            s += mid(X(0), 162, "0") + mid(X(25), 162, "25", "a") + mid(X(100), 162, "100");
            return s + mid(360, 220, "raise to 50% and user_101 and user_104 join; user_103 stays on", "a");
        }, "Release is a number you change at run time: set it to 0% to kill the feature, no redeploy", "a"),

        "key-rotation-phases": diagram("Rotate in Three Phases So a Working Key Always Exists", 300, () => {
            let s = mid(250, 24, "key_v1") + mid(400, 24, "key_v2") + mid(590, 24, "Pods use");
            const rows = [["before", "valid", "g", "does not exist", "s", "key_v1", "b"], ["1. issue", "valid", "g", "valid", "g", "key_v1", "b"], ["2. switch", "valid, unused", "a", "valid", "g", "rolling to key_v2", "a"], ["3. revoke", "revoked", "r", "valid", "g", "key_v2", "g"]];
            rows.forEach(([l, a, ak, b, bk, p, pk], i) => {
                const y = 36 + i * 52;
                s += note(18, y + 22, l, "w", "start", 12) + card(180, y, 140, 36, a, ak, 10.6) + card(330, y, 140, 36, b, bk, 10.6) + card(500, y, 180, 36, p, pk, 10.6);
            });
            return s;
        }, "Revoke only after traffic on key_v1 is zero; overwriting in place breaks every running Pod", "r"),

        "trace-waterfall": diagram("One trace_id Shows Which Hop Took the 2.4 Seconds", 312, () => {
            const X = (ms) => 190 + ms * 0.2;
            let s = note(18, 24, "indent = child") + [0, 600, 1200, 1800, 2400].map((t) => mid(X(t), 24, t + " ms") + seg(X(t), 32, X(t), 232, "s", "2 5", 1)).join("");
            const spans = [["gateway", 0, 2400, "b", 0], ["orders", 40, 2320, "b", 1], ["inventory", 80, 260, "g", 2], ["postgres", 120, 180, "g", 3], ["stripe", 400, 1900, "r", 2]];
            spans.forEach(([name, at, d, k, depth], i) => {
                const y = 40 + i * 38;
                s += note(18 + depth * 14, y + 17, name, "w", "start", 11) + box(X(at), y, d * 0.2, 26, k, 4) + (d < 300 ? note(X(at) + d * 0.2 + 8, y + 17, d + " ms", "w") : mid(X(at) + d * 0.1, y + 17, d + " ms", "w"));
            });
            return s + note(X(600), 173, "the other waits are small", "g") + mid(X(1350), 250, "stripe is 1900 of 2400 ms: fix or time out here", "r");
        }, "Every service passes traceparent on; one that forgets it splits the trace in two", "a"),

        "incident-clock": diagram("Mitigation Ends the User Pain; the Root Cause Can Come Later", 270, () => {
            const X = (m) => 60 + m * 14;
            let s = box(X(0), 100, X(19) - X(0), 30, "r", 4) + box(X(19), 100, X(42) - X(19), 30, "g", 4);
            s += mid(X(9.5), 119, "users affected", "w") + mid(X(30.5), 119, "users fine again", "w");
            [[0, "started", "b"], [4, "detected", "a"], [19, "mitigated", "g"], [42, "resolved", "g"]].forEach(([m, l, k]) => {
                s += seg(X(m), 88, X(m), 140, k, "", 2) + mid(X(m), 66, l, k, 11.4) + mid(X(m), 82, "min " + m);
            });
            const span = (a, b, y, label, k) => seg(X(a), y, X(b), y, k, "", 2) + seg(X(a), y - 6, X(a), y + 6, k) + seg(X(b), y - 6, X(b), y + 6, k) + note(X(b) + 10, y + 4, label, k);
            s += span(0, 4, 158, "time to detect (MTTD): 4 min", "a") + span(0, 19, 184, "time to mitigate (MTTR): 19 min", "r");
            return s + mid(X(33), 156, "roll back first,", "g") + mid(X(33), 171, "then debug calmly", "g");
        }, "Shorten detection with better alerts and mitigation with one-command rollback", "g"),

        "case-express-layers": diagram("Every Step of the Launch Has Its Own Way Back", 300, () => {
            let s = mid(150, 24, "step") + mid(360, 24, "what changes") + mid(580, 24, "way back");
            [["1. expand", "new nullable column", "leave it: old code ignores it", "b", "g"],
                ["2. deploy dark", "new image, flag off", "stable traffic, git revert", "p", "g"],
                ["3. release", "flag 1 → 100%", "flag off", "a", "g"],
                ["4. orders made", "express rows exist", "no undo: handle them", "r", "r"]].forEach(([step, what, back, k, bk], i) => {
                const y = 36 + i * 52;
                s += card(50, y, 180, 36, step, k) + arr(232, y + 18, 258, y + 18, k) + card(262, y, 196, 36, what, k, 10.6) + arr(460, y + 18, 486, y + 18, bk) + card(490, y, 200, 36, back, bk, 10.6);
            });
            return s;
        }, "Code and flags can go back in minutes; rows that customers created stay", "a"),

        "mm-desired-actual": diagram("A Controller Keeps Closing the Gap Between Wanted and Real", 260, () => {
            let s = card2(20, 62, 130, 54, "Git", "replicas: 6", "g") + arr(152, 89, 196, 89, "g") + card2(200, 62, 130, 54, "Argo CD", "copies Git", "p") + arr(332, 89, 376, 89, "p");
            s += card2(380, 62, 130, 54, "spec", "wanted: 6", "b") + card2(570, 62, 130, 54, "status", "ready: 5", "r");
            s += card2(474, 150, 134, 48, "controller", "start 1 Pod", "a");
            s += curve("M 445 118 Q 445 174 470 174", "b") + curve("M 610 174 Q 635 174 635 120", "a");
            s += mid(541, 134, "compare, then act", "a") + mid(200, 160, "one owner for each field", "g", 11.4) + mid(200, 180, "the loop never ends");
            return s;
        }, "A second writer of replicas, such as an HPA, makes the value flap", "p"),

        "mm-overlap-window": diagram("Old and New Code Share One Database During a Rollout", 270, () => {
            let s = box(280, 34, 200, 152, "a", 8, 1.2) + mid(380, 24, "overlap: both versions", "a");
            s += note(20, 71, "v1 Pods", "w") + box(110, 52, 370, 30, "b", 4) + mid(195, 71, "old code", "w");
            s += note(20, 123, "v2 Pods", "w") + box(280, 104, 400, 30, "g", 4) + mid(580, 123, "new code", "w");
            s += note(20, 175, "database", "w") + box(110, 156, 570, 30, "p", 4) + mid(380, 175, "schema must fit v1 and v2", "w");
            s += arr(110, 214, 680, 214, "s") + mid(280, 204, "rollout starts") + mid(480, 204, "rollout ends");
            return s;
        }, "Change the schema so that every running version still works, also after a rollback", "g"),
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
