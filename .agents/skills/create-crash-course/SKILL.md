---
description: "Use when: creating a CRASH COURSE for a topic on the TechToday study site: one page that helps the reader understand the whole subject quickly. It covers all the important topics and concepts from the fundamentals to advanced, without going too deep into any one of them, and ends with a cheat sheet of the whole subject. No limit on the number of topics or the length. Built on the create-course skill: the same research from official sources, the same dsa-my-course UI with Basic and Advanced levels, whiteboard SVG diagrams, animations, runnable code with outputs as comments, catalog card and homepage link. For a course that goes to the bottom of every topic use create-course instead"
name: "create-crash-course"
argument-hint: "One topic (e.g. 'Kubernetes', 'SQL', 'React'), optionally with a focus (e.g. 'for frontend developers')"
---

For one topic, build **one page** (`<slug>-crash-course.md` + `<slug>-crash-course.html`) that helps the reader **understand the whole subject quickly**: every important topic and concept, from the fundamentals to advanced, none of them in too much depth, with a cheat sheet at the end.

This skill holds only what is **different** from a full course. Everything else comes from the [create-course](../create-course/SKILL.md) skill.

1. **Read first, in full**: [create-course/SKILL.md](../create-course/SKILL.md), [diagrams.md](../create-course/diagrams.md) and [ui-components.md](../create-course/ui-components.md). "Base §n" below means section n of that `SKILL.md`.
2. **Every base rule applies unless this file changes it.** Where the two disagree, this file wins.
3. **Do not copy base text, scripts or styles into this skill.** Use `diagrams-starter.js` and `check-diagrams.js` from the create-course folder.

Three things decide the quality of a crash course:

1. **Full breadth.** After reading it, the reader knows every important part of the subject, advanced parts included, and how the parts fit together.
2. **Controlled depth.** Each topic goes far enough to understand and use the idea, then stops (§3).
3. **No limits on size.** There is no maximum or minimum number of topics, units, words, diagrams, animations, code examples or questions. The subject decides. The counts in base §2 and §7 for topics, units and questions do not apply either. Never drop, merge or squeeze an important topic to keep the course short, and never add one to reach a number.

---

## 1. Research (changes to base §0)

Source order, cross-checking, running the code and research notes stay exactly as in base §0. What changes:

1. **Map the whole subject** as base §0 says: the full table of contents of the official documentation and two or three more outlines. Mark each area:
   1. **Important**: taught as a topic or a subsection. An area is important if practitioners use it, if other areas cannot be understood without it, if it explains how the subject works inside, if people often get it wrong, or if interviews and exams ask about it.
   2. **Minor**: rare options, niche features, historical or vendor-specific detail. Name it in one sentence where it belongs, or in the cheat sheet.
   3. **Left out**: deprecated, removed or outside the subject, with the reason.
2. When unsure whether an area is important, teach it.
3. **Advanced areas count as much as the fundamentals**: internals, performance, concurrency, security, failure modes, scaling, testing and production use, wherever the subject has them.
4. The rule "each teaching topic goes to the bottom of its subject" in "How comprehensive the course must be" (base §0) is replaced by §3. The rule that every area of the map is accounted for stays.
5. **If the site already has a full course on the topic**, you may reuse relevant content from it where it fits these skill instructions, keep names, numbers and the running example consistent, and link to it (§3).

---

## 2. Syllabus (changes to base §2)

Show the user the Table of Contents, main sources, version taught, and the Minor and Left out areas, as base §2 says.

```
Basic          (level-group.level-basic)
  Unit 1 …
    1. <Topic> in One Picture
    2. …
Advanced       (level-group.level-advanced)
  Unit 3 …     ← unit and topic numbers continue across the page
  Unit U …
    N. Cheat Sheet
```

