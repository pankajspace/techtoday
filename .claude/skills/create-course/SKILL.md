---
description: "Use when: creating ONE complete course (for a quick crash course of a whole subject use create-crash-course) for a topic on the TechToday study site, split into a Basic level (fundamental, most-used concepts) and an Advanced level (everything about the topic in depth), with very comprehensive content gathered by deep research on the internet from official documentation and other authoritative sources (not based on or aligned with the content of this repo, which may still be used where it is relevant), following the dsa-my-course UI: 5-tier progressive disclosure, numbered-list theory, problem-solving approaches, mental models, practical tips, multi-approach collapsible solutions, whiteboard SVG diagrams, animated visualisations, code snippets with outputs as comments, cheat sheets and playbooks, a catalog page and a homepage hub tile"
name: "create-course"
argument-hint: "One topic (e.g. 'Kubernetes', 'SQL', 'React')"
---

For one topic, build **one course page** (`<slug>-course.md` + `<slug>-course.html`, never split into a crash and a detailed course) with two levels:

1. **Basic**: the fundamental and most commonly used concepts, what a practitioner touches every week.
2. **Advanced**: everything else about the topic in depth: internals, edge cases, performance, concurrency, failure modes, less common features, trade-offs, patterns and pitfalls.

A crash course (the whole subject quickly, without the full depth) is made only when the user asks for one, with the [create-crash-course](../create-crash-course/SKILL.md) skill. That skill builds on this file and refers to its section numbers, so keep the two in step when a section here is renumbered or changed.

Also create a **catalog page** (§8) and a **homepage hub tile** (§9), and update the docs (§10).

Three things decide the quality of a course:

1. **Content comes from deep research, not from this repo or from memory** (§0). The repo supplies the page design and scaffold files.
2. **Every concept is taught, not listed**: how to approach, picture and solve problems with it, a whiteboard diagram, an animation where something moves, runnable code with its real output as comments, and worked questions. Nothing is expanded on load.
3. **The page copies the existing design.** Never invent a new design system.

Companion files in this skill directory, all mandatory reading:

1. [diagrams.md](diagrams.md): read before planning the syllabus and again before drawing. Diagrams are a core deliverable, not decoration. It comes with [diagrams-starter.js](diagrams-starter.js) and the layout checker [check-diagrams.js](check-diagrams.js).
2. [ui-components.md](ui-components.md): read when scaffolding the stylesheet and scripts (§5) and assembling the HTML (§6). It maps the CSS and JS blocks of the scaffold and holds the blocks to add.

Reference implementations under `study/`. They are references for the **page design** (markup, styles, scripts); their lessons are not the basis of a new course (§0):

1. **MERN Stack** (`mern-stack/`: `mern-stack-course.md` / `.html`, `-study.css`, `-study.js`, `-viz.js`, `-diagrams.js`, `-courses.html`): the model of a finished course and the scaffold to copy (§5). React Stack, Web Performance and Web Security share its stylesheet and script and read equally well.
2. **DSA My Course** (`dsa/dsa-my-course.md` / `.html`, `dsa-my-viz.js`, `dsa-my-diagrams.js`, `dsa-study.js`): where the design comes from, and the reference for numbered-list theory, richly commented code, per-question multi-approach animations (`my-t40-q01`), code panels beside animations (`my-t43-morris`) and diagram quality (`dm81-hashset-lookup`).
3. **Python My Course** (`programming-languages/python/python-my-course.html`): exact outputs as comments in every runnable snippet.

Every course on the site uses this layout. The ones converted to it later (Operating Systems, Networking, Design Patterns, Git, DevOps, Distributed Communication Patterns, JavaScript, Python) carry a `COURSE-SPECIFIC STYLES` block and an older one-widget-per-definition `<slug>-viz.js`. Scaffold from MERN Stack all the same.

---

## 0. Research first: build the course from authoritative sources

The content comes from research on the internet, done fresh for this course. Finish this section before planning the syllabus (§2).

### What the repository may and may not be used for

1. **Use it for the page**: layout, stylesheet, scripts, components, diagram helpers, catalog and homepage markup (§5–§9), and this skill's files.
2. **Do not base the course on it or align the course with it.** Another course, its `.md` twin, the notes in the repo root (`dsa.md`, `Resources.md`, `ai-bootcamp/`, `learning/`, `practice/`, `study/`) and every other file do not decide what the course teaches, its order or its depth, even when the repo already has a course or notes on the same or a related topic. The coverage map and syllabus come from the research.
3. **Repo content may be used where it is relevant.** Once the research has set the scope, a fitting explanation, example, question, diagram idea or fact from the repo may be used. Check it against an authoritative source first like any other fact, bring it up to date, and rewrite it to fit this course's running example and plain language. Do not copy a lesson wholesale, and do not let what the repo happens to contain decide what is in the course or left out.
4. **Do not write from memory alone.** What you already know is a map of where to look. Every fact in the course is confirmed in a source you opened during this research.
5. **Links to other courses.** Look up titles and URLs in the repo for "Where to Go Next" (§2) and §10, and check other courses' running examples, so that a reused example stays consistent with its course and a new one does not share a name with a different example by accident.

### Which sources count

Use sources in this order. A higher one wins when two disagree.

1. **Official documentation and specifications**: the project's or vendor's own website and documentation, the language or API reference, the standard itself (RFC, ECMAScript, WHATWG, W3C, ISO, POSIX, the SQL standard), official release notes, changelogs, migration guides and the official source repository.
2. **Primary material from the people who build or run it**: design documents and enhancement proposals (PEP, KEP, JEP, TC39), the original papers, official engineering blogs, maintainers' talks, official exam guides and learning paths.
3. **Recognised reference works**: the standard textbooks of the field, university course pages, and long-standing references such as MDN.
4. **Everything else** (tutorial sites, blogs, forums, question-and-answer sites, videos, AI-written summaries): use it only to find out what people ask and where they go wrong, then confirm the point in a source from 1–3. It is never the only support for a fact.

### How to research

1. **Find the official home**: website, documentation, specification and source repository, the current stable version and its release date, and what the last two or three major versions added, changed, deprecated or removed. The course teaches the current stable version.
2. **Map the whole subject.** Read the table of contents of the official documentation from end to end, then two or three more outlines from source kinds 1–3 (the official tutorial or learning path, a certification exam guide, a standard textbook or university course). Merge them into one **coverage map**: every area, feature, concept, tool and command, each marked Basic, Advanced, or left out with a reason.
3. **Go deep, area by area.** Open and read the official pages themselves, not search snippets or summaries. Collect precise definitions, how the mechanism works inside, defaults, limits and quotas, exact syntax and options, guarantees and what is not guaranteed, error messages, performance characteristics, security notes, version differences and the officially recommended practice.
4. **Find out how it is used and how it goes wrong**: official best-practice and troubleshooting guides, FAQs, known-issue lists, security advisories, public postmortems, and the questions practitioners and interviewers ask most. These feed the worked questions, warnings, case study and closing toolkit.
5. **Cross-check every claim that matters.** A number, limit, default, price, complexity, version, guarantee or "always / never" statement needs an official source, or two independent sources of kinds 2–3 that agree. Where sources disagree, the current official documentation wins. Where it is silent or unclear, run the code or command and report what happened. Leave out a claim you cannot confirm; do not soften it into a vague sentence.
6. **Run it.** Install the current stable version and execute everything that can be executed (§3). What the tool really prints outranks what a page says it prints. Note the version you ran.
7. **Keep research notes** in a scratch folder outside the repository (never committed): the coverage map and, for each source, its URL, publisher, the version or date it describes, the date you read it and the facts taken from it. Write each fact in your own words; copy nothing but signatures, commands, option names and error messages.
8. **Research again while writing.** When a topic, question, diagram or animation needs a fact that is not in the notes, look it up then. Never fill the gap from memory alone, or from another course without checking it.

