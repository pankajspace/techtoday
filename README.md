# TechToday — Home Page

Static home page and study portal for [techtoday.click](https://techtoday.click), served globally via Amazon S3 (`techtoday-click`) and Amazon CloudFront (`E3JHSAUJBF576`). No build step, no framework, no dependencies — plain HTML, CSS, and vanilla JavaScript.

---

## Development and Deployment

### Preview Locally

The repository root *is* the web root: `index.html`, CSS, and `study/` sit
together. From the repository root:

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. You can also open `index.html` directly, but a
local server is more reliable for relative asset paths.

Deploy copies the project directly and excludes non-public files like
`README.md`, `.env*`, and `.gitignore`.

### Commit and Automatic Deployment

This section was last verified on 2026-12-06.

Create a feature branch and commit only this project from the repository root:

```bash
git checkout main && git pull origin main
git checkout -b feat/techtoday-short-description
git add .
git commit -m "feat(techtoday): short description"
git push -u origin feat/techtoday-short-description
```

The branch push deploys it live for testing. Once verified, open a pull request and
squash-merge it into `main`, which redeploys from `main`. Changes to public site files trigger `.github/workflows/deploy-techtoday.yml`. The
workflow stages public files (home page, CSS, JS, and study guides), syncs them
to `s3://techtoday-click/` via AWS OIDC (24-hour `Cache-Control` on assets,
5-minute `Cache-Control` on HTML), and creates a `/*` invalidation on
CloudFront distribution `E3JHSAUJBF576` — with zero dependency on the EC2
instance hosting `app.techtoday.click`.

Verify production after the workflow succeeds:

```bash
curl -I https://techtoday.click/
```

### Rollback

Revert the faulty commit on a new branch and merge the resulting pull request.
That keeps source control and production in sync:

```bash
git checkout main && git pull origin main
git checkout -b fix/techtoday-rollback
git revert <bad-commit-sha>
git push -u origin fix/techtoday-rollback
```

### Manual Deployment (S3 and CloudFront)

Use this only if GitHub Actions is unavailable. From the repository root (after authenticating with `aws login`):

```bash
S3_BUCKET=techtoday-click
DISTRIBUTION_ID=E3JHSAUJBF576

mkdir -p /tmp/techtoday-site
rsync -av --delete \
    --exclude '.git/' \
    --exclude '.github/' \
    --exclude '.agents/' \
    --exclude '.claude/' \
    --exclude '.preview/' \
    --exclude '.env*' \
    --exclude '.gitignore' \
    --exclude 'LICENSE' \
    --exclude 'README.md' \
    --exclude '*.md' \
    ./ /tmp/techtoday-site/

aws s3 sync /tmp/techtoday-site/ "s3://$S3_BUCKET/" \
    --delete \
    --exclude "*.html" \
    --cache-control "public, max-age=86400"

aws s3 sync /tmp/techtoday-site/ "s3://$S3_BUCKET/" \
    --delete \
    --exclude "*" \
    --include "*.html" \
    --cache-control "public, max-age=300"

aws cloudfront create-invalidation \
    --distribution-id "$DISTRIBUTION_ID" --paths "/*"
```

---

## What This Is

The `techtoday` project is the public-facing home page and study site for [techtoday.click](https://techtoday.click) and `www.techtoday.click`. It introduces the domain, hosts interactive engineering courses, and links to runnable container projects under `app.techtoday.click`. Because it is pure static HTML/CSS/JS, it is hosted in a private Amazon S3 bucket (`techtoday-click`) fronted by Amazon CloudFront (`E3JHSAUJBF576` / `dl39r0klykgz2.cloudfront.net`) via Origin Access Control (OAC), completely decoupled from the EC2 instance running `app.techtoday.click`.

---

## Project Structure

```
techtoday/
├── README.md
├── index.html                   ← Software and AI Engineering homepage (17 hub tiles)
├── style.css                    ← home-page & hub tile styles
├── site-header.css              ← shared Study nav header
├── css/
│   └── info.css                 ← styles for project explanation pages
├── js/
│   └── info.js                  ← scripts for project explanation pages
└── study/
    ├── ai-bootcamp/             ← ai-bootcamp-courses.html catalog (26 numbered topics + 3 projects): 7 Agentic AI on AWS sections, 13 basics topics (LLM building blocks, memory & MCP, observability & guardrails, evals, Inventory Agent on AWS, AI Agents in Finance, RAG labs), interview workshop, Codex for Backend Engineering (codex-*.html), RAG & Deep Search sections + revision notes (ai-bootcamp-study.css/js), and 3 hands-on projects; multi-page topics open a topic catalog page (e.g. memory-and-mcp.html, codex-for-backend-engineering.html) with one tile per inner page; pages without their own theme switch load ai-bootcamp-theme.js for a light/dark "Theme" button in the TechToday header (follows the system setting, choice shared via localStorage `fws-theme`)
    ├── ai-engineering/          ← ai-engineering-courses.html catalog + course (Basic + Advanced, 66 topics incl. 1 case study); also lists the AI Bootcamp, AI Study and AI Demos catalogs and the FDE course, which share the AI Engineering homepage tile
    ├── ai-projects/             ← ai-projects.html catalog (10 container projects) + shared study theme/scripts; each NN-project/index.html is a step-by-step demo walkthrough (one demo at a time, plain "what happens" / "why it matters" text per step) rendered by demo-walkthrough.js/.css from that project's walkthrough-data.js
    ├── ai-study/                ← ai-study-courses.html catalog + 26 revision modules (including 25-bedrock-agents.html inner catalog with 5 Bedrock & AgentCore guides, from ai-bootcamp/all-study-material Revision.md) with curated reference code snippets, SVG architecture diagrams, and collapsible self-check Q&As (ai-study-study.css/js)
    ├── aws/                     ← aws-courses.html catalog + course (Basic + Advanced, 75 topics incl. 1 case study)
    ├── databases/               ← databases-courses.html catalog + course (Basic + Advanced)
    ├── design-patterns/         ← design-patterns-courses.html catalog + course (Basic + Advanced, 42 topics incl. 1 case study); listed under the System Design homepage tile
    ├── devops/                  ← devops-courses.html catalog + course (Basic + Advanced, 46 topics incl. 1 case study)
    ├── distributed-communication-patterns/ ← distributed-communication-patterns-courses.html catalog + course (Basic + Advanced, 48 topics incl. 1 case study); listed under the System Design homepage tile
    ├── dsa/                     ← dsa-courses.html catalog + A2Z course (84 topics), 75 / 150 / 180 courses (extracts of A2Z in the order of those sheets), course (dsa-course.html, Basic + Advanced; the complete course: 87 topics and 957 questions merged from all other DSA courses without repeats, recordings read from all step folders, topics are prepared when opened via `data-lazy="topics"`, recursion animations through dsa-recursion-kit.js), DSA 108 course (dsa-108-course.html; 20 patterns, 108 problems + toolkit; recordings in dsa-108-steps/), data structures course (data-structures-course.html; implementation of data structures only, no problems that just use them; 22 topics, 130 questions; reuses the diagram and animation files of the my all and 108 courses, recordings of its own builds in data-structures-steps/), Blind 75 and Grind 75 courses (blind-75-course.html, grind-75-course.html; official order, LeetCode samples and constraints; shared recordings in blind-grind-steps/, one file per LeetCode number), my and my all courses
    │   └── recursion/           ← recursion-course.html (Basic + Advanced, 44 topics, 139 questions, 188 animations)
    ├── fde/                     ← fde-courses.html catalog + course (Basic + Advanced, 57 topics incl. 1 case study); listed under the AI Engineering homepage tile
    ├── git/                     ← git-courses.html catalog + course (Basic + Advanced, 45 topics incl. 1 case study)
    ├── hld/                     ← hld-courses.html catalog + course (Basic + Advanced, 58 topics incl. 21 case studies); listed under the System Design homepage tile
    ├── html-css/                ← html-css-courses.html catalog + course (Basic + Advanced)
    ├── lld/                     ← lld-courses.html catalog + course (Basic + Advanced); also lists the Design Patterns My Course; listed under the System Design homepage tile
    ├── networking/              ← networking-courses.html catalog + course (Basic + Advanced, 94 topics incl. 1 case study)
    ├── os/                      ← os-courses.html catalog + course (Basic + Advanced, 86 topics incl. 1 case study)
    ├── programming-languages/   ← programming-languages.html catalog (3 cards)
    │   ├── javascript/          ← javascript-course.html (Basic + Advanced, 48 topics incl. 1 case study)
    │   └── python/              ← python-course.html (Basic + Advanced, 79 topics incl. 1 case study) + my course
    ├── machine-learning/        ← machine-learning-courses.html catalog + course (Basic + Advanced, 63 topics incl. 1 case study)
    ├── mern-stack/              ← mern-stack-courses.html catalog + course (Basic + Advanced, 56 topics incl. 1 case study)
    ├── react-stack/             ← react-stack-courses.html catalog + course (Basic + Advanced, 56 topics incl. 1 case study)
    ├── software-architecture/   ← software-architecture-courses.html catalog + course (Basic + Advanced, 60 topics incl. 8 case studies); listed under the System Design homepage tile
    ├── system-design/           ← system-design-courses.html catalog of the five courses under the System Design tile (no course files of its own)
    ├── web-performance/         ← web-performance-courses.html catalog + course (Basic + Advanced, 52 topics incl. 1 case study)
    └── web-security/            ← web-security-courses.html catalog + defensive course (Basic + Advanced, 34 topics incl. 1 case study)
```

---

## Design

1. **Dark theme** — background `#121212`, elevated surfaces `#1e1e1e`, accent `#90caf9` (Material Blue 200), with blue (`#90caf9`) accents and borders on homepage course tiles.
2. **No frameworks** — zero runtime dependencies; no Node.js, no bundler.
3. **Hub Tile Grid** — 17 category tiles on the homepage (Operating Systems, Networking, Programming, DSA, System Design, Git, DevOps, AWS, Machine Learning, Databases, HTML & CSS, React Stack, MERN, Software Projects, Web Performance, Web Security, AI Engineering). Sixteen are populated with crash/detailed courses, revision guides, or active projects; the rest are placeholders awaiting content.
4. **Responsive** — grid reorganizes cleanly from 3 columns on desktop to 2 columns on tablet and 1 column on mobile devices.
5. **Accessible** — semantic HTML5 landmarks and structured hierarchy.

---

## "Updated on" Dates on Catalogue Tiles

Every tile on a catalogue page (`*-courses.html`, `programming-languages.html`, `ai-projects.html` and the topic catalogues inside AI Bootcamp and AI Study) ends with one line: "Updated on 29 Dec 2026". It shows the date only, with no description of the change. The page a tile opens shows the same date in small print under its title. Do not type either by hand:

1. The dates are written by `.github/scripts/stamp-course-dates.js`. A new tile or page needs no date line; the script adds it.
2. **Which date is shown.** The day of the last update that changed what the course teaches. Updates that only fixed layout, styles or page scripts are skipped: the script goes back one day of changes at a time until it finds one that changed the content. A course that has not changed since it was added shows the day it was added.
3. **What counts as content.** The visible text of the page from the first topic heading on, the animations, diagrams, questions and code examples placed in it, and the animations and diagrams in the page's own scripts. The script compares the files as they were before a day with what they were at the end of it; commit messages play no part.
4. **Which files count.** For a tile that opens a page: the page and the scripts and stylesheets that only that page loads. Files shared by several pages do not count. For a tile that opens a project folder (`index.html`): the pages and the walkthrough data in that folder. A tile that opens another catalogue page shows the newest date among that page's tiles.
5. **On the page itself.** The script adds `<p class="page-updated">Updated on …</p>` right after the page's first `<h1>`, and an `Updated on …` line under the first heading of its Markdown twin. Its small, dimmed look comes from `site-header.css`. A demo walkthrough has no title in its markup, so there the script writes `data-updated` on `<div id="dw-app">` and `demo-walkthrough.js` shows it under the tagline. A page that redraws its own title in script carries `data-updated-stamp="off"` on its `<body>` and gets no line (today only the AI Bootcamp interview workshop).
6. The deploy workflow runs the script on every deploy, so the live site is always up to date even when the committed pages lag behind.
7. To refresh the committed pages and their Markdown twins, run this from the repository:

```bash
node .github/scripts/stamp-course-dates.js          # write the dates
node .github/scripts/stamp-course-dates.js --check  # only report what would change
```

A file with changes that are not committed yet counts as changed today. In a shallow clone, tiles whose history is outside the clone keep the date they already show.

The create-course skill, and the create-crash-course skill built on it, tell the author of a new course to run the script and which markup it relies on.

---

## Adding a New Project Card

1. Open `study/ai-projects/ai-projects.html`.
2. Inside the `<div class="grid">` section, copy an existing `<div class="card">` block.
3. Update the icon, heading, description, link `href`, and theory/explanation link.
