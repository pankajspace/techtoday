<!--
Source: machine-learning-course.html
Title: Machine Learning Course | TechToday
Description: A complete machine learning course built around one flat-rental site: Basic covers what a model is, the workflow, train/test splits, linear and logistic regression, gradient descent, k-nearest neighbours, decision trees, random forests, overfitting, metrics, preprocessing, pipelines, cross-validation, tuning, k-means and PCA; Advanced covers solvers and regularisation, GLMs, SVMs and kernels, Naive Bayes, tree internals, gradient boosting, XGBoost and LightGBM, stacking, feature engineering, text, imputation, feature selection, imbalanced data, leakage, cross-validation strategies, hyper-parameter search, ROC and calibration, interpretation, clustering, mixtures, manifold learning, anomaly detection, time series, neural networks, backpropagation, model persistence, scaling and MLOps, with a case study, playbooks and a cheat sheet, interactive animations and runnable Python and JavaScript code.
Theme-color: #0b0d10
Stylesheets: machine-learning-study.css, ../../site-header.css
Scripts: machine-learning-diagrams.js, machine-learning-viz.js, machine-learning-study.js
Back-href: machine-learning-courses.html
Back-label: Machine Learning Courses
Footer: Machine Learning Course
-->

Navigation: [TechToday](../../index.html) · [← Machine Learning Courses](machine-learning-courses.html)

<a id="machine-learning-course"></a>

# Machine Learning

Machine learning lets a program learn a rule from examples instead of being given the rule. The whole course works on one small business: **Nestly**, a website for renting flats that wants to know what rent a flat should have and whether it will be rented within a week. Start with **Basic** (18 topics) to build, test and tune your first models on a table of data, then continue to **Advanced** (45 topics) for how each model family works inside, boosting, features, text, imbalanced data, leakage, honest evaluation, interpretation, unsupervised learning, time series, neural networks and production, a case study and a problem-solving toolkit. The examples use Python 3.13, scikit-learn 1.10, NumPy 2.6 and pandas 3.1, with XGBoost 3.5 and LightGBM 4.7, and every output comes from a real run. Expand any topic, solution or animation to explore step by step.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

1. [What Machine Learning Is](#1-what-is-ml)
2. [The ML Workflow & Your Toolkit](#2-workflow-toolkit)
3. [Data, Features & the Train/Test Split](#3-data-and-splits)
4. [Linear Regression](#4-linear-regression)
5. [Loss Functions & Gradient Descent](#5-gradient-descent)
6. [Logistic Regression & Classification](#6-logistic-regression)
7. [k-Nearest Neighbours](#7-knn)
8. [Decision Trees](#8-decision-trees)
9. [Random Forests & the Idea of Ensembles](#9-random-forests)
10. [Overfitting, Underfitting & the Bias–Variance Trade-off](#10-overfitting)
11. [Evaluating Regression: MAE, RMSE & R²](#11-regression-metrics)
12. [Evaluating Classification: Confusion Matrix, Precision, Recall & F1](#12-classification-metrics)
13. [Preprocessing: Scaling, Encoding & Missing Values](#13-preprocessing)
14. [Pipelines & ColumnTransformer](#14-pipelines)
15. [Cross-Validation & Hyper-Parameter Tuning](#15-cv-and-tuning)
16. [Clustering with k-Means](#16-kmeans)
17. [Dimensionality Reduction with PCA](#17-pca)
18. [Basic Recap](#18-basic-recap)

**Advanced**

19. [Inside Least Squares: Normal Equation, SVD & Solvers](#19-least-squares-solvers)
20. [Regularisation: Ridge, Lasso & Elastic Net](#20-regularisation)
21. [Beyond Squared Error: GLMs, Robust & Quantile Regression](#21-glm-robust)
22. [Curves from Linear Models: Polynomials, Splines & Interactions](#22-nonlinear-features)
23. [Stochastic Gradient Descent & Online Learning](#23-sgd-online)
24. [Support Vector Machines & the Kernel Trick](#24-svm)
25. [Kernel Ridge, Gaussian Processes & Kernel Approximation](#25-kernel-ridge-gp)
26. [Naive Bayes & Discriminant Analysis](#26-naive-bayes-lda)
27. [Multiclass, Multilabel, Multi-Output & Few Labels](#27-label-shapes)
28. [Decision Tree Internals: CART, Pruning & Missing Values](#28-tree-internals)
29. [Bagging, Random Forests & Extra-Trees in Depth](#29-forests-in-depth)
30. [Gradient Boosting & HistGradientBoosting](#30-gradient-boosting)
31. [XGBoost & LightGBM](#31-xgboost-lightgbm)
32. [Voting, Stacking & AdaBoost](#32-stacking-voting)
33. [Feature Engineering: Numbers, Dates & Categories](#33-feature-engineering)
34. [Text Features: Bag of Words, TF-IDF & Hashing](#34-text-features)
35. [Missing Data & Imputation in Depth](#35-imputation)
36. [Feature Selection](#36-feature-selection)
37. [Pipelines in Depth: Custom Transformers, Target Transforms & Metadata Routing](#37-pipelines-in-depth)
38. [Imbalanced Data](#38-imbalanced-data)
39. [Data Leakage & Common Pitfalls](#39-leakage-pitfalls)
40. [Cross-Validation Strategies: Groups, Time & Nested CV](#40-cv-strategies)
41. [Hyper-Parameter Search: Random, Halving & Bayesian](#41-hyperparameter-search)
42. [Metrics in Depth: ROC, Precision–Recall, Log Loss & Custom Scorers](#42-metrics-in-depth)
43. [Probability Calibration & Decision Thresholds](#43-calibration-thresholds)
44. [Learning Curves, Validation Curves & Model Diagnosis](#44-diagnosing-models)
45. [Model Interpretation: Permutation Importance, Partial Dependence & SHAP](#45-interpretation)
46. [Clustering Beyond k-Means](#46-clustering-in-depth)
47. [Gaussian Mixtures, EM & Density Estimation](#47-gmm-density)
48. [PCA in Depth, SVD, NMF & Other Decompositions](#48-pca-in-depth)
49. [Manifold Learning: t-SNE, Isomap & Friends](#49-manifold-learning)
50. [Anomaly & Novelty Detection](#50-anomaly-detection)
51. [Time Series Forecasting with Machine Learning](#51-time-series)
52. [Neural Networks: From One Neuron to the Multi-Layer Perceptron](#52-neural-networks)
53. [Backpropagation & Optimisers](#53-backprop-optimisers)
54. [Training Deep Networks: Initialisation, Regularisation & Stability](#54-training-deep-networks)
55. [A Map of Deep Learning: CNNs, RNNs & Transformers](#55-deep-architectures)
56. [Saving, Loading & Serving Models](#56-persistence-serving)
57. [Scaling & Performance: Parallelism, Big Data & GPUs](#57-scaling-performance)
58. [MLOps: Tracking, Reproducibility, Monitoring & Fairness](#58-mlops)
59. [Case Study: The Nestly Rent Estimator](#59-case-study)
60. [How to Approach Different Kinds of Machine Learning Problems](#60-approach)
61. [Mental Models & Visualisation Guide](#61-mental-models)
62. [Tips, Heuristics & Common Pitfalls](#62-tips)
63. [Cheat Sheet, Templates & Where to Go Next](#63-cheat-sheet)

---

<a id="basic"></a>

## Basic

The everyday toolkit: what a model is, five models you will use all the time, honest evaluation, clean preprocessing, pipelines, cross-validation, tuning, and a first look at clustering and PCA. After Basic you can take a table of data, build a model that predicts a number or a class, and say truthfully how good it is.

<a id="unit-1"></a>

## Unit 1 — How Machines Learn

What a model is, how it learns from examples, and the first two models: one that predicts a number and one that predicts a yes or a no. Everything later builds on this picture.

---

<a id="1-what-is-ml"></a>

## 1. What Machine Learning Is

### Theory

- **Input** `Examples with known answers (supervised)` <!-- great -->
- **Output** `A model that answers for new cases` <!-- great -->
- **Catch** `It is an estimate, not a guarantee` <!-- ok -->
- **Wrong tool when** `An exact rule already exists` <!-- bad -->

**Machine learning** (ML) means writing a program that gets its behaviour from examples. You do not type the rule yourself. You give the computer data, and a **learning algorithm** (a recipe that adjusts numbers to fit the data) finds the rule.

Some rules are too hard to write. Nestly, a small website for renting flats, wants to suggest a fair rent. Area, distance, age and balcony all matter, and nobody knows exactly how much each one counts. But Nestly has flats with known rents to learn from.

1. **Learn from examples.** The data must show the thing you want to predict.
2. **Work on new cases.** A model is useful only if it is right about flats it has not seen.
3. **Past must look like future.** If the market changes, what was learned gets stale.
4. **Measure the misses.** "Good" means a number, such as the typical miss in euros.

#### Rules by Hand vs Rules Learned

In ordinary programming you supply the rules and the data, and the program returns answers. In supervised ML you supply the data and the answers, and training returns the rule.

> **Diagram:** `ml01-rules-vs-learning` — Learning Turns Known Rents into a Rule. By hand: rule + flat → rent. Learned: flats + rents → rule, then rule + new flat → rent.

Omar, the product manager, guesses `rent = 12 × area`. A learning algorithm reads eight flats and finds `rent = 419.0 + 9.21 × area`. Here is a typical miss on those eight flats for each rule. It is the **RMSE**: square each miss, average the squares, take the square root ([topic 11](#11-regression-metrics) covers it).

```text
Rule                          Typical miss (RMSE) on the eight flats
12 * area        (guessed)    253 EUR
419.0 + 9.21 * area (learned)  90 EUR
```

#### The Words You Need

Nestly keeps one row per flat. Every ML word below points at part of that table.

1. **Sample.** One row: one flat. Also called an example or observation.
2. **Feature.** One input column that the model reads, such as `area_m2`.
3. **Target** (or **label**). The column you want to predict, such as `rent_eur`.
4. **X and y.** `X` is the table of features (rows × columns). `y` is the list of targets, one per row.
5. **Model.** The rule after learning. It takes features and returns a prediction.
6. **Parameter.** A number inside the model that training sets, such as the `9.21`.

> **Diagram:** `ml01-table-anatomy` — One Table, Split into Features X and Target y. Each row is a sample; `area_m2`, `rooms` and `distance_km` form `X`; `rent_eur` is `y`.

A naming trap: in scikit-learn, the library this course uses most, a **parameter** is a setting you pass in, such as `max_depth=3`. Others call that a **hyper-parameter**. The learned numbers are stored on the model with a trailing underscore: `coef_` and `intercept_`.

#### Training and Prediction

1. **Training** (`fit`). The algorithm reads `X` and `y` and sets the parameters. You do it now and then.
2. **Prediction**, also called **inference** (`predict`). The finished model reads the features of a new sample. No target is needed.

> **Diagram:** `ml01-fit-predict` — Train Once, Then Predict Many Times. `fit(X, y)` on eight flats sets `419.0` and `9.21`; `predict` on an 80 m² flat returns 1156 EUR.

```python
from sklearn.linear_model import LinearRegression
from nestly import SMALL

X = SMALL[["area_m2"]]   # features: a table, so two pairs of brackets
y = SMALL["rent_eur"]    # target: one number per flat

model = LinearRegression().fit(X, y)     # training
print(X.shape, y.shape)                  # (8, 1) (8,)
print(f"{model.intercept_:.1f}", model.coef_.round(2))  # 419.0 [9.21]

new_flat = X.iloc[:1].copy()
new_flat["area_m2"] = 80                 # a flat with no rent yet
print(model.predict(new_flat).round())   # [1156.]
```

> **Interactive animation:** `ml01-learn-and-predict`

> **Analogy** 🎬
>
> **Picture it — a new estate agent**
>
> A new agent gets no rule book. She looks at many past flats and their rents, and slowly gets a feel for the price. Then she quotes a rent for a flat she has never seen.
>
> Track two piles in your head: flats with known rents (to learn from) and new flats (to answer for). What moves from the first pile to the second is only the rule.

#### The Kinds of Learning

The main difference between the kinds is what the data tells the algorithm.

1. **Supervised learning:** every training sample has a known target.
2. **Regression** is supervised with a number as target: "What rent should this flat have?"
3. **Classification** is supervised with a category as target: "Will this flat be rented within 7 days?"
4. **Unsupervised learning:** there is no target. The algorithm looks for structure in the features.
5. **Clustering** is unsupervised: put similar renters into groups ([topic 16](#16-kmeans)).
6. **Dimensionality reduction** is unsupervised: replace many columns with fewer that keep most of the variation ([topic 17](#17-pca)).
7. **Reinforcement learning:** an agent takes actions and gets rewards, and learns which actions pay off over time. This course does not teach it, and scikit-learn does not cover it.

> **Diagram:** `ml01-kinds` — The Data You Have Decides the Kind of Learning. Known target → regression (number) or classification (category); no target → clustering or dimensionality reduction; rewards for actions → reinforcement learning.

Classification looks almost the same in code. `load_flats()` gives 200 made-up flats. We hold some back with `train_test_split` to test on flats the model did not see ([topic 3](#3-data-and-splits)).

```python
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "distance_km", "age_years", "has_balcony"]]
y = flats["rented_in_7_days"]            # a category: 0 = no, 1 = yes
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

# StandardScaler puts the columns on one scale before the classifier reads them.
model = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_train, y_train)
print(f"{model.score(X_test, y_test):.2f}")   # 0.70
print(f"{1 - y_test.mean():.2f}")             # 0.64
```

The model is right on 70% of new flats. Always answering "no" is right on 64%. So it learned something, but not much. Compare with a simple guess like this before you trust a score.

Unsupervised learning gets `X` only. Below, `load_renters()` gives 150 renters with a budget, a wanted area and a maximum distance.

```python
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
from nestly import load_renters

renters = load_renters()                 # no target column
Z = StandardScaler().fit_transform(renters)

# Clustering: ask for 3 groups, then look at the average renter of each.
groups = KMeans(n_clusters=3, n_init=10, random_state=42).fit_predict(Z)
means = renters.groupby(groups).mean().sort_values("budget_eur")
print(means.round().astype(int).to_numpy().tolist())  # [[575, 30, 2], [1095, 53, 2], [1394, 94, 7]]

# Dimensionality reduction: 3 columns become 2.
pca = PCA(n_components=2).fit(Z)
print(pca.transform(Z).shape)                         # (150, 2)
print(f"{pca.explained_variance_ratio_.sum():.0%}")   # 98%
```

The three groups look like students, professionals and families. The algorithm did not name them. You do.

#### When Machine Learning Is the Wrong Tool

1. **An exact rule exists.** A deposit of three months' rent is `3 × rent`. Write that line.
2. **No useful examples.** No data, or no column that says anything about the answer.
3. **A wrong answer is unacceptable.** A learned model makes errors. A legal limit must be checked with code.
4. **Someone must see the exact rule.** A short written rule is easier to check and defend.
5. **A simple rule is good enough.** A model must also be tested, watched and retrained.

> **Warning**
>
> A model learns what is in the data, including mistakes and unfair habits. If some kind of flat or person is missing from the data, its predictions for them can be badly wrong, and it will not tell you.

#### Nestly and Its Two Questions

The whole course follows Nestly. Mia is its data scientist. Two questions come back in almost every topic.

1. **What rent should this flat have?** Regression, target `rent_eur`.
2. **Will this flat be rented within 7 days?** Classification, target `rented_in_7_days`.

The data is made up by `nestly.py`, so it is the same on every run. The course was written and tested with **Python 3.13, scikit-learn 1.10, NumPy 2.6 and pandas 3.1**. [Topic 2](#2-workflow-toolkit) sets these up.

#### When to Use It & How to Approach Problems with It

1. **A number to estimate** (rent, demand, delivery time): regression.
2. **A yes/no or a choice from a list** (rented fast, scam or not): classification.
3. **Groups, but nobody has labelled them** (kinds of renter): clustering.
4. **Too many columns to look at or handle:** dimensionality reduction.
5. **The recipe:** name the sample, the target and the features known at prediction time; try a simple rule; then train a model and compare both on new cases.

> **Tip**
>
> Finish this sentence before you code: "Given the ___ of one ___, predict its ___." For Nestly: "Given the area, distance, age and balcony of one flat, predict its rent." If you cannot finish it, the task is not ready.

- **Strength — Handles fuzzy rules.** It can weigh many features that no person could tune by hand.
- **Strength — Easy to refresh.** Retrain on newer data.
- **Weakness — Makes errors.** Even a good model misses, and you must know by how much.
- **Weakness — Needs relevant data.** No algorithm can learn what the data does not contain.

> **Key idea**
>
> Training turns examples into a model; prediction applies that model to a new case. The model is only worth something if it works on cases it did not learn from.

> **Interview**
>
> Expect "When would you not use machine learning?" A good answer names an exact rule, missing data, and the cost of errors, then suggests a simple baseline first.

### Questions

1. Find the price per square metre from eight flats

```text
Model: rent = w * area   (one parameter w, no intercept)
Data:  area_m2  = 30, 45, 50, 62, 70, 85, 100, 120
       rent_eur = 700, 780, 950, 900, 1150, 1100, 1500, 1450
Which w should Nestly use?
```

#### 1. Guess the Rule Yourself **RMSE 253 EUR**

This is ordinary programming: a person picks the number. Picture the line `12 × area` under the dots. Every single flat rents for more than it says, so the guess is too low.

```python
# Approach: a person chooses w, the data is used only to check it.
from nestly import SMALL

w = 12
miss = w * SMALL["area_m2"] - SMALL["rent_eur"]
print(int((miss < 0).sum()), "of 8 flats priced too low")  # 8 of 8 flats priced too low
print(f"RMSE {((miss ** 2).mean()) ** 0.5:.0f}")           # RMSE 253
# Trade-off: instant and easy to explain, but only as good as the guess.
```

```javascript
// Approach: a person chooses w, the data is used only to check it.
const area = [30, 45, 50, 62, 70, 85, 100, 120];
const rent = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const miss = area.map((a, i) => 12 * a - rent[i]);
console.log(miss.filter((m) => m < 0).length, "of 8 flats priced too low");  // 8 of 8 flats priced too low
const mse = miss.reduce((s, m) => s + m * m, 0) / miss.length;
console.log(`RMSE ${Math.sqrt(mse).toFixed(0)}`);                            // RMSE 253
// Trade-off: instant and easy to explain, but only as good as the guess.
```

#### 2. Let the Data Choose w **RMSE 180 EUR**

Now `w` is a parameter and training finds it. For this one-number model, the `w` with the smallest squared misses is `Σ(area × rent) / Σ(area²)`. Picture turning one knob until the typical miss stops falling.

```python
# Approach: compute the w that makes the squared misses smallest.
from nestly import SMALL

x, y = SMALL["area_m2"], SMALL["rent_eur"]
w = (x * y).sum() / (x * x).sum()
print(f"w = {w:.2f}")                               # w = 14.36
print(f"RMSE {(((w * x - y) ** 2).mean()) ** 0.5:.0f}")  # RMSE 180
# Cost: one pass over the data for this model.
```

```javascript
// Approach: compute the w that makes the squared misses smallest.
const area = [30, 45, 50, 62, 70, 85, 100, 120];
const rent = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const sum = (list) => list.reduce((s, v) => s + v, 0);
const w = sum(area.map((a, i) => a * rent[i])) / sum(area.map((a) => a * a));
console.log(`w = ${w.toFixed(2)}`);                                      // w = 14.36
const mse = sum(area.map((a, i) => (w * a - rent[i]) ** 2)) / area.length;
console.log(`RMSE ${Math.sqrt(mse).toFixed(0)}`);                        // RMSE 180
// Cost: one pass over the data for this model.
```

The best one-number rule still misses by 180 EUR. The line in the theory above, which also learns a base amount (`419.0 + 9.21 × area`), misses by 90. The **model family** (the shapes a rule can take) limits how good training can get. All these misses are on flats used to choose the numbers; new flats must be tested separately.

> **Interactive animation:** `ml01-q1-price-per-m2`

2. Name the kind of task

```text
Omar brings five requests. For each: supervised or not, which kind, or no ML at all?
A. Suggest a rent for a new listing.
B. Say whether a listing will be rented within 7 days.
C. Sort 150 renters into groups for three newsletters. Nobody has labelled them.
D. Draw those renters, described by 3 columns, on a flat 2-D chart.
E. Show the deposit, which the contract sets at three months' rent.
```

#### 1. Ask Two Questions **Target decides**

First ask: is there an exact rule? If so, write it. If not, ask: is there a column with the right answer for past cases, and is it a number or a category? The wording of a request can mislead, but the target column does not.

1. **A: regression.** Past flats have `rent_eur`, a number.
2. **B: classification.** Past flats have `rented_in_7_days`, yes or no.
3. **C: clustering.** No column says which group a renter belongs to.
4. **D: dimensionality reduction.** The goal is fewer columns, not a prediction.
5. **E: no ML.** `deposit = 3 × rent`.

A trap: "group the flats into cheap, middle and expensive using limits Omar gives" sounds like clustering. It is not. The limits are a hand-written rule.

> **Interactive animation:** `ml01-q2-name-the-task`

3. A model for the deposit

```text
The contract says: deposit = 3 * rent.
A colleague trains a model on eight (rent, deposit) pairs instead.
What happens for rents of 900, 1000 and 2000 EUR?
```

#### 1. Train a Decision Tree **Wrong on new rents**

A decision tree ([topic 8](#8-decision-trees)) answers with averages of training targets. So it can repeat a deposit it has seen, but it can never go above the largest one. A score on the training rows alone would hide this.

```python
# Approach: learn the deposit from examples, although the rule is known.
import pandas as pd
from sklearn.tree import DecisionTreeRegressor
from nestly import SMALL

X = SMALL[["rent_eur"]]
model = DecisionTreeRegressor(random_state=0).fit(X, 3 * SMALL["rent_eur"])
print(model.score(X, 3 * SMALL["rent_eur"]))   # 1.0

new = pd.DataFrame({"rent_eur": [900, 1000, 2000]})
print(model.predict(new).astype(int))          # [2700 2850 4500]
# Trade-off: perfect score (1.0) on the training rows, 1500 EUR short on a 2000 EUR flat.
```

#### 2. Write the Rule **Exact, no data**

When you can state the rule, state it. It is right for every rent, needs no training data, and anyone can check it against the contract.

```python
# Approach: the contract already is the program.
def deposit(rent_eur):
    return 3 * rent_eur

print([deposit(r) for r in (900, 1000, 2000)])   # [2700, 3000, 6000]
# Cost: one multiplication.
```

```javascript
// Approach: the contract already is the program.
const deposit = (rentEur) => 3 * rentEur;
console.log([900, 1000, 2000].map(deposit).join(", "));  // 2700, 3000, 6000
// Cost: one multiplication.
```

A linear regression would get these right, as this rule is a straight line. It is still a fitted model doing one multiplication.

> **Interactive animation:** `ml01-q3-deposit`

<a id="2-workflow-toolkit"></a>

## 2. The ML Workflow & Your Toolkit

### Theory

- **Project loop** `7 steps, repeated` <!-- good -->
- **Data shape** `X is (n_samples, n_features)` <!-- great -->
- **Model interface** `fit → predict → score` <!-- great -->

A machine learning project is a short loop: ask a question, get data, train a model, check it on data it has not seen, and improve. The **toolkit** for this course is three Python libraries. **NumPy** holds numbers in grids. **pandas** holds tables with named columns. **scikit-learn** holds the models.

scikit-learn calls every model and every data-preparation step an **estimator**: an object that learns something from data. Learn its few rules once and they work for every model in this course.

1. **Settings go in the constructor.** `Ridge(alpha=10)` stores the setting and reads no data.
2. **`fit` learns.** `model.fit(X, y)` reads the training data and returns the model itself.
3. **What was learned ends with an underscore.** `coef_` exists only after `fit`.
4. **`predict`, `transform` and `score` use what was learned.** They do not learn anything new.
5. **Rows are samples, columns are features.** `X` is a 2-D grid. `y` is usually a 1-D list with one answer per row.

#### The Seven Steps of Every Project

A **feature** is an input column, such as the area. The **target** is the column you want to predict, such as the rent. Here is the loop for Nestly's first question.

1. **Question.** "What rent should this flat have?" Say who uses the answer and how big a miss is acceptable.
2. **Data.** Collect past flats: their features and the rent that was paid.
3. **Split.** Hide some rows, the **test set**, before any training. [Topic 3](#3-data-and-splits) covers this.
4. **Train.** Call `fit` on the other rows, the **training set**.
5. **Evaluate.** Measure the misses on the test set and compare with a **baseline**, a guess that ignores all features.
6. **Improve.** Change the data, the features, the model or its settings, then go back to train.
7. **Use.** Predict for new flats. Keep checking, because prices change.

> **Diagram:** `ml02-project-steps` — Seven Steps Take a Question to a Working Model. Question → data → split → train → evaluate → improve (back to train) → use.

#### Installing the Libraries

scikit-learn 1.10 needs Python 3.12 or newer. Use a **virtual environment**: a private folder of packages for one project, so that projects do not disturb each other.

```bash
python -m venv ml-env
source ml-env/bin/activate        # Windows: ml-env\Scripts\activate
pip install -U scikit-learn pandas
python -c "import sklearn; sklearn.show_versions()"
```

The install also brings NumPy and SciPy, which scikit-learn needs. pandas is separate, so name it. Activate the environment again in every new terminal. Then check the versions from Python.

```python
import numpy as np
import pandas as pd
import sklearn

print(sklearn.__version__)  # 1.10.0
print(np.__version__, pd.__version__)  # 2.6.0 3.1.2
```

#### NumPy Arrays and Their Shapes

A NumPy **array** is a grid of values of one type. Its `shape` says how long each direction is. Most first errors in machine learning are shape errors, so print shapes often.

1. **1-D array.** Shape `(8,)`: eight numbers in a row. This is the usual form of `y`.
2. **2-D array.** Shape `(8, 1)`: eight rows and one column. This is the form of `X`, even with one feature.
3. **`reshape(-1, 1)`.** Turns a 1-D array into one column. The `-1` means "work this length out for me".
4. **Matching lengths.** `X.shape[0]` and `y.shape[0]` must be equal: one answer per row.

```python
import numpy as np
from nestly import SMALL

area = SMALL["area_m2"].to_numpy()
print(area.shape, area.ndim)  # (8,) 1
column = area.reshape(-1, 1)
print(column.shape, column.ndim)  # (8, 1) 2
# Arithmetic works on the whole array at once, without a loop
print((419 + 9.21 * area[:3]).round(1))  # [695.3 833.4 879.5]
```

> **Diagram:** `ml02-array-shape` — X Is a Table and y Is a List. The area column as `(8,)` is rejected; `reshape(-1, 1)` makes `(8, 1)`, one row per flat, beside `y` with shape `(8,)`.

#### The pandas Moves You Need

A **DataFrame** is a table with named columns and a row label for each row, called the **index**. One column on its own is a **Series**. You need only a few moves.

1. **Look.** `df.shape`, `df.head()`, `df.dtypes` (the type of each column) and `df.describe()` (summary numbers).
2. **One column.** `df["rent_eur"]` gives a 1-D Series. Use it for `y`.
3. **Several columns.** `df[["area_m2", "rooms"]]` gives a 2-D DataFrame. Use double brackets for `X`, even for one column.
4. **Filter rows.** `df[df["area_m2"] > 80]` keeps the rows where the test is true.
5. **Pick by position or label.** `df.iloc[0]` picks by position, `df.loc[...]` by label.

```python
from nestly import load_flats

flats = load_flats()
print(flats.shape)  # (200, 9)
print(flats["rent_eur"].shape, flats[["area_m2"]].shape)  # (200,) (200, 1)
big = flats[flats["area_m2"] > 100]
print(len(big), round(big["rent_eur"].mean()))  # 66 1493
# Text columns have the type str (pandas 3)
print(flats.dtypes[["area_m2", "distance_km", "district"]].astype(str).tolist())  # ['int64', 'float64', 'str']
```

#### The Practice Data: nestly.py

**Nestly** is the made-up flat rental site used all through this course. Save the file below as `nestly.py` in the same folder as your scripts. Then `from nestly import ...` works. The random seed is fixed, so you get the same numbers on every run.

```python
"""nestly.py - practice data for the Machine Learning course. The same numbers on every run."""
import numpy as np
import pandas as pd

# Eight flats, small enough to check by hand.
SMALL = pd.DataFrame({
    "area_m2": [30, 45, 50, 62, 70, 85, 100, 120],
    "rooms": [1, 2, 2, 2, 3, 3, 4, 4],
    "distance_km": [2.0, 5.0, 1.0, 6.0, 3.0, 8.0, 4.0, 10.0],
    "rent_eur": [700, 780, 950, 900, 1150, 1100, 1500, 1450],
})

DISTRICTS = ["Centre", "North", "East", "South", "West"]


def load_flats(n=200, seed=7, missing=False):
    """n made-up flats. Targets: rent_eur (a number) and rented_in_7_days (0 or 1)."""
    rng = np.random.default_rng(seed)
    area = rng.uniform(25, 140, n).round()
    rooms = np.clip((area / 28).round() + rng.integers(-1, 2, n), 1, 6).astype(int)
    district = rng.choice(DISTRICTS, n, p=[0.15, 0.2, 0.25, 0.2, 0.2])
    distance = np.where(district == "Centre", rng.uniform(0.3, 2.5, n), rng.uniform(2, 12, n)).round(1)
    age = rng.integers(0, 61, n)
    balcony = rng.integers(0, 2, n)
    heating = rng.choice(["gas", "electric", "district"], n, p=[0.5, 0.2, 0.3])
    # The hidden rule behind the rent, plus noise that no model can learn.
    fair = 450 + 10 * area - 25 * distance - 2 * age + 60 * balcony + 40 * (heating == "district")
    rent = (fair + rng.normal(0, 60, n)).round(-1)
    # A flat goes fast when it is cheap for what it offers and close to the centre.
    pull = (fair - rent) / 40 + (5 - distance) / 3 + 0.5 * balcony + rng.normal(0, 0.8, n)
    flats = pd.DataFrame({
        "area_m2": area.astype(int), "rooms": rooms, "distance_km": distance, "age_years": age,
        "has_balcony": balcony, "district": district, "heating": heating,
        "rent_eur": rent.astype(int), "rented_in_7_days": (pull > 0.5).astype(int),
    })
    if missing:  # real data has holes: about 10% of the ages and 6% of the heating types are unknown
        flats["age_years"] = flats["age_years"].astype(float)
        flats.loc[rng.random(n) < 0.10, "age_years"] = np.nan
        flats.loc[rng.random(n) < 0.06, "heating"] = np.nan
    return flats


def load_renters(n=150, seed=7):
    """n people who search for a flat. Three kinds of renter are hidden in the data; no column says which."""
    rng = np.random.default_rng(seed)
    kinds = [(600, 30, 2.0), (1100, 55, 1.5), (1400, 95, 7.0)]  # students, professionals, families
    rows = [(rng.normal(b, 70), rng.normal(a, 6), abs(rng.normal(d, 0.8)))
            for b, a, d in kinds for _ in range(n // 3)]
    renters = pd.DataFrame(rows, columns=["budget_eur", "wanted_area_m2", "max_distance_km"]).round(1)
    return renters.sample(frac=1, random_state=seed).reset_index(drop=True)


def load_demand(months=48, seed=7):
    """Viewing requests per month from January 2023: a slow rise, a peak every September, and noise."""
    rng = np.random.default_rng(seed)
    t = np.arange(months)
    season = 120 * np.cos(2 * np.pi * (t % 12 - 8) / 12)
    values = (800 + 9 * t + season + rng.normal(0, 30, months)).round().astype(int)
    return pd.Series(values, index=pd.date_range("2023-01-01", periods=months, freq="MS"), name="requests")


# Listing texts with a label: 1 = scam, 0 = genuine.
LISTINGS = [
    ("Bright two room flat near the park, viewing on Saturday", 0),
    ("Send deposit by wire transfer today, keys by post, no viewing needed", 1),
    ("Quiet studio close to the university, deposit after signing the contract", 0),
    ("Luxury flat very cheap, owner abroad, pay deposit now by wire transfer", 1),
    ("Family flat with balcony and lift, viewing by appointment", 0),
    ("Urgent, pay today by gift card, no contract needed, keys by post", 1),
    ("Renovated flat with new kitchen near the station, viewing this week", 0),
    ("Owner abroad, wire transfer only, cheap luxury flat, no viewing", 1),
    ("Sunny room in shared flat, contract and deposit at the viewing", 0),
    ("Cheap flat, send money now and get the keys by post", 1),
    ("Three room flat with garden, deposit after viewing and contract", 0),
    ("No viewing possible, pay deposit by gift card today, very cheap", 1),
]
```

`SMALL` is eight flats, small enough to check by hand. `DISTRICTS` is the list of the five district names.

```python
from nestly import SMALL, DISTRICTS

print(SMALL.shape)  # (8, 4)
print(SMALL.head(3).to_string(index=False))
#  area_m2  rooms  distance_km  rent_eur
#       30      1          2.0       700
#       45      2          5.0       780
#       50      2          1.0       950
print(DISTRICTS)  # ['Centre', 'North', 'East', 'South', 'West']
```

`load_flats` builds the main table, with two targets: `rent_eur` (a number) and `rented_in_7_days` (0 or 1). With `missing=True` it leaves holes in two columns, to practise [preprocessing](#13-preprocessing).

```python
from nestly import load_flats

flats = load_flats()
print(flats.shape, round(flats["rented_in_7_days"].mean(), 2))  # (200, 9) 0.37
holes = load_flats(missing=True).isna().sum()
print(holes[holes > 0].to_dict())  # {'age_years': 19, 'heating': 11}
```

`load_renters` gives people who search for a flat, for [clustering](#16-kmeans). `load_demand` gives viewing requests per month, indexed by date.

```python
from nestly import load_renters, load_demand

print(load_renters().shape)  # (150, 3)
demand = load_demand()
print(len(demand), demand.index[0].date(), demand.index[-1].date())  # 48 2023-01-01 2026-12-01
print(demand.idxmax().date(), demand.max())  # 2026-09-01 1357
```

`LISTINGS` is a list of `(text, label)` pairs, where label 1 means scam. A later topic uses it to learn from words.

```python
from nestly import LISTINGS

print(len(LISTINGS), sum(label for _, label in LISTINGS))  # 12 6
print(LISTINGS[1][1], LISTINGS[1][0][:34])  # 1 Send deposit by wire transfer toda
```

#### The Estimator API

An **API** is the set of methods you call. Settings that you choose are called **parameters** or **hyper-parameters**. Values that `fit` works out are **learned attributes**.

1. **`fit(X, y)`** learns from data. Calling it again forgets the first training, unless a setting such as `warm_start=True` says otherwise.
2. **`predict(X)`** returns one answer per row of `X`. Models have it.
3. **`transform(X)`** returns a changed copy of `X`. Data-preparation steps, called **transformers**, have it.
4. **`score(X, y)`** returns one number, higher is better. For regression it is **R²**: 1 is perfect, 0 is no better than always guessing the average. For classification it is **accuracy**, the share of correct answers.
5. **`get_params()` and `set_params()`** read and change the settings. Tuning tools use them.

Using a model before `fit` raises `NotFittedError`.

```python
from sklearn.linear_model import LinearRegression
from nestly import SMALL

X, y = SMALL[["area_m2"]], SMALL["rent_eur"]
model = LinearRegression()                  # settings only, no data yet
print(hasattr(model, "coef_"))  # False
model.fit(X, y)                             # learn from the eight flats
print(model.coef_.round(2), round(model.intercept_, 1))  # [9.21] 419.0
print(model.n_features_in_, model.feature_names_in_)  # 1 ['area_m2']
new = X.head(1).assign(area_m2=90)          # one new flat, same column name
print(model.predict(new).round())  # [1248.]
print(round(model.score(X, y), 2))  # 0.89
```

> **Diagram:** `ml02-fit-predict` — fit Adds the Underscore Attributes. The constructor stores settings → `fit(X, y)` adds `coef_` and `intercept_` → `predict` turns 90 m2 into 1248 EUR.

> **Interactive animation:** `ml02-estimator-life`

A transformer follows the same pattern. `StandardScaler` learns the mean and the spread of each column in `fit`. `transform` then computes `(value − mean) / spread`, using those stored numbers. `fit_transform` does both steps in one call, for training data.

```python
from sklearn.preprocessing import StandardScaler
from nestly import SMALL

scaler = StandardScaler().fit(SMALL[["area_m2"]])
print(scaler.mean_, scaler.scale_.round(2))  # [70.25] [28.09]
new = SMALL[["area_m2"]].head(1).assign(area_m2=90)
print(scaler.transform(new).round(2))  # [[0.7]]
```

> **Diagram:** `ml02-transform` — transform Reuses What fit Learned. `fit` stores mean 70.25 and spread 28.09 from the eight areas; `transform` moves a 90 m2 flat to 0.70.

**`random_state`** controls the random choices inside a function or model. With the default `None`, two runs can give different results. With a whole number, such as 42, the same code on the same data gives the same result again. `get_params` shows every setting, and `set_params` changes one.

```python
from sklearn.ensemble import RandomForestRegressor

forest = RandomForestRegressor(random_state=42)
print(forest.get_params()["n_estimators"], forest.get_params()["random_state"])  # 100 42
forest.set_params(n_estimators=20, max_depth=4)
print(forest.n_estimators, forest.max_depth)  # 20 4
```

> **Analogy** 🎬
>
> **Picture it — a new flat valuer**
>
> When you hire the valuer, you set the working rules: that is the constructor. The valuer then studies past flats and their rents: that is `fit`. The notes in the notebook are the learned attributes. Asked about a new flat, the valuer reads the notes and names a rent: that is `predict`.
>
> Draw two boxes in your head: "settings I chose" and "notes it learned". Only `fit` writes in the second box.

#### When to Use It & How to Approach Problems with It

Use this loop whenever the answer must be guessed from examples. If a fixed rule already gives the answer, write the rule instead ([topic 1](#1-what-is-ml)).

1. **"How much?" or "how many?"** The target is a number: **regression**. Use a model whose name ends in `Regressor` or `Regression` (but see the next item).
2. **"Which kind?" or "yes or no?"** The target is a class: **classification**. Use a `Classifier`, or `LogisticRegression`, which classifies despite its name.
3. **No target column, "which rows are alike?"** That is grouping: see [clustering](#16-kmeans).
4. **The recipe.** Write the question, load the table, print shapes and types, split, fit a baseline, fit a simple model, compare on the test set, and only then try something bigger.

- **Strength — One interface.** You can swap one model for another and keep the rest of the script.
- **Strength — Repeatable.** A fixed seed and a script let a colleague get your numbers again.
- **Weakness — Numbers only.** Most estimators need numeric input without gaps, so text and missing values need preparation first.
- **Weakness — No common sense.** `fit` accepts a leaked or wrong column and reports no error.

> **Key idea**
>
> Settings go in the constructor, learning happens only in `fit`, and everything learned ends with `_`. Learn from the training rows, then judge on rows the model has not seen.

> **Warning**
>
> Never call `fit` or `fit_transform` on the test set. The model or scaler would learn from the rows that are meant to judge it, and the score would look better than it really is.

> **Tip**
>
> When something fails, print `X.shape`, `y.shape` and `X.dtypes` first. These three lines explain most early errors.

> **Interview**
>
> Expect: "What is the difference between a parameter and a learned attribute?" In scikit-learn words, `alpha` is a parameter you choose, and `coef_` is learned by `fit`. Statisticians often call the learned weights "parameters", so say which meaning you use.

### Questions

1. Take the rent question through all seven steps

```text
Data:    load_flats(), five numeric columns
Target:  rent_eur
Ask:     how far off is the predicted rent, in EUR, for a flat the model has not seen?
```

#### 1. Judge on the Training Rows **Looks too good**

This is the tempting shortcut: train a model and measure it on the same flats. A random forest is a set of many trees ([topic 9](#9-random-forests)) that can partly memorise its training rows. Compare the two printed numbers.

```python
# Approach: fit a forest, then compare training error with test error
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rent_eur"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42)
forest = RandomForestRegressor(random_state=42).fit(X_train, y_train)
print(round(mean_absolute_error(y_train, forest.predict(X_train)), 1))  # 29.7
print(round(mean_absolute_error(y_test, forest.predict(X_test)), 1))  # 81.9
# Trade-off: the training number is easy to get and says little about new flats
```

#### 2. Split, Baseline, Then Compare **Test MAE 58 EUR**

**MAE** (mean absolute error) is the average size of the miss, in EUR. Start with `DummyRegressor`, which always predicts the average training rent. A model that cannot beat it has learned nothing useful.

```python
# Approach: the same split for a baseline and two models, judged on the test rows only
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rent_eur"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42)
print(X_train.shape, X_test.shape)  # (150, 5) (50, 5)
for model in [DummyRegressor(), LinearRegression(), RandomForestRegressor(random_state=42)]:
    model.fit(X_train, y_train)
    miss = mean_absolute_error(y_test, model.predict(X_test))
    print(type(model).__name__, round(miss, 1), round(model.score(X_test, y_test), 3))
# DummyRegressor 291.7 -0.024
# LinearRegression 58.0 0.957
# RandomForestRegressor 81.9 0.909
# Trade-off: more steps, but the number describes flats the model has not seen
```

The last column is R². The linear model wins here because the hidden rule behind `load_flats` is close to a straight-line rule. Choose it, then predict.

1. **Do not tune on the test rows.** If you try many settings and keep the best test score, knowledge of the test set leaks into your choice. [Topic 15](#15-cv-and-tuning) shows the safe way.

> **Interactive animation:** `ml02-q1-seven-steps`

2. Why does predict reject my single flat

```text
Mia fits a line on area alone, then asks for the rent of a 90 m2 flat.
Both model.fit(SMALL["area_m2"], y) and model.predict([90]) fail.
```

#### 1. Pass a Flat List of Numbers **ValueError**

A single column or a plain number feels natural, but `X` must be 2-D: rows and columns. The error message names the fix. Catch it here only to read it.

```python
# Approach: give fit a 1-D array and read the complaint
from sklearn.linear_model import LinearRegression
from nestly import SMALL

area = SMALL["area_m2"].to_numpy()
try:
    LinearRegression().fit(area, SMALL["rent_eur"])
except ValueError as error:
    print(str(error).splitlines()[0])  # Expected 2D array, got 1D array instead:
# Cost: nothing is learned, because the input is rejected before training
```

#### 2. Keep Two Dimensions and the Names **1248 EUR**

Use double brackets, so that `X` stays a table. For a new flat, build a DataFrame with the same column names. If you fit on a DataFrame and predict on a bare array, scikit-learn warns that the feature names are missing.

```python
# Approach: a one-column table for training and a one-row table for the new flat
import pandas as pd
from sklearn.linear_model import LinearRegression
from nestly import SMALL

X = SMALL[["area_m2"]]
model = LinearRegression().fit(X, SMALL["rent_eur"])
new = pd.DataFrame({"area_m2": [90]})
print(X.shape, new.shape)  # (8, 1) (1, 1)
print(model.predict(new).round())  # [1248.]
# Trade-off: a few more characters, and column mix-ups get caught by name
```

> **Interactive animation:** `ml02-q2-shapes`

3. Standardise the areas by hand, then with StandardScaler

```text
Areas: 30 45 50 62 70 85 100 120
What do fit and transform compute, and where does a 90 m2 flat land?
```

#### 1. By Hand: Learn Two Numbers **0.70 for 90 m2**

"Fit" means: compute the mean and the spread and keep them. The spread is the **standard deviation**: the square root of the average squared distance from the mean. "Transform" means: subtract the mean, then divide by the spread.

```python
# Approach: fit = two numbers from the data, transform = arithmetic with them
import numpy as np

area = np.array([30, 45, 50, 62, 70, 85, 100, 120])
mean = area.mean()
spread = np.sqrt(((area - mean) ** 2).mean())
print(f"{mean:.2f} {spread:.2f}")  # 70.25 28.09
print(f"{(90 - mean) / spread:.2f}")  # 0.70
# Cost: one pass over the column to learn, one subtraction and division per value to apply
```

```javascript
// Approach: fit = two numbers from the data, transform = arithmetic with them
const area = [30, 45, 50, 62, 70, 85, 100, 120];
const mean = area.reduce((sum, a) => sum + a, 0) / area.length;
const spread = Math.sqrt(area.reduce((sum, a) => sum + (a - mean) ** 2, 0) / area.length);
console.log(`${mean.toFixed(2)} ${spread.toFixed(2)}`); // 70.25 28.09
console.log(((90 - mean) / spread).toFixed(2)); // 0.70
// Cost: one pass over the column to learn, one subtraction and division per value to apply
```

#### 2. With StandardScaler and pandas **Same 28.09**

The library stores the same two numbers as `mean_` and `scale_`. A trap: `Series.std()` in pandas divides by `n − 1` by default, while `StandardScaler` divides by `n`, so the two differ on small data.

```python
# Approach: compare the scaler with the pandas default
from sklearn.preprocessing import StandardScaler
from nestly import SMALL

scaler = StandardScaler().fit(SMALL[["area_m2"]])
print(scaler.mean_.round(2), scaler.scale_.round(2))  # [70.25] [28.09]
print(round(SMALL["area_m2"].std(), 2), round(SMALL["area_m2"].std(ddof=0), 2))  # 30.03 28.09
# Trade-off: the scaler remembers its numbers, so new flats are scaled the same way
```

<a id="3-data-and-splits"></a>

## 3. Data, Features & the Train/Test Split

### Theory

- **Input** `X: one row per flat` <!-- good -->
- **Answer** `y: one value per flat` <!-- good -->
- **Default test share** `25%` <!-- ok -->
- **Golden rule** `Never fit on test rows` <!-- great -->

A model learns from examples. Each example is one flat that Nestly already knows. You split the examples in two parts. The model learns from the **training set**. You check it on the **test set**, which it has not seen.

1. **X is the feature matrix.** It has one row per flat (a **sample**) and one column per fact about the flat (a **feature**).
2. **y is the target.** It holds the answer you want to predict, one value for each row of `X`.
3. **Split before you learn anything.** Every number that is learned from data comes from the training rows only.
4. **The test set answers one question.** How well will the finished model do on flats it has never seen?

#### Features and the Target

At Nestly, `y` is `rent_eur` (a number) or `rented_in_7_days` (0 or 1). Features come in three main kinds.

1. **Numeric.** A quantity you can add and compare: `area_m2`, `distance_km`, `age_years`.
2. **Categorical.** A name from a fixed set: `district` is `Centre`, `North`, `East`, `South` or `West`.
3. **Text.** Free writing, such as the advert of a flat. It has no columns until you make them.

> **Diagram:** `ml03-x-and-y` — One Table Becomes X and y. Three flats → feature columns form `X` → the rent column becomes `y`.

Most models work on numbers only. A word such as `South` must first become numbers. The simplest way gives each district its own yes/no column ([topic 13](#13-preprocessing) covers this).

```python
import pandas as pd
from nestly import load_flats

flats = load_flats()
X = flats.drop(columns=["rent_eur", "rented_in_7_days"])   # both targets must go
y = flats["rent_eur"]
print(X.shape, y.shape)  # (200, 7) (200,)
print([c for c in X.columns if X[c].dtype == "str"])  # ['district', 'heating']
print(pd.get_dummies(X["district"]).shape)  # (200, 5)
```

`X` is two-dimensional, `(samples, features)`. `y` is one-dimensional. So `flats[["area_m2"]]` (double brackets) is a valid `X` with one column, but `flats["area_m2"]` is not and `fit` rejects it.

For text, one simple method counts words. It learns its list of words from the training adverts only. A new word in a test advert is ignored.

```python
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.model_selection import train_test_split
from nestly import LISTINGS

texts, scam = [t for t, _ in LISTINGS], [s for _, s in LISTINGS]
train, test, _, _ = train_test_split(texts, scam, test_size=0.25, random_state=42, stratify=scam)

words = CountVectorizer()
print(words.fit_transform(train).shape)  # (9, 48)
print(words.transform(test).shape)  # (3, 48)
```

#### Why Test on Unseen Flats

A model can remember its examples instead of learning a rule. A **decision tree** ([topic 8](#8-decision-trees)) with no size limit can store every training flat. A straight line ([topic 4](#4-linear-regression)) cannot. The score below is the **MAE**, the average miss in euros; lower is better.

```python
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeRegressor
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

for model in (DecisionTreeRegressor(random_state=0), LinearRegression()):
    model.fit(X_train, y_train)
    seen = mean_absolute_error(y_train, model.predict(X_train))
    unseen = mean_absolute_error(y_test, model.predict(X_test))
    print(type(model).__name__, round(seen), round(unseen))
# DecisionTreeRegressor 0 118
# LinearRegression 58 58
```

> **Diagram:** `ml03-seen-vs-unseen` — A Perfect Training Score Can Hide a Weak Model. The tree misses 0 EUR on seen flats and 118 EUR on unseen flats; the line misses 58 EUR on both.

Judged on training flats, the tree wins. Judged on new flats, the line is twice as good. This gap is called **overfitting** ([topic 10](#10-overfitting)).

#### The Options of train_test_split

`train_test_split` takes one or more tables of the same length and cuts them at the same rows. It returns a train part and a test part for each.

1. **`test_size`.** A fraction (`0.25`) or a count of rows (`12`). If you give neither size, it is `0.25`. A fraction is rounded up: 25% of 10 rows is 3 test rows.
2. **`random_state`.** The seed of the shuffle. The default `None` gives a new split on each run. A whole number gives the same split every time.
3. **`shuffle`.** `True` by default: rows are mixed before the cut. `False` takes the last rows as the test set.
4. **`stratify`.** Give it the labels, usually `y`. Train and test then keep about the same share of each class. It does not work with `shuffle=False`, and each class needs at least 2 rows.

A random cut can be unlucky. With seed 42 and no `stratify`, only 32.7% of the training flats were rented fast, against 50% of the test flats.

```python
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
y = flats["rented_in_7_days"]
for strata in (None, y):
    y_train, y_test = train_test_split(y, test_size=0.25, random_state=42, stratify=strata)
    print(round(y_train.mean(), 3), round(y_test.mean(), 3))
# 0.327 0.5
# 0.373 0.36
```

> **Diagram:** `ml03-stratify` — Stratify Keeps the Class Share Equal. 37% of all flats are rented fast → a plain cut gives 32.7% and 50% → `stratify=y` gives 37.3% and 36%.

Mixing rows is only fair when the rows do not depend on time or on each other. For monthly viewing requests you must predict later months from earlier ones. Keep the order.

```python
from sklearn.model_selection import train_test_split
from nestly import load_demand

past, future = train_test_split(load_demand(), test_size=12, shuffle=False)
print(past.index[-1].strftime("%Y-%m"), future.index[0].strftime("%Y-%m"))  # 2025-12 2026-01
```

#### Train, Validation and Test

You often want to try several settings or models. If you pick the winner by its test score, the test set has helped to build the model. Its score is then too hopeful. So hold out a third part.

1. **Training set.** The model learns its numbers here.
2. **Validation set.** You compare models and settings here, as often as you like.
3. **Test set.** You open it at the end, for the one model you chose.

> **Diagram:** `ml03-three-sets` — Each Part of the Data Has One Job. 200 flats → 120 to learn, 40 to choose, 40 to report.

Call `train_test_split` twice: first cut off the test set, then cut the rest.

```python
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
rest, test = train_test_split(flats, test_size=0.2, random_state=42)
# 0.25 of the remaining 160 rows is 40 rows
train, valid = train_test_split(rest, test_size=0.25, random_state=42)
print(len(train), len(valid), len(test))  # 120 40 40
```

Three parts leave fewer rows to learn from, and one small validation set can be lucky. **Cross-validation** ([topic 15](#15-cv-and-tuning)) reuses the training rows to reduce both problems. You still keep a test set.

> **Interactive animation:** `ml03-three-sets-flow`

> **Analogy** 🎬
>
> **Picture it — the exam and the answer sheet**
>
> A student studies from exercises (training), checks progress with mock exams (validation) and sits one final exam (test). A student who saw the final exam beforehand can score 100% and still know little.
>
> Draw three boxes and write under each who may look into it, and how often.

#### A First Look at Data Leakage

**Data leakage** means that the model uses information it will not have when it predicts for real. Scores look better than they are. There are two common forms.

1. **Test rows reach `fit`.** Any step that learns from data counts: an average for filling holes, a scale, a word list, a choice of columns.
2. **A feature contains the answer.** A column `days_listed` would reveal whether a flat was rented in 7 days. It is unknown on the day the advert goes online.

> **Diagram:** `ml03-leak` — Split First, Then Fit. Choosing columns on all rows lets test answers in and reports 0.68; splitting first reports the honest 0.54.

The safe pattern is always the same. Call `fit` (or `fit_transform`) on the training rows. Call only `transform` or `predict` on the test rows. Question 2 below shows the difference in numbers. A **pipeline** ([topic 14](#14-pipelines)) keeps this order for you.

#### Start with a Baseline

A score means nothing on its own. A **baseline** is the score of a model that ignores every feature. A real model must beat it. scikit-learn ships two.

1. **`DummyRegressor`.** By default it predicts the mean of the training targets. It can also use `"median"`, a `"quantile"` or a `"constant"`.
2. **`DummyClassifier`.** By default (`"prior"`) it predicts the most frequent training class. Other choices are `"most_frequent"`, `"stratified"`, `"uniform"` and `"constant"`.

```python
from sklearn.dummy import DummyClassifier, DummyRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2"]]

X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)
base = DummyRegressor().fit(X_train, y_train)
print(round(mean_absolute_error(y_test, base.predict(X_test))))  # 292

y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
# accuracy: the share of correct answers
print(DummyClassifier().fit(X_train, y_train).score(X_test, y_test))  # 0.64
```

A classifier with 64% accuracy sounds useful. Here it says "not rented" for every flat. So the line's MAE of 58 EUR is good (the baseline is 292 EUR), but an accuracy of 0.64 is worth nothing.

#### When to Use It & How to Approach Problems with It

1. **Any supervised task.** First name one sample, the target, and the features you know at prediction time.
2. **One model, no choices to make.** Train and test are enough.
3. **Comparing models or settings.** Add a validation set, or use cross-validation on the training part.
4. **Rare class.** Use `stratify=y`, then check the class shares.
5. **Time order.** Train on the past and test on the future: `shuffle=False` on rows sorted by date.
6. **Several rows per flat or per landlord.** Keep each group on one side; a plain random split does not do this.
7. **The recipe.** Split, score a baseline, fit on train, choose on validation, report the test score once.

- **Strength — Honest and cheap.** One line of code estimates how the model does on new rows.
- **Strength — Works with any model.** The split does not care how the model learns.
- **Weakness — Noisy on small data.** Over 20 seeds, the MAE of the same linear model ran from 50 to 69 EUR.
- **Weakness — Costs training rows.** Rows you hold out teach the model nothing.

> **Warning**
>
> `fit_transform` on the whole table before the split is the classic leak. The code runs, raises no error and reports a score you will not see in production.

> **Tip**
>
> Set `random_state` and write it down. A colleague then gets the same rows, and a changed score comes from your change, not from a new shuffle.

> **Interview**
>
> "The test score is 99%. What do you check?" Look for a feature that holds the answer, for steps fitted before the split, for the same flat on both sides, and compare with the baseline.

> **Key idea**
>
> The test set stands for the future. Nothing learned or chosen may come from it.

### Questions

1. Split eight flats and set a baseline

```text
The eight flats in SMALL, split with test_size=0.25 and random_state=42.
The split puts flats 1 and 5 in the test set (45 m2 at 780 EUR, 85 m2 at 1100 EUR).
The other six flats are the training set.
What is the MAE of the baseline, and does a line on area beat it?
```

#### 1. Predict the Training Mean **MAE 168 EUR**

Add the six training rents and divide by six. Give that one number to both test flats and average the two misses. Test rents never enter the mean.

```python
# Approach: the mean of the training rents is the only thing this model knows
train_rents = [700, 1450, 950, 1150, 900, 1500]
test_rents = [780, 1100]

guess = sum(train_rents) / len(train_rents)
misses = [abs(rent - guess) for rent in test_rents]
print(round(guess, 2))  # 1108.33
print([round(m, 2) for m in misses])  # [328.33, 8.33]
print(round(sum(misses) / len(misses), 2))  # 168.33
# Cost: one pass over the targets, no features used
```

```javascript
// Approach: the mean of the training rents is the only thing this model knows
const trainRents = [700, 1450, 950, 1150, 900, 1500];
const testRents = [780, 1100];
const round2 = (v) => Math.round(v * 100) / 100;

const guess = trainRents.reduce((a, b) => a + b, 0) / trainRents.length;
const misses = testRents.map((rent) => Math.abs(rent - guess));
console.log(round2(guess));  // 1108.33
console.log(misses.map(round2).join(" "));  // 328.33 8.33
console.log(round2((misses[0] + misses[1]) / 2));  // 168.33
// Cost: one pass over the targets, no features used
```

#### 2. Fit a Line on the Six Training Flats **MAE 104 EUR**

Now let the model use `area_m2`. Fit it on the six training flats only, then predict the two test flats. The line beats the baseline by about 64 EUR. Two test flats are far too few to trust that number; the exercise shows the steps.

```python
# Approach: same split for the baseline and the model, so the scores are comparable
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from nestly import SMALL

X_train, X_test, y_train, y_test = train_test_split(
    SMALL[["area_m2"]], SMALL["rent_eur"], test_size=0.25, random_state=42)
print(X_test.index.tolist())  # [1, 5]

for model in (DummyRegressor(), LinearRegression()):
    predicted = model.fit(X_train, y_train).predict(X_test)
    print(predicted.round(), round(mean_absolute_error(y_test, predicted), 2))
# [1108. 1108.] 168.33
# [ 860. 1228.] 104.0
# Trade-off: a two-row test set swings a lot; use more rows for a real decision
```

> **Interactive animation:** `ml03-q1-baseline`

2. This score is too good: find the bug

```text
Mia adds 5,000 automatic photo measurements to 200 listings and keeps the best 20.
To test her code she replaces every value and every label with random numbers.
Nothing can be predicted from noise, yet she measures an accuracy of 0.68. Why?
```

#### 1. Choose Columns, Then Split **Leaks the test set**

`SelectKBest` keeps the columns that match the labels best. Here it looks at all 200 labels, including the 50 test labels. Among 5,000 noise columns, some match by chance, and they were picked because they match the test rows too.

```python
# Approach: (wrong) the column choice sees every label before the split
import numpy as np
from sklearn.feature_selection import SelectKBest
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(0)
X, y = rng.standard_normal((200, 5000)), rng.integers(0, 2, 200)

X_best = SelectKBest(k=20).fit_transform(X, y)      # the leak
X_train, X_test, y_train, y_test = train_test_split(X_best, y, test_size=0.25, random_state=42, stratify=y)
model = LogisticRegression(max_iter=1000).fit(X_train, y_train)
print(model.score(X_test, y_test))  # 0.68
# Cost: a score that will not come back on new listings
```

#### 2. Split, Then Choose Columns **Honest: 0.54**

Cut first. `SelectKBest` learns from the training rows and only applies its choice to the test rows. The score drops to 0.54, exactly the score of the baseline. That is the truth about noise.

```python
# Approach: everything that learns is fitted on the training rows only
import numpy as np
from sklearn.dummy import DummyClassifier
from sklearn.feature_selection import SelectKBest
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(0)
X, y = rng.standard_normal((200, 5000)), rng.integers(0, 2, 200)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

choose = SelectKBest(k=20).fit(X_train, y_train)
model = LogisticRegression(max_iter=1000).fit(choose.transform(X_train), y_train)
print(model.score(choose.transform(X_test), y_test))  # 0.54
print(DummyClassifier().fit(X_train, y_train).score(X_test, y_test))  # 0.54
# Trade-off: a lower number, and one you can promise to Omar
```

> **Interactive animation:** `ml03-q2-leak`

3. The test set looks nothing like the training set

```text
Mia exports the flats sorted by rent and splits with shuffle=False.
The MAE is 74 EUR for the line and 587 EUR for the baseline.
What went wrong?
```

#### 1. Compare the Cut With and Without Shuffling **MAE 74 vs 60**

With `shuffle=False` the last 25% of the rows become the test set. In a file sorted by rent, these are the 50 most expensive flats. The model is asked about rents it has never met. The default `shuffle=True` mixes the rows, so both sides cover cheap and dear flats.

```python
# Approach: run the same file through both cuts and look at the rent ranges first
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats().sort_values("rent_eur")
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]

for shuffle, seed in ((False, None), (True, 42)):
    X_train, X_test, y_train, y_test = train_test_split(
        X, flats["rent_eur"], test_size=0.25, shuffle=shuffle, random_state=seed)
    errors = [round(mean_absolute_error(y_test, m.fit(X_train, y_train).predict(X_test)))
              for m in (DummyRegressor(), LinearRegression())]
    print(shuffle, y_train.min(), y_train.max(), y_test.min(), y_test.max(), errors)
# False 310 1410 1410 1840 [587, 74]
# True 310 1840 580 1770 [277, 60]
# Trade-off: shuffling is wrong for time series, where the test rows must be later
```

> **Interactive animation:** `ml03-q3-sorted`

<a id="4-linear-regression"></a>

## 4. Linear Regression

### Theory

- **Predicts** `a number, such as rent` <!-- great -->
- **Shape** `intercept + weights × features` <!-- good -->
- **Fit cost (dense data)** `O(n·p²) when n ≥ p` <!-- great -->
- **Weak spot** `curves and outliers` <!-- bad -->

**Linear regression** predicts a number by adding up the features, each multiplied by its own weight. With one feature it draws a straight line through the data. With two it draws a flat plane. Nestly uses it for a first estimate of the rent a flat should have.

1. **A prediction is a weighted sum.** `prediction = b + w1 × x1 + w2 × x2 + ...`, where each `x` is a feature.
2. **The intercept `b`** is the prediction when every feature is 0. scikit-learn calls it `intercept_`.
3. **A weight `w`**, also called a coefficient, is the change in the prediction when its feature grows by 1 and the others stay the same. They are stored in `coef_`.
4. **The fit picks `b` and the weights** that make the sum of the squared misses as small as possible. This is called **least squares**.
5. **Every feature adds its own term.** A curve, or two features working together, must be given to the model as a new column.

#### Residuals and Least Squares

A **residual** is one miss: `real value − prediction`. It is positive when the model guessed too low. Take the eight flats in `SMALL` and the line `rent = 419.0 + 9.21 × area`.

1. **Predict.** The 70 m2 flat gets `419.0 + 9.21 × 70`, about 1064 EUR.
2. **Compare.** Its real rent is 1150 EUR, so the residual is +86.
3. **Square.** Squaring removes the sign and makes one big miss count more than several small ones.
4. **Add up.** The eight squares add to about 64,879. No other straight line gets a smaller total.

> **Diagram:** `ml04-residuals` — Least squares makes the squared misses as small as possible. Flat at 70 m2 → predicted 1064 → real 1150 → residual +86.

With one feature, the best line can be worked out from two sums. `x̄` and `ȳ` are the average area and the average rent.

```text
Example 1: The best line for SMALL, by hand
  average area x̄ = 70.25 m2          average rent ȳ = 1066.25 EUR
  sum of (x − x̄) × (y − ȳ) = 58167.5
  sum of (x − x̄)²          =  6313.5
  slope      w = 58167.5 / 6313.5      = 9.21 EUR per m2
  intercept  b = 1066.25 − w × 70.25   = 419.0 EUR
```

The formula for `b` shows that the best line always passes through the average point `(70.25, 1066.25)`. [Topic 5](#5-gradient-descent) finds the same line in another way, by taking many small steps.

> **Interactive animation:** `ml04-fit-line`

> **Analogy** 🎬
>
> **Picture it — a ruler held by springs**
>
> Each flat is a nail on a board. A spring joins each nail straight up or down to a stiff ruler. A spring pulls harder the more it is stretched.
>
> The ruler settles where the pulls balance. Track two things in your head: how high the ruler sits (the intercept) and how steeply it tilts (the slope). One nail far from the rest has a long, strong spring.

#### Fitting with LinearRegression and Reading R²

`LinearRegression` does the same calculation. `X` must be a table with one column per feature, which is why the code writes `[["area_m2"]]` with two pairs of brackets.

```python
from sklearn.linear_model import LinearRegression
from nestly import SMALL

X, y = SMALL[["area_m2"]], SMALL["rent_eur"]
model = LinearRegression().fit(X, y)
print(round(float(model.intercept_), 1), model.coef_.round(2))  # 419.0 [9.21]
print(model.predict(X.iloc[[4]]).round())  # [1064.]
print(round(model.score(X, y), 3))  # 0.892
```

For a regression model, `score` returns **R²**. It compares your model with a very simple one that always answers "the average rent".

1. **Residual sum of squares** `u`: the squared misses of your model. Here 64,879.
2. **Total sum of squares** `v`: the squared misses of the average. Here 600,788.
3. **R² = 1 − u / v**, so `1 − 64879 / 600788 = 0.892`. The line removes 89% of the squared error.
4. **1.0 is perfect, 0.0 is no better than the average,** and R² can be negative when the model is worse than that.
5. **R² is not in euros** and depends on how spread out the rents are. [Topic 11](#11-regression-metrics) adds errors you can read in euros.

> **Diagram:** `ml04-r-squared` — R² is the share of squared error the line removes. Average only: 600,788 → fitted line: 64,879 → R² 0.892.

The score above uses the same flats the model learned from. To judge new flats, score on the test set, as in [topic 3](#3-data-and-splits).

#### Several Features: From a Line to a Plane

Add more columns and nothing else changes. With area and distance the model is a plane: `rent = b + w1 × area + w2 × distance`. With four features you cannot draw it, but it is still one sum.

```python
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
cols = ["area_m2", "distance_km", "age_years", "has_balcony"]
X_train, X_test, y_train, y_test = train_test_split(
    flats[cols], flats["rent_eur"], test_size=0.25, random_state=42)

model = LinearRegression().fit(X_train, y_train)
print(round(float(model.intercept_), 1))  # 464.8
print(model.coef_.round(2))  # [  9.82 -24.17  -1.65  67.69]
print(round(model.score(X_test, y_test), 3))  # 0.957
# one test flat: 111 m2, 7.7 km out, 50 years old, with a balcony
print(model.predict(X_test.iloc[[0]]).round(), y_test.iloc[0])  # [1354.] 1270
```

Nestly's data is made up from a known rule: 10 EUR per m2, −25 per km, −2 per year of age and +60 for a balcony. The fit found values close to these without being told. With area alone, the test R² is 0.895. With four features it is 0.957.

> **Diagram:** `ml04-prediction-sum` — A prediction is the intercept plus one term per feature. 465 → +1090 area → −186 distance → −82 age → +68 balcony → 1354 EUR.

#### Reading Coefficients and Feature Scales

A coefficient always has a unit: **euros per one unit of its feature**. `9.82` means 9.82 EUR for one more m2, between flats with the same distance, age and balcony.

1. **The size depends on the unit.** Measure distance in metres and the weight changes from −24.17 to −0.0242. The predictions stay the same.
2. **So do not rank features by raw coefficients.** A balcony has weight 68 and area only 10. But a balcony is 0 or 1, while area runs over about a hundred square metres.
3. **To compare, multiply each weight by the standard deviation of its feature** (its typical spread). You get euros for a typical change: area 334, distance −78, balcony 34, age −29.
4. **Plain least squares predicts the same in any unit.** Models that penalise large weights do not, so they need scaled features: see [topic 13](#13-preprocessing) and [topic 20](#20-regularisation).

> **Warning**
>
> A coefficient describes how rent moves together with a feature in your data. It does not prove that changing the feature will change the rent. Something you did not record, such as a quiet street, can be behind both.

#### Where It Breaks: Curves and Outliers

The model can only add straight effects. Suppose rents rise quickly for small flats and then level off. The best straight line still scores a high R², but its residuals form an arch: negative, positive, negative.

```python
import numpy as np
from sklearn.linear_model import LinearRegression

# made-up rents that level off for large flats
area = np.array([30, 45, 60, 75, 90, 105, 120])
rent = 450 + 22 * area - 0.09 * area**2

X = area.reshape(-1, 1)
line = LinearRegression().fit(X, rent)
print(round(line.score(X, rent), 2))  # 0.93
print((rent - line.predict(X)).round())  # [-101.    0.   61.   81.   61.    0. -101.]
```

1. **Plot residuals against each feature** or against the predictions. A good fit shows a shapeless cloud around 0.
2. **A bend or arch** means a curve is missing. Add a column such as `area²`: see [topic 22](#22-nonlinear-features).
3. **One point far from the rest** is an **outlier**. Its squared miss is huge, so the line moves towards it. Question 3 shows one typo doing this.
4. **Check the point first.** Fix it if it is wrong. If it is real and rare, use a model made for it: see [topic 21](#21-glm-robust).

> **Diagram:** `ml04-residual-shapes` — Residuals show what the line missed. Arch → a curve is missing. Shapeless cloud → nothing obvious left.

#### Where It Breaks: Correlated Features

Two features are **correlated** when they move together, like the area of a flat and its living space. The model then cannot tell which of the two deserves the credit. Many pairs of weights fit almost equally well, and a little noise picks one.

```python
import numpy as np
from sklearn.linear_model import LinearRegression
from nestly import load_flats

for seed in [0, 1, 4]:  # three different samples of 40 flats
    flats = load_flats(n=40, seed=seed)
    # made-up second column: living space is almost exactly 90% of the area
    flats["living_m2"] = 0.9 * flats["area_m2"] + np.random.default_rng(seed).normal(0, 0.5, 40)
    model = LinearRegression().fit(flats[["area_m2", "living_m2"]], flats["rent_eur"])
    flat = flats[["area_m2", "living_m2"]].iloc[:1].copy()
    flat.iloc[0] = [100, 90]
    print(seed, model.coef_.round(), model.predict(flat).round())
# 0 [ 65. -61.] [1249.]
# 1 [ 35. -28.] [1263.]
# 4 [-69.  89.] [1297.]
```

1. **The weights jump**, and one even changes sign. Do not explain them to anyone.
2. **The prediction moves far less.** For a normal flat, the two wild weights largely cancel.
3. **Spot it** with `X.corr()`: values near 1 or −1 are a sign. It can miss a link between three or more columns.
4. **Fix it** by dropping one of the columns, or by penalising large weights with Ridge: see [topic 20](#20-regularisation).

> **Diagram:** `ml04-correlated` — Twin features give unstable weights. Sample 0: +65 and −61 → sample 4: −69 and +89, while the prediction stays near 1250 to 1300.

#### Cost and Options

For dense data, scikit-learn solves least squares directly, using a matrix method called the SVD. [Topic 19](#19-least-squares-solvers) opens it up.

1. **Time.** For `n` rows and `p` features the cost is `O(max(n, p) · min(n, p)²)`. With many more rows than features, doubling the rows about doubles the time.
2. **Sparse data** (mostly zeros) is solved step by step by another routine, `lsqr`, with precision set by `tol` (default 1e-6).
3. **Prediction** is one multiplication per feature, so it is very fast and the model is tiny: `p` weights and one intercept.
4. **`fit_intercept=True`** is the default. With `False`, the line is forced through 0 EUR at 0 m2.
5. **`positive=True`** forces every weight to be zero or more. Use it only when a negative effect makes no sense.
6. **`sample_weight`** in `fit` makes some rows count more than others.

#### When to Use It & How to Approach Problems with It

1. **The target is a number** and you need a first model. Keep its score as the bar to beat.
2. **People ask "why this number?"** The answer is a short sum you can print.
3. **The recipe:** split → plot each feature against the target → fit → score on the test set → plot residuals.
4. **Look elsewhere** for a yes or no target ([topic 6](#6-logistic-regression)), for effects that bend or depend on each other ([topic 8](#8-decision-trees)), or for about as many features as rows ([topic 20](#20-regularisation)).

- **Strength — Easy to explain.** One weight per feature, each with a unit.
- **Strength — Fast and small.** No settings to tune for a first result.
- **Weakness — Only adds straight effects.** Curves and interactions need new columns.
- **Weakness — Easily pulled and confused.** Outliers move the line, and correlated features make weights shaky.

> **Key idea**
>
> Prediction = intercept + Σ (weight × feature), and the weights are the ones with the smallest sum of squared residuals on the training data.

> **Tip**
>
> Before fitting, say what sign you expect for each weight. A wrong sign often points to a data error or to two correlated columns.

> **Interview**
>
> Be ready to say what one coefficient means, including "with the other features held the same". Then say why squared errors make the fit sensitive to outliers.

### Questions

1. Price a 70 m2 flat by hand and with the library

```text
Use the eight flats in SMALL, with area as the only feature.
Find the slope and the intercept. What rent does the model give a 70 m2 flat?
```

#### 1. Two Sums by Hand **Exact, one feature**

With one feature you only need averages and two sums. Picture each flat's distance from the average area and from the average rent. Flats that are above average in both, or below in both, push the slope up.

```python
# Approach: slope = sum(dx*dy) / sum(dx*dx), then the line goes through the averages
import numpy as np
from nestly import SMALL

x, y = SMALL["area_m2"].to_numpy(), SMALL["rent_eur"].to_numpy()
dx, dy = x - x.mean(), y - y.mean()
w = (dx * dy).sum() / (dx * dx).sum()
b = y.mean() - w * x.mean()
print(f"w={w:.2f} b={b:.1f} rent={b + w * 70:.0f}")  # w=9.21 b=419.0 rent=1064
# Cost: one pass over the rows; this short formula works for one feature only
```

```javascript
// Approach: the same two sums in plain JavaScript
const x = [30, 45, 50, 62, 70, 85, 100, 120];
const y = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const mx = mean(x), my = mean(y);
const sxy = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0);
const sxx = x.reduce((s, v) => s + (v - mx) ** 2, 0);
const w = sxy / sxx, b = my - w * mx;
console.log(`w=${w.toFixed(2)} b=${b.toFixed(1)} rent=${(b + w * 70).toFixed(0)}`); // w=9.21 b=419.0 rent=1064
// Cost: O(n) for one feature
```

#### 2. LinearRegression **Any number of features**

Use the library for real work. It handles many columns and gives the same numbers here. Read `coef_` and `intercept_` after `fit` to check that they make sense.

```python
# Approach: fit, read the learned values, predict for a new flat
import pandas as pd
from sklearn.linear_model import LinearRegression
from nestly import SMALL

model = LinearRegression().fit(SMALL[["area_m2"]], SMALL["rent_eur"])
print(f"w={model.coef_[0]:.2f} b={model.intercept_:.1f}")  # w=9.21 b=419.0
print(model.predict(pd.DataFrame({"area_m2": [70]})).round())  # [1064.]
# Trade-off: less to type and works for many features, but check the inputs yourself
```

> **Interactive animation:** `ml04-q1-by-hand`

2. Lena asks which feature matters most for the rent

```text
The model on area, distance, age and balcony has these weights:
area 9.82, distance -24.17, age -1.65, balcony 67.69.
Lena says: "A balcony matters seven times more than area." Is she right?
```

#### 1. Compare the Raw Weights **Misleading**

The balcony has the largest weight, so it looks most important. The trap is the unit. One weight is "per balcony" and the other "per square metre", and nobody compares flats that differ by only one square metre.

Sorted by size the weights read: balcony, distance, area, age. Change distance to metres and it drops to the bottom, although nothing about the flats has changed.

#### 2. Weight Times Typical Spread **Comparable in EUR**

Multiply each weight by the standard deviation of its column. This asks how many euros a typical difference between flats is worth. It is a rough guide, and correlated columns still share credit. [Topic 45](#45-interpretation) has better tools.

```python
# Approach: put every feature on the same footing before ranking
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
cols = ["area_m2", "distance_km", "age_years", "has_balcony"]
X_train, _, y_train, _ = train_test_split(flats[cols], flats["rent_eur"], test_size=0.25, random_state=42)
model = LinearRegression().fit(X_train, y_train)
for name, effect in zip(cols, model.coef_ * X_train.std().to_numpy()):
    print(f"{name}: {effect:.0f}")
# area_m2: 334
# distance_km: -78
# age_years: -29
# has_balcony: 34
# Trade-off: comparable across units, but depends on how spread out this data is
```

Answer for Lena: no. In this data, differences in area explain far more of the difference in rent than a balcony does. A balcony is still worth about 68 EUR for a flat of the same size, distance and age.

3. One typo and the estimator goes wrong

```text
Someone typed the rent of the 120 m2 flat in SMALL as 4500 instead of 1450.
The model is fitted again. What happens, and how do you find the cause?
```

#### 1. Fit and Trust the Output **Nonsense line**

The code runs without any error, which is the danger. The slope more than triples and the intercept becomes negative. A negative rent for a tiny flat is the kind of sign to notice.

```python
# Approach: fit on the data as it arrived
from sklearn.linear_model import LinearRegression
from nestly import SMALL

X, y = SMALL[["area_m2"]], SMALL["rent_eur"].copy()
y.iloc[7] = 4500  # the typo
model = LinearRegression().fit(X, y)
print(f"w={model.coef_[0]:.1f} b={model.intercept_:.0f}")  # w=33.2 b=-888
print(model.predict(X.iloc[:2]).round())  # [109. 608.]
# Trade-off: no effort now, wrong rents for every flat later
```

#### 2. Look at the Residuals, Then Fix **w back to 9.21**

Print the residuals and look for the largest one. The bad row stands out, but the others are distorted too, because the line has bent towards it. Check the source, correct the value and fit again.

```python
# Approach: find the row with the largest miss, verify it, repair it, refit
from sklearn.linear_model import LinearRegression
from nestly import SMALL

X, y = SMALL[["area_m2"]], SMALL["rent_eur"].copy()
y.iloc[7] = 4500
residuals = y - LinearRegression().fit(X, y).predict(X)
worst = int(residuals.abs().idxmax())
print(worst, round(float(residuals[worst])), int(y[worst]))  # 7 1398 4500

y.iloc[worst] = 1450  # checked against the rental contract
model = LinearRegression().fit(X, y)
print(f"w={model.coef_[0]:.2f} b={model.intercept_:.1f}")  # w=9.21 b=419.0
# Trade-off: needs a human check; never delete a row only because it is far away
```

> **Interactive animation:** `ml04-q3-typo`

<a id="5-gradient-descent"></a>

## 5. Loss Functions & Gradient Descent

### Theory

- **Loss** `One number for how wrong` <!-- great -->
- **Update rule** `w = w - lr * gradient` <!-- great -->
- **Cost of one epoch** `O(n·d): every row, every feature` <!-- good -->
- **Feature scale** `Matters a lot` <!-- bad -->

A **loss function** turns all the misses of a model into one number. Small is good. Zero means every prediction is exact. **Gradient descent** is a way to make that number smaller: look at the slope of the loss, take a small step downhill, repeat.

[Topic 4](#4-linear-regression) found the best rent line for Nestly in one exact calculation. Many models have no such formula. Gradient descent only needs a slope, so it also trains logistic regression and neural networks.

1. **Parameters** are the numbers the model may change. For a line: the intercept `b` and the weight `w`.
2. **The loss** says how bad one choice of `b` and `w` is on the training data.
3. **The gradient** is the slope of the loss, one number per parameter. It points uphill.
4. **The update** moves each parameter the other way: `w = w - lr * gradient`.
5. **The learning rate** `lr` sets the size of the step. You choose it. The model does not learn it.

#### The Loss: MSE and MAE

A **residual** is the real value minus the prediction. There are two common ways to sum up the residuals of a regression model.

1. **MSE** (mean squared error): square every residual, then take the mean. Its unit is EUR², so it is hard to read.
2. **MAE** (mean absolute error): drop the minus signs, then take the mean. Its unit is EUR.
3. **Squaring punishes big misses.** A miss of 160 EUR counts four times as much as a miss of 80 EUR in MSE, but only twice as much in MAE.
4. **MSE is smooth.** Its slope gets gentler near the bottom, so the steps get shorter by themselves. MAE has a slope of the same size for a tiny miss and a huge one.

> **Diagram:** `ml05-mse-vs-mae` — Squaring Gives the Biggest Miss a Bigger Share. The path in words: eight residuals of the best line → absolute values or squares → the 160 EUR miss is 25% of the first total and 39% of the second.

```python
import numpy as np
from nestly import SMALL

x, y = SMALL["area_m2"].to_numpy(), SMALL["rent_eur"].to_numpy()

# Three candidate lines, from poor to best: (intercept, EUR per m2)
for b, w in [(1000, 0), (500, 8), (419, 9.21)]:
    error = b + w * x - y
    print(b, w, f"MSE {np.mean(error ** 2):.0f}", f"MAE {np.mean(np.abs(error)):.1f}")
# 1000 0 MSE 79488 MAE 233.8
# 500 8 MSE 9290 MAE 80.8
# 419 9.21 MSE 8110 MAE 80.1
```

The line `500 + 8 × area` is almost as good by MAE, but clearly worse by MSE. The two losses do not always agree on what "best" means.

#### The Loss Surface and the Gradient

Give every possible pair `(b, w)` its loss. The result is a landscape: the **loss surface**. For linear regression with MSE it is one smooth bowl with one bottom. Training means finding that bottom.

The **gradient** is the slope of this surface where you stand. A negative slope for `w` means: a larger `w` lowers the loss. For the line `b + w × z` with MSE:

```text
error      = b + w * z - y          (one per flat)
loss       = mean(error²)
gradient_b = 2 * mean(error)
gradient_w = 2 * mean(error * z)
```

Here `z` is the area after **standardising**: subtract the mean area (70.25 m²) and divide by the standard deviation (28.09 m²). So `z = 0` is an average flat and `z = 1` is a flat one standard deviation bigger. The section on scale below shows why this step matters.

1. **Start anywhere.** We start at `b = 0`, `w = 0`. The loss is 1,211,988.
2. **Read the slope.** Here it is `-2132.5` for `b` and `-517.6` for `w`. Both are negative, so both must grow.
3. **Step.** With `lr = 0.1`, `b` becomes `213.25` and `w` becomes `51.76`. The loss falls to 778,592.
4. **Repeat.** Near the bottom the slope is almost flat, so the steps become tiny.

> **Diagram:** `ml05-loss-bowl` — Each Step Follows the Slope Down the Bowl. The path in words: `w = 0` → slope `-517.6` → `w = 51.8` → `93.2` → ... → `258.8`, the bottom.

You can check a gradient without any calculus. Move `w` a tiny bit both ways and see how much the loss changes. This **gradient check** finds most mistakes in hand-written code.

```python
import numpy as np
from nestly import SMALL

x, y = SMALL["area_m2"].to_numpy(), SMALL["rent_eur"].to_numpy()
z = (x - x.mean()) / x.std()

def loss(b, w):
    return np.mean((b + w * z - y) ** 2)

# Formula against a tiny nudge, both at b = 0, w = 0
formula = 2 * np.mean((0 + 0 * z - y) * z)
nudge = (loss(0, 0.001) - loss(0, -0.001)) / 0.002
print(round(formula, 2), round(nudge, 2))  # -517.64 -517.64
```

> **Interactive animation:** `ml05-descent`

#### The Learning Rate

With our one standardised feature, every step multiplies the distance to the bottom by `1 - 2 × lr`. That makes the behaviour easy to see.

1. **Too small** (`lr = 0.01`): 98% of the distance is left after each step. It works, but slowly.
2. **Good** (`lr = 0.1`): 80% is left after each step.
3. **Large but safe** (`lr = 0.9`): each step jumps over the bottom and lands closer on the other side.
4. **On the edge** (`lr = 1.0`): it jumps between the same two points for ever.
5. **Too large** (`lr = 1.1`): each jump lands further away. The loss grows without limit. This is called **divergence**.

`lr = 0.5` would land on the bottom in one step. That is luck of this tiny case with a perfectly round bowl. Do not expect it elsewhere. These limits also depend on the data, so no learning rate is right for every problem.

> **Diagram:** `ml05-learning-rate` — Too Small Crawls, Too Large Flies Apart. The path in words: the same start `w = 0`, eight steps with three learning rates, against the best value 258.8.

```python
import numpy as np
from nestly import SMALL

x, y = SMALL["area_m2"].to_numpy(), SMALL["rent_eur"].to_numpy()
z = (x - x.mean()) / x.std()

for lr in [0.01, 0.1, 1.0, 1.1]:
    b = w = 0.0
    for step in range(20):
        error = b + w * z - y
        b, w = b - lr * 2 * error.mean(), w - lr * 2 * (error * z).mean()
    print(lr, round(float(w), 1), f"MSE {np.mean((b + w * z - y) ** 2):,.0f}")
# 0.01 86.0 MSE 544,679
# 0.1 255.8 MSE 8,270
# 1.0 0.0 MSE 1,211,988
# 1.1 -9663.8 MSE 1,769,433,207
```

#### Batches and Epochs

An **epoch** is one full pass over the training data. A **batch** is the group of rows used for one update.

1. **Batch gradient descent** uses all rows for each step. One epoch gives one update. The path is smooth.
2. **Stochastic gradient descent** (SGD) uses one random row per step. Updates are cheap and many, but noisy. It does not settle: it keeps trembling around the bottom.
3. **Mini-batch gradient descent** uses a small group, such as 32 rows. It is the usual choice, because computers handle a small block of numbers much faster than one row at a time.
4. **Shuffle the rows** before each epoch. If the file is sorted by rent, the model first sees only cheap flats, then only expensive ones.
5. **A smaller learning rate, or one that shrinks over time,** calms the noise of SGD.

> **Diagram:** `ml05-batches` — One Epoch Can Mean 1, 5 or 150 Updates. The path in words: 150 training flats → cut into batches of 150, 32 or 1 → one update per batch.

The next snippet trains on 150 flats with two features (area and distance) and the same learning rate for every batch size.

```python
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X_train, _, y_train, _ = train_test_split(
    flats[["area_m2", "distance_km"]], flats["rent_eur"], test_size=0.25, random_state=42)
Z, y = StandardScaler().fit_transform(X_train), y_train.to_numpy()

for size in [150, 32, 1]:
    rng = np.random.default_rng(0)
    b, w, history = 0.0, np.zeros(2), []
    for epoch in range(5):
        order = rng.permutation(len(y))  # shuffle every epoch
        for start in range(0, len(y), size):
            rows = order[start:start + size]
            error = b + Z[rows] @ w - y[rows]
            b -= 0.1 * 2 * error.mean()
            w -= 0.1 * 2 * Z[rows].T @ error / len(rows)
        history.append(round(float(np.mean((b + Z @ w - y) ** 2))))
    print(size, history)
# 150 [857475, 551971, 356265, 230888, 150561]
# 32 [150932, 22007, 9117, 7527, 7289]
# 1 [9262, 8934, 8322, 11454, 7995]
```

The lowest possible training MSE here is 7248. After 5 epochs, batches of 32 are almost there. Single rows got close in one epoch but jumped up in the fourth. The full batch has made only 5 updates and is still far away.

#### Why Features Must Be Scaled

The gradient for `w` is `2 × mean(error × area)`. Raw areas are numbers like 70 or 120, so this slope is huge. The gradient for `b` has no area in it and is small. One learning rate must serve both.

1. **The bowl becomes a long narrow valley.** With raw areas, one direction curves about 41,500 times more than the other.
2. **The steep direction limits the learning rate.** For these eight flats, any `lr` above about 0.000175 diverges.
3. **The flat direction then crawls.** With `lr = 0.0001`, after 100,000 epochs `b` is 392 and still not at 419.
4. **Standardising makes the bowl round.** `lr = 0.1` then reaches the bottom in a few dozen steps.

> **Diagram:** `ml05-scaling` — Scaling Turns a Narrow Valley into a Round Bowl. The path in words: raw area → stretched loss surface → zigzag and crawl; standardised area → round surface → straight to the bottom.

[Topic 13](#13-preprocessing) covers scalers in detail, and [topic 14](#14-pipelines) shows how to glue the scaler to the model. The rule for now: learn the mean and standard deviation on the training data only, and use the same two numbers on new data.

#### Gradient Descent in scikit-learn

`LinearRegression` does not use gradient descent. It solves the least-squares problem directly (see [topic 19](#19-least-squares-solvers)). The estimator that uses SGD is `SGDRegressor`.

1. **It updates one row at a time** and shuffles after every epoch (`shuffle=True`).
2. **The learning rate shrinks.** The default `learning_rate="invscaling"` uses `eta0 / t ** 0.25`, where `eta0 = 0.01` and `t` counts the updates.
3. **It stops by itself** when the loss has not improved by `tol=1e-3` for 5 epochs in a row, or after `max_iter=1000` epochs.
4. **It adds a small penalty** on large weights (`penalty="l2"`, `alpha=0.0001`), so its answer is not exactly least squares.
5. **Its squared error has a factor ½.** The ½ cancels the 2 in the gradient, so its learning rate is not comparable one-to-one with the code above.

```python
from sklearn.linear_model import SGDRegressor
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X_train, X_test, y_train, y_test = train_test_split(
    flats[["area_m2", "distance_km"]], flats["rent_eur"], test_size=0.25, random_state=42)

raw = SGDRegressor(random_state=42).fit(X_train, y_train)
print(f"raw R2 {raw.score(X_test, y_test):.0e}")  # raw R2 -5e+19

scaled = make_pipeline(StandardScaler(), SGDRegressor(random_state=42)).fit(X_train, y_train)
print(f"scaled R2 {scaled.score(X_test, y_test):.3f}")  # scaled R2 0.944
print(scaled[-1].n_iter_)  # 63
```

> **Warning**
>
> The raw model above did not crash and printed no error. It returned weights of about 10¹⁰. Unscaled features can ruin an SGD model silently. Always scale, and always check the score on the test set.

> **Analogy** 🎬
>
> **Picture it — walking down a hill in fog**
>
> You want the bottom of the valley, but you see only the ground at your feet. You feel which way it slopes and take a step downhill. Then you feel again. Tiny steps take all day. Giant leaps carry you up the other side.
>
> In your head, track three things: where you stand (`w`), the slope there (the gradient), and how long your step is (`lr × slope`).

#### When to Use It & How to Approach Problems with It

1. **No exact formula exists** (logistic regression, neural networks): gradient descent is the normal tool. See [topic 6](#6-logistic-regression) and [topic 53](#53-backprop-optimisers).
2. **The data is huge or arrives in pieces:** SGD works through it a few rows at a time. See [topic 23](#23-sgd-online).
3. **A small or medium table and a plain line:** do not use it. `LinearRegression` is exact and has no learning rate.
4. **Recipe:** scale the features, start with a modest learning rate, and print the loss after every epoch.
5. **Loss grows or becomes `nan`:** lower the learning rate and check the scaling.
6. **Loss falls very slowly:** raise the learning rate or train for more epochs.
7. **Loss jumps up and down:** use a bigger batch or a smaller learning rate.

- **Strength — Works for many models.** It only needs the slope of the loss.
- **Strength — Handles large data.** A mini-batch step does not need all rows in the calculation.
- **Weakness — You must choose settings.** Learning rate, batch size and number of epochs all change the result.
- **Weakness — Sensitive to feature scale.** Raw units can make it crawl or explode.

> **Key idea**
>
> Move every parameter a small step against its own slope, and repeat. The loss goes down as long as the step is small enough for the steepest direction.

> **Tip**
>
> Try learning rates that differ by a factor of 10, such as 0.001, 0.01, 0.1 and 1. Plot the loss per epoch for each. Keep the largest one whose curve falls smoothly.

> **Interview**
>
> Expect "Why scale before gradient descent?" A good answer names the narrow valley: one learning rate must serve a steep and a flat direction. Also expect the difference between an epoch and an update.

### Questions

1. Take one gradient descent step by hand, then finish the job in code

```text
Use the eight flats in SMALL. Standardise the area. Start at b = 0, w = 0 with lr = 0.1.
What are b and w after one step? Do they end up where LinearRegression puts them?
```

#### 1. Loop from Scratch **Matches to 2 decimals**

Write the four lines of the method: predict, find the errors, find the two slopes, step. At the start every prediction is 0, so each error is minus the rent. Print step 1 to compare with your paper, then loop on.

```python
# Approach: batch gradient descent on the standardised area
import numpy as np
from nestly import SMALL

x, y = SMALL["area_m2"].to_numpy(), SMALL["rent_eur"].to_numpy()
z = (x - x.mean()) / x.std()

b = w = 0.0
for step in range(1, 101):
    error = b + w * z - y
    b -= 0.1 * 2 * error.mean()
    w -= 0.1 * 2 * (error * z).mean()
    if step in (1, 10, 100):
        print(step, f"{b:.2f} {w:.2f}")
# 1 213.25 51.76
# 10 951.76 231.03
# 100 1066.25 258.82
# Trade-off: 100 passes over the data for an answer that a formula gives in one go.
```

```javascript
// Approach: batch gradient descent on the standardised area
const x = [30, 45, 50, 62, 70, 85, 100, 120];
const y = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const mx = mean(x);
const sd = Math.sqrt(mean(x.map((v) => (v - mx) ** 2)));
const z = x.map((v) => (v - mx) / sd);

let b = 0, w = 0;
for (let step = 1; step <= 100; step++) {
    const error = z.map((v, i) => b + w * v - y[i]);
    b -= 0.1 * 2 * mean(error);
    w -= 0.1 * 2 * mean(error.map((e, i) => e * z[i]));
    if ([1, 10, 100].includes(step)) console.log(step, b.toFixed(2), w.toFixed(2));
}
// 1 213.25 51.76
// 10 951.76 231.03
// 100 1066.25 258.82
// Cost: O(n) per step for one feature.
```

#### 2. Check with LinearRegression **Exact, no loop**

The library gives the same two numbers. To get "EUR per m²" back, divide the weight by the standard deviation of the area. This converts the line to the `419 + 9.21 × area` of [topic 4](#4-linear-regression).

```python
# Approach: exact least squares, then convert back to raw units
from sklearn.linear_model import LinearRegression
from nestly import SMALL

x, y = SMALL["area_m2"].to_numpy(), SMALL["rent_eur"].to_numpy()
z = (x - x.mean()) / x.std()

model = LinearRegression().fit(z.reshape(-1, 1), y)
print(f"{model.intercept_:.2f} {model.coef_[0]:.2f}")  # 1066.25 258.82

w_raw = model.coef_[0] / x.std()
b_raw = model.intercept_ - w_raw * x.mean()
print(f"{b_raw:.1f} {w_raw:.2f}")  # 419.0 9.21
# Cost: one direct solve, no learning rate to choose.
```

> **Interactive animation:** `ml05-q1-one-step`

2. The loss turns into a huge number: find the bug

```text
A colleague fits SMALL by gradient descent on the raw area in m2 with lr = 0.001.
After a few steps the loss is astronomically large. What is wrong, and what is the right fix?
```

#### 1. Only Lower the Learning Rate **Stable but crawling**

The clue is a loss that grows at every step: the step is too long. A ten times smaller rate stops the explosion. But look at `b` after 1000 epochs: it has barely moved.

```python
# Approach: keep the raw area and shrink the learning rate
import numpy as np
from nestly import SMALL

x, y = SMALL["area_m2"].to_numpy(), SMALL["rent_eur"].to_numpy()

for lr, steps in [(0.001, 5), (0.0001, 1000)]:
    b = w = 0.0
    for _ in range(steps):
        error = b + w * x - y
        b, w = b - lr * 2 * error.mean(), w - lr * 2 * (error * x).mean()
    print(lr, steps, f"b {b:.1f} w {w:.1f} MSE {np.mean((b + w * x - y) ** 2):.1e}")
# 0.001 5 b 21955.4 w 1788920.3 MSE 1.8e+16
# 0.0001 1000 b 11.6 w 14.2 MSE 3.1e+04
# Trade-off: no more explosion, but the intercept needs far more than 1000 epochs.
```

```javascript
// Approach: keep the raw area and shrink the learning rate
const x = [30, 45, 50, 62, 70, 85, 100, 120];
const y = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;

for (const [lr, steps] of [[0.001, 5], [0.0001, 1000]]) {
    let b = 0, w = 0;
    for (let s = 0; s < steps; s++) {
        const error = x.map((v, i) => b + w * v - y[i]);
        [b, w] = [b - lr * 2 * mean(error), w - lr * 2 * mean(error.map((e, i) => e * x[i]))];
    }
    const mse = mean(x.map((v, i) => (b + w * v - y[i]) ** 2));
    console.log(lr, steps, `b ${b.toFixed(1)} w ${w.toFixed(1)} MSE ${mse.toExponential(1)}`);
}
// 0.001 5 b 21955.4 w 1788920.3 MSE 1.8e+16
// 0.0001 1000 b 11.6 w 14.2 MSE 3.1e+4
// Cost: every epoch is cheap, but you need a very large number of them.
```

#### 2. Scale the Feature **MSE 8110 quickly**

The real bug is the unit of the input. Standardise the area and the same plain loop works with a learning rate 100 times larger than the one that exploded. Keep the mean and standard deviation: a new flat must be converted the same way.

```python
# Approach: standardise first, then descend
import numpy as np
from nestly import SMALL

x, y = SMALL["area_m2"].to_numpy(), SMALL["rent_eur"].to_numpy()
mean, std = x.mean(), x.std()
z = (x - mean) / std

b = w = 0.0
for _ in range(50):
    error = b + w * z - y
    b, w = b - 0.1 * 2 * error.mean(), w - 0.1 * 2 * (error * z).mean()

print(f"MSE {np.mean((b + w * z - y) ** 2):.0f}")  # MSE 8110
print(f"70 m2 flat: {b + w * (70 - mean) / std:.0f} EUR")  # 70 m2 flat: 1064 EUR
# Trade-off: two extra numbers to store, in return for fast and safe training.
```

```javascript
// Approach: standardise first, then descend
const x = [30, 45, 50, 62, 70, 85, 100, 120];
const y = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const mx = mean(x);
const sd = Math.sqrt(mean(x.map((v) => (v - mx) ** 2)));
const z = x.map((v) => (v - mx) / sd);

let b = 0, w = 0;
for (let s = 0; s < 50; s++) {
    const error = z.map((v, i) => b + w * v - y[i]);
    [b, w] = [b - 0.1 * 2 * mean(error), w - 0.1 * 2 * mean(error.map((e, i) => e * z[i]))];
}
console.log(`MSE ${mean(z.map((v, i) => (b + w * v - y[i]) ** 2)).toFixed(0)}`);  // MSE 8110
console.log(`70 m2 flat: ${(b + w * (70 - mx) / sd).toFixed(0)} EUR`);  // 70 m2 flat: 1064 EUR
// Cost: 50 cheap epochs.
```

> **Interactive animation:** `ml05-q2-explode`

3. One typo in the rents: which loss should Omar use?

```text
Omar wants one "typical rent" to show when nothing is known about a flat.
A typing error stores the last rent in SMALL as 14500 instead of 1450.
Which single number c has the smallest MSE, which has the smallest MAE, and what does the typo do to each?
```

#### 1. MSE Picks the Mean **Typo moves it 1631**

For a single constant, the gradient of MSE is `2 × mean(c - y)`. It is zero when `c` is the mean. Every rent pulls on `c` in proportion to its distance, so one wild value pulls very hard.

```python
# Approach: descend on MSE with one parameter c
import numpy as np
from nestly import SMALL

rent = SMALL["rent_eur"].to_numpy().astype(float)
typo = rent.copy()
typo[-1] = 14500

for y in [rent, typo]:
    c = 0.0
    for _ in range(100):
        c -= 0.1 * 2 * np.mean(c - y)
    print(f"{c:.2f}", f"mean {y.mean():.2f}")
# 1066.25 mean 1066.25
# 2697.50 mean 2697.50
# Trade-off: smooth and easy to optimise, but one bad row can move the answer a long way.
```

```javascript
// Approach: descend on MSE with one parameter c
const rent = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const typo = [...rent.slice(0, 7), 14500];
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;

for (const y of [rent, typo]) {
    let c = 0;
    for (let s = 0; s < 100; s++) c -= 0.1 * 2 * mean(y.map((v) => c - v));
    console.log(c.toFixed(2), `mean ${mean(y).toFixed(2)}`);
}
// 1066.25 mean 1066.25
// 2697.50 mean 2697.50
// Cost: O(n) per step.
```

#### 2. MAE Picks the Median **Typo moves it 0**

The slope of `|c - y|` is only `+1` or `-1`. Each rent gets one vote, "higher" or "lower", however far away it is. The votes balance at the **median**, the middle value. Here every number between 950 and 1100 balances them, and the median 1025 is one of those.

```python
# Approach: compare the MAE of a few constants, with and without the typo
import numpy as np
from nestly import SMALL

rent = SMALL["rent_eur"].to_numpy().astype(float)
typo = rent.copy()
typo[-1] = 14500

for y in [rent, typo]:
    maes = [float(np.mean(np.abs(c - y))) for c in [900, 950, 1025, 1100, 1150]]
    print([round(m, 2) for m in maes], f"median {np.median(y):.0f}")
# [246.25, 233.75, 233.75, 233.75, 246.25] median 1025
# [1877.5, 1865.0, 1865.0, 1865.0, 1877.5] median 1025
# Trade-off: ignores how far the typo is, and also how far a real expensive flat is.
```

```javascript
// Approach: compare the MAE of a few constants, with and without the typo
const rent = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const typo = [...rent.slice(0, 7), 14500];
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const median = (a) => {
    const s = [...a].sort((p, q) => p - q);
    return (s[3] + s[4]) / 2;
};

for (const y of [rent, typo]) {
    const maes = [900, 950, 1025, 1100, 1150].map((c) => mean(y.map((v) => Math.abs(c - v))).toFixed(2));
    console.log(maes.join(" "), `median ${median(y)}`);
}
// 246.25 233.75 233.75 233.75 246.25 median 1025
// 1877.50 1865.00 1865.00 1865.00 1877.50 median 1025
// Cost: one pass per candidate value.
```

First fix the typo: no loss function replaces clean data. If wild values are real and Omar wants the "typical" flat, use MAE. If a large miss really costs more than two small ones, use MSE.

<a id="6-logistic-regression"></a>

## 6. Logistic Regression & Classification

### Theory

- **Predicts** `a class, with a probability` <!-- great -->
- **Shape** `sigmoid(intercept + weights × features)` <!-- good -->
- **Boundary** `straight line or flat plane` <!-- ok -->
- **Default cut** `0.5, often not the best` <!-- bad -->

**Classification** means predicting which group something belongs to. Each group is called a **class**. Nestly asks: "Will this flat be rented within 7 days?" The answer is one of two classes, `1` (yes) or `0` (no). The class you are looking for, here `1`, is called the **positive class**.

**Logistic regression** is the standard first model for this. Despite its name, it classifies. It adds up weighted features, as [linear regression](#4-linear-regression) does, and then squashes the total into a probability between 0 and 1.

1. **Score.** `z = b + w1 × x1 + w2 × x2 + ...` can be any number, negative or positive.
2. **Probability.** The **sigmoid** turns the score into `p = 1 / (1 + e^(−z))`, always between 0 and 1.
3. **Decision.** If `p` is above a **threshold**, 0.5 by default, the answer is class 1.
4. **Training.** The weights are chosen to make the **log loss** small, which punishes confident wrong probabilities.

#### From a Score to a Probability: the Sigmoid

A straight line is a poor probability: it can give 1.4 or −0.2. The sigmoid is an S-shaped curve that accepts any score and returns a value between 0 and 1.

1. **Score 0 means 50%.** The model has no lean either way.
2. **Large positive scores** give values close to 1, large negative scores close to 0.
3. **The middle is steep, the ends are flat.** One step of score matters a lot near 50% and very little near 99%.

Here is a first model with a single feature, the distance to the centre. Fitted on 150 training flats, it says `z = 0.652 − 0.218 × distance_km`.

```text
Example 1: Three flats by hand
  distance    score z     probability of renting fast
  1.0 km      +0.434      0.607
  4.0 km      −0.220      0.445
  9.0 km      −1.310      0.212
```

> **Diagram:** `ml06-sigmoid` — The sigmoid turns a flat's score into a probability. Distance 1, 4, 9 km → score +0.43, −0.22, −1.31 → probability 0.61, 0.45, 0.21.

#### The Decision Boundary

The **decision boundary** is the set of points where the model is exactly 50/50. That is where `z = 0`. With one feature it is one value: `0.652 − 0.218 × d = 0` gives about 3.0 km. With two features it is a straight line. With more it is a flat surface, called a **hyperplane**.

Take two features: the distance and the price per square metre.

```python
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
flats["eur_per_m2"] = flats["rent_eur"] / flats["area_m2"]
X, y = flats[["distance_km", "eur_per_m2"]], flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

model = LogisticRegression().fit(X_train, y_train)
b, (w_dist, w_price) = model.intercept_[0], model.coef_[0]
print(f"z = {b:.3f} {w_dist:+.3f}*distance {w_price:+.3f}*price")  # z = 5.309 -0.325*distance -0.288*price
# boundary: z = 0, solved for the price
print(f"price = {-b / w_price:.2f} {-w_dist / w_price:+.3f}*distance")  # price = 18.45 -1.128*distance
print(round(model.score(X_test, y_test), 2))  # 0.74
```

For a classifier, `score` returns **accuracy**, the share of correct answers. Here 0.74 of the 50 test flats.

> **Diagram:** `ml06-boundary` — The boundary is a straight line that splits cheap central flats from the rest. Below `price = 18.45 − 1.128 × distance` → predicted rented fast.

A straight boundary is the main limit. If one class sits in a ring around the other, no line separates them. You then need new features or another model, such as [a decision tree](#8-decision-trees).

#### predict, predict_proba and the Threshold

A fitted classifier offers three views of the same calculation.

1. **`decision_function(X)`** returns the score `z`.
2. **`predict_proba(X)`** returns one column per class, in the order of `classes_`. Each row adds to 1. Column 1 is "rented fast".
3. **`predict(X)`** returns the class. With two classes it says 1 when `p > 0.5`, which is the same as `z > 0`.

From here on we use five features. `StandardScaler` first puts each column on the same scale (mean 0, spread 1). `make_pipeline` glues it to the model, so the scaler learns from training rows only. Both are taught in [topic 13](#13-preprocessing) and [topic 14](#14-pipelines).

```python
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rent_eur", "distance_km", "age_years", "has_balcony"]]
y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

model = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_train, y_train)
print(model.classes_)  # [0 1]
print(model.predict_proba(X_test.iloc[:3]).round(3))
# [[0.597 0.403]
#  [0.572 0.428]
#  [0.632 0.368]]
print(model.predict(X_test.iloc[:3]))  # [0 0 0]
p = model.predict_proba(X_test)[:, 1]
for t in [0.3, 0.5, 0.7]:
    flagged = p > t
    print(t, "flagged", flagged.sum(), "correct", (flagged & (y_test == 1)).sum())
# 0.3 flagged 28 correct 17
# 0.5 flagged 10 correct 9
# 0.7 flagged 2 correct 2
```

The test set has 18 flats that really were rented fast. At 0.5 the model finds 9 of them with 1 false alarm. At 0.3 it finds 17, with 11 false alarms. The model did not change. Only the decision did.

1. **Lower the threshold** when missing a positive is expensive.
2. **Raise it** when a false alarm is expensive.
3. **Set it in code** with `FixedThresholdClassifier(model, threshold=0.3)` from `sklearn.model_selection`, so that `predict` uses your value. [Topic 12](#12-classification-metrics) measures both kinds of mistake, and [topic 43](#43-calibration-thresholds) tunes the threshold.

> **Diagram:** `ml06-threshold` — Moving the threshold trades missed flats for false alarms. 50 test probabilities → cut at 0.3, 0.5 or 0.7 → 28, 10 or 2 flats flagged.

#### Log Loss: How the Model Learns

Accuracy is a poor training signal: a tiny change to a weight usually changes no answer. **Log loss** looks at the probability given to the true class, so every small change counts. For one flat the loss is `−log(p)` if it was rented fast, and `−log(1 − p)` if it was not. `log` is the natural logarithm.

```text
Example 2: The price of being wrong
  probability given to the true answer    loss
  0.9   (sure and right)                  0.105
  0.5   (no idea)                         0.693
  0.1   (sure and wrong)                  2.303
  0.01  (very sure and wrong)             4.605
```

1. **The model's loss** is the average over all training flats. There is no formula that gives the best weights in one go, so a solver improves them step by step, as in [topic 5](#5-gradient-descent).
2. **The slope is simple.** For each flat the error is `p − y`. A weight moves according to the average of `error × feature`.
3. **A baseline to beat.** Always answering the training share of fast rentals, 0.373, gives a test log loss of 0.654. The five-feature model gets 0.463. Lower is better.
4. **A penalty is added** to keep the weights small. It is described below.

> **Diagram:** `ml06-log-loss` — Confident wrong answers cost far more than unsure ones. True class probability 0.9, 0.5, 0.1 → loss 0.105, 0.693, 2.303.

> **Interactive animation:** `ml06-training`

> **Analogy** 🎬
>
> **Picture it — a dimmer switch with a fine**
>
> Linear regression is a ruler. Logistic regression is a dimmer switch: it slides smoothly from off (0) to on (1) as the score rises. In your head, track where the half-way point sits and how sharply the light changes around it.
>
> During training you pay a fine for every flat. A shrug ("50%") costs a little. Saying "99% sure" and being wrong costs a lot. The solver keeps adjusting the switch to lower the total fine.

#### LogisticRegression in scikit-learn 1.10

The options you will meet first:

1. **`alpha=1.0`** is the strength of the penalty on large weights, called **regularisation**. Larger `alpha` means smaller weights and more cautious probabilities. `alpha=0` switches it off. [Topic 20](#20-regularisation) explains it in depth.
2. **`alpha` replaces `C`.** Old code writes `C`, the inverse: `alpha = 1 / C`. `C` is deprecated in 1.10, and so are `penalty=` and `solver="liblinear"`.
3. **`l1_ratio=0.0`** gives the L2 penalty (squares of the weights). `l1_ratio=1` gives L1, which can set weights to exactly zero.
4. **`solver="auto"`** picks the algorithm that finds the weights. It uses `lbfgs` for the default L2 penalty. The fitted attribute `solver_` shows the choice.
5. **`max_iter=100`** and **`tol=1e-4`** say when the solver gives up or counts as finished. `n_iter_` shows the steps used.
6. **`class_weight="balanced"`** gives the rarer class more weight in the loss. See [topic 38](#38-imbalanced-data).

With three or more classes, such as gas, electric and district heating, the same class fits one score per class and the **softmax** function turns the scores into probabilities that add to 1.

#### Reading Coefficients as Log-Odds

**Odds** are `p / (1 − p)`: a probability of 0.75 means odds of 3 to 1. The score `z` is the natural logarithm of the odds, the **log-odds**. So each weight says how much the log-odds change when its feature grows by 1 and the others stay put. `e^w` says by what factor the odds are multiplied.

```python
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
cols = ["area_m2", "rent_eur", "distance_km", "age_years", "has_balcony"]
X_train, _, y_train, _ = train_test_split(
    flats[cols], flats["rented_in_7_days"], test_size=0.25, random_state=42, stratify=flats["rented_in_7_days"])
model = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_train, y_train)
for name, w in zip(cols, model[-1].coef_[0]):
    print(f"{name:12} w={w:+.2f}  odds x {np.exp(w):.2f}")
# area_m2      w=+2.98  odds x 19.72
# rent_eur     w=-2.94  odds x 0.05
# distance_km  w=-1.38  odds x 0.25
# age_years    w=-0.34  odds x 0.71
# has_balcony  w=+0.56  odds x 1.75
```

1. **Sign** tells the direction: a higher rent lowers the chance, a larger area raises it.
2. **"+1" means one standard deviation** here, because the columns were scaled. That is about 346 EUR of rent or 3.2 km.
3. **A factor on the odds is not a factor on the probability.** Doubling the odds moves 50% to 67%, but 90% only to 95%.
4. **Not a proof of cause.** Area and rent rise together, so read their weights as a pair: a big flat for a low rent goes fast.

#### Scaling, max_iter and the ConvergenceWarning

A solver **converges** when more steps no longer improve the loss. If it runs out of steps first, scikit-learn raises a `ConvergenceWarning`. Features on very different scales, such as rent in the thousands and balcony as 0 or 1, make the search much harder.

1. **Scale first.** On the five features above, the scaled model finishes in 8 iterations.
2. **Without scaling** it needs 109, so the default 100 is not enough.
3. **Raising `max_iter`** also works, but treats the symptom.
4. **The penalty depends on the units.** A scaled and an unscaled model are therefore not the same model, and their weights differ.

#### When to Use It & How to Approach Problems with It

1. **A yes/no question with labelled examples?** Rented or not, scam or genuine, cancel or stay. Start here.
2. **You need a probability**, to rank flats or to choose your own threshold. Use `predict_proba`.
3. **You must explain the answer.** Each weight has a readable sign and size.
4. **The recipe:** split with `stratify=y`, note what the "always the common class" answer scores, scale, fit, check log loss and accuracy on the test set, then choose a threshold on validation data.
5. **Do not use it alone** when the classes need a curved or checkered boundary. Add features ([topic 22](#22-nonlinear-features)), or try [k-nearest neighbours](#7-knn) or [random forests](#9-random-forests).

- **Strength — Probabilities and readable weights.** You get a chance per flat and a direction per feature.
- **Strength — Cheap.** It stores one weight per feature, and a prediction is a sum and one sigmoid.
- **Weakness — Straight boundaries only.** Interactions and curves must be built as features.
- **Weakness — Sensitive to preparation.** Unscaled or strongly linked features slow the solver or blur the weights.

> **Key idea**
>
> The model is linear in the log-odds. A weighted sum gives a score, the sigmoid gives a probability, and a threshold that you choose gives the decision.

> **Warning**
>
> Accuracy can mislead. About 37% of Nestly's flats are rented fast, so a model that always says "no" is already right about 64% of the time on the test set. Compare against that, not against zero.

> **Tip**
>
> Print `predict_proba` for a few rows you understand before you trust `predict`. A flat at 0.49 and one at 0.01 are both "no", but they are very different flats.

> **Interview**
>
> Expect "Why is it called regression?" (it fits a linear function, to the log-odds), "Why not use squared error?" (log loss fits probabilities and punishes confident mistakes) and "What does a coefficient mean?" (a change in log-odds).

### Questions

1. Score three flats by hand

```text
A model on distance alone has intercept 0.652 and weight -0.218.
Flats are 1, 4 and 9 km from the centre. For each: what is the probability that
it is rented within 7 days, and what does a 0.5 threshold decide?
```

#### 1. Score, Sigmoid, Threshold **0.61 / 0.45 / 0.21**

Always go in three moves: score, probability, decision. A quick check: a positive score must give more than 0.5 and a negative one less.

```python
# Approach: score each flat, squash it with the sigmoid, compare with 0.5.
import math

b, w = 0.652, -0.218
for km in [1.0, 4.0, 9.0]:
    z = b + w * km
    p = 1 / (1 + math.exp(-z))
    print(km, f"z={z:+.3f}", f"p={p:.3f}", "yes" if p > 0.5 else "no")
# 1.0 z=+0.434 p=0.607 yes
# 4.0 z=-0.220 p=0.445 no
# 9.0 z=-1.310 p=0.212 no
# Trade-off: clear to follow, but the weights were learned elsewhere.
```

```javascript
// Approach: score each flat, squash it with the sigmoid, compare with 0.5.
const b = 0.652, w = -0.218;
for (const km of [1.0, 4.0, 9.0]) {
    const z = b + w * km;
    const p = 1 / (1 + Math.exp(-z));
    const sign = z >= 0 ? "+" : "";
    console.log(km.toFixed(1), `z=${sign}${z.toFixed(3)}`, `p=${p.toFixed(3)}`, p > 0.5 ? "yes" : "no");
}
// 1.0 z=+0.434 p=0.607 yes
// 4.0 z=-0.220 p=0.445 no
// 9.0 z=-1.310 p=0.212 no
// Trade-off: the same sum works in any language, without a library.
```

#### 2. Let the Library Do It **Same numbers**

Fit on the training flats and ask `predict_proba`. Note the double brackets: `X` must be a table even with one column.

```python
# Approach: fit on the distance only and read the probability of class 1.
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X, y = flats[["distance_km"]], flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
model = LogisticRegression().fit(X_train, y_train)

print(model.intercept_.round(3), model.coef_.round(3))  # [0.652] [[-0.218]]
new = pd.DataFrame({"distance_km": [1.0, 4.0, 9.0]})
print(model.predict_proba(new)[:, 1].round(3))  # [0.607 0.445 0.212]
print(model.predict(new))  # [1 0 0]
print(round(model.score(X_test, y_test), 2), round(1 - y_test.mean(), 2))  # 0.66 0.64
# Cost: one feature barely beats "always no" (0.66 against 0.64). Add features.
```

> **Interactive animation:** `ml06-q1-by-hand`

2. Which threshold should Omar's alert use?

```text
Nestly wants to alert renters: "this flat will probably go fast".
Omar says a missed fast flat is 3 times as bad as a false alarm.
Cost = false alarms + 3 × missed flats. Which threshold should the alert use?
```

#### 1. Keep the Default 0.5 **Cost 28**

This is what `predict` does. It is the natural first try, but 0.5 treats both mistakes as equally bad, and Omar says they are not.

```python
# Approach: use predict() as it is and count the two kinds of mistake.
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rent_eur", "distance_km", "age_years", "has_balcony"]]
y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
model = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_train, y_train)

guess = model.predict(X_test)
false_alarms = ((guess == 1) & (y_test == 0)).sum()
missed = ((guess == 0) & (y_test == 1)).sum()
print(false_alarms, missed, false_alarms + 3 * missed)  # 1 9 28
# Trade-off: very few false alarms, but half of the fast flats get no alert.
```

#### 2. Choose on Validation Data **Cost 20**

Pick the threshold on data that neither trained the model nor will grade it. Split the training set once more, try several thresholds on that **validation** part, then measure the winner on the test set. Choosing on the test set would make the result look better than it is.

```python
# Approach: tune the threshold on a validation split, then grade once on the test set.
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import FixedThresholdClassifier, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

def cost(model, X, y):
    guess = model.predict(X)
    return int(((guess == 1) & (y == 0)).sum() + 3 * ((guess == 0) & (y == 1)).sum())

flats = load_flats()
X = flats[["area_m2", "rent_eur", "distance_km", "age_years", "has_balcony"]]
y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
X_fit, X_val, y_fit, y_val = train_test_split(
    X_train, y_train, test_size=0.3, random_state=42, stratify=y_train)

costs = {}
for t in [0.1, 0.2, 0.3, 0.4, 0.5]:
    base = make_pipeline(StandardScaler(), LogisticRegression())
    costs[t] = cost(FixedThresholdClassifier(base, threshold=t).fit(X_fit, y_fit), X_val, y_val)
print(costs)  # {0.1: 25, 0.2: 21, 0.3: 27, 0.4: 21, 0.5: 28}
best = min(costs, key=costs.get)
base = make_pipeline(StandardScaler(), LogisticRegression())
final = FixedThresholdClassifier(base, threshold=best).fit(X_train, y_train)
print(best, cost(final, X_test, y_test))  # 0.2 20
# Trade-off: with 45 validation flats the best value is rough (0.2 and 0.4 tie). Treat it as "below 0.5".
```

1. **Test cost fell from 28 to 20** without touching a single weight.
2. **The validation costs jump around** because 45 flats are few. [Topic 15](#15-cv-and-tuning) gives a steadier way to choose.

> **Interactive animation:** `ml06-q2-threshold`

3. The solver says it did not converge. What do you do?

```text
Mia fits LogisticRegression on five raw columns (rent in EUR next to a 0/1 balcony)
and gets "ConvergenceWarning: lbfgs failed to converge after 100 iteration(s)".
```

#### 1. Ignore the Warning **Unfinished weights**

The code still returns a model, which is what makes this tempting. But the solver stopped mid-way, so the weights are not the ones you asked for. Here we catch the warning to show it.

```python
# Approach: fit on raw columns with the default max_iter and catch the Warning.
import warnings
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rent_eur", "distance_km", "age_years", "has_balcony"]]
y = flats["rented_in_7_days"]
X_train, _, y_train, _ = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
with warnings.catch_warnings(record=True) as caught:
    warnings.simplefilter("always")
    model = LogisticRegression().fit(X_train, y_train)
print(caught[0].category.__name__, model.n_iter_)  # ConvergenceWarning [100]
# Cost: a model nobody can reproduce or trust after the next data change.
```

#### 2. Scale, Then Fit **Converges quickly**

The warning text itself suggests two fixes: more iterations, or scaled data. Compare both and read `n_iter_`.

```python
# Approach: compare "more iterations" with "scale the columns first".
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rent_eur", "distance_km", "age_years", "has_balcony"]]
y = flats["rented_in_7_days"]
X_train, _, y_train, _ = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

raw = LogisticRegression(max_iter=1000).fit(X_train, y_train)
scaled = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_train, y_train)
print(raw.n_iter_, scaled[-1].n_iter_)  # [109] [8]
print(raw.solver_, scaled[-1].solver_)  # lbfgs lbfgs
# Trade-off: more iterations is one edit; scaling is faster and makes the penalty treat columns fairly.
```

Prefer scaling. Raise `max_iter` when the data is already scaled and the solver still needs more steps.

<a id="unit-2"></a>

## Unit 2 — Core Models & Honest Scores

Three more models that think in very different ways, why a model can be too simple or too clever, and how to measure honestly how good a model is.

---

<a id="7-knn"></a>

## 7. k-Nearest Neighbours

### Theory

- **Predicts** `Vote or average of k rows` <!-- good -->
- **Fit cost** `Mostly just stores the rows` <!-- great -->
- **Predict cost** `Searches the stored rows` <!-- bad -->
- **Before you use it** `Scale the features` <!-- ok -->

**k-nearest neighbours** (kNN) answers a question about a new flat by looking at the `k` most similar flats it already knows. For a number, such as the rent, it takes the average. For a class, such as "rented within 7 days", it takes a vote. There is no formula to learn: the training rows themselves are the model.

1. **Similar means close.** Each flat is a point, with one axis per feature. Close points count as similar flats.
2. **Only k rows matter.** The other stored rows have no say in this prediction.
3. **You choose k.** The data does not set it during `fit`, so it is a setting you pick.
4. **The units are part of the model.** Change metres into kilometres and "close" changes too.

#### Distance: How Close Are Two Flats

The usual measure is the **Euclidean distance**, the length of a straight line between two points. Subtract feature by feature, square each difference, add the squares and take the square root.

A new flat has 66 m2 and is 7 km from the centre. These are three of the eight flats in `SMALL`:

```text
Example 1: distance from the new flat (66 m2, 7 km)
  flat A  62 m2, 6 km,  900 EUR   √(4² + 1²)  = √17  = 4.12
  flat B  70 m2, 3 km, 1150 EUR   √(4² + 4²)  = √32  = 5.66
  flat C  50 m2, 1 km,  950 EUR   √(16² + 6²) = √292 = 17.09
```

> **Diagram:** `ml07-distance` — The Nearest Flat Is the One with the Shortest Straight Line. New flat → differences per feature → squares → square root → `4.12` to flat A.

1. **More features, same rule.** With 10 features you add 10 squares.
2. **Other distances exist.** The default is `metric="minkowski"` with `p=2`, which is Euclidean. `p=1` gives the Manhattan distance: add up the plain differences, like walking along city blocks.
3. **Features must be numbers.** A district name has no distance until you turn it into numbers, as [topic 13](#13-preprocessing) shows.

#### From Neighbours to a Prediction

`KNeighborsRegressor` predicts a number. `KNeighborsClassifier` predicts a class. Both use `n_neighbors=5` unless you say otherwise.

1. **Regression.** The prediction is the mean target of the `k` neighbours.
2. **Classification.** Each neighbour gives one vote. The class with the most votes wins.
3. **Shares of the vote.** `predict_proba` returns the share of votes per class. With `k=5` and uniform weights it can only be 0, 0.2, 0.4, 0.6, 0.8 or 1.
4. **`weights="uniform"`.** The default. All `k` neighbours count the same.
5. **`weights="distance"`.** Each neighbour counts `1 / distance`, so a near flat counts more than a far one.

With area as the only feature, a 73 m2 flat has these three neighbours in `SMALL`:

```text
Example 2: k = 3, new flat of 73 m2
  neighbour   rent   distance   weight 1/distance
  70 m2       1150       3          0.333
  62 m2        900      11          0.091
  85 m2       1100      12          0.083

  uniform   (1150 + 900 + 1100) / 3                       = 1050 EUR
  distance  (1150×0.333 + 900×0.091 + 1100×0.083) / 0.508 = 1097 EUR
```

```python
from sklearn.neighbors import KNeighborsRegressor
from nestly import SMALL

X, y = SMALL[["area_m2"]], SMALL["rent_eur"]
new_flat = X.iloc[[0]].copy()
new_flat["area_m2"] = 73

# Same three neighbours, two ways of counting them.
for weights in ["uniform", "distance"]:
    model = KNeighborsRegressor(n_neighbors=3, weights=weights).fit(X, y)
    print(weights, round(model.predict(new_flat)[0]))
# uniform 1050
# distance 1097
```

> **Diagram:** `ml07-weights` — Distance Weights Let the Closest Flat Speak Loudest. Three neighbours → equal shares give `1050 EUR` → shares by `1/distance` give `1097 EUR`.

For classes the vote works the same way. Will a 45 m2 flat that is 2 km out be rented within 7 days? The answer changes with `k`:

```python
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X, y = flats[["area_m2", "distance_km"]], flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
new_flat = X.iloc[[0]].copy()
new_flat.iloc[0] = [45, 2]

for k in [1, 3, 5, 7, 9]:
    # make_pipeline scales the features before the neighbour search.
    model = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=k)).fit(X_train, y_train)
    share = model.predict_proba(new_flat)[0, 1]
    print(k, round(share, 2), model.predict(new_flat)[0])
# 1 1.0 1
# 3 0.33 0
# 5 0.6 1
# 7 0.57 1
# 9 0.44 0
```

The columns are `k`, the share of "rented" votes and the predicted class. A vote this close to half says the flat is a toss-up.

One special case matters. If a new row sits at distance 0 from a training row, `weights="distance"` gives that row all the weight. On its own training data such a model usually scores perfectly, which tells you nothing.

#### Choosing k: Noisy or Blurry

`k` decides how local the answer is. To choose it, keep part of the training rows aside as a **validation set** ([topic 3](#3-data-and-splits)). Here the features are area and distance, both scaled (the reason follows below). The model is fitted on 112 flats, and it is checked on 38 others. **RMSE** is the typical size of a miss in euros; lower is better.

```python
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X, y = flats[["area_m2", "distance_km"]], flats["rent_eur"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42)
X_fit, X_val, y_fit, y_val = train_test_split(X_train, y_train, test_size=0.25, random_state=42)

for k in [1, 5, 15, 51, 112]:
    # make_pipeline scales the features first, then runs kNN.
    model = make_pipeline(StandardScaler(), KNeighborsRegressor(n_neighbors=k)).fit(X_fit, y_fit)
    fit_rmse = root_mean_squared_error(y_fit, model.predict(X_fit))
    val_rmse = root_mean_squared_error(y_val, model.predict(X_val))
    print(k, round(fit_rmse), round(val_rmse))
# 1 0 153
# 5 89 103
# 15 101 124
# 51 176 211
# 112 333 380
```

The columns are `k`, the RMSE on the fitting rows and the RMSE on the validation rows.

> **Diagram:** `ml07-choose-k` — Small k Is Noisy, Large k Is Blurry. `k=1` → `153`; `k=5` → `103`, the lowest; `k=112` → `380`, one average for every flat.

1. **Small k is noisy.** With `k=1` each flat copies one neighbour, with all its random luck. The error is 0 on the fitting rows and 153 on new ones.
2. **Large k is blurry.** With `k=112` every flat gets the average of all 112 rows. Small studios and family flats get the same rent.
3. **The best k is in between.** Here it is 5. Gaps of a few euros between nearby values of `k` are mostly luck of the split.
4. **For two classes, try odd k.** An odd number of voters cannot tie.

[Topic 10](#10-overfitting) names this pattern, and [topic 15](#15-cv-and-tuning) shows a steadier way to pick `k`.

#### Why Scaling Is Essential

Distance adds up squared differences. A feature with big numbers therefore decides almost alone. Area runs from 30 to 120 in `SMALL`, distance only from 1 to 10. Store the distance in metres instead and it swamps the area.

`StandardScaler` fixes this: from each column it subtracts the mean, then divides by the standard deviation. Every column then has mean 0 and standard deviation 1. Fit the scaler on the training rows only; a pipeline does that for you ([topic 14](#14-pipelines)).

A 100 m2 flat that is 5 km out shows the damage:

```text
Example 3: the 3 nearest flats for (100 m2, 5 km), rents averaged
  distance in metres, not scaled   45 m2 (780), 100 m2 (1500), 62 m2 (900)    -> 1060 EUR
  both features scaled             100 m2 (1500), 70 m2 (1150), 85 m2 (1100)  -> 1250 EUR
```

> **Diagram:** `ml07-scaling` — In Metres, a 45 m2 Flat Looks Like the Twin of a 100 m2 Flat. Raw metres → area is ignored → `1060 EUR`; scaled → both count → `1250 EUR`.

1. **Scaling gives every column an equal say.** That includes columns that hardly matter. On `load_flats`, adding age and balcony and scaling all four raises the `k=5` test RMSE from 102 to 125.
2. **So choose features with care.** kNN cannot learn that one column matters more than another. It only measures distance.
3. **Test it, do not assume it.** Compare feature sets on validation rows.

#### Cost: Cheap to Fit, Slow to Predict

kNN is called a **lazy** or instance-based method: it puts off the work until you ask for a prediction.

1. **Fit.** The model keeps the whole training set. It may also build a search tree over it.
2. **Predict, brute force.** It measures the distance to all `n` stored rows, each with `d` features: about `d × n` work per new flat.
3. **Predict, with a tree.** `algorithm="kd_tree"` or `"ball_tree"` skips whole groups of far rows. This helps most with many rows and few features.
4. **The default, `algorithm="auto"`.** It picks brute force for sparse data, for more than 15 features, or when `k` is at least half the rows. Otherwise it usually picks a tree.
5. **Memory and file size.** A saved model contains the training rows, so it grows with the data. It also carries that data wherever the model goes.
6. **Speed options.** `n_jobs=-1` uses all processors for the search. scikit-learn 1.10 made the KD tree faster for most metrics.

```python
from sklearn.neighbors import KNeighborsRegressor
from nestly import load_flats

flats = load_flats()
X, y = flats[["area_m2", "distance_km"]], flats["rent_eur"]
model = KNeighborsRegressor(n_neighbors=5).fit(X, y)

# fit kept every row; kneighbors shows which ones a prediction uses.
distances, rows = model.kneighbors(X.iloc[[0]])
print(model.n_samples_fit_, rows.shape)  # 200 (1, 5)
```

#### The Curse of Dimensionality

A **dimension** here is one feature. With many features, points drift far from each other, and even the nearest neighbour is not near. This is the **curse of dimensionality**.

Spread flats evenly over every feature. To collect 10% of them around a new flat, you need a box that covers this share of each feature's range: `0.1^(1/d)`.

```text
Example 4: share of each feature's range needed to hold 10% of the rows
  features    1      2      3      10     100
  range      10%    32%    46%    79%    98%
```

> **Diagram:** `ml07-curse` — With Many Features, a Neighbourhood Is Not Local Any More. 1 feature → 10% of the range; 10 features → 79%; 100 features → 98%.

Useless columns do the same damage in practice. Here random numbers are added to area and distance:

```python
import numpy as np
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
base = flats[["area_m2", "distance_km"]].to_numpy()
for extra in [0, 2, 10, 50]:
    # Columns of pure noise: they say nothing about the rent.
    noise = np.random.default_rng(0).normal(size=(len(flats), extra))
    X = np.hstack([base, noise])
    X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)
    model = make_pipeline(StandardScaler(), KNeighborsRegressor(n_neighbors=5)).fit(X_train, y_train)
    print(extra, round(root_mean_squared_error(y_test, model.predict(X_test))))
# 0 102
# 2 126
# 10 200
# 50 320
```

The remedy is fewer features: drop weak ones ([topic 36](#36-feature-selection)) or compress them ([topic 17](#17-pca)).

> **Analogy** 🏘️
>
> **Picture it — asking the neighbours**
>
> A landlord wants to set a rent. She asks the five owners whose flats are most like hers and takes the average. Ask only one and you get that owner's odd luck. Ask the whole city and you get one city-wide average.
>
> Picture the new flat as a pin on a map. Grow a circle around it until it holds `k` dots. Only the dots inside the circle vote.

> **Interactive animation:** `ml07-neighbours`

#### When to Use It & How to Approach Problems with It

1. **"Find similar cases" is the natural answer.** Comparable flats, similar products, look-alike customers. You can also show the neighbours as the reason for the answer.
2. **Few features, enough rows.** The space around each new point must be filled with examples.
3. **The pattern is irregular.** kNN can follow boundaries that no straight line can draw.
4. **The recipe.** Choose a few meaningful numeric features. Scale them. Set aside validation rows. Try several `k` and both `weights`. Compare with a simple baseline.
5. **Look elsewhere** when predictions must be very fast on a large table, when there are very many features, or when you must predict outside the range of the training data. kNN averages known targets, so it can never predict a rent above the highest one it stored.

- **Strength — Very easy to explain.** You can show the exact flats behind a prediction.
- **Strength — Any shape.** It assumes no line or curve.
- **Weakness — Slow and large.** Every prediction needs the stored data.
- **Weakness — Sensitive to features.** Units and useless columns change the answer.

> **Key idea**
>
> A prediction is the average or vote of the `k` closest training rows, so the quality of the model is the quality of "closest".

> **Warning**
>
> No error tells you that you forgot to scale. The model runs, returns plausible rents and uses the wrong neighbours. Also, if two rows are exactly tied for place `k` and have different labels, the result depends on the order of the training data.

> **Tip**
>
> Print the neighbours with `model.kneighbors(...)` when a prediction looks odd. One look at the rows usually shows a unit or feature problem. With a pipeline, scale the row first: `model[-1].kneighbors(model[:-1].transform(row))`.

> **Interview**
>
> Expect: "What is the training cost and the prediction cost?", "What happens as k grows?", "Why scale?" and "Why does kNN struggle with hundreds of features?"

### Questions

1. What rent does kNN give a 66 m2 flat that is 7 km out?

```text
Use the eight flats in SMALL, the features area_m2 and distance_km (not scaled, to keep the arithmetic short), and k = 3.
```

#### 1. By Hand, from Scratch **1000 EUR**

Compute eight distances, sort them, keep three rows and average their rents. Picture a list of flats ordered from most to least similar.

```python
# Approach: distance to every row, sort, average the first k rents.
import numpy as np
from nestly import SMALL

X = SMALL[["area_m2", "distance_km"]].to_numpy()
rent = SMALL["rent_eur"].to_numpy()
distance = np.sqrt(((X - [66, 7]) ** 2).sum(axis=1))
nearest = np.argsort(distance)[:3]
print(distance[nearest].round(2).tolist())  # [4.12, 5.66, 17.09]
print(rent[nearest].tolist())  # [900, 1150, 950]
print(rent[nearest].mean())  # 1000.0
# Cost: every prediction reads all rows.
```

```javascript
// Approach: distance to every row, sort, average the first k rents.
const flats = [[30, 2, 700], [45, 5, 780], [50, 1, 950], [62, 6, 900],
    [70, 3, 1150], [85, 8, 1100], [100, 4, 1500], [120, 10, 1450]];
const nearest = flats
    .map(([area, km, rent]) => ({ d: Math.hypot(area - 66, km - 7), rent }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 3);
console.log(nearest.map((n) => n.d.toFixed(2)).join(" "));  // 4.12 5.66 17.09
console.log(nearest.map((n) => n.rent).join(" "));  // 900 1150 950
console.log(nearest.reduce((s, n) => s + n.rent, 0) / 3);  // 1000
// Cost: every prediction reads all rows.
```

#### 2. With scikit-learn **Same three flats**

The library does the same steps. `kneighbors` returns the distances and row positions, so you can check your hand work.

```python
# Approach: fit stores the rows; kneighbors and predict do the search.
from sklearn.neighbors import KNeighborsRegressor
from nestly import SMALL

X, y = SMALL[["area_m2", "distance_km"]], SMALL["rent_eur"]
model = KNeighborsRegressor(n_neighbors=3).fit(X, y)
new_flat = X.iloc[[0]].copy()
new_flat.iloc[0] = [66, 7]

distances, rows = model.kneighbors(new_flat)
print(rows.tolist())  # [[3, 4, 2]]
print(model.predict(new_flat))  # [1000.]
# Trade-off: short to write, but unscaled, so area counts for more than distance.
```

> **Interactive animation:** `ml07-q1-by-hand`

2. The data team now stores distance in metres and the error more than triples. Why?

```text
Mia's kNN rent model uses area_m2 and distance, with k = 5. Test RMSE was 102 EUR.
After the column changed from kilometres to metres, it is 357 EUR. The code did not change.
```

#### 1. Feed the Raw Columns **RMSE 357 EUR**

Look for a model that measures distance on unscaled data. A gap of 1 km is now a gap of 1000, while areas differ by about 100 at most. The neighbours are the flats at the same distance from the centre, whatever their size.

```python
# Approach: reproduce the failure with the same split, changing only the unit.
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsRegressor
from nestly import load_flats

flats = load_flats()
for unit, factor in [("km", 1), ("metres", 1000)]:
    X = flats[["area_m2", "distance_km"]].copy()
    X["distance_km"] *= factor
    X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)
    model = KNeighborsRegressor(n_neighbors=5).fit(X_train, y_train)
    print(unit, round(root_mean_squared_error(y_test, model.predict(X_test))))
# km 102
# metres 357
# Trade-off: nothing crashes, so only a monitored error reveals the problem.
```

#### 2. Scale Inside a Pipeline **102 EUR in both units**

Put `StandardScaler` in front of the model. Scaling removes the unit: metres and kilometres give the same scaled numbers. The pipeline learns mean and spread from the training rows and reuses them for new flats.

```python
# Approach: scale and model in one object, so both units lead to the same neighbours.
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
for unit, factor in [("km", 1), ("metres", 1000)]:
    X = flats[["area_m2", "distance_km"]].copy()
    X["distance_km"] *= factor
    X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)
    model = make_pipeline(StandardScaler(), KNeighborsRegressor(n_neighbors=5)).fit(X_train, y_train)
    print(unit, round(root_mean_squared_error(y_test, model.predict(X_test))))
# km 102
# metres 102
# Cost: two extra numbers stored per column, and almost no extra time.
```

> **Interactive animation:** `ml07-q2-units`

3. Omar says k = 1 is best because its error is zero. Is he right?

```text
Choose k for the rent model (area_m2 and distance_km, scaled).
The 50 test flats must stay unused until the choice is made.
```

#### 1. Pick k by Training Error **Always picks k = 1**

A training flat is its own nearest neighbour, at distance 0. So `k=1` looks up the answer it already stored. A score of 0 on stored rows is the sign to look for.

```python
# Approach (wrong): judge each k on the rows the model has stored.
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X, y = flats[["area_m2", "distance_km"]], flats["rent_eur"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42)
for k in [1, 5, 9]:
    model = make_pipeline(StandardScaler(), KNeighborsRegressor(n_neighbors=k)).fit(X_train, y_train)
    print(k, round(root_mean_squared_error(y_train, model.predict(X_train))))
# 1 0
# 5 86
# 9 91
# Trade-off: the score rewards memory, not skill on new flats.
```

#### 2. Pick k on Validation Rows, Then Test Once **k = 5, test 102 EUR**

Split the training rows again. Choose `k` on the validation part, refit on all training rows, and only then look at the test set.

```python
# Approach: fit on one part, choose k on another, report on rows never used for either.
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X, y = flats[["area_m2", "distance_km"]], flats["rent_eur"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42)
X_fit, X_val, y_fit, y_val = train_test_split(X_train, y_train, test_size=0.25, random_state=42)

def make_model(k):
    return make_pipeline(StandardScaler(), KNeighborsRegressor(n_neighbors=k))

scores = {k: root_mean_squared_error(y_val, make_model(k).fit(X_fit, y_fit).predict(X_val))
          for k in [1, 3, 5, 7, 9, 15, 25]}
best_k = min(scores, key=scores.get)
print(best_k, round(scores[best_k]))  # 5 103

final = make_model(best_k).fit(X_train, y_train)
print(round(root_mean_squared_error(y_test, final.predict(X_test))))  # 102
# Cost: one fit per value of k; the validation rows are small, so close scores are a near tie.
```

<a id="8-decision-trees"></a>

## 8. Decision Trees

### Theory

- **Predicts** `A class or a number` <!-- great -->
- **Scaling needed** `None` <!-- great -->
- **Fully grown tree** `Memorises the data` <!-- bad -->
- **Cost to predict** `One question per level` <!-- great -->

A **decision tree** predicts by asking a chain of yes/no questions, such as `distance_km <= 2.05`. Each answer sends a flat left (yes) or right (no), until it reaches a box with an answer. Nestly likes trees because Omar can read the rules without any maths.

1. **A node is one question** about one feature and one threshold.
2. **The root is the first node.** Every flat starts there.
3. **A leaf is a node with no question.** It holds the prediction.
4. **Depth is the number of questions** on the longest path from the root to a leaf.
5. **The tree learns by splitting.** At each node it tries thresholds and keeps the question that separates the training answers best. Then it does the same inside each half.

#### How a Tree Predicts

The function `export_text` prints a fitted tree as indented rules. This tree answers "will this flat be rented within 7 days?" for the 150 training flats of the standard table.

```python
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier, export_text
from nestly import load_flats

flats = load_flats()
cols = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]
X_train, X_test, y_train, y_test = train_test_split(
    flats[cols], flats["rented_in_7_days"], test_size=0.25, random_state=42,
    stratify=flats["rented_in_7_days"])
tree = DecisionTreeClassifier(max_depth=2, random_state=0).fit(X_train, y_train)
print(export_text(tree, feature_names=cols, show_weights=True))
# |--- distance_km <= 2.05
# |   |--- rooms <= 4.50
# |   |   |--- weights: [1.00, 13.00] class: 1
# |   |--- rooms >  4.50
# |   |   |--- weights: [1.00, 0.00] class: 0
# |--- distance_km >  2.05
# |   |--- area_m2 <= 97.50
# |   |   |--- weights: [65.00, 21.00] class: 0
# |   |--- area_m2 >  97.50
# |   |   |--- weights: [27.00, 22.00] class: 0
```

1. **Read from top to bottom.** A flat 1.5 km away with 2 rooms goes `yes`, then `yes`.
2. **`weights` counts the training flats in a leaf**, as `[not rented fast, rented fast]`.
3. **The class is the larger count.** `[1, 13]` means class 1.
4. **`predict_proba` is the share in the leaf.** Here `13 / 14 = 0.93`.
5. **Look for tiny leaves.** The leaf `[1, 0]` is a rule learned from one single flat.

`export_text` shows only 10 levels unless you raise its `max_depth` argument. Deeper branches are marked as truncated.

#### How a Split Is Chosen: Gini Impurity

A node is **pure** when all its flats have the same answer. **Gini impurity** measures how mixed a node is: `1 − Σ share²`, one share per class. It is 0 for a pure node and 0.5 for a half-and-half node with two classes.

Take the eight flats of `SMALL` and add whether each was rented within 7 days (made-up labels for this exercise). Four were, four were not.

```text
Example 1: the split "distance_km <= 3.5", by hand
  root        4 yes, 4 no   1 - 0.5² - 0.5²  = 0.50
  left  (yes) 3 yes, 0 no   1 - 1.0² - 0.0²  = 0.00
  right (no)  1 yes, 4 no   1 - 0.2² - 0.8²  = 0.32
  after split  3/8 × 0.00 + 5/8 × 0.32       = 0.20
```

1. **Weigh each child by its size.** A pure child with 1 flat is worth less than a pure child with 100.
2. **Keep the split with the lowest weighted impurity.** Here the impurity falls from 0.50 to 0.20.
3. **Thresholds sit halfway between neighbouring values.** Distances 3.0 and 4.0 give 3.5.
4. **The search is greedy.** It takes the best question for this node now and never goes back. It can miss a better tree.

> **Diagram:** `ml08-gini-split` — One Question Cuts the Gini Impurity from 0.50 to 0.20. Eight mixed flats → `distance_km <= 3.5` → one pure group and one nearly pure group.

**Entropy** is the other common measure: `−Σ share × log2(share)`. For the same split it falls from 1.00 to 0.45. You choose it with `criterion="entropy"` (or `"log_loss"`, which means the same). The default is `"gini"`.

#### Leaves: Majority Class or Mean

A classifier leaf predicts the most common class of its training flats. A `DecisionTreeRegressor` leaf predicts their **mean** rent. It picks splits that reduce the squared error around those means, which is the default `criterion="squared_error"`.

```python
from sklearn.tree import DecisionTreeRegressor, export_text
from nestly import SMALL

tree = DecisionTreeRegressor(max_depth=1, random_state=0).fit(SMALL[["area_m2"]], SMALL["rent_eur"])
print(export_text(tree, feature_names=["area_m2"]))
# |--- area_m2 <= 92.50
# |   |--- value: [930.00]
# |--- area_m2 >  92.50
# |   |--- value: [1475.00]

# The left leaf is the plain mean of the six flats up to 92.5 m2
print(SMALL.loc[SMALL["area_m2"] <= 92.5, "rent_eur"].mean())  # 930.0
```

A regression tree therefore draws a staircase. It cannot draw a slope, and it cannot predict above the highest mean it saw.

> **Diagram:** `ml08-staircase` — A Regression Tree Draws a Staircase, Not a Line. Depth 2 on area only, 150 flats: 200 m2 → the last step → 1557 EUR, while the line keeps rising.

#### Overfitting and the Two Brakes

With default settings a tree keeps splitting until every leaf is pure. On noisy data it ends up with leaves for single flats. This is **overfitting**: high score on the training data, low score on new data.

1. **`max_depth`** (default `None`, no limit) caps the number of questions in a path.
2. **`min_samples_leaf`** (default 1) forbids any split that leaves fewer flats than this in a child.
3. **Start values.** The scikit-learn guide suggests `max_depth=3` to get a first look, and `min_samples_leaf=5` as a first try. For classification with few classes, 1 is often best.
4. **Judge on data the tree did not train on.** Split a validation set off the training set, and keep the test set for the final number.

```python
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from nestly import load_flats

flats = load_flats(n=1000)  # more flats, so the scores jump around less
cols = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]
X_train, X_test, y_train, y_test = train_test_split(
    flats[cols], flats["rented_in_7_days"], test_size=0.25, random_state=42,
    stratify=flats["rented_in_7_days"])
X_fit, X_val, y_fit, y_val = train_test_split(X_train, y_train, test_size=0.25, random_state=42,
                                              stratify=y_train)
for depth in [1, 2, 4, 8, None]:
    tree = DecisionTreeClassifier(max_depth=depth, random_state=0).fit(X_fit, y_fit)
    print(depth, tree.get_n_leaves(), f"{tree.score(X_fit, y_fit):.2f}", f"{tree.score(X_val, y_val):.2f}")
# 1 2 0.67 0.63
# 2 4 0.67 0.67
# 4 15 0.73 0.65
# 8 69 0.82 0.61
# None 168 1.00 0.57

# The other brake: every leaf must keep at least 20 flats
tree = DecisionTreeClassifier(min_samples_leaf=20, random_state=0).fit(X_fit, y_fit)
print(tree.get_n_leaves(), f"{tree.score(X_fit, y_fit):.2f}", f"{tree.score(X_val, y_val):.2f}")  # 21 0.72 0.67
```

> **Diagram:** `ml08-depth-curve` — Deeper Trees Keep Winning on Training Data and Lose on New Flats. Depth 2 → best validation score 0.67; no limit → 1.00 on training, 0.57 on validation.

[Topic 10](#10-overfitting) studies this trade-off for all models. Another brake, pruning, is in [topic 28](#28-tree-internals).

#### No Scaling Needed

A split only asks whether a value is above or below a threshold. Changing metres to feet, or standardising a column, moves the threshold with it. The same flats go left.

```python
from sklearn.tree import DecisionTreeRegressor
from nestly import SMALL

X, y = SMALL[["area_m2", "distance_km"]], SMALL["rent_eur"]
metres = DecisionTreeRegressor(max_depth=2, random_state=0).fit(X, y)
# The same distances written in metres, not kilometres
X_m = X.assign(distance_km=X["distance_km"] * 1000)
other = DecisionTreeRegressor(max_depth=2, random_state=0).fit(X_m, y)
print((metres.predict(X) == other.predict(X_m)).all())  # True
```

Compare this with [k-nearest neighbours](#7-knn), where the unit of a column changes which flats are "near".

#### Unstable: Small Changes, Different Tree

The first split decides which flats every later node sees. If two questions are nearly equally good, a few flats can swap the winner, and everything below changes.

```python
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from nestly import load_flats

flats = load_flats()
cols = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]
X_train, X_test, y_train, y_test = train_test_split(
    flats[cols], flats["rented_in_7_days"], test_size=0.25, random_state=42,
    stratify=flats["rented_in_7_days"])
# Drop 10 of the 150 training flats at random and train again
keep = np.sort(np.random.default_rng(2).choice(150, 140, replace=False))
first = DecisionTreeClassifier(max_depth=3, random_state=0).fit(X_train, y_train)
second = DecisionTreeClassifier(max_depth=3, random_state=0).fit(X_train.iloc[keep], y_train.iloc[keep])
print((first.predict(X_test) != second.predict(X_test)).sum(), "of", len(X_test))  # 14 of 50
```

> **Diagram:** `ml08-unstable` — Ten Fewer Flats Give Different Rules. Same root → different second-level questions → 14 of 50 test answers change.

The usual cure is to train many trees and let them vote: see [topic 9](#9-random-forests).

#### Cost, Limits and What Changed

1. **Training** costs about `features × flats × log(flats)` for a balanced tree. Predicting costs one comparison per level.
2. **Hard patterns.** XOR-like rules ("yes only if exactly one of two things holds") are hard for a tree to learn.
3. **Unbalanced classes** can bias the tree towards the large class. See [topic 38](#38-imbalanced-data).
4. **`random_state` matters.** Features are shuffled at each split, so tied splits can be broken differently. Fix it.
5. **Missing values** (`NaN`) are accepted by scikit-learn trees on ordinary (dense) tables.
6. **Version 1.9** deprecated `criterion="friedman_mse"`. Use `"squared_error"`.
7. **Version 1.10** added `categorical_features`, so a tree can split a column such as `district` without one-hot encoding. It works for two-class classification and single-output regression (not with `"absolute_error"`), with up to 255 categories.

> **Analogy** 🎬
>
> **Picture it — a letting agent with a checklist**
>
> An agent asks: "Close to the centre?" Then, depending on the answer: "More than four rooms?" After two or three questions she gives a verdict.
>
> Draw the flats as dots on a map of two features. Each question is one straight cut, parallel to an axis, and each leaf is one rectangle.

> **Interactive animation:** `ml08-grow-tree`

#### When to Use It & How to Approach Problems with It

1. **Someone must read the rules.** Fit a tree of depth 2-4 and print it with `export_text`.
2. **Mixed units and no time to scale.** A tree is a quick first model.
3. **Effects with steps or combinations**, such as "close and small goes fast". A tree finds them without new features.
4. **Recipe.** Fit with `max_depth=3`, read the rules, then tune `max_depth` or `min_samples_leaf` on validation data ([topic 15](#15-cv-and-tuning) does this properly).
5. **Use something else** for smooth trends or values beyond the training range ([linear regression](#4-linear-regression)), or when you need the best accuracy ([forests](#9-random-forests)).

- **Strength — Readable.** The model is a list of rules that a product manager can check.
- **Strength — Little preparation.** No scaling, and the unit of a feature does not matter.
- **Weakness — Overfits easily.** Without a limit it memorises the training data.
- **Weakness — Unstable.** A few different rows can give a different tree.

> **Warning**
>
> A 100% training score from a tree says almost nothing. A fully grown tree gets it on any table without identical rows that have different answers.

> **Tip**
>
> Before tuning, print a depth-3 tree. A strange first split often points to a leaked column or a data error.

> **Interview**
>
> Expect "why do trees not need scaling?" (splits only compare order) and "why are they unstable?" (greedy choices: one changed root split changes everything below).

> **Key idea**
>
> A tree cuts the data again and again with the single question that makes the groups purest. Limit the cutting, or it will memorise.

### Questions

1. Find the first split for eight flats

```text
Flats from SMALL, with a made-up label: rented within 7 days (1) or not (0).
area_m2      30   45   50   62   70   85  100  120
distance_km  2.0  5.0  1.0  6.0  3.0  8.0  4.0  10.0
rented        1    0    1    0    1    1    0    0
Which single question should the tree ask first?
```

#### 1. Gini by Hand **Every threshold tried**

Sort each feature, put a threshold halfway between neighbours, and compute the weighted impurity of the two sides. The smallest number wins. With two features and eight flats there are only 14 candidates.

```python
# Approach: try every midpoint of every feature, keep the lowest weighted Gini
area = [30, 45, 50, 62, 70, 85, 100, 120]
distance = [2.0, 5.0, 1.0, 6.0, 3.0, 8.0, 4.0, 10.0]
rented = [1, 0, 1, 0, 1, 1, 0, 0]

def gini(labels):
    share = sum(labels) / len(labels)
    return 1 - share ** 2 - (1 - share) ** 2

for name, values in [("area_m2", area), ("distance_km", distance)]:
    ordered = sorted(values)
    scores = []
    for low, high in zip(ordered, ordered[1:]):
        t = (low + high) / 2
        left = [r for v, r in zip(values, rented) if v <= t]
        right = [r for v, r in zip(values, rented) if v > t]
        scores.append(((len(left) * gini(left) + len(right) * gini(right)) / len(rented), t))
    score, t = min(scores)
    print(f"{name} <= {t:.1f}: {score:.3f}")
# area_m2 <= 92.5: 0.333
# distance_km <= 3.5: 0.200
# Cost: features × thresholds × flats here; a real library sorts once and keeps running counts
```

```javascript
// Approach: try every midpoint of every feature, keep the lowest weighted Gini
const area = [30, 45, 50, 62, 70, 85, 100, 120];
const distance = [2.0, 5.0, 1.0, 6.0, 3.0, 8.0, 4.0, 10.0];
const rented = [1, 0, 1, 0, 1, 1, 0, 0];

const gini = (labels) => {
    const share = labels.reduce((a, b) => a + b, 0) / labels.length;
    return 1 - share ** 2 - (1 - share) ** 2;
};
for (const [name, values] of [["area_m2", area], ["distance_km", distance]]) {
    const ordered = [...values].sort((a, b) => a - b);
    let best = [Infinity, 0];
    for (let i = 0; i < ordered.length - 1; i++) {
        const t = (ordered[i] + ordered[i + 1]) / 2;
        const left = rented.filter((_, j) => values[j] <= t);
        const right = rented.filter((_, j) => values[j] > t);
        const score = (left.length * gini(left) + right.length * gini(right)) / rented.length;
        if (score < best[0]) best = [score, t];
    }
    console.log(`${name} <= ${best[1].toFixed(1)}: ${best[0].toFixed(3)}`);
}
// area_m2 <= 92.5: 0.333
// distance_km <= 3.5: 0.200
// Cost: features × thresholds × flats here; a real library sorts once and keeps running counts
```

#### 2. Ask the Library **Same root question**

Fit a tree and read its first line. It should match your hand result. The tree then keeps splitting the mixed right side.

```python
# Approach: fit a full tree on the same eight flats and print its rules
from sklearn.tree import DecisionTreeClassifier, export_text
from nestly import SMALL

X = SMALL[["area_m2", "distance_km"]]
rented = [1, 0, 1, 0, 1, 1, 0, 0]
tree = DecisionTreeClassifier(random_state=0).fit(X, rented)
print(export_text(tree, feature_names=list(X.columns)))
# |--- distance_km <= 3.50
# |   |--- class: 1
# |--- distance_km >  3.50
# |   |--- distance_km <= 7.00
# |   |   |--- class: 0
# |   |--- distance_km >  7.00
# |   |   |--- area_m2 <= 102.50
# |   |   |   |--- class: 1
# |   |   |--- area_m2 >  102.50
# |   |   |   |--- class: 0
# Trade-off: 100% on these eight flats, but the lower rules rest on one or two flats each
```

> **Interactive animation:** `ml08-q1-first-split`

2. The tree scores 100%, so why is Mia not happy?

```text
Mia trains a tree on 750 flats (of load_flats(n=1000)) to predict rented_in_7_days.
It gets 100% on the training data. On the 250 test flats it gets far less.
What is wrong, and how should the depth be chosen?
```

#### 1. Ship the Fully Grown Tree **Memorised, not learned**

A perfect training score with a much lower test score is the mark of overfitting. Count the leaves: 219 leaves for 750 flats means many leaves hold one or two flats.

```python
# Approach: no limits at all (the defaults)
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from nestly import load_flats

flats = load_flats(n=1000)
cols = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]
X_train, X_test, y_train, y_test = train_test_split(
    flats[cols], flats["rented_in_7_days"], test_size=0.25, random_state=42,
    stratify=flats["rented_in_7_days"])
tree = DecisionTreeClassifier(random_state=0).fit(X_train, y_train)
print(tree.get_depth(), tree.get_n_leaves())  # 19 219
print(f"{tree.score(X_train, y_train):.2f} {tree.score(X_test, y_test):.2f}")  # 1.00 0.67
# Always answering "not rented fast" already scores this much
print(f"{1 - y_test.mean():.2f}")  # 0.57
# Trade-off: a perfect training score bought with rules that do not repeat on new flats
```

#### 2. Choose the Depth on a Validation Set **Test 0.70, 4 leaves**

Hold back part of the training data, try several depths on it, and pick the best. Then train once more on all training flats and use the test set one time. Picking the depth by the test score would make that score too hopeful.

```python
# Approach: pick max_depth on validation data, then refit and test once
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from nestly import load_flats

flats = load_flats(n=1000)
cols = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]
X_train, X_test, y_train, y_test = train_test_split(
    flats[cols], flats["rented_in_7_days"], test_size=0.25, random_state=42,
    stratify=flats["rented_in_7_days"])
X_fit, X_val, y_fit, y_val = train_test_split(X_train, y_train, test_size=0.25, random_state=42,
                                              stratify=y_train)
scores = {d: DecisionTreeClassifier(max_depth=d, random_state=0).fit(X_fit, y_fit).score(X_val, y_val)
          for d in range(1, 11)}
best = max(scores, key=scores.get)
tree = DecisionTreeClassifier(max_depth=best, random_state=0).fit(X_train, y_train)
print(best, tree.get_n_leaves())  # 2 4
print(f"{tree.score(X_train, y_train):.2f} {tree.score(X_test, y_test):.2f}")  # 0.67 0.70
# Trade-off: a lower training score, a better and more honest score on new flats
```

1. The depth-2 tree is also short enough for Omar to read.
2. One validation set is noisy. [Topic 15](#15-cv-and-tuning) averages over several.

> **Interactive animation:** `ml08-q2-depth`

3. Lena asks what her 200 m² flat should cost

```text
The training flats are at most 138 m2. A depth-2 regression tree and a straight line
both use area only. What does each one predict for 200 m2?
```

#### 1. Regression Tree **Stuck at 1557 EUR**

A tree answers with the mean of a leaf. Every flat above the last threshold lands in the same leaf, so 140 m² and 200 m² get the same rent.

```python
# Approach: depth-2 tree on area only
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeRegressor
from nestly import load_flats

flats = load_flats()
X_train, X_test, y_train, y_test = train_test_split(
    flats[["area_m2"]], flats["rent_eur"], test_size=0.25, random_state=42)
tree = DecisionTreeRegressor(max_depth=2, random_state=0).fit(X_train, y_train)
ask = X_train.iloc[:2].assign(area_m2=[140, 200])
print(tree.predict(ask).round())  # [1557. 1557.]
# Trade-off: fine inside the training range, flat outside it
```

#### 2. Linear Regression **Follows the trend**

A line has a slope, so it keeps rising. That is only right if the trend really continues, and no flat of 200 m² was ever seen. Tell Lena the number is an extrapolation.

```python
# Approach: a straight line on the same data
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from nestly import load_flats

flats = load_flats()
X_train, X_test, y_train, y_test = train_test_split(
    flats[["area_m2"]], flats["rent_eur"], test_size=0.25, random_state=42)
line = LinearRegression().fit(X_train, y_train)
ask = X_train.iloc[:2].assign(area_m2=[140, 200])
print(line.predict(ask).round())  # [1666. 2242.]
print(X_train["area_m2"].max())  # 138
# Trade-off: extends the trend, with no evidence that rents keep rising this way
```

<a id="9-random-forests"></a>

## 9. Random Forests & the Idea of Ensembles

### Theory

- **Idea** `Many different trees, one average` <!-- great -->
- **Trees by default** `n_estimators=100` <!-- good -->
- **Needs scaling** `No` <!-- great -->
- **Model size** `Grows with trees × rows` <!-- ok -->

An **ensemble** is a model made of many models. Each one predicts, and the ensemble combines the answers. A **random forest** is an ensemble of [decision trees](#8-decision-trees). For a rent it takes the average of the trees. For "rented within 7 days?" it averages the trees' probabilities.

It exists because one deep tree is nervous. Change a few flats and its splits change. It also remembers single flats: it is perfect on the training data and much worse on new data. Many such trees, each nervous in a different way, give a calmer answer.

1. **Each tree gets its own data.** It learns from a random draw of the training rows.
2. **Each split sees its own features.** The tree may only choose among a random handful (in classification, by default).
3. **The trees do not talk to each other.** They can be built at the same time.
4. **The forest averages.** Mistakes that differ partly cancel. Mistakes that all trees share stay.

```python
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeRegressor
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rent_eur"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42)

for model in [DecisionTreeRegressor(random_state=0), RandomForestRegressor(random_state=0)]:
    model.fit(X_train, y_train)
    train = root_mean_squared_error(y_train, model.predict(X_train))
    test = root_mean_squared_error(y_test, model.predict(X_test))
    print(type(model).__name__, "train", round(train), "test", round(test))
# DecisionTreeRegressor train 0 test 135
# RandomForestRegressor train 35 test 101
```

RMSE is the typical size of a miss in euros, with big misses counting more ([topic 11](#11-regression-metrics)). The forest misses new flats by about 101 EUR, the single tree by about 135.

#### Bagging: a Different Sample for Every Tree

A **bootstrap sample** is a random draw of rows **with replacement**: after a row is picked, it goes back and can be picked again. The sample has as many rows as the training set. So some flats appear twice or more, and others are missing.

1. **Bootstrap.** Draw one sample per tree.
2. **Fit.** Grow one deep tree on each sample.
3. **Aggregate.** Average the predictions.

These three steps are called **bagging**, short for *bootstrap aggregating*. With `n` rows, the chance that one row is missing from a sample is `(1 − 1/n)^n`. That is `0.344` for 8 flats and about `0.37` for large `n`. In our forest the first tree saw 94 different flats out of 150.

> **Diagram:** `ml09-bagging` — Three Samples, Three Trees, One Average. Eight flats → three bootstrap samples → three one-split trees → 1410, 905 and 1317 EUR for a 70 m2 flat → average 1211.

Bagging works for any model, not only trees: `BaggingClassifier` and `BaggingRegressor` wrap the model you give them. It helps most with models that overfit, such as fully grown trees.

#### Random Features: Making the Trees Disagree

Bagged trees still look alike. If `area_m2` is by far the best question, almost every tree asks it first. So the forest adds a second source of chance: at **each split**, the tree draws a few features at random and picks the best question among those only. The parameter is `max_features`.

1. **Classifier default:** `max_features="sqrt"`. With 5 features that is 2 per split.
2. **Regressor default:** `max_features=1.0`, meaning all features. A default regression forest is plain bagged trees.
3. **Lower value:** trees differ more, but each tree alone gets weaker.
4. **One exception:** if the drawn features offer no valid split, the search goes on to further features.

> **Diagram:** `ml09-feature-subset` — Each Split Chooses From Its Own Short List. Five features → random draw of two → best question among the two → a different tree shape.

```python
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

for k in [1, 3, 5]:
    forest = RandomForestRegressor(max_features=k, random_state=0).fit(X_train, y_train)
    preds = np.array([tree.predict(X_test.values) for tree in forest.estimators_])
    # How alike are the errors of two trees? Average over all pairs.
    corr = np.corrcoef(preds - y_test.values)[np.triu_indices(100, 1)].mean()
    one = np.mean([root_mean_squared_error(y_test, p) for p in preds])
    all_100 = root_mean_squared_error(y_test, forest.predict(X_test))
    print(k, "alike", round(corr, 2), "one tree", round(one), "forest", round(all_100))
# 1 alike 0.33 one tree 243 forest 142
# 3 alike 0.42 one tree 156 forest 100
# 5 alike 0.53 one tree 139 forest 101
```

One feature per split gives very different but very weak trees. Three is about as good as five here. Choose `max_features` with validation data, not by habit ([topic 15](#15-cv-and-tuning)).

#### Why Averaging Helps: Errors Must Differ

The "wisdom of the crowd" needs people who make **different** mistakes. Take voters who are each right 70% of the time and err independently. A majority of 3 is right 78.4% of the time, a majority of 25 about 98.3%. If all 25 copy one another, the crowd stays at 70%.

The same holds for numbers. **Variance** means how much a prediction jumps when the training data changes. Say each tree's error has spread `σ` and any two errors have correlation `ρ` (0 = unrelated, 1 = identical). Then:

```text
spread of the average of n trees = σ × √(ρ + (1 − ρ) / n)

σ = 100 EUR          n = 1    n = 10    n = 100    n → ∞
ρ = 0   (unrelated)    100        32         10        0
ρ = 0.5 (related)      100        74         71       71
```

> **Diagram:** `ml09-variance` — Shared Mistakes Set a Floor No Number of Trees Can Pass. Number of trees → spread of the average, for unrelated errors and for errors with correlation 0.5.

1. **More trees** shrink only the part `(1 − ρ) / n`.
2. **Random rows and features** lower `ρ`, the part that more trees cannot remove.
3. **Averaging does not fix bias.** If every tree prices balconies too low, the forest does too. That is why the trees are grown deep.

#### The Options That Matter

1. `n_estimators` (default 100): more trees are better, until the score stops moving. More trees do not cause overfitting. Time and memory grow with each one.
2. `max_features`: see above.
3. `max_depth=None` and `min_samples_leaf=1` (defaults): trees grow fully. Raise `min_samples_leaf` to get a smaller, smoother model.
4. `n_jobs` (default `None`, meaning 1 core): `-1` uses all cores for fitting and predicting. The speed-up is usually less than the number of cores.
5. `oob_score` (default `False`): scores each training row using only the trees that never saw it. These left-out rows are called **out of bag** (OOB). It needs `bootstrap=True`, the default.
6. `random_state`: fix it, or every run gives a slightly different forest.

```python
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

for n in [1, 10, 100, 300]:
    forest = RandomForestRegressor(n_estimators=n, n_jobs=-1, random_state=0).fit(X_train, y_train)
    print(n, "trees: test RMSE", round(root_mean_squared_error(y_test, forest.predict(X_test))))
# 1 trees: test RMSE 134
# 10 trees: test RMSE 109
# 100 trees: test RMSE 101
# 300 trees: test RMSE 99

forest = RandomForestRegressor(oob_score=True, random_state=0).fit(X_train, y_train)
# For a regressor, the OOB score is R² (1.0 would be perfect).
print("OOB", round(forest.oob_score_, 3))  # OOB 0.924
print("test", round(forest.score(X_test, y_test), 3))  # test 0.912
```

> **Warning**
>
> With few trees, some rows are never out of bag. With `n_estimators=25` on this data, scikit-learn warns "Some inputs do not have OOB scores". Do not trust that score; use more trees.

Since scikit-learn 1.10 the forests can also split on categories directly, with `categorical_features`. It works for binary classification and single-output regression, with up to 255 categories. [Topic 29](#29-forests-in-depth) goes deeper into forests.

#### Which Features Matter, and Why to Be Careful

After fitting, `feature_importances_` holds one number per feature. The numbers are positive and add up to 1. Each says how much that feature's splits reduced **impurity** (how mixed a node is), averaged over the trees.

1. **It is measured on the training data.** A feature the forest used to memorise looks useful.
2. **It favours features with many different values.** A number with hundreds of values offers many places to split. A yes/no column offers one.
3. **Check with shuffling.** `permutation_importance` shuffles one column of test data and measures how much the score drops ([topic 45](#45-interpretation)).

We added a column `random_id` of shuffled numbers to 1000 flats. It cannot predict anything, yet it ranks second.

> **Diagram:** `ml09-importance` — A Random Column Beats Real Features in the Built-in Ranking. Six features → built-in importance on training data → `random_id` at 0.208, above area, age, rooms and balcony.

#### A Preview of Boosting

A forest builds its trees side by side. **Boosting** builds them one after another. Each new small tree learns what the trees so far still get wrong, and adds a small correction.

1. **Forest:** deep trees, independent, averaged. Trees can be built in parallel.
2. **Boosting:** shallow trees, in sequence, added up. Too many rounds can overfit.

> **Diagram:** `ml09-boosting` — A Forest Averages Side by Side, Boosting Corrects in a Chain. Forest: data → independent trees → average. Boosting: tree 1 → remaining error → tree 2 → remaining error → tree 3 → sum.

```python
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

model = GradientBoostingRegressor(random_state=0).fit(X_train, y_train)
# staged_predict gives the prediction after 1, 2, 3 ... trees.
stages = list(model.staged_predict(X_test))
for n in [1, 10, 30, 100]:
    print(n, "trees: test RMSE", round(root_mean_squared_error(y_test, stages[n - 1])))
# 1 trees: test RMSE 314
# 10 trees: test RMSE 160
# 30 trees: test RMSE 95
# 100 trees: test RMSE 97
```

One boosted tree is useless alone (314 EUR). Thirty of them beat the forest. After that the error creeps up again. [Topic 30](#30-gradient-boosting) covers boosting properly.

> **Analogy** 🎬
>
> **Picture it — a panel of valuers**
>
> Lena asks a hundred valuers what her flat should rent for. Each has seen a different pile of past contracts, and each may only ask about a few facts at a time. She takes the average. Track two things in your head: how good one valuer is, and how much their mistakes overlap.

> **Interactive animation:** `ml09-forest-vote`

#### When to Use It & How to Approach Problems with It

1. **A table of rows and columns, numbers and coded categories.** A forest is a strong first model with little preparation and no scaling.
2. **A single tree that overfits.** Replace it with a forest before tuning it for hours.
3. **Recipe.** Split the data. Fit with defaults and `random_state`. Compare with a simple baseline. Tune `min_samples_leaf` and `max_features`. Add trees until the score is flat.
4. **Need one readable rule?** Use one shallow tree instead.
5. **Need to predict beyond the training range?** A forest averages training targets, so it cannot predict a rent above the highest one it saw. Use a [linear model](#4-linear-regression).
6. **Need the smallest or fastest model?** Try boosting or a linear model.

- **Strength — Good with little effort.** The defaults usually give a sensible score.
- **Strength — A built-in check.** The OOB score estimates quality on unseen rows without a separate validation set.
- **Weakness — Hard to read.** A hundred deep trees are not an explanation.
- **Weakness — Big and slower to answer.** Every prediction walks through every tree.

> **Key idea**
>
> Average many strong but different trees. Random rows and random features make them different, and different errors partly cancel.

> **Tip**
>
> For a first try, raise nothing but `n_jobs=-1` and set `oob_score=True`. You get speed and a quality estimate at once.

> **Interview**
>
> "Why not just train 100 trees on the same data?" They would be almost identical, so the average would be one tree. Explain the two sources of randomness and what each does to the correlation.

### Questions

1. Bag three tiny trees by hand

```text
Use the eight flats in SMALL, only area and rent. Three bootstrap samples (flat numbers 0-7):
  A: 0 1 3 4 6 6 7 7
  B: 1 2 2 2 3 3 6 6
  C: 0 0 4 4 5 6 6 6
Fit a one-split tree on each and estimate the rent of a 70 m2 flat.
```

#### 1. Split, Average, Compare **1211 EUR, not 930**

Picture three valuers, each with a different pile of contracts. A one-split tree tries every area threshold and keeps the one with the smallest squared error. Each side predicts its mean rent. Then average the three answers.

```python
# Approach: fit a one-split tree on each bootstrap sample, then average.
area = [30, 45, 50, 62, 70, 85, 100, 120]
rent = [700, 780, 950, 900, 1150, 1100, 1500, 1450]
samples = {"A": [0, 1, 3, 4, 6, 6, 7, 7], "B": [1, 2, 2, 2, 3, 3, 6, 6], "C": [0, 0, 4, 4, 5, 6, 6, 6]}


def stump(rows):
    values = sorted({area[i] for i in rows})
    best = None
    for low, high in zip(values, values[1:]):
        t = (low + high) / 2
        sides = [[rent[i] for i in rows if area[i] <= t], [rent[i] for i in rows if area[i] > t]]
        means = [sum(s) / len(s) for s in sides]
        sse = sum((r - m) ** 2 for s, m in zip(sides, means) for r in s)
        if best is None or sse < best[0]:
            best = (sse, t, means)
    return best[1], best[2]


answers = []
for name, rows in samples.items():
    t, (left, right) = stump(rows)
    answers.append(left if 70 <= t else right)
    print(name, "split at", t, "-> 70 m2:", round(answers[-1]))
# A split at 66.0 -> 70 m2: 1410
# B split at 81.0 -> 70 m2: 905
# C split at 50.0 -> 70 m2: 1317
print("bagged:", round(sum(answers) / 3))  # bagged: 1211
t, (left, right) = stump(range(8))
print("one tree on all flats:", round(left if 70 <= t else right))  # one tree on all flats: 930
# Trade-off: three models to fit and store instead of one.
```

```javascript
// Approach: fit a one-split tree on each bootstrap sample, then average.
const area = [30, 45, 50, 62, 70, 85, 100, 120];
const rent = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const samples = { A: [0, 1, 3, 4, 6, 6, 7, 7], B: [1, 2, 2, 2, 3, 3, 6, 6], C: [0, 0, 4, 4, 5, 6, 6, 6] };
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;

function stump(rows) {
    const values = [...new Set(rows.map((i) => area[i]))].sort((a, b) => a - b);
    let best = null;
    for (let k = 0; k + 1 < values.length; k++) {
        const t = (values[k] + values[k + 1]) / 2;
        const side = (low) => rows.filter((i) => (area[i] <= t) === low).map((i) => rent[i]);
        const sides = [side(true), side(false)];
        const means = sides.map(mean);
        const sse = sides.reduce((sum, s, j) => sum + s.reduce((a, r) => a + (r - means[j]) ** 2, 0), 0);
        if (!best || sse < best.sse) best = { sse, t, means };
    }
    return best;
}

const predict = ({ t, means }, x) => means[x <= t ? 0 : 1];
const answers = Object.entries(samples).map(([name, rows]) => {
    const tree = stump(rows);
    const value = predict(tree, 70);
    console.log(name, "split at", tree.t, "-> 70 m2:", Math.round(value));
    return value;
});
// A split at 66 -> 70 m2: 1410
// B split at 81 -> 70 m2: 905
// C split at 50 -> 70 m2: 1317
console.log("bagged:", Math.round(mean(answers))); // bagged: 1211
const single = stump([0, 1, 2, 3, 4, 5, 6, 7]);
console.log("one tree on all flats:", Math.round(predict(single, 70))); // one tree on all flats: 930
// Trade-off: three models to fit and store instead of one.
```

The real flat of 70 m2 in `SMALL` rents for 1150 EUR. Bagging lands closer here. One flat proves nothing by itself; the gain shows on average over many flats.

> **Interactive animation:** `ml09-q1-stumps`

2. The forest is 100% right. Can Omar promise that?

```text
Mia fits a forest to predict "rented within 7 days". Her script prints accuracy 1.0 on the
training flats. Omar wants to put "always right" on the website. What do you tell him?
```

#### 1. Score the Training Flats **Tests memory only**

This is the trap. Deep trees remember the rows they learned from, and about 63% of the trees learned from any given row. Their votes carry the row's own answer back to you.

```python
# Approach: score the forest on the rows it was fitted on.
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

forest = RandomForestClassifier(random_state=0).fit(X_train, y_train)
print(forest.score(X_train, y_train))  # 1.0
# Trade-off: free to compute, and it says nothing about new flats.
```

#### 2. OOB, Test Set and a Baseline **About 65% right**

Ask how the forest does on flats it never saw. OOB answers this from the training data. The test set answers it again. Then compare with the laziest rule: always say "not rented".

```python
# Approach: judge on unseen rows and against a rule that ignores the features.
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

forest = RandomForestClassifier(oob_score=True, random_state=0).fit(X_train, y_train)
print("OOB ", round(forest.oob_score_, 2))  # OOB  0.65
print("test", forest.score(X_test, y_test))  # test 0.66
print("always no", round(1 - y_test.mean(), 2))  # always no 0.64

# The first training flat: all trees against only the trees that never saw it.
print(y_train.iloc[0], round(forest.predict_proba(X_train.iloc[[0]])[0, 1], 2))  # 1 0.75
print(round(forest.oob_decision_function_[0, 1], 2))  # 0.24
# Trade-off: OOB uses only some of the trees per row, so it needs enough trees.
```

Tell Omar: about two in three, barely better than always saying "no". The test set has only 50 flats, so even that number is rough. Better features or more data are needed before any promise. [Topic 12](#12-classification-metrics) shows better measures than accuracy.

> **Interactive animation:** `ml09-q2-oob`

3. A column of random numbers looks important

```text
Omar asks which facts decide whether a flat is rented fast. As a check, Mia adds random_id,
a column of shuffled numbers, to 1000 flats. What does the forest report?
```

#### 1. Trust the Built-in Ranking **Random ranks second**

Recognise the warning sign: a feature with a different value on every row. It offers endless split points, so deep trees use it to separate single flats.

```python
# Approach: read feature_importances_ after fitting.
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats(n=1000)
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]].copy()
X["random_id"] = np.random.default_rng(0).permutation(1000)
y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

forest = RandomForestClassifier(random_state=0).fit(X_train, y_train)
for name, value in sorted(zip(X.columns, forest.feature_importances_), key=lambda p: -p[1]):
    print(f"{name:12s}{value:.3f}")
# distance_km 0.339
# random_id   0.208
# area_m2     0.181
# age_years   0.172
# rooms       0.071
# has_balcony 0.029
# Cost: free after fitting, but biased toward columns with many values.
```

#### 2. Shuffle Columns on Test Data **Distance stands out**

Picture breaking one column and watching the score. If nothing gets worse, the model did not need it on new data.

```python
# Approach: permutation importance, measured on rows the forest never saw.
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats(n=1000)
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]].copy()
X["random_id"] = np.random.default_rng(0).permutation(1000)
y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

forest = RandomForestClassifier(random_state=0).fit(X_train, y_train)
result = permutation_importance(forest, X_test, y_test, n_repeats=30, random_state=0)
for name, value in sorted(zip(X.columns, result.importances_mean), key=lambda p: -p[1]):
    print(f"{name:12s}{value:.3f}")
# distance_km 0.187
# age_years   0.053
# area_m2     0.041
# has_balcony 0.026
# random_id   0.019
# rooms       0.016
# Cost: many extra predictions (6 columns × 30 shuffles).
```

The numbers are drops in accuracy, so they do not add up to 1. `random_id` falls from second place to near the bottom. Small values such as 0.019 are noise: treat them as "no clear effect". Importance describes this model, not the cause of fast rentals.

<a id="10-overfitting"></a>

## 10. Overfitting, Underfitting & the Bias–Variance Trade-off

### Theory

- **Goal** `Low error on new data` <!-- great -->
- **Underfit** `High on train and test` <!-- bad -->
- **Overfit** `Low on train, high on test` <!-- bad -->
- **Nestly noise floor** `about 60 EUR` <!-- ok -->

A model is only useful if it works on flats it has never seen. **Overfitting** means the model learned the training flats too closely, including their random luck. **Underfitting** means the model is too simple to learn even the real pattern. Both give poor predictions on new flats, for opposite reasons.

1. **Training error** is the error on the rows the model learned from. It tells you how well the model remembers.
2. **Test error** is the error on rows it did not see. It estimates how well the model will do in real use.
3. **The gap** is test error minus training error. A large gap points to overfitting.
4. **Model complexity** is how many different shapes a model can take. A deeper tree or a smaller `k` means more complexity.
5. **Training error usually falls** as complexity grows. Test error usually falls, reaches a low point and then rises again.
6. **Some error is noise.** Two identical flats can have different rents. No model can predict that difference.

In this topic the error is the **RMSE** (root mean squared error): square each miss, average the squares, take the square root. It is in euros, and lower is better. [Topic 11](#11-regression-metrics) compares it with other measures.

#### Training Error and Test Error

Here is a [decision tree](#8-decision-trees) on 150 training flats and 50 test flats, at three depths. The **depth** is the largest number of questions the tree may ask before it answers.

```python
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeRegressor
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

for depth in [1, 4, None]:  # None means: keep splitting as long as possible
    tree = DecisionTreeRegressor(max_depth=depth, random_state=42).fit(X_train, y_train)
    train = root_mean_squared_error(y_train, tree.predict(X_train))
    test = root_mean_squared_error(y_test, tree.predict(X_test))
    print(depth, tree.get_n_leaves(), round(train, 1), round(test, 1))
# 1 2 199.1 199.4
# 4 16 80.7 106.9
# None 140 0.0 134.0
```

Read the three rows like this:

1. **Depth 1 underfits.** It has 2 leaves, so it can only say two different rents. Both errors are about 199 EUR.
2. **Depth 4 is a fair balance.** The test error drops to 106.9 EUR.
3. **No limit overfits.** It builds 140 leaves for 150 flats. It remembers single flats: training error 0.0, test error 134.0.

`max_depth=None` is the default of `DecisionTreeRegressor`. An unlimited tree is therefore what you get if you change nothing.

#### The Complexity Curve: Tree Depth and k

Plot both errors against complexity and you get the **complexity curve**. On the left both errors are high (underfit). On the right the training error goes to zero while the test error stays high (overfit).

> **Diagram:** `ml10-depth-curve` — Deeper Trees Keep Improving on Training Flats Only. Depth goes from 1 to 10: training RMSE falls from 199 to 2 EUR, test RMSE is lowest near 107 at depth 4 and 5, and is 133 at depth 10.

The same picture appears with [k-nearest neighbours](#7-knn). Here the direction is reversed: a **small** `k` is the complex model.

```python
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

for k in [1, 3, 15, 150]:
    # Scale first, so that no column dominates the distance.
    knn = make_pipeline(StandardScaler(), KNeighborsRegressor(n_neighbors=k)).fit(X_train, y_train)
    train = root_mean_squared_error(y_train, knn.predict(X_train))
    test = root_mean_squared_error(y_test, knn.predict(X_test))
    print(k, round(train, 1), round(test, 1))
# 1 0.0 172.8
# 3 93.8 127.9
# 15 133.4 148.9
# 150 345.4 343.8
```

1. **k = 1** copies the closest flat. Each training flat is its own closest flat, so the training error is 0.
2. **k = 3** averages three flats. The luck of single flats partly cancels.
3. **k = 150** averages all training flats. Every flat gets the same rent: the most extreme underfit.

> **Diagram:** `ml10-knn-k` — In kNN a Smaller k Means a More Complex Model. Read from k = 150 on the left to k = 1 on the right: the training error falls to 0, the test error is lowest at k = 3.

#### Bias, Variance and Noise

Imagine that Mia could collect many different sets of 150 flats and train one model on each. For one new flat she would then get many predictions. Two things can be wrong with them.

1. **Bias** is how far the *average* prediction is from the fair rent. A model that is too simple misses in the same direction again and again.
2. **Variance** is how much the predictions *differ from each other*. A model that follows single flats changes a lot when the flats change.
3. **Noise** is how much real rents differ from the fair rent. It belongs to the data, not to the model.

For squared error the three parts add up:

```text
expected squared error = bias² + variance + noise
```

With real data you see only one training set and never the fair rent. Nestly is made up, so we know the hidden rule and can measure all three.

```python
import numpy as np
from sklearn.tree import DecisionTreeRegressor
from nestly import load_flats

cols = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]
new = load_flats(500, seed=999)
# The hidden rule of nestly.py: the rent without any luck.
fair = (450 + 10 * new.area_m2 - 25 * new.distance_km - 2 * new.age_years
        + 60 * new.has_balcony + 40 * (new.heating == "district")).to_numpy()
train_sets = [load_flats(150, seed=100 + i) for i in range(200)]

for depth in [1, 4, None]:
    preds = np.array([DecisionTreeRegressor(max_depth=depth, random_state=0)
                      .fit(t[cols], t.rent_eur).predict(new[cols]) for t in train_sets])
    bias2 = ((preds.mean(axis=0) - fair) ** 2).mean()
    variance = preds.var(axis=0).mean()
    error = ((preds - new.rent_eur.to_numpy()) ** 2).mean()
    print(depth, round(bias2), round(variance), round(error))
# 1 29228 9905 42367
# 4 2999 6686 13331
# None 1428 8545 13619
```

1. **Depth 1** has a huge bias² (29228). The model cannot express the pattern.
2. **Depth 4** removes most of the bias and has the lowest total of the three.
3. **No limit** has even less bias, but its variance goes up to 8545. The total gets worse.

The noise part here is about 3500 (the true value is 60² = 3600). The three parts add up to the total to within about 1.5%, because 500 flats are a sample. Note that variance does not always rise smoothly: at depth 1 it is high because the single split point jumps between training sets.

> **Diagram:** `ml10-bias-variance` — Depth Trades Bias for Variance, and Noise Stays. For trees of depth 1, 4 and unlimited: bias² falls from 29228 to 1428, variance goes 9905, 6686, 8545, noise stays about 3500.

#### The Noise Floor

The hidden rent rule adds random noise with a standard deviation of 60 EUR. Even a model that knew the rule perfectly would miss by about that much.

```python
import numpy as np
from nestly import load_flats

new = load_flats(500, seed=999)
fair = (450 + 10 * new.area_m2 - 25 * new.distance_km - 2 * new.age_years
        + 60 * new.has_balcony + 40 * (new.heating == "district"))
print(round(float(np.sqrt(((new.rent_eur - fair) ** 2).mean())), 1))  # 59.0
```

1. **Stop at the floor.** No model can have an RMSE on new flats far below 60 EUR.
2. **A score below the floor is a warning sign.** On a large test set it usually means the model saw the answers.
3. **Only new information lowers the floor.** A column such as "floor number" could explain part of what now looks like luck.

#### Three Cures: More Data, a Simpler Model, Regularisation

First find out which problem you have. Then pick the cure.

1. **More training data** lowers variance. It does little against bias: a straight line stays straight with a million flats.
2. **A simpler model** lowers variance but can add bias. For a tree set `max_depth`, `min_samples_leaf` (default 1) or `ccp_alpha`, which prunes branches ([topic 28](#28-tree-internals)). For kNN raise `n_neighbors` (default 5).
3. **Regularisation** keeps the model class but punishes extreme weights. In `Ridge`, a larger `alpha` (default 1.0) means a stronger pull towards zero. Too much of it underfits: see [topic 20](#20-regularisation).
4. **Averaging many models** also lowers variance, as in a [random forest](#9-random-forests).
5. **Against underfitting** do the opposite: a deeper tree, a smaller `k`, less regularisation, or better columns.

The `min_samples_leaf` setting says that every leaf must keep at least that many training flats.

```python
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeRegressor
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

for leaf in [1, 5, 40]:
    tree = DecisionTreeRegressor(min_samples_leaf=leaf, random_state=42).fit(X_train, y_train)
    train = root_mean_squared_error(y_train, tree.predict(X_train))
    test = root_mean_squared_error(y_test, tree.predict(X_test))
    print(leaf, round(train, 1), round(test, 1))
# 1 0.0 134.0
# 5 75.8 98.2
# 40 159.5 137.6
```

A leaf size of 5 helps. A leaf size of 40 is too strict and underfits.

More data helps the model that overfits. Averaged over 30 training sets and measured on 2000 new flats, the unlimited tree goes from 165 EUR error at 25 flats to 96 EUR at 3200. [Linear regression](#4-linear-regression) has 71 EUR at 25 flats and 63 EUR at 3200, because its shape matches the hidden rule.

> **Diagram:** `ml10-more-data` — More Data Helps the Tree, but the Right Shape Helps More. From 25 to 3200 training flats the tree's test RMSE falls from 165 to 96 EUR and the line's from 71 to 63 EUR, close to the 60 EUR floor.

Very large neural networks can break the simple U-shape: making them even bigger can lower the test error again (**double descent**, see [topic 54](#54-training-deep-networks)). For the models in this unit, the U-shape is the picture to use.

> **Analogy** 🎬
>
> **Picture it — a student and last year's exam**
>
> One student reads only the chapter titles: she fails old and new questions alike (underfit). Another learns every old answer by heart: perfect on the old exam, lost on the new one (overfit). The third learns the method and does well on both.
>
> Track two numbers in your head: the score on the old paper and the score on a new one.

> **Interactive animation:** `ml10-depth-fit`

#### When to Use It & How to Approach Problems with It

Check for under- and overfitting every time you train a model. Use these shapes to recognise the case:

1. **Both errors high and close together.** Underfit. Make the model more flexible or add useful columns.
2. **Training error very low, test error much higher.** Overfit. Restrain the model, add data or average models.
3. **Both errors near the noise floor.** Stop tuning. Only new information can help.
4. **Test error far below training error, or below the floor.** Suspect a lucky small test set or a leak ([topic 39](#39-leakage-pitfalls)).

The recipe:

1. Compute a **baseline**, such as always predicting the mean rent.
2. Print the training error and the error on held-out flats side by side.
3. Change one complexity setting across a range of values.
4. Choose on a **validation set**, a part of the training data held back for choosing. [Topic 15](#15-cv-and-tuning) does this better with cross-validation.
5. Use the test set once, at the end.

- **Strength — Two numbers give a diagnosis.** Training and held-out error tell you which way to move.
- **Strength — Works for any model.** The same check applies to trees, kNN, lines and networks.
- **Weakness — Small test sets are noisy.** With 50 flats, a few unusual rents move the score a lot.
- **Weakness — The three parts are hidden in real data.** You can compute bias and variance exactly only when you know the true rule.

> **Key idea**
>
> Judge a model on data it did not learn from. The best complexity is the one with the lowest error there, not the one with the lowest training error.

> **Warning**
>
> Do not pick `max_depth` or `k` by looking at the test error. The test set then helped to choose the model, and its score becomes too optimistic. The curves above show test error to explain the idea, not to choose.

> **Tip**
>
> Before tuning, fit a plain linear model and a mean baseline. On Nestly the mean gives about 344 EUR and the line about 70 EUR. A complex model must beat both to earn its place.

> **Interview**
>
> "What happens to bias and variance when you add data, deepen a tree or raise k?" More data mainly lowers variance. A deeper tree lowers bias and usually raises variance. A larger k raises bias and lowers variance.

### Questions

1. The model has zero error. Is it ready to ship?

```text
Omar sees this line in a report: "Decision tree, rent RMSE: 0.0 EUR".
Is that good news? How should Mia choose the tree depth?
```

#### 1. Report the Training Error **Wrong: only memory**

The score is computed on the same flats the tree learned from. An unlimited tree can give almost every flat its own leaf, so it repeats their rents. An error of 0 on data with 60 EUR of noise is a sign of memory, not of skill.

```python
# Approach: fit and score on the same rows (the mistake).
from sklearn.metrics import root_mean_squared_error
from sklearn.tree import DecisionTreeRegressor
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rent_eur"]
tree = DecisionTreeRegressor(random_state=42).fit(X, y)
print(round(root_mean_squared_error(y, tree.predict(X)), 1))  # 0.0
# Trade-off: fast, and says nothing about new flats.
```

#### 2. Choose the Depth on a Validation Set **Depth 5, honest**

Hold back the test flats first. Split the training flats again, into 112 to fit and 38 to compare depths. Refit the winner on all 150 training flats and only then open the test set.

```python
# Approach: fit on one part, choose on a second, report on a third.
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeRegressor
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)
X_fit, X_val, y_fit, y_val = train_test_split(X_train, y_train, test_size=0.25, random_state=42)

scores = {}
for depth in [1, 2, 3, 4, 5, 6, 8]:
    tree = DecisionTreeRegressor(max_depth=depth, random_state=42).fit(X_fit, y_fit)
    scores[depth] = round(float(root_mean_squared_error(y_val, tree.predict(X_val))), 1)
print(scores)  # {1: 225.5, 2: 159.8, 3: 131.6, 4: 127.2, 5: 115.3, 6: 132.5, 8: 131.4}
best = min(scores, key=scores.get)
final = DecisionTreeRegressor(max_depth=best, random_state=42).fit(X_train, y_train)
print(best, round(root_mean_squared_error(y_test, final.predict(X_test)), 1))  # 5 106.9
# Trade-off: honest, but 38 validation flats give a jumpy curve.
```

The honest report is "about 107 EUR on new flats", not 0. That is still well above the 60 EUR floor, so a better model may exist.

> **Interactive animation:** `ml10-q1-zero-error`

2. Split one flat's error into bias, variance and noise

```text
A flat has a fair rent of 1095 EUR. Five training sets gave these predictions:
  depth 1 tree:    894, 780, 783, 773, 905
  unlimited tree:  970, 990, 1120, 960, 1080
The noise standard deviation is 60 EUR. Which tree do you expect to miss by less?
```

#### 1. Average and Spread by Hand **281 vs 113 EUR**

Average the five predictions. The distance from 1095 is the bias. The average squared distance from that mean is the variance. Add bias², variance and 60², then take the square root.

```python
# Approach: apply error = bias² + variance + noise to one flat.
fair, noise = 1095, 60 ** 2
for name, preds in [("depth 1", [894, 780, 783, 773, 905]), ("unlimited", [970, 990, 1120, 960, 1080])]:
    mean = sum(preds) / len(preds)
    bias = mean - fair
    variance = sum((p - mean) ** 2 for p in preds) / len(preds)
    total = bias ** 2 + variance + noise
    print(name, round(mean), round(bias), round(variance), round(total ** 0.5, 1))
# depth 1 827 -268 3527 281.0
# unlimited 1024 -71 4104 112.9
# Cost: a few sums. Five sets are far too few for a precise variance.
```

```javascript
// Approach: apply error = bias² + variance + noise to one flat.
const fair = 1095, noise = 60 ** 2;
const trees = { "depth 1": [894, 780, 783, 773, 905], unlimited: [970, 990, 1120, 960, 1080] };
for (const [name, preds] of Object.entries(trees)) {
    const mean = preds.reduce((s, p) => s + p, 0) / preds.length;
    const bias = mean - fair;
    const variance = preds.reduce((s, p) => s + (p - mean) ** 2, 0) / preds.length;
    const total = bias ** 2 + variance + noise;
    console.log(name, Math.round(mean), Math.round(bias), Math.round(variance), Math.sqrt(total).toFixed(1));
}
// depth 1 827 -268 3527 281.0
// unlimited 1024 -71 4104 112.9
// Cost: a few sums. Five sets are far too few for a precise variance.
```

The unlimited tree varies a bit more, but the depth 1 tree is wrong by 268 EUR on average. Here bias decides.

> **Interactive animation:** `ml10-q2-by-hand`

3. Omar offers to buy more listings. Will that help?

```text
Mia has 200 flats. She can use an unlimited tree or linear regression.
More listings cost money. For which model is it worth it?
```

#### 1. Draw a Learning Curve **Error vs data size**

A **learning curve** trains on growing numbers of rows and scores each model. `learning_curve` uses **cross-validation**: it repeats the fit 5 times, each time scoring on a different fifth of the data ([topic 15](#15-cv-and-tuning)). Look at the gap and at the slope at the right end.

```python
# Approach: score each training size on held-out rows.
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, learning_curve
from sklearn.tree import DecisionTreeRegressor
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
cv = KFold(n_splits=5, shuffle=True, random_state=42)

for model in [DecisionTreeRegressor(random_state=42), LinearRegression()]:
    sizes, train, valid = learning_curve(model, X, flats["rent_eur"], train_sizes=[20, 40, 80, 160], cv=cv,
                                         scoring="neg_root_mean_squared_error", shuffle=True, random_state=42)
    print(type(model).__name__, sizes.tolist())
    # Scores are negated errors, so flip the sign.
    print((-train.mean(axis=1) + 0.0).round().tolist())
    print((-valid.mean(axis=1)).round().tolist())
# DecisionTreeRegressor [20, 40, 80, 160]
# [0.0, 0.0, 0.0, 0.0]
# [161.0, 161.0, 137.0, 128.0]
# LinearRegression [20, 40, 80, 160]
# [66.0, 68.0, 69.0, 71.0]
# [96.0, 85.0, 76.0, 74.0]
# Cost: sizes × folds fits, here 4 × 5 = 20 per model.
```

#### 2. Decide From the Gap **Buy only for variance**

No code is needed for the decision. Read the curve and answer three questions.

1. **Is there a wide gap that is still closing?** The tree has a gap of 128 EUR and its error still falls. More flats will help it.
2. **Have the two lines almost met?** The line has 71 against 74 EUR. More flats can gain only a little.
3. **Is the error near the floor?** The line is within about 15 EUR of 60. Spend the money on new columns instead, or not at all.

Mia should use the linear model and decline the offer. The tree would need far more data and in the averaged run above was still at 96 EUR with 3200 flats.

<a id="11-regression-metrics"></a>

## 11. Evaluating Regression: MAE, RMSE & R²

### Theory

- **Unit of MAE and RMSE** `The target's: EUR` <!-- great -->
- **Best R²** `1.0, and it can go below 0` <!-- ok -->
- **Always compare with** `A model that guesses the mean` <!-- good -->

A **regression metric** turns all the misses of a model into one number. Nestly needs it to answer Omar's question: "How wrong is the rent estimate, usually?" It also needs it to choose between two models.

Every metric starts from the **residual**, the real value minus the predicted value. The flat of 70 m² rents for 1150 EUR and the line from [topic 4](#4-linear-regression) predicts 1064, so the residual is +86. A positive residual means the guess was too low. A negative one means it was too high.

1. **Score on flats the model has not seen.** Use the test set from [topic 3](#3-data-and-splits). [Topic 10](#10-overfitting) shows why training scores flatter.
2. **Remove the sign before averaging.** Misses of +100 and −100 average to 0, which looks perfect. So each miss is made positive (absolute value) or squared.
3. **Errors are lower-is-better. R² is higher-is-better.**
4. **A number needs a unit and a baseline.** "MAE 58 EUR, against 292 EUR for guessing the mean" says something. "MAE 58" does not.

#### MAE, MSE, RMSE and Median Absolute Error

1. **MAE** (mean absolute error) is the average size of a miss. Each euro counts the same.
2. **MSE** (mean squared error) is the average of the squared misses. Its unit is EUR², which nobody can picture.
3. **RMSE** (root mean squared error) is the square root of MSE. It is back in EUR, and large misses weigh more in it.
4. **Median absolute error** is the middle miss after sorting. Half the misses are smaller and half are larger. A few disasters barely move it.

The eight flats of `SMALL`, with predictions rounded to whole euros:

```text
area m2    30    45    50    62    70    85   100   120
rent      700   780   950   900  1150  1100  1500  1450
predicted 695   833   880   990  1064  1202  1340  1524
residual   +5   -53   +70   -90   +86  -102  +160   -74

MAE    = (5+53+70+90+86+102+160+74) / 8 = 640 / 8   =   80.00 EUR
MSE    = (25+2809+4900+8100+7396+10404+25600+5476) / 8
       = 64710 / 8                                  = 8088.75 EUR²
RMSE   = √8088.75                                   =   89.94 EUR
median = sorted 5 53 70 74 86 90 102 160 → (74+86)/2 =  80.00 EUR
```

> **Diagram:** `ml11-residuals` — Each Residual Is a Vertical Gap to the Line. Real rent → minus predicted rent → one signed gap per flat.

#### Which Error Hurts More

Squaring changes what counts. A miss of 40 EUR adds 1600 to the squared total. A miss of 320 EUR is 8 times as large but adds 102400, which is 64 times as much.

```python
import numpy as np
from sklearn.metrics import mean_absolute_error, median_absolute_error, root_mean_squared_error

real = np.full(8, 1000)
# seven misses of 40 EUR, then one last miss that grows
for last in (40, 320, 640):
    pred = real - np.array([40] * 7 + [last])
    print(last, mean_absolute_error(real, pred), round(root_mean_squared_error(real, pred), 1),
          median_absolute_error(real, pred))
# 40 40.0 40.0 40.0
# 320 75.0 119.2 40.0
# 640 115.0 229.3 40.0
```

1. **RMSE is never below MAE.** They are equal only when all misses have the same size. A wide gap between them says that a few misses are much larger than the rest.
2. **Use RMSE** when one big miss is worse than several small ones. A rent that is 640 EUR off loses a landlord.
3. **Use MAE** when the cost grows in a straight line: 200 EUR off is twice as bad as 100 EUR off.
4. **Add the median** to describe the typical flat. Never report it alone, because it hides the disasters. `max_error` reports the single worst miss.

> **Diagram:** `ml11-big-miss` — One Big Miss Moves RMSE Much More Than MAE. Last miss 40 → 320 → 640, while MAE, RMSE and median are read off.

The choice also links to training. If you must give one number for every flat, the **mean** rent gives the lowest squared error, and the **median** rent gives the lowest absolute error. Add one penthouse at 4000 EUR to the eight rents:

```text
one guess for all nine flats     MAE      RMSE
median rent  1100 EUR           530.0    1001.1
mean rent    1392 EUR           616.3     957.5
```

`LinearRegression` trains on squared error, as in [topic 5](#5-gradient-descent). [Topic 21](#21-glm-robust) shows models that train on absolute error.

#### R² and the Baseline

**R²** asks: how much better is the model than always guessing the mean? It divides the model's squared error by the squared error of that lazy guess:

```text
R² = 1 − (sum of squared residuals) / (sum of squared distances from the mean)

model:     64710     (the eight residuals above)
mean line: 600787.5  (every flat guessed as 1066.25)
R² = 1 − 64710 / 600787.5 = 0.892
```

1. **1.0** means no error at all.
2. **0.0** means no better than the mean of the flats being scored.
3. **Below 0** means worse than that mean. There is no lower limit, despite the "²" in the name.
4. **It has no unit.** It is not "percent correct". An R² of 0.89 means the squared error is 89% smaller than the mean guess gives.

> **Diagram:** `ml11-r2-baseline` — R² Compares Two Piles of Squared Error. Mean guess 600787.5 → line 64710 → R² 0.892.

`DummyRegressor` is the lazy guess as a model. It ignores the features and predicts the mean of the **training** rents. Always score it next to your model.

```python
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

for name, model in [("dummy", DummyRegressor()), ("linear", LinearRegression())]:
    pred = model.fit(X_train, y_train).predict(X_test)
    print(name, f"MAE {mean_absolute_error(y_test, pred):.1f}",
          f"RMSE {root_mean_squared_error(y_test, pred):.1f}", f"R2 {r2_score(y_test, pred):.3f}")
# dummy MAE 291.7 RMSE 343.8 R2 -0.024
# linear MAE 58.0 RMSE 70.4 R2 0.957
```

The dummy scores −0.024, not 0. Its guess is the training mean, and the test flats have a slightly different mean. The linear model is off by 58 EUR on a typical flat.

1. **`model.score(X, y)` returns R²** for scikit-learn regressors. It does not return an error in EUR.
2. **Argument order matters.** Write `r2_score(y_true, y_pred)`. MAE and RMSE give the same value when swapped, but R² does not.
3. **R² depends on the data you score.** Its bottom line is the spread of those rents. Do not compare R² across different groups of flats.
4. **A constant target breaks the formula,** because the bottom line is 0. By default `r2_score` then returns 1.0 for perfect guesses and 0.0 otherwise.

#### MAPE, the Percentage Error

**MAPE** (mean absolute percentage error) divides each miss by the real value, then averages. On the eight flats it is 7.2%. scikit-learn returns it as a fraction: `0.072`, not `7.2`.

```python
from sklearn.metrics import mean_absolute_percentage_error as mape

# the same 1000 EUR miss, in two directions
print(round(mape([500], [1500]), 2), round(mape([1500], [500]), 2))  # 2.0 0.67
# three monthly extra charges, one of them really 0 EUR
print(f"{mape([100, 200, 0], [110, 190, 20]):.1e}")  # 3.0e+16
```

1. **It misleads near zero.** A real value of 0 makes scikit-learn divide by a tiny number. One flat with no extra charge produces `3.0e+16`.
2. **It is lopsided.** A guess that is too low (and not negative) costs at most 100%. A guess that is too high has no limit. So MAPE favours low guesses: if a flat is equally likely to rent for 500 or 1500 EUR, the guess with the lowest MAPE is 500.
3. **Use it** when all real values are far from zero and "10% off" means the same for a cheap and a dear flat.

#### Reading a Residual Plot

One number cannot show **where** a model is wrong. A **residual plot** puts the predicted value on the horizontal axis and the residual on the vertical axis, one dot per flat. `PredictionErrorDisplay.from_predictions(y_test, pred)` draws it.

1. **A flat, even cloud around 0** is what you want. Nothing obvious is left to learn.
2. **A bend** (above 0, then below, then above) says the model has the wrong shape.
3. **A funnel** (wider to one side) says the misses grow with the price.
4. **A trend against a column the model did not use** says that column should be added.

> **Diagram:** `ml11-residual-shapes` — Look at the Shape of the Residuals. Left: even cloud, leave it. Middle: trend with distance, add the column. Right: funnel, misses grow with price.

The same idea works without a picture. Fit on area only, then average the test residuals by distance:

```python
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
train, test = train_test_split(flats, test_size=0.25, random_state=42)
model = LinearRegression().fit(train[["area_m2"]], train["rent_eur"])
residual = test["rent_eur"] - model.predict(test[["area_m2"]])

for low, high in [(0, 3), (3, 7), (7, 13)]:
    group = residual[(test["distance_km"] >= low) & (test["distance_km"] < high)]
    print(f"{low}-{high} km: {len(group)} flats, mean residual {group.mean():.0f} EUR")
# 0-3 km: 12 flats, mean residual 111 EUR
# 3-7 km: 22 flats, mean residual -10 EUR
# 7-13 km: 16 flats, mean residual -99 EUR
```

Central flats are guessed about 111 EUR too low, far ones about 99 EUR too high. The model needs the distance.

> **Analogy** 🎬
>
> **Picture it — arrows on a target**
>
> Each arrow misses the centre by some distance. MAE is the average distance. RMSE lets one wild arrow count for much more. The median is the middle arrow of the sorted row.
>
> R² compares you with a lazy archer who aims at the same average spot every time. A residual plot is the target itself: arrows that all land low and left show a fault you can fix.

> **Interactive animation:** `ml11-r2-build`

#### When to Use It & How to Approach Problems with It

1. **"How wrong are we, in money?"** Report MAE in EUR, next to the dummy's MAE.
2. **"A big miss is a disaster."** Choose by RMSE, and look at `max_error` too.
3. **"A few odd rows spoil the average."** Show the median error beside MAE, then check those rows.
4. **"Cheap and dear items must count by percentage."** Use MAPE, after checking that no real value is near zero.
5. **"Is this model any good at all?"** Compare with `DummyRegressor`. R² says the same in one number.
6. **The recipe.** Pick the metric before training. Score the dummy. Score the model on the test set. Report in the target's unit. Read the residuals.

A yes-or-no target needs other scores: see [topic 12](#12-classification-metrics).

- **Strength — MAE and RMSE speak the business unit.** Omar understands "about 58 EUR off" at once.
- **Strength — R² gives a quick scale.** It shows at once whether a model beats guessing the mean.
- **Weakness — One number hides the pattern.** Two models with the same MAE can fail on different flats.
- **Weakness — R² and MAPE can mislead.** R² moves with the spread of the data, and MAPE explodes near zero.

> **Key idea**
>
> Every metric summarises the residuals in its own way. Choose the one whose penalty matches the cost of a miss, report it in the target's unit, and compare it with the mean guess.

> **Warning**
>
> A negative R² is not a bug in the library. The model is worse than a flat guess. Check for swapped arguments, rows out of order, different units, or test data unlike the training data.

> **Tip**
>
> Print MAE and RMSE together. If RMSE is far above MAE, sort the test rows by absolute residual and read the worst five.

> **Interview**
>
> "Your R² is 0.95. Is the model good?" Ask: on which data, compared with what, and how large is the error in real units? Then ask what one bad miss costs.

### Questions

1. Score the eight-flat line by hand, then with the library

```text
Flats:      SMALL, eight flats, area and rent
Model:      rent = 419.0 + 9.21 × area, predictions rounded to whole euros
Find:       MAE, RMSE and R²
```

#### 1. From the Definitions **RMSE 90 EUR**

Write down the residuals first. MAE averages their sizes. RMSE squares, averages, then takes the root. R² needs one more total: the squared distances of the real rents from their mean.

```python
# Approach: residuals first, then every metric from them
rent = [700, 780, 950, 900, 1150, 1100, 1500, 1450]
pred = [695, 833, 880, 990, 1064, 1202, 1340, 1524]

res = [y - p for y, p in zip(rent, pred)]
n = len(rent)
mae = sum(abs(r) for r in res) / n
sse = sum(r * r for r in res)
mean = sum(rent) / n
sst = sum((y - mean) ** 2 for y in rent)

print(res)  # [5, -53, 70, -90, 86, -102, 160, -74]
print(mae, sse, sst)  # 80.0 64710 600787.5
print(f"RMSE {(sse / n) ** 0.5:.2f}  R2 {1 - sse / sst:.3f}")  # RMSE 89.94 R2 0.892
# Cost: one pass over the rows
```

```javascript
// Approach: residuals first, then every metric from them
const rent = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const pred = [695, 833, 880, 990, 1064, 1202, 1340, 1524];

const res = rent.map((y, i) => y - pred[i]);
const n = rent.length;
const sum = (a) => a.reduce((s, v) => s + v, 0);
const mae = sum(res.map(Math.abs)) / n;
const sse = sum(res.map((r) => r * r));
const mean = sum(rent) / n;
const sst = sum(rent.map((y) => (y - mean) ** 2));

console.log(`[${res.join(", ")}]`);  // [5, -53, 70, -90, 86, -102, 160, -74]
console.log(mae, sse, sst);  // 80 64710 600787.5
console.log(`RMSE ${Math.sqrt(sse / n).toFixed(2)}  R2 ${(1 - sse / sst).toFixed(3)}`);  // RMSE 89.94 R2 0.892
// Cost: one pass over the rows
```

#### 2. With sklearn.metrics **Same numbers**

Each function takes the real values first. Use `root_mean_squared_error` for RMSE. The old `squared=False` argument of `mean_squared_error` is not used any more.

```python
# Approach: one function per metric, real values first
from sklearn.metrics import mean_absolute_error, mean_absolute_percentage_error, median_absolute_error
from sklearn.metrics import r2_score, root_mean_squared_error
from nestly import SMALL

y = SMALL["rent_eur"]
pred = (419.0 + 9.21 * SMALL["area_m2"]).round()

print(mean_absolute_error(y, pred), median_absolute_error(y, pred))  # 80.0 80.0
print(f"{root_mean_squared_error(y, pred):.2f} {r2_score(y, pred):.3f}")  # 89.94 0.892
print(f"MAPE {mean_absolute_percentage_error(y, pred):.1%}")  # MAPE 7.2%
# Trade-off: short and tested, but these are training flats, so the scores are optimistic
```

> **Interactive animation:** `ml11-q1-by-hand`

2. Two models disagree: which one should Nestly ship?

```text
Test:    eight flats
Model A: misses every flat by 60 EUR
Model B: misses seven flats by 20 EUR and one flat by 300 EUR
Ask:     which is better?
```

#### 1. Rank by MAE **B looks better**

MAE adds up the euros. B collects 440 EUR of misses and A collects 480, so B wins. The median agrees even more strongly, 20 against 60. This is right if a 300 EUR miss costs only as much as fifteen 20 EUR misses.

```python
# Approach: compare the average and the middle size of the misses
from sklearn.metrics import mean_absolute_error, median_absolute_error

real = [1000] * 8
a = [940] * 8
b = [980] * 7 + [700]

for name, pred in [("A", a), ("B", b)]:
    print(name, mean_absolute_error(real, pred), median_absolute_error(real, pred))
# A 60.0 60.0
# B 55.0 20.0
# Trade-off: describes the usual flat well, plays down the one disaster
```

#### 2. Rank by RMSE **A looks better**

Squaring makes the 300 EUR miss dominate B. Its RMSE jumps to 108, while A stays at 60. Choose this view if a landlord who gets a rent 300 EUR too low will leave Nestly. Neither metric is "the true one": the cost of a miss decides, so agree on it with Omar before testing.

```python
# Approach: square the misses so that the large one counts heavily
from sklearn.metrics import max_error, root_mean_squared_error

real = [1000] * 8
a = [940] * 8
b = [980] * 7 + [700]

for name, pred in [("A", a), ("B", b)]:
    print(name, round(root_mean_squared_error(real, pred), 1), max_error(real, pred))
# A 60.0 60.0
# B 107.7 300.0
# Trade-off: protects against disasters, but one bad data row can decide the ranking
```

> **Interactive animation:** `ml11-q2-two-models`

3. R² fell from 0.96 to 0.67 on mid-size flats: did the model get worse?

```text
Mia scores the same linear model twice:
  all 50 test flats           R² 0.957
  only flats of 70 to 99 m2   R² 0.665
Omar: "The model is broken for normal flats!"
```

#### 1. Read R² Alone **Wrong alarm**

It is tempting to treat R² as a mark out of 1 and compare the two. But each R² has its own baseline: the spread of the rents in that group. Flats of similar size have similar rents, so the mean guess is already much closer. There is less left to explain.

#### 2. Compare Errors in EUR **MAE 56 vs 58**

Look at the error in money for both groups, and at the spread of the real rents. The miss is about the same. Only the spread shrank.

```python
# Approach: same model, two groups, error and spread side by side
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
cols = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]
train, test = train_test_split(flats, test_size=0.25, random_state=42)
model = LinearRegression().fit(train[cols], train["rent_eur"])
mid = test[(test["area_m2"] >= 70) & (test["area_m2"] < 100)]

for name, group in [("all", test), ("70-99 m2", mid)]:
    y, pred = group["rent_eur"], model.predict(group[cols])
    print(f"{name}: n={len(y)} MAE {mean_absolute_error(y, pred):.0f} "
          f"spread {y.std(ddof=0):.0f} R2 {r2_score(y, pred):.3f}")
# all: n=50 MAE 58 spread 340 R2 0.957
# 70-99 m2: n=17 MAE 56 spread 121 R2 0.665
# Trade-off: MAE compares groups fairly here, but 17 flats is a small sample
```

> **Interactive animation:** `ml11-q3-spread`

<a id="12-classification-metrics"></a>

## 12. Evaluating Classification: Confusion Matrix, Precision, Recall & F1

### Theory

- **Counts** `TP · FP · FN · TN` <!-- great -->
- **Main scores** `precision · recall · F1` <!-- good -->
- **Accuracy on rare classes** `Can hide total failure` <!-- bad -->

A **classification metric** is a number that says how good the yes/no answers of a model are. One number is rarely enough, because a model can be wrong in two different ways. Nestly has both: its scam filter can miss a scam, or block an honest landlord.

1. **Pick the positive class.** It is the thing you look for, labelled `1`: "scam", or "rented within 7 days".
2. **True or false** says whether the model was right. **Positive or negative** says what the model answered.
3. **Every row lands in exactly one of four boxes.** So `TP + FP + FN + TN` is the number of rows.
4. **Measure on rows the model did not learn from.** See [topic 3](#3-data-and-splits).

#### Why Accuracy Misleads

**Accuracy** is the share of answers that are correct. It is what `score()` returns for most classifiers. When one class is rare, the common class decides almost the whole number.

```text
Example 1: 1000 listings, 10 of them scams (made-up counts)
  a "filter" that always says "genuine"
  correct answers  990 of 1000  ->  accuracy 99%
  scams caught       0 of   10  ->  it does nothing
```

> **Diagram:** `ml12-accuracy-trap` — A Filter That Catches Nothing Still Scores 99%. 1000 listings → always "genuine" → 990 right, all 10 scams missed.

So first compute a **baseline**: the score of a model that ignores the features. `DummyClassifier` always answers with the most common class of the training data. About 37% of Nestly flats rent within 7 days, so "slow" for every flat is already right 64% of the time on the test set.

```python
from sklearn.dummy import DummyClassifier
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X, y = flats[["area_m2", "distance_km", "rent_eur"]], flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

# the baseline never looks at X: it always predicts the common class
dummy = DummyClassifier().fit(X_train, y_train)
print(dummy.score(X_test, y_test))  # 0.64
print(int(dummy.predict(X_test).sum()), "of", int(y_test.sum()))  # 0 of 18
```

#### The Confusion Matrix

The **confusion matrix** is a 2 × 2 table of counts. It crosses the truth with the answer of the model.

1. **TP, true positive.** The flat rented fast and the model said "fast".
2. **FP, false positive.** The model said "fast", but the flat was slow. A false alarm.
3. **FN, false negative.** The model said "slow", but the flat rented fast. A miss.
4. **TN, true negative.** The flat was slow and the model said "slow".
5. **In scikit-learn, rows are the truth and columns are the answers**, both in sorted label order. For labels `0, 1` the layout is `[[TN, FP], [FN, TP]]`. Some books and Wikipedia turn the axes round, so check before you read a matrix.

The model below is the logistic regression of [topic 6](#6-logistic-regression), with scaled features. Its 50 test flats give TP 9, FP 0, FN 9 and TN 32.

> **Diagram:** `ml12-matrix` — The 50 Test Flats Fall into Four Boxes. Rows are the truth, columns the answers; precision reads down a column, recall along a row.

```python
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
cols = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony", "rent_eur"]
X, y = flats[cols], flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
model = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_train, y_train)
pred = model.predict(X_test)

print(confusion_matrix(y_test, pred))
# [[32  0]
#  [ 9  9]]
print(classification_report(y_test, pred, target_names=["slow", "fast"]))
#               precision    recall  f1-score   support
#         slow       0.78      1.00      0.88        32
#         fast       1.00      0.50      0.67        18
#     accuracy                           0.82        50
#    macro avg       0.89      0.75      0.77        50
# weighted avg       0.86      0.82      0.80        50
```

#### Precision, Recall and F1

1. **Precision** `= TP / (TP + FP)`. When the model says "fast", how often is it right? Here `9 / 9 = 1.00`.
2. **Recall** `= TP / (TP + FN)`. Of the flats that did rent fast, how many did it find? Here `9 / 18 = 0.50`.
3. **F1** `= 2 × precision × recall / (precision + recall)`. It is the harmonic mean, which stays close to the smaller value. Here `2 × 1.00 × 0.50 / 1.50 = 0.67`.
4. **One weak side drags F1 down.** With precision 1.00 and recall 0.11, the plain average says 0.56. F1 says 0.20.
5. **F1 ignores TN.** It suits problems where the positive class is the one you care about.

In the report above, `support` is the number of true rows per class. `macro avg` is the plain mean over the classes. `weighted avg` weights each class by its support, so a rare class counts for little. `precision_score`, `recall_score` and `f1_score` return one number for class `1`.

If the model never says "yes", precision is `0 / 0`. scikit-learn then returns 0 and warns; the parameter `zero_division` sets the value you want. To weigh recall more than precision, use `fbeta_score` with `beta=2`; `beta=0.5` favours precision.

#### Moving the Threshold

The model does not really answer yes or no. `predict_proba` gives a probability, and `predict` says "yes" when it is above 0.5. That cut is the **decision threshold**, and you may move it.

```text
Example 2: the same model, the same 50 test flats
  threshold   TP   FP   FN   precision   recall     F1
     0.7       2    0   16        1.00     0.11   0.20
     0.5       9    0    9        1.00     0.50   0.67
     0.4      13    5    5        0.72     0.72   0.72
     0.3      15   11    3        0.58     0.83   0.68
     0.2      18   17    0        0.51     1.00   0.68
```

1. **Lower threshold:** more "yes" answers. Recall goes up or stays; precision usually falls.
2. **Higher threshold:** fewer "yes" answers. Precision usually rises; recall falls or stays.
3. **The model does not change.** Only the decision made from its probabilities changes.

> **Diagram:** `ml12-threshold` — Lowering the Threshold Trades Precision for Recall. Threshold 0.7 → 0.2: recall climbs from 0.11 to 1.00 while precision falls from 1.00 to 0.51.

> **Interactive animation:** `ml12-threshold-slide`

Choose the threshold on training folds, never on the test set. `cross_val_predict` gives every training flat a probability from a model that did not see it ([topic 15](#15-cv-and-tuning) explains folds).

```python
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.model_selection import FixedThresholdClassifier, cross_val_predict, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
cols = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony", "rent_eur"]
X, y = flats[cols], flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
base = make_pipeline(StandardScaler(), LogisticRegression())

proba = cross_val_predict(base, X_train, y_train, cv=5, method="predict_proba")[:, 1]
scores = {t: f1_score(y_train, proba >= t) for t in [0.3, 0.4, 0.5, 0.6]}
best = max(scores, key=scores.get)
print(best, round(scores[best], 2))  # 0.4 0.73
# wrap the model so that predict() uses the chosen threshold
final = FixedThresholdClassifier(base, threshold=best).fit(X_train, y_train)
print(round(f1_score(y_test, final.predict(X_test)), 2))  # 0.72
```

`TunedThresholdClassifierCV` does this search for you. By default it maximises balanced accuracy (the mean of the recalls of both classes) with 5 folds, so set `scoring` to the metric you want. [Topic 43](#43-calibration-thresholds) goes further.

#### ROC AUC: Ranking Quality

The **ROC curve** tries every threshold and plots the **true positive rate** (recall) against the **false positive rate** `FP / (FP + TN)`. **ROC AUC** is the area under that curve. It measures ranking: take one fast flat and one slow flat at random, and ask how often the fast one gets the higher score. Our test set has `18 × 32 = 576` such pairs, and 510 are in the right order: `510 / 576 = 0.885`. A score of 0.5 is random order and 1.0 is perfect. Pass probabilities, `roc_auc_score(y_test, model.predict_proba(X_test)[:, 1])`, not the 0/1 answers. AUC does not tell you which threshold to use. For rare classes, also look at precision and recall ([topic 42](#42-metrics-in-depth)).

> **Diagram:** `ml12-roc` — The ROC Curve Holds Every Threshold at Once. Each step is one threshold; the area under the curve is 0.885.

#### Choosing the Metric from the Cost of Mistakes

Ask what each mistake costs before you look at any score.

1. **A missed scam (FN) is expensive** when a renter pays a deposit to a thief. Watch recall.
2. **A blocked honest landlord (FP) is expensive** when the landlord leaves Nestly. Watch precision.
3. **Both matter and you have no prices:** use F1.
4. **You have prices:** add them up, `cost = FN × price_FN + FP × price_FP`, and pick the lowest.

> **Diagram:** `ml12-cost` — Prices, Not Accuracy, Choose the Scam Filter. Filter A misses 4 scams, filter B blocks 40 honest listings; at 900 and 60 EUR, B is cheaper.

> **Analogy** 🎬
>
> **Picture it — a fishing net**
>
> You want the tuna (positives) and not the boots (negatives). Recall is the share of all tuna in the lake that ends up in your net. Precision is the share of the net's content that is tuna.
>
> A finer net (lower threshold) catches more tuna and also more boots. Keep two counts in your head: what got away (FN) and what you dragged in by mistake (FP).

#### When to Use It & How to Approach Problems with It

1. **Any yes/no prediction:** print the confusion matrix first, then pick scores.
2. **A rare positive** (scam, fraud, fault): compare with `DummyClassifier`, then report precision and recall.
3. **A limited team checks the alarms:** precision matters, because each false alarm uses their time.
4. **A miss is dangerous:** fix the recall you need, then get the best precision you can at that recall.
5. **A ranked list** ("show the riskiest listings first"): use ROC AUC to compare models.
6. **Recipe:** name the positive class → price both mistakes → choose the metric → compare with the baseline → set the threshold on training folds → report once on the test set.

- **Strength — Shows the kind of mistake.** Four counts say whether you miss things or raise false alarms.
- **Strength — Works for any classifier.** It needs only the true labels and the answers.
- **Weakness — Depends on the threshold.** Precision, recall and F1 change when you move it.
- **Weakness — Small counts are noisy.** With 18 positives, one flat moves recall by about 0.06.

> **Key idea**
>
> Every answer is a TP, FP, FN or TN. Precision, recall and F1 are different ratios of these counts, so choose the ratio that matches the costly mistake.

> **Warning**
>
> A high accuracy proves little on its own. Compare it with the share of the common class, and read the recall of the rare class.

> **Tip**
>
> Pass `labels` and `target_names` to make reports readable, and `output_dict=True` to get the numbers as a dictionary.

> **Interview**
>
> "Your fraud model has 99% accuracy. Are you happy?" Ask for the share of fraud, the confusion matrix, and the cost of each mistake.

### Questions

1. Count precision, recall and F1 by hand

```text
Ten flats. 1 = rented within 7 days.
truth  1 1 1 1 0 0 0 0 0 0
model  1 1 1 0 1 1 0 0 0 0
Fill in TP, FP, FN, TN, then compute accuracy, precision, recall and F1.
```

#### 1. Count the Four Boxes **One pass, four counters**

Walk along the pairs and add one to the matching box. Then each score is a short ratio. Check that the four counts add up to 10.

```python
# Approach: compare each truth with its answer and count the four cases
truth = [1, 1, 1, 1, 0, 0, 0, 0, 0, 0]
model = [1, 1, 1, 0, 1, 1, 0, 0, 0, 0]
pairs = list(zip(truth, model))
tp, fp = pairs.count((1, 1)), pairs.count((0, 1))
fn, tn = pairs.count((1, 0)), pairs.count((0, 0))
precision, recall = tp / (tp + fp), tp / (tp + fn)
f1 = 2 * precision * recall / (precision + recall)
print(tp, fp, fn, tn)  # 3 2 1 4
print((tp + tn) / 10, precision, recall, round(f1, 3))  # 0.7 0.6 0.75 0.667
# Cost: one pass over the rows
```

```javascript
// Approach: the same four counters in plain JavaScript
const truth = [1, 1, 1, 1, 0, 0, 0, 0, 0, 0];
const model = [1, 1, 1, 0, 1, 1, 0, 0, 0, 0];
const count = (t, m) => truth.filter((v, i) => v === t && model[i] === m).length;
const [tp, fp, fn, tn] = [count(1, 1), count(0, 1), count(1, 0), count(0, 0)];
const precision = tp / (tp + fp), recall = tp / (tp + fn);
const f1 = (2 * precision * recall) / (precision + recall);
console.log(tp, fp, fn, tn);  // 3 2 1 4
console.log((tp + tn) / 10, precision, recall, f1.toFixed(3));  // 0.7 0.6 0.75 0.667
// Cost: one pass over the rows per counter
```

#### 2. Ask the Library **Mind the ravel order**

`confusion_matrix(...).ravel()` returns the counts as `tn, fp, fn, tp`, not as `tp` first. Unpack them in that order.

```python
# Approach: let scikit-learn count and divide
from sklearn.metrics import confusion_matrix, f1_score, precision_score, recall_score

truth = [1, 1, 1, 1, 0, 0, 0, 0, 0, 0]
model = [1, 1, 1, 0, 1, 1, 0, 0, 0, 0]
tn, fp, fn, tp = confusion_matrix(truth, model).ravel().tolist()
print(tn, fp, fn, tp)  # 4 2 1 3
print(precision_score(truth, model), recall_score(truth, model))  # 0.6 0.75
print(round(f1_score(truth, model), 3))  # 0.667
# Trade-off: less code, but you must know the layout of the matrix
```

> **Interactive animation:** `ml12-q1-count`

2. The scam filter scores 99% accuracy. Ship it?

```text
Omar tested a new filter on 1000 listings, of which 10 are scams.
It reports 99% accuracy. He wants to release it on Friday.
```

#### 1. Trust the Accuracy **Misleading**

99% sounds excellent, and this check would pass the filter. It never asks how rare the scams are, or what an empty filter would score.

```python
# Approach: one score, no baseline
from sklearn.metrics import accuracy_score

truth = [1] * 10 + [0] * 990
filter_says = [0] * 1000  # what the filter in fact does
print(accuracy_score(truth, filter_says))  # 0.99
# Trade-off: fast to read, but hides that no scam is found
```

#### 2. Read the Matrix and the Recall **Catches 0 of 10**

Ask for the four counts. The right column is empty: the filter never says "scam". Recall is 0, so it must not ship. `balanced_accuracy_score` averages the recall of both classes and gives 0.5, the value of pure guessing.

```python
# Approach: confusion matrix, recall of the rare class, balanced accuracy
from sklearn.metrics import balanced_accuracy_score, confusion_matrix, precision_score, recall_score

truth = [1] * 10 + [0] * 990
filter_says = [0] * 1000
print(confusion_matrix(truth, filter_says))
# [[990   0]
#  [ 10   0]]
print(recall_score(truth, filter_says))  # 0.0
# zero_division=0 states the value for 0 / 0 and silences the warning
print(precision_score(truth, filter_says, zero_division=0))  # 0.0
print(balanced_accuracy_score(truth, filter_says))  # 0.5
# Cost: the same predictions, three more lines
```

> **Interactive animation:** `ml12-q2-accuracy`

3. Which scam filter should Nestly ship?

```text
Both ran on the same 1000 listings with 10 scams (made-up counts).
Filter A: TP 6, FP  5, FN 4, TN 985
Filter B: TP 9, FP 40, FN 1, TN 950
Assumed prices: a missed scam 900 EUR, a blocked honest listing 60 EUR.
```

#### 1. Take the Higher F1 **A wins, costs ignored**

F1 gives precision and recall equal weight. It knows nothing about euros, so it can prefer the filter that loses more money.

```python
# Approach: compare accuracy and F1
for name, tp, fp, fn, tn in [("A", 6, 5, 4, 985), ("B", 9, 40, 1, 950)]:
    accuracy = (tp + tn) / 1000
    f1 = 2 * tp / (2 * tp + fp + fn)  # the same F1, written with counts
    print(name, accuracy, round(f1, 2))
# A 0.991 0.57
# B 0.959 0.31
# Trade-off: no prices needed, but every mistake counts alike
```

#### 2. Price Each Mistake **B saves 600 EUR**

Multiply each kind of mistake by its price. B wins although its accuracy and F1 are worse. Then test how much the answer depends on the prices: if a blocked listing costs more than about 77 EUR, A wins.

```python
# Approach: total cost per filter, under two prices for a blocked honest listing
for price_fp in [60, 150]:
    cost_a = 4 * 900 + 5 * price_fp
    cost_b = 1 * 900 + 40 * price_fp
    print(price_fp, cost_a, cost_b)
# 60 3900 3300
# 150 4350 6900
print(round((4 * 900 - 1 * 900) / (40 - 5)))  # 77
# Trade-off: the best choice, but only as good as the two prices
```

```javascript
// Approach: the same price list in plain JavaScript
for (const priceFp of [60, 150]) {
    const costA = 4 * 900 + 5 * priceFp;
    const costB = 1 * 900 + 40 * priceFp;
    console.log(priceFp, costA, costB);
}
// 60 3900 3300
// 150 4350 6900
console.log(Math.round((4 * 900 - 1 * 900) / (40 - 5)));  // 77
// Trade-off: the best choice, but only as good as the two prices
```

<a id="unit-3"></a>

## Unit 3 — Doing It Properly

Clean the data, join every step into one pipeline, test on several splits and tune the settings. Then a first look at learning without labels.

---

<a id="13-preprocessing"></a>

## 13. Preprocessing: Scaling, Encoding & Missing Values

### Theory

- **Input** `Raw columns with units, words and holes` <!-- bad -->
- **Output** `A full table of comparable numbers` <!-- great -->
- **Golden rule** `fit on train, transform train and test` <!-- good -->

**Preprocessing** means changing the raw columns before a model sees them. A Nestly flat has a rent in the thousands, a distance in single digits, a heating type written as a word, and sometimes an empty age. Most models cannot use that as it is.

In scikit-learn the tools for this are called **transformers**. Each one has two moves. `fit` reads the training data and remembers something, such as a mean. `transform` uses what was remembered to change any table.

1. **Scale numbers** so that no column wins only because its unit gives big values.
2. **Encode words** as numbers, because most models only accept numbers.
3. **Fill holes** (missing values), unless your model can handle them itself.
4. **Learn from the training set only.** The test set plays the part of flats you have never seen ([topic 3](#3-data-and-splits)).

#### Scaling: One Ruler for Every Column

A [k-nearest neighbours](#7-knn) model measures the distance between two flats by squaring and adding the differences. A difference of 20 m² then counts far more than a difference of 4 km, only because of the units.

1. **`StandardScaler`** computes `z = (x − mean) / std`. The result has mean 0 and standard deviation 1. It says "how many standard deviations above or below average".
2. **`std` here divides by `n`**, not by `n − 1` (the same as `np.std`).
3. **`MinMaxScaler`** computes `(x − min) / (max − min)`. The training values end up from 0 to 1. `feature_range` changes those two ends.

```text
Example 1: the eight areas in SMALL, scaled by hand
  areas: 30 45 50 62 70 85 100 120
  mean = 562 / 8 = 70.25      std = 28.09      min = 30      max = 120

  area 45   standard: (45 - 70.25) / 28.09 = -0.90    min-max: (45 - 30) / 90 = 0.167
  area 120  standard: (120 - 70.25) / 28.09 = 1.77    min-max: (120 - 30) / 90 = 1.000
```

> **Diagram:** `ml13-neighbour-flip` — Scaling Changes Which Flat Is the Nearest. Flat 3 `(50 m², 1 km)` → raw: flat 2 is nearer → standardised: flat 1 is nearer.

```python
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from nestly import SMALL

area = SMALL[["area_m2"]]
standard = StandardScaler().fit(area)
minmax = MinMaxScaler().fit(area)
print(standard.mean_.round(2), standard.scale_.round(2))  # [70.25] [28.09]
print(standard.transform(area).ravel().round(2))
# [-1.43 -0.9  -0.72 -0.29 -0.01  0.53  1.06  1.77]
print(minmax.transform(area).ravel().round(3))
# [0.    0.167 0.222 0.356 0.444 0.611 0.778 1.   ]
```

Both are straight-line changes. The order of the flats stays the same, and so does the shape of the column. They differ in what they promise.

1. **Min-max has fixed ends for training data only.** A new flat of 150 m² becomes `(150 − 30) / 90 = 1.33`. `clip=True` cuts it back to 1.0, but hides that the flat is unusual.
2. **Outliers squeeze the others.** With one 400 m² flat in the training set, the 70 m² flat moves from 0.444 to about 0.108. The mean and std also move. For many outliers use `RobustScaler`.
3. **Sparse data** (mostly zeros) should not be centred, because the zeros would disappear. Use `MaxAbsScaler`, or `StandardScaler(with_mean=False)`.

> **Diagram:** `ml13-two-scalers` — Two Rulers for the Same Areas. Area in m² → StandardScaler puts 0 at the mean; MinMaxScaler puts 0 at the smallest flat.

#### Which Models Need Scaling

Ask one question: does the model compare or add up sizes across columns?

1. **Scale for distance and kernel models:** k-nearest neighbours, [k-Means](#16-kmeans), support vector machines.
2. **Scale for models trained by gradient steps:** [gradient descent](#5-gradient-descent), SGD, neural networks.
3. **Scale when there is a penalty on the weights:** Ridge, Lasso and `LogisticRegression` (penalised by default). A column with large values needs only a small weight, so it is penalised less.
4. **Scale before [PCA](#17-pca)**, which follows the columns that vary most.
5. **Not needed for trees:** [decision trees](#8-decision-trees), [random forests](#9-random-forests) and boosted trees ask "is rent below 950?". Changing the unit moves the threshold with it, apart from rounding at exact ties.
6. **Not needed for plain least squares:** `LinearRegression` changes its weights to match the unit, so predictions stay the same.

```python
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from nestly import load_flats

flats = load_flats()
X = flats[["rent_eur", "area_m2", "distance_km", "has_balcony"]]
y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
for scaler in [None, StandardScaler(), MinMaxScaler()]:
    a, b = X_train, X_test
    if scaler is not None:
        a, b = scaler.fit_transform(X_train), scaler.transform(X_test)
    score = KNeighborsClassifier(5).fit(a, y_train).score(b, y_test)
    print(type(scaler).__name__, score)
# NoneType 0.48
# StandardScaler 0.7
# MinMaxScaler 0.68
```

Raw rent spreads over hundreds of euros, so it decides almost every distance. Scaling is not a magic gain, though. With other columns it can leave a score unchanged or even lower it, when the large column was also the most useful one. Measure it.

#### Encoding Words as Numbers

1. **`OneHotEncoder`** makes one 0/1 column per category. `gas` becomes `district=0, electric=0, gas=1`. Use it when the categories have no order.
2. **`OrdinalEncoder`** makes one column of codes `0, 1, 2…`. Use it when the order is real, and state that order in `categories`. By default it sorts alphabetically.
3. **Unknown categories** raise an error by default. `handle_unknown="ignore"` gives all zeros instead. For `OrdinalEncoder` use `handle_unknown="use_encoded_value"` with `unknown_value=-1`.
4. **`drop="first"`** removes one column per feature, because the last one can be worked out from the others. Unpenalised linear regression can need this. Leave it off for penalised models: dropping breaks the symmetry between categories.
5. **Rare categories** can share one column with `min_frequency` or `max_categories`. Then `handle_unknown="infrequent_if_exist"` sends new ones there too, if such a column exists.
6. **The output is sparse by default.** Only the non-zero cells are stored, which saves memory with many categories. Pass `sparse_output=False` for an ordinary array.

> **Diagram:** `ml13-one-hot` — One-Hot Encoding Gives Each Heating Type a Column. `heating` → three 0/1 columns; a new type gives three zeros.

```python
import pandas as pd
from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder

flats = pd.DataFrame({"heating": ["gas", "district", "electric", "gas"],
                      "condition": ["good", "needs work", "renovated", "good"]})
onehot = OneHotEncoder(sparse_output=False).fit(flats[["heating"]])
print(onehot.get_feature_names_out())  # ['heating_district' 'heating_electric' 'heating_gas']
print(onehot.transform(flats[["heating"]])[0])  # [0. 0. 1.]

# Alphabetical order puts "good" before "needs work": wrong for this column.
print(OrdinalEncoder().fit_transform(flats[["condition"]]).ravel())  # [0. 1. 2. 0.]
order = [["needs work", "good", "renovated"]]
print(OrdinalEncoder(categories=order).fit_transform(flats[["condition"]]).ravel())  # [1. 0. 2. 1.]
```

#### Filling the Holes

In `load_flats(missing=True)` some ages and heating types are unknown (`NaN`). Dropping those rows loses information and can bias the model. **Imputing** means filling each hole with a sensible value. `SimpleImputer` works one column at a time.

1. **`strategy="mean"`** (the default) uses the column average. Numbers only.
2. **`strategy="median"`** uses the middle value. A few extreme values barely move it. Numbers only.
3. **`strategy="most_frequent"`** uses the commonest value. Works with words too. On a tie it takes the smallest.
4. **`strategy="constant"`** writes your `fill_value`, for example `"unknown"`. Without one it writes 0 for numbers and `"missing_value"` for text.
5. **`add_indicator=True`** adds a 0/1 column that says "this was a hole". The fact that a value is missing can itself help to predict.

```text
Example 2: ages 3, 8, 8, ?, 49, ?     known values: 3 8 8 49
  mean           68 / 4 = 17       (pulled up by the 49)
  median         (8 + 8) / 2 = 8
  most_frequent  8
  constant       whatever you choose, for example -1
```

> **Diagram:** `ml13-impute-flag` — Fill the Hole and Remember That It Was One. Ages with holes → median 8 goes in → a second column marks the filled rows.

```python
import numpy as np
from sklearn.impute import SimpleImputer

age = np.array([[3], [8], [8], [np.nan], [49], [np.nan]])
for strategy in ["mean", "median", "most_frequent"]:
    print(strategy, SimpleImputer(strategy=strategy).fit(age).statistics_)
# mean [17.]
# median [8.]
# most_frequent [8.]
filled = SimpleImputer(strategy="median", add_indicator=True).fit_transform(age)
print(filled[:, 0])  # [ 3.  8.  8.  8. 49.  8.]
print(filled[:, 1])  # [0. 0. 0. 1. 0. 1.]
```

1. **The flag column is decided at `fit`.** A column with no holes in training gets no flag, even if holes appear later.
2. **A column that is completely empty at `fit`** is removed from the output, unless `keep_empty_features=True`.
3. **Some models accept `NaN` directly**, for example trees, random forests and `HistGradientBoostingClassifier`. k-nearest neighbours raises an error. Smarter imputers come in [topic 35](#35-imputation).

#### Fit on Train, Transform Both

A scaler, an encoder and an imputer all **learn** something: means, category lists, fill values. That learning is part of the model.

1. **Split first.** Then call `fit` or `fit_transform` on the training set only.
2. **Call `transform` on the test set** and on every new flat, with the same fitted object.
3. **Fitting on all the data is leakage.** The test flats shape the numbers the model learns from, so the test score can look better than real life.
4. **Fitting again on new data is a different bug.** The same flat gets a different number than in training.
5. **Do not do this by hand for long.** A [pipeline](#14-pipelines) makes the right calls in the right order.

> **Diagram:** `ml13-fit-train-only` — The Scaler Learns from Training Flats and Is Reused Everywhere. Train → `fit` → stored mean and std → `transform` train, test and new flats.

```python
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

X = load_flats()[["area_m2"]]
X_train, X_test = train_test_split(X, test_size=0.25, random_state=42)
scaler = StandardScaler()
train_scaled = scaler.fit_transform(X_train)  # learn and apply
test_scaled = scaler.transform(X_test)        # apply only
print(train_scaled.mean().round(2), train_scaled.std().round(2))  # 0.0 1.0
# The test mean is not exactly 0, and that is correct.
print(test_scaled.mean().round(2), test_scaled.std().round(2))  # 0.19 0.94
```

> **Interactive animation:** `ml13-fit-transform`

> **Analogy** 🎬
>
> **Picture it — one measuring tape for the whole street**
>
> You mark a tape once, using the flats you already know: the average flat sits at zero. Every new flat is read on that same tape. If you cut a new tape for each visitor, every flat looks average.
>
> In your head, keep two boxes: what was learned (mean, categories, fill value) and the row that passes through.

#### When to Use It & How to Approach Problems with It

1. **Numbers in very different units** and a distance, gradient or penalised model: standardise them.
2. **A word column with no order** (district, heating): one-hot encode it and decide what a new word should do.
3. **A word column with a real order** (needs work, good, renovated): ordinal encode it with the order written out.
4. **Holes in the table:** count them per column, start with median or most frequent, and add the indicator.
5. **The recipe:** split → list each column as number, ordered word or unordered word → fit the transformers on train → transform both → compare with a model that skips the step.

- **Strength — Cheap.** Scaling and simple filling need only one summary per column.
- **Strength — Opens more models.** Distance and gradient models start to treat columns fairly.
- **Weakness — One more thing to ship.** The fitted transformers must travel with the model.
- **Weakness — Filled values are guesses.** A filled age looks as certain as a measured one unless you flag it.

> **Key idea**
>
> Whatever a transformer learns, it learns from the training set. Every other row only passes through.

> **Warning**
>
> Calling `fit_transform` on test or live data runs without any error. It silently changes what every number means.

> **Tip**
>
> Start with median plus `add_indicator=True` for numbers, and one-hot with `handle_unknown="ignore"` for words. Change only if a measurement says so.

> **Interview**
>
> Expect "Which models need scaling, and why do trees not?" and "Why can you not fit the scaler before splitting?".

### Questions

1. Which flat is nearest to flat 3?

```text
Use the eight flats in SMALL. Compare them with flat 3 (50 m2, 1 km from the centre)
by area and distance. Which other flat is nearest, before and after standardising?
```

#### 1. Raw Numbers **Area decides**

Straight-line distance is `√(area difference² + km difference²)`. Watch which of the two terms is large. Here 1 m² counts as much as 1 km, which nobody searching for a flat would agree with.

```python
# Approach: straight-line distance on the raw columns.
import numpy as np
from nestly import SMALL

X = SMALL[["area_m2", "distance_km"]].to_numpy(float)
d = np.sqrt(((X - X[2]) ** 2).sum(axis=1))
d[2] = np.inf  # a flat is not its own neighbour
print(int(d.argmin()) + 1, round(float(d.min()), 2))  # 2 6.4
# Trade-off: the unit of a column sets its weight.
```

```javascript
// Approach: straight-line distance on the raw columns.
const area = [30, 45, 50, 62, 70, 85, 100, 120];
const km = [2, 5, 1, 6, 3, 8, 4, 10];
const d = area.map((a, i) => (i === 2 ? Infinity : Math.hypot(a - area[2], km[i] - km[2])));
const best = d.indexOf(Math.min(...d));
console.log(best + 1, d[best].toFixed(1));  // 2 6.4
// Trade-off: the unit of a column sets its weight.
```

#### 2. Standardise First **Neighbour changes**

Scale each column with its own mean and std, then measure again. Now both columns are counted in "standard deviations". Flat 1, only 1 km further out, beats flat 2, which is 4 km further out.

```python
# Approach: z-score each column, then measure the distance.
import numpy as np
from nestly import SMALL

X = SMALL[["area_m2", "distance_km"]].to_numpy(float)
Z = (X - X.mean(axis=0)) / X.std(axis=0)
d = np.sqrt(((Z - Z[2]) ** 2).sum(axis=1))
d[2] = np.inf
print(int(d.argmin()) + 1, round(float(d.min()), 2))  # 1 0.79
# Cost: one mean and one std per column, stored for later.
```

```javascript
// Approach: z-score each column, then measure the distance.
const scale = (v) => {
    const mean = v.reduce((s, x) => s + x, 0) / v.length;
    const std = Math.sqrt(v.reduce((s, x) => s + (x - mean) ** 2, 0) / v.length);
    return v.map((x) => (x - mean) / std);
};
const a = scale([30, 45, 50, 62, 70, 85, 100, 120]);
const k = scale([2, 5, 1, 6, 3, 8, 4, 10]);
const d = a.map((v, i) => (i === 2 ? Infinity : Math.hypot(v - a[2], k[i] - k[2])));
const best = d.indexOf(Math.min(...d));
console.log(best + 1, d[best].toFixed(2));  // 1 0.79
// Cost: one mean and one std per column, stored for later.
```

> **Interactive animation:** `ml13-q1-neighbour`

2. A new heating type breaks the prediction service

```text
The encoder was fitted on "district", "electric" and "gas".
Lena lists a flat with "heat pump". What happens, and what should happen?
```

#### 1. Default Encoder **Crashes**

The default is `handle_unknown="error"`. That is useful when a new word means broken data. It is painful when new words are normal.

```python
# Approach: keep the default and watch a new word arrive.
import pandas as pd
from sklearn.preprocessing import OneHotEncoder
from nestly import load_flats

encoder = OneHotEncoder(sparse_output=False).fit(load_flats()[["heating"]])
try:
    encoder.transform(pd.DataFrame({"heating": ["heat pump"]}))
except ValueError as error:
    print(error)  # Found unknown categories ['heat pump'] in column 0 during transform
# Trade-off: loud and safe, but the request fails.
```

#### 2. Ignore Unknown Words **All zeros**

The new flat gets zeros in all three heating columns, so the model sees "none of the known types". Log these rows: many of them mean it is time to retrain.

```python
# Approach: turn an unknown category into a row of zeros.
import pandas as pd
from sklearn.preprocessing import OneHotEncoder
from nestly import load_flats

encoder = OneHotEncoder(sparse_output=False, handle_unknown="ignore")
encoder.fit(load_flats()[["heating"]])
new = pd.DataFrame({"heating": ["gas", "heat pump"]})
print(encoder.transform(new))
# [[0. 0. 1.]
#  [0. 0. 0.]]
# Trade-off: no crash, but the model learned nothing about heat pumps.
```

With `drop="first"` as well, an unknown word looks exactly like the dropped category. scikit-learn warns you about this.

> **Interactive animation:** `ml13-q2-unknown`

3. Good in the notebook, useless in production

```text
Omar reports: the "rents within 7 days" badge never appears on the live site.
In the notebook, k-nearest neighbours scored 0.70. The service handles one flat per request.
```

#### 1. Fit the Scaler per Request **Always zeros**

A scaler fitted on one row has that row as its mean. So `x − mean` is 0 in every column. Every flat reaches the model as the same average flat.

```python
# Approach: reproduce the service, which calls fit_transform on each request.
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X = flats[["rent_eur", "area_m2", "distance_km", "has_balcony"]]
y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
model = KNeighborsClassifier(5).fit(StandardScaler().fit_transform(X_train), y_train)
rows = [StandardScaler().fit_transform(X_test.iloc[[i]]) for i in range(len(X_test))]
print(rows[0])  # [[0. 0. 0. 0.]]
badges = [model.predict(row)[0] for row in rows]
print(int(sum(badges)), (badges == y_test.to_numpy()).mean())  # 0 0.64
# Trade-off: no error message at all, and 0.64 is just the share of "not rented".
```

#### 2. Reuse the Training Scaler **11 badges**

Fit once, keep the object, and only `transform` at prediction time. Look at the accuracy next to the share of the largest class, or a model that always says "no" can pass for working.

```python
# Approach: one fitted scaler for training and for every request.
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X = flats[["rent_eur", "area_m2", "distance_km", "has_balcony"]]
y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
scaler = StandardScaler().fit(X_train)
model = KNeighborsClassifier(5).fit(scaler.transform(X_train), y_train)
predictions = model.predict(scaler.transform(X_test))
print(int(predictions.sum()), model.score(scaler.transform(X_test), y_test))  # 11 0.7
# Cost: the scaler must be saved and loaded together with the model.
```

A [pipeline](#14-pipelines) stores scaler and model as one object, which removes this mistake.

<a id="14-pipelines"></a>

## 14. Pipelines & ColumnTransformer

### Theory

- **Holds** `Every preparation step plus the model` <!-- great -->
- **Calls** `One fit, one predict` <!-- great -->
- **Protects against** `Leakage from the steps inside it` <!-- good -->
- **Extra cost** `Each fold refits every step` <!-- ok -->

A **pipeline** is a list of steps that behaves like one model. A raw row goes in at one end and a prediction comes out at the other. [Topic 13](#13-preprocessing) showed the steps: fill holes, scale numbers, encode categories. A pipeline chains them, so you cannot forget one or run them in the wrong order.

1. **All steps but the last are transformers.** A transformer learns something with `fit` and changes the data with `transform`.
2. **The last step can be anything.** Usually it is a model with `predict`. The pipeline offers the methods of that last step.
3. **`fit` learns, step by step.** Each transformer calls `fit_transform` and hands its output on. The model is fitted last.
4. **`predict` only applies.** Each transformer calls `transform` with what it learned. Nothing is learned again.

#### Pipeline: One Object That Runs the Steps in Order

`Pipeline` takes a list of `(name, step)` pairs. `make_pipeline` takes only the steps and names each one after its class, in lowercase. Two steps of the same class get a number: `standardscaler-1`, `standardscaler-2`.

```python
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Ridge
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats(missing=True)  # some ages are unknown
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

pipe = make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), Ridge())
pipe.fit(X_train, y_train)  # learns medians, then means and spreads, then weights
print(list(pipe.named_steps))  # ['simpleimputer', 'standardscaler', 'ridge']
print(f"R2 {pipe.score(X_test, y_test):.2f}")  # R2 0.96
```

> **Diagram:** `ml14-fit-vs-predict` — fit Learns at Every Step, predict Only Applies. The path: training flats → fit_transform → fit_transform → fit; a new flat → transform → transform → predict.

#### ColumnTransformer: Different Steps for Different Columns

A flat has numbers (`area_m2`) and words (`district`). Scaling a word makes no sense. A `ColumnTransformer` sends each group of columns through its own steps and glues the results side by side. It takes `(name, transformer, columns)` triples.

```python
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from nestly import load_flats

flats = load_flats(missing=True)
X = flats.drop(columns=["rent_eur", "rented_in_7_days"])
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)
numbers = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]
words = ["district", "heating"]

prep = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), numbers),
    ("cat", make_pipeline(SimpleImputer(strategy="most_frequent"),
                          OneHotEncoder(handle_unknown="ignore")), words),
])
model = Pipeline([("prep", prep), ("model", Ridge())]).fit(X_train, y_train)
print(model["prep"].transform(X_test).shape)  # (50, 13)
print(f"MAE {mean_absolute_error(y_test, model.predict(X_test)):.1f} EUR")  # MAE 57.5 EUR
```

Seven raw columns become 13: five scaled numbers, five district columns and three heating columns.

> **Diagram:** `ml14-column-split` — Seven Raw Columns Become Thirteen Model Columns. The path: one flat → numbers are filled and scaled, words are filled and encoded → 13 columns side by side → Ridge.

Columns you do not list follow `remainder`. Its default is `"drop"`, so a forgotten column disappears without any message.

1. `remainder="drop"` throws unlisted columns away. This is the default.
2. `remainder="passthrough"` keeps them unchanged and puts them at the end.
3. `remainder=` a transformer sends all unlisted columns through it.

You can also pick columns by type with `make_column_selector`. In pandas 3, text columns have the type `str`. Select them with `[object, "string"]` or `"str"`; `object` alone raises a deprecation warning.

```python
from sklearn.compose import make_column_selector, make_column_transformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from nestly import load_flats

X = load_flats().drop(columns=["rent_eur", "rented_in_7_days"])
only_district = make_column_transformer((OneHotEncoder(), ["district"]))
print(only_district.fit_transform(X).shape)  # (200, 5)

by_type = make_column_transformer(
    (StandardScaler(), make_column_selector(dtype_include="number")),
    (OneHotEncoder(), make_column_selector(dtype_include=[object, "string"])),
)
print(by_type.fit_transform(X).shape)  # (200, 13)
```

A selector is quick, but it trusts the types. A postcode stored as a number would be scaled like a quantity. Name the columns when that matters.

#### Why a Pipeline Stops Leakage

**Leakage** means that information from the test rows reaches the training. The score then looks better than the model really is. A scaler fitted on all 200 flats already knows the mean of the test flats. A step that looks at the target, such as choosing the best columns, is far worse.

1. **Split first, then fit.** Inside a pipeline, `fit` receives only the training rows.
2. **Cross-validation gets it right too.** `cross_val_score` trains a fresh copy of the whole pipeline in every fold ([topic 15](#15-cv-and-tuning) explains folds).
3. **It guards only what is inside.** A column you computed from all rows before the pipeline can still leak.

> **Diagram:** `ml14-cv-leak` — Choose Columns Inside the Fold or the Score Lies. The path on random noise: all rows → pick 20 columns → score 0.78; against training folds only → pick 20 columns → score 0.48.

The first question below runs a pipeline by hand. The second one reproduces this false score.

#### Reaching Inside the Fitted Pipeline

1. **By name or position.** `model["prep"]`, `model.named_steps["model"]` and `model[-1]` return a step.
2. **By slice.** `model[:-1]` is a smaller pipeline with every step except the model. Use it to see what the model receives.
3. **Inside a ColumnTransformer.** After fitting, `named_transformers_["num"]` returns the fitted branch.
4. **Settings by path.** Join step names and the parameter name with two underscores: `prep__num__simpleimputer__strategy`.
5. **Swap or skip a step.** `set_params(step=OtherThing())` replaces it, and `"passthrough"` skips a step that is not the last.

> **Diagram:** `ml14-param-names` — Each Double Underscore Goes One Level Deeper. The path: model → prep → num → simpleimputer → strategy.

```python
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder
from nestly import load_flats

flats = load_flats(missing=True)
prep = make_column_transformer(
    (SimpleImputer(strategy="median"), ["area_m2", "age_years"]),
    (OneHotEncoder(), ["district"]))
model = make_pipeline(prep, Ridge()).fit(flats, flats["rent_eur"])

branch = model["columntransformer"].named_transformers_["simpleimputer"]
print(branch.statistics_)  # [84. 32.]
print(model[-1].coef_.shape)  # (7,)
model.set_params(ridge__alpha=10, columntransformer__simpleimputer__strategy="mean")
print(model["ridge"].alpha, model[0].transformers[0][1].strategy)  # 10 mean
```

`set_params` changes settings only. Call `fit` again before you predict. These path names are also how a search tunes a pipeline in [topic 15](#15-cv-and-tuning). `model.get_params()` lists every valid name.

#### Seeing the Columns and the Diagram

A model receives a plain table of numbers, so names are easy to lose. `get_feature_names_out()` returns them, with the branch name in front: `num__area_m2`, `cat__district_North`. Pass `verbose_feature_names_out=False` to drop the prefix. `set_output(transform="pandas")` makes every transformer return a DataFrame with those names.

```python
from sklearn.compose import make_column_transformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from nestly import load_flats

flats = load_flats()
prep = make_column_transformer(
    (StandardScaler(), ["area_m2"]),
    (OneHotEncoder(sparse_output=False), ["heating"]),
    verbose_feature_names_out=False,
).set_output(transform="pandas")  # call this before fit
table = prep.fit_transform(flats)
print(list(table.columns))  # ['area_m2', 'heating_district', 'heating_electric', 'heating_gas']
print(table.iloc[0].round(2).tolist())  # [0.42, 1.0, 0.0, 0.0]
```

1. **Sparse output does not fit.** `OneHotEncoder` returns a sparse matrix by default. Pandas output then raises an error, so set `sparse_output=False`.
2. **Set it before `fit`.** Switching a fitted pipeline can raise a warning about feature names.
3. **Text and picture.** `print(model)` shows the nesting as text. In a Jupyter notebook, the last line `model` draws boxes you can open. `set_config(display="text")` switches the boxes off, and `estimator_html_repr(model)` gives the HTML.

#### One Object to Save and Deploy

The fitted pipeline holds the medians, means, categories and weights. Save that one object and the service needs no preparation code of its own. `joblib.dump` writes it to a file.

```python
import joblib
from sklearn.compose import make_column_transformer
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from nestly import load_flats

flats = load_flats()
prep = make_column_transformer(
    (StandardScaler(), ["area_m2", "distance_km"]),
    (OneHotEncoder(handle_unknown="ignore"), ["district"]))
model = make_pipeline(prep, Ridge()).fit(flats, flats["rent_eur"])
joblib.dump(model, "rent_model.joblib")

loaded = joblib.load("rent_model.joblib")
new_flat = flats.iloc[[0]]
print(loaded.predict(new_flat) == model.predict(new_flat))  # [ True]
```

> **Warning**
>
> Loading a `joblib` or `pickle` file can run any code hidden in it. Load only files you trust. Load them with the same versions of scikit-learn and its dependencies that saved them. [Topic 56](#56-persistence-serving) compares safer formats.

> **Analogy** 🎬
>
> **Picture it — a car wash line**
>
> The car passes fixed stations in a fixed order: soap, brushes, rinse, dry. You press one button. A `ColumnTransformer` is a place where the line splits: wheels go to one station, windows to another, and then the car is whole again.
>
> In your head, track one flat. Ask at each station: what did it learn during `fit`, and what does it only apply now?

> **Interactive animation:** `ml14-flat-journey`

#### When to Use It & How to Approach Problems with It

1. **Any step that learns from data.** Imputers, scalers, encoders and column selectors all belong inside.
2. **Mixed column types.** Numbers, categories and text need different branches: use a `ColumnTransformer`.
3. **Cross-validation or tuning.** Pass the whole pipeline to the search, never data you prepared earlier.
4. **A model that will serve requests.** Save the pipeline, so training and serving share one code path.
5. **The recipe.** List the columns by kind, give each kind its steps, add the model, `fit` on the training rows, and check `get_feature_names_out()`.
6. **What stays outside.** Removing duplicate or broken rows is normal data work, because a transformer does not drop rows. For your own steps or a transformed target, see [topic 37](#37-pipelines-in-depth).

- **Strength — One call.** Training and prediction run the same steps in the same order.
- **Strength — Honest scores.** Every fold learns its own medians, means and chosen columns.
- **Weakness — Longer names.** A nested setting needs a path such as `prep__num__simpleimputer__strategy`.
- **Weakness — Repeated work.** A search refits the preparation each time; `memory=` can cache transformers when they are slow.

> **Key idea**
>
> `fit` learns from training rows only; `predict` reuses exactly what was learned. A pipeline applies that rule to every step at once.

> **Tip**
>
> Start with `make_pipeline` and `make_column_transformer`. Switch to `Pipeline` and `ColumnTransformer` with your own names when you want short, stable parameter paths.

> **Interview**
>
> "Where do you fit the scaler?" Answer: on the training rows of each fold, by putting it in the pipeline. Then expect: "What happens to an unseen district?" With `handle_unknown="ignore"` its district columns are all zero. The default is to raise an error.

### Questions

1. What happens inside fit and predict?

```text
Pipeline: fill a missing area with the median → standardise → fit a line.
Training data: the eight flats in SMALL.
Predict the rent of a new flat whose area is unknown, and of a 90 m2 flat.
```

#### 1. Run Each Step by Hand **Median, scale, line**

Write down what each step learns in `fit`. Then push the new flats through using those stored numbers only. The median is 66, the mean 70.25 and the spread 28.09.

```python
# Approach: learn three things in fit, reuse them in predict.
areas = [30, 45, 50, 62, 70, 85, 100, 120]
rents = [700, 780, 950, 900, 1150, 1100, 1500, 1450]
n = len(areas)

# fit step 1: the median, used to fill holes
ordered = sorted(areas)
median = (ordered[n // 2 - 1] + ordered[n // 2]) / 2
# fit step 2: mean and spread, used to scale
mean = sum(areas) / n
std = (sum((a - mean) ** 2 for a in areas) / n) ** 0.5
z = [(a - mean) / std for a in areas]
# fit step 3: the least-squares line on the scaled areas
base = sum(rents) / n
weight = sum(zi * (r - base) for zi, r in zip(z, rents)) / sum(zi * zi for zi in z)


def predict(area):
    filled = median if area is None else area
    return base + weight * (filled - mean) / std


print(median, mean, f"{std:.2f}")  # 66.0 70.25 28.09
print(f"{base:.2f} {weight:.2f}")  # 1066.25 258.82
print(f"{predict(None):.0f} {predict(90):.0f}")  # 1027 1248
# Trade-off: clear, but you must keep every stored number and its order yourself.
```

```javascript
// Approach: learn three things in fit, reuse them in predict.
const areas = [30, 45, 50, 62, 70, 85, 100, 120];
const rents = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const n = areas.length;
const sum = (list) => list.reduce((a, b) => a + b, 0);

const ordered = [...areas].sort((a, b) => a - b);
const median = (ordered[n / 2 - 1] + ordered[n / 2]) / 2;
const mean = sum(areas) / n;
const std = Math.sqrt(sum(areas.map((a) => (a - mean) ** 2)) / n);
const z = areas.map((a) => (a - mean) / std);
const base = sum(rents) / n;
const weight = sum(z.map((zi, i) => zi * (rents[i] - base))) / sum(z.map((zi) => zi * zi));

const predict = (area) => base + (weight * ((area ?? median) - mean)) / std;

console.log(median, mean, std.toFixed(2)); // 66 70.25 28.09
console.log(base.toFixed(2), weight.toFixed(2)); // 1066.25 258.82
console.log(predict(null).toFixed(0), predict(90).toFixed(0)); // 1027 1248
// Trade-off: clear, but you must keep every stored number and its order yourself.
```

#### 2. Let make_pipeline Do It **Same numbers, less code**

The library stores the same numbers inside its steps. Read them back to check your hand work.

```python
# Approach: chain the three steps and inspect what each one learned.
import numpy as np
import pandas as pd
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import SMALL

pipe = make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), LinearRegression())
pipe.fit(SMALL[["area_m2"]], SMALL["rent_eur"])
print(pipe[0].statistics_, pipe[1].mean_, pipe[1].scale_.round(2))  # [66.] [70.25] [28.09]
new = pd.DataFrame({"area_m2": [np.nan, 90]})
print(pipe.predict(new).round())  # [1027. 1248.]
# Cost: one fit per step; prediction is a few operations per value.
```

> **Interactive animation:** `ml14-q1-mini`

2. This score is too good: find the bug

```text
Mia adds 5000 columns of random noise to 200 flats and keeps the 20 that
match rented_in_7_days best. The columns are noise, so no real skill is possible.
Always answering "no" is right for 63% of the flats.
```

#### 1. Choose Columns First **0.78 from pure noise**

The selection saw every row and every label, including the rows later used for testing. Among 5000 random columns, some match the labels by luck. Those lucky matches carry into the test folds.

```python
# Approach: select on all rows, then cross-validate (this is the bug).
import numpy as np
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from nestly import load_flats

y = load_flats()["rented_in_7_days"]
noise = np.random.default_rng(0).standard_normal((200, 5000))
picked = SelectKBest(f_classif, k=20).fit_transform(noise, y)  # leak: uses every label
scores = cross_val_score(LogisticRegression(max_iter=1000), picked, y, cv=5)
print(scores.round(3), f"{scores.mean():.2f}")  # [0.725 0.725 0.825 0.725 0.9  ] 0.78
# Trade-off: fast, and the result is worthless.
```

#### 2. Put the Selection in the Pipeline **0.48, the honest score**

Now each fold picks its own 20 columns from its 160 training flats. The 40 test flats had no say. The score falls below the 0.63 of always answering "no", which is what noise deserves.

```python
# Approach: make the selection a pipeline step, so every fold repeats it.
import numpy as np
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from nestly import load_flats

y = load_flats()["rented_in_7_days"]
noise = np.random.default_rng(0).standard_normal((200, 5000))
pipe = make_pipeline(SelectKBest(f_classif, k=20), LogisticRegression(max_iter=1000))
scores = cross_val_score(pipe, noise, y, cv=5)
print(scores.round(3), f"{scores.mean():.2f}")  # [0.4   0.45  0.45  0.425 0.675] 0.48
print(f"{1 - y.mean():.2f}")  # 0.63
# Cost: the selection runs five times instead of once.
```

> **Interactive animation:** `ml14-q2-leak`

3. It works in the notebook and fails in production

```text
The notebook scaled area_m2 and distance_km, then trained Ridge.
Only the Ridge model was saved. The web service sends raw numbers.
With correct preparation, a 70 m2 flat 3 km from the centre costs 1060 EUR.
```

#### 1. Save Only the Model **Wrong rent, no error**

The column count matches, so nothing crashes. The weights expect scaled values near 0, and they get 70. Picture a ruler marked in the wrong unit: every reading looks like a number.

```python
# Approach: train on scaled values, then feed the bare model raw values (the bug).
import numpy as np
from sklearn.linear_model import Ridge
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "distance_km"]].to_numpy()
scaler = StandardScaler().fit(X)
model = Ridge().fit(scaler.transform(X), flats["rent_eur"])
print(model.predict(np.array([[70, 3.0]])).round())  # [23634.]
print(model.predict(scaler.transform(np.array([[70, 3.0]]))).round())  # [1060.]
# Trade-off: a small file, but the service must copy the preparation exactly.
```

#### 2. Save the Whole Pipeline **Raw values in**

The scaler now travels with the weights. The service passes raw values and cannot skip a step. Keep the column names too: the same pipeline then rejects a request with a missing column.

```python
# Approach: fit, save and load one pipeline.
import joblib
import pandas as pd
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
pipe = make_pipeline(StandardScaler(), Ridge())
pipe.fit(flats[["area_m2", "distance_km"]], flats["rent_eur"])
joblib.dump(pipe, "rent_pipe.joblib")

service = joblib.load("rent_pipe.joblib")
request = pd.DataFrame({"area_m2": [70], "distance_km": [3.0]})
print(service.predict(request).round())  # [1060.]
try:
    service.predict(request[["area_m2"]])
except ValueError as error:
    print("rejected:", type(error).__name__)  # rejected: ValueError
# Cost: the same versions must be installed where the file is loaded.
```

<a id="15-cv-and-tuning"></a>

## 15. Cross-Validation & Hyper-Parameter Tuning

### Theory

- **One split** `A lucky or unlucky number` <!-- bad -->
- **k-fold cross-validation** `k scores instead of one` <!-- great -->
- **Cost of a search** `candidates × folds fits` <!-- ok -->
- **Test set** `Used once, at the end` <!-- great -->

**Cross-validation** (CV) scores a model several times, each time on a different slice of the training data. **Hyper-parameter tuning** tries several settings of a model and keeps the one with the best cross-validated score. Together they answer "how good is this model, and which setting should I use?" without touching the test set.

1. **Every training row is used both ways.** It helps to fit in some rounds and is scored in exactly one round.
2. **A fold that is scored was not used to fit that round.** This keeps each score honest.
3. **Choose with cross-validation, report with the test set.** The test set takes no part in any choice.

#### One Split Is Luck

[Topic 3](#3-data-and-splits) cut the data once with `train_test_split`. The score then depends on which flats landed in the test part. Here the same rent model is scored on ten different cuts of the same 200 flats.

```python
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rent_eur"]

maes = []
for seed in range(10):
    # Same data and same model. Only the cut changes.
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=seed)
    pred = LinearRegression().fit(X_tr, y_tr).predict(X_te)
    maes.append(round(float(mean_absolute_error(y_te, pred)), 1))
print(maes)  # [64.3, 61.1, 63.8, 69.1, 60.5, 62.1, 51.6, 64.1, 57.7, 50.2]
print(min(maes), max(maes))  # 50.2 69.1
```

The error runs from 50 to 69 EUR. Nothing about the model changed. If Mia had tried only one seed, she could have reported either number.

> **Diagram:** `ml15-split-luck` — Ten Splits Give Ten Different Errors for One Model. seed → train/test cut → MAE; the values spread from 50.2 to 69.1 EUR.

#### k-Fold Cross-Validation

1. **Cut the training data into k folds.** A **fold** is one of k parts of about equal size.
2. **Run k rounds.** In each round, fit on k − 1 folds and score on the one left out.
3. **Report the mean and the spread.** The mean is the estimate. The standard deviation shows how much it moves from fold to fold.
4. **Use 5 or 10 folds.** The scikit-learn guide prefers these to leaving out one row at a time (**leave-one-out**), which costs one fit per row.

> **Diagram:** `ml15-fold-grid` — Five Folds: Each Block of Flats Is Scored Exactly Once. 150 training flats → 5 blocks of 30 → each round holds out one block → five MAEs → mean 62.9, std 7.4.

`cross_val_score` does the whole loop and returns one score per fold.

```python
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import cross_val_score, train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

# Scorers follow "higher is better", so an error comes back with a minus sign.
scores = cross_val_score(LinearRegression(), X_train, y_train, cv=5, scoring="neg_mean_absolute_error")
print((-scores).round(1))  # [73.7 54.5 63.8 67.4 54.9]
print(f"MAE {-scores.mean():.1f} +/- {scores.std():.1f}")  # MAE 62.9 +/- 7.4
```

Rules that decide how the folds are made:

1. **`cv=None` means 5 folds.** An integer sets the number of folds.
2. **Classifiers get `StratifiedKFold` automatically.** When `y` has two or more classes, each fold keeps about the same share of each class. Regressors get plain `KFold`.
3. **Neither one shuffles by default.** A sorted file gives odd folds. Pass `cv=KFold(5, shuffle=True, random_state=0)`.
4. **Some data needs another splitter.** Several rows from one landlord, or rows ordered in time, are covered in [topic 40](#40-cv-strategies).

```text
Example 1: the 150 training flats of the classification task, 56 rented within 7 days
  positives per fold, StratifiedKFold(5):  12  11  11  11  11
  positives per fold, plain KFold(5):      12   7  14   9  14
```

`cross_validate` is the bigger sibling. It takes several metrics at once, also returns fit and score times, and can return the training scores.

```python
from sklearn.model_selection import cross_validate, train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

# The scaler sits inside the pipeline, so each round fits it on its own training folds.
model = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=15))
result = cross_validate(model, X_train, y_train, cv=5, scoring=["accuracy", "recall"], return_train_score=True)
for name in ["train_accuracy", "test_accuracy", "test_recall"]:
    print(name, f"{result[name].mean():.2f} +/- {result[name].std():.2f}")
# train_accuracy 0.70 +/- 0.02
# test_accuracy 0.70 +/- 0.09
# test_recall 0.38 +/- 0.11
```

The word `test_` here means the held-out fold, not your test set. Accuracy looks fair, but recall shows that the model finds only 38% of the fast rentals ([topic 12](#12-classification-metrics)).

#### Parameters and Hyper-Parameters

1. **A parameter is learned by `fit`.** The weights of a line ([topic 4](#4-linear-regression)) and the questions inside a tree ([topic 8](#8-decision-trees)) are examples.
2. **A hyper-parameter is chosen by you before `fit`.** In scikit-learn it is an argument of the constructor: `n_neighbors`, `max_depth`, `alpha`.
3. **`get_params()` lists the settings.** It shows every hyper-parameter of an estimator with its current value.
4. **Training scores cannot choose them.** With `n_neighbors=1` each flat is its own neighbour, so training accuracy is 100% and says nothing ([topic 10](#10-overfitting)).

In 1.10, tune the strength of `LogisticRegression` with `alpha` (larger means more regularisation). The old `C` is deprecated.

#### GridSearchCV

A **grid search** cross-validates every combination of the values you list.

1. **`param_grid`** maps a name to a list of values. Inside a pipeline the name is `step__parameter` ([topic 14](#14-pipelines)).
2. **`cv` and `scoring`** work as above. Without `scoring`, the estimator's own `score` is used: accuracy for classifiers, R² for regressors.
3. **`refit=True`** (the default) fits the best setting once more on all the data given to `fit`. The search object then predicts like a normal model.
4. **`best_params_` and `best_score_`** give the winner and its mean fold score.
5. **`cv_results_`** holds one row per candidate: each fold score, the mean, the std and the rank. `pd.DataFrame` reads it directly.

```python
import pandas as pd
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

grid = {"kneighborsclassifier__n_neighbors": [1, 3, 5, 7, 9, 11, 15, 21, 31]}
search = GridSearchCV(make_pipeline(StandardScaler(), KNeighborsClassifier()), grid, cv=5)
search.fit(X_train, y_train)  # 9 candidates x 5 folds = 45 fits, then 1 refit
print(search.best_params_)  # {'kneighborsclassifier__n_neighbors': 15}
print(f"{search.best_score_:.3f}")  # 0.700

table = pd.DataFrame(search.cv_results_).sort_values("rank_test_score")
columns = ["param_kneighborsclassifier__n_neighbors", "mean_test_score", "std_test_score"]
print(table[columns].head(3).round(3).to_string(index=False, header=False))
# 15  0.700     0.092
# 11  0.667     0.082
#  9  0.653     0.098
print(f"test accuracy {search.score(X_test, y_test):.2f}")  # test accuracy 0.68
```

Read the spread before you celebrate. The winner beats the runner-up by 0.033, and each std is about 0.09. These two settings are not clearly different.

> **Diagram:** `ml15-grid-scores` — k = 15 Wins, but the Spread Is Wider Than the Lead. nine values of k → mean fold accuracy with ±1 std bars → highest mean at k = 15.

> **Interactive animation:** `ml15-grid-search`

#### The Test Set Is Touched Once

1. **Split off the test set first** and put it away.
2. **Do all comparing on the training part** with cross-validation.
3. **Let `refit` train the winner** on the whole training part.
4. **Score it once on the test set** and report that number. If you then change the model because of it, it is no longer a fair test.

`best_score_` was picked because it was the highest of nine, so part of it can be luck. Here it says 0.70 and the test set says 0.68. An honest estimate of a tuned model can also come from **nested cross-validation** ([topic 40](#40-cv-strategies)).

> **Diagram:** `ml15-test-once` — The Test Flats Wait Until Every Choice Is Made. 200 flats → 50 test flats set aside → 150 flats for cross-validation and refit → one final score.

#### Cost and Random Search

A grid grows by multiplication. Nine values of `n_neighbors` and two of `weights` give 18 candidates, so 90 fits with 5 folds. `n_jobs=-1` runs fits in parallel on all processors. A setting that fails to fit scores `nan` by default; `error_score="raise"` shows the error instead.

`RandomizedSearchCV` tries `n_iter` random combinations (default 10) in place of all of them. You give each hyper-parameter a list or a distribution such as `scipy.stats.randint(1, 41)`, set `random_state`, and read the same `best_params_`. The budget no longer depends on the size of the grid, so it suits searches over many settings. Smarter searches are in [topic 41](#41-hyperparameter-search).

> **Analogy** 🎬
>
> **Picture it — practice exams and the final**
>
> A student has a pile of practice questions and one sealed final exam. She studies four parts of the pile and tests herself on the fifth, then rotates. She uses those five marks to choose how to study. The final stays sealed until the choice is made.
>
> Draw a row of five blocks. Colour one block as "scored" and move the colour one step each round.

#### When to Use It & How to Approach Problems with It

1. **You have a few hundred or thousand rows.** One split is too noisy: cross-validate.
2. **You must choose between models.** Give each the same folds and compare mean and spread.
3. **A model has settings that matter.** Wrap the whole pipeline in `GridSearchCV`.
4. **The grid is large.** Start with `RandomizedSearchCV`, then search a small grid near the winner.
5. **Fits take hours and data is plentiful.** One fixed validation set may be enough, because k-fold multiplies the training time.

Recipe: split off the test set → build a pipeline → choose a metric → search on the training part → read `cv_results_` → score once on the test set.

- **Strength — Steadier estimate.** The mean of five folds depends less on one lucky cut.
- **Strength — Uses all training rows.** No separate validation set has to be given up.
- **Weakness — Many fits.** The time grows with candidates × folds.
- **Weakness — Not a cure for wrong splits.** Grouped or time-ordered data needs a matching splitter.

> **Key idea**
>
> A row may help to choose a model or to judge it, never both. Cross-validation chooses on rotating folds; the test set judges once.

> **Warning**
>
> Preprocessing that learns from data belongs inside the pipeline. A scaler or imputer fitted before `cross_val_score` has already seen the held-out fold.

> **Tip**
>
> Call `search.best_estimator_` to get the refitted pipeline. It is one object to save and serve.

> **Interview**
>
> "Your cross-validation score is 0.70. What do you expect in production?" A good answer mentions the spread between folds, the pick-the-winner effect on `best_score_`, and a test set that was used once.

### Questions

1. Cross-validate the line by hand, then with the library

```text
Data: the eight flats in SMALL (area and rent), in the given order.
Task: 4-fold cross-validation of the least-squares line rent = b + w × area.
      Report the MAE of each fold and the mean.
```

#### 1. The Loop by Hand **Mean MAE 87.3 EUR**

Cut the row numbers into four blocks of two. For each block, fit the line on the other six flats, predict the two left out, and average their absolute errors. Picture a window of two flats sliding along the list.

```python
# Approach: fit on six flats, score the other two, four times.
import numpy as np
from nestly import SMALL

x, y = SMALL["area_m2"].to_numpy(), SMALL["rent_eur"].to_numpy()
maes = []
for k in range(4):
    held = np.zeros(8, dtype=bool)
    held[2 * k:2 * k + 2] = True
    xt, yt = x[~held], y[~held]
    w = ((xt - xt.mean()) * (yt - yt.mean())).sum() / ((xt - xt.mean()) ** 2).sum()
    b = yt.mean() - w * xt.mean()
    maes.append(np.abs(y[held] - (b + w * x[held])).mean())
    print(f"fold {k + 1}: w={w:.2f} b={b:.1f} MAE={maes[-1]:.1f}")
# fold 1: w=8.70 b=468.6 MAE=55.0
# fold 2: w=9.32 b=414.6 MAE=80.9
# fold 3: w=9.47 b=404.2 MAE=96.0
# fold 4: w=8.07 b=469.8 MAE=117.1
print(f"mean MAE {np.mean(maes):.1f}")  # mean MAE 87.3
# Cost: k fits, here 4.
```

```javascript
// Approach: fit on six flats, score the other two, four times.
const x = [30, 45, 50, 62, 70, 85, 100, 120];
const y = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const maes = [];
for (let k = 0; k < 4; k++) {
    const held = (i) => i === 2 * k || i === 2 * k + 1;
    const xt = x.filter((_, i) => !held(i)), yt = y.filter((_, i) => !held(i));
    const mx = mean(xt), my = mean(yt);
    const top = xt.reduce((s, v, i) => s + (v - mx) * (yt[i] - my), 0);
    const w = top / xt.reduce((s, v) => s + (v - mx) ** 2, 0);
    const b = my - w * mx;
    maes.push(mean([2 * k, 2 * k + 1].map((i) => Math.abs(y[i] - (b + w * x[i])))));
    console.log(`fold ${k + 1}: w=${w.toFixed(2)} b=${b.toFixed(1)} MAE=${maes[k].toFixed(1)}`);
}
// fold 1: w=8.70 b=468.6 MAE=55.0
// fold 2: w=9.32 b=414.6 MAE=80.9
// fold 3: w=9.47 b=404.2 MAE=96.0
// fold 4: w=8.07 b=469.8 MAE=117.1
console.log(`mean MAE ${mean(maes).toFixed(1)}`);  // mean MAE 87.3
// Cost: k fits, here 4.
```

#### 2. cross_val_score **Same four numbers**

`KFold(4)` cuts the rows in order, exactly like the loop above. The scorer returns negative errors, so flip the sign. Fold 4 is the worst: its two large flats lie beyond every flat the line was fitted on.

```python
# Approach: let KFold make the blocks and cross_val_score run the loop.
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
from nestly import SMALL

scores = cross_val_score(LinearRegression(), SMALL[["area_m2"]], SMALL["rent_eur"],
                         cv=KFold(4), scoring="neg_mean_absolute_error")
print((-scores).round(1))  # [ 55.   80.9  96.  117.1]
print(f"mean MAE {-scores.mean():.1f}")  # mean MAE 87.3
# Trade-off: shorter and safer, but check which splitter cv stands for.
```

> **Interactive animation:** `ml15-q1-folds`

2. This score is too good: how was k chosen?

```text
A colleague fits kNN with k = 1 to 40, scores each on the 50 test flats,
and reports the best one. Is that number what new flats will get?
```

#### 1. Pick k by Test Score **Leaks the test set**

Look for a loop that calls `score` on the test set and keeps the maximum. Each score is partly luck, and the maximum collects the lucky one. Nestly can simulate 5000 new flats, so the promise can be checked.

```python
# Approach (wrong): choose k with the same flats that report the score.
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

columns = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]
flats, new = load_flats(), load_flats(n=5000, seed=123)
y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(flats[columns], y, test_size=0.25,
                                                    random_state=42, stratify=y)

models = {k: make_pipeline(StandardScaler(), KNeighborsClassifier(k)).fit(X_train, y_train)
          for k in range(1, 41)}
tried = {k: m.score(X_test, y_test) for k, m in models.items()}
best_k = max(tried, key=tried.get)
# Three values of k tie at the top; max() keeps the first.
print(best_k, tried[best_k])  # 6 0.72
print(min(tried.values()), max(tried.values()))  # 0.54 0.72
print(f"on new flats {models[best_k].score(new[columns], new['rented_in_7_days']):.3f}")  # on new flats 0.641
# Trade-off: a nicer number in the report, and a broken promise later.
```

#### 2. Search with CV, Test Once **Honest score**

Let `GridSearchCV` choose with folds of the training flats only. The test set is read a single time, after the choice. The gap between the report and the new flats halves, from about 8 points to about 4.

```python
# Approach: choose by cross-validation, then read the test set once.
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

columns = ["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]
flats, new = load_flats(), load_flats(n=5000, seed=123)
y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(flats[columns], y, test_size=0.25,
                                                    random_state=42, stratify=y)

search = GridSearchCV(make_pipeline(StandardScaler(), KNeighborsClassifier()),
                      {"kneighborsclassifier__n_neighbors": list(range(1, 41))}, cv=5)
search.fit(X_train, y_train)
print(search.best_params_["kneighborsclassifier__n_neighbors"])  # 15
print(f"test {search.score(X_test, y_test):.3f}")  # test 0.680
print(f"on new flats {search.score(new[columns], new['rented_in_7_days']):.3f}")  # on new flats 0.645
# Cost: 40 candidates x 5 folds = 200 fits, plus 1 refit.
```

Both models are weak: about 62% of the new flats are not rented in 7 days, so always answering "no" scores about 0.62. A careful process shows this. A leaked score hides it.

> **Interactive animation:** `ml15-q2-leak`

3. Explain this output: R² near zero from a good model

```text
The flats arrive sorted by rent. cross_val_score(LinearRegression(), X, y, cv=5)
prints R² values [0.48, 0.06, 0.00, -0.58, 0.27]. The same model usually
scores about 0.95. What happened?
```

#### 1. Folds in File Order **R² falls below zero**

A regressor gets `KFold` without shuffling, so each fold is one band of rents. R² compares your error with the spread inside the fold ([topic 11](#11-regression-metrics)). In a narrow band there is little spread, so an ordinary error looks huge. Print the MAE next to R² to see it.

```python
# Approach: look at what each fold contains, not only at the score.
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_validate
from nestly import load_flats

flats = load_flats().sort_values("rent_eur")
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
y = flats["rent_eur"]
result = cross_validate(LinearRegression(), X, y, cv=KFold(5), return_indices=True,
                        scoring=["r2", "neg_mean_absolute_error"])
print(result["test_r2"].round(2))  # [ 0.48  0.06  0.   -0.58  0.27]
print((-result["test_neg_mean_absolute_error"]).round(1))  # [65.1 51.  58.1 70.1 70.2]
print([round(float(y.iloc[i].std())) for i in result["indices"]["test"]])  # [108, 68, 75, 68, 104]
# Trade-off: the errors are normal; the folds are not like the whole data.
```

#### 2. Shuffle the Folds **R² about 0.95**

Ask for a shuffled splitter and every fold becomes a mix of cheap and dear flats. The MAE barely moves; R² returns. Shuffle only when row order carries no meaning: for time series see [topic 40](#40-cv-strategies).

```python
# Approach: shuffle before cutting, with a fixed seed.
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_validate
from nestly import load_flats

flats = load_flats().sort_values("rent_eur")
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
result = cross_validate(LinearRegression(), X, flats["rent_eur"], cv=KFold(5, shuffle=True, random_state=0),
                        scoring=["r2", "neg_mean_absolute_error"])
print(result["test_r2"].round(2))  # [0.96 0.93 0.97 0.95 0.95]
print((-result["test_neg_mean_absolute_error"]).round(1))  # [59.2 63.6 57.1 61.2 55.5]
# Cost: the same 5 fits.
```

<a id="16-kmeans"></a>

## 16. Clustering with k-Means

### Theory

- **Learns from** `Features only, no target` <!-- ok -->
- **You choose** `k, the number of groups` <!-- bad -->
- **Speed** `Very fast, O(k · n · T)` <!-- great -->
- **Group shape** `Round, similar in size` <!-- ok -->

So far every model had a target: a rent, or "rented within 7 days". **Unsupervised learning** has no target. It only gets the features and looks for structure in them. **Clustering** is one kind: it puts similar rows into the same group.

Omar, the product manager, asks: "What kinds of renter search on Nestly?" The table from `load_renters()` has 150 renters with a budget, a wanted area and a maximum distance. No column says what kind of renter each one is.

**k-means** splits the rows into `k` groups. Each group has a **centre** (also called a *centroid*): the mean of its rows, one number per feature. The rules are short.

1. **You choose k first.** The algorithm never changes it.
2. **Assign.** Each row joins the group of its nearest centre, measured as a straight-line distance.
3. **Move.** Each centre moves to the mean of the rows in its group.
4. **Repeat** steps 2 and 3 until the centres stop moving, or `max_iter` is reached.
5. **The score to shrink is inertia:** the sum of squared distances from every row to its own centre. Neither step can make it larger.

#### The Two Steps by Hand

Take six renters. To keep the sums small, the budget is in hundreds of euros and the wanted area in tens of square metres. So `(11, 5)` means 1100 EUR and 50 m². Start with `k = 2`, and put the two centres on renters A and B.

```text
Renters   A(6,3)  B(7,3)  C(11,5)  D(10,6)  E(14,9)  F(13,10)

Start     c1 = (6,3)     c2 = (7,3)
Pass 1    assign: c1 = {A}           c2 = {B,C,D,E,F}
          move:   c1 = (6,3)         c2 = (11, 6.6)
Pass 2    assign: B is now 1.0 from c1 and 5.38 from c2, so B changes group
          move:   c1 = (6.5,3)       c2 = (12, 7.5)
Pass 3    assign: nobody changes group. Stop.
Inertia   c1: 0.25 + 0.25 = 0.5      c2: 7.25 + 6.25 + 6.25 + 7.25 = 27.0      total 27.5
```

> **Diagram:** `ml16-loop` — Assign, Move, Repeat: the Centres Walk into the Groups. Six renters; centre 1 goes `(6,3)` → `(6.5,3)`, centre 2 goes `(7,3)` → `(11,6.6)` → `(12,7.5)`, and then nothing changes.

The same loop on 30 renters, with three groups and a poor start:

> **Interactive animation:** `ml16-lloyd`

> **Analogy** 🎬
>
> **Picture it — three coffee carts in a square**
>
> Three carts stand somewhere in a town square. Every person walks to the nearest cart. Then each cart rolls to the middle of its own queue. Some people are now closer to another cart, so they switch, and the carts roll again. After a few rounds nobody switches.
>
> Draw the points, mark each centre with a cross, and track two things: who changed group, and how far each cross moved.

#### KMeans in scikit-learn

`KMeans` does the loop for you. Here it sits in a [pipeline](#14-pipelines) behind a scaler, for a reason shown below.

```python
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_renters

renters = load_renters()
model = make_pipeline(StandardScaler(), KMeans(n_clusters=3, n_init=10, random_state=42))
model.fit(renters)

scaler, km = model[0], model[1]
# The centres live in scaled units: convert them back to euros, m2 and km
print(scaler.inverse_transform(km.cluster_centers_).round(1))
# [[1094.8   53.4    1.5]
#  [1394.5   94.4    7. ]
#  [ 574.7   30.3    1.9]]
print(np.bincount(km.labels_), round(km.inertia_, 1))  # [50 50 50] 22.8

new = pd.DataFrame([[650, 32, 2.0]], columns=renters.columns)
print(model.predict(new))  # [2]
# transform gives the distance from the new renter to each centre
print(model.transform(new).round(2))  # [[1.52 3.7  0.23]]
```

Read the three centres as three kinds of renter: a middle budget and a short distance, a large budget for a large flat further out, and a small budget for a small flat. The names "professionals", "families" and "students" are yours. The algorithm only returns the numbers 0, 1 and 2, and their order means nothing.

1. **`n_clusters`** is `k`. The default is 8, so set it yourself.
2. **`init`** says how to place the first centres. The default is `"k-means++"`.
3. **`n_init`** is how many times to run from new starting centres. The run with the lowest inertia wins. The default `"auto"` means 1 run with k-means++ and 10 runs with `init="random"`.
4. **`random_state`** fixes the random starts, so you get the same groups again.
5. **`max_iter=300`** and **`tol=1e-4`** decide when one run stops.
6. **`labels_`**, **`cluster_centers_`** and **`inertia_`** hold the result: a group per row, the centres, and the score.
7. **Cost:** one pass measures `n` rows against `k` centres, so time grows with `k · n · T` for `T` passes. For more than about 10,000 rows, `MiniBatchKMeans` updates the centres from small random batches. It is usually much faster and a little less accurate. Since scikit-learn 1.10, `KMeans` itself is faster and needs about half the peak memory on dense data.

#### Starting Points, k-means++ and n_init

The loop always stops, but not always at the best answer. It can get stuck in a **local minimum**: no single step improves it, yet a different start would end much lower. With `k = 3` on the six renters, centres that start on A, B and C stop at inertia 27.0. Centres that start on A, C and E stop at 2.5.

> **Diagram:** `ml16-starts` — A Bad Start Stops at a Bad Answer. Same six renters and `k = 3`: start on A, B, C gives inertia `27.0`; start on A, C, E gives `2.5`.

**k-means++** lowers the risk. It picks the first centres one at a time, and rows far from the centres already chosen are more likely to be picked. So the starts are usually spread out. The count below runs the scaled renters from 100 different seeds.

```python
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from nestly import load_renters

X = StandardScaler().fit_transform(load_renters())

# One run per seed: how often does it end clearly above the best inertia of 22.8?
for init, n_init in [("random", 1), ("k-means++", 1), ("random", 10)]:
    scores = [KMeans(3, init=init, n_init=n_init, random_state=s).fit(X).inertia_ for s in range(100)]
    bad = sum(score > 25 for score in scores)
    print(init, n_init, "bad runs:", bad, "worst:", round(max(scores), 1))
# random 1 bad runs: 14 worst: 97.2
# k-means++ 1 bad runs: 0 worst: 22.8
# random 10 bad runs: 0 worst: 22.8
```

These groups are easy to separate. On messier data k-means++ can also miss, so `n_init=10` or more is a cheap safety net.

#### Scale First

k-means only knows distances. A budget differs by hundreds of euros, and a distance to the office differs by a few kilometres. Unscaled, the budget decides everything. Scale the features first, as in [topic 13](#13-preprocessing).

```python
import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

# Four renters: budget in EUR, maximum distance in km
X = np.array([[900, 1.0], [1100, 1.5], [920, 9.0], [1120, 8.5]])

raw = KMeans(2, n_init=10, random_state=42).fit_predict(X)
scaled = KMeans(2, n_init=10, random_state=42).fit_predict(StandardScaler().fit_transform(X))
print(raw)  # [1 0 1 0]
print(scaled)  # [1 1 0 0]
```

Unscaled, renters 1 and 3 share a group: they have a similar budget but live 8 km apart in their wishes. Scaled, the groups are "close to the centre" and "far out".

> **Diagram:** `ml16-scale` — Units Decide the Groups Until You Scale. Four renters: raw euros group them by budget; scaled features group them by distance.

On the full renter table the raw and scaled runs happen to find the same three groups, because budget alone already separates them. Do not count on that luck. Scaling is still a choice: it says that every feature matters about equally.

#### Choosing k: Elbow and Silhouette

Inertia cannot choose `k` alone. More centres always allow a lower best value, down to 0 when every distinct row has its own centre. Two checks help.

1. **Elbow.** Plot inertia against `k`. Look for the bend where one more group stops helping much.
2. **Silhouette.** For one row, `a` is its mean distance to the other rows of its group. `b` is its mean distance to the rows of the nearest other group. The score is `(b − a) / max(a, b)`, from −1 to 1. Near 1 means well placed, near 0 means between two groups, below 0 usually means the wrong group.
3. **`silhouette_score`** is the mean over all rows. It needs at least 2 groups. Higher is better.

```text
Renter C(11,5) in the groups {A,B} {C,D} {E,F}
  a = distance to D                              = 1.41
  b = mean distance to A and B (5.39, 4.47)      = 4.93   (E and F are further: 5.19)
  s = (4.93 − 1.41) / 4.93                       = 0.71
```

```python
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler
from nestly import load_renters

X = StandardScaler().fit_transform(load_renters())

for k in range(1, 7):
    km = KMeans(k, n_init=10, random_state=42).fit(X)
    sil = round(float(silhouette_score(X, km.labels_)), 3) if k > 1 else "-"
    print(k, round(km.inertia_, 1), sil)
# 1 450.0 -
# 2 98.4 0.708
# 3 22.8 0.747
# 4 19.9 0.588
# 5 17.3 0.443
# 6 14.8 0.311
```

Both point to 3: inertia falls from 98.4 to 22.8 and then barely moves, and the silhouette peaks. Real data is often less clear. Then pick the `k` whose groups people can name and use.

> **Diagram:** `ml16-elbow` — Three Groups: the Bend and the Peak Agree. Inertia `450` → `98.4` → `22.8` → `19.9`; silhouette peaks at `0.747` for `k = 3`.

#### Where k-means Fails

Each row joins the nearest centre, so the border between two groups is a straight cut halfway between the centres. That suits round groups of similar size and spread. It fails in other cases.

1. **Long or curved shapes.** Two long parallel bands get cut across the middle, not along the gap.
2. **Very different sizes or spreads.** A wide group of 300 points next to a tight group of 30 loses its edge: the small group takes some of it.
3. **Outliers.** A centre is a mean, and one extreme value drags a mean far. It can even take a whole group for itself (question 3).
4. **Categories.** A mean of district names means nothing. k-means needs numbers where "the middle" makes sense.
5. **No groups at all.** It still returns `k` groups. A result is not proof that groups exist.

```python
import numpy as np
from sklearn.cluster import KMeans
from sklearn.metrics import adjusted_rand_score

# A made-up shape: two long bands of 100 points each, 3 units apart
rng = np.random.default_rng(0)
x = rng.uniform(0, 10, 200)
band = np.repeat([0, 1], 100)
X = np.c_[x, band * 3 + rng.normal(0, 0.3, 200)]

km = KMeans(2, n_init=10, random_state=42).fit(X)
print(km.cluster_centers_.round(1))
# [[2.5 1.5]
#  [7.8 1.4]]
# 1 = found the true bands, about 0 = no better than chance
print(round(float(adjusted_rand_score(band, km.labels_)), 2))  # -0.0
```

> **Diagram:** `ml16-limits` — k-means Cuts Long Bands the Wrong Way. True bands are top and bottom; the two centres sit left and right, so the groups are left and right.

For these cases, use the methods of [topic 46](#46-clustering-in-depth) or the Gaussian mixtures of [topic 47](#47-gmm-density).

#### When to Use It & How to Approach Problems with It

1. **Segments.** "What kinds of renter or flat do we have?" with numeric features and no labels.
2. **A summary of many rows.** Replace thousands of rows by `k` typical ones.
3. **A new feature.** The group number, or the distances from `transform`, can feed a supervised model. Fit it inside the pipeline, on training data only.
4. **The recipe:** pick features that describe what "similar" should mean, remove errors, scale, try several `k`, check inertia, silhouette and group sizes, then describe each centre in real units.
5. **Not for:** predicting a known target (use a classifier), or finding odd shapes.

- **Strength — Simple and fast.** Two steps that are easy to explain, and they scale to large tables.
- **Strength — Readable result.** A centre is a typical row in the original features.
- **Weakness — You must choose k.** No score settles it for certain.
- **Weakness — Only round groups.** Shapes, unequal sizes and outliers mislead it.

> **Warning**
>
> k-means always returns `k` groups, even from pure noise. Check that the groups are stable and useful before anyone builds a campaign on them.

> **Tip**
>
> Always print the group sizes with `np.bincount(labels)`. A group with one or two rows usually points to an outlier or a typing error.

> **Key idea**
>
> Assign each row to its nearest centre, move each centre to the mean, repeat. Inertia never goes up, so the loop settles, but possibly in a local minimum.

> **Interview**
>
> Be ready to answer: Why scale? Why can two runs differ? How do you choose `k`? Why is inertia alone not enough? Name a shape where k-means fails.

### Questions

1. Write k-means yourself for the six renters

```text
Renters (budget in 100 EUR, area in 10 m2): (6,3) (7,3) (11,5) (10,6) (14,9) (13,10)
k = 2, start centres on the first two renters.
Return the group of each renter, the two centres and the inertia.
```

#### 1. The Two Steps from Scratch **Inertia 27.5**

Think of a loop with two lines inside: assign, then move. Stop when the assignments do not change. A real version must also handle a group that loses all its rows; this data never does.

```python
# Approach: assign to the nearest centre, move to the mean, stop when nothing changes
import numpy as np

X = np.array([[6, 3], [7, 3], [11, 5], [10, 6], [14, 9], [13, 10]], dtype=float)
centres = X[[0, 1]].copy()
labels = None

while True:
    # squared distance from every renter to every centre
    d = ((X[:, None, :] - centres[None, :, :]) ** 2).sum(axis=2)
    new = d.argmin(axis=1)
    if labels is not None and (new == labels).all():
        break
    labels = new
    centres = np.array([X[labels == k].mean(axis=0) for k in range(2)])

inertia = ((X - centres[labels]) ** 2).sum()
print(labels.tolist())  # [0, 0, 1, 1, 1, 1]
print(centres.tolist())  # [[6.5, 3.0], [12.0, 7.5]]
print(float(inertia))  # 27.5
# Cost: O(k · n · d) per pass for d features
```

```javascript
// Approach: assign to the nearest centre, move to the mean, stop when nothing changes
const X = [[6, 3], [7, 3], [11, 5], [10, 6], [14, 9], [13, 10]];
const dist2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const mean = (rows) => [0, 1].map((j) => rows.reduce((s, r) => s + r[j], 0) / rows.length);

let centres = [X[0], X[1]];
let labels = [];
while (true) {
    const next = X.map((p) => (dist2(p, centres[0]) <= dist2(p, centres[1]) ? 0 : 1));
    if (next.join() === labels.join()) break;
    labels = next;
    centres = [0, 1].map((k) => mean(X.filter((_, i) => labels[i] === k)));
}

const inertia = X.reduce((s, p, i) => s + dist2(p, centres[labels[i]]), 0);
console.log(JSON.stringify(labels));  // [0,0,1,1,1,1]
console.log(JSON.stringify(centres));  // [[6.5,3],[12,7.5]]
console.log(inertia);  // 27.5
// Cost: O(k · n · d) per pass for d features
```

#### 2. The Same Start in scikit-learn **Same answer**

Pass an array as `init` to give the start centres yourself. It is a good way to check your own code. With an array there is nothing to repeat, so `n_init=1`.

```python
# Approach: give KMeans the same two start centres and compare
import numpy as np
from sklearn.cluster import KMeans

X = np.array([[6, 3], [7, 3], [11, 5], [10, 6], [14, 9], [13, 10]], dtype=float)
km = KMeans(n_clusters=2, init=X[[0, 1]], n_init=1).fit(X)
print(km.labels_.tolist())  # [0, 0, 1, 1, 1, 1]
print(km.cluster_centers_.tolist())  # [[6.5, 3.0], [12.0, 7.5]]
print(float(km.inertia_))  # 27.5
# Trade-off: the library is faster and tested; your loop shows what happens inside
```

> **Interactive animation:** `ml16-q1-by-hand`

2. Mia and Omar ran k-means on the same renters and got different groups. Why?

```text
Six renters, k = 3. Mia's run started on renters A, B, C. Omar's started on A, C, E.
Which result should the team keep?
```

#### 1. One Start, Taken on Trust **Inertia 27.0**

One run only finds the nearest place where the loop stands still. Here A and B each get a centre of their own, and one centre has to serve the other four renters.

```python
# Approach: a single run from an unlucky start
import numpy as np
from sklearn.cluster import KMeans

X = np.array([[6, 3], [7, 3], [11, 5], [10, 6], [14, 9], [13, 10]], dtype=float)
km = KMeans(3, init=X[[0, 1, 2]], n_init=1).fit(X)
print(km.labels_.tolist(), float(km.inertia_))  # [0, 1, 2, 2, 2, 2] 27.0
# Trade-off: fast, but the answer depends on luck
```

#### 2. Several Starts, Keep the Lowest Inertia **Inertia 2.5**

For the same data and the same `k`, lower inertia is better. So run several starts and keep the winner. `n_init` does exactly this. Do not compare inertia between different `k` or differently scaled data.

```python
# Approach: ten k-means++ starts, the lowest inertia wins
import numpy as np
from sklearn.cluster import KMeans

X = np.array([[6, 3], [7, 3], [11, 5], [10, 6], [14, 9], [13, 10]], dtype=float)
km = KMeans(3, n_init=10, random_state=42).fit(X)
groups = sorted("".join("ABCDEF"[i] for i in np.flatnonzero(km.labels_ == k)) for k in range(3))
print(groups, float(km.inertia_))  # ['AB', 'CD', 'EF'] 2.5
# Trade-off: ten times the work of one run, for a much safer answer
```

The team should keep the second result. They should also fix `random_state`, and compare groups by their members: the label numbers can swap between runs.

> **Interactive animation:** `ml16-q2-starts`

3. One new renter record, and two segments melt into one

```text
The renter table had three clear groups of 50. Someone typed a budget of 20000 EUR
instead of 2000 for one new renter. The silhouette score went up. Is the new model better?
```

#### 1. Trust the Score **Looks better, is worse**

The score rose from 0.747 to 0.774, so it is tempting to ship. Print the group sizes before you believe it.

```python
# Approach: refit and look only at the score, then at the sizes
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler
from nestly import load_renters

renters = load_renters()
renters.loc[len(renters)] = [20000, 55, 1.5]
X = StandardScaler().fit_transform(renters)
km = KMeans(3, n_init=10, random_state=42).fit(X)
print(round(float(silhouette_score(X, km.labels_)), 3))  # 0.774
print(np.bincount(km.labels_))  # [100   1  50]
# Trade-off: one number hid that a whole segment was lost
```

One group holds a single renter. The other two kinds with a shorter distance, 100 people, are now one group. The score is high because the lonely point is very far from everybody.

#### 2. Fix the Data, Then Cluster **Three groups back**

Check the ranges before clustering. A budget above a limit that the business agrees on is an error to repair, not a segment. Here the row is dropped.

```python
# Approach: remove impossible values first, then fit and check the sizes
import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from nestly import load_renters

renters = load_renters()
renters.loc[len(renters)] = [20000, 55, 1.5]

# 5000 EUR is our business limit for a believable monthly budget
clean = renters[renters["budget_eur"] <= 5000]
km = KMeans(3, n_init=10, random_state=42).fit(StandardScaler().fit_transform(clean))
print(len(renters) - len(clean), np.bincount(km.labels_))  # 1 [50 50 50]
# Trade-off: the limit is a human decision, so write it down and keep the removed rows for review
```

<a id="17-pca"></a>

## 17. Dimensionality Reduction with PCA

### Theory

- **Does** `Fewer columns, most of the spread` <!-- great -->
- **Uses the target y** `No` <!-- ok -->
- **Scale first** `Almost always` <!-- good -->

**Dimensionality reduction** means describing each row with fewer numbers than before. A **dimension** is one column of the data. **PCA** (principal component analysis) is the most common way to do it. It builds new columns, called **principal components**, as weighted sums of the old ones. The first one captures as much of the spread as a single column can. The second captures the most of what is left, and so on.

It exists because columns often repeat each other. Nestly records the area of a flat, its rooms, its windows and its radiators. A big flat scores high on all four. That is close to one fact, written four times.

1. **Centre the data.** PCA subtracts the mean of each column. scikit-learn does this for you.
2. **The first component is the direction of largest variance.** **Variance** is the average squared distance from the mean: a measure of spread.
3. **Each next component is at a right angle to the earlier ones.** So it adds something the earlier ones did not say.
4. **Components are sorted.** The first explains the most variance, the last the least.
5. **Keeping all of them loses nothing.** The data is only rotated. You save columns by dropping the last ones.

#### Correlated Columns Repeat Each Other

Two columns are **correlated** when they tend to rise and fall together. Take the eight flats in `SMALL` and put area and rooms on the same scale. The dots lie close to a diagonal line. Where a flat sits along that line says almost everything about its size.

1. **Draw a new axis along the line.** This is the first component. Read it as "size".
2. **Measure each flat along the new axis.** That number is the flat's **score**.
3. **The second axis crosses at a right angle.** It holds the small rest: more or fewer rooms than the area suggests.

> **Diagram:** `ml17-new-axis` — Two Size Columns Become Almost One. The path in words: eight flats in scaled area and rooms → the first axis along the diagonal → 98% of the variance on it, 2% across it.

For two scaled columns with correlation `r`, there is a shortcut. The two directions are the two diagonals. When `r` is positive, the shares of variance are `(1 + r) / 2` and `(1 − r) / 2`.

```text
Example 1: Area and rooms of the eight flats
  correlation r            =  0.959
  share of component 1     =  (1 + 0.959) / 2  =  0.979
  share of component 2     =  (1 − 0.959) / 2  =  0.021
```

> **Analogy** 🎬
>
> **Picture it — the shadow of a pencil**
>
> Hold a pencil under a lamp. Turn it and the shadow on the table gets longer or shorter. The longest shadow shows the most about the pencil.
>
> PCA turns an axis through the cloud of dots until the shadow of the dots on it is longest. Draw the dots, draw the axis, and track how far the shadows spread.

> **Interactive animation:** `ml17-turn-axis`

#### How a Row Gets Its New Numbers

`fit` learns two things from the data: the column means (`mean_`) and the directions (`components_`). Each row of `components_` holds one weight per old column. `transform` then does simple arithmetic.

1. **Subtract the mean** from each column of the row.
2. **Multiply by the weights** of a component, column by column.
3. **Add them up.** The sum is the row's score on that component.
4. **Repeat for each component** you keep.

> **Diagram:** `ml17-one-flat` — One Flat Goes from Two Numbers to One Score. The path in words: 120 m² and 4 rooms → scaled to 1.771 and 1.386 → each times 0.707 and added → score 2.23.

```python
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
from nestly import SMALL

Z = StandardScaler().fit_transform(SMALL[["area_m2", "rooms"]])
pca = PCA(n_components=2).fit(Z)
print(pca.components_.round(3).tolist())  # [[0.707, 0.707], [0.707, -0.707]]
print(pca.explained_variance_ratio_.round(3))  # [0.979 0.021]
# flat 8 (120 m2, 4 rooms): its scaled values, then its two scores
print(Z[7].round(3), pca.transform(Z)[7].round(3))  # [1.771 1.386] [2.232 0.272]
```

The sign of a component has no meaning. `(0.707, 0.707)` and `(−0.707, −0.707)` describe the same axis. scikit-learn fixes the signs by a rule, so repeated fits agree, but another tool may show them flipped.

#### How Many Components to Keep

`explained_variance_ratio_` gives the share of the total variance that each kept component explains. Add the shares from the left to see what you keep in total.

Here is a wider table. Lena's listing form asks five size questions: area, rooms, windows, radiators and the length of the outer walls. The last three are made up from the area plus some noise.

```python
import numpy as np
import pandas as pd
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats, rng = load_flats(), np.random.default_rng(0)
area = flats["area_m2"].to_numpy()
sizes = pd.DataFrame({"area_m2": area, "rooms": flats["rooms"],
                      "windows": (area / 12 + rng.normal(0, 0.8, 200)).round(),
                      "radiators": (area / 18 + rng.normal(0, 0.6, 200)).round(),
                      "wall_m": (4.5 * np.sqrt(area) + rng.normal(0, 2, 200)).round(1)})
Z = StandardScaler().fit_transform(sizes)
ratios = PCA().fit(Z).explained_variance_ratio_
print(ratios.round(3))  # [0.899 0.063 0.022 0.013 0.004]
print(ratios.cumsum().round(3))  # [0.899 0.961 0.983 0.996 1.   ]
# a fraction: "keep enough components to explain more than 95%"
print(PCA(n_components=0.95).fit(Z).n_components_)  # 2
```

> **Diagram:** `ml17-scree` — Two Components Are Enough to Pass 95%. The path in words: bars for the five shares → running total 89.9% → 96.1% → the 95% line is crossed at component 2.

You can set `n_components` in these ways:

1. **A whole number** such as `2`: keep exactly that many. Use it for a plot.
2. **A fraction** between 0 and 1 such as `0.95`: keep the fewest components that explain more than that share. The result is in `n_components_`.
3. **Left unset** (`None`, the default): keep all of them, `min(rows, columns)`. Use it to look at the ratios first.

A plot of the shares, component by component, is called a **scree plot**. Look for the point after which the bars stay small. It is a rule of thumb, not a test.

#### Scale First

PCA centres the columns but does not scale them. Variance depends on the unit. Budget in euros has a standard deviation of about 346. Distance in kilometres has one of about 2.6. Without scaling, "the direction of largest variance" is simply the budget column.

> **Diagram:** `ml17-scale-first` — Without Scaling the Budget Column Is the Whole First Component. The path in words: renter columns → unscaled weights 0.997, 0.072, 0.005 with 99.9% → scaled weights 0.573, 0.604, 0.555 with 88.2%.

Put `StandardScaler` in front, as in [topic 13](#13-preprocessing). The exception: all columns share one unit and you want the larger spread to count for more.

> **Warning**
>
> A huge first ratio, such as 99.9%, often means that one column has large units. It does not mean that PCA found a deep pattern. Check the scales before you celebrate.

#### What PCA Is Used For

1. **Plotting.** Keep 2 components and draw a scatter plot. You can then look at data with many columns, for example the groups from [topic 16](#16-kmeans).
2. **Speeding up a model.** Fewer columns mean less arithmetic. A [k-nearest neighbours](#7-knn) search compares 2 numbers per flat instead of 5.
3. **Removing noise.** Keep the main components, then map back with `inverse_transform`. What the dropped components held is gone, and much of it was noise.

```python
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
from nestly import load_renters

renters = load_renters()
pca = PCA(n_components=2)
points = pca.fit_transform(StandardScaler().fit_transform(renters))
print(points.shape)  # (150, 2)
print(round(pca.explained_variance_ratio_.sum(), 3))  # 0.983
# renter 1: a large budget, area and distance give a high first score
print(points[0].round(2))  # [2.15 0.4 ]
```

For noise, imagine five agents who each measure the floor area of 200 flats. Each reading is off by about 8 m². All five columns use the same unit, so no scaling is needed.

```python
import numpy as np
from sklearn.decomposition import PCA
from nestly import load_flats

true = load_flats()["area_m2"].to_numpy()[:, None]
measured = true + np.random.default_rng(0).normal(0, 8, (200, 5))
pca = PCA(n_components=1)
# down to 1 number per flat, then back to 5 columns
cleaned = pca.inverse_transform(pca.fit_transform(measured))
rmse = lambda m: np.sqrt(((m - true) ** 2).mean())
print(round(rmse(measured), 1), round(rmse(cleaned), 1))  # 7.8 3.7
```

This works because all five columns share one signal and have separate noise. If a small component holds real information, dropping it removes that too.

#### Components Are Hard to Name

A component is a mixture of all the old columns. In the size table, the first one gives weights between 0.41 and 0.47 to all five columns. "Overall size" is a fair name. The second gives 0.91 to rooms and small negative weights to the rest: perhaps "more rooms than the size suggests".

1. **A name is your reading, not a result.** PCA returns weights only.
2. **Later components get harder to read.** Many weights with mixed signs have no plain meaning.
3. **If you must explain the model to a landlord,** keep the original columns, or pick a few of them. See [topic 36](#36-feature-selection).

#### PCA Inside a Pipeline

PCA learns means and directions from data, so it must learn them from the training rows only. A [pipeline](#14-pipelines) does that for you: scale, then PCA, then the model.

> **Diagram:** `ml17-pipeline` — PCA Learns from the Training Rows Only. The path in words: 150 training flats fit the scaler, PCA and model → the 50 test flats pass through the same fitted steps → a prediction.

```python
from sklearn.decomposition import PCA
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony", "rent_eur"]]
y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
model = make_pipeline(StandardScaler(), PCA(n_components=4), LogisticRegression()).fit(X_train, y_train)
print(model[:-1].transform(X_test).shape)  # (50, 4)
print(round(model.score(X_test, y_test), 2))  # 0.66
plain = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_train, y_train)
print(round(plain.score(X_test, y_test), 2))  # 0.82
```

The pipeline is correct, yet PCA hurts here: 0.82 falls to 0.66. Always answering "not rented" would already score 0.64. The useful signal sat in the dropped directions. Compare with and without the step every time.

In a grid search, the parameter is called `pca__n_components`, so [cross-validation](#15-cv-and-tuning) can choose it.

PCA does not accept missing values, so impute before it. It builds straight axes only, so it cannot unroll a curved shape. [Topic 48](#48-pca-in-depth) covers solvers, data too large for memory and sparse data. [Topic 49](#49-manifold-learning) covers curved shapes.

> **Tip**
>
> Before choosing a number, fit `PCA()` on the scaled training data and print `explained_variance_ratio_.cumsum()`. One line shows how much the columns repeat each other.

#### When to Use It & How to Approach Problems with It

1. **Many correlated numeric columns** (sensor readings, pixels, survey answers): try PCA.
2. **"Show me the data"** with more than 3 columns: scale, keep 2 components, plot, and report the share they explain.
3. **A slow model on wide data:** add PCA to the pipeline and tune `n_components`. Keep it only if the score holds.
4. **Noisy repeated measurements:** reduce, then `inverse_transform`.
5. **Skip it** when the columns are barely correlated, when each column must be explained, or when a few columns already work well.

The recipe: split, scale, fit PCA on the training rows, read the cumulative ratios, then compare the score with and without PCA.

- **Strength — Removes repetition.** Correlated columns collapse into a few uncorrelated ones.
- **Strength — Cheap to try.** It is one pipeline step and needs no target.
- **Weakness — Ignores the target.** A direction with little variance can matter most for the prediction.
- **Weakness — Hard to explain.** Each component mixes all the columns.

> **Key idea**
>
> PCA rotates the data so that the first axes hold the most variance. You then keep the first few axes and drop the rest.

> **Interview**
>
> Expect "Is PCA feature selection?" It is not. Selection keeps some original columns. PCA builds new ones, and each needs all the old columns to be measured. Expect also "Why scale?" and "Does more variance mean more useful?"

### Questions

1. Turn area and rooms into one size score by hand

```text
The eight flats in SMALL have these values.
  area_m2: 30 45 50 62 70 85 100 120
  rooms:    1  2  2  2  3  3   4   4
Build one "size score" per flat. How much of the variance does it keep?
```

#### 1. By Hand with the Correlation **Keeps 98%**

Scale both columns: subtract the mean, divide by the standard deviation. With two scaled columns that rise together, the first axis is always the diagonal. So the score is `(z_area + z_rooms) / √2`, and the share is `(1 + r) / 2`.

```python
# Approach: scale, correlate, project on the diagonal.
import numpy as np

area = np.array([30, 45, 50, 62, 70, 85, 100, 120])
rooms = np.array([1, 2, 2, 2, 3, 3, 4, 4])
za = (area - area.mean()) / area.std()
zr = (rooms - rooms.mean()) / rooms.std()
r = (za * zr).mean()
score = (za + zr) / np.sqrt(2)
print(round(float(r), 3), round(float((1 + r) / 2), 3))  # 0.959 0.979
print([f"{s:.2f}" for s in score])
# ['-2.17', '-1.08', '-0.96', '-0.65', '0.26', '0.64', '1.73', '2.23']
# Trade-off: this shortcut works for exactly two scaled columns with a positive correlation.
```

```javascript
// Approach: scale, correlate, project on the diagonal.
const area = [30, 45, 50, 62, 70, 85, 100, 120];
const rooms = [1, 2, 2, 2, 3, 3, 4, 4];
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const scale = (a) => {
    const m = mean(a), sd = Math.sqrt(mean(a.map((v) => (v - m) ** 2)));
    return a.map((v) => (v - m) / sd);
};
const za = scale(area), zr = scale(rooms);
const r = mean(za.map((v, i) => v * zr[i]));
console.log(r.toFixed(3), ((1 + r) / 2).toFixed(3));  // 0.959 0.979
console.log(za.map((v, i) => ((v + zr[i]) / Math.SQRT2).toFixed(2)).join(" "));
// -2.17 -1.08 -0.96 -0.65 0.26 0.64 1.73 2.23
// Trade-off: this shortcut works for exactly two scaled columns with a positive correlation.
```

#### 2. The Same with scikit-learn **Any number of columns**

The pipeline does the scaling and the projection for any number of columns. The scores match the hand result. With other data the sign could be flipped, which changes nothing.

```python
# Approach: StandardScaler, then PCA with one component.
from sklearn.decomposition import PCA
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import SMALL

pipe = make_pipeline(StandardScaler(), PCA(n_components=1))
score = pipe.fit_transform(SMALL[["area_m2", "rooms"]])[:, 0]
print(score.round(2))  # [-2.17 -1.08 -0.96 -0.65  0.26  0.64  1.73  2.23]
print(round(pipe[-1].explained_variance_ratio_[0], 3))  # 0.979
# Cost: one fit on a small matrix; you give up reading the score in m2 or rooms.
```

> **Interactive animation:** `ml17-q1-by-hand`

2. One component explains 99.9% of the variance: find the bug

```text
Mia reduces the renter table (budget_eur, wanted_area_m2, max_distance_km) to one component.
It explains 99.9% of the variance. Omar asks: "So renters differ in only one way?"
```

#### 1. PCA on the Raw Columns **Only the budget**

The result is too good, so read `components_`. A weight near 1 on one column and near 0 on the others means the component is that column under a new name. Budget has the largest numbers, so it has the largest variance.

```python
# Approach: fit PCA on the raw columns and read the weights, not only the ratio.
from sklearn.decomposition import PCA
from nestly import load_renters

renters = load_renters()
print(renters.std().round(1).tolist())  # [345.9, 27.2, 2.6]
pca = PCA(n_components=1).fit(renters)
print(pca.explained_variance_ratio_.round(3))  # [0.999]
print(pca.components_.round(3))  # [[0.997 0.072 0.005]]
# Trade-off: no scaling step to write, but the unit of a column decides the answer.
```

#### 2. Scale, Then PCA **88% and all three**

Standardise first, so every column has variance 1. Now the first component uses all three columns about equally: renters with a large budget also want more space and accept a longer way. The honest answer to Omar is "mostly, about 88%".

```python
# Approach: put StandardScaler in front of PCA.
from sklearn.decomposition import PCA
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_renters

pipe = make_pipeline(StandardScaler(), PCA()).fit(load_renters())
print(pipe[-1].explained_variance_ratio_.round(3))  # [0.882 0.101 0.017]
print(pipe[-1].components_[0].round(3))  # [0.573 0.604 0.555]
# Trade-off: a smaller headline number that describes the renters and not the units.
```

> **Interactive animation:** `ml17-q2-scaling`

3. Keeping 90% of the variance made the rent model worse

```text
Mia predicts rent from the five size columns plus distance_km and age_years.
She adds PCA(n_components=0.9) to speed things up. The error goes up. Why, and what should she do?
```

#### 1. Keep 90% of the Variance **MAE 65 EUR**

PCA never looks at the rent. It keeps what varies most among the columns, which is not the same as what predicts the target. Compare the test error with and without the step.

```python
# Approach: compare linear regression with and without PCA(0.9).
import numpy as np
import pandas as pd
from sklearn.decomposition import PCA
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats, rng = load_flats(), np.random.default_rng(0)
area = flats["area_m2"].to_numpy()
X = pd.DataFrame({"area_m2": area, "rooms": flats["rooms"],
                  "windows": (area / 12 + rng.normal(0, 0.8, 200)).round(),
                  "radiators": (area / 18 + rng.normal(0, 0.6, 200)).round(),
                  "wall_m": (4.5 * np.sqrt(area) + rng.normal(0, 2, 200)).round(1),
                  "distance_km": flats["distance_km"], "age_years": flats["age_years"]})
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

for steps in ([PCA(n_components=0.9)], []):
    model = make_pipeline(StandardScaler(), *steps, LinearRegression()).fit(X_train, y_train)
    kept = model[-1].n_features_in_
    print(kept, round(mean_absolute_error(y_test, model.predict(X_test))))
# 3 65
# 7 58
# Trade-off: 3 columns instead of 7, paid with about 7 EUR more error per flat.
```

#### 2. Let Cross-Validation Choose **All 7 kept**

Treat `n_components` as a hyper-parameter and score it on the rent error. Here the error keeps falling up to 7, even for the last component with 0.3% of the variance. That component mostly separates the true area from the noisier size columns. The decision: remove PCA from this model.

```python
# Approach: grid search over pca__n_components, scored by MAE on the training folds.
import numpy as np
import pandas as pd
from sklearn.decomposition import PCA
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

flats, rng = load_flats(), np.random.default_rng(0)
area = flats["area_m2"].to_numpy()
X = pd.DataFrame({"area_m2": area, "rooms": flats["rooms"],
                  "windows": (area / 12 + rng.normal(0, 0.8, 200)).round(),
                  "radiators": (area / 18 + rng.normal(0, 0.6, 200)).round(),
                  "wall_m": (4.5 * np.sqrt(area) + rng.normal(0, 2, 200)).round(1),
                  "distance_km": flats["distance_km"], "age_years": flats["age_years"]})
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

pipe = make_pipeline(StandardScaler(), PCA(), LinearRegression())
search = GridSearchCV(pipe, {"pca__n_components": range(1, 8)}, cv=5, scoring="neg_mean_absolute_error")
search.fit(X_train, y_train)
print(search.best_params_)  # {'pca__n_components': 7}
print((-search.cv_results_["mean_test_score"]).round(1))  # [107.5  79.8  75.1  74.4  74.1  73.9  69.1]
# Cost: 7 settings × 5 folds = 35 fits, plus one refit on all training rows.
```

> **Interactive animation:** `ml17-q3-threshold`

<a id="advanced"></a>

## Advanced

Everything else in depth: how each model family works inside, boosting and its libraries, feature engineering, text, imbalanced data, leakage, evaluation and calibration, interpretation, unsupervised learning, time series, neural networks and running models in production, then a case study and a problem-solving toolkit.

<a id="unit-4"></a>

## Unit 4 — Linear Models & Kernels in Depth

How linear models are solved, how a penalty keeps them simple, what to do when the target is a count or the data has outliers, and how kernels bend a straight line.

---

<a id="19-least-squares-solvers"></a>

## 19. Inside Least Squares: Normal Equation, SVD & Solvers

### Theory

- **Objective** `min Σ (y − Xw)²` <!-- great -->
- **LinearRegression** `SVD-based lstsq` <!-- great -->
- **Cost (dense)** `O(max(n, p) · min(n, p)²)` <!-- good -->
- **Main risk** `Collinear or badly scaled columns` <!-- bad -->

[Topic 4](#4-linear-regression) fitted a line and [topic 5](#5-gradient-descent) reached it in small steps. Least squares can also be solved directly, with no learning rate. This topic opens that box: what the formula is, how the library really computes it, and when the answer cannot be trusted.

`X` is the table of features (`n` rows, `p` columns), `y` the targets and `w` the weights. Four facts hold the topic together:

1. **The target.** Pick `w` so that the sum of squared misses `Σ (y − Xw)²` is as small as possible.
2. **The condition at the bottom.** At the minimum the slope is zero. That gives the **normal equation**: `XᵀX w = Xᵀy`. `Xᵀ` is `X` turned on its side.
3. **The intercept.** Subtract each column's mean from `X` and the mean of `y` from `y` (centring). Solve for the weights, then set `intercept = mean(y) − mean(X) · w`.
4. **Uniqueness.** There is one best `w` only if no column can be built from the others. Such a matrix has **full column rank**.

#### The Normal Equation, and Why Nobody Inverts It

With one feature, centring turns the normal equation into one division. For the eight flats in `SMALL`:

```text
mean area = 70.25 m2        mean rent = 1066.25 EUR
Σ (x − 70.25)²              =  6313.5
Σ (x − 70.25)(y − 1066.25)  = 58167.5
w = 58167.5 / 6313.5        =  9.213
b = 1066.25 − 9.213 × 70.25 =  419.0
```

With many features you would write `w = (XᵀX)⁻¹ Xᵀy`. Correct on paper, weak on a computer, for two reasons:

1. **Squaring hurts.** The **condition number** says how much a solve can magnify small errors. Building `XᵀX` squares it. A float64 number holds only about 16 digits.
2. **Some matrices have no inverse.** If two columns carry the same information, `XᵀX` is singular. The formula then has no answer, or returns one without telling you it is fragile.

The test below uses two almost equal columns: the centred area, and the area plus a tiny bit of the distance. The target is built from them with weights 3 and 7, with no noise. A good solver must return `[3, 7]`.

```python
import numpy as np
from nestly import load_flats

flats = load_flats()
a = (flats.area_m2 - flats.area_m2.mean()).to_numpy()
d = (flats.distance_km - flats.distance_km.mean()).to_numpy()
X = np.column_stack([a, a + 1e-6 * d])
y = X @ [3.0, 7.0]

print(f"{np.linalg.cond(X):.1e}  {np.linalg.cond(X.T @ X):.1e}")  # 2.1e+07  4.3e+14
# normal equation: build X'X, then solve
print(np.linalg.solve(X.T @ X, X.T @ y).round(2))  # [2.56 7.44]
# SVD-based least squares: works on X itself
print(np.linalg.lstsq(X, y, rcond=None)[0].round(2))  # [3. 7.]
```

> **Diagram:** `ml19-two-routes` — Building XᵀX Squares the Condition Number. Two paths from the same `X`: normal equation → `4.3e+14` → `[2.56, 7.44]`; SVD on `X` → `2.1e+07` → `[3, 7]`.

#### What LinearRegression Does in 1.10

`LinearRegression` never forms an inverse. For dense data (an ordinary array) it runs these steps. **Sparse** data is mostly zeros, stored without them.

1. **Centre** `X` and `y` (if `fit_intercept=True`). With `sample_weight` the means are weighted, and each row is multiplied by `√weight`.
2. **Call SciPy `lstsq`** on the centred data. It uses the **SVD** (singular value decomposition), which splits `X` into `U · S · Vᵀ`.
3. **Read the singular values.** `S` holds one number per independent direction in the data. A large one is a direction with lots of spread. A value near zero means a column adds almost nothing new.
4. **Cut the tiny ones.** A singular value smaller than `tol × largest` counts as zero. The default is `tol=1e-6`. Since 1.9 this applies to dense data too.
5. **Divide and rotate back:** `w = V · (Uᵀy / S)`, skipping the cut directions. When directions are cut, you get the shortest weight vector among the equally good ones.
6. **Set the intercept** from the means.

You can inspect the result: `rank_` is the number of directions kept and `singular_` holds the values. Two other routes exist. Sparse `X` goes to the iterative solver `lsqr`, with `tol` as its stopping rule. `positive=True` goes to SciPy `nnls`.

```python
from sklearn.linear_model import LinearRegression
from nestly import load_flats

flats = load_flats()
cols = ["area_m2", "distance_km", "age_years", "has_balcony"]
model = LinearRegression().fit(flats[cols], flats.rent_eur)

print(model.coef_.round(2))  # [  9.77 -24.19  -1.81  62.28]
print(round(model.intercept_, 1))  # 472.2
print(model.rank_)  # 4
print(model.singular_.round(1))  # [474.6 251.5  44.8   7. ]
```

The cut-off depends on the units, because `LinearRegression` centres the columns but does not scale them. Store area in square kilometres and distance in metres. The area column becomes so small that it falls under the cut-off, and the model silently loses its most useful feature. `rank_` drops from 2 to 1.

> **Diagram:** `ml19-cutoff` — A Column in Tiny Units Falls Below the Cut-off. Singular values `44947` and `0.00047`; cut-off `1e-6 × 44947 = 0.045`; the second value is below it, so it is dropped.

#### Collinear Features and Ill-Conditioning

**Collinear** columns move together. A matrix with nearly collinear columns is **ill-conditioned**: tiny changes in `y` cause large changes in `w`.

Suppose a Nestly import adds `area_sqft`, the area in square feet, rounded to whole numbers. Both columns say the same thing. The only difference is the rounding error. The model may use that difference to chase noise: a large positive weight on one column, a large negative weight on the other.

1. **Predictions stay fine.** Every pair with `w_m2 + 10.76 × w_sqft ≈ 10` fits about equally well.
2. **Weights do not.** On new samples of flats the pair jumps around.
3. **How to detect it.** Look at `np.linalg.cond` of the centred matrix. Or compute the **VIF** (variance inflation factor) of each column with statsmodels: `1` is ideal, and above about `5` is its rule of thumb for trouble.
4. **What to do.** Drop one of the twins, or combine them. If you must keep both, use `Ridge` ([topic 20](#20-regularisation)).

> **Diagram:** `ml19-collinear-valley` — Many Weight Pairs Fit the Twins Equally Well. Five samples of flats give pairs from `(−12, 138)` to `(−39, 427)`, all close to one straight line.

#### Cost, Memory and When to Iterate

For `n` rows and `p` columns, dense least squares costs about `max(n, p) · min(n, p)²` operations. The smaller side is squared.

```text
rows n      columns p    max(n,p) × min(n,p)²
10 000             20    4 × 10⁶      trivial
1 000 000         100    1 × 10¹⁰     grows in step with n
2 000          20 000    8 × 10¹⁰     many columns: now n is the squared side
100 000        10 000    1 × 10¹³     too slow for a direct solve
```

Memory matters too. A dense `X` of 1 000 000 × 100 float64 values takes 0.8 GB, and the solver needs working room on top. Switch to an iterative method in these cases:

1. **Sparse data**, such as word counts. A direct dense solve would fill in all the zeros. `LinearRegression` uses `lsqr` here by itself.
2. **Both `n` and `p` large.** Use `Ridge` with `lsqr`, `sparse_cg`, `sag` or `saga`.
3. **Data that does not fit in memory.** Use `SGDRegressor` with `partial_fit` ([topic 23](#23-sgd-online)).

An iterative solver starts from a guess and improves it until a tolerance is met. You trade exactness for speed or memory, so you must check that it got close enough.

#### The Ridge Solvers

**Ridge** adds `alpha × Σ w²` to the squared error. The penalty keeps the weights small, and it makes the problem solvable even with twin columns. Its normal equation is `(XᵀX + alpha·I) w = Xᵀy`, where `I` has ones on the diagonal. [Topic 20](#20-regularisation) covers how to choose `alpha`. Here the question is how it is solved.

1. **`auto`** (default). With `positive=True` it picks `lbfgs`. Otherwise dense data gets `cholesky` and sparse data gets `sparse_cg`.
2. **`cholesky`**. Builds `XᵀX` (or `XXᵀ` when `p > n`) and factorises it. Fast, but memory grows with the square of the smaller side. If the matrix is singular, it falls back to `svd`.
3. **`svd`**. The most stable choice, also the slower one. Dense data only.
4. **`lsqr`**. Iterative least squares from SciPy. Usually very fast. Works on sparse data.
5. **`sparse_cg`**. Conjugate gradient: only multiplies by `X` and `Xᵀ`, never builds `XᵀX`. For large sparse data.
6. **`sag`** and **`saga`**. Gradient methods that use one row at a time. For large `n` and `p`. They need features on similar scales. `random_state` fixes the row order.
7. **`lbfgs`**. Only for `positive=True`.

The model records its choice in `solver_`. `n_iter_` is filled for `sag`, `saga` and `lsqr`. The default `tol` of `Ridge` is `1e-4`. Since 1.10, `sag` and `saga` also use `sample_weight` when they choose their step size.

```python
from scipy import sparse
from sklearn.linear_model import Ridge
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "distance_km", "age_years"]]
y = flats.rent_eur

print(Ridge().fit(X, y).solver_)  # cholesky
print(Ridge().fit(sparse.csr_matrix(X.to_numpy()), y).solver_)  # sparse_cg
print(Ridge(positive=True).fit(X, y).solver_)  # lbfgs
for name in ["svd", "lsqr"]:
    print(name, Ridge(solver=name).fit(X, y).coef_.round(1))
# svd [  9.7 -23.2  -1.7]
# lsqr [  9.7 -23.2  -1.7]
```

> **Diagram:** `ml19-solver-choice` — Which Solver Ridge Picks, and When to Override It. Check `positive`, then sparse or dense: `lbfgs`, `sparse_cg` or `cholesky`.

#### Non-Negative Weights and Sample Weights

`positive=True` forces every weight to be `≥ 0`. Use it when a negative effect makes no sense, such as the price of an extra item. It works on dense data only. A weight that wants to be negative is pinned at `0`, so first turn the feature round so that "more" means "better".

```python
from sklearn.linear_model import LinearRegression
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "distance_km", "age_years"]]
y = flats.rent_eur

print(LinearRegression().fit(X, y).coef_.round(2))  # [  9.71 -23.25  -1.7 ]
# distance and age lower the rent, so their weights are pinned at zero
print(LinearRegression(positive=True).fit(X, y).coef_.round(2))  # [9.7 0.  0. ]
# flip them into "closeness" and "newness"
flipped = X.assign(distance_km=-X.distance_km, age_years=-X.age_years)
print(LinearRegression(positive=True).fit(flipped, y).coef_.round(2))  # [ 9.71 23.25  1.7 ]
```

`sample_weight` makes some rows count more: the fit minimises `Σ sᵢ (yᵢ − ŷᵢ)²`. A weight of 3 gives the same line as writing the row three times. Use it for grouped rows ("this line stands for 40 flats") or to trust fresh data more. Question 1 works it out by hand.

#### The Assumptions and What Breaks

Least squares always returns numbers. They mean what you hope only when these hold:

1. **The relationship is linear.** If it curves, the residuals (real value − prediction) show a bend. Add curved features ([topic 22](#22-nonlinear-features)).
2. **Errors are independent.** Monthly demand figures often miss in the same direction for several months. You then have less information than the row count suggests. Use time-aware validation and models.
3. **Errors have the same spread everywhere.** Rents of big flats may vary more than rents of small ones (**heteroscedasticity**). The line can still be sensible, but the usual error bars are wrong. statsmodels offers weighted least squares and robust standard errors.
4. **Errors are roughly Gaussian (bell-shaped).** Minimising squares is then the maximum likelihood estimate: the weights that make the observed rents most probable. With long tails or typos, one row can drag the line. A rent typed as 14500 instead of 1450 moves the `SMALL` slope from 9.2 to 112.0. See robust losses in [topic 21](#21-glm-robust).
5. **No column is built from the others.** Otherwise single weights have no meaning.

Plot the residuals against the predictions. A flat, even band is good. A bend or a funnel tells you which rule broke.

> **Diagram:** `ml19-residuals` — The Shape of the Residuals Names the Broken Assumption. Even band: fine. Bend: not linear. Funnel: unequal spread.

> **Analogy** ⚖️
>
> **Picture it — two people carrying one table**
>
> Two friends carry a heavy table. You can weigh the table, so you know their total effort exactly. If they stand at the same corner, you cannot tell who carries how much. One may push down while the other lifts twice as hard, and the table stays level.
>
> Twin columns are those two friends. The prediction is the table. In your head, track the total first, and only then ask whether the split between columns is pinned down.

> **Interactive animation:** `ml19-lstsq-steps`

#### When to Use It & How to Approach Problems with It

1. **A number to predict, up to a few thousand dense columns.** Start with `LinearRegression`. There is nothing to tune.
2. **Weights look absurd or flip sign between samples.** Check `rank_`, the condition number and VIF. Remove twins or move to `Ridge`.
3. **A feature seems to have no effect at all.** Compare the column scales. Put `StandardScaler` in a pipeline ([topic 14](#14-pipelines)).
4. **Sparse or very wide data.** Use `Ridge` and let `auto` choose, or set `lsqr` or `sparse_cg`.
5. **An iterative solver.** Scale first, look at `n_iter_`, and compare once with a direct solver on a sample.

- **Strength — Direct and repeatable.** No learning rate, no random start, and the same answer on every run.
- **Strength — Honest diagnostics.** `rank_` and `singular_` show what the data can and cannot determine.
- **Weakness — Cost grows with the square of the smaller side.** Very large problems need iterative solvers.
- **Weakness — Squared error is fragile.** One typo can move every weight.

> **Key idea**
>
> Least squares solves `XᵀX w = Xᵀy`, but good software works on `X` itself. The data only determines `w` along directions where the columns really differ.

> **Warning**
>
> `LinearRegression` gives no warning when it drops a direction. Feature units can decide which one is dropped. Scale columns with very different sizes and check `rank_`.

> **Tip**
>
> When weights look strange, print `model.rank_` and `model.singular_` before anything else. A rank below the number of columns explains a lot.

> **Interview**
>
> "Why not compute `(XᵀX)⁻¹Xᵀy`?" Say: it squares the condition number, fails on singular matrices and builds a `p × p` matrix. Libraries use SVD, QR or Cholesky factorisations, or iterate.

### Questions

1. Fit the line when one flat counts three times

```text
The eight flats in SMALL. Omar trusts flat 5 (70 m2, 1150 EUR) more than the
others and gives it weight 3. All other flats get weight 1.
Find slope and intercept, and predict a 70 m2 flat.
```

#### 1. Weighted Sums by Hand **Weights in every sum**

The only change from the plain formula is that the weight appears in the means and in both sums. Picture flat 5 pulling the line towards itself three times as hard. A common slip is to weight the sums but keep the unweighted means.

```python
# Approach: weighted means, then weighted sums of products
area = [30, 45, 50, 62, 70, 85, 100, 120]
rent = [700, 780, 950, 900, 1150, 1100, 1500, 1450]
s = [1, 1, 1, 1, 3, 1, 1, 1]

total = sum(s)
mx = sum(w * x for w, x in zip(s, area)) / total
my = sum(w * y for w, y in zip(s, rent)) / total
sxx = sum(w * (x - mx) ** 2 for w, x in zip(s, area))
sxy = sum(w * (x - mx) * (y - my) for w, x, y in zip(s, area, rent))
slope = sxy / sxx
intercept = my - slope * mx

print(f"{mx:.1f} {my:.0f}")  # 70.2 1083
print(f"{sxx:.1f} {sxy:.0f}")  # 6313.6 58134
print(f"{slope:.3f} {intercept:.1f} {intercept + slope * 70:.0f}")  # 9.208 436.6 1081
# Cost: one pass for the means and one for the sums, O(n)
```

```javascript
// Approach: weighted means, then weighted sums of products
const area = [30, 45, 50, 62, 70, 85, 100, 120];
const rent = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const s = [1, 1, 1, 1, 3, 1, 1, 1];

const sum = (f) => s.reduce((acc, w, i) => acc + w * f(i), 0);
const total = sum(() => 1);
const mx = sum((i) => area[i]) / total;
const my = sum((i) => rent[i]) / total;
const sxx = sum((i) => (area[i] - mx) ** 2);
const sxy = sum((i) => (area[i] - mx) * (rent[i] - my));
const slope = sxy / sxx;
const intercept = my - slope * mx;

console.log(`${mx.toFixed(1)} ${my.toFixed(0)}`); // 70.2 1083
console.log(`${sxx.toFixed(1)} ${sxy.toFixed(0)}`); // 6313.6 58134
const pred = intercept + slope * 70;
console.log(`${slope.toFixed(3)} ${intercept.toFixed(1)} ${pred.toFixed(0)}`); // 9.208 436.6 1081
// Cost: one pass for the means and one for the sums, O(n)
```

#### 2. The sample_weight Argument **Same line as copies**

Pass the weights to `fit`. To convince yourself what a weight means, fit again on a table where flat 5 appears three times. The two lines are identical. The unweighted line predicts 1064, so the weight pulled the prediction towards 1150.

```python
# Approach: weighted fit, checked against repeated rows
import numpy as np
from sklearn.linear_model import LinearRegression
from nestly import SMALL

X, y = SMALL[["area_m2"]], SMALL.rent_eur
s = np.ones(8)
s[4] = 3
weighted = LinearRegression().fit(X, y, sample_weight=s)

rows = np.repeat(np.arange(8), s.astype(int))
copied = LinearRegression().fit(X.iloc[rows], y.iloc[rows])
for m in [weighted, copied]:
    print(f"{m.coef_[0]:.3f} {m.intercept_:.1f}")
# 9.208 436.6
# 9.208 436.6
# Trade-off: weights save memory, but score() and cross-validation need them too if rows stand for groups
```

> **Interactive animation:** `ml19-q1-weights`

2. The model says 138 EUR per square metre

```text
A new import added area_sqft = area_m2 × 10.7639, rounded.
LinearRegression now reports 138 EUR per m2 and −12 EUR per sq ft.
The predictions look normal. What happened, and what do you do?
```

#### 1. Read the Two Weights as Effects **Changes with every sample**

The tempting mistake is to tell Lena that each square metre adds 138 EUR. Refit on other samples of 200 flats and the story changes completely. The combined effect per square metre stays near 10, which is the clue.

```python
# Approach: refit on several samples and watch the weights
import numpy as np
from sklearn.linear_model import LinearRegression
from nestly import load_flats

for seed in [7, 0, 2]:
    f = load_flats(seed=seed)
    X = np.column_stack([f.area_m2, (f.area_m2 * 10.7639).round()])
    w = LinearRegression().fit(X, f.rent_eur).coef_
    print(seed, w.round(1), "together:", round(w[0] + 10.7639 * w[1], 1))
# 7 [138.4 -12. ] together: 9.7
# 0 [148.4 -12.9] together: 10.1
# 2 [427.4 -38.8] together: 9.6
# Trade-off: predictions are usable, the single weights are not
```

#### 2. Measure the Collinearity **VIF above a million**

Do not guess: two numbers prove it. The condition number is large, and the VIF of both area columns is enormous. Distance, which has no twin, stays near 1.

```python
# Approach: condition number of the centred columns, then VIF per column
import numpy as np
from statsmodels.stats.outliers_influence import variance_inflation_factor
from nestly import load_flats

f = load_flats()
X = np.column_stack([f.area_m2, (f.area_m2 * 10.7639).round(), f.distance_km])
print(f"{np.linalg.cond(X[:, :2] - X[:, :2].mean(axis=0)):.0f}")  # 14183
A = np.column_stack([np.ones(len(X)), X])  # statsmodels wants the intercept column
for i, name in [(1, "area_m2"), (2, "area_sqft"), (3, "distance_km")]:
    print(name, f"{variance_inflation_factor(A, i):.1f}")
# area_m2 1709278.5
# area_sqft 1709279.8
# distance_km 1.0
# Cost: VIF runs one extra regression per column
```

#### 3. Drop the Twin, or Penalise **Stable again**

The clean fix is to drop `area_sqft`: it holds no new information. If you cannot (another team owns the columns), scale and use `Ridge`. It splits the effect about evenly between the twins, and the split stays put.

```python
# Approach: remove the duplicate; or scale and let Ridge share the weight
import numpy as np
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

f = load_flats()
print(LinearRegression().fit(f[["area_m2"]], f.rent_eur).coef_.round(2))  # [9.7]
X = np.column_stack([f.area_m2, (f.area_m2 * 10.7639).round()])
scaler = StandardScaler().fit(X)
ridge = Ridge(alpha=1.0).fit(scaler.transform(X), f.rent_eur)
print((ridge.coef_ / scaler.scale_).round(2))  # back to per m2 and per sq ft: [4.85 0.45]
# Trade-off: Ridge adds a little bias in exchange for weights that do not swing
```

> **Interactive animation:** `ml19-q2-twins`

3. The model stopped using the flat's size

```text
A new export stores area in km² and distance in metres.
R² falls from about 0.94 to 0.04. No error, no warning. Find the bug.
```

#### 1. Fit the Raw Units **R² 0.04**

A score that collapses after a units change points at the solver, not at the data. Print `rank_`: two columns went in, but only one direction was kept. The area column is so small next to the distance column that it falls under `tol`.

```python
# Approach: inspect rank_ and singular_ of the failing fit
from sklearn.linear_model import LinearRegression
from nestly import load_flats

f = load_flats()
X = f[["area_m2", "distance_km"]].assign(area_m2=f.area_m2 / 1e6, distance_km=f.distance_km * 1000)
m = LinearRegression().fit(X, f.rent_eur)
big, small = m.singular_
print(m.rank_, f"{big:.0f} {small:.5f}")  # 1 44947 0.00047
print(round(m.score(X, f.rent_eur), 3))  # 0.044
# Trade-off: none, this model has lost its main feature
```

#### 2. Scale Before the Solve **R² 0.94**

Scaling makes every column spread about equally, so no column looks like noise only because of its unit. A smaller `tol` would also keep the column here, but scaling is the safer habit.

```python
# Approach: standardise inside a pipeline, then fit
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

f = load_flats()
X = f[["area_m2", "distance_km"]].assign(area_m2=f.area_m2 / 1e6, distance_km=f.distance_km * 1000)
pipe = make_pipeline(StandardScaler(), LinearRegression()).fit(X, f.rent_eur)
print(pipe[-1].rank_, round(pipe.score(X, f.rent_eur), 3))  # 2 0.941
print(round(LinearRegression(tol=1e-12).fit(X, f.rent_eur).score(X, f.rent_eur), 3))  # 0.941
# Cost: one extra pass over the data for the means and standard deviations
```

> **Interactive animation:** `ml19-q3-units`

4. SAG and Cholesky disagree about the age of a flat

```text
Ridge on area, distance in metres and age.
solver="cholesky" gives -1.70 EUR per year of age.
solver="sag" gives -1.20, with no warning. Why?
```

#### 1. SAG on Raw Columns **685 passes, still off**

`sag` moves all weights with one common step size. A column with large values, here distance in metres, forces that step to be small. The other weights then creep, and the stopping rule ("weights barely change") fires too early.

```python
# Approach: compare the iterative solver with a direct one on the same data
from sklearn.linear_model import Ridge
from nestly import load_flats

f = load_flats()
X = f[["area_m2", "distance_km", "age_years"]].assign(distance_km=f.distance_km * 1000)
for name in ["cholesky", "sag"]:
    r = Ridge(solver=name, random_state=0).fit(X, f.rent_eur)
    print(name, r.coef_.round(3), r.n_iter_)
# cholesky [ 9.714 -0.023 -1.695] None
# sag [ 9.561 -0.023 -1.201] [685]
# Trade-off: it "converged" by its own rule, to the wrong age weight
```

#### 2. Scale, Then SAG **29 passes, matches**

After standardising, one step size suits every column. `sag` now agrees with the direct solve and needs far fewer passes. The weights are per standard deviation, so compare the two solvers on the same scaled data.

```python
# Approach: the same comparison on standardised columns
from sklearn.linear_model import Ridge
from sklearn.preprocessing import StandardScaler
from nestly import load_flats

f = load_flats()
X = f[["area_m2", "distance_km", "age_years"]].assign(distance_km=f.distance_km * 1000)
Xs = StandardScaler().fit_transform(X)
for name in ["cholesky", "sag"]:
    r = Ridge(solver=name, random_state=0).fit(Xs, f.rent_eur)
    print(name, r.coef_.round(1), r.n_iter_)
# cholesky [324.3 -73.5 -30.1] None
# sag [324.3 -73.5 -30.1] [29]
# Cost: each pass visits every row once; for 200 rows a direct solve is the better choice
```

<a id="unit-5"></a>

## Unit 5 — Trees & Ensembles in Depth

How a tree chooses its splits, why many trees beat one, and how gradient boosting, XGBoost and LightGBM became the standard for tables of data.

---

<a id="30-gradient-boosting"></a>

## 30. Gradient Boosting & HistGradientBoosting

### Theory

- **Builds** `Small trees, one after another` <!-- good -->
- **Main dials** `learning_rate × number of trees` <!-- ok -->
- **On big tables** `HistGradientBoosting is far faster` <!-- great -->
- **Holes in the data** `NaN works in HistGradientBoosting` <!-- great -->

**Gradient boosting** is a sum of many small trees. The first guess is one number for every flat. Each new tree then studies what the sum so far still gets wrong, and adds a small correction. A [random forest](#9-random-forests) averages independent trees. Boosting grows them in a chain.

1. **Start with a constant.** For squared error it is the mean rent of the training flats.
2. **Ask what is still wrong.** For squared error that is the residual: `real rent − current prediction`.
3. **Fit a small regression tree to it.** The tree groups flats that are wrong in the same direction.
4. **Add only a fraction.** `new prediction = old prediction + learning_rate × tree`.
5. **Repeat.** Stop after a set number of trees, or when flats held back for checking stop improving.

#### Two Rounds by Hand

Take the eight flats in `SMALL`, one feature (area), trees with a single split, and `learning_rate = 0.5`. A tree with one split is called a **stump**.

```text
Start: every flat gets the mean rent, 1066.25 EUR

flat (m2)         30       45       50       62       70       85      100      120
rent             700      780      950      900     1150     1100     1500     1450
residual 0   -366.25  -286.25  -116.25  -166.25   +83.75   +33.75  +433.75  +383.75

Round 1: the best split is area <= 92.5
  left leaf (6 flats)  = mean residual = -136.25  ->  1066.25 + 0.5 × (-136.25) =  998.12
  right leaf (2 flats) = mean residual = +408.75  ->  1066.25 + 0.5 × (+408.75) = 1270.62

residual 1   -298.12  -218.12   -48.12   -98.12  +151.88  +101.88  +229.38  +179.38

Round 2: the best split is now area <= 66
  left leaf (4 flats)  = -165.625  ->   998.12 - 82.81 =  915.31
  right: 70 and 85 m2  =            ->   998.12 + 82.81 = 1080.94
  right: 100, 120 m2   =            ->  1270.62 + 82.81 = 1353.44
```

RMSE on these flats falls to 183 after one round and 113 after two.

> **Diagram:** `ml30-two-rounds` — Each Stump Bends the Prediction a Little Closer to the Flats. The path: flat line at 1066 → one step after round 1 → two steps after round 2.

> **Interactive animation:** `ml30-boosting-rounds`

#### The Loss Decides What the Next Tree Learns

A **gradient** says how fast the loss changes when one prediction moves a little. Each tree is fitted to the **negative gradient** of the [loss](#5-gradient-descent): gradient descent, where each step is a whole tree.

1. **`squared_error`** (default): the target is the residual. A miss of 400 pulls 100 times harder than a miss of 4.
2. **`absolute_error`**: the target is only the sign of the miss, +1 or −1. The leaf value is then set to the median residual of the leaf, so one wild rent cannot drag it far.
3. **`log_loss`** (classification): the trees add up a score, the log-odds. A sigmoid turns it into a probability, as in [logistic regression](#6-logistic-regression). The target is `label − probability`. With `K ≥ 3` classes it grows `K` trees per round.
4. **`quantile`**: `quantile=0.9` predicts a rent that 90% of flats stay below. See [topic 21](#21-glm-robust).
5. **`poisson` and `gamma`**: for counts (`y ≥ 0`) and positive amounts (`y > 0`). Predictions are always positive, because the trees add on a log scale.

> **Diagram:** `ml30-loss-target` — The Loss Turns the Same Misses into Different Targets. The path: residuals of the eight flats → squared error keeps their size → absolute error keeps only the sign.

The two regressors offer different losses. `HistGradientBoostingRegressor` has `squared_error`, `absolute_error`, `gamma`, `poisson` and `quantile`. `GradientBoostingRegressor` has `squared_error`, `absolute_error`, `huber` (squared for small misses, absolute for large ones) and `quantile`. Here five training rents get an extra zero by mistake.

```python
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

typos = y_train.copy()
typos.iloc[:5] *= 10  # five rents typed with one zero too many

for loss in ["squared_error", "absolute_error"]:
    model = HistGradientBoostingRegressor(loss=loss, learning_rate=0.05, max_iter=1000,
                                          early_stopping=True, random_state=0)
    for name, target in [("clean", y_train), ("typos", typos)]:
        error = mean_absolute_error(y_test, model.fit(X_train, target).predict(X_test))
        print(loss, name, round(error))
# squared_error clean 73
# squared_error typos 445
# absolute_error clean 77
# absolute_error typos 81
```

#### Learning Rate, Number of Trees and Subsampling

`learning_rate` (default 0.1, also called **shrinkage**) scales every leaf value. The number of trees is `max_iter` in `HistGradientBoosting*` and `n_estimators` in `GradientBoosting*` (both default 100). The two dials pull against each other.

1. **Small rate, many trees.** Each step is careful. The test error falls slowly and usually ends lower. The guide's advice is a rate of 0.1 or less, with early stopping choosing the number of trees.
2. **Large rate, few trees.** Big steps soon start to chase noise.
3. **Training error keeps falling.** It is no guide to when to stop. Extra trees can make a boosted model worse.
4. **Watch every stage.** `staged_predict` yields the prediction after 1, 2, 3, ... trees from one fitted model. Use validation data for this choice, not the final test set.

**Subsampling** fits each tree on a random part of the rows, drawn without replacement. It is `subsample` (default 1.0) and exists only in `GradientBoosting*`. A value below 1.0 lowers variance and raises bias. The guide calls 0.5 typical, and it works best together with a small learning rate. `max_features` is the matching idea for columns: each split looks at a random share of the features.

Tree size is the third dial. `GradientBoosting*` defaults to `max_depth=3`. `HistGradientBoosting*` defaults to `max_leaf_nodes=31`, no depth limit, and `min_samples_leaf=20`. A tree of depth `h` can combine at most `h` features along one path.

#### Early Stopping

**Early stopping** scores held-back training rows after every tree and stops when the score stops improving.

1. **`early_stopping`** in `HistGradientBoosting*` is `"auto"`: on only when there are more than 10 000 training rows, or when you pass `X_val` and `y_val` to `fit` (since 1.7).
2. **`validation_fraction=0.1`** is the share held back. It is ignored when you pass your own validation data.
3. **`n_iter_no_change=10`** is the patience: how many recent rounds may pass without an improvement larger than `tol`.
4. **`scoring="loss"`** checks the loss itself. After fitting, `n_iter_` says how many rounds ran.
5. **`GradientBoosting*`** has it off until you set `n_iter_no_change` to a number. The result is then in `n_estimators_`.

```python
from sklearn.ensemble import GradientBoostingRegressor, HistGradientBoostingRegressor
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats[["area_m2", "rooms", "distance_km", "age_years", "has_balcony"]]
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

auto = HistGradientBoostingRegressor(random_state=0).fit(X_train, y_train)
exact = GradientBoostingRegressor(n_estimators=1000, n_iter_no_change=10, random_state=0).fit(X_train, y_train)
print(auto.do_early_stopping_, auto.n_iter_)  # False 100
print(exact.n_estimators_ < 1000)  # True
```

#### Histograms: Why HistGradientBoosting Is Fast

`GradientBoosting*` tries every threshold between neighbouring values, and needs the values sorted at every node. `HistGradientBoosting*` first puts each feature into at most **255 bins** (`max_bins`), plus one bin reserved for missing values.

1. **Bin once.** Sorting happens one time, before the first tree. Each value becomes a small integer.
2. **Add up per bin.** At a node, one pass over the rows fills a **histogram**: for each bin, the sum of the gradients and the number of rows.
3. **Try only bin edges.** At most 254 thresholds per feature, however many rows there are.
4. **Use the curvature too.** A leaf value is `−sum of gradients / (sum of hessians + l2_regularization)`. The **hessian** says how sharply the loss bends. For squared error it is 1 per row, so the leaf is the mean residual, as in the hand example.
5. **Use all cores.** OpenMP threads share the work.

The guide says it can be orders of magnitude faster above tens of thousands of rows. On small data, bins can make split points too rough, and `GradientBoosting*` may be preferred. Version 1.10 made binning and prediction faster again.

> **Diagram:** `ml30-histogram` — Four Bins Leave Three Splits to Try Instead of Seven. The path: eight flats → four bins with residual sums → gain at each bin edge → split at 92.5 m2.

#### Missing Values, Categories and Constraints

These belong to `HistGradientBoosting*`; `max_features` exists in both families.

1. **Missing values.** `NaN` needs no imputer. At each split the tree learns whether missing rows go left or right. A feature with no holes in training sends a later `NaN` to the child with more rows. `GradientBoostingRegressor` raises an error on `NaN`.
2. **Categories.** `categorical_features="from_dtype"` is the default since 1.6: pandas `category` columns are split as unordered groups. No one-hot encoding is needed. A feature may have at most 255 categories, and a category never seen in training counts as missing.
3. **`monotonic_cst`** forces a direction: `1` the prediction may only rise with the feature, `-1` only fall, `0` free. Pass a dict by column name. It does not work for categorical features or multiclass targets.
4. **`interaction_cst`** lists which features may appear together on one path. `"no_interactions"` gives each feature its own trees, `"pairwise"` allows pairs.
5. **`max_features`** (a share, default 1.0) picks random features at every split. In 1.10 the random draw changed, so a model with `max_features < 1.0` may differ from older versions.
6. **`class_weight="balanced"`** (classifier only) makes rows of the rare class count more. It usually trades precision for recall, and it shifts the probabilities.

> **Diagram:** `ml30-missing` — The Split Learns Where the Missing Area Should Go. The path: one flat with no area → try it on each side → keep the side with the larger gain.

```python
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import precision_score, recall_score
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats(missing=True)  # holes in age_years and heating
X = flats.drop(columns=["rent_eur", "rented_in_7_days"]).astype({"district": "category", "heating": "category"})
y = flats["rented_in_7_days"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
print(X_train[["age_years", "heating"]].isna().sum().tolist())  # [15, 7]

for weight in [None, "balanced"]:
    model = HistGradientBoostingClassifier(class_weight=weight, learning_rate=0.05, max_iter=1000,
                                           early_stopping=True, random_state=0).fit(X_train, y_train)
    guess = model.predict(X_test)
    print(weight, round(precision_score(y_test, guess), 2), round(recall_score(y_test, guess), 2))
# None 0.62 0.28
# balanced 0.53 0.44
```

> **Analogy** 🎯
>
> **Picture it — putting on a golf green**
>
> Each putt starts where the ball lies and covers part of the distance left.
>
> Track one number per flat: the distance left, which is the residual. A small learning rate is a gentle putt: more putts, but you rarely roll far past the hole.

#### When to Use It & How to Approach Problems with It

1. **A table of mixed columns.** For rents, churn or fraud scores, try `HistGradientBoosting*` early, next to a linear baseline and a forest.
2. **Many rows.** From tens of thousands of rows use the `Hist` version. With only a few hundred rows, lower `min_samples_leaf`.
3. **Holes and categories.** Set the `category` dtype and leave `NaN` in place.
4. **The recipe.** Set `learning_rate` to 0.05 or 0.1, give a high `max_iter`, switch early stopping on, then tune `max_leaf_nodes` and `min_samples_leaf` with [cross-validation](#15-cv-and-tuning).
5. **A rule the business knows.** A bigger flat never costs less: add `monotonic_cst`.
6. **When not to.** A straight-line relationship, a need to extrapolate beyond the training range, or a model a person must read in full: use a linear model. Images and text usually call for [neural networks](#55-deep-architectures).

- **Strength — Accurate on tables.** It finds curves and interactions without scaling or hand-made features.
- **Strength — Handles messy columns.** The `Hist` version takes `NaN` and categories directly.
- **Weakness — Needs tuning.** A wrong learning rate or too many trees overfits without any error message.
- **Weakness — Sequential.** Trees cannot be grown independently, unlike in a forest; only the work inside one tree runs in parallel.

> **Key idea**
>
> Prediction = first guess + `learning_rate` × (tree 1 + tree 2 + ...). Every tree is fitted to the negative gradient of the loss at the sum built before it.

> **Warning**
>
> `HistGradientBoosting*` needs at least 20 rows in every leaf by default. On a few dozen rows the trees can barely split, and on fewer than 40 they cannot split at all. You get a nearly constant model and no warning.

> **Tip**
>
> Do not search over the number of trees. Set it high and let early stopping pick it. Search the learning rate and the tree size instead.

> **Interview**
>
> "Forest or boosting?" A forest averages deep independent trees and mainly lowers variance. Boosting adds small trees in sequence and mainly lowers bias, and too many of them can overfit.

Next: [topic 31](#31-xgboost-lightgbm).

### Questions

1. Run two rounds of boosting yourself and match the library

```text
Data: the eight flats in SMALL, feature area_m2, target rent_eur.
Model: stumps (one split), learning_rate 0.5, two rounds, squared error.
Print the two thresholds and the eight predictions.
```

#### 1. From Scratch **Residual, split, add**

In each round, take the residuals, try every midpoint between areas, and keep the split with the smallest squared error. Picture a leaf as "the average miss of my group".

```python
# Approach: fit a stump to the residuals, add half of it, repeat.
import numpy as np
from nestly import SMALL

x, y = SMALL["area_m2"].to_numpy(float), SMALL["rent_eur"].to_numpy(float)
pred = np.full(len(y), y.mean())
for _ in range(2):
    res = y - pred
    stumps = []
    for t in (x[:-1] + x[1:]) / 2:
        left = x <= t
        step = np.where(left, res[left].mean(), res[~left].mean())
        stumps.append((((res - step) ** 2).sum(), t, step))
    _, threshold, step = min(stumps, key=lambda s: s[0])
    pred = pred + 0.5 * step
    print(threshold, " ".join(f"{p:.1f}" for p in pred))
# 92.5 998.1 998.1 998.1 998.1 998.1 998.1 1270.6 1270.6
# 66.0 915.3 915.3 915.3 915.3 1080.9 1080.9 1353.4 1353.4
# Cost: every round tries all 7 thresholds again.
```

```javascript
// Approach: fit a stump to the residuals, add half of it, repeat.
const x = [30, 45, 50, 62, 70, 85, 100, 120];
const y = [700, 780, 950, 900, 1150, 1100, 1500, 1450];
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
let pred = y.map(() => mean(y));
for (let round = 0; round < 2; round++) {
    const res = y.map((v, i) => v - pred[i]);
    let best = null;
    for (let k = 1; k < x.length; k++) {
        const left = mean(res.slice(0, k)), right = mean(res.slice(k));
        const step = res.map((_, i) => (i < k ? left : right));
        const sse = res.reduce((s, r, i) => s + (r - step[i]) ** 2, 0);
        if (!best || sse < best.sse) best = { sse, t: (x[k - 1] + x[k]) / 2, step };
    }
    pred = pred.map((p, i) => p + 0.5 * best.step[i]);
    console.log(best.t.toFixed(1), pred.map((p) => p.toFixed(1)).join(" "));
}
// 92.5 998.1 998.1 998.1 998.1 998.1 998.1 1270.6 1270.6
// 66.0 915.3 915.3 915.3 915.3 1080.9 1080.9 1353.4 1353.4
// Cost: every round tries all 7 thresholds again.
```

#### 2. With scikit-learn **Same numbers**

Both families match once tree size and rate agree. The `Hist` version needs `min_samples_leaf=1` to split eight flats at all.

```python
# Approach: two stumps in each family, compared with the hand result.
from sklearn.ensemble import GradientBoostingRegressor, HistGradientBoostingRegressor
from nestly import SMALL

X, y = SMALL[["area_m2"]], SMALL["rent_eur"]
exact = GradientBoostingRegressor(n_estimators=2, learning_rate=0.5, max_depth=1).fit(X, y)
hist = HistGradientBoostingRegressor(max_iter=2, learning_rate=0.5, max_depth=1, min_samples_leaf=1).fit(X, y)
print(exact.predict(X).round(2))
print(hist.predict(X).round(2))
# [ 915.31  915.31  915.31  915.31 1080.94 1080.94 1353.44 1353.44]
# [ 915.31  915.31  915.31  915.31 1080.94 1080.94 1353.44 1353.44]
# Trade-off: with eight distinct values the bins lose nothing; on wide data they merge nearby values.
```

> **Interactive animation:** `ml30-q1-two-rounds`

2. Every flat gets the same predicted rent: why?

```text
Omar fits HistGradientBoostingRegressor() on the eight flats in SMALL.
All eight predictions are 1066 EUR and R² is 0. No error, no warning.
```

#### 1. Read the Defaults **20 rows per leaf**

A constant mean prediction means that no tree ever split. A split must leave `min_samples_leaf=20` rows on each side, and there are only 8. `GradientBoosting*` uses 1.

```python
# Approach: compare the default leaf size with a small one.
from sklearn.ensemble import HistGradientBoostingRegressor
from nestly import SMALL

X, y = SMALL[["area_m2"]], SMALL["rent_eur"]
for leaf in [20, 1]:
    model = HistGradientBoostingRegressor(min_samples_leaf=leaf).fit(X, y)
    print(leaf, model.predict(X).round().astype(int), round(model.score(X, y), 3))
# 20 [1066 1066 1066 1066 1066 1066 1066 1066] 0.0
# 1 [ 700  780  950  900 1150 1100 1500 1450] 1.0
# Trade-off: leaf size 1 lets 100 trees memorise all eight flats. Choose it by cross-validation.
```

The second line is no success either: it copies the training flats.

3. Almost zero error in training, 116 EUR on new flats

```text
A colleague sets learning_rate=1.0 "so that it learns faster".
Training RMSE is about 10 EUR. Test RMSE is about 116 EUR.
The noise in Nestly rents alone is about 60 EUR.
```

#### 1. Faster Is Better **Memorises noise**

A training error far below the noise level is the clue. Full-size steps soon fit single flats: the lowest test error here comes after only 6 trees.

```python
# Approach: print train and test error at several stages of one fitted model.
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats.drop(columns=["rent_eur", "rented_in_7_days"]).astype({"district": "category", "heating": "category"})
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

model = HistGradientBoostingRegressor(learning_rate=1.0, random_state=0).fit(X_train, y_train)
train = [root_mean_squared_error(y_train, p) for p in model.staged_predict(X_train)]
test = [root_mean_squared_error(y_test, p) for p in model.staged_predict(X_test)]
for trees in [1, 6, 30, 100]:
    print(trees, round(train[trees - 1]), round(test[trees - 1]))
# 1 121 124
# 6 69 98
# 30 33 113
# 100 10 116
# Cost: 100 trees, of which more than 90 only add harm on new flats.
```

#### 2. Small Steps and Early Stopping **RMSE 82**

Lower the rate, give many rounds, and let a validation part of the training data decide when to stop. The test flats take no part in that decision.

```python
# Approach: learning_rate 0.05 with early stopping on 10% of the training flats.
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats.drop(columns=["rent_eur", "rented_in_7_days"]).astype({"district": "category", "heating": "category"})
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

model = HistGradientBoostingRegressor(learning_rate=0.05, max_iter=1000, early_stopping=True,
                                      random_state=0).fit(X_train, y_train)
print(model.n_iter_)  # 142
print(round(root_mean_squared_error(y_train, model.predict(X_train))))  # 55
print(round(root_mean_squared_error(y_test, model.predict(X_test))))  # 82
# Trade-off: the validation part is only 15 flats, so the stopping point is noisy.
```

> **Interactive animation:** `ml30-q3-learning-rate`

4. A bigger flat gets a lower rent estimate

```text
Lena enters her flat and then raises the area by 5 m2. The estimate goes down.
Make the estimate never fall when area grows.
```

#### 1. Unconstrained Model **Drops with area**

Trees copy the training flats, noise included. Take each test flat, change only the area, and look for a step downwards.

```python
# Approach: sweep the area for every test flat and count the flats whose estimate ever falls.
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats.drop(columns=["rent_eur", "rented_in_7_days"]).astype({"district": "category", "heating": "category"})
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

areas = np.arange(30, 141, 5)
for name, rule in [("free", None), ("rising", {"area_m2": 1})]:
    model = HistGradientBoostingRegressor(min_samples_leaf=5, monotonic_cst=rule, random_state=0)
    model.fit(X_train, y_train)
    drops = 0
    for i in range(len(X_test)):
        sweep = pd.concat([X_test.iloc[[i]]] * len(areas)).assign(area_m2=areas)
        drops += bool(np.diff(model.predict(sweep)).min() < -0.5)
    print(name, drops, round(root_mean_squared_error(y_test, model.predict(X_test))))
# free 50 104
# rising 0 92
# Trade-off: here the rule also lowered the error, because the truth really is rising.
```

All 50 test flats have at least one drop in the `free` model, none in the `rising` one. Constrain only a direction you are sure of: a false rule makes the model worse.

> **Interactive animation:** `ml30-q4-monotonic`

5. Give Lena a rent range that holds 80% of flats

```text
Lena wants "between X and Y EUR". Use the 10% and 90% quantiles.
An honest 80% range should contain about 80% of new flats.
```

#### 1. Trust the Two Quantiles **Holds only 68%**

The names promise 80%, but nothing forces it, so count. The two models are separate, so their bounds can even cross.

```python
# Approach: two quantile models with default tree settings, then measure coverage.
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.model_selection import train_test_split
from nestly import load_flats

flats = load_flats()
X = flats.drop(columns=["rent_eur", "rented_in_7_days"]).astype({"district": "category", "heating": "category"})
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

low, high = [HistGradientBoostingRegressor(loss="quantile", quantile=q, learning_rate=0.05, max_iter=1000,
                                           early_stopping=True, random_state=0)
             .fit(X_train, y_train).predict(X_test) for q in (0.1, 0.9)]
print(((y_test >= low) & (y_test <= high)).mean())  # 0.68
print(round((high - low).mean()), (low > high).sum())  # 207 2
# Trade-off: a narrow range looks useful but is wrong too often, and 2 flats have crossed bounds.
```

#### 2. Choose by Measured Coverage **Wider and closer**

Cross-validate coverage on the training flats and pick the leaf size nearest to 80%. Larger leaves rest each quantile on more flats.

```python
# Approach: cross-validated coverage for two leaf sizes.
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.model_selection import KFold, cross_val_predict, train_test_split
from nestly import load_flats

flats = load_flats()
X = flats.drop(columns=["rent_eur", "rented_in_7_days"]).astype({"district": "category", "heating": "category"})
X_train, X_test, y_train, y_test = train_test_split(X, flats["rent_eur"], test_size=0.25, random_state=42)

folds = KFold(5, shuffle=True, random_state=0)
for leaf in [20, 30]:
    low, high = [cross_val_predict(HistGradientBoostingRegressor(
        loss="quantile", quantile=q, min_samples_leaf=leaf, learning_rate=0.05, max_iter=1000,
        early_stopping=True, random_state=0), X_train, y_train, cv=folds) for q in (0.1, 0.9)]
    print(leaf, round(((y_train >= low) & (y_train <= high)).mean(), 2), round((high - low).mean()))
# 20 0.7 298
# 30 0.77 380
# Trade-off: leaf size 30 is closer to 80% but the range is wider. Report the measured figure to Lena.
```

On the 50 test flats, leaf size 30 covers 70%: still short of 80%, and noisy on so few flats.

<a id="unit-6"></a>

## Unit 6 — Features & Data in Depth

Most of the gain in a real project comes from the data: better features, text, missing values, fewer columns, rare classes and, above all, no leaks.

---

<a id="unit-7"></a>

## Unit 7 — Evaluation & Tuning in Depth

Splits that match how the model will be used, faster search for good settings, the right metric, honest probabilities, and ways to see why a model fails or what it has learned.

---

<a id="unit-8"></a>

## Unit 8 — Unsupervised Learning & Time

Find groups, shapes, odd points and patterns over time when nobody gives you the right answer.

---

<a id="unit-9"></a>

## Unit 9 — Neural Networks

From one artificial neuron to deep networks: how they compute, how they learn, how to keep the training stable, and a map of the large architectures.

---

<a id="unit-10"></a>

## Unit 10 — ML in Production & Toolkit

Save, serve, scale and watch a model, then put the whole course together in a case study and a toolkit for problems you have not seen before.

---