### Tools and sites that cannot be reached

1. Use the session's web search and page-fetch tools, and a deep-research skill or parallel research agents when available: one agent per area of the coverage map works well. Give each agent the source order above and ask for facts together with their URLs.
2. When an official site cannot be reached (network allowlist, login wall, refused fetch), look for the same material in another official place: the documentation's source files in the official repository, the published specification, or the official package registry page.
3. If no official source can be reached at all, stop and tell the user which hosts are needed. Do not build the course from memory or from the repository instead.

### How comprehensive the course must be

1. **Everything in the coverage map is taught**, as a topic, a subsection or a worked question. An area is left out only for a stated reason (deprecated, removed, specific to one vendor, outside the topic).
2. **Each teaching topic goes to the bottom of its subject**: what it is and why it exists, how it works inside, the options that matter with their defaults and limits, how it fails and how to debug it, its effect on performance and security, when not to use it and what to use instead, and what changed between versions.
3. **The topic counts in §2 are not a cap.** Add topics, or a unit, when the coverage map needs them. Do not squeeze two subjects into one topic or drop one to stay inside a number. A narrow subject may have fewer topics, but none of its areas may be missing.
4. **Breadth does not replace depth.** A topic that only lists features is not finished: it needs the mechanism, a concrete example with real values, a diagram, an animation and worked questions.
5. **Show the user the research with the syllabus (§2)**: the main sources, the version taught, the areas left out and why, and anything that could not be confirmed.

---

## 1. Layout and core rules

```
study/<slug>/      ← <slug> = lowercase-hyphenated topic
├── <slug>-courses.html / .md         ← catalog page (§8)
├── <slug>-course.md / .html          ← THE course (Basic + Advanced on one page)
├── <slug>-study.css                  ← study stylesheet (§5)
├── <slug>-study.js                   ← engine, highlighter, accordions & collapsible UI (§5)
├── <slug>-diagrams.js                ← whiteboard SVG diagrams (§5, §7, diagrams.md)
└── <slug>-viz.js                     ← all animations of the course (§5, §7)
```

1. **Markdown first, then HTML.** Every `.html` has a same-named `.md` beside it, and both stay 1-to-1 in sync.
2. **Lists, not tables.** Write properties, complexity tiers, steps, comparisons, recaps, cheat sheets and playbooks as numbered lists (`1.` in `.md` ⇄ `ol.theory-ordered-list` in `.html`) paired with `div.ascii` plain-text examples. Use a table only when truly two-dimensional data would be illegible as a list.
3. **5-tier progressive disclosure, nothing open on load.** Topics, Theory/Questions parts, worked questions, solution bodies and standalone code blocks, and `.viz` animations all start collapsed (`is-collapsed` / `hidden="until-found"`), open on click or Enter/Space, open by themselves for Find-in-Page (`beforematch`) and `#hash` deep links, and follow the toolbar **Expand All / Collapse All** buttons.
4. **Incremental authoring.** Write 3–5 sections per pass and append to the file. Never generate a whole course in one pass.
5. **Zero external dependencies.** No frameworks, build step, CDN, web fonts or external images. The folder is self-contained except the shared `../../site-header.css` and `../../logo.svg`.
6. **Catalog naming.** Always `<slug>-courses.html` (never legacy names like `programming-languages/programming-languages.html`).
7. **Existing topic folder.** If `study/<slug>/` exists, add `<slug>-course.*` beside the existing pages, bring `<slug>-study.css/.js` up to date with any missing blocks ([ui-components.md](ui-components.md)), and add a card to the existing catalog. If a `<slug>-diagrams.js` of another kind is already there (High Level Design, Software Architecture), name the whiteboard file `<slug>-whiteboard-diagrams.js`.
8. **Nested topic under a shared hub tile** (a language under `programming-languages/`): nest as `study/<tile-slug>/<slug>/`, add one `../` to the shared asset paths (`../../../site-header.css`, `../../../logo.svg`, `../../../index.html`), and link back to `../<tile-slug>-courses.html` (or `../programming-languages.html`).
9. **Plain language.** Write the way the MERN Stack course reads: short sentences, everyday words, one idea per sentence, active voice. Explain every term the first time it appears, and prefer a concrete example to an abstract statement ("Call `next()` to pass the request on, or send a response to stop. If you do neither, the request hangs."). Avoid stacked jargon, long noun chains and filler adjectives.
10. **One running example.** Where the topic allows it, build the whole course around one small, concrete system (MERN: an online bookshop; React Stack: a task board) and reuse its names, data and numbers in theory, questions, diagrams and animations. Name it in the lede. A new example for each course is not required: another course's running example may be reused or extended when it fits. If you reuse one, keep its names and facts consistent with that course.
11. **Links, not page references.** A sentence that points to another topic links it: `[topic 19](#19-event-loop)` ⇄ `<a href="#19-event-loop">topic 19</a>`. Never write "see section 19" as plain text, and re-check every such link whenever topics are renumbered.
12. **Works on a phone.** Nothing scrolls the page sideways at 375px. Only a diagram, a code block or a wide animation may scroll inside its own box.
13. **Researched, current facts.** Check versions, limits, prices, model names and defaults against the official documentation at writing time, say in topic 1 which version the course was written and tested on, and name the version an example was run on when behaviour differs between versions.
14. **One figure, one value.** A number that appears in prose, code output, a diagram and an animation is the same number in all of them.

---

## 2. Plan the syllabus first

After the research of §0, write the full Table of Contents from the coverage map, not from another course's syllabus. Confirm it with the user before authoring content, together with the main sources, the version taught and the areas left out. Every anchor and HTML ID depends on it.

### Structure: Level → Unit → Topic → Theory & Questions parts

```
Basic          (level-group.level-basic + level-divider#basic)
  Unit 1 …     (unit-divider#unit-1)
    1. …       (topic-section#sec-1-… → Theory part + Questions part)
  Unit 2 …
Advanced       (level-group.level-advanced + level-divider#advanced)
  Unit 3 …     ← unit numbers continue 1…U across the whole page
    16. …      ← topic numbers continue 1…N across the whole page
```

