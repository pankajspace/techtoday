# UI Components, Styling & Interactive Scripts (`dsa-my-course` Design System)

The CSS and JavaScript of the 5-tier progressive-disclosure course UI live in the scaffold files, not in this file: `study/mern-stack/mern-stack-study.css` and `mern-stack-study.js`. They are the versions the live courses use today (the design comes from `dsa/dsa-my-course.html`). This file says what each block does, where to find it, and holds the two CSS blocks the MERN stylesheet does not have.

How to use it:

1. **New course:** copy the two MERN files as SKILL.md §5 says, then add the blocks of §2 below. Use §1 and §3 to check that nothing is missing.
2. **Existing topic folder with an older stylesheet or script:** copy the missing blocks from the MERN files, found by the header comments listed in §1 and §3, in the order they have there. The tight box spacing block stays last in the stylesheet, and the `collapsible solutions` and `UNIT TOC SYNC` blocks stay last in the script.
3. **When a course gets a UI fix that every course should have,** make the same change in the MERN scaffold files in the same commit (and here if it changes a block of §2 or a description), so the next course starts with it. Never invent ad-hoc styles or inline overrides.

What the blocks guarantee (check these after any change):

1. Collapsed topics, parts, questions, solutions, code and animations use `hidden="until-found"`, never `display: none`, so the browser's Find-in-Page can open them.
2. Nothing scrolls sideways on a 375px phone: the topic menu bleeds by a share of the page gutter (`2.08%`), long summary values wrap, and a long solution title wraps as one text with its metric below it.
3. Margins and padding around boxes stay small (tight box spacing block), so the content gets the room.

---

## 1. CSS blocks in `mern-stack-study.css`

Each block opens with a banner comment carrying the name below. Where a name appears twice in the file, the later block is the current one.

1. **Compact Page Layout & Sidebar Spacing**: the 248px sidebar and the wide content column.
2. **Course Layout: Toolbar, Unit Dividers, Topic & De-Boxed Part Accordions**: `.course-toolbar`, `.unit-divider`, the `.topic-section` card (tier 1) and the borderless `.part-section` Theory / Questions rows (tier 2).
3. **Worked Question Cards (Tier 3)**: the `.worked` grid header (`<b>QN</b>`, `.worked-q`, `.worked-arrow`) on one row.
4. **Collapsible Solutions, Question Descriptions & Code Snippets (Tier 4)**: `.question-desc`, `.solution-title-toggle` with `.sol-title-text`, `.sol-complexity`, `.solution-body`, `.code-tabs`, `pre.is-collapsible-code`.
5. **Atmospheric Callouts, Analogies, Card Grids & Collapsible Animations (Tier 5)**: `.callout-*`, `.analogy`, `ul.card-grid`, `.viz.is-collapsible-viz` with `.viz-controls` at the top.
6. **Level Differentiation (Basic vs Advanced)**: teal-emerald Basic and violet-purple Advanced across `.level-pill`, the sidebar `.toc-level-heading` and `.toc-unit-heading` items (with the active unit), `.level-group` rails, `.level-divider` banners, `.unit-divider` headers and `.topic-section` cards.
7. **Structured Theory UI**: the violet guide rail, `.theory-block` concept cards, badged `ol.theory-ordered-list` rows, `ul.theory-list` markers, inline `<code>` pills, the `hidden="until-found"` search rules and the phone wrapping rules.
8. **Whiteboard SVG diagram cards**: `.cs-diagram`, `.cs-diagram-title`, `.cs-diagram-stage`, with full-size swipeable diagrams on phones.
9. **Tight box spacing**, between `/* === TIGHT BOX SPACING START === */` and `/* === TIGHT BOX SPACING END === */`: always the very last block of the file. It trims the margin and padding of every nested box and widens the page to about 98% of the window. Keep the two marker comments so the block can be found and replaced as one piece.

---

## 2. CSS to add after copying (not in `mern-stack-study.css`)

Add both blocks just above the tight box spacing block.

### Deep links below the header and the phone topic menu