1. **Basic and Advanced levels as in the full course.** Basic holds the fundamentals and everyday concepts, Advanced the rest. There is no Basic Recap, case study or set of four toolkit topics.
2. **Topic 1 is "<Topic> in One Picture"**: the problem the subject solves, the one mental model that unlocks the rest, one diagram of the whole subject showing the parts the course explains, a first working result where the subject has code, and the version the course was tested on.
3. **One concept per topic**, in the order a newcomer needs them, each building only on earlier ones. A concept that is too big to grasp quickly becomes several topics.
4. **Connect the parts.** Each unit opens with a sentence on where it fits in the picture of topic 1, and topics link to the ones they build on.
5. **The last topic is always "Cheat Sheet"** (§4).

---

## 3. Depth of a topic (changes to the topic rhythm of base §2)

Same parts, order and markup as the base. The difference is where to stop.

1. **A topic is deep enough when the reader can say**: what it is and why it exists, how it works in outline, what it looks like in a real example, when to use it and when not, and the main way it goes wrong.
2. **Stop there.** Leave out complete option lists, rare edge cases, version history, long derivations and alternative implementations. If one such detail matters, give it one sentence.
3. **Do not become shallow either.** A topic that only defines a term or lists features is not finished. Advanced topics get the same clear explanation as basic ones.
4. **Quick to read.** Start with the idea in one or two plain sentences, then the picture, then the example. Short lists, everyday words, no repetition. Cut every sentence that does not help the reader understand.
5. **A diagram for each main idea and an animation where something moves**, as in the base. They are the fastest way to understand, so do not save on them.
6. **Code**: the smallest example that shows the idea, run for real, with its output as comments. Use the topic's own language, and JavaScript only for a language-agnostic topic (not the Python + JavaScript tabs of base §3), so that nothing has to be read twice.
7. **Questions part**: worked questions that check the topic's main idea or show its typical use or mistake, as many as that takes. Give one clear solution, and a second approach only when the contrast teaches the idea. Leave the part out when a topic has nothing worth asking. An animation in a question is optional.
8. **"Go deeper" link.** When the site has a full course on the topic, end each Theory part with a link to the matching topic there: `Go deeper: [Event Loop](<slug>-course.html#19-event-loop) in the full course.` Leave it out when there is no good match.

---

## 4. The cheat sheet

The last topic, `## N. Cheat Sheet`, sums up the **whole** subject, so that the reader can revise everything from it alone. It has a Theory part only, with lists and `.ascii` or code blocks, and these sub-headings where they apply:

1. **"The Whole Subject at a Glance"**: every topic of the course in one line with its key idea, grouped by unit, each linked to its topic.
2. **"Syntax, Commands and Templates"**: the ones worth remembering, copy-ready, grouped by task.
3. **"Numbers, Defaults and Limits"**: only those confirmed in the research.
4. **"When You See X, Use Y"**: the decisions of the subject, one line each.
5. **"Easily Confused Terms"**: pairs of terms with the one difference that matters.
6. **"Common Mistakes and Fixes"**: symptom first, then the cause and the fix.
7. **"Also Good to Know"**: the Minor and Left out areas, each in one line saying what it is and when it matters.
8. **"Where to Go Next"**: the full course on this site if there is one, the catalog, related courses, and the official sources the course was built from.

Everything in the cheat sheet was taught in the course, except "Also Good to Know". When a topic changes, update its lines here.

---

## 5. Files and scaffold (changes to base §1 and §5)

```
study/<slug>/
├── <slug>-crash-course.md / .html    ← the crash course
├── <slug>-crash-diagrams.js          ← its whiteboard diagrams
├── <slug>-crash-viz.js               ← its animations
├── <slug>-study.css / .js            ← shared with the full course, when there is one
└── <slug>-courses.html / .md         ← catalog, shared with the full course
```

