---
description: Repository-wide rules for Markdown formatting and updating course "Updated on" dates whenever course content changes.
---

1. **Markdown formatting**: When generating Markdown files, avoid using Markdown tables unless necessary; use numbered bullet-point lists instead.
2. **Update "Updated on" dates whenever course content changes**:
   - Whenever you create or modify the teaching content of a course, study guide, or demo walkthrough (text, topics, questions, code examples, diagrams, or animations), update its "Updated on" date to today's date (`YYYY-MM-DD` in `datetime`, `D Mon YYYY` in visible text, e.g. `31 Dec 2026`).
   - Do **not** change the date for layout, CSS, or shared-script fixes that do not change what the course teaches.
   - Update the date in all matching places:
     1. Course HTML (`study/<slug>/<file>.html`, right after the first `<h1>`): `<p class="page-updated">Updated on <time datetime="YYYY-MM-DD">D Mon YYYY</time></p>`
     2. Course Markdown (`study/<slug>/<file>.md`, right under the `# ` heading): `Updated on D Mon YYYY`
     3. Every catalog HTML that lists the course (`*-courses.html`, `programming-languages.html`, `ai-projects.html`, etc., at the bottom of its `.card`): `<p class="card-updated">Updated on <time datetime="YYYY-MM-DD">D Mon YYYY</time></p>`
     4. Every matching catalog Markdown (`*-courses.md`, `programming-languages.md`, `ai-projects.md`, etc.): add or update ` · Updated on D Mon YYYY` on the course link line.
     5. Demo walkthroughs (`study/ai-projects/NN-*/index.html`): set `data-updated="YYYY-MM-DD"` on `<div id="dw-app">`.