1. **Basic: 12–18 topics in 2–4 units** (fewer for a narrow topic; Web Security has 9). Fundamentals and daily concepts in the order a newcomer needs them, so a reader who stops after Basic is productive. Start with the mental model that unlocks the rest (DSA: Time Complexity; Git: the commit DAG; Kubernetes: desired state and reconciliation). Close with a **"Basic Recap"**: numbered takeaway lists and a "You Can Now …" list, no Questions part.
2. **Advanced: 25–45 topics in 4–6 units, more when the coverage map needs them.** Internals, the full feature and API surface, memory and performance trade-offs, concurrency, security, failure modes, debugging, testing, idioms vs anti-patterns, ecosystem tooling and production patterns. Build on Basic without repeating it.
3. **Case study before the toolkit.** The last teaching topic of Advanced is a **"Case Study: …"** that puts the course together on one realistic problem, normally the running example at its hardest point (MERN: "Case Study: The Bookshop Checkout"). Design-heavy topics have several (High Level Design has 21). It has worked questions and an animation like any other topic.
4. **Four closing toolkit topics** end the last Advanced unit, with these titles, as numbered lists and `.ascii` blocks, Theory part only:
   1. **"How to Approach Different Kinds of <Topic> Problems"**: the topic's problem archetypes (DSA: search, optimisation, counting, reachability, range queries; SQL: aggregation, top-N-per-group, gaps-and-islands, query tuning; Kubernetes: rollouts, scheduling, failure recovery), recognition signals for each ("When you see X → reach for Y because Z"), a repeatable workflow (clarify constraints → establish a baseline → find the bottleneck → choose the pattern or tool → verify edge cases), and how to pivot when the first idea hits a limit.
   2. **"Mental Models & Visualisation Guide"**: how to picture and sketch each problem class (timeline, state machine, pointer window, memory or ownership layout, data-flow graph, call or decision tree), the one invariant to track in each picture, and how a changed constraint changes the picture (negative numbers break the sliding-window picture and move the model to prefix sums + hash map).
   3. **"Tips, Heuristics & Common Pitfalls"**: rules of thumb, debugging shortcuts, performance and correctness sanity checks, edge-case checklists, common myths and frequent traps.
   4. **"Cheat Sheet, Templates & Where to Go Next"**: a quick reference to scan in two minutes (key syntax, commands, APIs, flags, complexity/cost/trade-off tiers), copy-ready templates and skeletons for the most common patterns, a decision playbook ("When you see X → use Y, watch out for Z"), an edge-case and debugging checklist, a mistake-to-fix list, an "Easily Confused Terms" glossary, practice tasks, and whatever else makes a practitioner faster in this domain (constraint-size rules, latency numbers to know, CLI shortcuts). It closes with **"Where to Go Next"**: numbered links to the catalog, 2–3 related TechToday courses, and the official sources the course was built from (documentation, specification or reference, release notes, key papers or guides; usually 5–10 links, each with a few words on what it is best for).
5. **Units are teaching arcs, not filing labels.** Every topic depends only on concepts introduced earlier.
6. **Clean IDs.** Topic IDs are `<n>-<short-kebab-name>` (`7-middleware`, `19-event-loop`); keep them short, because every link repeats them. Markdown headings carry the number (`## 14. Boyer-Moore Voting Algorithm`); in HTML the number moves into `<span class="topic-badge">14</span>` and the `<h2 class="topic-title">` text stays unnumbered.

### Topic rhythm

Every topic has a **Theory** part (`<id>-theory`) and, except the Basic Recap and the four toolkit topics, a **Questions** part (`<id>-questions`).

**Theory part**, in this order where each applies:

1. Optional `.meta-strip` with 2–4 headline facts, complexities or guarantees worth memorising.
2. A plain-language definition and numbered core principles: what it is, why it exists, and the invariant that makes it work.
3. `<h4 class="theory-subheading">` subsections for sub-concepts, variants and comparisons, each with numbered lists, bullet lists (`ul.theory-list`) and `.ascii` trace boxes (`Example 1: …`). The study script turns each `<h4>` and its content into a collapsible `.theory-block` concept card and styles the lists; write plain markup.
4. A **mental model** (`.analogy`) with visualisation cues: what to draw or trace in your head before coding or configuring, and the single invariant that stays true at every step.
5. A **whiteboard diagram** (`.cs-diagram`) directly after the numbered list it explains, one for each `<h4>` that covers a mechanism, structure, flow or comparison, and one **animation** (`.viz`) per Theory part that plays the main mechanism step by step. Both are direct children of the part body, never inside a list item.
6. **`#### When to Use It & How to Approach Problems with It`** (this exact sub-heading, in nearly every teaching topic): the problem shapes this concept unlocks, how to recognise them, and the step-by-step recipe to apply it.
7. Idiomatic runnable code (`<pre><code data-lang="…">`) with outputs as comments (§3).
8. Trade-offs in `ul.card-grid` (`.is-good` strengths and best practices, `.is-bad` weaknesses and anti-patterns) and callouts: `.callout-key` for the core invariant; `.callout-tip` for actionable heuristics (constraint-to-complexity rules, habits that prevent off-by-one bugs, quick diagnostic commands, when to stop optimising); `.callout-warn` for subtle traps, silent failures and classic edge cases (empty input, duplicates, overflow, nulls, races, stale caches, partial failure); `.callout-interview` for what interviewers and production reviews probe, follow-up twists, and how to explain your reasoning.

**Questions part**:

1. **Basic topics: 2–3 worked questions** on everyday usage and core patterns. **Advanced topics: 3–5** on multi-approach optimisation, design trade-offs, debugging, edge cases and "what happens and why". Number from `Q1` in every topic.
2. Each `.worked` card starts with `<b>QN</b>` and `<p class="worked-q">Concise problem or scenario title</p>`.
3. Context, constraints, input/output examples and dry-run traces go right after `.worked-q` (`div.ascii`, `<p>`, `<ul>`, `<ol>`); the script wraps them in `.question-desc`.
4. **Named solution approaches.** One or more; use two or more only when the contrast teaches something (a naive or wrong version beside the correct one: `1. Brute-Force / Baseline` → `2. Optimal Approach`), not to pad. State why the baseline fails or is slow and what insight unlocks the better one. Each is headed by `<h4 id="…" class="theory-subheading">Approach Name <span class="sol-complexity">T(…), S(…)</span><a class="headerlink" …>#</a></h4>`. Outside DSA the pill holds the key metric, verdict or trade-off in two to five words (`O(1) locks`, `Zero-downtime`, `2 RTTs`, `Too early`). Keep titles short: on a phone the title wraps and the pill moves below it.
5. **Under each `<h4>`**: 2–4 crisp sentences or short numbered steps on how to recognise and approach this solution, how to picture and track its state, and a tip or edge case to watch; then `.code-tabs` (a single-language snippet is still wrapped in `.code-tabs` with one `.tab-pane`); then optional trade-off or tip bullets. The script folds all of it into one collapsible `.solution-body`. An approach that is pure reasoning (a decision, a review, a conversation) may have no code: with a `.sol-complexity` pill on its `<h4>` it collapses the same way. Never invent code or output just to fill an approach.
6. **Animation**: for about half of the questions or more (those where something moves), put `<div class="viz" data-viz="…"></div>` at the bottom of the `.worked` card, outside the solutions. With several approaches, give the one widget an `options` dropdown with a variant per approach.

---

## 3. Code snippets: explanations, runnable tests, outputs as comments

```python
# Approach: Two Pointers (Converging Inward)
# Checks whether s[start_index..end_index] is a palindrome.
def is_palindrome(s, start_index, end_index):
    # Compare mirrored characters from both ends moving toward the center
    while start_index < end_index:
        if s[start_index] != s[end_index]:
            return False
        start_index += 1
        end_index -= 1
    return True


# Test cases
print(is_palindrome("madam", 0, 4))   # True
print(is_palindrome("apple", 0, 4))   # False

# Time Complexity: O(N) - inspects at most N / 2 character pairs.
# Space Complexity: O(1) - uses only two index pointers in place.
```

1. **Explain the algorithm or mechanism.** A multi-step question solution opens with a short `# Approach:` / `# ALGORITHM EXPLANATION:` comment block (goal, steps, base and edge cases), carries intent comments *above* non-obvious lines, and closes with `# Time Complexity:` / `# Space Complexity:` (or operational cost and trade-off comments in systems, DevOps and cloud courses). Theory snippets are shorter (8–25 lines) and show one idea.
2. **Every output-producing line gets its exact output as a comment.** Single-line output goes in a trailing comment (`# …`, `// …`, `-- …`); multi-line output on comment lines right below the call. Show the first line of a real error the same way (`# ValueError: …`).
3. **Execute every runnable snippet** (`python3`, `node`, `bash`, `sqlite3`, …) on the current stable version found in §0 and paste the real output. Never guess output; avoid addresses, timestamps and unseeded randomness. Take API names, signatures, flags and options from the official reference, not from memory. When the code changes, run it again and update the comment.
4. **Non-runnable configs** (YAML manifests, Dockerfiles, Terraform HCL): follow with the CLI command that applies or queries it and its output as comments.
5. **Language choice.** Use the topic's native language(s); web and Node.js topics use JavaScript (JSX for components). Language-agnostic courses (DSA, design patterns, system design, LLD) give **Python + JavaScript** tabs for every worked question, Python first, and Theory examples in both. The default tab is the course's main language (§5).
6. **HTML entity escaping.** Escape `&`, `<` and `>` inside `<code>`, also inside comments (`# &lt;class 'int'&gt;`).

