<!--
Source: machine-learning-crash-course.html
Title: Machine Learning Crash Course | TechToday
Description: Machine Learning crash course in 30 topics: Basic covers the ML mental model, splits, linear and logistic regression, gradient descent, k-NN, trees, random forests, overfitting, metrics, preprocessing, pipelines, cross-validation, k-means and PCA; Advanced covers regularisation, SVMs, Naive Bayes, gradient boosting, stacking, feature engineering, TF-IDF, imbalanced data, leakage, calibration, SHAP, DBSCAN/GMMs/anomalies, time series, neural networks, CNNs/RNNs/Transformers, MLOps and a complete cheat sheet.
Theme-color: #0b0d10
Stylesheets: machine-learning-study.css, ../../site-header.css
Scripts: machine-learning-crash-diagrams.js, machine-learning-crash-viz.js, machine-learning-study.js
Back-href: machine-learning-courses.html
Back-label: Machine Learning Courses
Footer: Machine Learning Crash Course
-->

Navigation: [TechToday](../../index.html) · [← Machine Learning Courses](machine-learning-courses.html)

<a id="machine-learning-crash-course"></a>

# Machine Learning

Updated on 31 Dec 2026

Machine learning lets a program learn a prediction rule from examples instead of being hand-coded. This crash course covers the entire subject quickly in **30 topics** — **15 Basic** for everyday mental models, core algorithms, honest evaluation, preprocessing, pipelines, tuning, clustering and PCA, and **15 Advanced** for regularisation, SVMs, Naive Bayes, gradient boosting, ensembling, feature engineering, text, imbalanced data, leakage, calibration, interpretability, density clustering, anomaly detection, time series, neural networks, deep architectures, MLOps and a complete cheat sheet — built around one running example, **Nestly**, a flat-rental site predicting fair rents (`rent_eur`) and 7-day bookings (`rented_in_7_days`), tested on Python 3.12, scikit-learn 1.10, NumPy 2.6 and pandas 3.1. Want full derivations, extra algorithms and a deep case study? Pair any topic with the full [Machine Learning Course](machine-learning-course.html).

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

*Unit 1 — The Big Picture, Data & Linear Models*