Every course gets this one. Without it a link to a unit (`#unit-3`) stops under the site header, and on a phone or tablet the sticky topic menu covers the heading that a deep link opens (for example a solution approach).

```css
/* A link to a unit must stop below the site header, like every other heading */
.unit-divider {
    scroll-margin-top: 76px;
}

/* Phones and tablets: the topic menu sticks below the site header, so a deep link must
   stop lower down or the menu covers the heading it opens */
@media (max-width: 960px) {
    h2,
    h3,
    h4,
    .part-heading,
    .level-divider,
    .unit-divider {
        scroll-margin-top: 118px;
    }
}
```

### Step-synced code beside an animation (`.viz-split`)

For every coding course, and whenever an animation shows a code panel beside its picture (SKILL.md §7, widget rule 8). `dsa/dsa-study.css` is a live stylesheet that has it.

```css
/* Side-by-side animation visual + explanatory code block inside the same .viz-stage container
   (from dsa-my-course; stacks cleanly on narrower widths) */

.viz-split {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: center;
    gap: 14px;
    padding: 0 6px;
}

.viz-visual-col {
    flex: 1 1 420px;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
}

.viz-code-col {
    flex: 1 1 380px;
    max-width: 520px;
    min-width: min(300px, 100%);
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 8px;
    text-align: left;
}

.viz-code-panel,
.viz-cond-box {
    border: 1px solid var(--line);
    border-radius: 8px;
    background: #0d1116;
    overflow: hidden;
}

.viz-code-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 6px 10px;
    border-bottom: 1px solid var(--line-soft);
    background: #121820;
    font-family: ui-monospace, "SFMono-Regular", Consolas, monospace;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--muted);
}

.viz-code-head > span:first-child {
    min-width: 0;
    overflow-wrap: anywhere;
}

.viz-code-pill {
    padding: 2px 7px;
    border-radius: 4px;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.02em;
    text-transform: none;
    white-space: nowrap;
    flex-shrink: 0;
}

.viz-code-pill.is-act { color: var(--page); background: var(--accent); }
.viz-code-pill.is-cmp { color: var(--page); background: var(--blue); }
.viz-code-pill.is-done { color: var(--page); background: var(--green); }
.viz-code-pill.is-out { color: var(--page); background: var(--red); }

.viz-code-panel .codeviz {
    max-width: none;
    max-height: 360px;
    overflow: auto;
    margin: 0;
    border: none;
    border-radius: 0;
    padding: 6px 0;
    color-scheme: dark;
    scrollbar-width: thin;
    scrollbar-color: rgba(148, 163, 184, 0.35) transparent;
}

.viz-code-panel .cline {
    grid-template-columns: 26px 1fr;
    gap: 6px;
    padding: 1px 10px 1px 4px;
    font-size: 11.5px;
    line-height: 1.56;
}

.viz-code-panel .cline.is-done {
    background: rgba(115, 201, 145, 0.14);
    border-left-color: var(--green);
}

.viz-code-panel .cline.is-done .cline-src {
    color: #e6f4ea;
}

.viz-cond-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 7px 10px;
}

.viz-cond-row {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 6px;
    font-family: ui-monospace, "SFMono-Regular", Consolas, monospace;
    font-size: 11.5px;
    line-height: 1.5;
    color: #c6d1dc;
}

.viz-cond-line { color: #6d7986; font-size: 10.5px; font-weight: 700; min-width: 24px; }
.viz-cond-expr { color: #e6edf3; overflow-wrap: anywhere; }
.viz-cond-res { padding: 0 6px; border-radius: 4px; font-size: 10.5px; font-weight: 700; }
.viz-cond-res.is-true { color: var(--green); background: rgba(115, 201, 145, 0.14); border: 1px solid rgba(115, 201, 145, 0.35); }
.viz-cond-res.is-false { color: var(--red); background: rgba(244, 135, 113, 0.14); border: 1px solid rgba(244, 135, 113, 0.35); }
.viz-cond-res.is-exec { color: var(--accent); background: rgba(224, 175, 104, 0.15); border: 1px solid rgba(224, 175, 104, 0.35); }
.viz-cond-res.is-link { color: var(--blue); background: rgba(140, 200, 255, 0.14); border: 1px solid rgba(140, 200, 255, 0.35); }
```