1. **The topic folder already has a course**: load its `<slug>-study.css` and `<slug>-study.js`, after checking that they have the blocks listed in `ui-components.md` §1 and §3. Do not make a second copy. If either file must change (the eyebrow rule below is such a change), change its version tag in **every** page that loads it, and check that the full course still works.
2. **New topic folder**: copy the scaffold as base §5 says, under the normal `<slug>-study.*` names, so that a later full course can use the same files.
3. **Diagrams and animations are always the crash course's own files**, even beside a full course. This keeps the "Updated on" date of each course separate. Copying a fitting diagram or animation from the full course is allowed; check its values against the new text.
4. **Eyebrow.** The page has `<body class="is-crash">`. Add this rule once to `<slug>-study.css`, just above the tight box spacing block:

   ```css
   /* The crash course page shares this stylesheet and has its own line above the title */
   body.is-crash .study > h1:first-child::before {
       content: "<Topic> crash course";
   }
   ```

5. **Script order**: `<slug>-crash-diagrams.js`, `<slug>-crash-viz.js`, `<slug>-study.js`, all `defer`, with version tags.
6. **Names in the page** (base §4 and §6): title `<Topic> Crash Course | TechToday`, `<h1 id="<slug>-crash-course"><Topic>…`, footer `TechToday Study Library — <Topic> Crash Course`, and the crash file names in the Markdown header comment. The lede links the full course if there is one.

---

## 6. Catalog, homepage and docs (changes to base §8–§10)

1. **Catalog**: add a `.card` titled `<Topic> Crash Course`, placed **before** the full course card, and the same entry in the `.md`. Its icon gradient and filter IDs differ from every other icon on the page (`<prefix>CrashGrad` / `CrashFill` / `CrashGlow`). Keep the card `<p>` **short and scannable: ~160–220 characters (hard cap 220 characters, ~25–35 words)** — state the real counts, then summarise only **5–7 high-level themes** from Basic to Advanced (**never list every topic**). Example: `The whole subject, quickly: 28 topics (14 Basic, 14 Advanced) with 27 worked questions, 27 animations, 27 diagrams and runnable C, Bash & JS code — from processes and memory to epoll, containers, and eBPF.` Create the catalog as base §8 says if there is none.
2. **Homepage**: `<li><a href="study/<slug>/<slug>-crash-course.html"><Topic> Crash Course</a></li>`, before the full course link in the topic's tile.
3. **README**: extend the topic's line under *Project Structure* with `crash course (N topics)`, or add the line for a new topic.
4. **Full course**: if there is one, add a link to the crash course in its "Where to Go Next" (`.md` and `.html`).
5. Set the `Updated on <date>` line to today's date in the crash course HTML/Markdown and catalog HTML/Markdown, as base §8 item 5 says.

---

## 7. Verification

Go through the base §11 checklist, reading `<slug>-crash-*` for the course's own file names. **Skip** its lines on the Basic Recap, the case study, the four toolkit topics and full depth per topic. Then check:

- [ ] Every Important area of the coverage map is taught, fundamentals and advanced alike, and every Minor and Left out area is listed under "Also Good to Know".
- [ ] No important topic was dropped or squeezed to save space.
- [ ] Every topic meets the depth test of §3: the reader can say what it is, why it exists, how it works in outline, when to use it and how it goes wrong. No topic goes far past that.
- [ ] Topic 1 shows the whole subject in one diagram, and the course explains every part of it.
- [ ] The last topic is the Cheat Sheet. It has a line for every topic, and its links work.
- [ ] `node .agents/skills/create-course/check-diagrams.js` prints `OK` for `<slug>-crash-diagrams.js` with `<slug>-crash-course.html`.
- [ ] The eyebrow reads "<Topic> crash course" here and is unchanged on the full course page. "Go deeper" links open the right topic.
- [ ] If shared `<slug>-study.*` files changed, the full course was opened and still works, and both pages carry the new version tag.
- [ ] `.agents/skills/create-crash-course/` and `.claude/skills/create-crash-course/` are identical (`diff -r`).
