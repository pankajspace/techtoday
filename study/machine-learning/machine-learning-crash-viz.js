/* ==========================================================================
   TechToday - Machine Learning Crash Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before machine-learning-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const { VIZ, cellsHTML, barsHTML, chipsHTML, rowHTML } = api;

    /* Helper: register a step animation cleanly */
    const regSteps = (key, title, legend, steps) => {
        VIZ[key] = {
            title,
            legend,
            build() {
                return steps.map(([stage, note]) => ({ stage, note }));
            },
        };
    };

    const chips = (pairs) => {
        const items = pairs.map((p) => p[0]);
        const marks = {};
        pairs.forEach((p, i) => { if (p[1]) marks[i] = p[1]; });
        return chipsHTML(items, marks);
    };

    const flowStage = (title, items, activeIdx, doneBefore = true, errIdx = -1) =>
        rowHTML(title, items.map((t, i) => {
            let c = "";
            if (i === errIdx) c = "is-out";
            else if (i === activeIdx) c = "is-act";
            else if (doneBefore && i < activeIdx) c = "is-done";
            return { t, c };
        }));

    /* 1. ML in One Picture: fit() -> predict() */
    regSteps("mlc01-fit-predict", "Nestly Rent Estimator: fit(X, y) -> predict(80 m²)", [
        ["lg-act", "active step"], ["lg-done", "completed"], ["lg-cmp", "learned parameter"]
    ], [
        [flowStage("Step 1/6", ["8 Flats (X, y)", "fit()", "coef_ = 9.21", "intercept_ = 419.0", "New 80 m² flat", "1156.1 EUR"], 0),
         "Start with <code>SMALL</code>: 8 historical flats with known <code>area_m2</code> and <code>rent_eur</code>."],
        [flowStage("Step 2/6", ["8 Flats (X, y)", "fit()", "coef_ = 9.21", "intercept_ = 419.0", "New 80 m² flat", "1156.1 EUR"], 1),
         "Training adjusts parameters to minimise squared errors across all 8 flats."],
        [flowStage("Step 3/6", ["8 Flats (X, y)", "fit()", "coef_ = 9.21", "intercept_ = 419.0", "New 80 m² flat", "1156.1 EUR"], 2),
         "Each extra square metre adds <code>+9.21 EUR</code> to the estimated rent."],
        [flowStage("Step 4/6", ["8 Flats (X, y)", "fit()", "coef_ = 9.21", "intercept_ = 419.0", "New 80 m² flat", "1156.1 EUR"], 3),
         "Base intercept settles at <code>419.0 EUR</code>, completing the rule <code>419.0 + 9.21 * area</code>."],
        [flowStage("Step 5/6", ["8 Flats (X, y)", "fit()", "coef_ = 9.21", "intercept_ = 419.0", "New 80 m² flat", "1156.1 EUR"], 4),
         "At inference time we only pass features <code>area_m2 = 80</code> — no target label needed."],
        [flowStage("Step 6/6", ["8 Flats (X, y)", "fit()", "coef_ = 9.21", "intercept_ = 419.0", "New 80 m² flat", "1156.1 EUR"], 5),
         "<b>Conclusion.</b> <code>predict()</code> evaluates <code>419.0 + 9.21 * 80 = 1156.1 EUR</code>; training runs occasionally while inference runs on every new flat."],
    ]);

    /* 2. Stratified Split */
    regSteps("mlc02-split-flow", "Stratified Train / Validation / Test Split on 200 Flats", [
        ["lg-act", "active bucket"], ["lg-done", "locked / verified"], ["lg-out", "forbidden peek"]
    ], [
        [chips([["200 flats", "is-act"], ["37% fast", "is-cmp"], ["63% slow", "is-cmp"]]),
         "Begin with 200 Nestly flats where <code>37%</code> rent within 7 days."],
        [chips([["Train 120", "is-act"], ["Val 40", ""], ["Test 40 (LOCKED)", "is-out"]]),
         "Split <b>first</b> before any scaling or imputation; lock the 40-flat test set away."],
        [chips([["Train 36.9%", "is-done"], ["Val 37.5%", "is-act"], ["Test 37.5%", "is-done"]]),
         "<code>stratify=y</code> preserves the ~37% fast-rent ratio across every split."],
        [chips([["Fit model", "is-done"], ["Check Val", "is-act"], ["Test LOCKED", "is-out"]]),
         "Fit candidate models on Train and compare scores on Validation."],
        [chips([["Tune knobs", "is-done"], ["Re-check Val", "is-act"], ["Test LOCKED", "is-out"]]),
         "Iterate hyper-parameters using only Validation (or k-fold CV), never Test."],
        [chips([["Final model", "is-done"], ["Refit Train+Val", "is-done"], ["Test ONCE", "is-done"]]),
         "<b>Conclusion.</b> Evaluating the locked Test set exactly once gives an unbiased estimate of production generalisation."],
    ]);

    /* 3. Linear Regression Fit */
    regSteps("mlc03-line-fit", "Fitting OLS Weights on Nestly's Five Features", [
        ["lg-act", "active weight"], ["lg-done", "fitted"], ["lg-out", "negative effect"]
    ], [
        [cellsHTML(["area_m2", "rooms", "distance", "age", "balcony"], { 0: "is-active" }, { 0: "+9.53" }),
         "<code>area_m2</code> gets <code>+9.53 EUR/m²</code> — the strongest positive driver of rent."],
        [cellsHTML(["area_m2", "rooms", "distance", "age", "balcony"], { 0: "is-done", 1: "is-active" }, { 1: "+7.62" }),
         "<code>rooms</code> adds <code>+7.62 EUR/room</code> once area is already accounted for."],
        [cellsHTML(["area_m2", "rooms", "distance", "age", "balcony"], { 0: "is-done", 1: "is-done", 2: "is-out" }, { 2: "-24.75" }),
         "<code>distance_km</code> reduces rent by <code>-24.75 EUR</code> per kilometre from the centre."],
        [cellsHTML(["area_m2", "rooms", "distance", "age", "balcony"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-out" }, { 3: "-1.72" }),
         "<code>age_years</code> trims <code>-1.72 EUR</code> per year of building age."],
        [cellsHTML(["area_m2", "rooms", "distance", "age", "balcony"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-active" }, { 4: "+68.33" }),
         "<code>has_balcony</code> adds a flat <code>+68.33 EUR</code> bonus on top of the <code>470.1 EUR</code> intercept."],
        [cellsHTML(["Intercept 470.1", "Train R² 0.956", "Test R² 0.957"], { 0: "is-done", 1: "is-done", 2: "is-done" }),
         "<b>Conclusion.</b> OLS via SVD reaches <code>Test R² = 0.957</code> with transparent per-unit weights."],
    ]);

    /* 4. Gradient Descent Steps */
    regSteps("mlc04-gd-steps", "Gradient Descent RMSE Shrinking Across 20 Steps (Scaled area_m2)", [
        ["lg-act", "current step"], ["lg-done", "converged"], ["lg-out", "high error"]
    ], [
        [barsHTML([1101, 680, 390, 168, 102, 90], { 0: "is-out" }), "Step 1: starting from <code>w=0, b=0</code> gives huge <code>RMSE = 1100.9 EUR</code>."],
        [barsHTML([1101, 680, 390, 168, 102, 90], { 0: "is-done", 1: "is-act" }), "Step 2: downhill update <code>w <- w - 0.2 * grad</code> cuts RMSE nearly in half."],
        [barsHTML([1101, 680, 390, 168, 102, 90], { 0: "is-done", 1: "is-done", 2: "is-act" }), "Step 3: gradient shrinks as we approach the valley floor (<code>RMSE ~ 390</code>)."],
        [barsHTML([1101, 680, 390, 168, 102, 90], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-act" }), "Step 5: <code>w = 238.7, b = 983.3</code> brings RMSE down to <code>168.3 EUR</code>."],
        [barsHTML([1101, 680, 390, 168, 102, 90], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-act" }), "Step 10: updates get tiny as slope flattens near the minimum."],
        [barsHTML([1101, 680, 390, 168, 102, 90], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done", 5: "is-done" }),
         "<b>Conclusion.</b> By step 20, scaled GD converges to <code>w=258.8, b=1066.2, RMSE=90.1 EUR</code> matching OLS."],
    ]);

    /* 5. Logistic Regression Probability */
    regSteps("mlc05-logistic-prob", "Logistic Regression: Score z -> Sigmoid p -> Class Decision", [
        ["lg-act", "active flat"], ["lg-done", "class 1 (fast)"], ["lg-cmp", "class 0 (slow)"]
    ], [
        [cellsHTML(["z = -2.1", "z = -0.8", "z = 0.0", "z = +1.1", "z = +2.4"], { 0: "is-active" }),
         "Flat A has negative log-odds <code>z = -2.1</code> (expensive, far from centre)."],
        [cellsHTML(["p = 0.11", "z = -0.8", "z = 0.0", "z = +1.1", "z = +2.4"], { 0: "is-cmp", 1: "is-active" }),
         "Sigmoid maps <code>-2.1 -> 0.11</code> (predicts <code>0</code>). Now inspect <code>z = -0.8</code>."],
        [cellsHTML(["p = 0.11", "p = 0.31", "z = 0.0", "z = +1.1", "z = +2.4"], { 0: "is-cmp", 1: "is-cmp", 2: "is-active" }),
         "<code>z = 0.0</code> sits right on the decision boundary where <code>p = 0.50</code>."],
        [cellsHTML(["p = 0.11", "p = 0.31", "p = 0.50", "z = +1.1", "z = +2.4"], { 2: "is-cmp", 3: "is-active" }),
         "Flat D scores <code>z = +1.10</code> → sigmoid yields <code>p = 0.750</code>."],
        [cellsHTML(["p = 0.11", "p = 0.31", "p = 0.50", "p = 0.75", "z = +2.4"], { 3: "is-done", 4: "is-active" }),
         "Flat E scores <code>z = +2.4</code> → <code>p = 0.917</code>, strongly predicted as fast-renting."],
        [cellsHTML(["0 (0.11)", "0 (0.31)", "1 (0.50)", "1 (0.75)", "1 (0.92)"], { 0: "is-cmp", 1: "is-cmp", 2: "is-done", 3: "is-done", 4: "is-done" }),
         "<b>Conclusion.</b> Sigmoid guarantees valid probabilities in <code>(0, 1)</code>; test accuracy on Nestly is <code>0.775</code>."],
    ]);

    /* 6. k-NN Vote & Scaling */
    regSteps("mlc06-knn-vote", "k-NN Distance Vote: Unscaled vs StandardScaler on Nestly", [
        ["lg-out", "unscaled distortion"], ["lg-act", "scaling step"], ["lg-done", "scaled accuracy"]
    ], [
        [chips([["area: 25–140", ""], ["dist: 0.3–12", ""], ["balcony: 0–1", ""], ["rent: 600–2000", "is-out"]]),
         "Raw features have wildly unequal ranges: <code>rent_eur</code> dominates Euclidean distance."],
        [chips([["Unscaled k=5", "is-out"], ["Accuracy = 0.550", "is-out"]]),
         "Without scaling, k-NN effectively ignores distance and balcony, dropping to <code>0.550</code> accuracy."],
        [chips([["StandardScaler", "is-act"], ["mean = 0, std = 1", "is-act"]]),
         "Fit <code>StandardScaler</code> on <code>X_train</code> so every feature contributes on unit variance."],
        [chips([["area: z-score", "is-done"], ["dist: z-score", "is-done"], ["balcony: z-score", "is-done"], ["rent: z-score", "is-done"]]),
         "Now all four features sit on the same scale when computing neighbour distances."],
        [chips([["5 nearest neighbours", "is-act"], ["3 Fast vs 2 Slow", "is-cmp"], ["Vote -> Class 1", "is-done"]]),
         "For a query flat, k-NN finds the 5 truly closest flats and takes their majority vote."],
        [chips([["Unscaled: 0.550", "is-out"], ["Scaled: 0.750 (+0.200)", "is-done"]]),
         "<b>Conclusion.</b> Scaling alone jumped Nestly k-NN accuracy by <code>+20</code> percentage points (<code>0.550 -> 0.750</code>)."],
    ]);

    /* 7. Decision Tree Growth */
    regSteps("mlc07-tree-grow", "Decision Tree Depth Sweep: Underfit -> Sweet Spot -> Overfit", [
        ["lg-act", "current depth"], ["lg-done", "best test R²"], ["lg-out", "overfit"]
    ], [
        [chips([["Root: all 160 flats", "is-act"], ["Mean rent = 1066 EUR", "is-cmp"]]),
         "Depth 0 predicts the global mean rent for every flat."],
        [chips([["depth = 2 (4 leaves)", "is-act"], ["Train R² = 0.847", "is-cmp"], ["Test R² = 0.886", "is-cmp"]]),
         "Depth 2 splits on <code>area_m2</code> twice — simple, underfits subtle distance/balcony effects."],
        [chips([["depth = 4 (16 leaves)", "is-done"], ["Train R² = 0.943", "is-done"], ["Test R² = 0.899", "is-done"]]),
         "Depth 4 captures area, distance and balcony cleanly — highest test <code>R² = 0.899</code>."],
        [chips([["depth = 8", "is-act"], ["Train R² = 0.994", "is-cmp"], ["Test R² = 0.882", "is-out"]]),
         "Depth 8 starts chasing individual noisy flats; test score begins to slip."],
        [chips([["depth = None (160 leaves)", "is-out"], ["Train R² = 1.000", "is-out"], ["Test R² = 0.878", "is-out"]]),
         "Unconstrained tree puts 1 flat per leaf: perfect <code>1.000</code> on train, worse <code>0.878</code> on test."],
        [chips([["depth=2: 0.886", ""], ["depth=4: 0.899 (Best)", "is-done"], ["depth=None: 0.878", "is-out"]]),
         "<b>Conclusion.</b> Always prune single trees with <code>max_depth</code> / <code>min_samples_leaf</code> or upgrade to an ensemble."],
    ]);

    /* 8. Random Forest Bagging Average */
    regSteps("mlc08-bagging-avg", "Random Forest: Averaging 200 Decorrelated Trees Cuts Variance", [
        ["lg-act", "tree prediction"], ["lg-done", "ensemble average"], ["lg-cmp", "OOB check"]
    ], [
        [cellsHTML(["Tree 1", "Tree 2", "Tree 3", "...", "Tree 200"], { 0: "is-active" }, { 0: "1120" }),
         "Tree 1 trains on bootstrap sample #1 (~63.2% of rows) and predicts <code>1120 EUR</code>."],
        [cellsHTML(["1120", "Tree 2", "Tree 3", "...", "Tree 200"], { 0: "is-done", 1: "is-active" }, { 1: "1190" }),
         "Tree 2 sees different rows and random feature subsets, predicting <code>1190 EUR</code>."],
        [cellsHTML(["1120", "1190", "Tree 3", "...", "Tree 200"], { 0: "is-done", 1: "is-done", 2: "is-active" }, { 2: "1145" }),
         "Tree 3 predicts <code>1145 EUR</code> — individual trees have high variance."],
        [cellsHTML(["1120", "1190", "1145", "...", "1153"], { 0: "is-done", 1: "is-done", 2: "is-done", 4: "is-active" }),
         "All 200 trees run in parallel across CPU cores (<code>n_jobs=-1</code>)."],
        [chips([["OOB R² = 0.919", "is-cmp"], ["36.8% unseen rows per tree", "is-cmp"]]),
         "Out-of-bag rows give a free validation estimate of <code>0.919</code> without a separate split."],
        [chips([["Single Tree: 0.878", "is-out"], ["Random Forest Test R²: 0.928", "is-done"]]),
         "<b>Conclusion.</b> Averaging 200 decorrelated trees slashes variance and lifts test <code>R²</code> from <code>0.878</code> to <code>0.928</code>."],
    ]);

    /* 9. Bias-Variance Complexity Sweep */
    regSteps("mlc09-complexity-sweep", "Polynomial Degree Sweep on 8 Train / 4 Test Flats", [
        ["lg-act", "evaluating"], ["lg-done", "best balance"], ["lg-out", "overfitting"]
    ], [
        [chips([["Degree 1 (line)", "is-act"], ["Train RMSE: 53.5", "is-cmp"], ["Test RMSE: 123.9", "is-cmp"]]),
         "Degree 1 is simple and rigid — modest bias, steady test error (<code>123.9 EUR</code>)."],
        [chips([["Degree 2", "is-act"], ["Train RMSE: 42.1", "is-cmp"], ["Test RMSE: 120.2", "is-cmp"]]),
         "Degree 2 bends gently, lowering both train and test error."],
        [chips([["Degree 3 (sweet spot)", "is-done"], ["Train RMSE: 26.6", "is-done"], ["Test RMSE: 117.7", "is-done"]]),
         "Degree 3 reaches the lowest test error (<code>117.7 EUR</code>) in this sweep."],
        [chips([["Degree 5", "is-act"], ["Train RMSE: 14.0", "is-cmp"], ["Test RMSE: 132.4", "is-out"]]),
         "Past the sweet spot, the curve wiggles through noise and test RMSE climbs."],
        [chips([["Degree 6 (overfit)", "is-out"], ["Train RMSE: 76.6*", "is-out"], ["Test RMSE: 145.5", "is-out"]]),
         "High-degree polynomials destabilise on tiny samples, pushing test RMSE to <code>145.5 EUR</code>."],
        [chips([["High Bias -> richer model", "is-cmp"], ["High Variance -> data / regularise", "is-done"]]),
         "<b>Conclusion.</b> Always compare train vs validation error to decide whether to add capacity or constrain it."],
    ]);

    /* 10. Metric Trade-off */
    regSteps("mlc10-metric-tradeoff", "Reading Nestly's Confusion Matrix & Precision/Recall", [
        ["lg-done", "correct"], ["lg-out", "missed (FN)"], ["lg-act", "computed metric"]
    ], [
        [cellsHTML(["TN = 25", "FP = 0", "FN = 9", "TP = 6"], { 0: "is-done", 3: "is-done" }),
         "40 test flats: 25 slow flats right (<code>TN</code>), 6 fast flats right (<code>TP</code>)."],
        [cellsHTML(["TN = 25", "FP = 0", "FN = 9", "TP = 6"], { 1: "is-done", 2: "is-out" }),
         "Zero false alarms (<code>FP = 0</code>), but 9 fast-renting flats were missed (<code>FN = 9</code>)."],
        [chips([["Accuracy = (25 + 6) / 40 = 0.775", "is-act"]]),
         "Overall accuracy is <code>77.5%</code> — hides how many fast flats we missed."],
        [chips([["Precision = 6 / (6 + 0) = 1.000", "is-done"]]),
         "Every flat we flagged as fast actually rented fast (<code>Precision = 1.000</code>)."],
        [chips([["Recall = 6 / (6 + 9) = 0.400", "is-out"]]),
         "We only caught 40% of truly fast flats (<code>Recall = 0.400</code>)."],
        [chips([["Precision 1.000", "is-done"], ["Recall 0.400", "is-out"], ["F1 = 0.571", "is-act"]]),
         "<b>Conclusion.</b> F1 (<code>0.571</code>) exposes the precision–recall imbalance that accuracy hid."],
    ]);

    /* 11. Preprocessing Scale & Encode */
    regSteps("mlc11-scale-encode", "Cleaning Nestly's Raw Table: Impute, Scale & One-Hot Encode", [
        ["lg-out", "raw / NaN"], ["lg-act", "transforming"], ["lg-done", "model-ready"]
    ], [
        [cellsHTML(["age: NaN", "heating: NaN", "district: East", "area: 80"], { 0: "is-out", 1: "is-out" }),
         "Raw Nestly row contains missing values (<code>19</code> ages, <code>11</code> heating) and text strings."],
        [cellsHTML(["age: 32.0", "heating: NaN", "district: East", "area: 80"], { 0: "is-act", 1: "is-out" }),
         "<code>SimpleImputer(strategy='median')</code> fills missing age with training median <code>32.0</code>."],
        [cellsHTML(["age: 32.0", "heating: gas", "district: East", "area: 80"], { 0: "is-done", 1: "is-act" }),
         "<code>SimpleImputer(strategy='most_frequent')</code> fills missing heating with <code>'gas'</code>."],
        [cellsHTML(["age: 0.05", "heating: gas", "district: East", "area: 0.21"], { 0: "is-done", 3: "is-act" }),
         "<code>StandardScaler</code> centres numeric columns to mean 0, std 1."],
        [cellsHTML(["Centre:0", "East:1", "North:0", "South:0", "West:0"], { 1: "is-act" }),
         "<code>OneHotEncoder(handle_unknown='ignore')</code> turns 5 districts into 5 binary switches."],
        [cellsHTML(["Clean float matrix", "0 NaNs", "All finite"], { 0: "is-done", 1: "is-done", 2: "is-done" }),
         "<b>Conclusion.</b> Fit every transformer on <code>X_train</code> only, then call <code>transform(X_test)</code>."],
    ]);

    /* 12. Pipeline Execution */
    regSteps("mlc12-pipe-exec", "Pipeline + ColumnTransformer: One fit(), Zero Leakage", [
        ["lg-act", "active stage"], ["lg-done", "complete"]
    ], [
        [flowStage("1. Raw DataFrame enters pipe.fit(X_tr, y_tr)", ["Raw X_tr", "ColumnTransformer", "Num Branch", "Cat Branch", "LinearRegression", "Test R² 0.954"], 0),
         "Pass raw mixed-type DataFrame directly into <code>pipe.fit(X_tr, y_tr)</code>."],
        [flowStage("2. ColumnTransformer routes columns by type", ["Raw X_tr", "ColumnTransformer", "Num Branch", "Cat Branch", "LinearRegression", "Test R² 0.954"], 1),
         "Routes 5 numeric columns to <code>num</code> and 2 categorical columns to <code>cat</code>."],
        [flowStage("3. Numeric branch: Median Impute -> StandardScaler", ["Raw X_tr", "ColumnTransformer", "Num Branch", "Cat Branch", "LinearRegression", "Test R² 0.954"], 2),
         "Fits median and mean/std strictly on training rows."],
        [flowStage("4. Categorical branch: Mode Impute -> OneHotEncoder", ["Raw X_tr", "ColumnTransformer", "Num Branch", "Cat Branch", "LinearRegression", "Test R² 0.954"], 3),
         "Learns categories strictly on training rows with <code>handle_unknown='ignore'</code>."],
        [flowStage("5. Concatenated matrix trains LinearRegression", ["Raw X_tr", "ColumnTransformer", "Num Branch", "Cat Branch", "LinearRegression", "Test R² 0.954"], 4),
         "Estimator fits on the clean 13-column numeric matrix."],
        [flowStage("6. pipe.predict(X_te) runs transform() only", ["Raw X_tr", "ColumnTransformer", "Num Branch", "Cat Branch", "LinearRegression", "Test R² 0.954"], 5),
         "<b>Conclusion.</b> On <code>X_te</code>, the pipeline applies identical training stats and achieves <code>R² = 0.954, RMSE = 70.5 EUR</code>."],
    ]);

    /* 13. 5-Fold CV Rotation */
    regSteps("mlc13-cv-folds", "5-Fold Cross-Validation Rotating Through Nestly Flats", [
        ["lg-act", "validation fold"], ["lg-cmp", "training folds"], ["lg-done", "mean RMSE"]
    ], [
        [cellsHTML(["VAL", "tr", "tr", "tr", "tr"], { 0: "is-active", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp", 4: "is-cmp" }),
         "Fold 1 validates on slice 1 → <code>RMSE = 60.7 EUR</code>."],
        [cellsHTML(["tr", "VAL", "tr", "tr", "tr"], { 0: "is-cmp", 1: "is-active", 2: "is-cmp", 3: "is-cmp", 4: "is-cmp" }),
         "Fold 2 validates on slice 2 → <code>RMSE = 68.8 EUR</code>."],
        [cellsHTML(["tr", "tr", "VAL", "tr", "tr"], { 0: "is-cmp", 1: "is-cmp", 2: "is-active", 3: "is-cmp", 4: "is-cmp" }),
         "Fold 3 validates on slice 3 → <code>RMSE = 71.1 EUR</code>."],
        [cellsHTML(["tr", "tr", "tr", "VAL", "tr"], { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-active", 4: "is-cmp" }),
         "Fold 4 validates on slice 4 → <code>RMSE = 79.6 EUR</code>."],
        [cellsHTML(["tr", "tr", "tr", "tr", "VAL"], { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-cmp", 4: "is-active" }),
         "Fold 5 validates on slice 5 → <code>RMSE = 70.6 EUR</code>."],
        [chips([["Fold RMSEs: 60.7, 68.8, 71.1, 79.6, 70.6", "is-cmp"], ["Mean = 70.2 EUR", "is-done"]]),
         "<b>Conclusion.</b> Averaging all 5 folds gives a stable <code>70.2 EUR</code> estimate instead of trusting one noisy split."],
    ]);

    /* 14. k-Means Iterations */
    regSteps("mlc14-kmeans-iter", "k-Means Assign & Update Loop on 150 Nestly Renters", [
        ["lg-act", "active step"], ["lg-done", "converged"]
    ], [
        [chips([["1. StandardScaler(renters)", "is-act"], ["budget · area · distance", "is-cmp"]]),
         "Scale all three renter columns so budget in euros does not dominate distance in km."],
        [chips([["2. k-means++ init (k=3)", "is-act"], ["3 spread-out centroids", "is-cmp"]]),
         "Place 3 initial centroids far apart to avoid poor local optima."],
        [chips([["3. Assign step", "is-act"], ["150 renters -> nearest centroid", "is-cmp"]]),
         "Every renter joins the cluster of its closest centroid by Euclidean distance."],
        [chips([["4. Update step", "is-act"], ["Centroids -> cluster means", "is-cmp"]]),
         "Recompute each centroid as the mean of its assigned renters."],
        [chips([["5. Repeat until stable", "is-act"], ["Inertia drops -> 22.8", "is-done"]]),
         "Assignments stop changing after a handful of iterations."],
        [chips([["Students", "is-done"], ["Professionals", "is-done"], ["Families", "is-done"], ["Silhouette = 0.747", "is-done"]]),
         "<b>Conclusion.</b> <code>k = 3</code> maximises silhouette (<code>0.747</code>) and cleanly recovers Nestly's three renter groups."],
    ]);

    /* 15. PCA Rotation */
    regSteps("mlc15-pca-rotate", "PCA Compressing 3 Correlated Renter Features into 2 Axes", [
        ["lg-act", "extracting PC"], ["lg-done", "retained variance"], ["lg-out", "dropped axis"]
    ], [
        [chips([["budget_eur", "is-cmp"], ["wanted_area_m2", "is-cmp"], ["max_distance_km", "is-cmp"]]),
         "Start with 3 correlated renter features after <code>StandardScaler</code>."],
        [chips([["Find PC1 (max spread)", "is-act"], ["88.2% variance", "is-done"]]),
         "PC1 rotates along the main diagonal (higher budget + larger area), capturing <code>88.2%</code> of variance."],
        [chips([["Find PC2 (orthogonal to PC1)", "is-act"], ["10.1% variance", "is-done"]]),
         "PC2 is perpendicular to PC1 and captures another <code>10.1%</code>."],
        [chips([["Remaining PC3", "is-out"], ["1.7% variance (drop)", "is-out"]]),
         "PC3 holds only <code>1.7%</code> noise/residual spread — safe to discard."],
        [barsHTML([88, 10, 2], { 0: "is-done", 1: "is-done", 2: "is-out" }),
         "Cumulative variance kept by 2 components: <code>88.2% + 10.1% = 98.3%</code>."],
        [chips([["3D -> 2D compressed", "is-done"], ["98.3% variance preserved", "is-done"]]),
         "<b>Conclusion.</b> PCA removes collinearity and compresses 3 features to 2 while keeping <code>98.3%</code> of total spread."],
    ]);

    /* 16. Regularisation Comparison */
    regSteps("mlc16-reg-alpha", "Regularisation on 56 Polynomial Nestly Features", [
        ["lg-out", "overfit / underfit"], ["lg-act", "shrinking"], ["lg-done", "best generalisation"]
    ], [
        [chips([["56 degree-3 poly features", "is-cmp"], ["160 training flats", "is-cmp"]]),
         "Expanding 5 features to degree-3 creates 56 terms — mostly noise for Nestly."],
        [chips([["OLS (alpha=0)", "is-out"], ["Test RMSE: 87.2 EUR", "is-out"], ["Zeros: 1/56", "is-out"]]),
         "Unregularised OLS keeps almost every noisy term and overfits (<code>87.2 EUR</code>)."],
        [chips([["Ridge L2 (alpha=10)", "is-act"], ["Test RMSE: 78.1 EUR", "is-done"], ["Zeros: 1/56", "is-cmp"]]),
         "Ridge shrinks all 56 weights smoothly, cutting test RMSE to <code>78.1 EUR</code>."],
        [chips([["Lasso L1 (alpha=5)", "is-done"], ["Test RMSE: 70.0 EUR", "is-done"], ["Zeros: 38/56", "is-done"]]),
         "Lasso's L1 penalty zeroes out 38 noise terms and drops test RMSE to <code>70.0 EUR</code>."],
        [chips([["ElasticNet (alpha=5)", "is-out"], ["Test RMSE: 127.5 EUR", "is-out"], ["Too strong!", "is-out"]]),
         "Over-penalising causes underfitting (<code>127.5 EUR</code>) — always tune <code>alpha</code> with CV."],
        [barsHTML([87, 78, 70, 128], { 0: "is-out", 1: "is-cmp", 2: "is-done", 3: "is-out" }),
         "<b>Conclusion.</b> Right-sized L1/L2 regularisation cuts variance dramatically on noisy feature sets."],
    ]);

    /* 17. SVM Boundary */
    regSteps("mlc17-svm-boundary", "SVM Margin & Kernel Choice on Nestly Fast-Rent Classification", [
        ["lg-act", "margin / kernel"], ["lg-done", "best model"], ["lg-out", "too flexible / narrow"]
    ], [
        [chips([["Scale 4 features", "is-act"], ["160 train / 40 test flats", "is-cmp"]]),
         "Always scale features before SVM so margins and RBF distances treat columns fairly."],
        [chips([["Linear SVC (C=1.0)", "is-done"], ["Support vecs: [49, 48]", "is-cmp"], ["Test Acc: 0.800", "is-done"]]),
         "Linear SVM finds the widest flat street and hits <code>0.800</code> test accuracy."],
        [chips([["RBF SVC (C=0.5)", "is-out"], ["Support vecs: [65, 59]", "is-out"], ["Test Acc: 0.650", "is-out"]]),
         "Small-C RBF bends too loosely and needs 124 support vectors (<code>0.650</code>)."],
        [chips([["RBF SVC (C=5.0)", "is-act"], ["Support vecs: [54, 47]", "is-cmp"], ["Test Acc: 0.725", "is-cmp"]]),
         "Raising <code>C</code> tightens the RBF margin and improves accuracy to <code>0.725</code>."],
        [chips([["Large C + Large gamma", "is-out"], ["Memorises islands (overfit)", "is-out"]]),
         "Pushing both <code>C</code> and <code>gamma</code> high wraps tight bubbles around training points."],
        [barsHTML([80, 65, 73], { 0: "is-done", 1: "is-out", 2: "is-cmp" }),
         "<b>Conclusion.</b> Match kernel complexity to the problem: Linear SVM (<code>0.800</code>) beats RBF on Nestly's linear boundary."],
    ]);

    /* 18. Naive Bayes Scoring */
    regSteps("mlc18-nb-scoring", "Multinomial Naive Bayes Classifying a Nestly Scam Listing", [
        ["lg-act", "scoring word"], ["lg-out", "scam clue"], ["lg-done", "decision"]
    ], [
        [chips([["\"Pay\"", ""], ["\"deposit\"", ""], ["\"wire\"", ""], ["\"transfer\"", ""], ["\"post\"", ""]]),
         "CountVectorizer tokenises the incoming listing into word counts."],
        [chips([["Prior P(scam) = 0.50", "is-act"], ["Prior P(genuine) = 0.50", "is-cmp"]]),
         "Start from the training class priors (6 scam, 6 genuine listings)."],
        [chips([["\"wire\"", "is-out"], ["Strong scam likelihood", "is-out"]]),
         "Multiply by <code>P('wire' | scam)</code> with Laplace smoothing <code>alpha = 1.0</code>."],
        [chips([["\"transfer\"", "is-out"], ["\"post\"", "is-out"], ["Multiplied independently", "is-act"]]),
         "Multiply independent likelihoods for <code>'transfer'</code> and <code>'post'</code>."],
        [chips([["Genuine ad -> P(scam)=0.010", "is-done"], ["Scam ad -> P(scam)=1.000", "is-out"]]),
         "Naive Bayes cleanly separates the genuine ad (<code>0.010</code>) from the scam ad (<code>1.000</code>)."],
        [chips([["O(N·p) speed", "is-done"], ["Keep alpha > 0", "is-done"], ["Calibrate probs if needed", "is-cmp"]]),
         "<b>Conclusion.</b> MultinomialNB is a lightning-fast text baseline — just remember its raw probabilities are extreme."],
    ]);

    /* 19. Gradient Boosting Residuals */
    regSteps("mlc19-gbdt-residuals", "HistGradientBoosting Shrinking Residuals Step by Step", [
        ["lg-act", "fitting residuals"], ["lg-done", "early stopped"]
    ], [
        [chips([["Base F_0 = 1066 EUR", "is-cmp"], ["Initial RMSE ~ 320 EUR", "is-out"]]),
         "Start with a single constant prediction equal to the mean training rent."],
        [chips([["Iter 1: Tree 1 fits residuals", "is-act"], ["F_1 = F_0 + 0.05 * T_1", "is-cmp"]]),
         "Shallow tree (<code>max_leaf_nodes=15</code>) predicts the biggest misses, scaled by <code>lr = 0.05</code>."],
        [chips([["Iter 20: smaller residuals", "is-act"], ["RMSE drops fast", "is-cmp"]]),
         "Each tree focuses on flats the earlier ensemble still mispriced."],
        [chips([["Iter 80: fine adjustments", "is-act"], ["Interactions captured", "is-cmp"]]),
         "Histogram binning (<code><= 255</code> buckets) keeps every split fast."],
        [chips([["Iter 159: early_stopping triggers", "is-done"], ["Val loss plateaued", "is-done"]]),
         "<code>early_stopping=True</code> halts at 159 trees before overfitting begins."],
        [chips([["Iterations: 159", "is-done"], ["Test RMSE: 87.9 EUR", "is-done"], ["Test R²: 0.929", "is-done"]]),
         "<b>Conclusion.</b> Small learning rate + shallow leaves + early stopping make GBDTs the workhorse of tabular ML."],
    ]);

    /* 20. Voting vs Stacking */
    regSteps("mlc20-ensemble-blend", "Voting (Equal Average) vs Stacking (Learned Meta-Weights)", [
        ["lg-cmp", "base model"], ["lg-act", "combining"], ["lg-done", "best ensemble"]
    ], [
        [chips([["Ridge (Linear)", "is-cmp"], ["RandomForest", "is-cmp"], ["HistGradBoost", "is-cmp"]]),
         "Build three genuinely diverse base models on Nestly's training flats."],
        [chips([["Voting: (Ridge + RF + HGB) / 3", "is-act"], ["Equal 1/3 weight each", "is-cmp"]]),
         "<code>VotingRegressor</code> averages all three equally → <code>Test RMSE = 78.7 EUR</code>."],
        [chips([["Stacking: 5-fold OOF preds", "is-act"], ["Zero in-sample leakage", "is-done"]]),
         "<code>StackingRegressor(cv=5)</code> collects honest out-of-fold predictions from each base model."],
        [chips([["Meta Ridge fits on 3 OOF cols", "is-act"], ["Sees Ridge is sharpest", "is-cmp"]]),
         "The meta-learner discovers Ridge has the lowest error on Nestly's linear rent rule."],
        [chips([["Meta weights: Ridge high, RF/HGB small", "is-done"]]),
         "Stacking down-weights noisier trees instead of forcing a 1/3 split."],
        [barsHTML([79, 70], { 0: "is-cmp", 1: "is-done" }),
         "<b>Conclusion.</b> Stacking cuts test RMSE from <code>78.7 EUR</code> (Voting) to <code>70.2 EUR</code> by learning optimal weights."],
    ]);

    /* 21. Feature Engineering & TF-IDF */
    regSteps("mlc21-feature-transform", "Turning Raw Listing Text into Weighted TF-IDF Features", [
        ["lg-cmp", "common word (low IDF)"], ["lg-act", "ngram extraction"], ["lg-done", "high-signal term"]
    ], [
        [chips([["\"Pay deposit by wire transfer, keys by post\"", "is-act"]]),
         "Raw Nestly listing text cannot enter a linear model directly."],
        [chips([["Unigrams: pay, deposit, wire, post", "is-cmp"], ["Bigrams: wire transfer, by post", "is-act"]]),
         "<code>ngram_range=(1, 2)</code> preserves multi-word scam phrases and negations."],
        [chips([["min_df=2 filter", "is-act"], ["12 listings -> 44 terms", "is-done"]]),
         "Dropping one-off typos keeps the vocabulary compact (<code>shape = (12, 44)</code>)."],
        [chips([["\"flat\": high doc freq", "is-cmp"], ["IDF weight -> tiny", "is-cmp"]]),
         "Words appearing in almost every ad get down-weighted automatically by IDF."],
        [chips([["\"by post\": rare & scam-only", "is-done"], ["\"wire transfer\": high TF-IDF", "is-done"]]),
         "Rare discriminative phrases receive the largest numeric weights."],
        [chips([["Sparse TF-IDF matrix (12 x 44)", "is-done"], ["Fit inside Pipeline!", "is-done"]]),
         "<b>Conclusion.</b> TF-IDF + bigrams turns raw text into clean numeric features for Logistic Regression or Naive Bayes."],
    ]);

    /* 22. ROC/PR & Threshold Sweep */
    regSteps("mlc22-roc-pr-sweep", "Sweeping Decision Threshold on Nestly Fast-Rent Probabilities", [
        ["lg-out", "too strict"], ["lg-act", "threshold"], ["lg-done", "cost-optimal"]
    ], [
        [chips([["ROC-AUC = 0.936", "is-done"], ["PR-AUC = 0.902", "is-done"]]),
         "Threshold-free ranking is strong — now pick the operating cutoff."],
        [chips([["thr = 0.70 (strict)", "is-out"], ["P = 1.000", "is-done"], ["R = 0.133", "is-out"], ["F1 = 0.235", "is-out"]]),
         "At <code>0.70</code>, we only catch 2 of 15 fast flats (<code>Recall = 0.133</code>)."],
        [chips([["thr = 0.50 (default)", "is-act"], ["P = 1.000", "is-done"], ["R = 0.400", "is-out"], ["F1 = 0.571", "is-cmp"]]),
         "Default <code>0.50</code> still misses 9 of 15 fast flats (<code>Recall = 0.400</code>)."],
        [chips([["thr = 0.30 (tuned)", "is-done"], ["P = 0.722", "is-done"], ["R = 0.867", "is-done"], ["F1 = 0.788", "is-done"]]),
         "Lowering threshold to <code>0.30</code> catches 13 of 15 fast flats and jumps F1 to <code>0.788</code>."],
        [barsHTML([24, 57, 79], { 0: "is-out", 1: "is-cmp", 2: "is-done" }),
         "Same model probabilities — F1 more than triples simply by choosing the right cutoff."],
        [chips([["Tune threshold on Validation", "is-done"], ["Never on Test", "is-out"]]),
         "<b>Conclusion.</b> On imbalanced or asymmetric-cost problems, threshold tuning beats changing algorithms."],
    ]);

    /* 23. Leakage vs Honest CV Splitters */
    regSteps("mlc23-cv-splitters", "Preventing Leakage: Random vs GroupKFold vs TimeSeriesSplit", [
        ["lg-out", "leakage trap"], ["lg-act", "honest splitter"], ["lg-done", "verified"]
    ], [
        [chips([["Trap 1: Scale before split", "is-out"], ["Test mean leaks into Train", "is-out"]]),
         "Fitting a scaler on all 200 flats leaks test statistics into training."],
        [chips([["Fix 1: Put scaler in Pipeline", "is-done"], ["Refits inside every fold", "is-done"]]),
         "A <code>Pipeline</code> eliminates preprocessing leakage automatically."],
        [chips([["Trap 2: Post-publish columns", "is-out"], ["days_to_first_inquiry", "is-out"]]),
         "Any column recorded <i>after</i> publish time is target leakage — delete it."],
        [chips([["Trap 3: Repeated landlords", "is-out"], ["Random KFold splits landlord", "is-out"]]),
         "If one landlord owns 5 flats, random splits let the model memorise that landlord."],
        [chips([["Fix 3: GroupKFold(n_splits=5)", "is-act"], ["Mean RMSE = 75.6 EUR", "is-done"]]),
         "<code>GroupKFold</code> keeps all 5 flats of each landlord strictly on one side of every fold."],
        [chips([["Chronological data -> TimeSeriesSplit", "is-done"], ["Honest offline score", "is-done"]]),
         "<b>Conclusion.</b> Match your CV splitter to production reality so offline scores don't collapse after launch."],
    ]);

    /* 24. Calibration & SHAP */
    regSteps("mlc24-perm-shap", "Probability Calibration & Feature Attribution on Nestly", [
        ["lg-act", "evaluating"], ["lg-done", "improved / top driver"], ["lg-cmp", "collinear"]
    ], [
        [chips([["Raw Logistic Brier: 0.141", "is-cmp"], ["Calibrated (sigmoid): 0.132", "is-done"]]),
         "<code>CalibratedClassifierCV(method='sigmoid')</code> trims Brier score from <code>0.141</code> to <code>0.132</code>."],
        [chips([["Shuffle area_m2 on Test", "is-act"], ["Score drop = 1.594", "is-done"]]),
         "Permutation importance shuffles <code>area_m2</code> → huge drop proves it is the #1 driver."],
        [chips([["Shuffle distance_km", "is-act"], ["Score drop = 0.103", "is-done"]]),
         "Shuffling <code>distance_km</code> causes the second-largest drop (<code>0.103</code>)."],
        [chips([["Shuffle rooms", "is-cmp"], ["Score drop = 0.001", "is-cmp"]]),
         "<code>rooms</code> looks tiny (<code>0.001</code>) because collinear <code>area_m2</code> still supplies size."],
        [chips([["SHAP local receipt", "is-act"], ["1066 + 180 + 68 - 75 = 1239 EUR", "is-done"]]),
         "SHAP breaks down one single flat's rent into exact additive feature shifts."],
        [chips([["Calibration -> trustworthy probs", "is-done"], ["SHAP -> auditable reasons", "is-done"]]),
         "<b>Conclusion.</b> Combine calibration with permutation/SHAP explanations — and remember explanations are correlational, not causal."],
    ]);

    /* 25. Isolation Forest Splits */
    regSteps("mlc25-isolation-splits", "Isolation Forest: Outliers Get Isolated in Far Fewer Random Splits", [
        ["lg-act", "random split"], ["lg-out", "anomaly (-1)"], ["lg-done", "inlier (+1)"]
    ], [
        [chips([["150 Nestly renters + weird listing", "is-cmp"], ["Normal cluster vs stray outlier", "is-act"]]),
         "Isolation Forest draws random axis-aligned cuts without needing any fraud labels."],
        [chips([["Split 1: budget > 2500?", "is-act"], ["Outlier separates early!", "is-out"]]),
         "The bizarre outlier sits far from dense groups, so the first cut already narrows it down."],
        [chips([["Split 2: area < 25?", "is-act"], ["Outlier isolated in 2 splits!", "is-out"]]),
         "Only 2 random splits isolate the anomaly — very short path length."],
        [chips([["Normal renter in dense cluster", "is-cmp"], ["Needs 6–8 splits to isolate", "is-done"]]),
         "Dense normal points take many cuts to separate from their neighbours."],
        [chips([["DBSCAN: 3 clusters, 0 noise", "is-done"], ["GMM BIC: 373.6", "is-cmp"], ["IsoForest: 8 outliers (-1)", "is-out"]]),
         "At <code>contamination=0.05</code>, Isolation Forest flags the 8 most anomalous rows as <code>-1</code>."],
        [chips([["Inlier -> +1", "is-done"], ["Outlier -> -1", "is-out"]]),
         "<b>Conclusion.</b> Short average tree path length flags anomalies fast with zero labels required."],
    ]);

    /* 26. Time Series Expanding Window */
    regSteps("mlc26-ts-window", "Expanding-Window TimeSeriesSplit on 48 Months of Nestly Demand", [
        ["lg-cmp", "past train"], ["lg-act", "future val"], ["lg-done", "beats naive"]
    ], [
        [chips([["Seasonal naive (lag12)", "is-out"], ["RMSE = 114.8 requests", "is-out"]]),
         "Predicting last year's same month misses the <code>+9/month</code> upward trend (<code>114.8</code> RMSE)."],
        [chips([["Build safe lags", "is-act"], ["lag1 · lag12 · shift(1).rolling(3)", "is-done"]]),
         "<code>.shift(1)</code> guarantees rolling averages only look strictly backward."],
        [cellsHTML(["Train m1-18", "Val m19-27", "unused", "unused"], { 0: "is-cmp", 1: "is-active", 2: "is-dim", 3: "is-dim" }),
         "Split 1 trains on early months, tests on future → <code>RMSE = 51.0</code>."],
        [cellsHTML(["Train m1-27", "Val m28-36", "unused"], { 0: "is-cmp", 1: "is-active", 2: "is-dim" }),
         "Split 2 expands the training window forward → <code>RMSE = 55.1</code>."],
        [cellsHTML(["Train m1-36", "Val m37-48"], { 0: "is-cmp", 1: "is-active" }),
         "Split 3 tests on the final year → <code>RMSE = 34.7</code>."],
        [barsHTML([115, 51, 55, 35], { 0: "is-out", 1: "is-done", 2: "is-done", 3: "is-done" }),
         "<b>Conclusion.</b> Lag + shifted rolling features cut RMSE by more than half vs seasonal naive on honest chronological splits."],
    ]);

    /* 27. Forward Pass & Backpropagation */
    regSteps("mlc27-forward-backprop", "MLP Training Step: Forward Pass -> Loss -> Backprop -> Adam", [
        ["lg-act", "active phase"], ["lg-done", "updated"], ["lg-out", "loss signal"]
    ], [
        [flowStage("1. Input layer receives 4 scaled Nestly features", ["Input (4)", "Hidden 1 (16, ReLU)", "Hidden 2 (8, ReLU)", "Sigmoid Out", "Log Loss", "Backprop + Adam"], 0),
         "Standardised features enter the network."],
        [flowStage("2. Hidden Layer 1 computes ReLU(W1·x + b1)", ["Input (4)", "Hidden 1 (16, ReLU)", "Hidden 2 (8, ReLU)", "Sigmoid Out", "Log Loss", "Backprop + Adam"], 1),
         "ReLU zeroes negative activations, introducing essential non-linearity."],
        [flowStage("3. Hidden Layer 2 builds higher-level combinations", ["Input (4)", "Hidden 1 (16, ReLU)", "Hidden 2 (8, ReLU)", "Sigmoid Out", "Log Loss", "Backprop + Adam"], 2),
         "Second hidden layer combines patterns learned by Layer 1."],
        [flowStage("4. Output Sigmoid produces P(rented_in_7_days = 1)", ["Input (4)", "Hidden 1 (16, ReLU)", "Hidden 2 (8, ReLU)", "Sigmoid Out", "Log Loss", "Backprop + Adam"], 3),
         "Forward pass yields a probability between 0 and 1."],
        [flowStage("5. Binary Cross-Entropy scores the miss", ["Input (4)", "Hidden 1 (16, ReLU)", "Hidden 2 (8, ReLU)", "Sigmoid Out", "Log Loss", "Backprop + Adam"], 4, true, 4),
         "Loss measures how far the predicted probability is from the true label."],
        [flowStage("6. Backprop sends chain-rule gradients backward; Adam updates W", ["Input (4)", "Hidden 1 (16, ReLU)", "Hidden 2 (8, ReLU)", "Sigmoid Out", "Log Loss", "Backprop + Adam"], 5),
         "<b>Conclusion.</b> Repeating forward + backprop + Adam reaches <code>0.775</code> test accuracy on Nestly's fast-rent task."],
    ]);

    /* 28. Conv1D & Self-Attention */
    regSteps("mlc28-attention-conv", "How Convolutions and Self-Attention Process Structured Data", [
        ["lg-act", "active window / query"], ["lg-done", "computed output"], ["lg-cmp", "weights"]
    ], [
        [cellsHTML(["1.0", "2.0", "4.0", "3.0", "1.0"], { 0: "is-active", 1: "is-active", 2: "is-active" }),
         "1D Conv window 1: kernel <code>[0.25, 0.5, 0.25]</code> over <code>[1, 2, 4] -> 2.25</code>."],
        [cellsHTML(["1.0", "2.0", "4.0", "3.0", "1.0"], { 1: "is-active", 2: "is-active", 3: "is-active" }),
         "Window slides right over <code>[2, 4, 3] -> 3.25</code> using the exact same shared weights."],
        [cellsHTML(["2.25", "3.25", "2.75"], { 0: "is-done", 1: "is-done", 2: "is-done" }),
         "Full 1D convolution output: <code>[2.25, 3.25, 2.75]</code> — local pattern detector."],
        [chips([["Self-Attention: Q·K^T / sqrt(d_k)", "is-act"], ["All tokens compare in parallel", "is-cmp"]]),
         "Transformers score every query token against every key token simultaneously."],
        [chips([["Token-0 weights: [0.587, 0.413]", "is-act"], ["Softmax sums to 1.0", "is-cmp"]]),
         "Softmax turns similarity scores into attention weights over the value vectors."],
        [chips([["Attention out = [5.87, 8.25]", "is-done"], ["CNNs -> images · Transformers -> text", "is-done"]]),
         "<b>Conclusion.</b> Match inductive bias to modality and start from pretrained backbones via transfer learning."],
    ]);

    /* 29. MLOps Persistence & Drift Monitor */
    regSteps("mlc29-drift-monitor", "Shipping & Monitoring Nestly's Rent Pipeline in Production", [
        ["lg-done", "healthy"], ["lg-act", "checking"], ["lg-out", "drift alert"]
    ], [
        [flowStage("1. Save complete Pipeline (4.3 KB)", ["Save Pipeline", "Reload + Verify", "Serve Traffic", "KS Drift Check", "Alert Fired", "Retrain v2"], 0),
         "Persist preprocessing + model together (<code>skops</code> / ONNX / <code>joblib</code>)."],
        [flowStage("2. Verify reloaded predictions match exactly", ["Save Pipeline", "Reload + Verify", "Serve Traffic", "KS Drift Check", "Alert Fired", "Retrain v2"], 1),
         "Smoke test confirms <code>np.allclose == True</code> and pinned scikit-learn <code>1.10.0</code>."],
        [flowStage("3. Serve live flats with schema validation", ["Save Pipeline", "Reload + Verify", "Serve Traffic", "KS Drift Check", "Alert Fired", "Retrain v2"], 2),
         "Reject unexpected types/nulls before they silently corrupt predictions."],
        [flowStage("4. Weekly KS test compares live area_m2 vs training", ["Save Pipeline", "Reload + Verify", "Serve Traffic", "KS Drift Check", "Alert Fired", "Retrain v2"], 3),
         "Nestly expands into a suburb of larger flats (+25 m² shift)."],
        [flowStage("5. Drift alert: KS = 0.388, p = 0.0001", ["Save Pipeline", "Reload + Verify", "Serve Traffic", "KS Drift Check", "Alert Fired", "Retrain v2"], 4, true, 4),
         "<code>p = 0.0001</code> triggers a data-drift alert and subgroup slice audit."],
        [flowStage("6. Retrain & shadow-test v2 on fresh labelled flats", ["Save Pipeline", "Reload + Verify", "Serve Traffic", "KS Drift Check", "Alert Fired", "Retrain v2"], 5),
         "<b>Conclusion.</b> Shipping is day one — continuous drift monitoring and scheduled retraining keep accuracy alive."],
    ]);
});
