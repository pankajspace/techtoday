/* ==========================================================================
   TechToday - DSA Whiteboard SVG Diagrams (shared by every DSA course page)
   Hydrates <div class="cs-diagram" data-cs-diagram="..."></div> elements
   using the exact same visual language as the Recursion course diagrams.
   ========================================================================== */

(() => {
    const F = 'font-family="ui-monospace,SFMono-Regular,Consolas,monospace"';
    const C = {
        bg: "#0d1116",
        blue: "#8cc8ff",
        blueBg: "rgba(140,200,255,0.12)",
        blueSoft: "rgba(140,200,255,0.08)",
        amber: "#e0af68",
        amberBg: "rgba(224,175,104,0.12)",
        amberSoft: "rgba(224,175,104,0.08)",
        green: "#73c991",
        greenBg: "rgba(115,201,145,0.14)",
        greenSoft: "rgba(115,201,145,0.08)",
        purple: "#c586c0",
        purpleBg: "rgba(197,134,192,0.12)",
        purpleSoft: "rgba(197,134,192,0.08)",
        red: "#f7768e",
        redBg: "rgba(247,118,142,0.12)",
        redSoft: "rgba(247,118,142,0.08)",
        slate: "#8ea0b5",
        muted: "#94a0ad",
        text: "#f3f8fc",
        sub: "#dce4ec",
    };

    const esc = (s) =>
        String(s)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");

    let svgUid = 0;
    const svgWrap = (W, H, inner) => {
        const uid = "dm" + (++svgUid);
        const scoped = inner
            .replace(/id="arr-/g, `id="${uid}-arr-`)
            .replace(/url\(#arr-/g, `url(#${uid}-arr-`);
        return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img">${scoped}</svg>`;
    };

    const defsArrows = () => `
        <defs>
            <marker id="arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${C.blue}"/></marker>
            <marker id="arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${C.green}"/></marker>
            <marker id="arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${C.amber}"/></marker>
            <marker id="arr-purple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${C.purple}"/></marker>
            <marker id="arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${C.red}"/></marker>
            <marker id="arr-slate" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${C.slate}"/></marker>
        </defs>`;

    const box = (x, y, w, h, stroke, fill, rx = 8, sw = 1.6, extra = "") =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;

    const txt = (x, y, s, fill = C.text, size = 11, anchor = "middle", weight = "700") =>
        `<text x="${x}" y="${y}" fill="${fill}" ${F} font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${esc(s)}</text>`;

    const node = (cx, cy, w, h, lbl, sub, stroke, fill, subC) =>
        box(cx - w / 2, cy - h / 2, w, h, stroke, fill, 9, 1.8) +
        (sub
            ? txt(cx, cy - 3, lbl, C.text, 11.2) + txt(cx, cy + 12, sub, subC || stroke, 9.2)
            : txt(cx, cy + 4, lbl, C.text, 11.2));

    const pill = (x, y, w, h, label, stroke, fill, size = 10.5) =>
        box(x, y, w, h, stroke, fill, 7, 1.4) +
        txt(x + w / 2, y + h / 2 + 4, label, stroke, size);

    const panel = (x, y, w, h, title, stroke, fill) =>
        box(x, y, w, h, stroke, fill, 10, 1.6) +
        txt(x + w / 2, y + 21, title, stroke, 10.6) +
        `<line x1="${x + 12}" y1="${y + 30}" x2="${x + w - 12}" y2="${y + 30}" stroke="${stroke}" stroke-opacity="0.35" stroke-width="1"/>`;

    const arrow = (x1, y1, x2, y2, colName = "blue", stroke = C.blue, sw = 1.8, dash = "") =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" ${dash ? `stroke-dasharray="${dash}"` : ""} marker-end="url(#arr-${colName})"/>`;

    /* Reusable complete binary tree / heap renderer */
    const heapTreeSVG = (arr, opts = {}) => {
        const W = opts.W || 700;
        const showArr = opts.showArr || false;
        const showIdx = opts.showIdx !== false;
        const hl = opts.hl || {};
        const colDef = opts.stroke || C.blue;
        const bgDef = opts.fill || C.blueBg;
        const topY = showArr ? 96 : 38;
        const n = arr.length;
        const depth = Math.floor(Math.log2(Math.max(1, n))) + 1;
        const dy = opts.dy || 56;
        const H = topY + (depth - 1) * dy + (opts.footer ? 66 : 36);
        let s = "";

        if (showArr) {
            const cw = Math.min(62, Math.floor((W - 40) / n));
            const ox = (W - cw * n) / 2;
            arr.forEach((v, i) => {
                const st = hl[i] ? hl[i].st : colDef;
                const bg = hl[i] ? hl[i].bg : C.bg;
                s += box(ox + i * cw + 2, 14, cw - 4, 30, st, bg, 6, 1.5);
                s += txt(ox + i * cw + cw / 2, 33, String(v), C.text, 11.5);
                s += txt(ox + i * cw + cw / 2, 57, String(i), C.muted, 9.2);
            });
        }

        const pos = [];
        const usableW = W - 80;
        for (let i = 0; i < n; i++) {
            const lvl = Math.floor(Math.log2(i + 1));
            const idxInLvl = i - (Math.pow(2, lvl) - 1);
            const slots = Math.pow(2, lvl);
            const x = 40 + ((idxInLvl + 0.5) / slots) * usableW;
            const y = topY + lvl * dy;
            pos.push([x, y]);
        }

        for (let i = 1; i < n; i++) {
            const p = Math.floor((i - 1) / 2);
            const eCol = hl[i] ? hl[i].st : colDef;
            s += `<line x1="${pos[p][0]}" y1="${pos[p][1]}" x2="${pos[i][0]}" y2="${pos[i][1]}" stroke="${eCol}" stroke-width="1.6" opacity="0.8"/>`;
        }
        for (let i = 0; i < n; i++) {
            const [x, y] = pos[i];
            const st = hl[i] ? hl[i].st : colDef;
            const bg = hl[i] ? hl[i].bg : bgDef;
            const lbl = showIdx ? `${arr[i]}` : `${arr[i]}`;
            s += `<circle cx="${x}" cy="${y}" r="18" fill="${C.bg}" stroke="${st}" stroke-width="1.8"/>`;
            s += `<circle cx="${x}" cy="${y}" r="18" fill="${bg}" stroke="none"/>`;
            s += txt(x, y + 4, lbl, C.text, 11.5);
            if (showIdx) s += txt(x + 22, y - 10, `[${i}]`, C.muted, 8.8, "start");
        }
        if (opts.footer) {
            s += pill(18, H - 36, W - 36, 26, opts.footer, opts.footerCol || colDef, opts.footerBg || C.blueSoft, 10.2);
        }
        return svgWrap(W, H, s);
    };

    /* Reusable array-only pill strip */
    const heapArrayStripSVG = (arr, label, st = C.green, bg = C.greenBg) => {
        const W = 700, H = 92;
        let s = "";
        s += txt(W / 2, 20, label, st, 10.8);
        const cw = Math.min(66, Math.floor((W - 40) / arr.length));
        const ox = (W - cw * arr.length) / 2;
        arr.forEach((v, i) => {
            s += box(ox + i * cw + 3, 30, cw - 6, 34, i === 0 ? C.amber : st, i === 0 ? C.amberBg : bg, 7, 1.6);
            s += txt(ox + i * cw + cw / 2, 51, String(v), C.text, 12);
            s += txt(ox + i * cw + cw / 2, 78, `idx ${i}`, C.muted, 9);
        });
        return svgWrap(W, H, s);
    };

    /* Reusable general graph renderer (undirected / directed / weighted) */
    const graphSVG = (W, H, nodes, edges, opts = {}) => {
        const r = opts.r || 19;
        let s = defsArrows();
        edges.forEach((e) => {
            const A = nodes[e.u], B = nodes[e.v];
            const col = e.col || C.blue;
            const colName = e.colName || (col === C.green ? "green" : col === C.amber ? "amber" : col === C.purple ? "purple" : col === C.red ? "red" : "blue");
            const dx = B.x - A.x, dy = B.y - A.y;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len, uy = dy / len;
            const x1 = A.x + ux * (A.r || r), y1 = A.y + uy * (A.r || r);
            const x2 = B.x - ux * ((B.r || r) + (e.dir ? 4 : 0)), y2 = B.y - uy * ((B.r || r) + (e.dir ? 4 : 0));
            const dash = e.dash ? `stroke-dasharray="${e.dash}"` : "";
            const marker = e.dir ? `marker-end="url(#arr-${colName})"` : "";
            if (e.curve) {
                const mx = (x1 + x2) / 2 - uy * e.curve;
                const my = (y1 + y2) / 2 + ux * e.curve;
                s += `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${e.sw || 1.8}" ${dash} ${marker}/>`;
                if (e.w !== undefined) {
                    const lx = (x1 + 2 * mx + x2) / 4, ly = (y1 + 2 * my + y2) / 4;
                    s += box(lx - 14, ly - 10, 28, 18, col, C.bg, 5, 1.2) + txt(lx, ly + 3, String(e.w), col, 9.8);
                }
            } else {
                s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="${e.sw || 1.8}" ${dash} ${marker}/>`;
                if (e.w !== undefined) {
                    const lx = (x1 + x2) / 2 + (e.ldx || 0), ly = (y1 + y2) / 2 + (e.ldy || 0);
                    const lw = Math.max(24, String(e.w).length * 7 + 12);
                    s += box(lx - lw / 2, ly - 9, lw, 18, col, C.bg, 5, 1.2) + txt(lx, ly + 3, String(e.w), col, 9.8);
                }
            }
        });
        Object.values(nodes).forEach((n) => {
            const st = n.st || C.blue;
            const bg = n.bg || C.blueBg;
            const nr = n.r || r;
            if (n.pill) {
                const w = n.w || 74, h = n.h || 32;
                s += box(n.x - w / 2, n.y - h / 2, w, h, st, C.bg, 9, 1.8);
                s += box(n.x - w / 2, n.y - h / 2, w, h, "none", bg, 9, 0);
                s += txt(n.x, n.y + 4, n.lbl, C.text, 10.5);
            } else {
                s += `<circle cx="${n.x}" cy="${n.y}" r="${nr}" fill="${C.bg}" stroke="${st}" stroke-width="1.8"/>`;
                s += `<circle cx="${n.x}" cy="${n.y}" r="${nr}" fill="${bg}" stroke="none"/>`;
                s += txt(n.x, n.y + 4, n.lbl, C.text, n.lbl.length > 3 ? 9.5 : 11.5);
            }
            if (n.sub) s += txt(n.x, n.y + nr + 13, n.sub, n.subC || C.amber, 9.2);
        });
        if (opts.footer) {
            s += pill(18, H - 34, W - 36, 26, opts.footer, opts.footerCol || C.blue, opts.footerBg || C.blueSoft, 10.2);
        }
        return svgWrap(W, H, s);
    };

    const DIAGRAMS = {
        /* 1. #3 Subarrays starting at 0 and 1 */
        "dm01-subarray-starts": {
            title: "Subarrays Containing Index 1 — Start Choices × End Choices",
            render() {
                const W = 720, H = 166;
                let s = "";
                const rows = [
                    { y: 16, lbl: "start = 0", st: C.blue, bg: C.blueBg, items: ["[0,1]", "[0,2]", "[0,3]", "[0,4]", "[0,5]"] },
                    { y: 66, lbl: "start = 1", st: C.purple, bg: C.purpleBg, items: ["[1,1]", "[1,2]", "[1,3]", "[1,4]", "[1,5]"] },
                ];
                rows.forEach((r) => {
                    s += box(16, r.y, 114, 36, r.st, r.bg, 8, 1.6) + txt(73, r.y + 22, r.lbl, r.st, 11);
                    r.items.forEach((it, i) => {
                        s += box(146 + i * 112, r.y, 98, 36, r.st, C.bg, 7, 1.4) + txt(195 + i * 112, r.y + 22, it, C.text, 11);
                    });
                });
                s += pill(16, 120, 688, 32, "Total subarrays containing index 1  =  2 start choices × 5 end choices  =  10", C.green, C.greenBg, 11);
                return svgWrap(W, H, s);
            },
        },

        /* 2. #4 General Subarray Contribution Formula */
        "dm02-subarray-contrib": {
            title: "Subarray Contribution Formula — Counting Starts & Ends Around Index i",
            render() {
                const W = 720, H = 224;
                let s = "";
                const cells = ["a₀", "a₁", "a₂", "…", "aᵢ", "aᵢ₊₁", "…", "aₙ₋₁"];
                cells.forEach((c, idx) => {
                    const isI = idx === 4;
                    s += box(28 + idx * 83, 18, 75, 36, isI ? C.amber : C.blue, isI ? C.amberBg : C.bg, 7, isI ? 2 : 1.4);
                    s += txt(65 + idx * 83, 40, c, isI ? C.amber : C.text, 11.5);
                });
                // Start bracket 0..i
                s += `<path d="M 32 62 L 32 74 L 432 74 L 432 62" fill="none" stroke="${C.blue}" stroke-width="1.8"/>`;
                s += pill(28, 82, 408, 28, "start in [0..i]  →  (i - 0 + 1) = (i + 1) choices", C.blue, C.blueSoft, 10.2);
                // End bracket i..n-1
                s += `<path d="M 364 118 L 364 130 L 682 130 L 682 118" fill="none" stroke="${C.purple}" stroke-width="1.8"/>`;
                s += pill(278, 136, 414, 28, "end in [i..n-1]  →  (n - 1 - i + 1) = (n - i) choices", C.purple, C.purpleSoft, 10.2);

                s += pill(28, 178, 322, 32, "Total subarrays = (i + 1) × (n - i)", C.amber, C.amberSoft, 10.5);
                s += pill(366, 178, 326, 32, "Contribution = A[i] × (i + 1) × (n - i)", C.green, C.greenBg, 10.5);
                return svgWrap(W, H, s);
            },
        },

        /* 3. #6 Matrix 8x10 cell (3,4) */
        "dm03-matrix-8x10": {
            title: "8 × 10 Matrix Submatrix Contribution — Cell (3, 4) Marked ★",
            render() {
                const W = 720, H = 280;
                let s = "";
                const cw = 36, ch = 22, ox = 54, oy = 32;
                for (let c = 0; c < 10; c++) s += txt(ox + c * cw + cw / 2, 22, String(c), C.muted, 9.5);
                for (let r = 0; r < 8; r++) {
                    s += txt(ox - 14, oy + r * ch + 15, String(r), C.muted, 9.5);
                    for (let c = 0; c < 10; c++) {
                        const isStar = r === 3 && c === 4;
                        const isTL = r <= 3 && c <= 4 && !isStar;
                        const isBR = r >= 3 && c >= 4 && !isStar;
                        const st = isStar ? C.amber : isTL ? C.blue : isBR ? C.green : C.slate;
                        const bg = isStar ? C.amberBg : isTL ? C.blueBg : isBR ? C.greenBg : "rgba(255,255,255,0.02)";
                        const lbl = isStar ? "★" : isTL ? "TL" : isBR ? "BR" : "·";
                        s += box(ox + c * cw + 1, oy + r * ch + 1, cw - 2, ch - 2, st, bg, 4, isStar ? 1.8 : 1);
                        s += txt(ox + c * cw + cw / 2, oy + r * ch + 15, lbl, isStar ? C.amber : isTL ? C.blue : isBR ? C.green : C.muted, 9.5);
                    }
                }
                s += panel(434, 32, 270, 178, "CORNER COUNTS FOR (3, 4)", C.amber, C.amberSoft);
                s += box(448, 72, 242, 38, C.blue, C.blueBg, 7, 1.4) + txt(569, 95, "TL: rows 0..3 × cols 0..4 = 20", C.text, 10);
                s += box(448, 118, 242, 38, C.green, C.greenBg, 7, 1.4) + txt(569, 141, "BR: rows 3..7 × cols 4..9 = 30", C.text, 10);
                s += box(448, 164, 242, 36, C.amber, C.amberBg, 7, 1.6) + txt(569, 186, "Total = 20 × 30 = 600!", C.amber, 11);
                s += pill(18, 236, 686, 30, "Any valid (TL, BR) pair uniquely defines 1 submatrix containing cell (3, 4)!", C.purple, C.purpleSoft, 10.5);
                return svgWrap(W, H, s);
            },
        },

        /* 4. #7 Matrix 4x5 cell (1,2) */
        "dm04-matrix-4x5": {
            title: "4 × 5 Matrix Example — Submatrices Containing Cell (1, 2)",
            render() {
                const W = 720, H = 208;
                let s = "";
                const cw = 48, ch = 30, ox = 56, oy = 32;
                for (let c = 0; c < 5; c++) s += txt(ox + c * cw + cw / 2, 22, String(c), C.muted, 10);
                for (let r = 0; r < 4; r++) {
                    s += txt(ox - 16, oy + r * ch + 19, String(r), C.muted, 10);
                    for (let c = 0; c < 5; c++) {
                        const isStar = r === 1 && c === 2;
                        const isTL = r <= 1 && c <= 2 && !isStar;
                        const isBR = r >= 1 && c >= 2 && !isStar;
                        const st = isStar ? C.amber : isTL ? C.blue : isBR ? C.green : C.slate;
                        const bg = isStar ? C.amberBg : isTL ? C.blueBg : isBR ? C.greenBg : "rgba(255,255,255,0.02)";
                        const lbl = isStar ? "★" : isTL ? "TL" : isBR ? "BR" : "·";
                        s += box(ox + c * cw + 2, oy + r * ch + 2, cw - 4, ch - 4, st, bg, 5, isStar ? 1.8 : 1.1);
                        s += txt(ox + c * cw + cw / 2, oy + r * ch + 19, lbl, isStar ? C.amber : isTL ? C.blue : isBR ? C.green : C.muted, 10.5);
                    }
                }
                s += panel(328, 20, 376, 170, "CALCULATION FOR CELL (1, 2)", C.green, C.greenSoft);
                s += box(344, 58, 344, 34, C.blue, C.blueBg, 7, 1.4) + txt(516, 79, "TL choices: rows 0..1 × cols 0..2 = 2 × 3 = 6", C.text, 10.2);
                s += box(344, 100, 344, 34, C.green, C.greenBg, 7, 1.4) + txt(516, 121, "BR choices: rows 1..3 × cols 2..4 = 3 × 3 = 9", C.text, 10.2);
                s += pill(344, 144, 344, 34, "Submatrices containing (1, 2) = 6 × 9 = 54!", C.amber, C.amberBg, 11);
                return svgWrap(W, H, s);
            },
        },

        /* 5. #8 General N x M Submatrix Formula */
        "dm05-matrix-general": {
            title: "General N × M Matrix Formula — TL Region (i+1)×(j+1) × BR Region (N-i)×(M-j)",
            render() {
                const W = 720, H = 248;
                let s = "";
                // Schematic matrix
                s += box(22, 30, 300, 148, C.slate, C.bg, 8, 1.4);
                s += box(22, 30, 148, 76, C.blue, C.blueBg, 6, 1.6);
                s += txt(96, 62, "TL Region", C.blue, 11);
                s += txt(96, 80, "(i + 1) × (j + 1)", C.text, 10.5);
                s += box(170, 106, 152, 72, C.green, C.greenBg, 6, 1.6);
                s += txt(246, 136, "BR Region", C.green, 11);
                s += txt(246, 154, "(N - i) × (M - j)", C.text, 10.5);
                s += `<circle cx="170" cy="106" r="10" fill="${C.bg}" stroke="${C.amber}" stroke-width="2"/>`;
                s += txt(170, 110, "★", C.amber, 11);
                s += txt(170, 20, "col j", C.amber, 9.5);
                s += txt(24, 20, "col 0", C.muted, 9.2, "start");
                s += txt(320, 20, "col M-1", C.muted, 9.2, "end");

                // Formula cards
                s += box(342, 24, 362, 46, C.blue, C.blueSoft, 8, 1.5);
                s += txt(356, 44, "Top-Left (r1, c1): r1∈[0..i], c1∈[0..j]", C.blue, 10, "start");
                s += txt(356, 61, "count_TL = (i + 1) × (j + 1)", C.text, 10.5, "start");

                s += box(342, 80, 362, 46, C.green, C.greenSoft, 8, 1.5);
                s += txt(356, 100, "Bottom-Right (r2, c2): r2∈[i..N-1], c2∈[j..M-1]", C.green, 10, "start");
                s += txt(356, 117, "count_BR = (N - i) × (M - j)", C.text, 10.5, "start");

                s += box(342, 136, 362, 44, C.amber, C.amberBg, 8, 1.6);
                s += txt(523, 162, "freq(i,j) = (i+1)(j+1)(N-i)(M-j)", C.amber, 11);

                s += pill(22, 198, 682, 34, "contribution(i, j)  =  freq(i, j) × mat[i][j]   →   Total Sum in O(N × M)!", C.purple, C.purpleSoft, 11);
                return svgWrap(W, H, s);
            },
        },

        /* 6. #14 Decimal place value */
        "dm06-decimal-base10": {
            title: "Base-10 Positional Expansion — 1234 (Decimal)",
            render() {
                const W = 720, H = 186;
                let s = defsArrows();
                const digs = [
                    { d: "1", p: "10³", v: "1000" },
                    { d: "2", p: "10²", v: "200" },
                    { d: "3", p: "10¹", v: "30" },
                    { d: "4", p: "10⁰", v: "4" },
                ];
                digs.forEach((g, i) => {
                    const x = 36 + i * 168;
                    s += box(x, 16, 140, 44, C.blue, C.blueBg, 8, 1.6);
                    s += txt(x + 70, 36, `digit = ${g.d}`, C.text, 11.5);
                    s += txt(x + 70, 52, `× ${g.p}`, C.amber, 10);
                    s += arrow(x + 70, 60, x + 70, 84, "green", C.green, 1.6);
                    s += box(x + 16, 86, 108, 34, C.green, C.greenBg, 7, 1.5);
                    s += txt(x + 70, 107, g.v, C.text, 12);
                    if (i < 3) s += txt(x + 154, 107, "+", C.amber, 15);
                });
                s += pill(36, 138, 648, 32, "1000 + 200 + 30 + 4  =  1234 (decimal)", C.green, C.greenBg, 11.5);
                return svgWrap(W, H, s);
            },
        },

        /* 7. #15 Binary place value */
        "dm07-binary-base2": {
            title: "Base-2 Positional Expansion — 1011 (Binary) → 11 (Decimal)",
            render() {
                const W = 720, H = 186;
                let s = defsArrows();
                const bits = [
                    { d: "1", p: "2³ (8)", v: "8", on: true },
                    { d: "0", p: "2² (4)", v: "0", on: false },
                    { d: "1", p: "2¹ (2)", v: "2", on: true },
                    { d: "1", p: "2⁰ (1)", v: "1", on: true },
                ];
                bits.forEach((g, i) => {
                    const x = 36 + i * 168;
                    s += box(x, 16, 140, 44, g.on ? C.blue : C.slate, g.on ? C.blueBg : C.bg, 8, 1.6);
                    s += txt(x + 70, 36, `bit = ${g.d}`, g.on ? C.text : C.muted, 11.5);
                    s += txt(x + 70, 52, `× ${g.p}`, g.on ? C.amber : C.muted, 10);
                    s += arrow(x + 70, 60, x + 70, 84, g.on ? "green" : "slate", g.on ? C.green : C.slate, 1.6);
                    s += box(x + 16, 86, 108, 34, g.on ? C.green : C.slate, g.on ? C.greenBg : C.bg, 7, 1.5);
                    s += txt(x + 70, 107, g.v, g.on ? C.text : C.muted, 12);
                    if (i < 3) s += txt(x + 154, 107, "+", C.amber, 15);
                });
                s += pill(36, 138, 648, 32, "8 + 0 + 2 + 1  =  11 (decimal)", C.green, C.greenBg, 11.5);
                return svgWrap(W, H, s);
            },
        },

        /* 8. #16 Bitwise Truth Table */
        "dm08-bitwise-truth-table": {
            title: "Bitwise Operators Truth Table — AND (&), OR (|), XOR (^), NOT (~a)",
            render() {
                const W = 720, H = 204;
                let s = "";
                const cols = [
                    { x: 20,  w: 96,  t: "a", col: C.blue },
                    { x: 124, w: 96,  t: "b", col: C.blue },
                    { x: 228, w: 112, t: "a & b (AND)", col: C.green },
                    { x: 348, w: 112, t: "a | b (OR)", col: C.amber },
                    { x: 468, w: 112, t: "a ^ b (XOR)", col: C.purple },
                    { x: 588, w: 112, t: "~a (NOT)", col: C.red },
                ];
                cols.forEach((c) => {
                    s += box(c.x, 12, c.w, 30, c.col, C.bg, 6, 1.4);
                    s += txt(c.x + c.w / 2, 31, c.t, c.col, 10.2);
                });
                const rows = [
                    [0, 0, 0, 0, 0, 1],
                    [0, 1, 0, 1, 1, 1],
                    [1, 0, 0, 1, 1, 0],
                    [1, 1, 1, 1, 0, 0],
                ];
                rows.forEach((r, ri) => {
                    const y = 50 + ri * 36;
                    r.forEach((v, ci) => {
                        const c = cols[ci];
                        const hi = ci >= 2 && v === 1;
                        s += box(c.x, y, c.w, 30, hi ? c.col : C.slate, hi ? C.blueSoft : C.bg, 6, hi ? 1.5 : 1);
                        s += txt(c.x + c.w / 2, y + 19, String(v), hi ? c.col : C.text, 11.5);
                    });
                });
                return svgWrap(W, H, s);
            },
        },

        /* 9. #17 Rainwater Histogram */
        "dm09-rainwater-bars": {
            title: "Trapping Rain Water — Elevation Histogram & Trapped Water Units",
            render() {
                const W = 720, H = 236;
                let s = "";
                const heights = [3, 0, 2, 0, 4, 0, 2];
                const water   = [0, 3, 1, 3, 0, 2, 0];
                const ox = 86, baseY = 178, bw = 68, gap = 14, unit = 34;
                // Y axis
                for (let h = 1; h <= 4; h++) {
                    const y = baseY - h * unit;
                    s += `<line x1="${ox - 8}" y1="${y}" x2="${ox + 7 * (bw + gap)}" y2="${y}" stroke="${C.slate}" stroke-opacity="0.2" stroke-dasharray="3 3"/>`;
                    s += txt(ox - 18, y + 4, String(h), C.muted, 10, "end");
                }
                s += `<line x1="${ox - 8}" y1="${baseY}" x2="${ox + 7 * (bw + gap)}" y2="${baseY}" stroke="${C.slate}" stroke-width="1.6"/>`;
                heights.forEach((h, i) => {
                    const x = ox + i * (bw + gap);
                    if (water[i] > 0) {
                        const wy = baseY - (h + water[i]) * unit;
                        s += box(x, wy, bw, water[i] * unit, C.blue, "rgba(140,200,255,0.28)", 4, 1.4);
                        s += txt(x + bw / 2, wy + (water[i] * unit) / 2 + 4, `+${water[i]}`, C.blue, 11);
                    }
                    if (h > 0) {
                        const hy = baseY - h * unit;
                        s += box(x, hy, bw, h * unit, C.amber, C.amberBg, 4, 1.6);
                        s += txt(x + bw / 2, hy + (h * unit) / 2 + 4, `h=${h}`, C.text, 10.5);
                    }
                    s += txt(x + bw / 2, baseY + 18, `idx ${i}`, C.muted, 10);
                });
                s += pill(78, 204, 260, 24, "Amber = Elevation Bar", C.amber, C.amberSoft, 10);
                s += pill(356, 204, 290, 24, "Blue = Trapped Water (Total = 9 units)", C.blue, C.blueBg, 10.2);
                return svgWrap(W, H, s);
            },
        },

        /* 10. #18 Rainwater Per-Index Table */
        "dm10-rainwater-table": {
            title: "Trapping Rain Water — Per-Index Height & Water Breakdown",
            render() {
                const W = 720, H = 176;
                let s = "";
                const idx = [0, 1, 2, 3, 4, 5, 6];
                const ht  = [3, 0, 2, 0, 4, 0, 2];
                const wt  = [0, 3, 1, 3, 0, 2, 0];
                const rows = [
                    { y: 14, lbl: "Index",  arr: idx, st: C.slate, bg: C.bg },
                    { y: 52, lbl: "Height", arr: ht,  st: C.amber, bg: C.amberSoft },
                    { y: 90, lbl: "Water",  arr: wt,  st: C.blue,  bg: C.blueBg },
                ];
                rows.forEach((r) => {
                    s += box(20, r.y, 96, 32, r.st, C.bg, 6, 1.4) + txt(68, r.y + 20, r.lbl, r.st, 10.5);
                    r.arr.forEach((v, i) => {
                        const hi = r.lbl === "Water" && v > 0;
                        s += box(126 + i * 82, r.y, 74, 32, hi ? C.blue : r.st, hi ? C.blueBg : C.bg, 6, hi ? 1.6 : 1.2);
                        s += txt(163 + i * 82, r.y + 20, String(v), hi ? C.blue : C.text, 11.5);
                    });
                });
                s += pill(20, 134, 680, 30, "Total Trapped Water  =  0 + 3 + 1 + 3 + 0 + 2 + 0  =  9 units", C.green, C.greenBg, 11);
                return svgWrap(W, H, s);
            },
        },

        /* 11. #19 Kadane's 2-line recurrence */
        "dm11-kadane-step": {
            title: "Kadane's Algorithm — Two-Variable Recurrence at Each Index i",
            render() {
                const W = 720, H = 148;
                let s = defsArrows();
                s += box(20, 18, 326, 72, C.blue, C.blueSoft, 9, 1.6);
                s += txt(183, 42, "1. EXTEND OR RESTART AT i", C.blue, 10.5);
                s += txt(183, 68, "currentBest = max(arr[i], currentBest + arr[i])", C.text, 10);
                s += arrow(348, 54, 376, 54, "green", C.green, 2);
                s += box(380, 18, 320, 72, C.green, C.greenSoft, 9, 1.6);
                s += txt(540, 42, "2. UPDATE GLOBAL MAXIMUM", C.green, 10.5);
                s += txt(540, 68, "globalBest = max(globalBest, currentBest)", C.text, 10.5);
                s += pill(20, 106, 680, 28, "Drop negative prefix immediately: if currentBest + arr[i] < arr[i], start fresh at arr[i]!", C.amber, C.amberSoft, 10.4);
                return svgWrap(W, H, s);
            },
        },

        /* 12. #22 fact(5) linear chain */
        "dm12-fact5-chain": {
            title: "Linear Recursion Chain — fact(5) Descending to Base Case fact(1)",
            render() {
                const W = 720, H = 148;
                let s = defsArrows();
                const items = ["fact(5)", "fact(4)", "fact(3)", "fact(2)", "fact(1)"];
                items.forEach((lbl, i) => {
                    const isBase = i === 4;
                    const x = 18 + i * 142;
                    s += node(x + 56, 54, 110, 44, lbl, isBase ? "BASE CASE = 1" : `depth ${i + 1}`, isBase ? C.green : C.blue, isBase ? C.greenBg : C.blueBg, isBase ? C.green : C.blue);
                    if (!isBase) s += arrow(x + 112, 54, x + 140, 54, "amber", C.amber, 1.8);
                });
                s += pill(18, 104, 684, 30, "1 recursive call per level → Linear chain of depth N = 5  ⇒  Time O(N), Stack Space O(N)", C.purple, C.purpleSoft, 10.5);
                return svgWrap(W, H, s);
            },
        },

        /* 13. #23 fib(5) recursion tree */
        "dm13-fib5-tree": {
            title: "Exponential Recursion Tree — fib(5) (15 Calls, Heavy Duplicate Subtrees)",
            render() {
                const W = 720, H = 266;
                let s = "";
                const N = {
                    a:  [360, 28, "fib(5)", C.blue],
                    b:  [210, 80, "fib(4)", C.blue],   c: [520, 80, "fib(3)", C.amber],
                    d:  [124, 132, "fib(3)", C.amber], e: [298, 132, "fib(2)", C.purple],
                    f:  [456, 132, "fib(2)", C.purple],g: [586, 132, "fib(1)", C.green],
                    h:  [74,  184, "fib(2)", C.purple],i: [174, 184, "fib(1)", C.green],
                    j:  [254, 184, "fib(1)", C.green], k: [342, 184, "fib(0)", C.green],
                    l:  [416, 184, "fib(1)", C.green], m: [498, 184, "fib(0)", C.green],
                    n:  [42,  234, "f(1)", C.green],   o: [108, 234, "f(0)", C.green],
                };
                [["a","b"],["a","c"],["b","d"],["b","e"],["c","f"],["c","g"],["d","h"],["d","i"],["e","j"],["e","k"],["f","l"],["f","m"],["h","n"],["h","o"]].forEach(([p,q]) => {
                    s += `<line x1="${N[p][0]}" y1="${N[p][1]+12}" x2="${N[q][0]}" y2="${N[q][1]-12}" stroke="${C.slate}" stroke-width="1.4"/>`;
                });
                Object.values(N).forEach(([x, y, l, col]) => {
                    const w = l.length > 4 ? 58 : 44;
                    s += box(x - w / 2, y - 12, w, 24, col, col === C.amber ? C.amberBg : col === C.purple ? C.purpleBg : col === C.green ? C.greenBg : C.blueBg, 6, 1.5);
                    s += txt(x, y + 4, l, C.text, 9.8);
                });
                s += pill(190, 224, 506, 28, "fib(3) computed 2× • fib(2) computed 3× → 15 total calls → O(2ⁿ)!", C.amber, C.amberSoft, 10.2);
                return svgWrap(W, H, s);
            },
        },

        /* 14. #24 Stack grows down one path then backtracks */
        "dm14-fib5-stack-reuse": {
            title: "Call Stack Space = O(N) — Stack Grows Down One Path, Then Reuses Freed Frames",
            render() {
                const W = 720, H = 260;
                let s = defsArrows();
                const steps = [
                    { y: 14,  x: 18,  w: 230, t: "Call fib(5) → push frame", st: C.blue },
                    { y: 48,  x: 46,  w: 230, t: "Call fib(4) → push frame", st: C.blue },
                    { y: 82,  x: 74,  w: 230, t: "Call fib(3) → push frame", st: C.blue },
                    { y: 116, x: 102, w: 230, t: "Call fib(2) → push frame", st: C.amber },
                    { y: 150, x: 130, w: 286, t: "Call fib(1) → push → return → POP", st: C.green },
                    { y: 184, x: 130, w: 286, t: "Call fib(0) → push → return → POP", st: C.green },
                ];
                steps.forEach((st) => {
                    s += box(st.x, st.y, st.w, 26, st.st, C.bg, 6, 1.4);
                    s += txt(st.x + 12, st.y + 17, st.t, C.text, 10, "start");
                });
                s += panel(436, 14, 268, 196, "STACK REUSE ON BACKTRACK", C.purple, C.purpleSoft);
                s += txt(570, 66, "fib(2) returns → POP", C.green, 10.5);
                s += txt(570, 96, "fib(1) pushes into", C.text, 10.5);
                s += txt(570, 114, "FREED frame slot!", C.amber, 10.5);
                s += txt(570, 146, "fib(3) returns → POP", C.green, 10.5);
                s += txt(570, 178, "Peak depth NEVER exceeds N!", C.purple, 10.5);
                s += pill(18, 222, 686, 26, "Max frames alive at once = N (the longest root-to-leaf path)  ⇒  Space = O(N)", C.green, C.greenBg, 10.5);
                return svgWrap(W, H, s);
            },
        },

        /* 15. #28 Memoized fib(5) trace */
        "dm15-fib5-memo-trace": {
            title: "Top-Down Memoization on fib(5) — 9 Calls Instead of 15!",
            render() {
                const W = 720, H = 266;
                let s = defsArrows();
                const N = {
                    f5: { x: 350, y: 30,  w: 112, h: 32, l: "fib(5) → 5", sub: "memo[5]=5", st: C.blue, bg: C.blueBg },
                    f4: { x: 204, y: 92,  w: 112, h: 32, l: "fib(4) → 3", sub: "memo[4]=3", st: C.blue, bg: C.blueBg },
                    f3r:{ x: 520, y: 92,  w: 146, h: 34, l: "fib(3) CACHED!", sub: "hit memo[3]=2 (O(1))", st: C.purple, bg: C.purpleBg },
                    f3l:{ x: 118, y: 156, w: 108, h: 32, l: "fib(3) → 2", sub: "memo[3]=2", st: C.blue, bg: C.blueBg },
                    f2r:{ x: 298, y: 156, w: 142, h: 34, l: "fib(2) CACHED!", sub: "hit memo[2]=1 (O(1))", st: C.purple, bg: C.purpleBg },
                    f2l:{ x: 76,  y: 214, w: 102, h: 30, l: "fib(2)→1", sub: "", st: C.green, bg: C.greenBg },
                    f1m:{ x: 186, y: 214, w: 86,  h: 30, l: "fib(1)=1", sub: "", st: C.green, bg: C.greenBg },
                };
                [["f5","f4",C.blue],["f5","f3r",C.purple],["f4","f3l",C.blue],["f4","f2r",C.purple],["f3l","f2l",C.green],["f3l","f1m",C.green]].forEach(([a,b,col]) => {
                    const A = N[a], B = N[b];
                    s += `<line x1="${A.x}" y1="${A.y+A.h/2}" x2="${B.x}" y2="${B.y-B.h/2}" stroke="${col}" stroke-width="1.7" ${col===C.purple?'stroke-dasharray="4 3"':""}/>`;
                });
                Object.values(N).forEach((n) => { s += node(n.x, n.y, n.w, n.h, n.l, n.sub, n.st, n.bg, n.st); });

                s += box(404, 154, 298, 76, C.green, C.greenSoft, 8, 1.5);
                s += txt(553, 176, "Final memo = {2:1, 3:2, 4:3, 5:5}", C.green, 10.2);
                s += txt(553, 198, "Total calls: 9 (memo) vs 15 (naive)", C.text, 10.2);
                s += txt(553, 218, "fib(2) & fib(3) computed ONLY ONCE!", C.amber, 10);
                return svgWrap(W, H, s);
            },
        },

        /* 16. #29 Bottom-Up Tabulation dp[] fill */
        "dm16-fib5-tabulation": {
            title: "Bottom-Up Tabulation (Iterative DP) — Filling dp[0..5] Left to Right",
            render() {
                const W = 720, H = 206;
                let s = defsArrows();
                const vals = [0, 1, 1, 2, 3, 5];
                const notes = ["base", "base", "1+0", "1+1", "2+1", "3+2"];
                vals.forEach((v, i) => {
                    const x = 36 + i * 112;
                    const isBase = i < 2, isAns = i === 5;
                    const st = isAns ? C.green : isBase ? C.amber : C.blue;
                    const bg = isAns ? C.greenBg : isBase ? C.amberBg : C.blueBg;
                    s += box(x, 42, 92, 50, st, bg, 8, 1.7);
                    s += txt(x + 46, 64, `dp[${i}] = ${v}`, C.text, 11.5);
                    s += txt(x + 46, 82, notes[i], st, 9.5);
                    if (i < 5) s += arrow(x + 93, 67, x + 110, 67, "blue", C.blue, 1.6);
                });
                s += txt(360, 24, "for i in range(2, n + 1):  dp[i] = dp[i - 1] + dp[i - 2]", C.amber, 11);
                s += pill(36, 112, 326, 30, "Zero recursion — simple O(N) loop!", C.blue, C.blueSoft, 10.5);
                s += pill(378, 112, 306, 30, "return dp[5] = 5  (4 iterations)", C.green, C.greenBg, 10.8);
                s += pill(36, 156, 648, 30, "Each dp[i] reads only dp[i-1] and dp[i-2], which are already computed!", C.purple, C.purpleSoft, 10.4);
                return svgWrap(W, H, s);
            },
        },

        /* 17. #40 Infix / Postfix / Prefix */
        "dm17-infix-postfix-prefix": {
            title: "Expression Notations — Infix, Postfix (RPN) & Prefix Evaluation",
            render() {
                const W = 720, H = 204;
                let s = "";
                const rows = [
                    { y: 14,  tag: "INFIX",   st: C.blue,   expr: "1 + 2 + 3 * 4 - 5 / 6 + 7 - 8 * 9", note: "Operators between operands (needs precedence)" },
                    { y: 66,  tag: "POSTFIX", st: C.green,  expr: "1 2 + 3 4 * + 5 6 / - 7 + 8 9 * -", note: "Operators after operands (1 stack pass!)" },
                    { y: 118, tag: "PREFIX",  st: C.purple, expr: "- + - + + 1 2 * 3 4 / 5 6 7 * 8 9", note: "Operators before operands (right-to-left)" },
                ];
                rows.forEach((r) => {
                    s += box(16, r.y, 100, 42, r.st, C.bg, 8, 1.6) + txt(66, r.y + 25, r.tag, r.st, 11);
                    s += box(126, r.y, 578, 42, r.st, C.blueSoft, 8, 1.4);
                    s += txt(140, r.y + 18, r.expr, C.text, 10.8, "start");
                    s += txt(140, r.y + 34, r.note, C.muted, 9.2, "start");
                });
                s += pill(16, 168, 688, 26, "All three evaluate to the exact same value:  -50.833  (with standard precedence)", C.amber, C.amberSoft, 10.5);
                return svgWrap(W, H, s);
            },
        },

        /* 18. #57 Valid BST vs Invalid BST Trap */
        "dm18-bst-valid-vs-invalid": {
            title: "Valid BST vs Invalid BST (Ancestor-Bound Trap!)",
            render() {
                const W = 720, H = 264;
                let s = "";
                s += panel(14, 12, 344, 200, "VALID BST (IN-ORDER SORTED)", C.green, C.greenSoft);
                const V = {
                    n8: [180, 62, "8"], n3: [108, 102, "3"], n10: [252, 102, "10"],
                    n1: [62, 144, "1"], n6: [148, 144, "6"], n14: [298, 144, "14"],
                    n4: [122, 186, "4"], n7: [176, 186, "7"], n13: [268, 186, "13"],
                };
                [["n8","n3"],["n8","n10"],["n3","n1"],["n3","n6"],["n10","n14"],["n6","n4"],["n6","n7"],["n14","n13"]].forEach(([a,b]) => {
                    s += `<line x1="${V[a][0]}" y1="${V[a][1]}" x2="${V[b][0]}" y2="${V[b][1]}" stroke="${C.green}" stroke-width="1.5"/>`;
                });
                Object.values(V).forEach(([x, y, l]) => {
                    s += `<circle cx="${x}" cy="${y}" r="14" fill="${C.bg}" stroke="${C.green}" stroke-width="1.6"/>` + txt(x, y + 4, l, C.text, 10.5);
                });

                s += panel(374, 12, 332, 200, "INVALID BST (ANCESTOR TRAP!)", C.red, C.redSoft);
                const I = {
                    n10: [524, 64, "10", C.blue], n5: [458, 114, "5", C.blue], n15: [590, 114, "15", C.blue],
                    n2: [418, 168, "2", C.blue], n12: [502, 168, "12", C.red],
                };
                [["n10","n5"],["n10","n15"],["n5","n2"],["n5","n12"]].forEach(([a,b]) => {
                    s += `<line x1="${I[a][0]}" y1="${I[a][1]}" x2="${I[b][0]}" y2="${I[b][1]}" stroke="${b==='n12'?C.red:C.slate}" stroke-width="1.6"/>`;
                });
                Object.values(I).forEach(([x, y, l, col]) => {
                    s += `<circle cx="${x}" cy="${y}" r="15" fill="${col===C.red?C.redBg:C.bg}" stroke="${col}" stroke-width="1.8"/>` + txt(x, y + 4, l, C.text, 10.8);
                });
                s += txt(608, 164, "← 12 > 10!", C.red, 10.5);
                s += txt(608, 179, "violates root 10!", C.amber, 9.5);

                s += pill(14, 222, 692, 30, "In-order [1,3,4,6,7,8,10,13,14] is strictly sorted • Always pass (minBound, maxBound) down!", C.amber, C.amberSoft, 10.2);
                return svgWrap(W, H, s);
            },
        },

        /* 19. #58 BST Deletion 3 Cases */
        "dm19-bst-delete-3cases": {
            title: "BST Deletion — All 3 Structural Cases (Leaf, 1-Child, 2-Child Successor)",
            render() {
                const W = 720, H = 204;
                let s = defsArrows();
                const drawMini = (ox, title, st, bg, before, after, note) => {
                    s += panel(ox, 12, 224, 180, title, st, bg);
                    const drawT = (tx, nodes, edges) => {
                        edges.forEach(([a, b]) => s += `<line x1="${tx+nodes[a][0]}" y1="${nodes[a][1]}" x2="${tx+nodes[b][0]}" y2="${nodes[b][1]}" stroke="${C.slate}" stroke-width="1.4"/>`);
                        Object.values(nodes).forEach(([x, y, l, c]) => {
                            s += `<circle cx="${tx+x}" cy="${y}" r="12" fill="${C.bg}" stroke="${c||st}" stroke-width="1.6"/>` + txt(tx + x, y + 4, l, C.text, 10);
                        });
                    };
                    drawT(ox + 12, before.n, before.e);
                    s += arrow(ox + 98, 96, ox + 124, 96, "amber", C.amber, 1.8);
                    drawT(ox + 126, after.n, after.e);
                    s += txt(ox + 112, 178, note, st, 9.4);
                };
                drawMini(14, "CASE 1: LEAF (1)", C.green, C.greenSoft,
                    { n: { a:[44,64,"5"], b:[22,102,"3"], c:[66,102,"7"], d:[10,140,"1",C.red] }, e: [["a","b"],["a","c"],["b","d"]] },
                    { n: { a:[44,64,"5"], b:[22,102,"3"], c:[66,102,"7"] }, e: [["a","b"],["a","c"]] },
                    "Simply unlink leaf node 1");
                drawMini(248, "CASE 2: 1-CHILD (6)", C.blue, C.blueSoft,
                    { n: { a:[44,64,"5"], b:[22,102,"3"], c:[66,102,"6",C.red], d:[80,140,"7",C.green] }, e: [["a","b"],["a","c"],["c","d"]] },
                    { n: { a:[44,64,"5"], b:[22,102,"3"], c:[66,102,"7",C.green] }, e: [["a","b"],["a","c"]] },
                    "Bypass 6 → link parent to 7");
                drawMini(482, "CASE 3: 2-CHILD (5)", C.purple, C.purpleSoft,
                    { n: { a:[44,64,"5",C.red], b:[22,102,"3"], c:[66,102,"7"], d:[52,140,"6",C.amber] }, e: [["a","b"],["a","c"],["c","d"]] },
                    { n: { a:[44,64,"6",C.amber], b:[22,102,"3"], c:[66,102,"7"] }, e: [["a","b"],["a","c"]] },
                    "Replace with in-order successor 6");
                return svgWrap(W, H, s);
            },
        },

        /* 20. #59 Balanced vs Skewed BST */
        "dm20-bst-balanced-vs-skewed": {
            title: "Balanced BST O(log N) vs Skewed BST O(N) Degenerate Chain",
            render() {
                const W = 720, H = 236;
                let s = "";
                s += panel(14, 12, 336, 212, "BALANCED BST (insert: 4,2,6,1,3,5,7)", C.green, C.greenSoft);
                const B = { n4:[182,66,"4"], n2:[114,112,"2"], n6:[250,112,"6"], n1:[80,158,"1"], n3:[148,158,"3"], n5:[216,158,"5"], n7:[284,158,"7"] };
                [["n4","n2"],["n4","n6"],["n2","n1"],["n2","n3"],["n6","n5"],["n6","n7"]].forEach(([a,b]) => s += `<line x1="${B[a][0]}" y1="${B[a][1]}" x2="${B[b][0]}" y2="${B[b][1]}" stroke="${C.green}" stroke-width="1.6"/>`);
                Object.values(B).forEach(([x,y,l]) => { s += `<circle cx="${x}" cy="${y}" r="14" fill="${C.bg}" stroke="${C.green}" stroke-width="1.6"/>` + txt(x, y + 4, l, C.text, 11); });
                s += pill(28, 186, 308, 26, "Height = O(log N)  •  Ops = O(log N)", C.green, C.greenBg, 10.2);

                s += panel(370, 12, 336, 212, "SKEWED BST (insert: 1, 2, 3, 4)", C.red, C.redSoft);
                const S = [[440,62,"1"],[496,94,"2"],[552,126,"3"],[608,158,"4"]];
                for (let i = 0; i < 3; i++) s += `<line x1="${S[i][0]}" y1="${S[i][1]}" x2="${S[i+1][0]}" y2="${S[i+1][1]}" stroke="${C.red}" stroke-width="1.8"/>`;
                S.forEach(([x,y,l]) => { s += `<circle cx="${x}" cy="${y}" r="14" fill="${C.redBg}" stroke="${C.red}" stroke-width="1.6"/>` + txt(x, y + 4, l, C.text, 11); });
                s += pill(384, 186, 308, 26, "Height = O(N) (Linked List!)  •  Ops = O(N)", C.red, C.redBg, 10.2);
                return svgWrap(W, H, s);
            },
        },

        /* 21. #69 Subsets of {1,2,3} */
        "dm21-subsets-example": {
            title: "Subsets of {1, 2, 3} — Order Does NOT Matter (2³ = 8 Subsets)",
            render() {
                const W = 720, H = 152;
                let s = "";
                const items = ["{}", "{1}", "{2}", "{3}", "{1, 2}", "{1, 3}", "{2, 3}", "{1, 2, 3}"];
                items.forEach((it, i) => {
                    const r = Math.floor(i / 4), c = i % 4;
                    s += box(24 + c * 172, 16 + r * 46, 156, 34, C.blue, C.blueBg, 8, 1.5);
                    s += txt(102 + c * 172, 37 + r * 46, it, C.text, 11.5);
                });
                s += pill(24, 112, 672, 28, "Set equality: {2, 1} == {1, 2}  •  {3, 1, 2} == {1, 2, 3}  •  Total = 2ⁿ = 8", C.amber, C.amberSoft, 10.4);
                return svgWrap(W, H, s);
            },
        },

        /* 22. #70 Subsequences of [1,2,3] */
        "dm22-subsequences-example": {
            title: "Subsequences of [1, 2, 3] — Relative Order Maintained, Contiguity Optional (2³ = 8)",
            render() {
                const W = 720, H = 152;
                let s = "";
                const items = ["[]", "[1]", "[2]", "[3]", "[1, 2]", "[1, 3] ★", "[2, 3]", "[1, 2, 3]"];
                items.forEach((it, i) => {
                    const r = Math.floor(i / 4), c = i % 4;
                    const hi = i === 5;
                    s += box(24 + c * 172, 16 + r * 46, 156, 34, hi ? C.amber : C.purple, hi ? C.amberBg : C.purpleBg, 8, 1.5);
                    s += txt(102 + c * 172, 37 + r * 46, it, C.text, 11.5);
                });
                s += pill(24, 112, 672, 28, "★ [1, 3] skips 2 while preserving order 1 before 3  •  Total = 2ⁿ = 8", C.purple, C.purpleSoft, 10.4);
                return svgWrap(W, H, s);
            },
        },

        /* 23. #71 Subarrays of [1,2,3] */
        "dm23-subarrays-example": {
            title: "Subarrays of [1, 2, 3] — Must Be Contiguous (N(N+1)/2 = 6 Non-Empty)",
            render() {
                const W = 720, H = 136;
                let s = "";
                const items = ["[1]", "[2]", "[3]", "[1, 2]", "[2, 3]", "[1, 2, 3]"];
                items.forEach((it, i) => {
                    s += box(24 + i * 114, 20, 102, 42, C.green, C.greenBg, 8, 1.6);
                    s += txt(75 + i * 114, 45, it, C.text, 11.5);
                });
                s += pill(24, 82, 672, 34, "Contiguous slices ONLY: [1, 3] is NOT a subarray!  •  Count = N(N+1)/2 = 6", C.green, C.greenSoft, 10.6);
                return svgWrap(W, H, s);
            },
        },

        /* 24. #88 Morris Traversal Threaded Tree */
        "dm24-morris-threaded-tree": {
            title: "Morris In-Order Traversal — Temporary Predecessor Threads (O(1) Space)",
            render() {
                const W = 720, H = 266;
                let s = defsArrows();
                const T = {
                    n10: [240, 34], n20: [130, 88], n30: [350, 88],
                    n40: [64, 146], n50: [190, 146], n60: [404, 146],
                    n70: [148, 204], n80: [232, 204], n90: [364, 204],
                };
                [["n10","n20"],["n10","n30"],["n20","n40"],["n20","n50"],["n30","n60"],["n50","n70"],["n50","n80"],["n60","n90"]].forEach(([a,b]) => {
                    s += `<line x1="${T[a][0]}" y1="${T[a][1]}" x2="${T[b][0]}" y2="${T[b][1]}" stroke="${C.blue}" stroke-width="1.6"/>`;
                });
                // Dashed amber Morris threads
                s += `<path d="M 76 136 Q 108 122 118 98" fill="none" stroke="${C.amber}" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#arr-amber)"/>`;
                s += `<path d="M 162 194 Q 180 176 184 162" fill="none" stroke="${C.amber}" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#arr-amber)"/>`;
                s += `<path d="M 244 190 Q 272 114 252 48" fill="none" stroke="${C.amber}" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#arr-amber)"/>`;
                s += `<path d="M 378 194 Q 396 176 400 162" fill="none" stroke="${C.amber}" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#arr-amber)"/>`;

                Object.entries(T).forEach(([k, [x, y]]) => {
                    s += `<circle cx="${x}" cy="${y}" r="16" fill="${C.bg}" stroke="${C.blue}" stroke-width="1.7"/>` + txt(x, y + 4, k.slice(1), C.text, 10.8);
                });

                s += panel(456, 20, 248, 186, "4 TEMPORARY THREADS", C.amber, C.amberSoft);
                ["40.right ⇢ 20", "70.right ⇢ 50", "80.right ⇢ 10", "90.right ⇢ 60"].forEach((t, i) => {
                    s += box(472, 60 + i * 34, 216, 26, C.amber, C.bg, 6, 1.3) + txt(580, 77 + i * 34, t, C.amber, 10.5);
                });
                s += pill(16, 228, 688, 28, "In-Order Result:  [40, 20, 70, 50, 80, 10, 30, 90, 60]  (Zero recursion stack!)", C.green, C.greenBg, 10.5);
                return svgWrap(W, H, s);
            },
        },

        /* 25. #89 Morris Traversal 13-Step Trace */
        "dm25-morris-trace": {
            title: "Morris Traversal Step-by-Step Execution Trace (Steps 1–13)",
            render() {
                const W = 720, H = 376;
                let s = "";
                const rows = [
                    ["1", "10", "80", "null", "thread 80 → 10, curr = 20", C.amber],
                    ["2", "20", "40", "null", "thread 40 → 20, curr = 40", C.amber],
                    ["3", "40", "-", "-", "no left: VISIT 40, curr = 20 (via thread)", C.green],
                    ["4", "20", "40", "20", "break thread, VISIT 20, curr = 50", C.purple],
                    ["5", "50", "70", "null", "thread 70 → 50, curr = 70", C.amber],
                    ["6", "70", "-", "-", "no left: VISIT 70, curr = 50 (via thread)", C.green],
                    ["7", "50", "70", "50", "break thread, VISIT 50, curr = 80", C.purple],
                    ["8", "80", "-", "-", "no left: VISIT 80, curr = 10 (via thread)", C.green],
                    ["9", "10", "80", "10", "break thread, VISIT 10, curr = 30", C.purple],
                    ["10", "30", "-", "-", "no left: VISIT 30, curr = 60", C.green],
                    ["11", "60", "90", "null", "thread 90 → 60, curr = 90", C.amber],
                    ["12", "90", "-", "-", "no left: VISIT 90, curr = 60 (via thread)", C.green],
                    ["13", "60", "90", "60", "break thread, VISIT 60, curr = null", C.purple],
                ];
                // Header
                const cols = [[14,44,"Step"],[62,54,"curr"],[120,54,"pred"],[178,86,"pred.right"],[268,438,"Action"]];
                cols.forEach(([x,w,t]) => { s += box(x, 10, w, 24, C.slate, C.bg, 5, 1.2) + txt(x+w/2, 26, t, C.amber, 9.5); });
                rows.forEach((r, i) => {
                    const y = 38 + i * 23;
                    s += box(14, y, 44, 20, C.slate, C.bg, 4, 0.8) + txt(36, y+14, r[0], C.muted, 9.5);
                    s += box(62, y, 54, 20, C.blue, C.bg, 4, 0.8) + txt(89, y+14, r[1], C.text, 9.5);
                    s += box(120, y, 54, 20, C.slate, C.bg, 4, 0.8) + txt(147, y+14, r[2], C.sub, 9.5);
                    s += box(178, y, 86, 20, C.slate, C.bg, 4, 0.8) + txt(221, y+14, r[3], C.sub, 9.5);
                    s += box(268, y, 438, 20, r[5], C.bg, 4, 1) + txt(278, y+14, r[4], r[5], 9.5, "start");
                });
                s += pill(14, 342, 692, 26, "Result: [40, 20, 70, 50, 80, 10, 30, 90, 60]  •  Amber = Create Thread | Green = Visit | Purple = Break & Visit", C.green, C.greenBg, 9.8);
                return svgWrap(W, H, s);
            },
        },

        /* 26. #98 Collision Resolution Hierarchy */
        "dm26-hashing-collisions": {
            title: "Hash Table Collision Resolution Techniques",
            render() {
                const W = 720, H = 204;
                let s = defsArrows();
                s += box(220, 14, 280, 36, C.amber, C.amberBg, 9, 1.7) + txt(360, 36, "Collision Resolution Techniques", C.text, 11.2);
                s += arrow(290, 50, 176, 86, "blue", C.blue, 1.8);
                s += arrow(430, 50, 514, 86, "purple", C.purple, 1.8);

                s += panel(18, 88, 316, 102, "OPEN HASHING (SEPARATE)", C.blue, C.blueSoft);
                s += box(46, 134, 260, 38, C.green, C.greenBg, 8, 1.6) + txt(176, 157, "Chaining (Linked Lists / Buckets)", C.text, 10.8);

                s += panel(356, 88, 346, 102, "CLOSED HASHING (OPEN ADDRESSING)", C.purple, C.purpleSoft);
                [["Linear Probing", 368], ["Quadratic Probing", 482], ["Double Hashing", 596]].forEach(([t, x]) => {
                    s += box(x, 134, 102, 38, C.purple, C.bg, 7, 1.4) + txt(x + 51, 157, t, C.text, 9.2);
                });
                return svgWrap(W, H, s);
            },
        },

        /* 27. #99 Separate Chaining Buckets */
        "dm27-hash-chaining": {
            title: "Separate Chaining Hash Table — Buckets 0..9 (key % 10)",
            render() {
                const W = 720, H = 266;
                let s = defsArrows();
                const buckets = [
                    [0, [30, 20]], [1, []], [2, [42, 62]], [3, []], [4, []],
                    [5, [45, 75]], [6, [36]], [7, [37, 67]], [8, []], [9, [99, 59]],
                ];
                buckets.forEach(([idx, chain], i) => {
                    const col = i < 5 ? 0 : 1;
                    const row = i % 5;
                    const ox = col === 0 ? 20 : 374;
                    const y = 16 + row * 48;
                    const has = chain.length > 0;
                    s += box(ox, y, 52, 34, has ? C.blue : C.slate, has ? C.blueBg : C.bg, 6, 1.5);
                    s += txt(ox + 26, y + 21, `[${idx}]`, has ? C.blue : C.muted, 11);
                    if (!has) {
                        s += txt(ox + 88, y + 21, "null", C.muted, 10, "start");
                    } else {
                        chain.forEach((v, ci) => {
                            const nx = ox + 78 + ci * 92;
                            s += arrow(ci === 0 ? ox + 52 : nx - 26, y + 17, nx - 2, y + 17, "amber", C.amber, 1.6);
                            s += box(nx, y, 64, 34, C.green, C.greenBg, 7, 1.5) + txt(nx + 32, y + 21, String(v), C.text, 11.5);
                        });
                    }
                });
                return svgWrap(W, H, s);
            },
        },

        /* 28. #107 Min-Heap vs Max-Heap Properties */
        "dm28-heap-properties": {
            title: "Binary Heap Properties — Complete Binary Tree + Min-Heap vs Max-Heap Order",
            render() {
                const W = 720, H = 266;
                let s = "";
                s += panel(14, 12, 336, 206, "EXAMPLE 1: MIN-HEAP (parent <= children)", C.green, C.greenSoft);
                const minArr = [5, 12, 20, 25, 13, 24, 22, 35, 34];
                const drawSubHeap = (ox, arr, st, bg) => {
                    const pos = [];
                    for (let i = 0; i < arr.length; i++) {
                        const lvl = Math.floor(Math.log2(i + 1));
                        const idx = i - (Math.pow(2, lvl) - 1);
                        const slots = Math.pow(2, lvl);
                        pos.push([ox + 18 + ((idx + 0.5) / slots) * 300, 62 + lvl * 42]);
                    }
                    for (let i = 1; i < arr.length; i++) {
                        const p = Math.floor((i - 1) / 2);
                        s += `<line x1="${pos[p][0]}" y1="${pos[p][1]}" x2="${pos[i][0]}" y2="${pos[i][1]}" stroke="${st}" stroke-width="1.4"/>`;
                    }
                    for (let i = 0; i < arr.length; i++) {
                        const [x, y] = pos[i];
                        s += `<circle cx="${x}" cy="${y}" r="13" fill="${C.bg}" stroke="${i===0?C.amber:st}" stroke-width="1.6"/>`;
                        s += `<circle cx="${x}" cy="${y}" r="13" fill="${i===0?C.amberBg:bg}" stroke="none"/>`;
                        s += txt(x, y + 4, String(arr[i]), C.text, 10);
                    }
                };
                drawSubHeap(14, minArr, C.green, C.greenBg);

                s += panel(370, 12, 336, 206, "EXAMPLE 2: MAX-HEAP (parent >= children)", C.purple, C.purpleSoft);
                drawSubHeap(370, [58, 39, 26, 34, 12, 3, 9, 16, 1], C.purple, C.purpleBg);

                s += pill(14, 228, 692, 26, "1) Complete Binary Tree (filled left→right)   •   2) Heap Order Property holds at every node!", C.amber, C.amberSoft, 10.4);
                return svgWrap(W, H, s);
            },
        },

        /* 29. #108 & #113 Initial Unheapified Array + Tree */
        "dm29-heap-init-array": {
            title: "Initial Unsorted Array Represented as a Complete Binary Tree",
            render: () => heapTreeSVG([8, 10, 1, 6, 12, 19, 15, 3, 7], { showArr: true, stroke: C.blue, fill: C.blueBg, footer: "Parent of i = floor((i-1)/2)  •  Left = 2i + 1  •  Right = 2i + 2" }),
        },

        /* 30. #109 & #114 Min-Heap Array After Heapify */
        "dm30-minheap-array": {
            title: "Min-Heap Array Representation (After Heapify)",
            render: () => heapArrayStripSVG([1, 3, 8, 6, 12, 19, 15, 10, 7], "Min-Heap Array — Minimum Element Always at Index 0", C.green, C.greenBg),
        },

        /* 31. #110 & #115 Min-Heap Tree After Heapify */
        "dm31-minheap-tree": {
            title: "Min-Heap Tree (After Heapify) — Root = 1",
            render: () => heapTreeSVG([1, 3, 8, 6, 12, 19, 15, 10, 7], { stroke: C.green, fill: C.greenBg, hl: { 0: { st: C.amber, bg: C.amberBg } }, footer: "Every parent <= both children  •  Root [0] = 1 (Global Min)" }),
        },

        /* 32. #111 & #116 Max-Heap Array After Heapify */
        "dm32-maxheap-array": {
            title: "Max-Heap Array Representation (After Heapify)",
            render: () => heapArrayStripSVG([19, 10, 15, 7, 8, 1, 12, 3, 6], "Max-Heap Array — Maximum Element Always at Index 0", C.purple, C.purpleBg),
        },

        /* 33. #112 & #117 Max-Heap Tree After Heapify */
        "dm33-maxheap-tree": {
            title: "Max-Heap Tree (After Heapify) — Root = 19",
            render: () => heapTreeSVG([19, 10, 15, 7, 8, 1, 12, 3, 6], { stroke: C.purple, fill: C.purpleBg, hl: { 0: { st: C.amber, bg: C.amberBg } }, footer: "Every parent >= both children  •  Root [0] = 19 (Global Max)" }),
        },

        /* 34. #118 Heap violation check (14, 13, 10, 7, 6, 5, 2, 1, 9) */
        "dm34-heap-violation": {
            title: "Heap Property Check — Spot the Violation at Node 7 → Child 9!",
            render: () => heapTreeSVG([14, 13, 10, 7, 6, 5, 2, 1, 9], { showIdx: false, stroke: C.blue, fill: C.blueBg, hl: { 3: { st: C.amber, bg: C.amberBg }, 8: { st: C.red, bg: C.redBg } }, footer: "VIOLATION: Child 9 > Parent 7! Not a valid Max-Heap until 9 bubbles up!", footerCol: C.red, footerBg: C.redSoft }),
        },

        /* 35. #121 Odd vs Even Length Median */
        "dm35-median-definition": {
            title: "Median Definition — Odd Length vs Even Length Arrays",
            render() {
                const W = 720, H = 228;
                let s = "";
                s += panel(14, 12, 336, 136, "ODD LENGTH (N = 5)", C.green, C.greenSoft);
                [1, 3, 7, 9, 15].forEach((v, i) => {
                    const hi = i === 2;
                    s += box(34 + i * 60, 52, 52, 34, hi ? C.amber : C.green, hi ? C.amberBg : C.bg, 6, hi ? 2 : 1.3);
                    s += txt(60 + i * 60, 73, String(v), hi ? C.amber : C.text, 12);
                });
                s += pill(34, 102, 296, 30, "Single Middle Element → Median = 7", C.green, C.greenBg, 10.5);

                s += panel(370, 12, 336, 136, "EVEN LENGTH (N = 6)", C.blue, C.blueSoft);
                [1, 3, 5, 7, 9, 10].forEach((v, i) => {
                    const hi = i === 2 || i === 3;
                    s += box(386 + i * 51, 52, 45, 34, hi ? C.amber : C.blue, hi ? C.amberBg : C.bg, 6, hi ? 2 : 1.3);
                    s += txt(408 + i * 51, 73, String(v), hi ? C.amber : C.text, 11.5);
                });
                s += pill(386, 102, 304, 30, "Middle Pair (5, 7) → Avg Median = 6", C.blue, C.blueBg, 10.5);

                s += pill(14, 162, 220, 48, "Lower Median: 1st mid (5)", C.purple, C.purpleSoft, 10);
                s += pill(250, 162, 220, 48, "Upper Median: 2nd mid (7)", C.amber, C.amberSoft, 10);
                s += pill(486, 162, 220, 48, "Average: (5 + 7) / 2 = 6", C.green, C.greenSoft, 10);
                return svgWrap(W, H, s);
            },
        },

        /* 36. #123 Heap Insert Step 1 (Initial Min-Heap) */
        "dm36-heap-ins-1": {
            title: "Min-Heap Insert Step 1 — Initial Min-Heap (9 Nodes)",
            render: () => heapTreeSVG([5, 12, 20, 25, 13, 24, 22, 35, 94], { stroke: C.blue, fill: C.blueBg, footer: "Ready to insert 10 at next available leaf index [9]" }),
        },

        /* 37. #124 Heap Insert Step 2 (Append 10 at leaf) */
        "dm37-heap-ins-2": {
            title: "Min-Heap Insert Step 2 — Append 10 at Next Leaf [9] (Violates Parent 13!)",
            render: () => heapTreeSVG([5, 12, 20, 25, 13, 24, 22, 35, 94, 10], { stroke: C.blue, fill: C.blueBg, hl: { 9: { st: C.red, bg: C.redBg }, 4: { st: C.amber, bg: C.amberBg } }, footer: "10 < parent 13 (and 10 < grandparent 12) → Bubble Up (Sift-Up)!", footerCol: C.amber, footerBg: C.amberSoft }),
        },

        /* 38. #125 Heap Insert Step 3 (After Bubble-Up) */
        "dm38-heap-ins-3": {
            title: "Min-Heap Insert Step 3 — After Sift-Up (10 Swapped With 13, Then 12)",
            render: () => heapTreeSVG([5, 10, 20, 25, 12, 24, 22, 35, 94, 13], { stroke: C.green, fill: C.greenBg, hl: { 1: { st: C.amber, bg: C.amberBg }, 4: { st: C.blue, bg: C.blueBg }, 9: { st: C.blue, bg: C.blueBg } }, footer: "10 > root 5 → STOP! Min-Heap property restored in O(log N) swaps!" }),
        },

        /* 39. #127 Heap Delete-Min Step 1 (Initial) */
        "dm39-heap-del-1": {
            title: "Min-Heap Extract-Min Step 1 — Root 2(0) to Remove, Last Leaf = 20(7)",
            render: () => heapTreeSVG([2, 4, 5, 11, 6, 7, 8, 20], { stroke: C.blue, fill: C.blueBg, hl: { 0: { st: C.red, bg: C.redBg }, 7: { st: C.amber, bg: C.amberBg } }, footer: "Swap root 2 with last leaf 20, then pop 2 from the end" }),
        },

        /* 40. #128 Heap Delete-Min Step 2 (20 at Root) */
        "dm40-heap-del-2": {
            title: "Min-Heap Extract-Min Step 2 — 20 Placed at Root (Violates Children 4 & 5!)",
            render: () => heapTreeSVG([20, 4, 5, 11, 6, 7, 8], { stroke: C.blue, fill: C.blueBg, hl: { 0: { st: C.red, bg: C.redBg }, 1: { st: C.amber, bg: C.amberBg } }, footer: "20 > min(4, 5) → Sift-Down by swapping with smaller child (4), then (6)!", footerCol: C.amber, footerBg: C.amberSoft }),
        },

        /* 41. #129 Heap Delete-Min Step 3 (Restored) */
        "dm41-heap-del-3": {
            title: "Min-Heap Extract-Min Step 3 — After Sift-Down (Min-Heap Restored!)",
            render: () => heapTreeSVG([4, 6, 5, 11, 20, 7, 8], { stroke: C.green, fill: C.greenBg, hl: { 0: { st: C.green, bg: C.greenBg }, 4: { st: C.amber, bg: C.amberBg } }, footer: "20 settled at leaf [4] • Root is now 4 • Total work = O(log N)" }),
        },

        /* 42. #133 Running Median Two-Heap Balance */
        "dm42-two-heaps-median": {
            title: "Running Median — Two-Heap Partition (Max-Heap Lower + Min-Heap Upper)",
            render() {
                const W = 720, H = 186;
                let s = "";
                s += panel(16, 14, 316, 110, "MAX-HEAP (LOWER HALF)", C.purple, C.purpleSoft);
                [10, 8, 5].forEach((v, i) => {
                    s += box(42 + i * 92, 60, 78, 42, i === 0 ? C.amber : C.purple, i === 0 ? C.amberBg : C.bg, 7, i === 0 ? 2 : 1.5);
                    s += txt(81 + i * 92, 85, String(v), i === 0 ? C.amber : C.text, 13);
                });
                s += txt(81, 114, "TOP = 10", C.amber, 9.2);

                s += panel(388, 14, 316, 110, "MIN-HEAP (UPPER HALF)", C.blue, C.blueSoft);
                [12, 15, 20].forEach((v, i) => {
                    s += box(414 + i * 92, 60, 78, 42, i === 0 ? C.amber : C.blue, i === 0 ? C.amberBg : C.bg, 7, i === 0 ? 2 : 1.5);
                    s += txt(453 + i * 92, 85, String(v), i === 0 ? C.amber : C.text, 13);
                });
                s += txt(453, 114, "TOP = 12", C.amber, 9.2);

                s += pill(16, 140, 688, 32, "Equal sizes (3 vs 3)  ⇒  Median = (MaxHeap.top + MinHeap.top) / 2 = (10 + 12) / 2 = 11!", C.green, C.greenBg, 10.8);
                return svgWrap(W, H, s);
            },
        },

        /* 43. #134 Activity Selection Timeline */
        "dm43-activity-selection": {
            title: "Greedy Activity Selection — Earliest Finish Time First",
            render() {
                const W = 720, H = 184;
                let s = "";
                const ox = 56, unit = 64;
                for (let t = 1; t <= 10; t++) {
                    const x = ox + (t - 1) * unit;
                    s += `<line x1="${x}" y1="22" x2="${x}" y2="128" stroke="${C.slate}" stroke-opacity="0.2" stroke-dasharray="3 3"/>`;
                    s += txt(x, 142, String(t), C.muted, 9.5);
                }
                const acts = [
                    { a: 1, b: 2, y: 26, pick: true },
                    { a: 2, b: 3, y: 66, pick: false },
                    { a: 3, b: 6, y: 26, pick: true },
                    { a: 6, b: 7, y: 26, pick: true },
                    { a: 8, b: 9, y: 26, pick: true },
                ];
                acts.forEach((iv) => {
                    const x = ox + (iv.a - 1) * unit;
                    const w = (iv.b - iv.a) * unit;
                    s += box(x, iv.y, w, 30, iv.pick ? C.green : C.red, iv.pick ? C.greenBg : C.redSoft, 6, 1.6, iv.pick ? "" : 'stroke-dasharray="4 3"');
                    s += txt(x + w / 2, iv.y + 19, `(${iv.a},${iv.b})`, iv.pick ? C.text : C.red, 10.5);
                });
                s += txt(ox + 1.5 * unit, 112, "skipped / alt", C.muted, 9);
                s += pill(16, 150, 688, 24, "Selected 4 Non-Overlapping Activities: (1,2), (3,6), (6,7), (8,9)", C.green, C.greenBg, 10.4);
                return svgWrap(W, H, s);
            },
        },

        /* 44. #136 Job Scheduling Min-Heap Trace */
        "dm44-job-heap-trace": {
            title: "Greedy Job Scheduling — Min-Heap Trace Sorted by Deadline",
            render() {
                const W = 720, H = 292;
                let s = "";
                s += pill(14, 10, 692, 26, "Sorted (deadline, profit): (1,5), (3,2), (3,7), (3,1), (5,4), (5,3), (6,8), (8,1)", C.blue, C.blueSoft, 10);
                const steps = [
                    ["(1, 5)", "push 5 → [5]", "size 1 <= 1 OK", C.green],
                    ["(3, 2)", "push 2 → [2, 5]", "size 2 <= 3 OK", C.green],
                    ["(3, 7)", "push 7 → [2, 5, 7]", "size 3 <= 3 OK", C.green],
                    ["(3, 1)", "push 1 → size 4 > 3 → POP 1 → [2, 5, 7]", "DROP MIN (1)!", C.red],
                    ["(5, 4)", "push 4 → [2, 4, 7, 5]", "size 4 <= 5 OK", C.green],
                    ["(5, 3)", "push 3 → [2, 3, 7, 5, 4]", "size 5 <= 5 OK", C.green],
                    ["(6, 8)", "push 8 → [2, 3, 7, 5, 4, 8]", "size 6 <= 6 OK", C.green],
                    ["(8, 1)", "push 1 → [1, 3, 2, 5, 4, 8, 7]", "size 7 <= 8 OK", C.green],
                ];
                steps.forEach(([job, act, stTxt, col], i) => {
                    const y = 44 + i * 26;
                    s += box(14, y, 74, 22, C.amber, C.bg, 5, 1.2) + txt(51, y + 15, job, C.amber, 9.8);
                    s += box(94, y, 424, 22, col, C.bg, 5, 1.1) + txt(106, y + 15, act, C.text, 9.8, "start");
                    s += box(524, y, 182, 22, col, col === C.red ? C.redBg : C.greenSoft, 5, 1.2) + txt(615, y + 15, stTxt, col, 9.5);
                });
                s += pill(14, 258, 692, 26, "Total Profit = sum(heap) = 1 + 3 + 2 + 5 + 4 + 8 + 7 = 30!", C.amber, C.amberBg, 11);
                return svgWrap(W, H, s);
            },
        },

        /* 45. #137 Time Slots Capacity Rule */
        "dm45-job-timeslots": {
            title: "Job Scheduling Invariant — Time Slots 1..8 & Min-Heap Capacity Rule",
            render() {
                const W = 720, H = 136;
                let s = "";
                for (let t = 1; t <= 8; t++) {
                    const x = 24 + (t - 1) * 85;
                    s += box(x, 16, 74, 36, C.blue, C.blueBg, 7, 1.5);
                    s += txt(x + 37, 38, `Slot ${t}`, C.text, 10.5);
                }
                s += pill(24, 66, 672, 26, "Choose at most t jobs among all jobs with deadline <= t", C.amber, C.amberSoft, 10.5);
                s += pill(24, 98, 672, 26, "Keep highest profits in a Min-Heap; pop the smallest whenever heap.size > t!", C.green, C.greenBg, 10.5);
                return svgWrap(W, H, s);
            },
        },

        /* 46. #140 DP fib(5) Pure Tree */
        "dm46-dp-fib5-pure": {
            title: "Pure Recursion Tree for fib(5) — Overlapping Subproblems Exposed",
            render() { return DIAGRAMS["dm13-fib5-tree"].render(); },
        },

        /* 47. #141 DP fib(5) Memoized Storage */
        "dm47-dp-fib5-memo": {
            title: "Memoized fib(5) — Cached Subtrees Retrieved in O(1)",
            render() { return DIAGRAMS["dm15-fib5-memo-trace"].render(); },
        },

        /* 48. #144 Climbing Stairs Tree (Stair 4 -> Stair 0) */
        "dm48-climb-stairs-tree": {
            title: "Climbing Stairs Recursion Tree — From Destination (Stair 4) to Source (Stair 0)",
            render() {
                const W = 720, H = 242;
                let s = "";
                const N = {
                    s4:  { x: 360, y: 32,  w: 112, h: 32, l: "Stair 4", sub: "DESTINATION", st: C.blue, bg: C.blueBg },
                    s3:  { x: 204, y: 102, w: 104, h: 32, l: "Stair 3", sub: "-1 step", st: C.blue, bg: C.blueBg },
                    s2r: { x: 516, y: 102, w: 112, h: 32, l: "Stair 2 ★", sub: "DUPLICATE!", st: C.amber, bg: C.amberBg },
                    s2l: { x: 110, y: 174, w: 112, h: 32, l: "Stair 2 ★", sub: "DUPLICATE!", st: C.amber, bg: C.amberBg },
                    s1m: { x: 292, y: 174, w: 94,  h: 32, l: "Stair 1", sub: "base = 1", st: C.green, bg: C.greenBg },
                    s1r: { x: 446, y: 174, w: 94,  h: 32, l: "Stair 1", sub: "base = 1", st: C.green, bg: C.greenBg },
                    s0r: { x: 586, y: 174, w: 94,  h: 32, l: "Stair 0", sub: "SOURCE = 1", st: C.green, bg: C.greenBg },
                };
                [["s4","s3",C.blue],["s4","s2r",C.amber],["s3","s2l",C.amber],["s3","s1m",C.green],["s2r","s1r",C.green],["s2r","s0r",C.green]].forEach(([a,b,col]) => {
                    s += `<line x1="${N[a].x}" y1="${N[a].y+16}" x2="${N[b].x}" y2="${N[b].y-16}" stroke="${col}" stroke-width="1.7"/>`;
                });
                Object.values(N).forEach((n) => { s += node(n.x, n.y, n.w, n.h, n.l, n.sub, n.st, n.bg, n.st); });
                s += pill(18, 206, 684, 26, "ways(n) = ways(n - 1) + ways(n - 2)  •  Overlapping Stair 2 & Stair 1 → Memoize to O(N)!", C.purple, C.purpleSoft, 10.4);
                return svgWrap(W, H, s);
            },
        },

        /* 49. #147 Perfect Squares Tree (n = 12) */
        "dm49-perfect-squares-12": {
            title: "Minimum Perfect Squares Tree for n = 12 — Overlapping States n=7 and n=2!",
            render() {
                const W = 720, H = 258;
                let s = "";
                const N = {
                    r:   [360, 28, "n = 12", C.blue],
                    a:   [164, 98, "n = 11", C.blue],
                    b:   [406, 98, "n = 8", C.blue],
                    c:   [610, 98, "n = 3", C.blue],
                    a1:  [68,  176, "n = 10", C.slate],
                    a2:  [164, 176, "n = 7 ★", C.amber],
                    a3:  [260, 176, "n = 2 ★", C.purple],
                    b1:  [360, 176, "n = 7 ★", C.amber],
                    b2:  [460, 176, "n = 4", C.green],
                    c1:  [610, 176, "n = 2 ★", C.purple],
                };
                const E = [
                    ["r","a","-1²"],["r","b","-2²"],["r","c","-3²"],
                    ["a","a1","-1²"],["a","a2","-2²"],["a","a3","-3²"],
                    ["b","b1","-1²"],["b","b2","-2²"],["c","c1","-1²"],
                ];
                E.forEach(([p, q, lbl]) => {
                    const A = N[p], B = N[q];
                    s += `<line x1="${A[0]}" y1="${A[1]+14}" x2="${B[0]}" y2="${B[1]-14}" stroke="${B[3]}" stroke-width="1.5"/>`;
                    s += txt((A[0]+B[0])/2, (A[1]+B[1])/2, lbl, C.muted, 9);
                });
                Object.values(N).forEach(([x, y, l, col]) => {
                    const w = 78;
                    s += box(x - w / 2, y - 14, w, 28, col, col === C.amber ? C.amberBg : col === C.purple ? C.purpleBg : col === C.green ? C.greenBg : C.blueBg, 7, 1.5);
                    s += txt(x, y + 4, l, C.text, 10.2);
                });
                s += pill(18, 218, 684, 28, "Optimal: 12 = 4 + 4 + 4 (3 squares)  •  Duplicate states (n=7, n=2) collapse to O(N√N) with DP!", C.green, C.greenBg, 10.3);
                return svgWrap(W, H, s);
            },
        },

        /* 50. #152 Unique Paths 3x3 Grid */
        "dm50-unique-paths-3x3": {
            title: "Unique Paths on 3 × 3 Grid — Start S (0,0) to Destination D (2,2)",
            render() {
                const W = 720, H = 204;
                let s = defsArrows();
                const ox = 54, oy = 32, cw = 58, ch = 46;
                for (let c = 0; c < 3; c++) s += txt(ox + c * cw + cw / 2, 22, `col ${c}`, C.muted, 9.5);
                for (let r = 0; r < 3; r++) {
                    s += txt(ox - 16, oy + r * ch + 27, `r${r}`, C.muted, 9.5);
                    for (let c = 0; c < 3; c++) {
                        const isS = r === 0 && c === 0, isD = r === 2 && c === 2;
                        const st = isS ? C.amber : isD ? C.green : C.blue;
                        const bg = isS ? C.amberBg : isD ? C.greenBg : C.bg;
                        s += box(ox + c * cw + 2, oy + r * ch + 2, cw - 4, ch - 4, st, bg, 6, isS || isD ? 2 : 1.3);
                        s += txt(ox + c * cw + cw / 2, oy + r * ch + 27, isS ? "S" : isD ? "D" : `(${r},${c})`, isS ? C.amber : isD ? C.green : C.muted, isS || isD ? 13 : 10);
                    }
                }
                s += panel(262, 16, 442, 170, "EXAMPLE PATHS (ONLY RIGHT → OR DOWN ↓)", C.green, C.greenSoft);
                const paths = [
                    ["Path 1 (R, R, D, D):", "(0,0) → (0,1) → (0,2) → (1,2) → (2,2)", C.blue],
                    ["Path 2 (D, R, D, R):", "(0,0) → (1,0) → (1,1) → (2,1) → (2,2)", C.amber],
                    ["Path 3 (D, D, R, R):", "(0,0) → (1,0) → (2,0) → (2,1) → (2,2)", C.purple],
                ];
                paths.forEach(([t, p, col], i) => {
                    const y = 56 + i * 40;
                    s += box(276, y, 414, 32, col, C.bg, 6, 1.3);
                    s += txt(288, y + 20, `${t}  ${p}`, col, 9.8, "start");
                });
                return svgWrap(W, H, s);
            },
        },

        /* 51. #174 0/1 Knapsack DP Transition */
        "dm51-knapsack-dp-choice": {
            title: "0/1 Knapsack DP Transition — Reject Item i vs Select Item i",
            render() {
                const W = 720, H = 238;
                let s = defsArrows();
                s += box(196, 14, 328, 52, C.blue, C.blueBg, 10, 1.8);
                s += txt(360, 35, "dp[i][j]", C.text, 12.5);
                s += txt(360, 54, "Max happiness using first i items with budget j", C.blue, 9.8);

                s += arrow(290, 66, 180, 114, "purple", C.purple, 2);
                s += arrow(430, 66, 540, 114, "green", C.green, 2);
                s += txt(360, 96, "max( NO , YES )", C.amber, 10.5);

                s += panel(16, 116, 324, 108, "NO CALL — REJECT ITEM i", C.purple, C.purpleSoft);
                s += box(36, 156, 284, 32, C.purple, C.bg, 7, 1.5) + txt(178, 176, "dp[i - 1][j]", C.text, 11.5);
                s += txt(178, 208, "Previous items with the SAME budget j", C.sub, 9.8);

                s += panel(380, 116, 324, 108, "YES CALL — SELECT ITEM i (if j >= cost[i])", C.green, C.greenSoft);
                s += box(396, 156, 292, 32, C.green, C.greenBg, 7, 1.5) + txt(542, 176, "dp[i - 1][j - cost[i]] + happy[i]", C.text, 10.8);
                s += txt(542, 208, "Remaining budget + current item's happiness", C.sub, 9.8);
                return svgWrap(W, H, s);
            },
        },

        /* 52. #179 Graph intro (0-6) */
        "dm52-graph-intro": {
            title: "Graph Structure — Vertices (Nodes) & Edges (Connections)",
            render: () => graphSVG(680, 224, {
                0: { x: 340, y: 34, lbl: "0", st: C.amber, bg: C.amberBg },
                1: { x: 220, y: 94, lbl: "1" },
                3: { x: 440, y: 94, lbl: "3" },
                2: { x: 220, y: 162, lbl: "2" },
                4: { x: 380, y: 158, lbl: "4", st: C.green, bg: C.greenBg },
                5: { x: 510, y: 158, lbl: "5", st: C.green, bg: C.greenBg },
                6: { x: 445, y: 200, lbl: "6", st: C.purple, bg: C.purpleBg },
            }, [
                { u: 0, v: 1 }, { u: 0, v: 3 }, { u: 1, v: 2 },
                { u: 3, v: 4 }, { u: 3, v: 5 }, { u: 4, v: 5, col: C.green },
                { u: 4, v: 6, col: C.purple }, { u: 5, v: 6, col: C.purple },
            ], { r: 17 }),
        },

        /* 53. #180 Undirected Edge */
        "dm53-undirected-edge": {
            title: "Undirected Edge — Bidirectional Connection Between (i) and (j)",
            render: () => graphSVG(680, 108, {
                i: { x: 230, y: 42, lbl: "i", st: C.blue, bg: C.blueBg },
                j: { x: 450, y: 42, lbl: "j", st: C.blue, bg: C.blueBg },
            }, [{ u: "i", v: "j", col: C.amber, w: "bidirectional" }], { footer: "Adjacency list stores BOTH i → j and j → i" }),
        },

        /* 54. #181 Directed Edge */
        "dm54-directed-edge": {
            title: "Directed Edge — One-Way Connection From (i) to (j)",
            render: () => graphSVG(680, 108, {
                i: { x: 230, y: 42, lbl: "i", st: C.blue, bg: C.blueBg },
                j: { x: 450, y: 42, lbl: "j", st: C.green, bg: C.greenBg },
            }, [{ u: "i", v: "j", dir: true, col: C.green, w: "one-way" }], { footer: "Adjacency list stores ONLY i → j" }),
        },

        /* 55. #182 Connected Graph */
        "dm55-connected-graph": {
            title: "Connected Graph — Single Component (Every Node Reachable From Every Other)",
            render: () => graphSVG(680, 186, {
                1: { x: 160, y: 44, lbl: "1", st: C.green, bg: C.greenBg },
                2: { x: 310, y: 44, lbl: "2", st: C.green, bg: C.greenBg },
                3: { x: 460, y: 44, lbl: "3", st: C.green, bg: C.greenBg },
                4: { x: 460, y: 120, lbl: "4", st: C.green, bg: C.greenBg },
                5: { x: 580, y: 120, lbl: "5", st: C.green, bg: C.greenBg },
            }, [
                { u: 1, v: 2, col: C.green }, { u: 2, v: 3, col: C.green },
                { u: 3, v: 4, col: C.green }, { u: 4, v: 5, col: C.green },
            ], { footer: "1 connected component — a path exists between every pair of vertices" }),
        },

        /* 56. #183 Disconnected Graph */
        "dm56-disconnected-graph": {
            title: "Disconnected Graph — Multiple Separate Connected Components",
            render: () => graphSVG(680, 186, {
                1: { x: 130, y: 44, lbl: "1", st: C.blue, bg: C.blueBg },
                2: { x: 250, y: 44, lbl: "2", st: C.blue, bg: C.blueBg },
                3: { x: 130, y: 118, lbl: "3", st: C.amber, bg: C.amberBg },
                4: { x: 430, y: 44, lbl: "4", st: C.purple, bg: C.purpleBg },
                5: { x: 550, y: 44, lbl: "5", st: C.purple, bg: C.purpleBg },
                6: { x: 430, y: 118, lbl: "6", st: C.red, bg: C.redBg },
            }, [
                { u: 1, v: 2, col: C.blue }, { u: 4, v: 5, col: C.purple },
            ], { footer: "4 disconnected components: {1,2}, {3}, {4,5}, {6} — outer loop over all vertices required!" }),
        },

        /* 57. #184 Weighted Edge City A - 6 - City B */
        "dm57-weighted-edge": {
            title: "Weighted Edge — Cost / Distance Label Attached to an Edge",
            render: () => graphSVG(680, 114, {
                a: { x: 200, y: 44, lbl: "City A", pill: true, w: 92, h: 34, st: C.blue, bg: C.blueBg },
                b: { x: 480, y: 44, lbl: "City B", pill: true, w: 92, h: 34, st: C.green, bg: C.greenBg },
            }, [{ u: "a", v: "b", col: C.amber, w: "weight = 6" }], { footer: "Weighted graphs store pairs (neighbor, weight) in adjacency lists" }),
        },

        /* 58. #185 Undirected Cyclic Graph */
        "dm58-cyclic-undirected": {
            title: "Cyclic Undirected Graph — Closed Loop (2 — 4 — 3 — 2)",
            render: () => graphSVG(680, 194, {
                1: { x: 130, y: 52, lbl: "1" },
                2: { x: 270, y: 52, lbl: "2", st: C.amber, bg: C.amberBg },
                4: { x: 420, y: 52, lbl: "4", st: C.amber, bg: C.amberBg },
                5: { x: 560, y: 52, lbl: "5" },
                3: { x: 345, y: 128, lbl: "3", st: C.amber, bg: C.amberBg },
            }, [
                { u: 1, v: 2 }, { u: 2, v: 4, col: C.amber }, { u: 4, v: 5 },
                { u: 2, v: 3, col: C.amber }, { u: 4, v: 3, col: C.amber },
            ], { footer: "Cycle detected: 2 → 4 → 3 → 2 returns to a visited non-parent vertex!" }),
        },

        /* 59. #186 Acyclic Undirected Graph (Tree) */
        "dm59-acyclic-tree": {
            title: "Acyclic Connected Undirected Graph (Tree — Zero Cycles)",
            render: () => graphSVG(680, 194, {
                1: { x: 190, y: 52, lbl: "1", st: C.green, bg: C.greenBg },
                x: { x: 340, y: 52, lbl: "x", st: C.blue, bg: C.blueBg },
                2: { x: 490, y: 52, lbl: "2", st: C.green, bg: C.greenBg },
                4: { x: 270, y: 128, lbl: "4", st: C.green, bg: C.greenBg },
                3: { x: 410, y: 128, lbl: "3", st: C.green, bg: C.greenBg },
            }, [
                { u: 1, v: "x", col: C.green }, { u: "x", v: 2, col: C.green },
                { u: "x", v: 4, col: C.green }, { u: "x", v: 3, col: C.green },
            ], { footer: "A connected acyclic graph with V vertices always has exactly V - 1 edges (a Tree)" }),
        },

        /* 60. #187 Directed Cyclic Graph */
        "dm60-directed-cyclic": {
            title: "Directed Cyclic Graph — Directed Loop (1 → 4 → 3 → 1)",
            render: () => graphSVG(680, 200, {
                1: { x: 240, y: 48, lbl: "1", st: C.red, bg: C.redBg },
                3: { x: 420, y: 48, lbl: "3", st: C.red, bg: C.redBg },
                2: { x: 150, y: 128, lbl: "2" },
                4: { x: 330, y: 128, lbl: "4", st: C.red, bg: C.redBg },
                5: { x: 510, y: 128, lbl: "5" },
            }, [
                { u: 3, v: 1, dir: true, col: C.red },
                { u: 1, v: 2, dir: true },
                { u: 1, v: 4, dir: true, col: C.red },
                { u: 3, v: 4, dir: true, col: C.amber },
                { u: 2, v: 4, dir: true },
                { u: 4, v: 5, dir: true },
            ], { footer: "Directed edges enforce one-way flow — track recursion stack to detect true directed cycles" }),
        },

        /* 61. #188 DAG (Directed Acyclic Graph) */
        "dm61-dag-example": {
            title: "Directed Acyclic Graph (DAG) — All Arrows Flow Forward Without Loops",
            render: () => graphSVG(680, 194, {
                1: { x: 180, y: 50, lbl: "1", st: C.green, bg: C.greenBg },
                2: { x: 340, y: 50, lbl: "2", st: C.green, bg: C.greenBg },
                3: { x: 500, y: 50, lbl: "3", st: C.green, bg: C.greenBg },
                4: { x: 260, y: 128, lbl: "4", st: C.green, bg: C.greenBg },
            }, [
                { u: 1, v: 2, dir: true, col: C.green }, { u: 2, v: 3, dir: true, col: C.green },
                { u: 1, v: 4, dir: true, col: C.green }, { u: 2, v: 4, dir: true, col: C.green },
            ], { footer: "DAG: no directed cycle exists → supports Topological Sorting & DP on Graphs!" }),
        },

        /* 62. #189 Degree of Vertex x (Undirected) */
        "dm62-vertex-degree": {
            title: "Vertex Degree (Undirected) — Degree(x) = 5 Incident Edges",
            render: () => graphSVG(680, 206, {
                18: { x: 250, y: 40, lbl: "18" },
                1:  { x: 430, y: 40, lbl: "1" },
                x:  { x: 340, y: 98, lbl: "x", st: C.amber, bg: C.amberBg },
                2:  { x: 490, y: 98, lbl: "2" },
                4:  { x: 250, y: 152, lbl: "4" },
                3:  { x: 430, y: 152, lbl: "3" },
            }, [
                { u: 18, v: "x", col: C.amber }, { u: 1, v: "x", col: C.amber },
                { u: "x", v: 2, col: C.amber }, { u: "x", v: 4, col: C.amber }, { u: "x", v: 3, col: C.amber },
            ], { footer: "Degree(x) = 5 (number of edges connected to x)  •  Sum of all degrees = 2|E|" }),
        },

        /* 63. #190 In-Degree vs Out-Degree */
        "dm63-indegree-outdegree": {
            title: "Directed Graph Degrees — In-Degree(x) = 2  •  Out-Degree(x) = 2",
            render: () => graphSVG(680, 204, {
                A: { x: 170, y: 48, lbl: "A", st: C.green, bg: C.greenBg },
                x: { x: 340, y: 48, lbl: "x", st: C.amber, bg: C.amberBg },
                B: { x: 510, y: 48, lbl: "B", st: C.green, bg: C.greenBg },
                1: { x: 260, y: 132, lbl: "1", st: C.purple, bg: C.purpleBg },
                2: { x: 420, y: 132, lbl: "2", st: C.purple, bg: C.purpleBg },
                3: { x: 550, y: 132, lbl: "3" },
            }, [
                { u: "A", v: "x", dir: true, col: C.green },
                { u: "B", v: "x", dir: true, col: C.green },
                { u: "x", v: 1, dir: true, col: C.purple },
                { u: "x", v: 2, dir: true, col: C.purple },
                { u: 2, v: 3, dir: true, col: C.blue },
            ], { footer: "Green arrows IN → In-Degree(x) = 2   •   Purple arrows OUT → Out-Degree(x) = 2" }),
        },

        /* 64. #191 Simple 4-cycle A-B-D-C */
        "dm64-simple-square": {
            title: "4-Vertex Undirected Cycle Graph — A — B — D — C — A",
            render: () => graphSVG(680, 180, {
                A: { x: 240, y: 42, lbl: "A" }, B: { x: 440, y: 42, lbl: "B" },
                C: { x: 240, y: 132, lbl: "C" }, D: { x: 440, y: 132, lbl: "D" },
            }, [
                { u: "A", v: "B" }, { u: "B", v: "D" }, { u: "D", v: "C" }, { u: "C", v: "A" },
            ]),
        },

        /* 65. #192 Graph for Adjacency Matrix / List */
        "dm65-graph-repr-1": {
            title: "Sample 6-Vertex Undirected Graph (For Adjacency Representation)",
            render: () => graphSVG(680, 184, {
                1: { x: 160, y: 46, lbl: "1" },
                3: { x: 300, y: 46, lbl: "3" },
                4: { x: 440, y: 46, lbl: "4" },
                6: { x: 560, y: 46, lbl: "6" },
                2: { x: 160, y: 134, lbl: "2" },
                5: { x: 300, y: 134, lbl: "5" },
            }, [
                { u: 1, v: 3 }, { u: 3, v: 4 }, { u: 4, v: 6 },
                { u: 1, v: 2 }, { u: 1, v: 5 }, { u: 2, v: 5 }, { u: 3, v: 5 }, { u: 4, v: 5 },
            ]),
        },

        /* 66. #193 Adjacency List Graph */
        "dm66-graph-repr-2": {
            title: "6-Vertex Undirected Graph — Adjacency List Walkthrough",
            render: () => graphSVG(680, 184, {
                1: { x: 220, y: 46, lbl: "1" },
                2: { x: 340, y: 46, lbl: "2" },
                5: { x: 160, y: 134, lbl: "5" },
                3: { x: 280, y: 134, lbl: "3" },
                4: { x: 410, y: 134, lbl: "4" },
                6: { x: 540, y: 134, lbl: "6" },
            }, [
                { u: 1, v: 2 }, { u: 1, v: 5 }, { u: 1, v: 3 },
                { u: 2, v: 3 }, { u: 5, v: 3 }, { u: 3, v: 4 }, { u: 4, v: 6 },
            ]),
        },

        /* 67. #194 Weighted Adjacency List Graph */
        "dm67-weighted-graph-4": {
            title: "Weighted Undirected Graph — Edge List (u, v, weight)",
            render: () => graphSVG(680, 186, {
                1: { x: 230, y: 46, lbl: "1" },
                2: { x: 450, y: 46, lbl: "2" },
                3: { x: 230, y: 138, lbl: "3" },
                4: { x: 450, y: 138, lbl: "4" },
            }, [
                { u: 1, v: 2, w: 5, col: C.amber },
                { u: 1, v: 3, w: 7, col: C.amber },
                { u: 1, v: 4, w: "wt", col: C.purple },
                { u: 3, v: 4, w: 9, col: C.amber },
            ]),
        },

        /* 68. #195 BFS 7-Node Graph (0..6) */
        "dm68-bfs-graph-7": {
            title: "BFS Level-Order Traversal Graph (Nodes 0..6)",
            render: () => graphSVG(680, 224, {
                0: { x: 190, y: 38, lbl: "0", st: C.amber, bg: C.amberBg },
                1: { x: 340, y: 38, lbl: "1" },
                2: { x: 490, y: 38, lbl: "2" },
                3: { x: 190, y: 112, lbl: "3" },
                4: { x: 340, y: 112, lbl: "4" },
                5: { x: 490, y: 112, lbl: "5" },
                6: { x: 340, y: 186, lbl: "6", st: C.green, bg: C.greenBg },
            }, [
                { u: 0, v: 1 }, { u: 1, v: 2 }, { u: 0, v: 3 }, { u: 1, v: 4 },
                { u: 3, v: 4 }, { u: 4, v: 5 }, { u: 4, v: 6 },
            ]),
        },

        /* 69. #197 Shortest Path Unweighted Graph (0..7) */
        "dm69-shortest-path-8": {
            title: "Unweighted Shortest Path Graph (Nodes 0..7)",
            render: () => graphSVG(680, 214, {
                0: { x: 160, y: 40, lbl: "0", st: C.amber, bg: C.amberBg },
                4: { x: 380, y: 40, lbl: "4" },
                1: { x: 120, y: 108, lbl: "1" },
                3: { x: 310, y: 108, lbl: "3" },
                5: { x: 440, y: 108, lbl: "5" },
                6: { x: 560, y: 108, lbl: "6" },
                2: { x: 240, y: 176, lbl: "2" },
                7: { x: 440, y: 176, lbl: "7", st: C.green, bg: C.greenBg },
            }, [
                { u: 0, v: 4 }, { u: 0, v: 1 }, { u: 1, v: 3 }, { u: 1, v: 2 },
                { u: 4, v: 3 }, { u: 4, v: 5 }, { u: 3, v: 2 }, { u: 3, v: 5 },
                { u: 5, v: 6 }, { u: 5, v: 7 },
            ]),
        },

        /* 70. #199 Multi-Source BFS (S1, S2, S3 -> dst) */
        "dm70-multisource-bfs": {
            title: "Multi-Source BFS — Nearest Source Among S1(10), S2(1), S3(5) to dst(9)",
            render: () => graphSVG(680, 224, {
                12: { x: 100, y: 40, lbl: "12" },
                10: { x: 230, y: 40, lbl: "10", sub: "S1", st: C.amber, bg: C.amberBg },
                11: { x: 360, y: 40, lbl: "11" },
                8:  { x: 230, y: 106, lbl: "8" },
                1:  { x: 360, y: 106, lbl: "1", sub: "S2", st: C.amber, bg: C.amberBg },
                2:  { x: 480, y: 106, lbl: "2" },
                9:  { x: 600, y: 106, lbl: "9", sub: "dst", subC: C.green, st: C.green, bg: C.greenBg },
                7:  { x: 230, y: 174, lbl: "7" },
                6:  { x: 330, y: 174, lbl: "6" },
                5:  { x: 430, y: 174, lbl: "5", sub: "S3", st: C.amber, bg: C.amberBg },
                4:  { x: 525, y: 174, lbl: "4" },
                3:  { x: 615, y: 174, lbl: "3" },
            }, [
                { u: 12, v: 10 }, { u: 10, v: 11 }, { u: 10, v: 8 },
                { u: 8, v: 1 }, { u: 1, v: 2, col: C.green }, { u: 2, v: 9, col: C.green },
                { u: 8, v: 7 }, { u: 7, v: 6 }, { u: 6, v: 5 }, { u: 5, v: 4 }, { u: 4, v: 3 }, { u: 2, v: 5 },
            ], { r: 16 }),
        },

        /* 71. #206 Weighted Graph 1..5 (MST Example 1) */
        "dm71-mst-example-1": {
            title: "Weighted Graph (Nodes 1..5) — MST Edge Selection",
            render: () => graphSVG(680, 200, {
                1: { x: 180, y: 44, lbl: "1" },
                2: { x: 340, y: 44, lbl: "2" },
                3: { x: 500, y: 44, lbl: "3" },
                4: { x: 220, y: 140, lbl: "4" },
                5: { x: 460, y: 140, lbl: "5" },
            }, [
                { u: 1, v: 2, w: 1, col: C.green }, { u: 2, v: 3, w: 1, col: C.green },
                { u: 1, v: 4, w: 1, col: C.green }, { u: 1, v: 5, w: 2, col: C.slate, dash: "4 3" },
                { u: 2, v: 5, w: 1, col: C.green }, { u: 3, v: 5, w: 1, col: C.slate, dash: "4 3" },
                { u: 4, v: 5, w: 1, col: C.slate, dash: "4 3" },
            ], { footer: "Green edges form an MST of 4 edges (V - 1 = 4) with minimum total weight = 4" }),
        },

        /* 72. #207 Weighted Graph 1..5 (Alternate Layout) */
        "dm72-mst-example-2": {
            title: "Weighted 5-Node Graph — Comparing Minimum vs Redundant Edges",
            render: () => graphSVG(680, 210, {
                1: { x: 340, y: 36, lbl: "1", st: C.amber, bg: C.amberBg },
                2: { x: 190, y: 102, lbl: "2" },
                3: { x: 490, y: 102, lbl: "3" },
                4: { x: 220, y: 168, lbl: "4" },
                5: { x: 460, y: 168, lbl: "5" },
            }, [
                { u: 1, v: 2, w: 1, col: C.green }, { u: 1, v: 3, w: 2, col: C.slate, dash: "4 3" },
                { u: 2, v: 3, w: 1, col: C.green }, { u: 2, v: 4, w: 1, col: C.green },
                { u: 3, v: 5, w: 1, col: C.green }, { u: 4, v: 5, w: 1, col: C.amber },
            ], { r: 17 }),
        },

        /* 73. #208 Weighted 8-Node Graph (MST / Shortest Path) */
        "dm73-mst-8node": {
            title: "8-Vertex Weighted Graph (Nodes 1..8) — Multiple Equal-Weight Paths",
            render: () => graphSVG(680, 224, {
                1: { x: 180, y: 40, lbl: "1", st: C.amber, bg: C.amberBg },
                2: { x: 340, y: 40, lbl: "2" },
                3: { x: 500, y: 40, lbl: "3" },
                6: { x: 100, y: 118, lbl: "6" },
                5: { x: 250, y: 118, lbl: "5" },
                4: { x: 410, y: 118, lbl: "4" },
                8: { x: 570, y: 118, lbl: "8" },
                7: { x: 410, y: 188, lbl: "7" },
            }, [
                { u: 1, v: 2, w: 1 }, { u: 2, v: 3, w: 1 }, { u: 1, v: 6, w: 1 },
                { u: 1, v: 5, w: 1 }, { u: 2, v: 4, w: 1 }, { u: 5, v: 4, w: 1 },
                { u: 3, v: 8, w: 1 }, { u: 3, v: 4, w: 1 }, { u: 4, v: 7, w: 1 }, { u: 7, v: 8, w: 1 },
            ], { r: 17 }),
        },

        /* 74. #210 Dijkstra Cities 0..6 */
        "dm74-dijkstra-cities": {
            title: "Dijkstra's Algorithm — Weighted City Road Network (City 0 to City 6)",
            render: () => graphSVG(700, 212, {
                0: { x: 96,  y: 44, lbl: "City 0", pill: true, w: 72, h: 30, st: C.amber, bg: C.amberBg },
                3: { x: 300, y: 44, lbl: "City 3", pill: true, w: 72, h: 30 },
                4: { x: 500, y: 44, lbl: "City 4", pill: true, w: 72, h: 30 },
                1: { x: 96,  y: 140, lbl: "City 1", pill: true, w: 72, h: 30 },
                2: { x: 300, y: 140, lbl: "City 2", pill: true, w: 72, h: 30 },
                5: { x: 470, y: 140, lbl: "City 5", pill: true, w: 72, h: 30 },
                6: { x: 624, y: 140, lbl: "City 6", pill: true, w: 72, h: 30, st: C.green, bg: C.greenBg },
            }, [
                { u: 0, v: 3, w: 40, col: C.red, dash: "4 3" },
                { u: 0, v: 1, w: 10, col: C.green },
                { u: 1, v: 2, w: 10, col: C.green },
                { u: 2, v: 3, w: 10, col: C.green },
                { u: 3, v: 4, w: 2, col: C.green },
                { u: 4, v: 5, w: 3, col: C.green },
                { u: 4, v: 6, w: 8, col: C.amber },
                { u: 5, v: 6, w: 3, col: C.green },
            ], { footer: "Shortest path 0 → 1 → 2 → 3 → 4 → 5 → 6 costs 10+10+10+2+3+3 = 38 (beats direct 40!)" }),
        },

        /* 75. #212 Directed Graph with Cycle (Topo impossible) */
        "dm75-topo-cycle": {
            title: "Directed Graph With Cycle — Topological Sort Impossible!",
            render: () => graphSVG(680, 198, {
                1: { x: 150, y: 46, lbl: "1" },
                3: { x: 340, y: 46, lbl: "3", st: C.red, bg: C.redBg },
                4: { x: 520, y: 46, lbl: "4", st: C.red, bg: C.redBg },
                2: { x: 240, y: 132, lbl: "2", st: C.red, bg: C.redBg },
                5: { x: 430, y: 132, lbl: "5" },
            }, [
                { u: 1, v: 3, dir: true },
                { u: 1, v: 2, dir: true },
                { u: 3, v: 4, dir: true, col: C.red },
                { u: 4, v: 2, dir: true, col: C.red },
                { u: 2, v: 3, dir: true, col: C.red },
                { u: 2, v: 5, dir: true },
            ], { footer: "Cycle 3 → 4 → 2 → 3 has no zero in-degree start → NO valid topological order!" }),
        },

        /* 76. #213 Valid DAG for Topological Sort (1..5) */
        "dm76-topo-dag-5": {
            title: "Valid DAG (Nodes 1..5) — Valid Topological Order: 1 → 2 → 3 → 4 → 5",
            render: () => graphSVG(680, 198, {
                1: { x: 160, y: 48, lbl: "1", st: C.amber, bg: C.amberBg },
                2: { x: 340, y: 48, lbl: "2", st: C.blue, bg: C.blueBg },
                5: { x: 520, y: 48, lbl: "5", st: C.green, bg: C.greenBg },
                3: { x: 230, y: 132, lbl: "3", st: C.blue, bg: C.blueBg },
                4: { x: 420, y: 132, lbl: "4", st: C.green, bg: C.greenBg },
            }, [
                { u: 1, v: 2, dir: true, col: C.green },
                { u: 2, v: 5, dir: true, col: C.green },
                { u: 1, v: 3, dir: true, col: C.blue },
                { u: 2, v: 4, dir: true, col: C.blue },
                { u: 3, v: 4, dir: true, col: C.blue },
            ], { footer: "Every directed edge u → v places u BEFORE v in the topological ordering" }),
        },

        /* 77. #215 Task Dependency DAG (TD -> TA -> TC -> TB) */
        "dm77-topo-tasks": {
            title: "Task Dependency DAG — TD → TA → TC → TB (Unique Topological Order)",
            render: () => graphSVG(680, 198, {
                TD: { x: 140, y: 80, lbl: "TD", pill: true, w: 62, h: 34, st: C.amber, bg: C.amberBg },
                TA: { x: 290, y: 80, lbl: "TA", pill: true, w: 62, h: 34, st: C.blue, bg: C.blueBg },
                TC: { x: 440, y: 44, lbl: "TC", pill: true, w: 62, h: 34, st: C.purple, bg: C.purpleBg },
                TB: { x: 560, y: 112, lbl: "TB", pill: true, w: 62, h: 34, st: C.green, bg: C.greenBg },
            }, [
                { u: "TD", v: "TA", dir: true, col: C.amber },
                { u: "TA", v: "TC", dir: true, col: C.purple },
                { u: "TA", v: "TB", dir: true, col: C.blue },
                { u: "TC", v: "TB", dir: true, col: C.green },
            ], { footer: "Edges: TD→TA, TA→TB, TA→TC, TC→TB  ⇒  Unique valid order: TD, TA, TC, TB!" }),
        },

        /* ==================================================================
           Theory diagrams (78-93): one per theory section that had none
           ================================================================== */

        /* 78. Topic 1 theory: growth of each complexity class */
        "dm78-complexity-growth": {
            title: "Growth Rates — Approximate Steps When n = 1,000,000",
            render() {
                const W = 720, H = 318, x0 = 124, unit = 36, y0 = 34, dy = 28;
                const rows = [
                    ["O(1)", 0.08, "1", C.green, C.greenBg],
                    ["O(log log n)", 0.63, "≈ 4", C.green, C.greenBg],
                    ["O(log n)", 1.3, "≈ 20", C.green, C.greenBg],
                    ["O(√n)", 3, "1,000", C.green, C.greenBg],
                    ["O(n)", 6, "10⁶", C.blue, C.blueBg],
                    ["O(n log n)", 7.3, "≈ 2 × 10⁷", C.blue, C.blueBg],
                    ["O(n²)", 12, "10¹²  → TLE", C.red, C.redBg],
                    ["O(2ⁿ)", 13.4, "astronomically large  → TLE", C.red, C.redBg],
                ];
                const lim = x0 + 8 * unit;
                let s = `<line x1="${lim}" y1="24" x2="${lim}" y2="${y0 + rows.length * dy}" stroke="${C.amber}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
                s += txt(lim, 16, "safe limit ≈ 10⁸ steps", C.amber, 10.2);
                rows.forEach(([lbl, len, val, st, bg], i) => {
                    const y = y0 + i * dy, w = len * unit, inside = len > 10;
                    s += txt(x0 - 10, y + 15, lbl, st, 11, "end") + box(x0, y, w, 21, st, bg, 5, 1.4);
                    s += inside ? txt(x0 + w - 10, y + 15, val, C.text, 10.2, "end") : txt(x0 + w + 8, y + 15, val, C.text, 10.2, "start");
                });
                s += pill(18, 276, 684, 30, "Bar length counts powers of ten: each extra step right is 10× more work", C.blue, C.blueSoft, 10.5);
                return svgWrap(W, H, s);
            },
        },

        /* 79. Topic 2 theory: ranges and logarithms */
        "dm79-ranges-logs": {
            title: "Counting a Range & Reading a Logarithm",
            render() {
                const W = 720, H = 232;
                let s = "";
                const line = (y, label, open, count, st, bg) => {
                    s += txt(20, y + 4, label, st, 11.5, "start");
                    s += `<line x1="96" y1="${y}" x2="400" y2="${y}" stroke="${C.slate}" stroke-width="1.4"/>`;
                    for (let v = 1; v <= 7; v++) {
                        const x = 104 + (v - 1) * 48, end = v === 2 || v === 6;
                        const inR = v > 2 && v < 6 || (end && !open);
                        s += `<circle cx="${x}" cy="${y}" r="12" fill="${C.bg}"/>`;
                        s += `<circle cx="${x}" cy="${y}" r="12" fill="${inR ? bg : C.bg}" stroke="${inR ? st : C.slate}" stroke-width="1.6" ${end && open ? 'stroke-dasharray="3 3"' : ""}/>`;
                        s += txt(x, y + 4, String(v), inR ? C.text : C.muted, 10.5);
                    }
                    s += txt(252, y + 34, count, st, 10.2);
                };
                line(36, "[2, 6]", false, "inclusive: b - a + 1 = 6 - 2 + 1 = 5 numbers", C.green, C.greenBg);
                line(110, "(2, 6)", true, "exclusive: b - a - 1 = 6 - 2 - 1 = 3 numbers", C.purple, C.purpleBg);
                s += panel(438, 14, 264, 142, "SAME FACT, THREE WAYS", C.amber, C.amberSoft);
                s += txt(570, 68, "2³ = 8", C.text, 13) + txt(570, 94, "∛8 = 2", C.text, 13) + txt(570, 120, "log₂(8) = 3", C.text, 13);
                s += txt(570, 144, "8 → 4 → 2 → 1 : three halvings", C.amber, 10);
                s += pill(18, 184, 684, 32, "log₂(n) = how many times you can halve n before reaching 1", C.blue, C.blueSoft, 10.8);
                return svgWrap(W, H, s);
            },
        },

        /* 80. Topic 4 theory: counting subarrays */
        "dm80-subarray-counting": {
            title: "Counting Subarrays — All of Them vs Fixed Size K",
            render() {
                const W = 720, H = 258;
                let s = panel(14, 12, 338, 186, "ALL SUBARRAYS OF [1, 2, 3]", C.blue, C.blueSoft);
                [["start 0", ["[1]", "[1,2]", "[1,2,3]"], "3"], ["start 1", ["[2]", "[2,3]"], "2"], ["start 2", ["[3]"], "1"]].forEach(([l, items, n], r) => {
                    const y = 54 + r * 46;
                    s += txt(28, y + 20, l, C.muted, 10, "start");
                    items.forEach((it, i) => { s += box(84 + i * 74, y, 68, 32, C.blue, C.bg, 6, 1.4) + txt(118 + i * 74, y + 20, it, C.text, 10.8); });
                    s += txt(328, y + 20, n, C.amber, 12);
                });
                s += panel(368, 12, 338, 186, "SIZE K = 3 IN [1, 2, 3, 4, 5]", C.green, C.greenSoft);
                for (let r = 0; r < 3; r++) {
                    for (let c = 0; c < 5; c++) {
                        const on = c >= r && c < r + 3, y = 54 + r * 46;
                        s += box(384 + c * 44, y, 38, 32, on ? C.green : C.slate, on ? C.greenBg : C.bg, 6, on ? 1.6 : 1);
                        s += txt(403 + c * 44, y + 20, String(c + 1), on ? C.text : C.muted, 11);
                    }
                    s += txt(692, 74 + r * 46, `[${r}..${r + 2}]`, C.green, 10.5, "end");
                }
                s += pill(14, 212, 338, 32, "3 + 2 + 1 = N(N + 1) / 2 = 6", C.blue, C.blueBg, 11);
                s += pill(368, 212, 338, 32, "N - K + 1 = 5 - 3 + 1 = 3", C.green, C.greenBg, 11);
                return svgWrap(W, H, s);
            },
        },

        /* 81. Topic 25 theory: HashSet lookup */
        "dm81-hashset-lookup": {
            title: "HashSet — has(7) Jumps Straight to One Bucket",
            render() {
                const W = 720, H = 268;
                let s = defsArrows();
                s += node(76, 110, 100, 44, "has(7)", "value", C.amber, C.amberBg);
                s += arrow(128, 110, 164, 110, "amber", C.amber);
                s += node(232, 110, 128, 44, "hash(7)", "7 % 5 = 2", C.purple, C.purpleBg);
                s += arrow(298, 110, 342, 110, "amber", C.amber);
                const buckets = [[10], [], [12, 7], [], [24]];
                buckets.forEach((vals, i) => {
                    const y = 14 + i * 40, hit = i === 2, st = hit ? C.amber : C.slate;
                    s += box(348, y, 92, 32, st, hit ? C.amberBg : C.bg, 6, hit ? 2 : 1.2) + txt(394, y + 20, `bucket ${i}`, hit ? C.amber : C.muted, 10.5);
                    if (!vals.length) s += txt(462, y + 20, "empty", C.muted, 10, "start");
                    vals.forEach((v, j) => {
                        const x = 474 + j * 84, found = v === 7;
                        s += arrow(x - 32, y + 16, x - 4, y + 16, hit ? "amber" : "slate", st);
                        s += box(x, y, 50, 32, found ? C.green : C.blue, found ? C.greenBg : C.blueBg, 6, 1.6) + txt(x + 25, y + 20, String(v), C.text, 11.5);
                    });
                });
                s += txt(616, 114, "← found", C.green, 10.5, "start");
                s += pill(18, 222, 684, 32, "Average O(1): short chains  •  Worst O(N): every value lands in the same bucket", C.blue, C.blueSoft, 10.5);
                return svgWrap(W, H, s);
            },
        },

        /* 82. Topic 26 theory: HashMap key -> value */
        "dm82-hashmap-frequency": {
            title: "HashMap — Each Key Stores a Value (Counting \"banana\")",
            render() {
                const W = 720, H = 262;
                let s = defsArrows();
                [..."banana"].forEach((ch, i) => {
                    const st = ch === "a" ? C.green : ch === "n" ? C.purple : C.blue, bg = ch === "a" ? C.greenBg : ch === "n" ? C.purpleBg : C.blueBg;
                    s += box(22 + i * 40, 26, 34, 34, st, bg, 6, 1.5) + txt(39 + i * 40, 48, ch, C.text, 12.5);
                });
                s += txt(139, 84, "for each ch:", C.muted, 10.2) + txt(139, 102, "map[ch] = (map[ch] || 0) + 1", C.amber, 10.5);
                s += arrow(270, 43, 330, 43, "amber", C.amber);
                s += txt(384, 18, "KEY", C.muted, 9.8) + txt(480, 18, "VALUE", C.muted, 9.8);
                [["b", 1, C.blue, C.blueBg], ["a", 3, C.green, C.greenBg], ["n", 2, C.purple, C.purpleBg]].forEach(([k, v, st, bg], i) => {
                    const y = 28 + i * 44;
                    s += box(346, y, 76, 34, st, bg, 6, 1.6) + txt(384, y + 22, `"${k}"`, C.text, 12);
                    s += arrow(424, y + 17, 446, y + 17, "slate", C.slate, 1.6);
                    s += box(450, y, 60, 34, C.amber, C.amberBg, 6, 1.6) + txt(480, y + 22, String(v), C.text, 12);
                });
                s += txt(530, 50, "keys are unique", C.muted, 10, "start") + txt(530, 94, "values can change", C.muted, 10, "start") + txt(530, 138, "keys may collide", C.muted, 10, "start");
                [["get(\"a\")", "→ 3", C.green, C.greenSoft], ["has(\"z\")", "→ false", C.red, C.redSoft], ["set(\"b\", 5)", "overwrites 1", C.amber, C.amberSoft], ["delete(\"n\")", "removes pair", C.purple, C.purpleSoft]].forEach(([a, b, st, bg], i) => {
                    s += box(18 + i * 172, 170, 164, 42, st, bg, 8, 1.4) + txt(100 + i * 172, 188, a, C.text, 11) + txt(100 + i * 172, 204, b, st, 10);
                });
                s += pill(18, 222, 680, 28, "All four operations hash the key first, so each is O(1) on average", C.blue, C.blueSoft, 10.5);
                return svgWrap(W, H, s);
            },
        },

        /* 83. Topic 27 theory: count sort */
        "dm83-count-sort": {
            title: "Count Sort — Count Each Value, Then Write It Back in Order",
            render() {
                const W = 720, H = 256;
                const col = [[C.blue, C.blueBg], [C.purple, C.purpleBg], [C.green, C.greenBg]];
                const A = [2, 0, 2, 1, 0, 2], cnt = [2, 1, 3], out = [0, 0, 1, 2, 2, 2];
                let s = defsArrows();
                const strip = (arr, y) => arr.forEach((v, i) => {
                    s += box(190 + i * 58, y, 50, 34, col[v][0], col[v][1], 6, 1.6) + txt(215 + i * 58, y + 22, String(v), C.text, 12);
                });
                s += txt(20, 34, "1. Input (N = 6)", C.muted, 10.5, "start");
                strip(A, 14);
                s += arrow(361, 52, 361, 74, "slate", C.slate) + txt(374, 67, "scan once: O(N)", C.muted, 9.8, "start");
                s += txt(20, 102, "2. Counts (K = 3)", C.muted, 10.5, "start");
                cnt.forEach((c, v) => {
                    s += box(190 + v * 116, 80, 108, 40, col[v][0], col[v][1], 7, 1.6) + txt(244 + v * 116, 104, `value ${v} × ${c}`, C.text, 11);
                });
                s += arrow(361, 124, 361, 146, "slate", C.slate) + txt(374, 139, "write back: O(N + K)", C.muted, 9.8, "start");
                s += txt(20, 172, "3. Sorted", C.muted, 10.5, "start");
                strip(out, 152);
                s += pill(18, 208, 684, 32, "K = max - min + 1  •  Time O(N + K), counts use O(K) space  →  only for small K", C.amber, C.amberSoft, 10.5);
                return svgWrap(W, H, s);
            },
        },

        /* 84. Topic 28 theory: merge sort levels */
        "dm84-merge-sort-levels": {
            title: "Merge Sort — Split in Half, Then Merge Sorted Halves",
            render() {
                const W = 720, H = 388, cw = 54, ox = 124;
                const levels = [
                    [[5, 2, 8, 1, 9, 3, 7, 4]], [[5, 2, 8, 1], [9, 3, 7, 4]], [[5, 2], [8, 1], [9, 3], [7, 4]],
                    [[5], [2], [8], [1], [9], [3], [7], [4]],
                    [[2, 5], [1, 8], [3, 9], [4, 7]], [[1, 2, 5, 8], [3, 4, 7, 9]], [[1, 2, 3, 4, 5, 7, 8, 9]],
                ];
                let s = "";
                levels.forEach((lvl, r) => {
                    const y = 14 + r * 46, st = r < 3 ? C.blue : r === 3 ? C.amber : C.green, bg = r < 3 ? C.blueBg : r === 3 ? C.amberBg : C.greenBg;
                    let k = 0;
                    lvl.forEach((g) => {
                        const gx = ox + k * cw, gw = g.length * cw, mid = gx + gw / 2;
                        s += box(gx + 3, y, gw - 6, 30, st, bg, 7, 1.6);
                        g.forEach((v, i) => { s += txt(gx + i * cw + cw / 2, y + 20, String(v), C.text, 12); });
                        if (r < 3) s += [-1, 1].map((d) => `<line x1="${mid}" y1="${y + 30}" x2="${mid + d * gw / 4}" y2="${y + 46}" stroke="${C.blue}" stroke-width="1.3"/>`).join("");
                        if (r > 3) s += [-1, 1].map((d) => `<line x1="${mid + d * gw / 4}" y1="${y - 16}" x2="${mid}" y2="${y}" stroke="${C.green}" stroke-width="1.3"/>`).join("");
                        k += g.length;
                    });
                });
                s += txt(20, 80, "SPLIT", C.blue, 12, "start") + txt(20, 96, "log₂ 8 = 3 levels", C.muted, 9, "start");
                s += txt(20, 172, "BASE CASE", C.amber, 11, "start") + txt(20, 186, "size 1: sorted", C.muted, 9, "start");
                s += txt(20, 264, "MERGE", C.green, 12, "start") + txt(20, 280, "O(N) per level", C.muted, 9, "start");
                s += pill(18, 342, 684, 32, "log N levels × N work per level = O(N log N)  •  O(N) extra space  •  stable", C.purple, C.purpleSoft, 10.5);
                return svgWrap(W, H, s);
            },
        },

        /* 85. Topic 30 theory: comparator sign */
        "dm85-comparator-sign": {
            title: "Comparator — The Sign of compare(a, b) Decides the Order",
            render() {
                const W = 720, H = 236;
                let s = "";
                [["negative  ( < 0 )", "a comes first", "2 - 9 = -7", ["2", "9"], C.green, C.greenBg], ["zero  ( = 0 )", "keep original order", "5 - 5 = 0", ["5", "5"], C.blue, C.blueBg], ["positive  ( > 0 )", "b comes first", "9 - 2 = 7", ["2", "9"], C.amber, C.amberBg]].forEach(([h, m, ex, out, st, bg], i) => {
                    const x = 16 + i * 232;
                    s += panel(x, 12, 222, 112, h, st, C.bg);
                    s += txt(x + 111, 62, m, C.text, 11.2);
                    s += txt(x + 18, 98, ex, st, 11, "start") + txt(x + 122, 98, "→", C.muted, 12);
                    out.forEach((v, j) => { s += box(x + 138 + j * 38, 80, 32, 28, st, bg, 6, 1.5) + txt(x + 154 + j * 38, 98, v, C.text, 11.5); });
                });
                s += box(16, 136, 338, 48, C.red, C.redSoft, 8, 1.5) + txt(185, 156, "[10, 9, 2, 1].sort()", C.text, 11) + txt(185, 174, "→ [1, 10, 2, 9]   compared as strings", C.red, 10.2);
                s += box(366, 136, 338, 48, C.green, C.greenSoft, 8, 1.5) + txt(535, 156, "[10, 9, 2, 1].sort((a, b) => a - b)", C.text, 11) + txt(535, 174, "→ [1, 2, 9, 10]   compared as numbers", C.green, 10.2);
                s += pill(16, 194, 688, 30, "a - b sorts ascending  •  b - a sorts descending", C.purple, C.purpleSoft, 11);
                return svgWrap(W, H, s);
            },
        },

        /* 86. Topic 31 theory: binary search halving */
        "dm86-binary-search-halving": {
            title: "Binary Search — Target 38, Search Space Halves Every Step",
            render() {
                const W = 720, H = 262, A = [2, 5, 8, 12, 16, 23, 38, 56];
                let s = "";
                A.forEach((_, i) => { s += txt(119 + i * 54, 18, String(i), C.muted, 9.8); });
                [[0, 7, 3, "12 < 38 → go right"], [4, 7, 5, "23 < 38 → go right"], [6, 7, 6, "38 = 38 → found"]].forEach(([lo, hi, mid, note], r) => {
                    const y = 28 + r * 62, done = r === 2;
                    s += txt(18, y + 21, `step ${r + 1}`, C.muted, 10.5, "start");
                    A.forEach((v, i) => {
                        const live = i >= lo && i <= hi, m = i === mid;
                        const st = m ? (done ? C.green : C.amber) : live ? C.blue : C.slate;
                        s += `<g opacity="${live ? 1 : 0.35}">` + box(95 + i * 54, y, 48, 32, st, m ? (done ? C.greenBg : C.amberBg) : live ? C.blueBg : C.bg, 6, m ? 2.2 : 1.3) + txt(119 + i * 54, y + 21, String(v), C.text, 11.8) + "</g>";
                    });
                    s += txt(119 + mid * 54, y + 46, lo === mid ? "lo, mid" : "mid", done ? C.green : C.amber, 9.8);
                    if (lo !== mid) s += txt(119 + lo * 54, y + 46, "lo", C.blue, 9.8);
                    s += txt(119 + hi * 54, y + 46, "hi", C.blue, 9.8);
                    s += txt(536, y + 21, note, done ? C.green : C.text, 10.5, "start");
                });
                s += pill(18, 218, 684, 32, "Space: 8 → 4 → 2  •  Each check must rule out one half  •  O(log N)", C.purple, C.purpleSoft, 10.8);
                return svgWrap(W, H, s);
            },
        },

        /* 87. Topic 33 theory: linked list insert and delete */
        "dm87-linked-list-ops": {
            title: "Singly Linked List — Insert & Delete Only Relink Pointers",
            render() {
                const W = 720, H = 282;
                let s = defsArrows();
                const cell = (x, y, v, st, bg) => {
                    s += box(x, y, 74, 34, st, bg, 7, 1.6) + `<line x1="${x + 46}" y1="${y}" x2="${x + 46}" y2="${y + 34}" stroke="${st}" stroke-width="1.2"/>`;
                    s += txt(x + 23, y + 22, String(v), C.text, 12) + `<circle cx="${x + 60}" cy="${y + 17}" r="3.4" fill="${st}"/>`;
                };
                const X = [90, 226, 362, 498];
                const base = (y, skip) => {
                    s += txt(22, y + 22, "head", C.amber, 11, "start") + arrow(56, y + 17, 86, y + 17, "amber", C.amber);
                    [10, 20, 30, 40].forEach((v, i) => {
                        const del = skip === "del" && i === 2;
                        cell(X[i], y, v, del ? C.red : C.blue, del ? C.redBg : C.blueBg);
                        const nx = i < 3 ? X[i + 1] - 4 : 616, cut = skip === "ins" ? i === 1 : i === 1 || i === 2;
                        s += arrow(X[i] + 76, y + 17, nx, y + 17, cut ? "slate" : "blue", cut ? C.slate : C.blue, 1.7, cut ? "4 4" : "");
                    });
                    s += txt(622, y + 22, "null", C.muted, 11, "start");
                };
                s += txt(22, 20, "insertAtPosition(2, 25): walk to node 20, then relink two pointers", C.green, 10.8, "start");
                base(34, "ins");
                cell(294, 92, 25, C.green, C.greenBg);
                s += arrow(276, 70, 306, 90, "green", C.green, 2) + arrow(362, 92, 388, 72, "green", C.green, 2);
                s += txt(262, 88, "2", C.green, 11) + txt(396, 90, "1", C.green, 11);
                s += txt(22, 154, "deleteNode(30): point node 20 past node 30", C.red, 10.8, "start");
                base(168, "del");
                s += `<path d="M 286 204 C 320 236, 470 236, 520 206" fill="none" stroke="${C.green}" stroke-width="2" marker-end="url(#arr-green)"/>`;
                s += pill(18, 240, 684, 30, "Finding the spot: O(N)  •  Changing the pointers: O(1)  •  No shifting", C.purple, C.purpleSoft, 10.8);
                return svgWrap(W, H, s);
            },
        },

        /* 88. Topic 36 theory: linked-list queue */
        "dm88-queue-linked-list": {
            title: "Queue (FIFO) — Leave From the Head, Join at the Tail",
            render() {
                const W = 720, H = 196;
                let s = defsArrows();
                const nodes = [["10", C.red, C.redBg], ["20", C.blue, C.blueBg], ["30", C.blue, C.blueBg], ["40", C.green, C.greenBg]];
                nodes.forEach(([v, st, bg], i) => {
                    const x = 150 + i * 114;
                    s += box(x, 62, 76, 40, st, bg, 8, 1.8, i === 3 ? 'stroke-dasharray="5 4"' : "") + txt(x + 38, 87, v, C.text, 12.5);
                    if (i < 3) s += arrow(x + 78, 82, x + 110, 82, i === 2 ? "green" : "blue", i === 2 ? C.green : C.blue);
                });
                s += arrow(146, 82, 104, 82, "red", C.red) + txt(56, 78, "dequeue()", C.red, 11) + txt(56, 94, "returns 10", C.muted, 9.8);
                s += arrow(616, 82, 574, 82, "green", C.green) + txt(664, 78, "enqueue(40)", C.green, 11) + txt(664, 94, "new tail", C.muted, 9.8);
                s += txt(188, 24, "head (front)", C.amber, 10.8) + arrow(188, 32, 188, 58, "amber", C.amber);
                s += txt(416, 24, "tail (before)", C.amber, 10.8) + arrow(416, 32, 416, 58, "amber", C.amber);
                s += txt(188, 122, "head = head.next", C.red, 10) + txt(472, 122, "tail.next = node; tail = node", C.green, 10);
                s += pill(18, 148, 684, 32, "First in, first out  •  Keeping both pointers makes every operation O(1)", C.purple, C.purpleSoft, 10.8);
                return svgWrap(W, H, s);
            },
        },

        /* 89. Topic 41 theory: fast and slow pointers */
        "dm89-fast-slow-middle": {
            title: "Fast & Slow Pointers — When Fast Ends, Slow Is at the Middle",
            render() {
                const W = 720, H = 246;
                let s = "";
                const list = (ox, n, title, trace, foot) => {
                    s += txt(ox + 168, 20, title, C.text, 11);
                    trace.forEach(([sl, f], r) => {
                        const y = 34 + r * 54, last = r === trace.length - 1;
                        s += txt(ox, y + 18, r ? `step ${r}` : "start", C.muted, 9.8, "start");
                        for (let i = 1; i <= n + 1; i++) {
                            const x = ox + 50 + (i - 1) * 50, nul = i > n, isS = i === sl, isF = i === f;
                            const st = isS && last ? C.green : isS ? C.blue : isF ? C.amber : C.slate;
                            const bg = isS && last ? C.greenBg : isS ? C.blueBg : isF ? C.amberBg : C.bg;
                            s += nul ? txt(x + 19, y + 18, "null", isF ? C.amber : C.muted, 10) : box(x, y, 38, 28, st, bg, 6, isS || isF ? 2 : 1.1) + txt(x + 19, y + 18, String(i), C.text, 11.2);
                            if (i < n + 1) s += `<line x1="${x + 38}" y1="${y + 14}" x2="${x + 50}" y2="${y + 14}" stroke="${C.slate}" stroke-width="1.2"/>`;
                            const tag = isS && isF ? "S F" : isS ? "S" : isF ? "F" : "";
                            if (tag) s += txt(x + 19, y + 42, tag, isS ? (last ? C.green : C.blue) : C.amber, 10.5);
                        }
                    });
                    s += pill(ox, 202, 338, 30, foot, C.green, C.greenSoft, 10.2);
                };
                list(14, 5, "Odd size = 5", [[1, 1], [2, 3], [3, 5]], "exact middle: floor(5 / 2) + 1 = 3");
                list(372, 4, "Even size = 4", [[1, 1], [2, 3], [3, 5]], "second middle: floor(4 / 2) + 1 = 3");
                s += `<line x1="361" y1="14" x2="361" y2="190" stroke="${C.slate}" stroke-opacity="0.4"/>`;
                return svgWrap(W, H, s);
            },
        },

        /* 90. Topic 43 theory: BST inorder is sorted */
        "dm90-bst-inorder-sorted": {
            title: "BST Property — Inorder (Left → Node → Right) Reads Out Sorted",
            render() {
                const W = 720, H = 292;
                const P = { 5: [90, 142], 10: [180, 86], 15: [270, 142], 20: [360, 32], 25: [450, 142], 30: [540, 86], 35: [630, 142] };
                let s = "";
                Object.values(P).forEach(([x, y]) => { s += `<line x1="${x}" y1="${y + 18}" x2="${x}" y2="194" stroke="${C.slate}" stroke-width="1.1" stroke-dasharray="3 4" opacity="0.6"/>`; });
                [[20, 10], [20, 30], [10, 5], [10, 15], [30, 25], [30, 35]].forEach(([a, b]) => {
                    s += `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="${C.blue}" stroke-width="1.6"/>`;
                });
                Object.entries(P).forEach(([v, [x, y]], i) => {
                    const root = v === "20", st = root ? C.amber : C.blue;
                    s += `<circle cx="${x}" cy="${y}" r="18" fill="${C.bg}"/><circle cx="${x}" cy="${y}" r="18" fill="${root ? C.amberBg : C.blueBg}" stroke="${st}" stroke-width="1.8"/>` + txt(x, y + 4, v, C.text, 11.5);
                    s += box(x - 32, 196, 64, 32, C.green, C.greenBg, 6, 1.6) + txt(x, 216, v, C.text, 12);
                });
                s += txt(200, 36, "smaller than 20", C.muted, 10) + txt(520, 36, "larger than 20", C.muted, 10);
                s += pill(18, 246, 684, 32, "Drop every node straight down: left to right is the inorder, and it is sorted", C.green, C.greenSoft, 10.5);
                return svgWrap(W, H, s);
            },
        },

        /* 91. Topic 45 theory: permutations vs combinations */
        "dm91-permutation-combination": {
            title: "Counting — OR Adds, AND Multiplies, Combinations Ignore Order",
            render() {
                const W = 720, H = 304;
                let s = panel(14, 12, 224, 112, "ADDITION RULE (OR)", C.blue, C.blueSoft);
                s += txt(126, 66, "3 teas or 2 coffees", C.text, 10.5) + txt(126, 86, "pick one drink", C.muted, 10) + txt(126, 110, "3 + 2 = 5 ways", C.blue, 12);
                s += panel(14, 136, 224, 112, "MULTIPLICATION RULE (AND)", C.purple, C.purpleSoft);
                s += txt(126, 190, "3 shirts and 2 trousers", C.text, 10.5) + txt(126, 210, "pick one of each", C.muted, 10) + txt(126, 234, "3 × 2 = 6 ways", C.purple, 12);
                s += panel(252, 12, 454, 236, "PICK r = 2 FROM n = 3 ITEMS {A, B, C}", C.amber, C.amberSoft);
                s += txt(362, 66, "Permutations", C.amber, 10.8) + txt(362, 82, "order matters", C.muted, 9.8);
                s += txt(612, 66, "Combinations", C.green, 10.8) + txt(612, 82, "order ignored", C.muted, 9.8);
                [["A B", "B A"], ["A C", "C A"], ["B C", "C B"]].forEach((pr, i) => {
                    const y = 94 + i * 36;
                    pr.forEach((t, j) => { s += box(284 + j * 82, y, 74, 28, C.amber, C.amberBg, 6, 1.4) + txt(321 + j * 82, y + 18, t, C.text, 11.2); });
                    s += txt(499, y + 19, "same →", C.muted, 10);
                    s += box(560, y, 104, 28, C.green, C.greenBg, 6, 1.6) + txt(612, y + 18, `{${pr[0].replace(" ", ", ")}}`, C.text, 11.2);
                });
                s += txt(362, 226, "3P2 = 3! / 1! = 6", C.amber, 11) + txt(499, 226, "÷ 2!", C.muted, 11) + txt(612, 226, "3C2 = 6 / 2 = 3", C.green, 11);
                s += pill(14, 260, 692, 32, "Pascal's rule: nCr = (n-1)Cr + (n-1)C(r-1)   e.g. 4C2 = 3C2 + 3C1 = 3 + 3 = 6", C.blue, C.blueSoft, 10.5);
                return svgWrap(W, H, s);
            },
        },

        /* 92. Topic 49 theory: memoization vs tabulation */
        "dm92-topdown-vs-bottomup": {
            title: "Two Ways to Do DP — fib(5) Top-Down vs Bottom-Up",
            render() {
                const W = 720, H = 332;
                let s = defsArrows() + panel(14, 12, 338, 262, "TOP-DOWN (MEMOIZATION)", C.blue, C.blueSoft);
                const main = [[210, 62, "f(5)"], [178, 108, "f(4)"], [146, 154, "f(3)"], [114, 200, "f(2)"], [82, 246, "f(1)"]];
                const side = [[280, 108, "f(3) saved"], [248, 154, "f(2) saved"], [216, 200, "f(1) base"], [184, 246, "f(0) base"]];
                for (let i = 0; i < 4; i++) {
                    const [x, y] = main[i];
                    s += arrow(x - 6, y + 14, main[i + 1][0] + 6, main[i + 1][1] - 15, "blue", C.blue, 1.5) + arrow(x + 14, y + 14, side[i][0] - 14, side[i][1] - 15, i < 2 ? "green" : "slate", i < 2 ? C.green : C.slate, 1.5);
                }
                main.forEach(([x, y, l]) => { s += box(x - 27, y - 14, 54, 28, C.blue, C.bg, 7, 1.7) + txt(x, y + 4, l, C.text, 11); });
                side.forEach(([x, y, l], i) => {
                    const st = i < 2 ? C.green : C.slate;
                    s += box(x - 42, y - 14, 84, 28, st, C.bg, 7, 1.5) + txt(x, y + 4, l, st, 10.2);
                });
                s += panel(368, 12, 338, 262, "BOTTOM-UP (TABULATION)", C.purple, C.purpleSoft);
                [0, 1, 1, 2, 3, 5].forEach((v, i) => {
                    const x = 384 + i * 52, st = i === 5 ? C.green : i < 2 ? C.slate : C.purple;
                    s += txt(x + 23, 76, `dp[${i}]`, C.muted, 9.8) + box(x, 84, 46, 40, st, i === 5 ? C.greenBg : C.bg, 7, 1.7) + txt(x + 23, 109, String(v), C.text, 13);
                });
                s += `<path d="M 615 126 C 615 150, 656 150, 662 128" fill="none" stroke="${C.green}" stroke-width="1.7" marker-end="url(#arr-green)"/>`;
                s += `<path d="M 563 126 C 563 166, 668 166, 671 128" fill="none" stroke="${C.green}" stroke-width="1.7" marker-end="url(#arr-green)"/>`;
                s += txt(537, 184, "dp[i] = dp[i-1] + dp[i-2]", C.green, 11.5);
                s += txt(537, 212, "start at the base cases,", C.muted, 10.2) + txt(537, 228, "loop up to the answer", C.muted, 10.2);
                s += pill(14, 286, 692, 32, "Same subproblems, each solved once: O(2ⁿ) time drops to O(n), paid for with O(n) space", C.amber, C.amberSoft, 10.5);
                return svgWrap(W, H, s);
            },
        },

        /* 93. Topic 51 theory: knapsack variations (weights 6,3,2,4 / values 30,14,9,16 / capacity 10) */
        "dm93-knapsack-variations": {
            title: "Three Knapsacks — Same Items, Capacity 10, Different Answers",
            render() {
                const W = 720, H = 304;
                const I = { A: [6, 30, C.blue, C.blueBg], B: [3, 14, C.purple, C.purpleBg], C: [4, 16, C.green, C.greenBg], D: [2, 9, C.amber, C.amberBg] };
                let s = "";
                Object.entries(I).forEach(([k, [w, v, st, bg]], i) => {
                    s += box(14 + i * 175, 12, 167, 40, st, bg, 8, 1.6) + txt(97 + i * 175, 29, `${k}: weight ${w}, value ${v}`, C.text, 10.5) + txt(97 + i * 175, 44, `${+(v / w).toFixed(2)} per unit`, st, 9.4);
                });
                [["FRACTIONAL", "cut items: greedy works", [["A", 6], ["B", 3], ["D", 1, "½D"]], "30 + 14 + 4.5 = 48.5", C.blue],
                 ["0-1", "take or skip: use DP", [["A", 6], ["C", 4]], "30 + 16 = 46", C.green],
                 ["UNBOUNDED", "repeat items: use DP", [["A", 6], ["D", 2], ["D", 2]], "30 + 9 + 9 = 48", C.amber]].forEach(([h, m, parts, tot, st], i) => {
                    const x = 14 + i * 234, u = 19;
                    s += panel(x, 66, 224, 176, h, st, C.bg) + txt(x + 112, 116, m, C.text, 10.6);
                    let px = x + 17;
                    parts.forEach(([k, w, lbl]) => {
                        s += box(px, 130, w * u, 40, I[k][2], I[k][3], 4, 1.6) + txt(px + w * u / 2, 154, lbl || k, C.text, w < 2 ? 9 : 12);
                        px += w * u;
                    });
                    s += txt(x + 17, 186, "0", C.muted, 9.4) + txt(x + 207, 186, "10", C.muted, 9.4) + txt(x + 112, 186, "weight used", C.muted, 9.4);
                    s += txt(x + 112, 222, tot, st, 12);
                });
                s += pill(14, 256, 692, 34, "Greedy fails for 0-1: best ratio first takes A + B = 44, but A + C = 46", C.red, C.redSoft, 11);
                return svgWrap(W, H, s);
            },
        },
    };

    /* ==========================================================================
       Shared concept diagrams (ids start with "th-")
       Used by the theory sections of every DSA course. P maps a one-letter
       colour key to [stroke, fill]: b blue, a amber, g green, p purple, r red, s slate.
       ========================================================================== */
    const P = {
        b: [C.blue, C.blueBg], a: [C.amber, C.amberBg], g: [C.green, C.greenBg],
        p: [C.purple, C.purpleBg], r: [C.red, C.redBg], s: [C.slate, C.bg],
    };
    const NAMES = { b: "blue", a: "amber", g: "green", p: "purple", r: "red", s: "slate" };
    const card = (x, y, w, h, label, k = "b", size = 11.5) =>
        box(x, y, w, h, P[k][0], P[k][1], 7, 1.6) + txt(x + w / 2, y + h / 2 + 4, label, k === "s" ? C.muted : C.text, size);
    const card2 = (x, y, w, h, label, sub, k = "b") =>
        box(x, y, w, h, P[k][0], P[k][1], 8, 1.6) + txt(x + w / 2, y + h / 2 - 3, label, C.text, 11) + txt(x + w / 2, y + h / 2 + 13, sub, P[k][0], 9.6);
    const cells = (arr, x, y, cw, opts = {}) => {
        const { k = "b", hl = {}, idx = false, h = 32 } = opts;
        return arr.map((v, i) => card(x + i * cw, y, cw - 6, h, String(v), hl[i] || k, 11.8) +
            (idx ? txt(x + i * cw + (cw - 6) / 2, y - 7, String(i), C.muted, 9.4) : "")).join("");
    };
    const note = (x, y, s, k = "", anchor = "start", size = 10.4) => txt(x, y, s, k === "w" ? C.text : k ? P[k][0] : C.muted, size, anchor);
    const mid = (x, y, s, k = "", size = 10.4) => note(x, y, s, k, "middle", size);
    const seg = (x1, y1, x2, y2, k = "s", dash = "", sw = 1.5) =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${P[k][0]}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    const arr = (x1, y1, x2, y2, k = "s", dash = "") => arrow(x1, y1, x2, y2, NAMES[k], P[k][0], 1.7, dash);
    const curve = (d, k = "g", dash = "") =>
        `<path d="${d}" fill="none" stroke="${P[k][0]}" stroke-width="1.8"${dash ? ` stroke-dasharray="${dash}"` : ""} marker-end="url(#arr-${NAMES[k]})"/>`;
    const circ = (x, y, label, k = "b", r = 17) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.bg}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>` + txt(x, y + 4, String(label), k === "s" ? C.muted : C.text, 11.4);
    /* nodes: { id: [x, y, label, colour] }, edges: [[from, to, colour, dash]] */
    const net = (nodes, edges, dir = false, r = 17) => edges.map(([a, b, k = "s", dash = ""]) => {
        const [x1, y1] = nodes[a], [x2, y2] = nodes[b];
        const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
        return dir ? arr(x1 + ux * r, y1 + uy * r, x2 - ux * (r + 3), y2 - uy * (r + 3), k, dash) : seg(x1, y1, x2, y2, k, dash);
    }).join("") + Object.values(nodes).map(([x, y, l, k]) => circ(x, y, l, k || "b", r)).join("");
    /* Every concept diagram is 720 wide and ends with a one-line takeaway. */
    const concept = (title, H, draw, take, k = "p") => ({
        title,
        render: () => svgWrap(720, H, defsArrows() + draw() + pill(18, H - 40, 684, 30, take, P[k][0], P[k][1], 10.6)),
    });
    /* 7-node perfect tree centred on cx: positions in level order */
    const tree7 = (cx, y, w, dy) => [[cx, y], [cx - w, y + dy], [cx + w, y + dy], [cx - 1.5 * w, y + 2 * dy], [cx - w / 2, y + 2 * dy], [cx + w / 2, y + 2 * dy], [cx + 1.5 * w, y + 2 * dy]];
    const treeOf = (pos, vals, hl = {}, r = 17, edgeHl = {}) => {
        const n = {}, e = [];
        vals.forEach((v, i) => {
            if (v === null) return;
            n[i] = [...pos[i], v, hl[i] || "b"];
            if (i) e.push([Math.floor((i - 1) / 2), i, edgeHl[i] || "s"]);
        });
        return net(n, e, false, r);
    };

    Object.assign(DIAGRAMS, {
        /* ---------- Programming basics and complexity ---------- */
        "th-program-flow": concept("From a Problem to a Working Program", 206, () => {
            let s = "";
            [["Problem", "what is asked?", "a"], ["Steps", "pseudocode", "b"], ["Code", "one language", "p"], ["Run", "the computer obeys", "b"], ["Output", "is it right?", "g"]].forEach(([a, b, k], i) => {
                s += card2(18 + i * 140, 24, 124, 52, a, b, k);
                if (i < 4) s += arr(144 + i * 140, 50, 155 + i * 140, 50, "s");
            });
            return s + curve("M 640 80 C 620 134, 230 134, 222 82", "r", "5 4") + mid(430, 144, "wrong output → dry run on paper, fix the steps first", "r");
        }, "Input → processing → output: think in steps before you think in code"),

        "th-language-run": concept("How Your Code Reaches the CPU", 232, () => {
            let s = "";
            [["C++", [["main.cpp", "source"], ["compiler", "checks and translates"], ["machine code", "runs directly"]], "b"], ["Java", [["Main.java", "source"], ["javac", "makes bytecode"], ["JVM", "runs the bytecode"]], "a"], ["Python", [["main.py", "source"], ["interpreter", "makes bytecode"], ["virtual machine", "runs step by step"]], "g"]].forEach(([l, steps, k], r) => {
                const y = 14 + r * 58;
                s += note(24, y + 26, l, k, "start", 12.5);
                steps.forEach(([a, b], i) => { s += card2(104 + i * 206, y, 176, 44, a, b, k); if (i < 2) s += arr(284 + i * 206, y + 22, 306 + i * 206, y + 22, k); });
            });
            return s;
        }, "Different routes, same logic: loops, conditions and functions work alike in all three"),

        "th-pattern-grid": concept("Printing a Shape — Outer Loop = Rows, Inner Loops = Columns", 244, () => {
            let s = mid(204, 18, "columns →", "p");
            for (let r = 0; r < 4; r++) {
                s += note(24, 50 + r * 42, `row ${r + 1}`, "b");
                for (let c = 0; c < 7; c++) { const on = c >= 3 - r && c <= 3 + r; if (c <= 3 + r) s += card(84 + c * 42, 28 + r * 42, 36, 34, on ? "*" : "·", on ? "g" : "s", 13); }
            }
            s += panel(410, 26, 292, 158, "ROW i OUT OF n = 4", C.amber, C.amberSoft);
            return s + note(426, 84, "1. print n - i spaces", "w") + note(426, 112, "2. print 2i - 1 stars", "w") + note(426, 140, "3. start a new line", "w") + note(426, 168, "row 3 → 1 space, 5 stars", "a");
        }, "Write down spaces and stars for each row, find the formula, then write the loops"),

        "th-loop-counting": concept("Reading Complexity From Loops", 252, () => {
            let s = "";
            const dot = (x, y, k) => `<circle cx="${x}" cy="${y}" r="5" fill="${P[k][0]}"/>`;
            [["ONE LOOP", "n steps", "O(n)", "g", (r, c) => r === 2], ["LOOP IN LOOP", "n × n steps", "O(n²)", "r", () => true], ["INNER FROM i", "n(n + 1) / 2 steps", "O(n²)", "a", (r, c) => c >= r], ["HALVE EACH TIME", "8, 4, 2, 1", "O(log n)", "b", (r, c) => false]].forEach(([h, a, o, k, on], i) => {
                const x = 14 + i * 175;
                s += panel(x, 12, 167, 188, h, P[k][0], C.bg);
                if (i < 3) for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { if (on(r, c)) s += dot(x + 44 + c * 20, 62 + r * 18, k); }
                else [8, 4, 2, 1].forEach((n, r) => { s += box(x + 24, 56 + r * 23, n * 15, 14, P.b[0], P.b[1], 4, 1.4); });
                s += mid(x + 83, 166, a, "w", 10) + mid(x + 83, 188, o, k, 12.5);
            });
            return s;
        }, "Loops after each other add up  •  Loops inside each other multiply"),

        "th-constraints": concept("From the Constraint to the Complexity You Can Afford", 262, () => {
            let s = note(30, 20, "largest n") + note(170, 20, "still fits in ≈ 10⁸ steps") + note(440, 20, "typical idea");
            [["n ≤ 10", "O(n!)", "all orderings", "r"], ["n ≤ 20", "O(2ⁿ)", "all subsets, bitmask", "r"], ["n ≤ 400", "O(n³)", "DP on ranges, three loops", "a"], ["n ≤ 5,000", "O(n²)", "all pairs, 2D DP table", "a"], ["n ≤ 10⁶", "O(n log n) or O(n)", "sort, heap, window, hash map", "g"], ["n ≥ 10⁹", "O(log n) or O(1)", "binary search, formula", "b"]].forEach(([a, b, c, k], i) => {
                const y = 30 + i * 31;
                s += card(20, y, 126, 26, a, k, 11) + card(160, y, 220, 26, b, k, 11) + note(440, y + 17, c, "w");
                s += arr(388, y + 13, 428, y + 13, k);
            });
            return s;
        }, "Read the constraint first: it often tells you the pattern before the story does"),

        "th-memory-stack-heap": concept("Where Things Live — Call Stack and Heap", 246, () => {
            let s = panel(18, 12, 260, 184, "CALL STACK", C.blue, C.blueSoft) + panel(330, 12, 372, 184, "HEAP", C.purple, C.purpleSoft);
            s += card2(34, 52, 228, 58, "sum(list)", "total = 0,  list = ●", "b") + card2(34, 122, 228, 58, "main()", "nums = ●", "s");
            s += cells([10, 20, 30, 40], 440, 88, 56, { k: "p" }) + mid(549, 144, "one shared array object", "p");
            return s + arr(266, 84, 434, 100, "b") + arr(266, 154, 434, 112, "s");
        }, "A call adds a frame, a return removes it  •  Frames hold references, not copies"),

        "th-cache-locality": concept("Memory Hierarchy — Why Arrays Beat Linked Lists in Practice", 262, () => {
            let s = "";
            [["Registers", "fastest", "g"], ["L1 / L2 / L3", "very fast", "g"], ["RAM", "≈ 100× slower", "a"], ["Disk", "far slower", "r"]].forEach(([a, b, k], i) => { s += card2(18 + i * 176, 12, 156, 46, a, b, k); if (i < 3) s += arr(176 + i * 176, 35, 190 + i * 176, 35, "s"); });
            s += note(20, 96, "array", "g", "start", 11.5) + box(92, 76, 236, 42, C.green, "none", 8, 1.6, 'stroke-dasharray="5 4"') + cells([1, 2, 3, 4], 100, 81, 56, { k: "g" }) + note(346, 101, "neighbours arrive together in one cache line", "g");
            s += note(20, 172, "list", "r", "start", 11.5);
            [[100, 154], [260, 136], [400, 172], [570, 146]].forEach(([x, y], i, a) => { s += card(x, y, 50, 32, String(i + 1), "r"); if (i < 3) s += arr(x + 52, y + 16, a[i + 1][0] - 4, a[i + 1][1] + 16, "r"); });
            return s + note(20, 208, "nodes are scattered", "r");
        }, "Both scans are O(n), but following scattered pointers may miss the cache each time"),

        /* ---------- Problem solving ---------- */
        "th-solve-steps": concept("A Repeatable Way to Solve Any Problem", 206, () => {
            let s = "";
            [["Understand", "restate, constraints", "a"], ["Example", "small case by hand", "b"], ["Brute force", "correct but slow", "r"], ["Optimise", "find repeated work", "p"], ["Test", "edge cases", "g"]].forEach(([a, b, k], i) => {
                s += card2(12 + i * 142, 30, 128, 56, a, b, k);
                if (i < 4) s += arr(141 + i * 142, 58, 152 + i * 142, 58, "s");
            });
            return s + mid(360, 116, "Which work is repeated? Which structure makes exactly that step cheap?", "p", 11) + mid(360, 140, "edge cases: empty, one item, duplicates, negatives, largest n", "g");
        }, "A slow correct solution is the starting point, not a failure"),

        "th-philosophies": concept("Four Philosophies — How Each One Treats a Choice", 262, () => {
            let s = "";
            [["GREEDY", "take the best now", "g"], ["DIVIDE & CONQUER", "split, solve, combine", "b"], ["DYNAMIC PROGRAMMING", "solve once, reuse", "a"], ["BACKTRACKING", "try, undo, try again", "r"]].forEach(([h, m, k], i) => {
                const x = 14 + i * 175, cx = x + 83;
                s += panel(x, 12, 167, 200, h, P[k][0], C.bg) + mid(cx, 200, m, "w", 10.2);
                const n = { a: [cx, 66], b: [cx - 40, 112], c: [cx + 40, 112], d: [cx - 58, 160], e: [cx - 20, 160], f: [cx + 20, 160], g: [cx + 58, 160] };
                if (i === 0) s += net({ a: [...n.a, "", "g"], b: [...n.b, "", "s"], c: [...n.c, "", "g"], f: [...n.f, "", "g"], g: [...n.g, "", "s"] }, [["a", "b"], ["a", "c", "g"], ["c", "f", "g"], ["c", "g"]], false, 10);
                if (i === 1) s += net(n, [["a", "b", "b"], ["a", "c", "b"], ["b", "d", "b"], ["b", "e", "b"], ["c", "f", "b"], ["c", "g", "b"]], false, 10);
                if (i === 2) s += net({ a: n.a, b: n.b, c: n.c, d: [...n.d], e: [cx, 160, "", "a"], g: n.g }, [["a", "b", "a"], ["a", "c", "a"], ["b", "d", "a"], ["b", "e", "a"], ["c", "e", "a"], ["c", "g", "a"]], false, 10);
                if (i === 3) s += net({ a: [...n.a, "", "g"], b: [...n.b, "×", "r"], c: [...n.c, "", "g"], f: [...n.f, "×", "r"], g: [...n.g, "", "g"] }, [["a", "b", "r", "4 3"], ["a", "c", "g"], ["c", "f", "r", "4 3"], ["c", "g", "g"]], false, 10);
            });
            return s.replace(/>undefined</g, "><");
        }, "No choice to regret → greedy  •  Repeated subproblems → DP  •  All solutions → backtracking"),

        "th-pattern-chooser": concept("Signal in the Question → Pattern to Try First", 292, () => {
            let s = "";
            [["sorted array, pair or triplet", "two pointers", "b"], ["contiguous subarray / substring", "sliding window or prefix sum", "b"], ["seen before? count? group?", "hash set / hash map", "g"], ["smallest x that still works", "binary search on the answer", "g"], ["top k, k-th, always the smallest", "heap", "a"], ["next greater, matching brackets", "stack", "a"], ["fewest steps, no weights", "BFS", "p"], ["count ways, best total, choices repeat", "dynamic programming", "p"]].forEach(([a, b, k], i) => {
                const y = 12 + i * 29;
                s += card(24, y, 330, 24, a, "s", 10.8).replace(C.muted, C.text) + arr(360, y + 12, 398, y + 12, k) + card(404, y, 292, 24, b, k, 11);
            });
            return s;
        }, "Say the signal out loud, name the pattern, then check that its condition really holds", "b"),

        "th-collections-chooser": concept("Which Collection Do I Need?", 262, () => {
            let s = note(24, 22, "I need ...") + mid(352, 22, "C++", "b") + mid(490, 22, "Java", "a") + mid(626, 22, "Python", "g");
            [["items by position", "vector", "ArrayList", "list"], ["each value once", "unordered_set", "HashSet", "set"], ["key → value", "unordered_map", "HashMap", "dict"], ["keys kept in order", "map", "TreeMap", "sorted(d)"], ["work at both ends", "deque", "ArrayDeque", "deque"], ["best item first", "priority_queue", "PriorityQueue", "heapq"]].forEach((r, i) => {
                const y = 32 + i * 30;
                s += note(24, y + 17, r[0], "w", "start", 11);
                r.slice(1).forEach((v, j) => { s += card(286 + j * 137, y, 130, 25, v, "bag"[j], 10.8); });
            });
            return s;
        }, "Watch out: C++ priority_queue gives the largest first, Java and Python the smallest", "a"),

        /* ---------- Maths ---------- */
        "th-digit-peel": concept("Digits of a Number — % 10 Takes the Last, / 10 Removes It", 222, () => {
            let s = mid(104, 20, "n") + mid(300, 20, "n % 10  (digit)", "a") + mid(530, 20, "reverse = reverse × 10 + digit", "g");
            [["472", "2", "0 × 10 + 2 = 2"], ["47", "7", "2 × 10 + 7 = 27"], ["4", "4", "27 × 10 + 4 = 274"]].forEach(([n, d, r], i) => {
                const y = 30 + i * 42;
                s += card(64, y, 80, 32, n, "b", 12.5) + arr(150, y + 16, 254, y + 16, "s") + card(260, y, 80, 32, d, "a", 12.5) + arr(346, y + 16, 414, y + 16, "s") + card(420, y, 220, 32, r, "g");
                if (i < 2) s += note(20, y + 41, "/ 10 ↓", "b");
            });
            return s + mid(104, 168, "0 → stop");
        }, "One round per digit, so a number n needs about log₁₀(n) rounds: O(log n)"),

        "th-sieve": concept("Sieve of Eratosthenes — Cross Out Multiples, Primes Remain", 262, () => {
            let s = "";
            for (let v = 1; v <= 30; v++) {
                const c = (v - 1) % 10, r = Math.floor((v - 1) / 10);
                const by = v === 1 ? 1 : [2, 3, 5].find((p) => v !== p && v % p === 0);
                const k = v === 1 ? "s" : !by ? "g" : by === 2 ? "b" : by === 3 ? "a" : "p";
                const x = 30 + c * 67, y = 14 + r * 46;
                s += card(x, y, 58, 38, String(v), k, 12) + (by ? seg(x + 10, y + 30, x + 48, y + 8, k, "", 1.3) : "");
            }
            s += note(34, 174, "■ prime", "g") + note(134, 174, "■ crossed by 2", "b") + note(278, 174, "■ crossed by 3", "a") + note(422, 174, "■ crossed by 5", "p");
            return s + mid(360, 202, "5 × 5 = 25 ≤ 30, but 7 × 7 = 49 > 30: crossing with 2, 3 and 5 is enough", "w");
        }, "For each prime p start at p × p: smaller multiples are already crossed  •  O(n log log n)", "g"),

        "th-gcd": concept("Euclid's GCD — Replace (a, b) by (b, a % b) Until b Is 0", 184, () => {
            let s = "";
            [["(48, 18)", "48 % 18 = 12", "b"], ["(18, 12)", "18 % 12 = 6", "b"], ["(12, 6)", "12 % 6 = 0", "b"], ["(6, 0)", "stop: gcd = 6", "g"]].forEach(([a, b, k], i) => { s += card2(18 + i * 176, 28, 150, 56, a, b, k); if (i < 3) s += arr(170 + i * 176, 56, 190 + i * 176, 56, "s"); });
            return s + mid(360, 116, "Every number that divides 48 and 18 also divides the remainder 12", "a");
        }, "The remainder shrinks fast: O(log min(a, b)) steps"),

        "th-mod-clock": concept("Modular Arithmetic — Numbers on a Clock", 262, () => {
            let s = `<circle cx="130" cy="108" r="84" fill="none" stroke="${C.slate}" stroke-width="1.4"/>`;
            for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += circ(+(130 + 84 * Math.sin(a)).toFixed(1), +(108 - 84 * Math.cos(a)).toFixed(1), i, i === 10 ? "a" : i === 3 ? "g" : i === 9 ? "p" : "b", 13); }
            s += mid(130, 112, "mod 12", "w", 12);
            [["(10 + 5) % 12 = 15 % 12 = 3", "g"], ["-3 → ((-3 % 12) + 12) % 12 = 9", "p"], ["(a + b) % m = ((a % m) + (b % m)) % m", "b"], ["(a × b) % m = ((a % m) × (b % m)) % m", "b"]].forEach(([t, k], i) => { s += card(264, 22 + i * 44, 438, 34, t, k, 11.6); });
            return s;
        }, "Reduce after every step to keep numbers small  •  Division needs a modular inverse"),

        /* ---------- Arrays and strings ---------- */
        "th-array-memory": concept("Array — The Address of A[i] Is Pure Arithmetic", 204, () => {
            let s = cells([12, 7, 25, 9, 31, 4], 126, 36, 82, { idx: true, h: 40, hl: { 3: "a" } });
            [0, 1, 2, 3, 4, 5].forEach((i) => { s += mid(164 + i * 82, 94, String(1000 + i * 4), i === 3 ? "a" : ""); });
            return note(24, 60, "value", "w") + note(24, 94, "address") + note(24, 29, "index") + s + mid(360, 132, "address of A[3] = base + index × size = 1000 + 3 × 4 = 1012", "a", 12);
        }, "Read or write by index: O(1)  •  Insert in the middle: O(n), because items must shift"),

        "th-dynamic-array": concept("Why Appending Is Cheap — The Array Doubles When Full", 262, () => {
            let s = "";
            [[["1"], 1, "full"], [["1", "2"], 2, "copy 1"], [["1", "2", "3", ""], 4, "copy 2"], [["1", "2", "3", "4", "5", "", "", ""], 8, "copy 4"]].forEach(([v, cap, t], r) => {
                const y = 14 + r * 44, old = r ? cap / 2 : 0;
                s += note(20, y + 21, `capacity ${cap}`, "w");
                v.forEach((x, i) => { s += card(126 + i * 50, y, 44, 32, x || "·", !x ? "s" : i < old ? "a" : "g"); });
                s += note(546, y + 21, r ? `${t} old item${old > 1 ? "s" : ""}` : "first item", r ? "a" : "g");
            });
            return s + note(126, 206, "■ copied to a new block", "a") + note(316, 206, "■ new item", "g") + note(424, 206, "1 + 2 + 4 = 7 copies for 5 appends");
        }, "Total copies stay below 2n, so one append costs O(1) on average (amortised)"),

        "th-string-immutable": concept("Strings Are Immutable — Every += Builds a New String", 240, () => {
            let s = panel(16, 12, 338, 178, "text += ch  →  O(n²)", C.red, C.redSoft) + panel(366, 12, 338, 178, "collect, then join  →  O(n)", C.green, C.greenSoft);
            ["c", "ca", "cat", "cats"].forEach((w, r) => {
                [...w].forEach((ch, i) => { s += card(34 + i * 40, 52 + r * 33, 34, 27, ch, i < w.length - 1 ? "r" : "b"); });
                s += note(212, 70 + r * 33, r ? `${r} copied again` : "new string", r ? "r" : "");
            });
            s += cells(["c", "a", "t", "s"], 442, 62, 48, { k: "b" }) + mid(535, 114, "push into one array") + arr(535, 122, 535, 142, "g") + card(465, 146, 140, 30, "\"cats\"", "g", 12);
            return s;
        }, "Many small changes? Work on an array of characters and join once at the end"),

        "th-prefix-sum": concept("Prefix Sum — Any Range Sum With One Subtraction", 232, () => {
            let s = note(20, 46, "nums", "w") + cells([3, 1, 4, 1, 5, 9, 2], 138, 26, 66, { idx: true, hl: { 2: "g", 3: "g", 4: "g" } });
            s += note(20, 126, "prefix", "w") + cells([0, 3, 4, 8, 9, 14, 23, 25], 105, 106, 66, { idx: true, k: "s", hl: { 2: "a", 5: "p" } }).replace(new RegExp(C.muted + '" font-family', "g"), `${C.text}" font-family`);
            return s + mid(360, 170, "sum(2..4) = prefix[5] - prefix[2] = 14 - 4 = 10", "g", 12);
        }, "prefix[i] = sum of the first i items  •  Build once O(n), each query O(1)"),

        "th-prefix-map": concept("Prefix Sum + Map — Count Subarrays With Sum k = 6", 246, () => {
            let s = note(20, 42, "nums", "w") + cells([1, 2, 4, 3], 170, 22, 100, { hl: { 1: "g", 2: "g" } });
            s += note(20, 102, "prefix sum", "w") + cells([1, 3, 7, 10], 170, 82, 100, { k: "s", hl: { 0: "a", 2: "p" } }).replace(new RegExp(C.muted, "g"), C.text);
            s += curve("M 410 118 C 390 150, 240 150, 218 120", "p") + mid(314, 162, "at sum 7: is 7 - 6 = 1 in the map? yes", "p", 11);
            return s + mid(360, 188, "between the two sums lies [2, 4], and 2 + 4 = 6", "g", 11);
        }, "Subarray sum = later prefix - earlier prefix  •  Start the map with {0: 1}"),

        "th-difference-array": concept("Difference Array — Add 5 to the Range [1..3] in O(1)", 226, () => {
            let s = note(20, 48, "difference", "w") + cells([0, "+5", 0, 0, "-5", 0], 170, 28, 80, { idx: true, k: "s", hl: { 1: "g", 4: "r" } });
            s += mid(247 + 36, 80, "start: +5", "g") + mid(527, 80, "end + 1: -5", "r") + arr(400, 90, 400, 116, "s") + note(412, 108, "running sum");
            return s + note(20, 144, "real values", "w") + cells([0, 5, 5, 5, 0, 0], 170, 124, 80, { k: "s", hl: { 1: "g", 2: "g", 3: "g" } });
        }, "Many range updates: mark only the two borders, then one prefix pass at the end"),

        "th-carry-forward": concept("Carry Forward — Count Pairs \"a ... g\" in One Pass", 214, () => {
            const w = [..."baagdcag"], a = [0, 1, 2, 2, 2, 2, 3, 3], ans = [0, 0, 0, 2, 2, 2, 2, 5], hl = {};
            w.forEach((c, i) => { hl[i] = c === "a" ? "g" : c === "g" ? "a" : "s"; });
            return note(20, 38, "letter", "w") + cells(w, 160, 18, 64, { hl }) + note(20, 82, "count of a", "g") + a.map((v, i) => mid(189 + i * 64, 82, String(v), hl[i] === "g" ? "g" : "", 12)).join("") +
                note(20, 116, "pairs so far", "a") + ans.map((v, i) => mid(189 + i * 64, 116, String(v), hl[i] === "a" ? "a" : "", 12)).join("") + mid(382, 148, "at each g: pairs += count of a   →   2 + 3 = 5", "a", 11.4);
        }, "Carry the useful fact with you instead of scanning again: O(n²) becomes O(n)"),

        "th-voting": concept("Boyer-Moore Voting — Different Values Cancel Out", 236, () => {
            const v = [2, 2, 1, 1, 1, 2, 2], cand = [2, 2, 2, 2, 1, 1, 2], cnt = [1, 2, 1, 0, 1, 0, 1];
            let s = note(20, 38, "nums", "w") + cells(v, 170, 18, 70, { hl: { 2: "p", 3: "p", 4: "p" } });
            s += note(20, 88, "candidate", "a") + cells(cand, 170, 68, 70, { k: "a", hl: { 4: "p", 5: "p" } }) + note(20, 138, "count", "g") + cells(cnt, 170, 118, 70, { k: "g", hl: { 3: "r", 5: "r" } });
            return s + mid(360, 178, "count is 0 → the next value becomes the candidate", "r");
        }, "More than half the votes cannot be cancelled  •  If not guaranteed, count once more"),

        "th-matrix-index": concept("2D Array — Rows, Columns and Diagonals", 262, () => {
            let s = "";
            for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) s += card(48 + c * 50, 34 + r * 42, 44, 36, `${r},${c}`, r === c ? "g" : r + c === 3 ? "a" : r === 1 ? "b" : "s", 10.8);
            [0, 1, 2, 3].forEach((i) => { s += mid(70 + i * 50, 24, `c${i}`) + note(18, 56 + i * 42, `r${i}`); });
            [["row i: fix r, move c", "b"], ["main diagonal: r - c = 0", "g"], ["other diagonal: r + c = n - 1", "a"], ["flat index = r × columns + c", "p"]].forEach(([t, k], i) => { s += card(300, 34 + i * 42, 400, 34, t, k, 11.6); });
            return s;
        }, "Visit all cells: O(rows × columns)  •  Neighbours: (r±1, c) and (r, c±1), check borders"),

        "th-dutch-flag": concept("Three-Way Partition — Everything Has a Region", 224, () => {
            let s = "";
            [["0", "0", "g"], ["0", "0", "g"], ["1", "1", "b"], ["1", "1", "b"], ["?", "?", "s"], ["?", "?", "s"], ["?", "?", "s"], ["2", "2", "p"], ["2", "2", "p"]].forEach(([v, , k], i) => { s += card(60 + i * 67, 40, 60, 38, v, k, 13); });
            s += mid(123, 28, "all 0", "g") + mid(257, 28, "all 1", "b") + mid(425, 28, "not checked yet") + mid(592, 28, "all 2", "p");
            [[224, "low", "g"], [358, "mid", "a"], [492, "high", "p"]].forEach(([x, l, k]) => { s += arr(x, 104, x, 82, k) + mid(x, 118, l, k, 11.5); });
            return s + mid(360, 152, "nums[mid]:  0 → swap with low, both + 1   •   1 → mid + 1   •   2 → swap with high, high - 1", "w", 10.6) + mid(360, 172, "after a swap with high, look at mid again: the new value is unknown", "a");
        }, "The loop ends when mid passes high: one pass, no extra memory"),

        /* ---------- Two pointers and windows ---------- */
        "th-two-pointers": concept("Two Pointers — Find a Pair With Sum 11 in a Sorted Array", 236, () => {
            let s = "";
            [[0, 4, "1 + 11 = 12  too large → R moves left", "r"], [0, 3, "1 + 8 = 9  too small → L moves right", "a"], [1, 3, "3 + 8 = 11  found", "g"]].forEach(([l, r, t, k], i) => {
                const y = 12 + i * 60, hl = {};
                [0, 1, 2, 3, 4].forEach((j) => { hl[j] = j < l || j > r ? "s" : j === l || j === r ? k : "b"; });
                s += cells([1, 3, 6, 8, 11], 30, y, 64, { hl }) + mid(59 + l * 64, y + 46, "L", k, 11) + mid(59 + r * 64, y + 46, "R", k, 11) + note(376, y + 20, t, k, "start", 11);
            });
            return s;
        }, "Each step rules out one item for good, so O(n²) pairs become O(n) steps"),

        "th-fixed-window": concept("Fixed Window — Best Sum of k = 3 Neighbours", 258, () => {
            const A = [2, 1, 5, 1, 3, 2];
            let s = "";
            ["2 + 1 + 5 = 8", "8 - 2 + 1 = 7", "7 - 1 + 3 = 9  ← best", "9 - 5 + 2 = 6"].forEach((t, r) => {
                const hl = {}; A.forEach((_, i) => { hl[i] = i >= r && i < r + 3 ? (r === 2 ? "g" : "b") : i === r - 1 ? "r" : "s"; });
                s += cells(A, 40, 14 + r * 48, 60, { hl }) + note(436, 35 + r * 48, t, r === 2 ? "g" : "w", "start", 11.6);
            });
            return s + note(40, 208, "■ inside", "b") + note(126, 208, "■ just left the window", "r");
        }, "New sum = old sum - item that leaves + item that enters: O(1) per move"),

        "th-variable-window": concept("Growing Window — Longest Part Without a Repeated Letter", 256, () => {
            const A = [..."abcad"];
            let s = "";
            [[0, 2, "valid: length 3", "g"], [0, 3, "a appears twice → invalid", "r"], [1, 3, "move left until valid again", "a"], [1, 4, "valid: length 4 → best", "g"]].forEach(([l, r, t, k], i) => {
                const y = 12 + i * 50, hl = {}; A.forEach((_, j) => { hl[j] = j >= l && j <= r ? k : "s"; });
                s += cells(A, 40, y, 62, { hl }) + note(384, y + 20, t, k, "start", 11.4) + mid(68 + l * 62, y + 44, "L", k) + mid(68 + r * 62, y + 44, "R", k);
            });
            return s;
        }, "Right always moves on, left follows when needed: each moves at most n times → O(n)"),

        "th-exactly-k": concept("Exactly k = At Most k − At Most (k − 1)", 246, () => {
            let s = mid(360, 20, "subarrays of [1, 2, 1, 3] by number of different values", "w", 11);
            s += box(24, 34, 672, 128, C.blue, C.blueSoft, 10, 1.6) + note(40, 54, "at most 2 different: 8", "b", "start", 11);
            s += box(40, 66, 300, 82, C.red, C.redSoft, 9, 1.5) + note(54, 86, "at most 1 different: 4", "r", "start", 11);
            ["[1]", "[2]", "[1]", "[3]"].forEach((t, i) => { s += card(54 + i * 70, 100, 62, 32, t, "r"); });
            ["[1,2]", "[2,1]", "[1,2,1]", "[1,3]"].forEach((t, i) => { s += card(356 + i * 83, 100, 76, 32, t, "g"); });
            return s + mid(520, 86, "exactly 2 different", "g", 11) + mid(360, 188, "exactly(2) = 8 - 4 = 4", "g", 13);
        }, "\"At most\" is easy: every valid window ending at right adds right - left + 1"),

        /* ---------- Sorting ---------- */
        "th-simple-sorts": concept("Three Simple Sorts — The First Round on [5, 3, 8, 1]", 240, () => {
            let s = "";
            [["BUBBLE", "swap wrong neighbours", [3, 5, 1, 8], { 3: "g" }, "largest is at the end", "b"], ["SELECTION", "swap smallest to front", [1, 3, 8, 5], { 0: "g" }, "smallest is at the start", "a"], ["INSERTION", "insert 3 before 5", [3, 5, 8, 1], { 0: "g", 1: "g" }, "first part is sorted", "p"]].forEach(([h, m, out, hl, res, k], i) => {
                const x = 14 + i * 234;
                s += panel(x, 12, 224, 178, h, P[k][0], C.bg) + cells([5, 3, 8, 1], x + 15, 52, 50, { k: "s" }).replace(new RegExp(C.muted, "g"), C.text) + mid(x + 112, 104, m, k) + cells(out, x + 15, 116, 50, { k: "s", hl }).replace(new RegExp(C.muted, "g"), C.text) + mid(x + 112, 174, res, "g");
            });
            return s;
        }, "All O(n²) on average  •  Insertion sort is O(n) when the data is almost sorted"),

        "th-quick-partition": concept("Quick Sort — Partition Around a Pivot", 250, () => {
            let s = cells([7, 2, 9, 4, 1, 6, 5], 136, 16, 66, { k: "b", hl: { 6: "a" } }) + note(604, 37, "pivot = 5", "a");
            s += arr(250, 56, 180, 84, "g") + arr(364, 56, 364, 84, "a") + arr(480, 56, 540, 84, "p");
            s += cells([2, 4, 1], 86, 90, 62, { k: "g" }) + card(334, 90, 60, 32, "5", "a", 12.5) + cells([7, 9, 6], 452, 90, 62, { k: "p" });
            s += mid(176, 142, "smaller: sort again", "g") + mid(364, 142, "final position", "a") + mid(542, 142, "larger: sort again", "p");
            return s + cells([1, 2, 4, 5, 6, 7, 9], 136, 158, 66, { k: "g", hl: { 3: "a" } });
        }, "Average O(n log n), in place  •  Bad pivots give O(n²): choose the pivot at random"),

        "th-heap-sort": concept("Heap Sort — Move the Largest to the End, Repair, Repeat", 246, () => {
            const step = (y, a, done, t, k) => { const hl = {}; a.forEach((_, i) => { hl[i] = i >= a.length - done ? "g" : i === 0 ? "a" : "b"; }); return cells(a, 40, y, 62, { hl }) + note(376, y + 20, t, k, "start", 11); };
            return step(12, [9, 5, 7, 1, 3], 0, "max heap: the largest is at index 0", "a") + step(50, [3, 5, 7, 1, 9], 1, "swap first and last, 9 is finished", "g") + step(88, [7, 5, 3, 1, 9], 1, "sift 3 down, 7 is on top", "a") + step(126, [1, 5, 3, 7, 9], 2, "swap again, 7 is finished", "g") + step(164, [5, 1, 3, 7, 9], 2, "sift 1 down, and so on", "a");
        }, "n removals × O(log n) repair = O(n log n)  •  O(1) extra memory  •  not stable"),

        /* ---------- Binary search ---------- */
        "th-first-true": concept("Boundary Search — Find the First YES", 236, () => {
            const v = [1, 3, 4, 5, 5, 8, 9];
            let s = note(20, 48, "value", "w") + cells(v, 170, 28, 70, { idx: true });
            const row = (y, l, from, k) => note(20, y + 18, l, "w") + v.map((_, i) => card(170 + i * 70, y, 64, 26, i >= from ? "YES" : "no", i === from ? k : i >= from ? "g" : "s", 10.6)).join("");
            s += row(76, "value >= 5 ?", 3, "a") + row(124, "value > 5 ?", 5, "p");
            return s + mid(412, 116, "lower bound = 3", "a") + mid(552, 164, "upper bound = 5", "p") + note(20, 184, "how many 5s? 5 - 3 = 2", "g", "start", 11);
        }, "The answers change only once, so each check of the middle removes half"),

        "th-rotated": concept("Rotated Sorted Array — One Half Is Always Sorted", 262, () => {
            const v = [4, 5, 6, 7, 0, 1, 2];
            let s = "";
            v.forEach((x, i) => { const h = 22 + x * 15, k = i === 3 ? "a" : i < 3 ? "g" : "b"; s += box(70 + i * 56, 160 - h, 46, h, P[k][0], P[k][1], 5, 1.6) + mid(93 + i * 56, 153, String(x), "w", 12); });
            s += mid(149, 180, "sorted half", "g") + mid(261, 180, "mid", "a") + mid(373, 180, "other half", "b") + seg(289, 20, 289, 166, "r", "5 4") + note(296, 32, "break", "r");
            s += panel(478, 16, 224, 148, "TARGET = 0", C.amber, C.amberSoft) + note(492, 72, "left half: 4 to 7", "w") + note(492, 96, "is 0 in 4..7? no", "w") + note(492, 120, "→ search right half", "a") + note(492, 144, "low = mid + 1", "a");
            return s;
        }, "First ask which half is sorted, then ask whether the target lies inside it"),

        "th-search-answer": concept("Binary Search on the Answer — Smallest Speed That Works", 236, () => {
            let s = note(20, 24, "Koko: piles [3, 6, 7, 11], 8 hours allowed", "w", "start", 11) + note(20, 66, "speed") + note(20, 106, "hours") + note(20, 146, "enough?");
            [[1, 27], [2, 15], [3, 10], [4, 8], [5, 8], [6, 6]].forEach(([sp, h], i) => {
                const ok = h <= 8, k = i === 3 ? "a" : ok ? "g" : "r", x = 110 + i * 98;
                s += card(x, 46, 88, 32, String(sp), k, 12.5) + mid(x + 44, 106, String(h), ok ? "g" : "r", 12) + card(x, 128, 88, 28, ok ? "YES" : "no", k, 11);
            });
            return s + mid(448, 178, "↑ answer = 4", "a", 11.5);
        }, "Guess an answer, check it in O(n), halve the range: O(n × log(range))"),

        "th-partition-two": concept("Median of Two Sorted Arrays — Cut Both at Once", 236, () => {
            let s = note(24, 40, "A", "b", "start", 13) + cells([1, 3], 196, 20, 62, { k: "g" }) + cells([8, 9], 346, 20, 62, { k: "p" });
            s += note(24, 98, "B", "b", "start", 13) + cells([2, 4, 5], 134, 78, 62, { k: "g" }) + cells([7, 10], 346, 78, 62, { k: "p" });
            s += seg(331, 10, 331, 124, "a", "6 4", 2) + mid(331, 140, "cut", "a", 11.5) + mid(226, 140, "left half: 5 items", "g") + mid(436, 140, "right half: 4 items", "p");
            s += note(510, 40, "3 <= 7  ✓", "w", "start", 12) + note(510, 66, "5 <= 8  ✓", "w", "start", 12) + note(510, 98, "odd total → median", "a") + note(510, 116, "= max(3, 5) = 5", "a");
            return s + mid(360, 176, "wrong cut? largest left of A > smallest right of B → move the cut in A to the left", "");
        }, "Search only the cut in the shorter array: O(log(min(m, n)))"),

        "th-matrix-staircase": concept("Search a Sorted Matrix — Start at the Top Right Corner", 262, () => {
            const M = [[1, 4, 7, 11], [2, 5, 8, 12], [3, 6, 9, 16], [10, 13, 14, 17]], path = ["0,3", "0,2", "0,1", "1,1", "2,1"];
            let s = "";
            M.forEach((row, r) => row.forEach((v, c) => { const p = path.indexOf(`${r},${c}`); s += card(50 + c * 66, 18 + r * 46, 56, 36, String(v), p === 4 ? "g" : p >= 0 ? "a" : "s", 12.4); }));
            s += arr(248, 36, 241, 36, "a") + arr(182, 36, 175, 36, "a") + arr(144, 56, 144, 63, "a") + arr(144, 102, 144, 109, "g");
            [["target = 6", "w"], ["value too large → go left", "a"], ["value too small → go down", "a"], ["11 → 7 → 4 → 5 → 6 found", "g"]].forEach(([t, k], i) => { s += note(368, 48 + i * 40, t, k, "start", 12); });
            return s;
        }, "Each step removes a whole row or column: O(rows + columns)"),

        /* ---------- Linked lists ---------- */
        "th-class-object": concept("Class and Objects — One Plan, Many Nodes", 218, () => {
            let s = panel(18, 14, 208, 142, "class Node", C.purple, C.purpleSoft) + note(36, 72, "data", "w", "start", 12) + note(36, 98, "next = null", "w", "start", 12) + note(36, 134, "the plan", "p");
            s += arr(230, 85, 274, 85, "p") + mid(252, 76, "new", "p");
            [10, 20, 30].forEach((v, i) => { const x = 284 + i * 132; s += box(x, 60, 98, 50, C.blue, C.blueBg, 8, 1.7) + seg(x + 58, 60, x + 58, 110, "b") + txt(x + 29, 90, String(v), C.text, 12.5) + `<circle cx="${x + 78}" cy="85" r="4" fill="${C.blue}"/>` + (i < 2 ? arr(x + 82, 85, x + 128, 85, "b") : arr(x + 82, 85, x + 118, 85, "s")); });
            return s + note(668, 89, "null") + mid(464, 138, "three objects: each has its own data and its own next", "b");
        }, "A variable such as head holds a reference to an object, not the object itself"),

        "th-doubly-list": concept("Doubly Linked List — Delete a Node in O(1)", 236, () => {
            let s = "";
            [10, 20, 30, 40].forEach((v, i) => {
                const x = 74 + i * 156, k = i === 1 ? "r" : "b";
                s += card(x, 78, 92, 40, String(v), k, 13);
                if (i < 3) { const cut = i < 2; s += arr(x + 96, 90, x + 150, 90, cut ? "s" : "b", cut ? "4 4" : "") + arr(x + 152, 107, x + 98, 107, cut ? "s" : "p", cut ? "4 4" : ""); }
            });
            s += curve("M 124 74 C 150 26, 400 26, 430 73", "b") + curve("M 430 122 C 400 170, 150 170, 124 123", "p");
            return s + mid(277, 24, "node.prev.next = node.next", "b", 11) + mid(277, 178, "node.next.prev = node.prev", "p", 11) + note(528, 40, "→ next", "b") + note(528, 58, "← prev", "p");
        }, "Two links per node: more memory, but no walk to find the node before"),

        "th-reverse-list": concept("Reverse a List — Turn One Link per Step", 262, () => {
            let s = "";
            [["start", [0, 0, 0], -1, 0], ["step 1", [1, 0, 0], 0, 1], ["step 2", [1, 1, 0], 1, 2]].forEach(([t, turned, p, c], r) => {
                const y = 14 + r * 62; s += note(20, y + 21, t) + note(100, y + 21, "null");
                [1, 2, 3].forEach((v, i) => { const x = 170 + i * 140; s += card(x, y, 60, 32, String(v), i === c ? "a" : i <= p ? "g" : "b", 12.5) + mid(x + 30, y + 47, i === p ? "prev" : i === c ? "curr" : "", i === p ? "g" : "a"); });
                s += (turned[0] ? arr(166, y + 16, 134, y + 16, "g") : "") + [0, 1].map((i) => { const x = 234 + i * 140; return turned[i + 1] ? arr(x + 72, y + 16, x + 2, y + 16, "g") : turned[i] ? "" : arr(x, y + 16, x + 72, y + 16, "b"); }).join("");
                s += arr(514, y + 16, 548, y + 16, "b") + note(556, y + 21, "null");
            });
            return s + mid(360, 208, "next = curr.next  →  curr.next = prev  →  prev = curr  →  curr = next", "w", 11.2);
        }, "Save next before you turn the link  •  At the end prev is the new head"),

        "th-cycle-start": concept("Floyd — From the Meeting Point, L More Steps Reach the Start", 262, () => {
            const cx = 440, cy = 108, n = { h: [70, 108, "H", "b"], a: [205, 108, "", "b"] };
            for (let i = 0; i < 6; i++) { const a = Math.PI + i * Math.PI / 3; n[i] = [+(cx + 98 * Math.cos(a)).toFixed(1), +(cy + 78 * Math.sin(a)).toFixed(1), i === 0 ? "S" : i === 4 ? "M" : "", i === 0 ? "g" : i === 4 ? "a" : "b"]; }
            let s = net(n, [["h", "a", "b"], ["a", 0, "b"], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5, "a"], [5, 0, "a"]], true);
            s += mid(206, 84, "L = 2 steps", "b", 11) + note(570, 64, "H = head", "b") + note(570, 86, "S = start of loop", "g") + note(570, 108, "M = first meeting", "a");
            return s + mid(cx, 112, "loop of 6", "", 10.6) + mid(168, 160, "slow: 2 + 4 = 6 steps", "w") + mid(168, 180, "fast: 12 steps, one full round more", "w");
        }, "Put one pointer on H and one on M, move both one step at a time: they meet at S"),

        "th-merge-lists": concept("Merge Two Sorted Lists — Always Take the Smaller Head", 236, () => {
            const list = (y, l, v, k) => note(22, y + 21, l, k, "start", 12) + v.map((x, i) => card(90 + i * 92, y, 56, 32, String(x), k, 12.4) + (i < v.length - 1 ? arr(148 + i * 92, y + 16, 178 + i * 92, y + 16, k) : "")).join("");
            let s = list(14, "A", [1, 4, 6], "b") + list(58, "B", [2, 3, 7], "p") + note(384, 34, "compare 1 and 2 → take 1", "w") + note(384, 56, "compare 4 and 2 → take 2", "w") + note(384, 78, "compare 4 and 3 → take 3 ...", "w");
            s += card(18, 122, 64, 32, "dummy", "s", 10.8) + arr(84, 138, 104, 138, "s");
            [[1, "b"], [2, "p"], [3, "p"], [4, "b"], [6, "b"], [7, "p"]].forEach(([v, k], i) => { s += card(108 + i * 96, 122, 56, 32, String(v), k, 12.4) + (i < 5 ? arr(166 + i * 96, 138, 200 + i * 96, 138, "g") : ""); });
            return s + mid(360, 180, "the answer is dummy.next: the first node needs no special case", "g");
        }, "O(n + m) time, O(1) memory: nodes are linked again, not copied"),

        "th-lru-cache": concept("LRU Cache — Map to Find, Doubly Linked List to Order", 252, () => {
            let s = mid(100, 22, "HASH MAP", "a") + mid(470, 22, "DOUBLY LINKED LIST", "b");
            ["A", "B", "C"].forEach((k, i) => { s += card(50, 34 + i * 42, 100, 32, `key ${k}`, "a"); });
            [["C", 270], ["A", 420], ["B", 570]].forEach(([k, x], i) => { s += card2(x, 90, 92, 46, k, ["newest", "", "oldest"][i], i === 2 ? "r" : "b"); if (i < 2) s += arr(x + 96, 108, x + 145, 108, "b") + arr(x + 146, 122, x + 98, 122, "b"); });
            s += curve("M 152 50 C 320 34, 440 40, 462 86", "a", "4 4") + curve("M 152 92 C 230 60, 560 30, 612 86", "a", "4 4") + curve("M 152 136 C 190 144, 230 140, 264 122", "a", "4 4");
            return s + mid(360, 170, "get(A): map finds the node, then it moves to the front", "g", 11) + mid(360, 192, "put when full: remove the last node, delete its key from the map", "r", 11);
        }, "Both structures together make get and put O(1)"),

        /* ---------- Stacks and queues ---------- */
        "th-stack-lifo": concept("Stack (LIFO) — Last In, First Out", 246, () => {
            let s = "";
            [["push(10)", [10]], ["push(20)", [10, 20]], ["push(30)", [10, 20, 30]], ["pop() → 30", [10, 20]], ["peek() → 20", [10, 20]]].forEach(([t, v], i) => {
                const x = 22 + i * 138, k = i < 3 ? "g" : i === 3 ? "r" : "a";
                s += `<path d="M ${x} 44 L ${x} 164 L ${x + 112} 164 L ${x + 112} 44" fill="none" stroke="${C.slate}" stroke-width="1.6"/>` + mid(x + 56, 24, t, k, 11.4);
                v.forEach((n, j) => { const top = j === v.length - 1; s += card(x + 8, 126 - j * 38, 96, 32, String(n), top ? k === "r" ? "b" : k : "b", 12.4); });
                s += mid(x + 56, 184, `top = ${v[v.length - 1]}`);
            });
            return s;
        }, "Only the top is reachable: push, pop and peek are O(1)"),

        "th-parentheses": concept("Brackets — The Last One Opened Must Close First", 246, () => {
            const inp = [..."{[()]}"], st = [["{"], ["{", "["], ["{", "[", "("], ["{", "["], ["{"], []];
            let s = "";
            inp.forEach((c, i) => {
                const x = 24 + i * 116, open = i < 3;
                s += card(x + 24, 12, 46, 32, c, open ? "b" : "g", 14) + mid(x + 47, 62, open ? "push" : "match, pop", open ? "b" : "g", 10);
                s += `<path d="M ${x + 14} 74 L ${x + 14} 172 L ${x + 80} 172 L ${x + 80} 74" fill="none" stroke="${C.slate}" stroke-width="1.4"/>`;
                st[i].forEach((v, j) => { s += card(x + 20, 142 - j * 30, 54, 26, v, "a", 13); });
            });
            return s + mid(651, 126, "empty", "g", 10) + mid(360, 192, "invalid if: wrong type on top, nothing to pop, or something is left at the end", "r");
        }, "Empty stack at the end = valid: O(n) time, O(n) memory", "g"),

        "th-monotonic-stack": concept("Monotonic Stack — Next Greater Element of [2, 1, 5, 3, 6]", 262, () => {
            const v = [2, 1, 5, 3, 6], w = 62; let s = "";
            v.forEach((x, i) => { const h = 14 + x * 18; s += box(26 + i * w, 160 - h, 44, h, P.b[0], P.b[1], 5, 1.6) + mid(48 + i * w, 152, String(x), "w", 12.4); });
            s += mid(48, 180, "→ 5", "g") + mid(110, 180, "→ 5", "g") + mid(172, 180, "→ 6", "g") + mid(234, 180, "→ 6", "g") + mid(296, 180, "none", "");
            [["2", "push", "2"], ["1", "push", "2 1"], ["5", "pops 1 and 2 → their answer is 5", "5"], ["3", "push", "5 3"], ["6", "pops 3 and 5 → their answer is 6", "6"]].forEach(([a, t, st], i) => { const y = 34 + i * 30; s += card(356, y, 30, 24, a, "a") + note(396, y + 16, t, t[1] === "o" ? "g" : "") + card(642, y, 60, 24, st, "b", 11.4); });
            return s + mid(371, 24, "new") + mid(672, 24, "stack");
        }, "Whoever pushes you out is your answer  •  Each item enters and leaves once: O(n)"),

        "th-monotonic-deque": concept("Sliding Window Maximum — A Deque With Falling Values", 256, () => {
            const v = [1, 3, -1, -3, 5, 3]; let s = mid(556, 18, "deque (front = max)", "a");
            [[["3", "-1"], 3], [["3", "-1", "-3"], 3], [["5"], 5], [["5", "3"], 5]].forEach(([d, m], r) => {
                const hl = {}, y = 26 + r * 46; v.forEach((_, i) => { hl[i] = i >= r && i < r + 3 ? "b" : "s"; });
                s += cells(v, 24, y, 56, { hl }) + arr(366, y + 16, 396, y + 16, "s");
                d.forEach((x, j) => { s += card(478 + j * 54, y, 48, 32, x, j ? "b" : "a"); });
                s += note(406, y + 20, `max ${m}`, "a", "start", 11.6);
            });
            return s;
        }, "New item removes smaller ones at the back  •  Items too old leave at the front: O(n)"),

        "th-circular-queue": concept("Circular Queue — The End Wraps Around to the Start", 236, () => {
            let s = cells(["C", "D", "", "", "A", "B"].map((x) => x || "·"), 96, 62, 88, { idx: true, h: 42, k: "g", hl: { 2: "s", 3: "s" } });
            s += arr(489, 140, 489, 110, "a") + mid(489, 156, "front = 4", "a", 11.4) + arr(313, 140, 313, 110, "b") + mid(313, 156, "next free = 2", "b", 11.4);
            s += curve("M 577 48 C 560 20, 170 20, 137 42", "g") + mid(357, 16, "after index 5 comes index 0", "g");
            return s + mid(360, 182, "next = (index + 1) % capacity", "w", 12);
        }, "Places freed at the front are used again: no shifting, every operation O(1)"),

        "th-queue-variants": concept("Queue Variants — Who Enters and Who Leaves Where", 252, () => {
            let s = "";
            const box3 = (y, l, sub, vals, hl, k) => { s += note(22, y + 16, l, k, "start", 11.6) + note(22, y + 32, sub, "", "start", 9.8) + cells(vals, 330, y + 4, 60, { hl, k: "b" }); };
            box3(10, "Queue", "first in, first out", ["A", "B", "C"], { 0: "g" }, "b"); s += arr(324, 30, 280, 30, "g") + arr(556, 30, 512, 30, "b") + note(562, 34, "enter at the back", "b");
            box3(74, "Deque", "both ends open", ["A", "B", "C"], { 0: "g", 2: "g" }, "p"); s += arr(324, 88, 280, 88, "g") + arr(280, 102, 324, 102, "b") + arr(512, 88, 556, 88, "g") + arr(556, 102, 512, 102, "b") + note(562, 98, "enter and leave", "p");
            box3(138, "Priority queue", "most important first", ["9", "2", "5"], { 1: "g" }, "a"); s += curve("M 414 180 C 404 206, 330 204, 284 172", "g") + note(562, 162, "smallest leaves (min)", "a");
            return s;
        }, "Deque can act as a stack or a queue  •  Priority queue is usually a heap"),

        /* ---------- Trees ---------- */
        "th-tree-anatomy": concept("Tree Vocabulary", 262, () => {
            const p = tree7(270, 34, 104, 68); let s = "";
            [["level 0", 34], ["level 1", 102], ["level 2", 170]].forEach(([l, y]) => { s += seg(80, y, 470, y, "s", "2 6", 1) + note(18, y + 4, l); });
            s += treeOf(p, ["A", "B", "C", "D", "E", "F", null], { 0: "a", 3: "g", 4: "g", 5: "g" });
            [["A: root, no parent", "a"], ["B: parent of D and E", "b"], ["D and E: siblings", "b"], ["D, E, F: leaves, no children", "g"], ["depth of D: 2 edges from the root", "p"], ["height of A: 2 edges to a leaf", "p"]].forEach(([t, k], i) => { s += note(488, 32 + i * 30, t, k); });
            return s;
        }, "n nodes always have n - 1 edges  •  Every node has exactly one path from the root"),

        "th-tree-types": concept("Types of Binary Trees", 246, () => {
            let s = "";
            [["FULL", "0 or 2 children", [1, 2, 3, null, null, 6, 7], "b"], ["COMPLETE", "filled left to right", [1, 2, 3, 4, 5, 6, null], "a"], ["PERFECT", "every level is full", [1, 2, 3, 4, 5, 6, 7], "g"], ["SKEWED", "like a linked list", null, "r"]].forEach(([h, m, v, k], i) => {
                const x = 14 + i * 175; s += panel(x, 12, 167, 184, h, P[k][0], C.bg) + mid(x + 83, 184, m, "w", 10);
                if (v) { const hl = {}; v.forEach((_, j) => { hl[j] = k; }); s += treeOf(tree7(x + 83, 62, 40, 46), v.map((n) => (n === null ? null : "")), hl, 10); }
                else s += net({ a: [x + 40, 62, "", "r"], b: [x + 68, 92, "", "r"], c: [x + 96, 122, "", "r"], d: [x + 124, 152, "", "r"] }, [["a", "b"], ["b", "c"], ["c", "d"]], false, 10);
            });
            return s;
        }, "Balanced: height ≈ log n  •  Skewed: height ≈ n, and all operations get slow"),

        "th-tree-orders": concept("Four Ways to Visit a Tree", 256, () => {
            let s = treeOf(tree7(160, 38, 76, 64), [1, 2, 3, 4, 5, 6, 7], { 0: "a" });
            [["Preorder", "node, left, right", "1 2 4 5 3 6 7", "a"], ["Inorder", "left, node, right", "4 2 5 1 6 3 7", "g"], ["Postorder", "left, right, node", "4 5 2 6 7 3 1", "p"], ["Level order", "row by row (queue)", "1 2 3 4 5 6 7", "b"]].forEach(([a, b, o, k], i) => {
                const y = 14 + i * 47; s += note(322, y + 14, a, k, "start", 11.8) + note(322, y + 30, b, "", "start", 9.8);
                s += cells(o.split(" "), 480, y, 32, { k, h: 28 });
            });
            return s;
        }, "Pre: copy a tree  •  In: sorted values of a BST  •  Post: answers from the children first"),

        "th-build-tree": concept("Rebuild a Tree From Preorder and Inorder", 252, () => {
            let s = note(20, 40, "preorder", "w") + cells([3, 9, 20, 15, 7], 112, 20, 58, { k: "p", hl: { 0: "a", 1: "g" } });
            s += note(20, 108, "inorder", "w") + cells([9, 3, 15, 20, 7], 112, 88, 58, { k: "p", hl: { 0: "g", 1: "a" } });
            s += arr(142, 56, 188, 84, "a") + mid(138, 140, "left", "g") + mid(196, 140, "root", "a") + mid(312, 140, "right", "p");
            s += note(20, 172, "1. first of preorder = root", "a") + note(20, 192, "2. find it in inorder: left and right part", "w");
            return s + net({ a: [560, 34, 3, "a"], b: [500, 92, 9, "g"], c: [620, 92, 20, "p"], d: [580, 152, 15, "p"], e: [660, 152, 7, "p"] }, [["a", "b"], ["a", "c"], ["c", "d"], ["c", "e"]]);
        }, "Repeat for both parts  •  A map from value to inorder index makes it O(n)"),

        "th-tree-answers-up": concept("Answers From Below — Height and Diameter in One Pass", 252, () => {
            const n = { a: [230, 36, 3, "a"], b: [140, 98, 2, "b"], c: [320, 98, 1, "g"], d: [80, 162, 1, "g"], e: [200, 162, 1, "g"] };
            let s = net(n, [["a", "b", "a"], ["a", "c", "a"], ["b", "d", "a"], ["b", "e"]]) + mid(230, 192, "number = height in nodes");
            s += panel(400, 14, 302, 172, "AT EVERY NODE", C.purple, C.purpleSoft) + note(416, 72, "1. ask left and right for heights", "w") + note(416, 98, "2. best = max(best, left + right)", "a") + note(416, 124, "3. return 1 + max(left, right)", "b") + note(416, 160, "root: 2 + 1 = 3 edges (amber path)", "a");
            return s;
        }, "Return one thing (height), update another (best): O(n) instead of O(n²)"),

        "th-tree-views": concept("Coordinates — Columns and Rows Give Every View", 262, () => {
            let s = "";
            [[74, "-2"], [162, "-1"], [250, "0"], [338, "1"], [426, "2"]].forEach(([x, c]) => { s += seg(x, 24, x, 200, "s", "2 5", 1) + mid(x, 16, c, "a", 11); });
            s += treeOf([[250, 42], [162, 108], [338, 108], [74, 174], [232, 174], [268, 174], [426, 174]], [1, 2, 3, 4, 5, 6, 7], { 0: "a" }, 16);
            [["top view: 4 2 1 3 7", "a"], ["left view: 1 2 4", "g"], ["right view: 1 3 7", "p"], ["column 0: 1 5 6", "b"]].forEach(([t, k], i) => { s += note(490, 56 + i * 34, t, k, "start", 11.6); });
            return s;
        }, "Go left: column - 1  •  Go right: column + 1  •  Top view = first node in each column"),

        "th-bst-search": concept("BST Search — One Comparison Drops a Whole Subtree", 252, () => {
            const p = tree7(200, 36, 92, 66); let s = treeOf(p, [20, 10, 30, 5, 15, 25, 35], { 0: "a", 1: "a", 2: "s", 3: "s", 4: "g", 5: "s", 6: "s" }, 18, { 1: "a", 4: "g" });
            s += panel(410, 16, 292, 164, "SEARCH 15", C.amber, C.amberSoft) + note(428, 74, "15 < 20 → go left", "w", "start", 11.6) + note(428, 100, "15 > 10 → go right", "w", "start", 11.6) + note(428, 126, "15 = 15 → found", "g", "start", 11.6) + note(428, 160, "3 comparisons for 7 nodes", "a");
            return s;
        }, "Left < node < right  •  Search, insert, delete cost O(height): keep the tree balanced"),

        "th-avl-rotation": concept("Rotation — Repair an Unbalanced Tree in O(1)", 236, () => {
            let s = net({ a: [210, 34, 30, "r"], b: [140, 90, 20, "a"], c: [70, 146, 10, "b"] }, [["a", "b"], ["b", "c"]]) + note(236, 32, "balance +2: too heavy left", "r") + note(166, 94, "20 moves up", "a");
            s += arr(330, 104, 410, 104, "g") + mid(370, 92, "rotate right", "g") + net({ a: [550, 50, 20, "a"], b: [470, 126, 10, "b"], c: [630, 126, 30, "b"] }, [["a", "b"], ["a", "c"]]);
            return s + mid(140, 184, "height 3", "r") + mid(550, 184, "height 2, order still 10 < 20 < 30", "g");
        }, "Small rotations after insert and delete keep the height at O(log n)"),

        "th-btree": concept("B-Tree — Wide Nodes, Few Levels", 220, () => {
            const nodeB = (x, y, v, k) => v.map((n, i) => box(x + i * 44, y, 44, 34, P[k][0], P[k][1], 3, 1.5) + txt(x + 22 + i * 44, y + 22, String(n), C.text, 12)).join("");
            let s = nodeB(316, 20, [20, 40], "a") + nodeB(86, 104, [5, 10, 15], "b") + nodeB(316, 104, [25, 30], "b") + nodeB(502, 104, [45, 50, 60], "b");
            s += arr(316, 56, 154, 100, "s") + arr(360, 56, 360, 100, "s") + arr(404, 56, 566, 100, "s");
            return s + mid(152, 156, "less than 20", "b") + mid(360, 156, "20 to 40", "b") + mid(568, 156, "more than 40", "b");
        }, "One node = one disk page with hundreds of keys: millions of rows in 3 to 4 reads"),

        /* ---------- Heaps and tries ---------- */
        "th-topk-heap": concept("Top k — Keep Only the k = 2 Largest in a Min Heap", 246, () => {
            let s = mid(76, 20, "new item") + mid(296, 20, "heap of size 2 (root = smallest)", "a") + note(440, 20, "what happens");
            [[5, [5], "push"], [1, [1, 5], "push, the heap is full"], [9, [5, 9], "9 > 1 → remove 1, add 9"], [3, [5, 9], "3 < 5 → ignore"], [7, [7, 9], "7 > 5 → remove 5, add 7"]].forEach(([n, h, t], i) => {
                const y = 30 + i * 33; s += card(50, y, 52, 27, String(n), "b") + arr(108, y + 13, 228, y + 13, "s");
                h.forEach((v, j) => { s += card(240 + j * 58, y, 52, 27, String(v), j ? "g" : "a"); }); s += note(440, y + 18, t, i === 3 ? "r" : "w");
            });
            return s;
        }, "The root is the k-th largest: 7  •  O(n log k) time, O(k) memory  •  k largest → MIN heap"),

        "th-trie": concept("Trie — Words Share Their Beginnings", 262, () => {
            const n = { r: [200, 26, "•", "s"], c: [120, 78, "c", "b"], d: [280, 78, "d", "b"], a: [120, 130, "a", "b"], o: [280, 130, "o", "g"], ar: [76, 184, "r", "g"], at: [164, 184, "t", "g"], g: [280, 184, "g", "g"] };
            let s = net(n, [["r", "c"], ["r", "d"], ["c", "a"], ["d", "o"], ["a", "ar"], ["a", "at"], ["o", "g"]]);
            [["words: car, cat, do, dog", "w"], ["green = a word ends here", "g"], ["car and cat share \"ca\"", "b"], ["\"ca\" is a prefix, not a word", "a"], ["search(\"cap\"): no p below a → false", "r"]].forEach(([t, k], i) => { s += note(390, 48 + i * 32, t, k, "start", 11.4); });
            return s;
        }, "Search costs O(length of the word), no matter how many words are stored"),

        "th-xor-trie": concept("Binary Trie — Largest XOR Partner for 5 (101)", 262, () => {
            const n = { r: [180, 26, "•", "s"], a0: [100, 78, 0, "a"], a1: [260, 78, 1, "s"], b1: [100, 130, 1, "a"], b2: [260, 130, 1, "s"], c0: [100, 184, 0, "a"], c1: [260, 184, 1, "s"] };
            let s = net(n, [["r", "a0", "a"], ["r", "a1"], ["a0", "b1", "a"], ["a1", "b2"], ["b1", "c0", "a"], ["b2", "c1"]]) + mid(100, 214, "2 = 010", "a") + mid(260, 214, "7 = 111");
            [["5 has 1 → want 0: exists", 60], ["5 has 0 → want 1: exists", 112], ["5 has 1 → want 0: exists", 164]].forEach(([t, y]) => { s += note(340, y, t, "w", "start", 11.6); });
            return s + note(340, 200, "101 XOR 010 = 111 = 7", "g", "start", 13);
        }, "Go from the highest bit down and take the opposite bit whenever it exists"),

        /* ---------- Graphs ---------- */
        "th-bfs-dfs": concept("BFS vs DFS — Only the Container Differs", 262, () => {
            let s = panel(14, 12, 340, 200, "BFS: QUEUE, LEVEL BY LEVEL", C.blue, C.bg) + panel(366, 12, 340, 200, "DFS: STACK, DEEP FIRST", C.purple, C.bg);
            s += treeOf(tree7(184, 66, 70, 50), [1, 2, 3, 4, 5, 6, 7], { 0: "a", 3: "g", 4: "g", 5: "g", 6: "g" }, 15) + treeOf(tree7(536, 66, 70, 50), [1, 2, 5, 3, 4, 6, 7], { 0: "a", 1: "p", 2: "p", 3: "p", 4: "p", 5: "p", 6: "p" }, 15, { 1: "p", 3: "p" });
            return s + mid(184, 202, "fewest steps, nearest first", "b") + mid(536, 202, "paths, cycles, components", "p");
        }, "Numbers = order of visits  •  Both O(V + E)  •  BFS marks a node when it enters the queue"),

        "th-grid-flood": concept("Grid as a Graph — Counting Islands", 262, () => {
            const G = ["AA..B", "A..BB", "..C..", "DD..."]; let s = "";
            G.forEach((row, r) => [...row].forEach((c, i) => { s += card(40 + i * 54, 16 + r * 48, 46, 40, c === "." ? "~" : c, { A: "g", B: "a", C: "p", D: "b" }[c] || "s", 13); }));
            s += panel(352, 18, 350, 184, "FLOOD FILL", C.green, C.greenSoft);
            ["1. scan all cells", "2. new land found → islands + 1", "3. DFS or BFS marks all its land", "4. go on scanning"].forEach((t, i) => { s += note(370, 78 + i * 26, t, "w", "start", 11.4); });
            return s + note(370, 188, "4 starts → 4 islands (diagonals do not count)", "g");
        }, "Cell = node, neighbour = edge  •  Every cell is handled once: O(rows × columns)"),

        "th-bipartite": concept("Bipartite — Two Colours Are Enough Without an Odd Cycle", 240, () => {
            let s = net({ a: [90, 48, 0, "b"], b: [250, 48, 1, "a"], c: [250, 148, 2, "b"], d: [90, 148, 3, "a"] }, [["a", "b"], ["b", "c"], ["c", "d"], ["d", "a"]]) + mid(170, 102, "cycle of 4 ✓", "g", 11.4);
            s += net({ a: [540, 40, 0, "b"], b: [450, 148, 1, "a"], c: [630, 148, 2, "r"] }, [["a", "b"], ["a", "c"], ["b", "c", "r"]]) + mid(540, 112, "cycle of 3 ✗", "r", 11.4) + mid(540, 184, "2 needs a third colour", "r");
            return s + mid(170, 184, "every edge joins blue and amber", "g");
        }, "Give each neighbour the other colour  •  A neighbour with the same colour → not bipartite"),

        "th-cycle-states": concept("Directed Cycle — Three States of a Node", 240, () => {
            let s = net({ 0: [80, 50, 0, "a"], 1: [200, 50, 1, "a"], 2: [320, 50, 2, "a"], 3: [200, 144, 3, "g"], 4: [320, 144, 4, "a"] }, [[0, 1, "a"], [1, 2, "a"], [1, 3], [2, 4, "a"], [4, 1, "r"]], true);
            s += mid(236, 118, "back edge", "r");
            [["not visited", "s"], ["on the current path", "a"], ["finished, safe", "g"]].forEach(([t, k], i) => { s += circ(440, 40 + i * 38, "", k, 11) + note(464, 44 + i * 38, t, k === "s" ? "" : k, "start", 11.6); });
            return s + note(430, 162, "edge to amber → cycle", "r", "start", 11.6) + note(430, 182, "edge to green → no cycle", "g", "start", 11.6);
        }, "\"Visited before\" is not enough: the node must still be on the current path", "a"),

        "th-relaxation": concept("Relaxation — Found a Shorter Way? Update the Distance", 226, () => {
            let s = net({ a: [100, 100, "A", "g"], b: [400, 40, "B", "a"], c: [250, 150, "C", "b"] }, [["a", "b"], ["a", "c", "g"], ["c", "b", "g"]], true, 20);
            s += mid(236, 58, "4", "r", 13) + mid(164, 142, "1", "g", 13) + mid(340, 108, "2", "g", 13);
            s += panel(462, 14, 240, 154, "DISTANCE TO B", C.amber, C.amberSoft) + note(480, 72, "direct: 4", "r", "start", 12) + note(480, 98, "over C: 1 + 2 = 3", "g", "start", 12) + note(480, 126, "3 < 4 → dist[B] = 3", "a", "start", 12) + note(480, 152, "parent[B] = C", "", "start", 11);
            return s;
        }, "Every shortest path algorithm repeats this step, they differ only in the order"),

        "th-shortest-chooser": concept("Which Shortest Path Algorithm?", 232, () => {
            let s = "";
            [["all edges cost the same", "BFS", "O(V + E)", "g"], ["weights 0 or more", "Dijkstra (min heap)", "O((V + E) log V)", "b"], ["directed, no cycles", "topological order + relax", "O(V + E)", "g"], ["negative weights possible", "Bellman-Ford", "O(V × E)", "a"], ["between all pairs", "Floyd-Warshall", "O(V³)", "r"]].forEach(([a, b, c, k], i) => {
                const y = 12 + i * 34; s += note(24, y + 19, a, "w", "start", 11.4) + arr(236, y + 14, 268, y + 14, k) + card(276, y, 240, 28, b, k) + note(540, y + 19, c, k, "start", 11.4);
            });
            return s;
        }, "Ask first: do the edges have weights, and can a weight be negative?"),

        "th-dsu": concept("Union-Find — Path Compression Makes the Tree Flat", 246, () => {
            let s = net({ a: [70, 170, 1, "a"], b: [130, 126, 2, "b"], c: [190, 82, 3, "b"], d: [250, 38, 4, "g"] }, [["a", "b", "s"], ["b", "c", "s"], ["c", "d", "s"]], true) + note(276, 42, "leader", "g") + mid(210, 178, "find(1) walks 3 steps", "a", 11);
            s += arr(320, 106, 396, 106, "p") + mid(358, 94, "find(1)", "p");
            s += net({ d: [560, 46, 4, "g"], a: [460, 138, 1, "b"], b: [560, 138, 2, "b"], c: [660, 138, 3, "b"] }, [["a", "d", "g"], ["b", "d", "g"], ["c", "d", "g"]], true);
            return s + mid(560, 178, "next time: 1 step each", "g", 11);
        }, "Same leader = same group  •  Union: hang the smaller tree under the larger one"),

        "th-bridge": concept("Bridges — time[] and low[] Show Whether There Is a Way Around", 246, () => {
            let s = net({ 0: [90, 48, 0, "b"], 1: [270, 104, 1, "b"], 2: [90, 160, 2, "b"], 3: [430, 104, 3, "a"] }, [[0, 1], [1, 2], [2, 0, "g"], [1, 3, "r"]]);
            s += note(114, 40, "time 0, low 0", "") + note(228, 78, "time 1, low 0", "") + note(114, 182, "time 2, low 0", "") + note(390, 78, "time 3, low 3", "a") + mid(350, 126, "bridge", "r", 11.4) + note(34, 108, "way back", "g", "start", 9.8);
            s += panel(502, 20, 200, 164, "EDGE u → v", C.red, C.redSoft) + note(516, 78, "bridge if", "w", "start", 11.4) + note(516, 100, "low[v] > time[u]", "r", "start", 12) + note(516, 134, "1 → 3: 3 > 1 yes", "a", "start", 11) + note(516, 158, "0 → 1: 0 > 0 no", "g", "start", 11);
            return s;
        }, "low = earliest node reachable from below without the edge you came by: O(V + E)"),

        "th-scc": concept("Strongly Connected Components — Groups With a Way There and Back", 236, () => {
            let s = box(24, 16, 272, 158, C.blue, C.blueSoft, 14, 1.5, 'stroke-dasharray="6 4"') + box(400, 16, 296, 158, C.green, C.greenSoft, 14, 1.5, 'stroke-dasharray="6 4"');
            s += net({ a: [80, 60, 0, "b"], b: [240, 60, 1, "b"], c: [160, 142, 2, "b"], d: [450, 60, 3, "g"], e: [640, 60, 4, "g"], f: [546, 142, 5, "g"] }, [["a", "b", "b"], ["b", "c", "b"], ["c", "a", "b"], ["d", "e", "g"], ["e", "f", "g"], ["f", "d", "g"], ["b", "d", "a"]], true);
            return s + mid(348, 44, "one way", "a") + mid(160, 104, "group 1", "b", 11) + mid(546, 100, "group 2", "g", 11);
        }, "Inside a group every node reaches every other  •  Between groups there are no cycles"),

        /* ---------- Greedy and intervals ---------- */
        "th-greedy-trap": concept("Greedy Can Fail — Pay 6 With Coins {1, 3, 4}", 222, () => {
            let s = panel(16, 12, 338, 160, "GREEDY: LARGEST FIRST", C.red, C.redSoft) + panel(366, 12, 338, 160, "BEST: TRY ALL CHOICES (DP)", C.green, C.greenSoft);
            [4, 1, 1].forEach((v, i) => { s += circ(110 + i * 75, 92, v, "r", 26); }); [3, 3].forEach((v, i) => { s += circ(495 + i * 80, 92, v, "g", 26); });
            return s + mid(185, 152, "3 coins", "r", 12.5) + mid(535, 152, "2 coins", "g", 12.5);
        }, "Look for a small counterexample before you trust a greedy rule", "a"),

        "th-jump-reach": concept("Jump Game — Carry the Farthest Reachable Index", 214, () => {
            let s = note(20, 48, "nums", "w") + cells([2, 3, 1, 1, 4], 180, 28, 100, { idx: true, hl: { 1: "a", 4: "g" } }) + note(20, 90, "i + nums[i]") + note(20, 122, "farthest", "g");
            [2, 4, 3, 4, 8].forEach((v, i) => { s += mid(227 + i * 100, 90, String(v), i === 1 ? "a" : "", 12); });
            ["2", "4", "4", "4", "8"].forEach((v, i) => { s += mid(227 + i * 100, 122, v, "g", 12.4); });
            return s + mid(360, 152, "farthest >= last index (4) → reachable  •  i > farthest → stuck", "w", 11);
        }, "No need to choose a jump: one number is enough, O(n) time and O(1) memory"),

        "th-merge-intervals": concept("Merge Intervals — Sort by Start, Compare With the Last One", 252, () => {
            const X = (t) => 90 + t * 46; let s = "";
            for (let t = 1; t <= 12; t++) s += seg(X(t), 26, X(t), 200, "s", "1 6", 1) + mid(X(t), 18, String(t));
            const bar = (a, b, y, k) => box(X(a), y, X(b) - X(a), 24, C.bg, C.bg, 6, 1.7) + box(X(a), y, X(b) - X(a), 24, P[k][0], P[k][1], 6, 1.7) + mid((X(a) + X(b)) / 2, y + 16, `[${a}, ${b}]`, "w", 11);
            s += note(20, 48, "sorted", "b") + bar(1, 3, 32, "b") + bar(2, 6, 62, "b") + bar(8, 10, 92, "b") + bar(9, 12, 122, "b") + note(20, 180, "merged", "g") + bar(1, 6, 164, "g") + bar(8, 12, 164, "g");
            return s;
        }, "start <= last end → overlap: last end = max(both ends)  •  otherwise a new interval"),

        "th-sweep-line": concept("Sweep Line — How Many Meetings at the Same Time?", 252, () => {
            const X = (t) => 90 + t * 66; let s = "";
            for (let t = 1; t <= 8; t++) s += mid(X(t), 16, String(t));
            [["A", 1, 4], ["B", 2, 6], ["C", 3, 5], ["D", 7, 8]].forEach(([l, a, b], i) => { s += box(X(a), 24 + i * 26, X(b) - X(a), 20, P.b[0], P.b[1], 5, 1.5) + mid((X(a) + X(b)) / 2, 38 + i * 26, l, "w", 11); });
            s += note(20, 155, "running", "a");
            [1, 2, 3, 2, 1, 0, 1].forEach((n, i) => { const h = 6 + n * 16; s += box(X(i + 1) + 2, 194 - h, 62, h, P[n === 3 ? "r" : "a"][0], P[n === 3 ? "r" : "a"][1], 3, 1.4) + mid(X(i + 1) + 33, n === 0 ? 184 : 190, String(n), "w", 11); });
            return s + note(20, 173, "meetings", "a") + note(630, 164, "max = 3", "r", "start", 11.4);
        }, "Start: +1, end: -1, in order of time  •  The highest value = rooms needed: O(n log n)"),

        /* ---------- Backtracking and subsets ---------- */
        "th-take-skip": concept("Take or Skip — Every Path Is One Subset of [1, 2, 3]", 262, () => {
            const Y = [28, 78, 130, 188]; let s = "";
            const draw = (lvl, x, w, set) => {
                if (lvl === 3) return card(x - 38, Y[3] - 13, 76, 26, `[${set.join(",")}]`, "g", 11);
                const l = x - w, r = x + w;
                return seg(x, Y[lvl] + 12, l, Y[lvl + 1] - 12, "b") + seg(x, Y[lvl] + 12, r, Y[lvl + 1] - 12, "s", "4 4") + card(x - 36, Y[lvl] - 12, 72, 24, `[${set.join(",")}]`, "b", 10.6) + draw(lvl + 1, l, w / 2, [...set, lvl + 1]) + draw(lvl + 1, r, w / 2, set);
            };
            s += draw(0, 360, 172, []);
            return s + note(20, 58, "take 1 or not", "b") + note(20, 22, "── take", "b") + note(620, 22, "- - skip", "");
        }, "Two choices per item → 2ⁿ subsets  •  After \"take\" comes undo, then \"skip\""),

        "th-nqueens": concept("N-Queens — Place, Check, Undo (n = 4)", 262, () => {
            const board = (ox, q, bad) => { let b = ""; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const on = q[r] === c; b += card(ox + c * 44, 34 + r * 44, 40, 40, on ? "Q" : bad && r === 2 ? "×" : "", on ? (bad ? "a" : "g") : bad && r === 2 ? "r" : "s", 14); } return b; };
            return mid(118, 22, "dead end: row 2 has no safe cell", "r") + board(32, [0, 2], true) + arr(226, 122, 272, 122, "p") + mid(249, 110, "undo", "p") + mid(376, 22, "solution", "g") + board(290, [1, 3, 0, 2], false) +
                note(494, 62, "one queen per row", "w", "start", 11.2) + note(494, 92, "same column: c", "b", "start", 11.2) + note(494, 122, "same diagonal: r - c", "a", "start", 11.2) + note(494, 152, "same diagonal: r + c", "p", "start", 11.2) + note(494, 186, "three sets → check in O(1)", "g", "start", 11.2);
        }, "Cut a branch as soon as it cannot work: that is what makes backtracking usable"),

        "th-choose-explore": concept("Backtracking Template — Choose, Explore, Undo", 204, () => {
            let s = "";
            [["Finished?", "save a copy", "g"], ["Choose", "path.push(x)", "b"], ["Explore", "solve(next)", "a"], ["Undo", "path.pop()", "r"]].forEach(([a, b, k], i) => { s += card2(24 + i * 176, 24, 144, 56, a, b, k); if (i < 3) s += arr(170 + i * 176, 52, 196 + i * 176, 52, "s"); });
            return s + curve("M 624 84 C 600 128, 300 128, 274 86", "p") + mid(448, 138, "next choice at the same level", "p", 11);
        }, "After undo the path looks exactly as before, so the next choice starts clean"),

        /* ---------- Dynamic programming ---------- */
        "th-dp-steps": concept("DP in Four Steps — Fibonacci as the Example", 222, () => {
            let s = "";
            [["1. RECURSION", "f(n-1) + f(n-2)", "time O(2ⁿ)", "r"], ["2. MEMOIZATION", "save each f(i)", "O(n) + call stack", "a"], ["3. TABULATION", "loop i = 2 .. n", "O(n), no recursion", "b"], ["4. LESS MEMORY", "keep last two", "O(1) memory", "g"]].forEach(([h, a, b, k], i) => {
                const x = 14 + i * 177; s += panel(x, 14, 160, 120, h, P[k][0], P[k][1]) + mid(x + 80, 76, a, "w", 11) + mid(x + 80, 110, b, k, 10.6);
                if (i < 3) s += arr(x + 161, 74, x + 174, 74, "s");
            });
            return s + mid(360, 160, "state + transition + base case stay the same in all four versions", "w", 11.2);
        }, "Get step 1 right first: steps 2 to 4 are almost mechanical"),

        "th-stock-states": concept("Stocks — Two States per Day, Prices [7, 1, 5, 3, 6, 4]", 262, () => {
            let s = card2(30, 60, 110, 50, "free", "no share", "g") + card2(230, 60, 110, 50, "hold", "own a share", "a");
            s += curve("M 142 72 C 170 58, 200 58, 226 72", "r") + mid(185, 50, "buy: - price", "r") + curve("M 228 100 C 200 114, 170 114, 144 100", "g") + mid(185, 128, "sell: + price", "g") + mid(185, 160, "or do nothing");
            const row = (y, l, v, k, hl) => { s += note(374, y + 18, l, k, "start", 11.4) + cells(v, 430, y, 46, { k: "s", hl, h: 28 }).replace(new RegExp(C.muted, "g"), C.text); };
            row(32, "price", [7, 1, 5, 3, 6, 4], "b", {}); row(82, "hold", [-7, -1, -1, 1, 1, 3], "a", { 1: "a", 3: "a" }); row(132, "free", [0, 0, 4, 4, 7, 7], "g", { 2: "g", 4: "g" });
            return s + note(374, 192, "profit = (5 - 1) + (6 - 3) = 7", "g", "start", 11.8);
        }, "Limits such as fee, rest day or number of trades only change one line or add one state"),

        "th-subset-sum": concept("Subset Sum — Which Totals Can [2, 3, 4] Make?", 246, () => {
            const rows = [["{ }", [0]], ["+ 2", [0, 2]], ["+ 3", [0, 2, 3, 5]], ["+ 4", [0, 2, 3, 4, 5, 6, 7]]]; let s = "";
            for (let c = 0; c < 8; c++) s += mid(186 + c * 64, 18, String(c), "", 11);
            rows.forEach(([l, set], r) => { s += note(40, 46 + r * 40, l, "w", "start", 12); for (let c = 0; c < 8; c++) { const on = set.includes(c), fresh = on && r && !rows[r - 1][1].includes(c); s += card(158 + c * 64, 26 + r * 40, 58, 32, on ? "yes" : "·", fresh ? "g" : on ? "b" : "s", 11); } });
            return s + note(160, 196, "■ possible before (skip)", "b") + note(384, 196, "■ new: total - item was possible (take)", "g");
        }, "dp[t] = skip or take = dp[t] or dp[t - item]  •  O(items × target)"),

        "th-lis": concept("Longest Increasing Subsequence", 256, () => {
            const v = [10, 9, 2, 5, 3, 7, 101], l = [1, 1, 1, 2, 2, 3, 4], hl = { 2: "g", 4: "g", 5: "g", 6: "g" };
            let s = note(20, 78, "nums", "w") + cells(v, 150, 58, 78, { k: "s", hl }).replace(new RegExp(C.muted, "g"), C.text) + note(20, 122, "length", "a") + l.map((n, i) => mid(186 + i * 78, 122, String(n), hl[i] ? "g" : "a", 13)).join("");
            s += curve("M 342 54 C 380 22, 450 22, 494 53", "g") + curve("M 504 54 C 520 32, 556 32, 572 53", "g") + curve("M 580 54 C 598 32, 634 32, 650 53", "g");
            return s + mid(360, 156, "length[i] = 1 + best length[j] with j < i and nums[j] < nums[i]", "w", 11.4) + mid(360, 186, "faster: keep the smallest last value for each length, place by binary search", "p", 11);
        }, "Answer 4: 2 → 3 → 7 → 101  •  O(n²) with the table, O(n log n) with binary search", "g"),

        "th-lcs": concept("Longest Common Subsequence — \"ACE\" and \"ABCDE\"", 262, () => {
            const T = [[0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 1], [0, 1, 1, 2, 2, 2], [0, 1, 1, 2, 2, 3]], cols = ["", ..."ABCDE"], rows = ["", ..."ACE"]; let s = "";
            cols.forEach((c, i) => { s += mid(90 + i * 50, 20, c || "\"\"", "b", 12); }); rows.forEach((c, i) => { s += mid(44, 51 + i * 42, c || "\"\"", "a", 12); });
            T.forEach((row, r) => row.forEach((v, c) => { const m = r && c && rows[r] === cols[c]; s += card(67 + c * 50, 30 + r * 42, 46, 34, String(v), m ? "g" : "s", 12.4); }));
            s += panel(400, 24, 302, 170, "FILL ONE CELL", C.purple, C.purpleSoft) + note(416, 80, "letters equal:", "g", "start", 11.4) + note(416, 100, "1 + diagonal cell", "w", "start", 11.4) + note(416, 132, "letters different:", "r", "start", 11.4) + note(416, 152, "max(cell above, cell left)", "w", "start", 11.4) + note(416, 180, "answer = last cell = 3 (ACE)", "g");
            return s;
        }, "Edit distance and longest palindrome use the same table with other rules: O(n × m)"),

        "th-interval-dp": concept("DP on Ranges — Choose the Last Step, Solve Both Sides", 262, () => {
            let s = mid(196, 20, "A × B × C × D: where is the last multiplication?", "w");
            [[["A"], ["B C D"]], [["A B"], ["C D"]], [["A B C"], ["D"]]].forEach(([l, r], i) => { const y = 34 + i * 52, wl = 40 + (l[0].length - 1) * 28, wr = 40 + (r[0].length - 1) * 28; s += card(36, y, wl, 36, l[0], "b", 13) + mid(36 + wl + 18, y + 23, "×", "a", 16) + card(36 + wl + 36, y, wr, 36, r[0], "g", 13) + note(300, y + 22, `k = ${i + 1}`, "a", "start", 11.6); });
            s += mid(548, 20, "table: row i, column j", "w");
            const order = ["g", "b", "p", "a"]; for (let i = 0; i < 4; i++) for (let j = i; j < 4; j++) s += card(446 + j * 52, 34 + i * 40, 46, 34, `${i},${j}`, order[j - i], 10.8);
            return s + mid(548, 210, "length 1 → 2 → 3 → 4", "g");
        }, "f(i, j) = best over k of f(i, k) + f(k + 1, j) + joining cost  •  O(n³)"),

        /* ---------- Bits ---------- */
        "th-bit-tricks": concept("Bit Tricks on x = 22 (10110)", 262, () => {
            let s = [4, 3, 2, 1, 0].map((b, i) => mid(170 + i * 34, 18, String(b))).join("");
            [["x", "10110", "", "22", "b", -1], ["set bit 0", "10111", "x | (1 << 0)", "23", "g", 4], ["clear bit 1", "10100", "x & ~(1 << 1)", "20", "r", 3], ["flip bit 3", "11110", "x ^ (1 << 3)", "30", "a", 1], ["drop lowest 1", "10100", "x & (x - 1)", "20", "p", 3]].forEach(([l, bits, op, val, k, hl], r) => {
                const y = 28 + r * 36; s += note(20, y + 19, l, r ? k : "w", "start", 11.2);
                [...bits].forEach((b, i) => { s += card(156 + i * 34, y, 28, 28, b, i === hl ? k : "s", 12).replace(C.muted, C.text); });
                s += note(370, y + 19, op, "w", "start", 11.8) + note(590, y + 19, `= ${val}`, k, "start", 11.8);
            });
            return s;
        }, "Check bit i: (x >> i) & 1  •  Power of two: x > 0 and x & (x - 1) is 0"),

        "th-xor-cancel": concept("XOR — Pairs Cancel, the Single Value Stays", 236, () => {
            let s = cells([4, 1, 2, 1, 2], 40, 16, 58, { k: "s", hl: { 0: "g", 1: "b", 2: "p", 3: "b", 4: "p" } }) + note(40, 74, "4 ^ (1 ^ 1) ^ (2 ^ 2)", "w", "start", 12) + note(40, 98, "= 4 ^ 0 ^ 0 = 4", "g", "start", 12.4) + note(40, 138, "a ^ a = 0", "b", "start", 11.6) + note(40, 160, "a ^ 0 = a", "b", "start", 11.6) + note(160, 138, "order does not matter", "") + note(160, 160, "equal bits → 0, different → 1", "");
            [["4", "100"], ["1", "001"], ["2", "010"], ["1", "001"], ["2", "010"]].forEach(([n, b], r) => { s += note(440, 32 + r * 26, n, "w", "start", 12); [...b].forEach((x, i) => { s += card(480 + i * 44, 16 + r * 26, 38, 22, x, x === "1" ? "a" : "s", 11.4); }); });
            s += seg(436, 150, 612, 150, "s") + note(420, 172, "XOR", "g", "start", 11.6);
            [..."100"].forEach((x, i) => { s += card(480 + i * 44, 156, 38, 24, x, x === "1" ? "g" : "s", 12); });
            return s + note(622, 172, "odd count → 1", "g", "start", 9.8);
        }, "Works for \"every value appears twice except one\": O(n) time, O(1) memory"),

        "th-bitmask-subsets": concept("Bitmask — Every Number Is One Subset of {A, B, C}", 226, () => {
            let s = "";
            for (let m = 0; m < 8; m++) { const x = 18 + (m % 4) * 174, y = 16 + Math.floor(m / 4) * 80, set = [..."ABC"].filter((_, i) => m >> i & 1); s += box(x, y, 162, 68, P.s[0], P.s[1], 8, 1.3) + note(x + 12, y + 28, String(m), "a", "start", 13); [2, 1, 0].forEach((b, i) => { s += card(x + 38 + i * 38, y + 10, 32, 26, m >> b & 1 ? "1" : "0", m >> b & 1 ? "g" : "s", 12); }); s += mid(x + 81, y + 57, `{${set.join(", ")}}`, "w", 11.2); }
            return s;
        }, "Bits from right to left stand for A, B, C  •  Loop from 0 to 2ⁿ - 1 to see all subsets"),

        /* ---------- Range queries and strings ---------- */
        "th-segment-tree": concept("Segment Tree — Sum of [2..5] From Two Ready Blocks", 262, () => {
            const v = [24, 11, 13, 3, 8, 6, 7, 2, 1, 5, 3, 4, 2, 6, 1], pos = [];
            v.forEach((_, i) => { const l = Math.floor(Math.log2(i + 1)), k = i + 1 - 2 ** l; pos.push([24 + (k + 0.5) * (672 / 2 ** l), 28 + l * 50]); });
            let s = ""; v.forEach((_, i) => { if (i) { const p = pos[(i - 1) >> 1]; s += seg(p[0], p[1] + 13, pos[i][0], pos[i][1] - 13, "s"); } });
            v.forEach((x, i) => { const w = i < 7 ? 64 : 52; s += box(pos[i][0] - w / 2, pos[i][1] - 14, w, 28, C.bg, C.bg, 7, 1) + card(pos[i][0] - w / 2, pos[i][1] - 14, w, 28, String(x), i === 4 || i === 5 ? "g" : i > 8 && i < 13 ? "a" : i >= 7 ? "b" : "s", 12); });
            for (let i = 0; i < 8; i++) s += mid(pos[7 + i][0], 206, `[${i}]`);
            return s + note(24, 32, "sum(2..5) = 8 + 6 = 14", "g", "start", 11.4);
        }, "Query and update touch O(log n) nodes  •  Use it when the values change"),

        "th-fenwick": concept("Fenwick Tree — Each Index Stores One Block", 256, () => {
            let s = ""; const X = (i) => 70 + (i - 1) * 78;
            [[8, 1], [4, 2], [2, 3], [6, 3], [1, 4], [3, 4], [5, 4], [7, 4]].forEach(([i, r]) => { const len = i & -i, k = [7, 6, 4].includes(i) ? "g" : "b"; s += card(X(i - len + 1), 12 + (r - 1) * 36, len * 78 - 8, 28, len > 1 ? `tree[${i}] = ${i - len + 1}..${i}` : `tree[${i}]`, k, 10.8); });
            for (let i = 1; i <= 8; i++) s += mid(X(i) + 35, 168, String(i), "", 11);
            return s + mid(360, 196, "prefix(7) = tree[7] + tree[6] + tree[4]  •  7 → 6 → 4 → 0", "g", 11.4);
        }, "Block length = lowest set bit (i & -i)  •  Query: subtract it, update: add it  •  O(log n)"),

        "th-kmp": concept("KMP — Do Not Compare the Same Letters Again", 262, () => {
            let s = note(20, 34, "pattern", "w") + cells([..."ababc"], 130, 14, 46, { k: "b", h: 30 }) + note(20, 68, "LPS", "a") + [0, 0, 1, 2, 0].map((v, i) => mid(150 + i * 46, 68, String(v), i === 3 ? "a" : "", 12.4)).join("") + note(386, 34, "LPS = longest start that is also an end", "a") + note(386, 56, "\"abab\": \"ab\" is both → 2", "w");
            s += note(20, 112, "text", "w") + cells([..."abababc"], 130, 92, 46, { k: "s", h: 30, hl: { 4: "r" } }).replace(new RegExp(C.muted, "g"), C.text);
            s += note(20, 148, "first try") + cells([..."ababc"], 130, 128, 46, { k: "g", h: 30, hl: { 4: "r" } }) + note(20, 188, "shift by 2") + cells([..."ababc"], 222, 168, 46, { k: "g", h: 30, hl: { 0: "p", 1: "p" } });
            return s + note(474, 148, "a ≠ c → use LPS = 2", "r") + note(474, 188, "first 2 letters already match", "p");
        }, "The text pointer never goes back: O(n + m) instead of O(n × m)"),

        "th-rolling-hash": concept("Rolling Hash — Slide a Window Over 27182 in O(1)", 246, () => {
            let s = ""; const A = [2, 7, 1, 8, 2];
            [["2×100 + 7×10 + 1", "271"], ["(271 - 2×100) × 10 + 8", "718"], ["(718 - 7×100) × 10 + 2", "182"]].forEach(([t, h], r) => { const hl = {}, y = 14 + r * 46; A.forEach((_, i) => { hl[i] = i >= r && i < r + 3 ? "b" : i === r - 1 ? "r" : "s"; }); s += cells(A, 30, y, 52, { hl }) + note(310, y + 20, t, "w", "start", 11.6) + arr(530, y + 16, 566, y + 16, "s") + card(574, y, 84, 32, h, "g", 13); });
            return s + mid(360, 174, "remove the first letter  →  shift by the base  →  add the new letter", "a", 11.2) + mid(360, 194, "real use: a larger base and modulo a big prime");
        }, "Same hash? Compare the letters once to be sure, because collisions can happen"),

        "th-palindrome": concept("Two Pointers on a String — Palindrome Check", 200, () => {
            let s = cells([..."racecar"], 124, 40, 68, { k: "b", h: 38, hl: { 0: "g", 6: "g", 1: "p", 5: "p", 2: "a", 4: "a", 3: "s" } });
            s += curve("M 155 36 C 200 4, 520 4, 563 35", "g") + mid(360, 104, "r = r,  a = a,  c = c,  the middle letter has no partner", "w", 11.4) + mid(360, 130, "one difference → not a palindrome, stop at once", "r");
            return s;
        }, "Compare from both ends to the middle: n / 2 comparisons, O(1) memory"),
        /* ---------- Small techniques ---------- */
        "th-one-pass": concept("One Pass — Carry a Small Piece of Information", 222, () => {
            const v = [4, 9, 2, 7, 5]; let s = note(20, 38, "nums", "w") + cells(v, 200, 18, 84, { k: "b" });
            [["sum", [4, 13, 15, 22, 27], "g"], ["largest", [4, 9, 9, 9, 9], "a"], ["second largest", ["-", 4, 4, 7, 7], "p"]].forEach(([l, a, k], r) => { s += note(20, 84 + r * 32, l, k, "start", 11.4) + a.map((x, i) => mid(239 + i * 84, 84 + r * 32, String(x), i && a[i] === a[i - 1] ? "" : k, 12.6)).join(""); });
            return s + mid(407, 172, "coloured = updated at this item");
        }, "Choose what to remember, choose its start value, update it once per item: O(n)"),

        "th-reader-writer": concept("Reader and Writer — Move Zeros to the End In Place", 252, () => {
            let s = "";
            [[[0, 3, 0, 5], 0, 1, "3 is good → swap, writer + 1"], [[3, 0, 0, 5], 1, 3, "5 is good → swap, writer + 1"], [[3, 5, 0, 0], 2, -1, "done: good items kept their order"]].forEach(([v, w, r, t], i) => {
                const y = 14 + i * 62, hl = {}; for (let j = 0; j < w; j++) hl[j] = "g"; if (r >= 0) hl[r] = "a";
                s += cells(v, 60, y, 72, { k: "s", hl }).replace(new RegExp(C.muted, "g"), C.text) + mid(93 + w * 72, y + 47, "writer", "g") + (r >= 0 ? mid(93 + r * 72, y + 47, "reader", "a") : "") + note(376, y + 20, t, i === 2 ? "g" : "w", "start", 11.4);
            });
            return s;
        }, "The writer is never ahead of the reader, so nothing is lost: O(n) time, O(1) memory"),

        "th-three-reversals": concept("Rotate Left by k = 2 With Three Reversals", 232, () => {
            const row = (y, l, v, hl) => note(20, y + 20, l, "w") + cells(v, 290, y, 70, { k: "s", hl }).replace(new RegExp(C.muted, "g"), C.text);
            return row(12, "start", [1, 2, 3, 4, 5], { 0: "a", 1: "a", 2: "b", 3: "b", 4: "b" }) + row(54, "1. reverse the first k", [2, 1, 3, 4, 5], { 0: "a", 1: "a" }) + row(96, "2. reverse the rest", [2, 1, 5, 4, 3], { 2: "b", 3: "b", 4: "b" }) + row(138, "3. reverse everything", [3, 4, 5, 1, 2], { 0: "g", 1: "g", 2: "g", 3: "g", 4: "g" });
        }, "O(n) time and O(1) memory  •  Same result: the item at i comes from (i + k) % n"),

        "th-count-inversions": concept("Count Pairs While Merging — Two Sorted Halves", 226, () => {
            let s = note(40, 28, "left half", "b") + cells([2, 5, 8], 40, 40, 66, { k: "b", hl: { 1: "a", 2: "a" } }) + note(300, 28, "right half", "p") + cells([1, 3, 9], 300, 40, 66, { k: "p", hl: { 1: "g" } });
            s += note(520, 48, "3 is taken now", "g", "start", 11.4) + note(520, 70, "5 and 8 are larger", "a", "start", 11.4) + note(520, 92, "→ + 2 pairs", "a", "start", 11.8);
            return s + mid(360, 128, "1 is smaller than 2, 5, 8 → 3 pairs  •  3 is smaller than 5, 8 → 2 pairs  •  9 → 0", "w", 11) + mid(360, 156, "3 + 2 + 0 = 5 pairs between the halves", "g", 12);
        }, "Everything still waiting in the left half counts at once: O(n log n) instead of O(n²)"),

        "th-consecutive": concept("Longest Run of Consecutive Numbers With a Set", 232, () => {
            let s = note(20, 38, "set", "w") + cells([100, 4, 200, 1, 3, 2], 130, 18, 92, { k: "s", hl: { 1: "g", 3: "a", 4: "g", 5: "g" } }).replace(new RegExp(C.muted, "g"), C.text);
            s += note(20, 98, "0 not in set → 1 starts a run", "a") + cells([1, 2, 3, 4], 300, 78, 76, { k: "g", hl: { 0: "a" } }) + note(612, 98, "length 4", "g", "start", 11.6);
            return s + note(20, 146, "3 in set → 4 is not a start, skip it", "r") + note(20, 172, "99 and 199 missing → 100 and 200 are runs of length 1");
        }, "Count only from the start of a run: every number is visited about twice → O(n)"),

        "th-text-to-number": concept("Read a Number — value = value × 10 + digit", 216, () => {
            let s = "";
            [["4", "0 × 10 + 4", "4"], ["7", "4 × 10 + 7", "47"], ["2", "47 × 10 + 2", "472"]].forEach(([d, t, v], i) => { const x = 24 + i * 232; s += card(x, 18, 44, 34, `"${d}"`, "b", 12.4) + arr(x + 48, 35, x + 70, 35, "s") + card(x + 74, 18, 134, 34, t, "a") + arr(x + 141, 56, x + 141, 78, "g") + card(x + 96, 82, 90, 34, v, "g", 13); });
            return s + mid(360, 150, "order of the rules: spaces → sign → digits → stop at the first other character", "w", 11.2);
        }, "Each new digit moves the older ones one place to the left  •  Check the limit while reading"),

        "th-bracket-depth": concept("Brackets as a Staircase — One Counter Is Enough", 252, () => {
            const b = [..."(()())"], d = [1, 2, 1, 2, 1, 0], X = (i) => 170 + i * 72, Y = (v) => 160 - v * 48; let s = "";
            [0, 1, 2].forEach((v) => { s += seg(130, Y(v), 620, Y(v), "s", "2 6", 1) + note(60, Y(v) + 4, `depth ${v}`); });
            let px = X(0) - 36, py = Y(0);
            b.forEach((c, i) => { const x = X(i) + 36, y = Y(d[i]); s += seg(px, py, x, y, c === "(" ? "g" : "a", "", 2.6) + mid((px + x) / 2, 188, c, c === "(" ? "g" : "a", 15); px = x; py = y; });
            d.forEach((v, i) => { s += `<circle cx="${X(i) + 36}" cy="${Y(v)}" r="4.5" fill="${C.blue}"/>` + txt(X(i) + 36, Y(v) - 10, String(v), C.blue, 11.5); });
            return s;
        }, "Valid: never below 0 and 0 at the end  •  Highest step = nesting depth", "g"),

        "th-expand-center": concept("Longest Palindrome — Grow From the Middle", 246, () => {
            const w = [..."xabacy"]; let s = "";
            [[2, 2, "centre b: length 1", "a"], [1, 3, "a = a → length 3", "g"], [0, 4, "x ≠ c → stop, best = \"aba\"", "r"]].forEach(([l, r, t, k], i) => { const hl = {}; w.forEach((_, j) => { hl[j] = j === l || j === r ? k : j > l && j < r ? "g" : "s"; }); s += cells(w, 40, 14 + i * 46, 58, { hl }) + note(420, 35 + i * 46, t, k, "start", 11.6); });
            return s + mid(360, 174, "centres: on a letter (odd length) or between two letters (even length)", "w", 11.2);
        }, "2n - 1 centres × O(n) growing = O(n²) time, O(1) memory"),

        "th-fast-power": concept("Fast Power — Halve the Exponent Instead of Counting Down", 232, () => {
            let s = "";
            [["3¹³", "odd", "3 × (3²)⁶"], ["9⁶", "even", "(9²)³"], ["81³", "odd", "81 × (81²)¹"], ["6561¹", "stop", "3 × 81 × 6561"]].forEach(([a, t, b], i) => { const k = t === "odd" ? "a" : t === "even" ? "b" : "g"; s += panel(14 + i * 177, 14, 160, 112, a, P[k][0], P[k][1]) + mid(94 + i * 177, 72, t, k, 11.4) + mid(94 + i * 177, 102, b, "w", 11.4); if (i < 3) s += arr(175 + i * 177, 70, 188 + i * 177, 70, "s"); });
            return s + mid(360, 158, "13 → 6 → 3 → 1: 3 halvings instead of 13 multiplications", "p", 11.4) + mid(360, 180, "3¹³ = 1,594,323", "g", 12);
        }, "Even: square the base  •  Odd: take one factor out first  •  O(log n) steps"),

        "th-gap-pointers": concept("n-th Node From the End — Two Pointers With a Gap of n = 2", 226, () => {
            const row = (y, l, sl, f) => { let s = note(20, y + 21, l, "w"); [1, 2, 3, 4, 5].forEach((v, i) => { const x = 110 + i * 100; s += card(x, y, 58, 32, String(v), v === sl ? (f === 6 ? "g" : "b") : v === f ? "a" : "s", 12.4) + arr(x + 61, y + 16, x + 96, y + 16, "s") + (v === sl ? mid(x + 29, y + 47, "slow", f === 6 ? "g" : "b") : "") + (v === f ? mid(x + 29, y + 47, "fast", "a") : ""); }); return s + note(612, y + 21, "null", f === 6 ? "a" : "") + (f === 6 ? note(612, y + 47, "fast", "a") : ""); };
            return row(18, "start", 1, 3) + row(84, "end", 4, 6) + mid(360, 160, "fast starts 2 nodes ahead, then both move one step at a time", "w", 11.2);
        }, "When fast falls off the end, slow is the 2nd node from the end: one pass"),

        "th-letter-tree": concept("Phone Keys \"23\" — One Level per Key, One Branch per Letter", 246, () => {
            let s = card(320, 12, 80, 28, "start", "s"); const a = [..."abc"], b = [..."def"];
            a.forEach((x, i) => { const cx = 130 + i * 230; s += seg(360, 40, cx, 74, "b") + card(cx - 26, 74, 52, 28, x, "b", 13); b.forEach((y, j) => { const lx = cx - 72 + j * 72; s += seg(cx, 102, lx, 144, "g") + card(lx - 28, 144, 56, 28, x + y, "g", 12.4); }); });
            return s + note(20, 60, "key 2", "b") + note(14, 128, "key 3", "g");
        }, "Number of leaves = product of the choices per level: 3 × 3 = 9 words"),

        "th-word-graph": concept("A Hidden Graph — Words Are Nodes, One Changed Letter Is an Edge", 236, () => {
            const N = { hit: [70, 96, "a"], hot: [190, 96, "b"], dot: [320, 46, "b"], lot: [320, 146, "b"], dog: [450, 46, "b"], log: [450, 146, "b"], cog: [580, 96, "g"] };
            let s = [["hit", "hot", "g"], ["hot", "dot", "g"], ["hot", "lot"], ["dot", "lot"], ["dot", "dog", "g"], ["lot", "log"], ["dog", "log"], ["dog", "cog", "g"], ["log", "cog"]].map(([a, b, k = "s"]) => seg(N[a][0], N[a][1], N[b][0], N[b][1], k, "", k === "g" ? 2.4 : 1.4)).join("");
            Object.entries(N).forEach(([w, [x, y, k]]) => { s += box(x - 32, y - 15, 64, 30, C.bg, C.bg, 7, 1) + card(x - 32, y - 15, 64, 30, w, k, 12.4); });
            return s + note(622, 100, "4 changes", "g", "start", 11) + note(24, 32, "start = hit,  goal = cog", "a");
        }, "Every change costs the same → BFS finds the fewest steps"),

        "th-last-choice-dp": concept("When the Last Choice Matters, It Belongs to the State", 246, () => {
            const T = [[10, 40, 70], [20, 50, 80], [30, 60, 90]], D = [[10, 40, 70], [90, 120, 120], [150, 180, 210]]; let s = mid(196, 20, "points for the day", "w") + mid(534, 20, "best total if the day ends with ...", "w");
            const hl = ["0,2", "1,1", "2,2"];
            ["run", "swim", "ride"].forEach((c, j) => { s += mid(137 + j * 74, 42, c, "b") + mid(465 + j * 74, 42, c, "b"); });
            T.forEach((row, r) => { s += note(26, 72 + r * 42, `day ${r + 1}`); row.forEach((v, c) => { const on = hl.includes(`${r},${c}`); s += card(104 + c * 74, 52 + r * 42, 66, 34, String(v), on ? "a" : "s", 12.2) + card(432 + c * 74, 52 + r * 42, 66, 34, String(D[r][c]), on ? "g" : "s", 12.2); }); });
            return s + arr(334, 111, 420, 111, "p") + mid(360, 194, "rule: not the same activity two days in a row → 70 + 50 + 90 = 210", "g", 11.4);
        }, "best[day][a] = points[day][a] + best other activity of the day before"),

        "th-reverse-words": concept("Words in Reverse Order — Collect From the Back", 214, () => {
            let s = note(20, 40, "input", "w") + card(150, 20, 110, 32, "the", "b", 12.4) + card(280, 20, 110, 32, "sky", "a", 12.4) + card(410, 20, 110, 32, "is", "p", 12.4) + card(540, 20, 110, 32, "blue", "g", 12.4);
            s += arr(595, 56, 210, 102, "g") + arr(465, 56, 335, 102, "p") + arr(335, 56, 465, 102, "a") + arr(205, 56, 590, 102, "b");
            return s + note(20, 126, "result", "w") + card(150, 106, 110, 32, "blue", "g", 12.4) + card(280, 106, 110, 32, "is", "p", 12.4) + card(410, 106, 110, 32, "sky", "a", 12.4) + card(540, 106, 110, 32, "the", "b", 12.4);
        }, "Skip spaces, collect one word, repeat: the letters inside a word stay as they are"),
    });

    const hydrateDsaMyDiagrams = (root = document) => {
        root.querySelectorAll(".cs-diagram[data-cs-diagram]").forEach((el) => {
            const spec = DIAGRAMS[el.dataset.csDiagram];
            if (!spec || !spec.render) return;
            const stageHTML = spec.render();
            if (!stageHTML) return;
            el.innerHTML =
                `<div class="cs-diagram-title">${esc(spec.title)}</div>` +
                `<div class="cs-diagram-stage">${stageHTML}</div>`;
        });
    };

    if (document.body?.dataset.lazy === "topics") {
        /* dsa-study.js draws the diagrams of a topic when the topic is opened */
        (window.DSA_DIAGRAM_HYDRATORS ||= []).push(hydrateDsaMyDiagrams);
    } else if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => hydrateDsaMyDiagrams());
    } else {
        hydrateDsaMyDiagrams();
    }
})();
