# Whiteboard SVG Diagrams

How to make the static diagrams in a course as clear and polished as the ones in `study/dsa/dsa-my-diagrams.js`. The model to match is **"HashSet — has(7) Jumps Straight to One Bucket"** (`dm81-hashset-lookup`, Topic 25 of `dsa-my-course.html`).

Files in this skill directory:

1. [diagrams-starter.js](diagrams-starter.js): drawing helpers plus three worked examples (mechanism, architecture, contrast). Copy it to `<slug>-diagrams.js`.
2. [check-diagrams.js](check-diagrams.js): layout checker, run from the skill directory. Do not copy it into the course.

---

## 1. What makes the reference diagram good

1. **The title states the lesson**, not the topic: "has(7) Jumps Straight to One Bucket", not "HashSet diagram".
2. **It follows one real value.** `has(7)` → `7 % 5 = 2` → `bucket 2` → `7`. The learner can check every step by hand.
3. **It reads in one direction**: cause on the left, result on the right (or top to bottom).
4. **Colour carries meaning.** The active path is amber, the computation purple, the result green, and everything unused is slate.
5. **It shows the contrast.** Empty and unused buckets stay visible, so "only one bucket is searched" can be seen.
6. **One takeaway strip closes it** with the rule, cost or trade-off to remember.

## 2. Plan before drawing

Write these four lines for each diagram first. If line 1 needs an "and", make two diagrams.

1. **Lesson**: the one sentence the learner should be able to say afterwards. This becomes the title.
2. **Example**: the concrete input, with small real values (never `foo`, `X` or `value1`).
3. **Picture**: the shape from §3 that fits the idea.
4. **Takeaway**: the rule, cost or limit for the bottom strip, at most about 95 characters.

## 3. Choose the picture from the idea

1. **How a mechanism works** → left-to-right path of one value (`hashset-lookup`).
2. **Components and requests** → boxes joined by labelled arrows; solid for the normal path, dashed for fallback, async or optional (`cache-aside`).
3. **Right vs wrong, before vs after, A vs B** → two equal panels with the same input and one difference (`lost-update`).
4. **State that changes over time** → stacked rows, one per step, with only the changed cells coloured.
5. **Concurrency or network exchange** → one vertical lane per actor, time going down.
6. **Lifecycle** → states as cards, with the event written on each arrow.
7. **Hierarchy or recursion** → tree; mute pruned branches in slate.
8. **Layers or memory layout** → stacked bands or nested panels, outermost first.
9. **Choosing between options** → decision tree with a yes/no label on every branch and answers in green.
10. **Sizes, costs or growth** → bars drawn to scale with the number on each bar.

Vary the picture across a unit. A row of plain boxes joined by arrows is not a good answer to every idea.

## 4. Visual rules

1. **Canvas**: 720 wide, usually 200–330 high. Keep 14px or more clear at the edges and 12px or more between shapes. Align shapes to shared rows and columns.
2. **Colours**, with the same meaning throughout the course:
   1. `b` blue: normal data or component.
   2. `a` amber: active, current, or the path being followed.
   3. `p` purple: computation, rule or transformation.
   4. `g` green: result, success, correct choice.
   5. `r` red: failure, conflict, wrong choice.
   6. `s` slate: inactive, empty, skipped.
3. **Never rely on colour alone.** Add a word such as `← found`, `skipped` or `lost`.
4. **Text**: 11–12.5px for labels, 9.4–10.6px for notes, never under 9px. Use short labels of 1–4 words. Explanations belong in the prose, not in the picture.
5. **Arrows** stop about 4px before their target and never cross text or boxes. Label an arrow when its meaning is not obvious.
6. **Density**: about 5–14 shapes. Split the diagram when it needs more.
7. **Stay in the system**: use only the starter's palette and helpers. No gradients, shadows, emoji, icons, external images or inline styles.
8. **Numbers must be right.** Work out each value in the picture (hashes, totals, latencies) and make it agree with the prose and code beside it. Call illustrative figures "about".

## 5. Where diagrams go

1. **Every Theory part has at least one diagram**, and each `<h4 class="theory-subheading">` that explains a mechanism, structure, flow or comparison gets its own. Skip pure syntax lists, recaps and link lists, where a picture adds nothing.
2. Place it **directly after the numbered list it explains**, inside the same concept block, so that it is visible as soon as Theory opens. The placeholder is a block of its own, never inside a list item or a paragraph.
3. **A diagram and a `.viz` animation do different jobs.** The diagram is the whole idea at a glance; the animation plays it step by step. A mechanism normally has both, with the diagram first.
4. In a worked question, add a diagram to an approach when its key insight is spatial or structural.
5. Use `.ascii` for literal text only: input/output examples, terminal output and short traces. Never draw boxes and arrows in ASCII in the HTML page.

## 6. Add a diagram

HTML, as an empty placeholder that the script fills:

```html
<div class="cs-diagram" data-cs-diagram="hashset-lookup"></div>
```

Markdown, in the same position, with the key, title and path in words so the `.md` still makes sense on its own:

```markdown
> **Diagram:** `hashset-lookup` — HashSet: has(7) jumps straight to one bucket. `has(7)` → `7 % 5 = 2` → bucket 2 → `12` → `7` found.
```

JavaScript, in `DIAGRAMS` in `<slug>-diagrams.js`: `"key": diagram(title, height, draw, takeaway, colour)`. Each key is defined once and used once in the page: a second diagram with the same key silently replaces the first, so prefix keys with the topic (`middleware-line`, `role-gate`) to keep them unique. `draw()` returns SVG strings from the helpers, and the frame adds the arrow markers, accessible label and takeaway strip. The strip covers the bottom 44px, so keep shapes above `height - 56`.

Load it first, before the animation bundle and the study script:

```html
<script src="<slug>-diagrams.js" defer></script>
<script src="<slug>-viz.js" defer></script>
<script src="<slug>-study.js" defer></script>
```

If the folder already has a `<slug>-diagrams.js` of another kind (High Level Design and Software Architecture use that name for their architecture figures), name this file `<slug>-whiteboard-diagrams.js`.

## 7. CSS

A stylesheet copied from the MERN Stack course (SKILL.md §5) already has the `.cs-diagram` rules, under the comment `/* Whiteboard SVG diagram cards */`: the card, its title, the scrolling stage, and full-size swipeable diagrams on phones. For an older stylesheet that lacks them, copy that block from `mern-stack-study.css` and put it above the tight box spacing block.

## 8. Check every diagram

1. Run the checker and fix everything it reports (clipped or overlapping text, text under 9px, broken values, a key defined twice, and keys that do not match the page):

   ```bash
   node .agents/skills/create-course/check-diagrams.js study/<slug>/<slug>-diagrams.js study/<slug>/<slug>-course.html
   ```

2. **Look at each one in the browser** at desktop width and at 375px. The checker cannot see an arrow crossing a label, uneven spacing or a dull composition.
3. Ask of each screenshot: is the lesson clear in five seconds without the prose? Does the eye know where to start? Is every value correct, and the same as in the prose, the code and the animation beside it? Does any arrow cross a label? If any answer is wrong, redraw it. To review many at once, render six diagrams to one screenshot sheet instead of one screenshot each.
