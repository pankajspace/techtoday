/* ==========================================================================
   Machine Learning Crash Course - whiteboard SVG diagrams
   Fills every <div class="cs-diagram" data-cs-diagram="key"></div>.
   Same visual language as study/dsa/dsa-my-diagrams.js. No dependencies.
   ========================================================================== */
(() => {
    const F = 'font-family="ui-monospace,SFMono-Regular,Consolas,monospace"';
    const C = { bg: "#0d1116", text: "#f3f8fc", muted: "#94a0ad" };
    const P = {
        b: ["#8cc8ff", "rgba(140,200,255,0.12)", "blue"],
        a: ["#e0af68", "rgba(224,175,104,0.12)", "amber"],
        g: ["#73c991", "rgba(115,201,145,0.14)", "green"],
        p: ["#c586c0", "rgba(197,134,192,0.12)", "purple"],
        r: ["#f7768e", "rgba(247,118,142,0.12)", "red"],
        s: ["#8ea0b5", C.bg, "slate"],
    };
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    const box = (x, y, w, h, k = "b", rx = 7, sw = 1.6) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="${sw}"/>`;
    const txt = (x, y, s, fill = C.text, size = 11, anchor = "middle") =>
        `<text x="${x}" y="${y}" fill="${fill}" ${F} font-size="${size}" font-weight="700" text-anchor="${anchor}">${esc(s)}</text>`;
    const note = (x, y, s, k = "", anchor = "start", size = 10.2) => txt(x, y, s, k === "w" ? C.text : k ? P[k][0] : C.muted, size, anchor);
    const mid = (x, y, s, k = "", size = 10.2) => note(x, y, s, k, "middle", size);
    const card = (x, y, w, h, label, k = "b", size = 11.2) => box(x, y, w, h, k) + txt(x + w / 2, y + h / 2 + 4, label, k === "s" ? C.muted : C.text, size);
    const card2 = (x, y, w, h, label, sub, k = "b") =>
        box(x, y, w, h, k, 8, 1.7) + txt(x + w / 2, y + h / 2 - 4, label, C.text, 10.8) + txt(x + w / 2, y + h / 2 + 11, sub, P[k][0], 9.4);
    const panel = (x, y, w, h, title, k = "b") =>
        box(x, y, w, h, k, 9) + txt(x + w / 2, y + 20, title, P[k][0], 10.4) +
        `<line x1="${x + 12}" y1="${y + 28}" x2="${x + w - 12}" y2="${y + 28}" stroke="${P[k][0]}" stroke-opacity="0.35"/>`;
    const pill = (x, y, w, h, label, k = "b", size = 10.2) => box(x, y, w, h, k, 7, 1.4) + txt(x + w / 2, y + h / 2 + 4, label, P[k][0], size);

    const seg = (x1, y1, x2, y2, k = "s", dash = "", sw = 1.6) =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${P[k][0]}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    const arr = (x1, y1, x2, y2, k = "s", dash = "") => seg(x1, y1, x2, y2, k, dash, 1.8).replace("/>", ` marker-end="url(#arr-${P[k][2]})"/>`);
    const curve = (d, k = "g", dash = "") =>
        `<path d="${d}" fill="none" stroke="${P[k][0]}" stroke-width="1.8"${dash ? ` stroke-dasharray="${dash}"` : ""} marker-end="url(#arr-${P[k][2]})"/>`;
    const dot = (x, y, k = "b", r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>`;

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

    const DIAGRAMS = {
        /* 1. ML in One Picture */
        "mlc01-one-picture": diagram("Machine Learning in One Picture — From Raw Flats to Live Predictions", 252, () => {
            let s = card2(16, 28, 120, 56, "1. Raw Data", "200 Nestly flats", "b") + arr(138, 56, 158, 56, "b");
            s += card2(162, 28, 124, 56, "2. Split + Clean", "Pipeline (fit train)", "p") + arr(288, 56, 308, 56, "p");
            s += card2(312, 28, 120, 56, "3. Train (fit)", "419 + 9.21*area", "a") + arr(434, 56, 454, 56, "a");
            s += card2(458, 28, 112, 56, "4. Evaluate", "locked test set", "g") + arr(572, 56, 592, 56, "g");
            s += card2(596, 28, 108, 56, "5. Ship", "predict + drift", "g");
            s += panel(16, 104, 688, 86, "THREE PARADIGMS", "s");
            s += card2(30, 140, 206, 40, "Supervised (X, y)", "Regression · Classification", "b");
            s += card2(256, 140, 206, 40, "Unsupervised (X only)", "Clustering · PCA · Anomalies", "p");
            s += card2(482, 140, 206, 40, "Reinforcement", "Agent · Actions · Rewards", "a");
            return s;
        }, "Train once on historical (X, y) pairs; serve predict(X_new) and monitor drift over time", "g"),

        /* 2. Three-way split */
        "mlc02-three-way-split": diagram("Lock the Test Set Before Any Preprocessing or Tuning", 232, () => {
            let s = card(18, 20, 684, 34, "Full Dataset: 200 Nestly Flats (37% rented_in_7_days = 1)", "b", 11);
            s += arr(220, 56, 220, 82, "b") + arr(480, 56, 480, 82, "a") + arr(624, 56, 624, 82, "r");
            s += card2(18, 86, 396, 68, "Train Set (60–80%)", "Fits parameters, scalers, imputers", "b");
            s += card2(424, 86, 128, 68, "Validation / CV", "Tunes settings", "a");
            s += card2(562, 86, 140, 68, "Test Set (Locked)", "Evaluated ONCE", "r");
            return s + note(24, 174, "stratify=y keeps 37% positive rate across train (0.369) and test (0.375)", "g");
        }, "Train fits, validation tunes, test judges once — touching test early ruins your score", "a"),

        /* 3. OLS Residuals */
        "mlc03-ols-residuals": diagram("Ordinary Least Squares Minimises Squared Vertical Residuals", 248, () => {
            let s = seg(60, 176, 410, 176, "s") + seg(60, 24, 60, 176, "s");
            s += note(355, 192, "area_m2", "") + note(22, 34, "rent", "");
            s += seg(75, 152, 395, 42, "a", "", 2.2);
            const pts = [[95, 154, 145], [140, 144, 130], [170, 108, 119], [215, 122, 104], [250, 80, 92], [300, 96, 75], [345, 44, 59], [385, 56, 45]];
            pts.forEach(([x, y, ly]) => {
                s += seg(x, y, x, ly, "r", "3 2", 1.6) + dot(x, y, "b", 4.5);
            });
            s += panel(436, 20, 266, 162, "LEARNED NESTLY LINE", "p");
            s += note(452, 68, "y_hat = 419.0 + 9.21 * area_m2", "a", "start", 10.4);
            s += note(452, 94, "Red dashed = residual (y - y_hat)", "r", "start", 10);
            s += note(452, 118, "OLS minimises sum((y - y_hat)^2)", "w", "start", 10);
            s += note(452, 144, "5-feature test R2 = 0.957", "g", "start", 10.4);
            return s;
        }, "Closed-form SVD finds the single global minimum of squared error in milliseconds", "b"),

        /* 4. Gradient Descent */
        "mlc04-gradient-descent": diagram("Learning Rate Controls Smooth Convergence vs Divergence", 248, () => {
            let s = panel(16, 14, 336, 178, "GOOD STEP (eta = 0.2, SCALED)", "g");
            s += `<path d="M 48 56 Q 184 216 320 56" fill="none" stroke="${P.b[0]}" stroke-width="2"/>`;
            s += dot(76, 86, "a", 5) + arr(82, 94, 116, 126, "a") + dot(122, 130, "a", 5) + arr(128, 134, 176, 150, "g") + dot(184, 152, "g", 5.5);
            s += mid(184, 178, "step 1: 1101 -> step 20: 90.1 EUR", "g", 9.8);
            s += panel(368, 14, 336, 178, "TOO BIG / UNSCALED (EXPLODES)", "r");
            s += `<path d="M 400 56 Q 536 216 672 56" fill="none" stroke="${P.b[0]}" stroke-width="2"/>`;
            s += dot(446, 112, "r", 5) + arr(452, 110, 622, 92, "r") + dot(628, 90, "r", 5) + arr(622, 86, 418, 62, "r") + dot(412, 60, "r", 5);
            s += mid(536, 178, "overshoots walls -> rmse = 5.8e9", "r", 9.8);
            return s;
        }, "Update w <- w - eta * grad(L); always scale features so the valley is round, not a canyon", "a"),

        /* 5. Logistic Regression Sigmoid */
        "mlc05-sigmoid-boundary": diagram("Sigmoid Maps Linear Score z into Probability P(rented = 1)", 246, () => {
            let s = card2(18, 72, 126, 56, "Linear Score", "z = w·x + b = +1.10", "b") + arr(146, 100, 178, 100, "b");
            s += panel(182, 14, 326, 176, "SIGMOID: 1 / (1 + e^-z)", "p");
            s += seg(206, 158, 486, 158, "s") + seg(346, 46, 346, 166, "s");
            s += seg(206, 104, 486, 104, "a", "4 3", 1.3) + note(210, 98, "thr = 0.5", "a", "start", 9.4);
            s += `<path d="M 212 152 C 296 150, 316 104, 346 104 C 376 104, 396 58, 480 56" fill="none" stroke="${P.g[0]}" stroke-width="2.4"/>`;
            s += dot(396, 72, "a", 5.5) + note(406, 76, "p = 0.75", "a", "start", 9.8);
            s += arr(510, 100, 542, 100, "g") + card2(546, 72, 156, 56, "Predict Class 1", "0.75 >= 0.50 -> Fast", "g");
            return s;
        }, "Trained with log loss (cross-entropy) and L2 regularisation (C=1.0); scale features first", "p"),

        /* 6. k-NN Radius */
        "mlc06-knn-radius": diagram("k-NN Votes by Nearest Neighbours — Changing k Flips the Vote", 248, () => {
            let s = panel(16, 14, 336, 178, "k = 3 (TIGHT CIRCLE)", "a");
            s += `<circle cx="184" cy="108" r="42" fill="rgba(224,175,104,0.08)" stroke="${P.a[0]}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
            s += dot(184, 108, "a", 6) + dot(166, 94, "g", 5) + dot(202, 98, "g", 5) + dot(180, 134, "r", 5);
            s += dot(126, 74, "r", 5) + dot(246, 82, "r", 5) + dot(234, 146, "r", 5) + dot(132, 148, "g", 5);
            s += mid(184, 176, "2 green vs 1 red -> Class 1", "g", 10);
            s += panel(368, 14, 336, 178, "k = 7 (WIDER CIRCLE)", "b");
            s += `<circle cx="536" cy="108" r="72" fill="rgba(140,200,255,0.08)" stroke="${P.b[0]}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
            s += dot(536, 108, "a", 6) + dot(518, 94, "g", 5) + dot(554, 98, "g", 5) + dot(532, 134, "r", 5);
            s += dot(480, 82, "r", 5) + dot(594, 86, "r", 5) + dot(582, 144, "r", 5) + dot(488, 142, "g", 5);
            s += mid(536, 176, "4 red vs 3 green -> Class 0", "r", 10);
            return s;
        }, "Scaling lifted Nestly k-NN accuracy from 0.550 to 0.750 — always pair k-NN with StandardScaler", "b"),

        /* 7. Decision Tree Splits */
        "mlc07-tree-splits": diagram("Decision Tree Splits Partition Feature Space into Constant Leaves", 252, () => {
            let s = card2(276, 16, 168, 42, "area_m2 <= 82.5?", "root split (MSE drop)", "a");
            s += arr(316, 60, 176, 94, "g") + note(210, 74, "Yes", "g", "middle", 9.8);
            s += arr(404, 60, 544, 94, "b") + note(510, 74, "No", "b", "middle", 9.8);
            s += card2(92, 98, 168, 42, "distance_km <= 3.4?", "depth 1", "p");
            s += card2(460, 98, 168, 42, "Leaf: 1420 EUR", "large flats", "g");
            s += arr(136, 142, 84, 162, "g") + arr(216, 142, 268, 162, "b");
            s += card(22, 164, 136, 30, "Leaf: 1010 EUR", "g", 10.4) + card(198, 164, 136, 30, "Leaf: 820 EUR", "b", 10.4);
            return s;
        }, "Scale-invariant and non-linear; cap max_depth (depth=4: test 0.899 vs None: 0.878)", "p"),

        /* 8. Random Forest */
        "mlc08-random-forest": diagram("Random Forest Averages Decorrelated Bootstrap Trees to Cut Variance", 252, () => {
            let s = card2(18, 76, 128, 54, "160 Train Flats", "Bootstrap + sub-feat", "b");
            const trees = [[22, "Tree 1 (sub-1)", "pred: 1120 EUR"], [82, "Tree 2 (sub-2)", "pred: 1190 EUR"], [142, "Tree 3 (sub-3)", "pred: 1145 EUR"]];
            trees.forEach(([y, t, sub]) => {
                s += arr(148, 103, 212, y + 22, "a") + card2(216, y, 194, 44, t, sub, "p") + arr(412, y + 22, 486, 103, "g");
            });
            s += card2(490, 74, 212, 58, "Average Prediction", "1152 EUR (test R2 = 0.928)", "g");
            return s;
        }, "More trees stabilise the average without overfitting; OOB score (0.919) validates for free", "g"),

        /* 9. Bias-Variance Curve */
        "mlc09-bias-variance-curve": diagram("Complexity Sweep — Train Error Falls While Validation Forms a U-Curve", 250, () => {
            let s = seg(64, 174, 668, 174, "s") + seg(64, 20, 64, 174, "s");
            s += note(580, 190, "complexity ->", "") + note(18, 32, "error", "");
            s += `<path d="M 90 52 C 200 116, 360 152, 640 162" fill="none" stroke="${P.b[0]}" stroke-width="2.3"/>`;
            s += `<path d="M 90 48 C 210 128, 330 132, 370 122 C 460 102, 560 60, 640 34" fill="none" stroke="${P.r[0]}" stroke-width="2.3"/>`;
            s += seg(356, 22, 356, 174, "g", "5 4", 1.6) + dot(356, 124, "g", 5.5);
            s += note(98, 36, "High Bias (Underfit)", "a", "start", 10.2);
            s += mid(356, 18, "Sweet Spot", "g", 10.2);
            s += note(520, 26, "High Variance (Overfit)", "r", "start", 10.2);
            s += note(540, 152, "Train error", "b", "start", 10) + note(540, 66, "Val error", "r", "start", 10);
            return s;
        }, "Both errors high = fix bias (richer model/features); wide gap = fix variance (data/regularise)", "r"),

        /* 10. Confusion Matrix */
        "mlc10-confusion-matrix": diagram("Confusion Matrix — Nestly Fast-Rent Classifier at Threshold 0.5", 248, () => {
            let s = panel(22, 16, 344, 176, "2x2 CONFUSION MATRIX (40 FLATS)", "b");
            s += mid(142, 64, "Pred 0", "", 9.8) + mid(278, 64, "Pred 1", "", 9.8);
            s += note(32, 102, "Act 0", "", "start", 9.8) + note(32, 154, "Act 1", "", "start", 9.8);
            s += card2(86, 74, 114, 46, "TN = 25", "correct slow", "g") + card2(220, 74, 114, 46, "FP = 0", "false alarm", "s");
            s += card2(86, 130, 114, 46, "FN = 9", "missed fast", "r") + card2(220, 130, 114, 46, "TP = 6", "caught fast", "g");
            s += panel(388, 16, 310, 176, "DERIVED METRICS", "p");
            s += note(406, 68, "Accuracy  = (25+6)/40 = 0.775", "w", "start", 10.4);
            s += note(406, 98, "Precision = 6/(6+0)   = 1.000", "g", "start", 10.4);
            s += note(406, 128, "Recall    = 6/(6+9)   = 0.400", "r", "start", 10.4);
            s += note(406, 158, "F1        = 2*P*R/(P+R) = 0.571", "a", "start", 10.4);
            return s;
        }, "Precision guards against false alarms; Recall guards against misses; F1 balances both", "p"),

        /* 11. Preprocessing Map */
        "mlc11-preprocessing-map": diagram("Match Each Column Type to the Right Transformer", 240, () => {
            let s = card2(18, 28, 158, 52, "Numeric Columns", "area_m2, age (missing)", "b") + arr(178, 54, 212, 54, "b");
            s += card2(216, 28, 158, 52, "SimpleImputer", "median = 32.0", "a") + arr(376, 54, 410, 54, "a");
            s += card2(414, 28, 136, 52, "StandardScaler", "mean 0, std 1", "p") + arr(552, 54, 582, 86, "g");
            s += card2(18, 114, 158, 52, "Nominal Categories", "district, heat (missing)", "b") + arr(178, 140, 212, 140, "b");
            s += card2(216, 114, 158, 52, "SimpleImputer", "most_frequent", "a") + arr(376, 140, 410, 140, "a");
            s += card2(414, 114, 136, 52, "OneHotEncoder", "unknown=ignore", "p") + arr(552, 140, 582, 108, "g");
            s += card2(586, 68, 118, 58, "Clean Matrix", "finite floats", "g");
            return s;
        }, "Always fit transformers on X_train only, then call transform(X_test) to prevent leakage", "b"),

        /* 12. Pipeline & ColumnTransformer */
        "mlc12-pipeline-flow": diagram("ColumnTransformer + Pipeline Guarantees Leak-Free CV & Serving", 242, () => {
            let s = panel(16, 14, 688, 174, "SINGLE DEPLOYABLE PIPELINE  pipe.fit(X_train, y_train) -> pipe.predict(X_new)", "g");
            s += card2(30, 78, 116, 54, "Raw DataFrame", "mixed + nulls", "b");
            s += arr(148, 94, 186, 70, "b") + arr(148, 116, 186, 140, "b");
            s += card2(190, 46, 200, 46, "num branch (5 cols)", "median -> StandardScaler", "a");
            s += card2(190, 118, 200, 46, "cat branch (2 cols)", "mode -> OneHotEncoder", "p");
            s += arr(392, 69, 434, 94, "a") + arr(392, 141, 434, 116, "p");
            s += card2(438, 78, 118, 54, "Concat Matrix", "13 clean cols", "b") + arr(558, 105, 584, 105, "g");
            s += card2(588, 78, 102, 54, "Estimator", "R2 = 0.954", "g");
            return s;
        }, "Inside CV, every imputer/scaler/encoder refits strictly on each training fold", "g"),

        /* 13. 5-Fold CV */
        "mlc13-kfold-cv": diagram("5-Fold Cross-Validation Rotates the Validation Fold Five Times", 252, () => {
            const rmses = ["60.7", "68.8", "71.1", "79.6", "70.6"];
            let s = "";
            for (let f = 0; f < 5; f++) {
                const y = 18 + f * 34;
                s += note(18, y + 18, `Fold ${f + 1}`, "w", "start", 10.2);
                for (let b = 0; b < 5; b++) {
                    const isVal = b === f;
                    s += card(84 + b * 98, y, 90, 26, isVal ? "VAL" : "train", isVal ? "a" : "b", 10);
                }
                s += note(586, y + 18, `RMSE ${rmses[f]}`, "g", "start", 10.2);
            }
            return s;
        }, "Average 5 folds (mean RMSE = 70.2 EUR) for stable model selection; keep X_test untouched", "a"),

        /* 14. k-Means Loop */
        "mlc14-kmeans-loop": diagram("k-Means Alternates Assign & Update Until 3 Renter Centroids Settle", 248, () => {
            let s = panel(16, 14, 412, 178, "NESTLY RENTERS (150 POINTS, k = 3)", "b");
            [[92, 134], [112, 152], [78, 148], [104, 122]].forEach(([x, y]) => { s += dot(x, y, "b", 4); });
            s += dot(96, 138, "a", 7) + note(64, 174, "Students", "b", "start", 9.6);
            [[212, 92], [234, 108], [202, 114], [224, 82]].forEach(([x, y]) => { s += dot(x, y, "g", 4); });
            s += dot(218, 98, "a", 7) + note(184, 68, "Professionals", "g", "start", 9.6);
            [[346, 62], [368, 76], [336, 86], [358, 54]].forEach(([x, y]) => { s += dot(x, y, "p", 4); });
            s += dot(352, 70, "a", 7) + note(316, 112, "Families", "p", "start", 9.6);
            s += panel(446, 14, 258, 178, "CHOOSE k (SILHOUETTE)", "a");
            s += card(462, 54, 226, 30, "k=2: inertia 98.4 · sil 0.708", "s", 10);
            s += card(462, 96, 226, 30, "k=3: inertia 22.8 · sil 0.747", "g", 10);
            s += card(462, 138, 226, 30, "k=4: inertia 19.9 · sil 0.586", "r", 10);
            return s;
        }, "k-means++ + elbow + peak silhouette (0.747) cleanly recover Nestly's 3 renter segments", "g"),

        /* 15. PCA Projection */
        "mlc15-pca-projection": diagram("PCA Rotates Axes onto Orthogonal Directions of Maximum Variance", 248, () => {
            let s = panel(16, 14, 344, 178, "DATA CLOUD + NEW AXES", "b");
            s += arr(188, 118, 326, 64, "g") + note(288, 58, "PC1 (88.2%)", "g", "start", 9.8);
            s += arr(188, 118, 152, 52, "a") + note(104, 52, "PC2 (10.1%)", "a", "start", 9.8);
            [[96, 152], [128, 138], [160, 126], [192, 116], [224, 102], [256, 92], [286, 78], [142, 146], [240, 88]].forEach(([x, y]) => { s += dot(x, y, "b", 4); });
            s += panel(380, 14, 324, 178, "EXPLAINED VARIANCE (3D -> 2D)", "p");
            s += note(398, 66, "PC1: 88.2%", "g", "start", 10.2) + box(484, 52, 200, 20, "g", 4);
            s += note(398, 102, "PC2: 10.1%", "a", "start", 10.2) + box(484, 88, 30, 20, "a", 4);
            s += note(398, 138, "PC3:  1.7%", "s", "start", 10.2) + box(484, 124, 8, 20, "s", 4);
            s += note(398, 172, "2 components keep 98.3% of variance", "w", "start", 10);
            return s;
        }, "Always StandardScaler before PCA and fit inside your Pipeline; PCs maximise X variance, not y", "p"),

        /* 16. L1 vs L2 Regularisation */
        "mlc16-l1-vs-l2": diagram("L2 (Ridge) Shrinks All Weights; L1 (Lasso) Zeroes Weak Features", 248, () => {
            let s = panel(16, 14, 336, 178, "RIDGE (L2): CIRCLE BUDGET", "b");
            s += seg(60, 116, 308, 116, "s") + seg(184, 48, 184, 180, "s");
            s += `<circle cx="184" cy="116" r="42" fill="${P.b[1]}" stroke="${P.b[0]}" stroke-width="1.8"/>`;
            s += `<ellipse cx="254" cy="74" rx="46" ry="26" fill="none" stroke="${P.a[0]}" stroke-width="1.6"/>`;
            s += dot(218, 92, "g", 5) + note(228, 96, "small non-zero", "g", "start", 9.6);
            s += note(26, 178, "56 poly feats: RMSE 78.1, 1/56 zero", "b", "start", 9.6);
            s += panel(368, 14, 336, 178, "LASSO (L1): DIAMOND BUDGET", "p");
            s += seg(412, 116, 660, 116, "s") + seg(536, 48, 536, 180, "s");
            s += `<polygon points="536,72 580,116 536,160 492,116" fill="${P.p[1]}" stroke="${P.p[0]}" stroke-width="1.8"/>`;
            s += `<ellipse cx="606" cy="74" rx="68" ry="26" fill="none" stroke="${P.a[0]}" stroke-width="1.6"/>`;
            s += dot(536, 72, "g", 5) + note(546, 66, "w1 = 0 (exact!)", "g", "start", 9.6);
            s += note(378, 178, "56 poly feats: RMSE 70.0, 38/56 zero", "g", "start", 9.6);
            return s;
        }, "Scale features first; Ridge/Lasso use alpha (bigger=stronger), Logistic/SVC use C (smaller=stronger)", "p"),

        /* 17. SVM Margin */
        "mlc17-svm-margin": diagram("SVM Maximises the Margin Anchored Only by Support Vectors", 248, () => {
            let s = panel(16, 14, 434, 178, "MAXIMUM-MARGIN STREET", "b");
            s += seg(110, 180, 330, 38, "g", "", 2.4);
            s += seg(74, 166, 294, 24, "a", "4 3", 1.5) + seg(146, 190, 366, 52, "a", "4 3", 1.5);
            [[84, 72], [116, 58], [62, 116]].forEach(([x, y]) => { s += dot(x, y, "b", 4.5); });
            [[320, 152], [372, 128], [394, 88]].forEach(([x, y]) => { s += dot(x, y, "r", 4.5); });
            s += `<circle cx="152" cy="116" r="10" fill="none" stroke="${P.a[0]}" stroke-width="2"/>` + dot(152, 116, "b", 4.5);
            s += `<circle cx="242" cy="130" r="10" fill="none" stroke="${P.a[0]}" stroke-width="2"/>` + dot(242, 130, "r", 4.5);
            s += note(274, 176, "circled = support vectors", "a", "start", 9.6);
            s += panel(468, 14, 236, 178, "KEY KNOBS", "p");
            s += note(484, 68, "Small C -> wide street", "b", "start", 10);
            s += note(484, 94, "Large C -> tight fit", "r", "start", 10);
            s += note(484, 126, "RBF gamma -> curve reach", "p", "start", 10);
            s += note(484, 158, "Linear C=1 acc: 0.800", "g", "start", 10.2);
            return s;
        }, "RBF kernel maps into high dimensions implicitly; scales O(N^2)–O(N^3) so cap at ~50k rows", "a"),

        /* 18. Naive Bayes */
        "mlc18-naive-bayes-flow": diagram("Naive Bayes Multiplies Independent Word Likelihoods with Laplace Smoothing", 242, () => {
            let s = card2(16, 68, 148, 60, "New Listing Text", "\"wire transfer, post\"", "b") + arr(166, 98, 198, 98, "b");
            s += card2(202, 24, 156, 42, "P(\"wire\" | scam)", "high (+alpha=1)", "r");
            s += card2(202, 76, 156, 42, "P(\"post\" | scam)", "high (+alpha=1)", "r");
            s += card2(202, 128, 156, 42, "Class Prior P(scam)", "6 / 12 = 0.50", "p");
            s += arr(360, 45, 404, 88, "r") + arr(360, 97, 404, 97, "r") + arr(360, 149, 404, 108, "p");
            s += card2(408, 68, 134, 60, "Multiply Scores", "O(N·p) single pass", "a") + arr(544, 98, 574, 98, "g");
            s += card2(578, 68, 126, 60, "Prediction", "P(scam) = 1.00", "g");
            return s;
        }, "Fastest NLP baseline; keep Laplace alpha > 0 and calibrate before using raw probabilities", "r"),

        /* 19. Gradient Boosting Chain */
        "mlc19-boosting-chain": diagram("Gradient Boosting Chains Shallow Trees to Fix Residual Errors", 244, () => {
            let s = card2(16, 66, 110, 56, "Base F_0", "mean 1066 EUR", "b") + arr(128, 94, 154, 94, "b");
            s += card2(158, 66, 128, 56, "+ 0.05 * Tree 1", "fits residuals r_1", "a") + arr(288, 94, 314, 94, "a");
            s += card2(318, 66, 128, 56, "+ 0.05 * Tree 2", "fits residuals r_2", "p") + arr(448, 94, 474, 94, "p");
            s += card2(478, 66, 98, 56, "... 159 iters", "early_stopping", "g") + arr(578, 94, 600, 94, "g");
            s += card2(604, 66, 100, 56, "Final F_M", "R2 = 0.929", "g");
            s += mid(360, 158, "HistGradientBoosting / XGBoost / LightGBM bin features into <= 255 buckets & handle missing values", "w", 10);
            return s;
        }, "Sequential shallow trees slash bias; always pair small learning_rate with early_stopping=True", "g"),

        /* 20. Stacking Architecture */
        "mlc20-stacking-arch": diagram("Stacking Trains a Meta-Learner on Out-of-Fold Predictions from Diverse Models", 248, () => {
            let s = card2(16, 74, 116, 54, "Nestly X_train", "5-fold CV split", "b");
            const base = [[20, "Ridge (Linear)", "smooth extrap", "b"], [80, "RandomForest", "low variance", "p"], [140, "HistGradBoost", "low bias", "a"]];
            base.forEach(([y, name, sub, col]) => {
                s += arr(134, 101, 186, y + 22, "b") + card2(190, y, 166, 44, name, sub, col) + arr(358, y + 22, 412, 101, col);
            });
            s += card2(416, 74, 126, 54, "OOF Matrix", "3 honest cols", "a") + arr(544, 101, 572, 101, "g");
            s += card2(576, 74, 128, 54, "Meta Ridge", "RMSE 70.2 EUR", "g");
            return s;
        }, "Out-of-fold predictions stop overfit base models from dominating; beats equal Voting (78.7 EUR)", "g"),

        /* 21. TF-IDF Pipeline */
        "mlc21-tfidf-pipeline": diagram("TF-IDF Boosts Rare Discriminative Phrases & Downweights Common Words", 240, () => {
            let s = card2(16, 66, 148, 58, "Raw Listing", "\"wire transfer, flat\"", "b") + arr(166, 95, 194, 95, "b");
            s += card2(198, 66, 144, 58, "Tokenise + 1–2g", "44 terms (min_df=2)", "p") + arr(344, 95, 372, 95, "p");
            s += panel(376, 22, 178, 148, "TF x IDF WEIGHTS", "a");
            s += card(390, 62, 150, 28, "\"flat\"       -> 0.08", "s", 10);
            s += card(390, 98, 150, 28, "\"by post\"    -> 0.54", "a", 10);
            s += card(390, 134, 150, 28, "\"wire trans\" -> 0.72", "g", 10);
            s += arr(556, 95, 584, 95, "g") + card2(588, 66, 116, 58, "Sparse Vector", "into Linear/NB", "g");
            return s;
        }, "Bigrams capture negation (\"no viewing\"); fit TfidfVectorizer strictly inside your Pipeline", "a"),

        /* 22. Threshold Shift */
        "mlc22-threshold-shift": diagram("Moving the Decision Threshold Trades Precision for Recall", 246, () => {
            let s = seg(40, 108, 680, 108, "s", "", 2);
            s += note(42, 128, "0.0", "") + note(354, 128, "0.5", "") + note(658, 128, "1.0", "");
            [70, 108, 152, 198, 240, 290].forEach((x) => { s += dot(x, 108, "b", 5); });
            [268, 326, 386, 450, 514, 578, 636].forEach((x) => { s += dot(x, 108, "g", 5); });
            s += seg(236, 42, 236, 146, "g", "4 3", 2) + card(156, 18, 160, 24, "thr=0.3: P=.72 R=.87", "g", 9.6);
            s += seg(360, 56, 360, 146, "a", "4 3", 2) + card(288, 150, 150, 24, "thr=0.5: P=1.0 R=.40", "a", 9.6);
            s += seg(484, 42, 484, 146, "r", "4 3", 2) + card(414, 18, 156, 24, "thr=0.7: P=1.0 R=.13", "r", 9.6);
            return s;
        }, "ROC-AUC=0.936, PR-AUC=0.902 — tune threshold on validation probabilities to match business cost", "g"),

        /* 23. Leakage & CV Splitters */
        "mlc23-leakage-cv": diagram("Choose Your CV Splitter to Match How Production Data Arrives", 250, () => {
            let s = panel(16, 14, 218, 178, "KFold (i.i.d. rows)", "b");
            s += card(30, 56, 190, 28, "Random shuffle OK", "b", 10) + note(30, 110, "Each row independent", "", "start", 9.8);
            s += note(30, 134, "Stratify for classes", "g", "start", 9.8);
            s += panel(250, 14, 220, 178, "GroupKFold (entities)", "a");
            s += card(264, 56, 192, 28, "Landlord A -> Train only", "b", 9.8) + card(264, 94, 192, 28, "Landlord B -> Val only", "a", 9.8);
            s += note(264, 148, "Mean RMSE: 75.6 EUR", "g", "start", 9.8);
            s += panel(486, 14, 218, 178, "TimeSeriesSplit (time)", "p");
            s += card(500, 56, 94, 24, "Past", "b", 9.6) + card(600, 56, 56, 24, "Future", "a", 9.6);
            s += card(500, 90, 130, 24, "More Past", "b", 9.6) + card(636, 90, 54, 24, "Next", "a", 9.6);
            s += note(500, 148, "Never shuffle time!", "r", "start", 9.8);
            return s;
        }, "Audit every feature's timestamp at publish time; if it happens later, it is target leakage", "r"),

        /* 24. SHAP Waterfall */
        "mlc24-shap-waterfall": diagram("SHAP Explains One Flat's Prediction as Additive Feature Contributions", 248, () => {
            let s = note(20, 42, "Base rent", "w", "start", 10) + card(152, 24, 140, 26, "1066 EUR", "s", 10);
            s += note(20, 76, "+ area_m2", "g", "start", 10) + card(292, 58, 160, 26, "+180 EUR", "g", 10);
            s += note(20, 110, "+ has_balcony", "g", "start", 10) + card(452, 92, 74, 26, "+68", "g", 10);
            s += note(20, 144, "- distance_km", "r", "start", 10) + card(446, 126, 80, 26, "-75", "r", 10);
            s += note(20, 178, "Final pred", "a", "start", 10) + card(152, 160, 294, 26, "1239 EUR (base + sum of SHAP)", "a", 10.2);
            return s;
        }, "Calibration checks probability honesty (Brier 0.141 -> 0.132); SHAP explains each prediction", "g"),

        /* 25. DBSCAN, GMM & Isolation Forest */
        "mlc25-density-anomaly": diagram("Beyond k-Means: Density Shapes, Soft Ellipses & Outlier Isolation", 248, () => {
            let s = panel(16, 14, 218, 178, "DBSCAN / HDBSCAN", "b");
            s += `<path d="M 46 130 Q 124 58 196 130" fill="none" stroke="${P.b[0]}" stroke-width="10" stroke-opacity="0.35" stroke-linecap="round"/>`;
            s += dot(174, 68, "r", 5) + note(134, 66, "noise -1", "r", "start", 9.4);
            s += note(28, 172, "Arbitrary shapes, no k", "b", "start", 9.6);
            s += panel(250, 14, 220, 178, "GMM (EM)", "p");
            s += `<ellipse cx="320" cy="108" rx="46" ry="28" fill="${P.p[1]}" stroke="${P.p[0]}" stroke-width="1.6"/>`;
            s += `<ellipse cx="394" cy="108" rx="46" ry="28" fill="${P.g[1]}" stroke="${P.g[0]}" stroke-width="1.6"/>`;
            s += mid(360, 152, "P = [0.70, 0.30]", "w", 9.6) + note(264, 174, "Soft probs · BIC = 373.6", "p", "start", 9.6);
            s += panel(486, 14, 218, 178, "ISOLATION FOREST", "a");
            s += seg(554, 48, 554, 150, "a", "4 3", 1.5) + seg(500, 86, 686, 86, "a", "4 3", 1.5);
            s += dot(524, 64, "r", 5.5) + note(504, 114, "2 splits!", "r", "start", 9.4);
            [[612, 120], [628, 132], [642, 118], [624, 142]].forEach(([x, y]) => { s += dot(x, y, "g", 4); });
            s += note(500, 174, "Inlier +1 · Outlier -1", "a", "start", 9.6);
            return s;
        }, "Use DBSCAN/HDBSCAN for shapes, GMM for soft cluster probabilities, IsolationForest for anomalies", "p"),

        /* 26. Time Series Split */
        "mlc26-time-series-split": diagram("Expanding-Window TimeSeriesSplit Keeps Future Strictly After Past", 248, () => {
            const folds = [["Split 1", 190, 96, "51.0"], ["Split 2", 290, 96, "55.1"], ["Split 3", 390, 96, "34.7"]];
            let s = note(18, 30, "Features: lag1, lag12, shift(1).rolling(3)  |  Seasonal naive baseline: 114.8 RMSE", "w", "start", 10);
            folds.forEach(([lbl, tw, vw, rmse], i) => {
                const y = 52 + i * 44;
                s += note(18, y + 20, lbl, "w", "start", 10);
                s += card(84, y, tw, 30, "Train (past)", "b", 10);
                s += card(88 + tw, y, vw, 30, "Val", "a", 10);
                s += note(598, y + 20, `RMSE ${rmse}`, "g", "start", 10);
            });
            return s;
        }, "Never shuffle time series and always call .shift(1) before rolling stats to avoid leakage", "b"),

        /* 27. MLP & Backprop */
        "mlc27-mlp-backprop": diagram("Forward Pass Computes Prediction; Backprop Sends Gradients Backward", 248, () => {
            const cols = [[76, [52, 92, 132, 172], "b", "x"], [252, [68, 112, 156], "p", "h1"], [428, [86, 138], "p", "h2"], [604, [112], "g", "y"]];
            let s = "";
            for (let c = 0; c < cols.length - 1; c++) {
                const [x1, ys1] = cols[c], [x2, ys2] = cols[c + 1];
                ys1.forEach((y1) => ys2.forEach((y2) => { s += seg(x1 + 14, y1, x2 - 14, y2, "s", "", 1.1); }));
            }
            cols.forEach(([x, ys, k, pre]) => ys.forEach((y, i) => {
                s += `<circle cx="${x}" cy="${y}" r="14" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>` + txt(x, y + 4, `${pre}${i + 1}`, C.text, 9.6);
            }));
            s += arr(120, 26, 560, 26, "g") + mid(340, 20, "Forward pass (ReLU -> Sigmoid)", "g", 9.8);
            s += arr(560, 192, 120, 192, "a", "5 4") + mid(340, 186, "Backprop (chain rule -> Adam update)", "a", 9.8);
            return s;
        }, "Non-linear activations (ReLU) prevent layer collapse; scale inputs and use early stopping", "p"),

        /* 28. Deep Learning Architectures */
        "mlc28-deep-architectures": diagram("Match the Deep Architecture to the Structure of Your Data", 246, () => {
            let s = panel(16, 14, 218, 176, "CNN (IMAGES / GRIDS)", "b");
            s += card(34, 54, 72, 48, "Pixels", "b", 10) + arr(108, 78, 134, 78, "a") + card(138, 54, 80, 48, "3x3 Conv", "a", 10);
            s += note(30, 132, "Local weight sharing", "w", "start", 9.8) + note(30, 156, "Listing photos -> CNN/ViT", "g", "start", 9.6);
            s += panel(250, 14, 220, 176, "RNN / LSTM (STREAMS)", "p");
            s += card(266, 62, 46, 32, "h_1", "p", 10) + arr(314, 78, 336, 78, "p") + card(340, 62, 46, 32, "h_2", "p", 10) + arr(388, 78, 410, 78, "p") + card(414, 62, 42, 32, "h_3", "p", 10);
            s += note(264, 132, "Sequential hidden state", "w", "start", 9.8) + note(264, 156, "Slow on long sequences", "r", "start", 9.6);
            s += panel(486, 14, 218, 176, "TRANSFORMER (TEXT)", "g");
            s += card(500, 56, 48, 28, "t1", "g", 10) + card(570, 56, 48, 28, "t2", "g", 10) + card(640, 56, 48, 28, "t3", "g", 10);
            s += seg(524, 86, 594, 108, "a") + seg(594, 86, 664, 108, "a") + seg(524, 86, 664, 108, "a");
            s += note(500, 132, "All-to-all self-attention", "w", "start", 9.8) + note(500, 156, "Parallel + transfer learn", "g", "start", 9.6);
            return s;
        }, "Pretrained backbones beat training from scratch; stick to GBDTs for standard tabular CSVs", "g"),

        /* 29. MLOps Loop */
        "mlc29-mlops-loop": diagram("Production ML Is a Continuous Ship, Monitor & Retrain Loop", 248, () => {
            let s = card2(18, 36, 132, 54, "1. Train + Version", "data + code + seed", "b") + arr(152, 63, 184, 63, "b");
            s += card2(188, 36, 144, 54, "2. Persist Pipeline", "skops / ONNX (4.3KB)", "p") + arr(334, 63, 366, 63, "p");
            s += card2(370, 36, 142, 54, "3. Serve API/Batch", "schema checks", "g") + arr(514, 63, 546, 63, "g");
            s += card2(550, 36, 152, 54, "4. Monitor Drift", "KS p=0.0001 + slices", "a");
            s += seg(626, 92, 626, 150, "r", "5 4") + arr(626, 150, 500, 150, "r", "5 4");
            s += card(224, 136, 272, 28, "Alert -> Retrain on Fresh Labels", "r", 10.2);
            s += seg(222, 150, 84, 150, "r", "5 4") + arr(84, 150, 84, 94, "r", "5 4");
            return s;
        }, "Prevent train-serve skew with Pipelines; monitor both data drift P(X) and concept drift P(y|X)", "a"),
    };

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