---

## 4. Markdown course (`<slug>-course.md`)

Author and review the `.md` first, while edits are cheap; the HTML is then a strict 1-to-1 structural pass.

````markdown
<!--
Source: <slug>-course.html
Title: <Topic> Course | TechToday
Description: One specific sentence naming the actual Basic and Advanced topics covered.
Theme-color: #0b0d10
Stylesheets: <slug>-study.css, ../../site-header.css
Scripts: <slug>-diagrams.js, <slug>-viz.js, <slug>-study.js
Back-href: <slug>-courses.html
Back-label: <Topic> Courses
Footer: <Topic> Course
-->

Navigation: [TechToday](../../index.html) · [← <Topic> Courses](<slug>-courses.html)

<a id="<slug>-course"></a>

# <Topic>

One plain sentence on what the topic is, one naming the running example, then how to use the course: start with **Basic** (N topics) for everyday mental models and core workflows, then continue to **Advanced** (M topics) for internals, performance, edge cases and production patterns. Expand any topic, solution or animation to explore step by step.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

1. [First Topic](#1-first-topic)

**Advanced**

16. [Internals Deep Dive](#16-internals-deep-dive)

---

<a id="basic"></a>

## Basic

The everyday toolkit: one sentence on what Basic covers. After Basic you can … (what a practitioner can build after finishing it).

<a id="unit-1"></a>

## Unit 1 — Foundations

One sentence on what this unit covers and why it comes first.

---

<a id="1-first-topic"></a>

## 1. First Topic

### Theory

- **Lookup** `O(1)` <!-- great -->
- **Worst Case** `O(N)` <!-- bad -->

Plain-language definition explaining what it is and why it exists.

1. First core invariant or rule.
2. Second core rule or formula.

#### Key Sub-Concept

1. Point one with concrete detail.
2. Point two contrasting edge behaviour.

```text
Example 1: Concrete trace
Input:  [1, 2, 3]
Output: [1, 3, 6]
```

> **Diagram:** `topic-key-idea` — Title that states the lesson. The path in words: input → step → result.

> **Analogy** 🎬
>
> **Picture it — everyday mental model**
>
> Concise analogy tying physical intuition to the technical invariant.

> **Interactive animation:** `first-topic-flow`

```python
nums = [1, 2, 3]
print(nums[0], len(nums))  # 1 3
```

- **Strength — Fast random access.** Indexing jumps straight to `base + i * stride`.
- **Weakness — Costly middle inserts.** Shifting trailing elements costs `O(N)`.

> **Warning**
>
> The real-world gotcha practitioners hit.

### Questions

1. Two-Sum in a Sorted Array | Two Pointers **T(N), S(1)**

```text
Given a sorted array of integers and a target sum, return 1-based indices of two elements that add up to target.
Example: nums = [2, 7, 11, 15], target = 9 -> [1, 2]
```

#### 1. Brute-Force Pair Scan | Nested Loops **T(N^2), S(1)**

Checks every pair `(i, j)` without using sortedness.

```python
def two_sum_brute(nums, target):
    ...


print(two_sum_brute([2, 7, 11, 15], 9))  # [1, 2]
# Time Complexity: O(N^2), Space Complexity: O(1)
```

```javascript
function twoSumBrute(nums, target) {
    // …
}

console.log(twoSumBrute([2, 7, 11, 15], 9));  // [ 1, 2 ]
// Time Complexity: O(N^2), Space Complexity: O(1)
```

#### 2. Converging Two Pointers **T(N), S(1)**

Uses sorted order to eliminate an entire row or column of pairs on every comparison.

(Python and JavaScript fences as above.)

> **Interactive animation:** `q-two-sum-sorted`
````

### Markdown ⇄ HTML mapping

1. `<a id="…"></a>` + heading ⇄ `id="…"` on the HTML heading plus `<a class="headerlink" href="#…" title="Permanent link">#</a>`.
2. `## Basic` / `## Advanced` + description ⇄ `.level-group` opening with `.level-divider`; `## Unit u — Title` + description ⇄ `.unit-divider` (§6).
3. `## n. Topic Title` ⇄ `section.topic-section.is-collapsed#sec-<n>-<slug>` with `.topic-badge` and `<h2 id="<n>-<slug>" class="topic-title">`.
4. `### Theory` ⇄ `.part-section.is-collapsed#<id>-theory` with `.ind-theory`; `### Questions` ⇄ `.part-section.is-collapsed#<id>-questions` with `.ind-questions` and `<span class="part-counter">K</span>`.
5. In Theory: numbered list ⇄ `<ol class="theory-ordered-list">`; bullet list ⇄ `<ul class="theory-list">`; `#### Subheading` ⇄ `<h4 id="<id>-<sub-slug>" class="theory-subheading">`; `- **Term** \`val\` <!-- great|good|ok|bad -->` ⇄ `ul.meta-strip` (`<code class="big-o o-great">`); `- **Strength — …**` / `- **Weakness — …**` ⇄ `ul.card-grid` (`li.is-good` / `li.is-bad`); `> **Analogy** 🎬` ⇄ `.analogy`; `> **Key idea** / **Tip** / **Warning** / **Interview**` ⇄ `.callout.callout-key` / `-tip` / `-warn` / `-interview`.
6. ``> **Diagram:** `key` — title and path in words`` ⇄ `<div class="cs-diagram" data-cs-diagram="key"></div>`; fenced `text` ⇄ `<div class="ascii">…</div>`; fenced `mermaid` ⇄ `<pre class="mermaid">…</pre>`; standalone code fence ⇄ `<pre><code data-lang="<lang>">…</code></pre>`.
7. In Questions: `k. Title` ⇄ `<div class="worked"><b>Qk</b><p class="worked-q">Title</p>…</div>`; `#### m. Approach Name **Metric**` ⇄ `<h4 id="<id>-q<k>-<approach-slug>" class="theory-subheading">m. Approach Name <span class="sol-complexity">Metric</span><a class="headerlink" …>#</a></h4>`; the prose after it stays prose, and consecutive language fences ⇄ `.code-tabs > .tab-pane[data-lang] > pre > code[data-lang]`.
8. `> **Interactive animation:** \`name\`` (optional `(variant \`opt\`)`) ⇄ `<div class="viz" data-viz="name" [data-option="opt"]></div>`.
9. `[topic n](#<id>)` ⇄ `<a href="#<id>">topic n</a>`; other inline Markdown ⇄ `<strong>`, `<em>`, `<code>`. No raw `**` or backticks may remain in the HTML or in an animation note.

A throwaway converter script (in a scratch folder, never committed) that generates the `.html` from the `.md` is recommended. Make it fail loudly when a TOC or in-page link matches no section ID, a `data-viz` has no `VIZ` entry or a `data-cs-diagram` no `DIAGRAMS` entry, a key is used twice, a placeholder lands inside a list item, or a code fence has no language.

---

## 5. Scaffold assets

Start from the MERN Stack course. Its animations and diagrams are its own and are not copied.

```bash
cd study && mkdir -p <slug>
cp mern-stack/mern-stack-study.css <slug>/<slug>-study.css
cp mern-stack/mern-stack-study.js  <slug>/<slug>-study.js
cp ../../../.agents/skills/create-course/diagrams-starter.js <slug>/<slug>-diagrams.js
# <slug>-viz.js starts from the wrapper in ui-components.md §4, not from another course
```

Then make the copies the new course's own:

1. **CSS (`<slug>-study.css`)**:
   - Update the header comment and the eyebrow: `.study > h1:first-child::before { content: "<Topic> course"; }`.
   - Add the blocks of [ui-components.md](ui-components.md) §2 just above the tight box spacing block: the deep-link block always, and the `.viz-split` / `.viz-code-panel` / `.viz-cond-box` block for every coding course (DSA, programming languages, algorithms, backend/frontend code, concurrency, compilers) and any course where an animation shows code beside its picture (§7, widget rule 8).
   - Change nothing else, and keep the tight box spacing block the very last block of the file.
   - Put zero `<style>` tags in `<slug>-course.html`. A new style the course needs goes into the stylesheet with a comment that says what it is for.
2. **JS (`<slug>-study.js`)**:
   - Update the header comment and set `const LANG_KEY = "tt-<slug>-lang";`.
   - Set the default code tab to the course's main language: in the `code tabs` section replace `"jsx"` in `apply("jsx")`, `let storedLang = "jsx"` and `localStorage.getItem(LANG_KEY) || "jsx"`.
   - The copy highlights `javascript`, `jsx`, `typescript`, `tsx`, `bash`, `json`, `yaml`, `dockerfile`, `html` and `css`. For another language, port its rules (the `LANG_SPEC` entry with keyword and builtin sets, the comment and string rules in `buildTokenizer`, `LANG_LABEL`, and `LANG_NAMES` in the last section) from a script that has it: `web-security/web-security-study.js` (`python`, `sql`, `http`), `hld/hld-study.js` (`python`, `sql`, `ini`), `os/os-study.js` (`c`), `dsa/dsa-study.js` (`java`), `devops/devops-study.js` (`hcl`), `distributed-communication-patterns/…-study.js` (`proto`, `graphql`).
   - Check that the comment syntax in `buildTokenizer` (`#`, `//` or `--`) fits every registered language, so trailing output comments highlight as comments, and that every tab shows a proper label (an unregistered language shows its raw lowercase name).
   - Leave the engine alone ([ui-components.md](ui-components.md) §3 lists its sections).
3. **Animations (`<slug>-viz.js`)**: start from the wrapper in [ui-components.md](ui-components.md) §4. Every widget of the course is registered inside it; the study script holds none.
4. **Diagrams (`<slug>-diagrams.js`)**: update the header comment, keep the helpers, and replace the three example diagrams with the course's own. Add a small helper when the course needs a shape many times (other courses added `lanes` and `msg` for sequence lanes, `bar` and `axis` for charts, `commits` for a Git graph).
5. **Load order** at the end of the page: `<slug>-diagrams.js`, `<slug>-viz.js`, `<slug>-study.js`, all with `defer`. Run `node --check` on all three.
6. **Version tag on the course's own files.** The deploy lets browsers keep CSS and JS for 24 hours, so a returning reader would run old scripts against a new page and see empty diagrams and animations. Load the four files with a date tag: `<slug>-study.css?v=20261231`, and the same on the three scripts. Change the tag (add a letter for a second change on one day) whenever one of those files changes, and always when a course is rebuilt under the file names of an older one.

**Keep the scaffold and the skill in step.** When a course later gets a UI or script fix that every course should have, make the same change in `mern-stack-study.css` / `.js` in the same commit, and in this skill's files when a rule or a block of [ui-components.md](ui-components.md) changes, in both `.agents/skills/create-course/` and `.claude/skills/create-course/`.

---

## 6. HTML page

Follow the shell and component structure of `mern-stack/mern-stack-course.html`; copy IDs and class names verbatim.

1. **Head**: `<meta name="theme-color" content="#0b0d10" />`, `<title><Topic> Course | TechToday</title>`, a specific `<meta name="description">`, `<link rel="icon" href="../../logo.svg" type="image/svg+xml" />`, then the stylesheets `<slug>-study.css` and `../../site-header.css`. `<body>` has no `is-crash` class.
2. **Shell**: `header.tt-site-header > nav.tt-site-nav` (the `a.tt-site-brand` home link and `<a href="<slug>-courses.html" class="nav-back-link">&larr; <Topic> Courses</a>`) → `div.progress` → `main.study-layout > (nav.topic-menu + inline script + article.study)` → `footer.study-footer` (`TechToday Study Library — <Topic> Course`) → `button.back-to-top` → the three deferred scripts.
3. **Pre-rendered sidebar**: `<nav class="topic-menu"><details class="topic-menu-panel"><summary>Topics</summary><ol class="table-of-contents table-of-contents-numbered">…</ol></details></nav>`, immediately followed by this script, which prevents a layout shift on desktop:

   ```html
   <script>if (window.matchMedia("(min-width: 961px)").matches) { const p = document.querySelector(".topic-menu-panel"); if (p) p.open = true; }</script>
   ```

   Inside the `<ol>`: `<li class="toc-level-heading toc-level-basic" aria-hidden="true">Basic</li>` before topic 1 and the `toc-level-advanced` twin before the first Advanced topic; before the first topic of each unit `<li class="toc-unit-heading"><a class="toc-unit-link" href="#unit-1"><span class="toc-unit-badge">Unit 1</span><span class="toc-unit-title">Foundations</span></a></li>`; then one `<li><a href="#<id>">Title</a></li>` per topic, with no number in the text (CSS numbers them).
4. **Hero and toolbar**: `<h1 id="<slug>-course"><Topic><a class="headerlink" href="#<slug>-course" title="Permanent link">#</a></h1>` (the only `<h1>` of the page, §8), `<p class="lede">…</p>`, then:

```html
<div class="course-toolbar">
    <div class="course-toolbar-info">
        <a class="level-pill level-pill-basic" href="#basic">Basic &middot; 15 Topics</a>
        <span class="dot">&bull;</span>
        <a class="level-pill level-pill-advanced" href="#advanced">Advanced &middot; 32 Topics</a>
        <span class="dot">&bull;</span>
        <span>Theory, Animated Solutions &amp; Runnable JavaScript Code</span>
    </div>
</div>
<div class="course-toolbar-actions">
    <button type="button" class="action-btn" data-course-action="expand-all">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polyline points="7 13 12 18 17 13"></polyline><polyline points="7 6 12 11 17 6"></polyline></svg>
        <span>Expand All</span>
    </button>
    <button type="button" class="action-btn" data-course-action="collapse-all">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 11 12 6 7 11"></polyline><polyline points="17 18 12 13 7 18"></polyline></svg>
        <span>Collapse All</span>
    </button>
</div>
```

   Name the course's real language(s) in the last span (`Runnable Python &amp; JavaScript Code`, `Runnable SQL`), and keep the two counts equal to the real number of topics in each level.

5. **Level groups and unit dividers.** Advanced is the same with `level-advanced`, `id="advanced"` and `Level 2`. Units are numbered `Unit 1` … `Unit U` across both levels:

```html
<div class="level-group level-basic">
    <div class="level-divider level-basic" id="basic">
        <div class="level-divider-badge">Level 1 &middot; Topics 1&ndash;15</div>
        <h2 class="level-divider-title">Basic<a class="headerlink" href="#basic" title="Permanent link">#</a></h2>
        <p class="level-divider-desc">One sentence from the Markdown.</p>
    </div>

    <div class="unit-divider" id="unit-1">
        <div class="unit-divider-badge">Unit 1</div>
        <div class="unit-divider-text">
            <h2 class="unit-divider-title">Foundations<a class="headerlink" href="#unit-1" title="Permanent link">#</a></h2>
            <p class="unit-divider-desc">One sentence from the Markdown.</p>
        </div>
    </div>
    <!-- topic sections 1..15 -->
</div>
```

6. **Topic, parts, question, solutions, animation** (the five tiers). `CHEVRON(n)` below stands for this icon at size `n`:
   `<svg viewBox="0 0 24 24" width="n" height="n" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>`

```html
<!-- ====== 1: First Topic ====== -->
<section class="topic-section is-collapsed" id="sec-1-first-topic" data-topic="1-first-topic">
    <div class="topic-header" role="button" tabindex="0" aria-expanded="false" aria-controls="content-1-first-topic">
        <div class="topic-header-main">
            <span class="topic-badge">1</span>
            <h2 id="1-first-topic" class="topic-title">First Topic<a class="headerlink" href="#1-first-topic" title="Permanent link">#</a></h2>
        </div>
        <div class="topic-header-meta">
            <span class="topic-chevron" aria-hidden="true">CHEVRON(18)</span>
        </div>
    </div>
    <div class="topic-content" id="content-1-first-topic">
        <!-- Tier 2a: Theory part -->
        <div class="part-section is-collapsed" id="1-first-topic-theory">
            <div class="part-header" role="button" tabindex="0" aria-expanded="false" aria-controls="body-1-first-topic-theory">
                <div class="part-header-left">
                    <span class="part-indicator ind-theory"></span>
                    <h3 class="part-heading">Theory<a class="headerlink" href="#1-first-topic-theory" title="Permanent link">#</a></h3>
                </div>
                <div class="part-header-right">
                    <span class="part-arrow" aria-hidden="true">CHEVRON(16)</span>
                </div>
            </div>
            <div class="part-body" id="body-1-first-topic-theory">
                <ul class="meta-strip">
                    <li><b>Lookup</b> <code class="big-o o-great">O(1)</code></li>
                </ul>
                <p>Plain-language definition paragraph.</p>
                <ol class="theory-ordered-list">
                    <li>First core rule.</li>
                </ol>
                <h4 id="1-first-topic-key-sub-concept" class="theory-subheading">Key Sub-Concept<a class="headerlink" href="#1-first-topic-key-sub-concept" title="Permanent link">#</a></h4>
                <div class="ascii">Example 1: Concrete trace</div>
                <div class="cs-diagram" data-cs-diagram="topic-key-idea"></div>
                <div class="analogy">
                    <span class="analogy-icon">🎬</span>
                    <div class="analogy-body"><b>Picture it &mdash; everyday mental model</b><p>…</p></div>
                </div>
                <div class="viz" data-viz="first-topic-flow"></div>
                <pre><code data-lang="python">
nums = [1, 2, 3]
print(nums[0], len(nums))  # 1 3
</code></pre>
                <ul class="card-grid">
                    <li class="is-good"><b>Strength &mdash; Fast random access.</b> …</li>
                    <li class="is-bad"><b>Weakness &mdash; Costly middle inserts.</b> …</li>
                </ul>
                <div class="callout callout-warn"><p>The gotcha people actually hit.</p></div>
            </div>
        </div>

        <!-- Tier 2b: Questions part (left out of the recap and the four toolkit topics).
             Same markup as the Theory part with "questions" in the three IDs, ind-questions,
             the heading "Questions", and the counter before the arrow: -->
        <div class="part-section is-collapsed" id="1-first-topic-questions">
            <!-- .part-header as above; .part-header-right holds: -->
            <!--   <span class="part-counter">1</span><span class="part-arrow" aria-hidden="true">CHEVRON(16)</span> -->
            <div class="part-body" id="body-1-first-topic-questions">
                <!-- Tier 3: worked question -->
                <div class="worked">
                    <b>Q1</b>
                    <p class="worked-q">Two-Sum in a Sorted Array</p>
                    <div class="ascii">Given a sorted array and target sum, return 1-based indices of two elements adding to target.</div>

                    <!-- Tier 4: one <h4> + prose + .code-tabs per approach -->
                    <h4 id="1-first-topic-q1-brute-force" class="theory-subheading">1. Brute-Force Pair Scan <span class="sol-complexity">T(N^2), S(1)</span><a class="headerlink" href="#1-first-topic-q1-brute-force" title="Permanent link">#</a></h4>
                    <p>Checks every pair without exploiting sorted order.</p>
                    <div class="code-tabs">
                        <div class="tab-pane" data-lang="python"><pre><code data-lang="python">
…
</code></pre></div>
                        <div class="tab-pane" data-lang="javascript"><pre><code data-lang="javascript">
…
</code></pre></div>
                    </div>

                    <!-- Tier 5: question animation, after the solutions, inside .worked -->
                    <div class="viz" data-viz="q-two-sum-sorted"></div>
                </div>
            </div>
        </div>
    </div>
</section>
```

Component rules:

1. **Heading anchors everywhere.** Every `<h1>`–`<h4>` has an `id` and ends with `<a class="headerlink" href="#…" title="Permanent link">#</a>`; in a solution `<h4>` the `.sol-complexity` pill comes *before* it.
2. **Exact ID conventions.** `sec-<id>` for the section, `content-<id>` for its content, `<id>-theory` / `<id>-questions` for the parts, `body-<id>-theory` / `body-<id>-questions` for their bodies.
3. **Accurate `part-counter`**: the exact number of `.worked` blocks in that part.
4. **One key, one place.** A `data-viz` or `data-cs-diagram` key appears once in the page and is defined once in its script; a second definition silently replaces the first.
5. **Code block discipline.** Every `<pre><code>` has a registered `data-lang` (never shorthand like `js`, `py`, `sh`; never `text` for real code or configs). Start the code on the line after `<code data-lang="…">` and put `</code>` on its own line, so `dedent()` trims cleanly.

---

## 7. Diagrams & animations

A diagram shows the whole idea at a glance; an animation plays it step by step. Use `.cs-diagram` for the idea, `.viz` whenever state changes, `.ascii` only for literal text (input/output, terminal output, short traces), and `pre.mermaid` only for large plain flowcharts.

### Whiteboard SVG diagrams

Follow [diagrams.md](diagrams.md) for every diagram: one lesson per diagram, stated in its title and shown on one concrete example; a picture chosen to fit the idea and varied across a unit; colour used for meaning; a takeaway strip. At least one per Theory part and one per concept that explains a mechanism, structure, flow or comparison, except pure syntax lists, recaps and link lists (the live courses have about one diagram per topic or more). Check each with `check-diagrams.js`, then look at it in the browser.

### Animations

1. **Theory parts:** every Theory part where something moves has a `.viz` widget; in the live courses that is every topic, Basic and Advanced.
2. **Questions parts:** about half of the worked questions or more, wherever state evolves (pointers moving, trees and graphs explored, packets and requests flowing, locks and transactions interleaving, pods reconciling). One widget with `options` lets the learner switch approaches on the same example.

Widgets live in `<slug>-viz.js`, inside the plugin wrapper ([ui-components.md](ui-components.md) §4), which hands them `VIZ` and the helpers:

```javascript
VIZ["q-two-sum-sorted"] = {
    title: "Two-Sum on [2, 7, 11, 15], target = 9",
    legend: [["lg-act", "active pointers"], ["lg-done", "match"], ["lg-out", "eliminated"]],
    options: [
        { value: "two-ptr", label: "Converging Two Pointers O(N)" },
        { value: "brute", label: "Brute-Force Pairs O(N^2)" },
    ],
    build(opt = "two-ptr") {
        const frames = [];
        frames.push({ stage: cellsHTML([2, 7, 11, 15], { 0: "is-active", 3: "is-active" }, { 0: "L", 3: "R" }), note: "Start with <code>L=0</code> and <code>R=3</code>: sum is <code>2 + 15 = 17 &gt; 9</code>." });
        // … more deterministic frames …
        frames.push({ stage: cellsHTML([2, 7, 11, 15], { 0: "is-done", 1: "is-done" }, { 0: "L", 1: "R" }), note: "<b>Conclusion.</b> Sorted order lets each comparison discard an entire row/column in <code>O(N)</code> time and <code>O(1)</code> space." });
        return frames;
    },
};
```

Widget rules:

1. **Pure precomputed frames.** `build(option)` returns `[{ stage, note }]` HTML strings: never fewer than 6 frames, normally 8–10, up to about 20 (at most ~30). No `setTimeout` or `requestAnimationFrame` inside `build()`.
2. **Every frame shows something new.** Two frames in a row never have the same picture; if only the note would change, merge the steps or change what is highlighted.
3. **Built-in helpers**: `cellsHTML`, `barsHTML`, `gridHTML`, `dataGridHTML`, `svgHTML`, `nodeHTML`, `edgeHTML`, `boxHTML`, `arrowHTML`, `capHTML`, `bandHTML`, `pathHTML`, `seqHTML`, `timelineHTML`, `codeHTML`, `panesHTML`, `linkHTML`, `classHTML`, `headlineHTML`, `chipHTML` / `chipsHTML` / `rowHTML` / `stackHTML`, `rectSVG` / `textSVG`, and `scene(W, H, nodes, edges, state)`. When many widgets share one shape, write a small helper inside the plugin that turns a short list of steps into frames, as `mern-stack-viz.js` does.
4. **Valid state classes only** (an invalid class fails silently):
   - `cellsHTML`: `is-active`, `is-cmp`, `is-done`, `is-out`, `is-window`, `is-dim`, `is-ghost` (never `is-act`).
   - `barsHTML`: `is-cmp`, `is-act`, `is-done`, `is-out`, `is-aux`.
   - `gridHTML` / `dataGridHTML` (`"r,c"`): `is-head`, `is-act`, `is-cmp`, `is-done`, `is-empty`.
   - `nodeHTML`, `boxHTML`, `scene` nodes: `n-idle`, `n-act`, `n-cmp`, `n-done`, `n-out` (`scene` also `n-ghost`, `hide`).
   - `edgeHTML`, `arrowHTML`, `scene` edges: `e-idle`, `e-act`, `e-done` (`scene` also `hide`).
   - `codeHTML`, `panesHTML`, chips: `is-act`, `is-cmp`, `is-done`, `is-out` (panes and chips also `is-ghost`).
   - `legend`: `lg-cmp`, `lg-act`, `lg-done`, `lg-out`, `lg-idle`.
5. **Pacing.** Frame 1 sets the scene; each frame advances one logical step with a concrete `note` that shows live state in `<code>`; the last frame starts with `<b>Conclusion.</b>` and states the takeaway and trade-off. Notes are HTML (`<code>`, `<b>`), never Markdown asterisks or backticks.
6. **Colour and labels.** Amber is active, green is done or correct, blue is compared or waiting, red (`is-out` / `n-out`) is failed, rejected or slow. Outside the DSA courses a red chip is not struck through, because its text must still be read. Labels are shown in full and wrap; never rely on a label being cut off with three dots, and keep a label that sits under or beside an arrow clear of it.
7. **Controls at the top**: `.viz-controls` (Restart, Prev, Play/Pause, Next, scrubber, Speed) sits right below `.viz-head`, above `.viz-stage` and `.viz-note`. The scaffold does this; never move it to the bottom.
8. **In coding courses, show step-synced code beside the picture**, inside the **same** `.viz-stage`, so the learner maps each visual step to a line. The model is `my-t43-morris` in `dsa/dsa-my-viz.js`, with the live code panel in `dsa/dsa-study.js`:
   - **Layout**: `.viz-stage > .viz-split`, holding `.viz-visual-col` on the left (the SVG, array, tree, graph or chips) and `.viz-code-col` on the right (`.viz-code-panel` + `.viz-cond-box`). Never two sibling outer containers.
   - **Code panel (`.viz-code-panel`)**: a `.viz-code-head` with `<Language> — <Algorithm / Approach>` and a phase pill (`.viz-code-pill` with `is-act` amber, `is-cmp` blue, `is-done` green or `is-out` red), then line-numbered, highlighted code of about 6–25 lines: the core logic only, without test drivers, docstrings, boilerplate classes or complexity banners. Python for DSA and language-agnostic courses, otherwise the course's main language.
   - **Line highlighting on every frame**: the executing line (`is-act`), the true or enclosing branch (`is-cmp`), a completed or returned line (`is-done`), a false or skipped condition (`is-out`). Scroll `.viz-code-panel .codeviz` to keep the active line in view when the snippet is taller than its `max-height: 360px`.
   - **Condition & Branch Trace (`.viz-cond-box`)**, below the panel: 1–3 rows, each an `L<n>` line reference, the live expression or values, and an `is-true` / `is-false` / `is-exec` / `is-link` pill, saying why this step took that branch or changed that state.
   - **`options`**: switching approach switches the code panel to that approach's snippet.
   - Both columns stay readable at desktop width and at 375px (the CSS block wraps the columns and breaks long trace expressions).
9. **Headless validation.** Before finishing, run every widget and every `options` variant in Node and assert: at least 6 frames, no two consecutive frames with the same `stage`, a closing `<b>Conclusion.</b>`, no `undefined` / `NaN` and no raw `**` in `stage` or `note`, valid state classes only, and in coding courses a non-empty, syntactically valid snippet for every widget and option.

---

## 8. Catalog page (`<slug>-courses.html` / `.md`)

Copy `study/mern-stack/mern-stack-courses.html` and its `.md`, and update the title (`TechToday - <Topic> Courses`), description, hero copy, icon and `.card`. Catalog pages use `../../style.css`, not `<slug>-study.css`. If the catalog already exists, add the card beside the existing ones. Keep the `.md` in sync, with bullets and no tables.

1. **Hero**: `.app-header > .brand-wrapper` with `.brand-icon` (the topic's SVG icon), `<h1 class="brand-title"><Topic></h1>` and a one-line `<p class="brand-tagline">`. The header's back link is `&larr; Home`.
2. **Card**: `.card > .card-header (span.icon + h3)`, one `<p>`, `<a href="<slug>-course.html">Start learning &rarr;</a>`, and last the "Updated on" line the script adds (item 5). Write the `<p>` in this form, with the real counts from the finished page, as one short paragraph: `56 topics (18 Basic, 38 Advanced) with 150 worked questions, 114 animations, 63 diagrams and runnable JavaScript code — covering <the main Basic topics>, then <the main Advanced topics>, a <running example> case study, playbooks, and a cheat sheet.`
3. **Icon IDs.** The same SVG icon is used three times, and every copy needs its own gradient and filter IDs or the copies break each other: `<prefix>HeaderGrad` / `HeaderFill` / `HeaderGlow` in the catalog hero, `<prefix>CardGrad` / `CardFill` / `CardGlow` in the card, `<prefix>Grad` / `Fill` / `Glow` on the homepage.
4. **Counts stay true.** Whenever topics, questions, animations or diagrams are added later, update the numbers in the card, the catalog's `<meta name="description">`, the `.md` and the README line.
5. **"Updated on" date: written by a script, never by hand.** The card ends with one short line, `Updated on 29 Dec 2026`: the date only, with no description or list of changes and nothing to click. The course page shows the same date in small print under its title.
   1. Delete the `<p class="card-updated">` line from the card copied from MERN, and the ` · Updated on …` ending from the copied line in the `.md`.
   2. When the course page, its scripts and the card are in place, and before committing, run `node .github/scripts/stamp-course-dates.js` from the repository. It dates the card and the matching line of `<slug>-courses.md`, refreshes the cards of every other catalog that lists the course, adds `<p class="page-updated">Updated on …</p>` right after the `<h1>` of `<slug>-course.html` (above the `.lede`) and an `Updated on …` line under the `# ` heading of `<slug>-course.md`. A new course gets today's date. It finds the place by the page's first `<h1>`, so the page's own markup has exactly one.
   3. Run it again after any later change to the course. The deploy workflow also runs it, so the live date stays right even when the committed one lags.
   4. The date is the day of the last update that changed what the course teaches; layout and style fixes do not move it. The rules are in `README.md`, under `"Updated on" Dates on Catalogue Tiles`.
   5. Do not style or reword either line. Their look comes from `.card-updated` in `style.css` and `.page-updated` in `site-header.css`; add no rule for them to the catalog page or to `<slug>-study.css`. To change every tile, change the script or those rules.
6. **Keep the page readable for that script.** To tell a change of content from a layout fix, it compares the course's files before and after an update. It reads the visible text from the first `<h2 class="topic-title">` on and counts what this skill's markup marks: a question is a `<div class="worked">`, an animation a `data-viz="…"` placeholder, a diagram a `data-cs-diagram="…"` placeholder, a code example a `<pre>`. Keep these as they are. Write each animation and diagram name in `<slug>-viz.js` and `<slug>-diagrams.js` as a quoted string that matches its placeholder, so a reworked animation or redrawn diagram moves the date. Load the course's own scripts and stylesheet from the course page only: a file that several pages load does not count as a change to this course.

---

## 9. Homepage hub tile (`index.html`)

Edit `.hub-grid`:

1. **Existing live tile** (every tile except Software Projects is live today): add `<li><a href="study/<slug>/<slug>-course.html"><Topic> Course</a></li>` before `Show All &rarr;`.
2. **Matching WIP placeholder tile** (today only Software Projects): convert in place. Keep its position, `data-tile-id` and SVG icon, change `hub-status wip` / `WIP` to `live` / `Live`, and replace `<p class="hub-tile-desc">…</p>` with a `ul.hub-bullet-list` ending in `Show All &rarr;`.
3. **New topic tile**: copy the MERN tile and append `.hub-tile.is-collapsed[data-tile-id="<slug>"]` with a `.hub-tile-header` carrying `role="button" tabindex="0" aria-expanded="false" aria-label="Expand <Topic> tile"`, a 22×22 inline SVG icon (`class="<prefix>-icon"`, IDs `<prefix>Grad` / `Fill` / `Glow`), `<h2><Topic></h2>`, `<span class="hub-status live">Live</span>`, and a `.hub-tile-body > ul.hub-bullet-list` with the course link and `<li><a href="study/<slug>/<slug>-courses.html">Show All &rarr;</a></li>`.

---

## 10. Update the docs

1. `README.md`: add `├── <slug>/ ← <slug>-courses.html catalog + course (Basic + Advanced, N topics incl. K case studies)` in alphabetical position under *Project Structure*, and keep the hub-tile count (in the structure tree and in the *Hub Tile Grid* line of *Design*, which also lists the tile names) in step with `index.html`.
2. Root `TODO.md`: if the topic is missing from *Software & AI Engineering Courses*, add it to the numbered list. The list carries no completion notes; do not add ` // done`.
3. **Other courses that mention this one.** Add the new course to "Where to Go Next" of closely related courses when it helps the reader, and fix any count or link in another course that the new course makes outdated.

---

## 11. Verification checklist

Content:

- [ ] The research of §0 came before the syllabus. The notes (outside the repo) hold the coverage map and source list, and the user saw the main sources, the version taught and the left-out areas with the syllabus.
- [ ] Scope, order and depth come from the research, not from another course or file in this repo. Anything used from the repo is relevant, was checked against a source and was rewritten for this course. Every fact traces to an authoritative source read during the research; numbers, limits, defaults and versions were confirmed in the official documentation.
- [ ] Every area of the coverage map is a topic, a subsection or a worked question, or is on the left-out list with a reason. Every teaching topic covers the mechanism, options and defaults, failure modes, performance and security effects, when not to use it, and version differences.
- [ ] Basic ends with a Basic Recap; Advanced ends with a Case Study and the four toolkit topics under their exact titles (§2). Unit numbers `1…U` and topic numbers `1…N` run on across both levels.
- [ ] Plain language, terms explained on first use, the running example used throughout, lists instead of tables, and every reference to another topic a working link.
- [ ] Topics and questions say how to approach the problem, what to picture and which invariant to track, and carry tips and warnings (§2).
- [ ] Every runnable snippet was executed and shows its real output as comments. Topic 1 names the version the course was tested on, and "Where to Go Next" links the official sources the course was built from.
- [ ] `<slug>-course.md` and `<slug>-course.html` match 1-to-1: levels, units, topics, parts, approaches, prose and code.

Page (open it in a browser, at desktop width and at 375px):

- [ ] All five tiers load collapsed and toggle by click and Enter/Space: topic cards; borderless Theory / Questions rows with an exact `.part-counter`; `.worked` cards with `QN`, title and `+`/`-` on one row; `.question-desc`, solution toggles with their pill, `.code-tabs` and standalone code blocks; `.viz` widgets with the controls at the top (and, in coding courses, the step-synced code panel and trace in the same `.viz-stage`, switching with `options`).
- [ ] **Expand All / Collapse All** moves all five tiers. A `#<id>` URL and a sidebar link open every tier above the target. Find-in-Page reveals matches inside collapsed questions, solutions, code and animations.
- [ ] A deep link to a topic far down the page, and one to a solution approach, ends with its heading visible below the site header.
- [ ] Basic (teal-emerald) and Advanced (violet-purple) differ in the toolbar pills, the sidebar level and unit headings (with the active unit highlighted), the level rails and banners, unit headers and topic cards.
- [ ] At 375px the page does not scroll sideways with everything expanded, long solution titles wrap with their metric below, and the topic menu opens and closes. (A full-page screenshot draws off-screen topics blank, because they render only near the screen: scroll to a topic and capture the visible part.)
- [ ] Every Theory part has a diagram (except syntax lists, recaps and link lists); `node check-diagrams.js <slug>-diagrams.js <slug>-course.html` prints `OK`; every diagram was looked at in both widths: clear in five seconds, no text crossed by an arrow, all values correct.
- [ ] Every `data-viz` key exists in `VIZ`; the headless validation of §7 passes for every widget and option; labels show in full; widgets play, pause, scrub and step back.
- [ ] Every `<code>` has a registered `data-lang`, entities are escaped, `.tok-*` spans render, copy buttons copy clean source, and language tabs switch and persist.
- [ ] `node --check` passes for the three scripts, the console shows no errors, the course page has no `<style>` tag, no external request fires, the four own files carry the version tag (§5), and course ↔ catalog ↔ homepage links resolve.

Around the page:

- [ ] The counts in the catalog card, its meta description and its `.md` match the finished page. `README.md` has the course line, and its tile counts match `grep -c 'class="hub-tile is-collapsed"' index.html`. `TODO.md` lists the topic.
- [ ] `node .github/scripts/stamp-course-dates.js` was run after the last change: the card ends with one `Updated on <date>` line and nothing else about the update, `<slug>-courses.md` and the course page and its `.md` carry the same date, nothing was dated or styled by hand, and `node .github/scripts/stamp-course-dates.js --check` reports nothing left to update.
- [ ] `.agents/skills/create-course/` and `.claude/skills/create-course/` are identical (`diff -r`), including any UI fix made while building this course.