1. [Machine Learning in One Picture](#1-ml-in-one-picture)
2. [Data, Features & Train/Validation/Test Splits](#2-data-and-splits)
3. [Linear Regression & Least Squares](#3-linear-regression)
4. [Loss Functions & Gradient Descent](#4-gradient-descent)
5. [Logistic Regression & Classification](#5-logistic-regression)

*Unit 2 — Core Model Families & Generalisation*

6. [k-Nearest Neighbours & Distance Models](#6-knn)
7. [Decision Trees](#7-decision-trees)
8. [Random Forests & Bagging](#8-random-forests)
9. [Overfitting, Underfitting & the Bias–Variance Trade-off](#9-overfitting-bias-variance)

*Unit 3 — Evaluation, Preprocessing, Pipelines & First Unsupervised Models*

10. [Regression & Classification Metrics](#10-evaluation-metrics)
11. [Preprocessing: Scaling, Encoding & Missing Values](#11-preprocessing)
12. [Pipelines & ColumnTransformer](#12-pipelines)
13. [Cross-Validation & Hyper-Parameter Tuning](#13-cv-and-tuning)
14. [Clustering with k-Means](#14-kmeans)
15. [Dimensionality Reduction with PCA](#15-pca)

**Advanced**

*Unit 4 — Regularisation, Margins, Probabilistic Models & Boosting*

16. [Regularisation: Ridge, Lasso & Elastic Net](#16-regularisation)
17. [Support Vector Machines & the Kernel Trick](#17-svm-kernels)
18. [Naive Bayes & Probabilistic Models](#18-naive-bayes)
19. [Gradient Boosting, HistGradientBoosting, XGBoost & LightGBM](#19-gradient-boosting)
20. [Ensembling Beyond Boosting: Voting & Stacking](#20-stacking-voting)

*Unit 5 — Features, Imbalance, Leakage, Calibration & Interpretability*

21. [Feature Engineering, Text (TF-IDF) & Feature Selection](#21-feature-engineering-text)
22. [Imbalanced Data, ROC/PR Curves & Threshold Tuning](#22-imbalanced-roc-thresholds)
23. [Data Leakage & Honest Validation (Groups & Time)](#23-leakage-and-cv)
24. [Probability Calibration & Model Interpretation (SHAP)](#24-calibration-shap)

*Unit 6 — Advanced Unsupervised, Time Series, Deep Learning, MLOps & Cheat Sheet*

25. [Density Clustering (DBSCAN/HDBSCAN), GMMs & Anomaly Detection](#25-clustering-anomaly)
26. [Time Series Forecasting with ML](#26-time-series)
27. [Neural Networks & Backpropagation](#27-neural-networks-backprop)
28. [Deep Learning Architectures: CNNs, RNNs & Transformers](#28-deep-architectures)
29. [Shipping Models & MLOps: Persistence, Drift & Fairness](#29-mlops-production)
30. [Cheat Sheet](#30-cheat-sheet)

---

<a id="basic"></a>

## Basic

The everyday foundation: how models learn from tables of examples, the five core supervised algorithms, the bias–variance trade-off, honest metrics, leak-free preprocessing pipelines, cross-validation, and your first two unsupervised methods.

<a id="unit-1"></a>

## Unit 1 — The Big Picture, Data & Linear Models

Where it fits: the end-to-end map of machine learning, how to split data so your score is honest, and the two linear workhorses (linear and logistic regression) trained by least squares and gradient descent.

---

<a id="1-ml-in-one-picture"></a>

## 1. Machine Learning in One Picture

### Theory

- **Core loop** `Data (X, y) -> fit() -> Model -> predict(X_new)` <!-- great -->
- **Three paradigms** `Supervised · Unsupervised · Reinforcement` <!-- good -->
- **Tested on** `Python 3.12 · scikit-learn 1.10 · NumPy 2.6 · pandas 3.1` <!-- ok -->

In traditional software you write explicit rules and feed them data to get answers. In **machine learning (ML)** you feed historical data and known answers to a **learning algorithm**, which adjusts internal numbers (**parameters**) to discover the rule for you.

1. **Supervised learning** uses labelled pairs `(X, y)` where `X` is the table of **features** (columns like `area_m2`, `distance_km`) and `y` is the **target**. Predicting a number (`rent_eur`) is **regression**; predicting a category (`rented_in_7_days`: 0 or 1) is **classification**.
2. **Unsupervised learning** receives only `X` with no target `y` — it discovers hidden structure such as groups (**clustering**), compact axes (**dimensionality reduction**), or rare outliers (**anomaly detection**).
3. **Reinforcement learning** learns a sequence of actions by trial and error against an environment that returns rewards.
4. **Parameters vs hyper-parameters**: parameters (`coef_`, `intercept_`) are learned during `fit()`; hyper-parameters (`max_depth`, `alpha`) are settings you choose before training.

#### The End-to-End ML Lifecycle

Every real ML system follows five stages on **Nestly** (our running flat-rental example): collect and split data → clean and engineer features inside a pipeline → train and tune candidate models via cross-validation → evaluate once on a locked test set → ship, monitor for drift, and retrain.

> **Diagram:** `mlc01-one-picture` — Machine Learning in One Picture. Raw flats data → split & preprocess → train (`fit`) → evaluate honestly → deploy (`predict`) & monitor drift.

> **Analogy** 🎬
>
> **Picture it — training a new estate agent**
>
> Instead of handing a new agent a rigid pricing formula, you show her 200 past Nestly flats with their actual rents. She builds an intuition (the **model**), and when a brand-new 80 m² flat arrives, she estimates its rent (**inference**). Only the learned intuition moves from training to production.

> **Interactive animation:** `mlc01-fit-predict`

```python
from sklearn.linear_model import LinearRegression
import pandas as pd
from nestly import SMALL  # 8 Nestly flats (area_m2, rooms, distance_km, rent_eur)

X = SMALL[["area_m2"]]    # 2D feature table
y = SMALL["rent_eur"]     # 1D target series

model = LinearRegression().fit(X, y)
print(X.shape, y.shape)                                  # (8, 1) (8,)
print(f"{model.intercept_:.1f}", model.coef_.round(2))   # 419.0 [9.21]
print(model.predict(pd.DataFrame({"area_m2": [80]})).round(1))  # [1156.1]
```

- **Strength — Handles messy, multi-factor rules.** Excels when dozens of noisy signals interact and hand-written `if` statements break down.
- **Weakness — Needs representative, fresh data.** ML produces estimates, not exact guarantees; if the rental market shifts, old patterns go stale.

> **Warning**
>
> Never reach for ML when a deterministic rule already exists (for example, computing a 3-month security deposit as `3 * rent_eur`). ML adds data pipelines, approximation error and monitoring cost.

Go deeper: [What Machine Learning Is](machine-learning-course.html#1-what-is-ml) in the full course.

### Questions

1. Picking the right ML paradigm for four Nestly features

```text
Nestly wants to build four features:
(a) Estimate monthly rent in euros from flat attributes.
(b) Predict whether a flat rents within 7 days (yes/no).
(c) Group 150 renters into natural segments with no existing labels.
(d) Compute the landlord's 5% platform fee from the agreed rent.
Which paradigm fits each feature, and which should NOT use ML?
```

#### 1. Match Task Output to Paradigm **Rule of thumb**

Look at whether an exact rule exists first, then whether labelled targets `y` exist, then whether `y` is continuous or discrete.

1. **(a) Supervised regression**: `y = rent_eur` is a continuous number.
2. **(b) Supervised binary classification**: `y = rented_in_7_days` is a discrete class (`0` or `1`).
3. **(c) Unsupervised clustering**: no labels exist; k-Means or DBSCAN discovers segments from `X`.
4. **(d) Plain code, not ML**: `fee = 0.05 * rent_eur` is an exact business rule.

---

<a id="2-data-and-splits"></a>

## 2. Data, Features & Train/Validation/Test Splits

### Theory

- **Core rule** `Split BEFORE looking at or transforming data` <!-- great -->
- **Three buckets** `Train (fit) · Validation (tune) · Test (final exam)` <!-- great -->
- **Classification default** `stratify=y` <!-- good -->

A model that memorises its training flats can score 100% on them and still fail on tomorrow's listings. To measure **generalisation** (performance on unseen data), you split your dataset before training or preprocessing anything.

1. **Training set (~60–80%)**: the only rows allowed to update model parameters and preprocessing statistics.
2. **Validation set (~10–20%, or k-fold CV)**: used repeatedly to compare models, tune hyper-parameters and pick thresholds.
3. **Test set (~10–20%)**: locked in a vault until the very end and evaluated **once** to report an unbiased score.
4. **Stratified splitting (`stratify=y`)**: for classification, keeps the exact class ratio (for example, 37% fast-renting flats) identical in both train and test.

#### When Random Splits Lie

Random `train_test_split` assumes rows are independent and identically distributed (i.i.d.). If one landlord lists five flats, random splitting puts some in train and some in test (**group leakage**); if data is ordered in time, random splitting lets the future leak into the past ([topic 23](#23-leakage-and-cv)).

> **Diagram:** `mlc02-three-way-split` — Lock the Test Set Before Any Tuning. 200 Nestly flats split into 60% train (fit), 20% validation (tune), and 20% locked test (one final check).

> **Analogy** 🎬
>
> **Picture it — textbook, mock exam and final exam**
>
> The training set is the textbook you study from, the validation set is the mock exams you use to adjust your study plan, and the test set is the sealed final exam. Studying the final exam makes your grade meaningless.

> **Interactive animation:** `mlc02-split-flow`

```python
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()  # 200 Nestly flats
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rented_in_7_days"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42
)
print(X_train.shape, X_test.shape)  # (160, 5) (40, 5)
print(round(y.mean(), 3), round(y_train.mean(), 3), round(y_test.mean(), 3))  # 0.37 0.369 0.375
```

- **Strength — Honest feedback loop.** Gives you a reliable signal of how the model will behave on unseen listings.
- **Weakness — Shrinks training data.** On tiny datasets, a single holdout split is noisy — use cross-validation ([topic 13](#13-cv-and-tuning)).

> **Warning**
>
> Repeatedly tweaking features or models to improve your **test** score turns the test set into a validation set and silently inflates your reported accuracy.

Go deeper: [Data, Features & the Train/Test Split](machine-learning-course.html#3-data-and-splits) in the full course.

### Questions

1. Why did a stratified split matter on Nestly's `rented_in_7_days` target?

```text
In load_flats(), 37% of flats rent within 7 days. On a 200-row dataset, an unstratified 80/20 split can randomly land 25% positives in test and 40% in train.
```

#### 1. Compare Unstratified vs Stratified Split **Consistent class balance**

Passing `stratify=y` guarantees each split mirrors the population class ratio (`0.369` train vs `0.375` test), making classification metrics comparable across runs.

```python
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "distance_km"]]
y = flats["rented_in_7_days"]

_, _, _, y_te_plain = train_test_split(X, y, test_size=0.2, random_state=1)
_, _, _, y_te_strat = train_test_split(X, y, test_size=0.2, stratify=y, random_state=1)
print("Full:", round(y.mean(), 3), "Plain test:", round(y_te_plain.mean(), 3), "Strat test:", round(y_te_strat.mean(), 3))
# Full: 0.37 Plain test: 0.425 Strat test: 0.375
```

---

<a id="3-linear-regression"></a>

## 3. Linear Regression & Least Squares

### Theory

- **Formula** `y_hat = w_0 + w_1*x_1 + ... + w_p*x_p` <!-- great -->
- **Objective** `Minimise sum of squared residuals (OLS)` <!-- good -->
- **Solver** `SVD / QR (LinearRegression)` <!-- ok -->

**Linear regression** predicts a number as a weighted sum of the input features plus a baseline **intercept** `w_0`. Each weight `w_j` tells you how much the predicted rent changes when feature `j` increases by one unit, holding all other features fixed.

1. **Residual**: for flat `i`, the miss is `e_i = y_i - y_hat_i`.
2. **Ordinary Least Squares (OLS)** chooses weights `w` to minimise the sum of squared residuals $\sum_i (y_i - \hat{y}_i)^2$. Squaring penalises large misses heavily and yields a smooth, bowl-shaped (**convex**) objective with a single global minimum.
3. **Closed-form solution**: mathematically $\hat{w} = (X^\top X)^{-1} X^\top y$ (the **normal equation**), though `scikit-learn` uses **SVD** (`scipy.linalg.lstsq`), which stays numerically stable even when features are nearly collinear.

#### Interpreting Weights Safely

On Nestly, `area_m2` gets `+9.53 EUR/m²`, `distance_km` gets `-24.75 EUR/km`, and `has_balcony` gets `+68.33 EUR`. Raw weights depend on each column's units, so compare magnitudes only after scaling features — and watch out for **multicollinearity** (for example, `area_m2` and `rooms` move together), which makes individual weights unstable even when overall predictions stay accurate.

> **Diagram:** `mlc03-ols-residuals` — Least Squares Minimises the Squared Vertical Misses. Fitted line `419.0 + 9.21 * area_m2` through Nestly's 8 flats with vertical residual segments highlighted.

> **Analogy** 🎬
>
> **Picture it — a rigid rod held by vertical springs**
>
> Imagine each data point attached to a stiff metal rod by a vertical spring. When you let go, the rod settles at the angle and height that minimises total spring energy (sum of squared vertical distances).

> **Interactive animation:** `mlc03-line-fit`

```python
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rent_eur"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)

lr = LinearRegression().fit(X_tr, y_tr)
print("Intercept:", round(lr.intercept_, 1))  # Intercept: 470.1
print({c: round(float(v), 2) for c, v in zip(X.columns, lr.coef_)})
# {'area_m2': 9.53, 'rooms': 7.62, 'distance_km': -24.75, 'age_years': -1.72, 'has_balcony': 68.33}
print("R2 train/test:", round(lr.score(X_tr, y_tr), 3), round(lr.score(X_te, y_te), 3))
# R2 train/test: 0.956 0.957
```

- **Strength — Fast, transparent baseline.** Trains in milliseconds, extrapolates smoothly, and every weight has a clear unit meaning.
- **Weakness — Assumes a straight-line relationship and is sensitive to outliers.** A single extreme rent outlier pulls the whole line because errors are squared.

> **Tip**
>
> Always fit a simple linear model first as your benchmark. If a complex tree ensemble barely beats it, keep the simpler model.

Go deeper: [Linear Regression](machine-learning-course.html#4-linear-regression) in the full course.

### Questions

1. Predicting a flat's rent by hand from learned weights

```text
Using the fitted Nestly model above (intercept 470.1; area_m2 +9.53, rooms +7.62, distance_km -24.75, age_years -1.72, has_balcony +68.33), estimate the rent of a 60 m², 2-room flat, 4.0 km from the centre, 10 years old, with a balcony.
```

#### 1. Dot Product + Intercept **O(p) inference**

Multiply each feature value by its weight and add the intercept:

```text
470.1 + 9.53(60) + 7.62(2) - 24.75(4.0) - 1.72(10) + 68.33(1)
= 470.1 + 571.8 + 15.24 - 99.0 - 17.2 + 68.33 = 1009.3 EUR
```

---

<a id="4-gradient-descent"></a>

## 4. Loss Functions & Gradient Descent

### Theory

- **Update rule** `w <- w - eta * grad(L)` <!-- great -->
- **Key hyper-parameter** `Learning rate (eta)` <!-- good -->
- **Variants** `Batch · Mini-batch · Stochastic (SGD)` <!-- ok -->

Closed-form formulas like OLS do not exist for logistic regression, neural networks, or million-row datasets. Instead, most ML algorithms minimise a **loss function** $L(w)$ (which scores how bad the current parameters are) by taking repeated downhill steps called **gradient descent**.

1. **Compute the gradient** $\nabla L(w)$: the vector of partial derivatives pointing in the direction of steepest *ascent*.
2. **Step downhill**: subtract $\eta \cdot \nabla L(w)$, where $\eta$ is the **learning rate** (step size).
3. **Repeat** until the loss stops decreasing or you hit `max_iter`.
4. **Batch vs mini-batch vs SGD**: **batch GD** uses every row per step (exact, slow on big data); **stochastic GD (SGD)** uses 1 row (fast, noisy); **mini-batch GD** uses 32–256 rows (the practical sweet spot for GPUs and large datasets).

#### Why Learning Rate and Feature Scaling Matter

If $\eta$ is too small, training crawls; if $\eta$ is too large, updates overshoot the valley and diverge to `inf`/`NaN`. If one feature spans `0..1` and another spans `0..1000`, the loss bowl becomes a narrow canyon and gradient descent zig-zags — scaling features to similar ranges turns the canyon into a round bowl.

> **Diagram:** `mlc04-gradient-descent` — Learning Rate Controls Convergence vs Divergence. Left: well-tuned `eta` walks smoothly to the valley floor; right: oversized `eta` bounces up the walls and explodes.

> **Analogy** 🎬
>
> **Picture it — walking down a foggy hill**
>
> You cannot see the bottom of the valley, so you feel the slope under your boots (the **gradient**) and take a stride of length `eta` downhill. Too tiny a stride takes all day; too huge a stride leaps across the valley onto the opposite slope.

> **Interactive animation:** `mlc04-gd-steps`

```python
import numpy as np
from nestly import SMALL

x = SMALL["area_m2"].to_numpy(dtype=float)
y = SMALL["rent_eur"].to_numpy(dtype=float)
x_norm = (x - x.mean()) / x.std()  # scale so gradient descent converges cleanly

w, b, lr = 0.0, 0.0, 0.2
for step in range(1, 21):
    err = (w * x_norm + b) - y
    w -= lr * (2 / len(x_norm)) * np.dot(err, x_norm)
    b -= lr * (2 / len(x_norm)) * err.sum()
    if step in (1, 5, 20):
        print(f"step {step:2d}: w={w:.1f} b={b:.1f} rmse={np.sqrt(np.mean(err ** 2)):.1f}")
# step  1: w=103.5 b=426.5 rmse=1100.9
# step  5: w=238.7 b=983.3 rmse=168.3
# step 20: w=258.8 b=1066.2 rmse=90.1
```

- **Strength — Scales to millions of rows and any differentiable model.** Powers logistic regression (`SGDClassifier`), linear models on streaming data, and all deep learning.
- **Weakness — Sensitive to learning rate, feature scale and non-convexity.** Deep networks have many valleys, so optimisers like Adam add momentum and adaptive step sizes ([topic 27](#27-neural-networks-backprop)).

> **Warning**
>
> If your training loss suddenly prints `nan` or climbs every iteration, lower the learning rate (often by 10x) and verify that inputs are scaled.

Go deeper: [Loss Functions & Gradient Descent](machine-learning-course.html#5-gradient-descent) in the full course.

### Questions

1. What happens when we run gradient descent on unscaled `area_m2` with the same learning rate `0.2`?

```text
In the example above, area_m2 ranges from 30 to 120. Without standardising x, the squared gradient is roughly 5000x larger.
```

#### 1. Unscaled vs Scaled Gradient Step **Divergence demo**

With `lr = 0.2` on raw `area_m2`, the very first update overshoots wildly (`w` jumps past `10^4`) and overflows within a few steps; standardising keeps the gradient bounded.

```python
import numpy as np
from nestly import SMALL

x = SMALL["area_m2"].to_numpy(dtype=float)
y = SMALL["rent_eur"].to_numpy(dtype=float)
w, b, lr = 0.0, 0.0, 0.2
for step in range(1, 4):
    err = (w * x + b) - y
    w -= lr * (2 / len(x)) * np.dot(err, x)
    b -= lr * (2 / len(x)) * err.sum()
    print(f"step {step}: rmse={np.sqrt(np.mean(err ** 2)):.1e}")
# step 1: rmse=1.1e+03
# step 2: rmse=2.5e+06
# step 3: rmse=5.8e+09
```

---

<a id="5-logistic-regression"></a>

## 5. Logistic Regression & Classification

### Theory

- **Link function** `p = 1 / (1 + exp(-z))` <!-- great -->
- **Loss** `Binary cross-entropy (log loss)` <!-- good -->
- **Default penalty** `L2 regularisation (C = 1.0)` <!-- ok -->

Despite its name, **logistic regression** is a **classification** algorithm. It computes a linear score $z = w_0 + w^\top x$ (the **log-odds**) and squeezes it through the **sigmoid** function $\sigma(z) = \frac{1}{1 + e^{-z}}$ into a probability between `0` and `1`.

1. **Decision boundary**: by default, predict class `1` when $p \ge 0.5$ (equivalently $z \ge 0$), which forms a straight line (or hyperplane) in feature space. You can move the threshold up or down when false positives and false negatives carry different costs ([topic 22](#22-imbalanced-roc-thresholds)).
2. **Log loss (cross-entropy)**: instead of squared error, training minimises $-\frac{1}{n}\sum [y_i \log p_i + (1 - y_i)\log(1 - p_i)]$. Being confidently wrong ($p = 0.01$ when $y = 1$) incurs a huge penalty.
3. **Regularisation built in**: scikit-learn's `LogisticRegression` applies L2 regularisation by default, controlled by `C` (inverse strength: **smaller `C` = stronger regularisation**).
4. **Multiclass**: for $K > 2$ classes, **softmax** (multinomial logistic regression) produces $K$ probabilities that sum to `1`.

#### Why Linear Regression Fails for Classification

A straight line can output `-0.4` or `1.8` (not valid probabilities), and a single far-away positive flat tilts the fitted line and shifts the decision boundary. Sigmoid + log loss keeps outputs in `(0, 1)` and stays convex.

> **Diagram:** `mlc05-sigmoid-boundary` — Sigmoid Turns Linear Scores into Class Probabilities. Score `z = w·x + b` maps through the S-curve to `P(rented_in_7_days = 1)`, with threshold `0.5` at `z = 0`.

> **Analogy** 🎬
>
> **Picture it — a dimmer switch with hard stops**
>
> The linear score `z` can spin as far left or right as you like, but the sigmoid dimmer smoothly saturates near `0%` on the left and `100%` on the right, with `50%` right in the middle.

> **Interactive animation:** `mlc05-logistic-prob`

```python
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "distance_km", "has_balcony", "rent_eur"]]
y = flats["rented_in_7_days"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

clf = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_tr, y_tr)
print("Probs:", clf.predict_proba(X_te[:3])[:, 1].round(3))  # Probs: [0.305 0.222 0.106]
print("Test acc:", round(clf.score(X_te, y_te), 3))         # Test acc: 0.775
```

- **Strength — Fast, well-calibrated probabilities and interpretable log-odds.** Often the best first classifier for tabular and sparse text data.
- **Weakness — Linear decision boundary.** Cannot separate curved or XOR-like patterns without engineered non-linear features or another model family.

> **Warning**
>
> Always scale features before `LogisticRegression` — otherwise L2 regularisation penalises small-unit features (like `distance_km`) differently from large-unit features (like `rent_eur`), and the L-BFGS solver may fail to converge.

Go deeper: [Logistic Regression & Classification](machine-learning-course.html#6-logistic-regression) in the full course.

### Questions

1. Converting a linear score `z` to probability and predicted class

```text
For a Nestly listing, a fitted logistic regression produces z = +1.10. What is the predicted probability P(rented_in_7_days = 1), and what class is predicted at threshold 0.5 vs 0.8?
```

#### 1. Apply Sigmoid and Compare Thresholds **Exact formula**

Plug `z = 1.10` into $\sigma(z) = 1 / (1 + e^{-z})$:

```python
import math
z = 1.10
p = 1 / (1 + math.exp(-z))
print(f"p={p:.3f}, thr=0.5 -> {int(p >= 0.5)}, thr=0.8 -> {int(p >= 0.8)}")
# p=0.750, thr=0.5 -> 1, thr=0.8 -> 0
```

---

<a id="unit-2"></a>

## Unit 2 — Core Model Families & Generalisation

Where it fits: moving beyond straight lines to distance-based models, decision trees and random forests, and mastering the bias–variance trade-off that decides whether any model works on unseen flats.

---

<a id="6-knn"></a>

## 6. k-Nearest Neighbours & Distance Models

### Theory

- **Training cost** `O(1) (stores data)` <!-- good -->
- **Prediction cost** `O(N * p) brute force` <!-- bad -->
- **Mandatory step** `Scale all features first` <!-- great -->

**k-Nearest Neighbours (k-NN)** is a **lazy, non-parametric** algorithm: it learns no global formula at `fit()` time. When a new flat arrives, it finds the `k` closest historical flats (usually by Euclidean distance) and predicts their majority class (classification) or average target (regression).

1. **Choosing `k`**: `k = 1` memorises every point and its noise (jagged boundary, **high variance**); a very large `k` averages across unrelated neighbourhoods (**high bias**). Tune `k` with cross-validation (odd values break binary ties).
2. **Distance weighting (`weights="distance"`)**: gives closer neighbours more influence than distant ones.
3. **Why feature scaling is mandatory**: `rent_eur` spans `600..2000` while `has_balcony` is `0..1`. Without scaling, Euclidean distance is dominated almost entirely by `rent_eur`, ignoring smaller-scale features.
4. **Curse of dimensionality**: in high dimensions (dozens or hundreds of features), all points become roughly equidistant and "nearest" neighbours stop being truly close.

> **Diagram:** `mlc06-knn-radius` — k-NN Decides by Local Neighbourhood Vote. New flat at the centre: `k=3` circle votes 2–1 for fast-rent; `k=7` circle expands and flips to 4–3 slow-rent.

> **Analogy** 🎬
>
> **Picture it — checking comparable sales on your street**
>
> When pricing a flat, you pull the 5 most similar flats nearby and average their rents. You never wrote a city-wide formula — you just compared against the closest neighbours.

> **Interactive animation:** `mlc06-knn-vote`

```python
from sklearn.neighbors import KNeighborsClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "distance_km", "has_balcony", "rent_eur"]]
y = flats["rented_in_7_days"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

raw = KNeighborsClassifier(n_neighbors=5).fit(X_tr, y_tr)
scaled = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=5)).fit(X_tr, y_tr)
print("Unscaled acc:", round(raw.score(X_te, y_te), 3))     # Unscaled acc: 0.55
print("Scaled acc:  ", round(scaled.score(X_te, y_te), 3))  # Scaled acc:   0.75
```

- **Strength — Zero assumptions about boundary shape.** Captures curved, irregular decision regions automatically on small, clean, low-dimensional datasets.
- **Weakness — Slow at inference and brittle in high dimensions.** Must search all training rows per prediction and degrades quickly when irrelevant features are present.

> **Warning**
>
> Never drop unscaled features into k-NN, k-Means, SVMs or PCA — a single column in thousands (`rent_eur`) will drown out columns in single digits (`distance_km`, `has_balcony`).

Go deeper: [k-Nearest Neighbours](machine-learning-course.html#7-knn) in the full course.

### Questions

1. Why did scaling raise Nestly's k-NN accuracy from `0.550` to `0.750`?

```text
In the code above, X has four features: area_m2 (25–140), distance_km (0.3–12), has_balcony (0–1), and rent_eur (600–2000).
```

#### 1. Dominant-Scale Distance Distortion **Scale sensitivity**

Squared Euclidean distance sums $(a_j - b_j)^2$. A 200 EUR rent difference contributes $200^2 = 40{,}000$, whereas a 5 km distance difference contributes only $25$ and a balcony contributes $1$. Unscaled k-NN effectively matched flats by `rent_eur` alone; `StandardScaler` puts every feature on unit variance so all four signals contribute.

---

<a id="7-decision-trees"></a>

## 7. Decision Trees

### Theory

- **Split rule** `Axis-aligned threshold (feature <= t)` <!-- great -->
- **Impurity criteria** `Gini / Entropy (clf) · MSE (reg)` <!-- good -->
- **Scaling needed?** `No (rank-invariant splits)` <!-- great -->

A **decision tree** predicts by asking a sequence of yes/no questions (`area_m2 <= 82.5?`, `distance_km <= 3.4?`) that partition feature space into rectangular boxes. Each leaf returns the average target (regression) or majority class (classification) of the training rows that landed there.

1. **Greedy top-down splitting (CART)**: at every node, the tree tests candidate features and thresholds and picks the single split that maximises **impurity reduction** (weighted drop in **Gini impurity** or **entropy** for classification, or **MSE/variance** for regression).
2. **Scale-invariant and non-linear**: monotonic transforms of a feature do not change split order, so trees do not need `StandardScaler` and naturally capture feature interactions.
3. **Unconstrained trees memorise**: left unrestricted (`max_depth=None`), a tree splits until every leaf holds 1 sample — scoring `1.000` on train and overfitting badly on test.
4. **Pruning / regularisation knobs**: cap complexity with `max_depth`, `min_samples_leaf`, `min_samples_split`, or post-pruning via `ccp_alpha`.

> **Diagram:** `mlc07-tree-splits` — Decision Tree Splits Partition Feature Space into Rectangles. Root splits `area_m2 <= 82.5`, child splits `distance_km <= 3.4`, assigning a constant rent per leaf box.

> **Analogy** 🎬
>
> **Picture it — a game of 20 Questions**
>
> Each question cuts the remaining candidate flats into two purer piles. Stop after 3–5 questions and you have a solid rule of thumb; ask 50 questions and you have memorised every individual flat by address.

> **Interactive animation:** `mlc07-tree-grow`

```python
from sklearn.tree import DecisionTreeRegressor
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rent_eur"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)

for depth in (2, 4, None):
    dt = DecisionTreeRegressor(max_depth=depth, random_state=42).fit(X_tr, y_tr)
    print(f"depth={str(depth):4s} train={dt.score(X_tr, y_tr):.3f} test={dt.score(X_te, y_te):.3f}")
# depth=2    train=0.847 test=0.886
# depth=4    train=0.943 test=0.899
# depth=None train=1.000 test=0.878
```

- **Strength — Easy to inspect, handles non-linearities and mixed scales out of the box.** Great building block for ensembles.
- **Weakness — High variance and cannot extrapolate.** Tiny changes in training rows can produce a completely different tree, and predictions for flats larger than any training flat stay flat at the boundary leaf value.

> **Warning**
>
> Never ship a single unpruned decision tree for prediction — use `max_depth` / `min_samples_leaf` or upgrade to a Random Forest ([topic 8](#8-random-forests)) or Gradient Boosting ([topic 19](#19-gradient-boosting)).

Go deeper: [Decision Trees](machine-learning-course.html#8-decision-trees) in the full course.

### Questions

1. Diagnosing the three `max_depth` results above

```text
depth=2:    train R2 = 0.847, test R2 = 0.886
depth=4:    train R2 = 0.943, test R2 = 0.899
depth=None: train R2 = 1.000, test R2 = 0.878
Which depth underfits, which is best, and which overfits?
```

#### 1. Read the Train–Test Gap **Bias vs variance diagnosis**

1. **`depth=2` underfits**: only 4 leaves cannot capture five features; both train and test leave accuracy on the table.
2. **`depth=4` is best**: highest test `R² = 0.899` with a modest train–test gap.
3. **`depth=None` overfits**: perfect `train = 1.000` (every leaf memorises 1 flat) while test drops to `0.878`.

---

<a id="8-random-forests"></a>

## 8. Random Forests & Bagging

### Theory

- **Core idea** `Average many decorrelated deep trees` <!-- great -->
- **Two randomness sources** `Bootstrap rows + random feature subset` <!-- good -->
- **Main effect** `Slashes variance without raising bias` <!-- great -->

A single deep decision tree has low bias but high variance. A **Random Forest** trains hundreds of deep trees in parallel on slightly different views of the data and averages their predictions (regression) or takes a majority vote (classification).

1. **Bagging (Bootstrap Aggregating)**: each tree trains on a bootstrap sample (sampling `N` rows **with replacement**). Roughly 63.2% of unique rows appear in each tree's sample; the remaining ~36.8% are **out-of-bag (OOB)** rows that act as a free built-in validation check (`oob_score=True`).
2. **Feature subsampling (`max_features`)**: at every split, a tree only considers a random subset of features (by default $\sqrt{p}$ for classification). This prevents one dominant feature (`area_m2`) from making every tree look identical.
3. **Why averaging works**: averaging `M` noisy predictions with variance $\sigma^2$ and pairwise correlation $\rho$ reduces variance to $\rho\sigma^2 + \frac{1-\rho}{M}\sigma^2$ — the lower the correlation $\rho$ between trees, the bigger the win.

> **Diagram:** `mlc08-random-forest` — Random Forest Cuts Variance by Averaging Decorrelated Trees. Original 160 flats → 3 bootstrap + feature-subsampled trees predicting `1120`, `1190`, `1145` → averaged prediction `1152 EUR`.

> **Analogy** 🎬
>
> **Picture it — polling 200 independent appraisers**
>
> One appraiser might overreact to a newly painted kitchen. Ask 200 appraisers who each inspected slightly different past flats and focused on different details, and their individual quirks cancel out in the average.

> **Interactive animation:** `mlc08-bagging-avg`

```python
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rent_eur"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)

rf = RandomForestRegressor(n_estimators=200, max_depth=8, oob_score=True, random_state=42)
rf.fit(X_tr, y_tr)
print(f"train={rf.score(X_tr, y_tr):.3f} oob={rf.oob_score_:.3f} test={rf.score(X_te, y_te):.3f}")
# train=0.988 oob=0.919 test=0.928
```

- **Strength — Strong, forgiving tabular baseline.** Needs minimal tuning, handles non-linearities and interactions, and parallelises trivially across CPU cores (`n_jobs=-1`).
- **Weakness — Large memory footprint, slower inference than linear models, and cannot extrapolate.** Also, default impurity-based `feature_importances_` is biased toward high-cardinality numeric features — prefer permutation importance ([topic 24](#24-calibration-shap)).

> **Tip**
>
> Increasing `n_estimators` (number of trees) does **not** cause a Random Forest to overfit — it only stabilises the average at the cost of extra compute and memory.

Go deeper: [Random Forests & the Idea of Ensembles](machine-learning-course.html#9-random-forests) in the full course.

### Questions

1. Single tree vs Random Forest on Nestly's rent data

```text
On the exact same Nestly train/test split:
- DecisionTreeRegressor(max_depth=None): train R2 = 1.000, test R2 = 0.878
- RandomForestRegressor(n_estimators=200, max_depth=8): train R2 = 0.988, OOB R2 = 0.919, test R2 = 0.928
Why did test R2 jump from 0.878 to 0.928, and why is OOB R2 (0.919) so close to test R2?
```

#### 1. Variance Reduction + Free OOB Validation **Ensemble gain**

1. **Variance reduction**: individual trees overfit different quirks of their bootstrap samples; averaging 200 decorrelated trees cancels those random errors, lifting test `R²` by `+0.050`.
2. **OOB accuracy**: every training flat is evaluated only by the ~37% of trees that never saw it during training, giving a nearly unbiased estimate (`0.919`) without holding out a separate validation set.

---

<a id="9-overfitting-bias-variance"></a>

## 9. Overfitting, Underfitting & the Bias–Variance Trade-off

### Theory

- **Underfitting (high bias)** `High train error AND high test error` <!-- bad -->
- **Overfitting (high variance)** `Low train error, HIGH test error` <!-- bad -->
- **Decomposition** `Error = Bias^2 + Variance + Irreducible noise` <!-- great -->

Every supervised model walks a tightrope between being too simple to capture the true signal (**underfitting / high bias**) and being so flexible that it memorises random noise in the training set (**overfitting / high variance**).

1. **Bias**: error from wrong simplifying assumptions (for example, fitting a flat horizontal line to a steep rent curve). Adding more data does **not** fix high bias.
2. **Variance**: error from sensitivity to the particular training sample you drew (for example, an unpruned tree or high-degree polynomial wiggling through every outlier).
3. **Irreducible noise**: inherent randomness in the world (two identical Nestly flats still rent for slightly different prices) — no model can beat this floor.
4. **How to diagnose fast**: compare **train score vs validation score** (and plot a **learning curve** as training size grows):
   1. Both bad → **high bias** → use a richer model, add better features, or reduce regularisation.
   2. Train great, validation bad → **high variance** → gather more data, simplify the model, add regularisation ([topic 16](#16-regularisation)), or ensemble.

> **Diagram:** `mlc09-bias-variance-curve` — Model Complexity Controls the U-Shaped Validation Error Curve. Left: high bias (underfit); centre: sweet spot; right: low train error but surging validation error (overfit).

> **Analogy** 🎬
>
> **Picture it — darts on a bullseye**
>
> **High bias** is a tight cluster of darts hitting the top-left corner (consistent, but off target). **High variance** is darts scattered all around the board (centred on average, but wildly inconsistent). You want tight darts right on the bullseye.

> **Interactive animation:** `mlc09-complexity-sweep`

```python
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.metrics import root_mean_squared_error
from nestly import load_flats

flats = load_flats()
X_tr, y_tr = flats[["area_m2"]].iloc[:8], flats["rent_eur"].iloc[:8]
X_te, y_te = flats[["area_m2"]].iloc[8:12], flats["rent_eur"].iloc[8:12]

for deg in (1, 3, 6):
    pipe = make_pipeline(StandardScaler(), PolynomialFeatures(deg), LinearRegression()).fit(X_tr, y_tr)
    print(f"deg={deg} train_rmse={root_mean_squared_error(y_tr, pipe.predict(X_tr)):.1f} "
          f"test_rmse={root_mean_squared_error(y_te, pipe.predict(X_te)):.1f}")
# deg=1 train_rmse=53.5 test_rmse=123.9
# deg=3 train_rmse=26.6 test_rmse=117.7
# deg=6 train_rmse=76.6 test_rmse=145.5
```

- **Strength — Gives you an actionable debugging playbook.** Looking at the train–validation gap immediately tells you whether to add complexity or constrain it.
- **Weakness — Modern deep networks exhibit "double descent".** Heavily over-parameterised neural networks can generalise well past the classical interpolation threshold when trained with SGD and regularisation, though the bias–variance intuition still governs tabular ML.

> **Warning**
>
> Collecting 10x more training data will **not** fix an underfitting model — if a linear model misses a quadratic curve, more rows just fit the same wrong straight line more confidently.

Go deeper: [Overfitting, Underfitting & the Bias–Variance Trade-off](machine-learning-course.html#10-overfitting) in the full course.

### Questions

1. Picking the right fix for two failing Nestly models

```text
Model A (depth-1 tree): train RMSE = 210 EUR, validation RMSE = 215 EUR.
Model B (depth-20 tree): train RMSE = 4 EUR, validation RMSE = 148 EUR.
The team proposes collecting 5,000 more flats. Which model will benefit most, and what should you do for the other?
```

#### 1. Match the Fix to Bias vs Variance **Diagnostic decision**

1. **Model B (high variance / overfitting)** benefits directly from 5,000 more flats, plus capping `max_depth` / `min_samples_leaf` or switching to a Random Forest.
2. **Model A (high bias / underfitting)** will barely improve with more rows because a single split can only output two rent values. Increase `max_depth`, add features, or switch to a richer model.

---

<a id="unit-3"></a>

## Unit 3 — Evaluation, Preprocessing, Pipelines & First Unsupervised Models

Where it fits: measuring models with metrics that match business reality, cleaning raw tables without leakage, tuning hyper-parameters with cross-validation, and uncovering structure when you have no labels.

---

<a id="10-evaluation-metrics"></a>

## 10. Regression & Classification Metrics

### Theory

- **Regression** `MAE (robust) · RMSE (penalises big misses) · R² (variance explained)` <!-- great -->
- **Classification** `Confusion matrix -> Precision, Recall, F1` <!-- great -->
- **Golden rule** `Pick the metric BEFORE training` <!-- good -->

A model optimises whatever number you reward. Picking the wrong metric can make a useless model look great — for example, predicting "not a scam" for every listing achieves **99% accuracy** when 1% of listings are scams.

1. **Regression metrics**:
   1. **MAE** (Mean Absolute Error): average $|y - \hat{y}|$ in original units (euros). Treats every euro of error equally; robust to outliers.
   2. **RMSE** (Root Mean Squared Error): $\sqrt{\frac{1}{n}\sum (y - \hat{y})^2}$, also in euros, but squares errors first so one 400 EUR blunder hurts far more than four 100 EUR misses.
   3. **$R^2$ (coefficient of determination)**: $1 - \frac{\text{SSE}}{\text{SST}}$. `1.0` is perfect, `0.0` matches always predicting the mean rent, and **negative** means worse than the mean.
2. **Classification metrics (from the 2×2 confusion matrix: TP, FP, TN, FN)**:
   1. **Precision** $= \frac{TP}{TP + FP}$: of the flats we flagged as fast-renting, how many actually were? Optimise when **false alarms** are expensive (spam filter blocking real emails).
   2. **Recall (Sensitivity)** $= \frac{TP}{TP + FN}$: of all truly fast-renting flats, how many did we catch? Optimise when **misses** are expensive (scam or cancer screening).
   3. **F1 score** $= \frac{2 \cdot P \cdot R}{P + R}$: harmonic mean of precision and recall — high only when *both* are high.

> **Diagram:** `mlc10-confusion-matrix` — Confusion Matrix Maps Predictions to Precision and Recall. Nestly 40-flat test set: TN=25, FP=0, FN=9, TP=6 → Precision=1.00, Recall=0.40, F1=0.57.

> **Analogy** 🎬
>
> **Picture it — a smoke alarm**
>
> **Precision** asks: when the alarm rings, is there really a fire? **Recall** asks: when there is a fire, does the alarm ring? A broken alarm that never rings has 0 false alarms but 0% recall.

> **Interactive animation:** `mlc10-metric-tradeoff`

```python
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.metrics import (mean_absolute_error, root_mean_squared_error, r2_score,
                             confusion_matrix, precision_score, recall_score, f1_score)
from nestly import load_flats

flats = load_flats()
Xr = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
X_tr, X_te, y_tr, y_te = train_test_split(Xr, flats["rent_eur"], test_size=0.2, random_state=42)
pred_r = LinearRegression().fit(X_tr, y_tr).predict(X_te)
print("MAE/RMSE/R2:", round(mean_absolute_error(y_te, pred_r), 1),
      round(root_mean_squared_error(y_te, pred_r), 1), round(r2_score(y_te, pred_r), 3))
# MAE/RMSE/R2: 56.3 68.4 0.957

Xc = flats[["area_m2", "distance_km", "has_balcony", "rent_eur"]]
yc = flats["rented_in_7_days"]
X_tc, X_vc, y_tc, y_vc = train_test_split(Xc, yc, test_size=0.2, stratify=yc, random_state=42)
pred_c = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_tc, y_tc).predict(X_vc)
print(confusion_matrix(y_vc, pred_c).tolist())  # [[25, 0], [9, 6]]
print("P/R/F1:", round(precision_score(y_vc, pred_c), 3),
      round(recall_score(y_vc, pred_c), 3), round(f1_score(y_vc, pred_c), 3))
# P/R/F1: 1.0 0.4 0.571
```

- **Strength — Connects model scores directly to product cost.** Choosing MAE vs RMSE or precision vs recall ensures engineering work improves what users actually feel.
- **Weakness — Threshold-dependent metrics hide ranking quality.** Precision, recall and F1 depend on a single cutoff (`0.5`); pair them with ROC-AUC or PR-AUC ([topic 22](#22-imbalanced-roc-thresholds)).

> **Warning**
>
> Never report **accuracy** alone on imbalanced datasets — always inspect the confusion matrix or precision/recall/PR-AUC.

Go deeper: [Evaluating Regression](machine-learning-course.html#11-regression-metrics) and [Evaluating Classification](machine-learning-course.html#12-classification-metrics) in the full course.

### Questions

1. Reading Nestly's confusion matrix `[[25, 0], [9, 6]]`

```text
Rows are actual classes (0, 1); columns are predicted classes (0, 1).
Our classifier has Precision = 1.000, Recall = 0.400, Accuracy = 31/40 = 0.775.
If Nestly wants to notify agents early about fast-renting flats (missing a fast flat loses a deal), is this model ready at threshold 0.5?
```

#### 1. Precision–Recall Mismatch **Lower the threshold**

No — it misses 9 out of 15 fast-renting flats (`Recall = 0.400`) because threshold `0.5` is too conservative. Lowering the threshold to `0.3` (see [topic 22](#22-imbalanced-roc-thresholds)) lifts recall from `0.400` to `0.867` while keeping precision at `0.722`.

---

<a id="11-preprocessing"></a>

## 11. Preprocessing: Scaling, Encoding & Missing Values

### Theory

- **Numbers** `StandardScaler · MinMaxScaler · RobustScaler` <!-- great -->
- **Categories** `OneHotEncoder (nominal) · OrdinalEncoder (ordered)` <!-- great -->
- **Missing values** `SimpleImputer (+ add_indicator=True)` <!-- good -->

Real-world tables rarely arrive clean: Nestly has missing `age_years` (`NaN`), text categories (`district = "Centre"`), and columns on wildly different numeric scales. Almost every scikit-learn estimator expects a finite numeric matrix, so preprocessing turns raw columns into model-ready numbers.

1. **Scaling numeric features** (needed for linear models with regularisation, logistic regression, k-NN, SVMs, PCA, k-Means, neural networks; **not** needed for decision trees or forests):
   1. `StandardScaler`: subtracts mean, divides by standard deviation → mean `0`, std `1`. Best default.
   2. `MinMaxScaler`: squeezes values into `[0, 1]`. Sensitive to outliers.
   3. `RobustScaler`: subtracts median, divides by IQR. Use when outliers are heavy.
2. **Encoding categories**:
   1. `OneHotEncoder(handle_unknown="ignore")`: creates one `0/1` column per category (for unordered categories like `district` or `heating`). Setting `handle_unknown="ignore"` prevents production crashes when a new district appears.
   2. `OrdinalEncoder`: maps ordered categories (`"low" < "med" < "high"`) to `0, 1, 2`. Never use arbitrary integers for unordered nominal categories in linear models.
3. **Imputing missing values**:
   1. `SimpleImputer(strategy="median")` for numbers (safer than mean under skew) and `strategy="most_frequent"` or `"constant"` for categories.
   2. Add `add_indicator=True` when the fact that a value was missing is itself informative (e.g., landlords omitting `age_years` for very old buildings).

> **Diagram:** `mlc11-preprocessing-map` — Match Each Column Type to Its Transformer. Numeric → impute median + StandardScaler; Nominal category → impute mode + OneHotEncoder; Output → clean numeric matrix.

> **Analogy** 🎬
>
> **Picture it — preparing ingredients before cooking**
>
> You wash, peel and chop vegetables into uniform sizes before they hit the pan. Scaling puts columns in the same units; one-hot encoding translates words into switches; imputation fills empty jars without leaking tomorrow's deliveries.

> **Interactive animation:** `mlc11-scale-encode`

```python
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder
from nestly import load_flats

flats_m = load_flats(missing=True)
print("Missing:", flats_m[["age_years", "heating"]].isna().sum().to_dict())
# Missing: {'age_years': 19, 'heating': 11}

imp = SimpleImputer(strategy="median").fit(flats_m[["age_years"]])
print("Median age:", round(float(imp.statistics_[0]), 1))  # Median age: 32.0

ohe = OneHotEncoder(sparse_output=False, handle_unknown="ignore").fit(flats_m[["district"]])
print("Districts:", ohe.categories_[0].tolist(), ohe.transform(flats_m[["district"]]).shape)
# Districts: ['Centre', 'East', 'North', 'South', 'West'] (200, 5)
```

- **Strength — Unlocks huge accuracy gains on distance and linear models.** Clean handling of missing values and unseen categories prevents silent crashes in production.
- **Weakness — Easy to leak test statistics if fitted too early.** Calling `fit_transform` on the full dataset before splitting leaks test means/medians into training.

> **Warning**
>
> Always call `fit_transform(X_train)` and `transform(X_test)` — never `fit_transform(X_test)` and never `fit` on the whole table. Better yet, wrap everything in a `Pipeline` ([topic 12](#12-pipelines)).

Go deeper: [Preprocessing: Scaling, Encoding & Missing Values](machine-learning-course.html#13-preprocessing) in the full course.

### Questions

1. Why should `district` NOT be encoded as `Centre=0, East=1, North=2, South=3, West=4` for Linear Regression?

```text
Nestly has five unordered districts: Centre, East, North, South, West.
```

#### 1. False Ordering Assumption **Use OneHotEncoder**

Assigning integers `0..4` forces a linear model to assume `West` is worth `4 × East` and that `North` lies halfway between `East` and `South`. `OneHotEncoder` gives each district its own independent weight.

---

<a id="12-pipelines"></a>

## 12. Pipelines & ColumnTransformer

### Theory

- **Purpose** `Bundle preprocessing + model into one estimator` <!-- great -->
- **Column routing** `ColumnTransformer (numeric vs categorical)` <!-- great -->
- **Big win** `Zero leakage during CV + identical serving code` <!-- good -->

Manually calling `imputer.fit_transform`, `scaler.fit_transform` and `ohe.fit_transform` on separate slices of `X_train` and `X_test` is error-prone and breaks during cross-validation. A **`Pipeline`** chains transformers and a final estimator into a single object with one `.fit()` and one `.predict()`.

1. **`ColumnTransformer`**: routes different columns to different mini-pipelines in parallel (for example, numeric columns → `SimpleImputer` + `StandardScaler`; categorical columns → `SimpleImputer` + `OneHotEncoder`) and concatenates the results.
2. **Automatic leak prevention**: when you pass a `Pipeline` into `cross_val_score` or `GridSearchCV`, scikit-learn refits every imputer, scaler and encoder **inside each training fold** and only calls `.transform()` on the validation fold.
3. **Production safety**: saving the single `Pipeline` object guarantees that inference applies the exact same column order, medians, scalers and one-hot categories used during training.

> **Diagram:** `mlc12-pipeline-flow` — ColumnTransformer + Pipeline Keeps Preprocessing Leak-Free. Raw table splits into Numeric branch (Impute → Scale) and Categorical branch (Impute → OneHot), rejoins, and feeds LinearRegression inside one `.fit()`/`.predict()` box.

> **Analogy** 🎬
>
> **Picture it — a sealed factory assembly line**
>
> Raw parts enter one end and finished predictions exit the other. You never hand-carry half-processed parts between stations, so you can never forget a step or mix up test parts with training parts.

> **Interactive animation:** `mlc12-pipe-exec`

```python
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from nestly import load_flats

flats_m = load_flats(missing=True)
num_cols = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]
cat_cols = ["district", "heating"]

pre = ColumnTransformer([
    ("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num_cols),
    ("cat", Pipeline([("imp", SimpleImputer(strategy="most_frequent")), ("ohe", OneHotEncoder(handle_unknown="ignore"))]), cat_cols),
])
pipe = Pipeline([("pre", pre), ("model", LinearRegression())])

X_tr, X_te, y_tr, y_te = train_test_split(flats_m[num_cols + cat_cols], flats_m["rent_eur"], test_size=0.2, random_state=42)
pipe.fit(X_tr, y_tr)
print("R2:", round(pipe.score(X_te, y_te), 3), "RMSE:", round(root_mean_squared_error(y_te, pipe.predict(X_te)), 1))
# R2: 0.954 RMSE: 70.5
```

- **Strength — Eliminates preprocessing leakage and train–serve skew in one stroke.** Makes cross-validation, grid search and model persistence effortless.
- **Weakness — Slightly more verbose hyper-parameter names.** Tuning a step inside a pipeline uses double-underscore syntax (`model__max_depth`, `pre__num__imp__strategy`).

> **Tip**
>
> Make `Pipeline` + `ColumnTransformer` your default starting template for every tabular ML project, even when you only have one preprocessing step.

Go deeper: [Pipelines & ColumnTransformer](machine-learning-course.html#14-pipelines) in the full course.

### Questions

1. How do you tune a step's hyper-parameter inside a nested `Pipeline`?

```text
In the pipeline above, the final step is named "model" and the numeric imputer is inside "pre" -> "num" -> "imp".
What parameter keys do you pass to GridSearchCV to tune the imputer's strategy and a tree's max_depth?
```

#### 1. Double-Underscore Path Syntax **`step__param`**

Join every step name with `__` from outer pipeline to inner parameter:

1. Numeric imputer strategy: `"pre__num__imp__strategy": ["mean", "median"]`
2. Model depth: `"model__max_depth": [4, 6, 8]`

---

<a id="13-cv-and-tuning"></a>

## 13. Cross-Validation & Hyper-Parameter Tuning

### Theory

- **k-Fold CV** `Rotate validation fold k times (k=5 or 10)` <!-- great -->
- **Classification CV** `StratifiedKFold (default in sklearn)` <!-- good -->
- **Search** `GridSearchCV (small) · RandomizedSearchCV (large)` <!-- good -->

A single 80/20 split can be lucky or unlucky depending on which 40 flats landed in the test slice. **k-Fold Cross-Validation (CV)** divides the training set into `k` equal folds (typically `k = 5`), trains `k` times holding out a different fold each time, and averages the `k` scores.

1. **Lower variance evaluation**: every training row acts as validation exactly once, giving both a mean score and a standard deviation across folds.
2. **Hyper-parameter tuning**:
   1. `GridSearchCV`: tries every combination in a small grid (e.g. `4 × 3 = 12` configs × `5` folds = `60` fits).
   2. `RandomizedSearchCV`: samples `n_iter` random combinations from distributions — far better when you have 4+ hyper-parameters because it explores more unique values of the parameters that actually matter.
3. **Final check**: after `GridSearchCV` picks the best settings on `X_train` and refits on all of `X_train` (`refit=True`), score `best_estimator_` **once** on the untouched `X_test`.

> **Diagram:** `mlc13-kfold-cv` — 5-Fold Cross-Validation Rotates the Validation Fold Five Times. Five horizontal bars showing 4 blue train folds + 1 amber validation fold per round, averaged to `mean RMSE = 70.2 EUR`.

> **Analogy** 🎬
>
> **Picture it — five different mock exams**
>
> Instead of trusting a single 40-question mock exam, you split your 160 practice questions into 5 tests of 32 questions each, study the other 4 each round, and average all 5 scores.

> **Interactive animation:** `mlc13-cv-folds`

```python
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import cross_val_score, GridSearchCV, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.tree import DecisionTreeRegressor
from nestly import load_flats

flats_m = load_flats(missing=True)
num_cols = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]
cat_cols = ["district", "heating"]
pre = ColumnTransformer([
    ("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num_cols),
    ("cat", Pipeline([("imp", SimpleImputer(strategy="most_frequent")), ("ohe", OneHotEncoder(handle_unknown="ignore"))]), cat_cols),
])
X, y = flats_m[num_cols + cat_cols], flats_m["rent_eur"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)

scores = -cross_val_score(Pipeline([("pre", pre), ("model", LinearRegression())]),
                          X, y, cv=5, scoring="neg_root_mean_squared_error")
print("5-fold RMSE:", scores.round(1), "mean:", round(scores.mean(), 1))
# 5-fold RMSE: [60.7 68.8 71.1 79.6 70.6] mean: 70.2

gs = GridSearchCV(
    Pipeline([("pre", pre), ("model", DecisionTreeRegressor(random_state=42))]),
    {"model__max_depth": [2, 4, 6, 8], "model__min_samples_leaf": [1, 3, 5]},
    cv=5, scoring="neg_root_mean_squared_error"
).fit(X_tr, y_tr)
print("Best:", gs.best_params_, "CV RMSE:", round(-gs.best_score_, 1))
# Best: {'model__max_depth': 8, 'model__min_samples_leaf': 5} CV RMSE: 119.0
```

- **Strength — Reliable model comparison and systematic tuning.** Prevents choosing a model because of one lucky split.
- **Weakness — Multiplies compute by `k × n_candidates`.** Also, `best_score_` from a huge grid search is slightly optimistic (selection bias); verify on the held-out test set or use **nested CV**.

> **Warning**
>
> scikit-learn follows a "higher is better" convention for scorers, so error metrics are negated (`neg_root_mean_squared_error`). Flip the sign when printing RMSE.

Go deeper: [Cross-Validation & Hyper-Parameter Tuning](machine-learning-course.html#15-cv-and-tuning) in the full course.

### Questions

1. Why use `RandomizedSearchCV` instead of `GridSearchCV` when tuning 5 hyper-parameters?

```text
Suppose a Gradient Boosting model has 5 hyper-parameters, and you want to try 6 values for each.
```

#### 1. Exponential Grid Explosion **6^5 = 7,776 vs 60 random trials**

A full grid requires $6^5 = 7{,}776$ combinations ($\times 5$ folds $= 38{,}880$ fits), and most combinations waste compute varying unimportant parameters. `RandomizedSearchCV(n_iter=60)` tests 60 distinct values of *every* parameter and typically finds a near-optimal configuration in a fraction of the time.

---

<a id="14-kmeans"></a>

## 14. Clustering with k-Means

### Theory

- **Paradigm** `Unsupervised (X only, no y)` <!-- great -->
- **Objective** `Minimise within-cluster squared distance (inertia)` <!-- good -->
- **Required choices** `Scale X first + choose k` <!-- ok -->

When Nestly has 150 renters (`budget_eur`, `wanted_area_m2`, `max_distance_km`) with no segment labels, **k-Means** partitions them into `k` clusters by iteratively placing `k` **centroids** (cluster centres).

1. **Initialise** `k` centroids using **k-means++** (scikit-learn's default), which spreads initial centres far apart to avoid poor local minima.
2. **Assign step**: assign every renter to the nearest centroid (Euclidean distance).
3. **Update step**: move each centroid to the mean of its assigned points.
4. **Repeat** steps 2–3 until assignments stop changing.
5. **Choosing `k`**: combine the **elbow plot** of inertia (sum of squared distances to centroids) with the **silhouette score** (ranges `-1` to `+1`; higher means tight, well-separated clusters). On Nestly's renters, `k = 3` peaks at silhouette `0.747` (students, professionals, families).

> **Diagram:** `mlc14-kmeans-loop` — k-Means Alternates Assign and Update Until Centroids Settle. Three renter clouds (students, professionals, families) with centroids converging to cluster means (`silhouette = 0.747`).

> **Analogy** 🎬
>
> **Picture it — placing `k` fire stations in a city**
>
> Every house is served by its nearest station (assign). Then each station moves to the geographic centre of the houses it serves (update). Repeat until no house switches stations.

> **Interactive animation:** `mlc14-kmeans-iter`

```python
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler
from nestly import load_renters

renters = load_renters()  # 150 renters, 3 hidden groups
X_sc = StandardScaler().fit_transform(renters)

for k in (2, 3, 4):
    km = KMeans(n_clusters=k, n_init="auto", random_state=42).fit(X_sc)
    print(f"k={k} inertia={km.inertia_:5.1f} silhouette={silhouette_score(X_sc, km.labels_):.3f}")
# k=2 inertia= 98.4 silhouette=0.708
# k=3 inertia= 22.8 silhouette=0.747
# k=4 inertia= 19.9 silhouette=0.586
```

- **Strength — Fast (`O(N · k · p · iters)`), simple and scales to large tables** (via `MiniBatchKMeans`).
- **Weakness — Assumes spherical, similar-sized clusters, requires choosing `k` upfront, and is pulled by outliers.** For curved shapes or noise points, use DBSCAN/HDBSCAN ([topic 25](#25-clustering-anomaly)).

> **Warning**
>
> Inertia *always* decreases as `k` increases (reaching `0` when `k = N`). Never pick `k` by minimising inertia alone — look for the elbow or peak silhouette score.

Go deeper: [Clustering with k-Means](machine-learning-course.html#16-kmeans) in the full course.

### Questions

1. Reading the k-Means table above for Nestly renters

```text
k=2: inertia=98.4, silhouette=0.708
k=3: inertia=22.8, silhouette=0.747
k=4: inertia=19.9, silhouette=0.586
Which k should Nestly choose and why?
```

#### 1. Elbow + Peak Silhouette Agree on `k = 3` **Clear winner**

Going from `k=2` to `k=3` cuts inertia by `77%` (`98.4 -> 22.8`) and raises silhouette to its peak (`0.747`). Adding a 4th cluster barely trims inertia (`22.8 -> 19.9`) while splitting a real group in half, dropping silhouette to `0.586`.

---

<a id="15-pca"></a>

## 15. Dimensionality Reduction with PCA

### Theory

- **Goal** `Project p features onto k orthogonal axes of max variance` <!-- great -->
- **Key output** `explained_variance_ratio_` <!-- good -->
- **Mandatory step** `StandardScaler before PCA` <!-- great -->

When columns are correlated (for example, renters with higher `budget_eur` also want larger `wanted_area_m2`), **Principal Component Analysis (PCA)** rotates the coordinate axes to find new uncorrelated directions (**principal components**) ordered by how much variance they capture.

1. **PC1** points along the direction of maximum spread in the data; **PC2** is perpendicular (orthogonal) to PC1 and captures the most remaining spread; and so on.
2. **Dimensionality reduction**: keeping the top `k` components (or `PCA(n_components=0.95)` to retain 95% of variance) compresses `p` correlated features into `k` uncorrelated numbers — speeding up training, removing multicollinearity, and enabling 2D visualisations.
3. **Always scale first**: PCA maximises variance, so without `StandardScaler`, `budget_eur` (variance in tens of thousands) would dominate PC1 while `max_distance_km` (variance ~5) would be ignored.
4. **Unsupervised caveat**: PCA maximises **feature variance**, not **predictive power for `y`**. A low-variance direction could still carry the signal your classifier needs.

> **Diagram:** `mlc15-pca-projection` — PCA Rotates Axes onto the Direction of Maximum Spread. 3D renter data projected onto PC1 (88.2% variance) and PC2 (10.1% variance), preserving 98.3% of total spread in 2D.

> **Analogy** 🎬
>
> **Picture it — photographing a 3D teapot from the best angle**
>
> A flat photo loses one dimension, so you rotate the camera until the teapot's silhouette looks widest and clearest (PC1 + PC2), rather than shooting straight down the spout where everything overlaps.

> **Interactive animation:** `mlc15-pca-rotate`

```python
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
from nestly import load_renters

renters = load_renters()  # 3 columns: budget_eur, wanted_area_m2, max_distance_km
X_sc = StandardScaler().fit_transform(renters)

pca = PCA(n_components=2).fit(X_sc)
print("Explained ratio:", pca.explained_variance_ratio_.round(3))  # Explained ratio: [0.882 0.101]
print("Total kept:     ", round(pca.explained_variance_ratio_.sum(), 3))  # Total kept:      0.983
```

- **Strength — Fast, deterministic compression and de-correlation.** Reduces storage, speeds up distance/linear models, and reveals structure in 2D plots.
- **Weakness — Linear only and loses feature interpretability.** Principal components are weighted blends of all original columns, so you can no longer say "one extra square metre adds 9.5 EUR".

> **Warning**
>
> Fit `PCA` **inside your `Pipeline`** on `X_train` only — fitting PCA on the entire dataset before splitting leaks test covariance into your training components.

Go deeper: [Dimensionality Reduction with PCA](machine-learning-course.html#17-pca) in the full course.

### Questions

1. Should you run PCA before a Random Forest on Nestly's 7-column flat table?

```text
Nestly's flat table has only 7 clean features and you plan to train a RandomForestRegressor. A teammate suggests running PCA(n_components=4) first "to improve accuracy".
```

#### 1. Skip PCA on Low-Dimensional Tree Models **Keep raw features**

No. With only 7 features, Random Forests are already fast, handle correlated features naturally, and lose interpretability (and often accuracy) when raw features are rotated into linear combinations. Use PCA for high-dimensional correlated inputs, visualisation, or noise compression before linear/distance models.

---

<a id="advanced"></a>

## Advanced

Beyond the basics: regularisation, kernels, probabilistic baselines, gradient boosting (XGBoost/LightGBM), stacking, feature engineering & text, imbalanced data, leakage-proof CV, calibration & SHAP, density clustering & anomaly detection, time series, neural networks, deep architectures, MLOps, and the full cheat sheet.

<a id="unit-4"></a>

## Unit 4 — Regularisation, Margins, Probabilistic Models & Boosting

Where it fits: upgrading the core models of Units 1–2 with penalties that curb overfitting, maximum-margin boundaries, fast probabilistic text baselines, and the gradient-boosted ensembles that dominate tabular ML.

---

<a id="16-regularisation"></a>

## 16. Regularisation: Ridge, Lasso & Elastic Net

### Theory

- **Ridge (L2)** `Loss + alpha * sum(w_j^2) -> shrinks all weights` <!-- great -->
- **Lasso (L1)** `Loss + alpha * sum(|w_j|) -> drives weak weights to 0` <!-- great -->
- **Elastic Net** `Mix of L1 + L2 (l1_ratio)` <!-- good -->

When you have many correlated or noisy features (such as degree-3 polynomial expansions), unregularised OLS assigns huge opposing weights that cancel on train but explode on test. **Regularisation** adds a penalty on weight size to the loss function, trading a tiny increase in bias for a large drop in variance.

1. **Ridge (L2)**: penalises $\alpha \sum w_j^2$. Shrinks correlated weights smoothly toward zero (never exactly zero). Great default when many features contribute small effects.
2. **Lasso (L1)**: penalises $\alpha \sum |w_j|$. The sharp diamond corners of L1 drive irrelevant weights to **exact zero**, performing automatic **feature selection**.
3. **Elastic Net**: combines L1 and L2 (`l1_ratio`). Keeps Lasso's sparsity while sharing weight across correlated feature groups instead of arbitrarily dropping all but one.
4. **Always scale features first**: otherwise `alpha` penalises small-unit features (`distance_km`) far more harshly than large-unit features (`area_m2`). Note that the intercept `w_0` is never penalised.

> **Diagram:** `mlc16-l1-vs-l2` — L1 Creates Exact Zeros While L2 Shrinks Smoothly. Left: L2 circle constraint meets loss contours off-axis (small non-zero weights); right: L1 diamond corner hits the axis (`w_2 = 0`).

> **Analogy** 🎬
>
> **Picture it — a weight budget on a backpack**
>
> OLS packs every gadget in the house. **Ridge** makes every gadget lighter; **Lasso** throws unnecessary gadgets out of the backpack entirely so you only carry what matters.

> **Interactive animation:** `mlc16-reg-alpha`

```python
import numpy as np
from sklearn.linear_model import LinearRegression, Ridge, Lasso, ElasticNet
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rent_eur"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)

pf = make_pipeline(StandardScaler(), PolynomialFeatures(3)).fit(X_tr)  # 56 features
X_tr_p, X_te_p = pf.transform(X_tr), pf.transform(X_te)

for name, est in [("OLS", LinearRegression()), ("Ridge(10)", Ridge(alpha=10.0)),
                  ("Lasso(5)", Lasso(alpha=5.0, max_iter=5000)),
                  ("ElasticNet", ElasticNet(alpha=5.0, l1_ratio=0.5, max_iter=5000))]:
    est.fit(X_tr_p, y_tr)
    zeros = int(np.sum(np.abs(est.coef_) < 1e-6))
    print(f"{name:10s} test_rmse={root_mean_squared_error(y_te, est.predict(X_te_p)):5.1f} zeros={zeros}/56")
# OLS        test_rmse= 87.2 zeros=1/56
# Ridge(10)  test_rmse= 78.1 zeros=1/56
# Lasso(5)   test_rmse= 70.0 zeros=38/56
# ElasticNet test_rmse=127.5 zeros=7/56
```

- **Strength — Turns brittle high-dimensional linear models into rock-solid predictors.** `RidgeCV` and `LassoCV` tune `alpha` automatically via built-in CV.
- **Weakness — Over-penalising (`alpha` too large) causes underfitting.** Notice how `ElasticNet(alpha=5.0)` shrunk weights too aggressively (`RMSE = 127.5`) and needs a smaller `alpha`.

> **Tip**
>
> Remember the naming flip in scikit-learn: `Ridge` / `Lasso` use `alpha` (**larger = stronger penalty**), while `LogisticRegression` and `SVC` use `C` (**smaller = stronger penalty**).

Go deeper: [Regularisation: Ridge, Lasso & Elastic Net](machine-learning-course.html#20-regularisation) in the full course.

### Questions

1. Why did `Lasso(alpha=5.0)` beat OLS (`70.0` vs `87.2` EUR) on 56 polynomial features?

```text
OLS kept 55 of 56 polynomial terms and scored 87.2 EUR test RMSE; Lasso zeroed out 38 of 56 terms and dropped test RMSE to 70.0 EUR.
```

#### 1. Sparsity Removes Noise Terms **Variance cut**

Nestly's true rent rule is mostly linear, so almost all cubic cross-terms are pure noise. OLS overfit those extra degrees of freedom, while Lasso's L1 penalty snapped 38 noisy terms to exact zero.

---

<a id="17-svm-kernels"></a>

## 17. Support Vector Machines & the Kernel Trick

### Theory

- **Objective** `Maximise the margin between classes` <!-- great -->
- **Key points** `Only support vectors define the boundary` <!-- good -->
- **Non-linear** `RBF kernel (tune C and gamma)` <!-- good -->

A **Support Vector Machine (SVM)** finds the separating hyperplane that leaves the **widest possible street (margin)** between the two classes. Only the closest boundary points — the **support vectors** — hold the street in place; moving far-away points does not budge the boundary at all.

1. **Soft margin (`C`)**: real data overlaps, so SVM allows margin violations at a penalty `C`. Small `C` = wide street, more violations tolerated (more regularised); large `C` = narrow street, tries hard to classify every training point (risks overfitting).
2. **The kernel trick**: when classes are not linearly separable, a **kernel** computes dot products in a high-dimensional (even infinite-dimensional) transformed space **without ever materialising those coordinates**.
3. **RBF (Gaussian) kernel (`kernel="rbf"`)**: measures similarity $K(x, x') = \exp(-\gamma \|x - x'\|^2)$. Small `gamma` = smooth, broad boundary; large `gamma` = tight islands around individual training points (overfitting).
4. **Always scale inputs**: distances inside `RBF` and margins depend directly on feature scale.

> **Diagram:** `mlc17-svm-margin` — SVM Maximises the Margin Anchored by Support Vectors. Two classes separated by the widest margin street (`2 / ||w||`), with circled support vectors on the margin edges and far-away points muted.

> **Analogy** 🎬
>
> **Picture it — painting the widest possible road between two towns**
>
> Logistic regression listens to every house in both towns; an SVM only cares about the handful of houses right on the edge of each town (the **support vectors**) and builds the widest road that fits between them.

> **Interactive animation:** `mlc17-svm-boundary`

```python
from sklearn.svm import SVC
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "distance_km", "has_balcony", "rent_eur"]]
y = flats["rented_in_7_days"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

for name, est in [("Linear C=1", SVC(kernel="linear", C=1.0, random_state=42)),
                  ("RBF C=0.5",  SVC(kernel="rbf", C=0.5, random_state=42)),
                  ("RBF C=5.0",  SVC(kernel="rbf", C=5.0, random_state=42))]:
    pipe = make_pipeline(StandardScaler(), est).fit(X_tr, y_tr)
    print(f"{name:10s} acc={pipe.score(X_te, y_te):.3f} support_vecs={pipe.named_steps['svc'].n_support_.tolist()}")
# Linear C=1 acc=0.800 support_vecs=[49, 48]
# RBF C=0.5  acc=0.650 support_vecs=[65, 59]
# RBF C=5.0  acc=0.725 support_vecs=[54, 47]
```

- **Strength — Effective in high-dimensional, medium-sized datasets** (e.g. text, bioinformatics, image embeddings) with clear margins.
- **Weakness — Kernel SVM training scales roughly `O(N^2)` to `O(N^3)`**, making it impractical above ~50k rows (use `LinearSVC` or `SGDClassifier` instead), and `SVC` does not output calibrated probabilities unless `probability=True` (which adds internal CV cost).

> **Warning**
>
> Raising `C` and `gamma` together on an RBF SVM easily memorises the training set (`train = 1.00`) while collapsing on test. Tune them on a log grid (`[0.1, 1, 10, 100]`) inside a scaled `Pipeline`.

Go deeper: [Support Vector Machines & the Kernel Trick](machine-learning-course.html#24-svm) in the full course.

### Questions

1. Why did `Linear C=1` (`0.800`) beat `RBF C=0.5` (`0.650`) on Nestly's 160 training flats?

```text
Nestly's fast-rent rule is a linear combination of fair_rent - rent, distance, and balcony, with only 160 training rows.
```

#### 1. Match Kernel Complexity to True Boundary **Linear signal + small N**

When the underlying boundary is linear and `N` is small, an RBF kernel adds unnecessary flexibility and needs more support vectors (`[65, 59]` vs `[49, 48]`), increasing variance. Always compare `LinearSVC` / `kernel="linear"` against `kernel="rbf"`.

---

<a id="18-naive-bayes"></a>

## 18. Naive Bayes & Probabilistic Models

### Theory

- **Rule** `P(y | x) proportional to P(y) * prod P(x_j | y)` <!-- great -->
- **Speed** `O(N * p) single pass` <!-- great -->
- **Smoothing** `Laplace alpha=1.0 prevents zero probabilities` <!-- good -->

**Naive Bayes** applies Bayes' theorem to classify a sample by multiplying the class prior $P(y)$ by the likelihood of each feature $P(x_j \mid y)$, making the **"naive" assumption** that features are conditionally independent given the class.

1. **Three main flavours**:
   1. `MultinomialNB`: counts or TF-IDF weights — the classic lightning-fast baseline for text (Nestly scam-listing detection).
   2. `GaussianNB`: models each continuous feature per class with a bell curve (mean & variance).
   3. `BernoulliNB`: binary word presence (`0/1`).
2. **Laplace smoothing (`alpha=1.0`)**: if the word `"crypto"` never appeared in genuine training listings, raw probability $P(\text{"crypto"} \mid \text{genuine}) = 0$ would wipe out the entire product. Adding `alpha` pseudo-counts prevents zero-probability collapse.
3. **Why it works despite the naive assumption**: even though words like `"wire"` and `"transfer"` are strongly correlated, Naive Bayes still ranks the right class highest — its **classification boundary** is often surprisingly strong even when its raw probabilities are overly extreme (close to `0.0` or `1.0`).

> **Diagram:** `mlc18-naive-bayes-flow` — Naive Bayes Multiplies Independent Word Evidence into a Class Score. Listing text → word counts → per-word likelihoods (with Laplace `+1`) × class prior → `P(scam) = 1.00`.

> **Analogy** 🎬
>
> **Picture it — a checklist of independent clues**
>
> A moderator spots `"wire"`, `"transfer"`, `"post"`, `"deposit"` and tallies each clue separately without checking whether two clues came from the same sentence. The final tally is still right almost every time.

> **Interactive animation:** `mlc18-nb-scoring`

```python
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline
from nestly import LISTINGS  # 12 Nestly listing texts (0 = genuine, 1 = scam)

texts, labels = zip(*LISTINGS)
nb = make_pipeline(CountVectorizer(), MultinomialNB(alpha=1.0)).fit(texts, labels)

new_ads = [
    "Bright studio near park, viewing Saturday",
    "Pay deposit by wire transfer today, keys by post",
]
print("P(scam):", nb.predict_proba(new_ads)[:, 1].round(3))  # P(scam): [0.01 1.  ]
print("Preds:  ", nb.predict(new_ads).tolist())            # Preds:   [0, 1]
```

- **Strength — Blazing fast training and inference, tiny memory, handles 100k+ sparse text features effortlessly.** Ideal first baseline for NLP classification.
- **Weakness — Poorly calibrated probabilities and cannot learn feature interactions.** If you need accurate probabilities (not just rankings), calibrate it ([topic 24](#24-calibration-shap)) or use Logistic Regression.

> **Warning**
>
> Do not trust raw `predict_proba()` from Naive Bayes for cost-sensitive thresholds — because it double-counts correlated features, probabilities crowd near `0.001` and `0.999`.

Go deeper: [Naive Bayes & Discriminant Analysis](machine-learning-course.html#26-naive-bayes-lda) in the full course.

### Questions

1. What goes wrong if you set `MultinomialNB(alpha=0.0)` on Nestly's scam detector?

```text
A genuine new listing arrives containing the word "terrace", which never appeared in the 12 training listings.
```

#### 1. Zero-Frequency Collapse **Always keep `alpha > 0`**

With `alpha=0.0`, $P(\text{"terrace"} \mid \text{genuine}) = 0$ and $P(\text{"terrace"} \mid \text{scam}) = 0$, zeroing out the likelihood product for both classes. Setting `alpha=1.0` (Laplace smoothing) assigns a small non-zero probability to unseen words.

---

<a id="19-gradient-boosting"></a>

## 19. Gradient Boosting, HistGradientBoosting, XGBoost & LightGBM

### Theory

- **Core idea** `Build shallow trees sequentially to fix previous errors` <!-- great -->
- **Tabular king** `HistGradientBoosting · XGBoost · LightGBM` <!-- great -->
- **Key knobs** `learning_rate · max_iter (n_estimators) · max_leaf_nodes · early_stopping` <!-- good -->

While Random Forests build independent deep trees in **parallel** to reduce variance, **Gradient Boosting** builds shallow trees **one after another**, where each new tree predicts the **residuals** (negative gradients of the loss) left behind by the ensemble so far — directly reducing **bias**.

1. **Sequential residual fitting**: start with a constant prediction (e.g., mean rent `1066 EUR`). Tree 1 fits the misses `y - y_hat`. Update `y_hat += learning_rate * tree_1(X)`. Tree 2 fits the new smaller misses, and so on.
2. **Shrinkage (`learning_rate`) + `early_stopping`**: small steps (`0.03–0.1`) with more trees generalise much better than big steps; `early_stopping=True` stops adding trees as soon as validation loss plateaus, preventing overfitting.
3. **Histogram-based boosting (`HistGradientBoostingRegressor`, XGBoost, LightGBM)**: bins continuous features into `<= 255` buckets, making split finding orders of magnitude faster on large datasets, with native support for **missing values** (`NaN`) and **categorical features**.
4. **XGBoost vs LightGBM vs CatBoost**: all three are industrial-grade gradient-boosted decision trees (GBDTs) with L1/L2 leaf regularisation and GPU support; LightGBM grows trees **leaf-wise** (fast on huge tables), XGBoost defaults to **depth-wise** (`hist`), and CatBoost excels on high-cardinality categories.

> **Diagram:** `mlc19-boosting-chain` — Gradient Boosting Fixes Residual Errors Tree by Tree. Base `1066 EUR` + `0.05 * Tree 1` + `0.05 * Tree 2` + ... shrinks Nestly error step by step until early stopping halts at iteration 159.

> **Analogy** 🎬
>
> **Picture it — a relay team of golfers**
>
> Golfer 1 drives the ball near the green. Golfer 2 does not start from the tee — she plays from where Golfer 1 landed to fix the remaining error. Golfer 3 putts it into the hole.

> **Interactive animation:** `mlc19-gbdt-residuals`

```python
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rent_eur"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)

hgb = HistGradientBoostingRegressor(
    max_iter=200, learning_rate=0.05, max_leaf_nodes=15,
    early_stopping=True, random_state=42
).fit(X_tr, y_tr)
print(f"iters={hgb.n_iter_} test_rmse={root_mean_squared_error(y_te, hgb.predict(X_te)):.1f} R2={hgb.score(X_te, y_te):.3f}")
# iters=159 test_rmse=87.9 R2=0.929
```

- **Strength — State-of-the-art accuracy on structured tabular data**, handles mixed feature types, non-linear interactions, and missing values natively.
- **Weakness — Can overfit noisy/tiny datasets if `max_iter` or `max_leaf_nodes` is unchecked**, trains sequentially (harder to parallelise across trees than Random Forests), and still cannot extrapolate outside training ranges.

> **Tip**
>
> Unlike Random Forests, adding too many trees in Gradient Boosting **can** overfit. Always enable `early_stopping=True` (or tune `n_estimators` with CV) and pair a small `learning_rate` (`0.05`) with shallow leaves (`max_leaf_nodes=15–31`).

Go deeper: [Gradient Boosting & HistGradientBoosting](machine-learning-course.html#30-gradient-boosting) and [XGBoost & LightGBM](machine-learning-course.html#31-xgboost-lightgbm) in the full course.

### Questions

1. Random Forest vs Gradient Boosting: which fixes variance and which fixes bias?

```text
You have a noisy 500-row table and a clean 500,000-row table with subtle feature interactions.
```

#### 1. Parallel Variance Reduction vs Sequential Bias Reduction **Choose by data regime**

1. **Random Forest** averages deep, high-variance trees in parallel — forgiving on small/noisy data with little tuning.
2. **Gradient Boosting** chains shallow, high-bias trees sequentially to eliminate residual bias — usually wins on medium-to-large tabular datasets once `learning_rate`, leaf size and `early_stopping` are tuned.

---

<a id="20-stacking-voting"></a>

## 20. Ensembling Beyond Boosting: Voting & Stacking

### Theory

- **Voting** `Average predictions (reg) or probabilities (soft clf)` <!-- good -->
- **Stacking** `Train a meta-learner on out-of-fold predictions` <!-- great -->
- **Key ingredient** `Model diversity (linear + tree + kernel/NN)` <!-- great -->

Bagging and boosting combine trees of the same family. **Voting** and **Stacking** combine **diverse model families** — for example, a smooth `Ridge` model that extrapolates cleanly + a `RandomForest` + a `HistGradientBoosting` model — so their different errors cancel out.

1. **Voting**:
   1. Regression (`VotingRegressor`): simple (or weighted) average of base predictions.
   2. Classification (`VotingClassifier`): **soft voting** averages predicted probabilities (almost always better than **hard voting** on class labels because confident models carry more weight).
2. **Stacking (`StackingRegressor` / `StackingClassifier`)**: trains a simple **meta-learner** (usually `Ridge` or `LogisticRegression`) on the base models' predictions to learn optimal combination weights.
3. **Why out-of-fold predictions are mandatory**: if you train the meta-learner on the base models' *in-sample* training predictions, an overfit Random Forest looks artificially perfect and gets all the weight. scikit-learn's `StackingRegressor(..., cv=5)` automatically generates **out-of-fold** predictions so the meta-learner judges each base model honestly.

> **Diagram:** `mlc20-stacking-arch` — Stacking Combines Diverse Base Models via Out-of-Fold Meta-Features. `Ridge` + `RandomForest` + `HistGB` produce 5-fold out-of-fold predictions → `Ridge` meta-learner learns weights → `test RMSE = 70.2 EUR`.

> **Analogy** 🎬
>
> **Picture it — a panel of specialists with a chief editor**
>
> An economist (linear model), a local broker (k-NN), and a surveyor (tree ensemble) each submit an estimate. **Voting** averages them equally; **stacking** lets a chief editor learn how much to trust each specialist based on their past track record on unseen flats.

> **Interactive animation:** `mlc20-ensemble-blend`

```python
from sklearn.ensemble import (HistGradientBoostingRegressor, RandomForestRegressor,
                              StackingRegressor, VotingRegressor)
from sklearn.linear_model import Ridge
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rent_eur"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)

base = [
    ("ridge", make_pipeline(StandardScaler(), Ridge(alpha=1.0))),
    ("rf",    RandomForestRegressor(n_estimators=100, max_depth=8, random_state=42)),
    ("hgb",   HistGradientBoostingRegressor(max_iter=100, random_state=42)),
]
vr = VotingRegressor(base).fit(X_tr, y_tr)
sr = StackingRegressor(base, final_estimator=Ridge(alpha=1.0), cv=5).fit(X_tr, y_tr)
print("Voting RMSE:  ", round(root_mean_squared_error(y_te, vr.predict(X_te)), 1))  # Voting RMSE:   78.7
print("Stacking RMSE:", round(root_mean_squared_error(y_te, sr.predict(X_te)), 1))  # Stacking RMSE: 70.2
```

- **Strength — Often squeezes out the last 1–3% of accuracy** when base models make uncorrelated mistakes (notice Stacking dropped RMSE from `78.7` to `70.2` by weighting the linear model appropriately).
- **Weakness — Higher latency, memory, and maintenance complexity.** Rarely worth it in production if a single tuned GBDT is within 0.5% of the stack.

> **Warning**
>
> Ensembling three nearly identical Random Forests gives almost zero benefit — diversity across model families (or feature sets) is what makes stacking work.

Go deeper: [Voting, Stacking & AdaBoost](machine-learning-course.html#32-stacking-voting) in the full course.

### Questions

1. Why did `StackingRegressor` (`70.2 EUR`) beat `VotingRegressor` (`78.7 EUR`) on the exact same three base models?

```text
On Nestly's mostly linear rent data, Ridge achieves ~68 EUR RMSE while RF and HistGB sit around ~88 EUR RMSE.
```

#### 1. Learned Weights vs Equal Weights **Meta-learner advantage**

`VotingRegressor` averages all three equally (`1/3` each), so the two tree models drag down Ridge's accuracy. `StackingRegressor` uses 5-fold out-of-fold predictions to see that Ridge is most accurate here and automatically assigns Ridge the largest weight.

---

<a id="unit-5"></a>

## Unit 5 — Features, Imbalance, Leakage, Calibration & Interpretability

Where it fits: the engineering craft that separates notebook demos from working models — turning raw signals and text into informative features, handling rare events, eliminating leakage, calibrating probabilities, and explaining predictions.

---

<a id="21-feature-engineering-text"></a>

## 21. Feature Engineering, Text (TF-IDF) & Feature Selection

### Theory

- **Tabular features** `Ratios · log1p · splines · cyclical sin/cos dates` <!-- great -->
- **Text features** `TfidfVectorizer(ngram_range=(1, 2))` <!-- great -->
- **Selection** `Filter (variance/MI) · Wrapper (RFE) · Embedded (Lasso/L1)` <!-- good -->

Better features beat fancier algorithms almost every time. **Feature engineering** expresses domain knowledge in numeric columns that models can use directly; **feature selection** drops redundant or noisy columns to cut overfitting and latency.

1. **High-leverage tabular transforms**:
   1. **Domain ratios & interactions**: `area_per_room = area_m2 / rooms` or `rent_per_m2` (only when `rent_eur` is an input, never when it is the target!).
   2. **Log transform (`np.log1p`)**: tames heavy right-skewed quantities (incomes, listing views, prices) so linear models and distances behave well.
   3. **Cyclical dates**: encode `month` (`1..12`) as `sin(2π·month/12)` and `cos(2π·month/12)` so December (`12`) sits right next to January (`1`).
   4. **High-cardinality categories**: target encoding (`TargetEncoder` in scikit-learn, computed out-of-fold inside a `Pipeline` to avoid leakage) beats creating 10,000 one-hot columns.
2. **Text features with TF-IDF**: `TfidfVectorizer` turns Nestly listing text into a sparse numeric matrix. It boosts terms that appear often in one listing (**TF**) while down-weighting common filler words like `"the"` or `"flat"` that appear in almost every listing (**IDF**). Adding bigrams (`ngram_range=(1, 2)`) captures phrases like `"wire transfer"` or `"by post"`.
3. **Feature selection**:
   1. **Filter**: fast statistical checks (`VarianceThreshold`, mutual information).
   2. **Embedded**: `Lasso` (L1) or tree importances (`SelectFromModel`).
   3. **Wrapper**: `RFE` (Recursive Feature Elimination) — slower, tests subsets directly.

> **Diagram:** `mlc21-tfidf-pipeline` — TF-IDF Turns Listing Text into Weighted Sparse Features. Raw ad → tokenise + bigrams (`"wire transfer"`, `"by post"`) → multiply TF × IDF → sparse feature vector for linear/NB classifier.

> **Analogy** 🎬
>
> **Picture it — highlighting the rare clues in a police report**
>
> Every flat listing says `"flat"` and `"room"`, so IDF turns their volume down. Only scam ads say `"gift card"` or `"wire transfer"`, so TF-IDF turns their volume way up.

> **Interactive animation:** `mlc21-feature-transform`

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from nestly import LISTINGS

texts, labels = zip(*LISTINGS)
tfidf = TfidfVectorizer(ngram_range=(1, 2), min_df=2)
X_txt = tfidf.fit_transform(texts)
print("Matrix shape:", X_txt.shape)                                # Matrix shape: (12, 44)
print("Sample terms:", tfidf.get_feature_names_out()[:6].tolist())
# Sample terms: ['abroad', 'after', 'and', 'by', 'by gift', 'by post']
```

- **Strength — Often delivers the single biggest jump in real-world accuracy**, especially on tabular and short-text problems.
- **Weakness — Easy to introduce leakage or high-dimensional bloat.** Always fit `TfidfVectorizer`, `TargetEncoder`, and feature selectors **inside** your `Pipeline` on training folds only.

> **Warning**
>
> Never run feature selection on the full dataset before cross-validation — picking the top 20 features using test labels creates massive optimistic bias even on pure random noise.

Go deeper: [Feature Engineering](machine-learning-course.html#33-feature-engineering) and [Text Features](machine-learning-course.html#34-text-features) in the full course.

### Questions

1. Why does `TfidfVectorizer(ngram_range=(1, 2))` catch `"no viewing"` better than unigrams alone?

```text
Genuine listing: "viewing on Saturday, no pets"
Scam listing:    "no viewing needed, pay deposit today"
```

#### 1. Word Order & Negation Capture **Bigrams preserve phrases**

Unigrams (`ngram_range=(1, 1)`) give both listings identical bag-of-words flags for `"no"` and `"viewing"`. Adding bigrams creates the distinct feature `"no viewing"`, which appears only in scam listings.

---

<a id="22-imbalanced-roc-thresholds"></a>

## 22. Imbalanced Data, ROC/PR Curves & Threshold Tuning

### Theory

- **Rare-class metric** `PR-AUC (average precision), NOT accuracy` <!-- great -->
- **First lever** `class_weight="balanced" + threshold tuning` <!-- great -->
- **Resampling rule** `SMOTE / undersampling ONLY inside training folds` <!-- ok -->

In scam detection, fraud, or equipment failure, positives may be only `0.5%` to `5%` of rows. Standard classifiers trained with default `0.5` thresholds often predict the majority class almost everywhere.

1. **ROC-AUC vs PR-AUC**:
   1. **ROC curve** plots True Positive Rate (Recall) vs False Positive Rate across all thresholds. **ROC-AUC** (`0.5` random, `1.0` perfect) measures ranking quality, but can look overly rosy (`0.95+`) when true negatives hugely outnumber positives.
   2. **Precision–Recall (PR) curve** ignores true negatives and focuses squarely on the rare positive class — **PR-AUC (`average_precision_score`)** is the honest metric for heavy imbalance.
2. **Threshold tuning (almost always your #1 tool)**: `predict()` hard-codes `p >= 0.5`, which assumes false positives and false negatives cost the same. Sweep the threshold on **validation** probabilities to optimise business cost (e.g. `min(cost_FP * FP + cost_FN * FN)` or target recall `>= 0.85`).
3. **Class weights vs resampling**:
   1. `class_weight="balanced"`: upweights rare-class errors in the loss with zero data duplication.
   2. **Oversampling (SMOTE) / undersampling**: only apply **inside** each CV training fold (via `imblearn.pipeline.Pipeline`), never before splitting — otherwise synthetic copies of a row leak across train and validation! Note that resampling shifts predicted probabilities, so recalibrate afterwards.

> **Diagram:** `mlc22-threshold-shift` — Moving the Decision Threshold Trades Precision for Recall. Nestly fast-rent probabilities on 40 test flats: `thr=0.7` (P=1.00, R=0.13) vs `thr=0.5` (P=1.00, R=0.40) vs `thr=0.3` (P=0.72, R=0.87, F1=0.79).

> **Analogy** 🎬
>
> **Picture it — adjusting airport security sensitivity**
>
> Raising the metal detector threshold means almost no false alarms (high precision), but dangerous items slip through (low recall). Lowering the threshold catches almost everything (high recall) at the cost of more bag checks.

> **Interactive animation:** `mlc22-roc-pr-sweep`

```python
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (average_precision_score, f1_score, precision_score,
                             recall_score, roc_auc_score)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "distance_km", "has_balcony", "rent_eur"]]
y = flats["rented_in_7_days"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

clf = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_tr, y_tr)
probs = clf.predict_proba(X_te)[:, 1]
print("ROC-AUC:", round(roc_auc_score(y_te, probs), 3),
      "PR-AUC:", round(average_precision_score(y_te, probs), 3))
# ROC-AUC: 0.936 PR-AUC: 0.902

for thr in (0.3, 0.5, 0.7):
    yhat = (probs >= thr).astype(int)
    print(f"thr={thr}: P={precision_score(y_te, yhat):.3f} R={recall_score(y_te, yhat):.3f} F1={f1_score(y_te, yhat):.3f}")
# thr=0.3: P=0.722 R=0.867 F1=0.788
# thr=0.5: P=1.000 R=0.400 F1=0.571
# thr=0.7: P=1.000 R=0.133 F1=0.235
```

- **Strength — Aligns classification decisions directly with real-world asymmetric costs** without changing the underlying model.
- **Weakness — Tuning the threshold on the test set leaks test information.** Use validation/out-of-fold probabilities (`TunedThresholdClassifierCV` in scikit-learn) to choose the cutoff.

> **Warning**
>
> Never run SMOTE on the full dataset before `train_test_split`: synthetic neighbours generated from test rows leak directly into training and produce wildly fake CV scores.

Go deeper: [Imbalanced Data](machine-learning-course.html#38-imbalanced-data) and [Metrics in Depth](machine-learning-course.html#42-metrics-in-depth) in the full course.

### Questions

1. Picking a threshold on Nestly's fast-rent classifier when missing a hot flat costs 3x a false alert

```text
Using the outputs above:
- thr=0.5 -> Precision=1.000, Recall=0.400, F1=0.571
- thr=0.3 -> Precision=0.722, Recall=0.867, F1=0.788
Which threshold should Nestly deploy?
```

#### 1. Cost-Aligned Cutoff **`thr = 0.3`**

Lowering the threshold from `0.5` to `0.3` more than doubles recall (`0.400 -> 0.867`) and lifts F1 from `0.571` to `0.788`, catching 13 of 15 fast-renting flats at the modest cost of 5 false alerts.

---

<a id="23-leakage-and-cv"></a>

## 23. Data Leakage & Honest Validation (Groups & Time)

### Theory

- **Definition** `Training uses info unavailable at prediction time` <!-- bad -->
- **Repeated entities** `GroupKFold / StratifiedGroupKFold` <!-- great -->
- **Chronological data** `TimeSeriesSplit (never shuffle)` <!-- great -->

**Data leakage** is the #1 silent killer of ML projects: your cross-validation score looks phenomenal (`R² = 0.99`), then the model collapses the day it hits production. Leakage happens whenever information from the test set or the future sneaks into training.

1. **Three classic leakage traps**:
   1. **Preprocessing leakage**: fitting `StandardScaler`, `SimpleImputer`, `PCA` or `TfidfVectorizer` on all rows before splitting. **Fix**: put every transformer inside a `Pipeline`.
   2. **Target / future leakage**: including a feature that is only recorded *after* the outcome happens — e.g. using `number_of_viewings_in_week_1` or `signed_contract_fee` to predict `rented_in_7_days` at listing time! **Fix**: audit every column's timestamp against the exact moment of prediction.
   3. **Duplicate / group leakage**: one landlord owns 5 flats in Nestly. A random split puts 4 in train and 1 in test, so the model memorises that landlord's pricing style rather than generalising to new landlords. **Fix**: `GroupKFold` (or `StratifiedGroupKFold`) keeps every landlord's flats strictly in either train or validation.
2. **Time-ordered data**: when predicting next month's demand or future rents, random splits let future months train the model to predict past months. Use **`TimeSeriesSplit`** (train on past, validate on future).

> **Diagram:** `mlc23-leakage-cv` — Match the CV Splitter to Your Data Structure. Random `KFold` (i.i.d. rows) vs `GroupKFold` (keep landlord groups whole) vs `TimeSeriesSplit` (past trains, future tests).

> **Analogy** 🎬
>
> **Picture it — checking the timestamp on every clue**
>
> Before letting any feature into your model, ask: "If a brand-new flat is posted on Nestly at 09:00 Monday, do we already know this value at 09:00 Monday?" If the answer is no, delete the column.

> **Interactive animation:** `mlc23-cv-splitters`

```python
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import GroupKFold, cross_val_score
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rent_eur"]
landlord_id = np.repeat(np.arange(40), 5)  # 40 landlords, 5 flats each

gkf = GroupKFold(n_splits=5)
scores = -cross_val_score(LinearRegression(), X, y, cv=gkf, groups=landlord_id,
                          scoring="neg_root_mean_squared_error")
print("GroupKFold RMSE:", scores.round(1), "mean:", round(scores.mean(), 1))
# GroupKFold RMSE: [75.  71.9 71.9 88.7 70.4] mean: 75.6
```

- **Strength — Guarantees your offline validation mimics production reality.** Catching leakage early saves weeks of wasted deployment effort.
- **Weakness — Honest CV scores are always slightly lower than leaky ones.** Treat a suspiciously huge accuracy jump as a red flag to investigate, not a reason to celebrate.

> **Warning**
>
> If a single new feature suddenly jumps your AUC from `0.78` to `0.99`, stop immediately — 9 times out of 10 it is target leakage.

Go deeper: [Data Leakage & Common Pitfalls](machine-learning-course.html#39-leakage-pitfalls) and [Cross-Validation Strategies](machine-learning-course.html#40-cv-strategies) in the full course.

### Questions

1. Spotting the leaky feature in a Nestly listing-time model

```text
Nestly wants to predict rented_in_7_days the instant a landlord clicks "Publish".
Candidate features: area_m2, distance_km, listing_photo_count, days_until_first_inquiry, price_reduction_count.
Which two features leak future information?
```

#### 1. Timestamp Audit at Publish Time **Drop post-publish columns**

`days_until_first_inquiry` and `price_reduction_count` only happen *after* the listing goes live and strongly encode whether it struggled to rent. Both are unavailable at publish time and must be removed.

---

<a id="24-calibration-shap"></a>

## 24. Probability Calibration & Model Interpretation (SHAP)

### Theory

- **Calibration** `Predicted 0.70 should happen ~70% of the time` <!-- great -->
- **Global importance** `Permutation importance (test set, model-agnostic)` <!-- good -->
- **Local explanation** `SHAP values sum from base rate to prediction` <!-- great -->

Two questions always arise before shipping a model: "Can we trust its predicted probabilities?" and "Why did it make this specific prediction?"

1. **Probability calibration**:
   1. A model is **well-calibrated** when events given `p = 0.70` occur roughly `70%` of the time. Logistic regression is usually well-calibrated; Random Forests, SVMs, Naive Bayes and deep nets often are not.
   2. Check with a **calibration curve (reliability diagram)** and **Brier score** (mean squared error of probabilities; lower is better).
   3. Fix with `CalibratedClassifierCV(estimator, method="sigmoid")` (**Platt scaling**, best for small data) or `method="isotonic"` (flexible, needs >1,000 samples).
2. **Model interpretation**:
   1. **Permutation importance** (`permutation_importance`): shuffle one feature column on the **validation/test set** and measure how much the score drops. Works for any model and avoids the high-cardinality bias of tree impurity importances.
   2. **Partial Dependence (PDP)**: shows the average effect of varying one feature (e.g. `area_m2`) across all flats.
   3. **SHAP (SHapley Additive exPlanations)**: assigns every feature an exact additive contribution for **one single prediction**, e.g. `base 1066 EUR + area (+180) - distance (-75) + balcony (+68) = 1239 EUR`.

> **Diagram:** `mlc24-shap-waterfall` — SHAP Explains One Prediction as Additive Feature Shifts. Base rent `1066 EUR` + `area_m2 (+180)` + `has_balcony (+68)` - `distance_km (-75)` - `age_years (-17)` = `1222 EUR`.

> **Analogy** 🎬
>
> **Picture it — a weather forecaster and an itemised receipt**
>
> **Calibration** checks whether "70% chance of rain" actually rains 7 days out of 10. **SHAP** prints an itemised receipt showing exactly how many euros each flat attribute added or subtracted from the average rent.

> **Interactive animation:** `mlc24-perm-shap`

```python
from sklearn.calibration import CalibratedClassifierCV
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.metrics import brier_score_loss
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
Xc = flats[["area_m2", "distance_km", "has_balcony", "rent_eur"]]
yc = flats["rented_in_7_days"]
X_tc, X_vc, y_tc, y_vc = train_test_split(Xc, yc, test_size=0.2, stratify=yc, random_state=42)
clf = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_tc, y_tc)
cal = CalibratedClassifierCV(clf, method="sigmoid", cv=5).fit(X_tc, y_tc)
print("Brier raw/cal:", round(brier_score_loss(y_vc, clf.predict_proba(X_vc)[:, 1]), 3),
      round(brier_score_loss(y_vc, cal.predict_proba(X_vc)[:, 1]), 3))
# Brier raw/cal: 0.141 0.132

Xr = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
X_tr, X_te, y_tr, y_te = train_test_split(Xr, flats["rent_eur"], test_size=0.2, random_state=42)
lr = LinearRegression().fit(X_tr, y_tr)
pi = permutation_importance(lr, X_te, y_te, n_repeats=10, random_state=42)
print({c: round(float(v), 3) for c, v in zip(Xr.columns, pi.importances_mean)})
# {'area_m2': 1.594, 'rooms': 0.001, 'distance_km': 0.103, 'age_years': 0.02, 'has_balcony': 0.011}
```

- **Strength — Turns black-box models into auditable, trustworthy systems** required in pricing, credit, healthcare and debugging.
- **Weakness — Correlated features split permutation importance** (notice `rooms` got `0.001` because `area_m2` carried the shared size signal), and explanations show **model correlation, not real-world causation**.

> **Warning**
>
> Never interpret a SHAP or permutation importance plot as a causal claim ("adding a balcony causes +68 EUR") without a causal study — it only explains what the *model* relied on.

Go deeper: [Probability Calibration](machine-learning-course.html#43-calibration-thresholds) and [Model Interpretation](machine-learning-course.html#45-interpretation) in the full course.

### Questions

1. Why did `rooms` score only `0.001` in permutation importance even though bigger flats have more rooms?

```text
Permutation importance output: area_m2 = 1.594, distance_km = 0.103, age_years = 0.020, has_balcony = 0.011, rooms = 0.001.
```

#### 1. Collinearity Masks Shared Signal **Check correlation**

In Nestly, `rooms` is strongly correlated with `area_m2`, and `area_m2` already captures almost all size variance (`+9.53 EUR/m²` vs `+7.62 EUR/room`). Shuffling `rooms` barely hurts test `R²` because `area_m2` remains intact.

---

<a id="unit-6"></a>

## Unit 6 — Advanced Unsupervised, Time Series, Deep Learning, MLOps & Cheat Sheet

Where it fits: handling arbitrary cluster shapes and anomalies, forecasting across time, understanding neural networks and modern deep architectures, shipping models safely in production, and reviewing the entire subject in one cheat sheet.

---

<a id="25-clustering-anomaly"></a>

## 25. Density Clustering (DBSCAN/HDBSCAN), GMMs & Anomaly Detection

### Theory

- **DBSCAN / HDBSCAN** `Finds arbitrary shapes + flags noise (-1)` <!-- great -->
- **GMM + EM** `Soft cluster probabilities + elliptical shapes` <!-- good -->
- **Anomaly detection** `IsolationForest isolates rare outliers in few splits` <!-- great -->

k-Means fails whenever clusters have curved shapes, unequal sizes, or noisy outliers. Three unsupervised tools cover the rest of the landscape:

1. **DBSCAN & HDBSCAN** (density-based clustering): groups points that lie inside dense neighbourhoods (`eps` radius with at least `min_samples` neighbours) and labels sparse isolated points as **noise (`-1`)**. You do not pick `k` upfront. **HDBSCAN** (built into scikit-learn as `HDBSCAN`) removes the brittle global `eps` threshold and handles varying densities automatically.
2. **Gaussian Mixture Models (GMM)**: models data as a mixture of `k` elliptical bell curves fitted by **Expectation–Maximisation (EM)**. Unlike k-Means' hard labels, `gmm.predict_proba(X)` returns **soft probabilities** (e.g., 70% professional, 30% family) and supports model selection via **BIC / AIC**.
3. **Anomaly / Outlier Detection (`IsolationForest`)**: builds random trees and measures how many splits it takes to isolate each flat. Normal points sit deep in dense clusters (many splits); rare anomalies (a 20 m² flat listed at 4,500 EUR) get isolated near the root in just a few splits.

> **Diagram:** `mlc25-density-anomaly` — Choosing Between DBSCAN, GMM and Isolation Forest. Left: DBSCAN traces dense regions & tags `-1` noise; middle: GMM fits soft ellipses; right: Isolation Forest isolates an outlier in 2 splits vs 6 for normal points.

> **Analogy** 🎬
>
> **Picture it — spotting constellations and stray meteors**
>
> **DBSCAN** connects stars that sit close together into arbitrarily shaped constellations and ignores stray points. **Isolation Forest** asks: "How many random cuts across the sky before this point stands all alone?" Outliers stand alone almost immediately.

> **Interactive animation:** `mlc25-isolation-splits`

```python
import numpy as np
from sklearn.cluster import DBSCAN
from sklearn.ensemble import IsolationForest
from sklearn.mixture import GaussianMixture
from sklearn.preprocessing import StandardScaler
from nestly import load_renters

X_sc = StandardScaler().fit_transform(load_renters())

db = DBSCAN(eps=0.6, min_samples=5).fit(X_sc)
gmm = GaussianMixture(n_components=3, random_state=42).fit(X_sc)
iso = IsolationForest(contamination=0.05, random_state=42).fit(X_sc)

n_clusters = len(set(db.labels_) - {-1})
print(f"DBSCAN clusters={n_clusters} noise={int(np.sum(db.labels_ == -1))}")
# DBSCAN clusters=3 noise=0
print(f"GMM BIC={gmm.bic(X_sc):.1f} IsoForest outliers={int(np.sum(iso.predict(X_sc) == -1))}")
# GMM BIC=373.6 IsoForest outliers=8
```

- **Strength — Handles non-spherical clusters, soft memberships and unlabelled fraud/error detection.**
- **Weakness — DBSCAN struggles when clusters have very different densities** (use `HDBSCAN` instead), and `IsolationForest`'s `contamination` sets an expected outlier rate that should be tuned against domain review.

> **Tip**
>
> Remember scikit-learn's anomaly convention: `predict()` returns **`+1` for inliers** and **`-1` for outliers** (not `0` and `1`).

Go deeper: [Clustering Beyond k-Means](machine-learning-course.html#46-clustering-in-depth) and [Anomaly & Novelty Detection](machine-learning-course.html#50-anomaly-detection) in the full course.

### Questions

1. Picking the right unsupervised tool for three Nestly tasks

```text
(a) Flag bizarre rental listings (e.g. 500 m2 at 200 EUR) with no fraud labels.
(b) Assign each renter a probability of belonging to each of 3 budget tiers.
(c) Cluster GPS coordinates of flats along a winding riverfront while ignoring isolated rural listings.
```

#### 1. Match Geometry & Output Type **Three distinct tools**

1. **(a) `IsolationForest`**: designed specifically to isolate rare unlabelled anomalies.
2. **(b) `GaussianMixture`**: outputs soft cluster probabilities via `predict_proba()`.
3. **(c) `DBSCAN` / `HDBSCAN`**: follows arbitrary non-spherical shapes along the river and tags isolated rural listings as `-1` noise.

---

<a id="26-time-series"></a>

## 26. Time Series Forecasting with ML

### Theory

- **Components** `Trend + Seasonality + Noise` <!-- great -->
- **Tabular framing** `Lag features (y_{t-1}, y_{t-12}) + rolling stats` <!-- great -->
- **Validation** `TimeSeriesSplit (strictly chronological)` <!-- great -->

**Time series** data — like Nestly's monthly viewing requests (`load_demand()`, 48 months with an upward trend and a September student peak) — breaks the i.i.d. assumption because today's value depends on yesterday's.

1. **Always start with a naive baseline**: **naive** ($\hat{y}_t = y_{t-1}$) or **seasonal naive** ($\hat{y}_t = y_{t-12}$, same month last year). Any ML model must beat this bar on chronological splits.
2. **Feature engineering for tabular ML forecasters**: turn the series into supervised rows using **lags** (`demand.shift(1)`, `demand.shift(12)`), **shifted rolling means** (`demand.shift(1).rolling(3).mean()`), and calendar features (month `sin`/`cos`, holidays).
3. **Chronological validation (`TimeSeriesSplit`)**: train on months `1..k`, test on `k+1..k+h`, then expand the window forward. Never shuffle!
4. **Multi-step horizons**: forecast $h$ steps ahead either **recursively** (feed predictions back as lags — errors accumulate) or **directly** (one model per horizon $h$).

> **Diagram:** `mlc26-time-series-split` — Expanding-Window Validation Prevents Future Leakage. Three chronological folds on Nestly's 48-month demand series: blue past trains, amber future tests; lag features beat seasonal naive (`51 / 55 / 35` vs `114.8` RMSE).

> **Analogy** 🎬
>
> **Picture it — forecasting tomorrow's weather without reading tomorrow's paper**
>
> Every rolling average or scaling statistic must use `.shift(1)` so it looks strictly backward in time. Using the current month's demand inside a rolling mean is peeking at tomorrow's newspaper.

> **Interactive animation:** `mlc26-ts-window`

```python
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import TimeSeriesSplit
from nestly import load_demand

demand = load_demand()  # 48 monthly viewing request counts
df = pd.DataFrame({
    "y": demand,
    "lag1": demand.shift(1),
    "lag12": demand.shift(12),
    "roll3": demand.shift(1).rolling(3).mean(),  # shift(1) avoids look-ahead leakage
}).dropna()

tscv = TimeSeriesSplit(n_splits=3)
rmses = []
for tr, te in tscv.split(df):
    m = LinearRegression().fit(df.iloc[tr][["lag1", "lag12", "roll3"]], df.iloc[tr]["y"])
    rmses.append(round(root_mean_squared_error(df.iloc[te]["y"], m.predict(df.iloc[te][["lag1", "lag12", "roll3"]])), 1))

print("TimeSeriesSplit RMSEs:", rmses)                                         # TimeSeriesSplit RMSEs: [51.0, 55.1, 34.7]
print("Seasonal naive RMSE:  ", round(root_mean_squared_error(df["y"], df["lag12"]), 1))  # Seasonal naive RMSE:   114.8
```

- **Strength — Lets you bring Ridge, LightGBM and external features (promotions, weather) directly to forecasting.**
- **Weakness — Tree models cannot extrapolate an upward trend.** If demand climbs past all historical maxima, detrend the series, predict first differences (`y_t - y_{t-1}`), or use a linear/hybrid model.

> **Warning**
>
> Computing `demand.rolling(3).mean()` *without* `.shift(1)` includes `y_t` itself inside the feature predicting `y_t` — a classic silent look-ahead leak.

Go deeper: [Time Series Forecasting with Machine Learning](machine-learning-course.html#51-time-series) in the full course.

### Questions

1. Why did `roll3 = demand.shift(1).rolling(3).mean()` beat `seasonal_naive` (`114.8` RMSE) by more than half?

```text
Nestly's demand rises by +9 requests every month on top of a repeating September peak.
```

#### 1. Trend + Seasonality Combined **Lag 1 + Lag 12**

Seasonal naive (`lag12`) captures the September peak but ignores the `+9/month` upward trend (`+108/year`), leaving `114.8` RMSE. Combining `lag1`, `lag12` and `roll3` captures both the recent trend level and the 12-month seasonal wave, cutting RMSE to `35–55`.

---

<a id="27-neural-networks-backprop"></a>

## 27. Neural Networks & Backpropagation

### Theory

- **Building block** `Neuron: a = activation(w · x + b)` <!-- great -->
- **Training** `Forward pass -> Loss -> Backprop (chain rule) -> Adam` <!-- great -->
- **Regularisation** `Dropout · Weight decay (L2) · Early stopping` <!-- good -->

A **Multi-Layer Perceptron (MLP)** stacks layers of linear transformations followed by non-linear **activation functions**. Instead of hand-engineering polynomial interactions, hidden layers automatically learn layered representations of the input.

1. **Why non-linear activations are mandatory**: stacking linear layers without an activation collapses into one single linear layer ($W_2(W_1 x) = (W_2 W_1)x$). **ReLU** ($\max(0, z)$) is the standard hidden activation (fast, avoids saturation for $z > 0$); output activations match the task (identity for regression, sigmoid for binary, softmax for multiclass).
2. **Backpropagation**: computes the exact gradient of the loss with respect to every weight in the network by applying the **chain rule** backward from output to input in one reverse pass.
3. **Optimiser (`Adam` / `AdamW`)**: improves on plain SGD by combining **momentum** (smoothing noisy gradients) with per-parameter **adaptive learning rates**.
4. **Preventing overfitting & instability**: scale inputs, use smart weight initialisation (He for ReLU, Xavier for tanh), apply **dropout** (randomly zeroing activations during training), **weight decay** (L2), **batch/layer normalisation**, and **early stopping**.

> **Diagram:** `mlc27-mlp-backprop` — Forward Pass Predicts; Backpropagation Sends Gradients Backward. Input layer (4 Nestly features) → Hidden 1 (ReLU) → Hidden 2 (ReLU) → Sigmoid output (`P = 0.75`), with amber reverse arrows showing chain-rule gradient updates.

> **Analogy** 🎬
>
> **Picture it — a chain of editors revising a draft**
>
> The **forward pass** writes the article from notes to final headline. When the reader flags an error (the **loss**), **backpropagation** sends specific blame backward to each editor in proportion to how much their edit caused the error.

> **Interactive animation:** `mlc27-forward-backprop`

```python
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "distance_km", "has_balcony", "rent_eur"]]
y = flats["rented_in_7_days"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

mlp = make_pipeline(
    StandardScaler(),
    MLPClassifier(hidden_layer_sizes=(16, 8), max_iter=600, random_state=42)
).fit(X_tr, y_tr)
print("MLP test acc:", round(mlp.score(X_te, y_te), 3))  # MLP test acc: 0.775
```

- **Strength — Universal function approximator** and the foundation of all modern vision, audio and language models (trained in PyTorch/JAX on GPUs for large scale).
- **Weakness — Needs more data, careful tuning and scaling**, and on small-to-medium tabular tables (like Nestly's 200 flats), Logistic Regression or Gradient Boosting usually matches or beats an MLP with far less effort.

> **Warning**
>
> Always standardise inputs before an MLP — unscaled inputs saturate sigmoid/tanh activations and cause exploding or vanishing gradients.

Go deeper: [Neural Networks](machine-learning-course.html#52-neural-networks) and [Backpropagation & Optimisers](machine-learning-course.html#53-backprop-optimisers) in the full course.

### Questions

1. What happens if you replace every `ReLU` activation in a 3-layer MLP with the identity function `f(z) = z`?

```text
Layer 1: h1 = W1 x + b1
Layer 2: h2 = W2 h1 + b2
Output:  y_hat = W3 h2 + b3
```

#### 1. Collapse to a Single Linear Model **No non-linearity**

Substituting $h_1$ and $h_2$ yields $\hat{y} = (W_3 W_2 W_1) x + b'$, which is mathematically identical to a single linear regression layer regardless of depth. Non-linear activations are what let deep networks bend decision boundaries.

---

<a id="28-deep-architectures"></a>

## 28. Deep Learning Architectures: CNNs, RNNs & Transformers

### Theory

- **CNNs** `Spatial locality & weight sharing -> images, audio spectrograms` <!-- great -->
- **RNNs / LSTMs** `Step-by-step hidden state -> sequential streams` <!-- ok -->
- **Transformers** `Self-attention over all tokens in parallel -> text, code, multimodal` <!-- great -->

Plain MLPs connect every input to every neuron — fine for 20 tabular columns, disastrous for a `224 × 224` listing photo (150k pixels) or a 1,000-word contract. Modern deep architectures bake **inductive bias** (structural assumptions about the data) directly into the layers.

1. **Convolutional Neural Networks (CNNs)**: slide small shared filters (kernels) across an image to detect local edges → textures → objects (rooms, balconies). **Weight sharing** and **pooling** make them parameter-efficient and translation-invariant.
2. **Recurrent Neural Networks (RNNs / LSTMs / GRUs)**: read a sequence one token at a time, updating a hidden memory vector. Largely superseded for long text by Transformers because sequential steps cannot parallelise across time and struggle with long-range dependencies.
3. **Transformers & Self-Attention**: let every token attend directly to every other token in parallel via scaled dot-product attention $\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V$, plus positional encodings so order is preserved. Powers modern LLMs, vision transformers (ViT) and multimodal models.
4. **Transfer learning & fine-tuning**: in practice you almost never train a deep CNN or Transformer from scratch — you start from a **pretrained** backbone (trained on millions of images or billions of tokens) and fine-tune the top layers (or lightweight LoRA adapters) on your small Nestly dataset.

> **Diagram:** `mlc28-deep-architectures` — Match the Architecture to the Data Modality. Grid/Image → CNN (local shared kernels); Ordered stream → RNN (step-by-step state); Sequence/Text → Transformer (all-to-all self-attention).

> **Analogy** 🎬
>
> **Picture it — three ways to inspect a building**
>
> A **CNN** scans a photo with a magnifying glass looking for local patterns (windows, doors). An **RNN** walks room by room trying to remember what it saw ten rooms ago. A **Transformer** lays the entire blueprint flat on a table so every room can glance directly at every other room at once.

> **Interactive animation:** `mlc28-attention-conv`

```python
import numpy as np

# 1) 1D Convolution: sliding a [0.25, 0.5, 0.25] smoothing kernel over a signal
signal = np.array([1.0, 2.0, 4.0, 3.0, 1.0])
kernel = np.array([0.25, 0.5, 0.25])
print("Conv1D:", np.convolve(signal, kernel, mode="valid").round(2).tolist())
# Conv1D: [2.25, 3.25, 2.75]

# 2) Scaled dot-product self-attention on 2 tokens (d_k = 2)
Q = np.array([[1.0, 0.0], [0.0, 1.0]])
K = np.array([[1.0, 0.0], [0.5, 0.5]])
V = np.array([[10.0, 0.0], [0.0, 20.0]])
scores = (Q @ K.T) / np.sqrt(Q.shape[1])
weights = np.exp(scores - scores.max(axis=1, keepdims=True))
weights /= weights.sum(axis=1, keepdims=True)
attn = weights @ V
print("Token-0 weights:", weights[0].round(3).tolist(), "out:", attn[0].round(2).tolist())
# Token-0 weights: [0.587, 0.413] out: [5.87, 8.25]
```

- **Strength — Unmatched accuracy on unstructured data (images, text, audio, video)**, especially via pretrained transfer learning.
- **Weakness — Compute-heavy, GPU-dependent and overkill for small tabular tables** (stick to GBDTs/linear models for tabular CSVs; check out the [AI Engineering Course](../ai-engineering/ai-engineering-course.html) for LLM apps and RAG).

> **Tip**
>
> For Nestly listing photos + text + tabular fields, use a pretrained vision/text encoder to produce fixed embeddings, then feed those embeddings alongside tabular features into a clean classifier or GBDT.

Go deeper: [A Map of Deep Learning: CNNs, RNNs & Transformers](machine-learning-course.html#55-deep-architectures) in the full course.

### Questions

1. Choosing the right model family for three Nestly data types

```text
(a) Structured table of 50,000 flats (area, rooms, distance, district, heating).
(b) 5,000 listing photos to detect whether a flat has a balcony.
(c) 100,000 multi-paragraph rental contracts to flag unfair clauses.
```

#### 1. Match Modality to Inductive Bias **GBDT · Pretrained CNN/ViT · Pretrained Transformer**

1. **(a) Tabular**: `HistGradientBoosting` / LightGBM / XGBoost — fast, accurate, needs no GPU.
2. **(b) Photos**: fine-tune a pretrained CNN or Vision Transformer (transfer learning beats training from scratch on 5,000 images).
3. **(c) Long text**: fine-tune a pretrained Transformer (or start with TF-IDF + Logistic Regression as a fast baseline).

---

<a id="29-mlops-production"></a>

## 29. Shipping Models & MLOps: Persistence, Drift & Fairness

### Theory

- **Persistence** `joblib / skops / ONNX (never unpickle untrusted files)` <!-- great -->
- **Serving traps** `Train–serve skew · Data drift · Concept drift` <!-- bad -->
- **Governance** `Version data+code+model · Slice metrics for fairness` <!-- good -->

A model in a Jupyter notebook creates zero value until it serves reliable predictions on live traffic — and keeps doing so six months later when the world has moved on.

1. **Saving & serving the whole `Pipeline`**: save the complete preprocessing + model pipeline (`joblib.dump`, safer `skops.io` without arbitrary pickle execution, or cross-language **ONNX**), alongside exact package versions (`scikit-learn 1.10.0`) and schema checks. Choose **batch inference** (nightly precomputed rents) when real-time latency is not needed, or **online REST/gRPC API** when sub-100ms per-request predictions are required.
2. **Train–serve skew**: occurs when production computes a feature differently from training (different missing-value fill, unit mismatch `m²` vs `ft²`, or stale lookup table). Bundling preprocessing in a `Pipeline` or shared **feature store** prevents it.
3. **Monitoring drift**:
   1. **Data (covariate) drift**: input distribution shifts (e.g. Nestly expands into a suburb of larger flats — caught by KS test or PSI on `area_m2`).
   2. **Concept drift**: the relationship between `X` and `y` changes (inflation pushes rent per m² from `10 EUR` to `13 EUR`). Track live ground-truth error whenever labels arrive, and set automated retraining triggers.
4. **Reproducibility & fairness**: log data snapshot hash, code commit, hyper-parameters and metrics for every run; evaluate errors **by subgroup** (e.g. by `district`) so a model with great average RMSE does not systematically overprice one neighbourhood.

> **Diagram:** `mlc29-mlops-loop` — Production ML Is a Continuous Monitor-and-Retrain Loop. Versioned data + pipeline → registry (`skops`/`ONNX`) → serving API → drift & slice monitor → alert & retrain when KS test flags shift (`p = 0.0001`).

> **Analogy** 🎬
>
> **Picture it — maintaining an aircraft after takeoff**
>
> Training is building the plane; **MLOps** is the pre-flight checklist (schema & version pinning), the cockpit instruments (drift & latency dashboards), and scheduled maintenance (retraining before parts wear out).

> **Interactive animation:** `mlc29-drift-monitor`

```python
import os, tempfile, joblib, numpy as np
from scipy.stats import ks_2samp
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from nestly import load_flats

flats_m = load_flats(missing=True)
num_cols = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]
cat_cols = ["district", "heating"]
pre = ColumnTransformer([
    ("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num_cols),
    ("cat", Pipeline([("imp", SimpleImputer(strategy="most_frequent")), ("ohe", OneHotEncoder(handle_unknown="ignore"))]), cat_cols),
])
pipe = Pipeline([("pre", pre), ("model", LinearRegression())])
X_tr, X_te, y_tr, y_te = train_test_split(flats_m[num_cols + cat_cols], flats_m["rent_eur"], test_size=0.2, random_state=42)
pipe.fit(X_tr, y_tr)

# 1) Save & reload the full Pipeline (never load untrusted pickle/joblib files)
with tempfile.TemporaryDirectory() as d:
    path = os.path.join(d, "nestly_rent_v1.joblib")
    joblib.dump(pipe, path)
    loaded = joblib.load(path)
    print(f"Saved {os.path.getsize(path) / 1024:.1f} KB, identical:", np.allclose(pipe.predict(X_te), loaded.predict(X_te)))
# Saved 4.3 KB, identical: True

# 2) Detect input data drift on area_m2 with a two-sample KS test
ks_stat, p_val = ks_2samp(X_tr["area_m2"], X_te["area_m2"] + 25)
print(f"KS drift stat={ks_stat:.3f} p={p_val:.4f}")
# KS drift stat=0.388 p=0.0001
```

- **Strength — Keeps models accurate, safe and debuggable long after launch.**
- **Weakness — Adds operational overhead.** Start lean: one versioned `Pipeline`, schema validation, shadow deployment, and a simple drift + accuracy dashboard before building complex orchestration platforms.

> **Warning**
>
> `pickle` and `joblib.load()` can execute arbitrary Python code on load. Never load a `.pkl`/`.joblib` file from an untrusted source — use `skops.io` or **ONNX** when crossing trust boundaries.

Go deeper: [Saving, Loading & Serving Models](machine-learning-course.html#56-persistence-serving) and [MLOps](machine-learning-course.html#58-mlops) in the full course.

### Questions

1. Nestly's live rent model has rising RMSE even though `area_m2` and `distance_km` distributions look unchanged. What kind of drift is this?

```text
KS tests on all input features show p > 0.40 (no input shift), yet actual rents are 15% higher than predicted across every district.
```

#### 1. Concept Drift (Market Inflation) **Retrain on recent labels**

Because `P(X)` did not change while `P(y | X)` shifted upward, this is **concept drift** (market rent inflation). Input-only drift monitors miss it — you catch it by tracking live ground-truth error and retraining on recent months.

---

<a id="30-cheat-sheet"></a>

## 30. Cheat Sheet

### Theory

Revise the entire subject from this single topic. Every link below jumps straight back to the concept that explains it.

#### The Whole Subject at a Glance

**Unit 1 — The Big Picture, Data & Linear Models**

1. [Machine Learning in One Picture](#1-ml-in-one-picture): learn rules from data `(X, y)` via `fit()` and predict unseen cases via `predict()`; skip ML when an exact rule exists.
2. [Data, Features & Train/Validation/Test Splits](#2-data-and-splits): split before looking at data; tune on validation/CV; touch the test set once; use `stratify=y` for classification.
3. [Linear Regression & Least Squares](#3-linear-regression): weighted sum $\hat{y} = w_0 + w^\top x$ minimising squared residuals via SVD; fast, interpretable baseline.
4. [Loss Functions & Gradient Descent](#4-gradient-descent): iteratively step downhill $w \leftarrow w - \eta \nabla L(w)$; scale features and tune learning rate $\eta$ to avoid divergence.
5. [Logistic Regression & Classification](#5-logistic-regression): sigmoid turns linear score into probability; trained with log loss and L2 regularisation (`C`).

**Unit 2 — Core Model Families & Generalisation**

6. [k-Nearest Neighbours & Distance Models](#6-knn): lazy local vote/average of `k` closest points; scaling is mandatory; degrades in high dimensions.
7. [Decision Trees](#7-decision-trees): greedy axis-aligned splits minimising Gini/entropy/MSE; scale-invariant; prune with `max_depth` and `min_samples_leaf`.
8. [Random Forests & Bagging](#8-random-forests): average many decorrelated bootstrap trees in parallel to slash variance; free `oob_score=True` check.
9. [Overfitting, Underfitting & the Bias–Variance Trade-off](#9-overfitting-bias-variance): both errors high = high bias (simplify less / add features); train low & test high = high variance (regularise / more data / ensemble).

**Unit 3 — Evaluation, Preprocessing, Pipelines & First Unsupervised Models**

10. [Regression & Classification Metrics](#10-evaluation-metrics): MAE/RMSE/R² for numbers; confusion matrix, Precision, Recall and F1 for classes; never trust accuracy alone on imbalance.
11. [Preprocessing: Scaling, Encoding & Missing Values](#11-preprocessing): `StandardScaler` for numeric scale, `OneHotEncoder(handle_unknown="ignore")` for nominal categories, `SimpleImputer` for `NaN`.
12. [Pipelines & ColumnTransformer](#12-pipelines): bundle column-wise preprocessing + estimator into one leak-free, deployable object.
13. [Cross-Validation & Hyper-Parameter Tuning](#13-cv-and-tuning): 5-fold CV cuts evaluation variance; `GridSearchCV` for small grids, `RandomizedSearchCV` for 4+ knobs.
14. [Clustering with k-Means](#14-kmeans): assign-and-update centroids with k-means++; scale first; choose `k` with elbow + silhouette score.
15. [Dimensionality Reduction with PCA](#15-pca): project correlated features onto orthogonal max-variance axes; scale first and fit inside your pipeline.

**Unit 4 — Regularisation, Margins, Probabilistic Models & Boosting**

16. [Regularisation: Ridge, Lasso & Elastic Net](#16-regularisation): L2 (`Ridge`) shrinks all weights smoothly; L1 (`Lasso`) zeroes weak weights for feature selection; scale first.
17. [Support Vector Machines & the Kernel Trick](#17-svm-kernels): widest margin anchored by support vectors; RBF kernel handles non-linear boundaries via `C` and `gamma`.
18. [Naive Bayes & Probabilistic Models](#18-naive-bayes): fast `O(N·p)` probabilistic text baseline (`MultinomialNB`); keep Laplace `alpha > 0`; calibrate if probabilities matter.
19. [Gradient Boosting, HistGradientBoosting, XGBoost & LightGBM](#19-gradient-boosting): sequential shallow trees fitting residual errors; tabular king; pair small `learning_rate` with `early_stopping=True`.
20. [Ensembling Beyond Boosting: Voting & Stacking](#20-stacking-voting): combine diverse model families; stacking trains a meta-learner on out-of-fold predictions.

**Unit 5 — Features, Imbalance, Leakage, Calibration & Interpretability**

21. [Feature Engineering, Text (TF-IDF) & Feature Selection](#21-feature-engineering-text): ratios, `log1p`, cyclical sin/cos dates, `TfidfVectorizer(ngram_range=(1, 2))`, and leak-free selection inside CV.
22. [Imbalanced Data, ROC/PR Curves & Threshold Tuning](#22-imbalanced-roc-thresholds): judge rare classes with PR-AUC, tune the decision threshold for business cost, and keep SMOTE strictly inside training folds.
23. [Data Leakage & Honest Validation (Groups & Time)](#23-leakage-and-cv): audit timestamps for future columns; use `GroupKFold` for repeated entities and `TimeSeriesSplit` for chronological series.
24. [Probability Calibration & Model Interpretation (SHAP)](#24-calibration-shap): verify probabilities with Brier score + `CalibratedClassifierCV`; explain globally with permutation importance and locally with SHAP.

**Unit 6 — Advanced Unsupervised, Time Series, Deep Learning, MLOps & Cheat Sheet**

25. [Density Clustering (DBSCAN/HDBSCAN), GMMs & Anomaly Detection](#25-clustering-anomaly): arbitrary shapes & `-1` noise with DBSCAN/HDBSCAN, soft ellipses with GMM, outlier detection with `IsolationForest`.
26. [Time Series Forecasting with ML](#26-time-series): beat naive/seasonal-naive baselines using shifted lags and rolling stats validated on `TimeSeriesSplit`.
27. [Neural Networks & Backpropagation](#27-neural-networks-backprop): stacked linear + non-linear (ReLU) layers trained via chain-rule backprop and Adam, stabilised by scaling, dropout and early stopping.
28. [Deep Learning Architectures: CNNs, RNNs & Transformers](#28-deep-architectures): CNNs for images, RNNs for streams, Transformers (self-attention) for text/multimodal; prefer pretrained transfer learning.
29. [Shipping Models & MLOps: Persistence, Drift & Fairness](#29-mlops-production): persist full pipelines (`skops`/`ONNX`), prevent train–serve skew, monitor data & concept drift, and audit subgroup metrics.
30. [Cheat Sheet](#30-cheat-sheet): this full-subject reference.

#### Syntax, Commands and Templates

```python
# 1) Leak-free tabular pipeline + cross-validation template (scikit-learn 1.10)
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.impute import SimpleImputer
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

pre = ColumnTransformer([
    ("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num_cols),
    ("cat", Pipeline([("imp", SimpleImputer(strategy="most_frequent")), ("ohe", OneHotEncoder(handle_unknown="ignore"))]), cat_cols),
])
pipe = Pipeline([("pre", pre), ("model", HistGradientBoostingRegressor(learning_rate=0.05, early_stopping=True, random_state=42))])
rmse = -cross_val_score(pipe, X_train, y_train, cv=5, scoring="neg_root_mean_squared_error").mean()
```

```python
# 2) Text classification baseline + threshold tuning template
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

text_clf = make_pipeline(TfidfVectorizer(ngram_range=(1, 2), min_df=2), LogisticRegression(class_weight="balanced"))
text_clf.fit(texts_train, y_train)
probs = text_clf.predict_proba(texts_val)[:, 1]
preds = (probs >= 0.30).astype(int)  # tune threshold on validation set, never test
```

#### Numbers, Defaults and Limits

1. **Tested versions**: Python `3.12.16`, scikit-learn `1.10.0`, NumPy `2.6.0`, pandas `3.1.2`.
2. **Train / Validation / Test split**: `60/20/20` or `80/20` with `5`-fold CV inside the `80%` train split.
3. **Bootstrap sample coverage**: each Random Forest tree sees ~`63.2%` of unique training rows and leaves ~`36.8%` out-of-bag.
4. **Histogram boosting bins**: `HistGradientBoosting` bins numeric features into `<= 255` buckets (`max_bins=255`).
5. **Regularisation defaults**: `LogisticRegression(C=1.0)` (smaller `C` = stronger L2); `Ridge(alpha=1.0)` / `Lasso(alpha=1.0)` (larger `alpha` = stronger penalty).
6. **Silhouette score**: `-1` (wrong cluster) to `+1` (tight, separated clusters); `0` means overlapping.
7. **Anomaly convention**: scikit-learn `IsolationForest.predict()` returns `+1` for normal inliers and `-1` for anomalies; `DBSCAN.labels_` uses `-1` for noise.
8. **Kernel SVM ceiling**: `SVC(kernel="rbf")` scales ~`O(N^2)`–`O(N^3)`; switch to `LinearSVC`, `SGDClassifier` or GBDTs above ~`50,000` rows.

#### When You See X, Use Y

1. **Exact deterministic business rule** → plain code, not ML.
2. **Fast, explainable tabular baseline** → `Ridge` / `LinearRegression` (regression) or `LogisticRegression` (classification).
3. **Best accuracy on medium-to-large tabular data** → `HistGradientBoosting`, LightGBM, or XGBoost with `early_stopping=True`.
4. **Small/noisy tabular data with minimal tuning** → `RandomForest` with `oob_score=True`.
5. **Short text / sparse bag-of-words** → `TfidfVectorizer(ngram_range=(1, 2))` + `MultinomialNB` or `LogisticRegression`.
6. **Rare positive class (1% fraud/scams)** → `PR-AUC` (`average_precision_score`), `class_weight="balanced"`, and validation threshold tuning.
7. **Repeated entities (landlords, users, patients)** → `GroupKFold` / `StratifiedGroupKFold`.
8. **Chronological / time-ordered data** → `TimeSeriesSplit` + `.shift(1)` lags & rolling stats.
9. **Unknown number of curved clusters + outliers** → `DBSCAN` / `HDBSCAN`; **unlabelled anomalies** → `IsolationForest`.
10. **Images, audio or long text** → pretrained CNN/ViT or Transformer with transfer learning / fine-tuning.

#### Easily Confused Terms

1. **Parameter vs Hyper-parameter**: parameters (`coef_`, tree thresholds) are learned from data during `fit()`; hyper-parameters (`max_depth`, `alpha`, `C`) are chosen by you before `fit()`.
2. **Precision vs Recall**: precision = accuracy of positive predictions ($TP/(TP+FP)$); recall = fraction of all actual positives caught ($TP/(TP+FN)$).
3. **Bagging vs Boosting**: bagging (Random Forest) builds deep trees in **parallel** to cut **variance**; boosting (XGBoost/LightGBM) builds shallow trees **sequentially** to cut **bias**.
4. **L1 (Lasso) vs L2 (Ridge)**: L1 drives weak weights to exact `0` (sparse feature selection); L2 shrinks all weights smoothly without zeroing them.
5. **Data drift vs Concept drift**: data drift means input distribution `P(X)` changed; concept drift means the true input-to-target rule `P(y | X)` changed.
6. **Validation set vs Test set**: validation is used repeatedly to tune and select models; test is touched **once** at the end for an unbiased score.

#### Common Mistakes and Fixes

1. **Suspiciously high CV score (0.99 AUC) that crashes in production** → *Cause*: preprocessing or target leakage (scaling before split, or post-event columns). *Fix*: wrap all preprocessing inside a `Pipeline` and audit every feature's timestamp at prediction time.
2. **k-NN, SVM, Ridge or PCA performs poorly** → *Cause*: unscaled features with wildly different units. *Fix*: prepend `StandardScaler()` inside your `Pipeline`.
3. **99% accuracy on scam detection, yet zero scams caught** → *Cause*: class imbalance with default `0.5` threshold. *Fix*: evaluate with `PR-AUC`, inspect the confusion matrix, and tune the threshold on validation probabilities.
4. **Time series CV looks great, live forecast fails** → *Cause*: shuffled `KFold` or unshifted `.rolling()` features leaking future values. *Fix*: use `TimeSeriesSplit` and always call `.shift(1)` before `.rolling()`.
5. **Production crashes on a new category (`ValueError: Found unknown categories`)** → *Cause*: default `OneHotEncoder(handle_unknown="error")`. *Fix*: pass `handle_unknown="ignore"`.
6. **Gradient Boosting overfits as iterations grow** → *Cause*: too many trees without stopping. *Fix*: set `early_stopping=True`, lower `learning_rate`, and constrain `max_leaf_nodes`.

#### Also Good to Know

1. **GLMs (Poisson, Gamma), Huber & Quantile Regression**: linear models for counts, skewed positive targets, outlier-resistant fitting (`HuberRegressor`), or prediction intervals (`QuantileRegressor`).
2. **Gaussian Processes & Kernel Ridge**: probabilistic non-linear regression with uncertainty bands (`GaussianProcessRegressor`); best on small datasets (`< 5,000` rows).
3. **LDA & QDA**: generative linear/quadratic classifiers assuming Gaussian class distributions; LDA also performs supervised dimensionality reduction.
4. **Extra-Trees & AdaBoost**: `ExtraTrees` randomises split thresholds for extra speed/decorrelation; `AdaBoost` reweights misclassified rows sequentially (largely superseded by GBDTs).
5. **TruncatedSVD, NMF, t-SNE & UMAP**: `TruncatedSVD` works on sparse TF-IDF matrices without centring; `NMF` extracts non-negative topic parts; `t-SNE` and `UMAP` embed high-dimensional data into 2D for visual exploration (not for downstream supervised features).
6. **Semi-supervised, Self-supervised & Active Learning**: use large pools of unlabelled data (pseudo-labelling, contrastive pretraining) or ask humans to label only the most uncertain examples.
7. **Multilabel & Multi-output Targets**: predicting multiple simultaneous tags (`MultiOutputClassifier`, `ClassifierChain`).
8. **Bayesian & Halving Hyper-parameter Search**: `HalvingRandomSearchCV` and Optuna prune bad trials early to tune expensive models faster.
9. **Reinforcement Learning (RL)**: agents learning sequential policies to maximise cumulative reward in an environment (MDP, Q-learning, PPO) — distinct from static supervised tables.
10. **Left out (covered elsewhere)**: LLM prompting, RAG and agent systems ([AI Engineering Course](../ai-engineering/ai-engineering-course.html)); multi-GPU distributed training internals (DDP/FSDP); formal causal inference (do-calculus / double ML).

#### Where to Go Next

1. [Machine Learning Course](machine-learning-course.html): the full 63-topic deep dive on this site (derivations, GLMs, XGBoost/LightGBM, stacking, calibration, SHAP, case study and playbooks).
2. [All Machine Learning Courses](machine-learning-courses.html): the catalog page for this subject.
3. [AI Engineering Course](../ai-engineering/ai-engineering-course.html): building applications with LLMs, embeddings, RAG and agents.
4. [Python Crash Course](../programming-languages/python/python-crash-course.html): quick refresher on the language behind every snippet here.
5. [scikit-learn User Guide (1.10)](https://scikit-learn.org/stable/user_guide.html): official documentation for every estimator, metric and pipeline.
6. [scikit-learn Common Pitfalls](https://scikit-learn.org/stable/common_pitfalls.html): official guide to preventing leakage and controlling randomness.
7. [An Introduction to Statistical Learning (ISLP)](https://www.statlearning.com/): free authoritative textbook with Python labs.
8. [Dive into Deep Learning (D2L)](https://d2l.ai/): interactive deep learning textbook with PyTorch/JAX code.