---

## 3. JavaScript blocks in `mern-stack-study.js`

Each section opens with a dashed comment carrying its name. Leave them as they are; SKILL.md §5 lists the few lines a new course changes.

1. `chrome`, `highlighting` (`LANG_SPEC`, `buildTokenizer`, `LANG_LABEL`) and `code tabs` (`LANG_KEY`, the default tab). In `chrome`, `setupTopicMenu()` leaves `.toc-unit-link` out of the scrollspy (`list.querySelectorAll("a:not(.toc-unit-link)")`), so unit links do not take `.is-active` from topic links.
2. `render helpers`, `shared shapes` and `scene diagram helpers`: the helpers handed to the animation bundle as `VIZ_API`.
3. `viz player`: `mountViz(root)` puts the controls at the **top**, `root.append(head, controls, stage, note);`. It runs every registered plugin right before `document.querySelectorAll("[data-viz]").forEach(mountViz);`.
4. `collapsible questions`, `shared header behaviour` and `topic & part accordions`: collapsed bodies get `hidden="until-found"`; a deep link opens every tier above it and corrects its scroll position afterwards.
5. `collapsible solutions, code snippets & animations`: must stay after everything above. It wraps problem statements in `.question-desc`, turns each solution `<h4>` into `.solution-title-toggle` + `.solution-body` (also for an approach with no code), wraps the title words in `.sol-title-text` (the phone wrapping rules need it), makes standalone `<pre>` blocks and `.viz` widgets collapsible (`.viz-body` wraps `[.viz-controls, .viz-stage, .viz-note, .viz-legend?]`), groups Theory into `.theory-block` cards and wires Expand All / Collapse All. Its `LANG_NAMES` needs an entry for every extra language the course registers.
6. `UNIT TOC SYNC`, between its two marker comments: highlights the unit of the topic in view in the sidebar.

---

## 4. Animation Bundle (`<slug>-viz.js`) & Offline Mermaid

1. **Animation bundle (`<slug>-viz.js`)**: every course keeps its animations here, so that `<slug>-study.js` holds only the engine. Load it before `<slug>-study.js`. Start the bundle like this:

```javascript
/* ==========================================================================
   TechToday - <Topic> Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before <slug>-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    /* Take only the helpers the course uses. All of them: VIZ, esc, clone, cellsHTML, barsHTML,
       gridHTML, dataGridHTML, svgHTML, nodeHTML, edgeHTML, boxHTML, capHTML, bandHTML, pathHTML,
       arrowHTML, seqHTML, codeHTML, panesHTML, timelineHTML, linkHTML, classHTML, headlineHTML,
       scene, chipHTML, chipsHTML, rowHTML, stackHTML, rectSVG, textSVG */
    const { VIZ, cellsHTML, scene, rowHTML, stackHTML } = api;

    VIZ["first-topic-flow"] = {
        title: "…",
        legend: [["lg-act", "active"], ["lg-done", "done"]],
        build() {
            const frames = [];
            // frames.push({ stage: "…", note: "…" });
            return frames;
        },
    };
});
```

   When many widgets have the same shape, write a small helper inside the plugin that turns a short list of steps into frames (see the `register` helper and its "tokens :: note" step language at the top of `mern-stack-viz.js`). Do not copy another course's widgets.
2. **Offline Mermaid flowcharts (`pre.mermaid`)**: only the DSA courses use these; prefer a whiteboard `.cs-diagram`. If a course really needs a `flowchart TD` / `flowchart LR`, port the zero-dependency `renderMermaid` block (the `mermaid diagrams` section of `study/dsa/dsa-study.js`), which renders `<pre class="mermaid">…</pre>` into `<figure class="figure mermaid-fig">` inline SVGs with zero network requests.
